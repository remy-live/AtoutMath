// Utilitaires de test.
//
// Les modules du noyau sont écrits pour le navigateur mais ne dépendent du DOM
// que par `document.dispatchEvent`. On fournit ici le strict minimum pour les
// charger sous Node, ce qui permet de tester les fonctions pures sans
// navigateur ni outil de build.

import fs from 'node:fs';

if (typeof globalThis.document === 'undefined') {
    globalThis.document = {
        addEventListener() { },
        dispatchEvent() { return true; },
        getElementById() { return null; },
        querySelectorAll() { return []; },
        createElement() { return { style: {}, classList: { add() { }, remove() { }, toggle() { } }, appendChild() { } }; }
    };
}
if (typeof globalThis.CustomEvent === 'undefined') {
    globalThis.CustomEvent = class CustomEvent {
        constructor(type, init = {}) { this.type = type; this.detail = init.detail; }
    };
}
if (typeof globalThis.window === 'undefined') {
    globalThis.window = { addEventListener() { }, location: { origin: '', pathname: '' } };
}

let counter = 0;

/** Fabrique un événement de tentative, avec des valeurs par défaut sensées. */
export function attempt(overrides = {}) {
    counter++;
    return {
        id: `ev_${counter}`,
        type: 'attempt',
        ts: overrides.ts ?? Date.now(),
        profileId: 'p_test',
        deviceId: 'd_test',
        payload: {
            runId: 'run_1',
            stepId: 's1',
            exerciseId: 'calc-mult-flash',
            exerciseTitle: 'Flash Mult',
            skillId: 'num.mult.table.7',
            itemSeed: `seed_${counter}`,
            questionText: '7 × 8',
            given: '56',
            expected: 56,
            correct: true,
            attemptIndex: 0,
            msElapsed: 2000,
            hintsUsed: 0,
            points: 10,
            ...overrides
        }
    };
}

export function event(type, payload = {}, ts = Date.now()) {
    counter++;
    return { id: `ev_${counter}`, type, ts, profileId: 'p_test', deviceId: 'd_test', payload };
}

export const DAY = 86400000;

/**
 * LE CODE DES FICHES, EN UN SEUL TEXTE.
 *
 * Plusieurs tests inspectent la SOURCE des rendus — « ce rendu lit-il bien le
 * rang depuis son emplacement ? », « le corrigé se mesure-t-il encore sur son
 * contenu ? ». Ce sont de bonnes questions et il n'y a pas d'autre façon de les
 * poser : elles portent sur la manière d'écrire, pas sur un résultat.
 *
 * Elles lisaient `printSheet.js`. Le fichier faisait seize mille lignes ; il a
 * été découpé par famille (voir `tools/decouperPrintSheet.mjs`), et ces tests
 * se sont mis à lire une façade vide — ils passaient au vert en ne trouvant
 * rien, ce qui est la pire façon de passer.
 *
 * On lit donc TOUT le dossier. Un rendu qui déménagerait demain d'une famille
 * à l'autre ne fera pas mentir ces tests.
 */
export function sourceDesFiches() {
    const dossier = new URL('../js/ui/fiches/', import.meta.url);
    const morceaux = fs.readdirSync(dossier)
        .filter(f => f.endsWith('.js')).sort()
        .map(f => fs.readFileSync(new URL(f, dossier), 'utf8'));
    morceaux.push(fs.readFileSync(new URL('../js/ui/printSheet.js', import.meta.url), 'utf8'));
    return morceaux.join('\n');
}

/**
 * UN FICHIER SOURCE SANS SES COMMENTAIRES.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * QUATRE FOIS DANS LA MÊME SOIRÉE, une épreuve qui lit du code source s'est
 * trompée en lisant un COMMENTAIRE :
 *
 *   · celle du `+` de PHP accusait le commentaire qui explique la correction,
 *     puisqu'il cite `$r + ['data' => ...]` ;
 *   · celle de l'ORDRE de deux appels restait VERTE en inversant les appels,
 *     parce que le commentaire au-dessus les nomme dans le bon ordre — trouvée
 *     par `epreuveTombe.mjs`, pas par la relecture ;
 *   · celle de la police s'accusait elle-même, le correctif citant 'Inter' ;
 *   · celle du mot du professeur refusait le mot « canvas », écrit dans la
 *     phrase qui explique précisément pourquoi on n'y touche pas.
 *
 * LA CAUSE EST STRUCTURELLE, PAS DISTRAITE. Ce dépôt explique chaque décision
 * à la place où elle se prend, et un bon commentaire CITE le défaut qu'il
 * ferme. Une épreuve qui lit la prose comme du code rend donc l'explication
 * dangereuse — c'est-à-dire qu'elle punit exactement ce qu'on veut encourager.
 *
 * ON NE PRÉTEND PAS ANALYSER LE LANGAGE. Les lignes qui COMMENCENT par `//`,
 * `*`, `/*` ou `#` partent, et les blocs `/* … *‌/` aussi. Une chaîne de
 * caractères qui contiendrait `/*` resterait mal coupée ; cela n'est jamais
 * arrivé ici, et le jour où cela arrivera, l'épreuve tombera au lieu de
 * mentir — ce qui est le bon sens de l'erreur.
 *
 * @param {string} texte  le contenu du fichier
 * @returns {string} le même, sans ses commentaires
 */
/**
 * LA MÊME CHOSE, POUR UNE FEUILLE DE STYLE.
 *
 * `sansCommentaires` jette les lignes qui COMMENCENT par `#` — les
 * commentaires PHP. En CSS, ce sont les règles écrites sur un identifiant :
 * `#btn-new-path { margin-left: 4px; }` disparaissait, et les lignes qui
 * commencent par `*` aussi. MESURÉ sur css/components.css : 86 845 signes
 * avant, 36 706 après, quand on en attendait 38 491. Une épreuve POSITIVE
 * tombe, on cherche ; une épreuve NÉGATIVE (« ce motif ne doit plus être
 * là ») passe au vert sans rien garder.
 *
 * En CSS, il n'y a qu'une forme de commentaire : `/* … *‌/`. On ne retire
 * qu'elle.
 */
export function sansCommentairesCss(texte) {
    return String(texte).replace(/\/\*[\s\S]*?\*\//g, '');
}

export function sansCommentaires(texte) {
    return String(texte)
        // UN « /* » N'OUVRE UN COMMENTAIRE QUE S'IL EN A LE DROIT.
        //
        // MESURÉ dans `js/ui/atelier.js` : l'attribut `accept="image/*"` d'un
        // champ de fichier ouvrait un commentaire qui courait jusqu'au `*/`
        // suivant — QUATRE-VINGT-QUINZE lignes avalées, toute la fin du
        // gabarit du panneau et le début des branchements. Trois identifiants
        // qui existent bel et bien dans le fichier (`atl-jouer`,
        // `atl-controler-tout`, `atl-tout-effacer`) étaient donc invisibles à
        // toute épreuve lisant `sansCommentaires`.
        //
        // ET LE DANGER N'EST PAS CELUI QU'ON CROIT. Une épreuve POSITIVE
        // écrite sur cette zone échoue, on la voit, on cherche. Une épreuve
        // NÉGATIVE — « ce motif ne doit PAS être là » — passe au vert sans
        // rien garder, et personne ne le saura jamais.
        //
        // Un vrai début de commentaire est en tête de ligne ou suit une
        // espace, une parenthèse, une virgule, un `=`, un `{`, un `;` ou un
        // `:` ; celui d'un chemin ou d'un type MIME suit une lettre.
        .replace(/(^|[\s(,={};:])\/\*[\s\S]*?\*\//g, '$1')
        .split('\n')
        .filter(l => !/^\s*(\/\/|\*|#)/.test(l))
        .join('\n');
}

/**
 * UN MOT ENTIER, EN FRANÇAIS. `\b` de JavaScript ne connaît que [A-Za-z0-9_] :
 * il voit une frontière entre « ê » et « t », si bien que « prêtes » contient
 * le mot « tes » et que « élève » commence au « l ». Une épreuve qui interdit
 * un mot tombait sur du texte sain (lacetsEtBonjour, 8 décembre).
 *
 *   assert.doesNotMatch(phrase, motFrancais('tu|ton|ta|tes'));
 *
 * @param {string} alternatives  une ou plusieurs formes, séparées par « | »
 * @param {string} [drapeaux]    « u » est toujours ajouté
 */
export function motFrancais(alternatives, drapeaux = 'i') {
    const d = drapeaux.includes('u') ? drapeaux : drapeaux + 'u';
    return new RegExp(`(?<![\\p{L}\\p{N}_])(?:${alternatives})(?![\\p{L}\\p{N}_])`, d);
}

// ── UN PETIT ÉVALUATEUR, POUR CE QUE LES JEUX DE RÉMY PORTENT ─────────────────
//
// Écrit pour les radeaux de la Traversée Piégée (8 décembre), il servait de
// nouveau, mot pour mot, aux caisses de Bomber-Math : il vit ici. Il lit la
// virgule décimale, le vrai moins comme le trait d'union, les exposants
// (« 10⁻³ »), √, π, %, « × », « ÷ », « / », les parenthèses, et la
// multiplication sous-entendue (« 3(x + 2) », « 2x »). `x` reçoit sa valeur
// en second argument.
//
//   valeurDExpression('24 - 8 ÷ 2')        // 20
//   valeurDExpression('(x + 3)(x + 3)', 2) // 25

const HAUTS = '⁰¹²³⁴⁵⁶⁷⁸⁹';

function jetons(source) {
    const s = String(source).replace(/−/g, '-').replace(/(\d) (?=\d{3}(?!\d))/g, '$1');
    const out = [];
    for (let i = 0; i < s.length;) {
        const c = s[i];
        if (c === ' ') { i++; continue; }
        if (/\d/.test(c)) {
            const m = /^\d+(?:,\d+)?/.exec(s.slice(i));
            out.push({ t: 'n', v: Number(m[0].replace(',', '.')) });
            i += m[0].length; continue;
        }
        if (HAUTS.includes(c) || c === '⁻') {
            let j = i, signe = 1, txt = '';
            if (s[j] === '⁻') { signe = -1; j++; }
            while (j < s.length && HAUTS.includes(s[j])) { txt += HAUTS.indexOf(s[j]); j++; }
            out.push({ t: 'exp', v: signe * Number(txt) });
            i = j; continue;
        }
        if ('+-×÷/()%√πx'.includes(c)) { out.push({ t: c }); i++; continue; }
        throw new Error(`signe inattendu « ${c} » dans « ${source} »`);
    }
    return out;
}

/** La valeur d'une expression, x étant donné. */
export function valeurDExpression(source, x = NaN) {
    const j = jetons(source);
    let k = 0;
    const voir = () => j[k] && j[k].t;
    const commenceUnPrimaire = () => ['n', 'x', 'π', '√', '('].includes(voir());
    function primaire() {
        const a = j[k++];
        if (!a) throw new Error(`fin inattendue dans « ${source} »`);
        if (a.t === 'n') return a.v;
        if (a.t === 'x') return x;
        if (a.t === 'π') return Math.PI;
        if (a.t === '√') return Math.sqrt(primaire());
        if (a.t === '(') { const v = somme(); k++; return v; }
        throw new Error(`« ${a.t} » inattendu dans « ${source} »`);
    }
    function puissance() {
        let v = primaire();
        if (voir() === '%') { k++; v /= 100; }
        if (voir() === 'exp') v = v ** j[k++].v;
        return v;
    }
    // LE PLUS UNAIRE : « (+8) », « +3 » — les relatifs de Bomber-Math l'écrivent.
    function unaire() {
        if (voir() === '-') { k++; return -unaire(); }
        if (voir() === '+') { k++; return unaire(); }
        return puissance();
    }
    function produit() {
        let v = unaire();
        for (;;) {
            if (voir() === '×') { k++; v *= unaire(); }
            else if (voir() === '÷' || voir() === '/') { k++; v /= unaire(); }
            else if (commenceUnPrimaire()) v *= unaire();
            else return v;
        }
    }
    function somme() {
        let v = produit();
        for (;;) {
            if (voir() === '+') { k++; v += produit(); }
            else if (voir() === '-') { k++; v -= produit(); }
            else return v;
        }
    }
    const v = somme();
    if (k !== j.length) throw new Error(`reste illisible dans « ${source} »`);
    return v;
}

/**
 * Le corps d'une règle CSS écrite dans un gabarit de jeu, de son sélecteur à
 * SON accolade fermante — celle qui revient à l'indentation du sélecteur.
 *
 * POURQUOI PAS « jusqu'à la première accolade » : un décor porte des
 * interpolations (une image de données entre accolades de gabarit), et
 * l'accolade de l'interpolation fermait la règle trop tôt — une épreuve du
 * Ninja est tombée sur du code sain pour cette seule raison (remarque 135).
 * Trente épreuves de dessin la réécrivaient chacune ; la voici une fois.
 *
 * @param {string} source  le fichier, de préférence passé par sansCommentaires
 * @param {string} selecteur  tel qu'écrit, sans l'accolade : '.sk-pied'
 * @returns {string} la règle entière, ou '' si le sélecteur n'est pas là
 */
export function regleCss(source, selecteur) {
    const i = source.indexOf(`${selecteur} {`);
    if (i < 0) return '';
    const debutLigne = source.lastIndexOf('\n', i) + 1;
    const retrait = source.slice(debutLigne, i).match(/^\s*/)[0];
    // Une règle écrite sur UNE ligne se ferme sur cette ligne.
    const finLigne = source.indexOf('\n', i);
    const ligne = source.slice(i, finLigne < 0 ? undefined : finLigne);
    if (/\}\s*$/.test(ligne) && !/\$\{[^}]*$/.test(ligne)) return ligne;
    const fin = source.indexOf(`\n${retrait}}`, i);
    return fin < 0 ? source.slice(i) : source.slice(i, fin + retrait.length + 2);
}

// Le contrat `Item` : la question, indépendante de son affichage.
//
// C'est le pivot de la modularité. Un générateur produit des Items sans rien
// savoir du DOM ni du jeu qui les affichera ; une activité affiche des Items
// sans rien savoir de la notion. On passe ainsi de N×M couplages (chaque jeu
// sait générer ses propres questions) à N+M : ajouter une notion la rend
// jouable dans tous les jeux compatibles, ajouter un jeu lui donne accès à
// toutes les notions existantes.
//
// La compatibilité se lit sur un seul champ : `answerKind`. Une activité
// déclare les genres de réponse qu'elle sait présenter (`accepts`), un
// générateur ceux qu'il sait produire.
//
// LE PREMIER IMPORT DE CE FICHIER, et il est là pour une raison qu'on peut écrire :
// tout item passe par `makeItem`, donc la notation de la multiplication se pose
// ici une fois pour tout le dépôt plutôt que dans les cent soixante-six
// fichiers qui écrivent un « × ». Voir `notationDeLItem`, plus bas.
import { avecSigne, sansSigne, signeChoisi, SIGNE_PAR_DEFAUT } from './signeFois.js';
// Et un second, aussi pur que lui : lire « 48 cm² » comme un nombre et une unité.
import { direLUnite, lireUneMesure, memeUnite, uniteAttendue } from './uniteEcrite.js';

/**
 * @typedef {'choice'|'numeric'|'text'|'point'|'pair'|'grid'} AnswerKind
 * ('grid' : l'élève construit un état complet — une grille remplie — validé
 * d'un bloc ; la réponse est sa sérialisation.)
 *
 * @typedef {Object} Choice
 * @property {string|number} value
 * @property {string|number} label
 * @property {boolean} correct
 * @property {string} [why] - erreur ciblée par ce distracteur, affichée si l'élève le choisit
 *
 * @typedef {Object} Item
 * @property {string} seed          - régénère exactement cette question
 * @property {string} skillId
 * @property {string} generatorId
 * @property {AnswerKind} answerKind
 * @property {{text:string, html?:string, sub?:string}} prompt
 * @property {string|number} answer
 * @property {Choice[]} [choices]
 * @property {boolean} [ecritureExacte] - la réponse est une ÉCRITURE, pas un
 *   nombre : « 53,300 » ne vaut alors plus « 53,3 ». Voir `makeItem`.
 * @property {boolean} [fractionsEgales] - la réponse est une fraction en deux
 *   cases (« 6|36 »), et toute fraction ÉGALE est juste. Voir `memeFraction`.
 * @property {string[]} hints       - aides graduées, de la plus légère à la plus explicite
 * @property {string} explanation   - correction affichée après coup
 * @property {string} [reponsePapier] - la réponse telle qu'on l'écrit dans le
 *   corrigé de la FEUILLE, quand celle-ci pose plus (ou autre chose) que
 *   l'écran — les quatre cases d'un tableau de valeurs, par exemple.
 * @property {string} [explicationPapier] - la même, POUR LA FEUILLE IMPRIMÉE,
 *   quand l'écran s'appuie sur un dessin que le papier n'a pas. Une correction
 *   qui parle de pastilles rouges et bleues sous un calcul écrit en chiffres
 *   ne décrit rien : l'élève cherche un dessin qui n'existe pas.
 * @property {number} difficulty    - 1 (facile) à 5
 * @property {Object} meta          - contexte libre pour le rendu (grille, table…)
 */

/** Construit un Item en garantissant la présence des champs obligatoires. */
export function makeItem(spec) {
    const item = {
        seed: spec.seed,
        skillId: spec.skillId,
        generatorId: spec.generatorId || null,
        answerKind: spec.answerKind || 'choice',
        prompt: typeof spec.prompt === 'string' ? { text: spec.prompt } : (spec.prompt || { text: '' }),
        answer: spec.answer,
        choices: spec.choices || null,
        // DIAGNOSTIQUER UNE RÉPONSE TAPÉE, PAS SEULEMENT UNE RÉPONSE CHOISIE.
        //
        // Un item à propositions dit pourquoi chaque leurre est faux : c'est le
        // `why` du distracteur, et c'est ce qui transforme un « faux » en
        // diagnostic. Un item à saisie n'avait rien — l'élève tapait un nombre,
        // recevait « faux », et l'explication générale, la même pour tout le
        // monde, ne parlait pas de SON erreur.
        //
        // Rémy, sur le disque : « Explique l'erreur d'arrondi si l'élève en
        // fait une. » Tronquer au lieu d'arrondir, arrondir au mauvais rang,
        // recopier toutes les décimales : trois fautes qui n'en sont pas une
        // seule, et qui se reconnaissent au nombre écrit.
        //
        // On ne réutilise pas `choices` pour cela : ces valeurs ne doivent
        // JAMAIS s'afficher. `choices` sur un item à saisie ferait imprimer un
        // QCM sur la fiche papier et jouerait la mauvaise réponse en démo.
        //
        // @type {?Array<{value:*, why:string}>}
        diagnostics: spec.diagnostics || null,
        hints: spec.hints || [],
        // UN INDICE PEUT AVOIR UN DESSIN.
        //
        // Rémy : « l'indice est incompréhensible ; pourquoi ne pas avoir un
        // petit schéma ? C'est quelque chose que nous n'avons pas mis dans les
        // indices, alors que c'est souvent plus parlant. » Il a raison, et cela
        // manquait partout, pas seulement là où il l'a vu. `schemas[i]` est le
        // dessin — du HTML fabriqué par le générateur, donc de confiance — qui
        // accompagne `hints[i]`. Les entrées vides sont la règle : un indice
        // qui n'a rien à montrer n'en a pas besoin.
        schemas: spec.schemas || [],
        /**
         * COMMENT ON JUGE UNE RÉPONSE TAPÉE, quand la comparer au texte attendu
         * ne suffit pas.
         *
         * Rémy : « on ne peut jamais taper la réponse, c'est toujours un QCM,
         * quel dommage ». Le clavier existait pourtant — mais `choice.js` n'y
         * passait que si la réponse était un NOMBRE. Pour une expression, il
         * n'y avait aucune route.
         *
         * Et pour une expression, la comparaison de chaînes ne convient pas :
         * (x − 3)(x + 3) et (x + 3)(x − 3) sont tous deux justes, et aucun
         * n'est « la » réponse. Un item peut donc apporter sa propre règle —
         * pour une factorisation, comparer les POLYNÔMES et exiger qu'elle
         * aille jusqu'au bout.
         *
         * @type {?(saisie: string) => (boolean | {juste: boolean, pourquoi?: string})}
         */
        verifieTexte: spec.verifieTexte || null,
        /**
         * TESTER UNE LIGNE SANS LA NOTER — le brouillon de Labomep, que Rémy a
         * montré le 6 décembre. Rend `true` (la ligne vaut l'expression de
         * départ), `false` (elle ne la vaut pas) ou `null` (illisible). Ce
         * n'est pas `verifieTexte` : une ligne intermédiaire est égale sans
         * être la réponse.
         *
         * @type {?(saisie: string) => (boolean | null)}
         */
        testeTexte: spec.testeTexte || null,
        /**
         * QUAND C'EST L'ÉCRITURE QUI EST LA RÉPONSE.
         *
         * RÉMY : « dans les zéros inutiles, tu considères comme bon comme
         * réponse 53,300 ; par exemple 0530,060 = 530,06 ».
         *
         * `sameAnswer` compare les NOMBRES : 53,300 et 53,3 sont le même
         * nombre, donc la réponse passait. C'est voulu presque partout — un
         * quotient écrit « 25,0 » est juste, et refuser le zéro de trop
         * ferait perdre un point pour une broutille. Mais « La Chasse aux
         * Zéros » demande précisément d'ENLEVER ces zéros : la réponse n'est
         * pas un nombre, c'est une ÉCRITURE. Mesuré avant correction, sur
         * quarante questions : 54 réponses encore chargées de zéros sur 54
         * étaient comptées justes — y compris RECOPIER LA QUESTION, qui
         * rapportait un point pour n'avoir rien fait.
         *
         * L'exercice qui juge une écriture le déclare donc, et c'est le seul
         * endroit où on se le permet : le défaut reste la tolérance.
         *
         * @type {boolean}
         */
        ecritureExacte: !!spec.ecritureExacte,
        /**
         * UNE FRACTION ÉGALE EST JUSTE. « Obtenir 7 avec deux dés », c'est
         * 6/36 — et 1/6, et 2/12. Au brevet, les trois sont comptées justes,
         * et aucune situation honnête à deux épreuves ne rend la fraction
         * irréductible d'avance (voir le temps D de generators/probabilites.js).
         * Un logiciel qui en choisit une compte faux des élèves qui ont raison.
         *
         * @type {boolean}
         */
        fractionsEgales: !!spec.fractionsEgales,
        // LES CASES DANS N'IMPORTE QUEL ORDRE — voir `memeEnsemble`.
        casesSansOrdre: !!spec.casesSansOrdre,
        explanation: spec.explanation || '',
        // Vide = l'explication de l'écran convient au papier. C'est le cas
        // général : on ne double que les corrections qui décrivent une image.
        explicationPapier: spec.explicationPapier || '',
        // CE QU'IL FAUT LIRE DANS LE CORRIGÉ, quand la feuille ne demande pas la
        // même chose que l'écran. Un tableau de valeurs à quatre cases n'a pas
        // « 13 » pour réponse : il en a quatre, et le corrigé doit les donner.
        // Vide = la réponse de l'écran convient, ce qui est le cas général.
        reponsePapier: spec.reponsePapier || '',
        difficulty: spec.difficulty || 2,
        meta: spec.meta || {}
    };
    if (item.answerKind === 'choice' && (!item.choices || !item.choices.some(c => c.correct))) {
        throw new Error(`[item] ${item.generatorId}: un item 'choice' doit avoir une réponse correcte parmi ses choix`);
    }
    if (!item.prompt.html) item.prompt.html = `<div class="game-question">${item.prompt.text}</div>`;
    return notationDeLItem(item);
}

/**
 * L'ÉNONCÉ TEL QU'ON L'ÉCRIT AU JOURNAL — donc dans le bilan, le carnet et le
 * direct du professeur. Presque toujours l'énoncé lui-même ; un problème à
 * longue histoire en donne une version d'une ligne (`prompt.court`), sans quoi
 * ses quatre questions recopieraient quatre fois la même page.
 */
export const enonceCourt = (item) => (item && item.prompt && (item.prompt.court || item.prompt.text)) || '';

/**
 * LA NOTATION DE LA MULTIPLICATION, POSÉE UNE SEULE FOIS POUR TOUT LE DÉPÔT.
 *
 * Rémy : « dans les paramètres d'affichage, propose aussi le x (le signe fois
 * français) ou l'astérisque […] évidemment ce rendu est valable dans les
 * écritures et input ».
 *
 * TOUT ITEM PASSE PAR `makeItem`. C'est ce qui permet de n'écrire la règle
 * qu'ici : les deux cents générateurs continuent d'écrire « × », les cent
 * soixante-six fichiers qui en contiennent ne bougent pas, et un exercice écrit
 * l'an prochain respectera le réglage sans que son auteur ait à le savoir.
 * Compté avant de commencer : 1 001 chaînes portent un « × ».
 *
 * ON NE TOUCHE QUE CE QUI S'AFFICHE, et la liste est courte exprès :
 *
 *   · `prompt.text` / `prompt.html`  l'énoncé ;
 *   · `explanation`, `explicationPapier`, `hints`  ce qu'on lit après coup ;
 *   · le LIBELLÉ des propositions, jamais leur `value`.
 *
 * CE QU'ON NE TOUCHE PAS, ET C'EST LA MOITIÉ DE LA RÈGLE. `answer`,
 * `choices[].value`, `diagnostics[].value`, `reponsePapier` : ce sont des
 * VALEURS, elles se comparent. Les retoucher ferait qu'un élève dont le
 * professeur a choisi l'astérisque verrait sa bonne réponse refusée, ou qu'un
 * travail enregistré deviendrait illisible pour un appareil réglé autrement.
 * La saisie, elle, accepte les trois notations quoi qu'il arrive — voir
 * `js/core/signeFois.js`.
 *
 * AU DÉFAUT, CETTE FONCTION NE FAIT RIEN : `avecSigne` rend son argument tel
 * quel tant que le signe choisi est « × ». Tout le monde passe ici, personne
 * ne paie rien.
 */
function notationDeLItem(item) {
    if (signeChoisi() === SIGNE_PAR_DEFAUT) return item;
    item.prompt.text = avecSigne(item.prompt.text);
    item.prompt.html = avecSigne(item.prompt.html);
    item.explanation = avecSigne(item.explanation);
    item.explicationPapier = avecSigne(item.explicationPapier);
    item.hints = (item.hints || []).map(avecSigne);
    if (Array.isArray(item.choices)) {
        item.choices = item.choices.map(c => ({
            ...c,
            label: avecSigne(c.label),
            // `texte` EST CE QU'IMPRIME LA FICHE (voir `printQuestions.js`) :
            // c'est de l'affichage lui aussi, et l'oublier donnerait une feuille
            // qui ne ressemble pas à l'écran.
            texte: avecSigne(c.texte),
            why: avecSigne(c.why)
        }));
    }
    return item;
}

/**
 * Assemble la liste finale des propositions d'un item 'choice'.
 *
 * Indispensable : les distracteurs « typés » sont calculés à partir de la
 * réponse (target−1, L×l, produit−diviseur…) et peuvent donc coïncider entre
 * eux, voire avec la bonne réponse — un cas rare mais fatal, puisque l'élève
 * aurait alors deux cases justes dont une comptée fausse. On dédoublonne en
 * gardant toujours la bonne réponse, puis on complète avec `filler` pour
 * atteindre le nombre voulu de cases.
 *
 * @param {Object} rng
 * @param {Array<{value:*, label?:*, correct?:boolean, why?:string}>} choices
 * @param {{count?:number, filler?:(rng)=>*}} options
 */
export function finalizeChoices(rng, choices, { count = 4, filler = null } = {}) {
    const correct = choices.find(c => c.correct);
    if (!correct) throw new Error('[item] aucune réponse correcte parmi les propositions');

    const seen = new Set([String(correct.value)]);
    const distractors = [];

    for (const c of choices) {
        if (c.correct) continue;
        const key = String(c.value);
        if (seen.has(key)) continue;
        seen.add(key);
        // LE RANG SURVIT AU MÉLANGE.
        //
        // Les distracteurs sont écrits du plus instructif au plus anodin : le
        // premier porte presque toujours le « pourquoi » qui nomme l'erreur du
        // chapitre. Le mélange qui suit efface cet ordre — il le faut, sinon la
        // bonne réponse serait toujours à la même place — et sans trace, réduire
        // plus tard la liste à deux propositions reviendrait à en garder deux au
        // hasard, donc à jeter une fois sur deux celui qui expliquait. On note
        // donc le rang d'origine ; `reduireChoix` s'en sert.
        distractors.push({ label: c.value, ...c, correct: false, rang: distractors.length });
    }

    let guard = 0;
    while (distractors.length < count - 1 && filler && guard++ < 300) {
        const brut = filler(rng);
        if (brut === null || brut === undefined) continue;
        // UN BOUCHE-TROU PEUT DIRE SA VALEUR ET SON ÉTIQUETTE SÉPARÉMENT.
        //
        // Il les confondait, et c'était sans conséquence tant qu'une réponse
        // s'écrivait comme elle se juge. « Heures et Minutes » a rompu cela :
        // la réponse se JUGE « 5|30 » — deux cases à taper — et se LIT
        // « 5 h 30 ». Un bouche-trou qui rend une seule chaîne afficherait
        // donc « 5|30 » sur un bouton, devant la classe.
        const v = (brut && typeof brut === 'object') ? brut.value : brut;
        const lab = (brut && typeof brut === 'object') ? brut.label : brut;
        if (v === null || v === undefined) continue;
        const key = String(v);
        if (seen.has(key)) continue;
        seen.add(key);
        // Les bouche-trous passent APRÈS ceux que l'auteur a écrits : ils ne
        // portent pas d'explication, ce sont eux qu'on retire en premier.
        distractors.push({ value: v, label: lab, correct: false, rang: distractors.length });
    }

    return rng.shuffle([{ label: correct.value, ...correct }, ...distractors.slice(0, count - 1)]);
}

/** Comparaison tolérante : "12" == 12, " 3,5 " == "3.5". */
export function sameAnswer(a, b) {
    const norm = v => {
        // LES TROIS SIGNES DE MULTIPLICATION VALENT LE MÊME. Sans cette
        // ramenée, un professeur qui choisit l'astérisque verrait la bonne
        // réponse de ses élèves refusée : le pavé écrit « 3*4 », la réponse
        // attendue dit « 3×4 », et la comparaison est une comparaison de
        // CHAÎNES. Le réglage change l'affichage, il ne doit rien casser.
        let s = sansSigne(String(v === undefined || v === null ? '' : v))
            .trim().replace(',', '.').toLowerCase();
        // « 62 307 » ET « 62307 » SONT LE MÊME NOMBRE. Depuis qu'on écrit les
        // grands nombres par groupes de trois — c'est la règle, et c'est ce
        // qui permet de les lire —, une réponse qui porte ses espaces doit
        // valoir autant qu'une réponse sans. On ne les retire que si ce qui
        // reste est bien UN NOMBRE : sinon « trois cent deux » deviendrait
        // « troiscentdeux » et ne ressemblerait plus à rien.
        const nu = s.replace(/[\s\u00A0\u202F]/g, '');
        if (/^[-+]?\d*\.?\d+$/.test(nu)) s = nu;
        return s;
    };
    const na = norm(a), nb = norm(b);
    if (na === nb) return true;
    // ON NE COMPARE COMME DES NOMBRES QUE CE QUI EST UN NOMBRE, EN ENTIER.
    //
    // `parseFloat` lit le début et abandonne le reste : `parseFloat('16/24')`
    // rend 16. Deux fractions de même numérateur étaient donc déclarées
    // égales — 16/24 valait 16/12, et l'addition de fractions félicitait
    // l'élève qui avait additionné les dénominateurs. C'est le distracteur
    // numéro un de l'exercice, et il était compté juste.
    //
    // Trouvé en vérifiant tout autre chose : Rémy signalait que la réponse
    // posée à côté du signe égal n'était pas écrite en fraction. Elle l'est
    // maintenant — et c'est en la regardant qu'on a vu qu'elle était fausse.
    if (!estNombreEntier(na) || !estNombreEntier(nb)) return false;
    return Math.abs(parseFloat(na) - parseFloat(nb)) < 1e-9;
}

/**
 * MÊME ÉCRITURE, et pas seulement même valeur.
 *
 * On garde les tolérances qui ne touchent pas à ce qu'on travaille : les
 * espaces autour, la virgule ou le point (c'est une affaire de clavier, pas
 * de numération), les espaces de milliers, la casse. On abandonne la seule
 * qui compte ici : l'égalité numérique. « 53,30 » n'est donc plus « 53,3 »,
 * et « 0147 » n'est plus « 147 ».
 */
export function memeEcriture(a, b) {
    const norm = (v) => {
        let s = String(v === undefined || v === null ? '' : v).trim().replace(',', '.').toLowerCase();
        const nu = s.replace(/[\s\u00A0\u202F]/g, '');
        if (/^[-+]?\d*\.?\d+$/.test(nu)) s = nu;
        return s;
    };
    return norm(a) === norm(b);
}

/**
 * MÊME VALEUR, ÉCRITE EN FRACTION. « 6|36 » (la réponse en deux cases du pavé)
 * vaut « 1|6 » et « 2|12 » : on compare les produits en croix, en ENTIERS —
 * 6 × 6 = 36 × 1 —, jamais des quotients à virgule. Ce qui n'est pas une
 * fraction en deux cases retombe sur la comparaison ordinaire.
 */
export function memeFraction(a, b) {
    const lire = (v) => {
        const m = String(v === undefined || v === null ? '' : v).replace(/\s/g, '')
            .match(/^(-?\d+)\|(-?\d+)$/);
        return m ? [Number(m[1]), Number(m[2])] : null;
    };
    const fa = lire(a), fb = lire(b);
    if (!fa || !fb) return sameAnswer(a, b);
    // UN DÉNOMINATEUR NUL N'EST PAS UNE FRACTION : « 0|0 » vaudrait tout.
    if (fa[1] === 0 || fb[1] === 0) return false;
    return fa[0] * fb[1] === fb[0] * fa[1];
}

/**
 * LES MÊMES NOMBRES, DANS N'IMPORTE QUEL ORDRE. « Les antécédents de 4 par
 * x ↦ x² » sont −2 et 2 : l'élève qui écrit « 2 » puis « −2 » a raison, et
 * l'ordre des cases n'est pas la question (remarque 124). Chaque case se
 * compare par `sameAnswer` ; une réponse qui n'a pas le même nombre de cases
 * est fausse.
 */
export function memeEnsemble(a, b) {
    const lire = (v) => String(v === undefined || v === null ? '' : v).split('|').map(x => x.trim());
    const la = lire(a), lb = lire(b);
    if (la.length !== lb.length) return false;
    const reste = [...lb];
    for (const x of la) {
        const k = reste.findIndex(y => sameAnswer(x, y));
        if (k < 0) return false;
        reste.splice(k, 1);
    }
    return true;
}

/** La chaîne est-elle un nombre, et RIEN QUE lui ? */
const estNombreEntier = (s) => /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/.test(s);

/**
 * Évalue une réponse et renvoie de quoi construire une tentative + un retour
 * didactique. `misconception` est le `why` du distracteur choisi : c'est ce
 * qui transforme un « faux » en diagnostic.
 */
export function evaluate(item, given) {
    // UN SEUL COMPARATEUR POUR TOUT L'ITEM — le verdict ET les diagnostics.
    // Sinon un item jugé sur l'écriture irait chercher son « pourquoi » avec
    // la règle tolérante, et le distracteur « il reste des zéros à la fin »,
    // qui vaut le même nombre que la bonne réponse, serait reconnu... comme
    // la bonne réponse.
    const pareil = item.ecritureExacte ? memeEcriture
        : item.fractionsEgales ? memeFraction
            : item.casesSansOrdre ? memeEnsemble : sameAnswer;
    let correct = pareil(given, item.answer);
    let misconception = null;
    // L'UNITÉ ÉCRITE AVEC LE NOMBRE (core/uniteEcrite.js) : « 48 cm² » vaut 48
    // quand on attend des cm². SAUF SI C'EST UN LEURRE QU'ON A CHOISI : là,
    // « 48 cm » et « 48 cm² » sont deux réponses. Une question qui a des
    // propositions se pose aussi en champ libre (les automatismes le font) :
    // c'est la valeur reçue qui décide, pas la présence d'une liste.
    const leurre = (item.choices || []).some(c => !c.correct && String(c.value) === String(given));
    const mesure = correct || leurre ? null : lireUneMesure(given);
    const attendue = mesure ? uniteAttendue(item) : '';
    if (attendue && pareil(mesure.nombre, item.answer)) {
        if (memeUnite(mesure, attendue)) correct = true;
        else misconception = `Le nombre est juste, mais pas l'unité : la réponse est en ${direLUnite(attendue)}.`;
    }
    if (!correct && item.choices) {
        const picked = item.choices.find(c => pareil(c.value, given));
        if (picked && picked.why) misconception = picked.why;
    }
    // Puis les diagnostics de saisie — voir `makeItem`. Ils ne prennent jamais
    // la place d'un distracteur reconnu : celui-là a été CHOISI, celui-ci est
    // deviné d'après ce qui a été tapé.
    if (!correct && !misconception && Array.isArray(item.diagnostics)) {
        const vu = item.diagnostics.find(d => pareil(d.value, given));
        if (vu && vu.why) misconception = vu.why;
    }
    return {
        correct,
        expected: item.answer,
        misconception,
        explanation: item.explanation
    };
}

/**
 * LA MARQUE QU'UN ÉNONCÉ POSE LÀ OÙ IL VEUT SA BARRE D'OUTILS — voir
 * `enonceEtOutils` (activities/outils.js). Ici et non là-bas : un générateur
 * qui importerait une activité tirerait l'écran dans des modules qui doivent
 * pouvoir tourner sans lui.
 */
export const OUTILS_ICI = '<span data-outils-ici></span>';

/** Aide de niveau `index`, ou null s'il n'y en a plus. */
export function hintAt(item, index) {
    return item.hints && index < item.hints.length ? item.hints[index] : null;
}

/** Le dessin qui accompagne l'aide de niveau `index`, s'il y en a un. */
export function schemaAt(item, index) {
    return (item && item.schemas && item.schemas[index]) || null;
}

/**
 * Adapte un Item pour une activité qui n'accepte que des choix alors que
 * l'item est numérique : on fabrique des propositions autour de la réponse.
 * Évite d'avoir à écrire deux variantes de chaque générateur.
 */
export function toChoices(item, rng, count = 3) {
    if (item.choices) return item;
    const answer = Number(item.answer);
    if (isNaN(answer)) return item;
    const vals = new Set([answer]);
    let guard = 0;
    while (vals.size < count && guard++ < 200) {
        const delta = rng.int(1, Math.max(2, Math.round(Math.abs(answer) * 0.2) + 3));
        const candidate = answer + (rng.bool() ? delta : -delta);
        if (candidate >= 0) vals.add(candidate);
    }
    return {
        ...item,
        answerKind: 'choice',
        choices: rng.shuffle([...vals]).map(v => ({ value: v, label: v, correct: v === answer }))
    };
}

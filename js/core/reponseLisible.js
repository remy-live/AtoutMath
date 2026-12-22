// LA RÉPONSE TELLE QU'UN ÉLÈVE LA LIT.
//
// Une question range sa réponse sous une forme faite pour JUGER, pas pour
// lire : « ok » pour la proposition juste d'un QCM de développement, « faux1 »
// pour un leurre, « 8|35 » pour les deux cases d'une fraction, « 8.01 » avec
// un point, « secantes » sans accent. Le balayage de décembre (docs/audit-
// 2026-12.md, lignes A1 et A2) les a trouvées toutes à l'écran :
//
//   · en interrogation, « La bonne réponse était : ok » — 74 exercices sur 309,
//     avec le réglage par défaut ;
//   · au bilan et au carnet, « Ta réponse : faux1 — attendu : ok », et
//     « attendu : 8.01 » sous « Écris 801/100 avec une virgule ».
//
// « Montre-moi » savait déjà lire une réponse (`answerLabelOf`, dans
// `activities/choice.js`) ; la correction d'interrogation et le journal, non.
// La règle vit maintenant ici, une fois, sans DOM ni réseau, pour qu'une
// épreuve sous Node puisse la tenir.
//
// CE QUI EN SORT EST DU TEXTE, jamais du balisage : il part au journal, au
// PDF et à la voix. C'est l'affichage qui l'empile (`afficherEnColonnes`) —
// « 3/8 » rangé ici devient une fraction en colonnes à l'écran.

import { lireUneMesure } from './uniteEcrite.js';

const ESPACE_INSECABLE = ' ';

// LES CHIFFRES EN EXPOSANT, pour rendre « x<sup>2</sup> » lisible en texte :
// « x2 + 6x + 9 » se lisait « x deux », le carré avait disparu.
const EXPOSANTS = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '-': '⁻', '−': '⁻' };

const ENTITES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': '\'', '&nbsp;': ESPACE_INSECABLE, '&times;': '×', '&minus;': '−' };

/**
 * LE TEXTE D'UN LIBELLÉ DE PROPOSITION. Un libellé peut porter une fraction
 * empilée, un exposant, et parfois un DESSIN (les notations [AB], (AB) se
 * choisissent sur un schéma). Un dessin ne se dit pas en mots : on rend alors
 * une chaîne vide, et l'appelant choisit une autre phrase.
 */
export function texteDuLibelle(libelle) {
    let t = String(libelle == null ? '' : libelle);
    if (!t.includes('<') && !t.includes('&')) return t.trim();
    // UN DESSIN QUI SE NOMME SE LIT PAR SON NOM : les intervalles de seconde
    // se choisissent sur une droite graduée dont l'`aria-label` dit
    // « ]−∞ ; 7[ » — c'est aussi ce que lit le lecteur d'écran.
    t = t.replace(/<svg\b[^>]*?aria-label="([^"]*)"[^>]*>[\s\S]*?<\/svg>/gi, ' $1 ');
    t = t.replace(/<svg[\s\S]*?<\/svg>/gi, '');
    t = t.replace(/<span class="fraction-num">([\s\S]*?)<\/span>\s*<span class="fraction-den">([\s\S]*?)<\/span>/g,
        (_, h, b) => `${h.replace(/<\/?[a-z][^<>]*>/gi, '')}/${b.replace(/<\/?[a-z][^<>]*>/gi, '')}`);
    t = t.replace(/<sup>([\s\S]*?)<\/sup>/g, (_, e) => {
        const nu = e.replace(/<\/?[a-z][^<>]*>/gi, '');
        return [...nu].every(c => EXPOSANTS[c]) ? [...nu].map(c => EXPOSANTS[c]).join('') : `^${nu}`;
    });
    // UNE BALISE COMMENCE PAR UNE LETTRE : « x < 3 ou x > 5 » est une
    // inéquation, pas une balise, et un motif plus large l'avalait (mesuré sur
    // les intervalles de seconde : il ne restait que « x  5 »).
    t = t.replace(/<\/?[a-z][a-z0-9]*(?:\s[^<>]*)?>/gi, '');
    t = t.replace(/&[a-z]+;|&#\d+;/g, (e) => ENTITES[e] || e);
    return t.replace(/\s+/g, ' ').trim();
}

/** « 8.01 » → « 8,01 », « -3 » → « −3 ». Ce qui n'est pas un nombre passe tel quel. */
export function nombreLisible(v) {
    const t = String(v == null ? '' : v).trim();
    if (!/^-?\d+(\.\d+)?$/.test(t)) return t;
    return t.replace('.', ',').replace(/^-/, '−');
}

// DEUX CASES POSÉES DANS UNE FRACTION EMPILÉE se lisent « a/b » — et non
// « a ; b ». L'énoncé le dit lui-même : la case 0 est au numérateur, la case
// 1 au dénominateur. On le lit là plutôt que de le faire déclarer à chacun des
// générateurs qui posent une fraction à trous (lire, graduer, inverser,
// probabilité…), y compris ceux qu'on n'a pas encore écrits.
function casesDUneFraction(item) {
    const h = String((item.prompt && item.prompt.html) || '');
    return /fraction-num"[^>]*>\s*<[^>]*data-trou="0"/.test(h)
        && /fraction-den"[^>]*>\s*<[^>]*data-trou="1"/.test(h);
}

// LES GENRES DE RÉPONSE QUI SONT UNE SÉRIALISATION : une grille remplie, une
// figure posée, un programme. Les écrire en toutes lettres ne dirait rien
// (« 3241|2134|1423|4312 ») ; l'activité montre la solution sur la grille.
const ILLISIBLES = new Set(['grid', 'figure', 'scratch', 'piece', 'element']);

/**
 * UNE VALEUR RANGÉE (la réponse attendue, OU celle que l'élève a donnée), dite
 * en français. Rend `null` quand elle ne se dit pas en mots.
 *
 * @param {object} item  la question (`makeItem`)
 * @param {string|number} valeur
 * @returns {string|null}
 */
export function valeurLisible(item, valeur) {
    if (valeur == null || !item) return valeur == null ? '' : String(valeur);
    const v = String(valeur);
    const meta = item.meta || {};

    // UNE PROPOSITION : son libellé. `texte` l'emporte sur `label` — c'est la
    // même règle que « Montre-moi ».
    if (Array.isArray(item.choices) && item.choices.length) {
        const c = item.choices.find(x => String(x.value) === v);
        if (c) {
            const lu = c.texte ? String(c.texte) : texteDuLibelle(c.label !== undefined ? c.label : c.value);
            return lu || null;
        }
    }
    // CE QUE LE GÉNÉRATEUR VEUT QU'ON LISE, quand il le dit — pour SA réponse.
    if (meta.reponseLisible != null && v === String(item.answer)) return String(meta.reponseLisible);
    if (item.answerKind === 'point' && v === String(item.answer) && meta.x !== undefined) {
        return `(${nombreLisible(meta.x)} ; ${nombreLisible(meta.y)})`;
    }
    if (ILLISIBLES.has(item.answerKind)) return null;

    // PLUSIEURS CASES : « a|b ». Le générateur dit comment elles se lisent
    // (`meta.lectureDesCases`, « {0}/{1} » pour une fraction, « {0} h {1} min »
    // pour une durée) ; à défaut, on les sépare par un point-virgule, ce qui
    // n'est jamais faux — alors qu'une barre verticale n'est pas un signe
    // qu'on écrit en mathématiques.
    const cases = v.split('|');
    if (cases.length > 1) {
        const lues = cases.map(nombreLisible);
        const lecture = typeof meta.lectureDesCases === 'string' ? meta.lectureDesCases
            : (cases.length === 2 && casesDUneFraction(item)) ? '{0}/{1}' : null;
        if (lecture) return lecture.replace(/\{(\d+)\}/g, (_, i) => lues[Number(i)] ?? '');
        return lues.join(' ; ');
    }

    const nombre = nombreLisible(v);
    const unite = meta.unit ? String(meta.unit) : '';
    // SAUF SI L'ÉLÈVE L'A ÉCRITE LUI-MÊME : « 48 cm² » deviendrait « 48 cm² cm² ».
    if (unite && /^[−-]?\d/.test(nombre) && !lireUneMesure(nombre)) {
        return unite.startsWith('°') ? nombre + unite : nombre + ESPACE_INSECABLE + unite;
    }
    return nombre;
}

/** La bonne réponse d'une question, dite en français ; `null` si elle ne se dit pas. */
export function reponseLisibleDe(item) {
    if (!item) return null;
    if (item.meta && item.meta.reponseLisible != null) return String(item.meta.reponseLisible);
    if (Array.isArray(item.choices)) {
        const bonne = item.choices.find(c => c.correct);
        if (bonne) return valeurLisible(item, bonne.value);
    }
    return valeurLisible(item, item.answer);
}

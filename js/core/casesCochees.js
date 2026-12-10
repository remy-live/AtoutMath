// LES CASES COCHÉES D'UN RÉGLAGE QUI ÉTAIT UN MENU — remarque 160.
//
// Rémy, devant la liste des menus déroulants restés au catalogue : « Tous ».
// Cinq réglages passent en cases — les figures de « Coder une figure », le
// programme de l'automate, le vocabulaire du pendu, les facteurs du Chasseur
// de diviseurs, le segment de la Chute des décimaux — et l'on tire, à chaque
// question, parmi ce qui est coché.
//
// UNE ÉTAPE ENREGISTRÉE AVANT GARDE SON SENS. Le menu écrivait UNE valeur
// (« moyen », 3, « droites ») ; les cases écrivent une liste. On relit donc
// les deux : une valeur seule devient la liste d'un élément, et les anciennes
// valeurs qui désignaient un ensemble (« toutes », « droites ») se relisent par
// `ancien`. Aucune case cochée est un état de travail : on retombe sur le
// défaut, comme `marchesCochees` retombe sur la liste entière.
//
// Module sans import : le catalogue et les jeux peuvent l'appeler tous deux.

/**
 * @param {*}        brut    ce que l'étape a enregistré : liste, valeur seule, ou rien
 * @param {Array}    valides les valeurs des cases, dans l'ordre du panneau
 * @param {Object}   [o]
 * @param {Object}   [o.ancien]  { ancienneValeur: [valeurs…] }
 * @param {Array}    [o.defaut]  sans rien de lisible ; toutes les cases sinon
 * @returns {Array<string>} les valeurs retenues, dans l'ordre des cases
 */
export function casesCochees(brut, valides, o = {}) {
    const liste = (valides || []).map(String);
    const defaut = (o.defaut || liste).map(String);
    const voulues = new Set();
    const lire = (v) => {
        if (v === undefined || v === null || v === '') return;
        const s = String(v);
        const ancien = o.ancien && o.ancien[s];
        if (Array.isArray(ancien)) ancien.forEach(a => voulues.add(String(a)));
        else voulues.add(s);
    };
    if (Array.isArray(brut)) brut.forEach(lire);
    else lire(brut);
    const out = liste.filter(v => voulues.has(v));
    return out.length ? out : defaut.filter(v => liste.includes(v));
}

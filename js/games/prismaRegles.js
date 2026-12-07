// PRISMA 6ÈME — LES RÈGLES QUI NE DESSINENT RIEN.
//
// Les réglages du professeur, les verrous qu'ils posent, et la compétence de
// chaque réponse. À part de games/prisma.js parce que celui-ci hérite de
// BaseGame, qui touche au document dès l'import : ici, rien ne dépend du
// navigateur, et tests/prisma.test.mjs lit ces règles directement.

/** Les sept chapitres de la campagne, tels que l'écran des niveaux les nomme. */
export const CHAPITRES_PRISMA = {
    all: 'Tous les chapitres',
    1: 'Ch.1 Divisibilité', 2: 'Ch.2 ×10 / ×100', 3: 'Ch.3 Fractions', 4: 'Ch.4 Encadrer',
    5: 'Ch.5 Cycles', 6: 'Ch.6 Maîtrise', 7: 'Ch.7 Chemins & Limite'
};
export const THEMES_PRISMA = { all: 'Tout mélangé', div: 'Divisibilité', dec: 'Décimaux', frac: 'Fractions & %' };
export const DIFFICULTES_PRISMA = { 1: 'Apprenti', 2: 'Architecte', 3: 'Archimède' };

export const reglage = (table, v, defaut) => (Object.prototype.hasOwnProperty.call(table, String(v)) ? String(v) : defaut);

/**
 * LES VERROUS DU PROFESSEUR. Dans une séance réglée sur « Ch.3 Fractions »,
 * l'élève ne voit que les niveaux du chapitre 3 : un élève qui part en
 * divisibilité ne fait pas le travail donné. Même règle que les tables de
 * Star Multi. Sur « L'élève choisit », rien n'est verrouillé.
 */
export function verrousPrisma(params = {}) {
    const depart = reglage({ menu: 1, campagne: 1, infini: 1 }, params.depart, 'menu');
    const regles = [];
    if (depart === 'campagne') {
        regles.push('#btn-open-endless { display: none !important; }');
        const chap = reglage(CHAPITRES_PRISMA, params.chapitre, 'all');
        if (chap !== 'all') regles.push(`.chap-filter-btn:not([data-chap="${chap}"]) { display: none !important; }`);
    } else if (depart === 'infini') {
        regles.push('#btn-open-campaign { display: none !important; }');
        const theme = reglage(THEMES_PRISMA, params.theme, 'all');
        const diff = reglage(DIFFICULTES_PRISMA, params.difficulte, '1');
        regles.push(`.endless-theme-btn:not([data-theme="${theme}"]) { display: none !important; }`);
        regles.push(`.endless-diff-btn:not([data-diff="${diff}"]) { display: none !important; }`);
    }
    return regles.join('\n');
}

const PUISSANCES_DE_DIX = new Set([10, 100, 1000, 0.1, 0.01, 0.001]);

/**
 * LA COMPÉTENCE D'UNE RÉPONSE, LUE SUR LA TUILE QUI L'A POSÉE.
 *
 * Un « 1,25 + 3/4 » et un « 4,7 × 100 » ne disent pas la même chose d'un
 * élève : le premier est l'écriture décimale d'une fraction, le second le
 * déplacement de la virgule. Le carnet les range donc chacun à sa place —
 * les mêmes que le reste du catalogue de sixième :
 *
 *   · un pont PAIR / IMPAIR             → num.parite
 *   · un pont DIV. 3, 4, 5, 9           → num.arith.decomposition, comme
 *     l'exercice des critères de divisibilité (data/numeration.js) ;
 *   · un pont ENTIER / DÉCIMAL          → num.decimal.parties
 *   · un pont « 3,6 < x < 3,7 »         → num.dec.encadrer
 *   · un pont « < 10 », « > 80 »        → num.dec.compare
 *   · une tuile « × 3/4 »               → num.probleme.fraction (les 3/4 d'un nombre)
 *   · une tuile « + 1/2 »               → num.decimal.fraction
 *   · × ou ÷ par 10, 100, 1000, 0,1…    → num.dec.puissances10
 *   · les autres ×, ÷, +, −, %          → leur opération.
 */
export function competencePrisma(r = {}) {
    const t = r.tuile || {};
    if (r.quoi === 'pont' || t.type === 'bridge') {
        const c = String(t.cond || '');
        if (c === 'PAIR' || c === 'IMPAIR') return 'num.parite';
        if (c.startsWith('DIV')) return 'num.arith.decomposition';
        if (c === 'ENTIER' || c === 'DÉCIMAL') return 'num.decimal.parties';
        if (/<.*x.*</.test(c)) return 'num.dec.encadrer';
        if (/^[<>]/.test(c.trim())) return 'num.dec.compare';
        return null;
    }
    if (t.num !== undefined && t.den !== undefined) return 'num.probleme.fraction';
    const fraction = typeof t.dispVal === 'string' && t.dispVal.includes('/');
    if (fraction) return t.op === '×' ? 'num.probleme.fraction' : 'num.decimal.fraction';
    const v = Number(t.val);
    if (t.op === '×' || t.op === '÷') {
        if (PUISSANCES_DE_DIX.has(v)) return 'num.dec.puissances10';
        return t.op === '×' ? 'num.mult.sens' : 'num.div.quotient';
    }
    if (t.op === '+') return 'num.add.entiers';
    if (t.op === '-') return 'num.sub.entiers';
    if (t.op === '+%' || t.op === '-%') return 'num.pourcentage.part';
    return null;
}

/** Les quatre premiers chapitres ont un sujet, et leur nom le dit. */
export const COMPETENCE_DU_CHAPITRE = {
    1: 'num.arith.decomposition', 2: 'num.dec.puissances10', 3: 'num.decimal.fraction', 4: 'num.dec.encadrer'
};

/**
 * LA COMPÉTENCE D'UN PORTAIL : CE QUE LE NIVEAU ENSEIGNE, PAS CE QU'IL FAIT
 * CALCULER LE PLUS.
 *
 * La première version prenait la compétence la plus fréquente parmi les
 * calculs du niveau. MESURÉ dans tools/sondePrisma.mjs : « Le Sentier
 * Impair » rangeait son portail en ADDITION — un « + 2 » et un pont IMPAIR
 * font égalité, et l'addition arrivait la première. Or le niveau existe pour
 * le pont : ajouter 2 n'est que le moyen d'y arriver.
 *
 *   · chapitres 1 à 4 : leur sujet. Au chapitre 1, un niveau dont tous les
 *     ponts sont PAIR ou IMPAIR travaille la parité, les autres les critères
 *     de divisibilité ;
 *   · chapitres 5 à 7 et défi infini, qui mêlent tout : la compétence la plus
 *     travaillée dans le niveau (« comptes » : compétence → nombre de calculs).
 */
export function competenceDuPortail(niveau, comptes = new Map()) {
    const chap = niveau ? Number(niveau.chapter) : 0;
    if (chap === 1) {
        const conds = (niveau.tiles || []).filter((t) => t.type === 'bridge').map((t) => t.cond);
        if (conds.length && conds.every((c) => c === 'PAIR' || c === 'IMPAIR')) return 'num.parite';
    }
    if (COMPETENCE_DU_CHAPITRE[chap]) return COMPETENCE_DU_CHAPITRE[chap];
    let choisie = null, plus = 0;
    comptes.forEach((n, c) => { if (n > plus) { plus = n; choisie = c; } });
    return choisie;
}

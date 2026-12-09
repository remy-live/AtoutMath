// DIVI-BULLES ET BUBBLE MATH — ce qui se calcule, sans écran.
//
// ───────────────────────────────────────────────────────────────────────────
//
// Les vagues, les paires et les familles sont CELLES DE RÉMY (sa page
// « arcade_math_lab_pang_bubble », jointe le 8 décembre, remarque 130),
// recopiées dans l'ordre. Elles vivent ici, à part du moteur, pour que
// tests/arcadeLab.test.mjs les CALCULE : chaque nombre d'une vague doit se
// décomposer jusqu'à 1 avec 2, 3, 5 et 7 seulement ; chaque fraction doit
// devenir irréductible avec eux ; chaque paire doit faire 100, ou 90° ;
// chaque famille doit réunir des écritures du même nombre.
//
// Ses listes étaient toutes justes. Ce qui change ici, c'est ce qui DISAIT la
// réponse sans qu'on la calcule — Rémy, remarque 130, « Couleurs sans lien » :
// dans Bubble Math, chaque famille avait SA couleur (20 et 80 en bleu ; 1/2,
// 0,5 et 50 % aussi), et l'on gagnait en associant les couleurs. Dans
// Divi-Bulles, la couleur d'une bulle était celle du bouton du diviseur qui
// la coupait (vert pour un multiple de 7, comme « ÷7 »). Les couleurs se
// tirent maintenant au hasard, sans aucun lien avec la valeur.

/** Les quatre « harpons » de Divi-Bulles : les nombres premiers jusqu'à 7. */
export const DIVISEURS = [2, 3, 5, 7];

export function pgcd(a, b) {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b !== 0) {
        const t = b;
        b = a % b;
        a = t;
    }
    return a;
}

/** Le plus petit facteur premier de n parmi 2, 3, 5, 7, 11, 13 — sa page. */
export function plusPetitFacteurPremier(n) {
    if (n <= 1) return 1;
    for (const p of [2, 3, 5, 7, 11, 13]) if (n % p === 0) return p;
    return n;
}

// ── DIVI-BULLES ───────────────────────────────────────────────────────────

export const MODES_DIVI = { arith: '🔢 Arithmétique', frac: '➗ Fractions', boss: '👑 Défi Boss' };
export const RYTHMES_DIVI = { pose: '🐢 Posé', arcade: '🔥 Arcade' };

/** Ce qu'une vague réussie fait travailler, selon le mode. */
export const COMPETENCE_DIVI = {
    arith: 'num.arith.decomposition',
    boss: 'num.arith.decomposition',
    frac: 'num.frac.simplification'
};

/** Ses vagues de nombres : chacun se décompose jusqu'à 1 avec 2, 3, 5, 7. */
export const VAGUES_NOMBRES = [
    [{ val: 12 }, { val: 15 }],
    [{ val: 24 }, { val: 35 }],
    [{ val: 42 }, { val: 60 }],
    [{ val: 72 }, { val: 70 }, { val: 18 }],
    [{ val: 105 }, { val: 120 }, { val: 84 }],
    [{ val: 210 }, { val: 140 }, { val: 90 }]
];

/** Ses vagues de fractions : chacune devient irréductible avec 2, 3, 5, 7. */
export const VAGUES_FRACTIONS = [
    [{ num: 12, den: 18 }, { num: 15, den: 25 }],
    [{ num: 24, den: 36 }, { num: 14, den: 21 }],
    [{ num: 30, den: 45 }, { num: 28, den: 42 }],
    [{ num: 36, den: 60 }, { num: 42, den: 70 }],
    [{ num: 60, den: 90 }, { num: 35, den: 49 }, { num: 18, den: 24 }]
];

/** Ses boss : 420 = 2² × 3 × 5 × 7, et ainsi de suite jusqu'à 2 520. */
export const BOSS = [420, 630, 840, 1260, 2520];

/**
 * Les couleurs des bulles, TIRÉES AU HASARD — et choisies hors des quatre
 * couleurs des diviseurs (cyan, violet, ambre, émeraude), pour qu'aucune
 * bulle n'ait l'air d'appeler un bouton.
 */
export const COULEURS_BULLES = ['#f472b6', '#fb923c', '#e879f9', '#818cf8', '#f87171'];

// ── BUBBLE MATH ───────────────────────────────────────────────────────────

export const MODES_BUBBLE = {
    tables: '✖️ Tables',
    comp100: '💯 Compléments à 100',
    comp90: '📐 Angles complémentaires',
    equiv: '⚖️ Équivalences'
};
export const FILTRES_TABLES = { all: 'Toutes 2–9', hard: 'Tables 6–9', easy: 'Tables 2–5' };

/** Ses paires dont la somme fait 100. */
export const PAIRES_100 = [[20, 80], [37, 63], [45, 55], [25, 75], [32, 68], [16, 84]];
/** Ses paires d'angles complémentaires (somme 90°). */
export const PAIRES_90 = [[30, 60], [38, 52], [45, 45], [25, 65], [18, 72], [40, 50]];

/**
 * « 50 % » : une espace insécable avant le signe, comme le veut l'écriture
 * française — sa page écrivait « 50% ». Écrite par son code et non tapée :
 * une espace insécable ne se voit pas dans un fichier.
 */
export const POURCENT = `${String.fromCharCode(160)}%`;

/** Ses familles d'écritures d'un même nombre (fraction, décimal, pourcentage). */
export const FAMILLES = [
    { key: 'half', labels: ['1/2', '0,5', `50${POURCENT}`], valeur: 0.5 },
    { key: 'quarter', labels: ['1/4', '0,25', `25${POURCENT}`], valeur: 0.25 },
    { key: 'threeQ', labels: ['3/4', '0,75', `75${POURCENT}`], valeur: 0.75 },
    { key: 'fifth', labels: ['1/5', '0,2', `20${POURCENT}`], valeur: 0.2 },
    { key: 'threeF', labels: ['3/5', '0,6', `60${POURCENT}`], valeur: 0.6 },
    { key: 'tenth', labels: ['1/10', '0,1', `10${POURCENT}`], valeur: 0.1 }
];

/** Ce qu'une association réussie fait travailler, selon le mode. */
export function competenceBubble(mode, item) {
    if (mode === 'tables') {
        const a = item && /^(\d+)×/.exec(item.expr || '');
        return a ? `num.mult.table.${Number(a[1])}` : 'num.mult.sens';
    }
    if (mode === 'comp100') return 'num.complement';
    if (mode === 'comp90') return 'geo.angles.relations';
    return 'num.decimal.fraction';
}

/** Les faits des tables, selon le filtre de sa page. */
export function faitsDesTables(filtre = 'all') {
    let facteurs = [2, 3, 4, 5, 6, 7, 8, 9];
    // UNE LISTE DE TABLES COCHÉES (remarque 145) : la 7 et la 8, en entier.
    if (Array.isArray(filtre) && filtre.length) facteurs = filtre.map(Number);
    else if (filtre === 'hard') facteurs = [6, 7, 8, 9];
    else if (filtre === 'easy') facteurs = [2, 3, 4, 5];
    const faits = [];
    for (const a of facteurs) {
        for (let b = 2; b <= 9; b++) {
            if (filtre === 'easy' && b > 6) continue;
            faits.push({ expr: `${a}×${b}`, prod: a * b, key: `prod_${a * b}` });
        }
    }
    return faits;
}

/** La valeur d'une écriture de famille : « 1/2 », « 0,5 » ou « 50 % ». */
export function valeurDEcriture(label) {
    const t = String(label).replace(POURCENT, '%').replace(/\s/g, '');
    let m;
    if ((m = /^(\d+)\/(\d+)$/.exec(t))) return Number(m[1]) / Number(m[2]);
    if ((m = /^(\d+)%$/.exec(t))) return Number(m[1]) / 100;
    return Number(t.replace(',', '.'));
}

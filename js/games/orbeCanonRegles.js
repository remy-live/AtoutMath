// ORBE-CANON — LES BILLES À CALCULS.
//
// ───────────────────────────────────────────────────────────────────────────
//
// RÉMY, 15 décembre, en joignant sa page « Orbe-Canon : Overdrive » : « tu
// peux me l'inclure en tant que jeu ». Sa page n'a aucune mathématique : on y
// aligne trois billes de même COULEUR. Devant deux façons de l'en doter, il a
// répondu « le A et le C, ce serait un réglage » :
//
//   · A, « Billes à calculs » : chaque bille porte un nombre ou un calcul, et
//     l'on aligne des billes de même VALEUR — 12, 3×4 et 2×6 vont ensemble ;
//   · C, « Couleurs seules » : le jeu tel qu'il l'a écrit, sans note.
//
// CE FICHIER EST LE MODE A, ET RIEN D'AUTRE : quelles valeurs, et comment les
// écrire. Il ne connaît ni le canevas ni la séance — c'est ce qui permet de
// l'éprouver sans navigateur (tests/orbeCanon.test.mjs).
//
// LA COULEUR NE DIT RIEN EN MODE A. Une bille garde, dans le moteur, l'indice
// de sa « famille » (c'est ce qui fait éclater trois billes voisines), mais
// toutes sont peintes de la même teinte : si la couleur suivait la valeur,
// l'élève alignerait les couleurs sans jamais calculer.

/** Les familles de calcul, telles que le réglage de la séance les nomme. */
export const OPERATIONS_OC = {
    tables: 'Tables de multiplication',
    additions: 'Additions',
    melange: 'Les deux'
};

/** Le vrai signe moins n'a pas sa place ici : tout est positif. Le × est le vrai ×. */
const FOIS = '×';

/**
 * TOUTES LES FAÇONS D'ÉCRIRE `v`, la valeur nue comprise.
 *
 * Tables : a × b avec 2 ≤ a, b ≤ 10 (on écrit 3×4 ET 4×3 : ce sont deux billes
 * différentes à l'œil, et les reconnaître égales est le travail). Pas de 1×12 :
 * multiplier par un ne fait rien calculer.
 * Additions : a + b avec 1 ≤ a, b, pour des valeurs jusqu'à 20.
 */
export function ecrituresDe(v, op) {
    const out = [String(v)];
    if (op === 'tables' || op === 'melange') {
        for (let a = 2; a <= 10; a++) {
            if (v % a === 0 && v / a >= 2 && v / a <= 10) out.push(`${a}${FOIS}${v / a}`);
        }
    }
    if (op === 'additions' || op === 'melange') {
        if (v <= 20) for (let a = 1; a < v; a++) out.push(`${a}+${v - a}`);
    }
    return [...new Set(out)];
}

/** La valeur d'une écriture : « 3×4 » → 12, « 7+5 » → 12, « 12 » → 12. */
export function valeurDe(ecriture) {
    const s = String(ecriture);
    if (s.includes(FOIS)) { const [a, b] = s.split(FOIS).map(Number); return a * b; }
    if (s.includes('+')) { const [a, b] = s.split('+').map(Number); return a + b; }
    return Number(s);
}

// LES VALEURS QUI SE PRÊTENT AU JEU : au moins deux écritures CALCULÉES, sans
// quoi une famille se reconnaîtrait au seul nombre nu. Pour les tables, on
// écarte les carrés seuls (49 = 7×7 n'a qu'un calcul) ; pour les additions,
// tout nombre de 6 à 18 en a plusieurs.
const CANDIDATES = {
    tables: [12, 16, 18, 20, 24, 30, 36, 40],
    additions: [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18],
    melange: [8, 9, 10, 12, 14, 15, 16, 18, 20]
};

/**
 * LES VALEURS D'UNE PARTIE : `combien` valeurs différentes, une par famille.
 * Elles sont assez éloignées pour qu'on ne les confonde pas d'un coup d'œil
 * (deux d'écart au moins), et chacune a au moins deux calculs.
 */
export function tirerValeurs(rng, op = 'tables', combien = 5) {
    const pool = (CANDIDATES[op] || CANDIDATES.tables)
        .filter(v => ecrituresDe(v, op).length >= 3);
    const melange = pool.slice();
    for (let i = melange.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [melange[i], melange[j]] = [melange[j], melange[i]];
    }
    const choisies = [];
    for (const v of melange) {
        if (choisies.length >= combien) break;
        if (choisies.every(c => Math.abs(c - v) >= 2)) choisies.push(v);
    }
    // Repli : si l'écart de deux a trop filtré, on complète sans lui.
    for (const v of melange) {
        if (choisies.length >= combien) break;
        if (!choisies.includes(v)) choisies.push(v);
    }
    return choisies;
}

/**
 * L'ÉCRITURE D'UNE BILLE NEUVE. Le nombre nu sort une fois sur quatre : assez
 * pour servir de repère, pas assez pour qu'on joue sans calculer.
 */
export function etiquette(rng, v, op = 'tables') {
    const toutes = ecrituresDe(v, op);
    const calculs = toutes.slice(1);
    if (!calculs.length || rng() < 0.25) return String(v);
    return calculs[Math.floor(rng() * calculs.length)];
}

// LES OUTILS DU CHAPITRE 3 DU LIVRE DE SIXIÈME, « Ranger, encadrer, arrondir » (pages 21 à 30) : des nombres décimaux comptés en MILLIÈMES ENTIERS, jamais en virgule flottante (5,96 arrondi au dixième doit faire 6, pas 5,999…).
// Chaque page écrit ses nombres comme l'élève les lit, « 3,12 » ; verifier() les relit ici. Le décor et les personnages restent dans chaque page.
export { RIEN, alea, boucle, boules, caillou, casesA, courbe, crayon, doux, etoile, n1, oval, part, rect, semis, seul, suite, vers } from './outils-5-16.mjs';
/** « 3,12 » → 3120 millièmes. */
export const mil = (s) => { const m = String(s).match(/^(\d+)(?:,(\d{1,3}))?$/); if (!m) throw new Error('nombre illisible : ' + s); return +m[1] * 1000 + +(m[2] || '').padEnd(3, '0'); };
export const UNITE = 1000, DIXIEME = 100, CENTIEME = 10;
/** La valeur arrondie, en millièmes, au rang donné (UNITE, DIXIEME, CENTIEME). Un nombre à mi-chemin est refusé : la page ne doit pas dépendre d'une convention. */
export const arrondi = (v, rang) => { const r = v % rang; if (r * 2 === rang) throw new Error(`${v} millièmes : à mi-chemin`); return v - r + (r * 2 > rang ? rang : 0); };
/** a < x < b, tous écrits « 3,12 ». */
export const entre = (a, x, b) => mil(a) < mil(x) && mil(x) < mil(b);
/** Du plus petit au plus grand ; deux nombres égaux, et la page est fausse. L : une liste, f : ce qu'on compare (« 3,12 »). */
export const range = (L, f = (x) => x) => { const R = [...L].sort((a, b) => mil(f(a)) - mil(f(b))); R.forEach((x, i) => { if (i && mil(f(x)) === mil(f(R[i - 1]))) throw new Error('deux nombres égaux : ' + f(x)); }); return R; };
/** Toutes les façons de ranger k objets de L, dans l'ordre. */
export const arrangements = (L, k) => k ? L.flatMap((x, i) => arrangements(L.filter((_, j) => j !== i), k - 1).map(r => [x, ...r])) : [[]];

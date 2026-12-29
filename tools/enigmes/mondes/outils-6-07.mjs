// LES OUTILS DU CHAPITRE 7 DE SIXIÈME, « Les fractions, des nombres » (pages 61 à 70) : une fraction y est un NOMBRE, un quotient de deux entiers, une place sur une droite.
// Tout se calcule en entiers : [a, b] est « a divisé par b », jamais un nombre à virgule (en machine, 0,1 + 0,2 ne fait pas 0,3).
// Le crayon, les étoiles, les textes en courbe viennent du chapitre 16 de cinquième ; le calcul exact, du chapitre 5. On les emprunte sans les ouvrir.
import { n1, suite } from './kit.mjs'; import { frac } from './maths.mjs';
export { alea, lum, melange, mele, n1, suite } from './kit.mjs'; export { FR, axe, frac, nb } from './maths.mjs';
export { boucle, boules, caillou, casesA, courbe, crayon, doux, etoile, oval, part, rect, RIEN, semis, vers } from './outils-5-16.mjs';
export { aire, calcul, compare, irr, ligne, moins, pareil, plus, secteur } from './outils-5-05.mjs';
/** Une chose vraie, ou la page est fausse et le dit. */
export const exige = (v, quoi) => { if (!v) throw new Error('faux : ' + quoi); return v; };
/** Le seul élément de L qui vérifie f. */
export const seul = (L, f, quoi = 'réponse') => { const R = L.filter(f); if (R.length !== 1) throw new Error(`${quoi} : ${R.length} possibles`); return R[0]; };
const sans = (n, p) => n % p === 0 ? sans(n / p, p) : n, pgcd = (a, b) => b ? pgcd(b, a % b) : a;
/** Ce qu'est le nombre a sur b : 0, un entier ; 1, un décimal qui n'est pas entier ; 2, ni l'un ni l'autre. Le dénominateur réduit ne garde que des 2 et des 5 quand la division tombe juste. */
export const sorte = ([a, b]) => { const d = b / pgcd(a, b); return d === 1 ? 0 : sans(sans(d, 2), 5) === 1 ? 1 : 2; };
/** L'écriture décimale exacte de a sur b, comme on la pose (« 0,75 »). Refuse ce qui ne tombe pas juste. */
export const virgule = ([a, b]) => { if (sorte([a, b]) === 2) throw new Error(`${a} sur ${b} ne tombe pas juste`); let s = String(Math.floor(a / b)), r = a % b; if (r) s += ','; while (r) { r *= 10; s += Math.floor(r / b); r %= b; } return s; };
/** Les deux entiers qui se suivent et encadrent a sur b ; refuse un entier. */
export const encadre = ([a, b]) => { if (a % b === 0) throw new Error(`${a} sur ${b} est un entier`); const n = Math.floor(a / b); return [n, n + 1]; };
/** Un titre d'affiche : l'ombre franche, le liseré, la lettre. o : comme K.t, plus { ombre, dx, dy, bord, be }. Sur la photocopie : la lettre noire, sans ombre. */
export const titre = (K, x, y, s, z, o = {}) => { const nb = K.nb, be = o.be ?? z * .12, q = (f, e) => `stroke="${f}" stroke-width="${n1(e)}" stroke-linejoin="round" paint-order="stroke" ${o.q || ''}`; return (o.ombre && !nb ? K.decor(K.t(x + (o.dx ?? 5), y + (o.dy ?? 7), s, z, { ...o, f: o.ombre, q: q(o.ombre, be) })) : '') + K.t(x, y, s, z, { ...o, f: nb ? '#111111' : o.f, q: o.bord ? q(nb ? '#ffffff' : o.bord, be) : o.q || '' }); };
/** Une lettre dans sa pastille. o : { fond, F, w, z, e, f, dy } */
export const pastille = (K, x, y, l, r = 28, o = {}) => K.ro(x, y, r, K.nb ? '#ffffff' : o.fond || '#ffffff', K.o(o.e ?? 3.6)) + K.t(x, y + r * .05 + (o.dy || 0), l, o.z || r * 1.5, { F: o.F, w: o.w || 700, f: o.f });
/** « 2 + un tiers », un entier ou une fraction, centré en (x, y). v : un nombre, [a, b], ou [n, [a, b]]. */
export const valeur = (K, x, y, v, z = 40, o = {}) => typeof v === 'number' ? K.t(x, y + z * .03, v, z * (o.k || 1.25), o) : Array.isArray(v[1]) ? K.t(x - z * .78, y + z * .03, v[0], z * 1.15, o) + K.t(x - z * .06, y + z * .02, '+', z, o) + frac(K, x + z * .78, y, v[1][0], v[1][1], z, o) : frac(K, x, y, v[0], v[1], z, o);
/** La même, en fraction exacte. */
export const exacte = (v) => typeof v === 'number' ? [v, 1] : Array.isArray(v[1]) ? [v[0] * v[1][1] + v[1][0], v[1][1]] : v;
/** La distance de deux points ; celle du point P au segment [AB]. */
export const dist2 = (A, B) => Math.hypot(A[0] - B[0], A[1] - B[1]);
export const loinDe = (P, A, B) => { const vx = B[0] - A[0], vy = B[1] - A[1], t = Math.max(0, Math.min(1, ((P[0] - A[0]) * vx + (P[1] - A[1]) * vy) / (vx * vx + vy * vy))); return Math.hypot(P[0] - A[0] - t * vx, P[1] - A[1] - t * vy); };

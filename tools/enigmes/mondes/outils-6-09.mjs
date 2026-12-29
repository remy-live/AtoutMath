// LES OUTILS DU CHAPITRE 9 DE SIXIÈME, « La fraction d'un nombre, les pourcentages » (pages 81 à 90).
// Prendre une fraction d'un nombre, prendre un pourcentage, dire une part en pourcentage : tout se calcule en ENTIERS, et une division qui ne tombe pas juste arrête la page (jamais 0,1 × 230 = 23,000000000000004).
// Le crayon, les étoiles, les textes en courbe viennent du chapitre 16 de cinquième ; on les emprunte sans les ouvrir.
import { n1 } from './kit.mjs';
export { alea, n1, suite } from './kit.mjs'; export { FR, frac } from './maths.mjs';
export { boucle, casesA, crayon, doux, etoile, part, RIEN, semis, vers } from './outils-5-16.mjs';
/** Une chose vraie, ou la page est fausse et le dit. */
export const exige = (v, quoi) => { if (!v) throw new Error('faux : ' + quoi); return v; };
/** Le seul élément de L qui vérifie f. */
export const seul = (L, f, quoi = 'réponse') => { const R = L.filter(f); if (R.length !== 1) throw new Error(`${quoi} : ${R.length} possibles`); return R[0]; };
/** Les a sur b de n. Refuse un résultat qui n'est pas entier. */
export const prendre = ([a, b], n) => { if (a * n % b) throw new Error(`${a} sur ${b} de ${n} ne tombe pas juste`); return a * n / b; };
/** p pour cent de n. */
export const pourcent = (p, n) => prendre([p, 100], n);
/** a sur n, dit en pourcentage : 12 sur 25 → 48. */
export const enPourcent = (a, n) => { if (a * 100 % n) throw new Error(`${a} sur ${n} : pourcentage pas entier`); return a * 100 / n; };
/** Un titre d'affiche : l'ombre franche, le liseré, la lettre. o : comme K.t, plus { ombre, dx, dy, bord, be }. Sur la photocopie : la lettre noire, liseré blanc, sans ombre. */
export const titre = (K, x, y, s, z, o = {}) => { const nb = K.nb, be = o.be ?? z * .12, q = (f, e) => `stroke="${f}" stroke-width="${n1(e)}" stroke-linejoin="round" paint-order="stroke" ${o.q || ''}`; return (o.ombre && !nb ? K.decor(K.t(x + (o.dx ?? 5), y + (o.dy ?? 7), s, z, { ...o, f: o.ombre, q: q(o.ombre, be) })) : '') + K.t(x, y, s, z, { ...o, f: nb ? '#111111' : o.f, q: o.bord ? q(nb ? '#ffffff' : o.bord, be) : o.q || '' }); };
/** La distance du point P au segment [AB]. */
export const loinDe = (P, A, B) => { const vx = B[0] - A[0], vy = B[1] - A[1], t = Math.max(0, Math.min(1, ((P[0] - A[0]) * vx + (P[1] - A[1]) * vy) / (vx * vx + vy * vy))); return Math.hypot(P[0] - A[0] - t * vx, P[1] - A[1] - t * vy); };

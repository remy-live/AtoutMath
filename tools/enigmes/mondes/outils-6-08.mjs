// LES OUTILS DU CHAPITRE 8 DE SIXIÈME, « Comparer et ajouter des fractions » (pages 71 à 80) : égalités, comparaisons, sommes, différences, un entier fois une fraction.
// Tout se calcule en entiers : une fraction est un couple [numérateur, dénominateur], jamais un nombre à virgule (en machine, un tiers plus un sixième ne fait pas un demi).
// Le crayon et les tracés viennent du chapitre 16 de cinquième, le calcul exact du chapitre 5 : on les emprunte sans les ouvrir. Le décor et les personnages restent dans chaque page.
import { frac } from './maths.mjs'; import { plus } from './outils-5-05.mjs';
export { alea, melange, mele, n1, suite } from './kit.mjs'; export { FR, frac } from './maths.mjs';
export { boucle, boules, caillou, casesA, courbe, crayon, doux, etoile, oval, part, rect, RIEN, semis, vers } from './outils-5-16.mjs';
export { aire, calcul, compare, irr, ligne, moins, pareil, plus } from './outils-5-05.mjs';
/** Une chose vraie, ou la page est fausse et le dit. */
export const exige = (v, quoi) => { if (!v) throw new Error('faux : ' + quoi); return v; };
/** Le seul élément de L qui vérifie f. */
export const seul = (L, f, quoi = 'réponse') => { const R = L.filter(f); if (R.length !== 1) throw new Error(`${quoi} : ${R.length} possibles`); return R[0]; };
/** Un entier fois une fraction : autant de fois la fraction, ajoutée à elle-même. Le dénominateur ne bouge pas. */
export const fois = (n, f) => plus(...Array.from({ length: n }, () => f));
/** Un titre d'affiche : l'ombre franche, le liseré, la lettre. o : comme K.t, plus { ombre, dx, dy, bord, be }. Sur la photocopie : la lettre noire, sans ombre. */
export const titre = (K, x, y, s, z, o = {}) => { const nb = K.nb, be = o.be ?? z * .12, q = (f, e) => `stroke="${f}" stroke-width="${Math.round(e * 10) / 10}" stroke-linejoin="round" paint-order="stroke" ${o.q || ''}`; return (o.ombre && !nb ? K.decor(K.t(x + (o.dx ?? 5), y + (o.dy ?? 7), s, z, { ...o, f: o.ombre, q: q(o.ombre, be) })) : '') + K.t(x, y, s, z, { ...o, f: nb ? '#111111' : o.f, q: o.bord ? q(nb ? '#ffffff' : o.bord, be) : o.q }); };
/** Une lettre dans sa pastille. o : { fond, F, w, z, e, f, dy } */
export const pastille = (K, x, y, l, r = 28, o = {}) => K.ro(x, y, r, K.nb ? '#ffffff' : o.fond || '#ffffff', K.o(o.e ?? 3.6)) + K.t(x, y + r * .05 + (o.dy || 0), l, o.z || r * 1.5, { F: o.F, w: o.w || 700, f: o.f });
/** Une coche ou un rond du corrigé, à la couleur de la solution. */
export const cercle = (K, x, y, r, e = 8) => K.corr(K.ro(x, y, r, 'none', K.o(e, '', K.nb ? '#555' : K.ROUGE)));
/** Une fraction de la solution, écrite à la main dans sa case. */
export const reponseFrac = (K, x, y, f, z = 40, o = {}) => K.corr(frac(K, x, y, f[0], f[1], z, { w: 700, f: K.ROUGE, ...o }));

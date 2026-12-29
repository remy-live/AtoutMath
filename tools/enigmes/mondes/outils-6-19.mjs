// LES OUTILS DU CHAPITRE 19 DU LIVRE DE SIXIÈME, « Données et probabilités » (pages 181 à 190) : les bâtons de comptage, les parts d'un disque comptées en huitièmes, les titres et les pastilles. Le décor et les personnages restent dans chaque page.
// Une probabilité se compte en cas entiers (3 sur 8), jamais en virgule : un tiers n'est pas 0,333. Le crayon et les tracés viennent du chapitre 16 de cinquième, qu'on emprunte sans l'ouvrir.
import { n1, suite } from './kit.mjs';
export { alea, melange, mele, n1, suite } from './kit.mjs'; export { FR, frac, nb } from './maths.mjs';
export { boucle, boules, caillou, casesA, courbe, crayon, doux, etoile, oval, part, rect, RIEN, semis, vers } from './outils-5-16.mjs';
/** Une chose vraie, ou la page est fausse et le dit. */
export const exige = (v, quoi) => { if (!v) throw new Error('faux : ' + quoi); return v; };
/** Le seul élément de L qui vérifie f. */
export const seul = (L, f, quoi = 'réponse') => { const R = L.filter(f); if (R.length !== 1) throw new Error(`${quoi} : ${R.length} possibles`); return R[0]; };
/** Exige que chaque valeur soit une seule fois dans la liste, et rend la liste. */
export const unique = (L, quoi = 'valeur') => { if (new Set(L.map(String)).size !== L.length) throw new Error(quoi + ' en double : ' + L); return L; };
export const somme = (L) => L.reduce((a, b) => a + b, 0);
/** Un titre d'affiche : l'ombre franche, le liseré, la lettre. o : comme K.t, plus { ombre, dx, dy, bord, be }. Sur la photocopie : la lettre noire, sans ombre. */
export const titre = (K, x, y, s, z, o = {}) => { const nb = K.nb, be = o.be ?? z * .12, q = (f, e) => `stroke="${f}" stroke-width="${n1(e)}" stroke-linejoin="round" paint-order="stroke" ${o.q || ''}`; return (o.ombre && !nb ? K.decor(K.t(x + (o.dx ?? 5), y + (o.dy ?? 7), s, z, { ...o, f: o.ombre, q: q(o.ombre, be) })) : '') + K.t(x, y, s, z, { ...o, f: nb ? '#111111' : o.f, q: o.bord ? q(nb ? '#ffffff' : o.bord, be) : o.q }); };
/** Une lettre dans sa pastille. o : { fond, F, w, z, e, f, dy } */
export const pastille = (K, x, y, l, r = 28, o = {}) => K.ro(x, y, r, K.nb ? '#ffffff' : o.fond || '#ffffff', K.o(o.e ?? 3.6)) + K.t(x, y + r * .05 + (o.dy || 0), l, o.z || r * 1.5, { F: o.F, w: o.w || 700, f: o.f });
/** Le rond du corrigé, à la couleur de la solution. */
export const cercle = (K, x, y, r, e = 8) => K.corr(K.ro(x, y, r, 'none', K.o(e, '', K.nb ? '#555' : K.ROUGE)));
/** Trois signes de difficulté, dessinés par la page : dessin(plein, i). */
export const signes = (K, x, y, pas, dessin, vertical) => suite(3, i => K.g(x + (vertical ? 0 : i * pas), y + (vertical ? i * pas : 0), dessin(i < K.dur, i))).join('');
/** Des bâtons de comptage, comme on les fait à la main : quatre bâtons debout, le cinquième en travers. (x, y) : le bord gauche, le milieu de la hauteur. o : { h, pas, saut, e, f } ; rend { svg, l: la longueur, dessines: ce qui est vraiment tracé, paquet par paquet }. */
export const batons = (K, x, y, n, o = {}) => { const h = o.h || 60, p = o.pas || 15, j = o.saut || 26, tr = K.o(o.e || 5.4, '', o.f || K.encre), P = [...Array(Math.floor(n / 5)).fill(5), ...(n % 5 ? [n % 5] : [])]; let u = x, s = '';
  P.forEach((k, g) => { for (let i = 0; i < Math.min(k, 4); i++) { const t = ((g * 7 + i * 5) % 5 - 2) * .9; s += K.p(`M${n1(u + i * p + t)} ${n1(y - h / 2 + (i * 3 + g) % 4)}L${n1(u + i * p - t)} ${n1(y + h / 2 - (i + g * 2) % 4)}`, 'none', tr); } if (k === 5) s += K.p(`M${n1(u - p * .72)} ${n1(y + h * .27)}L${n1(u + 3 * p + p * .72)} ${n1(y - h * .27)}`, 'none', tr); u += 3 * p + j + p; });
  return { svg: s, l: u - x - j - p, dessines: P }; };
/** Un œil : le blanc, la prunelle qui regarde vers (u, v), l'éclat. */
export const oeil = (K, x, y, r, u = 0, v = 0, k = .58) => K.ro(x, y, r, '#ffffff', K.o(3.2)) + K.ro(x + u * r * .36, y + v * r * .36, r * k, K.encre, 'stroke="none"') + K.ro(x + u * r * .36 + r * .18, y + v * r * .36 - r * .2, r * .18, '#ffffff', 'stroke="none"');
/** Le miroir : un dessin fait pour la droite (x > 0), répété à gauche. */
export const deux = (K, s) => s + K.g(0, 0, s, 1, 0, -1);

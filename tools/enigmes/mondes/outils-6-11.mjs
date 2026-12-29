// LES OUTILS DU CHAPITRE 11 DE SIXIÈME, « Longueurs et périmètres » (pages 101 à 110) : des longueurs comptées en millimètres entiers, et des tours RELUS sur les points dessinés.
// Le reste vient des tiroirs de cinquième, qu'on emprunte sans les ouvrir.
import { n1, suite } from './kit.mjs'; import { dist } from './outils-5-13.mjs';
export { n1, suite }; export { nb } from './maths.mjs'; export { piste } from './outils-2F.mjs'; export { RIEN, aire, boucle, caillou, courbe, cote, crayon, dist, doux, droit, etoile, oval, rect, semees, semis, trace, vers } from './outils-5-13.mjs';
export const exige = (v, quoi) => { if (!v) throw new Error('faux : ' + quoi); return v; };
export const distincts = (L, quoi = 'valeurs') => { if (new Set(L.map(String)).size !== L.length) throw new Error(quoi + ' en double : ' + L); return L; };
/** Les unités de longueur, en millimètres : la seule table du chapitre. */
export const UNITES = { mm: 1, cm: 10, dm: 100, m: 1e3, dam: 1e4, hm: 1e5, km: 1e6 };
/** « 0,035 km » → 35000 millimètres, un nombre entier. Refuse ce qui n'est pas écrit comme au collège : un point, un zéro inutile, une unité inconnue. */
export const enMm = (t) => { const m = String(t).replace(/[\u00a0\u202f ]/g, '').match(/^(0|[1-9]\d*)(?:,(\d+))?(mm|cm|dm|m|dam|hm|km)$/); if (!m || /0$/.test(m[2] || '')) throw new Error('longueur mal écrite : ' + t); const d = m[2] || '', v = +(m[1] + d) * UNITES[m[3]] / 10 ** d.length; if (!Number.isInteger(v)) throw new Error('moins d’un millimètre : ' + t); return v; };
/** Le tour d'un polygone, relu sur ses sommets. */
export const tour = (Q) => Q.reduce((s, P, i) => s + dist(P, Q[(i + 1) % Q.length]), 0);
/** Un titre d'affiche : l'ombre franche, le liseré, la lettre. o : comme K.t, plus { ombre, dx, dy, bord, be, nb, nbb : l'encre et le liseré de la photocopie } */
export const enseigne = (K, x, y, s, z, o = {}) => { const nb = K.nb, be = o.be ?? z * .12, q = (f, e) => `stroke="${f}" stroke-width="${n1(e)}" stroke-linejoin="round" paint-order="stroke" ${o.q || ''}`; return (o.ombre && !nb ? K.decor(K.t(x + (o.dx ?? 5), y + (o.dy ?? 7), s, z, { ...o, f: o.ombre, q: q(o.ombre, be) })) : '') + K.t(x, y, s, z, { ...o, f: nb ? o.nb || '#111111' : o.f, q: o.bord ? q(nb ? o.nbb || '#ffffff' : o.bord, be) : o.q || '' }); };
/** La réponse là où la page la veut : L = [[x, y], …], le coin haut gauche de chaque case ; fond(x, y, c, i) la dessine, la lettre de la solution se pose par-dessus. */
export const casesEn = (K, L, c, fond, o = {}) => `<g class="cases">${L.map(([x, y], i) => (fond ? fond(x, y, c, i) : K.r(x, y, c, c, '#ffffff', o.rx ?? 8, K.o(4))) + K.corr(K.t(x + c / 2 + (o.dx || 0), y + (o.h || c) / 2 + (o.dy ?? 2), K.P.reponse[i], o.z || c * .7, { F: o.F, w: o.w || 700, f: o.f || K.ROUGE }))).join('')}</g>`;
/** Une double flèche nue de A à B : ce que l'on mesure. */
export const fleche2 = (K, A, B, e = 4, f = K.encre, h = 12) => { const l = dist(A, B), u = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], p = (P, s) => `M${n1(P[0] + u[0] * h * s - u[1] * h * .7)} ${n1(P[1] + u[1] * h * s + u[0] * h * .7)}L${n1(P[0])} ${n1(P[1])}L${n1(P[0] + u[0] * h * s + u[1] * h * .7)} ${n1(P[1] + u[1] * h * s - u[0] * h * .7)}`; return K.p(`M${n1(A[0])} ${n1(A[1])}L${n1(B[0])} ${n1(B[1])}${p(A, 1)}${p(B, -1)}`, 'none', K.o(e, '', f)); };

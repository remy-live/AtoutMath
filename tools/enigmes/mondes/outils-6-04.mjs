// LES OUTILS DU CHAPITRE 4 DE SIXIÈME, « Additionner et soustraire » (pages 31 à 40) : des nombres à virgule relus TELS QU'ILS SONT ÉCRITS, et comptés en centièmes entiers (en machine, 0,1 + 0,2 ne fait pas 0,3).
// Le reste vient des tiroirs de cinquième, qu'on emprunte sans les ouvrir.
import { n1, suite } from './kit.mjs';
export { n1, suite }; export { boucle, boules, caillou, doux, oval, piste, rect } from './outils-2F.mjs'; export { RIEN, courbe, crayon, etoile, semees, semis } from './outils-5-13.mjs'; export { casesEn, seul } from './outils-5-02.mjs';
/** « 1 003,5 » → 100350 centièmes. Refuse ce qui n'est pas écrit comme au collège : un point, trois décimales, un zéro inutile (o.zero le permet : un prix s'écrit 4,50 €). */
export const cent = (t, o = {}) => { const s = String(t).replace(/[\u00a0\u202f ]/g, ''), m = s.match(/^(0|[1-9]\d*)(?:,(\d{1,2}))?$/); if (!m || (!o.zero && /0$/.test(m[2] || ''))) throw new Error('nombre mal écrit : ' + t); return +m[1] * 100 + +(m[2] || '').padEnd(2, '0'); };
/** Et retour : 100350 → « 1 003,5 ». prix(9845) → « 98,45 » ; prix(1200) → « 12,00 ». */
const tranches = (e) => String(e).replace(/\B(?=(\d{3})+$)/g, '\u202f');
export const dit = (c) => { if (!Number.isInteger(c) || c < 0) throw new Error('hors des décimaux de sixième : ' + c); return tranches(Math.floor(c / 100)) + (c % 100 ? ',' + String(c % 100).padStart(2, '0').replace(/0$/, '') : ''); };
export const prix = (c) => { if (!Number.isInteger(c) || c < 0) throw new Error('prix impossible : ' + c); return tranches(Math.floor(c / 100)) + ',' + String(c % 100).padStart(2, '0'); };
export const somme = (L) => L.reduce((a, b) => a + b, 0), exige = (v, quoi) => { if (!v) throw new Error('faux : ' + quoi); return v; };
export const distincts = (L, quoi = 'valeurs') => { if (new Set(L.map(String)).size !== L.length) throw new Error(quoi + ' en double : ' + L); return L; };
/** Le milieu arrondi d'un trait entre deux points : un fil tendu, un arc de crayon. h : la flèche (négatif : vers le haut). */
export const arc = (A, B, h = -60) => `M${n1(A[0])} ${n1(A[1])}Q${n1((A[0] + B[0]) / 2)} ${n1((A[1] + B[1]) / 2 + 2 * h)} ${n1(B[0])} ${n1(B[1])}`;
/** Un titre d'affiche : l'ombre franche, le liseré, la lettre. o : comme K.t, plus { ombre, dx, dy, bord, be, nb: la couleur de la photocopie } */
export const enseigne = (K, x, y, s, z, o = {}) => { const nb = K.nb, be = o.be ?? z * .12, q = (f, e) => `stroke="${f}" stroke-width="${n1(e)}" stroke-linejoin="round" paint-order="stroke" ${o.q || ''}`; return (o.ombre && !nb ? K.decor(K.t(x + (o.dx ?? 5), y + (o.dy ?? 7), s, z, { ...o, f: o.ombre, q: q(o.ombre, be) })) : '') + K.t(x, y, s, z, { ...o, f: nb ? o.nb || '#111111' : o.f, q: o.bord ? q(nb ? o.nbb || '#ffffff' : o.bord, be) : o.q || '' }); };
/** Des tuiles, des rayons, des briques… : un appareillage de briques dans la boîte, en un seul tracé. */
export const briques = (x, y, w, h, a = 60, b = 26) => { let d = ''; for (let j = 0; j * b <= h; j++) { d += `M${n1(x)} ${n1(y + j * b)}h${n1(w)}`; if ((j + 1) * b <= h) for (let i = (j % 2 ? a / 2 : a); i < w; i += a) d += `M${n1(x + i)} ${n1(y + j * b)}v${b}`; } return d; };

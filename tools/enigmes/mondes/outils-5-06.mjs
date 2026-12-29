// LES OUTILS DU CHAPITRE 6 DE 5e, « Carrés et cubes » (pages 51 à 60) : écrire une puissance, la calculer, et quelques tracés partagés.
// Une expression est une chaîne : « 2 × 3^2 ». La page l'écrit avec un vrai exposant (ex, exH) et verifier() la calcule (vaut) : c'est la même chaîne, donc le dessin et la preuve ne peuvent pas se contredire.
import { n1, suite } from './kit.mjs';
export { n1, suite }; export { boucle, boules, caillou, doux, oval, rect } from './outils-2F.mjs';
export const RIEN = 'stroke="none"';
/** L'exposant dans un DESSIN : K.t(x, y, ex('2 × 3^2', 60), 60). z : le corps du texte. L'exposant fait .66 du corps, et ne descend jamais sous 30 : « 3² » réduit sur une photocopie doit rester « 3² ». */
export const ex = (s, z) => { let bas = 0; return s.split(/\^(\d+)/).map((p, i) => { if (i % 2) { const t = `<tspan font-size="${n1(Math.max(30, z * .66))}" dy="${n1(bas - z * .3)}" dx="${n1(z * .03)}">${p}</tspan>`; bas = z * .3; return t; } if (!p) return ''; const t = bas ? `<tspan dy="${n1(bas)}">${p}</tspan>` : p; bas = 0; return t; }).join(''); };
/** L'exposant dans un PARAGRAPHE (consigne, étapes, K.txt). */
export const exH = (s) => s.replace(/\^(\d+)/g, '<span style="font-size:.68em;position:relative;top:-.46em;line-height:0;margin-left:.04em">$1</span>');
/** Le nombre que vaut une expression, avec les vraies priorités. */
export const vaut = (s) => { const j = s.replace(/[\u202f\u00a0]/g, '').replace(/×/g, '*').replace(/\u2212/g, '-').replace(/:/g, '/').replace(/\^/g, '**'); if (!/^[\d\s*+\-/().]+$/.test(j)) throw new Error('expression illisible : ' + s); return Function('return ' + j)(); };
/** L'étiquette qui porte cette valeur, et elle seule. T : [[valeur, lettre], …]. */
export const cherche = (T, v) => { const L = T.filter(t => t[0] === v); if (L.length !== 1) throw new Error(`${v} : ${L.length} étiquettes`); return L[0][1]; };
export const somme = (L) => L.reduce((a, b) => a + b, 0), carre = (v) => Number.isInteger(Math.sqrt(v)), chiffres = (n) => somme([...String(n)].map(Number));
export const unique = (L, quoi = 'valeur') => { if (new Set(L).size !== L.length) throw new Error(quoi + ' en double : ' + L); return L; };
/** Le crayon d'une page. A… : un aplat, qui ne prend un contour qu'en photocopie ; F… : la forme et son contour, toujours ; T : un trait épais et cerné ; D : un détail au trait ; O : ce qui ne paraît qu'en couleurs. g : le gris de la photocopie. */
export const crayon = (K, e = 3.6) => { const nb = K.nb, t = (q = '') => nb ? K.o(Math.max(2.6, e * .85)) : `${RIEN} ${q}`; return {
  A: (d, f, g = '#ffffff', q) => K.p(d, nb ? g : f, t(q)), Ar: (x, y, r, f, g = '#ffffff', q) => K.ro(x, y, r, nb ? g : f, t(q)), Av: (x, y, a, b, f, g = '#ffffff', q) => K.ov(x, y, a, b, nb ? g : f, t(q)), Aq: (x, y, w, h, f, rx = 0, g = '#ffffff', q) => K.r(x, y, w, h, nb ? g : f, rx, t(q)),
  F: (d, f, g = '#ffffff', k = e) => K.p(d, nb ? g : f, K.o(k)), Fr: (x, y, r, f, g = '#ffffff', k = e) => K.ro(x, y, r, nb ? g : f, K.o(k)), Fv: (x, y, a, b, f, g = '#ffffff', k = e) => K.ov(x, y, a, b, nb ? g : f, K.o(k)), Fq: (x, y, w, h, f, rx = 0, g = '#ffffff', k = e) => K.r(x, y, w, h, nb ? g : f, rx, K.o(k)),
  T: (d, z, f, g = '#ffffff', k = e) => K.p(d, 'none', K.o(z + 2 * k)) + K.p(d, 'none', K.o(z, '', nb ? g : f)), D: (d, z, f, g = '#111111', q = '') => K.p(d, 'none', K.o(z, q, nb ? g : f)), O: (s) => nb ? '' : s,
  /** Un œil : le blanc, la prunelle qui regarde vers (u, v), l'éclat. */
  oeil: (x, y, r, u = 0, v = 0, f = K.encre) => K.ro(x, y, r, '#ffffff', K.o(3)) + K.ro(x + u * r * .34, y + v * r * .34, r * .58, f, RIEN) + K.ro(x + u * r * .34 + r * .2, y + v * r * .34 - r * .22, r * .2, '#ffffff', RIEN) }; };
/** Un gros cube de N × N × N petits cubes de côté c, en perspective cavalière, PLEIN : on voit ses trois faces quadrillées. (x, y) : le coin bas gauche de la face avant. o : { f, d, l : face, dessus, côté ; e, E : traits fins et contour ; k : la fuite } */
export const grosCube = (K, x, y, c, N, o = {}) => { const a = N * c, q = (o.k || .42) * c, Q = N * q, fin = K.o(o.e || 2.4, '', o.g), L = suite(N - 1, i => i + 1);
  return K.p(`M${n1(x)} ${n1(y)}v${n1(-a)}h${n1(a)}v${n1(a)}z`, o.f || '#fff', RIEN) + K.p(`M${n1(x)} ${n1(y - a)}l${n1(Q)} ${n1(-Q)}h${n1(a)}l${n1(-Q)} ${n1(Q)}z`, o.d || '#f4f4f4', RIEN) + K.p(`M${n1(x + a)} ${n1(y)}v${n1(-a)}l${n1(Q)} ${n1(-Q)}v${n1(a)}z`, o.l || '#d8d8d8', RIEN)
    + K.p(L.map(i => `M${n1(x + i * c)} ${n1(y)}v${n1(-a)}l${n1(Q)} ${n1(-Q)}M${n1(x)} ${n1(y - i * c)}h${n1(a)}l${n1(Q)} ${n1(-Q)}M${n1(x + i * q)} ${n1(y - a - i * q)}h${n1(a)}v${n1(a)}`).join(''), 'none', fin)
    + K.p(`M${n1(x)} ${n1(y)}v${n1(-a)}l${n1(Q)} ${n1(-Q)}h${n1(a)}v${n1(a)}l${n1(-Q)} ${n1(Q)}zM${n1(x)} ${n1(y - a)}h${n1(a)}v${n1(a)}M${n1(x + a)} ${n1(y - a)}l${n1(Q)} ${n1(-Q)}`, 'none', K.o(o.E || 4)); };

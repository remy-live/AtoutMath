// LES OUTILS DU CHAPITRE 12 du livre de cinquième, « Le demi-tour » (pages 111 à 120) : tourner, plier, comparer deux figures, et le crayon des dix pages. Le décor reste dans chaque page.
import { n1, suite } from './kit.mjs';
export { boucle, boules, caillou, doux, oval, rect } from './outils-2F.mjs'; export { coeur, etoile, semis } from './outils-3D.mjs';
const RAD = Math.PI / 180;
export const RIEN = 'stroke="none"', dist = (A, B) => Math.hypot(A[0] - B[0], A[1] - B[1]), milieu = (A, B, k = .5) => [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k];
/** Le demi-tour autour de O : le symétrique de P, tel que O soit le milieu de [PP']. */
export const demi = (P, O = [0, 0]) => [2 * O[0] - P[0], 2 * O[1] - P[1]];
/** Les deux erreurs de l'élève : le pli autour d'une verticale, le pli autour d'une horizontale, passant par O. */
export const pliV = (P, O = [0, 0]) => [2 * O[0] - P[0], P[1]], pliH = (P, O = [0, 0]) => [P[0], 2 * O[1] - P[1]];
/** Un tour de a degrés autour de O, dans le sens des aiguilles d'une montre à l'écran ; le point à la distance l de O dans la direction a (0 : la droite, 90 : le bas). */
export const tourne = (P, a, O = [0, 0]) => { const c = Math.cos(a * RAD), s = Math.sin(a * RAD), x = P[0] - O[0], y = P[1] - O[1]; return [O[0] + x * c - y * s, O[1] + x * s + y * c]; };
export const vers = (O, a, l) => [O[0] + l * Math.cos(a * RAD), O[1] + l * Math.sin(a * RAD)];
/** Où se coupent les droites (AB) et (CD) ; la distance du point P à la droite (AB). */
export const croise = (A, B, C, D) => { const d = (B[0] - A[0]) * (D[1] - C[1]) - (B[1] - A[1]) * (D[0] - C[0]), t = ((C[0] - A[0]) * (D[1] - C[1]) - (C[1] - A[1]) * (D[0] - C[0])) / d; return [A[0] + t * (B[0] - A[0]), A[1] + t * (B[1] - A[1])]; };
export const ecart = (P, A, B) => Math.abs((B[0] - A[0]) * (A[1] - P[1]) - (A[0] - P[0]) * (B[1] - A[1])) / dist(A, B);
export const trace = (Q, ferme = true) => 'M' + Q.map(q => n1(q[0]) + ' ' + n1(q[1])).join('L') + (ferme ? 'Z' : '');
/** Une flèche d'un demi-tour : l'arc de rayon r, de l'angle a à l'angle a + 180, et sa pointe. */
export const arcDemi = (K, x, y, r, a, e, f, o = {}) => { const A = vers([x, y], a, r), t = (o.t ?? 168), B = vers([x, y], a + t, r), q = o.q || e * 2.6, d = a + t + 90 - 8, P = [vers(B, d + 150, q), B, vers(B, d - 150, q)]; return K.p(`M${n1(A[0])} ${n1(A[1])}A${n1(r)} ${n1(r)} 0 0 1 ${n1(B[0])} ${n1(B[1])}`, 'none', K.o(e, o.tirets ? `stroke-dasharray="${o.tirets}"` : '', f)) + K.p(trace(P, false), 'none', K.o(e, '', f)); };
/** Le crayon d'une page. A… : un aplat, qui ne prend un contour qu'en photocopie ; F… : la forme et son contour, toujours ; T : un trait épais et cerné ; D : un détail au trait ; O : rien sur la photocopie. g : le gris de la photocopie. */
export const crayon = (K, e = 3.6) => { const nb = K.nb, t = (q = '') => nb ? K.o(e) : `${RIEN} ${q}`; return {
  A: (d, f, g = '#ffffff', q) => K.p(d, nb ? g : f, t(q)), Ar: (x, y, r, f, g = '#ffffff', q) => K.ro(x, y, r, nb ? g : f, t(q)), Av: (x, y, a, b, f, g = '#ffffff', q) => K.ov(x, y, a, b, nb ? g : f, t(q)), Aq: (x, y, w, h, f, rx = 0, g = '#ffffff', q) => K.r(x, y, w, h, nb ? g : f, rx, t(q)),
  F: (d, f, g = '#ffffff', k = e) => K.p(d, nb ? g : f, K.o(k)), Fr: (x, y, r, f, g = '#ffffff', k = e) => K.ro(x, y, r, nb ? g : f, K.o(k)), Fv: (x, y, a, b, f, g = '#ffffff', k = e) => K.ov(x, y, a, b, nb ? g : f, K.o(k)), Fq: (x, y, w, h, f, rx = 0, g = '#ffffff', k = e) => K.r(x, y, w, h, nb ? g : f, rx, K.o(k)),
  T: (d, z, f, g = '#ffffff', k = e) => K.p(d, 'none', K.o(z + 2 * k)) + K.p(d, 'none', K.o(z, '', nb ? g : f)), D: (d, z, f, g = '#111111', q = '') => K.p(d, 'none', K.o(z, q, nb ? g : f)), O: (d, f, q = '') => nb ? '' : K.p(d, f, `${RIEN} ${q}`),
  /** Un œil : le blanc, la prunelle qui regarde vers (u, v), l'éclat. */
  oeil: (x, y, r, u = 0, v = 0, f = K.encre) => K.ro(x, y, r, '#ffffff', K.o(3)) + K.ro(x + u * r * .34, y + v * r * .34, r * .58, f, RIEN) + K.ro(x + u * r * .34 + r * .2, y + v * r * .34 - r * .22, r * .2, '#ffffff', RIEN) }; };
/** Les signes de difficulté, sur trois : plein ou vide, à mon dessin. */
export const signes = (K, x, y, pas, dessin) => suite(3, i => K.g(x + i * pas, y, dessin(i < K.dur, i))).join('');

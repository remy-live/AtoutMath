// LES OUTILS DU CHAPITRE 9 DE CINQUIÈME (« Angles et parallélisme », pages 81 à 90) : la géométrie des angles vrais, et quelques aplats qui se cernent tout seuls sur la photocopie.
import { n1 } from './kit.mjs';
export const RIEN = 'stroke="none"';
/** Un point à la distance d de S, dans la direction a (en degrés, comptée comme au tableau : 0 vers la droite, 90 vers le HAUT). */
export const vers = (S, a, d) => [S[0] + d * Math.cos(a * Math.PI / 180), S[1] - d * Math.sin(a * Math.PI / 180)];
/** La direction de A vers B, en degrés, comme au tableau. */
export const cap = (A, B) => Math.atan2(A[1] - B[1], B[0] - A[0]) * 180 / Math.PI;
/** Là où (AB) coupe (CD). */
export const croise = (A, B, C, D) => { const a = B[0] - A[0], b = B[1] - A[1], c = D[0] - C[0], d = D[1] - C[1], k = ((C[0] - A[0]) * d - (C[1] - A[1]) * c) / (a * d - b * c); return [A[0] + a * k, A[1] + b * k]; };
/** La distance du point P à la droite (AB). */
export const ecart = (P, A, B) => Math.abs((B[0] - A[0]) * (A[1] - P[1]) - (A[0] - P[0]) * (B[1] - A[1])) / Math.hypot(B[0] - A[0], B[1] - A[1]);
export const M = (P) => `${n1(P[0])} ${n1(P[1])}`;
/** Un secteur plein, de la direction a à la direction b (on tourne dans le sens du tableau), en tracé. */
export const secteur = (S, r, a, b) => `M${M(S)}L${M(vers(S, a, r))}A${r} ${r} 0 ${(b - a + 360) % 360 > 180 ? 1 : 0} 0 ${M(vers(S, b, r))}Z`;
/** Les aplats d'une page : en couleurs la forme, cernée ou non (o.trait) ; sur la photocopie, blanche (ou le gris donné) et toujours cernée d'encre.
 *  F un tracé, R un rond, V un ovale, Q un rectangle, T un tube, L un trait, D ce qui ne paraît qu'en couleurs. */
export const aplats = (K, o = {}) => { const nb = K.nb, t = (e) => nb ? K.o(e ?? o.nb ?? 3.4) : e === 0 ? RIEN : o.trait || e ? K.o(e ?? o.trait) : RIEN, f = (c, g) => nb ? g : c;
  return { F: (d, c, g = '#ffffff', e) => K.p(d, f(c, g), t(e)), R: (x, y, r, c, g = '#ffffff', e) => K.ro(x, y, r, f(c, g), t(e)), V: (x, y, a, b, c, g = '#ffffff', e, q = '') => K.ov(x, y, a, b, f(c, g), t(e) + ' ' + q), Q: (x, y, w, h, c, rx = 0, g = '#ffffff', e) => K.r(x, y, w, h, f(c, g), rx, t(e)),
    T: (d, e, c, g = '#ffffff') => (nb || o.trait ? K.p(d, 'none', K.o(e + 2 * (nb ? o.nb ?? 3.4 : o.trait))) : '') + K.p(d, 'none', K.o(e, '', f(c, g))), L: (d, e = 4, c = K.encre, g = '#111111', q = '') => K.p(d, 'none', K.o(e, q, f(c, g))), D: (s) => nb ? '' : s }; };

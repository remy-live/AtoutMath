// LES OUTILS DU CHAPITRE 4 DE 5e (pages 31 à 40) : quelques tracés que plusieurs pages emploient. Rien que la trousse n'aurait déjà.
import { n1 } from './kit.mjs';
export { boucle, boules, caillou, doux, oval, piste, rect } from './outils-2F.mjs';
/** Des aplats SANS contour, et le contour sur la photocopie : c'est lui qui les y dessine. t : l'épaisseur du trait en couleurs (0 = aucun). Rend { F: tracé, R: rond, V: ovale, Q: rectangle, T: trait épais }. g : le gris de la photocopie. */
export const pinceau = (K, t = 0) => { const nb = K.nb, o = (e, x) => nb ? K.o(e, x) : t ? K.o(t, x) : `stroke="none" ${x || ''}`; return {
  F: (d, f, g = '#ffffff', e = 3, x = '') => K.p(d, nb ? g : f, o(e, x)), R: (x, y, r, f, g = '#ffffff', e = 3) => K.ro(x, y, r, nb ? g : f, o(e)), V: (x, y, a, b, f, g = '#ffffff', e = 3) => K.ov(x, y, a, b, nb ? g : f, o(e)), Q: (x, y, w, h, f, rx = 0, g = '#ffffff', e = 3) => K.r(x, y, w, h, nb ? g : f, rx, o(e)),
  T: (d, e, f, g = '#ffffff') => (nb || t ? K.p(d, 'none', K.o(e + 2 * (t || 2.6))) : '') + K.p(d, 'none', K.o(e, '', nb ? g : f)) }; };
/** Une volute : elle part de (x, y), dans la direction a (degrés), et s'enroule en n tours. r : son rayon, s : 1 à droite, -1 à gauche. */
export const volute = (x, y, r, a = 0, n = 1.4, s = 1) => { let d = '', N = 40, t0 = a * Math.PI / 180, cx = x + Math.cos(t0 + s * Math.PI / 2) * r, cy = y + Math.sin(t0 + s * Math.PI / 2) * r; for (let i = 0; i <= N; i++) { const k = i / N, q = r * (1 - k * .86), t = t0 - s * Math.PI / 2 + s * k * n * 2 * Math.PI; d += `${i ? 'L' : 'M'}${n1(cx + q * Math.cos(t))} ${n1(cy + q * Math.sin(t))}`; } return d; };
/** Un œil : le blanc, la pupille qui regarde vers (u, v), l'éclat ; o.p : couleur de la paupière, o.k : ce qu'elle cache (0 rien, .5 la moitié). */
export const oeil = (K, x, y, r = 16, u = 0, v = 0, o = {}) => K.ro(x, y, r, '#fff', K.o(o.e ?? 3.4)) + K.ro(x + u * r * .4, y + v * r * .4, r * (o.q || .5), K.encre, 'stroke="none"') + K.ro(x + u * r * .4 - r * .16, y + v * r * .4 - r * .2, r * .16, '#fff', 'stroke="none"') + (o.k ? K.p(`M${n1(x - r)} ${n1(y)}A${n1(r)} ${n1(r)} 0 0 1 ${n1(x + r)} ${n1(y)}Q${n1(x)} ${n1(y - r + 2 * r * o.k)} ${n1(x - r)} ${n1(y)}Z`, K.nb ? '#e2e2e2' : o.p, K.o(o.e ?? 3.4)) : '');
/** Le nombre d'un mot : est-il écrit deux fois ? Utile aux verifier(). */
export const unique = (L, quoi = 'valeur') => { if (new Set(L).size !== L.length) throw new Error(quoi + ' en double : ' + L); return L; };
/** La somme d’une liste. */
export const somme = (L) => L.reduce((a, b) => a + b, 0);

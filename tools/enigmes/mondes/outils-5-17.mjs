// LES OUTILS DU CHAPITRE 17 DE 5e (pages 161 à 170, proportionnalité et pourcentages) : quelques tracés que plusieurs pages emploient. Rien que la trousse n'aurait déjà.
import { n1 } from './kit.mjs';
export { boucle, boules, caillou, doux, oval, piste, rect } from './outils-2F.mjs';
export const RIEN = 'stroke="none"';
/** Des aplats cernés d'un trait de t (0 : sans contour en couleurs) ; sur la photocopie, le trait e les dessine toujours. Rend { F: tracé, R: rond, V: ovale, Q: rectangle, T: trait épais bordé, L: trait simple, D: ce qui n'existe qu'en couleurs }. g : le gris de la photocopie. */
export const pinceau = (K, t = 0) => { const nb = K.nb, o = (e, x) => e === 0 && !nb ? RIEN : nb ? K.o(e || 3, x) : t ? K.o(e, x) : RIEN; return {
  F: (d, f, g = '#ffffff', e = t || 3, x = '') => K.p(d, nb ? g : f, o(e, x)), R: (x, y, r, f, g = '#ffffff', e = t || 3) => K.ro(x, y, r, nb ? g : f, o(e)), V: (x, y, a, b, f, g = '#ffffff', e = t || 3) => K.ov(x, y, a, b, nb ? g : f, o(e)), Q: (x, y, w, h, f, rx = 0, g = '#ffffff', e = t || 3) => K.r(x, y, w, h, nb ? g : f, rx, o(e)),
  T: (d, e, f, g = '#ffffff', b = t || 2.6) => K.p(d, 'none', K.o(e + 2 * b)) + K.p(d, 'none', K.o(e, '', nb ? g : f)), L: (d, e = 4, f = K.encre, g = '#111111', x = '') => K.p(d, 'none', K.o(e, x, nb ? g : f)), D: (s) => nb ? '' : s }; };
/** Un œil : le blanc, la pupille qui regarde vers (u, v), l'éclat ; o.p : couleur de la paupière, o.k : ce qu'elle cache (0 rien, .5 la moitié). */
export const oeil = (K, x, y, r = 16, u = 0, v = 0, o = {}) => K.ro(x, y, r, '#fff', K.o(o.e ?? 3.4)) + K.ro(x + u * r * .4, y + v * r * .4, r * (o.q || .5), K.encre, RIEN) + K.ro(x + u * r * .4 - r * .16, y + v * r * .4 - r * .2, r * .17, '#fff', RIEN) + (o.k ? K.p(`M${n1(x - r)} ${n1(y)}A${n1(r)} ${n1(r)} 0 0 1 ${n1(x + r)} ${n1(y)}Q${n1(x)} ${n1(y - r + 2 * r * o.k)} ${n1(x - r)} ${n1(y)}Z`, K.nb ? '#e2e2e2' : o.p, K.o(o.e ?? 3.4)) : '');
/** Une valeur écrite deux fois ? Utile aux verifier(). */
export const unique = (L, quoi = 'valeur') => { if (new Set(L).size !== L.length) throw new Error(quoi + ' en double : ' + L); return L; };
/** La lettre de l'unique étiquette qui porte cette valeur. E : [[valeur, lettre], …] */
export const lettreDe = (E, v, quoi = 'étiquette') => { const L = E.filter(e => Math.abs(e[0] - v) < 1e-9); if (L.length !== 1) throw new Error(`${L.length} ${quoi} pour ${v}`); return L[0][1]; };
export const somme = (L) => L.reduce((a, b) => a + b, 0);

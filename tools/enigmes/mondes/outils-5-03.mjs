// LES OUTILS DU CHAPITRE 3 du livre de cinquième, « Se repérer » (pages 21 à 30) : un crayon, quelques formes, et de quoi relire un nombre écrit. Le décor et les personnages restent dans chaque page.
import { n1 } from './kit.mjs';
export { boucle, boules, caillou, doux, oval, rect } from './outils-2F.mjs'; export { etoile, semis } from './outils-3D.mjs';
export const RIEN = 'stroke="none"';
/** Le crayon d'une page. A… : un aplat, qui ne prend un contour qu'en photocopie ; F… : la forme et son contour, toujours ; T : un trait épais et cerné (un bras, un tuyau) ; D : un détail au trait ; O : rien sur la photocopie. g : le gris de la photocopie. */
export const crayon = (K, e = 3.6) => { const nb = K.nb, t = (q = '') => nb ? K.o(Math.min(e, 3.4)) : `${RIEN} ${q}`; return {
  A: (d, f, g = '#ffffff', q) => K.p(d, nb ? g : f, t(q)), Ar: (x, y, r, f, g = '#ffffff', q) => K.ro(x, y, r, nb ? g : f, t(q)), Av: (x, y, a, b, f, g = '#ffffff', q) => K.ov(x, y, a, b, nb ? g : f, t(q)), Aq: (x, y, w, h, f, rx = 0, g = '#ffffff', q) => K.r(x, y, w, h, nb ? g : f, rx, t(q)),
  F: (d, f, g = '#ffffff', k = e) => K.p(d, nb ? g : f, K.o(k)), Fr: (x, y, r, f, g = '#ffffff', k = e) => K.ro(x, y, r, nb ? g : f, K.o(k)), Fv: (x, y, a, b, f, g = '#ffffff', k = e) => K.ov(x, y, a, b, nb ? g : f, K.o(k)), Fq: (x, y, w, h, f, rx = 0, g = '#ffffff', k = e) => K.r(x, y, w, h, nb ? g : f, rx, K.o(k)),
  T: (d, z, f, g = '#ffffff', k = e) => K.p(d, 'none', K.o(z + 2 * k)) + K.p(d, 'none', K.o(z, '', nb ? g : f)), D: (d, z, f, g = '#111111', q = '') => K.p(d, 'none', K.o(z, q, nb ? g : f)), O: (d, f, q = '') => nb ? '' : K.p(d, f, `${RIEN} ${q}`),
  /** Un œil : le blanc, la prunelle qui regarde vers (u, v), l'éclat ; p : ce que cache la paupière (0 à 1), et sa couleur. */
  oeil: (x, y, r, u = 0, v = 0, p = 0, fp = '#ccc', f = K.encre) => K.ro(x, y, r, '#ffffff', K.o(3)) + K.ro(x + u * r * .36, y + v * r * .36, r * .56, f, RIEN) + K.ro(x + u * r * .36 - r * .18, y + v * r * .36 - r * .2, r * .18, '#ffffff', RIEN) + (p ? K.p(`M${n1(x - r)} ${n1(y)}A${n1(r)} ${n1(r)} 0 0 1 ${n1(x + r)} ${n1(y)}Q${n1(x)} ${n1(y - r + 2 * r * p)} ${n1(x - r)} ${n1(y)}Z`, nb ? '#e6e6e6' : fp, K.o(3)) : '') }; };
/** Ce qui est ÉCRIT, relu : « −2,45 » → −2.45. Les verifier() partent des étiquettes, pas des nombres qui ont servi à les écrire. */
export const lu = (s) => { const v = Number(String(s).replace(/\u2212/g, '-').replace(/[\s\u00a0\u202f+]/g, '').replace(',', '.')); if (Number.isNaN(v)) throw new Error('nombre illisible : ' + s); return v; };
/** Le seul élément de L qui répond à f ; sinon, l'énigme est fausse. */
export const seul = (L, f, quoi = '') => { const R = L.filter(f); if (R.length !== 1) throw new Error(`${R.length} réponses ${quoi}`); return R[0]; };
/** Le point où se coupent les droites (AB) et (CD). */
export const croise = ([a, b], [c, d], [e, f], [g, h]) => { const D = (a - c) * (f - h) - (b - d) * (e - g); if (Math.abs(D) < 1e-9) return null; const p = a * d - b * c, q = e * h - f * g; return [(p * (e - g) - (a - c) * q) / D, (p * (f - h) - (b - d) * q) / D]; };
export const trace = (Q, ferme = true) => 'M' + Q.map(q => n1(q[0]) + ' ' + n1(q[1])).join('L') + (ferme ? 'Z' : '');

// LES OUTILS DU LOT 3F (pages 52 à 60 du livre dès 5 ans) : un œil, un tuyau cerné, une étoile, une fleur. Le décor, lui, reste dans chaque page.
import { n1 } from './kit.mjs';
export { souple, tache, feuille } from './outils-2A.mjs'; export { boucle, boules, doux, oval, piste, rect } from './outils-2F.mjs';
/** Un œil rond qui regarde vers (dx, dy) : le blanc, la prunelle, l'éclat. */
export const oeil = (K, x, y, r = 12, dx = 0, dy = 0, e = 3.4, enc = K.encre) => K.ro(x, y, r, '#ffffff', K.o(e, '', enc)) + K.ro(x + dx * r * .34, y + dy * r * .34, r * .56, enc, '') + K.ro(x + dx * r * .34 - r * .18, y + dy * r * .34 - r * .22, r * .18, '#ffffff', '');
/** Un tuyau : le même tracé deux fois, le contour puis la couleur. */
export const tube = (K, d, e, f, t = 4, enc = K.encre) => K.p(d, 'none', K.o(e + 2 * t, '', enc)) + K.p(d, 'none', K.o(e, '', f));
/** Une étoile à n branches, de rayon r ; k : le creux. */
export const etoile = (r, n = 5, k = .45, a = -90) => 'M' + Array.from({ length: n * 2 }, (_, i) => { const t = (a + i * 180 / n) * Math.PI / 180, R = i % 2 ? r * k : r; return `${n1(R * Math.cos(t))} ${n1(R * Math.sin(t))}`; }).join('L') + 'Z';
/** Une fleur à n pétales ronds, de rayon r, en un seul tracé. */
export const corolle = (r, n = 6, w = .42) => Array.from({ length: n }, (_, i) => { const t = i * 2 * Math.PI / n, c = Math.cos(t), s = Math.sin(t), q = r * w; return `M0 0C${n1(c * r * .5 - s * q * 1.5)} ${n1(s * r * .5 + c * q * 1.5)} ${n1(c * r * 1.08 - s * q)} ${n1(s * r * 1.08 + c * q)} ${n1(c * r)} ${n1(s * r)}C${n1(c * r * 1.08 + s * q)} ${n1(s * r * 1.08 - c * q)} ${n1(c * r * .5 + s * q * 1.5)} ${n1(s * r * .5 - c * q * 1.5)} 0 0Z`; }).join('');
/** « Et c'est quoi ? » à notre façon, quand un des trois dessins doit être plus grand que les autres, retouché, ou de notre main (K.quoi leur donne à tous la même taille).
 *  L : trois [x, y, rayon, dessin, après] ; dessin : une taille, des options de K.ico avec z, ou une fonction qui rend le tracé centré sur (0, 0) ; après : un tracé posé par-dessus. */
export const quoi = (K, L, o = {}) => `<g class="quoi">${K.P.quoi.map((d, i) => { const [x, y, r, z, apres] = L[i]; return K.ro(x, y, r, o.fond || '#ffffff', K.o(3.6)) + (typeof z === 'function' ? K.g(x, y, z()).replace('<g ', `<g data-ico="${d}" `) : typeof z === 'object' ? K.ico(d, x, y + (z.dy || 0), z.z, z) : K.ico(d, x, y, z)) + (apres ? K.g(x, y, apres) : '') + (d === K.P.quoiBon ? K.corr(K.ro(x, y, r + 5, 'none', K.o(9, '', K.nb ? '#555' : K.ROUGE))) : ''); }).join('')}</g>`;
/** La petite flèche qui va des cases aux trois dessins. */
export const versQuoi = (K, x, y, l = 34, e = 8) => K.p(`M${n1(x)} ${n1(y)}h${n1(l)}m${n1(-l * .5)} ${n1(-l * .52)}l${n1(l * .52)} ${n1(l * .52)}l${n1(-l * .52)} ${n1(l * .52)}`, 'none', K.o(e));

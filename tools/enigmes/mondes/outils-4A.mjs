// LES OUTILS DU LOT 4A (pages de classe 1 à 12) : un pinceau à deux régimes (aplats en couleurs, contours nets sur la photocopie) et quelques formes. Le décor et les personnages restent dans chaque page.
import { alea, n1 } from './kit.mjs';
export { boucle, boules, caillou, doux, oval, piste, rect } from './outils-2F.mjs';
export { feuille, souple, tache } from './outils-2A.mjs';
export { coeur, etoile, semis } from './outils-3D.mjs';
/** Le pinceau d'une page. e : le trait de la photocopie ; enc : le trait des couleurs (0 : aplats sans contour).
 *  F un tracé, R un rond, V un ovale, Q un rectangle : (…, couleur, gris de la photocopie, attributs). L : un trait épais, cerné sur la photocopie. D : un détail au trait. S : une ombre, un reflet, absents de la photocopie. */
export const pinceau = (K, { e = 3.4, enc = 0 } = {}) => { const nb = K.nb, t = nb ? K.o(e) : enc ? K.o(enc) : 'stroke="none"', f = (h, g) => nb ? g || (K.lum(h) < .16 ? '#111111' : '#ffffff') : h;
  return { F: (d, h, g, q = '') => K.p(d, f(h, g), t + ' ' + q), R: (x, y, r, h, g, q = '') => K.ro(x, y, r, f(h, g), (nb && r < 5 ? 'stroke="none" ' : t + ' ') + q), V: (x, y, a, b, h, g, q = '') => K.ov(x, y, a, b, f(h, g), t + ' ' + q), Q: (x, y, w, H, h, rx = 0, g, q = '') => K.r(x, y, w, H, f(h, g), rx, t + ' ' + q),
    L: (d, z, h, g) => (nb || enc ? K.p(d, 'none', K.o(z + 2 * (nb ? e : enc))) : '') + K.p(d, 'none', K.o(z, '', f(h, g))), D: (d, z, h, g, q = '') => K.p(d, 'none', K.o(nb ? Math.min(z, 3.4) : z, q, nb ? g || '#111111' : h)), S: (d, h, q = '') => nb ? '' : K.p(d, h, 'stroke="none" ' + q), SR: (x, y, r, h, q = '') => nb ? '' : K.ro(x, y, r, h, 'stroke="none" ' + q), SV: (x, y, a, b, h, q = '') => nb ? '' : K.ov(x, y, a, b, h, 'stroke="none" ' + q) }; };
/** Un éclat à n branches (réclame, soleil, bing) : rayons R et r. */
export const eclat = (R, r, n = 12, g = 0) => { const q = alea(g || 1); return 'M' + Array.from({ length: n * 2 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / n, k = (i % 2 ? r : R) * (g ? 1 + q(-.1, .1) : 1); return `${n1(k * Math.cos(a))} ${n1(k * Math.sin(a))}`; }).join('L') + 'Z'; };

// LES TRACÉS QUE PLUSIEURS PAGES DU LOT 4E PARTAGENT (49 à 60). Rien qui ait un air à soi : le décor reste dans chaque page.
import { alea, n1 } from './kit.mjs';
export { alea, n1 }; export { boucle, boules, caillou, doux, oval, rect } from './outils-2F.mjs';
export const RIEN = 'stroke="none"';
/** Le pinceau d'une page. A : un aplat, qui ne prend un contour qu'en photocopie ; F : la forme et son contour, toujours ; D : un détail au trait. g : le gris de la photocopie ; q : des attributs. */
export const pinceau = (K, e = 3.4) => { const nb = K.nb, t = (q = '') => nb ? K.o(e) : `${RIEN} ${q}`; return {
  A: (d, f, g = '#ffffff', q) => K.p(d, nb ? g : f, t(q)), Ar: (x, y, r, f, g = '#ffffff', q) => K.ro(x, y, r, nb ? g : f, t(q)), Av: (x, y, a, b, f, g = '#ffffff', q) => K.ov(x, y, a, b, nb ? g : f, t(q)), Aq: (x, y, w, h, f, rx = 0, g = '#ffffff', q) => K.r(x, y, w, h, nb ? g : f, rx, t(q)),
  F: (d, f, g = '#ffffff', k = e) => K.p(d, nb ? g : f, K.o(k)), Fr: (x, y, r, f, g = '#ffffff', k = e) => K.ro(x, y, r, nb ? g : f, K.o(k)), Fv: (x, y, a, b, f, g = '#ffffff', k = e) => K.ov(x, y, a, b, nb ? g : f, K.o(k)), Fq: (x, y, w, h, f, rx = 0, g = '#ffffff', k = e) => K.r(x, y, w, h, nb ? g : f, rx, K.o(k)),
  /** Un trait épais et cerné : un bras, une branche, un tuyau. */
  T: (d, z, f, g = '#ffffff', k = e) => K.p(d, 'none', K.o(z + 2 * k)) + K.p(d, 'none', K.o(z, '', nb ? g : f)),
  D: (d, z, f, g = '#111111', q = '') => K.p(d, 'none', K.o(z, q, nb ? g : f)) }; };
/** Une étoile à n branches ; k : le creux ; a : la rotation en degrés. */
export const etoile = (x, y, r, n = 5, k = .45, a = -90) => 'M' + Array.from({ length: 2 * n }, (_, i) => { const t = a * Math.PI / 180 + i * Math.PI / n, R = i % 2 ? r * k : r; return `${n1(x + R * Math.cos(t))} ${n1(y + R * Math.sin(t))}`; }).join('L') + 'Z';
/** Un petit cœur, une goutte, une lune, une fleur, un losange : les repères sans nombre ni lettre. */
export const SIGNES = { lune: 'M5 -13A14 14 0 1 0 5 13A11 11 0 1 1 5 -13Z', etoile: etoile(0, 1, 15, 5, .45), goutte: 'M0 -16C5 -7 11 -1 11 5A11 11 0 0 1 -11 5C-11 -1 -5 -7 0 -16Z', coeur: 'M0 13C-20 -1 -13 -14 -5 -12Q-1 -11 0 -6Q1 -11 5 -12C13 -14 20 -1 0 13Z', losange: 'M0 -16L11 0L0 16L-11 0Z', trefle: 'M-7 -9a7.5 7.5 0 1 1 14 0a7.5 7.5 0 1 1 -3 13l3 11h-14l3 -11a7.5 7.5 0 1 1 -3 -13Z' };
/** Un titre sur un arc, en un seul texte : (x, y) son milieu, R le rayon (positif : bombé vers le haut ; négatif : en creux), L la longueur du chemin. o : comme K.t. */
export const surArc = (K, nom, mot, x, y, R, z, o = {}, L = 960) => { const r = Math.abs(R), a = L / 2 / r, X = r * Math.sin(a), Y = r * (1 - Math.cos(a)) * Math.sign(R), id = K.def('arc' + nom, i => `<path id="${i}" d="M${n1(x - X)} ${n1(y + Y)}A${r} ${r} 0 0 ${R > 0 ? 1 : 0} ${n1(x + X)} ${n1(y + Y)}"/>`); return K.t(0, 0, `<textPath href="#${id}" startOffset="50%">${mot}</textPath>`, z, o); };

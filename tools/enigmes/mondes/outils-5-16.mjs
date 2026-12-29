// LES OUTILS DU CHAPITRE 16 DU LIVRE DE CINQUIÈME, « Les probabilités » (pages 151 à 160) : le crayon, quelques tracés, et de quoi compter des chances en nombres entiers (jamais en virgule : un tiers n'y est pas égal à 0,333).
// Le décor et les personnages restent dans chaque page.
import { alea, n1, suite } from './kit.mjs';
export { alea, n1, suite } from './kit.mjs'; export { boucle, boules, caillou, doux, oval, rect } from './outils-2F.mjs';
export const RIEN = 'stroke="none"';
const PGCD = (a, b) => b ? PGCD(b, a % b) : a;
/** Une probabilité : a cas favorables sur b cas qui ont tous la même chance, réduite. */
export const P = (a, b) => { if (!(b > 0) || a < 0 || a > b || a % 1 || b % 1) throw new Error(`probabilité impossible : ${a} sur ${b}`); const g = PGCD(a, b); return { a: a / g, b: b / g }; };
export const egale = (p, q) => p.a * q.b === q.a * p.b, plusGrande = (p, q) => p.a * q.b > q.a * p.b, val = (p) => p.a / p.b, plus = (p, q) => P(p.a * q.b + q.a * p.b, p.b * q.b), fois = (p, a, b) => P(p.a * a, p.b * b);
/** Parmi des issues qui ont toutes la même chance, celles qui vérifient f. */
export const chance = (L, f) => P(L.filter(f).length, L.length);
/** Le seul élément de L qui vérifie f ; sinon, l'énigme est fausse. */
export const seul = (L, f, quoi = 'réponse') => { const R = L.filter(f); if (R.length !== 1) throw new Error(`${quoi} : ${R.length} possibles`); return R[0]; };
/** Le crayon d'une page. A… : un aplat, qui ne prend un contour qu'en photocopie ; F… : la forme et son contour, toujours ; T : un trait épais et cerné (un bras, une corde) ; D : un détail au trait ; O : rien sur la photocopie. g : le gris de la photocopie. */
export const crayon = (K, e = 3.6) => { const nb = K.nb, t = (q = '') => nb ? K.o(e) : `${RIEN} ${q}`; return {
  A: (d, f, g = '#ffffff', q) => K.p(d, nb ? g : f, t(q)), Ar: (x, y, r, f, g = '#ffffff', q) => K.ro(x, y, r, nb ? g : f, t(q)), Av: (x, y, a, b, f, g = '#ffffff', q) => K.ov(x, y, a, b, nb ? g : f, t(q)), Aq: (x, y, w, h, f, rx = 0, g = '#ffffff', q) => K.r(x, y, w, h, nb ? g : f, rx, t(q)),
  F: (d, f, g = '#ffffff', k = e) => K.p(d, nb ? g : f, K.o(k)), Fr: (x, y, r, f, g = '#ffffff', k = e) => K.ro(x, y, r, nb ? g : f, K.o(k)), Fv: (x, y, a, b, f, g = '#ffffff', k = e) => K.ov(x, y, a, b, nb ? g : f, K.o(k)), Fq: (x, y, w, h, f, rx = 0, g = '#ffffff', k = e) => K.r(x, y, w, h, nb ? g : f, rx, K.o(k)),
  T: (d, z, f, g = '#ffffff', k = e) => K.p(d, 'none', K.o(z + 2 * k)) + K.p(d, 'none', K.o(z, '', nb ? g : f)), D: (d, z = e, f = K.encre, g = '#111111', q = '') => K.p(d, 'none', K.o(z, q, nb ? g : f)), O: (d, f, q = '') => nb ? '' : K.p(d, f, `${RIEN} ${q}`), C: (s) => nb ? '' : s,
  /** Un œil : le blanc, la prunelle qui regarde vers (u, v), l'éclat. */
  oeil: (x, y, r, u = 0, v = 0, f = K.encre, k = .58) => K.ro(x, y, r, '#ffffff', K.o(3)) + K.ro(x + u * r * .34, y + v * r * .34, r * k, f, RIEN) + K.ro(x + u * r * .34 + r * .2, y + v * r * .34 - r * .22, r * .2, '#ffffff', RIEN) }; };
const RAD = Math.PI / 180;
/** Le point à la distance l de O dans la direction a (0 : la droite ; 90 : le bas). */
export const vers = (O, a, l) => [O[0] + l * Math.cos(a * RAD), O[1] + l * Math.sin(a * RAD)];
/** Une part de disque, de l'angle a à l'angle b, entre les rayons r et R. */
export const part = (x, y, R, a, b, r = 0) => { const p = (k, t) => vers([x, y], t, k).map(n1).join(' '), g = b - a > 180 ? 1 : 0; return r ? `M${p(r, a)}L${p(R, a)}A${R} ${R} 0 ${g} 1 ${p(R, b)}L${p(r, b)}A${r} ${r} 0 ${g} 0 ${p(r, a)}Z` : `M${n1(x)} ${n1(y)}L${p(R, a)}A${R} ${R} 0 ${g} 1 ${p(R, b)}Z`; };
/** Une étoile à n branches ; k : le creux ; a : sa rotation en degrés. */
export const etoile = (x, y, r, n = 5, k = .46, a = -90) => 'M' + suite(2 * n, i => vers([x, y], a + i * 180 / n, i % 2 ? r * k : r).map(n1).join(' ')).join('L') + 'Z';
/** Un texte posé sur un tracé. nom : unique dans la page ; o : comme K.t, et de : où est son milieu. */
export const courbe = (K, nom, d, s, z, o = {}) => { const id = K.def(nom, i => `<path id="${i}" d="${d}"/>`); return K.t(0, 0, '@', z, o).replace(/ x="0" y="0"/, '').replace('dominant-baseline="central"', '').replace('>@<', `><textPath href="#${id}" startOffset="${o.de ?? '50%'}">${s}</textPath><`); };
/** Les cases de la réponse posées où l'on veut : L = [[x, y], …], un coin haut gauche par lettre. o : { cote, rx, z, F, e, dessin(x, y, c, i) } */
export const casesA = (K, L, o = {}) => `<g class="cases">${L.map(([x, y], i) => (o.dessin ? o.dessin(x, y, o.cote, i) : K.r(x, y, o.cote, o.cote, '#fff', o.rx ?? 8, K.o(o.e || 4))) + K.corr(K.t(x + o.cote / 2, y + o.cote / 2 + 1, K.P.reponse[i], o.z || o.cote * .72, { F: o.F, w: 700, f: K.ROUGE }))).join('')}</g>`;
/** Des points semés dans une boîte, à d au moins les uns des autres, hors des ronds de « loin » [[x, y, r], …]. */
export const semis = (n, x, y, w, h, d, g = 1, loin = []) => { const q = alea(g), L = []; for (let k = 0; k < n * 60 && L.length < n; k++) { const a = q(x, x + w), b = q(y, y + h); if (L.every(p => Math.hypot(p[0] - a, p[1] - b) > d) && loin.every(p => Math.hypot(p[0] - a, p[1] - b) > p[2])) L.push([a, b, q()]); } return L; };

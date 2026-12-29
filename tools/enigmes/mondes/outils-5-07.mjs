// LES OUTILS DU CHAPITRE 7 DE CINQUIÈME (« Le calcul littéral », pages 61 à 70) : l'écriture d'une expression, le pinceau, et trois tracés que plusieurs pages emploient. Le décor reste dans chaque page.
import { alea, n1 } from './kit.mjs';
export { alea, n1, suite } from './kit.mjs'; export { boucle, boules, caillou, doux, oval, piste, rect } from './outils-2F.mjs';
export const RIEN = 'stroke="none"';
/** Une expression telle qu'on l'imprime au collège : les lettres-nombres penchées, le reste droit. m('3x + 5') ; dans un paragraphe comme dans un dessin. */
export const m = (s) => String(s).replace(/[a-zA-Z]+/g, l => `<tspan font-style="italic">${l}</tspan>`).replace(/[²³]/g, l => `<tspan dx=".07em">${l}</tspan>`), mh = (s) => String(s).replace(/[a-zA-Z]+/g, l => `<i>${l}</i>`);
/** La même, posée : ex(K, x, y, '2(x + 1)', corps, o) ; o : comme K.t. */
export const ex = (K, x, y, s, z = 40, o = {}) => K.t(x, y, m(s), z, o);
/** La valeur d'une expression ÉCRITE sur la page, pour des lettres données : val('2(x + 1) − 3', { x: 3 }). C'est elle que verifier() emploie : on contrôle ce que l'élève lit, pas une copie. */
export const val = (s, v = {}) => { const js = s.replace(/−/g, '-').replace(/×/g, '*').replace(/²/g, '**2').replace(/³/g, '**3').replace(/([0-9a-z)])\s*(?=[a-z(])/g, '$1*'); return Function(...Object.keys(v), `return ${js}`)(...Object.values(v)); };
/** Deux expressions sont-elles égales pour toutes les valeurs ? Essayé sur assez de nombres pour départager des polynômes de degré 2 (et leurs produits de deux lettres). */
export const pareil = (a, b, L = 'x') => { const N = [-3.5, -1, 0, .25, 1, 2, 3, 7, 11.5]; return N.every((_, i) => { const v = Object.fromEntries([...L].map((l, j) => [l, N[(i * (j + 1) + 2 * j) % N.length]])); return Math.abs(val(a, v) - val(b, v)) < 1e-9; }); };
/** Le pinceau d'une page. A… : un aplat, qui ne prend un contour qu'en photocopie ; F… : la forme et son contour, toujours ; T : un tube cerné ; D : un détail au trait ; C : ce qui ne paraît qu'en couleurs. g : le gris de la photocopie. */
export const pinceau = (K, e = 3.6) => { const nb = K.nb, t = (q = '') => nb ? K.o(e * .85) : `${RIEN} ${q}`; return {
  A: (d, f, g = '#ffffff', q) => K.p(d, nb ? g : f, t(q)), Ar: (x, y, r, f, g = '#ffffff', q) => K.ro(x, y, r, nb ? g : f, t(q)), Av: (x, y, a, b, f, g = '#ffffff', q) => K.ov(x, y, a, b, nb ? g : f, t(q)), Aq: (x, y, w, h, f, rx = 0, g = '#ffffff', q) => K.r(x, y, w, h, nb ? g : f, rx, t(q)),
  F: (d, f, g = '#ffffff', k = e) => K.p(d, nb ? g : f, K.o(k)), Fr: (x, y, r, f, g = '#ffffff', k = e) => K.ro(x, y, r, nb ? g : f, K.o(k)), Fv: (x, y, a, b, f, g = '#ffffff', k = e) => K.ov(x, y, a, b, nb ? g : f, K.o(k)), Fq: (x, y, w, h, f, rx = 0, g = '#ffffff', k = e) => K.r(x, y, w, h, nb ? g : f, rx, K.o(k)),
  T: (d, z, f, g = '#ffffff', k = e) => K.p(d, 'none', K.o(z + 2 * k)) + K.p(d, 'none', K.o(z, '', nb ? g : f)),
  D: (d, z, f = K.encre, g = '#111111', q = '') => K.p(d, 'none', K.o(z, q, nb ? g : f)), P: (x, y, r, f = K.encre, g = '#111111') => K.ro(x, y, r, nb ? g : f, RIEN), C: (s) => nb ? '' : s }; };
/** Des lettres une à une, chacune penchée et haussée à sa façon. L : [[lettre, x, y, angle, taille?], …] ; o : comme K.t, plus dessous : { f, dx, dy, he } une ombre franche. */
export const semees = (K, L, z, o = {}) => (o.dessous ? K.decor(L.map(([c, x, y, a, k]) => K.g(x + (o.dessous.dx ?? 6), y + (o.dessous.dy ?? 7), K.t(0, 0, c, z * (k || 1), { ...o, f: o.dessous.f, halo: o.dessous.f, he: o.dessous.he ?? o.he }), 1, a)).join('')) : '') + L.map(([c, x, y, a, k]) => K.g(x, y, K.t(0, 0, c, z * (k || 1), o), 1, a)).join('');
/** Un texte sur un tracé. nom : unique dans la page ; o : comme K.t, et de : le départ. */
export const courbe = (K, nom, d, s, z, o = {}) => { const id = K.def(nom, i => `<path id="${i}" d="${d}"/>`); return K.t(0, 0, '@', z, o).replace(/ x="0" y="0"/, '').replace('dominant-baseline="central"', '').replace('>@<', `><textPath href="#${id}" startOffset="${o.de ?? '50%'}">${s}</textPath><`); };
/** Une étoile à n branches ; k : le creux ; a : sa rotation en degrés. */
export const etoile = (x, y, r, n = 5, k = .45, a = -90) => 'M' + Array.from({ length: 2 * n }, (_, i) => { const t = a * Math.PI / 180 + i * Math.PI / n, R = i % 2 ? r * k : r; return `${n1(x + R * Math.cos(t))} ${n1(y + R * Math.sin(t))}`; }).join('L') + 'Z';
/** La distance d'un point au segment [AB] : pour prouver qu'un trait à la règle passe sur sa lettre, et sur elle seule. */
export const auTrait = (P, A, B) => { const u = [B[0] - A[0], B[1] - A[1]], k = Math.max(0, Math.min(1, ((P[0] - A[0]) * u[0] + (P[1] - A[1]) * u[1]) / (u[0] ** 2 + u[1] ** 2))); return Math.hypot(P[0] - A[0] - k * u[0], P[1] - A[1] - k * u[1]); };
/** Les cases de la réponse posées où l'on veut (deux péniches, un pupitre…) : L = [[x, y], …], un coin haut gauche par lettre. o : { cote, rx, z, F, e }. */
export const casesA = (K, L, o = {}) => `<g class="cases">${L.map(([x, y], i) => K.r(x, y, o.cote, o.cote, '#fff', o.rx ?? 6, K.o(o.e || 4)) + K.corr(K.t(x + o.cote / 2, y + o.cote / 2 + 1, K.P.reponse[i], o.z || o.cote * .74, { F: o.F, w: 700, f: K.ROUGE }))).join('')}</g>`;

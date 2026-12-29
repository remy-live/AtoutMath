// LES OUTILS DU CHAPITRE 8 DE CINQUIÈME (« Les premières équations », pages 71 à 80) : écrire et résoudre l'équation telle qu'elle est imprimée, le pinceau, et trois tracés. Le décor reste dans chaque page.
// Les fonctions communes aux chapitres sont recopiées ici : les outils des voisins changent pendant qu'on dessine.
import { alea, n1 } from './kit.mjs';
export { alea, n1, suite } from './kit.mjs'; export { boucle, boules, caillou, doux, oval, rect } from './outils-2F.mjs';
export const RIEN = 'stroke="none"';
/** Une expression telle qu'on l'imprime au collège : la lettre penchée, le reste droit. m dans un dessin, mh dans un paragraphe. */
export const m = (s) => String(s).replace(/[a-zA-Z]+/g, l => `<tspan font-style="italic">${l}</tspan>`), mh = (s) => String(s).replace(/[a-zA-Z]+/g, l => `<i>${l}</i>`);
export const ex = (K, x, y, s, z = 40, o = {}) => K.t(x, y, m(s), z, o);
/** La valeur d'une expression ÉCRITE sur la page. */
export const val = (s, v = {}) => { const js = String(s).replace(/−/g, '-').replace(/×/g, '*').replace(/,/g, '.').replace(/([0-9a-z)])\s*(?=[a-z(])/g, '$1*'); return Function(...Object.keys(v), `return ${js}`)(...Object.values(v)); };
/** Toutes les solutions, par quarts, de −100 à 200, d'une équation ÉCRITE à une inconnue : resout('5x = 35') → [7]. C'est elle que verifier() emploie : on contrôle ce que l'élève lit, pas une copie. v : les lettres déjà connues. */
export const resout = (e, l = 'x', v = {}) => { const [a, b] = e.split('=').map(s => s.trim()), R = []; for (let k = -400; k <= 800; k++) if (Math.abs(val(a, { ...v, [l]: k / 4 }) - val(b, { ...v, [l]: k / 4 })) < 1e-9) R.push(k / 4); return R; };
/** La seule solution, ou une erreur. */
export const seule = (e, l = 'x', v = {}) => { const R = resout(e, l, v); if (R.length !== 1) throw new Error(`${e} : ${R.length} solutions`); return R[0]; };
/** La seule entrée d'une table [[nombre, lettre], …] qui porte ce nombre. */
export const lit = (T, n) => { const L = T.filter(t => t[0] === n); if (L.length !== 1) throw new Error(`${L.length} fois le nombre ${n}`); return L[0][1]; };
/** Le pinceau d'une page. A… : un aplat, qui ne prend un contour qu'en photocopie ; F… : la forme et son contour, toujours ; T : un tube cerné ; D : un détail au trait ; C : ce qui ne paraît qu'en couleurs. g : le gris de la photocopie. */
export const pinceau = (K, e = 3.6) => { const nb = K.nb, t = (q = '') => nb ? K.o(e * .85) : `${RIEN} ${q}`; return {
  A: (d, f, g = '#ffffff', q) => K.p(d, nb ? g : f, t(q)), Ar: (x, y, r, f, g = '#ffffff', q) => K.ro(x, y, r, nb ? g : f, t(q)), Av: (x, y, a, b, f, g = '#ffffff', q) => K.ov(x, y, a, b, nb ? g : f, t(q)), Aq: (x, y, w, h, f, rx = 0, g = '#ffffff', q) => K.r(x, y, w, h, nb ? g : f, rx, t(q)),
  F: (d, f, g = '#ffffff', k = e) => K.p(d, nb ? g : f, K.o(k)), Fr: (x, y, r, f, g = '#ffffff', k = e) => K.ro(x, y, r, nb ? g : f, K.o(k)), Fv: (x, y, a, b, f, g = '#ffffff', k = e) => K.ov(x, y, a, b, nb ? g : f, K.o(k)), Fq: (x, y, w, h, f, rx = 0, g = '#ffffff', k = e) => K.r(x, y, w, h, nb ? g : f, rx, K.o(k)),
  T: (d, z, f, g = '#ffffff', k = e) => K.p(d, 'none', K.o(z + 2 * k)) + K.p(d, 'none', K.o(z, '', nb ? g : f)),
  D: (d, z, f = K.encre, g = '#111111', q = '') => K.p(d, 'none', K.o(z, q, nb ? g : f)), P: (x, y, r, f = K.encre, g = '#111111') => K.ro(x, y, r, nb ? g : f, RIEN), C: (s) => nb ? '' : s,
  /** Un œil : le blanc, la prunelle qui regarde vers (u, v), l'éclat ; p : la paupière, une couleur (l'air fatigué, l'air méfiant). */
  oeil: (x, y, r, u = 0, v = 0, p) => K.ro(x, y, r, '#ffffff', K.o(3)) + K.ro(x + u * r * .36, y + v * r * .36, r * .56, K.encre, RIEN) + K.ro(x + u * r * .36 + r * .18, y + v * r * .36 - r * .2, r * .19, '#ffffff', RIEN) + (p ? K.p(`M${n1(x - r)} ${n1(y - r * .05)}A${r} ${r} 0 0 1 ${n1(x + r)} ${n1(y - r * .05)}Z`, nb ? '#e4e4e4' : p, K.o(3)) : '') }; };
/** Des lettres une à une, chacune penchée et haussée à sa façon. L : [[lettre, x, y, angle, taille?], …] ; o : comme K.t, plus dessous : { f, dx, dy, he } une ombre franche. */
export const semees = (K, L, z, o = {}) => (o.dessous && !K.nb ? K.decor(L.map(([c, x, y, a, k]) => K.g(x + (o.dessous.dx ?? 6), y + (o.dessous.dy ?? 7), K.t(0, 0, c, z * (k || 1), { ...o, f: o.dessous.f, halo: o.dessous.f, he: o.dessous.he ?? o.he }), 1, a)).join('')) : '') + L.map(([c, x, y, a, k]) => K.g(x, y, K.t(0, 0, c, z * (k || 1), o), 1, a)).join('');
/** Un texte sur un tracé. nom : unique dans la page ; o : comme K.t, et de : le départ. */
export const courbe = (K, nom, d, s, z, o = {}) => { const id = K.def(nom, i => `<path id="${i}" d="${d}"/>`); return K.t(0, 0, '@', z, o).replace(/ x="0" y="0"/, '').replace('dominant-baseline="central"', '').replace('>@<', `><textPath href="#${id}" startOffset="${o.de ?? '50%'}">${s}</textPath><`); };
/** Une étoile à n branches ; k : le creux ; a : sa rotation en degrés. */
export const etoile = (x, y, r, n = 5, k = .45, a = -90) => 'M' + Array.from({ length: 2 * n }, (_, i) => { const t = a * Math.PI / 180 + i * Math.PI / n, R = i % 2 ? r * k : r; return `${n1(x + R * Math.cos(t))} ${n1(y + R * Math.sin(t))}`; }).join('L') + 'Z';
/** La distance d'un point au segment [AB] : pour prouver qu'un trait à la règle passe sur sa lettre, et sur elle seule. */
export const auTrait = (P, A, B) => { const u = [B[0] - A[0], B[1] - A[1]], k = Math.max(0, Math.min(1, ((P[0] - A[0]) * u[0] + (P[1] - A[1]) * u[1]) / (u[0] ** 2 + u[1] ** 2))); return Math.hypot(P[0] - A[0] - k * u[0], P[1] - A[1] - k * u[1]); };
/** Les cases de la réponse posées où l'on veut : L = [[x, y], …], un coin haut gauche par lettre. o : { cote, rx, z, F, e }. */
export const casesA = (K, L, o = {}) => `<g class="cases">${L.map(([x, y], i) => K.r(x, y, o.cote, o.cote, '#fff', o.rx ?? 6, K.o(o.e || 4)) + K.corr(K.t(x + o.cote / 2, y + o.cote / 2 + 1, K.P.reponse[i], o.z || o.cote * .74, { F: o.F, w: 700, f: K.ROUGE }))).join('')}</g>`;
export const trace = (Q, ferme = true) => 'M' + Q.map(q => n1(q[0]) + ' ' + n1(q[1])).join('L') + (ferme ? 'Z' : '');
/** Des semis de points réguliers mais pas alignés : pas deux à moins de d l'un de l'autre. */
export const seme = (n, x, y, w, h, d, g = 1) => { const q = alea(g), L = []; for (let k = 0; k < n * 40 && L.length < n; k++) { const a = q(x, x + w), b = q(y, y + h); if (L.every(p => Math.hypot(p[0] - a, p[1] - b) > d)) L.push([a, b]); } return L; };
/** Un nombre à la française, sans espace fine : 1.5 → « 1,5 » ; −3 → « −3 ». */
export const nbf = (x) => (x < 0 ? '−' : '') + String(Math.abs(x)).replace('.', ',');

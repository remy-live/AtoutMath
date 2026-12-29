// LES OUTILS DU CHAPITRE 2 DE 5e (« Multiples et diviseurs », pages 11 à 20) : l'arithmétique que relisent les verifier(), des aplats qui se cernent tout seuls sur la photocopie, et des cases qu'on pose où l'on veut.
import { n1, suite } from './kit.mjs';
export { boucle, boules, caillou, doux, oval, piste, rect } from './outils-2F.mjs';
export const RIEN = 'stroke="none"';
// ── L'arithmétique ──
export const divise = (d, n) => n % d === 0, sommeC = (n) => [...String(n)].reduce((t, c) => t + +c, 0), pgcd = (a, b) => b ? pgcd(b, a % b) : a, ppcm = (a, b) => a / pgcd(a, b) * b;
export const diviseurs = (n) => suite(n, i => i + 1).filter(d => n % d === 0), premier = (n) => diviseurs(n).length === 2;
/** Le seul élément d'une liste ; s'il y en a zéro ou deux, l'énigme est fausse et on le dit. */
export const seul = (L, quoi = 'solution') => { if (L.length !== 1) throw new Error(`${L.length} fois « ${quoi} » au lieu d’une : ${JSON.stringify(L)}`); return L[0]; };
export const exige = (v, quoi) => { if (!v) throw new Error('faux : ' + quoi); return v; };
// ── Le dessin ──
/** Les aplats d'une page. t : l'épaisseur du trait en couleurs (0 = aucun). Sur la photocopie, chaque forme est blanche (ou du gris donné) et cernée d'encre.
 *  F tracé, R rond, V ovale, Q rectangle, T tube, L trait, D ce qui ne paraît qu'en couleurs. e : l'épaisseur du trait pour cette forme-là. */
export const aplats = (K, t = 0) => { const nb = K.nb, o = (e, q = '') => { const k = e ?? (nb ? t || 3.4 : t); return k ? K.o(k, q) : `${RIEN} ${q}`; }, f = (c, g) => nb ? g : c; return {
  F: (d, c, g = '#ffffff', e, q) => K.p(d, f(c, g), o(e, q)), R: (x, y, r, c, g = '#ffffff', e, q) => K.ro(x, y, r, f(c, g), o(e, q)), V: (x, y, a, b, c, g = '#ffffff', e, q) => K.ov(x, y, a, b, f(c, g), o(e, q)), Q: (x, y, w, h, c, rx = 0, g = '#ffffff', e, q) => K.r(x, y, w, h, f(c, g), rx, o(e, q)),
  T: (d, e, c, g = '#ffffff', k) => { const b = k ?? (nb ? t || 3 : t); return (b ? K.p(d, 'none', K.o(e + 2 * b)) : '') + K.p(d, 'none', K.o(e, '', f(c, g))); }, L: (d, e = 4, c = K.encre, g = '#111111', q = '') => K.p(d, 'none', K.o(e, q, f(c, g))), D: (s) => nb ? '' : s }; };
/** Un œil : le blanc, la pupille qui regarde vers (u, v), l'éclat ; o.k : ce que la paupière cache (0 rien, .5 la moitié), o.p : sa couleur, o.q : la taille de la pupille. */
export const oeil = (K, x, y, r = 16, u = 0, v = 0, o = {}) => K.ro(x, y, r, '#fff', K.o(o.e ?? 3.4)) + K.ro(x + u * r * .4, y + v * r * .4, r * (o.q || .5), K.encre, RIEN) + K.ro(x + u * r * .4 - r * .16, y + v * r * .4 - r * .2, r * .16, '#fff', RIEN) + (o.k ? K.p(`M${n1(x - r)} ${n1(y)}A${n1(r)} ${n1(r)} 0 0 1 ${n1(x + r)} ${n1(y)}Q${n1(x)} ${n1(y - r + 2 * r * o.k)} ${n1(x - r)} ${n1(y)}Z`, K.nb ? '#e2e2e2' : o.p, K.o(o.e ?? 3.4)) : '');
/** Les cases de la réponse, chacune à sa place. L : [[x, y], …] le coin haut gauche de chacune ; o : { cote, z, F, f, w, dessin(x, y, c, i) } */
export const casesEn = (K, L, o = {}) => { const c = o.cote || 100; return `<g class="cases">${[...K.P.reponse].map((l, i) => (o.dessin ? o.dessin(L[i][0], L[i][1], c, i) : K.r(L[i][0], L[i][1], c, c, '#fff', o.rx ?? 10, K.o(4.4))) + K.corr(K.t(L[i][0] + c / 2, L[i][1] + c / 2 + 1, l, o.z || c * .7, { F: o.F, w: o.w || 700, f: o.f || K.ROUGE }))).join('')}</g>`; };
/** Un texte posé sur une courbe. nom : unique dans la page ; d : le tracé ; o : comme K.t, plus de : le point d'ancrage. */
export const courbe = (K, nom, d, s, z, o = {}) => { const id = K.def(nom, i => `<path id="${i}" d="${d}"/>`), t = K.t(0, 0, '@', z, o); return t.replace(/ x="0" y="0"/, '').replace('dominant-baseline="central"', '').replace('>@<', `><textPath href="#${id}" startOffset="${o.de ?? '50%'}">${s}</textPath><`); };
/** Des lettres une à une, chacune penchée et haussée. L : [[lettre, x, y, angle, taille ?], …] ; o : comme K.t, plus dessous : { f, dx, dy, he } une ombre franche. */
export const semees = (K, L, z, o = {}) => (o.dessous && !K.nb ? K.decor(L.map(([c, x, y, a, k]) => K.g(x + (o.dessous.dx ?? 6), y + (o.dessous.dy ?? 7), K.t(0, 0, c, z * (k || 1), { ...o, f: o.dessous.f, halo: o.dessous.f, he: o.dessous.he ?? o.he }), 1, a)).join('')) : '') + L.map(([c, x, y, a, k]) => K.g(x, y, K.t(0, 0, c, z * (k || 1), o), 1, a)).join('');
/** La perspective isométrique : (u, v, h) → l'écran. u descend vers la droite, v monte vers la droite, h monte. faceU et faceV posent un dessin plat sur un mur : x le long du mur, y vers le bas. */
export const iso = (X, Y, a = 30) => { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180), p = (u, v, h = 0) => [X + (u + v) * c, Y + (u - v) * s - h], m = (P) => `${n1(P[0])} ${n1(P[1])}`; return { p, c, s,
  trace: (L) => 'M' + L.map(q => m(p(...q))).join('L') + 'Z',
  faceU: (u, v, h, g) => { const [x, y] = p(u, v, h); return `<g transform="matrix(${n1(c * 1e3) / 1e3} ${n1(s * 1e3) / 1e3} 0 1 ${n1(x)} ${n1(y)})">${g}</g>`; }, faceV: (u, v, h, g) => { const [x, y] = p(u, v, h); return `<g transform="matrix(${n1(c * 1e3) / 1e3} ${n1(-s * 1e3) / 1e3} 0 1 ${n1(x)} ${n1(y)})">${g}</g>`; } }; };

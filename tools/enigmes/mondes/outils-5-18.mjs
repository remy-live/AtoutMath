// LES OUTILS DU CHAPITRE 18 du livre de cinquième, « En fonction de… » (pages 171 à 180) : le crayon des dix pages, un repère dont les axes portent leur nom et leur unité, et des courbes qui passent EXACTEMENT par leurs points.
// Le décor et les personnages restent dans chaque page.
import { n1, suite } from './kit.mjs'; import { nb as ecrit } from './maths.mjs';
export { alea, n1, suite } from './kit.mjs'; export { boucle, boules, caillou, doux, oval, rect } from './outils-2F.mjs';
export const RIEN = 'stroke="none"', RAD = Math.PI / 180;
export const vers = (O, a, l) => [O[0] + l * Math.cos(a * RAD), O[1] + l * Math.sin(a * RAD)], dist = (A, B) => Math.hypot(A[0] - B[0], A[1] - B[1]);
export const trace = (Q, ferme = true) => 'M' + Q.map(q => n1(q[0]) + ' ' + n1(q[1])).join('L') + (ferme ? 'Z' : '');
/** Une étoile à n branches ; k : le creux ; a : sa rotation en degrés. */
export const etoile = (x, y, r, n = 5, k = .46, a = -90) => trace(suite(2 * n, i => vers([x, y], a + i * 180 / n, i % 2 ? r * k : r)));
/** Le crayon d'une page. A… : un aplat, qui ne prend un contour qu'en photocopie ; F… : la forme et son contour, toujours ; T : un trait épais et cerné (un bras, une corde) ; D : un détail au trait ; O : rien sur la photocopie. g : le gris de la photocopie. */
export const crayon = (K, e = 3.8) => { const nb = K.nb, t = (q = '') => nb ? K.o(e) : `${RIEN} ${q}`; return {
  A: (d, f, g = '#ffffff', q) => K.p(d, nb ? g : f, t(q)), Ar: (x, y, r, f, g = '#ffffff', q) => K.ro(x, y, r, nb ? g : f, t(q)), Av: (x, y, a, b, f, g = '#ffffff', q) => K.ov(x, y, a, b, nb ? g : f, t(q)), Aq: (x, y, w, h, f, rx = 0, g = '#ffffff', q) => K.r(x, y, w, h, nb ? g : f, rx, t(q)),
  F: (d, f, g = '#ffffff', k = e) => K.p(d, nb ? g : f, K.o(k)), Fr: (x, y, r, f, g = '#ffffff', k = e) => K.ro(x, y, r, nb ? g : f, K.o(k)), Fv: (x, y, a, b, f, g = '#ffffff', k = e) => K.ov(x, y, a, b, nb ? g : f, K.o(k)), Fq: (x, y, w, h, f, rx = 0, g = '#ffffff', k = e) => K.r(x, y, w, h, nb ? g : f, rx, K.o(k)),
  T: (d, z, f, g = '#ffffff', k = e) => K.p(d, 'none', K.o(z + 2 * k)) + K.p(d, 'none', K.o(z, '', nb ? g : f)), D: (d, z = e, f = K.encre, g = '#111111', q = '') => K.p(d, 'none', K.o(z, q, nb ? g : f)), O: (d, f, q = '') => nb ? '' : K.p(d, f, `${RIEN} ${q}`), C: (s) => nb ? '' : s,
  /** Un nuage de boules, sans les traits du dedans. */
  N: (d, f, g = '#ffffff', k = e) => K.p(d, 'none', K.o(2 * k)) + K.p(d, nb ? g : f, RIEN),
  /** Un œil : le blanc, la prunelle qui regarde vers (u, v), l'éclat. */
  oeil: (x, y, r, u = 0, v = 0, f = K.encre, k = .58) => K.ro(x, y, r, '#ffffff', K.o(3)) + K.ro(x + u * r * .34, y + v * r * .34, r * k, f, RIEN) + K.ro(x + u * r * .34 + r * .2, y + v * r * .34 - r * .22, r * .2, '#ffffff', RIEN) }; };

/** UN REPÈRE. o : { x, y : l'ORIGINE sur la page ; cx, cy : la taille d'un carreau ; X, Y : [de, à, valeur d'un carreau, un nombre tous les n carreaux] ; nomX, nomY : le nom de l'axe et son unité ;
 *  z : le corps des nombres, zn : celui des noms ; F, w ; q, qg : le quadrillage, fin et fort ; f : les axes ; fond ; ditX(v), ditY(v) ; posX, posY : [x, y, ancre] des noms, si l'endroit d'office ne convient pas ; axeY: false pour dessiner soi-même le vertical }.
 *  L'axe horizontal est posé sur la première valeur de Y. Rend { svg, p(X, Y) → [px, py], X0, X1, Y0, Y1 }. */
export const repere = (K, o) => { const [xa, xb, xu, xn] = o.X, [ya, yb, yu, yn] = o.Y, p = (X, Y) => [o.x + (X - xa) / xu * o.cx, o.y - (Y - ya) / yu * o.cy], nx = Math.round((xb - xa) / xu), ny = Math.round((yb - ya) / yu), f = o.f || K.encre, z = o.z || 36, zn = o.zn || z, tr = K.o(o.e || 4.6, '', f), q = o.q || (K.nb ? '#c4c4c4' : '#c9c1d8'), qg = o.qg || (K.nb ? '#8a8a8a' : q), X1 = o.x + nx * o.cx, Y1 = o.y - ny * o.cy, m = o.fl ?? 26, dX = o.ditX || ecrit, dY = o.ditY || ecrit, t = { F: o.F, w: o.w || 600, f: o.ft || f };
  let s = o.fond ? K.r(o.x, Y1, nx * o.cx, ny * o.cy, o.fond, 0, RIEN) : '';
  const ligne = (fort) => suite(nx + 1, i => (i % xn === 0) === fort ? `M${n1(o.x + i * o.cx)} ${n1(o.y)}V${n1(Y1)}` : '').join('') + suite(ny + 1, i => (i % yn === 0) === fort ? `M${n1(o.x)} ${n1(o.y - i * o.cy)}H${n1(X1)}` : '').join('');
  s += K.p(ligne(false) || 'M0 0', 'none', K.o(o.eq || 1.8, '', q)) + K.p(ligne(true) || 'M0 0', 'none', K.o(o.eg || 2.6, '', qg));
  s += K.p(`M${n1(o.x)} ${n1(o.y)}H${n1(X1 + m)}m-14 -10l14 10l-14 10`, 'none', tr) + (o.axeY === false ? '' : K.p(`M${n1(o.x)} ${n1(o.y)}V${n1(Y1 - m)}m-10 14l10 -14l10 14`, 'none', tr));
  s += suite(nx + 1, i => { const v = xa + i * xu, G = i % xn === 0, x = o.x + i * o.cx, d = G ? dX(+v.toFixed(6)) : ''; return (i || o.zeroX ? K.p(`M${n1(x)} ${n1(o.y)}v${G ? 12 : 7}`, 'none', K.o(G ? 4 : 2.6, '', f)) : '') + (d === '' ? '' : K.t(x, o.y + 14 + z * .56, d, z, t)); }).join('');
  if (o.axeY !== false) s += suite(ny + 1, i => { const v = ya + i * yu, G = i % yn === 0, y = o.y - i * o.cy, d = G ? dY(+v.toFixed(6)) : ''; return K.p(`M${n1(o.x)} ${n1(y)}h${G ? -12 : -7}`, 'none', K.o(G ? 4 : 2.6, '', f)) + (d === '' ? '' : K.t(o.x - 18, y + 1, d, z, { ...t, a: 'end' })); }).join('');
  const nom = (n, [x, y, a]) => n ? K.t(x, y, n, zn, { ...t, w: o.wn || t.w, F: o.Fn || o.F, a }) : '';
  s += nom(o.nomX, o.posX || [X1 + m, o.y - 14 - zn * .5, 'end']) + nom(o.nomY, o.posY || [o.x + 20, Y1 - m + zn * .1, 'start']);
  return { svg: s, p, X0: o.x, X1, Y0: o.y, Y1 }; };

/** UNE COURBE DOUCE qui passe exactement par ses points (Hermite, pentes de Fritsch et Carlson) : entre deux points voisins elle ne dépasse jamais, donc aucun sommet et aucun antécédent de trop. P : [[X, Y], …], X croissants ; px : (X, Y) → point de la page.
 *  Rend { d : le tracé, f(X) : la valeur exacte du tracé en X }. */
export const lisse = (P, px) => { const n = P.length, h = suite(n - 1, i => P[i + 1][0] - P[i][0]), D = suite(n - 1, i => (P[i + 1][1] - P[i][1]) / h[i]), m = suite(n, i => i === 0 ? D[0] : i === n - 1 ? D[n - 2] : D[i - 1] * D[i] <= 0 ? 0 : 3 * (h[i - 1] + h[i]) / ((2 * h[i] + h[i - 1]) / D[i - 1] + (h[i] + 2 * h[i - 1]) / D[i]));
  let d = `M${px(...P[0]).map(n1).join(' ')}`; for (let i = 0; i < n - 1; i++) { const [x, y] = P[i], [X, Y] = P[i + 1], k = h[i] / 3; d += `C${px(x + k, y + m[i] * k).map(n1).join(' ')} ${px(X - k, Y - m[i + 1] * k).map(n1).join(' ')} ${px(X, Y).map(n1).join(' ')}`; }
  const f = (x) => { const i = Math.max(0, Math.min(n - 2, P.findIndex((q, j) => j < n - 1 && x <= P[j + 1][0]))), t = (x - P[i][0]) / h[i]; return (1 + 2 * t) * (1 - t) ** 2 * P[i][1] + t * (1 - t) ** 2 * h[i] * m[i] + t * t * (3 - 2 * t) * P[i + 1][1] + t * t * (t - 1) * h[i] * m[i + 1]; }; return { d, f }; };
/** Une ligne brisée : son tracé, sa valeur en X. */
export const brisee = (P, px) => ({ d: trace(P.map(q => px(...q)), false), f: (x) => { const i = Math.max(0, P.findIndex((q, j) => j < P.length - 1 && x <= P[j + 1][0])); return P[i][1] + (x - P[i][0]) / (P[i + 1][0] - P[i][0]) * (P[i + 1][1] - P[i][1]); } });
/** Tous les X où une fonction prend la valeur v, au pas fin de r : [[X], ou [X début, X fin] pour un palier]. Sert à prouver qu'on n'oublie aucun antécédent. */
export const antecedents = (f, v, a, b, r = .05) => { const N = Math.round((b - a) / r), L = [], zero = (x) => Math.abs(f(x) - v) < 1e-7; let deb = null; for (let i = 0; i <= N; i++) { const x = +(a + i * r).toFixed(6); if (zero(x)) { deb ??= x; if (i === N || !zero(+(x + r).toFixed(6))) { L.push(deb === x ? [x] : [deb, x]); deb = null; } } else if (i < N && !zero(+(x + r).toFixed(6)) && (f(x) - v) * (f(x + r) - v) < 0) L.push([x + r * (v - f(x)) / (f(x + r) - f(x))]); } return L; };
/** Le seul élément qui convient, ou une erreur. */
export const seul = (L, quoi = 'réponse') => { if (L.length !== 1) throw new Error(`${L.length} fois : ${quoi}`); return L[0]; };
/** Exige que chaque valeur soit une seule fois dans la liste. */
export const unique = (L, quoi = 'valeur') => { if (new Set(L.map(String)).size !== L.length) throw new Error(quoi + ' en double : ' + L); return L; };
/** Une lettre dans sa pastille. */
export const jeton = (K, x, y, l, r = 26, o = {}) => K.ro(x, y, r, o.fond || '#ffffff', K.o(o.e || 3.4, '', o.trait)) + K.t(x, y + 1 + (o.dy || 0), l, o.z || r * 1.6, { w: o.w || 700, F: o.F, f: o.f });
/** Les cases de la réponse posées où l'on veut : L = [[x, y], …], un coin haut gauche par lettre. */
export const casesA = (K, L, o = {}) => `<g class="cases">${L.map(([x, y], i) => (o.dessin ? o.dessin(x, y, o.cote, i) : K.r(x, y, o.cote, o.cote, '#fff', o.rx ?? 8, K.o(o.e || 4))) + K.corr(K.t(x + o.cote / 2, y + o.cote / 2 + 1, K.P.reponse[i], o.z || o.cote * .72, { F: o.F, w: 700, f: K.ROUGE }))).join('')}</g>`;
/** Une silhouette d'une seule pièce : tous les contours d'abord, tous les aplats ensuite. L : [tracé, épaisseur si c'est un trait] ; f : la couleur, g : le gris de la photocopie. */
export const piece = (K, L, f, g, e = 4) => L.map(([d, z]) => z ? K.p(d, 'none', K.o(z + 2 * e)) : K.p(d, K.encre, K.o(2 * e))).join('') + L.map(([d, z]) => z ? K.p(d, 'none', K.o(z, '', K.nb ? g : f)) : K.p(d, K.nb ? g : f, RIEN)).join('');

// LES OUTILS DU CHAPITRE 15 du livre de cinquième, « Les statistiques » (pages 141 à 150) : le crayon des dix pages, les parts d'un disque, les barres et leur axe. Le décor reste dans chaque page.
import { n1, suite } from './kit.mjs';
export { boucle, boules, caillou, doux, oval, rect } from './outils-2F.mjs'; export { etoile, semis } from './outils-3D.mjs';
export const RIEN = 'stroke="none"', RAD = Math.PI / 180;
/** Le point à la distance l de O dans la direction a, comptée comme sur une montre : 0 en haut, 90 à droite. */
export const heure = (O, a, l) => [O[0] + l * Math.sin(a * RAD), O[1] - l * Math.cos(a * RAD)];
/** Une part de disque, de l'angle a à l'angle b (comme sur une montre), en tracé. */
export const part = (O, r, a, b) => { const p = heure(O, a, r), q = heure(O, b, r); return `M${n1(O[0])} ${n1(O[1])}L${n1(p[0])} ${n1(p[1])}A${n1(r)} ${n1(r)} 0 ${b - a > 180 ? 1 : 0} 1 ${n1(q[0])} ${n1(q[1])}Z`; };
export const trace = (Q, ferme = true) => 'M' + Q.map(q => n1(q[0]) + ' ' + n1(q[1])).join('L') + (ferme ? 'Z' : '');
/** Le crayon d'une page. A… : un aplat, qui ne prend un contour qu'en photocopie ; F… : la forme et son contour, toujours ; T : un trait épais et cerné (un bras, un tuyau) ; N : un nuage de boules, sans les traits du dedans ; D : un détail au trait ; O : rien sur la photocopie. g : le gris de la photocopie. */
export const crayon = (K, e = 3.6) => { const nb = K.nb, t = (q = '') => nb ? K.o(e) : `${RIEN} ${q}`; return {
  A: (d, f, g = '#ffffff', q) => K.p(d, nb ? g : f, t(q)), Ar: (x, y, r, f, g = '#ffffff', q) => K.ro(x, y, r, nb ? g : f, t(q)), Av: (x, y, a, b, f, g = '#ffffff', q) => K.ov(x, y, a, b, nb ? g : f, t(q)), Aq: (x, y, w, h, f, rx = 0, g = '#ffffff', q) => K.r(x, y, w, h, nb ? g : f, rx, t(q)),
  F: (d, f, g = '#ffffff', k = e) => K.p(d, nb ? g : f, K.o(k)), Fr: (x, y, r, f, g = '#ffffff', k = e) => K.ro(x, y, r, nb ? g : f, K.o(k)), Fv: (x, y, a, b, f, g = '#ffffff', k = e) => K.ov(x, y, a, b, nb ? g : f, K.o(k)), Fq: (x, y, w, h, f, rx = 0, g = '#ffffff', k = e) => K.r(x, y, w, h, nb ? g : f, rx, K.o(k)),
  T: (d, z, f, g = '#ffffff', k = e) => K.p(d, 'none', K.o(z + 2 * k)) + K.p(d, 'none', K.o(z, '', nb ? g : f)), N: (d, f, g = '#ffffff', k = e) => K.p(d, 'none', K.o(2 * k)) + K.p(d, nb ? g : f, RIEN), D: (d, z, f, g = '#111111', q = '') => K.p(d, 'none', K.o(z, q, nb ? g : f)), O: (d, f, q = '') => nb ? '' : K.p(d, f, `${RIEN} ${q}`),
  /** Un œil : le blanc, la prunelle qui regarde vers (u, v), l'éclat. */
  oeil: (x, y, r, u = 0, v = 0, f = K.encre) => K.ro(x, y, r, '#ffffff', K.o(3)) + K.ro(x + u * r * .34, y + v * r * .34, r * .58, f, RIEN) + K.ro(x + u * r * .34 + r * .2, y + v * r * .34 - r * .22, r * .2, '#ffffff', RIEN) }; };
/** L'axe vertical d'un diagramme en barres, et ses lignes jusqu'au bord droit. (x, y) : l'origine ; de la valeur a (en y) à la valeur b ; u : la hauteur d'une unité ; pas : un trait gradué ; gras : un trait qui porte son nombre. o : { w: la longueur des lignes, z, F, f: l'axe, q: les lignes, qg: les lignes grasses, dit(v) } ; rend { svg, py(v) } */
export const graduee = (K, x, y, a, b, u, pas, gras, o = {}) => { const py = (v) => y - (v - a) * u, N = Math.round((b - a) / pas), f = o.f || K.encre; let s = ''; for (let i = 0; i <= N; i++) { const v = a + i * pas, G = Math.abs((v - (o.de ?? 0)) / gras - Math.round((v - (o.de ?? 0)) / gras)) < 1e-6; s += `<path d="M${n1(x)} ${n1(py(v))}h${n1(o.w || 0)}" ${K.o(G ? o.eg || 3.4 : o.e || 2, '', G ? o.qg || (K.nb ? '#777777' : f) : o.q || (K.nb ? '#b5b5b5' : f))}/>`; }
  s += `<path d="M${n1(x)} ${n1(py(a))}V${n1(py(b) - 26)}m-10 14l10 -14l10 14" fill="none" ${K.o(o.ea || 4.5, '', f)}/>`; for (let i = 0; i <= N; i++) { const v = a + i * pas, G = Math.abs((v - (o.de ?? 0)) / gras - Math.round((v - (o.de ?? 0)) / gras)) < 1e-6; s += `<path d="M${n1(x - (G ? 13 : 7))} ${n1(py(v))}H${n1(x)}" ${K.o(G ? 4 : 2.6, '', f)}/>`; if (G) s += K.t(x - 20, py(v) + 1, o.dit ? o.dit(v) : v, o.z || 36, { a: 'end', F: o.F, w: o.w2 || 600, f: o.ft || f }); } return { svg: s, py }; };
/** Exige que chaque valeur soit une seule fois dans la liste. */
export const unique = (L, quoi = 'valeur') => { if (new Set(L.map(String)).size !== L.length) throw new Error(quoi + ' en double : ' + L); return L; };
/** Le seul élément qui convient, ou une erreur. */
export const seul = (L, quoi = 'réponse') => { if (L.length !== 1) throw new Error(`${L.length} fois : ${quoi}`); return L[0]; };
/** Une pastille au milieu d'une phrase (K.txt) : le numéro d'un bulletin, d'un verre… */
export const PUCE = (n, d = 46, f = '#ffffff', e = '#111111') => `<span style="display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;width:${d}px;height:${d}px;border-radius:50%;border:3.2px solid ${e};background:${f};line-height:1;font-weight:700;vertical-align:middle;margin:0 .1em">${n}</span>`;
export { suite };

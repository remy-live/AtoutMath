// CE QUE PARTAGENT LES PAGES 32 À 42 : les points d'un dé, un nuage cerné d'un seul trait, un arc, un gribouillis de solution.
import { n1, suite } from '../huit/kit.mjs';
export const PIPS = { 0: [], 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
/** Les points d'une face : (x, y) au milieu, u le côté de la face. */
export const points = (K, x, y, u, n) => PIPS[n].map(([a, b]) => K.ro(x + a * u * .25, y + b * u * .25, u * .092, K.encre, '')).join('');
/** Un dé, de face. */
export const de = (K, x, y, u, n, f = '#fff') => K.r(x - u / 2, y - u / 2, u, u, f, n1(u * .2), K.o(Math.max(2.4, u * .06))) + points(K, x, y, u, n);
/** Des ronds (x, y, r) et des pavés (x, y, w, h) fondus en une seule silhouette : le trait d'abord, le blanc par-dessus. */
export const fondu = (K, R, B = [], e = 3.4, f = '#fff') => R.map(([x, y, r]) => K.ro(x, y, r, f, K.o(e * 2))).join('') + B.map(([x, y, w, h]) => K.r(x, y, w, h, f, 0, K.o(e * 2))).join('') + R.map(([x, y, r]) => K.ro(x, y, r, f, 'stroke="none"')).join('') + B.map(([x, y, w, h]) => K.r(x, y, w, h, f, 0, 'stroke="none"')).join('');
/** Des points sur une ellipse, de l'angle a à l'angle b (en degrés, 0 à droite, 90 en bas). */
export const arc = (cx, cy, rx, ry, a, b, n = Math.max(3, Math.ceil(Math.abs(b - a) / 9))) => suite(n + 1, i => { const t = (a + (b - a) * i / n) * Math.PI / 180; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]; });
export const trace = (L) => L.map((q, i) => (i ? 'L' : 'M') + n1(q[0]) + ' ' + n1(q[1])).join('');

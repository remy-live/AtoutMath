// CE QUE PARTAGENT LES PAGES 2 À 11 : une masse ronde cernée d'un seul trait (la fumée), une courbe qu'on sait mesurer, un fil qui passe au-dessus d'un autre.
import { n1, suite } from '../huit/kit.mjs';
/** Des ronds fondus en une seule masse : on les cerne tous, puis on les remplit tous. C'est ce qui fait une fumée et non un tas de bulles. */
export const masse = (K, R, e = 3, f = '#fff') => R.map(([x, y, r]) => K.ro(x, y, r, f, K.o(e * 2))).join('') + R.map(([x, y, r]) => K.ro(x, y, r, f, 'stroke="none"')).join('');
/** Les points d'une K.courbe(P), pour la mesurer. */
export const points = (P, n = 24) => { const L = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i - 1] || P[i], b = P[i], c = P[i + 1], e = P[i + 2] || c, u = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], v = [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6]; for (let j = 0; j < n; j++) { const t = j / n, s = 1 - t; L.push([0, 1].map(k => s ** 3 * b[k] + 3 * s * s * t * u[k] + 3 * s * t * t * v[k] + t ** 3 * c[k])); } } L.push(P.at(-1)); return L; };
/** L'angle (en degrés, 0 à 90) de chaque croisement entre deux lignes brisées. */
export const croisements = (A, B) => { const R = []; for (let i = 0; i < A.length - 1; i++) for (let j = 0; j < B.length - 1; j++) { const [p, q, r, s] = [A[i], A[i + 1], B[j], B[j + 1]], u = [q[0] - p[0], q[1] - p[1]], v = [s[0] - r[0], s[1] - r[1]], d = u[0] * v[1] - u[1] * v[0]; if (!d) continue; const t = ((r[0] - p[0]) * v[1] - (r[1] - p[1]) * v[0]) / d, w = ((r[0] - p[0]) * u[1] - (r[1] - p[1]) * u[0]) / d; if (t >= 0 && t < 1 && w >= 0 && w < 1) { const a = Math.abs(Math.atan2(d, u[0] * v[0] + u[1] * v[1])) * 180 / Math.PI; R.push({ x: n1(p[0] + t * u[0]), y: n1(p[1] + t * u[1]), a: Math.min(a, 180 - a) }); } } return R; };
/** Une ligne claire à suivre : un liseré blanc d'abord, qui la fait passer PAR-DESSUS les autres. */
export const fil = (K, d, e = 3.4, blanc = 13) => `<path d="${d}" fill="none" stroke="${K.nb ? '#fff' : '#fffefb'}" stroke-width="${blanc}"/>` + K.p(d, 'none', K.o(e));
export { n1, suite };

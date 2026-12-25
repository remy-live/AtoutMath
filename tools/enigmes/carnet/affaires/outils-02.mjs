// LES OUTILS DES AFFAIRES 2 À 10 : une horloge (à l'endroit ou vue dans une glace), une tache, un texte à la main, et « un seul », qui jette quand une étape a deux solutions.
import { suite } from '../kit.mjs';
/** L'unique élément de L, ou une erreur qui nomme l'étape. */
export const unSeul = (L, quoi) => { const S = [...new Set(L.map(q => JSON.stringify(q)))]; if (S.length !== 1) throw new Error(`${quoi} : ${S.length} solutions (${S.slice(0, 4).join(' ')})`); return JSON.parse(S[0]); };
export const permutations = (L) => L.length < 2 ? [L] : L.flatMap((q, i) => permutations([...L.slice(0, i), ...L.slice(i + 1)]).map(P => [q, ...P]));
/** Les lettres d'une phrase, sans accent ni espace. */
export const lettres = (s) => [...s.replace(/œ/g, 'oe').normalize('NFD').replace(/[^A-Za-z]/g, '').toUpperCase()];
/** Un texte écrit à la main (graisse 400 : la police n'en a pas d'autre). */
export const T = (K) => (x, y, s, z = 26, o = {}) => K.t(x, y, s, z, { w: 400, ...o });
/** Une horloge à aiguilles. o : { miroir, z : taille des chiffres (0 : aucun), fond, pas : écart des chiffres } */
export const horloge = (K, x, y, R, h, m = 0, o = {}) => { const a = (h % 12 + m / 60) * 30, b = m * 6, z = o.z ?? 24, t = T(K), bout = (d, L) => [L * Math.sin(d * Math.PI / 180), -L * Math.cos(d * Math.PI / 180)];
  return K.g(x, y, K.ro(0, 0, R, o.fond || '#fff', K.o(4.4)) + suite(12, i => { const [u, v] = bout(i * 30, R - 5), [U, V] = bout(i * 30, R - (i % 3 ? 11 : 15)); return K.li(u, v, U, V, i % 3 ? 2.4 : 4); }).join('') + (z ? suite(12, i => i + 1).filter(i => i % (o.pas || 1) === 0).map(i => { const [u, v] = bout(i * 30, R - 14 - z * .46); return t(u, v, i, z); }).join('') : '') + K.li(0, 0, ...bout(a, R * (z ? .36 : .46)), 7) + K.li(0, 0, ...bout(b, R * (z ? .54 : .72)), 4) + K.ro(0, 0, 5.5, K.encre, ''), 1, 0, o.miroir ? -1 : 1); };
/** Une tache ronde et baveuse, de rayon R environ. */
export const tache = (K, x, y, R, f, g = 1, o = K.o(2.6), o2 = {}) => { const q = K.alea(g), n = o2.n || 11, P = suite(n, i => { const a = i / n * 2 * Math.PI, r = R * (i % 2 ? q(.98, 1.14) : q(.82, .93)); return [x + r * Math.cos(a), y + r * Math.sin(a)]; }); let d = ''; for (let i = 0; i < n; i++) { const [a, b, c, e] = [-1, 0, 1, 2].map(j => P[(i + j + n) % n]); d += (i ? '' : `M${K.n1(b[0])} ${K.n1(b[1])}`) + `C${K.n1(b[0] + (c[0] - a[0]) / 5)} ${K.n1(b[1] + (c[1] - a[1]) / 5)} ${K.n1(c[0] - (e[0] - b[0]) / 5)} ${K.n1(c[1] - (e[1] - b[1]) / 5)} ${K.n1(c[0])} ${K.n1(c[1])}`; } return K.p(d + 'Z', f, o); };
/** Une goutte d'eau, la pointe en haut. */
export const goutte = (K, x, y, k = 1, f = null) => K.g(x, y, K.p('M0 -20C10 -6 14 0 14 8A14 14 0 0 1 -14 8C-14 0 -10 -6 0 -20Z', f || K.c('eau'), K.o(2.6)) + K.p('M-7 8q1 7 7 8', 'none', 'stroke="#fff" stroke-width="3" stroke-linecap="round"'), k);
/** Une trace de chaussure, la pointe en haut ; m = −1 pour l'autre pied. */
export const semelle = (K, x, y, k = 1, a = 0, m = 1, f = '#c79a68') => K.g(x, y, K.p('M-3 -26C8 -27 12 -16 10 -6C9 0 8 4 7 7H-7C-9 0 -13 -8 -12 -15C-11 -22 -8 -26 -3 -26ZM-7 11H7C8 18 6 25 0 25C-6 25 -8 18 -7 11Z', f, K.o(2)), k, a, k * m);

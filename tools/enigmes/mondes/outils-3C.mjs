// LES OUTILS DU LOT C (pages 22 à 31 du livre dès 5 ans) : ce que plusieurs pages partagent. Rien ici n'a de couleur : chaque page garde les siennes.
import { n1, suite } from './kit.mjs'; import { boucle } from './outils-2F.mjs'; export { boucle };
/** Un œil rond, blanc, sa pupille tournée de (dx, dy), et un éclat. r : le rayon du blanc ; p : la part de la pupille. */
export const oeil = (K, x, y, r = 12, dx = 0, dy = 0, o = {}) => (o.nu ? '' : K.ro(x, y, r, '#fff', o.t ?? '')) + K.ro(x + dx * r * .34, y + dy * r * .34, r * (o.p || .6), o.f || K.encre, '') + K.ro(x + dx * r * .34 - r * .18, y + dy * r * .34 - r * .22, r * .18, '#fff', '');
/** Une étoile à n branches, de rayon r ; k : la part du creux ; a : la direction de la première pointe. */
export const etoile = (r, k = .45, n = 5, a = -90) => suite(n * 2, i => { const t = (a + i * 180 / n) * Math.PI / 180, q = i % 2 ? r * k : r; return `${i ? 'L' : 'M'}${n1(q * Math.cos(t))} ${n1(q * Math.sin(t))}`; }).join('') + 'Z';
/** Le tracé d'un cercle, d'une ellipse. */
export const rond = (x, y, a, b = a) => `M${n1(x - a)} ${n1(y)}a${n1(a)} ${n1(b)} 0 1 0 ${n1(2 * a)} 0a${n1(a)} ${n1(b)} 0 1 0 ${n1(-2 * a)} 0Z`;
/** Le miroir gauche-droite d'un dessin. */
export const miroir = (s) => `<g transform="scale(-1 1)">${s}</g>`;
/** Les deux côtés d'un coup. */
export const paire = (s) => s + miroir(s);

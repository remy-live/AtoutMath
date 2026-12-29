// LES OUTILS DU CHAPITRE 16 DU LIVRE DE SIXIÈME, « Les triangles » (pages 151 à 160) : poser un triangle à ses vraies mesures, le coder, le relire sur le dessin, et le crayon des dix pages. Le décor reste dans chaque page.
// LES ANGLES D'ÉCRAN : 0 vers la droite, 90 vers le BAS (comme dans outils-5-10 et -16). outils-6-15 compte vers le haut : on n'en prend donc ni « vers », ni « cap ».
import { n1, suite } from './kit.mjs'; import { mesure } from './maths.mjs'; import { dist, tri, trace, vers } from './outils-5-10.mjs';
export { alea, lum, mele, n1, suite } from './kit.mjs'; export { FR, angle, axe, egal, mesure, nb } from './maths.mjs';
export { RIEN, centre, circonscrit, codes, dansAngle, dist, ecart, honnete, marqueAngle, milieu, nature, plus, tourne, trace, tri, vers } from './outils-5-10.mjs';
export { boucle, boules, caillou, casesA, courbe, crayon, doux, etoile, oval, part, rect, semis, seul } from './outils-5-16.mjs';
export { M, croise } from './outils-5-09.mjs'; export { jeton, oeil, signes } from './outils-6-15.mjs';
/** Le nombre dessiné n'est pas le nombre écrit : arrondi au dixième, pour comparer des mesures. */
export const net = (x) => Math.round(x * 10) / 10;
/** Les trois angles d'un triangle [A, B, C], lus sur le dessin. */
export const angles = (Q) => [0, 1, 2].map(i => mesure(Q[(i + 1) % 3], Q[i], Q[(i + 2) % 3]));
/** Trois longueurs ferment-elles un triangle ? « oui », « plat » (elles se couchent l'une sur l'autre), « non ». */
export const ferme = (a, b, c) => { const [p, q, r] = [a, b, c].sort((x, y) => x - y); return p + q > r ? 'oui' : p + q === r ? 'plat' : 'non'; };
/** Le troisième sommet : à la distance r de A et s de B, au-dessus de [AB] (sens 1) ou au-dessous (−1), quand A est à gauche. */
export const auCompas = (A, B, r, s, sens = 1) => { const d = dist(A, B), x = (d * d + r * r - s * s) / (2 * d), h2 = r * r - x * x; if (h2 < 0) throw new Error(`les arcs ne se coupent pas (${n1(r)} et ${n1(s)} pour ${n1(d)})`); const h = Math.sqrt(h2), u = [(B[0] - A[0]) / d, (B[1] - A[1]) / d]; return [A[0] + u[0] * x + sens * u[1] * h, A[1] + u[1] * x - sens * u[0] * h]; };
/** Un petit arc de compas : centre O, rayon r, visant le point P, de part et d'autre de g degrés. */
export const arc = (O, P, g = 9, r = dist(O, P)) => { const a = Math.atan2(P[1] - O[1], P[0] - O[0]) * 180 / Math.PI, [x, y] = vers(O, a - g, r), [X, Y] = vers(O, a + g, r); return `M${n1(x)} ${n1(y)}A${n1(r)} ${n1(r)} 0 0 1 ${n1(X)} ${n1(Y)}`; };
/** Un triangle à la main levée : ses bords ondulent un peu, chacun à sa façon. t : la suite de hasard (K.alea). */
export const mainLevee = (Q, t, k = 4) => { let d = ''; Q.forEach((A, i) => { const B = Q[(i + 1) % 3], l = dist(A, B), u = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], p = (s, e) => [A[0] + u[0] * l * s - u[1] * e, A[1] + u[1] * l * s + u[0] * e]; const a = p(-.02, t(-1, 1)), b = p(.33, t(-k, k)), c = p(.67, t(-k, k)), e = p(1.025, t(-1, 1)); d += `M${a.map(n1).join(' ')}C${b.map(n1).join(' ')} ${c.map(n1).join(' ')} ${e.map(n1).join(' ')}`; }); return d; };

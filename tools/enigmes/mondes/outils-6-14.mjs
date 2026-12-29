// LES OUTILS DU CHAPITRE 14 DU LIVRE DE SIXIÈME, « Points, droites et cercles » (pages 131 à 140) : marquer un point, nommer, dire si un point est dans un disque, et le crayon des dix pages. Le décor reste dans chaque page.
// LES ANGLES D'ÉCRAN : 0 vers la droite, 90 vers le BAS (comme dans outils-5-12 et -16).
import { n1, suite } from './kit.mjs'; import { dist, milieu } from './outils-5-12.mjs';
export { alea, lum, mele, n1, suite } from './kit.mjs'; export { angle, chevrons, egal, mesure, nb } from './maths.mjs';
export { arcDemi, croise, dist, ecart, milieu, tourne, trace } from './outils-5-12.mjs'; export { boucle, boules, caillou, casesA, courbe, crayon, doux, etoile, oval, part, rect, RIEN, semis, seul, vers } from './outils-5-16.mjs'; export { piste } from './outils-2F.mjs';
/** Trois signes de difficulté, dessinés par la page : dessin(plein, i). */
export const signes = (K, x, y, pas, dessin, vertical) => suite(3, i => K.g(x + (vertical ? 0 : i * pas), y + (vertical ? i * pas : 0), dessin(i < K.dur, i))).join('');
/** La croix d'un point, comme au tableau : deux petits traits. r : la demi-taille ; a : son inclinaison (45 : une croix de Saint-André). */
export const croix = (K, [x, y], r = 13, e = 5, f = K.encre, a = 45) => K.g(x, y, K.p(`M${-r} 0H${r}M0 ${-r}V${r}`, 'none', K.o(e, '', f)), 1, a);
/** Le petit trait d'un point posé sur une ligne de direction a (en degrés). */
export const cran = (K, [x, y], a, r = 16, e = 6, f = K.encre) => K.g(x, y, K.p(`M0 ${-r}V${r}`, 'none', K.o(e, '', f)), 1, a);
/** Une lettre dans un rond clair. */
export const jeton = (K, x, y, s, r = 30, o = {}) => K.ro(x, y, r, o.fond || '#ffffff', K.o(o.e || 4, '', o.trait || K.encre)) + K.t(x, y + (o.dy ?? r * .05), s, o.z || r * 1.5, { w: o.w || 700, F: o.F, f: o.f });
/** Où est le point P par rapport au cercle de centre O et de rayon r : « sur », « dans », « hors ». Entre les deux, rien ne doit traîner : à moins de m du cercle sans être dessus, l'énigme est fausse. */
export const place = (P, O, r, m = 40) => { const d = dist(P, O) - r; if (Math.abs(d) < .2) return 'sur'; if (Math.abs(d) < m) throw new Error(`un point à ${n1(d)} du cercle : on ne peut pas trancher`); return d < 0 ? 'dans' : 'hors'; };
/** Un point est-il le milieu de [AB] : aligné ET à égale distance. */
export const estMilieu = (I, A, B) => dist(I, milieu(A, B)) < .2;
/** Un écartement de compas dessiné sur la page : le segment, ses deux bouts francs. */
export const ecartement = (K, A, B, o = {}) => { const a = Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI; return K.p(`M${n1(A[0])} ${n1(A[1])}L${n1(B[0])} ${n1(B[1])}`, 'none', K.o(o.e || 6, '', o.f || K.encre)) + [A, B].map(p => cran(K, p, a, o.r || 17, o.e || 6, o.f || K.encre)).join(''); };
/** Là où la demi-droite d'origine O et de direction a (degrés) coupe le cercle de centre C et de rayon r : la plus lointaine. */
export const surCercle = (O, a, C, r) => { const u = [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)], w = [O[0] - C[0], O[1] - C[1]], b = u[0] * w[0] + u[1] * w[1], d = b * b - (w[0] ** 2 + w[1] ** 2) + r * r; if (d < 0) throw new Error('la droite ne coupe pas le cercle'); const t = -b + Math.sqrt(d); return [O[0] + u[0] * t, O[1] + u[1] * t]; };
/** La distance du point P au SEGMENT [AB] (et non à la droite). */
export const auSegment = (P, A, B) => { const l = dist(A, B), t = Math.max(0, Math.min(1, ((P[0] - A[0]) * (B[0] - A[0]) + (P[1] - A[1]) * (B[1] - A[1])) / l / l)); return dist(P, [A[0] + t * (B[0] - A[0]), A[1] + t * (B[1] - A[1])]); };

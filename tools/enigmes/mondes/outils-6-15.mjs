// LES OUTILS DU CHAPITRE 15 DU LIVRE DE SIXIÈME, « Les angles » (pages 141 à 150) : tracer un angle à sa vraie mesure, le relire sur le dessin, et le crayon des dix pages. Le décor reste dans chaque page.
// TOUT Y EST COMPTÉ COMME AU TABLEAU : 0 vers la droite, 90 vers le HAUT. Un rapporteur se lit dans ce sens-là, et les solutions aussi.
import { n1, suite } from './kit.mjs'; import { angle, mesure } from './maths.mjs'; import { M, RIEN, cap, croise, ecart, secteur, vers } from './outils-5-09.mjs';
export { alea, n1, suite } from './kit.mjs'; export { angle, mesure } from './maths.mjs'; export { M, RIEN, cap, croise, ecart, secteur, vers } from './outils-5-09.mjs';
export { boucle, boules, caillou, casesA, courbe, crayon, doux, etoile, oval, rect, semis } from './outils-5-16.mjs';
/** Le crayon du chapitre 16 de cinquième prend des angles comptés vers le bas ; ici, `vers` les compte vers le haut. Ne pas mélanger. */
export const dist = (A, B) => Math.hypot(A[0] - B[0], A[1] - B[1]);
/** Aigu, droit, obtus, plat : la nature d'un angle, lue sur sa mesure. Un angle qui n'est pas droit s'en écarte d'au moins 15° : on ne tranche jamais à l'œil. */
export const nature = (m) => { const e = (x) => Math.abs(m - x) < .05; if (e(90)) return 'droit'; if (e(180)) return 'plat'; if (Math.abs(m - 90) < 15 || m > 165 || m < 12) throw new Error('angle ambigu : ' + n1(m)); return m < 90 ? 'aigu' : 'obtus'; };
/** Le codage d'un angle de sommet S, de la direction a à la direction b : l'arc, ou le petit carré s'il est droit ; pour un angle plat, le demi-cercle. */
export const code = (K, S, a, b, o = {}) => { const m = (b - a + 360) % 360, r = o.r || 44, e = o.e || 5, tr = K.o(e, '', o.f || K.encre), fond = o.plein ? K.p(secteur(S, r, a, b), o.plein, RIEN) : ''; if (Math.abs(m - 90) < .01 && !o.arc) { const q = o.q || r * .62, u = vers([0, 0], a, q), v = vers([0, 0], b, q); return fond + K.p(`M${M([S[0] + u[0], S[1] + u[1]])}L${M([S[0] + u[0] + v[0], S[1] + u[1] + v[1]])}L${M([S[0] + v[0], S[1] + v[1]])}`, 'none', tr); }
  return fond + K.p(`M${M(vers(S, a, r))}A${n1(r)} ${n1(r)} 0 ${m > 180 ? 1 : 0} 0 ${M(vers(S, b, r))}`, 'none', tr); };
/** Une lettre dans un rond clair. */
export const jeton = (K, x, y, s, r = 30, o = {}) => K.ro(x, y, r, o.fond || '#ffffff', K.o(o.e || 4)) + K.t(x, y + (o.dy ?? r * .05), s, o.z || r * 1.5, { w: 700, F: o.F, f: o.f });
/** Trois signes de difficulté, dessinés par la page : dessin(plein). */
export const signes = (K, x, y, pas, dessin, vertical) => suite(3, i => K.g(x + (vertical ? 0 : i * pas), y + (vertical ? i * pas : 0), dessin(i < K.dur, i))).join('');
/** Un œil : le blanc, la prunelle qui regarde vers (u, v), l'éclat. */
export const oeil = (K, x, y, r, u = 0, v = 0, k = .56) => K.ro(x, y, r, '#ffffff', K.o(3.4)) + K.ro(x + u * r * .36, y + v * r * .36, r * k, K.encre, RIEN) + K.ro(x + u * r * .36 + r * .18, y + v * r * .36 - r * .2, r * .18, '#ffffff', RIEN);
/** Le nom d'un angle, son chapeau par-dessus : trois lettres, un accent circonflexe qui les couvre toutes. (x, y) : le milieu des lettres. */
export const nomAngle = (K, x, y, s, z = 44, o = {}) => { const w = o.l || z * 2.05; return K.t(x, y, s, z, { w: 700, ...o, ls: 1 }) + K.p(`M${n1(x - w / 2)} ${n1(y - z * .52)}L${n1(x)} ${n1(y - z * .82)}L${n1(x + w / 2)} ${n1(y - z * .52)}`, 'none', K.o(z * .085, '', o.f || K.encre)); };
/** Un rapporteur transparent posé sur le sommet S, à deux graduations comme celui de la trousse : dehors, 0 à gauche ; dedans, 0 à droite. Un trait tous les 10°, un nombre tous les 30°. o.dessous : ce qui se voit au travers (l'angle, ses côtés) ;
 *  les nombres passent par-dessus, avec un liseré, comme sur du vrai plastique. o : { z, F, w, fond, trait, bas: la hauteur du talon sous la ligne de foi, r1, r2: les rayons des deux rangs de nombres } */
export const rapporteur = (K, S, R, o = {}) => { const z = o.z || 36, f = o.trait || K.encre, b = o.bas ?? 0, r1 = o.r1 || R - 36, r2 = o.r2 || R - 82, P = (a, r) => M(vers(S, a, r)), fond = o.fond || '#fffdf4';
  let s = K.p(`M${P(180, R)}A${R} ${R} 0 0 1 ${P(0, R)}v${b}H${n1(S[0] - R)}Z`, fond, K.o(o.e || 4, '', f)) + (o.dessous || '') + suite(19, i => K.p(`M${P(i * 10, R)}L${P(i * 10, R - (i % 3 ? 11 : 17))}`, 'none', K.o(i % 3 ? 2.6 : 3.6, '', f))).join('');
  for (let a = 0; a <= 180; a += 30) { const plat = a % 180 === 0, y = plat ? S[1] - z * .48 : null; for (const [r, v] of [[r1, 180 - a], [r2, a]]) { const p = vers(S, a, r); s += K.t(p[0], y ?? p[1], v, z, { F: o.F, w: r === r1 ? o.w || 700 : (o.w || 700) - 200, f, halo: o.halo || fond, he: 7 }); } } return s; };
/** De combien on tourne, comme au tableau, pour aller de la direction a à la direction b : de 0 à 360. */
export const ecartA = (a, b) => (b - a + 360) % 360;

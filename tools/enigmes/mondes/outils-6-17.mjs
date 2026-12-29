// LES OUTILS DU CHAPITRE 17 du livre de sixième, « La symétrie axiale et la médiatrice » (pages 161 à 170) : plier un point, comparer deux dessins point par point, compter des axes,
// et le crayon des dix pages. Le décor et les personnages restent dans chaque page. Tout se mesure sur les points DESSINÉS : `verifier()` prend les mêmes tableaux que `feuille()`.
import { n1, suite } from './kit.mjs';
export { RIEN, crayon, croise, dist, ecart, milieu, signes, trace } from './outils-5-12.mjs'; export { boucle, boules, caillou, doux, oval, rect } from './outils-2F.mjs'; export { coeur, etoile, semis } from './outils-3D.mjs';
/** Le symétrique du point P par rapport à la droite (AB) : ce que fait la feuille quand on la plie le long de (AB). */
export const pli = (P, A, B) => { const u = [B[0] - A[0], B[1] - A[1]], k = ((P[0] - A[0]) * u[0] + (P[1] - A[1]) * u[1]) / (u[0] * u[0] + u[1] * u[1]), H = [A[0] + k * u[0], A[1] + k * u[1]]; return [2 * H[0] - P[0], 2 * H[1] - P[1]]; };
/** Le même tas de points, dans n'importe quel ordre ? Chaque point peut porter un signe en plus (une forme, un rayon), qui doit être le même. */
export const memes = (S, T, tol = .6) => { if (S.length !== T.length) return false; const L = [...T]; for (const p of S) { const i = L.findIndex(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < tol && String(p.slice(2)) === String(q.slice(2))); if (i < 0) return false; L.splice(i, 1); } return true; };
/** Combien d'axes a un tas de points ? On essaie toutes les droites passant par son milieu, de demi-degré en demi-degré. Rend les angles des axes trouvés (0 : horizontal). */
export const axes = (S, tol = .6) => { const O = [S.reduce((s, p) => s + p[0], 0) / S.length, S.reduce((s, p) => s + p[1], 0) / S.length]; return suite(360, i => i / 2).filter(a => { const r = a * Math.PI / 180, B = [O[0] + Math.cos(r), O[1] + Math.sin(r)]; return memes(S.map(p => [...pli(p, O, B), ...p.slice(2)]), S, tol); }); };
/** Tourner des points de a degrés autour de l'origine. */
export const tour = (Q, a) => { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); return Q.map(([x, y, ...r]) => [x * c - y * s, x * s + y * c, ...r]); };
/** Une lettre dans son rond, bien lisible sur n'importe quel fond. */
export const pastille = (K, x, y, s, r = 27, z = 40, o = {}) => K.ro(x, y, r, o.f || '#ffffff', K.o(o.e || 4, '', o.c || K.encre)) + K.t(x, y + (o.dy ?? 1), s, z, { w: o.w || 700, F: o.F, f: o.ft });
export { n1 };

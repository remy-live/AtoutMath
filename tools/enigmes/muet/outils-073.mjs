// CE QUE PARTAGENT LES PAGES 73 À 82 : les cases du bas vues depuis le dessin, une petite flèche, une aire.
import { n1, suite } from '../huit/kit.mjs';
/** Le milieu de la case i (sur n), dans le repère du dessin : ce qui est posé là tombe juste au-dessus de sa case (h ≤ 570). */
export const aplomb = (i, n) => 320 + (i - (n - 1) / 2) * (Math.min(62, (636 - (n - 1) * 7) / n) + (n > 8 ? 7 : 12)) * 1.02;
/** Une petite flèche vers la droite, au trait. */
export const suivant = (K, x, y, l = 26, e = 3.6) => K.p(`M${x} ${y}H${x + l}M${x + l - 9} ${y - 9}L${x + l} ${y}L${x + l - 9} ${y + 9}`, 'none', K.o(e));
/** L'aire d'un polygone. */
export const aire = (P) => Math.abs(P.reduce((a, [x, y], i) => { const [X, Y] = P[(i + 1) % P.length]; return a + x * Y - X * y; }, 0)) / 2;
export { n1, suite };

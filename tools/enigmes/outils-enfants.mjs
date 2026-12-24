// LES ÉNIGMES DES PETITS — ce que leurs pages ont en commun.
//
// RÉMY, 24 décembre : « Tu peux m en faire encore d autres mais des très simples pour enfants tu m en fait 50 ».
// Donc : UN seul truc par page, des mots courts, des majuscules, de grands dessins sur fond clair, une phrase qui se lit en CE1.
// Et sur chaque page une petite souris à trouver, pour ceux qui ont fini avant les autres : elle ne sert pas à l'énigme.
//
//     node tools/enigmes/rendre.mjs --enfants [--c] [--gris] n…     une image par page
//     node tools/enigmes/papier-enfants.mjs                        les deux PDF

import { ENC, ROUGE, ico, phrase, ro, rouge, serrure, t } from './outils.mjs';
export * from './outils.mjs';

/** La phrase, plus grande que celle des collégiens. */
export const haut = (P) => phrase(P, { z: 34, x: 36, w: 978 });
/** Le cadenas, et la souris : `souris: [x, y, taille, miroir]`. */
export const bas = (P, o = {}) => { const [x, y, z = 46, m = false] = P.souris; return ico('mouse', x, y, z, m) + rouge(ro(x, y, z * .74, 'none', ROUGE, 5)) + serrure(P, { cote: 112, gap: 24, hm: 54, bande: '#fffdf6', ...o }); };
/** Une lettre à ramasser : partout la même pastille, l'enfant sait quoi chercher. */
export const jeton = (x, y, L, r = 40, c = '#fffdf6') => ro(x + 2, y + 5, r, '#000', '', 0, 'opacity=".2"') + ro(x, y, r, c, ENC, 4) + t(x, y + r * .03, L, r * 1.2, ENC, 800);
/** Un dessin réduit à son ombre. */
export const ombre = (n, x, y, s, m = false, c = '#3a3f58') => ico(n, x, y, s, m).replace(/(fill|stroke)="#[0-9a-fA-F]{3,8}"/g, `$1="${c}"`);

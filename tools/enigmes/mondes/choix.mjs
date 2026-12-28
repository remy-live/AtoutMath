// Les douze pages de l'extrait (decouverte.mjs), à part : cartes.mjs les lit aussi, et un fichier qui attend la carte ne peut pas être celui que la carte attend — Node s'arrêtait là sans une erreur.
import { lesEnigmes, suite } from './kit.mjs';
/** [tome, numéro dans ce tome]. Les numéros sont tous différents : « énigme 42 » ne désigne qu'une page de l'extrait. */
export const CHOIX = [[3, 6], [3, 15], [1, 1], [2, 61], [3, 51], [1, 42], [3, 53], [1, 47], [2, 79], [1, 28], [2, 104], [2, 89]];
export const PREMIERE = 3, SOLUTIONS = 18, PAR = 6, PAGES = 20;
/** Un livret : la feuille i porte, au recto, la page N − 2i à gauche et 1 + 2i à droite ; au verso, 2 + 2i et N − 1 − 2i. */
export const livret = (N) => suite(N / 4, i => [[N - 2 * i, 1 + 2 * i], [2 + 2 * i, N - 1 - 2 * i]]).flat();
export async function lesDouze() { const A = await lesEnigmes(null, 1), B = await lesEnigmes(null, 2); return CHOIX.map(([t, n]) => ({ t, P: (t === 3 ? B : A).find(P => P.n === n) })); }

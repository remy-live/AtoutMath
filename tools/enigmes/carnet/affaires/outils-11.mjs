// Les petites formes que se partagent les affaires 11 à 20.
import { n1 } from '../kit.mjs';
/** Un tuyau, une trace, une corde : une couleur cernée d'encre. */
export const fil = (K, d, f, e = 15) => K.p(d, 'none', K.o(e)) + K.p(d, 'none', `stroke="${f}" stroke-width="${n1(e - 6.5)}" stroke-linejoin="round" stroke-linecap="round"`);
/** Une case pointillée où écrire ; v ne se montre qu'à la solution. */
export const trou = (K, x, y, w, h, v = '', z = h * .72) => K.r(x, y, w, h, '#fff', 6, K.o(2.8, 'stroke-dasharray="7 6"')) + (v === '' ? '' : K.corr(K.t(x + w / 2, y + h / 2 + 1, v, z, { w: 400, f: K.ROUGE })));
/** Toutes les listes de 0 à n − 1, rangées dans tous les ordres. */
export const ordres = (L) => L.length < 2 ? [L] : L.flatMap((a, i) => ordres(L.filter((_, j) => j !== i)).map(R => [a, ...R]));
/** La seule solution, ou l'arrêt : une étape à deux réponses est une étape à refaire. */
export const seule = (L, quoi) => { if (L.length !== 1) throw new Error(`${quoi} : ${L.length} solutions ${JSON.stringify(L).slice(0, 160)}`); return L[0]; };

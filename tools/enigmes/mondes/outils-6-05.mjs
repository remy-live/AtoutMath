// LES OUTILS DU CHAPITRE 5 DU LIVRE DE SIXIÈME, « Multiplier » (pages 41 à 50) : le calcul EXACT sur les nombres à virgule, que chaque verifier() emploie. Le décor et les personnages restent dans chaque page.
// Un décimal est lu dans l'écriture DESSINÉE (« 0,24 ») et gardé en entiers : [24, 2], c'est-à-dire 24 centièmes. Jamais 0.1 * 3 = 0.30000000000000004.
import { n1, suite } from './kit.mjs';
export { alea, n1, suite } from './kit.mjs';
export { boucle, boules, caillou, casesA, courbe, crayon, doux, etoile, oval, part, rect, RIEN, semis, vers } from './outils-5-16.mjs';
/** Le seul élément de L qui vérifie f ; sinon, l'énigme est fausse. */
export const seul = (L, f, quoi = 'réponse') => { const R = L.filter(f); if (R.length !== 1) throw new Error(`${quoi} : ${R.length} possibles`); return R[0]; };
/** « 0,24 », « 2 500 » ou 7 → [entier, nombre de chiffres après la virgule], sans zéro inutile à la fin. */
export const lire = (s) => { if (Array.isArray(s)) return s; const t = String(s).replace('.', ',').replace(/[\s\u00a0\u202f]/g, ''); if (!/^\d+(,\d+)?$/.test(t)) throw new Error('nombre illisible : ' + s); const [a, b = ''] = t.split(','); return net([+(a + b), b.length]); };
const net = ([n, e]) => { while (e > 0 && n % 10 === 0) { n /= 10; e--; } return [n, e]; };
/** Le produit, la somme, exacts ; l'égalité ; l'ordre (négatif : a < b). Tout accepte « 2,5 » ou le couple. */
export const fois = (...L) => net(L.map(lire).reduce(([a, e], [b, f]) => [a * b, e + f], [1, 0]));
export const plus = (...L) => net(L.map(lire).reduce(([a, e], [b, f]) => { const g = Math.max(e, f); return [a * 10 ** (g - e) + b * 10 ** (g - f), g]; }, [0, 0]));
export const compare = (a, b) => { const [n, e] = lire(a), [m, f] = lire(b), g = Math.max(e, f); return n * 10 ** (g - e) - m * 10 ** (g - f); };
export const egal = (a, b) => compare(a, b) === 0;
export const val = (a) => { const [n, e] = lire(a); return n / 10 ** e; };
/** Le nombre à la française : [24, 2] → « 0,24 », 2500 → « 2 500 ». */
export const dit = (a) => { const [n, e] = lire(a), s = String(n).padStart(e + 1, '0'), t = s.slice(0, s.length - e).replace(/\B(?=(\d{3})+$)/g, '\u202f'); return t + (e ? ',' + s.slice(-e) : ''); };

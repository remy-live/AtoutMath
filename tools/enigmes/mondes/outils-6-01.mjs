// LES OUTILS DU CHAPITRE 1 DU LIVRE DE SIXIÈME, « Les grands nombres » (pages 1 à 10) : lire un nombre écrit (en chiffres, en lettres, à la romaine), le crayon et quelques tracés. Le décor et les personnages restent dans chaque page.
// Les verifier() partent des étiquettes DESSINÉES : « quatre cent mille trois » est relu mot à mot, « 10 909 » chiffre à chiffre, XIV signe à signe.
import { alea, n1, suite } from './kit.mjs';
export { alea, n1, suite } from './kit.mjs'; export { nb } from './maths.mjs';
export { boucle, boules, caillou, casesA, courbe, crayon, doux, etoile, oval, part, rect, RIEN, semis, vers } from './outils-5-16.mjs';
/** Le seul élément de L qui vérifie f ; sinon, l'énigme est fausse. */
export const seul = (L, f, quoi = 'réponse') => { const R = L.filter(f); if (R.length !== 1) throw new Error(`${quoi} : ${R.length} possibles`); return R[0]; };
/** « 10 909 » → 10909. */
export const lu = (s) => { const v = String(s).replace(/[\s\u00a0\u202f]/g, ''); if (!/^\d+$/.test(v)) throw new Error('nombre illisible : ' + s); return +v; };
const MOTS = { zéro: 0, un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12, treize: 13, quatorze: 14, quinze: 15, seize: 16, vingt: 20, vingts: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60 };
/** « quatre cent mille trois » → 400003. Tous les mots sont lus ; un mot inconnu fait tomber la page. */
export const enChiffres = (s) => { let total = 0, bloc = 0; for (const m of s.toLowerCase().replace(/-/g, ' ').split(/[\s\u00a0]+/).filter(Boolean)) { if (m === 'et') continue; if (m === 'cent' || m === 'cents') bloc = (bloc || 1) * 100; else if (m === 'mille') { total += (bloc || 1) * 1e3; bloc = 0; } else if (/^millions?$/.test(m)) { total += bloc * 1e6; bloc = 0; } else if (/^milliards?$/.test(m)) { total += bloc * 1e9; bloc = 0; } else if (/^vingts?$/.test(m) && bloc % 100 === 4) bloc += 76; else if (m in MOTS) bloc += MOTS[m]; else throw new Error('mot inconnu : ' + m); } return total + bloc; };
const ROM = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
/** XIV → 14. */
export const romain = (s) => [...s].reduce((t, c, i) => { if (!ROM[c]) throw new Error('signe inconnu : ' + c); return t + (ROM[s[i + 1]] > ROM[c] ? -ROM[c] : ROM[c]); }, 0);
/** L'écriture romaine d'usage, pour vérifier qu'une plaque n'est pas fautive (IIII, VIV…). */
export const enRomain = (n) => [['M', 1000], ['CM', 900], ['D', 500], ['CD', 400], ['C', 100], ['XC', 90], ['L', 50], ['XL', 40], ['X', 10], ['IX', 9], ['V', 5], ['IV', 4], ['I', 1]].reduce((s, [r, v]) => { while (n >= v) { s += r; n -= v; } return s; }, '');
export const RANGS = ['unités', 'dizaines', 'centaines', 'unités de mille', 'dizaines de mille', 'centaines de mille'];
/** Le chiffre de n au rang r (0 : les unités). */
export const chiffre = (n, r) => Math.floor(n / 10 ** r) % 10;
/** Un nombre écrit par tranches de trois, l'espace bien visible quelle que soit l'écriture (les chiffres n'ont pas tous la même largeur : c'est le navigateur qui mesure). o : comme K.t ; e : l'espace entre deux tranches, en part du corps (0,24). */
export const tranches = (K, x, y, s, z, o = {}) => K.t(x, y, String(s).split(/[\s\u00a0\u202f]+/).map((g, i) => i ? `<tspan dx="${n1((o.e ?? .24) * z)}">${g}</tspan>` : g).join(''), z, o);

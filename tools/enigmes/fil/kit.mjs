// DE FIL EN AIGUILLE — cent énigmes, cent mécanismes.
//
// RÉMY, 25 décembre, devant cinq idées de pages où l'on cherche le lien : « Tout est malin pour ton fil en aiguille. Fais moi une centaine de page
// avec toutes les idées possibles […] Je veux toutes les possibilités d énigme possibilité avec tous les mécanismes possibles que l on peut trouver
// ou qui ont été utilisé c est la ou on trouve les bonnes idées ».
//
// LE FIL RÉPOND. Un fil corail court en haut de toutes les pages. À la page de gauche (numéro impair), il porte les images des deux réponses
// précédentes : on tourne la page, et l'on sait si l'on a juste. Deux à deux, parce que deux pages se voient ensemble une fois le livre ouvert —
// une par une, la page de droite aurait donné la réponse de celle de gauche.
//
// Le style est celui des « Cent énigmes muettes » (muet/kit.mjs) : trait bleu nuit sur blanc, deux accents, corail et jaune.
import { readdirSync } from 'node:fs'; import { page as base, boite as B, H, J, N, R, W, n1, suite, tr } from '../muet/kit.mjs'; import { g, p, r } from '../huit/dessins.mjs';
export { alea, dist, melange, nombre, n1, suite } from '../huit/kit.mjs'; export { F, FOND, H, J, N, PJ, PR, R, W, boite, html, propre, tr } from '../muet/kit.mjs'; const ICI = new URL('.', import.meta.url).pathname;
/** Une petite photo pincée sur le fil : l'image d'une réponse, et le numéro de la page qui la cherchait. */
const photo = (K, P, x, y, a, nb) => g(x, y, r(-37, -4, 74, 84, '#fff', 5, tr(K.encre, 2.6)) + g(0, 32, P.image(K), .56) + `<text x="0" y="75" font-size="15" font-weight="800" fill="${K.encre}" text-anchor="middle">${P.n}</text>` + r(-5, -14, 10, 19, nb ? '#fff' : J, 3, tr(K.encre, 2)), 1, a);
export const lefil = (n, avant, o = {}) => { const K = B(o), c = o.nb ? '#111' : R, y = (x) => 24 + 7 * Math.sin((x + (n % 2) * W) / W * Math.PI * 1.5), d = suite(36, i => { const x = -30 + i * (W + 60) / 35; return `${i ? 'L' : 'M'}${n1(x)} ${n1(y(x))}`; }).join('');
  return p(d, 'none', tr(c, 4)) + avant.map((P, i) => photo(K, P, 760 + i * 96, y(760 + i * 96) + 4, i ? 4 : -5, o.nb)).join(''); };
/** La page. o.avant : les énigmes dont le fil montre la réponse (les deux précédentes, sur une page impaire). */
// Une règle prend quatre lignes là où une histoire en prend trois : au-delà de 112 signes, l'introduction s'écrit un peu plus petit.
export const page = (P, o = {}) => base({ ...P, zi: P.intro.length > 112 ? 23.5 : 27 }, o) + lefil(P.n, o.avant || [], o);
// DEUX LIVRES, LE MÊME FIL : « De fil en aiguille » (pages/) et sa suite « À demi-mot » (pages2/), que Rémy a voulue le lendemain — « Oui les mots cachés les jeux on on remplace
// les chiffres par des lettres les anagrammes les rébus les dingbats ». Les outils prennent la suite avec --tome2.
export const TOME = process.argv.includes('--tome2') ? 2 : 1, dossier = (tome) => tome === 2 ? 'pages2' : 'pages';
export const lesEnigmes = async (n = null, tome = TOME) => { const D = dossier(tome), L = []; for (const f of readdirSync(ICI + D).filter(f => /^\d{3}\.mjs$/.test(f)).sort()) { if (n && !n.includes(+f.slice(0, 3))) continue; const P = (await import(ICI + D + '/' + f)).default; P.n = +f.slice(0, 3); L.push(P); } return L; };
export const avantDe = (L, n) => n % 2 && n > 1 ? L.filter(P => P.n === n - 2 || P.n === n - 1) : [];

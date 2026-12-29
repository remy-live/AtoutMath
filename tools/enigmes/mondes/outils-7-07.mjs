// LES OUTILS DU CHAPITRE 7 DU LIVRE DE QUATRIÈME, « Le calcul littéral » (pages 61 à 70) : lire une expression TELLE QU'ELLE EST ÉCRITE sur la page (« −2(x − 3) », « 2x × 3x ») et la développer exactement, en entiers.
// Deux expressions sont égales pour tous les nombres quand elles ont les mêmes coefficients : c'est ce que `pareil` compare. Aucun essai sur « assez de valeurs », c'est justement l'erreur que ce chapitre combat. Le décor et les personnages restent dans chaque page.
import { m as penche } from './outils-5-07.mjs'; export { alea, boucle, boules, caillou, courbe, doux, mh, n1, oval, rect, RIEN, semees, suite } from './outils-5-07.mjs';
/** Une expression dans un dessin, comme `m` et `ex` du chapitre 7 de cinquième, l'air rééquilibré : une lettre penchée déborde à droite, et « 5x − x » s'imprimait « 5x− x ». On rend l'air après la lettre, on le reprend avant. */
export const m = (s) => penche(s).replace(/<\/tspan> (?=[+−×=])/g, '</tspan><tspan dx=".09em"> </tspan>').replace(/([+−×=]) <tspan font-style="italic">/g, '$1 <tspan font-style="italic" dx="-.06em">');
export const ex = (K, x, y, s, z = 40, o = {}) => K.t(x, y, m(s), z, o); export { casesA, crayon, etoile, part, semis, seul, vers } from './outils-5-16.mjs'; export { exige, ombre, signes, titre } from './outils-6-10.mjs'; export { cerne, pastille } from './outils-7-05.mjs';
const net = (s) => String(s).replace(/[\s\u00a0\u202f]/g, ''), plus = (p, q, k = 1) => { const r = { ...p }; for (const [c, v] of Object.entries(q)) { r[c] = (r[c] || 0) + k * v; if (!r[c]) delete r[c]; } return r; }, fois = (p, q) => { let r = {}; for (const [a, u] of Object.entries(p)) for (const [b, v] of Object.entries(q)) r = plus(r, { [[...a + b].sort().join('')]: u * v }); return r; };
/** Une expression écrite → ses coefficients : poly('2(x + 1) − x²') → { x: 2, '': 2, xx: −1 }. Nombres entiers, lettres, + − × ( ) ² ³, et le « × » qu'on n'écrit pas. */
export const poly = (s) => { const t = net(s), T = t.match(/\d+|[a-z]|[²³+−×()]/g) || []; let i = 0; const non = () => { throw new Error('expression illisible : ' + s); }; if (T.join('') !== t) non();
  const atome = () => { const c = T[i++]; let p; if (c === '(') { p = somme(); if (T[i++] !== ')') non(); } else if (/^\d+$/.test(c || '')) p = +c ? { '': +c } : {}; else if (/^[a-z]$/.test(c || '')) p = { [c]: 1 }; else non(); const e = T[i] === '²' ? 2 : T[i] === '³' ? 3 : 1; if (e > 1) i++; let r = p; for (let k = 1; k < e; k++) r = fois(r, p); return r; };
  const terme = () => { let p = atome(); while (i < T.length && !/^[+−)]$/.test(T[i])) { if (T[i] === '×') i++; p = fois(p, atome()); } return p; }, somme = () => { let k = 1, p = {}; if (T[i] === '−') { k = -1; i++; } p = plus(p, terme(), k); while (T[i] === '+' || T[i] === '−') { k = T[i++] === '+' ? 1 : -1; p = plus(p, terme(), k); } return p; };
  const r = somme(); if (i !== T.length) non(); return r; };
/** Égales pour TOUS les nombres : les mêmes coefficients. */
export const pareil = (a, b) => { const p = plus(poly(a), poly(b), -1); return !Object.keys(p).length; };
/** L'écriture développée et réduite d'une expression, les plus grands degrés d'abord : ecris('x(x + 4)') → « x² + 4x ». */
export const ecris = (s) => { const p = poly(s), L = Object.entries(p).sort(([a], [b]) => b.length - a.length || (a < b ? -1 : 1)); return L.map(([c, v], i) => (v < 0 ? (i ? ' − ' : '−') : i ? ' + ' : '') + (Math.abs(v) === 1 && c ? '' : Math.abs(v)) + c.replace(/(.)\1+/g, (t, l) => l + (t.length === 2 ? '²' : '³'))).join('') || '0'; };
/** Déjà développée et réduite, telle qu'elle est écrite ? */
export const reduite = (s) => ecris(s) === String(s).replace(/[\u00a0\u202f]/g, ' ');
/** La valeur d'une expression pour des lettres données : vaut('3(x + 4)', { x: 2 }). */
export const vaut = (s, v = {}) => Object.entries(poly(s)).reduce((r, [c, k]) => r + k * [...c].reduce((q, l) => q * v[l], 1), 0);
const pgcd = (a, b) => b ? pgcd(b, a % b) : Math.abs(a);
/** Le plus grand facteur commun de tous les termes : { nombre, lettres }. commun('5x² + 10x') → { nombre: 5, lettres: 'x' }. */
export const commun = (s) => { const L = Object.entries(poly(s)); let l = L[0][0]; for (const [c] of L) { let r = c; l = [...l].filter(k => { const j = r.indexOf(k); if (j < 0) return false; r = r.slice(0, j) + r.slice(j + 1); return true; }).join(''); } return { nombre: L.reduce((g, [, v]) => pgcd(g, v), 0), lettres: l }; };
/** Une petite étiquette-pastille à cheval sur un objet : rectangle arrondi, cerné, et son texte penché comme il faut. */
export const carton = (K, x, y, w, h, s, o = {}) => K.r(x - w / 2, y - h / 2, w, h, K.nb ? '#ffffff' : o.fond || '#ffffff', o.rx ?? 10, K.o(o.e ?? 3.4)) + K.t(x, y + (o.dy ?? 2), s, o.z || 40, o);
/** Dans une phrase de solution, les lettres-nombres penchées : pench('5x − x = 4x (V)') ; « n’a », « il y a » restent droits. */
export const pench = (s) => String(s).replace(/(?<![\p{L}’'])([xynm]{1,2})(?![\p{L}’'])/gu, (t, l, i, tout) => l === 'y' && !/[\d(]$/.test(tout.slice(0, i)) && tout[i + 1] !== '(' ? t : `<i>${l}</i>`);

// LES OUTILS DU CHAPITRE 1 DU LIVRE DE QUATRIÈME, « Multiplier et diviser des relatifs » (pages 1 à 10) : lire un calcul tel qu'il est ÉCRIT sur la page, et écrire un relatif comme au tableau.
// Chaque verifier() part de l'écriture dessinée (« (−5)^2 », « −5^2 ») et la recalcule avec les priorités : la page et la preuve ne peuvent pas se contredire. Le décor et les personnages restent dans chaque page.
import { nb } from './maths.mjs'; import { n1, suite } from './kit.mjs';
export { alea, boucle, boules, caillou, casesA, courbe, crayon, doux, etoile, n1, oval, part, rect, RIEN, semis, seul, suite, vers } from './outils-5-16.mjs'; export { nb } from './maths.mjs';
/** Un relatif dans un calcul : −3 → « (−3) », 4 → « 4 ». Le premier facteur garde ses parenthèses : (−3) × (−4) se lit mieux que −3 × (−4). */
export const par = (x) => x < 0 ? `(${nb(x)})` : nb(x);
export const produit = (L) => L.map(par).join(' × ');
/** La valeur d'un calcul écrit : « (−5)^2 », « −5^2 », « (−36) : 4 », « 2 × (−3,5) ». Priorités du collège ; −5^2 est l'opposé de 5^2. */
export const lire = (s) => { const T = String(s).replace(/\u2212/g, '-').replace(/,/g, '.').replace(/[\s\u00a0\u202f]/g, '').match(/\d+(?:\.\d+)?|[-+×:^()]/g) || []; let i = 0; if (T.join('') !== String(s).replace(/\u2212/g, '-').replace(/,/g, '.').replace(/[\s\u00a0\u202f]/g, '')) throw new Error('calcul illisible : ' + s);
  const atome = () => { if (T[i] === '(') { i++; const v = somme(); if (T[i++] !== ')') throw new Error('parenthèse : ' + s); return v; } const v = +T[i++]; if (Number.isNaN(v)) throw new Error('calcul illisible : ' + s); return v; }, puis = () => { const v = atome(); if (T[i] !== '^') return v; i++; return v ** +T[i++]; }, signe = () => T[i] === '-' ? (i++, -signe()) : T[i] === '+' ? (i++, signe()) : puis();
  const terme = () => { let v = signe(); while (T[i] === '×' || T[i] === ':') v = T[i++] === '×' ? v * signe() : v / signe(); return v; }, somme = () => { let v = terme(); while (T[i] === '+' || T[i] === '-') v = T[i++] === '+' ? v + terme() : v - terme(); return v; };
  const v = +somme().toFixed(9); if (i !== T.length) throw new Error('calcul illisible : ' + s); return v === 0 ? 0 : v; };
export const exige = (ok, quoi) => { if (!ok) throw new Error(quoi); };
/** Un calcul avec des exposants DANS UN DESSIN : ecrit(K, x, y, '(−5)^2', 60, o) ; l'exposant monte, et le reste ne bouge pas. o : comme K.t. */
export const ecrit = (K, x, y, s, z, o = {}) => { let haut = false; return K.t(x, y, s.split(/(\^\d+)/).filter(Boolean).map(q => { const e = q[0] === '^', dy = e ? -z * .4 : haut ? z * .4 : 0; haut = e; return `<tspan font-size="${n1(e ? z * .62 : z)}" dy="${n1(dy)}">${e ? q.slice(1) : q}</tspan>`; }).join(''), z, o); };
/** Le même, DANS UN PARAGRAPHE (consigne, solution). */
export const ecritH = (s) => s.replace(/\^(\d+)/g, '<span style="font-size:.68em;position:relative;top:-.46em;line-height:0;margin-left:.04em">$1</span>');
/** Une pastille : un rond et sa lettre. o : { f: fond, t: encre, F, z, e } */
export const pastille = (K, x, y, s, r = 32, o = {}) => K.ro(x, y, r, o.f || '#ffffff', K.o(o.e || 3.6)) + K.t(x, y + r * .05, s, o.z || r * 1.36, { F: o.F, w: o.w || 700, f: o.t });
/** Distance d'un point P à la droite (AB), et l'endroit du pied entre A (0) et B (1). */
export const pied = (P, A, B) => { const u = [B[0] - A[0], B[1] - A[1]], l = Math.hypot(...u), k = ((P[0] - A[0]) * u[0] + (P[1] - A[1]) * u[1]) / l / l; return { d: Math.abs((P[0] - A[0]) * u[1] - (P[1] - A[1]) * u[0]) / l, k }; };
/** Un petit tirage de tous les choix : combine([[a, b], [c]]) → [[a, c], [b, c]]. */
export const combine = (L) => L.reduce((R, l) => R.flatMap(r => l.map(x => [...r, x])), [[]]);

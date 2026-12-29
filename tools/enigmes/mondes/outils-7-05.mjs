// LES OUTILS DU CHAPITRE 5 DU LIVRE DE QUATRIÈME, « Les puissances » (pages 41 à 50) : lire une puissance TELLE QU'ELLE EST ÉCRITE sur la page (« (−2)^4 », « 2^3 × 5^3 »), la calculer en entiers exacts, l'écrire avec un vrai exposant.
// Tout part de la chaîne dessinée : la page et la preuve ne peuvent pas se contredire. BigInt, parce que 7^9 et 10^12 débordent vite et qu'un arrondi donnerait deux puissances « égales ». Le décor et les personnages restent dans chaque page.
import { n1, suite } from './kit.mjs';
export { alea, lum, melange, mele, n1, suite } from './kit.mjs'; export { nb } from './maths.mjs';
export { boucle, boules, caillou, casesA, courbe, crayon, doux, etoile, oval, part, rect, RIEN, semis, seul, vers } from './outils-5-16.mjs'; export { ombre, signes, titre } from './outils-6-10.mjs';
/** Une chose vraie, ou la page est fausse et le dit. */
export const exige = (v, quoi) => { if (!v) throw new Error('faux : ' + quoi); return v; };
const net = (s) => String(s).replace(/\u2212/g, '-').replace(/[\s\u00a0\u202f]/g, '');
/** La valeur exacte (BigInt) d'un calcul écrit : + − × ( ) ^ et des entiers, « 10 000 » compris. −2^4 est l'opposé de 2^4 : l'exposant ne porte que sur ce qui le précède immédiatement. */
export const vaut = (s) => { const t = net(s), T = t.match(/\d+|[-+×^()]/g) || []; let i = 0; if (T.join('') !== t) throw new Error('calcul illisible : ' + s);
  const atome = () => { if (T[i] === '(') { i++; const v = somme(); if (T[i++] !== ')') throw new Error('parenthèse : ' + s); return v; } if (!/^\d+$/.test(T[i] || '')) throw new Error('calcul illisible : ' + s); return BigInt(T[i++]); }, puis = () => { const v = atome(); if (T[i] !== '^') return v; i++; return v ** BigInt(T[i++]); };
  const signe = () => T[i] === '-' ? (i++, -signe()) : puis(), terme = () => { let v = signe(); while (T[i] === '×') { i++; v *= signe(); } return v; }, somme = () => { let v = terme(); while (T[i] === '+' || T[i] === '-') v = T[i++] === '+' ? v + terme() : v - terme(); return v; };
  const v = somme(); if (i !== T.length) throw new Error('calcul illisible : ' + s); return v; };
export const pareil = (a, b) => vaut(a) === vaut(b);
/** « 5 » → [5, 1] ; « 2^3 » → [2, 3] ; le nombre et son exposant. */
export const base = (s) => { const m = net(s).match(/^(\d+)(?:\^(\d+))?$/); if (!m) throw new Error('ce n\'est pas une puissance : ' + s); return [+m[1], m[2] ? +m[2] : 1]; };
/** Un calcul avec ses exposants, DANS UN DESSIN : ecrit(K, x, y, '(−2)^4', 60, o). L'exposant fait .64 du corps ; le reste ne bouge pas. o : comme K.t. */
export const ecrit = (K, x, y, s, z, o = {}) => { let haut = false; return K.t(x, y, s.split(/(\^\d+)/).filter(Boolean).map(q => { const e = q[0] === '^', dy = e ? -z * .36 : haut ? z * .36 : 0; haut = e; return `<tspan font-size="${n1(e ? z * .64 : z)}" dy="${n1(dy)}"${e ? ` dx="${n1(z * .03)}"` : ''}>${e ? q.slice(1) : q}</tspan>`; }).join(''), z, o); };
/** Le même, DANS UN PARAGRAPHE (consigne, solution). */
export const ecritH = (s) => s.replace(/\^(\d+)/g, '<span style="font-size:.68em;position:relative;top:-.46em;line-height:0;margin-left:.04em">$1</span>');
/** Une pastille : un rond et sa lettre. o : { f: fond, t: encre, F, z, e, w, dy } */
export const pastille = (K, x, y, s, r = 32, o = {}) => K.ro(x, y, r, K.nb && !o.garde ? '#ffffff' : o.f || '#ffffff', K.o(o.e || 3.6)) + K.t(x, y + (o.dy ?? r * .05), s, o.z || r * 1.36, { F: o.F, w: o.w || 700, f: K.nb ? '#111111' : o.t });
/** Ce qu'on entoure à la solution : un liseré blanc, puis la couleur du corrigé, sur le tracé d. */
export const cerne = (K, d, e = 7) => K.corr(K.p(d, 'none', K.o(e + 7, '', '#ffffff')) + K.p(d, 'none', K.o(e, '', K.nb ? '#555555' : K.ROUGE)));
/** n points sur un cercle ; a : le premier, en degrés (−90 : le haut). */
export const tour = (x, y, r, n, a = -90) => suite(n, i => { const t = (a + i * 360 / n) * Math.PI / 180; return [x + r * Math.cos(t), y + r * Math.sin(t)]; });

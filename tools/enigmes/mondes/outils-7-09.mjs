// LES OUTILS DU CHAPITRE 9 DU LIVRE DE QUATRIÈME, « Mettre en équation » (pages 81 à 90) : lire une équation du premier degré TELLE QU'ELLE EST ÉCRITE sur la page (« 3(x + 6) = 21 », « 60x = 300 − 40x »), et la résoudre exactement.
// Une expression est un couple [a, b] : ax + b, en entiers. Une solution est une fraction réduite [n, d], jamais un nombre à virgule. Le décor et les personnages restent dans chaque page.
import { n1 } from './kit.mjs';
export { alea, lum, melange, mele, n1, suite } from './kit.mjs'; export { FR, egal, frac, nb } from './maths.mjs';
export { boucle, boules, caillou, casesA, courbe, crayon, doux, etoile, oval, part, rect, RIEN, semis, seul, vers } from './outils-5-16.mjs'; export { ex, m, mh } from './outils-5-07.mjs'; export { exige, ombre, signes, titre } from './outils-6-10.mjs';
const net = (s) => String(s).replace(/\u2212/g, '-').replace(/[\s\u00a0\u202f]/g, ''), pgcd = (a, b) => b ? pgcd(b, a % b) : Math.abs(a);
/** Une expression écrite → [a, b], pour ax + b. Entiers, x, + − × ( ), et le « × » qu'on n'écrit pas ; un produit de deux x est refusé. */
export const lis = (s) => { const t = net(s), T = t.match(/\d+|x|[-+×()]/g) || []; let i = 0; const non = () => { throw new Error('expression illisible : ' + s); }; if (T.join('') !== t) non();
  const fois = ([a, b], [c, d]) => a && c ? non() : [a * d + b * c, b * d];
  const atome = () => { const c = T[i++]; if (c === '(') { const v = somme(); if (T[i++] !== ')') non(); return v; } return c === 'x' ? [1, 0] : /^\d+$/.test(c || '') ? [0, +c] : non(); };
  const terme = () => { let v = atome(); while (i < T.length && !/^[-+)]$/.test(T[i])) { if (T[i] === '×') i++; v = fois(v, atome()); } return v; };
  const somme = () => { let k = 1, v = [0, 0]; if (T[i] === '-') { k = -1; i++; } const plus = (u) => { v = [v[0] + k * u[0], v[1] + k * u[1]]; }; plus(terme()); while (T[i] === '+' || T[i] === '-') { k = T[i++] === '+' ? 1 : -1; plus(terme()); } return v; };
  const v = somme(); if (i !== T.length) non(); return v; };
/** Deux expressions égales pour tous les nombres. */
export const pareil = (a, b) => { const [p, q] = lis(a), [r, s] = lis(b); return p === r && q === s; };
/** La solution d'une équation écrite, en fraction réduite [n, d], d > 0. Refuse une équation sans solution, ou toujours vraie. */
export const resous = (e) => { const c = e.split('='); if (c.length !== 2) throw new Error('ce n\'est pas une équation : ' + e); const [a, b] = lis(c[0]), [p, q] = lis(c[1]), A = a - p, B = q - b; if (!A) throw new Error((B ? 'aucune solution : ' : 'toujours vraie : ') + e); const g = pgcd(A, B) * (A < 0 ? -1 : 1); return [B / g, A / g]; };
/** La solution, quand elle est entière. */
export const entiere = (e) => { const [n, d] = resous(e); if (d !== 1) throw new Error(`la solution de « ${e} » n'est pas entière`); return n + 0; };
export const M = (p) => p.map(n1).join(' ');
/** Une pastille : un rond, et sa lettre ou son numéro. o : { f: fond, t: encre, F, z, e, w, dy } ; sur la photocopie, noir sur blanc (o.garde : la couleur reste). */
export const pastille = (K, x, y, s, r = 30, o = {}) => K.ro(x, y, r, K.nb && !o.garde ? '#ffffff' : o.f || '#ffffff', K.o(o.e || 3.6)) + K.t(x, y + (o.dy ?? r * .05), s, o.z || r * 1.36, { F: o.F, w: o.w || 700, f: K.nb && !o.garde ? '#111111' : o.t });
/** Ce qu'on entoure à la solution : un liseré blanc, puis la couleur du corrigé, sur le tracé d. */
export const cerne = (K, d, e = 7) => K.corr(K.p(d, 'none', K.o(e + 7, '', '#ffffff')) + K.p(d, 'none', K.o(e, '', K.nb ? '#555555' : K.ROUGE)));
/** Un rond de texte en tracé, pour cerne(). */
export const rond = (x, y, r) => `M${n1(x - r)} ${n1(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
/** « 1er », « 2e », dans un dessin, au corps z. */
export const rang = (n, z) => `${n}<tspan font-size="${n1(z * .62)}" dy="${n1(-z * .3)}">${n === 1 ? 'er' : 'e'}</tspan>`;
/** De l'air après l'inconnue. Une lettre penchée mange l'espace qui la suit : « x dans » se lisait « xdans » (relecture du 29 décembre). air(svg) l'élargit, dans un paragraphe comme dans un dessin ; phrase(K, …) est K.consigne avec cet air. */
export const air = (s) => s.replace(/<i>x<\/i>(?=[ \u00a0])/g, '<i style="margin-right:.16em">x</i>').replace(/(<tspan font-style="italic">x<\/tspan>) (?=\p{L})/gu, '$1<tspan dx=".16em"> </tspan>');
export const phrase = (K, ...a) => air(K.consigne(...a));
/** Ce qui est déjà fait sur la page (un premier cas résolu) : écrit à la main, au feutre. Rien d'autre n'emploie cette écriture dans la page. */
export const feutre = (K, x, y, s, z, o = {}) => K.t(x, y, s, z, { F: 'kalam', w: 700, ...o, f: K.nb ? '#111111' : o.f || '#1f5fb0' });

// LES OUTILS DU CHAPITRE 13 DU LIVRE DE QUATRIÈME, « Rectangle ou pas ? » (pages 121 à 130) : le test de Pythagore en nombres entiers, un triangle tracé d'après ses trois longueurs, et ce que plusieurs pages écrivent (carrés, pastilles, cernes du corrigé).
// Tout se compare en CARRÉS ENTIERS : 7² + 11² = 170 et 13² = 169, l'œil n'y voit rien, 0,1 degré près non plus. Le décor et les personnages restent dans chaque page.
import { n1 } from './kit.mjs';
export { alea, lum, melange, mele, n1, suite } from './kit.mjs'; export { angle, egal, mesure } from './maths.mjs';
export { boucle, boules, caillou, casesA, courbe, crayon, doux, etoile, oval, part, rect, RIEN, semis, vers } from './outils-5-16.mjs'; export { ombre, signes, titre } from './outils-6-10.mjs';
import { angle, mesure } from './maths.mjs';
/** Une chose vraie, ou la page est fausse et le dit. */
export const exige = (v, quoi) => { if (!v) throw new Error('faux : ' + quoi); return v; };
/** Le seul élément de L qui vérifie f ; sinon, l'énigme est fausse. */
export const seul = (L, f, quoi = 'réponse') => { const R = L.filter(f); if (R.length !== 1) throw new Error(`${quoi} : ${R.length} possibles`); return R[0]; };
/** Trois longueurs entières, dans n'importe quel ordre : { a, b, c, s, h, ecart, droit }, c la plus grande, s = a² + b², h = c². Refuse un triangle plat ou impossible. */
export const test = (L) => { exige(L.length === 3 && L.every(v => Number.isInteger(v) && v > 0), 'trois longueurs entières : ' + L); const [a, b, c] = [...L].sort((x, y) => x - y); exige(b < c, 'un seul plus grand côté : ' + L); exige(a + b > c, 'ce triangle n\'existe pas : ' + L); const s = a * a + b * b, h = c * c; return { a, b, c, s, h, ecart: h - s, droit: s === h }; };
export const estDroit = (L) => test(L).droit;
export const dist = (A, B) => Math.hypot(A[0] - B[0], A[1] - B[1]);
export const mil = (A, B, k = .5) => [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k];
export const chemin = (P, z = 'Z') => 'M' + P.map(p => p.map(n1).join(' ')).join('L') + z;
/** Déplacer une figure pour que le centre de sa boîte tombe en (x, y). */
export const centre = (P, [x, y]) => { const X = P.map(p => p[0]), Y = P.map(p => p[1]), dx = x - (Math.min(...X) + Math.max(...X)) / 2, dy = y - (Math.min(...Y) + Math.max(...Y)) / 2; return P.map(p => [p[0] + dx, p[1] + dy]); };
/** Le triangle [C, A, B] dont les côtés mesurent CA = a, CB = b, AB = c (k pixels par unité), CA dans la direction t en degrés ; s = −1 le retourne. o : le centre de sa boîte. Les trois longueurs dessinées sont exactes. */
export const deTrois = ([a, b, c], k, t, [x, y], s = 1) => { const u = t * Math.PI / 180, g = Math.acos((a * a + b * b - c * c) / (2 * a * b)); return centre([[0, 0], [k * a * Math.cos(u), k * a * Math.sin(u)], [k * b * Math.cos(u + s * g), k * b * Math.sin(u + s * g)]], [x, y]); };
/** Les longueurs dessinées sont proportionnelles aux longueurs écrites. L : [[A, B, longueur], …] */
export const aLEchelle = (L, quoi = 'figure') => { const k = L.map(([A, B, l]) => dist(A, B) / l); exige(k.every(v => Math.abs(v / k[0] - 1) < 1e-3), `${quoi} : longueurs mal proportionnées`); return k[0]; };
/** Le point à la distance d du milieu (ou de la proportion k) de [AB], du côté opposé à G. */
export const dehors = (A, B, G, d, k = .5) => { const m = mil(A, B, k), l = dist(A, B), n = [-(B[1] - A[1]) / l, (B[0] - A[0]) / l], c = (G[0] - A[0]) * n[0] + (G[1] - A[1]) * n[1] > 0 ? -1 : 1; return [m[0] + c * n[0] * d, m[1] + c * n[1] * d]; };
/** L'angle est droit SUR LE DESSIN, au centième de degré. */
export const droit = (A, S, B) => Math.abs(mesure(A, S, B) - 90) < .01;
/** Le petit carré de l'angle droit. q : son côté. */
export const code = (K, A, S, B, q = 26, o = {}) => angle(K, A, S, B, { droit: true, r: q / .55, e: o.e || 4.6, f: o.f });
/** Une pastille : un rond et sa lettre (ou son numéro). o : { f: fond, t: encre, F, z, e, w, dy } ; noir sur blanc en photocopie. */
export const pastille = (K, x, y, s, r = 30, o = {}) => K.ro(x, y, r, K.nb ? '#ffffff' : o.f || '#ffffff', K.o(o.e || 3.8)) + K.t(x, y + (o.dy ?? r * .05), s, o.z || r * 1.36, { F: o.F, w: o.w || 700, f: K.nb ? '#111111' : o.t });
/** Ce qu'on entoure à la solution : un liseré blanc, puis la couleur du corrigé, sur le tracé d. */
export const cerne = (K, d, e = 7) => K.corr(K.p(d, 'none', K.o(e + 7, '', '#ffffff')) + K.p(d, 'none', K.o(e, '', K.nb ? '#555555' : K.ROUGE)));
export const rond = (x, y, r) => `M${n1(x - r)} ${n1(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
/** Un mot du corrigé, lisible sur tout fond. */
export const dit = (K, x, y, s, z = 38, o = {}) => K.corr(K.t(x, y, s, z, { w: 800, f: K.ROUGE, halo: '#ffffff', he: z * .32, ...o }));
/** Des carrés DANS UN DESSIN, avec un vrai exposant qu'on lit de loin : carres('BC² = AB² + AC²', 40). */
export const carres = (s, z) => String(s).replace(/²(.?)/g, (t, c) => `<tspan font-size="${n1(z * .72)}" dy="${n1(-z * .3)}">2</tspan><tspan dy="${n1(z * .3)}">${c || '\u200b'}</tspan>`);
/** Les mêmes DANS UN PARAGRAPHE. */
export const carresH = (s) => String(s).replace(/²/g, '<span style="font-size:.7em;position:relative;top:-.42em;line-height:0;margin-left:.03em">2</span>');

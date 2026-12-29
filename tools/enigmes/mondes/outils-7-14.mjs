// LES OUTILS DU CHAPITRE 14 DU LIVRE DE QUATRIÈME, « Droite des milieux, triangle et cercle » (pages 131 à 140) : un milieu qui est au milieu, deux droites vraiment parallèles, un angle vraiment droit, et de quoi les relire SUR LE DESSIN.
// La page dessine et la preuve mesure les mêmes points. Le décor et les personnages restent dans chaque page.
import { n1 } from './kit.mjs'; import { angle, egal, mesure } from './maths.mjs';
export { alea, lum, melange, mele, n1, suite } from './kit.mjs'; export { angle, chevrons, egal, FR, frac, mesure } from './maths.mjs';
export { boucle, boules, caillou, casesA, courbe, crayon, doux, etoile, oval, part, rect, RIEN, semis, seul, vers } from './outils-5-16.mjs'; export { numero, ombre, signes, titre } from './outils-6-10.mjs';
/** Une chose vraie, ou la page est fausse et le dit. */
export const exige = (v, quoi) => { if (!v) throw new Error('faux : ' + quoi); return v; };
export const dist = (A, B) => Math.hypot(A[0] - B[0], A[1] - B[1]);
export const mil = (A, B, k = .5) => [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k];
export const chemin = (P, z = 'Z') => 'M' + P.map(p => p.map(n1).join(' ')).join('L') + z;
export const tourne = (P, a, O = [0, 0]) => { const t = a * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), x = P[0] - O[0], y = P[1] - O[1]; return [O[0] + x * c - y * s, O[1] + x * s + y * c]; };
/** M est-il au milieu de [AB], à un demi-point près ? (AB) et (CD) sont-elles parallèles, au dixième de degré ? L'angle ASB est-il droit, au centième ? */
export const estMilieu = (M, A, B) => dist(M, mil(A, B)) < .5;
export const penche = (A, B, C, D) => { const a = Math.atan2(B[1] - A[1], B[0] - A[0]) - Math.atan2(D[1] - C[1], D[0] - C[0]); return Math.abs(Math.asin(Math.sin(a))) * 180 / Math.PI; };
export const paralleles = (A, B, C, D) => penche(A, B, C, D) < .1;
export const droit = (A, S, B) => Math.abs(mesure(A, S, B) - 90) < .01;
/** La distance du point P à la droite (AB) ; où (AB) coupe (CD). */
export const ecart = (P, A, B) => Math.abs((B[0] - A[0]) * (A[1] - P[1]) - (A[0] - P[0]) * (B[1] - A[1])) / dist(A, B);
export const croise = (A, B, C, D) => { const a = B[0] - A[0], b = B[1] - A[1], c = D[0] - C[0], d = D[1] - C[1], k = ((C[0] - A[0]) * d - (C[1] - A[1]) * c) / (a * d - b * c); return [A[0] + a * k, A[1] + b * k]; };
/** Les longueurs dessinées sont proportionnelles aux longueurs écrites. L : [[A, B, longueur], …] ; rend l'échelle, en points par unité. */
export const aLEchelle = (L, quoi = 'figure') => { const k = L.map(([A, B, l]) => dist(A, B) / l); exige(k.every(v => Math.abs(v / k[0] - 1) < .006), `${quoi} : longueurs mal proportionnées (${k.map(v => v.toFixed(2)).join(', ')})`); return k[0]; };
/** Le petit carré de l'angle droit ; q : son côté. */
export const code = (K, A, S, B, q = 26, o = {}) => angle(K, A, S, B, { droit: true, r: q / .55, e: o.e || 4.6, f: o.f });
/** Les petits traits des longueurs égales, sur un liseré du fond : ils ne se confondent pas avec le trait qu'ils coupent. */
export const traits = (K, A, B, n, o = {}) => egal(K, A, B, n, { h: o.h || 13, e: o.e || 4.4, pas: o.pas || 12, f: o.f });
/** Une pastille : un rond et sa lettre (ou son numéro). o : { f: fond, t: encre, F, z, e, w, dy } ; noir sur blanc en photocopie. */
export const pastille = (K, x, y, s, r = 30, o = {}) => K.ro(x, y, r, K.nb ? '#ffffff' : o.f || '#ffffff', K.o(o.e || 3.8)) + K.t(x, y + (o.dy ?? r * .05), s, o.z || r * 1.36, { F: o.F, w: o.w || 700, f: K.nb ? '#111111' : o.t });
/** Ce qu'on trace à la solution : un liseré blanc, puis la couleur du corrigé, sur le tracé d. */
export const cerne = (K, d, e = 7, q = '') => K.corr(K.p(d, 'none', K.o(e + 7, '', '#ffffff')) + K.p(d, 'none', K.o(e, q, K.nb ? '#555555' : K.ROUGE)));
export const rond = (x, y, r) => `M${n1(x - r)} ${n1(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
/** Un mot du corrigé, lisible sur tout fond. */
export const dit = (K, x, y, s, z = 38, o = {}) => K.corr(K.t(x, y, s, z, { w: 800, f: K.ROUGE, halo: '#ffffff', he: z * .32, ...o }));
/** Un point nommé, à la manière d'une figure : la lettre à d du sommet S, à l'opposé du point G. */
export const nomme = (K, S, G, s, z = 40, d = 34, o = {}) => { const l = dist(S, G) || 1, u = [(S[0] - G[0]) / l, (S[1] - G[1]) / l]; return K.t(S[0] + u[0] * d, S[1] + u[1] * d, s, z, { w: 700, ...o }); };
/** Un point marqué d'une croix. */
export const croix = (K, [x, y], r = 11, e = 5, f) => K.p(`M${n1(x - r)} ${n1(y - r)}L${n1(x + r)} ${n1(y + r)}M${n1(x - r)} ${n1(y + r)}L${n1(x + r)} ${n1(y - r)}`, 'none', K.o(e, '', f));

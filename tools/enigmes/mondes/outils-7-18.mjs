// LES OUTILS DU CHAPITRE 18 DU LIVRE DE QUATRIÈME, « Les probabilités » (pages 171 à 180) : les issues énumérées une à une, les chances comptées en entiers, les dés, les pièces et ce que plusieurs pages écrivent.
// Une probabilité est toujours { a, b } réduite (jamais 0,333) ; elle se dessine en colonne. Le décor et les personnages restent dans chaque page.
import { n1, suite } from './kit.mjs'; import { frac } from './maths.mjs'; import { P, egale } from './outils-5-16.mjs';
export { alea, lum, melange, mele, n1, suite } from './kit.mjs'; export { FR, frac } from './maths.mjs';
export { P, RIEN, boucle, boules, caillou, casesA, chance, courbe, crayon, doux, egale, etoile, fois, oval, part, plus, rect, semis, seul, vers } from './outils-5-16.mjs'; export { ombre, signes, titre } from './outils-6-10.mjs';
/** Une chose vraie, ou la page est fausse et le dit. */
export const exige = (v, quoi) => { if (!v) throw new Error('faux : ' + quoi); return v; };
export const FACES = [1, 2, 3, 4, 5, 6];
/** Toutes les issues de plusieurs épreuves : produit([1, 2], ['a', 'b']) → [[1, 'a'], [1, 'b'], [2, 'a'], [2, 'b']]. */
export const produit = (...L) => L.reduce((R, l) => R.flatMap(r => l.map(v => [...r, v])), [[]]);
export const DEUX_DES = produit(FACES, FACES), DEUX_PIECES = produit(['pile', 'face'], ['pile', 'face']);
/** La clé d'une probabilité : « 3/10 » (pour verifier(), jamais pour la page). */
export const cle = (p) => p.a + '/' + p.b;
/** Dans une bande [[a, b, lettre], …], la seule case égale à p. */
export const surLaBande = (B, p) => { const R = B.filter(([a, b]) => a * p.b === p.a * b); if (R.length !== 1) throw new Error(`${cle(p)} : ${R.length} cases sur la bande`); return R[0][2]; };
/** Deux évènements contraires : sur chaque issue, l'un des deux et un seul. */
export const contraires = (L, f, g) => L.every(i => f(...i) !== g(...i));
/** Un dé vu de face. c : son côté ; o : { f: fond, p: points, e, a: rotation } */
const PTS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
export const de = (K, x, y, c, n, o = {}) => K.g(x, y, K.r(-c / 2, -c / 2, c, c, K.nb ? '#ffffff' : o.f || '#ffffff', c * .2, K.o(o.e || 3.6)) + PTS[n].map(([u, v]) => K.ro(u * c * .26, v * c * .26, c * .095, K.nb ? '#111111' : o.p || K.encre, 'stroke="none"')).join(''), 1, o.a || 0);
/** Une pastille : un rond et sa lettre (ou son numéro). o : { f: fond, t: encre, F, z, e, w, dy } ; noir sur blanc en photocopie. */
export const pastille = (K, x, y, s, r = 30, o = {}) => K.ro(x, y, r, K.nb ? '#ffffff' : o.f || '#ffffff', K.o(o.e || 3.8)) + K.t(x, y + (o.dy ?? r * .05), s, o.z || r * 1.36, { F: o.F, w: o.w || 700, f: K.nb ? '#111111' : o.t });
/** Ce qu'on entoure à la solution : un liseré blanc, puis la couleur du corrigé, sur le tracé d. */
export const cerne = (K, d, e = 7) => K.corr(K.p(d, 'none', K.o(e + 7, '', '#ffffff')) + K.p(d, 'none', K.o(e, '', K.nb ? '#555555' : K.ROUGE)));
/** Un mot du corrigé, lisible sur tout fond. */
export const dit = (K, x, y, s, z = 38, o = {}) => K.corr(K.t(x, y, s, z, { w: 800, f: K.ROUGE, halo: '#ffffff', he: z * .32, ...o }));
/** Une fraction du corrigé. */
export const ditFrac = (K, x, y, a, b, z = 36, o = {}) => K.corr(frac(K, x, y, a, b, z, { w: 800, f: K.ROUGE, ...o }));
/** Une couronne posée en (x, y) (le milieu de sa base), de largeur w. */
export const couronne = (x, y, w, h = w * .62) => `M${n1(x - w / 2)} ${n1(y)}L${n1(x - w * .56)} ${n1(y - h * .82)}L${n1(x - w * .24)} ${n1(y - h * .42)}L${n1(x)} ${n1(y - h)}L${n1(x + w * .24)} ${n1(y - h * .42)}L${n1(x + w * .56)} ${n1(y - h * .82)}L${n1(x + w / 2)} ${n1(y)}Z`;
/** Un joli tas d'étoiles pour un ciel : n points semés dans une boîte. */
export const ciel = (K, n, x, y, w, h, f = '#ffffff') => suite(n, i => K.ro(x + (i * 197.3) % w, y + (i * 83.7 + (i % 5) * 31) % h, 1.3 + (i % 3) * .9, f, `stroke="none" opacity="${.45 + (i % 4) * .17}"`)).join('');

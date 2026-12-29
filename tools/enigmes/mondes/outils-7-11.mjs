// LES OUTILS DU CHAPITRE 11 DU LIVRE DE QUATRIÈME, « Pourcentages et évolutions » (pages 101 à 110) : lire une évolution TELLE QU'ELLE EST ÉCRITE sur la page (« +5 % », « −20 % »), en tirer son coefficient, l'appliquer, la défaire.
// Tout est compté en entiers : un coefficient en centièmes (+5 % : 105), une valeur en fraction exacte [n, d]. Jamais 100 * 1.1 * 0.9 = 99.00000000000001. La chaîne qu'on DESSINE est celle qu'on CALCULE. Le décor et les personnages restent dans chaque page.
import { n1, suite } from './kit.mjs';
export { alea, lum, melange, mele, n1, suite } from './kit.mjs'; export { FR, frac, nb } from './maths.mjs';
export { boucle, boules, caillou, casesA, courbe, crayon, doux, etoile, oval, part, rect, RIEN, semis, seul, vers } from './outils-5-16.mjs'; export { ombre, signes, titre } from './outils-6-10.mjs';
/** Une chose vraie, ou la page est fausse et le dit. */
export const exige = (v, quoi) => { if (!v) throw new Error('faux : ' + quoi); return v; };
const net = (s) => String(s).replace(/\u2212/g, '-').replace(/[\s\u00a0\u202f]/g, '').replace(',', '.'), pgcd = (a, b) => b ? pgcd(b, a % b) : Math.abs(a), red = ([a, b]) => { const g = pgcd(a, b) * Math.sign(b); return [a / g, b / g]; };
/** « −20 % » → −20 ; refuse ce qui n'est pas une évolution en pourcentage entier, signe compris. */
export const taux = (s) => { const m = net(s).match(/^([+-]\d+)%$/); if (!m) throw new Error('évolution illisible : ' + s); return +m[1]; };
/** L'évolution écrite comme sur les pages : dit(−20) → « −20 % », le signe collé au nombre, le % qui ne se détache pas. */
export const dit = (t) => `${t < 0 ? '\u2212' : '+'}${Math.abs(t)}\u00a0%`;
/** Le coefficient d'une évolution, en centièmes entiers : coef('+5 %') → 105. */
export const coef = (s) => 100 + (typeof s === 'number' ? s : taux(s));
/** « 1,05 » → 105 ; « 2 » → 200 : un coefficient écrit, en centièmes entiers. */
export const lireCoef = (s) => { const t = net(s).replace(/^×/, ''), [a, b = ''] = t.split('.'); if (!/^\d+(\.\d{1,2})?$/.test(t)) throw new Error('coefficient illisible : ' + s); return +(a + b.padEnd(2, '0')); };
/** 105 → « 1,05 » ; 150 → « 1,5 » ; 200 → « 2 ». */
export const ditCoef = (c) => { const d = String(c % 100).padStart(2, '0').replace(/0+$/, ''); return Math.floor(c / 100) + (d ? ',' + d : ''); };
/** Une valeur après une ou plusieurs évolutions, exacte. Rend un entier, ou refuse. */
export const apres = (v, ...E) => { const [n, d] = red(E.reduce(([n, d], e) => [n * coef(e), d * 100], [v, 1])); if (d !== 1) throw new Error(`${v} après ${E.join(' puis ')} : ${n}/${d}, pas un entier`); return n; };
/** La valeur d'AVANT l'évolution : avant(48, '−20 %') → 60. Et l'on refait la route dans l'autre sens. */
export const avant = (v, e) => { const [n, d] = red([v * 100, coef(e)]); if (d !== 1) throw new Error(`${v} avant ${e} : pas un entier`); exige(apres(n, e) === v, 'retour de ' + v); return n; };
/** L'évolution en % de a à b : evolue(40, 50) → 25 ; evolue(50, 40) → −20. On divise l'écart par la valeur de DÉPART. */
export const evolue = (a, b) => { const [n, d] = red([(b - a) * 100, a]); if (d !== 1) throw new Error(`de ${a} à ${b} : ${n}/${d} %, pas un entier`); return n; };
/** Une pastille : un rond et sa lettre (ou son numéro). o : { f: fond, t: encre, F, z, e, w, dy } */
export const pastille = (K, x, y, s, r = 32, o = {}) => K.ro(x, y, r, K.nb && !o.garde ? '#ffffff' : o.f || '#ffffff', K.o(o.e || 3.6)) + K.t(x, y + (o.dy ?? r * .05), s, o.z || r * 1.36, { F: o.F, w: o.w || 700, f: K.nb ? '#111111' : o.t });
/** Ce qu'on entoure à la solution : un liseré blanc, puis la couleur du corrigé, sur le tracé d. */
export const cerne = (K, d, e = 7) => K.corr(K.p(d, 'none', K.o(e + 7, '', '#ffffff')) + K.p(d, 'none', K.o(e, '', K.nb ? '#555555' : K.ROUGE)));
/** n points sur un cercle ; a : le premier, en degrés (−90 : le haut). */
export const tour = (x, y, r, n, a = -90) => suite(n, i => { const t = (a + i * 360 / n) * Math.PI / 180; return [x + r * Math.cos(t), y + r * Math.sin(t)]; });
/** Un rectangle arrondi, en tracé. */
export const boite = (x, y, w, h, r = 12) => `M${n1(x + r)} ${n1(y)}H${n1(x + w - r)}Q${n1(x + w)} ${n1(y)} ${n1(x + w)} ${n1(y + r)}V${n1(y + h - r)}Q${n1(x + w)} ${n1(y + h)} ${n1(x + w - r)} ${n1(y + h)}H${n1(x + r)}Q${n1(x)} ${n1(y + h)} ${n1(x)} ${n1(y + h - r)}V${n1(y + r)}Q${n1(x)} ${n1(y)} ${n1(x + r)} ${n1(y)}Z`;

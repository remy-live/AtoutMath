// LES OUTILS DU CHAPITRE 10 DU LIVRE DE QUATRIÈME, « Proportionnalité, ratios et vitesses » (pages 91 à 100) : partager dans un ratio, lire et écrire une durée, passer des km/h aux m/s, toujours en ENTIERS (des millièmes, des secondes) : 12,5 min n'est jamais 12 min 50 s par arrondi.
// Tout nombre est lu dans l'écriture DESSINÉE : la page et la preuve ne peuvent pas se contredire. Le décor et les personnages restent dans chaque page.
import { dit, lire } from './outils-6-10.mjs';
export { alea, boucle, boules, caillou, casesA, courbe, crayon, dit, donne, doux, etoile, exige, FR, frac, lire, melange, mele, n1, ombre, oval, pareil, part, rect, RIEN, semis, seul, signes, suite, titre, vers } from './outils-6-10.mjs';
const juste = (a, b, quoi) => { if (a % b) throw new Error(`${quoi} : le compte n'est pas juste`); return a / b; };
/** Partager un total dans un ratio : partage('60', '1 : 2 : 3') → ['10', '20', '30']. */
export const partage = (total, ratio) => { const R = ratio.split(':').map(s => +s), S = R.reduce((a, b) => a + b, 0); return R.map(r => dit(juste(lire(total) * r, S, total + ' en ' + ratio))); };
/** « 2 h 30 min », « 1 min 45 s », « 15 min » → des secondes. */
export const secondes = (s) => { const m = String(s).replace(/[\u00a0\u202f]/g, ' ').match(/^(?:(\d+) h)? ?(?:(\d+)(?: min)?)? ?(?:(\d+) s)?$/); if (!m) throw new Error('durée illisible : ' + s); return +(m[1] || 0) * 3600 + +(m[2] || 0) * 60 + +(m[3] || 0); };
/** Une quantité (« 125 ») à un débit ou une vitesse (« 10 », par heure ou par minute) : la durée, en secondes entières. */
export const dure = (quantite, debit, unite) => juste(lire(quantite) * { h: 3600, min: 60, s: 1 }[unite], lire(debit), `${quantite} à ${debit} par ${unite}`);
/** Des km/h → des m/s, et l'inverse, en écriture française : 36 km en 3 600 s. */
export const enMS = (v) => dit(juste(lire(v) * 1000, 3600, v + ' km/h')), enKMH = (v) => dit(juste(lire(v) * 3600, 1000, v + ' m/s'));
/** Une pastille : un rond et sa lettre (ou son numéro). o : { f: fond, t: encre, F, z, e, w, dy } ; blanche sur la photocopie. */
export const pastille = (K, x, y, s, r = 30, o = {}) => K.ro(x, y, r, K.nb ? '#ffffff' : o.f || '#ffffff', K.o(o.e || 3.8)) + K.t(x, y + (o.dy ?? r * .05), s, o.z || r * 1.4, { F: o.F, w: o.w || 700, f: K.nb ? '#111111' : o.t });
/** Ce qu'on entoure à la solution : un liseré blanc, puis la couleur du corrigé, sur le tracé d. */
export const cerne = (K, d, e = 7) => K.corr(K.p(d, 'none', K.o(e + 7, '', '#ffffff')) + K.p(d, 'none', K.o(e, '', K.nb ? '#555555' : K.ROUGE)));

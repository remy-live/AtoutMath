// LES OUTILS DU CHAPITRE 6 DU LIVRE DE SIXIÈME, « Diviser » (pages 51 à 60) : la division euclidienne et la division décimale EXACTES, que chaque verifier() emploie. Le décor et les personnages restent dans chaque page.
// Un décimal est lu dans l'écriture DESSINÉE (« 7,2 ») et gardé en millièmes entiers : jamais 7.2 / 6 = 1.2000000000000002.
export { alea, boucle, boules, casesA, courbe, crayon, doux, etoile, n1, oval, part, rect, RIEN, semis, seul, suite, vers } from './outils-5-16.mjs';
/** a = b × q + r, avec r plus petit que b : la division euclidienne de a par b, en entiers. */
export const euclide = (a, b) => { if (!(Number.isInteger(a) && Number.isInteger(b) && a >= 0 && b > 0)) throw new Error(`division impossible : ${a} par ${b}`); const r = a % b; return { q: (a - r) / b, r }; };
/** « 7,2 » ou 7 → des dix-millièmes entiers ; et le retour : 12000 → « 1,2 ». */
export const milli = (s) => { const t = String(s).replace('.', ',').replace(/[\s\u00a0\u202f]/g, ''); if (!/^\d+(,\d{1,4})?$/.test(t)) throw new Error('nombre illisible : ' + s); const [a, b = ''] = t.split(','); return +(a + b.padEnd(4, '0')); };
export const enClair = (m) => { const s = String(m).padStart(5, '0'), d = s.slice(-4).replace(/0+$/, ''); return s.slice(0, -4).replace(/\B(?=(\d{3})+$)/g, '\u202f') + (d ? ',' + d : ''); };
/** Le quotient décimal exact de a par l'entier b, en dix-millièmes ; une division qui ne tombe pas juste arrête tout. */
export const quotient = (a, b) => { const { q, r } = euclide(milli(a), b); if (r) throw new Error(`${a} : ${b} ne tombe pas juste`); return q; };
/** Un entier par tranches de trois, avec l'espace fine insécable. */
export const mil = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '\u202f');
/** Un tronc, un bras, une queue : un trait épais et cerné. (K, tracé, épaisseur, couleur, épaisseur du cerne) */
export const tube = (K, d, z, f, e = 4) => K.p(d, 'none', K.o(z + 2 * e)) + K.p(d, 'none', K.o(z, '', f));
/** Deux yeux ronds et leur éclat, symétriques autour de x. */
export const yeux = (K, x, y, dx, r, u = 0, v = 0, o = {}) => [-1, 1].map(g => K.ro(x + g * dx, y, r, o.blanc || '#ffffff', K.o(o.e || 3)) + K.ro(x + g * dx + u * r * .36, y + v * r * .36, r * (o.k || .56), K.encre, 'stroke="none"') + K.ro(x + g * dx + u * r * .36 + r * .18, y + v * r * .36 - r * .2, r * .19, '#ffffff', 'stroke="none"')).join('');

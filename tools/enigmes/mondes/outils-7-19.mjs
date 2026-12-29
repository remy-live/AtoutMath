// LES OUTILS DU CHAPITRE 19 DU LIVRE DE QUATRIÈME, « En fonction de… » (pages 181 à 190) : lire une formule écrite sur la page et la calculer, comparer deux formules, et ce que plusieurs pages dessinent.
// Le repère gradué et la courbe qui passe exactement par ses points viennent de la cinquième. Le décor et les personnages restent dans chaque page.
import { n1 } from './kit.mjs';
export { alea, lum, melange, mele, n1, suite } from './kit.mjs'; export { FR, frac, nb } from './maths.mjs';
export { boucle, boules, caillou, casesA, courbe, crayon, doux, etoile, oval, part, rect, RIEN, semis, vers } from './outils-5-16.mjs'; export { ombre, signes, titre } from './outils-6-10.mjs';
export { antecedents, brisee, lisse, piece, repere, trace } from './outils-5-18.mjs';
/** Une chose vraie, ou la page est fausse et le dit. */
export const exige = (v, quoi) => { if (!v) throw new Error('faux : ' + quoi); return v; };
/** Le seul élément de L qui vérifie f ; sinon, l'énigme est fausse. */
export const seul = (L, f, quoi = 'réponse') => { const R = L.filter(f); exige(R.length === 1, `${quoi} : ${R.length} possibles`); return R[0]; };
/** Une expression ÉCRITE SUR LA PAGE (« 40 − 4x », « 3(x + 2) », « x² », « x : 4 ») → la fonction qui la calcule. */
export const formule = (s, l = 'x') => { const t = String(s).replace(/<[^>]*>/g, '').replace(/^\s*y\s*=/, '').replace(/[\s\u00a0\u202f]/g, '').replace(/,/g, '.').replace(/−/g, '-').replace(/×/g, '*').replace(/:/g, '/').replace(/²/g, '**2'); exige(/^[\dx.+*/()-]+$/.test(t.replaceAll(l, 'x')), 'formule illisible : ' + s);
  const js = t.replaceAll(l, 'x').replace(/(\d|\)|x)(?=[x(])/g, '$1*'); return Function('x', `return ${js}`); };
/** Deux formules donnent-elles toujours le même résultat ? (au plus du troisième degré : cinq valeurs suffisent) */
export const memes = (a, b) => { const f = formule(a), g = formule(b); return [-3, -1, 0, 2, 5, 7].every(x => Math.abs(f(x) - g(x)) < 1e-9); };
/** Les lettres en italique, dans un dessin (m) et dans un paragraphe (mh). */
export const m = (s) => String(s).replace(/(?<![\p{L}<\/])([xy])(?!\p{L})( ?)/gu, (t, l, e) => `<tspan font-style="italic">${l}</tspan>${e && '<tspan dx=".07em"> </tspan>'}`), mh = (s) => String(s).replace(/(?<![\p{L}<\/])([xy])(?!\p{L})(?=( ?))/gu, (t, l, e) => e ? `<i style="margin-right:.12em">${l}</i>` : `<i>${l}</i>`);
/** Une expression dans un dessin : x et y en italique, et un « ² » assez grand pour la photocopieuse. */
export const ex = (K, x, y, s, z = 40, o = {}) => { const [a, ...r] = String(s).split('²'); return K.t(x, y, m(a) + r.map(b => `<tspan font-size="${n1(z * .72)}" dy="${n1(-z * .3)}">2</tspan>` + (b ? `<tspan dy="${n1(z * .3)}">${m(b)}</tspan>` : '')).join(''), z, o); };
/** Une lettre ou un numéro dans son rond ; en photocopie : noir sur blanc. */
export const pastille = (K, x, y, s, r = 30, o = {}) => K.ro(x, y, r, K.nb ? '#ffffff' : o.f || '#ffffff', K.o(o.e || 3.6)) + K.t(x, y + (o.dy ?? r * .05), s, o.z || r * 1.4, { F: o.F, w: o.w || 700, f: K.nb ? '#111111' : o.t });
/** Un trait de la solution, cerné de blanc. */
export const cerne = (K, d, e = 7) => K.corr(K.p(d, 'none', K.o(e + 6, '', '#ffffff')) + K.p(d, 'none', K.o(e, '', K.nb ? '#555555' : K.ROUGE)));
/** Un mot ou un nombre de la solution, cerné de blanc. */
export const note = (K, x, y, s, z = 40, o = {}) => K.corr(K.t(x, y, m(s), z, { w: 700, f: K.nb ? '#111111' : K.ROUGE, halo: '#ffffff', ...o }));
/** Une case à remplir : un nombre. */
export const casier = (K, x, y, w, h, o = {}) => K.r(x, y, w, h, '#ffffff', o.rx ?? 10, K.o(o.e || 4, o.tirets ? 'stroke-dasharray="10 9"' : ''));

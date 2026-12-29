// LES OUTILS DU CHAPITRE 17 DU LIVRE DE QUATRIÈME, « Les statistiques » (pages 161 à 170) : moyenne (pondérée ou non), médiane, étendue d'une série TELLE QU'ELLE EST ÉCRITE sur la page (« 4,6 », « −12 », « 6 000 000 000 »).
// Tout se compte en millièmes ENTIERS : (2,9 + 4,9) : 2 en virgule flottante donne 3,9000000000000004, et deux réponses égales deviendraient différentes. Une moyenne qui ne tombe pas juste arrête la page. Le décor et les personnages restent dans chaque page.
import { n1, suite } from './kit.mjs';
export { alea, lum, melange, mele, n1, suite } from './kit.mjs';
export { boucle, boules, caillou, casesA, courbe, crayon, doux, etoile, oval, part, rect, RIEN, semis, vers } from './outils-5-16.mjs'; export { ombre, signes, titre } from './outils-6-10.mjs';
/** Une chose vraie, ou la page est fausse et le dit. */
export const exige = (v, quoi) => { if (!v) throw new Error('faux : ' + quoi); return v; };
/** Le seul élément de L qui vérifie f ; sinon, l'énigme est fausse. */
export const seul = (L, f, quoi = 'réponse') => { const R = L.filter(f); exige(R.length === 1, `${quoi} : ${R.length} possibles`); return R[0]; };
/** « −12 », « 4,6 », « 6 000 000 000 » ou 7 → des millièmes entiers ; et le retour, dit(4600) → « 4,6 ». */
export const lire = (s) => { const m = String(s).replace(/[\s\u00a0\u202f]/g, '').replace(/\u2212/g, '-').replace('.', ',').match(/^(-?)(\d+)(?:,(\d{1,3}))?$/); exige(m, 'nombre illisible : ' + s); return (m[1] ? -1 : 1) * +(m[2] + (m[3] || '').padEnd(3, '0')); };
export const dit = (m) => { exige(Number.isSafeInteger(m), 'ce nombre ne tombe pas juste : ' + m); const a = Math.abs(m), e = String(Math.floor(a / 1000)).replace(/\B(?=(\d{3})+$)/g, '\u202f'), d = String(a % 1000).padStart(3, '0').replace(/0+$/, ''); return (m < 0 ? '\u2212' : '') + e + (d ? ',' + d : ''); };
const par = (a, b, quoi) => { exige(b > 0 && a % b === 0, `${quoi} : ${a} millièmes par ${b} ne tombent pas juste`); return a / b; };
/** La moyenne d'une série écrite ; P : les coefficients (ou les effectifs), si elle est pondérée. */
export const moyenne = (L, P = L.map(() => 1)) => { exige(L.length === P.length, 'un coefficient par valeur'); return par(L.reduce((s, x, i) => s + lire(x) * P[i], 0), P.reduce((a, b) => a + b, 0), 'moyenne de ' + L.join(' ; ')); };
export const rangee = (L) => [...L].sort((a, b) => lire(a) - lire(b));
/** La médiane : celle du milieu, ou la demi-somme des deux du milieu quand l'effectif est pair (la convention du collège). */
export const mediane = (L) => { const T = rangee(L).map(lire), n = T.length; return n % 2 ? T[(n - 1) / 2] : par(T[n / 2 - 1] + T[n / 2], 2, 'médiane'); };
export const etendue = (L) => { const T = L.map(lire); return Math.max(...T) - Math.min(...T); };
/** Un tableau d'effectifs [[valeur, effectif], …] → la série entière. */
export const deplie = (T) => T.flatMap(([v, n]) => Array.from({ length: n }, () => v));
/** La seule entrée d'une table [[nombre écrit, lettre], …] qui porte cette valeur (en millièmes). */
export const lit = (T, m) => seul(T, ([n]) => /\d/.test(n) && lire(n) === m, 'le nombre ' + dit(m))[1];
/** Une pastille : un rond et sa lettre (ou son numéro). o : { f: fond, t: encre, F, z, e, w, dy } */
export const pastille = (K, x, y, s, r = 28, o = {}) => K.ro(x, y, r, K.nb ? '#ffffff' : o.f || '#ffffff', K.o(o.e || 3.6)) + K.t(x, y + (o.dy ?? r * .05), s, o.z || r * 1.4, { F: o.F, w: o.w || 700, f: K.nb ? '#111111' : o.t });
/** Ce qu'on entoure à la solution : un liseré blanc, puis la couleur du corrigé, sur le tracé d. */
export const cerne = (K, d, e = 7) => K.corr(K.p(d, 'none', K.o(e + 7, '', '#ffffff')) + K.p(d, 'none', K.o(e, '', K.nb ? '#555555' : K.ROUGE)));
/** Un texte du corrigé, avec son liseré blanc. */
export const note = (K, x, y, s, z = 40, o = {}) => K.corr(K.t(x, y, s, z, { w: 700, f: K.nb ? '#111111' : K.ROUGE, halo: '#ffffff', ...o }));
/** L'axe gradué d'un diagramme, et ses lignes. (x, y) : l'origine ; de la valeur a (en y) à la valeur b ; u : la hauteur d'une unité ; pas : une ligne ; gras : une ligne qui porte son nombre. Rend { svg, py(v) } : tout ce qui se pose dessus passe par py. */
export const echelle = (K, x, y, a, b, u, pas, gras, o = {}) => { const py = (v) => y - (v - a) * u, N = Math.round((b - a) / pas), f = o.f || K.encre, G = (v) => Math.abs(v / gras - Math.round(v / gras)) < 1e-6; let s = suite(N + 1, i => { const v = a + i * pas; return `<path d="M${n1(x)} ${n1(py(v))}h${n1(o.w)}" ${K.o(G(v) ? 3 : 1.8, '', K.nb ? (G(v) ? '#8a8a8a' : '#c4c4c4') : o.q || f)}/>`; }).join('');
  s += `<path d="M${n1(x)} ${n1(py(a))}V${n1(py(b) - 22)}m-9 13l9 -13l9 13" fill="none" ${K.o(4, '', f)}/>`; s += suite(N + 1, i => { const v = a + i * pas; return `<path d="M${n1(x - (G(v) ? 12 : 6))} ${n1(py(v))}H${n1(x)}" ${K.o(G(v) ? 4 : 2.6, '', f)}/>` + (G(v) ? K.t(x - 18, py(v) + 1, o.dit ? o.dit(v) : v, o.z || 36, { a: 'end', F: o.F, w: o.gr || 600, f }) : ''); }).join(''); return { svg: s, py }; };

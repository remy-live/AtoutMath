// LES OUTILS DU CHAPITRE 12 DU LIVRE DE QUATRIÈME, « Le théorème de Pythagore » (pages 111 à 120) : un triangle rectangle tracé à ses vraies longueurs, tourné comme on veut, et les égalités du théorème en nombres entiers.
// Une longueur est exacte : un entier, ou { r: 433 } pour √433 ; jamais 20,808. La page dessine et la preuve calcule à partir des mêmes nombres. Le décor et les personnages restent dans chaque page.
import { n1 } from './kit.mjs'; import { angle, mesure } from './maths.mjs';
export { alea, lum, melange, mele, n1, suite } from './kit.mjs'; export { angle, egal, mesure } from './maths.mjs';
export { boucle, boules, caillou, casesA, courbe, crayon, doux, etoile, oval, part, rect, RIEN, semis, seul, vers } from './outils-5-16.mjs'; export { ombre, signes, titre } from './outils-6-10.mjs';
/** Une chose vraie, ou la page est fausse et le dit. */
export const exige = (v, quoi) => { if (!v) throw new Error('faux : ' + quoi); return v; };
/** La racine carrée d'un entier positif : un entier, ou { r: n }. */
export const racineDe = (n) => { exige(Number.isInteger(n) && n > 0, `√${n}`); const k = Math.round(Math.sqrt(n)); return k * k === n ? k : { r: n }; };
export const carreDe = (l) => typeof l === 'object' ? l.r : l * l;
/** Le théorème : l'hypoténuse à partir des deux côtés de l'angle droit ; un côté de l'angle droit à partir de l'hypoténuse et de l'autre. */
export const hypotenuse = (a, b) => racineDe(carreDe(a) + carreDe(b));
export const petitCote = (h, a) => { exige(carreDe(h) > carreDe(a), 'l\'hypoténuse est le plus grand côté'); return racineDe(carreDe(h) - carreDe(a)); };
export const vraie = (l) => Math.sqrt(carreDe(l));
export const memes = (a, b) => carreDe(a) === carreDe(b);
/** Un triangle [R, A, B] rectangle en R : RA = a et RB = b (en pixels), RA dans la direction t (degrés, 0 : la droite, 90 : le bas) ; s = 1, B est à 90° de plus, s = −1, de moins. o : [x, y], le centre de sa boîte. */
export const rectangleEn = (a, b, t, s, [x, y]) => { const u = t * Math.PI / 180, R = [0, 0], A = [a * Math.cos(u), a * Math.sin(u)], B = [-s * b * Math.sin(u), s * b * Math.cos(u)]; return centre([R, A, B], [x, y]); };
/** Déplacer une figure pour que le centre de sa boîte tombe en (x, y). */
export const centre = (P, [x, y]) => { const X = P.map(p => p[0]), Y = P.map(p => p[1]), dx = x - (Math.min(...X) + Math.max(...X)) / 2, dy = y - (Math.min(...Y) + Math.max(...Y)) / 2; return P.map(p => [p[0] + dx, p[1] + dy]); };
export const dist = (A, B) => Math.hypot(A[0] - B[0], A[1] - B[1]);
export const mil = (A, B, k = .5) => [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k];
export const chemin = (P, z = 'Z') => 'M' + P.map(p => p.map(n1).join(' ')).join('L') + z;
/** Le point à la distance d du milieu (ou de la proportion k) de [AB], du côté opposé à G. */
export const dehors = (A, B, G, d, k = .5) => { const m = mil(A, B, k), l = dist(A, B), n = [-(B[1] - A[1]) / l, (B[0] - A[0]) / l], c = (G[0] - A[0]) * n[0] + (G[1] - A[1]) * n[1] > 0 ? -1 : 1; return [m[0] + c * n[0] * d, m[1] + c * n[1] * d]; };
/** L'angle est droit SUR LE DESSIN, au centième de degré. */
export const droit = (A, S, B) => Math.abs(mesure(A, S, B) - 90) < .01;
/** Les longueurs dessinées sont proportionnelles aux longueurs écrites. L : [[A, B, longueur], …] */
export const aLEchelle = (L, quoi = 'figure') => { const k = L.map(([A, B, l]) => dist(A, B) / vraie(l)); exige(k.every(v => Math.abs(v / k[0] - 1) < .004), `${quoi} : longueurs mal proportionnées (${k.map(v => v.toFixed(2)).join(', ')})`); return k[0]; };
/** Le petit carré de l'angle droit, toujours net : un liseré clair, puis le trait. q : son côté. */
export const code = (K, A, S, B, q = 26, o = {}) => angle(K, A, S, B, { droit: true, r: q / .55, e: o.e || 4.6, f: o.f });
/** √n DANS UN DESSIN, centré en (x, y) (ou partant de x si o.a === 'start'), z : le corps. n : « 433 », « 9 + 16 ». Rend { svg, w }. */
export const radical = (K, x, y, n, z = 44, o = {}) => { const f = o.f || K.encre, w0 = [...String(n)].reduce((w, c) => w + (c === '1' ? .5 : c === ' ' ? .24 : c === ',' ? .3 : .6), 0) * z * (o.k || 1), w = w0 + z * .62, X = o.a === 'start' ? x : x - w / 2; return { w, svg: `<g class="calcul">${K.t(X + z * .5 + w0 / 2, y + z * .04, n, z, { ...o, a: undefined })}<path d="M${n1(X + z * .02)} ${n1(y + z * .06)}L${n1(X + z * .13)} ${n1(y - z * .02)}L${n1(X + z * .27)} ${n1(y + z * .46)}L${n1(X + z * .42)} ${n1(y - z * .52)}H${n1(X + w)}" fill="none" stroke="${f}" stroke-width="${n1(o.ep || z * .085)}" stroke-linecap="round" stroke-linejoin="round"/></g>` }; };
/** Une racine DANS UN PARAGRAPHE : RAC(433), RAC('9 + 16'). Le texte caché « √( … ) » reste pour qui lit sans les traits. ON ÉCRIT « √25 vaut 5 », jamais « √25 = 5 » : l'épreuve qui refait les égalités ne connaît pas le radical. */
export const RAC = (s) => { const c = /[+−×]/.test(String(s)), z = (t) => `<span style="font-size:0">${t}</span>`; return `<span style="white-space:nowrap"><span style="display:inline-block;width:.62em;height:1.12em;margin-right:-.03em;vertical-align:-.17em;background:currentColor;clip-path:polygon(0 58%,24% 46%,48% 80%,88% 0,100% 0,100% 6%,95% 6%,52% 100%,43% 100%,19% 56%,3% 63%)">${z('√' + (c ? '(' : ''))}</span><span style="display:inline-block;border-top:.067em solid currentColor;line-height:1.05;padding:0 .08em 0 .06em">${s}</span>${c ? z(')') : ''}</span>`; };
/** Une pastille : un rond et sa lettre (ou son numéro). o : { f: fond, t: encre, F, z, e, w, dy } ; noir sur blanc en photocopie. */
export const pastille = (K, x, y, s, r = 30, o = {}) => K.ro(x, y, r, K.nb ? '#ffffff' : o.f || '#ffffff', K.o(o.e || 3.8)) + K.t(x, y + (o.dy ?? r * .05), s, o.z || r * 1.36, { F: o.F, w: o.w || 700, f: K.nb ? '#111111' : o.t });
/** Ce qu'on entoure à la solution : un liseré blanc, puis la couleur du corrigé, sur le tracé d. */
export const cerne = (K, d, e = 7) => K.corr(K.p(d, 'none', K.o(e + 7, '', '#ffffff')) + K.p(d, 'none', K.o(e, '', K.nb ? '#555555' : K.ROUGE)));
export const rond = (x, y, r) => `M${n1(x - r)} ${n1(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
/** Un mot du corrigé, lisible sur tout fond. */
export const dit = (K, x, y, s, z = 38, o = {}) => K.corr(K.t(x, y, s, z, { w: 800, f: K.ROUGE, halo: '#ffffff', he: z * .32, ...o }));
/** Un point nommé, à la manière d'une figure : la lettre dehors, à d du sommet S, à l'opposé du point G. */
export const nomme = (K, S, G, s, z = 40, d = 34, o = {}) => { const l = dist(S, G), u = [(S[0] - G[0]) / l, (S[1] - G[1]) / l]; return K.t(S[0] + u[0] * d, S[1] + u[1] * d, s, z, { w: 700, ...o }); };
/** Une égalité DANS UN DESSIN, avec de vrais exposants qu'on lit de loin : carres('BC² = AB² + AC²', 40). */
export const carres = (s, z) => String(s).replace(/²(.?)/g, (t, c) => `<tspan font-size="${n1(z * .7)}" dy="${n1(-z * .3)}">2</tspan><tspan dy="${n1(z * .3)}">${c || '\u200b'}</tspan>`);

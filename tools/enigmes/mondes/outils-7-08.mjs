// LES OUTILS DU CHAPITRE 8 DU LIVRE DE QUATRIÈME, « Les équations » (pages 71 à 80) : lire une équation TELLE QU'ELLE EST ÉCRITE sur la page (« 3(x − 2) = 12 », « b − a × d = c − 4d »), la développer, la réduire, la résoudre.
// Tout part de la chaîne dessinée : la page et sa preuve ne peuvent pas se contredire. Un nombre est un couple d'entiers [a, b], jamais une virgule flottante. Le décor et les personnages restent dans chaque page.
import { n1, suite } from './kit.mjs';
export { alea, lum, melange, mele, n1, suite } from './kit.mjs';
export { boucle, boules, caillou, casesA, courbe, crayon, doux, etoile, oval, part, rect, RIEN, semis, seul, vers } from './outils-5-16.mjs'; export { ombre, signes, titre } from './outils-6-10.mjs';
/** Une chose vraie, ou la page est fausse et le dit. */
export const exige = (v, quoi) => { if (!v) throw new Error('faux : ' + quoi); return v; };
const pgcd = (a, b) => b ? pgcd(b, a % b) : Math.abs(a), irr = (a, b) => { exige(b, 'division par zéro'); const d = pgcd(a, b) * Math.sign(b); return [a / d || 0, b / d]; }, NUL = [0, 1];
const plus = (p, q) => irr(p[0] * q[1] + q[0] * p[1], p[1] * q[1]), fois = (p, q) => irr(p[0] * q[0], p[1] * q[1]);
/** Un nombre écrit (« −2,5 »), un entier ou un couple → un couple d'entiers ; et le retour, dit([−1, 2]) → « −0,5 » (refuse ce qui ne tombe pas juste). */
export const nombre = (t) => { if (Array.isArray(t)) return irr(...t); const m = String(t).replace(/\u2212/g, '-').replace(/\s/g, '').replace('.', ',').match(/^(-?)(\d+)(?:,(\d+))?$/); exige(m, 'nombre illisible : ' + t); const d = m[3] || ''; return irr((m[1] ? -1 : 1) * +(m[2] + d), 10 ** d.length); };
export const dit = ([a, b]) => { const v = Math.abs(a) * 10000 / b; exige(Number.isInteger(v), `${a} sur ${b} ne s'écrit pas simplement`); return (a < 0 ? '−' : '') + String(v / 10000).replace('.', ','); };
export const memes = (p, q) => { const [a, b] = nombre(p), [c, d] = nombre(q); return a === c && b === d; };
/** Une expression écrite → ses coefficients [nombre seul, en x, en x²]. l : l'inconnue ; env : les lettres déjà connues, { a: 5 }. La multiplication sous-entendue (« 3(x − 2) », « 4d ») se lit comme en classe. */
export const lis = (s, l = 'x', env = {}) => { const t = String(s).replace(/[\s\u00a0\u202f]/g, ''), T = t.match(/\d+(?:,\d+)?|[a-z]|[+−×:()²]/g) || []; exige(T.join('') === t, 'expression illisible : ' + s); let i = 0;
  const som = (P, Q, k = 1) => P.map((p, j) => plus(p, fois(Q[j], [k, 1]))), nu = (n) => [n, NUL, NUL], pro = (P, Q) => { const R = [NUL, NUL, NUL, NUL, NUL]; P.forEach((p, a) => Q.forEach((q, b) => { R[a + b] = plus(R[a + b], fois(p, q)); })); exige(!R[3][0] && !R[4][0], 'trop de x : ' + s); return R.slice(0, 3); };
  const atome = () => { const c = T[i++]; let v; if (c === '(') { v = somme(); exige(T[i++] === ')', 'parenthèse : ' + s); } else if (/^\d/.test(c || '')) v = nu(nombre(c)); else if (c === l) v = [NUL, [1, 1], NUL]; else { exige(c in env, `lettre inconnue « ${c} » dans ${s}`); v = nu(nombre(env[c])); } if (T[i] === '²') { i++; v = pro(v, v); } return v; };
  const signe = () => T[i] === '−' ? (i++, som(nu(NUL), signe(), -1)) : atome();
  const terme = () => { let v = signe(); while (i < T.length && !/^[+−)]$/.test(T[i])) { if (T[i] === '×') { i++; v = pro(v, signe()); } else if (T[i] === ':') { i++; const d = signe(); exige(!d[1][0] && !d[2][0] && d[0][0], 'division impossible : ' + s); v = pro(v, nu(irr(d[0][1], d[0][0]))); } else v = pro(v, atome()); } return v; };
  const somme = () => { let v = terme(); while (T[i] === '+' || T[i] === '−') { const k = T[i++] === '+' ? 1 : -1; v = som(v, terme(), k); } return v; };
  const v = somme(); exige(i === T.length, 'expression illisible : ' + s); return v; };
/** La valeur d'une expression pour une valeur de l'inconnue ; l'égalité écrite est-elle vraie pour cette valeur ? */
export const vaut = (s, v, l = 'x', env = {}) => { const [a, b, c] = lis(s, l, env), x = nombre(v); return plus(a, plus(fois(b, x), fois(c, fois(x, x)))); };
export const cotes = (e) => { const C = e.split('=').map(s => s.trim()); exige(C.length === 2, 'une équation a deux membres : ' + e); return C; };
export const vraie = (e, v, l = 'x', env = {}) => { const [g, d] = cotes(e); return memes(vaut(g, v, l, env), vaut(d, v, l, env)); };
/** Résoudre une équation écrite, du premier degré une fois réduite : « aucune », « toutes », ou la solution, un couple d'entiers. */
export const resous = (e, l = 'x', env = {}) => { const [g, d] = cotes(e).map(s => lis(s, l, env)), [a, b, c] = g.map((p, j) => plus(p, fois(d[j], [-1, 1]))); exige(!c[0], 'du second degré : ' + e); return b[0] ? irr(-a[0] * b[1], a[1] * b[0]) : a[0] ? 'aucune' : 'toutes'; };
/** Sa seule solution, ou une erreur. */
export const solution = (e, l = 'x', env = {}) => { const s = resous(e, l, env); exige(Array.isArray(s), `${e} : ${s}`); return s; };
/** Deux équations écrites ont-elles les mêmes membres une fois développées et réduites ? (3(x − 2) = 12 et 3x − 6 = 12 : oui ; x − 2 = 4 : non, même si la solution est la même.) */
export const pareilles = (e, f) => { const [a, b] = [e, f].map(q => cotes(q).map(s => lis(s))); return a.every((P, i) => P.every((p, j) => memes(p, b[i][j]))); };
/** La seule entrée d'une table [[nombre, lettre], …] qui porte ce nombre. */
export const lit = (T, v) => { const L = T.filter(([n]) => memes(n, v)); exige(L.length === 1, `${L.length} fois le nombre ${dit(nombre(v))}`); return L[0][1]; };
/** L'écriture du collège : la lettre penchée, le reste droit (et un soupçon d'air après elle : penchée, elle touchait le signe). m dans un dessin, mh dans un paragraphe. */
export const m = (s) => String(s).replace(/([a-z])( ?)/g, (t, l, e) => `<tspan font-style="italic">${l}</tspan>${e && '<tspan dx=".07em"> </tspan>'}`), mh = (s) => String(s).replace(/[a-z]/g, l => `<i>${l}</i>`);
export const ex = (K, x, y, s, z = 40, o = {}) => K.t(x, y, m(s), z, o);
/** Une pastille : un rond et sa lettre (ou son numéro). o : { f: fond, t: encre, F, z, e, w, dy } */
export const pastille = (K, x, y, s, r = 32, o = {}) => K.ro(x, y, r, K.nb ? '#ffffff' : o.f || '#ffffff', K.o(o.e || 3.6)) + K.t(x, y + (o.dy ?? r * .05), s, o.z || r * 1.36, { F: o.F, w: o.w || 700, f: K.nb ? '#111111' : o.t });
/** Ce qu'on entoure à la solution : un liseré blanc, puis la couleur du corrigé, sur le tracé d. */
export const cerne = (K, d, e = 7) => K.corr(K.p(d, 'none', K.o(e + 7, '', '#ffffff')) + K.p(d, 'none', K.o(e, '', K.nb ? '#555555' : K.ROUGE)));
/** Un texte du corrigé, en rouge, avec son liseré blanc. */
export const note = (K, x, y, s, z = 40, o = {}) => K.corr(K.t(x, y, m(s), z, { w: 700, f: K.nb ? '#111111' : K.ROUGE, halo: '#ffffff', ...o }));
/** La distance d'un point au segment [AB] : pour prouver qu'un trait à la règle passe sur sa lettre, et sur elle seule. */
export const auTrait = (P, A, B) => { const u = [B[0] - A[0], B[1] - A[1]], k = Math.max(0, Math.min(1, ((P[0] - A[0]) * u[0] + (P[1] - A[1]) * u[1]) / (u[0] ** 2 + u[1] ** 2))); return Math.hypot(P[0] - A[0] - k * u[0], P[1] - A[1] - k * u[1]); };
/** Un dessin en gros pixels, d'après des lignes de signes : pal donne la couleur de chaque signe ; un point ou une espace ne peint rien. Coin haut gauche en (x, y), pixels de côté p. */
export const pixels = (x, y, p, L, pal) => { const G = {}; L.forEach((r, j) => { for (let i = 0; i < r.length;) { const c = r[i]; let k = i; while (r[k] === c) k++; if (pal[c]) (G[c] ??= []).push(`M${n1(x + i * p)} ${n1(y + j * p)}h${n1((k - i) * p)}v${n1(p)}h${n1((i - k) * p)}z`); i = k; } }); return Object.entries(G).map(([c, d]) => `<path d="${d.join('')}" fill="${pal[c]}" shape-rendering="crispEdges"/>`).join(''); };
/** n choses réparties également de a à b. */
export const reparties = (n, a, b) => suite(n, i => n > 1 ? a + (b - a) * i / (n - 1) : (a + b) / 2);

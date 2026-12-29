// LES OUTILS DU CHAPITRE 1 DU LIVRE DE CINQUIÈME (pages 1 à 10, les priorités opératoires) : de quoi lire un calcul tel qu'il est ÉCRIT sur la page, et le faire comme au tableau.
// Tout part du texte dessiné (« 20 − 3 × 4 ») : verifier() ne peut donc pas prouver un autre calcul que celui de l'élève.
import { n1 } from './kit.mjs';
export { boucle, boules, caillou, doux, oval, piste, rect } from './outils-2F.mjs';

const PGCD = (a, b) => b ? PGCD(b, a % b) : Math.abs(a) || 1, Q = (n, d = 1) => { if (!d) throw new Error('division par zéro'); const g = PGCD(n, d) * Math.sign(d); return { n: n / g, d: d / g }; };
const OP = { '+': (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d), '−': (a, b) => Q(a.n * b.d - b.n * a.d, a.d * b.d), '×': (a, b) => Q(a.n * b.n, a.d * b.d), ':': (a, b) => Q(a.n * b.d, a.d * b.n) }, FORT = '×:';
/** Les morceaux d'un calcul : nombres, signes, parenthèses. « 1 200 » est un seul nombre (espace insécable ou fine). */
export const morceaux = (t) => { const L = t.replace(/(\d)[\u00a0\u202f](?=\d)/g, '$1').match(/\d+|[+−×:()]/g); if (L.join('') !== t.replace(/[\s\u00a0\u202f]/g, '')) throw new Error('calcul mal écrit : ' + t); return L; };
/** Un groupe : { v: [nombre | groupe, …], o: [[signe, rang du signe dans la page], …] } */
const groupe = (L) => { let i = 0, rang = 0; const lit = () => { const G = { v: [], o: [] }; for (;;) { const m = L[i++]; if (m === '(') G.v.push(lit()); else if (/^\d+$/.test(m)) G.v.push(Q(+m)); else throw new Error('un nombre attendu, pas ' + m); const s = L[i]; if (s === undefined || s === ')') { i++; return G; } G.o.push([s, rang++]); i++; } }; const G = lit(); if (i < L.length) throw new Error('parenthèse en trop'); return G; };
/** Les opérations qu'on a le droit de faire en premier : rien à calculer avant elles, ni dedans, ni à côté. Rend [[groupe, place, rang], …] : il en faut UNE seule quand une énigme demande « laquelle ? ». */
const libres = (G) => [...G.v.flatMap(v => v.v ? libres(v) : []), ...G.o.flatMap(([s, r], i) => { if (G.v[i].v || G.v[i + 1].v) return []; const g = G.o[i - 1]?.[0], d = G.o[i + 1]?.[0]; return (FORT.includes(s) ? !(g && FORT.includes(g)) : !g && !(d && FORT.includes(d))) ? [[G, i, r]] : []; })];
export const enPremier = (t) => libres(groupe(morceaux(t))).map(([, , r]) => r);
/** Le résultat juste. Une fraction rend { n, d } ; un entier rend un nombre. */
export const calcule = (t) => { const G = groupe(morceaux(t)), plat = (g) => { g.v = g.v.map(v => v.v ? (plat(v), v.v.length === 1 ? v.v[0] : v) : v); }; for (let k = 0; k < 40; k++) { plat(G); if (G.v.length === 1 && !G.v[0].v) break; const [g, i] = libres(G)[0]; g.v.splice(i, 2, OP[g.o[i][0]](g.v[i], g.v[i + 1])); g.o.splice(i, 1); } const r = G.v[0]; return r.d === 1 ? r.n : r; };
/** Ce que trouve un élève qui oublie une règle : tout de gauche à droite, puis les parenthèses oubliées. */
export const etourderies = (t) => { const L = morceaux(t).filter(m => !/[()]/.test(m)); let a = Q(+L[0]); for (let i = 1; i < L.length; i += 2) a = OP[L[i]](a, Q(+L[i + 1])); return [a.d === 1 ? a.n : a, calcule(L.join(' '))]; };
export const egaux = (a, b) => (a.n ?? a) * (b.d ?? 1) === (b.n ?? b) * (a.d ?? 1);

/** Les cases de la réponse où l'on veut : P = [[x, y], …], leur coin haut gauche. dessin(x, y, c, i) : la case à ta façon. */
export const casesEn = (K, P, cote, o = {}) => `<g class="cases">${[...K.P.reponse].map((l, i) => { const [x, y] = P[i]; return (o.dessin ? o.dessin(x, y, cote, i) : K.r(x, y, cote, cote, '#ffffff', o.rx ?? 8, K.o(4))) + K.corr(K.t(x + cote / 2, y + cote / 2 + 1, l, o.z || cote * .7, { F: o.F, w: 700, f: K.ROUGE })); }).join('')}</g>`;
/** Une forme vue de travers : rotation autour de (x, y). */
export const tourne = (a, x, y, s) => `<g transform="rotate(${n1(a)} ${n1(x)} ${n1(y)})">${s}</g>`;
/** Un signe d'opération tracé, bien gros : dans beaucoup d'écritures le « × » et le « : » sont minuscules à côté des chiffres. r : sa demi-largeur. */
export const signe = (K, x, y, o, r = 16, f = K.encre, e = r * .44) => { const t = K.o(e, '', f), k = r * .74; return o === ':' ? [-1, 1].map(d => K.ro(x, y + d * r * .58, e * .72, f, 'stroke="none"')).join('') : K.p({ '+': `M${n1(x - r)} ${n1(y)}H${n1(x + r)}M${n1(x)} ${n1(y - r)}V${n1(y + r)}`, '−': `M${n1(x - r)} ${n1(y)}H${n1(x + r)}`, '×': `M${n1(x - k)} ${n1(y - k)}L${n1(x + k)} ${n1(y + k)}M${n1(x + k)} ${n1(y - k)}L${n1(x - k)} ${n1(y + k)}` }[o], 'none', t); };

// ── Peindre. Ces quatre-là ressemblent à ceux du lot 4E ; ils sont recopiés parce que ce lot-là se dessine en même temps, et qu'un nom retiré chez lui cassait mes pages. ──
export const RIEN = 'stroke="none"';
/** Le pinceau d'une page. A… : un aplat, cerné seulement en photocopie ; F… : une forme et son contour ; T : un trait épais et cerné ; D : un détail au trait. g : le gris de la photocopie. */
export const pinceau = (K, e = 3.4) => { const nb = K.nb, t = (q = '') => nb ? K.o(e) : `${RIEN} ${q}`; return {
  A: (d, f, g = '#ffffff', q) => K.p(d, nb ? g : f, t(q)), F: (d, f, g = '#ffffff', k = e) => K.p(d, nb ? g : f, K.o(k)), Fr: (x, y, r, f, g = '#ffffff', k = e) => K.ro(x, y, r, nb ? g : f, K.o(k)), Fv: (x, y, a, b, f, g = '#ffffff', k = e) => K.ov(x, y, a, b, nb ? g : f, K.o(k)), Fq: (x, y, w, h, f, rx = 0, g = '#ffffff', k = e) => K.r(x, y, w, h, nb ? g : f, rx, K.o(k)),
  T: (d, z, f, g = '#ffffff', k = e) => K.p(d, 'none', K.o(z + 2 * k)) + K.p(d, 'none', K.o(z, '', nb ? g : f)), D: (d, z, f, g = '#111111', q = '') => K.p(d, 'none', K.o(z, q, nb ? g : f)) }; };
/** Une étoile à n branches ; k : le creux ; a : sa rotation en degrés. */
export const etoile = (x, y, r, n = 5, k = .45, a = -90) => 'M' + Array.from({ length: 2 * n }, (_, i) => { const t = a * Math.PI / 180 + i * Math.PI / n, R = i % 2 ? r * k : r; return `${n1(x + R * Math.cos(t))} ${n1(y + R * Math.sin(t))}`; }).join('L') + 'Z';
/** Des repères sans nombre ni lettre. */
export const SIGNES = { lune: 'M5 -13A14 14 0 1 0 5 13A11 11 0 1 1 5 -13Z', etoile: etoile(0, 1, 15, 5, .45), goutte: 'M0 -16C5 -7 11 -1 11 5A11 11 0 0 1 -11 5C-11 -1 -5 -7 0 -16Z', coeur: 'M0 13C-20 -1 -13 -14 -5 -12Q-1 -11 0 -6Q1 -11 5 -12C13 -14 20 -1 0 13Z', losange: 'M0 -16L11 0L0 16L-11 0Z', trefle: 'M-7 -9a7.5 7.5 0 1 1 14 0a7.5 7.5 0 1 1 -3 13l3 11h-14l3 -11a7.5 7.5 0 1 1 -3 -13Z' };
/** Un calcul centré sur (x, y), ses signes tracés (signe) et non écrits. o : { F, w, f, c: largeur d'un chiffre (.6 du corps), s: demi-largeur d'un signe, a: 'start' pour partir de x }. ecrit.large(t, z, o) : sa largeur. */
export const ecrit = (K, x, y, t, z, o = {}) => { const m = t.split(' '), w = (s) => largeur(s, z, o), L = m.reduce((a, s) => a + w(s), 0); let X = o.a === 'start' ? x : x - L / 2; return m.map(s => { const c = X + w(s) / 2; X += w(s); return /^[+−×:=]$/.test(s) ? (s === '=' ? K.p(`M${n1(c - z * .24)} ${n1(y - z * .13)}h${n1(z * .48)}M${n1(c - z * .24)} ${n1(y + z * .13)}h${n1(z * .48)}`, 'none', K.o(z * .1, '', o.f || K.encre)) : signe(K, c, y, s, z * (o.s || .235), o.f || K.encre)) : K.t(c, y + (o.dy || 1), s, z, { F: o.F, w: o.w || 700, f: o.f }); }).join(''); };
const largeur = (s, z, o) => /^[+−×:=]$/.test(s) ? z * (o.e ?? .98) : [...s].reduce((a, c) => a + (/[()]/.test(c) ? .4 : /\s/.test(c) ? .22 : o.c || .6), 0) * z;
ecrit.large = (t, z, o = {}) => t.split(' ').reduce((a, s) => a + largeur(s, z, o), 0);

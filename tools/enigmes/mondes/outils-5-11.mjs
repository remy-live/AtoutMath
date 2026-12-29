// LES OUTILS DU CHAPITRE 11 du livre de cinquième, « Les parallélogrammes » (pages 101 à 110) : poser un quadrilatère, le coder, et relire CE QUE DIT LE CODAGE (jamais ce que l'œil croit voir). Le décor reste dans chaque page.
import { n1, suite } from './kit.mjs'; import { angle, chevrons, egal, mesure } from './maths.mjs';
export { boucle, boules, caillou, doux, oval, rect } from './outils-2F.mjs'; export { etoile, semis } from './outils-3D.mjs'; export { angle, chevrons, egal, mesure };
const RAD = Math.PI / 180;
export const RIEN = 'stroke="none"', dist = (A, B) => Math.hypot(A[0] - B[0], A[1] - B[1]), milieu = (A, B, k = .5) => [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k];
/** Un tour de a degrés autour de O, dans le sens des aiguilles d'une montre à l'écran. */
export const tourne = (P, a, O = [0, 0]) => { const c = Math.cos(a * RAD), s = Math.sin(a * RAD), x = P[0] - O[0], y = P[1] - O[1]; return [O[0] + x * c - y * s, O[1] + x * s + y * c]; };
/** Le point à la distance l de O, dans la direction a (0 : la droite, 90 : le bas). */
export const vers = (O, a, l) => [O[0] + l * Math.cos(a * RAD), O[1] + l * Math.sin(a * RAD)];
export const trace = (Q, ferme = true) => 'M' + Q.map(q => n1(q[0]) + ' ' + n1(q[1])).join('L') + (ferme ? 'Z' : '');
export const centre = (Q, x = 0, y = 0) => { const X = Q.map(q => q[0]), Y = Q.map(q => q[1]), cx = (Math.min(...X) + Math.max(...X)) / 2, cy = (Math.min(...Y) + Math.max(...Y)) / 2; return Q.map(([a, b]) => [a - cx + x, b - cy + y]); };
export const plus = (Q, x, y, k = 1) => Q.map(([a, b]) => [a * k + x, b * k + y]);
/** Un parallélogramme : côtés a et b, angle t au premier sommet (en bas à gauche), le tout tourné de r. Rend [A, B, C, D], centré. */
export const para = (a, b, t = 90, r = 0) => centre([[0, 0], [a, 0], [a + b * Math.cos(t * RAD), -b * Math.sin(t * RAD)], [b * Math.cos(t * RAD), -b * Math.sin(t * RAD)]].map(p => tourne(p, r)));
/** Un quadrilatère donné par ses diagonales : OA, OB, OC, OD, l'angle t entre [OA) et [OB), le tout tourné de r. O reste en (0, 0). */
export const parDiagonales = (oa, ob, oc, od, t = 90, r = 0) => [vers([0, 0], r, oa), vers([0, 0], r + t, ob), vers([0, 0], r + 180, oc), vers([0, 0], r + 180 + t, od)];
/** Où deux droites (AB) et (CD) se coupent. */
export const croise = (A, B, C, D) => { const d = (B[0] - A[0]) * (D[1] - C[1]) - (B[1] - A[1]) * (D[0] - C[0]), t = ((C[0] - A[0]) * (D[1] - C[1]) - (C[1] - A[1]) * (D[0] - C[0])) / d; return milieu(A, B, t); };

// ── LE CODAGE D'UN QUADRILATÈRE Q = [A, B, C, D]. Un code : { cotes: [n, n, n, n] petits traits sur [AB], [BC], [CD], [DA] ; chev: [n, n, n, n] chevrons ; droits: [rangs] ; ang: { rang: degrés } ; long: { rang du côté: nombre } ;
//    diag: { n: [n, n, n, n] petits traits sur [OA], [OB], [OC], [OD] ; perp: vrai si l'angle droit est codé au centre } }
const O0 = [0, 0, 0, 0];
/** Ce que le codage PROUVE, et rien d'autre : { para, rect, los, carre, pasRect, pasLos } — vrai, ou non prouvé. */
export const prouve = ({ cotes = O0, chev = O0, droits = [], ang = {}, long = {}, diag = null }) => {
  const eg = (i, j) => (cotes[i] && cotes[i] === cotes[j]) || (long[i] !== undefined && long[i] === long[j]), pa = (i, j) => chev[i] && chev[i] === chev[j], d = diag ? diag.n || O0 : O0, mil = d[0] && d[0] === d[2] && d[1] && d[1] === d[3];
  const p = !!((eg(0, 2) && eg(1, 3)) || (pa(0, 2) && pa(1, 3)) || (pa(0, 2) && eg(0, 2)) || (pa(1, 3) && eg(1, 3)) || droits.length > 2 || mil), cons = [0, 1, 2, 3].some(i => eg(i, (i + 1) % 4)), quatre = eg(0, 1) && eg(1, 2) && eg(2, 3);
  const rect = droits.length > 2 || (p && (droits.length > 0 || (mil && d[0] === d[1]))), los = !!(quatre || (p && (cons || (diag && diag.perp))));
  return { para: p || rect || los, rect: !!rect, los, carre: !!(rect && los), pasRect: Object.values(ang).some(a => a !== 90), pasLos: [0, 1, 2, 3].some(i => long[i] !== undefined && long[(i + 1) % 4] !== undefined && long[i] !== long[(i + 1) % 4]) }; };
/** Le dessin dit-il la même chose que son codage ? Même code, même longueur ; code différent, longueur franchement différente ; angle droit codé, 90° ; angle non codé, loin de 90° quand il le faut (o.libre : on ne le demande pas). */
export const honnete = (Q, code, nom = '') => { const { cotes = O0, chev = O0, droits = [], ang = {}, long = {}, diag = null } = code, L = suite(4, i => dist(Q[i], Q[(i + 1) % 4])), non = (s) => { throw new Error(`figure ${nom} : ${s}`); };
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) { const q = Math.abs(L[i] / L[j] - 1); if (cotes[i] && cotes[j] && (cotes[i] === cotes[j] ? q > .006 : q < .06)) non(`côtés ${i} et ${j}, ${n1(L[i])} et ${n1(L[j])}`); if (long[i] !== undefined && long[j] !== undefined && Math.abs(L[i] / L[j] - long[i] / long[j]) > .03) non(`longueurs ${long[i]} et ${long[j]} pour ${n1(L[i])} et ${n1(L[j])}`);
    if (chev[i] && chev[j]) { const u = Math.atan2(Q[(i + 1) % 4][1] - Q[i][1], Q[(i + 1) % 4][0] - Q[i][0]), v = Math.atan2(Q[(j + 1) % 4][1] - Q[j][1], Q[(j + 1) % 4][0] - Q[j][0]), k = Math.abs(Math.sin(u - v)); if (chev[i] === chev[j] ? k > .01 : k < .1) non(`parallèles ${i} et ${j}`); } }
  for (let i = 0; i < 4; i++) { const a = mesure(Q[(i + 3) % 4], Q[i], Q[(i + 1) % 4]); if (droits.includes(i) && Math.abs(a - 90) > .3) non(`angle ${i} : ${n1(a)}`); if (ang[i] !== undefined && Math.abs(a - ang[i]) > .3) non(`angle ${i} : ${n1(a)} pour ${ang[i]}`); }
  if (diag) { const O = croise(Q[0], Q[2], Q[1], Q[3]), D = Q.map(q => dist(O, q)), n = diag.n || O0; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) if (n[i] && n[j]) { const q = Math.abs(D[i] / D[j] - 1); if (n[i] === n[j] ? q > .006 : q < .1) non(`demi-diagonales ${i} et ${j} : ${n1(D[i])} et ${n1(D[j])}`); } const a = mesure(Q[0], O, Q[1]); if (diag.perp ? Math.abs(a - 90) > .3 : Math.abs(a - 90) < 12) non('diagonales : ' + n1(a)); } return true; };
/** Dessine le codage des côtés et des angles. o : { e, h: demi-longueur des petits traits, pas, r: taille de l'angle droit, f } */
export const code = (K, Q, { cotes = O0, chev = O0, droits = [] }, o = {}) => suite(4, i => { const A = Q[i], B = Q[(i + 1) % 4]; return (cotes[i] ? egal(K, A, B, cotes[i], { e: o.e || 4.5, h: o.h || 13, pas: o.pas || 12, f: o.f }) : '') + (chev[i] ? chevrons(K, ...(i > 1 ? [B, A] : [A, B]), chev[i], { e: o.e || 4.5, h: o.hc || 12, k: o.k || .5, f: o.f }) : ''); }).join('') + droits.map(i => angle(K, Q[(i + 3) % 4], Q[i], Q[(i + 1) % 4], { droit: true, r: o.r || 44, e: o.e || 4.5, f: o.f })).join('');
/** Où poser un texte de w × h dans l'angle ASB pour qu'il ne touche aucun des deux côtés (marge m). */
export const dansAngle = (A, S, B, w, h, m = 6) => { const u = vers([0, 0], Math.atan2(A[1] - S[1], A[0] - S[0]) / RAD, 1), v = vers([0, 0], Math.atan2(B[1] - S[1], B[0] - S[0]) / RAD, 1), l = Math.hypot(u[0] + v[0], u[1] + v[1]) || 1, b = [(u[0] + v[0]) / l, (u[1] + v[1]) / l], loin = (d, p) => { const [x, y] = [p[0] - S[0], p[1] - S[1]], s = Math.sign(d[0] * b[1] - d[1] * b[0]); return s * (d[0] * y - d[1] * x); }; for (let d = 12; d < 900; d += 2) { const c = [S[0] + b[0] * d, S[1] + b[1] * d], K = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [c[0] + i * w / 2, c[1] + j * h / 2]); if (K.every(k => loin(u, k) > m && loin(v, k) > m)) return c; } return S; };
/** La mesure écrite dans son angle, avec son arc. */
export const marqueAngle = (K, A, S, B, t, o = {}) => { const z = o.z || 38, w = String(t).length * z * (o.kw || .56), p = dansAngle(A, S, B, w, z * .78, o.m ?? 5); return (o.arc === false ? '' : angle(K, A, S, B, { r: o.r || 50, e: o.e || 4, f: o.f, plein: o.plein, n: o.n })) + K.t(p[0], p[1], t, z, { F: o.F, w: o.w || 700, f: o.ft, halo: o.halo, he: o.he }); };
/** Un point posé le long de [AB], à la proportion k, décalé de d du côté opposé à C (vers le dehors de la figure). */
export const dehors = (A, B, C, d, k = .5) => { const m = milieu(A, B, k), l = dist(A, B), u = [-(B[1] - A[1]) / l, (B[0] - A[0]) / l], s = (C[0] - m[0]) * u[0] + (C[1] - m[1]) * u[1] > 0 ? -1 : 1; return [m[0] + s * u[0] * d, m[1] + s * u[1] * d]; };
/** Le crayon d'une page. A… : un aplat, qui ne prend un contour qu'en photocopie ; F… : la forme et son contour, toujours ; T : un trait épais et cerné (un bras, un tuyau) ; D : un détail au trait ; O : rien sur la photocopie. g : le gris de la photocopie. */
export const crayon = (K, e = 3.6) => { const nb = K.nb, t = (q = '') => nb ? K.o(e) : `${RIEN} ${q}`; return {
  A: (d, f, g = '#ffffff', q) => K.p(d, nb ? g : f, t(q)), Ar: (x, y, r, f, g = '#ffffff', q) => K.ro(x, y, r, nb ? g : f, t(q)), Av: (x, y, a, b, f, g = '#ffffff', q) => K.ov(x, y, a, b, nb ? g : f, t(q)), Aq: (x, y, w, h, f, rx = 0, g = '#ffffff', q) => K.r(x, y, w, h, nb ? g : f, rx, t(q)),
  F: (d, f, g = '#ffffff', k = e) => K.p(d, nb ? g : f, K.o(k)), Fr: (x, y, r, f, g = '#ffffff', k = e) => K.ro(x, y, r, nb ? g : f, K.o(k)), Fv: (x, y, a, b, f, g = '#ffffff', k = e) => K.ov(x, y, a, b, nb ? g : f, K.o(k)), Fq: (x, y, w, h, f, rx = 0, g = '#ffffff', k = e) => K.r(x, y, w, h, nb ? g : f, rx, K.o(k)),
  T: (d, z, f, g = '#ffffff', k = e) => K.p(d, 'none', K.o(z + 2 * k)) + K.p(d, 'none', K.o(z, '', nb ? g : f)), D: (d, z, f, g = '#111111', q = '') => K.p(d, 'none', K.o(z, q, nb ? g : f)), O: (d, f, q = '') => nb ? '' : K.p(d, f, `${RIEN} ${q}`),
  /** Un œil : le blanc, la prunelle qui regarde vers (u, v), l'éclat. */
  oeil: (x, y, r, u = 0, v = 0, f = K.encre) => K.ro(x, y, r, '#ffffff', K.o(3)) + K.ro(x + u * r * .34, y + v * r * .34, r * .58, f, RIEN) + K.ro(x + u * r * .34 + r * .2, y + v * r * .34 - r * .22, r * .2, '#ffffff', RIEN) }; };

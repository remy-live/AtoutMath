// LES OUTILS DU CHAPITRE 15 DU LIVRE DE QUATRIÈME, « Les translations » (pages 141 à 150) : faire glisser une figure, prouver que l'image est exactement la figure glissée, le quadrillage, les flèches, et ce que plusieurs pages écrivent.
// PAS LE MOT « VECTEUR » : une translation se dit « qui transforme A en B », ou « 4 carreaux à droite, 2 vers le haut ». Sur la page, y descend : [4, 2] en carreaux veut dire 4 à droite et 2 VERS LE HAUT, et seul ce fichier fait la conversion.
import { n1 } from './kit.mjs';
export { alea, lum, melange, mele, n1, suite } from './kit.mjs'; export { angle, egal, mesure } from './maths.mjs';
export { boucle, boules, caillou, casesA, courbe, crayon, doux, etoile, oval, part, rect, RIEN, semis, vers } from './outils-5-16.mjs'; export { ombre, signes, titre } from './outils-6-10.mjs';
/** Une chose vraie, ou la page est fausse et le dit. */
export const exige = (v, quoi) => { if (!v) throw new Error('faux : ' + quoi); return v; };
/** Le seul élément de L qui vérifie f ; sinon, l'énigme est fausse. */
export const seul = (L, f, quoi = 'réponse') => { const R = L.filter(f); if (R.length !== 1) throw new Error(`${quoi} : ${R.length} possibles`); return R[0]; };
/** Glisser un point, ou une figure (liste de points), de [dx, dy]. */
export const glisse = (P, [dx, dy]) => typeof P[0] === 'number' ? [P[0] + dx, P[1] + dy] : P.map(p => glisse(p, [dx, dy]));
/** Le glissement qui transforme A en B ; l'opposé ; la somme de deux glissements. */
export const de = (A, B) => [B[0] - A[0], B[1] - A[1]], oppose = ([x, y]) => [-x, -y], suivi = ([a, b], [x, y]) => [a + x, b + y];
export const pareil = (A, B, e = 1e-6) => Math.abs(A[0] - B[0]) < e && Math.abs(A[1] - B[1]) < e;
/** Le demi-tour autour de O. */
export const demi = (P, O) => [2 * O[0] - P[0], 2 * O[1] - P[1]];
/** Q est-elle l'image de P par une translation ? Rend le glissement, ou null. */
export const estGlissee = (P, Q) => { if (P.length !== Q.length) return null; const v = de(P[0], Q[0]); return P.every((p, i) => pareil(glisse(p, v), Q[i])) ? v : null; };
export const dist = (A, B) => Math.hypot(A[0] - B[0], A[1] - B[1]);
export const mil = (A, B, k = .5) => [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k];
export const chemin = (P, z = 'Z') => 'M' + P.map(p => p.map(n1).join(' ')).join('L') + z;
/** La distance du point P à la droite (AB). */
export const ecart = (P, A, B) => Math.abs((B[0] - A[0]) * (A[1] - P[1]) - (A[0] - P[0]) * (B[1] - A[1])) / dist(A, B);
/** Un quadrillage régulier de nx sur ny carreaux de côté c, coin haut gauche en (x, y). o : { f, e, bord } */
export const quadrille = (K, x, y, c, nx, ny, o = {}) => { let d = ''; for (let i = 0; i <= nx; i++) d += `M${n1(x + i * c)} ${n1(y)}v${n1(ny * c)}`; for (let j = 0; j <= ny; j++) d += `M${n1(x)} ${n1(y + j * c)}h${n1(nx * c)}`; return K.p(d, 'none', K.o(o.e || 2, '', o.f || K.encre)) + (o.bord ? K.r(x, y, nx * c, ny * c, 'none', 0, K.o(o.bord)) : ''); };
/** Une flèche droite de A à B, pointe pleine, EXACTEMENT de A à B (la pointe touche B). o : { e, f, q: la pointe, cerne: une couleur autour, ce, tirets, pied: un point au départ } */
export const fleche = (K, A, B, o = {}) => { const e = o.e || 7, q = o.q || e * 3.6, f = o.f || K.encre, l = dist(A, B), u = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], n = [-u[1], u[0]], b = [B[0] - u[0] * q, B[1] - u[1] * q], tige = `M${A.map(n1).join(' ')}L${b.map((v, i) => n1(v + u[i] * q * .25)).join(' ')}`, tete = chemin([B, [b[0] + n[0] * q * .5, b[1] + n[1] * q * .5], [b[0] - n[0] * q * .5, b[1] - n[1] * q * .5]]);
  const pied = (r, g) => o.pied ? K.ro(...A, r, g, 'stroke="none"') : ''; return (o.cerne ? K.p(tige, 'none', K.o(e + (o.ce || 8), '', o.cerne)) + K.p(tete, o.cerne, K.o(o.ce || 8, '', o.cerne)) + pied(o.pied + (o.ce || 8) / 2, o.cerne) : '') + K.p(tige, 'none', K.o(e, o.tirets ? `stroke-dasharray="${o.tirets}"` : '', f)) + K.p(tete, f, K.o(1.6, '', f)) + pied(o.pied, f); };
/** Une pastille : un rond et sa lettre (ou son numéro). o : { f: fond, t: encre, F, z, e, w, dy, lisere: la lettre est haute pour son rond, on la cerne du fond } ; noir sur blanc en photocopie. */
export const pastille = (K, x, y, s, r = 30, o = {}) => K.ro(x, y, r, K.nb ? '#ffffff' : o.f || '#ffffff', K.o(o.e || 3.8)) + K.t(x, y + (o.dy ?? r * .05), s, o.z || r * 1.36, { F: o.F, w: o.w || 700, f: K.nb ? '#111111' : o.t, ...(o.lisere ? { halo: K.nb ? '#ffffff' : o.f || '#ffffff', he: 1 } : {}) });
/** Une petite croix de géomètre, et le nom du point à côté. */
export const croix = (K, x, y, r = 11, o = {}) => K.p(`M${n1(x - r)} ${n1(y - r)}L${n1(x + r)} ${n1(y + r)}M${n1(x - r)} ${n1(y + r)}L${n1(x + r)} ${n1(y - r)}`, 'none', K.o(o.e || 5, '', o.f || K.encre));
/** Ce qu'on entoure à la solution : un lisere blanc, puis la couleur du corrigé, sur le tracé d. */
export const cerne = (K, d, e = 7) => K.corr(K.p(d, 'none', K.o(e + 7, '', '#ffffff')) + K.p(d, 'none', K.o(e, '', K.nb ? '#555555' : K.ROUGE)));
export const rond = (x, y, r) => `M${n1(x - r)} ${n1(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
/** Un mot du corrigé, lisible sur tout fond. */
export const dit = (K, x, y, s, z = 38, o = {}) => K.corr(K.t(x, y, s, z, { w: 800, f: K.ROUGE, halo: '#ffffff', he: z * .32, ...o }));
// ── Une pièce qui pave par translation : deux arêtes dessinées à la main, leurs deux copies glissées. Le bord d'une pièce est EXACTEMENT celui de sa voisine, ce sont les mêmes nombres. ──
/** Une arête : des suites de points, douces à l'intérieur, à angle vif de l'une à l'autre. Rend des segments cubiques [a, c1, c2, b]. */
export const arete = (runs) => runs.flatMap(P => P.length === 2 ? [[P[0], mil(P[0], P[1], 1 / 3), mil(P[0], P[1], 2 / 3), P[1]]] : P.slice(1).map((c, i) => { const b = P[i], a = P[i - 1] || b, e = P[i + 2] || c; return [b, [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6], c]; }));
/** Le tour d'une pièce : l'arête du bas (de O à U), celle de gauche glissée de U, celle du bas glissée de V, à l'envers, et celle de gauche, à l'envers. */
export const piece = (bas, gauche, U, V) => { const g = (S, v) => S.map(s => s.map(p => glisse(p, v))), r = (S) => [...S].reverse().map(s => [...s].reverse()), S = [...bas, ...g(gauche, U), ...r(g(bas, V)), ...r(gauche)]; S.forEach((s, i) => exige(pareil(s[3], S[(i + 1) % S.length][0], .01), 'le bord se referme')); return `M${S[0][0].map(n1).join(' ')}` + S.map(([, a, b, c]) => `C${[...a, ...b, ...c].map(n1).join(' ')}`).join('') + 'Z'; };

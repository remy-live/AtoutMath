// LA RECETTE DU TROLL — six recettes, chacune faite de deux ou trois louches ; la contenance est écrite dans chaque louche. On additionne, et l'on cherche le bol qui porte le total.
// Les pièges, tous sur la table : ajouter les hauts et les bas (un demi plus un quart ne fait pas deux sixièmes : ce serait moins que la première louche) ; oublier que deux huitièmes font un quart.
// Unicité : verifier() fait les six sommes en fractions exactes et exige un seul bol de cette valeur parmi les dix DESSINÉS. Les totaux faux ne donnent aucun mot (essayés au dictionnaire).
import { compare, crayon, exige, frac, pareil, pastille, plus, RIEN, seul, suite, titre } from '../outils-6-08.mjs';
const RECETTES = [[[1, 2], [1, 4]], [[1, 4], [1, 8]], [[3, 8], [1, 4]], [[1, 2], [1, 4], [1, 8]], [[1, 8], [1, 8]], [[1, 8], [1, 2], [1, 8]]];
const BOLS = [[2, 6, 'U'], [5, 8, 'C'], [1, 4, 'E'], [2, 12, 'L'], [3, 8, 'O'], [7, 8, 'H'], [1, 2, 'T'], [3, 4, 'R'], [2, 16, 'B'], [3, 14, 'I']];
const bol = (r) => { const t = plus(...r), b = seul(BOLS, f => pareil(f, t), 'le bol'); r.forEach(f => exige(compare(b, f) > 0, 'un total plus petit qu’une louche')); return b; };
const XR = (i) => 525 + (i % 3 - 1) * 312, YR = (i) => 562 + Math.floor(i / 3) * 196, XB = (i) => 525 + (i % 5 - 2) * 184, YB = (i) => 964 + Math.floor(i / 5) * 160;
export default { nom: 'La recette du troll', reponse: 'ROCHER', dur: 2, maths: ['additionner des fractions'], mecanisme: 'des louches à verser', monde: 'la cuisine d’un troll pâtissier très soigneux, sa toque et ses louches géantes', source: '6e, chapitre 8',
  police: 'fredoka', polices: ['henny-penny'], C: { encre: '#3b1f17', menthe: '#c4ecd9', menthe2: '#9ddac0', choco: '#7a4430', choco2: '#5a2f20', fram: '#ef5a83', fram2: '#f9b5c6', creme: '#fff8ec', troll: '#8fb35a', troll2: '#6d9140', metal: '#dfe9ee', corr: '#1d4fc0' },
  NB: { menthe: '#ffffff', menthe2: '#ffffff', choco: '#ffffff', choco2: '#8a8a8a', fram: '#d0d0d0', fram2: '#e9e9e9', creme: '#ffffff', troll: '#ffffff', troll2: '#d9d9d9', metal: '#ffffff' },
  consigne: 'Additionne les louches de chaque recette, en litres. Quel bol porte ce total ? Écris sa lettre.', pouce: 'En huitièmes, combien font un demi ? Et un quart ?',
  verifier: () => RECETTES.map(r => bol(r)[2]).join(''),
  marque: (K, i) => K.ro(0, 0, 25, K.nb ? '#ffffff' : K.c('fram2'), K.o(3.6)) + K.t(0, 1, i + 1, 38, { w: 700 }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, G = 'henny-penny', P = crayon(K, 4), { A, F, Fr, Fv, Fq, T, D, O, C } = P, n1 = K.n1;
    // ── La cuisine : un papier peint à petits gâteaux, une étagère de bocaux douteux. ──
    let s = K.fond(nb ? '#fff' : c('menthe')) + C(K.r(-30, -30, 1110, 900, K.motif('pp', 120, 120, '<path d="M22 40h26l-5 20h-16zM20 38q-6 -14 6 -14q2 -12 12 -10q12 -2 12 10q8 4 0 14zM82 100h26l-5 20h-16zM80 98q-6 -14 6 -14q2 -12 12 -10q12 -2 12 10q8 4 0 14z" fill="#aee0c8"/>'), 0, RIEN));
    s += titre(K, 70, 112, 'La recette', 80, { F: G, a: 'start', f: c('fram'), bord: c('creme'), be: 16, ombre: '#3b1f17', dx: 5, dy: 8 }) + titre(K, 70, 200, 'du troll', 80, { F: G, a: 'start', f: c('fram'), bord: c('creme'), be: 16, ombre: '#3b1f17', dx: 5, dy: 8 });
    s += K.ro(454, 194, 36, nb ? '#fff' : c('creme'), K.o(4)) + K.t(454, 196, K.n, 42, { w: 700 }) + K.points(520, 194, { pas: 46, signe: (x, y, p) => K.p(`M${x - 11} ${y + 1}H${x + 11}L${x + 7} ${y + 19}H${x - 7}Z`, '#ffffff', K.o(2.8)) + K.p(`M${x - 14} ${y + 2}C${x - 22} ${y - 10} ${x - 10} ${y - 20} ${x} ${y - 20}S${x + 22} ${y - 10} ${x + 14} ${y + 2}Z`, p ? (nb ? '#111' : c('fram')) : '#fff', K.o(2.8)) });
    s += K.g(836, 446, troll(K, P));
    s += K.consigne(70, 240, 580, 202, { z: 42, w: 500, lh: 1.16, v: 'center' });
    // ── Le plan de travail et les six recettes. ──
    s += A('M-40 440H1090V880H-40Z', c('choco'), '#ffffff') + C(suite(4, i => K.p(`M-40 ${540 + i * 100}H1090`, 'none', K.o(4, 'opacity=".6"', '#5a2f20'))).join('')) + D('M-40 442H1090', 6);
    s += RECETTES.map((r, i) => { const x = XR(i), y = YR(i), n = r.length; let g = Fq(-146, -90, 292, 178, c('creme'), 16) + C(K.p('M-132 -76H132V74H-132Z', 'none', K.o(3, 'stroke-dasharray="4 9"', '#f9b5c6'))) + K.g(-136, -90, this.marque(K, i));
      const R = r.map(([a, b]) => { const v = 8 * a / b; return n === 2 ? 38 + 3 * v : 34 + 1.4 * v; }), e = n === 2 ? 46 : 19, l = 2 * R.reduce((a, b) => a + b) + e * (n - 1); let u = -l / 2 + (n === 3 ? 3 : 0); g += r.map((f, j) => { const X = u + R[j]; u += 2 * R[j] + e; return K.g(X, -20, louche(K, P, f, R[j])) + (j < n - 1 ? K.p(`M${n1(u - e / 2 - e * .32)} -20h${n1(e * .64)}M${n1(u - e / 2)} ${n1(-20 - e * .32)}v${n1(e * .64)}`, 'none', K.o(6)) : ''); }).join('');
      return K.g(x, y, g); }).join('');
    // ── Dix bols sur leur nappe. ──
    s += A('M-40 870H1090V1246H-40Z', c('fram2'), '#ffffff') + C(suite(12, i => K.p(`M${-30 + i * 100} 886V1236`, 'none', K.o(20, 'opacity=".35"', '#fff8ec'))).join('')) + D('M-40 870H1090', 6);
    s += BOLS.map((b, i) => { const x = XB(i), y = YB(i), bon = RECETTES.map((r, k) => bol(r) === b ? k + 1 : 0).filter(Boolean); return K.g(x, y, C(K.ov(0, 66, 66, 10, '#e48ea5', RIEN)) + F('M-30 58H30L24 70H-24Z', c('metal'), '#d9d9d9') + F('M-78 -48C-76 24 -44 62 0 62S76 24 78 -48Z', '#ffffff') + O('M52 -42C52 6 36 40 8 56C50 52 70 14 72 -42Z', '#dfe9ee') + Fq(-84, -58, 168, 17, c('fram'), 8) + frac(K, -14, 7, b[0], b[1], 40, { w: 700 }) + (bon.length ? K.corr(K.p('M-90 -64H90V-34C86 34 50 72 0 72S-86 34 -90 -34Z', 'none', K.o(7, '', nb ? '#555' : K.ROUGE)) + bon.map((k, j) => K.ro(-62 + j * 56, -64, 23, '#fff', K.o(4, '', nb ? '#555' : K.ROUGE)) + K.t(-62 + j * 56, -63, k, 36, { w: 700, f: K.ROUGE })).join('')) : '') + pastille(K, 58, 38, b[2], 31, { w: 700, fond: c('creme'), z: 46 })); }).join('');
    s += A('M-40 1246H1090V1640H-40Z', c('menthe2'), '#ffffff') + D('M-40 1246H1090', 5);
    s += K.cases(1340, { cote: 116, jeu: 38, z: 88, marque: 44, dessin: (x, y, k) => K.r(x, y, k, k, '#fff', 20, K.o(7, '', nb ? '#111' : c('choco2'))) });
    return s + C(K.grain(.05, '#3b1f17')) + K.pied({ z: 21, w: 500 }); },
  etapes: ['On met tout en huitièmes. Un demi, c’est 4 huitièmes ; un quart, c’est 2 huitièmes.', '1 : 4 + 2 = 6 huitièmes, ou trois quarts, R. 2 : 2 + 1 = 3 huitièmes, O. 3 : 3 + 2 = 5 huitièmes, C.', '4 : 4 + 2 + 1 = 7 huitièmes, H. 5 : 1 + 1 = 2 huitièmes, ou un quart, E. 6 : 1 + 4 + 1 = 6 huitièmes, R encore.', 'Le gâteau préféré du troll : le ROCHER. Un vrai.'] };
/** Une louche vue de dessus, le creux en (0, 0), de rayon r ; sa contenance est écrite dedans. */
function louche(K, P, [a, b], r) { const { F, Fr, T, D } = P, w = K.c('metal'); return T(`M0 ${r}V${r + 6}M0 ${r + 6}L0 84`, 11, w, '#ffffff', 3.6) + K.ov(0, 0, r, r + 10, K.nb ? '#ffffff' : w, K.o(4)) + K.ov(0, 0, r - 6, r + 4, '#ffffff', K.nb ? K.o(2, '', '#aaa') : RIEN) + frac(K, 0, 0, a, b, 36, { w: 600 }); }
/** Le troll, le bas du tablier en (0, 0) : la toque, le gros nez, un fouet, une étoile en sucre. */
function troll(K, P) { const nb = K.nb, c = K.c, { F, Fr, Fv, Fq, T, D, O } = P, v = c('troll'), v2 = c('troll2'), E = K.encre;
  let s = F('M-122 0C-134 -84 -92 -130 0 -130S134 -84 122 0Z', v) + F('M-62 0L-54 -96Q0 -74 54 -96L62 0Z', '#ffffff') + D('M-54 -96L-76 -122M54 -96L76 -122', 9) + D('M-54 -96L-76 -122M54 -96L76 -122', 3.4, '#ffffff', '#ffffff') + F('M-26 -44H26V-14Q0 0 -26 -14Z', c('fram'), '#d0d0d0', 3.4);
  // Les oreilles, la tête large, la mâchoire en avant.
  s += [-1, 1].map(k => K.g(0, 0, F('M84 -206C112 -248 156 -252 164 -236C158 -210 128 -180 88 -178Z', v) + F('M94 -204C116 -228 138 -234 146 -230C138 -212 118 -194 94 -192Z', c('fram2'), '#e9e9e9', 3), 1, 0, k)).join('') + F('M-92 -196C-100 -286 100 -286 92 -196C112 -150 74 -104 0 -104S-112 -150 -92 -196Z', v);
  s += O('M-70 -140a16 12 0 1 0 32 0a16 12 0 1 0 -32 0ZM38 -140a16 12 0 1 0 32 0a16 12 0 1 0 -32 0Z', '#ef5a83', 'opacity=".45"');
  s += P.oeil(-38, -204, 19, .5, .5) + P.oeil(38, -204, 19, -.5, .5) + D('M-64 -238Q-40 -250 -20 -234M64 -238Q40 -250 20 -234', 8, v2, '#111111');
  s += F('M-52 -134Q0 -108 52 -134Q48 -112 0 -112T-52 -134Z', E, '#444444', 3.4) + F('M-34 -126L-28 -152L-18 -122ZM34 -126L28 -152L18 -122Z', '#ffffff', '#ffffff', 3.4) + F('M-14 -200C-36 -190 -42 -152 0 -150S36 -190 14 -200Q0 -206 -14 -200Z', v2, '#e6e6e6') + D('M-16 -164q4 -6 8 0M8 -164q4 -6 8 0', 3);
  // Trois poils, la toque.
  s += D('M-8 -112q-4 12 -12 14M0 -110v16M8 -112q4 12 12 14', 3.4) + F('M-66 -258L-72 -300C-116 -312 -104 -372 -62 -364C-46 -408 34 -410 50 -368C94 -380 112 -320 72 -300L66 -258Q0 -240 -66 -258Z', '#ffffff') + D('M-70 -290Q0 -272 70 -290M-30 -330q6 20 0 38M28 -334q-6 20 0 40', 3.4) + (nb ? '' : K.p('M-60 -262L-66 -288', 'none', K.o(5, '', '#dfe9ee')));
  // Les mains : à gauche le fouet, à droite une étoile en sucre, prise du bout des doigts.
  s += T('M-104 -74C-136 -78 -146 -98 -142 -122', 28, v) + T('M104 -74C136 -78 146 -98 142 -122', 28, v);
  s += K.g(-142, -150, T('M0 24V-6', 9, c('fram'), '#d0d0d0') + D('M0 -6C-34 -30 -26 -86 0 -92C26 -86 34 -30 0 -6M0 -6C-14 -34 -12 -78 0 -92C12 -78 14 -34 0 -6', 3.6), 1, -10) + K.g(142, -158, F('M0 -26L8 -8L27 -6L13 7L17 26L0 16L-17 26L-13 7L-27 -6L-8 -8Z', '#ffd24d', '#ffffff'), 1, 12);
  return s + [-1, 1].map(k => K.g(k * 142, -124, F('M-22 12C-28 -10 -14 -20 0 -20S28 -10 22 12Q0 26 -22 12Z', v) + D('M-8 -18V-4M6 -18V-4', 3))).join(''); }

// LE COMPAS FIDÈLE — un jardin zen, six fourmis sauteuses. Le saut de chacune est DESSINÉ à gauche, en travers ; à droite, sa demi-droite et des lettres. L'élève prend le saut au compas et le reporte trois fois depuis le départ : la lettre d'arrivée.
// Les pièges : ne faire que deux sauts en comptant le départ (D R T C R L), en faire quatre, ou juger à l'œil : le saut est penché, exprès.
// Unicité : verifier() mesure le saut DESSINÉ, le reporte trois fois, exige un cran à cet endroit exact et aucun autre à moins de 70 (6,4 mm sur la carte) : un millimètre d'erreur à chacun des trois reports ne change pas la lettre.
import { RIEN, crayon, dist, ecartement, jeton, milieu, n1, signes, suite, vers } from '../outils-6-14.mjs';
const X0 = 306, Y0 = 624, PAS = 118;
// Une fourmi : la longueur du saut, son inclinaison, ses crans [lettre, distance au départ].
const FOURMIS = [[150, 14, 'D300 T376 B450 M524 G600'], [176, -17, 'R352 L440 O528 U604'], [128, -33, 'T256 N384 S458 R532 M606'], [188, 12, 'P300 C376 T490 S564 V638'], [162, -18, 'R324 I405 A486 O560 U648'], [184, 20, 'A294 L368 O478 I552 U626']].map(([l, a, c], i) => { const m = [168, Y0 + i * PAS - 22], A = vers(m, a + 180, l / 2), B = vers(m, a, l / 2); return { A, B, y: Y0 + i * PAS, crans: c.split(' ').map(s => [s[0], X0 + +s.slice(1)]) }; });
const arrivee = ({ A, B, y, crans }) => { const x = X0 + 3 * dist(A, B), T = crans.filter(k => Math.abs(k[1] - x) < 70); if (T.length !== 1 || Math.abs(T[0][1] - x) > .5) throw new Error('trois sauts mènent à ' + n1(x) + ' : ' + T.join(' ')); return T[0][0]; };
export default { nom: 'Le compas fidèle', reponse: 'BONSAI', dur: 2, maths: ['reporter une longueur au compas'], mecanisme: 'trois fois le même écartement', monde: 'un jardin zen ratissé, ses rochers et ses fourmis sauteuses', source: '6e, chapitre 14',
  police: 'zen-maru-gothic', polices: ['shippori-mincho', 'quicksand'], C: { encre: '#26241f', sable: '#ece5d6', sable2: '#d8cdb6', roche: '#8f948f', mousse: '#8aa35f', rouge: '#c93f2c', fourmi: '#db8b4c', creme: '#fffdf7', corr: '#c4261d' },
  NB: { sable: '#ffffff', sable2: '#dddddd', roche: '#dedede', mousse: '#f0f0f0', rouge: '#ffffff', fourmi: '#8a8a8a', creme: '#ffffff' },
  consigne: 'Le trait sous chaque fourmi, c’est son saut. Reporte-le trois fois au compas, à partir du départ. Écris la lettre d’arrivée.', pouce: 'Tant qu’on n’y touche pas, l’écartement d’un compas ne change pas.',
  verifier: () => FOURMIS.map(arrivee).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, P = crayon(K, 3.6), T = 'shippori-mincho', sillon = nb ? '#d6d6d6' : '#d3c7ad';
    let s = K.fond(c('sable')) + K.grain(.05, '#7a6a48');
    // Le sable ratissé : des vagues autour du rocher, puis le sable lisse où l'on trace.
    const roc = [838, 262]; s += K.dans('haut', '<rect x="-40" y="-40" width="1130" height="404"/>', suite(22, i => K.p(`M-40 ${-22 + i * 19}H1090`, 'none', K.o(3.4, '', sillon))).join('') + suite(7, j => { const i = 6 - j; return K.ov(roc[0], roc[1] + 20, 160 + i * 19, 116 + i * 19, c('sable'), K.o(3.4, '', sillon)); }).join('')) + K.p('M-40 364H1090', 'none', K.o(3.4, '', sillon));
    // Le soleil rouge, le titre à l'encre.
    s += K.ro(208, 150, 112, nb ? '#fff' : '#d9573f', nb ? K.o(3, '', '#aaa') : RIEN);
    s += K.t(66, 117, 'Le compas', 104, { F: T, w: 800, a: 'start', halo: c('sable'), he: 9 }) + K.t(66, 216, 'fidèle', 104, { F: T, w: 800, a: 'start', halo: c('sable'), he: 9 });
    s += K.g(120, 318, K.r(-52, -36, 104, 72, nb ? '#fff' : c('rouge'), 12, K.o(4, '', nb ? '#111' : '#8f2417')) + K.t(0, 1, K.n, 46, { w: 700, f: nb ? '#111' : '#fffdf7' }));
    s += signes(K, 214, 320, 48, p => K.p('M-19 11C-22 -4 -11 -15 2 -14C15 -13 22 -2 19 9C13 15 -13 16 -19 11Z', p ? (nb ? '#111' : '#6d726d') : nb ? '#fff' : '#fffdf7', K.o(3.4)));
    // Le rocher moussu et le maître.
    s += P.F('M690 366C676 326 706 282 752 268C790 244 876 240 914 266C962 278 996 326 984 366C940 388 736 390 690 366Z', '#8f948f', '#dedede', 4.4) + P.O('M906 262C958 276 994 326 984 366C954 380 914 383 880 382C932 350 938 304 906 262Z', '#757b77') + P.F('M752 268C790 244 876 240 914 266C908 288 890 278 872 288C854 300 842 282 824 288C804 296 788 284 768 290C756 288 750 280 752 268Z', '#8aa35f', '#f0f0f0', 3.4) + P.F('M626 384C614 356 638 336 664 340C694 342 702 368 690 384Z', '#8f948f', '#dedede', 4) + K.p('M734 322q20 -12 40 -8M846 350q24 4 46 -8', 'none', K.o(3.4, '', nb ? '#999' : '#6b716d'));
    s += K.g(836, 262, maitre(K, P));
    s += K.consigne(66, 388, 918, 152, { z: 42, w: 700, lh: 1.14, a: 'left', v: 'center', ls: -1 });
    // Les six pistes.
    s += FOURMIS.map((f, i) => { const { A, B, y, crans } = f, l = dist(A, B), a = Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI, m = milieu(A, B), h = vers(m, a - 90, 21), bon = arrivee(f);
      let r = K.g(h[0], h[1], fourmi(K, P), .82, a) + ecartement(K, A, B, { e: 5.5, r: 13 });
      r += K.li(X0, y, 1000, y, 5.5) + K.li(X0, y - 17, X0, y + 17, 7) + K.ro(X0, y - 38, 23, nb ? '#111' : c('rouge'), K.o(3.4)) + K.t(X0, y - 37, i + 1, 37, { F: 'quicksand', w: 700, f: '#ffffff' }) + (i ? '' : K.t(X0 + 38, y - 40, 'départ', 37, { w: 700, a: 'start' }));
      r += crans.map(([t, x]) => K.li(x, y - 14, x, y + 14, 5) + jeton(K, x, y - 40, t, 25, { z: 39, e: 3.4, w: 700, F: 'quicksand' }) + (t === bon ? K.corr(K.ro(x, y - 40, 29, 'none', K.o(6.5, '', K.ROUGE))) : '')).join('');
      r += K.corr(suite(3, k => { const X = X0 + k * l, q = (d) => `${n1(X + Math.sqrt(l * l - d * d))} ${n1(y + d)}`; return K.p(`M${q(-15)}A${n1(l)} ${n1(l)} 0 0 1 ${q(34)}`, 'none', K.o(7, '', K.ROUGE)); }).join(''));
      return r; }).join('');
    s += suite(3, i => K.p(`M-40 ${1262 + i * 19}H1090`, 'none', K.o(3.4, '', sillon))).join('');
    return s + K.cases(1366, { cote: 104, jeu: 38, z: 78, dessin: (x, y, k, i) => K.r(x - 9, y - 9, k + 18, k + 18, nb ? '#fff' : '#d8cdb6', 18, K.o(3.4)) + K.r(x, y, k, k, '#ffffff', 8, K.o(4.6)) + K.ro(x + k / 2, y - 22, 23, nb ? '#111' : c('rouge'), K.o(3.4)) + K.t(x + k / 2, y - 21, i + 1, 37, { F: 'quicksand', w: 700, f: '#ffffff' }) }) + K.pied({ z: 20, w: 500 }); },
  etapes: ['Pointe sur un bout du saut, mine sur l’autre : l’écartement est pris. On pique au départ, on marque ; on repique sur la marque, encore deux fois.', 'Les fourmis se posent sur B, O, N, S, A, I.', 'Si tu lis D, R, T, C, R, L, tu n’as fait que deux sauts : le départ ne compte pas pour un. Et pas besoin de mesurer : le compas porte la longueur, même penchée. Au bout du jardin, un BONSAÏ.'] };
/** Une fourmi qui saute, de profil, vers la droite ; (0, 0) sous son ventre, au milieu. */
function fourmi(K, P) { const nb = K.nb, E = K.encre, f = '#db8b4c', g = '#d4d4d4'; return K.p('M-6 -14L-20 6M2 -14L-4 8M12 -16L18 4M12 -20L30 -8', 'none', K.o(4)) + P.Fv(-28, -22, 23, 14, f, g, 3) + P.Fv(3, -21, 12, 9, f, g, 3) + P.Fr(29, -28, 16, f, g, 3) + K.p('M34 -42Q40 -56 52 -56M26 -43Q26 -58 36 -64', 'none', K.o(3.2)) + K.ro(34, -29, 5.4, '#fff', RIEN) + K.ro(35.500, -29, 2.8, E, RIEN) + P.F('M15 -36Q28 -44 43 -38L44 -32Q28 -37 14 -29Z', '#c93f2c', '#ffffff', 2.6) + P.F('M15 -34L0 -42L3 -32L-4 -28L14 -29Z', '#c93f2c', '#ffffff', 2.6); }
/** Le maître, assis en tailleur sur le rocher, les yeux fermés ; (0, 0) sous lui. */
function maitre(K, P) { const nb = K.nb, E = K.encre, f = '#db8b4c', g = '#e2e2e2', m = (d) => K.p(d, 'none', K.o(9)) ;
  let s = P.Fv(0, -34, 40, 34, f, g, 4) + P.O('M-28 -44Q0 -30 28 -44L32 -36Q0 -20 -32 -36Z', '#b9692f') + P.O('M-34 -26Q0 -10 34 -26L30 -17Q0 -2 -30 -17Z', '#b9692f');
  s += P.Fv(0, -78, 24, 20, f, g, 4) + m('M-20 -84C-58 -86 -70 -56 -46 -44') + m('M20 -84C58 -86 70 -56 46 -44') + m('M-16 -70C-30 -58 -22 -46 -4 -50') + m('M16 -70C30 -58 22 -46 4 -50') + m('M-26 -14C-62 -20 -74 2 -30 4L14 2') + m('M26 -14C62 -20 74 2 30 4L-14 2') ;
  s += K.p('M-18 -166C-30 -194 -46 -196 -58 -190M18 -166C30 -194 46 -196 58 -190', 'none', K.o(5.5)) + P.Fr(-60, -189, 6, '#c93f2c', '#fff', 3) + P.Fr(60, -189, 6, '#c93f2c', '#fff', 3);
  s += P.F('M0 -176C36 -176 52 -156 50 -130C48 -106 26 -92 0 -92C-26 -92 -48 -106 -50 -130C-52 -156 -36 -176 0 -176Z', f, g, 4.4) + P.F('M-51 -146Q0 -164 51 -146L51 -132Q0 -150 -51 -132Z', '#c93f2c', '#ffffff', 3.4) + P.F('M49 -142L78 -154L72 -138L82 -126L49 -134Z', '#c93f2c', '#ffffff', 3.4);
  return s + K.p('M-30 -122Q-20 -112 -10 -122M10 -122Q20 -112 30 -122M-9 -106Q0 -100 9 -106', 'none', K.o(4.6)); }

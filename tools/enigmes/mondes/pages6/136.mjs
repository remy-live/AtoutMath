// À TROIS PAS DU PUITS — un désert vu du ciel, un puits rond, un puits carré, seize lettres enterrées. L'écartement « 3 pas » est DESSINÉ : l'élève le prend au compas, trace les deux cercles, et garde les lettres qui sont dans le premier disque sans être dans le second.
// Les pièges : garder aussi S et O, qui sont dans les deux disques (elles se glissent entre les bonnes, de haut en bas) ; R, L, M ne sont qu'autour du puits carré ; les autres sont trop loin de tout.
// Unicité : verifier() mesure les distances DESSINÉES ; aucune lettre n'est à moins de 40 unités (4 mm) d'un cercle, et deux lettres gardées sont toujours séparées d'au moins 50 en hauteur.
import { RIEN, crayon, dist, ecartement, jeton, n1, place, signes, suite, vers } from '../outils-6-14.mjs';
const ROND = [360, 806], CARRE = [700, 786], PAS = [[92, 1296], [347, 1296]], R = dist(...PAS);
const LETTRES = [['T', 402, 606], ['A', 214, 672], ['J', 278, 742], ['I', 158, 826], ['N', 300, 908], ['E', 432, 992], ['S', 520, 700], ['O', 528, 868], ['R', 764, 612], ['L', 858, 850], ['M', 706, 962], ['C', 112, 548], ['D', 240, 1112], ['G', 934, 536], ['U', 588, 1096], ['H', 926, 1080]];
const garde = ([, x, y]) => place([x, y], ROND, R) === 'dans' && place([x, y], CARRE, R) === 'hors';
export default { nom: 'À trois pas du puits', reponse: 'TAJINE', dur: 2, maths: ['cercle et disque : à moins de…, à plus de… un point donné'], mecanisme: 'deux cercles, un seul disque', monde: 'un désert au couchant, deux puits et des scorpions très polis', source: '6e, chapitre 14',
  police: 'nunito', polices: ['shrikhand'], C: { encre: '#3d1630', sable: '#fce9c6', sable2: '#f6d49b', terre: '#cc5430', orange: '#f28b36', rose: '#f6b48d', prune: '#6b2c55', turq: '#2fa39b', eau: '#a9e0dc', corr: '#1262b3' },
  NB: { sable: '#ffffff', sable2: '#ffffff', terre: '#d4d4d4', orange: '#ffffff', rose: '#ffffff', prune: '#e6e6e6', turq: '#dddddd', eau: '#ffffff' },
  consigne: 'Quelles lettres sont à moins de 3 pas du puits rond, mais à plus de 3 pas du puits carré ? Trace au compas, puis écris-les de haut en bas.', pouce: 'Un cercle autour de chaque puits : que peut-on dire d’un point à l’intérieur ?',
  verifier: () => { const L = LETTRES.filter(garde).sort((a, b) => a[2] - b[2]); L.forEach((l, i) => { if (i && l[2] - L[i - 1][2] < 50) throw new Error('de haut en bas : ' + l[0] + ' est trop près de ' + L[i - 1][0]); }); return L.map(l => l[0]).join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, P = crayon(K, 3.8), T = 'shrikhand';
    // Le couchant, le grand soleil, les dunes.
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#e8662f'], [.16, '#f59a4a'], [.3, '#fbc98a']]));
    s += K.ro(816, 196, 176, nb ? '#fff' : '#ffe3a3', nb ? K.o(3, '', '#bbb') : RIEN) + (nb ? '' : K.ro(816, 196, 214, '#ffe3a3', `${RIEN} opacity=".28"`));
    s += P.O('M-40 262Q160 180 420 236T1090 210V460H-40Z', '#e07a45') + P.A('M-40 320Q240 226 560 286T1090 268V460H-40Z', '#cc5430', '#ffffff') + P.O('M560 286Q700 330 1090 300V460H-40V330Q300 250 560 286Z', '#b5432a');
    // La consigne sur le sable clair, et la carte.
    s += P.A('M-40 356Q300 300 640 336T1090 322V1640H-40Z', '#fce9c6') + (nb ? '' : [[60, 520, 900], [40, 660, 980], [90, 1010, 900], [60, 1130, 940]].map(([x, y, w], i) => K.p(`M${x} ${y}q${w * .25} ${i % 2 ? 26 : -26} ${w * .5} 0t${w * .5} 0`, 'none', K.o(5, 'opacity=".8"', '#f3d6a3'))).join('') + suite(70, i => { const q = K.alea(i + 9), x = q(60, 990), y = q(512, 1150); return K.ro(x, y, q(1.6, 3.2), '#e3b878', RIEN); }).join(''));
    s += K.t(74, 112, 'À trois pas', 98, { F: T, a: 'start', f: nb ? '#fff' : '#fff3d8', q: `stroke="${E}" stroke-width="${nb ? 7 : 13}" stroke-linejoin="round" paint-order="stroke"` }) + K.t(74, 212, 'du puits', 98, { F: T, a: 'start', f: nb ? '#fff' : '#fff3d8', q: `stroke="${E}" stroke-width="${nb ? 7 : 13}" stroke-linejoin="round" paint-order="stroke"` });
    s += K.g(552, 212, K.ro(0, 0, 45, nb ? '#fff' : c('turq'), K.o(4.6)) + K.t(0, 1, K.n, 38, { w: 900, f: nb ? '#111' : '#3d1630' })) + signes(K, 628, 218, 40, p => K.p(suite(8, i => `M${vers([0, 0], i * 45, 13).map(n1).join(' ')}L${vers([0, 0], i * 45, 18).map(n1).join(' ')}`).join(''), 'none', K.o(4)) + K.ro(0, 0, 9, p ? (nb ? '#111' : '#ffd257') : '#ffffff', K.o(3.4)));
    s += K.g(836, 232, scorpion(K, P, true), 1.06);
    s += K.consigne(66, 342, 918, 152, { z: 42, w: 800, lh: 1.13, a: 'left', v: 'center', ls: -.8 });
    // La solution : les deux disques.
    s += K.corr(K.ro(...ROND, R, nb ? '#eee' : '#bfe0f5', 'stroke="none" opacity=".75"') + K.dans('lune', `<circle cx="${CARRE[0]}" cy="${CARRE[1]}" r="${R}"/>`, K.ro(...ROND, R, nb ? '#fff' : '#fce9c6', RIEN)) + K.ro(...ROND, R, 'none', K.o(6, '', K.ROUGE)) + K.ro(...CARRE, R, 'none', K.o(6, 'stroke-dasharray="18 13"', K.ROUGE)));
    // Les deux puits, et leur centre.
    const eau = K.ro(0, 0, 27, nb ? '#fff' : c('eau'), K.o(3.4)), centre = K.ro(0, 0, 12, '#ffffff', K.o(3)) + K.ro(0, 0, 6, E, RIEN);
    s += K.g(...ROND, P.Fr(0, 0, 47, '#e9a063', '#dddddd', 4.4) + suite(10, i => { const a = vers([0, 0], i * 36, 29), b = vers([0, 0], i * 36, 45); return K.p(`M${a.map(n1).join(' ')}L${b.map(n1).join(' ')}`, 'none', K.o(3)); }).join('') + eau + centre);
    s += K.g(...CARRE, P.Fq(-46, -46, 92, 92, '#e9a063', 4, '#dddddd', 4.4) + K.p('M-46 -20H-28M-46 14H-28M46 -20H28M46 14H28M-20 -46V-28M14 -46V-28M-20 46V28M14 46V28', 'none', K.o(3)) + K.r(-28, -28, 56, 56, nb ? '#fff' : c('eau'), 0, K.o(3.4)) + centre);
    // Les seize lettres, chacune sur son petit tas de sable.
    s += LETTRES.map(l => { const [t, x, y] = l; return (nb ? '' : K.ov(x, y + 20, 42, 17, '#ecc88d', RIEN)) + jeton(K, x, y, t, 28, { z: 44, w: 900, e: 4 }) + (garde(l) ? K.corr(K.ro(x, y, 34, 'none', K.o(7, '', K.ROUGE))) : ''); }).join('');
    // L'écartement dessiné, le compas dessus, trois empreintes.
    s += K.p('M-40 1172Q280 1150 520 1174T1090 1166', 'none', K.o(4, '', nb ? '#bbb' : '#e0b273'));
    const [A, B] = PAS, m = (A[0] + B[0]) / 2; s += K.p(`M${A[0]} ${A[1]}L${m - 8} 1196M${B[0]} ${B[1]}L${m + 8} 1196`, 'none', K.o(13)) + K.p(`M${A[0]} ${A[1]}L${m - 8} 1196M${B[0]} ${B[1]}L${m + 8} 1196`, 'none', K.o(6, '', nb ? '#fff' : c('turq'))) + P.Fr(m, 1193, 13, '#f28b36') + K.li(m, 1180, m, 1168, 6);
    s += ecartement(K, A, B, { e: 6, r: 18 }) + [1, 2].map(i => K.li(A[0] + (B[0] - A[0]) * i / 3, A[1] - 10, A[0] + (B[0] - A[0]) * i / 3, A[1] + 10, 4)).join('') + K.t(m, 1268, '3 pas', 38, { w: 900 });
    s += K.g(496, 1262, scorpion(K, P, false), .62) + K.txt(608, 1196, 376, 118, 'L’écartement du compas pour 3 pas.', { z: 38, w: 800, lh: 1.16, a: 'left', v: 'center' });
    return s + K.cases(1366, { cote: 104, jeu: 34, z: 80, dessin: (x, y, k) => (nb ? '' : K.r(x + 5, y + 9, k, k, '#e0b273', 16, RIEN)) + K.r(x, y, k, k, '#ffffff', 16, K.o(5)) + K.p(`M${x + 14} ${y - 9}l12 -12l12 12l14 -12l14 12l12 -12l12 12`, 'none', K.o(4.6, '', nb ? '#111' : c('terre'))) }) + K.pied({ z: 20, w: 700 }); },
  etapes: ['On prend l’écartement « 3 pas » au compas et l’on trace un cercle autour de chaque puits. Dans le disque, on est à moins de 3 pas ; dehors, à plus de 3 pas.', 'Autour du puits rond : T, A, S, J, I, O, N, E. On barre S et O, qui sont aussi à moins de 3 pas du puits carré.', 'Il reste, de haut en bas, T, A, J, I, N, E : les scorpions, bien élevés, avaient enterré le TAJINE du soir.'] };
/** Un scorpion bien élevé, de face, la queue en crosse ; chapeau : il se découvre. (0, 0) sous son ventre. */
function scorpion(K, P, chapeau) { const nb = K.nb, E = K.encre, f = '#a85a9e', g = '#c887bd', gr = '#e2e2e2', m = (d, z) => P.T(d, z, f, gr, 3.8);
  let s = [-1, 1].map(k => [[-8, 26, 46, 22], [2, 34, 56, 6], [12, 36, 52, -10]].map(([y, x1, x2, h]) => K.p(`M${k * 30} ${y - 26}Q${k * (x1 + 24)} ${y - 44 - h * .2} ${k * (x2 + 18)} ${y + 4}`, 'none', K.o(6))).join('')).join('');
  const q = [[30, -58, 19], [54, -76, 18], [70, -102, 17], [70, -132, 16], [52, -154, 15]]; s += q.map(([x, y, r]) => P.Fr(x, y, r, g, gr, 3.8)).join('') + P.F('M44 -170C22 -176 10 -162 12 -138C20 -150 34 -148 46 -152Z', '#f28b36', '#ffffff', 3.8);
  s += m('M-34 -46C-64 -46 -76 -62 -78 -82', 13) + m('M34 -40C62 -32 84 -36 92 -50', 13);
  const pince = (x, y, a, k = 1) => K.g(x, y, P.F('M-14 4C-26 -10 -24 -36 -6 -44C-10 -30 -6 -22 0 -18C6 -22 12 -30 8 -42C26 -34 26 -10 14 4Q0 14 -14 4Z', g, gr, 3.8), k, a);
  s += pince(-80, -86, -12) + pince(97, -54, 38, .9);
  s += P.F('M0 -84C34 -84 50 -60 48 -36C46 -10 26 6 0 6C-26 6 -46 -10 -48 -36C-50 -60 -34 -84 0 -84Z', f, gr, 4.2) + K.p('M-26 -4Q0 6 26 -4M-36 -16Q0 -2 36 -16', 'none', K.o(3, '', nb ? '#999' : '#843f7b'));
  s += [-15, 15].map(x => P.oeil(x, -52, 11.5, chapeau ? -.5 : -.9, .3)).join('') + K.p('M-12 -30Q0 -20 12 -30', 'none', K.o(3.8));
  if (chapeau) s += K.g(-92, -142, P.F('M-34 4Q0 14 34 4L36 -6Q0 4 -36 -6Z', '#2fa39b', '#ffffff', 3.8) + P.F('M-21 -3C-24 -20 -20 -36 -14 -38Q0 -44 14 -38C20 -36 24 -20 21 -3Q0 4 -21 -3Z', '#2fa39b', '#ffffff', 3.8) + K.p('M-21 -10Q0 -3 21 -10', 'none', K.o(6, '', nb ? '#111' : '#ffe3a3')), 1, -13);
  return s; }

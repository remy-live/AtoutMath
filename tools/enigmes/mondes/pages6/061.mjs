// LES PARTS HONNÊTES — neuf blasons à demi peints : lesquels le sont vraiment aux trois quarts ? Il faut quatre parts ÉGALES, et trois de peintes.
// Les pièges : un écu coupé en quatre morceaux inégaux, un rond coupé en quatre bandes de même largeur (mais pas de même aire), sept bandes dont trois peintes et quatre blanches, le quart peint au lieu des trois quarts.
// Unicité : verifier() recalcule l'aire de chaque morceau DESSINÉ, exige l'égalité, puis trois sur quatre. En gardant une fausse pièce ou en oubliant une bonne, on n'écrit aucun autre mot (les 512 choix essayés au dictionnaire).
import { FR, aire, crayon, doux, etoile, exige, frac, ligne, oval, pastille, RIEN, secteur, semis, suite, titre } from '../outils-6-07.mjs';
const Q = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
// L'écu : droit en haut, puis il se resserre jusqu'à la pointe. bord(y) : sa demi-largeur.
const COURBE = suite(25, i => { const t = i / 24, u = 1 - t; return [u * u * 88 + 2 * u * t * 86, u * u * -14 + 2 * u * t * 66 + t * t * 100]; }), bord = (y) => { if (y <= -14) return 88; const i = COURBE.findIndex(p => p[1] >= y), [a, b] = COURBE[Math.max(0, i - 1)], [c, d] = COURBE[Math.max(1, i)]; return a + (c - a) * (y - b) / (d - b); };
const HAUT = -2, BASD = [[0, HAUT], [bord(HAUT), HAUT], ...COURBE.filter(p => p[1] > HAUT)], miroir = (P) => P.map(([x, y]) => [-x, y]);
const TRANCHE = (R, a, b) => { const n = 24, h = (x) => Math.sqrt(Math.max(0, R * R - x * x)), X = suite(n + 1, i => a + (b - a) * i / n); return [...X.map(x => [x, -h(x)]), ...X.reverse().map(x => [x, h(x)])]; };
// Chaque pièce : sa lettre, ses morceaux, et le numéro de ceux qui sont peints.
const PIECES = [
  ['G', [Q(-90, -90, 90, 90), Q(0, -90, 90, 90), Q(-90, 0, 90, 90), Q(0, 0, 90, 90)], [0, 1, 3]],
  ['B', [[...Q(-88, -100, 88, 86), [0, HAUT]].filter((p, i) => i < 2).concat([[0, HAUT], [-bord(HAUT), HAUT], [-88, -14]]), [[0, -100], [88, -100], [88, -14], [bord(HAUT), HAUT], [0, HAUT]], miroir(BASD), BASD], [0, 2, 3]],
  ['A', suite(4, i => secteur(96, i * 90, i * 90 + 90)), [0, 1, 3]],
  ['C', suite(4, i => TRANCHE(96, -96 + i * 48, -48 + i * 48)), [0, 1, 2]],
  ['L', [[[-108, -92], [0, -92], [-54, 6]], [[0, -92], [108, -92], [54, 6]], [[-54, 6], [54, 6], [0, 104]], [[0, -92], [54, 6], [-54, 6]]], [0, 1, 2]],
  ['D', [[[0, 0], [0, -98], [104, 0]], [[0, 0], [104, 0], [0, 98]], [[0, 0], [0, 98], [-104, 0]], [[0, 0], [-104, 0], [0, -98]]], [1]],
  ['O', [[[0, 0], [-90, -90], [90, -90]], [[0, 0], [90, -90], [90, 90]], [[0, 0], [90, 90], [-90, 90]], [[0, 0], [-90, 90], [-90, -90]]], [0, 2, 3]],
  ['P', suite(4, i => Q(-80, -96 + i * 48, 160, 48)), [0, 2, 3]],
  ['R', suite(7, i => Q(-91 + i * 26, -90, 26, 180)), [0, 2, 4]]];
const juste = ([, M, peints]) => { const A = M.map(aire), egales = A.every(a => Math.abs(a - A[0]) < .01), part = peints.reduce((t, i) => t + A[i], 0) / A.reduce((a, b) => a + b, 0); if (!egales) exige(Math.max(...A) > 1.25 * Math.min(...A), 'des parts presque égales : l’œil ne tranche pas'); return egales && Math.abs(part - .75) < 1e-9; };
const XX = [212, 525, 838], YY = [652, 890, 1128];
export default { nom: 'Les parts honnêtes', reponse: 'GALOP', dur: 1, maths: ['trois quarts : des parts égales'], mecanisme: 'reconnaître les blasons bien peints', monde: 'une tapisserie à mille fleurs, un chevalier peintre au béret', source: '6e, chapitre 7',
  police: 'almendra', polices: ['uncial-antiqua'], C: { encre: '#20130f', sapin: '#1f4f49', or: '#ecb84e', rouge: '#cf4430', azur: '#2f6ea6', creme: '#fbf0d8', acier: '#c9d3d6', corr: '#d0168a' }, NB: { sapin: '#ffffff', or: '#ffffff', rouge: '#9c9c9c', azur: '#9c9c9c', creme: '#ffffff', acier: '#e6e6e6' },
  consigne: 'Quels blasons sont peints aux trois quarts, en parts égales ? Écris leurs lettres, ligne par ligne.', pouce: 'En combien de parts ce blason est-il coupé ? Sont-elles toutes aussi grandes ?',
  verifier: () => PIECES.filter(juste).map(p => p[0]).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, U = 'uncial-antiqua', { A, F, Fr, Fv, Fq, T, D, C } = crayon(K, 4), OR = c('or');
    let s = K.fond(nb ? '#fff' : c('sapin'));
    // ── La tapisserie : mille fleurs (cent vingt), semées loin des pièces. ──
    const loin = [...XX.flatMap(x => YY.map(y => [x, y, 128])), [820, 300, 210], [330, 390, 150], [200, 390, 150], [500, 390, 150], [130, 160, 130], [290, 160, 130], [450, 160, 130], [250, 1386, 60], [592, 1376, 60]];
    s += semis(150, 40, 40, 970, 1440, 58, 7, loin).map(([x, y, q], i) => { const k = 11 + q * 6, f = ['#ecb84e', '#e79a86', '#f6e6c4', '#7fb09a'][i % 4]; return nb ? (i % 2 ? '' : K.p(etoile(x, y, k, 5, .5), '#ffffff', K.o(1.8, '', '#c9c9c9'))) : K.p(`M${x} ${y}q${6 - q * 12} 16 ${q * 8 - 4} 30`, 'none', K.o(3, '', '#4d8a70')) + (i % 3 ? suite(5, j => { const a = j * 72 * Math.PI / 180 + q; return K.ro(x + Math.cos(a) * k * .55, y + Math.sin(a) * k * .55, k * .42, f, RIEN); }).join('') + K.ro(x, y, k * .32, '#7a3527', RIEN) : K.p(etoile(x, y, k, 6, .5), f, RIEN) + K.ro(x, y, k * .28, '#cf4430', RIEN)); }).join('');
    // ── Le chevalier : un heaume, un béret, un pinceau. ──
    s += chevalier(K, 812, 540);
    // ── Le titre et la consigne sur son rouleau de parchemin. ──
    s += titre(K, 66, 110, 'Les parts', 94, { F: U, a: 'start', f: OR, ombre: '#0f2b28', dx: 5, dy: 6, be: 2 }) + titre(K, 66, 212, 'honnêtes', 94, { F: U, a: 'start', f: OR, ombre: '#0f2b28', dx: 5, dy: 6, be: 2 });
    s += F('M52 290Q330 270 602 288L600 496Q330 480 50 500Z', c('creme')) + F('M40 282Q30 272 44 266Q58 262 62 282L60 508Q52 522 40 510Z', nb ? '#ddd' : '#e2c48c') + F('M592 280Q596 262 610 268Q622 274 612 290L610 504Q598 516 590 500Z', nb ? '#ddd' : '#e2c48c') + K.consigne(80, 284, 506, 210, { z: 44, w: 700, lh: 1.08, v: 'center' });
    // ── Trois tringles, neuf blasons. ──
    s += YY.map(y => K.p(`M-40 ${y - 116}H1090`, 'none', K.o(13)) + K.p(`M-40 ${y - 116}H1090`, 'none', K.o(6, '', nb ? '#fff' : '#b98234'))).join('');
    s += PIECES.map(([l, M, peints], i) => { const x = XX[i % 3] - 38, y = YY[Math.floor(i / 3)], f = [c('rouge'), c('azur')][i % 2], haut = Math.min(...M.flat().map(p => p[1])), larg = Math.max(...M.flat().filter(p => p[1] < haut + 2).map(p => p[0]));
      let g = [-1, 1].map(k => K.p(`M${k * Math.max(8, larg * .7)} -122V${haut + 4}`, 'none', K.o(5))).join('') + `<g>${M.map(P => K.p(ligne(P), 'none', K.o(19))).join('')}${M.map(P => K.p(ligne(P), 'none', K.o(12, '', nb ? '#ffffff' : OR))).join('')}</g>`;
      g += M.map((P, j) => K.p(ligne(P), peints.includes(j) ? f : c('creme'), K.o(4.4))).join('');
      g += pastille(K, 142, 66, l, 34, { z: 54 }) + (juste(PIECES[i]) ? K.corr(K.ro(142, 66, 41, 'none', K.o(8, '', K.ROUGE))) : K.corr(K.p('M116 40L168 92M168 40L116 92', 'none', K.o(6, 'opacity=".55"', nb ? '#777' : '#7d7d7d'))));
      return K.g(x, y, g); }).join('');
    // ── Le numéro sur un écusson, la difficulté en fleurs. ──
    s += K.g(116, 1386, F('M-50 -62H50V6Q48 48 0 74Q-48 48 -50 6Z', nb ? '#fff' : c('rouge')) + F('M-40 -52H40V4Q38 40 0 62Q-38 40 -40 4Z', nb ? '#fff' : c('creme'), '#fff', 3) + K.t(0, -12, K.n, 48, { F: U }) + K.points(-24, 32, { pas: 24, signe: (x, y, p) => K.p(etoile(x, y, 11, 5, .5), p ? (nb ? '#111' : c('rouge')) : '#fff', K.o(2.6)) }));
    s += K.cases(1318, { cote: 116, jeu: 32, x: 592, z: 88, dessin: (x, y, k) => K.r(x - 9, y - 9, k + 18, k + 18, OR, 6, K.o(4)) + K.r(x, y, k, k, '#fff', 3, K.o(4)) });
    return s + (nb ? '' : K.r(-40, 1500, 1130, 120, '#163b37', 0, RIEN)) + K.pied({ z: 22, w: 700, Ff: U, f: nb ? '#111' : c('creme') }); },
  etapes: [`G, A, O et P : quatre parts superposables, trois de peintes. L : le triangle du milieu est aussi grand que les trois autres.`, `B et C sont coupés en quatre, mais pas en parts égales : la pointe de l’écu et les bords du rond sont plus petits.`, `Le losange D a une part peinte sur quatre : ${FR(1, 4)}. Le tableau R a trois bandes peintes et quatre blanches, sept en tout : ${FR(3, 7)}. Au GALOP, chevalier !`] };
/** Le chevalier peintre : le bas de son tabard en (0, 0), haut de 480. Il brandit son pinceau et montre la commande : trois quarts. */
function chevalier(K, X, Y) { const nb = K.nb, c = K.c, { F, Fr, Fv, Fq, T, D, C } = crayon(K, 4), AC = c('acier'), AC2 = nb ? '#cfcfcf' : '#93a5ab', R = nb ? '#ffffff' : '#cf4430', O = c('or');
  // Le tabard parti d'or et de gueules, les épaules de mailles.
  let s = F('M-118 0C-122 -88 -104 -150 -56 -164H56C104 -150 122 -88 118 0Z', R) + F('M0 -164H56C104 -150 122 -88 118 0H0Z', O) + D('M-60 0Q-66 -60 -54 -110M60 0Q66 -60 54 -110', 3.4);
  // Le bras au pinceau, levé.
  s += T('M-92 -118Q-154 -96 -164 -168', 44, AC, '#eeeeee') + D('M-132 -128q-6 10 2 22M-150 -140q-12 4 -14 18M-172 -160q14 4 22 0', 3) + K.g(-166, -214, Fq(-7, -118, 14, 170, nb ? '#fff' : '#b8743f', 5) + Fq(-11, -136, 22, 26, O, 3) + F('M-13 -136C-20 -160 -8 -170 2 -196C10 -176 22 -160 13 -136Z', R, '#9c9c9c') + D('M0 -140V-168', 2.6), 1, -14) + F('M-196 -178C-200 -206 -186 -218 -166 -216C-144 -216 -136 -200 -142 -180C-150 -166 -188 -164 -196 -178Z', AC2, '#dddddd') + D('M-192 -198H-146M-194 -186H-144', 3);
  // Le heaume : un seau d'acier, une croix, deux yeux dans la fente.
  s += F('M-82 -164C-92 -230 -92 -300 -84 -346H84C92 -300 92 -230 82 -164Q0 -128 -82 -164Z', AC, '#ffffff') + C(K.p('M34 -342H78C88 -290 88 -230 76 -168Q58 -156 36 -150Q56 -240 34 -342Z', '#93a5ab', 'stroke="none" opacity=".55"')) + F('M-91 -290Q0 -270 91 -290V-246Q0 -224 -91 -246Z', O, '#ffffff') + F('M-15 -346H15V-146Q0 -142 -15 -146Z', O, '#ffffff') + K.p('M-76 -278Q-44 -271 -20 -269V-249Q-46 -251 -76 -258ZM76 -278Q44 -271 20 -269V-249Q46 -251 76 -258Z', '#20130f', K.o(3));
  s += [-1, 1].map(g => K.ro(g * 46, -262, 9, '#fff', RIEN) + K.ro(g * 46 - 3, -262, 4.6, '#20130f', RIEN)).join('') + [[-52, -206], [-52, -184], [-32, -200], [-32, -178], [52, -206], [52, -184], [32, -200], [32, -178]].map(([x, y]) => K.ro(x, y, 5, '#20130f', RIEN)).join('');
  // Le béret, et une tache de peinture sur l'acier.
  s += F('M-104 -350C-124 -392 -66 -432 10 -424C84 -420 124 -386 108 -354C92 -330 -80 -326 -104 -350Z', nb ? '#dddddd' : '#7a2018') + D('M6 -424q-2 -16 10 -22', 7) + D('M-88 -352Q0 -334 94 -352', 3.4) + (nb ? '' : K.p('M44 -216C34 -226 44 -240 54 -234C62 -246 78 -236 72 -224C82 -214 70 -204 62 -210C54 -200 42 -206 44 -216Z', '#cf4430', RIEN));
  // L'écu tendu, la commande dessus.
  s += T('M84 -134Q128 -120 132 -86', 42, AC, '#eeeeee') + K.g(112, -92, F(doux([[-62, -86], [62, -86], [62, 62], [-62, 62]], 8), O) + F(doux([[-51, -75], [51, -75], [51, 51], [-51, 51]], 4), '#ffffff', '#ffffff', 3) + frac(K, 0, -16, 3, 4, 54, { w: 700 }), 1, 5) + F('M160 -118C176 -128 190 -116 186 -98C188 -82 176 -72 160 -78Z', AC2, '#dddddd');
  return K.g(X, Y, s); }

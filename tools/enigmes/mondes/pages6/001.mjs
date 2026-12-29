// LES COFFRES DU DRAGON — cinq coffres, chacun un nombre en chiffres ; huit clés, chacune un nombre en lettres : quelle clé pour quel coffre ? Tous les nombres sont faits d'un 4, d'un 3 et de zéros.
// Les pièges : le zéro oublié ou en trop (quatre mille trois, trente, trois cents ; quatre cent trois mille ou quatre cent mille trois). Chaque coffre a sa clé jumelle sur le tableau.
// Unicité : verifier() relit les clés mot à mot et exige une seule clé par coffre. En prenant les clés jumelles, on n'écrit aucun autre mot (cherché au dictionnaire).
import { crayon, doux, enChiffres, etoile, lu, oval, RIEN, semis, seul, tranches } from '../outils-6-01.mjs';
const COFFRES = ['40 030', '4 300', '400 003', '4 003', '403 000'];
const CLES = [['quarante mille trois cents', 'T'], ['quatre cent mille trois', 'R'], ['quatre mille trente', 'I'], ['quatre cent trois mille', 'E'], ['quatre mille trois', 'N'], ['quarante mille trente', 'C'], ['quatre mille trois cents', 'O'], ['quatre cent mille trente', 'S']];
const cle = (c) => seul(CLES, k => enChiffres(k[0]) === lu(c), c);
export default { nom: 'Les coffres du dragon', reponse: 'CORNE', dur: 1, maths: ['lire un grand nombre écrit en lettres'], mecanisme: 'une clé en lettres par coffre', monde: 'la grotte d’un dragon comptable, sa visière et son tableau à clés', source: '6e, chapitre 1',
  police: 'baloo-2', polices: ['spicy-rice', 'rubik'], C: { encre: '#1a1330', nuit: '#2b2a63', roche: '#3f3f86', or: '#ffc53a', bois: '#a5633a', parch: '#fff3d6', rouge: '#e4503f', vert: '#3fae74', corr: '#c4123f' },
  NB: { nuit: '#ffffff', roche: '#eeeeee', or: '#ffffff', bois: '#e4e4e4', parch: '#ffffff', rouge: '#ffffff', vert: '#dddddd' },
  consigne: 'Trouve la clé de chaque coffre : elle porte le même nombre. Écris sa lettre sous le coffre.', pouce: 'Lis à voix haute : qu’entends-tu avant « mille » ? Et après ? Le reste, ce sont des zéros.',
  verifier: () => COFFRES.map(c => cle(c)[1]).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, S = 'spicy-rice', { A, F, Fr, Fv, Fq, T, D, O, C, Ar } = crayon(K, 4), n1 = K.n1, OR = c('or'), OR2 = nb ? '#ffffff' : '#f0a01e', X = 772;
    // La grotte : la nuit, un halo d'or derrière le dragon, des stalactites.
    let s = K.fond(nb ? '#fff' : c('nuit')) + C(K.ro(X, 300, 520, K.degrade('halo', [[0, '#ffd668', .95], [.45, '#f08a4a', .5], [1, '#f08a4a', 0]], 'rond'), RIEN));
    s += A('M-40 -40H1090V40Q1060 60 1040 160Q1020 70 990 48Q962 60 950 104Q934 50 900 34Q700 10 560 26Q540 30 528 62Q512 26 480 22Q300 6 180 24Q160 30 150 60Q138 28 104 30Q58 34 40 96Q30 56 10 56Q-14 64 -40 190Z', '#1b1a45', '#dddddd');
    // ── Le dragon : les ailes, le corps, la tête. ──
    const G = (f) => [-1, 1].map(g => K.g(X, 0, f(g), 1, 0, g)).join(''), R = nb ? '#ffffff' : c('rouge'), R2 = nb ? '#e2e2e2' : '#b93434', V = nb ? '#dddddd' : '#ffb27a';
    s += K.g(0, 0, G(() => K.p('M70 380C110 300 128 220 172 122C186 150 214 158 250 142C240 176 262 200 296 200C272 230 280 268 306 296C262 300 236 330 232 372Z', R2, K.o(4)) + D('M172 122Q150 270 92 372M250 142Q186 290 120 376M296 200Q232 300 160 380', 3.4)).replace(/scale\((-?)1 1\)/g, 'scale($1.86 1)'));
    s += F('M-104 520C-112 420 -98 340 -70 300H70C98 340 112 420 104 520Z'.replace(/(-?\d+) (\d+)/g, (q, a, b) => `${X + +a} ${b}`).replace('H70', `H${X + 70}`), R) + K.p(`M${X - 56} 520C${X - 62} 420 ${X - 48} 350 ${X - 36} 320H${X + 36}C${X + 48} 350 ${X + 62} 420 ${X + 56} 520Z`, nb ? '#fff' : '#ffd9a0', K.o(4)) + D(`M${X - 52} 372Q${X} 390 ${X + 52} 372M${X - 57} 416Q${X} 434 ${X + 57} 416`, 3.4);
    s += G(() => K.p('M52 104C70 84 92 60 86 26C122 44 130 92 100 132Z', nb ? '#fff' : '#ffe9bd', K.o(4)) + D('M82 74l22 14M72 96l26 14', 3) + K.p('M96 172C128 150 156 148 182 156C170 172 176 182 188 194C168 196 162 206 164 224C140 214 116 214 98 220Z', V, K.o(4)) + D('M104 190L160 172M104 200L156 208', 3));
    s += K.p(`M${X} 88C${X + 72} 88 ${X + 112} 134 ${X + 104} 196C${X + 134} 232 ${X + 128} 318 ${X} 322C${X - 128} 318 ${X - 134} 232 ${X - 104} 196C${X - 112} 134 ${X - 72} 88 ${X} 88Z`, R, K.o(4.4));
    // Le museau, les naseaux, un sourire à deux crocs, une fumerolle.
    s += D(`M${X - 86} 268Q${X - 70} 300 ${X} 300T${X + 86} 268`, 4.4) + K.p(`M${X - 60} 291l10 22l12 -17ZM${X + 60} 291l-10 22l-12 -17Z`, '#ffffff', K.o(3)) + [-1, 1].map(g => K.ov(X + g * 30, 252, 9, 6.5, E, RIEN)).join('') + C([-1, 1].map(g => K.ro(X + g * 88, 246, 14, '#ff9a7a', 'stroke="none" opacity=".75"')).join(''));
    // Les yeux sous les paupières, les demi-lunes, la visière du comptable.
    s += [-1, 1].map(g => K.ro(X + g * 42, 184, 27, '#fff', K.o(4)) + K.ro(X + g * 42 - 9, 192, 11, E, RIEN) + K.ro(X + g * 42 - 13, 187, 4, '#fff', RIEN) + K.p(`M${X + g * 42 - 27} 184A27 27 0 0 1 ${X + g * 42 + 27} 184Z`, R2, K.o(4))).join('');
    s += [-1, 1].map(g => K.p(`M${X + g * 42 - 33} 206H${X + g * 42 + 33}A33 27 0 0 1 ${X + g * 42 - 33} 206Z`, nb ? 'none' : '#ffffff', `${K.o(4)} fill-opacity=".38"`)).join('') + D(`M${X - 9} 208Q${X} 198 ${X + 9} 208M${X - 75} 206L${X - 104} 198M${X + 75} 206L${X + 104} 198`, 4);
    s += K.p(`M${X - 108} 146C${X - 70} 96 ${X + 70} 96 ${X + 108} 146C${X + 152} 158 ${X + 150} 172 ${X + 118} 170C${X + 60} 138 ${X - 60} 138 ${X - 118} 170C${X - 150} 172 ${X - 152} 158 ${X - 108} 146Z`, nb ? '#cfcfcf' : c('vert'), K.o(4)) + C(K.p(`M${X - 96} 146Q${X} 98 ${X + 40} 116Q${X - 40} 118 ${X - 96} 146Z`, '#a6ecc3', RIEN));
    // ── Le tas d'or, d'un mur à l'autre, et le grand livre ouvert dessus. ──
    s += F('M-40 520C40 476 120 508 200 494C320 474 420 498 520 470C600 446 680 440 772 440S950 432 1090 470V560H-40Z', OR);
    const piece = (x, y, r = 17) => Fv(x, y, r, r * .62, OR2, '#ffffff', 3) + D(`M${n1(x - r * .5)} ${n1(y)}a${n1(r * .5)} ${n1(r * .28)} 0 0 1 ${n1(r)} 0`, 2.4);
    s += [[40, 508], [96, 512], [150, 506], [214, 508], [268, 498], [330, 504], [388, 494], [452, 502], [508, 484], [566, 490], [600, 462], [952, 456], [1008, 474], [975, 492], [1040, 496]].map(([x, y]) => piece(x, y)).join('');
    s += K.g(X, 446, K.p('M0 26C-40 6 -104 4 -152 18L-138 -56C-96 -66 -36 -62 0 -44C36 -62 96 -66 138 -56L152 18C104 4 40 6 0 26Z', nb ? '#fff' : '#fff8e6', K.o(4)) + D('M0 -44V26', 4) + D('M-122 -38Q-70 -48 -20 -32M-126 -20Q-70 -30 -20 -14M-130 -2Q-70 -12 -20 4M122 -38Q70 -48 20 -32M126 -20Q70 -30 20 -14M130 -2Q70 -12 20 4', 3, '#a08a6a', '#999999'));
    // Les pattes : l'une tient le livre, l'autre un gros crayon.
    s += K.p(`M${X - 170} 470C${X - 190} 440 ${X - 176} 404 ${X - 148} 402C${X - 122} 402 ${X - 112} 424 ${X - 122} 446C${X - 130} 468 ${X - 150} 476 ${X - 170} 470Z`, R, K.o(4)) + D(`M${X - 146} 402q-2 16 6 24M${X - 128} 410q-4 14 2 22`, 3.4);
    s += K.g(X + 150, 428, K.r(-9, -92, 18, 116, nb ? '#fff' : '#3fae74', 0, K.o(3.6)) + K.p('M-9 24H9L0 48Z', nb ? '#fff' : '#ffe9bd', K.o(3.6)) + K.p('M-4 38H4L0 48Z', E, RIEN) + K.r(-9, -106, 18, 16, nb ? '#ddd' : '#ff9a7a', 5, K.o(3.6)), 1, 24) + K.p(`M${X + 176} 470C${X + 196} 440 ${X + 182} 406 ${X + 154} 404C${X + 128} 404 ${X + 118} 426 ${X + 128} 448C${X + 136} 470 ${X + 156} 476 ${X + 176} 470Z`, R, K.o(4)) + D(`M${X + 130} 420q14 2 20 12M${X + 126} 438q14 0 20 8`, 3.4);
    // ── Le titre, la consigne. ──
    const tit = (x, y, t, z) => K.decor(K.t(x + 5, y + 6, t, z, { F: S, a: 'start', f: nb ? '#bbbbbb' : '#120f2e' })) + K.t(x, y, t, z, { F: S, a: 'start', f: nb ? '#111' : OR });
    s += tit(68, 110, 'Les coffres', 88) + tit(68, 204, 'du dragon', 88);
    s += K.consigne(68, 256, 470, 220, { z: 42, w: 600, lh: 1.15, v: 'center', f: nb ? '#111' : '#fff3d6' });
    // ── Le tableau à clés, en bois : quatre clous à gauche, quatre à droite. ──
    s += Fq(46, 532, 958, 476, c('bois'), 18) + C(K.dans('bois', '<rect x="48" y="534" width="954" height="472" rx="16"/>', suite(9, i => K.p(`M46 ${556 + i * 54}Q300 ${540 + i * 54 + (i % 3) * 12} 560 ${560 + i * 54}T1004 ${552 + i * 54}`, 'none', K.o(3, '', '#8a4c2a'))).join(''))) + Fq(58, 544, 934, 452, 'none', 10, 'none', 3);
    s += CLES.map(([m, l], i) => { const x = i % 2 ? 536 : 74, y = 556 + (i >> 1) * 109; return K.g(x, y, F(doux([[92, 6], [444, 6], [444, 102], [92, 102]], 10), c('parch')) + K.txt(112, 6, 328, 96, m, { z: 38, w: 700, lh: 1.05, v: 'center' })
      // La clé pend à son clou : l'anneau porte la lettre, la tige descend derrière l'anneau.
      + F('M35 60H49V100H35ZM49 72H64V80H49ZM49 87H70V96H49Z', OR, '#ffffff', 3.6) + Fr(42, 36, 34, OR) + Fr(42, 36, 27, '#ffffff', '#ffffff', 3) + K.t(42, 39, l, 44, { F: 'rubik', w: 700 }) + (COFFRES.some(k => cle(k)[1] === l) ? K.corr(K.ro(42, 36, 38, 'none', K.o(7, '', K.ROUGE))) : '')); }).join('');
    // ── Le sol de la grotte et les cinq coffres, chacun au-dessus de sa case. ──
    s += A('M-40 1230Q200 1200 525 1214T1090 1224V1640H-40Z', c('roche'), '#ffffff') + semisPieces();
    // Entre les coffres, l'or rangé par piles bien droites : un comptable.
    s += [[65, 7], [249, 10], [433, 6], [617, 9], [801, 8], [985, 11]].map(([x, h]) => suite(h, k => K.p(`M${x - 34} ${1240 - k * 17}v-14a34 10 0 0 1 68 0v14a34 10 0 0 1 -68 0Z`, k % 2 ? OR : OR2, K.o(3)) + K.ov(x, 1226 - k * 17, 34, 10, nb ? '#fff' : '#ffd977', K.o(3))).join('')).join('');
    COFFRES.forEach((n, i) => { const x = 157 + i * 184; s += K.g(x, 1138, Fq(-82, -20, 164, 128, c('bois'), 6) + F('M-82 -20C-82 -88 -58 -104 0 -104S82 -88 82 -20Z', nb ? '#ffffff' : '#c07a48') + D('M-82 48H82', 3) + [-56, 40].map(a => K.p(`M${a} -98V108H${a + 16}V-98Q${a + 8} -102 ${a} -98Z`, OR2, K.o(3.4))).join('') + F('M-82 -26H82V-10H-82Z', OR, '#ffffff', 3.4) + Fq(-87, 6, 174, 56, '#ffffff', 8) + tranches(K, 0, 36, n, 37, { F: 'rubik', w: 600, e: .2 }) + Fr(0, 84, 15, OR, '#ffffff', 3.4) + K.p('M-4 80a4 4 0 1 1 8 0l3 13h-14Z', E, RIEN) + D('M0 108V214', 4, nb ? '#111' : '#120f2e')); });
    function semisPieces() { return [[24, 1272], [250, 1290], [434, 1278], [620, 1292], [800, 1280], [1018, 1284]].map(([x, y]) => piece(x, y, 20) + piece(x + 12, y + 16, 20)).join(''); }
    s += K.g(958, 100 - 28, F(oval(0, 0, 46), OR) + Fr(0, 0, 36, nb ? '#fff' : '#ffe08a', '#ffffff', 3) + K.t(0, 3, K.n, 52, { F: 'rubik', w: 700 }));
    s += C(K.grain(.1, '#1a1330'));
    // La difficulté : trois pièces, près du titre.
    s += K.points(536, 60, { pas: 30, signe: (x, y, p) => K.ro(x, y, 12, p ? (nb ? '#111' : OR) : nb ? '#fff' : '#2b2a63', K.o(3.4, '', nb ? '#111' : OR)) });
    return s + K.cases(1348, { cote: 104, jeu: 80, z: 80, F: 'rubik', dessin: (x, y, k) => K.r(x - 8, y - 8, k + 16, k + 16, OR, 12, K.o(4)) + K.r(x, y, k, k, '#fff', 6, K.o(4)) }) + K.pied({ z: 20, w: 600, f: nb ? '#111' : '#fff3d6' }); },
  etapes: ['Je dis chaque coffre à voix haute, tranche par tranche. 40 030 : quarante mille, puis trente ; clé C. 4 300 : quatre mille trois cents ; O.', '400 003 : quatre cent mille, puis trois ; R. 4 003 : quatre mille trois ; N. 403 000 : quatre cent trois mille ; E.', 'Le dragon ouvre tout avec sa CORNE.'] };
const suite = (n, f) => Array.from({ length: n }, (_, i) => f(i));

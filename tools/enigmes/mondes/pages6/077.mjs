// L'EAU DES CHAMEAUX — trois gourdes de peau ; deux chameaux boivent à chacune, l'un après l'autre. On enlève la fraction bue, prise sur une gourde pleine, et l'on cherche ce qui reste parmi dix étiquettes ; le reste du premier sert au second.
// Le premier reste est donné en exemple : il montre à quoi servent les deux cases. Les pièges, écrits sur les étiquettes : soustraire en haut et en bas (sept huitièmes moins un quart donnerait six quarts, plus qu'une gourde pleine) ; oublier que trois sixièmes font un demi.
// Unicité : verifier() enchaîne les six soustractions en fractions exactes et exige une seule étiquette DESSINÉE de cette valeur. Les 4 096 suites d'erreurs essayées au dictionnaire ne donnent aucun mot.
import { compare, crayon, exige, frac, moins, n1, pareil, RIEN, seul, suite, titre } from '../outils-6-08.mjs';
// Une gourde : [ce qu'elle contient, ce que boit le premier, ce que boit le second].
const GOURDES = [[[7, 8], [1, 4], [1, 2]], [[1, 1], [1, 8], [1, 4]], [[5, 6], [1, 3], [1, 6]]];
const ETIQ = [[6, 4, 'A'], [5, 8, 'C'], [1, 3, 'E'], [3, 8, 'M'], [1, 2, 'H'], [7, 8, 'U'], [4, 3, 'S'], [1, 8, 'R'], [3, 4, 'L'], [4, 6, 'B']];
const restes = ([g, a, b]) => { const r = moins(g, a), q = moins(r, b); exige(q[0] > 0 && compare(g, [1, 1]) <= 0, 'une gourde ne se vide pas en dessous de rien'); return [r, q]; };
const etiq = (r) => seul(ETIQ, e => pareil(e, r), 'l’étiquette');
const Y = (i) => 424 + 240 * i;
export default { nom: 'L’eau des chameaux', reponse: 'CRUCHE', dur: 2, maths: ['soustraire des fractions'], mecanisme: 'ce qui reste après chaque gorgée', monde: 'une oasis sous un ciel vert, des chameaux assoiffés et leurs gourdes de peau', source: '6e, chapitre 8',
  police: 'nunito', polices: ['amatic-sc'], C: { encre: '#43210f', ciel: '#c9ea9d', dune: '#f6c074', dune2: '#eda24e', dune3: '#d97f34', poil: '#d39a5b', poil2: '#b17439', peau: '#9a4f2c', creme: '#fff8e6', vert: '#1f6b4a', fuchsia: '#d6317a', corr: '#1c49c2' },
  NB: { ciel: '#ffffff', dune: '#ffffff', dune2: '#ffffff', dune3: '#ffffff', poil: '#ffffff', poil2: '#d6d6d6', peau: '#cccccc', creme: '#ffffff', vert: '#555555', fuchsia: '#bbbbbb' },
  consigne: 'Une gourde pleine, c’est 1. À son tour, chaque chameau boit la fraction écrite sur lui. Que reste-t-il ? Écris les lettres, ligne par ligne.', pouce: 'En huitièmes, combien le deuxième chameau boit-il ?',
  verifier: () => GOURDES.flatMap(restes).map(r => etiq(r)[2]).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, G = 'amatic-sc', P = crayon(K, 4), { A, F, Fr, Fv, Fq, T, D, O, C } = P;
    // ── Le ciel vert, le soleil, trois rangs de dunes. ──
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#8fd2a4'], [.2, '#d9f0a8'], [.3, '#f3f2b4']])) + C(K.ro(968, 420, 104, '#fff6c4', RIEN));
    s += A('M-40 460Q200 390 470 432T1090 392V1640H-40Z', c('dune')) + A(`M-40 ${Y(1) + 60}Q260 ${Y(1) - 34} 560 ${Y(1) + 20}T1090 ${Y(1) - 20}V1640H-40Z`, c('dune2')) + K.g(1002, 880, palmier(K, P), 1.25) + A(`M-40 ${Y(2) + 20}Q300 ${Y(2) - 40} 640 ${Y(2) + 24}T1090 ${Y(2) - 10}V1640H-40Z`, '#e58f3f');
    s += titre(K, 68, 112, 'L’eau des chameaux', 110, { F: G, w: 700, a: 'start', f: c('vert'), bord: '#fff8e6', be: 12 });
    s += K.consigne(68, 172, 916, 200, { z: 42, w: 800, lh: 1.17, v: 'top' });
    s += K.ro(934, 86, 44, nb ? '#fff' : c('creme'), K.o(4)) + K.t(934, 87, K.n, 46, { w: 900 }) + K.points(780, 88, { pas: 40, signe: (x, y, p) => K.p(`M${x} ${y - 19}C${x + 7} ${y - 8} ${x + 14} ${y} ${x + 14} ${y + 7}A14 13 0 0 1 ${x - 14} ${y + 7}C${x - 14} ${y} ${x - 7} ${y - 8} ${x} ${y - 19}Z`, p ? (nb ? '#111' : c('vert')) : '#fff', K.o(3)) });
    // ── Trois gourdes, six chameaux, six restes à trouver. ──
    s += GOURDES.map((g, i) => { const y = Y(i), R = restes(g); let t = K.g(146, y, gourde(K, P, g[0]));
      return t + [0, 1].map(j => { const x = [358, 710][j], bx = [454, 816][j]; return K.g(x, y + 214, chameau(K, P, i * 2 + j)) + K.g(x + 8, y + 167, D('M-42 -64L-24 -92M42 -64L30 -100', 4) + Fq(-48, -66, 96, 118, '#ffffff', 12) + frac(K, 0, -7, g[j + 1][0], g[j + 1][1], 46, { w: 800 }))
          + Fq(bx - 4, y - 8, 124, 108, '#ffffff', 26).replace(/stroke-width="4"/, 'stroke-width="4" stroke-dasharray="10 9"') + (i + j === 0 ? frac(K, bx + 58, y + 46, ...R[0], 44, { w: 800 }) + K.t(bx + 58, y - 34, 'exemple', 36, { w: 800 }) : (K.sol ? '' : D(`M${bx + 38} ${y + 46}h40`, 4)) + K.corr(frac(K, bx + 58, y + 46, R[j][0], R[j][1], 44, { w: 800, f: K.ROUGE })))
          + `<g class="cases">${K.r(bx, y + 110, 116, 114, '#fff', 14, K.o(7, '', nb ? '#111' : c('fuchsia')))}${i + j === 0 ? K.t(bx + 58, y + 169, etiq(R[0])[2], 88, { w: 800 }) : K.corr(K.t(bx + 58, y + 169, K.P.reponse[i * 2 + j], 88, { w: 800, f: K.ROUGE }))}</g>`; }).join(''); }).join('');
    // ── Les dix étiquettes, sur un tapis. ──
    s += Fq(-40, 1148, 1130, 310, c('fuchsia'), 0, '#ffffff') + C(suite(29, i => K.p(`M${-34 + i * 40} 1154l20 11l20 -11M${-34 + i * 40} 1452l20 -12l20 12`, 'none', K.o(5, '', '#ffc24d'))).join(''));
    s += ETIQ.map((e, i) => { const x = 156 + i % 5 * 184.5, y = 1237 + Math.floor(i / 5) * 133, k = GOURDES.flatMap(restes).some(r => etiq(r) === e); return Fq(x - 84, y - 62, 168, 124, c('creme'), 14) + D(`M${x + 2} ${y - 48}V${y + 48}`, 3, '#d9b98a', '#999999', 'stroke-dasharray="3 9"') + frac(K, x - 42, y, e[0], e[1], 46, { w: 800 }) + K.t(x + 43, y + 2, e[2], 60, { w: 900 }) + (k ? K.corr(K.ro(x + 43, y, 37, 'none', K.o(7, '', nb ? '#555' : K.ROUGE))) : ''); }).join('');
    s += A('M-40 1458H1090V1640H-40Z', '#f6c074', '#ffffff');
    return s + C(K.grain(.06, '#6b3208')) + K.pied({ z: 21, w: 700 }); },
  etapes: ['Gourde 1 : 7 huitièmes moins 2 huitièmes, il reste 5 huitièmes, C (l’exemple). Moins 4 huitièmes, il reste 1 huitième, R.', 'Gourde 2, pleine : 8 huitièmes moins 1, il reste 7 huitièmes, U. Moins 2 huitièmes, il reste 5 huitièmes, C.', 'Gourde 3 : 5 sixièmes moins 2, il reste 3 sixièmes, donc un demi, H. Moins 1 sixième, il reste 2 sixièmes, donc un tiers, E.', 'La prochaine fois, prévoir une CRUCHE.'] };
/** La gourde de peau pendue à ses trois piquets ; le haut de la rangée en y = 0. */
function gourde(K, P, [a, b]) { const { F, Fq, T, D, O } = P, c = K.c; return T('M-78 226L6 -8M78 226L-6 -8', 9, c('poil2'), '#ffffff', 3.4) + D('M0 0V34', 5) + F('M-12 30H12L18 52C64 66 84 110 78 158C72 206 34 220 0 220S-72 206 -78 158C-84 110 -64 66 -18 52Z', c('peau')) + O('M52 88C74 120 72 180 40 206C62 200 76 184 78 158C82 128 72 102 52 88Z', '#7c3b1d') + F('M-20 46H20V58H-20Z', c('fuchsia'), '#ffffff', 3.4) + D('M-60 104l10 6M-66 128l11 3M-66 152l11 -1M60 104l-10 6M66 128l-11 3M66 152l-11 -1', 3.4, '#f0c08c', '#777777') + (b === 1 ? K.ov(0, 142, 47, 52, '#ffffff', K.o(3.6)) + K.t(0, 143, 1, 66, { w: 800 }) : K.ov(0, 142, 42, 62, '#ffffff', K.o(3.6)) + frac(K, 0, 142, a, b, 48, { w: 800 })); }
/** Un chameau en buste, tourné vers la gourde ; le bas de l'encolure en (0, 20). q : son rang, qui change la coiffure. */
function chameau(K, P, q) { const nb = K.nb, c = K.c, { F, Fr, Fv, T, D, O } = P, E = K.encre, p = q % 3 === 1 ? (nb ? '#ffffff' : '#e3b578') : c('poil'), r = c('poil2');
  let s = F('M-54 24C-62 -40 -34 -84 -42 -122C-64 -110 -104 -108 -110 -134C-116 -158 -90 -176 -60 -184C-38 -210 6 -214 26 -188C50 -152 46 -96 70 -44C80 -20 82 4 82 24Z', p) + F('M12 -198C22 -226 46 -230 50 -218C52 -204 38 -190 24 -186Z', p) + O('M40 -150C50 -100 52 -70 70 -44C80 -20 82 4 82 24H58C58 -40 40 -90 40 -150Z', '#a86c34', 'opacity=".45"');
  // Le toupet, les naseaux, la babine tombante, l'œil rond.
  s += F('M-40 -188C-50 -208 -34 -216 -26 -206C-22 -222 -2 -222 2 -206C14 -214 26 -202 18 -188C8 -178 -28 -178 -40 -188Z', r, '#d6d6d6') + F('M-112 -140C-122 -128 -116 -108 -98 -108C-84 -106 -70 -114 -66 -122C-80 -118 -100 -122 -112 -140Z', r, '#d6d6d6', 3.4) + D('M-98 -154q-6 -6 -12 -2', 4);
  s += (q === 3 ? '' : K.ro(-37, -158, 14, '#ffffff', K.o(3)) + K.ro(-41, -156, 7.5, E, RIEN) + K.ro(-43, -159, 2.6, '#ffffff', RIEN)) + D('M-48 -169l-7 -7M-39 -172l-3 -9', 3) + D('M-98 -128Q-84 -118 -66 -126', 3.4);
  // Une goutte à la babine, et chacun sa coiffure.
  s += F('M-104 -100C-98 -92 -96 -86 -96 -82A8 8 0 0 1 -112 -82C-112 -86 -110 -92 -104 -100Z', nb ? '#fff' : '#7cc7ee', '#ffffff', 3);
  // Un bonnet à pompon, une casquette, une fleur, des lunettes de soleil, un chapeau de jardin, un casque à musique : des coiffures de vacances, d'aucun peuple.
  return s + [() => F('M-46 -188C-50 -246 30 -250 34 -194Q-6 -174 -46 -188Z', c('fuchsia')) + F('M-50 -192Q-6 -176 38 -198L40 -180Q-6 -158 -48 -174Z', c('creme')) + D('M-30 -185v14M-12 -182v14M8 -183v14M25 -188v13', 3) + Fr(-8, -242, 13, c('creme'), '#ffffff'),
    () => F('M-40 -190C-42 -240 30 -242 32 -196Q-4 -180 -40 -190Z', c('vert'), '#dddddd') + F('M-36 -200C-66 -204 -88 -194 -92 -182C-70 -178 -50 -182 -32 -188Z', c('fuchsia')) + D('M-4 -232C2 -218 2 -200 -2 -186', 3) + Fr(-4, -233, 5, c('fuchsia'), '#ffffff', 3),
    () => suite(5, i => K.ro(-10 + 14 * Math.cos(i * 1.256), -206 + 14 * Math.sin(i * 1.256), 10, '#ffffff', K.o(3))).join('') + Fr(-10, -206, 8, c('fuchsia'), '#bbbbbb', 3),
    () => F('M-66 -176H-14V-160C-16 -144 -34 -144 -38 -160H-42C-46 -144 -64 -144 -66 -160Z', E, '#333333', 3) + D('M-14 -172L22 -180', 5) + D('M-58 -168l8 0M-32 -168l8 0', 3.4, '#ffffff', '#ffffff'),
    () => F('M-60 -196Q-8 -174 48 -200Q34 -210 26 -206C22 -246 -32 -246 -36 -204Q-50 -204 -60 -196Z', nb ? '#ffffff' : '#ffd977') + D('M-36 -206Q-6 -194 26 -208', 7, c('fuchsia'), '#999999'),
    () => D('M-18 -196C-20 -236 34 -240 32 -190', 9) + D('M-18 -196C-20 -236 34 -240 32 -190', 3.4, c('fuchsia'), '#ffffff') + F('M20 -196Q36 -204 42 -188V-166Q36 -152 20 -160Z', c('fuchsia'), '#cccccc')][q](); }
/** Un palmier, le pied en (0, 60). */
function palmier(K, P) { const { F, T, D } = P, c = K.c; return T('M10 70C0 10 -16 -50 0 -110', 20, c('poil2'), '#ffffff') + D('M-4 40l18 -6M-10 10l18 -5M-14 -20l18 -4M-14 -50l18 -3M-10 -80l17 -2', 3) + [[-1, 0], [1, 0], [-1, -34], [1, -34], [-1, 30], [1, 30]].map(([k, a]) => K.g(0, -114, F('M0 0C40 -40 96 -40 128 4C116 0 108 2 104 8C98 0 88 0 82 6C76 -4 64 -4 58 4C50 -8 36 -8 30 2C22 -6 8 -6 0 0Z', c('vert'), '#dcdcdc', 3.4), 1, k * a, k)).join('') + [[-8, -100], [10, -98], [1, -88]].map(([x, y]) => K.ro(x, y, 8, K.nb ? '#fff' : '#8a4e2a', K.o(3))).join(''); }

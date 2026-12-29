// LE MINI-GOLF DES DINOSAURES — six joueurs, quatre trous, des scores relatifs au par : on additionne, puis on range les totaux du plus petit au plus grand ; les lettres des joueurs font le mot.
// Les pièges : ranger −1 avant −7 (« 1 est plus petit que 7 »), oublier un signe. Rangés par distance à zéro, les totaux donnent TARLEP ; rangés à l'envers, ERTALP : aucun mot.
// Unicité : verifier() additionne la feuille de scores DESSINÉE et exige six totaux différents : un seul classement.
import { nb as dit } from '../maths.mjs'; import { oeil, pinceau, somme, unique } from '../outils-5-04.mjs';
const FEUILLE = [['R', 'triceratops', [-1, 5, -2, 0]], ['A', 'diplo', [-2, 4, -3, 0]], ['E', 'ptera', [1, -2, 4, 2]], ['P', 'trex', [-3, -2, 1, -3]], ['T', 'stego', [3, -1, -4, 2]], ['L', 'para', [2, -3, -1, -2]]], RANG = [1, 2, 3, 4, 5, 6].map(n => `${n}<tspan font-size="28" dy="-10">${n > 1 ? 'e' : 'er'}</tspan>`);
export default { nom: 'Le mini-golf des dinosaures', reponse: 'PLATRE', dur: 2, maths: ['additionner plusieurs relatifs', 'ranger des relatifs'], mecanisme: 'des totaux à classer', monde: 'un mini-golf au bord de la route, ses dinosaures géants', source: '5e, chapitre 4',
  police: 'fredoka', polices: ['chango'], C: { encre: '#3a1c4d', ciel: '#ff9fbd', rose: '#ff5f93', turq: '#25b3bd', gazon: '#5fd0a2', creme: '#fff8e4', jaune: '#ffd84f', lilas: '#c9a6f0', corr: '#d1123f' }, NB: { ciel: '#ffffff', rose: '#dcdcdc', turq: '#cfcfcf', gazon: '#ffffff', creme: '#ffffff', jaune: '#f0f0f0', lilas: '#ffffff' },
  consigne: 'Additionne les quatre scores de chaque joueur. Au golf, le plus petit total gagne : range les joueurs, du premier au dernier. Écris leurs lettres.', pouce: 'Regroupe les + d’un côté, les − de l’autre. Sous zéro, qui est le plus petit : −9 ou −2 ?',
  verifier: () => { const T = FEUILLE.map(([l, , s]) => [somme(s), l]); unique(T.map(t => t[0]), 'total'); return T.sort((a, b) => a[0] - b[0]).map(t => t[1]).join(''); },
  marque: (K, i) => K.p('M-46 -24H36L48 0L36 24H-46Z', K.nb ? '#fff' : i ? '#fff8e4' : '#ffd84f', K.o(3.6)) + K.t(-5, 3, RANG[i], 44, { w: 700 }),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, CH = 'chango', n1 = K.n1, o = K.o, { F, R, V, Q, T } = pinceau(K, 4.4), CR = c('creme'), RO = c('rose'), TU = c('turq'), GA = c('gazon'), JA = c('jaune');
    // Le ciel rose, un soleil à rayons, les collines de moquette.
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#ff86ad'], [.3, '#ffc0bf'], [.45, '#ffe6b8']]));
    if (!nb) s += K.suite(24, i => K.p('M0 0L-46 -900H46Z', '#ffffff', 'opacity=".2"').replace('<path', `<path transform="translate(836 280) rotate(${i * 15})"`)).join('');
    s += K.ro(836, 268, 204, JA, o(4)) + (nb ? '' : K.ro(836, 268, 176, '#ffe88c', ''));
    s += F('M-40 506C60 484 180 488 300 504C420 484 560 488 660 504C780 470 900 440 1090 462V1640H-40Z', TU, '#ffffff') + F('M-40 544C140 518 360 522 560 540C760 512 940 520 1090 544V1640H-40Z', GA, '#ffffff');
    if (!nb) s += K.fond('none') + K.dans('moq', '<path d="M-40 544C140 518 360 522 560 540C760 512 940 520 1090 544V1640H-40Z"/>', K.r(-40, 500, 1140, 1180, K.trame('mt', '#49b98b', { pas: 15, r: 2.4 }), 0, ''));
    // Le titre.
    const tit = (x, y, t, z, f, w = 15) => K.t(x + 5, y + 7, t, z, { F: CH, a: 'start', f: nb ? 'none' : E, q: nb ? '' : `stroke="${E}" stroke-width="${w}" stroke-linejoin="round"` }) + K.t(x, y, t, z, { F: CH, a: 'start', f: nb ? '#fff' : f, q: `stroke="${E}" stroke-width="${nb ? 7 : w}" paint-order="stroke" stroke-linejoin="round"` });
    s += K.decor(tit(70, 104, 'Mini-golf', 100, '#fff8e4').split('</text>')[0] + '</text>') + tit(70, 104, 'Mini-golf', 100, '#fff8e4').split('</text>')[1] + '</text>';
    s += K.decor(tit(70, 192, 'des dinosaures', 58, '#ffd84f', 12).split('</text>')[0] + '</text>') + tit(70, 192, 'des dinosaures', 58, '#ffd84f', 12).split('</text>')[1] + '</text>';
    // La consigne.
    s += K.consigne(70, 230, 580, 252, { z: 42, lh: 1.17, w: 600 });
    // Le grand tyrannosaure de plâtre, son club.
    s += K.g(836, 546, tyranno(K, pinceau(K, 5)));
    // ── La feuille de scores. ──
    const X = 70, Y = 562, W = 910, hh = 66, h = 102, xL = 262, xS = 340, ws = 116, xT = xS + 4 * ws; s += (nb ? '' : K.r(X + 9, Y + 12, W, hh + 6 * h, '#2b8f77', 22, 'opacity=".7"')) + K.r(X, Y, W, hh + 6 * h, CR, 22, o(5.4));
    s += K.p(`M${X} ${Y + hh}V${Y + 22}Q${X} ${Y} ${X + 22} ${Y}H${X + W - 22}Q${X + W} ${Y} ${X + W} ${Y + 22}V${Y + hh}Z`, RO, o(5.4)) + K.t(X + 134, Y + 35, 'joueur', 40, { w: 700 }) + K.t(xT + (X + W - xT) / 2, Y + 35, 'total', 42, { w: 700 });
    s += K.suite(4, i => { const x = xS + (i + .5) * ws; return K.li(x - 24, Y + 60, x - 24, Y + 7, 5) + K.p(`M${x - 22} ${Y + 6}h54q-9 13 0 26q9 13 0 24h-54Z`, JA, o(3.4)) + K.t(x + 2, Y + 32, i + 1, 40, { w: 700 }); }).join('');
    const TT = [...FEUILLE].sort((a, b) => somme(a[2]) - somme(b[2]));
    s += FEUILLE.map(([l, d, S], j) => { const y = Y + hh + j * h, m = y + h / 2; let g = (j % 2 && !nb ? K.r(X + 3, y, W - 6, h, j === 5 ? '#ffeccc' : '#ffeccc', j === 5 ? 18 : 0, '') : '') + (j ? K.li(X + 3, y, X + W - 3, y, 3) : '');
      g += K.dans('di' + j, `<rect x="${X + 3}" y="${y + 2}" width="240" height="${h - 4}"/>`, K.g(X + 88, m + 4, dinos(K, pinceau(K, 3.8))[d])) + K.ro(xL, m, 36, nb ? '#fff' : TU, o(4)) + K.t(xL, m + 2, l, 54, { w: 700, f: nb ? '#111' : '#fff' });
      g += S.map((v, i) => K.t(xS + (i + .5) * ws, m + 2, dit(v, true), 54, { w: 600 })).join('') + K.r(xT + 12, y + 11, X + W - xT - 26, h - 22, '#fff', 10, o(4)) + K.corr(K.t(xT + 62, m + 2, dit(somme(S), true), 56, { w: 700, f: K.ROUGE }) + K.t(X + W - 54, m + 2, RANG[TT.findIndex(t => t[0] === l)], 36, { w: 600, f: K.ROUGE })); return g; }).join('');
    s += K.suite(4, i => K.li(xS + (i + 1) * ws, Y + hh, xS + (i + 1) * ws, Y + hh + 6 * h - 2, 2.4, 'opacity=".45"')).join('') + K.li(xS - 24, Y + hh, xS - 24, Y + hh + 6 * h - 2, 3.4) + K.r(X, Y, W, hh + 6 * h, 'none', 22, o(5.4));
    // Le numéro sur une balle, la difficulté en trois petits drapeaux.
    s += K.ro(924, 92, 56, '#fff', o(5)) + (nb ? '' : K.suite(14, i => { const a = i * 2.4, r = 8 * Math.sqrt(i + 1.2) * 1.55; return K.ro(924 + r * Math.cos(a), 92 + r * Math.sin(a), 3.4, '#e7dcec', ''); }).join('')) + K.t(924, 94, K.n, 56, { F: CH, w: 400 });
    s += K.suite(3, i => { const x = 724 + i * 46, y = 74; return K.li(x, y + 26, x, y - 24, 5) + K.p(`M${x + 2} ${y - 24}L${x + 30} ${y - 12}L${x + 2} ${y}Z`, i < K.dur ? (nb ? '#111' : RO) : '#fff', o(3)); }).join('');
    // Ce que vaut un score sous zéro.
    s += K.r(132, 1254, 786, 50, CR, 25, o(4)) + K.t(525, 1280, 'score en dessous de 0 : mieux que prévu', 37, { w: 600 });
    // Les six cases : six trous, sur le green du bas.
    s += K.r(-30, 1500, 1110, 110, nb ? '#fff' : '#5fd0a2', 0, '');
    return s + K.cases(1378, { cote: 104, jeu: 50, marque: 34, z: 82, dessin: (x, y, k) => (nb ? '' : K.r(x + 5, y + 8, k + 6, k + 6, '#2b8f77', 22, 'opacity=".7"')) + K.r(x, y, k, k, '#fff', 20, o(5)) }) + K.pied({ z: 19.5, w: 500 }); },
  etapes: ['Je groupe les + et les −. Le T-rex : (+1) + (−8) = −7. Le parasaure : (+2) + (−6) = −4. Le diplodocus : (+4) + (−5) = −1.', 'Le stégosaure : (+5) + (−5) = 0. Le tricératops : (+5) + (−3) = +2. Le ptéranodon : (+7) + (−2) = +5.', 'Du plus petit au plus grand : −7 < −4 < −1 < 0 < +2 < +5. Plus on est loin sous zéro, plus on est petit… et plus on gagne !'] };
/** Six têtes de dinosaures en plâtre peint, dans une boîte de 150 sur 90, centrée. */
function dinos(K, { F, R, V, T }) { const o = K.o, nb = K.nb, oe = (x, y, r = 9, u = -.4) => oeil(K, x, y, r, u, .1, { e: 3 }), L = (d, e = 3.4) => K.p(d, 'none', o(e)); return {
  trex: F('M62 38C70 4 66 -36 28 -42C-4 -46 -22 -34 -34 -26C-62 -26 -76 -14 -74 4C-74 12 -66 14 -58 14L-6 16C-14 24 -40 22 -60 22C-62 36 -40 42 -10 40C10 40 22 38 34 44Z', '#ff8b6b', '#fff') + K.p('M-62 14l5 8l5 -8M-44 14l5 8l5 -8M-26 14l5 8l5 -8', '#fff', o(2.6)) + oe(6, -22, 11) + L('M-60 -8h4M-6 -36q12 -8 24 0') + (nb ? '' : R(44, -10, 7, '#ffb49c') + R(38, 14, 5, '#ffb49c')),
  triceratops: F('M10 -44C44 -58 74 -26 68 10C64 36 40 46 14 38Z', '#ffd84f', '#eee') + R(52, -24, 6, '#ff5f93', '#ccc') + R(58, 2, 6, '#ff5f93', '#ccc') + R(44, 24, 6, '#ff5f93', '#ccc') + F('M8 -22L-26 -48L-10 -14ZM26 -24L10 -56L4 -20Z', '#fff', '#fff') + F('M36 0C36 -26 4 -34 -18 -20C-40 -14 -66 0 -68 18C-68 30 -52 32 -44 28C-24 40 36 40 36 0Z', '#c9a6f0', '#fff') + F('M-50 -4L-62 -24L-36 -12Z', '#fff', '#fff') + oe(-8, -2, 10) + L('M-66 18Q-50 26 -34 18'),
  diplo: T('M48 60C58 10 44 -20 10 -22', 25, '#7fc7ff') + F('M30 -40C0 -50 -46 -38 -56 -18C-62 -4 -48 4 -30 2C0 2 30 4 36 -14C40 -26 38 -36 30 -40Z', '#7fc7ff', '#fff') + oe(4, -24, 10) + L('M-54 -8Q-34 -2 -20 -6M-46 -22h3') + (nb ? '' : R(44, 14, 5, '#b9e0ff') + R(48, 34, 5, '#b9e0ff')),
  ptera: F('M20 -14C40 -36 62 -44 78 -44C70 -24 54 -2 34 12Z', '#ff5f93', '#ddd') + F('M34 12C28 34 4 36 -8 24L-78 26L-14 6C-14 -20 8 -30 24 -20C36 -14 38 0 34 12Z', '#a5e06a', '#fff') + L('M-70 24L-6 16') + oe(12, -4, 10) + T('M18 30C22 40 22 46 20 56', 12, '#a5e06a'),
  stego: F('M22 -20L34 -54L50 -20ZM44 -10L66 -42L76 -4ZM2 -26L8 -50L24 -26Z', '#ff8b6b', '#ddd') + F('M78 44C78 0 50 -28 14 -24C-10 -24 -26 -14 -40 -6C-66 -4 -74 10 -68 22C-60 30 -30 30 -14 26C4 24 16 34 20 44Z', '#5fd0a2', '#fff') + oe(-22, 2, 9) + L('M-66 18Q-48 24 -36 16') + (nb ? '' : R(34, 2, 6, '#a3e8cb') + R(52, 20, 6, '#a3e8cb')),
  para: F('M2 -28C30 -56 62 -56 74 -40C62 -36 48 -24 34 -4Z', '#ffd84f', '#ddd') + F('M46 44C48 14 44 -22 14 -30C-8 -34 -22 -18 -34 -8C-56 -6 -74 2 -72 14C-70 24 -46 22 -30 24C-10 26 0 30 6 44Z', '#ff9fd0', '#fff') + oe(4, -10, 10) + L('M-70 12Q-50 16 -34 10M-58 2h3') + (nb ? '' : R(30, 8, 6, '#ffd0e8') + R(26, 28, 5, '#ffd0e8')) }; }
/** Le tyrannosaure géant : les pieds en (0, 0), tourné vers la gauche, prêt à putter. */
function tyranno(K, { F, R, V, T }) { const o = K.o, nb = K.nb, G = '#7fd3c4', G2 = '#5cb8aa', B = '#fff3d6', L = (d, e = 4) => K.p(d, 'none', o(e)); return K.ov(4, 4, 150, 18, nb ? '#eee' : '#2b8f77', nb ? o(3) : 'opacity=".5"')
  + F('M40 -150C90 -130 130 -90 176 -96C160 -56 100 -44 44 -70Z', G, '#fff') + F('M36 -110C80 -96 84 -50 62 -28L70 0H16L20 -40Z', G2, '#e9e9e9') + F('M60 -26q14 0 14 14V2H14V-8Z', G2, '#e9e9e9')
  + F('M-36 -250C-60 -190 -74 -130 -50 -84C-26 -48 50 -50 66 -100C80 -160 40 -200 40 -262Z', G, '#fff') + F('M-34 -216C-54 -170 -60 -126 -42 -94C-26 -74 0 -74 8 -96C16 -130 -8 -170 -8 -216Z', B, '#fff', 3.6) + L('M-48 -170Q-28 -160 -14 -168M-54 -138Q-26 -126 2 -136M-44 -106Q-20 -96 4 -104', 3)
  + F('M-44 -112C-14 -118 16 -96 6 -62L14 -10H-48L-40 -50C-58 -70 -62 -100 -44 -112Z', G, '#fff') + F('M-46 -18q-22 4 -24 20H16V-14Z', G, '#fff') + L('M-52 2v-9M-34 2v-11')
  + F('M58 -262C66 -330 30 -380 -30 -376C-64 -374 -84 -360 -100 -350C-132 -346 -146 -326 -142 -304C-140 -290 -122 -288 -108 -288H-40C-46 -272 -84 -272 -118 -274C-116 -248 -84 -238 -44 -240C-10 -240 40 -230 58 -262Z', G, '#fff') + K.p('M-124 -288l8 13l8 -13M-98 -288l8 13l8 -13M-72 -288l8 13l8 -13', '#fff', o(3)) + L('M-126 -318h6M-40 -288Q-24 -292 -18 -304') + oeil(K, -34, -328, 17, -.5, .5, { e: 4 })
  + F('M-86 -356C-76 -404 20 -414 44 -352Q-20 -372 -86 -356Z', '#ff5f93', '#d8d8d8') + F('M-84 -356Q-120 -362 -132 -346Q-100 -336 -66 -354Z', '#ffd84f', '#eee') + R(-18, -396, 7, '#ffd84f', '#eee')
  + (nb ? '' : [[30, -300, 9], [44, -276, 6], [34, -170, 9], [48, -140, 7], [30, -124, 6]].map(([x, y, r]) => R(x, y, r, '#a9e8dc')).join(''))
  + K.li(-78, -196, -132, -14, 12) + K.li(-78, -196, -132, -14, 5, '').replace(K.encre, nb ? '#fff' : '#d9dfe6') + F('M-140 -20L-112 -12L-114 2H-160Q-160 -14 -140 -20Z', '#c9d2dc', '#ddd') + T('M-18 -204C-40 -196 -54 -186 -74 -178M10 -196C-10 -170 -40 -162 -72 -160', 13, G) + R(-190, -8, 13, '#fff')
  + L('M20 -354l8 14l-6 8l10 12M56 -96l-14 8l2 12l-12 6', 3); }

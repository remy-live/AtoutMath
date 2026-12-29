// VRAIMENT PARALLÈLES ? — neuf fois deux traces de ski coupées par une route, et deux angles. On barre les figures où les traces ne sont pas parallèles ; les cinq lettres qui restent font le mot.
// L'ŒIL NE DIT RIEN, exprès : les neuf figures sont tracées avec deux traces parallèles, et l'élan prévient qu'elles ne sont pas en vraie grandeur. (Un lecteur résolvait la page à la règle quand elles étaient vraies.)
// Les pièges : 71° et 67°, presque égaux ; deux angles égaux mais du même côté de la route, entre les traces (95° et 95° : il faudrait que leur somme fasse 180°) ; 72° et 108°, différents et pourtant parallèles, car 180 − 108 = 72.
// Unicité : verifier() ne juge que par les nombres, au même coin de la route ; il exige que le dessin reste à 5° près de ce qu'il annonce ; parmi les mots de cinq lettres qu'on peut garder dans l'ordre, le dictionnaire n'en connaît qu'un.
import { mesure } from '../maths.mjs';
import { aplats, croise, M, RIEN, secteur, vers } from '../outils-5-09.mjs';
// [lettre, inclinaison de la première trace, les deux angles : [sens sur la trace, sens sur la route, mesure, où s'écrit le nombre], décalage de la route, hauteur des deux traces]
const FIGURES = [['C', 5, [[1, -1, 62], [-1, 1, 62]], 16, 78, 184], ['L', 3, [[1, 1, 71], [1, 1, 67]], 0, 82, 186], ['H', 4, [[1, 1, 118, .3, 88], [1, 1, 118, .32, 84]], 4, 90, 190], ['U', 3, [[1, -1, 108, .24, 100], [1, 1, 72, .3, 98]], -20, 74, 200], ['G', 9, [[1, -1, 95, .36, 92], [1, 1, 95, .2, 98]], -24, 70, 200], ['M', 6, [[-1, -1, 123, .34, 88], [1, 1, 127, .42, 78]], 4, 82, 194], ['T', 5, [[1, 1, 57], [-1, -1, 57, .4, 88]], 10, 86, 168], ['V', 2, [[1, 1, 65], [-1, 1, 125]], 2, 82, 186], ['E', 4, [[1, 1, 125, .26, 94], [1, -1, 55, .5, 80]], 6, 88, 168]];
/** La mesure ramenée au même coin de la route. */
const coin = ([s, u, v]) => s * u > 0 ? v : 180 - v;
/** La figure tracée : deux droites TOUJOURS parallèles, la sécante (inclinée de la moyenne des deux mesures), les deux sommets, les deux angles (sommet, côté, côté). */
const trace = ([, a1, [p, r], dx, y1, y2]) => { const P1 = [150, y1], P2 = [150, y2], [s1, u1, v1] = p, [s2, u2, v2] = r, t = a1 + (coin(p) + coin(r)) / 2, a2 = a1, m = [150 + dx, (y1 + y2) / 2], A = croise(P1, vers(P1, a1, 9), m, vers(m, t, 9)), B = croise(P2, vers(P2, a2, 9), m, vers(m, t, 9)), ray = (a, s) => s > 0 ? a : a + 180; return { a1, a2, t, m, P1, P2, angles: [[A, ray(a1, s1), ray(t, u1), v1], [B, ray(a2, s2), ray(t, u2), v2]] }; };
/** Les traces sont parallèles si l'angle de la route avec chacune, ramené au même coin, est le même : c'est ce que fait l'élève. */
const paralleles = (f) => { for (const [S, p, q, v] of trace(f).angles) if (Math.abs(mesure(vers(S, p, 90), S, vers(S, q, 90)) - v) > 5.01) throw new Error('la figure est trop loin de ' + v); const d = Math.abs(coin(f[2][0]) - coin(f[2][1])); if (d > .01 && d < 3.9) throw new Error('presque égaux : ' + f[0]); return d < .01; };
export default { nom: 'Vraiment parallèles ?', reponse: 'CHUTE', dur: 2, maths: ['reconnaître des parallèles par leurs angles'], mecanisme: 'barrer les fausses parallèles', monde: 'un énorme bonnet tricoté posé sur la neige, des traces de ski de fond et un élan', source: '5e, chapitre 9',
  police: 'nunito', polices: ['bowlby-one'], C: { encre: '#152a52', laine: '#cf2355', laine2: '#a5163f', creme: '#fff6e8', neige: '#ffffff', glace: '#d3e6f5', bleu: '#5c9fd6', moutarde: '#f3b02c', corr: '#0b7d4b' }, NB: { laine: '#ffffff', laine2: '#dddddd', creme: '#ffffff', glace: '#ffffff', bleu: '#bbbbbb', moutarde: '#ffffff' },
  consigne: 'Barre les figures où les deux traces de ski ne sont pas parallèles. Écris dans l’ordre les cinq lettres qui restent.', pouce: 'Ramène les deux angles au même coin de la route : sont-ils égaux ?',
  verifier: () => FIGURES.filter(paralleles).map(f => f[0]).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { F, R, V, Q, T, L, D } = aplats(K, { nb: 4 }), G = 'bowlby-one', n1 = K.n1, q = K.alea(84);
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#8fc1e3'], [.3, '#d3e6f5'], [1, '#c3dcf0']]));
    if (!nb) s += K.suite(70, () => K.ro(q(-20, 1070), q(-20, 1330), q(2, 6), '#ffffff', 'stroke="none" opacity=".8"')).join('');
    // ── Le bonnet : un dôme de grosses mailles, une frise, le revers, le pompon. ──
    const maille = K.motif('maille', 26, 24, `<rect width="26" height="24" fill="${nb ? '#fff' : '#cf2355'}"/><path d="M1 2L13 15L25 2V12L13 25L1 12ZM1 -22L13 -9L25 -22V-12L13 1L1 -12Z" fill="${nb ? '#fff' : '#dd3f6c'}" stroke="${nb ? '#e2e2e2' : '#b81c49'}" stroke-width="2"/>`), dome = 'M88 322C78 130 270 44 525 44C780 44 972 130 962 322Z';
    s += K.avec(K.fx.ombre(0, 12, 10, .25, '#152a52'), K.p(dome, maille, nb ? K.o(5) : RIEN));
    // La frise : des sapins et des losanges au point de jacquard.
    const point = (x, y, L8, f) => L8.flatMap((l, j) => [...l].map((k, i) => k === '#' ? K.r(x + i * 9, y + j * 8, 9.4, 8.4, f, 0, RIEN) : '')).join(''), sapin = ['...#...', '..###..', '...#...', '..###..', '.#####.', '..###..', '.#####.', '#######', '...#...'], losange = ['..#..', '.###.', '##.##', '.###.', '..#..'];
    s += K.dans('dome', `<path d="${dome}"/>`, D(K.p('M700 30C900 90 990 200 966 330H1000V20Z', '#a5163f', 'stroke="none" opacity=".35"')) + K.r(60, 252, 930, 74, nb ? '#fff' : '#fff6e8', 0, nb ? K.o(3) : RIEN) + K.suite(10, i => i % 2 ? point(110 + i * 94 - 22, 270, losange, nb ? '#999' : '#cf2355') : point(110 + i * 94 - 31, 254, sapin, nb ? '#777' : '#1f6b66')).join('') + K.p('M60 248H990M60 330H990', 'none', K.o(6, 'stroke-dasharray="9 9"', nb ? '#111' : '#f3b02c')));
    s += D(K.p(dome, 'none', K.o(5)));
    const pompon = K.suite(34, i => { const a = i * 360 / 34, r = 62 + (i * 7 % 5) * 5; return `${i ? 'L' : 'M'}${M(vers([525, 40], a, r))}L${M(vers([525, 40], a + 5.3, 50))}`; }).join('') + 'Z';
    s += K.p(pompon, nb ? '#fff' : '#fff6e8', K.o(4)) + K.p(K.suite(9, i => { const a = vers([525, 40], i * 40, 14 + i % 3 * 9); return `M${M(a)}L${M(vers(a, i * 40 + 20, 16))}`; }).join(''), 'none', K.o(4, '', nb ? '#999' : '#d9c7a8'));
    // Le titre, tricoté dessus.
    const ti = (x, y, t, z) => K.t(x, y, t, z, { F: G, f: nb ? '#fff' : '#fff6e8', q: `stroke="${E}" stroke-width="${nb ? 8 : 12}" stroke-linejoin="round" paint-order="stroke"` });
    s += ti(525, 140, 'Vraiment', 70) + ti(525, 210, 'parallèles ?', 78);
    // Le revers à côtes, où la consigne est écrite.
    s += K.p('M52 330Q52 316 68 316H982Q998 316 998 330V470Q998 486 982 486H68Q52 486 52 470Z', nb ? '#fff' : '#fff6e8', K.o(5)) + K.suite(30, i => i < 1 || i > 29 ? '' : K.p(`M${68 + i * 31.5} 321V331M${68 + i * 31.5} 471V481`, 'none', K.o(4, '', nb ? '#bbb' : '#e9c9a4'))).join('');
    s += K.consigne(72, 324, 906, 154, { z: 42, w: 700, lh: 1.14, a: 'center', v: 'center' });
    s += R(112, 92, 45, '#f3b02c', '#ffffff', 5) + K.t(112, 93, K.n, 46, { w: 900 }) + K.points(858, 84, { pas: 48, signe: (x, y, p) => K.g(x, y, K.ro(0, -21, 7, p ? nb ? '#111' : '#fff6e8' : nb ? '#fff' : '#eaf3fa', K.o(3)) + K.p('M-17 12C-19 -20 19 -20 17 12Z', p ? nb ? '#111' : '#cf2355' : nb ? '#fff' : '#eaf3fa', K.o(3.4)) + K.r(-20, 9, 40, 12, p ? nb ? '#111' : '#fff6e8' : nb ? '#fff' : '#eaf3fa', 5, K.o(3.4))) });
    // ── Les neuf figures, chacune sur sa plaque de neige, la lettre sur un petit bonnet. ──
    const X = (i) => 66 + (i % 3) * 309, Y = (i) => 502 + (i / 3 | 0) * 246, w = 300, h = 232;
    s += FIGURES.map((f, i) => { const { a1, a2, t, m, P1, P2, angles } = trace(f), long = (p, a) => `M${M(vers(p, a, 400))}L${M(vers(p, a + 180, 400))}`, ok = paralleles(f);
      let g = D(K.r(3, 7, w, h, '#8db6d8', 26, RIEN)) + K.r(0, 0, w, h, '#ffffff', 26, nb ? K.o(4) : RIEN);
      const dedans = [[P1, a1], [P2, a2]].map(([p, a]) => `<path d="${long(p, a)}" fill="none" stroke="${nb ? '#e3e3e3' : '#c4dcf0'}" stroke-width="24"/>`).join('') + D(`<path d="${long(m, t)}" fill="none" stroke="#fbd8a0" stroke-width="22"/>`)
        + angles.map(([S, p, r]) => { const e = ((r - p) % 360 + 360) % 360, [u, v] = e < 180 ? [p, p + e] : [r, r + 360 - e]; return K.p(secteur(S, 44, u, v), nb ? '#fff' : '#f3b02c', K.o(4)); }).join('')
        + [[P1, a1], [P2, a2], [m, t]].map(([p, a]) => `<path d="${long(p, a)}" fill="none" ${K.o(6)}/>`).join('');
      g += K.dans('n' + i, `<rect x="6" y="6" width="${w - 12}" height="${h - 12}" rx="22"/>`, dedans);
      g += angles.map(([S, p, r, v], j) => { const [, , , k = .5, d = v < 90 ? 86 : 74] = f[2][j], e = ((r - p) % 360 + 360) % 360, b = e < 180 ? p + e * k : p - (360 - e) * k, o = vers(S, b, d); return K.t(o[0] + 4, o[1] + 1, v + '°', 38, { w: 800, halo: '#fff', he: 9 }); }).join('');
      const bon = ['#cf2355', '#1f6b66', '#f3b02c', '#5c9fd6'][(i * 3 + (i / 3 | 0)) % 4], clair = bon === '#f3b02c';
      g += K.g(38, 40, K.ro(0, -45, 12, '#fff', K.o(3.6)) + K.p('M-40 12C-44 -50 44 -50 40 12Z', nb ? '#fff' : bon, K.o(4)) + K.r(-46, 6, 92, 20, nb ? '#fff' : '#fff6e8', 9, K.o(4)) + K.ro(0, -13, 23, '#fff', K.o(3)) + K.t(0, -12, f[0], 38, { w: 900 }));
      if (!ok) g += K.corr(K.p(`M20 ${h - 16}L${w - 16} 20`, 'none', K.o(10, '', K.ROUGE))); else g += K.corr(K.r(2, 2, w - 4, h - 4, 'none', 25, K.o(8, '', K.ROUGE)));
      return K.g(X(i), Y(i), g); }).join('');
    // ── La colline du bas : l'élan qui doute, son conseil, les cases. ──
    s += K.p('M-40 1290C140 1226 300 1244 470 1274C700 1312 900 1262 1090 1240V1640H-40Z', '#ffffff', nb ? K.o(4) : RIEN) + D(K.p('M-40 1330C120 1290 260 1420 520 1440C760 1456 940 1400 1090 1420V1640H-40Z', '#e4eff9', RIEN));
    s += K.g(188, 1492, elan(K, { F, R, V, L, T }), 1.02);
    s += K.p('M392 1254H940Q966 1254 966 1280V1318Q966 1344 940 1344H392Q366 1344 366 1322L322 1318L366 1290V1280Q366 1254 392 1254Z', '#fff', K.o(4.4)) + K.t(666, 1280, 'Figures pas en vraie grandeur :', 37, { w: 800, ls: -.7 }) + K.t(666, 1320, 'fie-toi aux nombres !', 39, { w: 800 });
    return s + K.cases(1374, { x: 672, cote: 102, jeu: 22, z: 72, dessin: (x, y, k) => D(K.r(x + 4, y + 7, k, k, '#8db6d8', 16, RIEN)) + K.r(x, y, k, k, '#fff', 16, K.o(5)) }) + K.pied({ z: 20, w: 700 }); },
  etapes: ['Parallèles : 62 et 62 (Z), 118 et 118 (F), 57 et 57 (l’opposé de l’un fait un F avec l’autre), puis 108 et 72, 125 et 55, car 180 − 108 = 72 et 180 − 125 = 55.', 'À barrer : 71 et 67, 123 et 127, presque égaux ; 65 et 125, car 180 − 125 = 55.', 'Et 95 et 95 ? Du même côté, entre les traces : il faudrait une somme de 180. Barrée !'] };
/** L'élan au bonnet, de face, qui lève un sourcil ; le bas de la fourrure en (0, 0). */
function elan(K, { F, R, V, L, T }) { const nb = K.nb, E = K.encre, br = '#8a5a3c', cl = '#c79a72', o = (d, f, g = '#ffffff') => K.p(d, nb ? g : f, K.o(4.4));
  const bois = (g) => K.g(0, 0, o('M44 -176C70 -186 76 -204 74 -226C86 -224 90 -212 90 -204C98 -222 98 -236 92 -254C108 -250 112 -234 110 -220C120 -230 124 -244 120 -258C138 -244 138 -214 124 -192C112 -172 80 -154 50 -152Z', '#e8cfa6'), 1, 0, g);
  return bois(1) + bois(-1) + o('M-104 0C-104 -70 -64 -92 0 -92C64 -92 104 -70 104 0Z', '#5c9fd6') + o('M-62 -152C-92 -170 -112 -160 -112 -150C-104 -136 -80 -132 -60 -136ZM62 -152C92 -170 112 -160 112 -150C104 -136 80 -132 60 -136Z', br, '#dddddd')
    + o('M-60 -150C-60 -196 60 -196 60 -150C60 -124 54 -110 56 -88C58 -56 34 -36 0 -36C-34 -36 -58 -56 -56 -88C-54 -110 -60 -124 -60 -150Z', br) + o('M-52 -92C-46 -112 46 -112 52 -92C62 -58 38 -34 0 -34C-38 -34 -62 -58 -52 -92Z', cl) + K.ov(-20, -82, 7, 10, E, RIEN) + K.ov(20, -82, 7, 10, E, RIEN) + K.p('M-20 -54Q-4 -44 22 -58', 'none', K.o(4.6))
    + K.ro(-26, -136, 14, '#fff', K.o(3.4)) + K.ro(26, -136, 14, '#fff', K.o(3.4)) + K.ro(-20, -138, 6.4, E, RIEN) + K.ro(32, -138, 6.4, E, RIEN) + K.p('M-42 -156L-12 -152M12 -160Q28 -172 44 -160', 'none', K.o(5))
    + K.ro(0, -248, 17, '#fff', K.o(4)) + o('M-56 -170C-58 -248 58 -248 56 -170Z', '#cf2355') + K.p('M-46 -204L-30 -190L-14 -204L2 -190L18 -204L34 -190L48 -204', 'none', K.o(6, '', nb ? '#999' : '#fff6e8')) + K.r(-64, -180, 128, 24, nb ? '#fff' : '#fff6e8', 11, K.o(4.4)) + o('M-78 -44C-40 -26 40 -26 78 -44L84 -18C40 2 -40 2 -84 -18Z', '#f3b02c') + o('M34 -16L74 -22L88 6H40Z', '#f3b02c'); }

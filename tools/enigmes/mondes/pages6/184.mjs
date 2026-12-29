// MÉTÉO DES DUNES — la courbe d'une journée est la crête d'une dune, onze drapeaux y sont plantés. Chaque phrase (une heure, un maximum, « 14 °C et ça baisse ») désigne un point : on écrit la lettre de son drapeau.
// Les pièges : lire 20 °C quand on demande 20 h (S) ou 14 h quand on demande 14 °C (O) ; prendre la température quand elle monte alors que la phrase dit qu'elle baisse (N, L) ; un interlignage de 2 °C.
// Unicité : verifier() cherche parmi les treize points de la courbe DESSINÉE ceux qui satisfont la phrase, et en exige un seul, avec son drapeau. Les erreurs mêlées n'écrivent aucun mot (essayées au dictionnaire).
import { RIEN, boules, crayon, deux, doux, exige, n1, oeil, pastille, seul, signes, suite, titre } from '../outils-6-19.mjs';
const T2 = [16, 14, 12, 14, 18, 22, 26, 28, 30, 26, 22, 20, 18], DRAPEAUX = [, 'R', 'M', 'N', 'A', 'B', 'L', 'O', 'E', 'U', 'D', 'S'];
const X0 = 152, PX = 67, Y0 = 816, PY = 19.8, X = (h) => X0 + h / 2 * PX, Y = (t) => Y0 - (t - 10) * PY, I = '\u00a0';
const PHRASES = [[`Il est 10${I}h : au bain${I}!`, p => p.h === 10], ['Température maximale.', p => p.t === Math.max(...T2)], [`Il fait 14${I}°C et ça baisse.`, p => p.t === 14 && p.pente < 0], ['Température minimale.', p => p.t === Math.min(...T2)], [`Il fait 26${I}°C et ça baisse.`, p => p.t === 26 && p.pente < 0], [`Il est 20${I}h : une glace${I}!`, p => p.h === 20], [`Il fait 18${I}°C et ça monte.`, p => p.t === 18 && p.pente > 0]];
/** Les treize points de la courbe ; la pente est celle du segment qui arrive et de celui qui repart. */
const POINTS = T2.map((t, i) => ({ i, h: 2 * i, t, l: DRAPEAUX[i], pente: Math.sign((T2[i + 1] ?? t) - (T2[i - 1] ?? t)) })), point = ([, f]) => seul(POINTS, f, 'le point de la courbe');
/** La crête de la dune : une courbe qui passe par les points sans jamais les dépasser (tangentes de Fritsch et Carlson) : le sommet est bien à 16 h, le creux à 4 h. */
const crete = () => { const d = T2.slice(1).map((t, i) => t - T2[i]), m = T2.map((_, i) => i === 0 ? d[0] : i === 12 ? d[11] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i])); return T2.map((t, i) => i ? `C${n1(X(2 * i - 2) + PX / 3)} ${n1(Y(T2[i - 1] + m[i - 1] / 3))} ${n1(X(2 * i) - PX / 3)} ${n1(Y(t - m[i] / 3))} ${n1(X(2 * i))} ${n1(Y(t))}` : `M${X(0)} ${n1(Y(t))}`).join(''); };
export default { nom: 'Météo des dunes', reponse: 'BERMUDA', dur: 2, maths: ['lire une courbe : une heure, une température, un maximum'], mecanisme: 'une phrase, un drapeau sur la courbe', monde: 'une plage, une dune qui est une courbe, un ours polaire en vacances qui fait la météo', source: '6e, chapitre 19',
  police: 'quicksand', polices: ['shrikhand', 'rubik'], C: { encre: '#12315a', ciel: '#7fd6d8', dune: '#f0b45f', sable: '#fbe3ad', corail: '#ff6b57', blanc: '#ffffff', mer: '#2aa3b5', jaune: '#ffd34f', corr: '#c4127a' },
  NB: { ciel: '#ffffff', dune: '#e6e6e6', sable: '#ffffff', corail: '#c4c4c4', mer: '#ffffff', jaune: '#ffffff' },
  consigne: 'La courbe donne la température d’une journée. Trouve le drapeau de chaque phrase, écris sa lettre.', pouce: 'Les heures sont en bas, les degrés à gauche. Entre 10 et 20, combien d’intervalles ?',
  verifier: () => { exige(POINTS.every(p => p.t % 2 === 0), 'un point hors du quadrillage'); return PHRASES.map(p => { const q = point(p); exige(q.l, 'un point sans drapeau'); return q.l; }).join(''); },
  marque: (K, i) => K.ro(0, 0, 25, K.c('corail'), K.o(3.6)) + K.t(0, 1, i + 1, 36, { w: 700, F: 'rubik' }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, G = 'shrikhand', P = crayon(K, 4), { A, F, Fr, Fv, Fq, T, D, O, C } = P;
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#58c6cf'], [.32, '#a9e5dc'], [.52, '#f3f7df']]));
    s += C(K.ro(906, 118, 210, '#ffffff', `${RIEN} opacity=".28"`) + [[-20, 330, 1.1], [600, 60, .8]].map(([x, y, k]) => K.g(x, y, K.p(boules([[40, 0, 30], [80, -14, 40], [126, -4, 32], [80, 10, 34]]), '#ffffff', `${RIEN} opacity=".5"`), k)).join(''));
    // ── Le titre, la consigne, et la station météo de l'ours. ──
    s += titre(K, 66, 112, 'Météo des dunes', 92, { F: G, a: 'start', f: '#ffffff', ombre: '#12315a', dx: 5, dy: 7, bord: '#12315a', be: 11 });
    s += K.consigne(66, 172, 720, 164, { z: 43, w: 700, lh: 1.16, v: 'center' });
    s += K.g(888, 326, station(K, P));
    // ── La dune : tout ce qui est sous la courbe. Puis le quadrillage, par-dessus, comme une vitre. ──
    const d = crete(), haut = Y(30) - 34;
    s += C(K.p(`${d}V1000H${X(0)}Z`, K.degrade('dune', [[0, '#f7c777'], [1, '#e89f4c']]), RIEN) + K.dans('dun', `<path d="${d}V1000H${X(0)}Z"/>`, suite(9, i => K.p(`M130 ${560 + i * 34}Q320 ${590 + i * 34} 520 ${548 + i * 34}T980 ${566 + i * 34}`, 'none', K.o(3, 'opacity=".5"', '#d98f3f'))).join(''))) + (nb ? K.p(`${d}V${Y0}H${X(0)}Z`, '#ececec', RIEN) : '');
    s += suite(13, i => K.p(`M${X(2 * i)} ${Y0}V${haut + 12}`, 'none', K.o(i % 2 ? 1.8 : 2.8, '', nb ? '#999' : i % 2 ? '#7fa9b8' : '#4f8199'))).join('') + suite(11, i => K.p(`M${X0} ${n1(Y(10 + 2 * i))}H${X(24)}`, 'none', K.o(i % 5 ? 1.8 : 3.2, '', nb ? (i % 5 ? '#999' : '#666') : i % 5 ? '#7fa9b8' : '#4f8199'))).join('');
    s += K.p(d, 'none', K.o(7));
    // Les axes, leurs nombres, leurs noms.
    s += K.p(`M${X0} ${Y0}V${haut - 6}m-10 14l10 -14l10 14M${X0} ${Y0}H${X(24) + 30}m-14 -10l14 10l-14 10`, 'none', K.o(5)) + suite(11, i => K.p(`M${X0 - (i % 5 ? 8 : 14)} ${n1(Y(10 + 2 * i))}H${X0}`, 'none', K.o(i % 5 ? 3 : 4.4))).join('') + suite(13, i => K.p(`M${X(2 * i)} ${Y0}v${i % 2 ? 8 : 14}`, 'none', K.o(i % 2 ? 3 : 4.4))).join('');
    // ── La plage, le bord de l'eau, le quai des phrases. ──
    s += (nb ? K.r(-40, Y0 + 4, 1130, 800, '#ffffff', 0, RIEN) : A(`M-40 ${Y0 + 8}H1090V1640H-40Z`, c('sable'))) + K.p(`M${X0} ${Y0}H${X(24) + 30}m-14 -10l14 10l-14 10`, 'none', K.o(5)) + suite(13, i => K.p(`M${X(2 * i)} ${Y0}v${i % 2 ? 8 : 14}`, 'none', K.o(i % 2 ? 3 : 4.4))).join('');
    s += [10, 20, 30].map(v => K.t(X0 - 20, Y(v) + 1, v, 40, { a: 'end', w: 700, F: 'rubik' })).join('') + suite(7, i => K.t(X(4 * i) - (i === 6 ? 12 : 0), Y0 + 38, `${4 * i}${I}h`, 38, { w: 700, F: 'rubik' })).join('') + K.t(X0 + 16, haut - 8, 'température, en °C', 36, { a: 'start', w: 700 });
    // ── Les drapeaux : la hampe sur le point, la lettre en haut. ──
    s += POINTS.filter(p => p.l).map(p => { const x = X(p.h), y = Y(p.t); return K.p(`M${x} ${n1(y)}v-34`, 'none', K.o(5)) + K.ro(x, y, 8.5, c('corail'), K.o(3.6)) + pastille(K, x, y - 54, p.l, 24.5, { F: 'rubik', z: 44 }) + (PHRASES.some(q => point(q) === p) ? K.corr(K.ro(x, y - 54, 31, 'none', K.o(7, '', nb ? '#555' : K.ROUGE))) : ''); }).join('');
    // ── Sept phrases sur une longue serviette ; l'ours, dans sa chaise longue. ──
    const hy = 906, hl = 58; s += C(K.p(`M78 ${hy - 14}H620V${hy + 7 * hl + 22}H78Z`, '#d9b36c', 'stroke="none" opacity=".6"')) + F(`M66 ${hy - 24}H610V${hy + 7 * hl + 10}H66Z`, '#ffffff') + suite(7, i => i % 2 ? '' : A(`M68 ${hy - 6 + i * hl}H608V${hy - 6 + (i + 1) * hl}H68Z`, '#d6f1ee', '#f0f0f0', K.nb ? '' : '')).join('') + K.p(`M66 ${hy - 6}H610M66 ${hy - 6 + 7 * hl}H610`, 'none', K.o(3)) + suite(18, i => D(`M${82 + i * 30} ${hy + 7 * hl + 10}v11`, 4)).join('');
    s += PHRASES.map((p, i) => { const y = hy + 24 + i * hl; return K.ro(100, y, 23, c('corail'), K.o(3.4)) + K.t(100, y + 1, i + 1, 36, { w: 700, F: 'rubik' }) + K.t(136, y + 1, p[0], 37, { a: 'start', w: 700, ls: -.4 }); }).join('');
    s += K.g(806, 1318, ours(K, P));
    s += C(K.p('M-40 1356Q240 1338 525 1352T1090 1344V1640H-40Z', '#2aa3b5', RIEN) + K.p('M-40 1356Q240 1338 525 1352T1090 1344', 'none', K.o(12, '', '#ffffff'))) + (nb ? D('M-40 1352Q240 1334 525 1348T1090 1340', 3) : '');
    s += K.cases(1392, { cote: 100, jeu: 30, z: 80, marque: 28, dessin: (x, y, k) => K.r(x, y, k, k, '#fff', 14, K.o(5)) });
    return s + K.pied({ z: 18.5, w: 700 }); },
  etapes: ['Entre 10 et 20, cinq intervalles : une ligne tous les 2 °C. En bas, un trait toutes les 2 heures.', '1 : 10 h, B. 2 : le plus haut, 30 °C à 16 h, E. 3 : 14 °C en descendant, à 2 h, R. 4 : le plus bas, 12 °C à 4 h, M.', '5 : 26 °C en descendant, à 18 h, U. 6 : 20 h (et non 20 °C), D. 7 : 18 °C en montant, à 8 h, A.', 'Voilà ce qu’il a oublié sur la banquise : son BERMUDA.'] };
/** La station : un mât, sa manche à air, son moulinet, la boîte blanche qui porte le numéro ; le pied en (0, 0). */
function station(K, P) { const nb = K.nb, { F, Fr, Fq, D, T, C } = P, R = K.c('corail');
  return Fq(-104, -2, 340, 18, '#c98b4a', 4) + F('M84 16L236 96V74L112 16Z', '#c98b4a') + T('M0 -4V-250', 11, '#ffffff') + D('M-40 -262H40M0 -250V-262', 5) + [-40, 40].map(x => K.p(`M${x - 15} -262A15 15 0 0 0 ${x + 15} -262Z`, nb ? '#fff' : '#ffd34f', K.o(3.6))).join('') + F('M6 -226L78 -238L80 -186L6 -196Z', R, '#c4c4c4') + F('M24 -229L48 -233V-190L24 -193.500Z', '#ffffff', '#ffffff', 3) + D('M8 -226V-196', 5)
    + F('M-78 -148L0 -178L78 -148Z', R, '#c4c4c4') + Fq(-68, -148, 136, 128, '#ffffff', 6) + D('M-52 -134H52', 3) + K.t(0, -103, K.n, 54, { F: 'rubik', w: 700 }) + signes(K, -40, -48, 40, (p) => K.p('M0 -20C8 -6 13 0 13 8A13 13 0 0 1 -13 8C-13 0 -8 -6 0 -20Z', p ? (nb ? '#111' : '#ffd34f') : '#ffffff', K.o(3.4))); }
/** L'ours polaire dans sa chaise longue, le bas en (0, 0), 350 de large : lunettes de soleil, chapeau de paille, cornet. */
function ours(K, P) { const nb = K.nb, c = K.c, { F, Fr, Fv, Fq, T, D, C } = P, W = '#ffffff', W2 = nb ? '#ffffff' : '#e6f0f2', R = c('corail');
  // Le parasol, derrière ; la chaise, sa toile rayée.
  let s = T('M96 -10L60 -330', 9, '#c98b4a') + F('M-116 -300C-86 -398 40 -440 160 -384C196 -366 214 -330 214 -300L160 -318L104 -314L46 -300L-10 -290L-62 -286Z', R, '#c4c4c4') + F('M46 -409C100 -412 140 -396 160 -318L104 -314C98 -350 78 -388 46 -409Z', W) + F('M46 -409C4 -394 -26 -350 -10 -290L-62 -286C-66 -340 -14 -396 46 -409Z', W);
  s += C(K.ov(0, 6, 190, 14, '#e2c27f', RIEN)) + T('M-150 0L112 -206M-110 -92L-10 0', 11, '#c98b4a') + T('M148 0L20 -118', 11, '#c98b4a');
  s += F('M124 -214L-128 -20C-104 -8 -64 -14 -40 -34L150 -186Z', '#ffd34f', '#ffffff');
  // Le corps calé dans la toile, les jambes au soleil.
  s += F('M112 -196C146 -150 116 -84 56 -62C10 -44 -46 -44 -70 -62C-84 -92 -46 -128 0 -150C36 -170 78 -204 112 -196Z', W) + T('M-20 -80C-70 -96 -104 -90 -134 -66', 34, W) + F('M-150 -98C-168 -92 -172 -64 -160 -44C-146 -34 -128 -42 -126 -60C-126 -80 -134 -98 -150 -98Z', W) + D('M-154 -84v10M-158 -66v8', 3.4);
  s += T('M34 -66C-10 -78 -56 -70 -92 -40', 34, W) + F('M-108 -72C-126 -66 -130 -38 -118 -20C-104 -10 -86 -18 -84 -36C-84 -56 -92 -72 -108 -72Z', W) + D('M-112 -58v10M-116 -40v8', 3.4);
  // Le bermuda rayé manque, justement ; la bouée canard aussi. Le bras tient un cornet.
  s += T('M66 -154C34 -128 4 -136 -14 -168', 28, W) + K.g(-22, -190, F('M-17 0H17L0 52Z', '#e7a553') + D('M-10 4L8 28M10 4L-8 28', 2.6) + F(boules([[0, -14, 21]]), '#f7a6b8', '#dddddd') + Fr(0, -42, 17, '#bdf0dc', '#ffffff'), 1, -12) + F('M-32 -176C-36 -160 -22 -148 -8 -152C4 -156 6 -170 -2 -178Z', W);
  // La tête, le museau, les lunettes, le chapeau de paille.
  s += K.g(104, -238, [-1, 1].map(k => Fr(k * 50, -40, 18, W)).join('') + F('M0 -62C46 -62 66 -34 64 0C64 36 36 56 0 56S-64 36 -64 0C-66 -34 -46 -62 0 -62Z', W) + F('M0 8C24 6 38 18 36 32C34 46 18 52 0 52S-34 46 -36 32C-38 18 -24 6 0 8Z', W2, '#ffffff', 3) + F('M-13 12Q0 6 13 12Q12 24 0 28Q-12 24 -13 12Z', K.encre, '#111111', 3) + D('M0 28V34M-14 36Q0 48 14 36', 3.6) + D('M-60 -10H60', 5) + F('M-50 -14H-8Q-6 10 -28 12Q-50 10 -50 -14Z', '#12315a', '#555555') + F('M50 -14H8Q6 10 28 12Q50 10 50 -14Z', '#12315a', '#555555') + C(K.p('M-42 -9l12 0l-10 12zM16 -9l12 0l-10 12z', '#7fd6d8', RIEN)), .96, -10);
  return s + K.g(96, -290, F('M-86 6C-50 -14 50 -14 86 6C50 26 -50 26 -86 6Z', '#f3cf7a') + F('M-44 4C-46 -40 46 -40 44 4Q0 16 -44 4Z', '#f3cf7a') + F('M-45 -8Q0 6 45 -8L44 4Q0 16 -44 4Z', R, '#c4c4c4', 3.4), .92, -10); }

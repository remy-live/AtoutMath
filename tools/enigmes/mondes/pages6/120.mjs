// LA MARELLE GÉANTE — repeindre une marelle : deux grands rectangles en bleu, huit carrés en jaune. Aires, sommes, m² et dm², nombre de pots (arrondi au pot du dessus), prix ; le total est le code.
// Les pièges : 500 dm² pris pour 50 m² ; 32 : 5 arrondi à 6 pots, et la dernière case reste grise ; les dimensions de la Terre, en dm ; un tour au lieu d'une aire.
// Unicité : verifier() relit les côtés sur la marelle DESSINÉE à l'échelle, les compare aux longueurs écrites, refait la commande, et contrôle la somme des chiffres affichée. L'élève a donc deux façons de savoir s'il s'est trompé.
import { RIEN, aire, casesEn, cote, crayon, droit, enCm2, enseigne, exige, suite } from '../outils-6-12.mjs';
const U = 43, X0 = 106, Y0 = 498, P4 = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
// La marelle, en mètres, le Ciel en haut ; ce que la page écrit : [longueur, largeur, unité].
const CIEL = { Q: P4(0, 0, 4, 3), dit: [4, 3, 'm'] }, TERRE = { Q: P4(0, 15, 4, 2), dit: [40, 20, 'dm'] }, CASES = [[1, 13], [1, 11], [1, 9], [0, 7], [2, 7], [1, 5], [0, 3], [2, 3]].map(([x, y]) => ({ Q: P4(x, y, 2, 2), dit: [2, 2, 'm'] }));
const POT = [500, 'dm²'], PRIX = { bleu: 37, jaune: 29 }, SOMME = 9;
const m2 = (r) => { const [L, l, u] = r.dit, a = enCm2(L * l, u) / 10000; exige(a === aire(r.Q), 'longueurs écrites et dessin'); return a; };
const commande = () => { const pot = enCm2(...POT) / 10000, A = { bleu: m2(CIEL) + m2(TERRE), jaune: CASES.reduce((s, c) => s + m2(c), 0) }, N = {}, E = {}; for (const k in A) { N[k] = Math.ceil(A[k] / pot); E[k] = N[k] * PRIX[k]; } return { A, N, E, total: E.bleu + E.jaune }; };
export default { nom: 'La marelle géante', reponse: '351', dur: 3, maths: ['aires, m² et dm² : un problème à étapes'], mecanisme: 'une commande de peinture à remplir', monde: 'une cour d’école vue d’une montgolfière, deux renards et leurs pots de peinture', source: '6e, chapitre 12',
  police: 'fredoka', polices: ['bowlby-one'], C: { encre: '#1f2a44', bitume: '#93a7bd', craie: '#fdfdf8', bleu: '#7cc4ee', jaune: '#ffd95a', rouge: '#ef5a43', corr: '#c2006b' }, NB: { bitume: '#ffffff', craie: '#ffffff', bleu: '#ffffff', jaune: '#ffffff', rouge: '#ffffff' },
  consigne: 'On repeint la marelle : Terre et Ciel en bleu, les huit cases carrées en jaune. On n’achète que des pots entiers. Remplis la commande : le prix total, en euros, ouvre le cadenas.',
  pouce: 'Dans un carré de 1 m de côté, il y a 100 carrés de 1 dm de côté. Et dans 500 dm² ?',
  verifier: () => { const c = String(commande().total); exige([...c].reduce((s, d) => s + +d, 0) === SOMME, 'somme des chiffres'); return c; },
  feuille(K) { const nb = K.nb, c = K.c, P = crayon(K, 4), T = 'bowlby-one', C = commande();
    // ── La cour vue du ciel : le bitume, des lignes à la craie, des arbres ronds, l'ombre du ballon. ──
    let s = K.fond(c('bitume')) + K.grain(.12, '#1f2a44');
    s += K.p('M420 1262H1090M1090 466H420', 'none', K.o(7, 'opacity=".55"', nb ? '#ccc' : '#ffffff')) + K.ro(1050, 1262, 120, 'none', K.o(7, 'opacity=".55"', nb ? '#ccc' : '#ffffff'));
    s += P.S(K.r(X0 - 42, Y0 - 50, 342, 838, '#ffffff', 24, `${RIEN} opacity=".3"`));
    s += [[4, 540, 50], [8, 1180, 56], [1034, 1080, 40]].map(([x, y, r]) => P.S(K.ro(x + 9, y + 12, r, '#1f2a44', `${RIEN} opacity=".25"`)) + arbre(K, P, x, y, r)).join('');
    // ── Le ballon et ses deux renards. ──
    s += ballon(K, P, 846, 0);
    // ── Le titre et la consigne. ──
    s += enseigne(K, 66, 96, 'La marelle', 70, { F: T, a: 'start', f: '#ffffff', bord: '#1f2a44', be: 14, ombre: '#ef5a43', nb: '#111' }) + enseigne(K, 66, 170, 'géante', 70, { F: T, a: 'start', f: c('jaune'), bord: '#1f2a44', be: 14, ombre: '#ef5a43', nb: '#111' });
    s += K.r(48, 218, 610, 214, nb ? '#fff' : c('craie'), 16, K.o(4.2)) + K.consigne(68, 220, 578, 210, { z: 32, w: 500, lh: 1.15, v: 'center' });
    // ── La marelle, à l'échelle. ──
    const M = (Q) => Q.map(([x, y]) => [X0 + x * U, Y0 + y * U]), rec = (r, f) => { const [[x, y], , [X, Y]] = M(r.Q); return K.r(x, y, X - x, Y - y, nb ? '#fff' : f, 0, K.o(5.4)); };
    s += rec(CIEL, '#cfeafb') + rec(TERRE, '#cfeafb') + CASES.map((q, i) => { const [[x, y]] = M(q.Q); return rec(q, '#fff0b0') + K.t(x + U, y + U + 2, i + 1, 46, { w: 600 }); }).join('');
    s += K.t(X0 + 2 * U, Y0 + 1.5 * U + 2, 'Ciel', 42, { w: 600 }) + K.t(X0 + 2 * U, Y0 + 16 * U + 2, 'Terre', 42, { w: 600 });
    const o = { z: 33, w: 600, rappel: false, h: 9, e: 3.2 }, q = CIEL.Q, t = TERRE.Q, k = CASES[0].Q, U2 = (r, i) => `${r.dit[i]} ${r.dit[2]}`;
    s += cote(K, M(q)[1], M(q)[0], U2(CIEL, 0), { ...o, d: 26, vide: 66 }) + cote(K, M(q)[2], M(q)[1], U2(CIEL, 1), { ...o, d: 18, dt: [35, 0] }) + cote(K, M(t)[3], M(t)[2], U2(TERRE, 0), { ...o, d: 26, vide: 92 }) + cote(K, M(t)[2], M(t)[1], U2(TERRE, 1), { ...o, d: 16, dt: [49, 0] });
    s += cote(K, M(k)[2], M(k)[1], U2(CASES[0], 1), { ...o, d: 18, dt: [35, 0] }) + cote(K, M(CASES[4].Q)[2], M(CASES[4].Q)[1], '2 m', { ...o, d: 18, dt: [35, 0] });
    s += [CIEL, TERRE, ...CASES].map(r => { const Q = M(r.Q); return droit(K, Q[0], Q[3], Q[2], 13, 2.6); }).join('');
    // ── Les deux pots, leur prix ; ce que couvre un pot. ──
    s += [['bleu', 486], ['jaune', 660]].map(([n, x]) => K.g(x, 634, pot(K, P, n, PRIX[n]), .86)).join('');
    s += K.r(764, 512, 222, 120, nb ? '#fff' : c('craie'), 12, K.o(4)) + K.t(875, 546, 'Un pot couvre', 31, { w: 500 }) + K.t(875, 594, `${POT[0]} ${POT[1]}`, 46, { w: 700 });
    // ── La fiche de commande. ──
    const CX = [474, 623, 785, 918];
    s += K.t(702, 662, 'La commande', 34, { w: 700 });
    s += P.S(K.r(426, 692, 564, 284, '#1f2a44', 10, `${RIEN} opacity=".3"`)) + K.r(420, 684, 564, 284, '#ffffff', 8, K.o(4.6)) + K.p('M422 764V692Q422 686 428 686H976Q982 686 982 692V764Z', nb ? '#fff' : '#ffe9a6', RIEN) + K.p('M420 764H984M420 832H984M420 900H984M528 684V900M718 684V900M852 684V968', 'none', K.o(3.6)) + K.r(420, 684, 564, 284, 'none', 8, K.o(4.6));
    s += [['aire à peindre', 'en m²'], ['nombre', 'de pots'], ['prix', 'en €']].map((L, j) => L.map((l, k) => K.t(CX[j + 1], 708 + k * 34, l, 28, { w: 600 })).join('')).join('');
    s += ['bleu', 'jaune'].map((n, i) => K.t(CX[0], 799 + i * 68, n, 32, { w: 600 }) + [C.A[n], C.N[n], C.E[n]].map((v, j) => K.corr(K.t(CX[j + 1], 800 + i * 68, v, 42, { w: 700, f: K.ROUGE }))).join('')).join('') + K.t(830, 935, 'prix total', 34, { w: 600, a: 'end' }) + K.corr(K.t(CX[3], 936, C.total, 42, { w: 700, f: K.ROUGE }));
    // ── De la place pour calculer. ──
    s += K.r(420, 990, 564, 248, nb ? '#fff' : c('craie'), 12, K.o(3.4, 'stroke-dasharray="12 9"')) + K.t(440, 1015, 'brouillon', 28, { w: 500, a: 'start', f: nb ? '#777' : '#6d7f95' }) + K.corr(['4 × 3 + 4 × 2 = 20', '8 × 4 = 32', '500 dm² = 5 m²', '4 × 37 = 148 et 7 × 29 = 203'].map((l, k) => K.t(702, 1056 + k * 44, l, 32, { w: 600, f: K.ROUGE })).join(''));
    // ── Le cadenas de la remise. ──
    s += P.F('M-40 1300H1090V1640H-40Z', '#8a5a44', '#ffffff', 4.6) + P.S(K.p(suite(6, i => `M${100 + i * 190} 1302V1640`).join(''), 'none', K.o(5, 'opacity=".5"', '#5f3a2c')));
    s += K.p('M646 1330V1306C646 1240 754 1240 754 1306V1330', 'none', K.o(28)) + K.p('M646 1330V1306C646 1240 754 1240 754 1306V1330', 'none', K.o(18, '', nb ? '#fff' : '#d5dde6'));
    s += K.r(500, 1324, 400, 154, nb ? '#fff' : c('jaune'), 24, K.o(5)) + K.r(222, 1346, 250, 108, nb ? '#fff' : c('craie'), 10, K.o(4)) + K.t(347, 1380, 'somme des trois', 30, { w: 500 }) + K.t(347, 1420, `chiffres : ${SOMME}`, 34, { w: 700 });
    s += K.points(92, 1376, { pas: 42, signe: (x, y, p) => K.r(x - 15, y - 15, 30, 30, p ? nb ? '#111' : c('jaune') : '#ffffff', 3, K.o(3.6)) }) + K.t(134, 1432, K.n, 48, { F: T, f: nb ? '#111' : '#ffffff' });
    return s + casesEn(K, [0, 1, 2].map(i => [523 + i * 124, 1348]), 106, (x, y, z) => K.r(x, y, z, z, '#ffffff', 12, K.o(4.8)), { z: 80 }) + K.pied({ z: 20, w: 500, f: nb ? '#111' : '#ffffff' }); },
  etapes: ['Le Ciel : 4 × 3 = 12 m². La Terre : 40 dm = 4 m et 20 dm = 2 m, donc 4 × 2 = 8 m². En bleu, 12 + 8 = 20 m². En jaune, huit cases de 2 × 2 = 4 m², soit 8 × 4 = 32 m².', '1 m² = 100 dm², donc un pot couvre 5 m². Pour le bleu, 20 : 5 = 4 pots. Pour le jaune, 6 pots font 30 m², il en faut 7.', 'Prix : 4 × 37 = 148 €, puis 7 × 29 = 203 €. Total : 148 + 203 = 351 €. Et 3 + 5 + 1 = 9.', 'Le cadenas s’ouvre avec 351.'] };
function arbre(K, P, x, y, r) { return P.F('M' + suite(9, i => { const a = i * 40 * Math.PI / 180, b = (i + 1) * 40 * Math.PI / 180, m = (a + b) / 2, q = (t, k) => `${K.n1(x + r * k * Math.cos(t))} ${K.n1(y + r * k * Math.sin(t))}`; return (i ? '' : q(a, 1)) + `Q${q(m, 1.34)} ${q(b, 1)}`; }).join('') + 'Z', '#6fae5c', '#ffffff', 4) + P.S(K.p(`M${x - r * .4} ${y - r * .1}q${r * .2} ${-r * .35} ${r * .5} ${-r * .3}M${x} ${y + r * .4}q${r * .3} 0 ${r * .4} ${-r * .3}`, 'none', K.o(5, '', '#a5d492'))); }
/** Un pot de peinture : sa couleur en toutes lettres, son prix sur l'étiquette. (0, 0) : le milieu du fond. */
function pot(K, P, n, prix) { const f = n === 'bleu' ? '#7cc4ee' : '#ffd95a'; return K.p('M-62 -122C-62 -186 62 -186 62 -122', 'none', K.o(4.6)) + P.F('M-70 -124V-10C-70 10 70 10 70 -10V-124Z', '#e8edf3', '#ffffff', 4.4) + P.Fv(0, -124, 70, 17, f, '#ffffff', 4.4) + K.r(-58, -92, 116, 84, '#ffffff', 6, K.o(3.2)) + K.t(0, -69, n, 34, { w: 600 }) + K.t(0, -31, `${prix} €`, 43, { w: 700 }) + P.S(K.p('M44 -118C44 -90 56 -92 56 -112', f, K.o(3.4))); }
/** Le ballon, en partie hors de la page, et ses renards : un pilote à lunettes, un peintre au pinceau. */
function ballon(K, P, x, y) { const nb = K.nb, E = K.encre, R = '#ef7d3a', cr = '#fff3e0', o = 4.2; let s = '';
  const env = 'M-196 -40C-204 90 -96 160 -58 212H58C96 160 204 90 196 -40Z';
  s += P.S(K.p(env, '#1f2a44', `${RIEN} opacity=".18" transform="translate(10 12)"`)) + P.F(env, '#ef5a43', '#ffffff', 5) + P.F('M-118 -40C-120 90 -60 160 -32 212H32C60 160 120 90 118 -40Z', '#ffd95a', '#ffffff', 4.4) + P.F('M-42 -40C-42 90 -20 160 -10 212H10C20 160 42 90 42 -40Z', '#ef5a43', '#ffffff', 4.4) + P.F('M-60 206H60V226H-60Z', '#1f2a44', '#dddddd', 4);
  s += K.p('M-54 226L-84 366M54 226L84 366M-20 226L-26 300M20 226L26 300', 'none', K.o(3.6));
  const renard = (X) => K.g(X, 330, P.F('M-34 -14L-44 -62L-12 -40Z', R, '#dddddd', o) + P.F('M34 -14L44 -62L12 -40Z', R, '#dddddd', o) + P.F('M-30 44C-34 20 34 20 30 44V70H-30Z', R, '#dddddd', o) + P.F('M0 -44C30 -44 46 -24 44 -4C40 14 14 30 0 38C-14 30 -40 14 -44 -4C-46 -24 -30 -44 0 -44Z', R, '#dddddd', o) + P.F('M-43 -4C-26 -8 -10 4 0 20C10 4 26 -8 43 -4C40 14 14 30 0 38C-14 30 -40 14 -43 -4Z', cr, '#ffffff', 3.4) + K.ov(0, 34, 7, 6, E, RIEN) + K.ro(-19, -10, 5.4, E, RIEN) + K.ro(19, -10, 5.4, E, RIEN) + K.ro(20.5, -12, 1.8, '#fff', RIEN) + K.ro(-17.5, -12, 1.8, '#fff', RIEN));
  s += renard(-44) + renard(46);
  // Des lunettes d'aviateur sur le front du pilote ; un pot jaune accroché au panier ; le pinceau de l'autre.
  s += K.p('M-84 304Q-44 286 -4 304', 'none', K.o(6)) + [-59, -29].map(x => K.ro(x, 297, 11.5, nb ? '#fff' : '#bfe3f7', K.o(4.4)) + K.p(`M${x - 5} 296q2 -5 7 -5`, 'none', K.o(2.4, '', nb ? '#777' : '#ffffff'))).join('');
  s += K.p('M-98 372L-128 386M-150 410C-150 376 -106 376 -106 410', 'none', K.o(4)) + P.F('M-156 408V446C-156 458 -100 458 -100 446V408Z', '#e8edf3', '#ffffff', 4.2) + P.Fv(-128, 408, 28, 8, '#ffd95a', '#dddddd', 4) + P.S(K.p('M-112 412v18', 'none', K.o(6, '', '#ffd95a')));
  s += K.p('M92 356L126 280', 'none', K.o(11)) + K.p('M94 352L125 283', 'none', K.o(4.5, '', nb ? '#fff' : '#c98a52')) + P.F('M116 282L136 290L146 256C140 246 128 242 124 248Z', '#7cc4ee', '#dddddd', 3.8);
  s += P.F('M-94 364H94L82 446Q80 456 70 456H-70Q-80 456 -82 446Z', '#c98a52', '#ffffff', 4.8) + P.S(K.p('M-90 386H90M-87 408H87M-84 430H84', 'none', K.o(3.6, 'opacity=".6"', '#8a5a34'))) + P.F('M-102 354H102V374H-102Z', '#a86a3c', '#ffffff', 4.4) + P.Fv(-76, 366, 13, 10, R, '#dddddd', 3.6) + P.Fv(92, 362, 13, 10, R, '#dddddd', 3.6);
  return K.g(x, y, s, .97); }

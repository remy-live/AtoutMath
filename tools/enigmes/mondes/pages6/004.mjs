// L'ABAQUE DU MARCHAND — cinq abaques à quatre colonnes (1 000, 100, 10, 1). Une colonne porte dix jetons ou plus : on échange dix jetons contre un seul de la colonne juste à gauche, on écrit le nombre, on trouve le tissu qui le porte.
// Les pièges : oublier d'ajouter le jeton échangé (2 324 au lieu de 2 424) ; l'échange en cascade (9 centaines et 10 dizaines) ; deux échanges de suite. Chaque oubli a son tissu.
// Unicité : verifier() compte les jetons dessinés, colonne par colonne, et exige un seul tissu par abaque ; il vérifie que l'oubli mène à un autre tissu. Aucun mélange de bons et de faux tissus n'écrit un autre mot (dictionnaire).
import { RIEN, crayon, doux, lu, oval, seul, suite, tranches } from '../outils-6-01.mjs';
const EXEMPLE = [1, 2, 11, 3], ABAQUES = [[2, 3, 12, 4], [1, 12, 0, 5], [3, 0, 11, 2], [1, 9, 10, 6], [0, 12, 3, 11]], RANG = [1000, 100, 10, 1];
const DRAPS = [['3 012', 'O'], ['2 424', 'E'], ['1 205', 'T'], ['2 006', 'C'], ['1 231', 'L'], ['1 241', 'E'], ['1 906', 'S'], ['3 112', 'I'], ['2 324', 'N'], ['2 205', 'P']];
const vaut = (A) => A.reduce((s, n, i) => s + n * RANG[i], 0), oubli = (A) => A.reduce((s, n, i) => s + n % 10 * RANG[i], 0) + (A[0] === 0 ? 1000 : 0);
export default { nom: 'L’abaque du marchand', reponse: 'EPICE', dur: 2, maths: ['dix unités d’un rang font une unité du rang supérieur'], mecanisme: 'échanger dix jetons contre un', monde: 'un comptoir de Florence à la Renaissance, un blaireau marchand et ses rouleaux de tissu', source: '6e, chapitre 1',
  police: 'stix-two-text', polices: ['almendra', 'rubik'], C: { encre: '#2c1a17', ciel: '#f7e6b8', rouge: '#c63d2f', ocre: '#dd9a34', olive: '#8d9a4a', noyer: '#7a4527', creme: '#fff8e6', corr: '#b3123f' }, NB: { ciel: '#ffffff', rouge: '#dddddd', ocre: '#ffffff', olive: '#ffffff', noyer: '#ffffff', creme: '#ffffff' },
  consigne: 'Dix jetons valent un jeton de la colonne juste à gauche. Échange, écris le nombre, puis la lettre de son tissu.', pouce: 'Une colonne a dix jetons ou plus ? Entoures-en dix, et dessine un jeton de plus à gauche.',
  verifier: () => ABAQUES.map(A => { if (!A.some(n => n > 9)) throw new Error('rien à échanger'); seul(DRAPS, d => lu(d[0]) === oubli(A), 'l’oubli ' + oubli(A)); return seul(DRAPS, d => lu(d[0]) === vaut(A), 'le tissu ' + vaut(A))[1]; }).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { A, F, Fr, Fv, Fq, T, D, C } = crayon(K, 3.8), V = 'almendra';
    // La fenêtre sur les collines, puis le mur du comptoir.
    let s = K.fond(nb ? '#fff' : c('ciel')) + C(K.p('M640 340Q700 230 800 262T1100 230V460H640Z', '#cdbf6d', RIEN) + K.p('M560 460Q660 300 800 330T1100 300V460Z', '#a9ab57', RIEN)) + [[1000, 250, 84], [1030, 270, 62]].map(([x, y, h]) => K.p(`M${x} ${y + 40}C${x - 17} ${y + 10} ${x - 9} ${y - h + 40} ${x} ${y - h + 10}C${x + 9} ${y - h + 40} ${x + 17} ${y + 10} ${x} ${y + 40}Z`, nb ? '#eeeeee' : '#55692f', nb ? K.o(3) : RIEN)).join('');
    s += marchand(K, 850, 200);
    s += K.decor(K.t(71, 101, 'L’abaque', 86, { F: V, w: 700, a: 'start', f: nb ? '#bbbbbb' : '#e2a24a' }) + K.t(71, 175, 'du marchand', 87, { F: V, w: 700, a: 'start', f: nb ? '#bbbbbb' : '#e2a24a' })) + K.t(67, 97, 'L’abaque', 86, { F: V, w: 700, a: 'start', f: nb ? '#111' : '#a82d22' }) + K.t(67, 171, 'du marchand', 87, { F: V, w: 700, a: 'start', f: nb ? '#111' : '#a82d22' });
    s += K.consigne(68, 214, 596, 180, { z: 42, w: 600, lh: 1.03, v: 'center' });
    // ── Le comptoir de noyer. ──
    s += Fq(-40, 402, 1130, 1300, c('noyer')) + C(suite(24, i => K.p(`M-40 ${420 + i * 50}Q300 ${408 + i * 50 + i % 4 * 6} 560 ${424 + i * 50}T1090 ${414 + i * 50}`, 'none', K.o(3, '', '#673820'))).join('')) + Fq(-40, 396, 1130, 16, nb ? '#ddd' : '#a0643c');
    // ── L'exemple, puis les cinq abaques. ──
    const boite = (i) => [66 + (i % 2) * 464, 420 + (i >> 1) * 234];
    s += [EXEMPLE, ...ABAQUES].map((Q, i) => K.g(...boite(i), abaque(K, Q, i))).join('');
    // ── Le rayon des tissus roulés, chacun son étiquette. ──
    s += Fq(-40, 1128, 1130, 226, nb ? '#fff' : '#4b2816') + Fq(-40, 1232, 1130, 10, nb ? '#ddd' : '#a0643c', 0, '#ffffff', 3) + Fq(-40, 1346, 1130, 12, nb ? '#ddd' : '#a0643c', 0, '#ffffff', 3);
    const COUL = ['#c63d2f', '#dd9a34', '#5f7f5b', '#3f6a94', '#a8506d'];
    s += DRAPS.map(([n, l], i) => { const x = 60 + (i % 5) * 187, y = 1136 + (i / 5 | 0) * 114, f = nb ? '#ffffff' : COUL[(i * 3 + (i / 5 | 0)) % 5], ok = ABAQUES.some(Q => vaut(Q) === lu(n)); return K.g(x, y, F('M26 8H164Q182 50 164 94H26Z', f) + D('M60 11V92M150 11V92', 3, nb ? '#111' : K.mele(COUL[(i * 3 + (i / 5 | 0)) % 5], '#2c1a17', .35), '#bbbbbb') + Fv(26, 51, 22, 43, f) + D('M26 22C10 26 10 78 26 80C40 78 40 34 27 36C18 38 18 66 27 66', 3) + Fq(47, 20, 135, 62, c('creme'), 6, '#ffffff', 3.4) + tranches(K, 92, 53, n, 37, { w: 700, e: .2 }) + K.ro(158, 51, 19.5, 'none', K.o(3)) + K.t(158, 53, l, 36, { F: 'rubik', w: 700 }) + (ok ? K.corr(K.ro(158, 51, 23, 'none', K.o(6, '', K.ROUGE))) : '')); }).join('');
    // ── Le bas : le numéro et la difficulté sont des jetons. ──
    s += Fr(114, 1435, 46, c('ocre')) + Fr(114, 1435, 36, nb ? '#fff' : '#f3c065', '#ffffff', 2.6) + K.t(114, 1438, K.n, 52, { F: V, w: 700 });
    s += K.points(896, 1435, { pas: 36, signe: (x, y, p) => K.ro(x, y, 14, p ? (nb ? '#111' : c('ocre')) : nb ? '#fff' : '#4b2816', K.o(3.4, '', nb ? '#111' : c('ocre'))) });
    s += C(K.grain(.12, '#2c1a17'));
    return s + K.cases(1384, { cote: 102, jeu: 34, x: 520, z: 82, F: 'rubik', dessin: (x, y, k, i) => K.r(x - 6, y - 6, k + 12, k + 12, nb ? '#fff' : c('ocre'), 10, K.o(4)) + K.r(x, y, k, k, '#fff', 5, K.o(3.6)) + K.ro(x - 2, y - 2, 25, E, K.o(3, '', nb ? '#fff' : '#f3c065')) + K.t(x - 2, y, i + 1, 36, { F: 'rubik', w: 700, f: '#fff' }) }) + K.pied({ z: 20, w: 600, f: nb ? '#111' : '#fff1cf' }); },
  etapes: ['Dix jetons d’une colonne font un jeton de plus à gauche. 1 : 12 dizaines, c’est 1 centaine et 2 dizaines, donc 2 424, E. 2 : 12 centaines font 1 millier et 2 centaines, donc 2 205, P.', '3 : 11 dizaines, c’est 1 centaine et 1 dizaine, donc 3 112, I. 4 : 10 dizaines font 1 centaine, cela fait 10 centaines, soit 1 millier de plus, donc 2 006, C.', '5 : 12 centaines, 3 dizaines, 11 unités, donc 1 241, E. Le marchand vend aussi une ÉPICE.'] };
/** Un abaque, large de 454, haut de 224 ; i = 0 : l'exemple, déjà fait. */
function abaque(K, Q, i) { const nb = K.nb, E = K.encre, { F, Fr, Fq, D, C } = crayon(K, 3.8), w = 110, X = (k) => 9 + k * w + w / 2, J = nb ? '#ffffff' : '#e9ab3f', pas = 30;
  let s = K.r(0, 0, 454, 226, nb ? '#fff' : '#c98d56', 12, K.o(4)) + Fq(8, 46, 438, 122, '#fff8e6', 4) + [1, 2, 3].map(k => K.li(8 + k * w - .5, 8, 8 + k * w - .5, 168, 3)).join('') + ['1 000', '100', '10', '1'].map((t, k) => tranches(K, X(k), 28, t, 36, { w: 700, e: .14 })).join('');
  const jeton = (k, n) => [X(k) + (n % 3 - 1) * pas, 61.5 + Math.floor(n / 3) * 28];
  Q.forEach((n, k) => { for (let j = 0; j < n; j++) { const [x, y] = jeton(k, !i && j === 10 ? 11 : j); s += K.ro(x, y + (!i && j === 10 ? 7 : 0), 12, J, K.o(3)); } });
  if (!i) { const [x, y] = jeton(2, 0), R = `stroke="${nb ? '#111' : '#b3123f'}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
    // Dix jetons dans un lasso ; une flèche ; un jeton neuf, à gauche.
    const [a, b] = jeton(1, 2); s += K.p(doux([[x - 18, y - 17], [x + 78, y - 17], [x + 78, y + 73], [x + 17, y + 73], [x + 17, y + 102], [x - 18, y + 102]], 12), 'none', R) + K.p(`M${x - 21} ${y + 46}Q${a + 6} ${b + 62} ${a + 1} ${b + 22}M${a - 10} ${b + 32}L${a + 1} ${b + 20}L${a + 13} ${b + 30}`, 'none', R) + K.ro(a, b, 12, nb ? '#111' : '#b3123f', K.o(3)); }
  s += i ? K.ro(38, 196.5, 27, E, RIEN) + K.t(38, 198.5, i, 36, { F: 'rubik', w: 700, f: '#fff' }) : K.t(16, 197, 'exemple', 37, { w: 700, a: 'start' });
  s += K.r(172, 174, 274, 46, '#ffffff', 6, K.o(3.4)) + (i ? K.corr(tranches(K, 309, 198, String(vaut(Q)).replace(/(\d)(\d{3})/, '$1 $2'), 44, { w: 700, f: K.ROUGE })) : tranches(K, 309, 198, '1 313', 42, { w: 700, f: nb ? '#111' : '#b3123f' }));
  return s; }
/** Le marchand : un blaireau de face, béret à plume, tablier de drapier, un gros rouleau de tissu dans les pattes. (0, 0) : sous le museau. */
function marchand(K, x, y) { const nb = K.nb, E = K.encre, { F, Fr, Fv, Fq, D, C } = crayon(K, 4), G = '#9a93a0', N = nb ? '#777777' : '#33303f', R = nb ? '#dddddd' : '#c63d2f', B = '#fffaf0', G1 = (f) => [-1, 1].map(g => K.g(0, 0, f(g), 1, 0, g)).join('');
  // Les épaules, la chemise, le tablier.
  let s = F('M-164 214C-162 130 -112 78 -44 58H44C112 78 162 130 164 214Z', G, '#ffffff') + F('M-60 64Q0 100 60 64L78 214H-78Z', '#8d9a4a', '#ffffff') + D('M-60 64L-46 46M60 64L46 46', 7, '#5f6b2c', '#111111');
  // Les oreilles, la tête claire, les deux bandes sombres qui passent sur les yeux.
  s += G1(() => K.ro(80, -78, 23, N, K.o(4)) + K.p('M66 -92A20 20 0 0 1 98 -76', 'none', K.o(7, '', '#ffffff')));
  s += F('M0 -112C52 -114 92 -84 96 -42C100 0 70 34 40 56C20 70 -20 70 -40 56C-70 34 -100 0 -96 -42C-92 -84 -52 -114 0 -112Z', B) + G1(() => K.p('M20 -110C58 -108 80 -86 78 -50C76 -12 50 20 22 38C15 22 28 -4 31 -38C33 -66 26 -92 20 -110Z', N, K.o(3.6)) + (nb ? '' : K.p('M94 -44C98 -2 70 32 42 54C60 26 82 0 86 -66C92 -60 94 -52 94 -44Z', '#d9d2d6', RIEN)));
  s += G1((g) => K.ro(48, -42, 15, '#ffffff', K.o(3.4)) + K.ro(48 - g * 3, -39, 7.5, E, RIEN) + K.ro(45 - g * 3, -42, 2.6, '#ffffff', RIEN)) + K.ov(0, 26, 20, 14, E, RIEN) + K.ov(-6, 21, 6, 3.4, '#ffffff', 'stroke="none" opacity=".7"') + D('M0 40V48M0 48Q-14 60 -26 48M0 48Q14 60 26 48', 4) + C(G1(() => K.ro(56, 18, 10, '#e07a5a', 'stroke="none" opacity=".5"')));
  // Le béret de Florence et sa plume.
  s += F('M56 -116C88 -150 128 -166 158 -160C150 -134 110 -106 66 -100Z', '#e9ab3f', '#ffffff') + D('M62 -108Q112 -126 146 -152', 3) + F('M-84 -96C-108 -140 -44 -168 8 -164C64 -160 106 -132 84 -96C44 -116 -44 -116 -84 -96Z', R, R) + F('M-86 -92C-44 -116 44 -116 86 -92L82 -76C44 -98 -44 -98 -82 -76Z', nb ? '#ffffff' : '#a82d22');
  // Le rouleau de tissu, tenu contre lui ; son bout en spirale, ses galons d'or ; les deux pattes par-dessus.
  s += K.g(0, 134, K.r(-128, -34, 256, 68, R, 10, K.o(4)) + K.p('M-70 -34V34M70 -34V34', 'none', K.o(11)) + K.p('M-70 -34V34M70 -34V34', 'none', K.o(5, '', nb ? '#ffffff' : '#e9ab3f')) + K.ov(-128, 0, 21, 34, nb ? '#ffffff' : '#e0604f', K.o(4)) + D('M-128 -20C-142 -16 -142 18 -128 20C-116 18 -116 -12 -127 -10C-135 -8 -134 9 -127 9', 3), 1, -7);
  s += G1((g) => K.g(0, g < 0 ? 6 : -4, F('M22 122C22 98 60 96 66 118C72 142 60 160 44 160C28 160 22 142 22 122Z', '#77717f', '#ffffff') + D('M33 142v13M44 145v13M55 142v13', 3.4)));
  return K.g(x, y, s, .92); }

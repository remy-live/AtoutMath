// QUI RESTE ? — cinq divisions, trois ragondins pour chaque chaise. Un seul porte la bonne division euclidienne : son calcul est vrai, ET son reste est plus petit que le diviseur.
// Les pièges, sur chaque ligne : un calcul vrai dont le reste est trop grand (5 × 6 + 8 = 38, mais 8 > 5 ; et 8 × 6 + 8 = 56, où le reste ÉGALE le diviseur) ; un calcul faux au reste raisonnable.
// Unicité : verifier() refait chaque calcul dessiné et exige une seule division euclidienne par ligne. Les leurres ont été choisis au dictionnaire : aucune des 242 autres suites de lettres n'est un mot.
import { RIEN, casesA, crayon, euclide, seul, suite, tube } from '../outils-6-06.mjs';
const LIGNES = [[38, 5, [[6, 8, 'M'], [7, 3, 'V'], [7, 2, 'O']]], [52, 6, [[8, 4, 'A'], [8, 2, 'U'], [7, 10, 'F']]], [45, 7, [[6, 4, 'B'], [5, 10, 'E'], [6, 3, 'L']]], [70, 8, [[7, 14, 'I'], [8, 6, 'S'], [9, 2, 'P']]], [56, 8, [[6, 8, 'U'], [7, 6, 'B'], [7, 0, 'E']]]];
const bon = ([a, b, L]) => seul(L, ([q, r]) => b * q + r === a && r < b, `${a} : ${b}`);
const Y = (i) => 535 + i * 175, TENUES = [[0, 2, 4], [3, 5, 6], [1, 4, 3], [5, 6, 1], [4, 3, 5]], X = [350, 607, 864], LS = 238;
export default { nom: 'Qui reste ?', reponse: 'VALSE', dur: 1, maths: ['division euclidienne : le reste est plus petit que le diviseur'], mecanisme: 'une vraie division sur trois', monde: 'une salle de bal vert d’eau, des ragondins en habit autour de cinq chaises dorées', source: '6e, chapitre 6',
  police: 'jost', polices: ['gravitas-one'], C: { encre: '#2b1a35', mur: '#bfe3d3', mur2: '#e4f4ea', parquet: '#e2a45c', parquet2: '#cf8b45', corail: '#f0604d', or: '#ffc94a', poil: '#94633d', museau: '#ecc99b', prune: '#5c3a78', creme: '#fffaf0', corr: '#0b6fc2' },
  NB: { mur: '#ffffff', mur2: '#ffffff', parquet: '#ffffff', parquet2: '#dddddd', corail: '#dddddd', or: '#ffffff', poil: '#cccccc', museau: '#ffffff', prune: '#777777', creme: '#ffffff' },
  consigne: 'Un seul calcul par ligne est bon. Pour 38 : 5, il doit donner 38, avec un reste plus petit que le diviseur. Écris sa lettre.',
  pouce: 'Barre d’abord les restes trop grands. Puis refais les calculs qui sont encore debout.',
  verifier: () => LIGNES.map(l => { const d = euclide(l[0], l[1]), [q, r, t] = bon(l); if (q !== d.q || r !== d.r) throw new Error('division fausse'); return t; }).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, G = 'gravitas-one', { F, Fr, Fv, Fq, C, D } = crayon(K, 4), n1 = K.n1;
    // ── Les boiseries, puis le parquet en chevrons. ──
    let s = K.fond(nb ? '#fff' : c('mur')) + (nb ? '' : suite(5, i => K.r(-20 + i * 224, 24, 200, 392, 'none', 8, K.o(5, '', '#e9f7ef')) + K.r(-6 + i * 224, 38, 172, 364, 'none', 5, K.o(2.5, '', '#93cbb5'))).join(''));
    s += K.r(-40, 438, 1130, 1200, nb ? '#fff' : K.motif('chevrons', 120, 60, `<rect width="120" height="60" fill="#e2a45c"/><path d="M0 0L60 60L120 0M0 -60L60 0L120 -60M0 60L60 120L120 60M0 -30L60 30L120 -30M0 30L60 90L120 30" stroke="#cd8c48" stroke-width="3" fill="none"/><path d="M60 0V60M0 0V60M120 0V60" stroke="#cd8c48" stroke-width="3"/>`), 0, RIEN) + K.r(-40, 420, 1130, 22, nb ? '#fff' : '#fffaf0', 0, K.o(4));
    // ── Les rideaux, de part et d'autre du titre. ──
    s += F('M-40 -40H112C80 20 40 74 -40 96Z', c('corail'), '#e6e6e6') + C(D('M0 -30C-4 20 -20 50 -40 60M40 -30C30 20 6 56 -30 74M78 -30C60 16 30 50 -4 70', 3, '#a93a35'));
    s += K.g(850, 420, chef(K));
    s += K.t(70, 152, 'Qui reste ?', 80, { F: G, a: 'start', f: nb ? '#111' : c('prune'), halo: nb ? '#fff' : '#fffaf0', he: 14 });
    s += K.ov(166, 70, 44, 30, nb ? '#fff' : c('or'), K.o(4)) + K.t(166, 72, K.n, 40, { w: 700 }) + K.points(246, 74, { pas: 46, signe: (x, y, p) => note(K, x, y, p) });
    s += K.consigne(68, 204, 610, 214, { z: 42, w: 500, lh: 1.14, v: 'center' });
    // ── Les cinq chaises, et les trois prétendants de chacune. ──
    LIGNES.forEach((l, i) => { const [a, b, L] = l, y = Y(i), ok = bon(l);
      s += K.g(142, y + 39, chaise(K), .92) + K.t(142, y - 23, `${a} : ${b}`, 37, { w: 700 });
      L.forEach((q, k) => { const x = X[k], juste = q === ok;
        s += K.g(x - 22, y + 2, ragondin(K, TENUES[i][k]), .84) + Fq(x - LS / 2, y, LS, 62, c('creme'), 10) + K.t(x, y + 33, `${b} × ${q[0]} + ${q[1]}`, 42, { w: 600 });
        if (juste) s += K.corr(K.r(x - LS / 2 - 5, y - 5, LS + 10, 72, 'none', 14, K.o(9, '', K.ROUGE)));
        s += [-80, 36].map(d => K.p(`M${x + d - 13} ${y + 10}V${y - 2}Q${x + d - 13} ${y - 13} ${x + d} ${y - 13}T${x + d + 13} ${y - 2}V${y + 10}M${x + d - 4} ${y + 9}V${y}M${x + d + 5} ${y + 9}V${y}`, c('poil'), K.o(3.4))).join('') + K.ro(x + 88, y - 30, 32, nb ? '#fff' : c('or'), K.o(4)) + K.t(x + 88, y - 28, q[2], 46, { w: 700 });
 }); });
    // ── Les réponses : cinq cadres dorés, sous le nom de leur chaise. ──
    const x0 = 137, L = suite(5, i => [x0 + i * 168, 1386]);
    s += Fq(-40, 1318, 1130, 340, nb ? '#fff' : c('prune'), 0) + C(K.r(-40, 1318, 1130, 12, '#7a5299', 0, RIEN));
    s += L.map(([x], i) => K.t(x + 52, 1354, `${LIGNES[i][0]} : ${LIGNES[i][1]}`, 40, { w: 600, f: nb ? '#111' : '#fffaf0' })).join('') + casesA(K, L, { cote: 104, z: 82, dessin: (x, y, k) => K.r(x - 8, y - 8, k + 16, k + 16, nb ? '#fff' : c('or'), 12, K.o(4)) + K.r(x, y, k, k, '#fff', 5, K.o(4)) });
    return s + K.pied({ z: 21, w: 500, f: nb ? '#111' : '#fffaf0' }); },
  etapes: ['38 = 5 × 7 + 3, et 3 est plus petit que 5 (V). 5 × 6 + 8 fait aussi 38, mais on peut encore prendre 5 dans le reste !', '52 = 6 × 8 + 4 (A). 45 = 7 × 6 + 3 (L). 70 = 8 × 8 + 6 (S).', '56 = 8 × 7 + 0 (E). Un reste de 8 serait trop grand : il est égal au diviseur.', 'Tous en piste pour la VALSE.'] };
/** Une note de musique pour la difficulté. */
function note(K, x, y, p) { const f = p ? (K.nb ? '#333' : K.c('corail')) : '#ffffff'; return K.p(`M${x + 9} ${y + 12}V${y - 24}q12 4 12 16`, 'none', K.o(4)) + K.g(x, y + 13, K.ov(0, 0, 13, 9.5, f, K.o(3.6)), 1, -18); }
/** La chaise dorée : son dossier en médaillon porte la division ; l'assise en (0, 0). */
function chaise(K) { const O = K.nb ? '#fff' : K.c('or'), R = K.c('corail'), o = K.o(4); return K.p('M-46 14Q-44 36 -52 50M46 14Q44 36 52 50', 'none', K.o(15)) + K.p('M-46 14Q-44 36 -52 50M46 14Q44 36 52 50', 'none', K.o(7, '', O)) + K.p('M-34 -28V0M34 -28V0', 'none', K.o(14)) + K.p('M-34 -28V0M34 -28V0', 'none', K.o(6, '', O)) + K.ov(0, -70, 78, 53, O, o) + K.ov(0, -70, 66, 42, '#ffffff', K.o(3)) + K.p('M-14 -122Q0 -142 14 -122Q0 -114 -14 -122Z', O, K.o(3.4)) + K.p('M-56 -4Q0 -22 56 -4L62 14H-62Z', R, o) + K.r(-64, 12, 128, 13, O, 5, K.o(3.6)); }
/** Le buste d'un ragondin (son panneau commence en y = 0) : grandes dents orange, et une tenue sur sept. */
function ragondin(K, q) { const nb = K.nb, c = K.c, o = (e = 3.6) => K.o(e), P = c('poil'), M = c('museau'), f = (h, g = '#ffffff') => nb ? g : h, HAB = [f('#5c3a78', '#777'), f('#f0604d', '#ddd'), f('#2f8f83', '#ddd'), f('#3b4a7a', '#999'), f('#f0604d', '#ddd'), f('#fffaf0'), f('#e07aa0', '#eee')][q];
  let s = K.p('M-62 8C-64 -20 -44 -32 -24 -34H24C44 -32 64 -20 62 8Z', HAB, o());
  if (q === 0 || q === 3) s += K.p('M-20 -30L0 -4L20 -30Z', '#ffffff', o(3)) + K.p('M0 -14l-14 -8v16zM0 -14l14 -8v16z', f('#f0604d', '#fff'), o(3));
  s += [-1, 1].map(g => K.ro(g * 33, -93, 12, P, o()) + K.ro(g * 33, -93, 5, M, RIEN)).join('') + K.p('M-42 -56C-44 -92 -26 -102 0 -102S44 -92 42 -56C42 -30 24 -16 0 -16S-42 -30 -42 -56Z', P, o());
  s += K.p('M-12 -34H12V-14Q0 -10 -12 -14Z', f('#ff9a2e', '#fff'), o(3)) + K.p('M0 -34V-13', 'none', o(2.6)) + K.p('M-27 -46C-27 -60 -12 -62 0 -58C12 -62 27 -60 27 -46C27 -34 10 -32 0 -36C-10 -32 -27 -34 -27 -46Z', M, o(3.2)) + K.p('M-9 -58Q0 -63 9 -58Q6 -49 0 -48Q-6 -49 -9 -58Z', K.encre, RIEN) + K.p('M-26 -44L-52 -48M-26 -40L-50 -36M26 -44L52 -48M26 -40L50 -36', 'none', o(2.2));
  const oeil = (x) => K.ro(x, -72, 6.6, nb ? '#111' : '#2b1a35', RIEN) + K.ro(x + 2, -74.5, 2.2, '#ffffff', RIEN);
  if (q === 4) s += K.p('M-40 -76C-30 -88 -12 -84 0 -76C12 -84 30 -88 40 -76C38 -58 16 -58 0 -68C-16 -58 -38 -58 -40 -76Z', f('#5c3a78', '#999'), o(3)) + [-19, 19].map(x => K.ov(x, -72, 9.5, 7, '#ffffff', o(2.4)) + K.ro(x, -72, 4.6, nb ? '#111' : '#2b1a35', RIEN)).join(''); else s += [-19, 19].map(oeil).join('');
  if (q === 0) s += K.p('M-27 -98L-31 -138H31L27 -98Z', f('#5c3a78', '#777'), o()) + K.p('M-28 -108H28', 'none', K.o(8, '', f('#f0604d', '#fff'))) + K.p('M-46 -97Q0 -110 46 -97', 'none', o(9));
  if (q === 1) s += K.p('M-28 -96L-32 -118L-15 -108L0 -128L15 -108L32 -118L28 -96Q0 -106 -28 -96Z', f('#ffc94a'), o(3.2)) + K.ro(0, -108, 4, f('#f0604d', '#777'), RIEN) + [-30, -18, -6, 6, 18, 30].map(x => K.ro(x, -17 + 6 * Math.cos(x / 22), 4.6, '#ffffff', o(2.2))).join('');
  if (q === 2) s += K.p('M-31 -97L-29 -128H29L31 -97Z', f('#ffe49a'), o()) + K.p('M-30 -106H30', 'none', K.o(10, '', f('#2f8f83', '#777'))) + K.p('M-47 -97Q0 -108 47 -97', 'none', o(14)) + K.p('M-47 -97Q0 -108 47 -97', 'none', K.o(7, '', f('#ffe49a')));
  if (q === 3) s += K.p('M-34 -96C-34 -132 34 -132 34 -96Z', f('#3b4a7a', '#999'), o()) + K.p('M-48 -95Q0 -106 48 -95', 'none', o(8)) + K.ro(19, -72, 13, 'none', o(3)) + K.p('M31 -66C40 -50 36 -40 44 -30', 'none', o(2));
  if (q === 5) s += [[-34, -84, 13], [-24, -102, 14], [-4, -110, 15], [17, -106, 14], [33, -90, 13], [-40, -62, 12], [40, -68, 12], [-42, -40, 11], [42, -46, 11]].map(([x, y, r]) => K.ro(x, y, r, '#ffffff', o(3)) + K.p(`M${x - r * .4} ${y}q${r * .4} ${-r * .6} ${r * .8} 0`, 'none', o(2))).join('');
  if (q === 6) s += K.p('M22 -98C4 -122 -6 -108 0 -96C4 -88 16 -92 22 -98C28 -90 44 -86 48 -96C52 -110 36 -120 22 -98Z', f('#e07aa0', '#eee'), o(3)) + K.ro(23, -98, 5.4, f('#ffc94a'), o(2.6)) + K.p('M-25 -80l-7 -5M-20 -82l-3 -8M25 -80l7 -5M20 -82l3 -8', 'none', o(2.4));
  return s; }
/** Le chef d'orchestre et son lutrin, où se lit l'exemple ; le bas en (0, 0), haut de 390. */
function chef(K) { const nb = K.nb, c = K.c, f = (h, g = '#ffffff') => nb ? g : h, P = c('poil');
  let s = tube(K, 'M52 -138C96 -150 108 -196 96 -236', 30, f('#5c3a78', '#777')) + K.p('M96 -250L132 -330', 'none', K.o(9)) + K.p('M96 -250L132 -330', 'none', K.o(3.4, '', '#ffffff')) + K.ro(97, -250, 17, P, K.o(3.6)) + tube(K, 'M-52 -138C-90 -150 -106 -178 -100 -214', 30, f('#5c3a78', '#777')) + K.ro(-101, -228, 17, P, K.o(3.6));
  s += K.g(0, -122, ragondin(K, 0), 1.42);
  s += K.p('M0 -20V10', 'none', K.o(16)) + K.p('M-150 -146H142L150 -10H-158Z', nb ? '#fff' : c('or'), K.o(4)) + K.p('M-140 -136H132L138 -20H-146Z', '#ffffff', K.o(3));
  s += K.t(-6, -108, '17 = 5 × 3 + 2', 38, { w: 600 }) + K.p('M-38 -86V-72M112 -86V-72', 'none', K.o(3.4)) + K.t(-52, -50, 'diviseur', 36, { w: 600, f: nb ? '#111' : '#c8402f' }) + K.t(88, -50, 'reste', 36, { w: 600, f: nb ? '#111' : '#c8402f' });
  return s; }

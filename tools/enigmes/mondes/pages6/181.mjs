// LE CARNET DU GARDE — six lignes de bâtons, comptés par paquets de cinq (quatre debout, le cinquième en travers). On écrit l'effectif, on cherche la pancarte qui porte ce nombre, on recopie sa lettre dans le carnet.
// Les pièges : compter 4 par paquet (on oublie le bâton couché) ou lire « autant que de paquets, plus le reste » ; les pancartes 18, 12, 8 et 11 attendent ces erreurs-là.
// Unicité : verifier() recompte les bâtons TRACÉS par l'outil, et exige une seule pancarte par effectif. Les erreurs mêlées n'écrivent aucun autre mot (essayées au dictionnaire).
import { batons, casesA, crayon, doux, exige, oeil, pastille, RIEN, seul, somme, suite, titre, unique } from '../outils-6-19.mjs';
const LIGNES = [['dort', 22], ['mange', 14], ['grimpe', 9], ['joue', 17], ['se lave', 6], ['guette', 13]];
const PANCARTES = [[9, 'U'], [18, 'N'], [13, 'E'], [6, 'H'], [11, 'I'], [22, 'S'], [8, 'L'], [17, 'C'], [12, 'A'], [14, 'O']];
const YL = (i) => 588 + i * 105, compte = (n) => { const B = batons({ o: () => '', p: () => '' }, 0, 0, n).dessines; exige(B.every((k, i) => k === 5 || i === B.length - 1), 'un paquet incomplet au milieu'); return somme(B); };
const lettre = ([, n]) => seul(PANCARTES, p => p[0] === compte(n), 'la pancarte')[1];
export default { nom: 'Le carnet du garde', reponse: 'SOUCHE', dur: 1, maths: ['dépouiller des bâtons, remplir un tableau d’effectifs'], mecanisme: 'des bâtons aux pancartes', monde: 'une forêt de bambous, un panda roux qui a chipé le chapeau et les jumelles du garde', source: '6e, chapitre 19',
  police: 'patrick-hand', polices: ['spicy-rice', 'rubik'], C: { encre: '#2a1a14', foret: '#1f5a45', bambou: '#8dbb5a', bambou2: '#5f9445', papier: '#fff9e6', ligne: '#b9d6d2', roux: '#d9652b', roux2: '#a8421a', blanc: '#fffaf0', brun: '#4b2c22', bois: '#dba764', bois2: '#b97f42', feutre: '#c9a26a', corr: '#c21660' },
  NB: { foret: '#ffffff', bambou: '#ffffff', bambou2: '#d8d8d8', papier: '#ffffff', ligne: '#cccccc', roux: '#dcdcdc', roux2: '#8a8a8a', blanc: '#ffffff', brun: '#777777', bois: '#ffffff', bois2: '#dddddd', feutre: '#ffffff' },
  consigne: 'Un bâton, c’est une fois. Compte les bâtons, écris l’effectif. Quelle pancarte porte ce nombre ? Écris sa lettre.', pouce: 'Compte de cinq en cinq, puis ajoute les bâtons qui restent.',
  verifier: () => { unique(PANCARTES.map(p => p[0]), 'pancarte'); unique(LIGNES.map(l => compte(l[1])), 'effectif'); return LIGNES.map(lettre).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, G = 'spicy-rice', P = crayon(K, 4), { A, F, Fr, Fv, Fq, T, D, O, C } = P;
    // ── La forêt : des bambous, leurs nœuds, leurs feuilles. ──
    let s = K.fond(nb ? '#fff' : c('foret')) + C(K.ro(700, 260, 420, K.degrade('halo', [[0, '#5fa56a', .7], [1, '#5fa56a', 0]], 'rond'), RIEN));
    const tige = (x, w, f, g) => A(`M${x - w} -30H${x + w}V1600H${x - w}Z`, f, g) + suite(9, i => D(`M${x - w - 3} ${70 + i * 190 + (x % 60)}H${x + w + 3}`, 5, nb ? '#111' : '#123d2e')).join('');
    s += C([[26, 13], [96, 10], [1016, 14], [960, 9], [590, 9], [668, 12]].map(([x, w]) => tige(x, w, '#2f7355')).join('')) + tige(20, 20, c('bambou'), '#ffffff') + tige(1034, 22, c('bambou2'), '#ffffff');
    const feuille = (x, y, a, k = 1, f = c('bambou')) => K.g(x, y, F('M0 0C24 -16 66 -18 104 0C66 14 24 14 0 0Z', f, '#ffffff', 3) + D('M10 0H78', 2.4), k, a);
    s += feuille(30, 236, -118, .62) + feuille(26, 1216, -20, .5, c('bambou2')) + feuille(1012, 306, 200, .7) + feuille(1012, 312, 156, .6, c('bambou2'));
    s += titre(K, 66, 104, 'Le carnet', 92, { F: G, a: 'start', f: '#ffd36b', ombre: '#0f2f24', dx: 5, dy: 7, be: 6 }) + titre(K, 66, 192, 'du garde', 92, { F: G, a: 'start', f: '#ffd36b', ombre: '#0f2f24', dx: 5, dy: 7, be: 6 });
    s += K.points(446, 194, { pas: 52, signe: (x, y, p) => K.g(x, y, K.p('M0 24C-20 4 -16 -16 0 -28C16 -16 20 4 0 24Z', p ? nb ? '#111' : '#ffd36b' : nb ? '#fff' : '#1f5a45', K.o(3.4, '', nb ? '#111' : '#ffd36b')) + K.p('M0 24V-6', 'none', K.o(2.6, '', p ? nb ? '#fff' : '#1f5a45' : nb ? '#111' : '#ffd36b')), 1, 14) });
    s += K.consigne(66, 246, 590, 208, { z: 43, lh: 1.16, v: 'center', f: nb ? '#111' : '#fffaf0' });
    // ── Le panda roux, accoudé au carnet. ──
    s += K.g(816, 456, panda(K, P));
    // ── Le carnet : la spirale, les lignes, trois colonnes. ──
    s += C(K.p(doux([[80, 478], [998, 478], [998, 1198], [80, 1198]], 20), '#0f2f24', 'stroke="none" opacity=".5"')) + F(doux([[66, 462], [984, 462], [984, 1184], [66, 1184]], 18), c('papier')) + K.dans('pap', `<path d="${doux([[66, 462], [984, 462], [984, 1184], [66, 1184]], 18)}"/>`, suite(5, i => K.p(`M66 ${YL(i) + 52.5}H984`, 'none', K.o(3, '', c('ligne')))).join('') + C(K.r(66, 462, 918, 76, '#f3dfb0', 0, RIEN)));
    s += K.p('M66 538H984M692 538V1184M848 538V1184', 'none', K.o(3.4)) + [[120, 'le panda…'], [382, 'bâtons'], [770, 'effectif'], [916, 'lettre']].map(([x, t], i) => K.t(i ? x : 86, 506, t, 38, { a: i ? 'middle' : 'start' })).join('') + batons(K, 494, 506, 5, { h: 42, pas: 12, e: 4.6, f: nb ? '#111' : '#2b4c8c' }).svg + K.t(560, 506, '=\u00a05', 40, { a: 'start' });
    // Les pattes du panda passent devant le bord du carnet.
    s += [724, 906].map((x, i) => F(`M${x - 34} 430C${x - 40} 460 ${x - 30} 478 ${x} 478S${x + 40} 460 ${x + 34} 430Z`, c('brun'), '#8a8a8a') + D(`M${x - 12} 474V462M${x + 12} 474V462`, 3.4, '#c79a80', '#ffffff')).join('');
    s += LIGNES.map(([t, n], i) => { const y = YL(i); return K.g(119, y + 2, tete(K, P, i), .32) + K.t(170, y + 2, t, 42, { a: 'start' }) + batons(K, 326, y, n, { h: 64, pas: 15.5, saut: 20, e: 5.4, f: nb ? '#111' : '#2b4c8c' }).svg + K.r(706, y - 41, 128, 82, '#ffffff', 10, K.o(3.4)) + K.corr(K.t(770, y + 2, n, 58, { f: K.ROUGE })); }).join('');
    s += casesA(K, LIGNES.map((l, i) => [866, YL(i) - 50]), { cote: 100, z: 78, F: 'rubik', rx: 10 });
    // ── La clairière et ses dix pancartes. ──
    s += A('M-40 1262Q260 1232 525 1250T1090 1240V1640H-40Z', '#a9cf74', '#ffffff') + D('M-40 1262Q260 1232 525 1250T1090 1240', 4) + C(A('M-40 1378Q300 1352 560 1374T1090 1362V1640H-40Z', '#93bf60'));
    s += PANCARTES.map(([n, l], i) => { const x = 156 + (i % 5) * 184.5, y = 1282 + Math.floor(i / 5) * 132, a = [-2, 1.5, -1, 2, -1.5][(i * 3) % 5], bon = LIGNES.some(q => lettre(q) === l); return K.g(x, y, Fq(-9, 30, 18, i < 5 ? 62 : 50, c('bois2'), 3) + F(i % 2 ? 'M-84 -38H66L86 0L66 38H-84Z' : 'M84 -38H-66L-86 0L-66 38H84Z', c('bois')) + C(D(`M${-58} -24H40M-30 27H56`, 2.6, '#b97f42')) + K.t(i % 2 ? -46 : -34, 2, n, 52) + pastille(K, i % 2 ? 26 : 42, 0, l, 27, { F: 'rubik', z: 42 }) + (bon ? K.corr(K.ro(i % 2 ? 26 : 42, 0, 33, 'none', K.o(8, '', nb ? '#555' : K.ROUGE))) : ''), 1, a); }).join('');
    s += C([[54, 1360], [248, 1482], [620, 1486], [996, 1356], [432, 1362], [806, 1480]].map(([x, y]) => D(`M${x} ${y}l-8 -18M${x + 6} ${y}v-22M${x + 12} ${y}l8 -18`, 4, '#5f9445')).join(''));
    return s + K.pied({ z: 21, f: nb ? '#111' : '#1c3a1a' }); },
  etapes: ['Un paquet complet, c’est 5 bâtons : quatre debout, un couché. On compte de cinq en cinq, puis on ajoute les derniers.', 'Il dort : 5 + 5 + 5 + 5 + 2 = 22, S ; il mange : 5 + 5 + 4 = 14, O ; il grimpe : 5 + 4 = 9, U ;', 'il joue : 5 + 5 + 5 + 2 = 17, C ; il se lave : 5 + 1 = 6, H ; il guette : 5 + 5 + 3 = 13, E.', 'Il dort 22 fois sur 81. Et sur quoi ? Sur sa SOUCHE.'] };
/** La tête du panda roux, centrée, 260 de large. i : ce qu'il fait (0 dort, 1 mange, 2 grimpe, 3 joue, 4 se lave, 5 guette) ; -1 : le chapardeur, qui regarde en bas. */
function tete(K, P, i) { const nb = K.nb, c = K.c, { F, Fr, Fv, T, D, O } = P, E = K.encre, R = c('roux'), W = c('blanc'), k = i < 0 ? 4 : 9, m = (s) => s + K.g(0, 0, s, 1, 0, -1);
  let s = m(F('M54 -70C64 -112 98 -128 118 -120C134 -100 130 -62 104 -34Z', W, '#ffffff', k) + F('M72 -66C80 -92 98 -104 110 -100C116 -86 110 -64 96 -48Z', c('brun'), '#8a8a8a', i < 0 ? 3 : 5));
  s += F('M0 -92C70 -92 118 -56 124 -2C128 26 118 40 104 50C84 82 46 98 0 98S-84 82 -104 50C-118 40 -128 26 -124 -2C-118 -56 -70 -92 0 -92Z', R, '#dcdcdc', k);
  s += m(K.p('M122 4C124 34 110 44 100 52C84 76 62 86 46 88C62 62 60 26 76 6C90 -8 110 -8 122 4Z', W, i < 0 ? K.o(3) : RIEN) + K.p('M26 -58C40 -70 62 -62 64 -46C54 -38 34 -40 26 -58Z', W, i < 0 ? K.o(3) : RIEN) + K.p('M46 8C54 24 54 54 40 78L30 74C38 50 36 26 34 14Z', c('roux2'), RIEN));
  s += K.p('M0 12C24 6 46 24 44 50C42 76 22 86 0 86S-42 76 -44 50C-46 24 -24 6 0 12Z', W, K.o(i < 0 ? 3 : 5));
  const yeux = { 0: m(D('M28 -8Q44 8 60 -8', 9)), 4: m(D('M28 -2Q44 -18 60 -2', 9)) }[i] || m('') + [-1, 1].map(g => oeil(K, g * 44, -8, i < 0 ? 17 : 20, i < 0 ? .1 : i === 2 ? 0 : .3, i < 0 ? .8 : i === 2 ? -.8 : 0, .66)).join('');
  s += yeux + F('M-18 26Q0 18 18 26Q18 42 0 48Q-18 42 -18 26Z', E, '#111111', 3) + D(i === 1 ? 'M0 48V56' : 'M0 48V58M0 58Q-14 74 -28 62M0 58Q14 74 28 62', i < 0 ? 4 : 7);
  if (i === 1) s += F('M-34 62C0 46 60 52 116 84C60 104 0 92 -34 62Z', c('bambou'), '#ffffff', 7);
  return s; }
/** Le chapardeur, coudes sur le bord du carnet ((0, 0) : ce bord) : le corps sombre, la queue annelée, les jumelles, le chapeau et son écusson numéroté. */
function panda(K, P) { const nb = K.nb, c = K.c, { F, Fr, Fv, Fq, T, D, O } = P, E = K.encre;
  // La queue, derrière : une grosse virgule à anneaux.
  const q = 'M104 0C150 -30 176 -96 150 -150C136 -182 98 -170 104 -140C112 -104 92 -58 56 -40Z'; let s = F(q, c('roux')) + K.dans('queue', `<path d="${q}"/>`, [[132, -166, 24], [134, -112, -4], [118, -56, -24]].map(([x, y, a]) => K.g(x, y, K.r(-52, -11, 104, 22, nb ? '#fff' : '#ffe0b0', 0, nb ? K.o(3) : RIEN), 1, a)).join('')) + K.p(q, 'none', K.o(4));
  s += F('M-112 6C-120 -70 -70 -112 0 -112S120 -70 112 6Z', c('brun'), '#9a9a9a');
  s += K.g(0, -166, tete(K, P, -1), .98);
  // Les jumelles, pendues à leur lanière.
  s += D('M-62 -92C-50 -66 -36 -56 -22 -48M62 -92C50 -66 36 -56 22 -48', 6, nb ? '#111' : '#f3c25a') + [-1, 1].map(g => F(`M${g * 6} -62H${g * 34}L${g * 42} -14H${g * 2}Z`, '#33424c', '#ffffff') + Fv(g * 22, -14, 21, 9, '#9fd8e6', '#ffffff')).join('') + Fq(-10, -52, 20, 18, '#56676f', 4, '#dddddd');
  // Le chapeau de garde, un peu trop grand, et son écusson.
  return s + K.g(0, -248, F('M-138 6C-90 -26 90 -26 138 6C96 30 -96 30 -138 6Z', c('feutre')) + F('M-72 2C-78 -64 -60 -118 -30 -120C-14 -120 -10 -108 0 -108S14 -120 30 -120C60 -118 78 -64 72 2Q0 20 -72 2Z', c('feutre')) + F('M-73 -14Q0 6 73 -14L73 4Q0 22 -73 4Z', c('roux2'), '#666666', 3.4) + F('M-42 -84L0 -98L42 -84C44 -40 26 -14 0 -2C-26 -14 -44 -40 -42 -84Z', '#ffd36b', '#ffffff') + K.t(0, -52, K.n, 40, { F: 'rubik', w: 700 }), 1, -5); }

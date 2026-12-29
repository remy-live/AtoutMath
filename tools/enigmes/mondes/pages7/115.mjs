// SORTIE DE SECOURS — cinq toboggans d'évacuation. Quatre fois, c'est un côté de l'angle droit qui manque : on SOUSTRAIT les carrés. Une fois (dessin 3), c'est l'hypoténuse : on les ajoute.
// Les pièges sont des hublots : soustraire les longueurs (10 − 6 = 4), les ajouter (13 + 5 = 18, 9 + 12 = 21), oublier la racine carrée (64). Toutes les suites faites avec ces erreurs ont été passées au dictionnaire : aucun autre mot.
// Unicité : verifier() mesure chaque triangle SUR LE DESSIN, calcule la longueur qui manque et exige un seul hublot.
import { RIEN, aLEchelle, chemin, code, crayon, dehors, dit, droit, exige, hypotenuse, mil, pastille, petitCote, seul, signes, titre } from '../outils-7-12.mjs';
// [hauteur de la porte, distance au sol, toboggan, ce qui manque, unité en pixels]
const T = [[6, null, 10, 20], [5, null, 13, 13.4], [9, 12, null, 13.4], [10, null, 26, 6.7], [12, null, 20, 10]];
const HUBLOTS = [[4, 'B'], [8, 'S'], [10, 'D'], [12, 'O'], [14, 'A'], [15, 'C'], [16, 'E'], [18, 'G'], [21, 'P'], [24, 'L'], [36, 'F'], [64, 'V']];
const manque = ([h, d, t]) => t === null ? hypotenuse(h, d) : petitCote(t, h), fig = (l) => { const [h, d, , u] = l, D = d ?? manque(l); return { R: [128, 244], A: [128, 244 - h * u], B: [128 + D * u, 244] }; };
export default { nom: 'Sortie de secours', reponse: 'SOCLE', dur: 2, maths: ['calculer un côté de l’angle droit, ou l’hypoténuse, avec le théorème de Pythagore'], mecanisme: 'soustraire les carrés, ou les ajouter', monde: 'la carte de sécurité de la compagnie Air Dodo, dont les passagers préfèrent le toboggan', source: '4e, chapitre 12',
  police: 'rubik', polices: ['archivo-black'], C: { encre: '#14284b', fond: '#c9dcec', fond2: '#b4cde2', carte: '#fbfdff', orange: '#ff7a2f', jaune: '#ffd23f', sol: '#8fa9bf', bleu: '#2f6db5', dodo: '#8aa3b5', dodo2: '#6b8598', face: '#f3dfc6', bec: '#e8c84c', corr: '#cf1238' }, NB: { fond: '#ffffff', fond2: '#ffffff', carte: '#ffffff', orange: '#cccccc', jaune: '#ffffff', sol: '#dddddd', bleu: '#999999', dodo: '#dddddd', dodo2: '#cccccc', face: '#ffffff', bec: '#ffffff' },
  consigne: 'Calcule la longueur qui manque, en mètres, trouve son hublot et écris sa lettre. Les dessins ne sont pas à la même échelle.', pouce: 'La longueur qui manque : est-ce le plus grand côté du triangle, ou un petit ?',
  verifier: () => T.map((l, i) => { const { R, A, B } = fig(l), m = manque(l), [h, d, t] = l; exige(droit(A, R, B), 'angle droit'); aLEchelle([[R, A, h], [R, B, d ?? m], [A, B, t ?? m]], 'dessin ' + (i + 1)); return seul(HUBLOTS, ([n]) => n === m, 'dessin ' + (i + 1))[1]; }).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, AB = 'archivo-black', { F, Fr, Fv, Fq, C, D, oeil } = crayon(K, 4.6);
    let s = K.fond(c('fond')) + C(K.p('M-40 700L1100 380V1000L-40 1320Z', c('fond2'), RIEN));
    // ── L'en-tête. ──
    s += F('M-40 -40H1090V146H-40Z', nb ? '#fff' : E) + K.t(66, 92, 'Sortie de secours', 64, { F: AB, a: 'start', f: nb ? '#111' : '#ffffff' }) + Fr(930, 88, 46, c('jaune'), '#ffffff', 5) + K.t(930, 91, K.n, 46, { w: 800 });
    s += signes(K, 748, 90, 48, (p) => K.p('M-20 -20H-6L20 12V20H8L-20 -4Z', p ? (nb ? '#111' : c('orange')) : nb ? '#fff' : E, K.o(4, '', nb ? '#111' : '#ffffff')));
    s += K.consigne(66, 160, 918, 152, { z: 42, w: 500, lh: 1.17, ls: -.4 });
    // ── Les cinq dessins, et le chef de cabine. ──
    s += T.map((l, i) => K.g(60 + (i % 3) * 316, 326 + Math.floor(i / 3) * 312, dessin(l, i))).join('') + steward(846, 930);
    s += avion();
    s += K.cases(1370, { cote: 104, jeu: 52, x: 525, z: 78, rx: 18, dessin: (x, y, q, i) => K.r(x, y, q, q, '#fff', 18, K.o(5)) + pastille(K, x - 4, y + 4, i + 1, 26, { f: c('jaune'), z: 38, w: 800 }) });
    return s + K.pied({ w: 500, z: 20 });
    /** Une vignette de 298 sur 296 : le bout de fuselage, la porte, le toboggan. */
    function dessin(l, i) { const [h, d, t] = l, { R, A, B } = fig(l), m = manque(l), P = c('carte'); let g = Fq(0, 0, 298, 296, P, 16, '#ffffff', 5) + K.dans('vig' + i, '<rect x="3" y="3" width="292" height="290" rx="14"/>', K.p('M0 244H298V296H0Z', nb ? '#ffffff' : c('fond'), RIEN));
      const X = 84, Y = A[1] - 40; g += K.p(`M${X - 40} ${Y + 4}H16V226`, 'none', K.o(7)) + K.ro(17, 231, 12, '#ffffff', K.o(6)) + K.ro(17, 231, 2.5, E, RIEN) + Fr(X, Y, 45, c('bleu')) + Fr(X, Y, 33, '#ffffff', '#ffffff', 3.6) + K.dans('hub' + i, K.ro(X, Y, 31, '#000', RIEN), K.g(X - 4, Y + 10, tete(.46))) + F(`M${X + 28} ${A[1] - 5}H${A[0] + 5}V${A[1] + 7}H${X + 28}Z`, c('bleu'), '#999999', 3.6);
      g += K.p('M3 244H295', 'none', K.o(5)) + K.p(`M${A[0]} ${A[1] + 9}V241M${A[0] - 9} ${A[1] + 21}L${A[0]} ${A[1] + 9}L${A[0] + 9} ${A[1] + 21}M${A[0] - 9} 229L${A[0]} 241L${A[0] + 9} 229`, 'none', K.o(4.2)) + code(K, A, R, B, 25, { e: 4.4 });
      g += K.p(chemin([A, B], ''), 'none', K.o(19)) + K.p(chemin([A, B], ''), 'none', K.o(10, '', nb ? '#cccccc' : c('orange')));
      g += K.t(R[0] - 54, (A[1] + 14 + 244) / 2 + 1, h + ' m', 36, { w: 600 });
      const [u, v] = dehors(A, B, R, 38, .46); g += t === null ? pastille(K, ...mil(A, B), i + 1, 28, { f: c('jaune'), z: 42, w: 800 }) + K.t((R[0] + B[0]) / 2, 271, d + ' m', 38, { w: 600 }) + dit(K, u + 14, v - 10, m + ' m', 38, { w: 700 }) : K.t(Math.min(u + 22, 244), v - 6, t + ' m', 38, { w: 600 }) + pastille(K, R[0] + (B[0] - R[0]) * .37, 258, i + 1, 26, { f: c('jaune'), z: 39, w: 800 }) + dit(K, 256, 272, m + ' m', 36, { w: 700 });
      return g; }
    /** L'avion de la compagnie : douze hublots, une longueur sous chacun. */
    function avion() { const W = c('carte'), O = c('orange'); let g = F('M-40 1118L-40 962H40L96 1010H-40Z', c('bleu'), '#dddddd') + F('M-40 1002H812C920 1004 1004 1064 1018 1130C1026 1186 980 1216 900 1220H-40Z', W, '#ffffff', 5) + K.dans('coque', '<path d="M-40 1002H812C920 1004 1004 1064 1018 1130C1026 1186 980 1216 900 1220H-40Z"/>', K.p('M-40 1180H1060V1230H-40Z', nb ? '#dddddd' : O, RIEN) + K.p('M-40 1180H1060', 'none', K.o(4.6))) + K.p('M-40 1002H812C920 1004 1004 1064 1018 1130C1026 1186 980 1216 900 1220H-40Z', 'none', K.o(5));
      g += HUBLOTS.map(([n, l], i) => { const x = 92 + i * 70.4, q = T.findIndex(v => manque(v) === n); return K.r(x - 27, 1022, 54, 76, nb ? '#fff' : '#ffffff', 24, K.o(4.6)) + C(K.r(x - 23, 1026, 46, 68, '#d9efff', 20, RIEN)) + K.t(x, 1062, l, 46, { w: 800 }) + K.t(x, 1141, n, 38, { w: 600 }) + (q >= 0 ? K.corr(K.r(x - 32, 1017, 64, 86, 'none', 28, K.o(7, '', nb ? '#555' : K.ROUGE)) + pastille(K, x, 1000, q + 1, 22, { f: K.ROUGE, t: '#ffffff', z: 36, w: 800 })) : ''); }).join('');
      g += F('M960 1058Q990 1078 1004 1104H964Q950 1104 950 1090V1070Q950 1058 960 1058Z', c('bleu'), '#cccccc', 4);
      g += F('M330 1196H640L520 1330H430Z', c('fond2'), '#ffffff', 5) + Fv(560, 1290, 62, 30, c('bleu'), '#dddddd', 5) + Fv(614, 1290, 12, 27, W, '#ffffff', 5) + K.p('M-40 1346H1090', 'none', K.o(0, 'opacity="0"')) + [180, 860].map(x => K.p(`M${x - 26} 1220L${x} 1296L${x + 26} 1220`, 'none', K.o(8)) + K.ro(x, 1302, 28, E, K.o(4)) + K.ro(x, 1302, 15, nb ? '#ffffff' : c('fond'), K.o(4)) + K.ro(x, 1302, 4, E, RIEN)).join('');
      return K.p('M-40 1332H1090', 'none', K.o(5)) + F('M-40 1332H1090V1620H-40Z', c('sol'), '#ffffff', 5) + g; }
    /** Une tête de dodo, de trois quarts vers la droite. k : l'échelle. */
    function tete(k) { return K.g(0, 0, F('M-52 60C-66 6 -52 -62 0 -66C48 -66 64 -24 54 10C48 40 40 60 44 90H-52Z', c('dodo')) + F('M6 -50C44 -56 62 -22 52 8C42 24 14 22 4 4C-8 -18 -8 -46 6 -50Z', c('face')) + F('M44 -34C84 -46 122 -22 122 12C122 34 104 38 100 22C88 14 64 20 46 10Z', c('bec')) + F('M100 -18C116 -10 122 0 122 12C122 34 104 38 100 22C98 10 96 -4 100 -18Z', c('orange'), '#cccccc', 3.6) + D('M50 -10Q80 -18 97 0', 4) + oeil(24, -22, 14, .5, .3), k); }
    /** Le chef de cabine : il montre la sortie, avec l'air de quelqu'un qui n'a jamais volé. */
    function steward(x, y) { const G = c('dodo'), G2 = c('dodo2'); let g = '';
      g += F('M96 -92C140 -120 150 -92 138 -80C160 -78 156 -50 134 -54C146 -40 124 -26 104 -44Z', c('face')) + [-34, 30].map(q => K.p(`M${q} -26V6`, 'none', K.o(15)) + K.p(`M${q} -26V6`, 'none', K.o(7, '', c('bec'))) + F(`M${q - 24} 14Q${q - 22} 0 ${q} 0T${q + 24} 14Z`, c('bec'))).join('');
      g += F('M-92 -96C-96 -160 -52 -186 -10 -186C62 -186 112 -148 112 -92C112 -44 62 -20 6 -20S-88 -44 -92 -96Z', G) + F('M-78 -84C-76 -44 -36 -30 0 -30C10 -60 -10 -124 -50 -138C-70 -126 -80 -108 -78 -84Z', c('face'));
      g += F('M44 -150C92 -140 104 -100 74 -76C62 -84 50 -92 40 -96C24 -112 26 -146 44 -150Z', G2) + F('M-70 -128C-104 -126 -132 -136 -148 -152C-150 -140 -146 -130 -138 -124C-146 -122 -144 -112 -132 -110C-134 -102 -124 -96 -112 -98C-96 -94 -80 -96 -72 -102Z', G2);
      g += K.g(-26, -218, tete(.92), 1, 0, -1) + F('M-68 -164Q-26 -138 18 -164L22 -142Q-26 -114 -72 -142Z', c('orange'), '#cccccc') + F('M-38 -136L-62 -96L-34 -104L-20 -84L-14 -134Z', c('orange'), '#cccccc');
      g += F('M-68 -268Q-24 -302 22 -270L14 -250Q-24 -266 -60 -248Z', c('bleu'), '#dddddd') + F('M-52 -284Q-22 -310 10 -286L14 -276Q-24 -292 -56 -274Z', c('orange'), '#cccccc');
      return K.g(x, y, g, .96); } },
  etapes: ['Le toboggan est l’hypoténuse. S’il est connu, on soustrait les carrés. 1 : 10² − 6² = 64, donc 8 m (S). 2 : 13² − 5² = 144, donc 12 m (O). 4 : 26² − 10² = 576, donc 24 m (L). 5 : 20² − 12² = 256, donc 16 m (E).', 'Au dessin 3, c’est le toboggan qui manque, donc on ajoute : 9² + 12² = 225, donc 15 m (C). Le mot est SOCLE.'] };

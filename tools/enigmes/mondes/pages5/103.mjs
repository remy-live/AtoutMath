// LES BAGUETTES — huit cerfs-volants ont perdu leur papier : il ne reste que les deux diagonales, codées. Quel quadrilatère était tendu dessus ? Le nom le plus précis donne la lettre.
// Les pièges : les diagonales perpendiculaires mais pas coupées en leur milieu (5 : « un losange ! ») ; les diagonales égales qui ne se coupent pas en leur milieu (8 : « un rectangle ! ») ; un losange presque carré et un rectangle presque carré, que seul le codage trahit.
// Unicité : verifier() ne lit que le codage (prouve), prend le nom le plus précis, et honnete() vérifie que chaque croix est tracée comme elle est codée.
import { RIEN, crayon, egal, honnete, milieu, parDiagonales, prouve, trace } from '../outils-5-11.mjs';
const NOMS = [['parallélogramme', 'O'], ['rectangle', 'R'], ['losange', 'N'], ['carré', 'T'], ['aucun des quatre', 'E']];
const nom = (d) => { const p = prouve({ diag: d }); return p.carre ? 'carré' : p.los ? 'losange' : p.rect ? 'rectangle' : p.para ? 'parallélogramme' : 'aucun des quatre'; };
// Chaque croix : [OA, OB, OC, OD, angle, inclinaison], les traits de chaque moitié, l'angle droit au centre.
const CROIX = [[[94, 94, 94, 94, 90, 18], [1, 1, 1, 1], 1], [[116, 74, 116, 74, 62, 14], [1, 2, 1, 2], 0], [[118, 80, 118, 80, 90, 76], [1, 2, 1, 2], 1], [[102, 86, 102, 86, 90, 29], [2, 1, 2, 1], 1], [[72, 88, 120, 88, 90, 97], [2, 1, 3, 1], 1], [[104, 104, 104, 104, 52, -26], [1, 1, 1, 1], 0], [[100, 100, 100, 100, 74, 8], [2, 2, 2, 2], 0], [[72, 72, 116, 116, 62, 239], [1, 1, 2, 2], 0]];
const FIG = CROIX.map(([d, n, perp]) => ({ Q: parDiagonales(...d), d: { n, perp: !!perp } }));
const X = [170, 402, 646, 880], Y = [482, 748];
export default { nom: 'Les baguettes', reponse: 'TONNERRE', dur: 2, maths: ['reconnaître un quadrilatère à ses diagonales'], mecanisme: 'des cerfs-volants sans papier', monde: 'des cadres de bambou dans un ciel lilas, tenus par une grue en ciré', source: '5e, chapitre 11',
  police: 'zen-maru-gothic', polices: ['macondo-swash-caps'], C: { encre: '#2c1f4f', lilas: '#dccdf3', lilas2: '#b9a3e0', lilas3: '#8f78c4', nuit: '#54418a', bambou: '#f0c65f', vif: '#dfe95f', corail: '#f2766b', creme: '#fffaf0', corr: '#c4123f' },
  NB: { lilas: '#ffffff', lilas2: '#ffffff', lilas3: '#e6e6e6', nuit: '#ffffff', bambou: '#ffffff', vif: '#ffffff', corail: '#d9d9d9', creme: '#ffffff' },
  consigne: 'Le vent a emporté le papier : il ne reste que les diagonales. Quel était ce quadrilatère ? Choisis le nom le plus précis, et écris sa lettre.',
  pouce: 'Pour chaque croix : même milieu ? même longueur ? angle droit ? Réponds aux trois.',
  verifier: () => FIG.map((f, i) => { honnete(f.Q, { diag: f.d }, i + 1); return NOMS.find(([n]) => n === nom(f.d))[1]; }).join(''),
  marque: (K, i) => K.ro(0, 0, 25, K.c('vif'), K.o(3.6)) + K.t(0, 0, i + 1, 36, { w: 900 }),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, n1 = K.n1, P = crayon(K, 3.6), q = K.alea(103);
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#6a55a3'], [.16, '#a48dd2'], [.3, '#d6c6f0'], [.62, '#e6dbf7'], [1, '#c3b0e6']]));
    // Les nuages : trois bancs de grandes volutes, cernées d'une ligne claire, comme sur une estampe.
    const banc = (y, r, f, g, o = 1, dy = 1) => { const L = []; for (let x = -60; x < 1130;) { const k = r * q(.7, 1.25); L.push([x + k, y + q(-10, 10), k]); x += k * 1.35; } return (nb ? '' : `<g opacity="${o}">` + K.r(-60, dy > 0 ? y : -60, 1180, dy > 0 ? 200 : y + 60, f, 0, RIEN) + L.map(([x, a, k]) => K.ro(x, a, k, f, RIEN) + K.p(K.suite(3, i => { const R = k * (.82 - i * .22); return `M${n1(x - R)} ${n1(a)}A${n1(R)} ${n1(R)} 0 0 1 ${n1(x + R)} ${n1(a)}`; }).join(''), 'none', K.o(3, `opacity="${.55}"`, g))).join('') + '</g>'); };
    s += banc(150, 62, '#7f69b8', '#b7a3dd', 1, -1);
    s += nb ? '' : K.p(K.suite(60, () => { const x = q(-20, 1050), y = q(330, 1180); return `M${n1(x)} ${n1(y)}l-9 26`; }).join(''), 'none', K.o(2.6, 'opacity=".55"', '#a48dd2'));
    // Le vent : de longues lignes qui s'enroulent, et les papiers envolés.
    s += nb ? '' : K.p('M-20 640Q180 590 330 620T560 610Q600 590 584 570Q566 556 556 574M1080 880Q900 850 760 876T540 880M-20 380Q90 360 190 376', 'none', K.o(4, 'opacity=".8"', '#ffffff'));
    const papier = (x, y, a, k, f, m) => K.g(x, y, P.F('M-40 -26Q-10 -40 14 -28T44 -20L34 6L44 24Q12 36 -14 26T-44 20L-32 0Z', f, '#ffffff', 3.4) + m, k, a);
    s += papier(1030, 604, 24, 1.1, '#f2766b', K.suite(4, i => K.ro(-22 + i * 13, i % 2 ? 8 : -8, 4.5, nb ? '#cccccc' : '#fffaf0', RIEN)).join('')) + papier(12, 880, -30, 1.1, '#dfe95f', K.p('M-26 -10q8 -8 16 0t16 0t16 0M-22 8q8 -8 16 0t16 0t16 0', 'none', K.o(2.6)));
    // ── Les huit croix de bambou, et leurs ficelles jusqu'à la grue. ──
    const main = [781, 1002], bas = FIG.map((f, i) => { const o = [X[i % 4], Y[i / 4 | 0]], b = [...f.Q].sort((a, d) => d[1] - a[1])[0]; return [o[0] + b[0], o[1] + b[1]]; });
    s += bas.map(([x, y], i) => K.p(i < 4 ? `M${n1(x)} ${n1(y)}C${n1(x + 60)} ${y + 40} ${[288, 524, 764, 764][i]} 640 ${[288, 524, 764, 766][i]} 760S${main[0] - 60} 900 ${main}` : `M${n1(x)} ${n1(y)}C${n1(x + 10)} ${y + 90} ${main[0] - 120} ${main[1] - 90} ${main}`, 'none', K.o(3, '', nb ? '#cccccc' : '#ab95d8'))).join('');
    const baton = (A, B) => { const l = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], a = [A[0] - u[0] * 0, A[1]], d = trace([a, B], false); return (nb ? '' : K.p(d, 'none', K.o(19, 'opacity=".22" transform="translate(6 9)"'))) + K.p(d, 'none', K.o(20)) + K.p(d, 'none', K.o(12.5, '', c('bambou'))) + K.p(K.suite(Math.floor(l / 42), j => { const m = milieu(A, B, (j + .5) * 42 / l); return `M${n1(m[0] - u[1] * 7)} ${n1(m[1] + u[0] * 7)}L${n1(m[0] + u[1] * 7)} ${n1(m[1] - u[0] * 7)}`; }).join(''), 'none', K.o(2.6, '', nb ? '#999' : '#b98526')); };
    s += FIG.map((f, i) => { const Q = f.Q, O = [0, 0], b = [...Q].sort((a, d) => d[1] - a[1])[0], l = Q.map(p => Math.hypot(...p)), k = [0, 1, 2, 3].sort((a, d) => Math.min(l[d], l[(d + 1) % 4]) + l[d] + l[(d + 1) % 4] - Math.min(l[a], l[(a + 1) % 4]) - l[a] - l[(a + 1) % 4])[0], u = Q[k].map(v => v / l[k]), v = Q[(k + 1) % 4].map(w => w / l[(k + 1) % 4]);
      let g = baton(Q[1], Q[3]) + baton(Q[0], Q[2]);
      // L'angle droit d'abord, puis la ligature du milieu, puis les petits traits.
      if (f.d.perp) g += K.p(trace([[u[0] * 32, u[1] * 32], [(u[0] + v[0]) * 32, (u[1] + v[1]) * 32], [v[0] * 32, v[1] * 32]], false), 'none', K.o(5));
      g += K.ro(0, 0, 8.5, c('corail'), K.o(3.4));
      g += Q.map((p, j) => { const m = f.d.n[j], A = milieu(O, p, .24), B = milieu(O, p, 1); return egal(K, A, B, m, { e: 5.5, h: 21, pas: 14 }); }).join('');
      // La queue du cerf-volant, au bout d'en bas.
      g += K.g(b[0], b[1], K.p('M0 4Q-16 20 -2 32T-6 58', 'none', K.o(3.4)) + [[-6, 22, 20], [-3, 46, -14]].map(([x, y, a]) => K.g(x, y, P.F('M0 0L-15 -9V9ZM0 0L15 -9V9Z', '#f2766b', '#dddddd', 3), 1, a)).join(''));
      return K.g(X[i % 4], Y[i / 4 | 0], g) + K.ro(X[i % 4] - 84, Y[i / 4 | 0] - 96, 26, c('vif'), K.o(3.6)) + K.t(X[i % 4] - 84, Y[i / 4 | 0] - 96, i + 1, 38, { w: 900 }) + K.corr(K.t(X[i % 4] + 82, Y[i / 4 | 0] + 84, NOMS.find(([n]) => n === nom(f.d))[1], 60, { w: 900, f: K.ROUGE, halo: '#fff', he: 12 })); }).join('');
    // ── Le titre, le numéro, trois petits éclairs. ──
    s += K.decor(K.t(392, 100, 'Les baguettes', 119, { F: 'macondo-swash-caps', f: nb ? '#111' : '#fffaf0', halo: nb ? '#fff' : E, he: 20 }));
    s += K.g(912, 92, K.poly([[0, -56], [56, 0], [0, 56], [-56, 0]], c('corail'), K.o(4.6)) + K.poly([[0, -45], [45, 0], [0, 45], [-45, 0]], c('creme'), K.o(2.6)) + K.t(0, 0, K.n, 40, { w: 900 }));
    s += K.points(756, 92, { pas: 34, signe: (x, y, p) => K.p(`M${x + 5} ${y - 26}L${x - 13} ${y + 4}H${x}L${x - 6} ${y + 26}L${x + 14} ${y - 6}H${x + 1}Z`, p ? (nb ? '#111' : '#dfe95f') : '#ffffff', K.o(3)) });
    // ── La consigne, sur le grand papier d'un cerf-volant. ──
    s += (nb ? '' : K.p('M74 208L990 200L980 350L82 356Z', '#2c1f4f', `${RIEN} opacity=".3"`)) + K.p('M66 200L984 192L974 342L74 348Z', c('creme'), K.o(4.6)) + [[66, 200, 0], [984, 192, 90], [974, 342, 180], [74, 348, 270]].map(([x, y, a]) => K.g(x, y, K.p('M0 0H54L0 40Z', c('corail'), K.o(3.6)), 1, a)).join('') + K.consigne(110, 196, 830, 150, { z: 42, w: 700, lh: 1.09, a: 'center', v: 'center', ls: -1.2 });
    // ── La colline, ses bambous ; la grue en ciré. ──
    s += P.A('M-40 1236Q260 1180 560 1250T1090 1222V1640H-40Z', '#8f78c4', '#ffffff') + P.O('M-40 1300Q300 1250 640 1310T1090 1290V1640H-40Z', '#7a63b3');
    s += K.g(884, 1112, grue(K, P), .95);
    // ── Les cinq étiquettes : cinq rubans de papier. ──
    s += NOMS.map(([n, l], i) => { const y = 922 + i * 76, w = 560; return (nb ? '' : K.p(`M76 ${y + 8}H${76 + w}l-22 32l22 32H76Z`, '#2c1f4f', `${RIEN} opacity=".25"`)) + K.p(`M68 ${y}H${68 + w}l-22 32l22 32H68Z`, c('creme'), K.o(4)) + K.t(96, y + 32, n, 44, { w: 700, a: 'start' }) + K.ro(506, y + 32, 28, c('vif'), K.o(3)) + K.t(506, y + 32, l, 38, { w: 900 }); }).join('');
    return s + K.cases(1372, { cote: 102, jeu: 14, z: 76, marque: 34, dessin: (x, y, w) => (nb ? '' : K.r(x + 5, y + 7, w, w, '#2c1f4f', 10, `${RIEN} opacity=".3"`)) + K.r(x, y, w, w, '#ffffff', 10, K.o(4.6)) }) + K.pied({ z: 20, w: 700, f: nb ? '#111' : '#ffffff' }); },
  etapes: ['Diagonales coupées en leur milieu : au moins un parallélogramme (2 : O). De même longueur en plus : un rectangle (6 et 7 : R). Perpendiculaires en plus : un losange (3 et 4 : N). Les deux : un carré (1 : T).', 'Croix 5 : perpendiculaires, mais l’une n’est pas coupée au milieu. Croix 8 : même longueur, mais pas le même milieu. Aucun des quatre : E. Voilà le TONNERRE !'] };
/** Une grue en ciré jaune, les pieds dans l'herbe ; elle tient les ficelles à bout d'aile, sur sa gauche. */
function grue(K, P) { const nb = K.nb, J = '#dfe95f';
  let s = K.p('M-14 96L-22 210M22 96L30 210M-22 210l-22 10M-22 210l16 12M30 210l-20 12M30 210l20 10', 'none', K.o(9)) + (nb ? '' : K.p('M-14 96L-22 210M22 96L30 210', 'none', K.o(3.4, '', '#f2766b')));
  s += P.T('M10 -60C34 -110 -26 -128 -8 -176', 26, '#ffffff') ;
  s += P.F('M-40 -196Q-44 -226 -10 -228Q24 -228 26 -196Q26 -172 0 -168Q-34 -168 -40 -196Z', '#ffffff') + P.F('M-44 -206Q-40 -244 -4 -242Q34 -240 32 -200Q10 -222 -44 -206Z', J) + P.F('M-36 -190L-104 -178L-34 -176Z', '#f0c65f', '#ffffff', 3.4) + P.F('M-18 -226Q-6 -236 10 -226Q4 -214 -16 -216Z', '#f2766b', '#bbbbbb', 3) + K.ro(-20, -194, 5.5, K.encre, RIEN) + K.p('M-30 -206l16 -2', 'none', K.o(3));
  s += P.F('M-54 100C-64 20 -34 -58 12 -64C58 -56 78 24 70 104Q40 92 10 106Q-22 92 -54 100Z', J) + K.p('M12 -62V100', 'none', K.o(3)) + [-24, 18, 58].map(y => K.ro(24, y, 5, '#ffffff', K.o(2.6))).join('') + P.O('M-46 60C-44 10 -28 -30 -6 -48C-22 -8 -30 40 -28 92Q-44 92 -52 96Z', '#c4cf3d');
  s += P.F('M4 -44Q-40 -50 -70 -84L-112 -122L-96 -88L-124 -98L-100 -66L-122 -68Q-84 -18 -14 6Z', J) + P.F('M-112 -122L-96 -88L-124 -98L-100 -66L-122 -68L-136 -104L-128 -128Z', '#ffffff', '#ffffff', 3.4) + P.F('M56 -30Q92 0 96 58L70 40Q56 10 44 -4Z', J);
  return s; }

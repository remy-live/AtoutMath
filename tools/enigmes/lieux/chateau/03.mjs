// LES BANNIÈRES — la réciproque de Pythagore. Les neuf fanions ont l'air rectangles (de 86 à 92 degrés, dessinés exactement) : l'équerre
// ne départage pas, il faut comparer les carrés.
import * as K from '../kit.mjs'; import * as D from './decor.mjs'; const { t, li, rr, ro, ov, p, suite, hasard, rouge, mele, n1 } = K;
// du plus petit côté au plus grand ; le plus grand est cousu à la corde
const F9 = [[8, 9, 12, 'P'], [4, 7, 8, 'A'], [10, 11, 15, 'N'], [8, 15, 17, 'S'], [20, 21, 29, 'U'], [11, 13, 17, 'E'], [9, 13, 16, 'T'], [6, 7, 9, 'I'], [9, 12, 15, 'R']];
const L = 252, X = i => 152 + i * 93, Y = i => [214, 474, 734][i % 3], CO = ['#b8402f', '#2f6f9f', '#c98f24', '#6b4a8a', '#2f7d5b'];
/** Les trois sommets : la corde de gauche à droite, puis la pointe. Un fanion sur deux est retourné. */
const sommets = ([a, b, c], i) => { const k = L / c, [g, d] = i % 2 ? [a, b] : [b, a], u = (g * g + c * c - d * d) / (2 * c), h = Math.sqrt(g * g - u * u), x0 = X(i) - L / 2; return [[x0, Y(i)], [x0 + L, Y(i)], [x0 + u * k, Y(i) + h * k]]; };
const droit = ([a, b, c]) => a * a + b * b === c * c;
export default { n: 3, cle: 'p03', nom: 'Les bannières', reponse: 'SUR', teinte: '#35608f', dur: 3, niveau: '4', geste: 'vérifier', materiel: 'un brouillon, une calculatrice',
  maths: ['réciproque de Pythagore', 'démontrer par le calcul'],
  phrase: 'Voici les trois côtés de chaque fanion, en dm. Garde les triangles rectangles, et lis leurs lettres de gauche à droite.',
  verifier() { F9.forEach((q, i) => { const [A, B, C] = sommets(q, i), d = K.dist, e = [d(A, B), d(B, C), d(A, C)].sort((x, y) => x - y).map(v => v * q[2] / L); if (e.some((v, j) => Math.abs(v - q[j]) > 1e-6)) throw Error('fanion mal dessiné'); const w = Math.acos((q[0] ** 2 + q[1] ** 2 - q[2] ** 2) / (2 * q[0] * q[1])) * 180 / Math.PI; if (Math.abs(w - 90) > 4.5) throw Error('celui-là se voit à l\'œil : ' + w); });
    const R = F9.map((q, i) => [X(i), Y(i), q]).filter(q => droit(q[2])), l = (k) => [...R].sort((a, b) => k(a) - k(b)).map(q => q[2][3]).join(''); if (l(q => q[0]) !== l(q => q[1] * 10 + q[0])) throw Error('deux ordres de lecture'); return l(q => q[0]); },
  dessin() { const B = K.billet(this), P = K.planche(this), r = hasard(9); let T = '', C = [];
    // un matin de neige : montagnes pâles, sapins, brume
    let F = K.cielD(1000, [[0, '#8fa9cf'], [.35, '#bccce4'], [.7, '#e9e4ea'], [1, '#f6e6de']]) + K.halo(330, 640, 420, '#fff6e4', .8);
    F += K.f('flou1', p('M-10 760L90 610L150 670L270 500L360 610L430 560L560 700L690 540L800 650L900 580L1060 720V1100H-10Z', '#b3c0da', '') + p('M270 500L320 562L292 590L264 560L236 590L212 580ZM690 540L738 588L700 606L668 580L640 602ZM90 610L118 640L88 652L62 646Z', '#f8faff', '')) + p('M-10 900Q200 780 420 850T1060 800V1200H-10Z', '#d3dcee', '') + K.f('flou7', ov(500, 860, 600, 40, '#ffffff', '', 0, 'opacity=".5"'));
    F += suite(38, i => { const x = r() * 1050, y = 860 + r() * 130, h = 40 + (y - 850) * .5 + r() * 20, c = mele('#7f98ae', '#5a7a84', (y - 860) / 130); return suite(3, j => p(`M${n1(x)} ${n1(y - h * (1 - j * .2))}L${n1(x + h * (.14 + j * .06))} ${n1(y - h * (.5 - j * .22))}Q${n1(x)} ${n1(y - h * (.42 - j * .22))} ${n1(x - h * (.14 + j * .06))} ${n1(y - h * (.5 - j * .22))}Z`, c, '') + p(`M${n1(x)} ${n1(y - h * (1 - j * .2))}L${n1(x + h * .02)} ${n1(y - h * (.62 - j * .22))}L${n1(x - h * (.13 + j * .06))} ${n1(y - h * (.51 - j * .22))}Z`, '#f4f8ff', '', 0, 'opacity=".9"')).join(''); }).join('');
    const froid = D.teinter('#a9bcdf', .2), CP = D.PIERRE.neige, o = { c: CP, t: froid, neige: true, noir: '#2a3350', L: -.7 };
    F += D.courtine(-20, 1130, 1100, 170, { ...o, a: 26, gr: 4 }) + D.tour(1000, 1140, 178, 900, { ...o, gr: 5, a: 26, oe: 1000, hc: 84, fen: [[-34, .86, 'lit'], [-30, .5, 'fente']] }) + D.tour(62, 1140, 178, 610, { ...o, gr: 7, a: 26, oe: 1000, hc: 80, fen: [[30, .8, 'lit'], [26, .4, 'fente']] });
    F += D.torche(930, 430, .8, { o: .6 }) + D.banniere(1000, 862, 62, 170, '#35608f', { emb: 'crown' }) + D.banniere(58, 800, 62, 180, '#b8402f', { emb: 'lion' });
    // les cordes : bien droites, le plus grand côté de chaque fanion y est cousu
    F += K.corde('M-10 214H930', 8) + K.corde('M-10 474H924', 8) + K.corde('M140 734H1060', 8);
    F9.forEach((q, i) => { const S = sommets(q, i), [a, b, c] = S; F += D.fanion(S, CO[i % 5]) + suite(6, j => { const x = a[0] + 12 + j * (L - 24) / 5; return ov(x, a[1] + 1, 4.6, 8, 'none', '#6b7280', 2.6); }).join(''); const G = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3 - 3]; C.push(K.galet(...G, q[3], 24, '#fffaf0', { z: 31 }));
      const [g, d] = i % 2 ? [q[0], q[1]] : [q[1], q[0]], ext = (u, v) => { const m = [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2], l = K.dist(u, v); let nx = -(v[1] - u[1]) / l, ny = (v[0] - u[0]) / l; if (ny < 0) { nx = -nx; ny = -ny; } return [m[0] + nx * 27, m[1] + ny * 22]; }; C.push(D.mesure((a[0] + b[0]) / 2, a[1] - 27, q[2], 25), D.mesure(...ext(a, c), g, 25), D.mesure(...ext(c, b), d, 25));
      if (droit(q)) T += rouge(p('M' + S.map(v => v.map(n1).join(' ')).join('L') + 'Z', 'none', K.ROUGE, 6)); });
    // le chemin de ronde, au premier plan : la neige, le brasero, le bonhomme qui monte la garde
    F += D.courtine(-30, 1330, 1110, 236, { ...o, a: 42, lm: 132, hc: 130, gr: 12 }) + K.f('ombre', p('M-10 1236Q160 1212 330 1230T700 1222T1060 1234V1500H-10Z', '#eaf0fc', '#b4c4e2', 2)) + K.texture('M-10 1236Q160 1212 330 1230T700 1222T1060 1234V1500H-10Z', 'taches', .08) + K.f('flou7', ov(300, 1290, 240, 22, '#b6c6e6', '', 0, 'opacity=".6"') + ov(800, 1330, 260, 26, '#b6c6e6', '', 0, 'opacity=".6"'));
    F += suite(13, i => { const x = 330 + i * 40, y = 1284 + (i % 2) * 15 + i * 1.2; return ov(x, y, 9, 5, '#a9bbdc') + ov(x + 1, y + 1.4, 7, 3.4, '#8fa5cd'); }).join('');
    F += D.brasero(884, 1290, 96) + K.ico('snowman', 168, 1206, 176) + D.heaume(166, 1160, 62, '#b8402f') + li(262, 1306, 246, 1040, '#3a2212', 8) + li(262, 1306, 246, 1040, '#a5733f', 4.6) + p('M246 984L254 1030L246 1044L236 1031Z', '#c9d0da', '#3a3f4a', 1.4) + K.ico('dog', 742, 1262, 66) + K.ico('blackbird', 640, 1082, 46, { m: 1 }) + D.tonneau(985, 1302, 74, 92) + D.neige(950, 1020, 1208, 15, 3);
    F += K.flocons(150, 0, 130, 1050, 1330, 4);
    const Q = K.joindre(C); return { fond: F + Q.fond + B.fond + P.fond, trait: T + Q.trait + B.trait + P.trait }; },
  voir: ['Les neuf fanions ont l\'air rectangles, et six ne le sont pas : l\'équerre ne suffit pas.', 'Le plus grand côté est toujours cousu à la corde.', 'Les lettres se suivent dans le même ordre de gauche à droite et de haut en bas.'],
  solution: 'Les trois fanions rectangles, de gauche à droite. ' + F9.filter(droit).map(([a, b, c, k]) => `${k} : ${a}² + ${b}² = ${a * a + b * b} = ${c}²`).join('. ') + '. Tous les autres échouent de peu : ' + F9.filter(q => !droit(q)).map(([a, b, c, k]) => `${k}, ${a * a + b * b} et ${c * c}`).join(' ; ') + '.',
  pouces: ['Un triangle peut avoir l\'air rectangle et ne pas l\'être : il faut calculer.', 'Pour chaque fanion, calcule le carré du plus grand côté, puis la somme des deux autres carrés.', 'Il y a exactement trois fanions rectangles, un par corde.'] };

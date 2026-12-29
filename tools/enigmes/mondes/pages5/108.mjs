// LES ENCLOS EMBOÎTÉS — dix moutons-quadrilatères, codés ; trois enclos dont l'un contient les deux autres, qui se croisent. On range, puis on compte ce que contient CHAQUE enclos.
// Le piège est l'idée même du chapitre : un carré est un rectangle ET un losange, donc un parallélogramme. Qui l'oublie trouve 3, 1, 2, 2, et le contrôle (18) le lui dit. Le trapèze et le cerf-volant restent dehors.
// Unicité : verifier() lit chaque codage (prouve), en déduit les enclos, compte, et contrôle la somme écrite sur la page. honnete() vérifie que chaque mouton est tracé comme il est codé.
import { RIEN, centre, code, crayon, dist, egal, honnete, marqueAngle, milieu, para, parDiagonales, prouve, trace, vers } from '../outils-5-11.mjs';
const MOUTONS = [
  { Q: para(116, 80, 90, 0), c: { droits: [0, 1, 2, 3], cotes: [1, 2, 1, 2] } },
  { Q: para(104, 86, 66, 0), c: { cotes: [1, 2, 1, 2], ang: { 0: 66 } } },
  { Q: para(86, 86, 90, 45), c: { cotes: [1, 1, 1, 1], droits: [3] } },
  { Q: centre([[0, 0], [126, 0], [78, -84], [0, -84]]), c: { cotes: [2, 0, 1, 0], droits: [0, 3] } },
  { Q: para(96, 96, 62, 0), c: { cotes: [1, 1, 1, 1], ang: { 0: 62 } } },
  { Q: para(112, 74, 90, -12), c: { cotes: [1, 2, 1, 2], droits: [0] } },
  { Q: para(90, 90, 90, 0), c: { droits: [0, 1, 2, 3], cotes: [1, 1, 0, 0] } },
  { Q: para(98, 78, 64, 0), c: { diag: { n: [1, 2, 1, 2] } } },
  { Q: parDiagonales(72, 72, 72, 72, 112, 34), c: { diag: { n: [1, 1, 1, 1] } } },
  { Q: centre([[0, 0], [78, -44], [124, 0], [78, 44]]), c: { cotes: [2, 1, 1, 2] } }];
const SOMME = 18, ENCLOS = [['A', 'rectangles', p => p.rect], ['B', 'losanges', p => p.los], ['C', 'parallélogrammes', p => p.para], ['D', '', p => p.rect && p.los]];
const compte = () => { const L = MOUTONS.map(({ Q, c }, i) => { honnete(Q, c, i + 1); return prouve(c); }), n = ENCLOS.map(([, , f]) => L.filter(f).length); if (n.reduce((a, b) => a + b) !== SOMME) throw new Error('somme ' + n); return n; };
export default { nom: 'Les enclos emboîtés', reponse: '5382', dur: 2, maths: ['un carré est un rectangle et un losange'], mecanisme: 'des moutons à ranger, puis à compter', monde: 'des bergeries vues du ciel dans les blés, un chien qui compte', source: '5e, chapitre 11',
  police: 'rubik', polices: ['sniglet'], C: { encre: '#2d2450', ble: '#f4cf6a', ble2: '#e9bb4b', pre: '#dfe9a8', pre2: '#cddc86', creme: '#fffaf0', pierre: '#a9a6bb', bois: '#c07a4a', haie: '#5e9a58', brique: '#d5533b', laine: '#fffdf6', corr: '#1c5fd4' },
  NB: { ble: '#ffffff', ble2: '#ffffff', pre: '#ffffff', pre2: '#ffffff', creme: '#ffffff', pierre: '#dddddd', bois: '#ffffff', haie: '#cccccc', brique: '#dddddd', laine: '#ffffff' },
  consigne: 'Écris chaque numéro dans son enclos, ou dehors. Combien de moutons dans A, B, C, D ? Être dans A, c’est aussi être dans C.',
  pouce: 'Quatre angles droits, quatre côtés égaux : un carré va dans combien d’enclos ?',
  verifier: () => compte().join(''),
  marque: (K, i) => K.ro(0, 0, 25, K.c('brique'), K.o(3.6)) + K.t(0, 1, 'ABCD'[i], 38, { w: 800, f: K.nb ? '#111' : '#fff' }),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, n1 = K.n1, P = crayon(K, 3.6), q = K.alea(108);
    let s = K.fond(nb ? '#fff' : '#f0c55c');
    // Les champs vus du ciel : des parcelles, leurs sillons, un chemin, quelques arbres et leur ombre.
    const champ = (d, f, a, i) => P.O(d, f) + (nb ? '' : K.dans('ch' + i, `<path d="${d}"/>`, K.r(-40, -40, 1130, 1660, K.motif('si' + i, 16, 16, `<path d="M0 0V16" stroke="#ffffff" stroke-width="4" opacity=".28"/>`, a), 0, RIEN)));
    s += champ('M-40 -40H620L560 340L-40 380Z', '#f4cf6a', 20, 1) + champ('M620 -40H1090V330L560 340Z', '#e6b645', -35, 2) + champ('M-40 380L560 340L1090 330V690L-40 700Z', '#f7dc8c', 80, 3) + champ('M-40 700L1090 690V1310L-40 1322Z', '#e6b645', 62, 4) + champ('M-40 1322L1090 1310V1640H-40Z', '#f4cf6a', -18, 5);
    const arbre = (x, y, r) => nb ? '' : K.ov(x + r * .5, y + r * .55, r, r * .8, E, `${RIEN} opacity=".2"`) + K.ro(x, y, r, '#5e9a58', K.o(3.6)) + K.ro(x - r * .25, y - r * .25, r * .5, '#83b86e', RIEN);
    s += [[18, 366, 30], [1034, 352, 34], [24, 700, 30], [1040, 1312, 26], [14, 1318, 24]].map(a => arbre(...a)).join('');
    // ── Le titre, le numéro sur une marque d'oreille, trois pelotes. ──
    s += K.decor(K.t(444, 100, 'Les enclos emboîtés', 68, { F: 'sniglet', w: 800, f: nb ? '#111' : '#fffaf0', halo: nb ? '#fff' : E, he: 18 }));
    s += K.g(914, 92, P.F('M-58 -40H34Q62 -40 62 0T34 40H-58Q-70 40 -70 28V-28Q-70 -40 -58 -40Z', '#d5533b', '#ffffff', 4.6) + K.ro(44, 0, 8, nb ? '#fff' : '#f4cf6a', K.o(3.4)) + K.t(-14, 1, K.n, 50, { F: 'sniglet', w: 800, f: nb ? '#111' : '#fffaf0' }));
    s += K.points(866, 156, { pas: 44, signe: (x, y, p) => K.ro(x, y, 14, p ? (nb ? '#888' : '#d5533b') : '#ffffff', K.o(3.2)) + K.p(`M${x - 10} ${y - 6}Q${x} ${y - 2} ${x + 11} ${y - 7}M${x - 12} ${y + 3}Q${x} ${y + 7} ${x + 12} ${y + 2}`, 'none', K.o(2.2)) });
    s += (nb ? '' : K.r(73, 186, 918, 142, E, 14, `${RIEN} opacity=".25"`)) + P.Fq(66, 178, 918, 142, '#fffaf0', 14, '#ffffff', 4.6) + K.consigne(78, 178, 894, 142, { z: 42, w: 500, lh: 1.08, a: 'center', v: 'center', ls: -.8 });
    // ── Les dix moutons. ──
    const bas = (Q, x) => Math.max(...Q.map((A, i) => { const B = Q[(i + 1) % 4], [a, b] = A[0] < B[0] ? [A, B] : [B, A]; return x < a[0] || x > b[0] || a[0] === b[0] ? -999 : a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); }));
    const droite = (Q, y) => Math.max(...Q.map((A, i) => { const B = Q[(i + 1) % 4], [a, b] = A[1] < B[1] ? [A, B] : [B, A]; return y < a[1] || y > b[1] || a[1] === b[1] ? -999 : a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); }));
    const mouton = ({ Q, c: k }, i, x, y) => { const hy = [-32, -32, 0, -32, -32, -40, -32, -32, -32, 0][i], h = [droite(Q, hy) + (i === 2 || i === 9 ? 19 : 23), hy];
      let g = P.O('M-64 62Q0 50 78 62Q0 76 -64 62Z', E, 'opacity=".22"') + (i === 1 ? [-52, -38, 4, 20] : i === 4 ? [-56, -43, 0, 13] : i === 2 ? [-17, -7, 8, 18] : i === 9 ? [6, 24] : i === 7 ? [-44, -30, -2, 12] : [-34, -18, 20, 36]).map(a => K.li(a, bas(Q, a) - 4, a, 62, 8)).join('') + K.ro(-droite(Q.map(([a, b]) => [-a, b]), i === 2 || i === 9 ? 0 : -18) - 3, i === 2 || i === 9 ? 0 : -18, 10, c('laine'), K.o(3.4));
      g += P.T(`M${n1(h[0] - 34)} ${h[1]}H${n1(h[0])}`, 15, '#fffdf6') + K.p(trace(Q), c('laine'), K.o(5.4)) + (k.diag ? K.li(...Q[0], ...Q[2], 3.4) + K.li(...Q[1], ...Q[3], 3.4) + Q.map((p, j) => egal(K, [0, 0], p, k.diag.n[j], { e: 4.2, h: 11 })).join('') : '') + code(K, Q, k, { e: 4.4, h: 11, pas: 10, r: 30, hc: 10, k: i === 7 ? .74 : .5 });
      for (const [j, a] of Object.entries(k.ang || {})) g += marqueAngle(K, Q[(+j + 3) % 4], Q[j], Q[(+j + 1) % 4], a + '°', { z: 36, r: 24, e: 3.6, w: 600, m: 10, kw: .5 });
      g += K.g(h[0], h[1], P.F('M-14 -20Q10 -30 19 -4Q25 18 12 24Q-4 26 -14 6Q-19 -8 -14 -20Z', '#4a3f78', '#777777', 3.6) + P.F('M-10 -18Q-18 2 -8 14Q0 6 0 -14Z', '#2d2450', '#444444', 2.6) + K.ro(9, -6, 5.4, '#fff', RIEN) + K.ro(10.4, -5, 2.6, E, RIEN));
      const w = i > 8 ? 54 : 42; g += K.r(h[0] - w / 2, h[1] - 65, w, 44, nb ? '#fff' : '#d5533b', 9, K.o(3.4)) + K.t(h[0], h[1] - 42, i + 1, 36, { w: 700, f: nb ? '#111' : '#ffffff' });
      return K.g(x, y, g); };
    s += MOUTONS.map((m, i) => mouton(m, i, [137, 326, 508, 695, 886, 137, 320, 506, 706, 880][i], 426 + (i / 5 | 0) * 164)).join('');
    // ── Les enclos : C est un parallélogramme de pierres, A un rectangle de planches, B un losange de haies. ──
    const C0 = [[72, 1290], [898, 1290], [980, 700], [154, 700]], A0 = [[172, 1184], [584, 1184], [584, 806], [172, 806]], B0 = [[352, 996], [624, 1200], [896, 996], [624, 792]];
    const mur = (Q, pas, f) => Q.map((U, i) => { const V = Q[(i + 1) % 4], l = dist(U, V), n = Math.round(l / pas); return K.suite(n, j => f(milieu(U, V, j / n), Math.atan2(V[1] - U[1], V[0] - U[0]) * 180 / Math.PI, j, i)).join(''); }).join('');
    s += (nb ? '' : K.p(trace(C0), E, `${RIEN} opacity=".25" transform="translate(9 12)"`)) + K.p(trace(C0), c('pre'), K.o(5)) + (nb ? '' : K.dans('herbe', `<path d="${trace(C0)}"/>`, K.p(K.suite(70, () => { const x = q(70, 980), y = q(720, 1300); return `M${n1(x)} ${n1(y)}l-4 -10M${n1(x)} ${n1(y)}l5 -9`; }).join(''), 'none', K.o(2.6, 'opacity=".7"', '#a9bd5c'))));
    s += K.p(trace(A0), nb ? '#fff' : '#f3f4cf', RIEN) + K.p(trace(B0), nb ? '#fff' : '#f3f4cf', 'stroke="none"') + K.dans('milieu', `<path d="${trace(A0)}"/>`, K.p(trace(B0), nb ? '#fff' : '#fffbe2', RIEN));
    s += mur(B0, 25, ([x, y]) => K.ro(x, y, 16, E, RIEN)) + mur(B0, 25, ([x, y], a, j) => K.ro(x, y, 12.6, c('haie'), RIEN) + (nb ? '' : K.ro(x - 3, y - 4, 5, '#83b86e', RIEN)));
    s += K.p(trace(A0), 'none', K.o(17)) + K.p(trace(A0), 'none', K.o(10, '', c('bois'))) + mur(A0, 53, ([x, y]) => K.r(x - 11, y - 11, 22, 22, nb ? '#fff' : '#e0a06c', 4, K.o(3.4)));
    s += mur(C0, 33, ([x, y], a, j) => K.g(x, y, K.r(-17, -13 - (j % 2) * 2, 35, 26 + (j % 3) * 2, nb ? ['#ffffff', '#e6e6e6', '#ffffff'][j % 3] : ['#b7b4c6', '#a19db6', '#c9c6d4'][j % 3], 9, K.o(3.4)), 1, a));
    // Leurs écriteaux.
    const ecr = (x, y, l, t, w) => (nb ? '' : K.r(x - w / 2 + 5, y - 22, w, 56, E, 10, `${RIEN} opacity=".3"`)) + K.r(x - w / 2, y - 28, w, 56, c('creme'), 10, K.o(4)) + K.ro(x - w / 2 + 32, y, 21, c('brique'), K.o(3)) + K.t(x - w / 2 + 32, y + 1, l, 36, { w: 800, f: nb ? '#111' : '#fff' }) + (t ? K.t(x - w / 2 + 62, y + 1, t, 38, { w: 600, a: 'start' }) : '');
    s += ecr(600, 706, 'C', 'parallélogrammes', 424) + ecr(326, 806, 'A', 'rectangles', 286) + ecr(796, 880, 'B', 'losanges', 258) + ecr(536, 936, 'D', '', 64);
    s += K.corr([['1', 240, 900], ['6', 300, 1010], ['9', 240, 1110], ['3', 460, 996], ['7', 530, 1050], ['5', 720, 1010], ['2', 200, 1240], ['8', 780, 1240]].map(([t, x, y]) => K.t(x, y, t, 62, { w: 800, f: K.ROUGE })).join(''));
    // ── Le contrôle, et le chien qui compte sur ses griffes. ──
    s += K.g(906, 1424, chien(K, P)) + (nb ? '' : K.r(594, 1386, 232, 104, E, 12, `${RIEN} opacity=".25"`)) + P.Fq(588, 1378, 232, 104, '#fffaf0', 12, '#ffffff', 4) + K.t(704, 1408, 'A + B + C + D', 36, { w: 600 }) + K.t(704, 1454, '= ' + SOMME, 44, { w: 800 });
    return s + K.cases(1376, { cote: 104, jeu: 24, x: 310, z: 78, marque: 32, dessin: (x, y, w) => (nb ? '' : K.r(x + 5, y + 7, w, w, E, 12, `${RIEN} opacity=".25"`)) + K.r(x, y, w, w, '#ffffff', 12, K.o(4.8)) }) + K.pied({ z: 20, w: 500 }); },
  etapes: ['Carrés : 3 et 7. Ils sont à la fois rectangles et losanges, donc dans le croisement, D : 2.', 'Rectangles : 1, 6, 9 et les deux carrés, A : 5. Losanges : 5 et les deux carrés, B : 3. Dans C, on compte tout ce monde, plus les parallélogrammes 2 et 8, soit 8 moutons.', 'Le trapèze 4 et le cerf-volant 10 restent dehors. 5 + 3 + 8 + 2 = 18 : le code est 5382.'] };
/** Un chien de berger, assis, qui compte sur ses doigts. */
function chien(K, P) { const nb = K.nb, N = '#2d2450';
  return P.F('M34 40C62 44 76 16 66 -4C56 6 44 6 30 14Z', '#fffdf6') + P.F('M-36 60C-44 10 -26 -14 2 -14S44 12 40 60Z', '#4a3f78', '#cccccc') + P.F('M-18 60C-22 20 -10 0 2 0S22 20 20 60Z', '#fffdf6') + P.F('M-40 -62Q-66 -78 -62 -44Q-56 -26 -40 -34ZM40 -62Q66 -78 62 -44Q56 -26 40 -34Z', '#4a3f78', '#999999') + P.F('M-42 -40Q-42 -80 0 -80Q42 -80 42 -40Q42 -2 0 -2Q-42 -2 -42 -40Z', '#4a3f78', '#cccccc') + P.F('M-10 -80Q-2 -50 -18 -30Q-22 -4 0 -4Q22 -4 18 -30Q2 -50 10 -80Z', '#fffdf6') + P.oeil(-21, -42, 9, -.6, .2) + P.oeil(21, -42, 9, -.6, .2) + P.Fv(0, -24, 9, 7, N, '#111111', 2) + K.p('M0 -17V-12M-9 -12Q0 -4 9 -12', 'none', K.o(3)) + P.T('M-28 14C-60 16 -62 -8 -58 -18', 17, '#4a3f78', '#cccccc') + P.F('M-72 -18L-74 -36L-66 -24L-60 -42L-55 -24L-45 -34L-46 -14Q-58 -4 -72 -18Z', '#fffdf6', '#ffffff', 3.2) + P.F('M-28 -8Q0 4 28 -8L26 4Q0 14 -26 4Z', '#d5533b', '#aaaaaa', 3); }

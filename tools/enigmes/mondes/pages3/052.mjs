// LE SERPENT À DOMINOS — un serpent dont le corps est fait de dominos. On compte tous les points d'un domino, on cherche ce nombre sur la frise de carreaux, on écrit la lettre.
// Le piège : ne compter qu'une moitié (3 et 2 font 5, pas 3) ; et le R vient deux fois, par deux dominos différents. Le domino d'exemple fait 4 : le S, qui n'est pas dans le mot.
// L'unicité : verifier() additionne les deux moitiés DESSINÉES de chaque domino et lit la frise ; chaque nombre n'y est qu'une fois.
import { corolle, oeil, piste, tube } from '../outils-3F.mjs';
const FRISE = [[2, 'E'], [3, 'A'], [4, 'S'], [5, 'R'], [6, 'B']], DOMINOS = [[1, 2], [2, 3], [3, 3], [4, 1], [1, 1]], EXEMPLE = [3, 1];
const lettre = ([a, b]) => { const L = FRISE.filter(f => f[0] === a + b); if (L.length !== 1) throw new Error(`${a} + ${b} : ${L.length} carreaux`); return L[0][1]; };
const PTS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]] };
export default { nom: 'Le serpent à dominos', reponse: 'ARBRE', dur: 3, maths: ['addition'], mecanisme: 'compter les points, lire la frise', monde: 'un désert en fleurs peint sur des carreaux de céramique', source: 'petits 52', quoi: ['airplane', 'deciduous-tree', 'red-apple'], quoiBon: 'deciduous-tree',
  police: 'rubik', polices: ['bungee'], C: { encre: '#16296b', ciel: '#bfe6e2', ciel2: '#fff3cf', sable: '#f8c95c', sable2: '#f2a93c', terre: '#dd6530', vert: '#2f9160', vert2: '#7fbf5a', turq: '#2fb0ae', rose: '#ea4f84', jaune: '#ffcf33', creme: '#fffaf0', corr: '#c3103c' },
  NB: { ciel: '#ffffff', ciel2: '#ffffff', sable: '#ffffff', sable2: '#f4f4f4', terre: '#e4e4e4', vert: '#e2e2e2', vert2: '#f2f2f2', turq: '#eeeeee', rose: '#e6e6e6', jaune: '#ffffff', creme: '#ffffff' },
  consigne: 'Compte les points de chaque domino. Écris sa lettre.', pouce: 'Compte les deux côtés du domino, puis cherche ce nombre en haut.',
  verifier: () => { if (DOMINOS.map(lettre).includes(lettre(EXEMPLE))) throw new Error('l’exemple donne une lettre du mot'); return DOMINOS.map(lettre).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, S = K.suite, n1 = K.n1, B = 'bungee', q = K.alea(52), o = (e = 5) => K.o(e);
    // Un domino couché, centré : deux moitiés, un filet, les points. num : on numérote les points (l'exemple, déjà compté).
    const domino = ([a, b], w, h, f, num) => { const r = num ? 19 : 12, dx = w * .115, dy = h * (num ? .25 : .23); let k = 0; const pts = (n, X) => PTS[n].map(([u, v]) => K.ro(X + u * dx, v * dy, r, E, '') + (num ? K.t(X + u * dx, v * dy + 1, ++k, 27, { w: 700, f: nb ? '#fff' : c('creme') }) : '')).join('');
      return K.r(-w / 2, -h / 2, w, h, f, 22, o(6)) + K.r(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16, '#fffdf6', 15, K.o(3)) + K.li(0, -h / 2 + 14, 0, h / 2 - 14, 4) + pts(a, -w / 4 + 3) + pts(b, w / 4 - 3); };
    // Un cactus à bras, ses côtes, ses fleurs.
    const fl = (x, y, r, f, a = 0) => K.g(x, y, K.p(corolle(r, 6), f, o(3.4)) + K.ro(0, 0, r * .3, c('jaune'), o(3)), 1, a);
    const bras = (d, e, f) => tube(K, d, e, f, 5) + K.p(d, 'none', K.o(3, 'stroke-dasharray="3 13"', nb ? '#777' : '#dff0b8'));
    // Le ciel, le grand soleil, les montagnes et les dunes, à grands aplats de peintre.
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#a9dedd'], [.3, '#d8efdc'], [.42, '#ffeeb8']]));
    s += K.p('M-30 470L60 470L96 404H214L250 470L330 500L380 436H452L486 500H700L752 420H900L946 500H1080V700H-30Z', c('terre'), o(5)) + (nb ? '' : K.p('M96 404H214L222 420H88ZM380 436H452L460 450H372ZM752 420H900L910 436H742Z', '#f29a55', ''));
    s += K.p('M-30 560Q160 480 380 540T760 520T1080 560V1600H-30Z', c('sable'), o(5)) + K.p('M-30 830Q220 750 520 812T1080 770V1600H-30Z', c('sable2'), nb ? K.o(3, '', '#999') : '') + K.p('M-30 1240Q300 1170 620 1226T1080 1200V1600H-30Z', nb ? '#fff' : '#fbdc8c', o(5));
    // Les joints des carreaux, derrière tout ce qui se regarde : c'est un mur peint.
    if (!nb) s += K.p(S(8, i => `M${i * 150} -30V1605`).join('') + S(11, i => `M-30 ${i * 150 + 40}H1080`).join(''), 'none', 'stroke="#ffffff" stroke-width="5" opacity=".3"') + K.p(S(8, i => `M${i * 150 + 3} -30V1605`).join('') + S(11, i => `M-30 ${i * 150 + 43}H1080`).join(''), 'none', 'stroke="#7a5a2a" stroke-width="1.6" opacity=".3"');
    s += K.g(886, 144, S(16, i => K.p('M-17 -96Q0 -112 0 -150Q0 -112 17 -96Z', c(i % 2 ? 'terre' : 'jaune'), o(4)).replace('<path', `<path transform="rotate(${i * 22.5})"`)).join('') + K.ro(0, 0, 97, c('jaune'), o(6)) + (nb ? '' : K.ro(-52, 34, 15, '#f58a4b', 'opacity=".75"') + K.ro(52, 34, 15, '#f58a4b', 'opacity=".75"')) + K.t(0, -16, K.n, 74, { F: B }) + K.p('M-30 42Q0 68 30 42', 'none', o(6)), .9);
    // Le vent dans le sable, des cailloux, des petites plantes grasses.
    s += K.p('M250 846q40 -16 80 0t80 0M640 850q40 -16 80 0t80 0M200 1150q-20 -8 -40 0M936 1160q24 -10 48 0M640 1262q40 -14 80 0t80 0', 'none', K.o(4.5, '', nb ? '#bbb' : '#d9832c'));
    const agave = (x, y, k) => K.g(x, y, [-62, -34, 62, 34, 0].map(a => K.p('M-13 6Q-15 -46 0 -84Q15 -46 13 6Z', c(a % 4 ? 'turq' : 'vert2'), o(5)).replace('<path', `<path transform="rotate(${a})"`)).join(''), k); s += agave(1006, 1176, .74) + agave(52, 1126, .66);
    // ── Le serpent. D'abord la peau peinte : du cou à l'exemple, le virage à gauche, puis la queue.
    const EX = [560, 474], Y = (x) => 934 + 20 * Math.sin((x - 180) / 128), X = (i) => 190 + i * 164, peau = (P, e) => { const k = piste(P), d = 'M' + k.pts.map(p => n1(p[0]) + ' ' + n1(p[1])).join('L'), n = Math.floor(k.long / 34); return tube(K, d, e, c('turq'), 6) + S(n, i => { const [x, y, a] = k.en(17 + i * 34); return K.g(x, y, K.p(`M-9 ${-e / 2 + 3}L9 0L-9 ${e / 2 - 3}`, 'none', K.o(7, '', nb ? '#888' : c(i % 2 ? 'jaune' : 'rose'))), 1, a); }).join(''); };
    s += peau([[770, 462], [660, 480], [560, 474], [430, 458], [280, 470], [130, 530], [74, 660], [78, 800], [120, 900], [200, 934]], 84);
    s += peau([[830, 930], [920, 922], [986, 868], [1006, 780]], 56);
    // La sonnette du bout de la queue.
    s += K.g(1006, 752, S(3, i => K.p(`M${-25 + i * 5} ${-i * 28}Q${-32 + i * 5} ${-22 - i * 28} 0 ${-24 - i * 28}Q${32 - i * 5} ${-22 - i * 28} ${25 - i * 5} ${-i * 28}Q0 ${8 - i * 28} ${-25 + i * 5} ${-i * 28}Z`, c(i % 2 ? 'terre' : 'jaune'), o(5))).join(''), 1, 6) + K.p('M952 690q-14 -10 -12 -28M1046 660q8 -12 2 -26', 'none', o(5));
    // La tête, son grand chapeau, sa langue.
    s += K.g(806, 452, K.p('M112 26q22 6 34 -4M146 22q8 -12 20 -12M146 22q10 6 20 16', 'none', K.o(7, '', nb ? '#111' : c('rose'))) + K.p('M-66 -40C-20 -66 70 -56 112 -14C128 4 122 32 96 42C40 60 -30 58 -66 42C-84 20 -84 -20 -66 -40Z', c('turq'), o(6)) + K.p('M22 32Q74 34 104 6', 'none', o(5)) + (nb ? '' : K.ro(20, 14, 13, c('rose'), 'opacity=".7"')) + oeil(K, 28, -20, 19, -.5, .9, 5) + oeil(K, 70, -20, 17, -.5, .9, 5) + K.p('M104 -8l5 3', 'none', o(5)) + K.g(4, -56, K.p('M-116 4C-80 -26 80 -26 116 4C90 30 -90 30 -116 4Z', c('jaune'), o(6)) + K.p('M-50 -4C-48 -66 -30 -84 0 -84S48 -66 50 -4C30 8 -30 8 -50 -4Z', c('jaune'), o(6)) + K.p('M-50 -8C-30 6 30 6 50 -8L48 -28C30 -16 -30 -16 -48 -28Z', c('rose'), o(5)) + S(7, i => K.ro(-96 + i * 32, 12 + 8 * Math.sin(i * Math.PI / 6), 7, c(i % 2 ? 'terre' : 'vert'), o(3.4))).join(''), .92, -7));
    // ── La frise de carreaux : le nombre en haut, la lettre dessous. Le carreau de l'exemple est entouré.
    const CX = (i) => 288 + i * 136, CY = 610;
    s += FRISE.map(([n, l], i) => { const x = CX(i); return K.r(x - 60, CY, 120, 186, c('creme'), 14, o(6)) + K.p(`M${x - 60} ${CY + 76}V${CY + 14}q0 -14 14 -14h92q14 0 14 14V${CY + 76}Z`, c(['jaune', 'rose', 'jaune', 'rose', 'jaune'][i]), o(6)) + K.t(x, CY + 41, n, 62, { w: 800 }) + K.t(x, CY + 132, l, 84, { w: 800 }); }).join('');
    s += K.g(EX[0], EX[1], domino(EXEMPLE, 206, 128, c('terre'), true), 1, 2) + K.p(`M${CX(2)} 546V592M${CX(2) - 18} 576L${CX(2)} 595L${CX(2) + 18} 576`, 'none', K.o(16, '', c('creme'))) + K.p(`M${CX(2)} 546V592M${CX(2) - 18} 576L${CX(2)} 595L${CX(2) + 18} 576`, 'none', o(8)) + K.ro(CX(2), CY + 131, 48, 'none', K.o(6, 'stroke-dasharray="2 11"'));
    // ── Les cinq dominos du mot, et sous chacun sa case.
    const CO = ['rose', 'vert', 'terre', 'turq', 'rose'];
    s += DOMINOS.map((d, i) => K.g(X(i), Y(X(i)), domino(d, 156, 106, c(CO[i])), 1, 6 * Math.cos((X(i) - 180) / 128))).join('') + DOMINOS.map((_, i) => K.p(`M${X(i)} ${n1(Y(X(i)) + 66)}V1072M${X(i) - 13} 1060L${X(i)} 1074L${X(i) + 13} 1060`, 'none', K.o(6.5))).join('');
    s += K.cases(1088, { x: X(2), cote: 118, jeu: 46, rx: 16, z: 88, F: 'rubik' });
    // ── Les cactus, au premier plan.
    s += bras('M96 1440V1270', 74, c('vert')) + bras('M96 1390H30V1330', 38, c('vert')) + bras('M96 1356H168V1296', 38, c('vert')) + fl(96, 1218, 34, c('rose')) + fl(30, 1298, 23, c('terre'), 12) + fl(170, 1262, 25, c('rose'), 20);
    s += K.g(296, 1424, K.ov(0, 0, 66, 52, c('vert2'), o(5)) + S(5, i => K.p(`M${(i - 2) * 24} -46Q${(i - 2) * 34} 0 ${(i - 2) * 24} 46`, 'none', K.o(3.4, 'stroke-dasharray="3 12"'))).join('')) + fl(296, 1362, 27, c('rose'), 10) + fl(336, 1382, 20, c('jaune'), 0);
    s += bras('M984 1450V1300', 46, c('vert')) + bras('M984 1400H1040V1346', 28, c('vert')) + fl(984, 1264, 27, c('terre'), 14);
    // Un colibri qui vient boire.
    s += K.g(252, 1288, K.p('M-64 26L-22 10', 'none', o(5)) + K.p('M10 -14C-6 -54 10 -84 44 -92C50 -56 40 -30 26 -8Z', c('rose'), o(4.6)) + K.p('M-26 6C-22 -18 10 -22 34 -6C56 8 70 26 92 34C62 44 14 46 -8 30C-22 24 -28 16 -26 6Z', c('vert2'), o(4.6)) + oeil(K, -8, 6, 7, -.5, .3, 3), .7, 4);
    s += K.p('M378 1404H436M418 1382L440 1404L418 1426', 'none', o(10)) + K.quoi(526, 1404, { r: 72, pas: 160 });
    // ── Le titre et la consigne.
    const T = [['LE SERPENT', 103, 94, 'terre'], ['À DOMINOS', 219, 102, 'encre']];
    s += T.map(([t, y, z, f]) => K.t(72, y + 6, t, z, { F: B, a: 'start', f: nb ? '#fff' : E, halo: nb ? '#fff' : E, he: 14, q: 'class="decor"' }) + K.t(68, y, t, z, { F: B, a: 'start', f: nb ? '#111' : f === 'terre' ? c('terre') : c('encre'), halo: '#fffaf0', he: 12 })).join('');
    s += K.r(62, 288, 700, 100, '#fffaf0', 18, o(5)) + K.consigne(84, 288, 660, 100, { z: 37, w: 600, v: 'center', lh: 1.16 }) + K.points(880, 316, { pas: 48, signe: (x, y, p) => K.p(corolle(21, 6), p ? c('rose') : '#fff', o(3.6)).replace('<path', `<path transform="translate(${x} ${y})"`) + K.ro(x, y, 7, p ? c('jaune') : '#fff', o(3)) });
    return s + K.r(-30, 1494, 1110, 120, nb ? '#fff' : '#fffaf0', 0, o(5)) + K.pied({ z: 21, w: 500 }); },
  etapes: ['3 points donnent A, 5 donnent R, 6 donnent B, encore 5 : R, et 2 donnent E.', 'Enfin de l’ombre dans ce désert : un ARBRE !'] };

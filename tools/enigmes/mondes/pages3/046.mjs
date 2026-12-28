// UNE FLEUR CHACUNE — au-dessus de chaque case, un vitrail d'abeilles (une à cinq) ; plus haut, six vitraux de fleurs à lettre. Chaque abeille veut une fleur, sans qu'il en reste : on cherche le vitrail qui a autant de fleurs.
// Le piège : le vitrail aux six fleurs, le plus beau, où il en resterait toujours une. L'unicité : verifier() compte les fleurs et les abeilles DESSINÉES, et exige un seul vitrail de fleurs pour chaque groupe.
import { seul, traits } from '../outils-3E.mjs';
const JARDINS = [ // lettre, fleur, taille, places dans un vitrail centré sur (0, 0)
  ['R', 'coquelicot', 52, [[-68, -98], [68, -98], [-86, 6], [86, 6]]], ['S', 'cosmos', 43, [[-94, -98], [0, -106], [94, -98], [-96, -4], [0, -12], [96, -4]]], ['I', 'tournesol', 100, [[0, -46]]],
  ['P', 'tulipe', 55, [[0, -92], [-88, -30], [88, -30]]], ['E', 'iris', 66, [[-68, -52], [68, -52]]], ['O', 'marguerite', 46, [[-94, -92], [0, -70], [94, -92], [-66, 12], [66, 12]]]];
const ABEILLES = [[[-40, -52], [0, 6], [40, 64]], [[-42, -54], [42, -54], [0, 6], [-42, 66], [42, 66]], [[0, 12]], [[-42, -34], [42, -34], [-42, 46], [42, 46]], [[-36, -30], [36, 42]]];
export default { nom: 'Une fleur chacune', reponse: 'POIRE', dur: 2, maths: ['compter jusqu’à six', 'autant que'], mecanisme: 'autant de fleurs que d’abeilles', monde: 'un jardin en vitrail, lignes souples, plomb noir et verre translucide', source: 'petits 46', quoi: ['red-apple', 'pear', 'rabbit-face'], quoiBon: 'pear',
  police: 'quicksand', polices: ['fraunces'], C: { encre: '#221c2e', ciel: '#bfe0ee', bleu: '#6fa9d6', vert: '#5aa57b', tilleul: '#c3dea2', miel: '#f8c93f', rose: '#f090ab', violet: '#8c66bd', rouge: '#dd4a3c', lait: '#fffaea', corr: '#c4123f' }, NB: { encre: '#111111' },
  consigne: 'Une fleur pour chaque abeille. Écris la lettre du jardin.', pouce: 'Compte les abeilles au-dessus de la case. Quel jardin a autant de fleurs ?',
  verifier: () => ABEILLES.map(a => seul(JARDINS.filter(j => j[3].length === a.length), a.length + ' abeilles')[0]).join(''),
  feuille(K) { const nb = K.nb, c = K.c, M = 'fraunces', E = K.encre, { F, R, V, Q, T, D, S, rien } = traits(K, 6), fin = traits(K, 4), P = (d, f, e = 5) => K.p(d, nb ? '#fff' : f, K.o(e));
    // Le verre : une couleur qui n'est pas la même partout.
    const verre = (nom, a, b) => nb ? '#fff' : K.degrade(nom, [[0, a], [1, b]], 60), CI = verre('ciel', '#d9eff5', '#a5d1e6'), BL = verre('bleu', '#8fc0e4', '#5e98c9'), VE = verre('vert', '#7bbd8e', '#3f8b67'), TI = verre('til', '#d8eab4', '#a9cf8c'), MI = verre('miel', '#ffe07a', '#f3b52e'), RS = verre('rose', '#f9b3c4', '#e9799a'), VI = verre('violet', '#a986d3', '#7750ab'), RG = verre('rouge', '#ee6a54', '#c9382f'), LA = verre('lait', '#fffdf4', '#fbf0d0');
    let s = K.fond(nb ? '#fff' : LA);
    // ── Le bandeau du haut : du verre laiteux, deux iris de plomb, un soleil qui porte le numéro. ──
    s += P('M-30 -30H1080V270H-30Z', LA, 8);
    s += P('M690 -30C700 60 730 150 822 262H1080V-30Z', CI, 7) + P('M822 262C776 206 746 150 730 108C800 100 1000 210 1080 150V262Z', TI, 6);
    s += K.suite(16, i => K.g(892, 112, P('M-15 -78L0 -116L15 -78Z', i % 2 ? MI : RG, 5), 1, i * 22.5)).join('') + K.ro(892, 112, 80, MI, K.o(7)) + K.ro(892, 112, 60, nb ? '#fff' : '#fff6cf', K.o(4)) + K.t(892, 114, K.n, 66, { F: M, w: 700 });
    s += K.t(66, 97, 'Une fleur', 90, { F: M, w: 700, a: 'start', f: nb ? '#111' : '#5d3b8c' }) + K.t(66, 177, 'chacune', 90, { F: M, w: 700, a: 'start', f: nb ? '#111' : '#5d3b8c' });
    s += K.points(572, 186, { pas: 48, signe: (x, y, p) => K.p(`M${x} ${y - 23}L${x + 20} ${y - 11.5}V${y + 11.5}L${x} ${y + 23}L${x - 20} ${y + 11.5}V${y - 11.5}Z`, p ? (nb ? '#111' : c('miel')) : '#fff', K.o(5)) });
    s += P('M-30 236Q270 214 525 232T1080 232V300H-30Z', nb ? '#fff' : '#ffffff', 8) + K.consigne(66, 240, 918, 52, { z: 35, w: 700, a: 'center', v: 'center' });
    // La bordure : des carreaux de couleur, de chaque côté.
    s += K.suite(8, i => [[-30, 86], [994, 86]].map(([x, w], j) => K.r(x, 300 + i * 124, w, 124, [RS, MI, VE, VI, TI, RG, BL][(i + j * 3) % 7], 0, K.o(7))).join('')).join('');
    // Les fleurs de verre, dans une boîte de 100 de rayon.
    const petales = (n, d, f, e, dec = 0) => K.suite(n, i => K.g(0, 0, P(d, f, e), 1, dec + i * 360 / n)).join('');
    const FLEUR = { coquelicot: (e) => P('M-8 6C-100 30 -112 -50 -62 -78C-40 -92 -6 -84 0 -60C6 -84 40 -92 62 -78C112 -50 100 30 8 6Z', RG, e) + P('M0 0C-60 -10 -96 24 -76 62C-56 96 -12 96 0 66C12 96 56 96 76 62C96 24 60 -10 0 0Z', nb ? '#fff' : '#f08568', e) + K.ro(0, 6, 25, nb ? '#fff' : '#3a2540', K.o(e)) + D(K.suite(8, i => { const a = i * Math.PI / 4; return `M${(34 * Math.cos(a)).toFixed(0)} ${(6 + 34 * Math.sin(a)).toFixed(0)}L${(44 * Math.cos(a)).toFixed(0)} ${(6 + 44 * Math.sin(a)).toFixed(0)}`; }).join(''), 7, E),
      cosmos: (e) => petales(6, 'M0 0C-46 -40 -44 -98 -14 -92L0 -84L14 -92C44 -98 46 -40 0 0Z', RS, e) + K.ro(0, 0, 25, MI, K.o(e)), tournesol: (e) => petales(14, 'M-13 -44C-24 -74 -8 -92 0 -100C8 -92 24 -74 13 -44Z', MI, e) + K.ro(0, 0, 50, nb ? '#fff' : '#8a5a34', K.o(e)) + K.ro(-16, -8, 6, nb ? '#111' : '#fff6cf', rien) + K.ro(16, -8, 6, nb ? '#111' : '#fff6cf', rien) + D('M-18 12Q0 30 18 12', 6, '#fff6cf'),
      tulipe: (e) => P('M0 -96C-34 -60 -40 40 0 92C40 40 34 -60 0 -96Z', RS, e) + P('M0 92C-70 96 -100 20 -76 -84C-34 -60 -16 0 0 92Z', RG, e) + P('M0 92C70 96 100 20 76 -84C34 -60 16 0 0 92Z', RG, e), iris: (e) => P('M0 -100C-56 -80 -50 -10 0 6C50 -10 56 -80 0 -100Z', nb ? '#fff' : '#c4a8e6', e) + P('M0 0C-40 -40 -100 -30 -98 14C-96 60 -70 90 -52 84C-32 78 -20 30 0 0Z', VI, e) + P('M0 0C40 -40 100 -30 98 14C96 60 70 90 52 84C32 78 20 30 0 0Z', VI, e) + P('M0 -6C-34 30 -34 84 0 98C34 84 34 30 0 -6Z', VI, e) + P('M0 6C-12 26 -10 52 0 60C10 52 12 26 0 6Z', MI, e),
      marguerite: (e) => petales(9, 'M0 -14C-24 -44 -22 -96 0 -98C22 -96 24 -44 0 -14Z', nb ? '#fff' : '#fffdf4', e) + K.ro(0, 0, 27, MI, K.o(e)) };
    // ── Six vitraux de fleurs : chaque bouquet sort d'un médaillon qui porte la lettre. ──
    const FX = [220, 525, 830], FW = 296, FH = 308;
    s += JARDINS.map(([l, f, r, L], i) => { const x = FX[i % 3], y = 464 + (i > 2 ? 1 : 0) * 318, h = FH / 2, w = FW / 2, u = i % 2;
      return K.g(x, y, K.dans('v' + i, K.r(-w, -h, FW, FH, '#fff', 18, rien), K.r(-w, -h, FW, FH, u ? CI : BL, 0, rien) + P(`M${-w - 10} ${h}C${-w + 30} 20 -40 -20 -30 ${-h - 10}H40C50 0 ${w - 40} 40 ${w + 10} ${h}Z`, u ? BL : CI, 5) + P(`M${-w - 10} 70C-90 40 -60 110 0 120S100 40 ${w + 10} 78V${h + 10}H${-w - 10}Z`, TI, 5) + P(`M${-w - 10} 120C-90 96 -60 130 0 140S90 100 ${w + 10} 122V${h + 10}H${-w - 10}Z`, VE, 5))
        + L.map(([a, b]) => { const t = `M0 112C${a * .2} ${70} ${a * .95} ${b + r + 40} ${a} ${b}`; return D(t, 15, E) + D(t, 7, '#4f9a62', '#fff'); }).join('') + P('M-22 100C-70 90 -96 70 -112 96C-90 124 -50 122 -20 116ZM22 100C70 90 96 70 112 96C90 124 50 122 20 116Z', VE, 5)
        + L.map(([a, b]) => K.g(a, b, FLEUR[f](r > 80 ? 5.5 : 4.6 * 100 / r), r / 100)).join('') + K.ro(0, 110, 41, nb ? '#fff' : '#fffdf4', K.o(6)) + K.t(0, 112, l, 58, { w: 700 }) + K.r(-w, -h, FW, FH, 'none', 18, K.o(9)), 1); }).join('');
    s += JARDINS.map(([l], i) => l === 'S' ? '' : K.entoure(FX[i % 3], 574 + (i > 2 ? 318 : 0), 48, 8)).join('');
    // ── Les abeilles, et leur case dessous. ──
    const abeille = (x, y, m, k = 1) => K.g(x, y, fin.F('M-4 -16C-34 -58 6 -66 8 -18ZM8 -16C2 -62 42 -56 20 -14Z', '#ffffff') + fin.V(0, 0, 38, 25, c('miel')) + K.dans('ab', K.ov(0, 0, 36, 23, '#fff', rien), D('M4 -28V28M22 -28V28', 9, E)) + fin.D('M38 0L48 2', 5) + K.ro(-20, -5, 4.6, E, rien) + D('M-30 6Q-22 14 -14 7', 3.4) + D('M-26 -20Q-34 -34 -42 -34M-18 -23Q-20 -38 -28 -42', 3.4), k, 0, m ? -k : k);
    const GX = K.suite(5, i => 157 + i * 184), GW = 172;
    s += ABEILLES.map((L, i) => { const x = GX[i], w = GW / 2; return K.g(x, 1062, K.dans('b' + i, K.r(-w, -108, GW, 332, '#fff', 18, rien), K.r(-w, -108, GW, 340, i % 2 ? '#fff' : '#fff', 0, rien) + K.r(-w, -108, GW, 340, nb ? '#fff' : i % 2 ? '#fdeeb4' : '#e4f3f4', 0, rien) + P(`M${-w - 5} 60C-40 20 -30 -60 ${w + 5} -96V-120H${-w - 5}Z`, nb ? '#fff' : i % 2 ? '#fff8dc' : '#f7fcfb', 4) + P(`M${-w - 5} 106Q0 90 ${w + 5} 106V240H${-w - 5}Z`, i % 2 ? TI : VE, 6)) + L.map(([a, b], j) => abeille(a, b + 2, j % 2, .8)).join('') + (L.length === 1 ? K.g(0, 14, fin.F('M-36 -21L-38 -44L-26 -35L-20 -48L-13 -36L-2 -44L-5 -23Z', c('miel')), .84) : '') + K.r(-w, -108, GW, 332, 'none', 18, K.o(9)), 1); }).join('');
    s += K.cases(1175, { x: 525, cote: 98, jeu: 86, rx: 10, z: 78 });
    // ── En bas, trois rosaces entre des feuilles. ──
    s += P('M-30 1300H1080V1500H-30Z', TI, 8) + P('M-30 1300C120 1320 210 1400 190 1498L-30 1500ZM1080 1300C930 1320 840 1400 860 1498L1080 1500Z', VE, 6) + P('M-30 1366C40 1380 90 1430 84 1498L-30 1500ZM1080 1366C1010 1380 960 1430 966 1498L1080 1500Z', nb ? '#fff' : '#8a66bd', 6);
    s += K.suite(3, i => K.g(384 + i * 168, 1400, petales(12, 'M-20 -64C-20 -90 20 -90 20 -64Z', [RS, MI, BL][i], 4.6), .96)).join('') + K.p('M232 1400H278M258 1380L279 1400L258 1420', 'none', K.o(9)) + K.quoi(384, 1400, { r: 63, pas: 168, z: 92 });
    s += F('M-30 1500H1080V1640H-30Z', nb ? '#fff' : '#fffaea');
    return s + K.pied({ z: 21, w: 700 }); },
  etapes: ['3 abeilles, 3 tulipes : P. 5 marguerites : O. Le grand tournesol : I. 4 coquelicots : R. 2 iris : E.', 'Dans le jardin aux six fleurs, il en resterait toujours une. Pauvre fleur !'] };

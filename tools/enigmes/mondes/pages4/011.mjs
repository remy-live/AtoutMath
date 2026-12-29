// LES DOMINOS DU DRAGON — sur le corps du dragon, trois rangs de dominos qui s'emboîtent ; six ont sauté. Parmi huit dominos à lettre, lequel va dans chaque trou, des deux côtés à la fois ?
// Le piège : ne regarder qu'un seul voisin. Le domino 1-6 va bien à gauche du trou 1 et le 2-4 à gauche du trou 3, mais pas à droite : ils donnent O et R.
// L'unicité : les trois rangs sont des suites de nombres (deux voisins partagent toujours le leur) ; verifier() exige que les dominos du dessin soient tous différents et qu'un seul domino libre, tourné ou non, aille dans chaque trou.
// (Les rangs s'enchaînent aussi dans les virages. Cherchés par un petit script : six trous différents, chaque nombre deux fois, aucun domino en double.)
import { eclat, pinceau } from '../outils-4A.mjs';
const RANGS = [[2, 1, 5, 2, 6, 5], [2, 2, 3, 5, 4, 3], [3, 1, 4, 6, 3, 3]], TROUS = RANGS.flatMap(R => [[R[1], R[2]], [R[3], R[4]]]);
const LIBRES = [['A', 2, 6], ['O', 1, 6], ['U', 4, 1], ['G', 5, 4], ['E', 3, 6], ['L', 5, 1], ['R', 4, 2], ['N', 2, 3]];
const bon = ([a, b]) => { const L = LIBRES.filter(([, x, y]) => (x === a && y === b) || (x === b && y === a)); if (L.length !== 1) throw new Error(`trou ${a}-${b} : ${L.length} dominos`); return L[0][0]; };
export default { nom: 'Les dominos du dragon', reponse: 'LANGUE', dur: 1, maths: ['constellations du dé', 'deux conditions à la fois'], mecanisme: 'le domino qui s’emboîte des deux côtés', monde: 'un dragon de fête chinoise dans la nuit, ses écailles sont des dominos', source: 'classe 11',
  police: 'baloo-2', polices: ['spicy-rice'], C: { encre: '#17133f', nuit: '#241d63', jade: '#1fa57c', or: '#f9b934', rouge: '#dd3440', ivoire: '#fff7e4', rose: '#ff8f7a', corr: '#c4123f' }, NB: { nuit: '#ffffff', jade: '#ffffff', or: '#ffffff', rouge: '#cfcfcf', ivoire: '#ffffff', rose: '#ffffff' },
  consigne: 'Deux dominos se touchent par le même nombre. Lequel va dans chaque trou ? Tu peux le tourner. Écris sa lettre.', pouce: 'Compte les points à gauche du trou, puis à droite : il te faut ces deux nombres-là.',
  verifier: () => { const cle = (a, b) => Math.min(a, b) + '-' + Math.max(a, b), T = [...RANGS.flatMap(R => [[R[0], R[1]], [R[2], R[3]], [R[4], R[5]]]), ...LIBRES.map(([, a, b]) => [a, b])].map(([a, b]) => cle(a, b)); if (new Set(T).size !== T.length) throw new Error('un domino en double'); if (RANGS[0][0] !== RANGS[1][0] || RANGS[1][5] !== RANGS[2][5]) throw new Error('le virage ne s’enchaîne pas'); return TROUS.map(bon).join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, G = 'spicy-rice', n1 = K.n1, o = (e = 4) => K.o(e), { S, SR } = pinceau(K), JD = c('jade'), OR = c('or'), RO = c('rouge'), IV = c('ivoire'), P = (d, f, e = 4.4) => K.p(d, f, o(e)), gr = (h, g) => nb ? g : h;
    // La nuit : un dégradé, des étoiles, deux gerbes de feu d'artifice.
    let s = K.fond(nb ? '#fff' : K.degrade('nuit', [[0, '#141042'], [.45, '#2c2272'], [1, '#4b2a7d']]));
    if (!nb) { const q = K.alea(31); s += K.suite(60, i => { const x = q(0, 1050), y = q(0, 1480), r = q(1.2, 3.2); return x < 610 && y > 220 && y < 470 ? '' : K.ro(x, y, r, i % 3 ? '#fff7e4' : '#f9b934', ''); }).join(''); }
    const gerbe = (x, y, r, f, n = 14) => K.suite(n, i => { const a = i * 2 * Math.PI / n, k = i % 2 ? .72 : 1; return K.li(x + r * .3 * Math.cos(a), y + r * .3 * Math.sin(a), x + r * k * Math.cos(a), y + r * k * Math.sin(a), 4.4).replace(new RegExp(E, 'g'), nb ? '#aaa' : f) + K.ro(x + r * (k + .14) * Math.cos(a), y + r * (k + .14) * Math.sin(a), 4.4, nb ? '#aaa' : f, ''); }).join('');
    s += gerbe(664, 70, 56, '#ff8f7a') + gerbe(985, 90, 70, '#f9b934');
    // Les nuages à volutes.
    const nuage = (x, y, k, m = 1) => K.g(x, y, P('M-96 26C-120 26 -122 -4 -98 -6C-96 -34 -56 -38 -46 -16C-36 -48 12 -46 16 -14C34 -30 66 -20 62 4C90 0 98 26 76 26Z', gr('#6d4fb0', '#fff'), 3.4) + K.p('M-84 14C-78 0 -60 4 -62 14M-34 6C-30 -16 -4 -14 -4 2C-4 14 -20 14 -20 4M34 12C36 0 52 0 52 10', 'none', K.o(3, '', nb ? '#888' : '#b79bea')), k, 0, m * k);
    s += nuage(70, 1002, .8) + nuage(1004, 640, .7, -1);
    // ── Le corps du dragon : un long ruban qui serpente. ──
    const corps = 'M790 292C880 236 1000 300 1002 424C1004 530 950 570 880 570H190A90 90 0 0 0 190 750H870A90 90 0 0 1 870 930H120', R3 = [570, 750, 930];
    const epine = (x, y, a, k = 1) => K.g(x, y, P('M-22 8C-16 -14 -4 -30 14 -42C12 -24 18 -8 24 8Z', OR, 3.6), k, a);
    s += K.suite(12, i => epine(150 + i * 62, 500, 0, i < 4 ? .74 : 1)).join('') + K.suite(11, i => epine(236 + i * 60, 680, 0, .8)).join('') + K.suite(12, i => epine(150 + i * 60, 860, 0, .8)).join('') + K.suite(5, i => { const a = Math.PI / 2 + (i + .5) * Math.PI / 5; return epine(190 + 160 * Math.cos(a), 660 - 160 * Math.sin(a), 90 - a * 180 / Math.PI + 0); }).join('') + K.suite(5, i => { const a = -Math.PI / 2 + (i + .5) * Math.PI / 5; return epine(870 + 160 * Math.cos(a), 840 + 160 * Math.sin(a), a * 180 / Math.PI + 90); }).join('') + [[1064, 330, 74], [1076, 420, 92], [1060, 510, 112]].map(([x, y, a]) => epine(x, y, a)).join('');
    // La queue en flamme, à gauche.
    s += P('M150 868C110 866 80 850 66 822C62 846 50 856 34 858C44 868 48 880 44 892C28 888 14 892 0 902C16 910 24 922 22 936C10 938 0 946 -8 958C16 958 34 966 44 984C60 1000 110 1000 150 992Z', RO) + S('M150 890C116 888 96 880 84 866C78 890 66 900 52 906C66 914 70 926 66 940C86 958 116 968 150 966Z', '#f9b934');
    s += [[E, 148], [OR, 139], [E, 121], [JD, 114]].map(([f, e]) => K.p(corps, 'none', `stroke="${f}" stroke-width="${e}" stroke-linecap="butt" stroke-linejoin="round"`)).join('');
    // Les écailles, entre les dominos et dans les virages.
    const ec = nb ? '#c9c9c9' : '#147a5b'; s += [[960, 330], [984, 380], [976, 430], [984, 480], [950, 520], [1018, 430], [1010, 350], [926, 300], [112, 640], [134, 690], [110, 720], [926, 800], [950, 850], [936, 900], [956, 800]].map(([x, y]) => K.p(`M${x - 16} ${y - 9}q16 24 32 0`, 'none', K.o(4, '', ec))).join('');
    s += K.r(106, 850, 22, 160, nb ? '#fff' : '#f9b934', 9, o(4.4)) + (nb ? '' : K.li(117, 862, 117, 998, 3).replace(E, '#b87a14'));
    // Un domino de (0, 0), 140 × 72.
    const PTS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]] };
    const domino = (x, y, a, b, k = 1) => K.g(x, y, S('M-64 -30H76V42H-64Z', '#0d0a2e', 'opacity=".4"') + K.r(-71, -37, 142, 74, IV, 12, o(4)) + K.li(0, -28, 0, 28, 3.6) + [[a, -35], [b, 35]].map(([n, X]) => PTS[n].map(([u, v]) => K.ro(X + u * 18, v * 20, 7.4, nb ? '#111' : n === 1 || n === 4 ? '#dd3440' : E, '')).join('')).join(''), k);
    const X = (j) => 206 + j * 158; let t = 0;
    s += RANGS.map((R, r) => [0, 1, 2, 3, 4].map(j => { if (j % 2 === 0) return domino(X(j), R3[r], R[j], R[j + 1]); const i = t++; return K.r(X(j) - 71, R3[r] - 37, 142, 74, '#fff', 12, K.o(4.4, 'stroke-dasharray="11 10"')) + (K.sol ? K.corr(K.g(X(j), R3[r], domino(0, 0, R[j], R[j + 1]).replace(/stroke="[^"]*" stroke-width="4"/, `stroke="${K.ROUGE}" stroke-width="7"`))) : K.ro(X(j), R3[r], 27, gr('#f9b934', '#fff'), o(4)) + K.t(X(j), R3[r] + 1, i + 1, 40, { w: 800, halo: nb ? '#fff' : '#f9b934', he: 1 })); }).join('')).join('');
    // ── La tête. ──
    s += K.g(832, 258, tete(K, { P, S, gr, OR, RO, IV, JD, E }), 1.04);
    // ── Le titre, la consigne. ──
    const gros = (x, y, t, z, a = 0) => K.g(x, y, K.decor(K.t(5, 9, t, z, { F: G, a: 'start', f: nb ? '#c8c8c8' : '#8f1220', q: `stroke="${nb ? '#c8c8c8' : '#8f1220'}" stroke-width="13" stroke-linejoin="round"` })) + K.t(0, 0, t, z, { F: G, a: 'start', f: nb ? '#fff' : OR, q: `stroke="${nb ? '#111' : '#8f1220'}" stroke-width="12" stroke-linejoin="round" paint-order="stroke"` }), 1, a);
    s += gros(74, 98, 'Les dominos', 80) + gros(74, 180, 'du dragon', 80);
    s += K.ro(474, 184, 38, RO, K.o(4.4, '', nb ? '#111' : OR)) + K.t(474, 186, K.n, 44, { F: G, f: nb ? '#111' : '#fff7e4' }) + K.points(528, 118, { pas: 34, signe: (x, y, p) => K.g(x, y, K.r(-11, -14, 22, 34, p ? (nb ? '#111' : RO) : 'none', 4, K.o(3, '', nb ? '#111' : OR)) + K.p('M0 -14Q2 -26 12 -26', 'none', K.o(3, '', nb ? '#111' : OR))) });
    s += K.consigne(72, 226, 500, 252, { z: 42, lh: 1.04, w: 600, f: nb ? '#111' : IV, v: 'center' });
    // ── Les huit dominos libres, sur un tapis rouge bordé d'or. ──
    s += K.r(40, 1022, 970, 222, nb ? '#fff' : '#b8202f', 20, K.o(5)) + K.r(50, 1032, 950, 202, 'none', 14, K.o(4, '', nb ? '#111' : OR));
    s += LIBRES.map(([l, a, b], i) => { const x = 172 + i % 4 * 235.5, y = 1084 + Math.floor(i / 4) * 97; return domino(x - 36, y, a, b) + K.ro(x + 70, y, 31, '#fff', o(4.4)) + K.t(x + 70, y + 2, l, 48, { w: 800, halo: '#fff', he: 1 }) + (TROUS.map(bon).includes(l) ? K.corr(K.ro(x + 70, y, 37, 'none', K.o(7, '', nb ? '#555' : OR))) : ''); }).join('');
    // ── Les cases, sous six lampions. ──
    s += TROUS.map((_, i) => K.g(150 + i * 150, 1284, K.p('M-26 -16C-34 -6 -34 6 -26 16H26C34 6 34 -6 26 -16Z', RO, K.o(4)) + K.r(-17, -24, 34, 9, OR, 2, o(3)) + K.r(-17, 15, 34, 9, OR, 2, o(3)) + K.ro(0, 0, 21, gr('#f9b934', '#fff'), o(3)) + K.t(0, 1, i + 1, 36, { w: 800, halo: nb ? '#fff' : '#f9b934', he: 1 }))).join('');
    return s + K.cases(1322, { cote: 116, jeu: 34, dessin: (x, y, k) => K.r(x, y, k, k, IV, 14, K.o(5, '', nb ? '#111' : OR)) }) + K.pied({ z: 21, w: 600, f: nb ? '#111' : IV }); },
  etapes: ['Trou 1 : à gauche 1 point, à droite 5. Il faut le domino 1 et 5, qu’on tourne : L. Le 1 et 6 ne va que d’un côté.', 'Et pourquoi ce dragon fait-il la grimace ? À force de cracher du feu, il s’est brûlé la langue.'] };
/** La tête du dragon de fête, tournée vers la gauche ; son cou part de (0, 40). */
function tete(K, { P, S, gr, OR, RO, IV, JD, E }) { const nb = K.nb, o = (e = 4.4) => K.o(e), fil = (d, e, f) => K.p(d, 'none', K.o(e + 7)) + K.p(d, 'none', K.o(e, '', f));
  return P('M10 -96C40 -128 60 -130 96 -124C84 -108 82 -96 92 -82C116 -80 134 -66 150 -44C128 -44 116 -36 114 -22C130 -8 136 12 132 38C116 24 102 24 92 34C98 54 92 74 76 92C68 74 56 68 42 72C36 90 20 102 -6 106L-40 0Z', RO) + P('M6 -78C34 -100 48 -98 66 -92C58 -76 64 -62 78 -56C98 -50 104 -38 106 -28C88 -26 80 -14 84 0C94 16 92 24 88 32C74 20 62 24 56 36C54 52 44 64 30 70L-30 10Z', OR, 3.6)
    // Les bois, dorés.
    + P('M-6 -92C0 -130 20 -160 54 -172C50 -160 52 -152 60 -146C72 -160 90 -166 108 -160C84 -150 66 -132 50 -124C38 -118 30 -104 26 -84Z', OR) + P('M-66 -96C-70 -132 -62 -164 -34 -186C-34 -172 -30 -164 -20 -160C-14 -174 0 -184 16 -184C-2 -166 -12 -146 -24 -134C-34 -124 -36 -110 -34 -92Z', OR)
    // La mâchoire du bas, la barbiche.
    + P('M-196 74C-210 92 -214 112 -204 132C-196 118 -186 112 -174 112C-176 124 -172 136 -160 146C-156 130 -146 120 -132 118L-120 84Z', RO) + P('M-40 40C-60 74 -110 92 -160 92C-196 92 -214 78 -210 62C-170 66 -110 54 -70 26Z', JD)
    // Les dents, le museau.
    + P('M-196 44L-186 68L-174 46ZM-160 46L-150 66L-138 44ZM-124 42L-114 60L-102 38Z', '#ffffff', 3.4)
    + P('M20 -60C6 -94 -40 -108 -74 -92C-96 -82 -106 -62 -120 -48C-144 -56 -178 -58 -200 -44C-226 -28 -230 6 -216 26C-206 42 -180 50 -150 48C-110 46 -78 34 -58 16C-44 40 -10 56 20 40C48 22 46 -26 20 -60Z', JD) + S('M-216 26C-206 42 -180 50 -150 48C-110 46 -78 34 -58 16C-44 40 -10 56 20 40C30 34 36 24 38 10C10 34 -30 24 -50 -4C-80 20 -140 34 -216 26Z', '#157a5c')
    + P('M-222 -10C-240 -26 -226 -54 -204 -48C-188 -44 -184 -24 -198 -16C-206 -12 -212 -18 -208 -24', gr('#2fc191', '#fff')) + K.ov(-190, -8, 7, 5, E, '')
    // La joue en spirale, la crête du nez.
    + K.p('M10 -4C-4 -22 -32 -10 -26 8C-20 22 0 16 -4 4C-8 -2 -16 2 -14 6', 'none', K.o(5, '', nb ? '#111' : '#f9b934')) + P('M-128 -48C-134 -66 -128 -80 -114 -88C-112 -76 -104 -68 -96 -68Z', OR, 3.6) + P('M-158 -54C-166 -70 -162 -84 -150 -92C-146 -80 -138 -72 -128 -70L-134 -50Z', OR, 3.6)
    // L'œil, sous son sourcil de flammes.
    + K.ro(-58, -46, 27, '#fff', o(4.4)) + K.ro(-66, -44, 13, nb ? '#111' : E, '') + K.ro(-70, -49, 5, '#fff', '') + P('M-98 -58C-88 -86 -58 -96 -30 -86C-22 -100 -6 -106 10 -102C2 -92 2 -84 8 -78C-4 -72 -16 -64 -26 -54C-44 -72 -74 -74 -98 -58Z', RO)
    // Les moustaches.
    + fil('M-206 14C-232 26 -240 54 -226 74C-214 86 -200 74 -210 64', 6, OR) + fil('M-176 26C-186 60 -228 100 -212 138', 6, OR); }

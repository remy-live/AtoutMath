// DUELS DANS LE VENT — quatre duels de cerfs-volants, le premier déjà résolu au feutre : un triangle, un rectangle, le même périmètre. On écrit les deux périmètres avec x, on les égale, on résout : le bonbon de la guirlande qui porte x donne la lettre.
// Les pièges : ne faire que la moitié du tour du rectangle (1), oublier qu'un « x + 2 » codé se compte trois fois (8), ne pas diviser à la fin (10, 12), se tromper de signe (11). Aucune lettre de la guirlande, mise à la place d'une autre, ne fait un mot (avec un E au bonbon 9, on lisait TUBE).
// Unicité : verifier() additionne les côtés TELS QU'ILS SONT ÉCRITS, vérifie qu'à la solution le triangle existe vraiment (deux côtés ensemble plus longs que le troisième) et que tout est positif.
import { M, crayon, casesA, cerne, egal, entiere, exige, feutre, lis, m, pareil, pastille, phrase, RIEN, rond, signes, suite, titre } from '../outils-7-09.mjs';
/** Un duel : les trois côtés du triangle, puis la longueur et la largeur du rectangle ; t : les sommets dessinés ; r : la taille dessinée du rectangle. */
const DUELS = [{ tri: ['x + 2', 'x + 2', 'x + 2'], rect: ['x', '8'], t: [[0, -92], [98, 76], [-98, 76]], r: [150, 112] }, { tri: ['2x', '2x', '4'], rect: ['x', '9'], t: [[0, -108], [62, 76], [-62, 76]], r: [118, 146] }, { tri: ['x', 'x + 4', '12'], rect: ['2x', '3'], t: [[-52, -84], [84, 76], [-88, 76]], r: [128, 74] }, { tri: ['2x + 2', '2x + 2', '2x + 2'], rect: ['2x', '9'], t: [[0, -92], [98, 76], [-98, 76]], r: [148, 108] }];
const EQ1 = '3(x + 2) = 2x + 16'; // le premier duel, écrit au feutre : verifier() contrôle que c'est bien la même équation
const BONBONS = 'GMOLBAUNVTRI', val = (e, x) => { const [a, b] = lis(e); return a * x + b; };
const trouve = (d) => { const x = entiere(`${d.tri.map(c => `(${c})`).join(' + ')} = 2 × (${d.rect[0]} + ${d.rect[1]})`), [a, b, c] = d.tri.map(e => val(e, x)).sort((p, q) => p - q); exige(a > 0 && a + b > c && d.rect.every(e => val(e, x) > 0), 'une figure possible'); exige(x >= 1 && x <= 12, 'un bonbon porte x'); return x; };
export default { nom: 'Duels dans le vent', reponse: 'TUBA', dur: 2, maths: ['mettre un problème de périmètres en équation'], mecanisme: 'un triangle et un rectangle à égalité', monde: 'une plage de vent, des cerfs-volants très fâchés et deux grenouilles qui tendent une guirlande de bonbons', source: '4e, chapitre 9',
  police: 'rubik', polices: ['permanent-marker', 'kalam'], C: { encre: '#1c2b45', ciel: '#a9dff0', nuage: '#ffffff', rouge: '#ff6158', jaune: '#ffcf47', bleu: '#3d8bd9', vert: '#7ac86a', violet: '#a487e0', sable: '#f8dfa6', creme: '#fffdf4', corr: '#c4102c' },
  NB: { ciel: '#ffffff', nuage: '#ffffff', rouge: '#ffffff', jaune: '#ffffff', bleu: '#ffffff', vert: '#ffffff', violet: '#ffffff', sable: '#ffffff', creme: '#ffffff' },
  consigne: 'Dans chaque duel, le triangle et le rectangle ont le même périmètre. Trouve <i>x</i> et écris la lettre du bonbon qui porte <i>x</i>. Le duel 1 est déjà fait.', pouce: 'Fais le tour de chaque figure. Combien de côtés a un rectangle ?',
  verifier: () => { const [a, b] = EQ1.split(' = '); exige(pareil(a, DUELS[0].tri.map(q => `(${q})`).join(' + ')) && pareil(b, `2(${DUELS[0].rect.join(' + ')})`), 'l’équation du feutre'); return DUELS.map(d => BONBONS[trouve(d) - 1]).join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { A, F, Fr, Fv, Fq, D, C, T } = crayon(K, 4);
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#8fd3ea'], [.6, '#c5ecf4'], [1, '#e6f7f2']], 90));
    // Le vent : des nuages plats et de longs traits.
    s += C([[150, 420, 1.2], [930, 330, 1], [560, 700, 1.3], [60, 900, 1], [1000, 960, 1.1]].map(([x, y, k]) => K.g(x, y, K.p('M-150 30H150C176 30 176 -8 144 -8C140 -44 92 -52 72 -28C52 -72 -20 -70 -34 -26C-64 -50 -104 -30 -102 -4C-150 -14 -176 30 -150 30Z', '#ffffff', `${RIEN} opacity=".75"`), k)).join('')) + C(D('M-20 376H120M900 402H1080M-20 1062H90M960 1050H1070', 5, '#ffffff'));
    s += titre(K, 70, 104, 'Duels dans le vent', 84, { F: 'permanent-marker', a: 'start', f: c('rouge'), bord: c('creme'), be: 16, ombre: E, dx: 5, dy: 7 });
    s += phrase(K, 66, 160, 762, 196, { z: 42, w: 500, lh: 1.14 });
    s += Fr(918, 212, 46, c('jaune')) + K.t(918, 216, K.n, 48, { w: 700 }) + signes(K, 862, 292, 56, (p) => F('M0 -24L19 0L0 24L-19 0Z', p ? c('rouge') : c('creme'), p ? '#111111' : '#ffffff', 3.4) + D('M0 -24V24M-19 0H19', 2.6, p ? '#ffffff' : E, p ? '#ffffff' : '#111111'));
    s += K.t(66, 376, 'Les figures ne sont pas en vraie grandeur.', 36, { w: 500, i: true, a: 'start' });
    // ── Les quatre duels. ──
    const COUL = [['rouge', 'bleu'], ['jaune', 'violet'], ['vert', 'rouge'], ['violet', 'jaune']];
    DUELS.forEach((d, i) => { const X = 44 + (i % 2) * 482, Y = 398 + Math.floor(i / 2) * 354, T0 = [X + 132, Y + 140], R0 = [X + [350, 344, 354, 344][i], Y + 140 + [0, -4, 16, 0][i]], x = trouve(d);
      const P = d.t.map(p => [T0[0] + p[0], T0[1] + p[1]]), [w, h] = d.r, Q = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(p => [R0[0] + p[0], R0[1] + p[1]]);
      // Les fils, puis les toiles.
      s += D(`M${M(P[2])}q-20 22 -4 44q10 16 -2 32`, 3.4) + D(`M${M(Q[2])}q18 12 8 34`, 3.4) + F(`M${P[2][0] - 8} ${P[2][1] + 34}l-15 -9v18l30 -18v18Z`, c('creme'), '#ffffff', 3);
      s += F(`M${P.map(M).join('L')}Z`, c(COUL[i][0])) + F(`M${Q.map(M).join('L')}Z`, c(COUL[i][1]));
      const g = [(P[0][0] + P[1][0] + P[2][0]) / 3, (P[0][1] + P[1][1] + P[2][1]) / 3 + 6]; s += mine(g[0] + (i === 2 ? -4 : 0), g[1] + 6, i, .86) + mine(R0[0], R0[1], i + 2, d.r[1] < 90 ? .78 : .95);
      // Les codages : côtés égaux, angles droits.
      if (new Set(d.tri).size === 1) s += [0, 2].map(k => egal(K, P[k], P[(k + 1) % 3], 2, { h: 11, e: 4, pas: 10 })).join('') + egal(K, [P[1][0] - 44, P[1][1]], P[1], 2, { h: 11, e: 4, pas: 10 }); // celui de la base, au bout : au milieu, il touchait « x + 2 »
      if (i === 1) s += egal(K, P[0], P[1], 1, { h: 11 }) + egal(K, P[0], P[2], 1, { h: 11 });
      s += Q.map((q, k) => { const a = 16, u = [1, -1, -1, 1][k], v = [1, 1, -1, -1][k]; return K.p(`M${M([q[0] + u * a, q[1]])}v${v * a}h${-u * a}`, 'none', K.o(3.2)); }).join('');
      // Les longueurs, dehors, contre leur côté.
      const lab = (x0, y0, t, a) => K.t(x0, y0, m(t), 42, { w: 700, a });
      if (new Set(d.tri).size === 1) s += lab(T0[0] - 10, T0[1] + 108, d.tri[0]); else { const mi = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], g1 = mi(P[0], P[1]), g2 = mi(P[0], P[2]); s += lab(g1[0] + (i === 2 ? 6 : 30), g1[1] + (i === 2 ? -30 : 26), d.tri[1], 'start') + (i === 2 ? lab(g2[0] - 16, g2[1] - 6, d.tri[0], 'end') : '') + lab(T0[0], T0[1] + 104, d.tri[2]); }
      s += lab(R0[0], R0[1] - h / 2 - 28, d.rect[0]) + lab(R0[0] + w / 2 + 12, R0[1], d.rect[1], 'start');
      // Le numéro du duel, et la place de x.
      s += pastille(K, X + 36, Y + 44, i + 1, 30, { f: E, t: '#ffffff', z: 40, garde: true }) + Fq(X + 250, Y + 252, 204, 72, c('creme'), 14, '#ffffff', 4) + K.t(X + 294, Y + 289, '<tspan font-style="italic">x</tspan> =', 44, { w: 700 }) + (i ? K.corr(K.t(X + 392, Y + 290, x, 52, { w: 700, f: K.ROUGE })) : feutre(K, X + 392, Y + 294, x, 54) + feutre(K, X + 292, Y + 352, EQ1, 38)); });
    // ── La guirlande : douze bonbons, un nombre au-dessus, une lettre dedans. ──
    const nx = (k) => 104 + k * 76.5, ny = (k) => 1177 + 11 * Math.sin(k * .95), V = DUELS.map(trouve);
    s += A('M-40 1250Q260 1222 540 1244T1090 1230V1640H-40Z', c('sable')) + K.p(K.courbe([[62, 1318], [34, 1262], [30, 1190], ...suite(12, k => [nx(k), ny(k)]), [1016, 1180], [1018, 1260], [988, 1318]]), 'none', K.o(4.4)) + suite(12, k => { const x = nx(k), y = ny(k); return F(`M${x} ${y}L${x - 37} ${y - 30}V${y + 30}ZM${x} ${y}L${x + 37} ${y - 30}V${y + 30}Z`, c(['rouge', 'jaune', 'bleu'][k % 3]), k % 2 ? '#dddddd' : '#ffffff', 3.4) + Fr(x, y, 28, c('creme'), '#ffffff', 3.6) + K.t(x, y + 2, BONBONS[k], 44, { w: 700 }) + K.t(x, y - 56, k + 1, 40, { w: 600 }) + (V.includes(k + 1) ? cerne(K, rond(x, y, 30), 7) : ''); }).join('');
    // ── La plage, les deux grenouilles et les cases. ──
    s += D('M330 1500q60 -14 120 0M640 1492q50 -12 100 0', 3, '#e0bd78', '#bbbbbb') + K.g(138, 1400, grenouille(1)) + K.g(912, 1400, grenouille(-1));
    const xs = suite(4, i => 247 + i * 148); s += xs.map((x, i) => pastille(K, x + 56, 1306, i + 1, 27, { f: E, t: '#ffffff', z: 38, garde: true })).join('') + casesA(K, xs.map(x => [x, 1346]), { cote: 112, rx: 10, z: 86, e: 5 }) + (K.sol ? '' : feutre(K, xs[0] + 56, 1410, BONBONS[V[0] - 1], 88));
    return s + K.pied({ w: 500, z: 20 });
    /** Une mine de duel : paupières à demi baissées, bouche fâchée. Pas de sourcils : obliques, ils se lisaient comme un codage de côtés égaux. */
    function mine(x, y, k, z) { return K.g(x, y, [-1, 1].map(d => K.p(`M${d * 19 - 14} -9H${d * 19 + 14}A14 14 0 0 1 ${d * 19 - 14} -9Z`, '#ffffff', K.o(3.6)) + K.ro(d * 16, -3, 4.8, E, RIEN)).join('') + [() => D('M-18 25l7 -8l7 8l7 -8l7 8l7 -8', 4), () => F('M-16 28Q0 8 16 28Z', E, '#111111', 3) + K.p('M-7 22H7', 'none', K.o(4, '', '#ffffff')), () => D('M-14 24Q0 12 14 24', 4.4)][k % 3](), z); }
    /** Une grenouille en maillot rayé, un bandeau au front, le dévidoir à bout de bras. */
    function grenouille(d) { const G = d > 0 ? c('vert') : '#ffb14d'; let g = '';
      g += T(`M${d * -40} -2Q${d * -84} -6 ${d * -76} -56`, 15, G) + T(`M${d * 40} -2Q${d * 74} 4 ${d * 48} 30`, 15, G);
      g += F('M-70 74C-86 36 -54 18 -40 30L-34 74ZM70 74C86 36 54 18 40 30L34 74Z', G) + F('M-46 74C-56 10 -40 -22 0 -22S56 10 46 74Z', '#ffffff') + C(K.dans('maillot' + d, '<path d="M-46 74C-56 10 -40 -22 0 -22S56 10 46 74Z"/>', K.p('M-60 12H60M-60 32H60M-60 52H60', 'none', K.o(8, '', d > 0 ? c('rouge') : c('bleu'))))) + D('M-46 74C-56 10 -40 -22 0 -22S56 10 46 74', 4);
      g += F('M-58 -52C-60 -74 -54 -92 -38 -92C-26 -92 -20 -84 -16 -78H16C20 -84 26 -92 38 -92C54 -92 60 -74 58 -52C56 -24 30 -12 0 -12S-56 -24 -58 -52Z', G) + [-1, 1].map(q => Fr(q * 37, -78, 12, '#ffffff', '#ffffff', 3) + K.ro(q * 37 + 3, -82, 5.4, E, RIEN)).join('') + D('M-34 -34Q0 -46 34 -34', 4.4) + D('M-6 -54v0M6 -54v0', 5);
      g += Fq(d * -76 - 22, -84, 44, 20, c('creme'), 5, '#dddddd') + D(`M${d * -76 - 11} -84v20M${d * -76} -84v20M${d * -76 + 11} -84v20`, 3);
      return g + F('M-64 74Q-52 58 -30 74ZM64 74Q52 58 30 74Z', G, '#ffffff', 3.6); } },
  etapes: ['Duel 1 : il est déjà fait, 3(<i>x</i> + 2) = 2<i>x</i> + 16, donc 3<i>x</i> + 6 = 2<i>x</i> + 16 et <i>x</i> = 10 (T). Duel 2 : 4<i>x</i> + 4 = 2<i>x</i> + 18, donc 2<i>x</i> = 14 et <i>x</i> = 7 (U).', 'Duel 3 : 2<i>x</i> + 16 = 4<i>x</i> + 6, donc 10 = 2<i>x</i> et <i>x</i> = 5 (B). Duel 4 : 6<i>x</i> + 6 = 4<i>x</i> + 18, donc 2<i>x</i> = 12 et <i>x</i> = 6 (A).', 'Un rectangle a quatre côtés : on compte deux fois la longueur et deux fois la largeur. Le mot est TUBA.'] };

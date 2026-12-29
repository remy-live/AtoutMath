// LE KANGOUROU — il part de la touffe 2 et saute de 3 en 3 ; les lettres des touffes où il se pose font le mot. Le premier saut est dessiné : il donne la première lettre.
// Le piège : compter la touffe de départ (on se pose alors sur 4, 6, 8… et l'on lit T R O N I). Le chemin tourne, les nombres le disent.
// L'unicité : verifier() saute sur les touffes DESSINÉES et s'arrête quand il n'y a plus assez de touffes ; il exige autant de sauts que de cases.
import { pinceau, semis } from '../outils-4C.mjs';
const DEBUT = 2, PAS = 3, LETTRES = [' ', 'A', 'T', 'P', 'R', 'U', 'O', 'S', 'N', 'C', 'I', 'L', 'H', 'M', 'A', 'E', 'D', 'S'], sauts = () => { const L = []; for (let i = PAS; i < LETTRES.length; i += PAS) L.push(i); return L; };
export default { nom: 'Le kangourou', reponse: 'POCHE', dur: 1, maths: ['compter de 3 en 3', 'suite de nombres'], mecanisme: 'des sauts de 3 en 3 depuis le 2', monde: 'un désert rouge peint à petits points, un kangourou', source: 'classe 29',
  police: 'zen-maru-gothic', polices: ['codystar'], C: { encre: '#3a0f14', terre: '#c4412a', terre2: '#a52f22', ocre: '#e98b35', paille: '#f7cf73', creme: '#fff0d2', prune: '#5b1a26', piste: '#eeb074', corr: '#155e75' }, NB: { terre: '#ffffff', terre2: '#ffffff', ocre: '#ffffff', paille: '#ffffff', creme: '#ffffff', prune: '#ffffff', piste: '#ffffff' },
  consigne: 'Le kangourou saute de 3 en 3. Fais ses sauts et écris la lettre de chaque touffe où il se pose.', pouce: 'À chaque saut, compte trois touffes, sans compter celle où il est déjà : 2, puis 5, puis…',
  verifier: () => { const L = sauts(); if (L.length !== 5) throw new Error(L.length + ' sauts'); return L.map(i => LETTRES[i]).join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, T = K.o(4), sans = 'stroke="none"', { F, R, V, Q, L, D, S, oeil } = pinceau(K, 3.6, K.o(4)), CR = c('creme'), PA = c('paille'), OC = c('ocre');
    /** Une ligne de points : c'est toute la peinture de cette page. */
    const pt = (d, e, pas, f, q = '') => K.p(d, 'none', K.o(nb ? e * .62 : e, `stroke-dasharray="0.1 ${pas}" ${q}`, nb ? '#c4c4c4' : f));
    let s = K.fond(nb ? '#fff' : K.degrade('terre', [[0, '#7c1f22'], [.22, '#b5341f'], [.5, '#cf4a2a'], [1, '#a22c20']]));
    // Le soleil : des ronds de points, les uns dans les autres.
    s += K.ro(906, 118, 74, nb ? '#fff' : '#ffc64a', nb ? K.o(4) : sans) + [94, 116, 140, 166, 194, 222].map((r, i) => pt(`M${906 - r} 118a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0`, 13 - i, [20, 21, 22, 23, 24, 25, 26][i], ['#fff0d2', '#ffc64a', '#ff9a3d', '#fff0d2', '#f0732f', '#ffc64a', '#e85f2c'][i])).join('');
    // Les collines, soulignées de points.
    const col = (d, f, L) => K.p(d + 'V700H-40Z', nb ? '#fff' : f, nb ? K.o(2.4, '', '#bbb') : sans) + L.map(([dy, e, p, g]) => K.g(0, dy, pt(d, e, p, g))).join('');
    s += col('M-40 330C80 250 200 262 330 330C470 400 560 300 700 330C850 360 940 420 1090 360', '#96281f', [[14, 9, 18, '#ffb35c'], [36, 11, 22, '#f0732f'], [62, 8, 20, '#ffe0b0']]) + col('M-40 470C140 400 300 500 470 470C640 440 800 520 1090 450', '#b83a24', [[14, 11, 21, '#ffc64a'], [40, 8, 18, '#7c1f22'], [66, 12, 24, '#ff9a3d'], [96, 9, 20, '#fff0d2']]);
    // ── La piste en lacets, et ses touffes d'herbe. ──
    const X = (i) => { const r = Math.floor(i / 6), q = i % 6; return 138 + (r % 2 ? 5 - q : q) * 155; }, Y = (i) => 690 + Math.floor(i / 6) * 214, piste = `M138 ${Y(0) + 34}H913C1010 ${Y(0) + 34} 1010 ${Y(6) + 34} 913 ${Y(6) + 34}H138C40 ${Y(6) + 34} 40 ${Y(12) + 34} 138 ${Y(12) + 34}H913`;
    s += (nb ? '' : K.r(-40, 590, 1130, 1040, '#c4412a', 0, sans)) + (nb ? '' : semis(150, -20, 600, 1090, 900, 34, 29).map(([x, y, q]) => K.ro(x, y, 3 + q * 4, ['#e0602f', '#a52f22', '#ec8440'][Math.floor(q * 2.99)], sans)).join(''));
    s += K.p(piste, 'none', K.o(120, '', nb ? '#111' : '#7c1f22')) + K.p(piste, 'none', K.o(nb ? 113 : 106, '', c('piste'))) + pt(piste, 9, 21, '#fff0d2').replace('stroke-dasharray', 'opacity=".9" stroke-dasharray');
    const herbe = (x, y, k = 1) => K.g(x, y, F('M-62 34C-66 10 -74 -12 -66 -34L-46 -14L-44 -52L-22 -24L-8 -62L8 -26L30 -58L36 -20L62 -40C68 -14 62 12 58 34Q0 50 -62 34Z', PA) + D('M-50 22C-54 6 -56 -6 -58 -16M50 22C54 6 54 -8 54 -18', 4, '#d08a2c'), k);
    const nid = (i) => [X(i), Y(i)];
    s += LETTRES.map((l, i) => { const [x, y] = nid(i); return herbe(x, y) + (i ? K.ro(x, y + 2, 35, '#fff', K.o(3.4)) + K.t(x, y + 2, l, 50, { w: 900 }) : '') + Q(x - 38, y + 42, 76, 54, nb ? '#fff' : c('prune'), 24) + K.t(x, y + 68, DEBUT + i, 42, { w: 900, f: nb ? '#111' : CR }); }).join('');
    // ── Le premier saut, déjà fait. ──

    // La flèche sort du ventre du kangourou, posé sur 2 : un trait plein, cerné, pour qu'on ne la prenne ni pour la frise ni pour un départ de la touffe 3.
    const vol = 'M168 566Q390 440 594 622', bec = 'M562 616L600 630L596 588'; s += K.p(vol + bec, 'none', K.o(20, '', nb ? '#fff' : '#3a0f14')) + K.p(vol + bec, 'none', K.o(nb ? 8 : 10, '', nb ? '#111' : '#fff0d2'));
    s += K.ro(424, 530, 41, nb ? '#fff' : '#fff0d2', T) + K.t(422, 532, '+3', 46, { w: 900 });
    // ── Le kangourou, peint de points lui aussi. ──
    const PEAU = nb ? '#fff' : '#f0a04b', P2 = nb ? '#fff' : '#d9782f';
    s += K.g(140, 648, F('M-44 -128C-84 -100 -74 -62 -112 -52C-126 -46 -126 -30 -110 -28C-76 -26 -44 -44 -18 -76Z', PEAU) + (nb ? '' : pt('M-104 -40C-72 -44 -60 -64 -44 -92', 8, 15, '#fff0d2'))
      + F('M-58 -96C-66 -160 -6 -190 14 -236C22 -256 34 -270 54 -262L78 -238C64 -206 66 -176 62 -136C58 -84 34 -44 -8 -46C-40 -48 -56 -68 -58 -96Z', PEAU) + (nb ? '' : K.p('M40 -230C56 -200 60 -150 50 -112C42 -84 24 -66 8 -62C26 -110 20 -180 40 -230Z', '#ffd9a0', sans))
      + F('M52 -186C76 -176 92 -166 104 -148C110 -138 98 -130 90 -138C76 -152 58 -156 44 -160Z', P2)
      + F('M-46 -100C-44 -136 26 -138 30 -94C32 -66 12 -56 22 -42L-14 -14L50 -17C67 -17 69 0 53 2H-30C-44 2 -46 -12 -36 -22L-14 -48C-34 -60 -46 -76 -46 -100Z', P2) + (nb ? '' : pt('M-30 -98C-26 -120 14 -120 16 -94C16 -76 -2 -70 -10 -56', 8, 15, '#fff0d2') + pt('M-4 -6H50', 6, 13, '#fff0d2'))
      + F('M36 -268C10 -300 -2 -336 14 -346C32 -350 46 -314 54 -282ZM62 -284C52 -318 58 -356 76 -354C94 -350 86 -310 80 -278Z', PEAU) + S('M38 -286C24 -308 14 -330 19 -336C28 -336 38 -312 46 -290ZM68 -290C64 -314 68 -342 75 -342C82 -338 78 -312 74 -288Z', '#ffd9a0')
      + F('M30 -262C32 -292 62 -300 86 -286C108 -274 132 -260 130 -242C128 -224 100 -224 78 -228C52 -230 28 -236 30 -262Z', PEAU) + K.ro(124, -250, 9, E, sans) + D('M92 -230Q108 -230 120 -236', 4, E) + oeil(80, -266, 11, .6, .1) + (nb ? '' : pt('M44 -250C50 -240 60 -238 70 -238', 7, 13, '#fff0d2') + pt('M8 -206C-14 -176 -40 -150 -42 -118', 8, 16, '#fff0d2') + pt('M26 -214C6 -180 -14 -160 -22 -136', 7, 15, '#c4412a')), 1.02);
    // ── Le titre, tout en points ; le numéro au milieu du soleil ; trois empreintes. ──
    s += [['LE', 86, 72], ['KANGOUROU', 176, 90]].map(([t, y, z]) => K.t(66, y, t, z, { F: 'codystar', w: 400, a: 'start', f: nb ? '#111' : '#fff0d2', q: `stroke="${nb ? '#111' : '#fff0d2'}" stroke-width="3.6"` })).join('');
    s += K.t(906, 121, K.n, 64, { w: 900 });
    s += K.points(224, 86, { pas: 54, signe: (x, y, p) => K.g(x, y, K.p('M-5 20C-10 4 -9 -6 -3 -22M5 20C9 4 9 -4 9 -14', 'none', K.o(nb && !p ? 4 : 9, nb || p ? '' : 'opacity=".4"', nb ? '#111' : '#ffc64a')), 1, 18) });
    s += K.p('M392 236C396 218 940 214 972 233C990 242 990 428 976 440C946 457 420 459 396 444C380 430 382 258 392 236Z', CR, T) + pt('M406 251C500 239 860 237 958 249M408 432C520 442 880 442 960 427', 7, 16, '#e98b35') + K.consigne(408, 240, 556, 196, { z: 42, w: 700, lh: 1.05, v: 'center', a: 'center', ls: -.6 });
    // Les sauts, à la solution.
    s += K.corr([0, ...sauts()].map((i, k, A) => { const [x, y] = nid(i); return (k ? K.ro(x, y + 2, 43, 'none', K.o(8, '', K.ROUGE)) : '') + (k > 1 && y === nid(A[k - 1])[1] ? K.p(`M${nid(A[k - 1])[0]} ${y - 46}Q${(x + nid(A[k - 1])[0]) / 2} ${y - 128} ${x} ${y - 46}`, 'none', K.o(7, 'stroke-dasharray="4 14"', K.ROUGE)) : ''); }).join(''));
    // ── Les cinq cases, dans la terre. ──
    s += (nb ? '' : K.r(-40, 1246, 1130, 380, '#7c1f22', 0, sans)) + pt('M-40 1250H1090', 15, 24, '#ffc64a') + pt('M-28 1274H1090', 9, 24, '#fff0d2');
    return s + K.cases(1330, { cote: 120, jeu: 56, z: 82, dessin: (x, y, q) => [19].map((r, i) => pt(`M${x} ${y - r}H${x + q}Q${x + q + r} ${y - r} ${x + q + r} ${y}V${y + q}Q${x + q + r} ${y + q + r} ${x + q} ${y + q + r}H${x}Q${x - r} ${y + q + r} ${x - r} ${y + q}V${y}Q${x - r} ${y - r} ${x} ${y - r}Z`, i ? 7 : 11, i ? 17 : 19, ['#ffc64a', '#ff9a3d'][i])).join('') + K.r(x, y, q, q, '#fff', 14, T) }) + K.pied({ z: 20, w: 500, f: nb ? '#111' : '#fff0d2' }); },
  etapes: ['Il est sur 2. Trois touffes plus loin, 5 : P. Puis 8 : O, 11 : C, 14 : H et 17 : E. On ajoute toujours 3.', 'Après 17, il faudrait une touffe 20 : le voilà arrivé. Et les clés de la maison ? Dans sa POCHE !'] };

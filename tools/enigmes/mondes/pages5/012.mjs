// LE CHAT DES TOITS — dix-huit toits numérotés ; le chat ne se pose que sur les multiples de 9, de toit voisin en toit voisin, jusqu'à sa gamelle. Il faut additionner les chiffres : 4 518 → 18.
// Les pièges : 309, 696, 1 299, 930 sont multiples de 3 mais pas de 9 ; 919, 1 219, 149, 2 009 finissent par 9 ; et deux vrais multiples de 9 (468 et 2 016) sont sur des toits isolés, où l'on n'arrive jamais.
// Unicité : verifier() cherche tous les chemins sans détour entre toits voisins DESSINÉS (à côté, ou en diagonale dans le rang voisin) ; un seul mène à la gamelle. Dictionnaire : aucun autre chemin de sept toits, multiples ou pas, n'écrit un mot.
import { aplats, casesEn, divise, exige, oeil, seul, sommeC, RIEN } from '../outils-5-02.mjs';
import { nb as dit } from '../maths.mjs';
const T4 = [[[468, 'M'], [1219, 'T'], [309, 'A'], [126, 'P']], [[919, 'G'], [207, 'I'], [1035, 'O']], [[2009, 'E'], [4518, 'S'], [696, 'L'], [3333, 'U']], [[149, 'L'], [702, 'S'], [1299, 'V']], [[2016, 'C'], [930, 'T'], [3609, 'O'], [891, 'N']]];
const LT = 229, X = (r, i) => 66 + LT / 2 + (i + (r % 2) / 2) * LT, Y = (r) => 566 + r * 147;
// Deux toits sont voisins quand leurs milieux sont à un pas l'un de l'autre sur le dessin.
const voisin = ([r, i], [q, j]) => (r === q && Math.abs(i - j) === 1) || (Math.abs(r - q) === 1 && Math.abs(X(r, i) - X(q, j)) < LT * .6);
const chemins = () => { const N = T4.flatMap((l, r) => l.map((t, i) => [r, i])).filter(([r, i]) => divise(9, T4[r][i][0])), R = [], va = (C) => { const p = C.at(-1); if (p[0] === 4 && p[1] === 3) return R.push(C); for (const n of N) if (voisin(p, n) && !C.includes(n)) va([...C, n]); }; va([N.find(([r, i]) => r === 0 && i === 3)]); return R; };
export default { nom: 'Le chat des toits', reponse: 'POISSON', dur: 1, maths: ['critère de divisibilité par 9'], mecanisme: 'un chemin de multiples, de toit en toit', monde: 'les toits de Paris à l’aube, zinc bleu, plaques émaillées et cheminées', source: '5e, chapitre 2',
  police: 'jost', polices: ['elsie-swash-caps'], C: { encre: '#26284f', zinc: '#86a9cc', zinc2: '#6d92b8', zinc3: '#a6c3dd', mur: '#fbe3c3', brique: '#dd6b46', email: '#1f4aa8', or: '#ffd35c', chat: '#312c58', corr: '#d3122a' },
  NB: { zinc: '#ffffff', zinc2: '#eeeeee', zinc3: '#ffffff', mur: '#ffffff', brique: '#dddddd', email: '#ffffff', or: '#ffffff', chat: '#444444' },
  consigne: 'Le chat ne se pose que sur les multiples de 9. Suis-le, de toit voisin en toit voisin, jusqu’à sa gamelle, et écris les lettres de ses sept toits.',
  pouce: '309 est-il un multiple de 9 ? Additionne ses chiffres : tu trouves 12. Alors ?',
  verifier: () => { const L = T4.flat().map(t => t[0]); exige(new Set(L).size === L.length, 'nombres distincts'); for (const n of L) exige(divise(9, n) === divise(9, sommeC(n)), 'critère'); return seul(chemins(), 'chemin').map(([r, i]) => T4[r][i][1]).join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, o = K.o, n1 = K.n1, EL = 'elsie-swash-caps', { F, R, V, Q, L, D } = aplats(K, 4), q = K.alea(12), SOL = chemins()[0];
    // L'aube, un soleil bas, et au loin les monuments dans la brume.
    let s = K.fond(nb ? '#fff' : K.degrade('aube', [[0, '#8d8ed0'], [.12, '#e79bb8'], [.26, '#ffc09a'], [.36, '#ffe3ad'], [1, '#ffe3ad']]));
    s += D(K.ro(300, 470, 330, K.degrade('sol', [[0, '#fff6d8', .95], [.35, '#ffe2a0', .75], [1, '#ffd08a', 0]], 'rond'), RIEN)) + D([[90, 74, 120], [610, 60, 150], [470, 150, 90]].map(([x, y, w]) => K.p(`M${x - w} ${y}q${w * .5} -26 ${w} -14q${w * .4} -14 ${w} 14z`, '#ffd9d3', 'stroke="none" opacity=".55"')).join(''));
    // ── Les rangs de toits, du fond vers la rue. ──
    const TONS = ['zinc', 'zinc3', 'zinc2'], maison = (x, y, k, muet) => { const h = 106, a = LT / 2 - 1, b = 84, f = c(TONS[k % 3]); let g = Q(x - a, y - 4, 2 * a, 160, c('mur'), 0, '#ffffff', 3.4);
      g += [-74, 0, 74].map(d => Q(x + d - 17, y + 14, 34, 46, (k + d) % 4 ? '#7f7fae' : c('or'), 2, '#ffffff', 3) + L(`M${n1(x + d)} ${y + 14}v46`, 2.4, E, '#999')).join('');
      // Les pots de cheminée, puis la pente de zinc et ses joints.
      const cx = x + [-46, 38, -8][(k * 2) % 3], n = 2 + k % 2; g += K.suite(n, i => Q(cx - n * 11 + i * 22, y - h - 38, 16, 24, c('brique'), 3, '#dddddd', 3)).join('') + Q(cx - n * 11 - 6, y - h - 18, n * 22 + 6, 24, c('mur'), 2, '#ffffff', 3.4);
      g += F(`M${x - a} ${y}Q${x - a + 6} ${y - 62} ${x - b} ${y - h}H${x + b}Q${x + a - 6} ${y - 62} ${x + a} ${y}Z`, f, '#ffffff', 4);
      g += K.suite(7, i => { const t = (i - 3) / 3.7; return L(`M${n1(x + t * b)} ${y - h + 8}Q${n1(x + t * (a - 5))} ${y - 60} ${n1(x + t * a)} ${y - 5}`, 2.6, '#ffffff', '#d4d4d4', nb ? '' : 'opacity=".34"'); }).join('') + Q(x - b - 5, y - h - 7, 2 * b + 10, 13, c('zinc2'), 5, '#dddddd', 3.6) + Q(x - a - 1, y - 7, 2 * a + 2, 11, c('zinc2'), 5, '#dddddd', 3.6);
      return g + (muet ? muet(x, y) : ''); };
    // La plaque bleue de la maison, et l'œil-de-bœuf qui porte la lettre.
    const dessus = ([n, l], x, y, ici) => Q(x - 105, y - 88, 134, 68, c('email'), 9, '#ffffff', 4) + D(Q(x - 99, y - 82, 122, 56, 'none', 6, '', 2.4).replace(new RegExp(E, 'g'), '#ffffff')) + K.t(x - 38, y - 53, dit(n), n > 999 ? 41 : 47, { w: 700, f: nb ? '#111' : '#ffffff' }) + R(x + 64, y - 54, 33, c('zinc2'), '#ffffff', 4) + R(x + 64, y - 54, 27, '#fff3c4', '#ffffff', 3) + K.t(x + 64, y - 52, l, 44, { w: 700, halo: nb ? '#ffffff' : '#fff3c4', he: 3 }) + (ici ? K.corr(K.p(`M${x - 110} ${y - 97}H${x + 104}V${y - 11}H${x - 110}Z`, 'none', o(9, '', K.ROUGE))) : '');
    const lucarne = (x, y) => Q(x - 26, y - 78, 52, 50, c('zinc3'), 4, '#ffffff', 3.4) + L(`M${x} ${y - 78}v50M${x - 26} ${y - 53}h52`, 2.6, E, '#777');
    let k = 0; T4.forEach((l, r) => { const y = Y(r); s += (r % 2 ? [-1, 3] : [-1, 4]).map(i => maison(X(r, i), y, k++ + 1, lucarne)).join(''); s += l.map((_, i) => maison(X(r, i), y, k++)).join(''); s += l.map((t, i) => dessus(t, X(r, i), y, SOL.some(p => p[0] === r && p[1] === i))).join(''); });
    // Le premier toit est celui du chat : une flèche de petits pas y mène.
    s += K.g(846, 430, chat(K, aplats(K, 4)), 1.02);
    // ── La façade du bas, et ses sept fenêtres allumées. ──
    const yb = Y(4) + 4; s += Q(-30, yb, 1110, 420, c('mur'), 0, '#ffffff', 4.4) + Q(-30, yb + 6, 1110, 22, '#eec79c', 0, '#eeeeee', 3.4) + D(K.suite(46, i => K.r(-20 + i * 24, yb + 30, 12, 12, '#e5b98c', 0, RIEN)).join(''));
    // Le store et la gamelle, sous le dernier toit.
    const gx = X(4, 3); s += F(`M${gx - 108} ${yb + 92}H${gx + 118}V${yb + 106}H${gx - 108}Z`, c('zinc2'), '#dddddd') + F(`M${gx - 70} ${yb + 90}L${gx - 58} ${yb + 54}H${gx + 22}L${gx + 34} ${yb + 90}Z`, c('brique'), '#ffffff') + V(gx - 18, yb + 55, 40, 11, '#a5432a', '#dddddd', 4) + [[-38, 0], [-18, -8], [4, 1]].map(([d, e]) => R(gx + d, yb + 52 + e, 9, '#c98a52', '#ffffff', 3)).join('') + [[0, 4, 7], [-9, -6, 3.6], [0, -9, 3.6], [9, -6, 3.6]].map(([d, e, r]) => K.ro(gx - 18 + d, yb + 77 + e, r, nb ? '#111' : '#ffe9c9', RIEN)).join('') + L(`M${gx + 76} ${yb + 22}v44m-15 -15l15 17l15 -17`, 8, c('email'), '#111');
    // Trois pigeons, sur la corniche, qui font semblant de ne pas regarder les croquettes.
    const pig = (x, m, f) => K.g(x, yb + 4, L('M-8 0v-12M6 0v-12', 5, c('brique'), '#111') + F('M-44 -14L-74 -4L-40 -34C-34 -60 -2 -66 14 -54C16 -84 30 -96 46 -92C64 -88 66 -70 58 -58C54 -24 20 -4 -10 -8Q-32 -10 -44 -14Z', f, '#ffffff') + F('M-32 -34C-14 -56 14 -46 12 -24C-6 -14 -24 -18 -32 -34Z', '#8f8fc0', '#dddddd', 3.4) + F('M61 -80L80 -72L60 -66Z', c('or'), '#ffffff', 3) + R(47, -78, 6.5, '#ffffff', '#ffffff', 2.6) + K.ro(48, -78, 2.8, E, RIEN) + L('M22 -54Q38 -46 56 -56', 4, '#4db39a', '#999'), 1.05, 0, m * 1.05), sol = yb + 92;
    s += K.g(0, 88, pig(424, 1, '#b7b6da') + pig(560, -1, '#cfcde8') + pig(668, 1, '#a9a8d0')) + F(`M352 ${sol}H728V${sol + 14}H352Z`, c('zinc2'), '#dddddd');
    s += Q(-30, 1500, 1110, 110, c('zinc2'), 0, '#ffffff', 4.4) + D(K.suite(20, i => L(`M${-10 + i * 58} 1503V1600`, 2.6, '#ffffff', '', 'opacity=".25"')).join(''));
    // Le titre, le numéro sur sa plaque, la difficulté en pots de cheminée.
    const tit = (y, t, z) => K.t(66, y, t, z, { F: EL, w: 900, a: 'start', f: nb ? '#fff' : '#fff8e8', q: `stroke="${E}" stroke-width="${nb ? 7 : 13}" paint-order="stroke" stroke-linejoin="round"` });
    s += tit(104, 'Le chat des toits', 81) + R(108, 1262, 43, c('brique'), '#ffffff', 4) + R(108, 1262, 34, c('mur'), '#ffffff', 3) + K.t(108, 1264, K.n, 46, { w: 700 });
    s += K.points(196, 1262, { pas: 52, signe: (x, y, p) => Q(x - 19, y + 10, 38, 22, c('mur'), 2, '#ffffff', 3.4) + F(`M${x - 13} ${y + 10}L${x - 10} ${y - 28}H${x + 10}L${x + 13} ${y + 10}Z`, p ? c('brique') : '#ffffff', p ? '#777777' : '#ffffff', 3.6) });
    s += K.consigne(66, 160, 610, 254, { z: 42, w: 600, lh: 1.15, v: 'top' });
    return s + casesEn(K, K.suite(7, i => [103 + i * 124, 1340]), { cote: 100, z: 78, dessin: (x, y, k) => Q(x - 7, y - 16, k + 14, 16, c('zinc2'), 3, '#eeeeee', 3.4) + Q(x - 5, y - 2, k + 10, k + 4, '#ffffff', 3, '#ffffff', 4.4) + Q(x - 9, y + k, k + 18, 13, c('zinc2'), 3, '#dddddd', 3.6) + D(K.suite(5, j => K.ro(x + 8 + j * 21, y + k + 1, 8, ['#e2597a', '#ff8f6b'][j % 2], o(2.6))).join('')) }) + K.pied({ z: 19, w: 600, f: nb ? '#111' : '#ffffff' }); },
  etapes: ['J’additionne les chiffres. Pour 126, je trouve 9, oui. À côté, 309 fait 12, multiple de 3 mais pas de 9. Je passe donc par 1 035 (somme 9).', 'Puis 207 (9), 4 518 (18), 702 (9), 3 609 (18) et 891 (18). Voilà la gamelle.', '468 et 2 016 sont bien des multiples de 9, mais aucun chemin n’y mène. Au menu : du poisson.'] };
/** Le chat, assis sur une souche de cheminée, tourné vers la gauche. (0, 0) : le milieu de la souche, au ras du toit. */
function chat(K, { F, R, V, Q, L, D }) { const c = K.c, nb = K.nb, N = c('chat'), E = K.encre, cl = nb ? '#ffffff' : '#ffe9c9';
  return K.suite(3, i => Q(-62 + i * 46, -62, 32, 34, c('brique'), 4, '#dddddd')).join('') + Q(-78, -32, 156, 50, c('mur'), 3, '#ffffff') + D(L('M-78 -8H78M-30 -32V-8M30 -8V18', 2.6, '#d9ac7c'))
    + K.p('M62 -78C132 -70 146 -128 118 -156C98 -174 74 -154 88 -138', 'none', K.o(30)) + K.p('M62 -78C132 -70 146 -128 118 -156C98 -174 74 -154 88 -138', 'none', K.o(21, '', N))
    + F('M-54 -62C-66 -118 -48 -178 -4 -196C44 -196 84 -132 76 -62Z', N, N) + F('M-66 -62C-70 -78 -56 -86 -42 -84C-28 -84 -22 -72 -24 -62ZM8 -62C6 -76 18 -86 34 -84C48 -84 56 -74 54 -62Z', N, N) + L('M-52 -64v-9M-39 -64v-9M23 -64v-9M37 -64v-9', 3, '#a8a3d6', '#fff')
    + F('M-88 -238L-96 -318L-46 -290L-4 -294L36 -326L38 -244C44 -200 8 -172 -28 -172C-64 -172 -96 -198 -88 -238Z', N, N) + F('M-82 -276L-86 -302L-62 -288ZM22 -282L30 -308L30 -270Z', '#e79bb8', '#ffffff', 0)
    + oeil(K, -56, -240, 20, -.5, .5, { q: .56, e: 3.4 }) + oeil(K, 0, -240, 20, -.5, .5, { q: .56, e: 3.4 })
    + F('M-40 -214h18l-9 10z', '#ff9db5', '#ffffff', 3) + L('M-31 -204v6q-10 12 -20 3M-31 -198q10 12 20 3', 3.4, cl, '#fff') + L('M-66 -208l-44 -8M-66 -200l-42 6M4 -208l46 -10M4 -200l44 5', 2.6, cl, '#fff') + D(L('M-66 -208l-20 -4M-66 -200l-18 3', 2.6, cl))
    + K.p('M-68 -182Q-28 -158 18 -184L22 -170Q-26 -142 -66 -168Z', c('brique'), K.o(3.6)) + R(-26, -152, 11, c('or'), '#ffffff', 3.4); }

// LES FILS DE LUMIÈRE — six enseignes, des rectangles et des carrés à leurs vraies proportions ; on veut le fil qui en fait juste le tour. Dix bobines : la longueur, et une lettre.
// Les pièges sont sur les bobines : longueur + largeur sans doubler (11, 14, 10 m), ou l'aire (24, 36, 40). Deux enseignes très différentes ont le même tour : c'est le E deux fois.
// Unicité : verifier() mesure chaque enseigne sur ses quatre coins DESSINÉS, au même nombre de points par mètre, et ne trouve qu'une bobine de cette longueur. Les mélanges d'erreurs n'écrivent aucun mot (dictionnaire).
import { RIEN, casesEn, cote, crayon, distincts, exige, semis, suite, tour } from '../outils-6-11.mjs';
const U = 28, ENS = [[8, 3, 118, 532, 'croissant'], [6, 6, 526, 489, 'pizza'], [4, 5, 768, 504, 'scissors'], [10, 4, 118, 790, 'musical-keyboard'], [3, 7, 574, 749, 'soft-ice-cream'], [5, 5, 842, 776, 'fish']];
const BOB = [[10, 'T'], [11, 'A'], [14, 'N'], [18, 'I'], [20, 'E'], [22, 'S'], [24, 'O'], [28, 'R'], [36, 'D'], [40, 'U']];
const coins = ([a, b, x, y]) => [[x, y], [x + a * U, y], [x + a * U, y + b * U], [x, y + b * U]], lettre = (e) => { const p = tour(coins(e)) / U, L = BOB.filter(([m]) => Math.abs(m - p) < .001); exige(L.length === 1, 'pas de bobine de ' + p + ' m'); return L[0][1]; };
export default { nom: 'Les fils de lumière', reponse: 'SOIREE', dur: 1, maths: ['le périmètre d’un rectangle et d’un carré'], mecanisme: 'à chaque enseigne la bobine de son tour', monde: 'une rue de fête à la nuit tombée, ses enseignes et ses lucioles électriciennes', source: '6e, chapitre 11',
  police: 'quicksand', polices: ['tilt-neon'], C: { encre: '#150f33', nuit: '#1c1544', mur: '#2d2363', rose: '#ff5fa8', bleu: '#59d8f5', or: '#ffd34d', creme: '#fff8e4', corr: '#d3135f' }, NB: { nuit: '#ffffff', mur: '#ffffff', rose: '#ffffff', bleu: '#ffffff', or: '#ffffff', creme: '#ffffff' },
  consigne: 'Un fil de lumière fait juste le tour de chaque enseigne. Écris la lettre de la bobine qui a cette longueur.', pouce: 'Suis le bord du doigt, tout autour : combien de côtés as-tu longés ?',
  verifier: () => { distincts(BOB.map(b => b[0]), 'bobines'); distincts(BOB.map(b => b[1]), 'lettres'); return ENS.map(lettre).join(''); },
  feuille(K) { const nb = K.nb, E = K.encre, c = K.c, o = K.o, q = crayon(K, 3.6), { F, Fr, Fq, D, S } = q, NEON = ['#ff7ab8', '#6fe0fa', '#ffd34d', '#6fe0fa', '#ffd34d', '#ff7ab8'];
    // ── La nuit violette, les façades et leurs volets, quelques étoiles. ──
    let s = K.fond(nb ? '#fff' : K.degrade('nuit', [[0, '#150f38'], [.28, '#3a2670'], [.62, '#241b56'], [1, '#150f33']]));
    s += S(semis(K, 34, 0, 0, 1050, 390, 60, 11, [[50, 40, 710, 370]]).map(([x, y, k]) => K.ro(x, y, 1.4 + k * 2, '#fff3c4', RIEN)).join('') + [[-40, 416, 530, '#2a2060'], [490, 416, 224, '#33276f'], [714, 416, 380, '#2a2060']].map(([x, y, w, f]) => K.p(`M${x} ${y}H${x + w}V1100H${x}Z`, f, RIEN) + K.p(`M${x - 8} ${y - 12}H${x + w + 8}V${y}H${x - 8}Z`, '#4a3a92', RIEN)).join(''));
    // ── Le titre en tubes de néon. ──
    const L = nb ? '' : K.fx.lueur(9, '#ff3f97'), L2 = nb ? '' : K.fx.lueur(9, '#1fb8e6');
    s += `<g ${L}>${K.t(68, 105, 'Les fils', 98, { F: 'tilt-neon', a: 'start', f: nb ? '#111' : '#ffd9ea' })}</g>` + `<g ${L2}>${K.t(68, 197, 'de lumière', 98, { F: 'tilt-neon', a: 'start', f: nb ? '#111' : '#dcf8ff' })}</g>`;
    s += K.ro(470, 102, 41, nb ? '#fff' : c('nuit'), o(5, '', nb ? E : c('or'))) + K.t(470, 103, K.n, 38, { w: 700, f: nb ? '#111' : '#ffe9a6' }) + K.points(552, 102, { pas: 46, signe: (x, y, p) => ampoule(K, x, y, 1, p) });
    s += K.consigne(68, 252, 700, 150, { z: 42, w: 700, lh: 1.14, v: 'center', f: nb ? '#111' : '#fff8e4', ls: -.4 }) + K.g(880, 336, luciole(K, q), 1.02);
    // ── Les six enseignes : la potence, le cadre, le tube qui dessine l'objet ; les longueurs au bord. ──
    s += ENS.map((e, i) => { const [a, b, x, y, ic] = e, w = a * U, h = b * U, Q = coins(e), f = NEON[i], carre = a === b;
      let g = S(K.r(x + 6, y + 8, w, h, '#0c0826', 4, `${RIEN} opacity=".5"`)) + K.r(x, y, w, h, nb ? '#fff' : '#17103d', 0, o(5, '', nb ? E : f)) + `<g ${nb ? '' : K.fx.lueur(5, f)}>${K.ico('noir:' + ic, x + w / 2, y + h / 2, Math.min(w, h) * .72, { f: nb ? '#111' : '#fff6dc' })}</g>`;
      const C = { z: 40, w: 700, f: nb ? E : '#ffffff', d: -20, h: 10, e: 3, F: 'quicksand', dt: [0, -28], rappel: false }; g += cote(K, Q[0], Q[1], a + ' m', { ...C});
      if (carre) g += Q.map((P, k) => { const R = Q[(k + 1) % 4], m = [(P[0] + R[0]) / 2, (P[1] + R[1]) / 2], v = k % 2 ? [9, 0] : [0, 9]; return K.p(`M${m[0] - v[0]} ${m[1] - v[1]}L${m[0] + v[0]} ${m[1] + v[1]}`, 'none', o(5, '', nb ? E : '#ffffff')); }).join('');
      else g += K.p(`M${x + w + 20} ${y + 2}V${y + h - 2}m-7 -10l7 10l7 -10M${x + w + 13} ${y + 12}l7 -10l7 10`, 'none', o(3, '', nb ? E : '#ffffff')) + K.t(x + w + 32, y + h / 2, b + ' m', 40, { w: 700, a: 'start', f: nb ? E : '#ffffff' });
      return g; }).join('');
    s += ENS.map(([a, b, x, y], i) => { const X = x + a * U / 2, m = y + b * U / 2, Y = m, g = x - 28; return Fr(g, y - 24, 25, c('creme'), '#ffffff', 3.8) + K.t(g, y - 23, i + 1, 38, { w: 700 }) + K.corr(K.r(X - 50, Y - 25, 100, 50, '#ffffff', 10, o(3.6, '', K.ROUGE)) + K.t(X, Y + 1, tour(coins(ENS[i])) / U + ' m', 38, { w: 700, f: K.ROUGE })); }).join('');
    // ── L'étagère des bobines. ──
    s += [1112, 1262].map(y => Fq(40, y, 970, 16, '#7d5bd0', 4, '#ffffff', 3.6)).join('') + BOB.map(([m, l], i) => { const x = 146 + (i % 5) * 190, y = 1042 + Math.floor(i / 5) * 150, bon = ENS.some(e => lettre(e) === l); let g = Fq(x - 82, y - 58, 30, 126, '#a986ec', 8, '#ffffff', 4) + Fq(x + 52, y - 58, 30, 126, '#a986ec', 8, '#ffffff', 4);
      g += Fq(x - 53, y - 44, 106, 100, c('creme'), 2, '#ffffff', 4) + suite(5, k => [Fr(x - 42 + k * 21, y - 46, 8, c('or'), '#ffffff', 2.6)]).join('') + K.t(x, y - 13, m + ' m', 38, { w: 700, ls: -1 }) + K.t(x, y + 30, l, 48, { w: 700 });
      return g + (bon ? K.corr(K.r(x - 88, y - 64, 176, 138, 'none', 14, o(7, '', nb ? '#555' : '#ff3f97'))) : ''); }).join('');
    // ── Les cases, comme six fenêtres allumées. ──
    s += casesEn(K, suite(6, i => [160 + i * 128, 1366]), 100, (x, y, k) => K.r(x - 8, y - 8, k + 16, k + 16, nb ? '#fff' : c('or'), 8, o(4)) + K.r(x, y, k, k, '#ffffff', 4, o(3.4)), { z: 76 }) + suite(6, i => { const x = 210 + i * 128; return Fr(x, 1326, 24, c('creme'), '#ffffff', 3.6) + K.t(x, 1327, i + 1, 36, { w: 700 }); }).join('');
    return s + K.pied({ z: 20, w: 600, f: nb ? '#111' : '#fff8e4' }); },
  etapes: ['Le tour d’un rectangle, c’est deux longueurs et deux largeurs ; un carré a quatre côtés égaux. 1 : 8 + 3 + 8 + 3 = 22 m, S. 2 : 4 × 6 = 24 m, O. 3 : 2 × (4 + 5) = 18 m, I. 4 : 2 × (10 + 4) = 28 m, R. 5 : 2 × (3 + 7) = 20 m, E. 6 : 4 × 5 = 20 m, E.', 'Qui oublie de doubler trouve 11 m pour la première : le fil s’arrête à la moitié ! Ce sera une belle SOIRÉE.'] };
/** Une petite ampoule, allumée ou non. */
function ampoule(K, x, y, k, p) { const f = p ? (K.nb ? '#111' : '#ffd34d') : K.nb ? '#fff' : '#2d2363', e = K.nb ? '#111' : '#ffe9a6'; return K.g(x, y, K.p('M-8 10C-8 4 -15 0 -15 -9C-15 -18 -8 -24 0 -24C8 -24 15 -18 15 -9C15 0 8 4 8 10Z', f, K.o(3, '', e)) + K.p('M-7 15H7M-5 21H5', 'none', K.o(3, '', e)), k); }
/** L'électricienne : une luciole casquée, l'abdomen en ampoule, un bout de fil dans les pattes. (0, 0) : le milieu du corps ; environ 200 × 300. */
function luciole(K, { F, Fr, Fv, D, T, S, oeil }) { const nb = K.nb, o = K.o, E = K.encre, cl = nb ? E : '#fff1c0';
  let s = S(K.ro(-6, -34, 120, K.degrade('halo', [[0, '#ffe27a', .75], [.5, '#ffd34d', .28], [1, '#ffd34d', 0]], 'rond'), RIEN));
  s += F('M10 -150C70 -200 118 -176 104 -140C92 -112 44 -108 14 -122Z', '#bfeefa', '#ffffff', 3.6) + F('M-20 -150C-80 -200 -128 -176 -114 -140C-102 -112 -54 -108 -24 -122Z', '#bfeefa', '#ffffff', 3.6);
  s += F('M-26 -110C-60 -96 -72 -62 -62 -30C-54 -4 -34 2 -32 20H24C26 2 46 -4 54 -30C64 -62 52 -96 18 -110Z', '#ffe169', '#ffffff', 4) + D('M-44 -66Q-46 -38 -34 -22', 6, '#ffffff', '#ccc') + F('M-32 20H24V32H-32ZM-27 32H19V43H-27ZM-20 43H12L4 54H-12Z', '#b9b4cf', '#e6e6e6', 3.6);
  s += F('M-34 -118C-36 -146 -18 -158 -4 -158C10 -158 28 -146 26 -118C10 -106 -18 -106 -34 -118Z', '#ff7a4d', '#ffffff', 4) + D('M-34 -118C-58 -112 -66 -100 -70 -84M26 -118C48 -112 60 -100 60 -84', 7, nb ? E : '#150f33');
  s += D('M-18 -226C-24 -250 -38 -262 -52 -262M10 -226C16 -250 30 -262 44 -262', 5, cl) + Fr(-54, -262, 7, '#ffd34d') + Fr(46, -262, 7, '#ffd34d');
  s += Fr(-4, -188, 42, '#ffb38a', '#ffffff', 4) + oeil(-20, -190, 12, -.4, .3) + oeil(12, -190, 12, -.4, .3) + D('M-18 -166Q-4 -154 10 -166', 4) + F('M-50 -200C-50 -236 -30 -246 -4 -246C22 -246 42 -236 42 -200Q-4 -216 -50 -200Z', '#ffd34d', '#ffffff', 4) + F('M-12 -246H4V-214Q-4 -216 -12 -214Z', '#ffffff', '#ffffff', 3);
  s += K.p('M-72 -80C-104 -72 -112 -100 -96 -108M60 -80C92 -66 104 -40 84 -18C66 0 84 24 112 14', 'none', o(4.4, '', cl)) + [[88, -52], [78, 2], [-104, -92]].map(([x, y]) => Fr(x, y, 8, '#ff7ab8', '#ffffff', 3)).join(''); return s; }

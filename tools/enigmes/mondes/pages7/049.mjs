// L'ÉCHIQUIER DE SISSA (défi) — un grain, deux, quatre… : la case n porte 2 à la puissance (n − 1), et les cases 1 à n font ensemble 2ⁿ − 1. Six cases sont décrites, l'échiquier donne leur lettre.
// Les pièges : prendre l'exposant pour le numéro de la case (1 024 = 2¹⁰ est sur la case 11), la moitié de 64 (32) pour « deux fois moins de grains », 8 + 13 = 21 pour le produit. L'échiquier porte 64 lettres : les 1 404 suites de 3 à 6 lettres (lignes, colonnes, diagonales, à la file, dans les deux sens) ont été énumérées, passées au dictionnaire et à une liste de sons et de sigles malheureux : rien. Les lettres qui ne servent pas peuvent changer, mais pas à la main : refaire l'énumération.
// Unicité : verifier() pose les grains sur les soixante-quatre cases (entiers exacts) et cherche, pour chaque phrase, toutes les cases qui la vérifient : une seule.
import { RIEN, crayon, ecritH, seul, signes, suite, titre } from '../outils-7-05.mjs';
const ECHIQUIER = [...'VEDRLDTMRSGECHJIEJFSTINPLRVRCLUJTYLBAMBTERDUHRVEGMVNMEMRPNOHDCYH'], grains = [1n]; for (let i = 1; i < 64; i++) grains.push(2n * grains[i - 1]);
const g = (n) => grains[n - 1], jusque = (n) => grains.slice(0, n).reduce((a, b) => a + b, 0n), CASES = suite(64, i => i + 1);
const PHRASES = [['Elle porte 1 024 grains.', n => g(n) === 1024n], [ecritH('Elle porte 2^40 grains.'), n => g(n) === 2n ** 40n], ['Elle porte deux fois moins de grains que la case 64.', n => 2n * g(n) === g(64)], ['Elle porte le produit des grains des cases 8 et 13.', n => g(n) === g(8) * g(13)], ['Avec toutes celles d’avant, elle fait 4 095 grains.', n => jusque(n) === 4095n], ['Elle porte un grain de plus que les cases 1 à 8 réunies.', n => g(n) === jusque(8) + 1n]];
const laCase = ([t, f]) => seul(CASES, f, 'case : ' + t);
export default { nom: 'L’échiquier de Sissa', reponse: 'GEYSER', dur: 3, maths: ['puissances de 2 : produit, double, moitié et somme des premières'], mecanisme: 'une case à retrouver d’après ses grains', monde: 'la terrasse d’un palais au couchant, une montagne de riz et un paon qui regrette sa promesse', source: '4e, chapitre 5',
  police: 'nunito', polices: ['elsie-swash-caps'], C: { encre: '#1b1440', ciel: '#ff9e6b', ciel2: '#ffd9a0', prune: '#4b2a7a', or: '#ffc940', creme: '#fff8e8', case2: '#ffe2a6', paon: '#1f8fae', paon2: '#2cbfa6', rose: '#e9507a', corr: '#c4002f' },
  NB: { ciel: '#ffffff', ciel2: '#ffffff', prune: '#ffffff', or: '#ffffff', creme: '#ffffff', case2: '#eeeeee', paon: '#cccccc', paon2: '#ffffff', rose: '#ffffff' },
  consigne: 'La légende raconte que Sissa, inventeur des échecs, demanda au roi 1 grain de riz sur la case 1, 2 sur la case 2, 4 sur la case 3… et toujours le double sur la suivante. Trouve les six cases décrites en bas, et écris leurs lettres.',
  pouce: 'La case 5 porte 16 grains, donc 2 puissance 4. Compare l’exposant et le numéro.',
  verifier: () => PHRASES.map(p => ECHIQUIER[laCase(p) - 1]).join(''),
  marque: (K, i) => K.ro(0, 0, 21, K.nb ? '#fff' : K.c('or'), K.o(3.4)) + K.t(0, -1, 'abcdef'[i], 32, { w: 800 }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, cr = crayon(K, 4), { F, Fr, Fv, Fq, D, C } = cr, L = 73, X0 = 66, Y0 = 356;
    let s = K.fond(nb ? '#fff' : K.degrade('soir', [[0, '#ff8f6b'], [.45, '#ffd9a0'], [1, '#ffd9a0']]));
    s += C(K.ro(840, 250, 230, '#ffe9bd', RIEN));
    s += C(K.p('M-30 -30H1080V974H1022V760C1022 420 960 250 800 130Q640 40 525 -30Q410 40 250 130C90 250 28 420 28 760V974H-30Z', '#ef6f5c', `${RIEN} opacity=".55"`));
    s += titre(K, 66, 98, 'L’échiquier de Sissa', 80, { F: 'elsie-swash-caps', w: 900, a: 'start', f: c('prune'), bord: c('creme'), be: 14 });
    s += K.g(934, 92, K.r(-44, -44, 88, 88, c('or'), 0, K.o(4)) + K.r(-34, -34, 68, 68, '#ffffff', 0, K.o(2.6)) + K.t(0, 2, K.n, 46, { w: 900 }), 1, 45 * 0);
    s += K.consigne(66, 158, 918, 176, { z: 33, w: 700, lh: 1.28, v: 'center' });
    // ── L'échiquier : le numéro de la case en haut, sa lettre en bas. ──
    s += C(K.r(X0 - 4, Y0 + 4, 8 * L + 18, 8 * L + 14, '#1b1440', 6, `${RIEN} opacity=".3"`)) + Fq(X0 - 10, Y0 - 10, 8 * L + 20, 8 * L + 20, c('prune'), 6, '#ffffff', 5);
    s += ECHIQUIER.map((l, i) => { const x = X0 + (i % 8) * L, y = Y0 + Math.floor(i / 8) * L, n = PHRASES.findIndex(p => laCase(p) === i + 1); return K.r(x, y, L, L, (i + Math.floor(i / 8)) % 2 ? c('case2') : '#ffffff', 0, K.o(2.6)) + K.t(x + 7, y + 18, i + 1, 28, { a: 'start', w: 600, f: nb ? '#555' : '#7a4a5e' }) + K.t(x + L - 24, y + 49, l, 38, { w: 900 }) + (n >= 0 ? K.corr(K.r(x + 3, y + 3, L - 6, L - 6, 'none', 5, K.o(7, '', K.ROUGE))) : ''); }).join('');
    // ── La montagne de riz, le roi, l'inventeur ; le carnet. ──
    s += K.g(828, 638, roi(K, cr), .95);
    const T = [['case', 'grains', 'en tout'], ['1', '1', '1'], ['2', '2', '3'], ['3', '4', '7'], ['4', '8', '15'], ['5', '16', '31']], xt = [676, 762, 878, 994], h = 48; s += Fq(xt[0], 660, 318, h * 6, '#ffffff', 6) + Fq(xt[0], 660, 318, h, c('or'), 6, '#eeeeee') + suite(5, i => K.li(xt[0], 660 + h * (i + 1), xt[3], 660 + h * (i + 1), 2.4)).join('') + K.li(xt[1], 660, xt[1], 660 + 6 * h, 2.4) + K.li(xt[2], 660, xt[2], 660 + 6 * h, 2.4);
    s += T.map((r, i) => r.map((v, j) => { const q = K.t((xt[j] + xt[j + 1]) / 2, 660 + h * (i + .5) + 1, v, i ? 34 : 28, { w: 800, f: i > 3 && j ? K.ROUGE : undefined }); return i > 3 && j ? K.corr(q) : q; }).join('')).join('');
    // ── Les six phrases. ──
    s += Fq(-40, 972, 1130, 700, c('prune'), 0) + C(K.r(-40, 972, 1130, 10, '#7a4fb0', 0, RIEN));
    s += PHRASES.map(([t], i) => { const x = 66 + (i % 2) * 463, y = 996 + Math.floor(i / 2) * 98; return Fq(x, y, 455, 88, c('creme'), 14) + Fr(x + 34, y + 44, 23, c('or')) + K.t(x + 34, y + 42, 'abcdef'[i], 34, { w: 800 }) + K.txt(x + 66, y + 3, 384, 82, t, { z: 29, w: 700, v: 'center', lh: 1.18 }); }).join('');
    // ── Les cases, le brouillon. ──
    s += K.cases(1370, { x: 356, cote: 84, jeu: 15, rx: 4, marque: 29, z: 66, dessin: (x, y, k) => K.r(x, y, k, k, '#ffffff', 4, K.o(4)) });
    s += Fq(672, 1308, 312, 162, c('creme'), 10) + K.t(690, 1330, 'brouillon', 28, { a: 'start', w: 600, f: nb ? '#777' : '#8a6a7a' });
    s += signes(K, 694, 364, 42, (p) => F('M-17 20H17L11 8Q5 0 7 -8H-7Q-5 0 -11 8Z', p ? c('prune') : '#ffffff', p ? '#444444' : '#ffffff', 3.4) + Fr(0, -14, 9.5, p ? c('prune') : '#ffffff', p ? '#444444' : '#ffffff', 3.4));
    return s + K.pied({ w: 600, z: 19, f: nb ? '#111' : c('creme') }); },
  etapes: [ecritH('La case 2 porte 2^1 grains, la case 3 en porte 2^2 : l’exposant vaut toujours un de moins que le numéro.'), ecritH('Cases : 1 024 = 2^10, donc la 11 (G). 2^40, donc la 41 (E). La moitié, c’est la case d’avant, la 63 (Y). 2^7 × 2^12 = 2^19, donc la 20 (S).'), ecritH('Total : 1, 3, 7, 15, 31, toujours un grain de moins que la case suivante. 4 095 + 1 = 2^12, qui est sur la 13 : on s’arrête à la 12 (E). Les cases 1 à 8, plus un grain : la 9 (R).')] };
/** Le roi paon derrière sa montagne de riz, et la souris Sissa au sommet ; le sol en (0, 0), 330 de large, 300 de haut. */
function roi(K, { F, Fr, Fv, D, C }) { const c = K.c, nb = K.nb; let s = '';
  s += suite(11, i => { const a = (-168 + i * 15.6) * Math.PI / 180, x = Math.cos(a), y = Math.sin(a), X = 40 + x * 150, Y = -108 + y * 148; return K.p(`M40 -90L${K.n1(X - y * 19)} ${K.n1(Y + x * 19)}A19 19 0 0 1 ${K.n1(X + y * 19)} ${K.n1(Y - x * 19)}Z`, i % 2 ? c('paon2') : nb ? '#eeeeee' : '#59d3b4', K.o(3.4)) + K.ro(X, Y, 11, c('or'), K.o(2.6)) + K.ro(X, Y, 4.5, c('paon'), K.o(2)); }).join('');
  s += F('M12 -30C-2 -110 14 -140 18 -170C18 -200 62 -200 62 -170C66 -140 86 -110 70 -30Z', c('paon')) + D('M40 -196V-214M34 -195L24 -210M46 -195L56 -210', 3.4) + [[40, -218], [21, -213], [59, -213]].map(([x, y]) => Fr(x, y, 6, c('or'), '#ffffff', 3)).join('');
  s += [-1, 1].map(q => Fr(40 + q * 11, -174, 10, '#ffffff', '#ffffff', 3) + K.ro(40 + q * 9, -170, 4.6, K.encre, RIEN)).join('') + F('M30 -160L40 -166L50 -160L40 -142Z', c('or'), '#ffffff', 3.2);
  // Le riz : une montagne, des grains.
  s += F('M-158 0C-140 -30 -120 -36 -104 -70C-90 -100 -62 -104 -40 -78C-20 -56 4 -66 30 -84C54 -96 74 -70 90 -50C110 -26 140 -26 156 0Z', c('creme')) + suite(46, i => { const x = -136 + (i * 67) % 272, y = -8 - ((i * 29) % 62); return Math.abs(x + 70) * .62 - 82 < y && Math.abs(x - 34) * .8 - 74 < y || y > -24 ? K.p(`M${x} ${y}q5 -4 10 0`, 'none', K.o(2.4, '', nb ? '#999' : '#c9a978')) : ''; }).join('');
  // Sissa, la souris, son rouleau sous le bras.
  s += K.g(-116, -2, D('M18 -8C40 -4 44 -22 56 -18', 4.5, '#8d86a8', '#111111') + F('M-20 0C-26 -34 -14 -48 0 -48S26 -34 20 0Z', '#c3bddb') + Fr(-20, -72, 13, '#c3bddb') + Fr(20, -72, 13, '#c3bddb') + Fr(-20, -72, 6, '#ffb9c0', '#ffffff', 2) + Fr(20, -72, 6, '#ffb9c0', '#ffffff', 2) + Fr(0, -58, 21, '#c3bddb') + K.ro(-8, -60, 3.6, K.encre, RIEN) + K.ro(8, -60, 3.6, K.encre, RIEN) + K.ro(0, -51, 3.2, nb ? '#111' : '#e9507a', RIEN) + D('M-6 -46q6 5 12 0', 2.6) + F('M-34 -34L-2 -22L-6 -10L-38 -22Z', '#ffffff', '#ffffff', 3));
  return s; }

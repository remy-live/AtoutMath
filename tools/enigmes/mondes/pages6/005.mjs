// LES COMPTES DU PHARAON — six nombres égyptiens (bâton 1, anse 10, corde 100, lotus 1 000, doigt 10 000), leurs signes dans le désordre : on additionne, on écrit chaque nombre, on range du plus petit au plus grand.
// Les pièges : croire que l'ordre des signes compte ; croire que beaucoup de signes font un grand nombre (treize signes pour 346, quatre pour 10 300) ; confondre 1 205 et 1 250.
// Unicité : verifier() additionne les signes dessinés ; six nombres différents. Les six lettres font aussi LEVIER, LIVRÉE, RÉVEIL : on ne devine pas, il faut ranger (c'est voulu, et dit dans la solution).
import { RIEN, crayon, doux, nb as ecrit, semis, suite, tranches } from '../outils-6-01.mjs';
const VAUT = { b: 1, a: 10, c: 100, l: 1000, d: 10000 }, LARGE = { b: 20, a: 50, c: 54, l: 60, d: 46 };
// Une cartouche : ses signes, sur une ou deux lignes ; sa lettre.
const CART = [['laal|baa', 'V'], ['aada', 'R'], ['abacbcb|cabbab', 'L'], ['bclbbcbb', 'I'], ['cdcc', 'E'], ['aalc|acaa', 'E']];
const total = (S) => [...S].reduce((s, q) => s + (VAUT[q] || 0), 0), nombre = (n) => ecrit(n).replace(/\u202f/g, ' ');
export default { nom: 'Les comptes du pharaon', reponse: 'LIEVRE', dur: 2, maths: ['numération égyptienne ; ranger des nombres'], mecanisme: 'lire des hiéroglyphes et les ranger', monde: 'la paroi peinte d’un tombeau égyptien, une momie et sa lampe à huile', source: '6e, chapitre 1',
  police: 'overpass', polices: ['caesar-dressing', 'rubik', 'josefin-sans'], C: { encre: '#2b1a12', paroi: '#ecbd66', lapis: '#1f4e8c', turq: '#2fa7a0', brique: '#b5442c', creme: '#fff4d9', corr: '#a3164e' }, NB: { paroi: '#ffffff', lapis: '#ffffff', turq: '#dddddd', brique: '#ffffff', creme: '#ffffff' },
  consigne: 'Additionne les signes. Range les six nombres du plus petit au plus grand, et écris leurs lettres.', pouce: 'Compte d’abord les signes qui valent le plus. Treize petits bâtons ne font pas un lotus !',
  verifier: () => { const L = CART.map(([s, l]) => [total(s), l]).sort((a, b) => a[0] - b[0]); if (new Set(L.map(x => x[0])).size !== 6) throw new Error('deux nombres égaux'); return L.map(x => x[1]).join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { A, F, Fr, Fv, Fq, T, D, C } = crayon(K, 3.8), V = 'caesar-dressing';
    // La paroi, dorée autour de la lampe, brune dans les coins ; quelques éclats dans l'enduit.
    let s = K.fond(nb ? '#fff' : c('paroi')) + C(K.ro(780, 208, 1800, K.degrade('nuit', [[0, '#ffe9a8', .95], [.2, '#f6cf7e', .6], [.42, '#c98a3e', .35], [.72, '#7a4420', .85], [1, '#7a4420', .9]], 'rond'), RIEN)) + semis(26, 20, 420, 1010, 1080, 130, 6).map(([x, y, q]) => D(`M${x} ${y}l${8 + q * 14} ${-6 + q * 10}l${4 + q * 8} ${10 - q * 14}`, 2.4, '#b98343', '#cccccc')).join('');
    // La frise du haut : lapis, brique, turquoise ; des plumes et des perles.
    s += Fq(-40, -40, 1130, 78, c('lapis')) + suite(27, i => K.g(i * 42 - 20, 0, F('M0 34V10Q0 -14 21 -14T42 10V34Z', ['#b5442c', '#fff4d9', '#2fa7a0'][i % 3], '#ffffff', 3) + D('M21 34V2', 3))).join('') + Fq(-40, 34, 1130, 9, '#fff4d9', 0, '#ffffff', 3);
    s += momie(K, 866, 214);
    const tit = (x, y, t, z) => K.decor(K.t(x + 4, y + 5, t, z, { F: V, a: 'start', f: nb ? '#bbbbbb' : '#fff0c2' })) + K.t(x, y, t, z, { F: V, a: 'start', f: nb ? '#111' : '#8f2f1c' });
    s += tit(66, 98, 'Les comptes', 90) + tit(66, 177, 'du pharaon', 90);
    s += K.consigne(66, 226, 590, 184, { F: 'josefin-sans', z: 45, w: 600, lh: 1.0, v: 'center' });
    // ── La clé des signes, et un exemple. ──
    s += Fq(58, 420, 934, 122, c('creme'), 10) + suite(5, i => { const q = 'balcd'.replace('lcd', 'cld')[i], x = [104, 200, 306, 430, 576][i]; return signe(K, q, x, 460, .98) + tranches(K, x, 521, nombre(VAUT[q]), 37, { w: 700, e: .16 }) + (i ? D(`M${[0, 152, 252, 363, 500][i]} 432V530`, 2.6, '#c9a86a', '#bbbbbb') : ''); }).join('');
    s += Fq(656, 420, 336, 122, nb ? '#fff' : '#ffe08f', 10) + ligne(K, 'bcaacb', 824, 460, .92) + K.t(824, 522, 'exemple : 222', 37, { w: 700 });
    // ── Les six cartouches : la corde ovale et son nœud, qui porte la lettre ; dessous, la place d'écrire. ──
    s += CART.map(([S, l], i) => { const x = 58 + (i % 2) * 474, y = 562 + (i >> 1) * 262, L = S.split('|'), rang = CART.map(q => total(q[0])).sort((a, b) => a - b).indexOf(total(S));
      return K.g(x, y, K.r(0, 0, 398, 170, nb ? '#fff' : c('turq'), 74, K.o(4)) + K.r(13, 13, 372, 144, c('creme'), 62, K.o(3.4)) + Fq(396, 4, 20, 162, c('brique'), 6) + L.map((t, k) => ligne(K, t, 199, L.length === 1 ? 85 : 51 + k * 68, L.length === 1 ? 1.12 : 1)).join('')
        + K.ro(430, 85, 33, '#ffffff', K.o(4)) + K.t(430, 88, l, 46, { F: 'rubik', w: 700 }) + K.r(74, 180, 250, 58, '#ffffff', 6, K.o(3.4)) + K.corr(tranches(K, 199, 211, nombre(total(S)), 46, { w: 700, e: .2, f: K.ROUGE }) + K.ro(430, 151, 27, K.ROUGE, RIEN) + K.t(430, 154, rang + 1, 38, { F: 'rubik', w: 700, f: '#fff' }))); }).join('');
    // ── En bas : le numéro sur une dalle, la difficulté en scarabées, les cases du plus petit au plus grand. ──
    s += Fq(-40, 1346, 1130, 300, nb ? '#fff' : '#7a3f22') + Fq(-40, 1346, 1130, 12, nb ? '#ddd' : '#2fa7a0', 0, '#dddddd', 3);
    s += K.points(872, 1424, { pas: 46, signe: (x, y, p) => scarabee(K, x, y, p) }) + Fr(112, 1424, 46, nb ? '#fff' : '#ecbd66') + K.t(112, 1428, K.n, 56, { F: 'rubik', w: 700 });
    s += C(K.grain(.14, '#5a3216'));
    return s + K.cases(1376, { cote: 100, jeu: 12, x: 500, z: 80, F: 'rubik', dessin: (x, y, k, i) => K.r(x, y, k, k, '#fff', 4, K.o(4, '', nb ? '#111' : '#2b1a12')) }) + D('M176 1488H824M808 1478l18 10l-18 10', 4, '#ffe9b4') + K.pied({ z: 20, w: 600, f: nb ? '#111' : '#fff0c8' }); },
  etapes: ['J’additionne les signes, puis je range : 346 (L), 1 205 (I), 1 250 (E), 2 041 (V), 10 030 (R), 10 300 (E). Le nombre de signes ne dit rien : 346 en a treize, 10 300 en a quatre.', 'Avec ces six lettres, on écrit aussi RÉVEIL et LEVIER. Seul le rangement décide, du plus petit au plus grand : LIÈVRE.'] };
/** Une ligne de signes, centrée en (x, y). */
function ligne(K, t, x, y, k = 1) { const w = [...t].map(q => LARGE[q] * k + 5), W = w.reduce((a, b) => a + b, 0); let X = x - W / 2; return [...t].map((q, i) => { const g = signe(K, q, X + w[i] / 2, y, k); X += w[i]; return g; }).join(''); }
/** Les cinq signes, dans une boîte haute de 64, centrée. */
function signe(K, q, x, y, k = 1) { const nb = K.nb, { F, Fr, D } = crayon(K, 3.2), L = nb ? '#dddddd' : '#1f4e8c', R = nb ? '#ffffff' : '#c4512f', V = nb ? '#ffffff' : '#3f9d7a'; return K.g(x, y, {
  b: () => K.r(-6.5, -28, 13, 56, L, 5, K.o(3.2)),
  a: () => K.p('M-21 28V-4A21 23 0 0 1 21 -4V28H8V-3A8 10 0 0 0 -8 -3V28Z', R, K.o(3.2)),
  c: () => K.p('M-6 2C-6 -8 9 -8 9 3C9 16 -14 16 -15 0C-16 -20 14 -24 20 -4C25 18 8 28 -6 28', 'none', K.o(10)) + K.p('M-6 2C-6 -8 9 -8 9 3C9 16 -14 16 -15 0C-16 -20 14 -24 20 -4C25 18 8 28 -6 28', 'none', K.o(4.6, '', nb ? '#fff' : '#f0a93c')),
  l: () => D('M0 -4C2 10 -2 18 0 29M0 26Q-12 28 -18 20', 4.4, '#2b1a12') + F('M-24 14Q-16 8 -8 14Q-12 26 -24 24Z', V) + F('M0 0C-14 0 -25 -10 -26 -24L-14 -16L-8 -30L0 -18L8 -30L14 -16L26 -24C25 -10 14 0 0 0Z', nb ? '#dddddd' : '#7ec4d8'),
  d: () => K.p(doux([[-14, 29, 2], [-14, -12, 8], [-4, -29, 8], [22, -29, 4], [22, -12, 4], [7, -12, 6], [7, 29, 2]], 6), nb ? '#ffffff' : '#57a86b', K.o(3.2)) + K.p(doux([[9, -29], [22, -29], [22, -18], [9, -18]], 3), nb ? '#cccccc' : '#fff4d9', K.o(2.6)) + D('M-14 -2H-2M-14 5H-2M-14 19H7', 2.6) }[q](), k); }
function scarabee(K, x, y, p) { const { D } = crayon(K, 3), f = p ? (K.nb ? '#111' : '#2fa7a0') : K.nb ? '#fff' : '#7a3f22', t = K.o(3, '', K.nb ? '#111' : '#ffe9b4'); return K.g(x, y, K.p('M-16 -6L-22 -12M-17 4H-24M-14 14L-20 20M16 -6L22 -12M17 4H24M14 14L20 20', 'none', t) + K.ov(0, 4, 17, 20, f, t) + K.ov(0, -16, 11, 8, f, t) + K.p('M0 -8V24', 'none', K.o(3, '', p && K.nb ? '#fff' : K.nb ? '#111' : '#ffe9b4'))); }
/** La momie, un peu inquiète, sa lampe à huile à la main. */
function momie(K, x, y) { const nb = K.nb, E = K.encre, { F, Fr, Fv, D, C, T } = crayon(K, 4), B = '#f6e6c4', B2 = '#d9bf8f', corps = 'M-104 206C-108 130 -72 96 -34 90H44C82 96 116 130 112 206Z', tete = 'M4 -122C52 -122 78 -88 76 -40C76 14 48 62 4 62S-68 14 -68 -40C-70 -88 -44 -122 4 -122Z';
  let s = C(K.ro(-86, -6, 118, K.degrade('flamme', [[0, '#fffef2', 1], [.35, '#fff0a8', .85], [1, '#ffd060', 0]], 'rond'), RIEN));
  s += F(corps, B) + K.dans('corps', `<path d="${corps}"/>`, D('M-130 130Q0 170 130 120M-130 170Q0 210 130 158M-60 80Q20 120 130 90M-20 210Q60 160 130 190', 3.4, '#8d6a3c', '#777777')) + F('M-22 54H32L38 98Q6 112 -28 98Z', B2, '#eeeeee');
  s += F(tete, B) + K.dans('tete', `<path d="${tete}"/>`, D('M-80 -92Q10 -120 90 -84M-80 -70Q10 -98 90 -62M-80 2Q10 26 90 -8M-80 26Q10 50 90 16M-50 60Q20 60 80 34', 3.4, '#8d6a3c', '#777777') + K.p('M-80 -62Q10 -84 90 -52V-8Q10 14 -80 -10Z', nb ? '#dddddd' : '#5a3b28', K.o(3.6))) + F(tete, 'none', 'none');
  s += [[-26, -32], [34, -34]].map(([a, b]) => K.ro(a, b, 21, '#ffffff', K.o(3.4)) + K.ro(a - 7, b + 3, 9, E, RIEN) + K.ro(a - 10, b - 1, 3.4, '#fff', RIEN)).join('') + D('M-48 -60Q-30 -70 -12 -62M20 -64Q38 -72 54 -60', 4.4);
  // Une bandelette qui se défait.
  s += F('M66 -78C96 -92 108 -60 132 -74C150 -84 160 -70 154 -54C140 -44 126 -56 112 -46C98 -38 84 -52 70 -58Z', B) + D('M96 -76L92 -52M128 -70L126 -48', 3, '#8d6a3c', '#777777');
  // Le bras tendu, la lampe et sa flamme.
  s += F('M-82 126C-110 122 -130 100 -146 84L-128 58C-108 74 -92 84 -66 92Z', B) + D('M-98 122L-84 86M-122 104L-104 74', 3, '#8d6a3c', '#777777') + F('M-196 34C-196 62 -170 72 -146 72S-104 62 -100 44C-92 40 -86 34 -82 26C-98 26 -106 32 -116 34Z', nb ? '#ffffff' : '#c4512f') + Fv(-150, 34, 34, 9, nb ? '#dddddd' : '#8f2f1c', '#dddddd') + F('M-94 24C-110 6 -92 -6 -90 -30C-74 -14 -66 8 -80 24Z', '#ffb52e') + K.p('M-88 22C-96 10 -86 4 -86 -8C-78 2 -74 14 -82 22Z', nb ? '#ffffff' : '#fff6c9', nb ? K.o(2.4) : RIEN) + F('M-150 68C-156 80 -144 92 -132 86C-120 82 -122 66 -132 64Z', B);
  return K.g(x, y, s, .98); }

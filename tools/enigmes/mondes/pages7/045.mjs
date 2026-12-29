// LES GOUTTES FONDUES — deux gouttes de verre se rejoignent : même nombre et une multiplication, les exposants s'ajoutent (2³ × 2⁴ = 2⁷). Mais 3² + 3⁴ est une addition, 2³ × 5⁴ n'a pas le même nombre : aucun vase ne convient, le verre casse.
// Les pièges sont en rayon : exposants multipliés (2¹², 3⁸, 7⁹), nombres multipliés (49⁶, 10⁷), le facteur sans exposant oublié (5²) ; et 3² + 3⁴ traité comme un produit donne 3⁶. Les 648 suites possibles, passées au dictionnaire : aucun autre mot.
// L'ordre des vases est choisi : lu en rangées, en colonnes ou en zigzag d'une étagère à l'autre, il ne dit rien (faire.mjs l'écoute). Ne pas le changer sans relancer.
// Unicité : verifier() calcule en entiers exacts et cherche le vase de même valeur ; s'il n'y en a aucun, ce sont les éclats.
import { RIEN, casesA, crayon, ecrit, ecritH, etoile, exige, signes, suite, titre, vaut } from '../outils-7-05.mjs';
const PAIRES = [['2^3', '×', '2^4'], ['3^2', '+', '3^4'], ['5', '×', '5^2'], ['2^3', '×', '5^4'], ['3^2', '×', '3^4'], ['7^3', '×', '7^3']], VASES = [['3^6', 'N'], ['2^12', 'T'], ['49^6', 'R'], ['5^3', 'V'], ['10^7', 'O'], ['7^6', 'E'], ['5^2', 'I'], ['2^7', 'S'], ['7^9', 'B'], ['3^8', 'M']], ECLATS = 'A';
const vase = (P) => { const L = VASES.filter(([v]) => vaut(v) === vaut(P.join(' '))); exige(L.length < 2, 'deux vases pour ' + P.join(' ')); return L[0]?.[1] || ECLATS; };
export default { nom: 'Les gouttes fondues', reponse: 'SAVANE', dur: 2, maths: ['multiplier deux puissances d’un même nombre, et reconnaître quand la règle ne s’applique pas'], mecanisme: 'des gouttes qui fusionnent, ou qui cassent', monde: 'une verrerie au bord du four, une grenouille souffleuse aux joues énormes', source: '4e, chapitre 5',
  police: 'overpass', polices: ['lilita-one'], C: { encre: '#1c1020', fond: '#4a1f3d', fond2: '#6d2a48', feu: '#ff8a2a', feu2: '#ffc64a', verre: '#a8e6e0', verre2: '#7fcfd0', planche: '#c98a55', creme: '#fff4e2', vert: '#7cc04a', vert2: '#d8ecae', corr: '#c40f3a' },
  NB: { fond: '#ffffff', fond2: '#ffffff', feu: '#ffffff', feu2: '#ffffff', verre: '#ffffff', verre2: '#dddddd', planche: '#eeeeee', creme: '#ffffff', vert: '#dddddd', vert2: '#ffffff' },
  consigne: 'Pour chaque calcul, trouve le vase de même valeur et écris sa lettre. Si aucun ne convient, le verre casse : prends la lettre des éclats.',
  pouce: 'Écris tous les facteurs, puis compte-les. Et sans signe « × », peux-tu encore les compter ?',
  verifier: () => PAIRES.map(vase).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, cr = crayon(K, 4), { F, Fr, Fq, Fv, D, C, A } = cr, CL = nb ? '#111' : c('creme');
    let s = K.fond(nb ? '#fff' : K.degrade('atelier', [[0, '#3a1833'], [.5, '#6d2a48'], [1, '#3a1833']])) + C(K.ro(870, 330, 420, K.degrade('four', [[0, '#ff9a3a', .75], [1, '#ff9a3a', 0]], 'rond'), RIEN));
    s += titre(K, 66, 100, 'Les gouttes', 92, { F: 'lilita-one', a: 'start', f: c('feu2'), bord: E, be: 15, ombre: '#ff5a2a', dx: 5, dy: 7 }) + titre(K, 66, 194, 'fondues', 92, { F: 'lilita-one', a: 'start', f: c('feu2'), bord: E, be: 15, ombre: '#ff5a2a', dx: 5, dy: 7 });
    s += K.consigne(66, 252, 540, 246, { z: 42, w: 500, lh: 1.15, f: CL });
    s += K.g(858, 494, grenouille(K, cr));
    s += signes(K, 440, 198, 46, (p) => F('M0 -24C10 -8 17 0 17 10A17 17 0 0 1 -17 10C-17 0 -10 -8 0 -24Z', p ? c('feu') : nb ? '#fff' : c('fond'), p ? '#444444' : '#ffffff', 3.6).replace(/stroke="[^"]*"/, `stroke="${CL}"`));
    // ── Six fusions : deux gouttes, une case. ──
    s += PAIRES.map((P, i) => { const x = 60 + (i % 2) * 470, y = 516 + Math.floor(i / 2) * 160, goutte = (X, t, g) => K.g(X, y + 76, K.p('M-53 8C-53 -24 -20 -34 -4 -70Q0 -76 4 -70C20 -34 53 -24 53 8C53 38 30 57 0 57S-53 38 -53 8Z', nb ? '#ffffff' : K.degrade('g' + (g > 0 ? 1 : 0), [[0, '#ffe58a'], [1, '#ff8a2a']], 60), K.o(4)) + C(K.p('M-41 12Q-41 -10 -26 -22', 'none', K.o(6, 'opacity=".8"', '#ffffff'))), 1, 0, g) + ecrit(K, X + 1, y + 84, t, 58, { w: 800 });
      return Fq(x, y, 460, 148, nb ? '#ffffff' : '#fbe3cf', 18) + K.t(x + 25, y + 32, i + 1, 40, { w: 800, f: nb ? '#111' : '#a8342f' }) + goutte(x + 98, P[0], 1) + K.t(x + 172, y + 82, P[1], 64, { w: 800 }) + goutte(x + 246, P[2], -1) + D(`M${x + 308} ${y + 78}H${x + 332}M${x + 322} ${y + 68}L${x + 333} ${y + 78}L${x + 322} ${y + 88}`, 5); }).join('');
    s += casesA(K, PAIRES.map((P, i) => [60 + (i % 2) * 470 + 344, 516 + Math.floor(i / 2) * 160 + 29]), { cote: 104, z: 82, dessin: (x, y, k) => K.r(x, y - 7, k, k, '#ffffff', 10, K.o(4.5)) });
    // ── Deux étagères de vases ; les éclats au bout. ──
    const w = 153, planche = (y) => C(K.r(48, y + 14, 954, 60, '#000', 6, `${RIEN} opacity=".25"`)) + Fq(48, y, 954, 62, c('planche'), 6), pos = (i) => [66 + (i % 6 + .5) * w, i < 6 ? 1172 : 1392];
    s += planche(1172) + planche(1392) + VASES.map(([v, l], i) => { const [x, y] = pos(i), bon = PAIRES.some(P => vase(P) === l); return K.g(x, y, flacon(K, cr, i)) + ecrit(K, x, y - 48, v, 50, { w: 800 }) + K.t(x, y + 34, l, 46, { w: 800 }) + (bon ? K.corr(K.r(x - 68, y - 140, 136, 200, 'none', 18, K.o(7, '', '#ffffff')) + K.r(x - 68, y - 140, 136, 200, 'none', 18, K.o(5, '', K.ROUGE))) : ''); }).join('');
    const xe = 66 + 5 * w; s += eclats(K, cr, xe, 1392) + K.t(xe, 1426, ECLATS, 46, { w: 800 }) + K.corr(K.r(xe - 140, 1252, 280, 200, 'none', 18, K.o(7, '', '#ffffff')) + K.r(xe - 140, 1252, 280, 200, 'none', 18, K.o(5, '', K.ROUGE)));
    return s + K.pied({ w: 600, z: 19, f: CL }); },
  etapes: ['Même nombre et un signe × : on compte les facteurs, les exposants s’ajoutent.', ecritH('1 : 2^3 × 2^4 = 2^7 (S). 3 : 5 × 5^2 = 5^3 (V). 5 : 3^2 × 3^4 = 3^6 (N). 6 : 7^3 × 7^3 = 7^6 (E).'), ecritH('En 2, c’est une addition : 9 + 81 = 90, aucun vase. En 4, on multiplie des 2 et des 5 : 8 × 625 = 5 000, aucun vase non plus. Deux fois les éclats (A) : SAVANE.')] };
/** Un vase de verre, six silhouettes ; son pied en (0, 0), son ventre au milieu pour l'écriture. */
function flacon(K, { F, D, C }, i) { const d = ['M-46 0C-74 -40 -66 -92 -26 -100V-124H26V-100C66 -92 74 -40 46 0Z', 'M-56 0L-66 -88Q-66 -96 -30 -100L-34 -130H34L30 -100Q66 -96 66 -88L56 0Z', 'M-40 0C-80 -14 -80 -88 -34 -96L-44 -128H44L34 -96C80 -88 80 -14 40 0Z', 'M-60 0V-84C-60 -104 -22 -100 -22 -132H22C22 -100 60 -104 60 -84V0Z'][(i * 3 + Math.floor(i / 6)) % 4], g = ['verre', 'verre2', 'feu2', 'vert2'][(i * 5 + 2) % 4]; return F(d, K.c(g)) + C(K.p('M-50 -34Q-58 -62 -44 -80', 'none', K.o(6, 'opacity=".85"', '#ffffff'))); }
/** Le bac aux éclats : des triangles de verre, et l'étoile du choc. */
function eclats(K, { F, D }, x, y) { const T = [[-104, 0, -70, -44, -52, 0], [-66, 0, -30, -72, -14, -6], [-24, 0, 14, -50, 36, 0], [22, 0, 62, -84, 74, 0], [66, 0, 104, -38, 112, 0], [-88, 0, -96, -26, -118, 0]]; return K.p(etoile(x, y - 74, 68, 9, .62, -84), K.nb ? '#ffffff' : '#ffe9a8', K.o(3.6)) + T.map((t, i) => F(`M${x + t[0]} ${y + t[1]}L${x + t[2]} ${y + t[3]}L${x + t[4]} ${y + t[5]}Z`, K.c(['verre', 'feu2', 'verre2', 'verre', 'vert2', 'feu2'][i]))).join(''); }
/** La grenouille souffleuse, de profil : sa joue gonflée, sa canne pointée vers le ciel, la bulle qui porte le numéro ; posée en (0, 0), haute de 330. */
function grenouille(K, { F, Fr, Fq, D, C, T }) { const c = K.c, nb = K.nb, V = c('vert'), V2 = c('vert2'); let s = '';
  // La canne et la bulle encore rouge, loin devant elle.
  s += T('M-64 -190L-182 -290', 13, '#b9c4cf', '#ffffff') + K.g(-226, -330, K.ro(0, 0, 72, nb ? '#ffffff' : K.degrade('bulle', [[0, '#fff3b0'], [.6, '#ffb23a'], [1, '#ff7a2a']], 'rond'), K.o(4.5)) + C(K.p('M-49 -12Q-42 -42 -16 -51', 'none', K.o(8, 'opacity=".9"', '#ffffff'))) + K.t(0, 4, K.n, 64, { w: 800 }));
  // Le corps assis, la cuisse, le ventre.
  s += F('M-54 -4C-84 -60 -72 -130 -20 -160L70 -190C120 -150 134 -60 116 -4Z', V) + F('M-54 -4C-80 -52 -72 -112 -36 -146C-16 -96 -12 -40 -4 -4Z', V2) + F('M4 4C-6 -70 60 -112 104 -72C132 -46 130 -10 112 4Z', V) + F('M-40 4C-36 -20 0 -26 40 -16C70 -8 90 -4 112 4Z', V);
  // La tête, l'œil en périscope, la joue.
  s += F('M-66 -190C-66 -236 -18 -270 44 -268C98 -266 126 -232 118 -190C110 -154 60 -142 14 -144C-30 -146 -62 -160 -66 -190Z', V) + Fr(20, -276, 41, V) + Fr(16, -278, 28, '#ffffff') + K.ro(5, -284, 12, K.encre, RIEN) + K.ro(1, -289, 4, '#ffffff', RIEN) + D('M-38 -226l5 4', 5);
  s += Fr(24, -186, 50, V2) + C(K.p('M-8 -202Q0 -222 18 -226', 'none', K.o(7, 'opacity=".9"', '#ffffff'))) + D('M-62 -186Q-50 -176 -34 -176', 4.4);
  // Le bras qui tient la canne, les pois du dos.
  s += T('M34 -124C-2 -84 -60 -130 -102 -218', 22, V) + Fr(-104, -222, 15, V2) + C([[86, -214, 9], [102, -186, 7], [96, -132, 9], [110, -108, 6]].map(([x, y, q]) => K.ro(x, y, q, '#5fa336', RIEN)).join(''));
  return s; }

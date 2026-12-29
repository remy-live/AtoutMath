// TROIS, QUATRE, CINQ — cinq ponts-levis : le mur et le tablier font un angle droit, la chaîne est l'hypoténuse. Le tatou porte sur son bouclier 3² + 4² = 5², et quatre ponts en sont des agrandissements (6-8-10, 9-12-15, 12-16-20, 30-40-50) ; le troisième, 5-12-13, est là pour qu'on fasse vraiment le calcul.
// Les pièges pendent à l'atelier : ajouter les longueurs (14, 21, 17, 28, 70), oublier la racine carrée (100, 225). Toutes les suites faites avec ces erreurs ont été passées au dictionnaire : aucun autre mot.
// Unicité : verifier() mesure chaque pont SUR LE DESSIN (angle droit, longueurs proportionnelles), calcule l'hypoténuse exacte et exige une seule chaîne de cette longueur.
import { RIEN, aLEchelle, carres, chemin, code, crayon, dit, droit, exige, hypotenuse, mil, pastille, seul, signes, titre } from '../outils-7-12.mjs';
// Un château : [le mur, le tablier, unité en pixels, x du pied du mur, y, côté du tablier]
const CH = [[6, 8, 24.4, 172, 580, 1], [12, 9, 17, 502, 580, 1], [5, 12, 15.6, 884, 580, -1], [16, 12, 12.3, 172, 900, 1], [30, 40, 5, 482, 900, 1]];
const CHAINES = [[10, 'S'], [13, 'U'], [14, 'I'], [15, 'A'], [17, 'F'], [20, 'G'], [21, 'H'], [28, 'D'], [50, 'E'], [70, 'O'], [100, 'M'], [225, 'P']];
const pts = ([m, p, u, x, y, s]) => [[x, y], [x, y - m * u], [x + s * p * u, y]];
export default { nom: 'Trois, quatre, cinq', reponse: 'SAUGE', dur: 2, maths: ['calculer l’hypoténuse d’un triangle rectangle ; triplets 3-4-5 agrandis'], mecanisme: 'une chaîne pour chaque pont-levis', monde: 'cinq châteaux de cinéma au couchant, leurs ponts-levis et un tatou chevalier, déjà en armure', source: '4e, chapitre 12',
  police: 'josefin-sans', polices: ['uncial-antiqua'], C: { encre: '#2a1238', haut: '#ffb45e', milieu: '#ee6a6d', bas: '#8c3177', nuit: '#4b1f5e', tour: '#7a3b86', tour2: '#5d2a70', creme: '#fff2d8', or: '#ffcc4d', bois: '#a65a3a', eau: '#3aa6b9', tatou: '#e6b8a6', tatou2: '#c98c86', acier: '#cfd8e6', corr: '#c3113c' },
  NB: { haut: '#ffffff', milieu: '#ffffff', bas: '#ffffff', nuit: '#ffffff', tour: '#dddddd', tour2: '#cccccc', creme: '#ffffff', or: '#ffffff', bois: '#ffffff', eau: '#ffffff', tatou: '#ffffff', tatou2: '#dddddd', acier: '#eeeeee' },
  consigne: 'Calcule la longueur de chaque chaîne tendue, trouve-la à l’atelier et écris sa lettre. Les dessins ne sont pas à la même échelle.', pouce: 'Le carré de la chaîne, c’est la somme des deux autres carrés. Et la chaîne, elle ?',
  verifier: () => CH.map((c, i) => { const [R, A, B] = pts(c), h = hypotenuse(c[0], c[1]); exige(droit(A, R, B), 'angle droit'); aLEchelle([[R, A, c[0]], [R, B, c[1]], [A, B, h]], 'pont ' + (i + 1)); return seul(CHAINES, ([n]) => n === h, 'chaîne ' + (i + 1))[1]; }).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, UN = 'uncial-antiqua', { F, Fr, Fv, Fq, C, D, oeil } = crayon(K, 4.6), CR = nb ? '#111' : c('creme');
    let s = K.fond(nb ? '#fff' : K.degrade('soir', [[0, c('haut')], [.3, c('milieu')], [.62, c('bas')], [1, c('nuit')]], 90));
    s += C(K.ro(700, 330, 250, '#ffd98a', `${RIEN} opacity=".45"`) + [[30, 420, 190], [860, 408, 250], [330, 690, 220]].map(([x, y, l]) => K.p(`M${x} ${y}h${l}a17 17 0 0 0 0 -34h-34a30 30 0 0 0 -58 -8a24 24 0 0 0 -44 8h${-l + 176}a17 17 0 0 0 -40 34Z`, '#ffd9b0', `${RIEN} opacity=".35"`)).join(''));
    s += titre(K, 66, 98, 'Trois, quatre, cinq', 78, { F: UN, a: 'start', f: c('creme'), bord: E, be: 15, ombre: c('bas'), dx: 6, dy: 7 });
    s += Fr(938, 98, 44, c('or'), '#ffffff', 5) + K.t(938, 102, K.n, 44, { w: 700 });
    s += K.consigne(66, 156, 918, 146, { z: 42, w: 600, lh: 1.14 });
    s += [580, 900].map(y => douve(y)).join('') + CH.map(chateau).join('') + K.g(874, 904, tatou(0, 0), .9);
    // ── L'atelier du chaînier. ──
    s += F('M-40 966H1090V1620H-40Z', nb ? '#fff' : c('nuit')) + F('M-40 966H1090V1008H-40Z', c('bois'), '#dddddd') + K.t(525, 989, 'L’ATELIER', 38, { w: 700, ls: 6, f: nb ? '#111' : c('creme') });
    s += CHAINES.map(([n, l], i) => chaine(76 + (i % 6) * 152.5, i < 6 ? 1008 : 1180, n, l, CH.findIndex(p => hypotenuse(p[0], p[1]) === n))).join('');
    s += K.cases(1370, { cote: 104, jeu: 50, x: 590, z: 78, rx: 10, F: 'josefin-sans', dessin: (x, y, q, i) => K.r(x, y, q, q, '#fff', 10, K.o(5)) + pastille(K, x - 6, y + 4, i + 1, 26, { f: c('or'), z: 38, dy: 4 }) });
    s += signes(K, 92, 1424, 46, (p) => K.p('M-16 -18H16V0Q16 16 0 24Q-16 16 -16 0Z', p ? (nb ? '#111' : c('or')) : nb ? '#fff' : c('nuit'), K.o(3.6, '', nb ? '#111' : c('or'))));
    return s + K.pied({ w: 600, z: 20, f: CR });
    /** La douve : une bande d'eau tranquille, et le pont posé dessus. */
    function douve(y) { return F(`M-40 ${y + 26}H1090V${y + 56}H-40Z`, c('eau')) + C(K.p([20, 190, 380, 560, 760, 930].map((x, i) => `M${x + (y % 7) * 9} ${y + 44 + (i % 2) * 8}q12 -7 24 0t24 0`).join(''), 'none', K.o(3, 'opacity=".7"', '#d6f6f4'))); }
    /** Un château : sa tour (le mur), son pont, sa chaîne. Le triangle va du pied du mur au bout du pont. */
    function chateau([m, p, u, x, y, q], i) { const [R, A, B] = pts([m, p, u, x, y, q]), L = 114, X = (v) => x - q * v, T = i % 2 ? c('tour2') : c('tour'), h = m * u + 26; let g = '';
      g += F(`M${x} ${y + 40}V${y - h}h${q * 7}v-24h${-q * 29}v13h${-q * 20}v-13h${-q * 30}v13h${-q * 20}v-13h${-q * 29}v24h${q * 7}V${y + 40}Z`, T, i % 2 ? '#cccccc' : '#dddddd');
      g += C(K.p(`M${X(40)} ${y - 10}h${-q * 18}M${X(70)} ${y + 16}h${-q * 18}M${X(76)} ${y - h + 18}h${-q * 16}`, 'none', K.o(3.4, 'opacity=".35"', '#ffffff')));
      { const f = nb ? '#111' : c('creme'), h0 = y - m * u, a = X(15); g += K.p(`M${a} ${h0 + 3}V${y - 3}M${a - 8} ${h0 + 14}L${a} ${h0 + 2}L${a + 8} ${h0 + 14}M${a - 8} ${y - 14}L${a} ${y - 2}L${a + 8} ${y - 14}`, 'none', K.o(4, '', f)) + K.t(X(66), y - m * u / 2 + 2, m + ' m', 36, { w: 700, f }); }
      g += F(`M${x} ${y}H${B[0] + q * 14}V${y + 42}H${x}Z`, c('bois')) + cote(x, B[0], y + 23, p + ' m');
      g += code(K, A, R, B, 27, { e: 5, f: nb ? '#111' : c('creme') });
      // La chaîne : des maillons le long de l'hypoténuse.
      const l = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.round(l / 21), a = Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI; for (let k = 0; k < n; k++) { const P = mil(A, B, (k + .5) / n); g += K.g(...P, k % 2 ? K.p('M-11 0H11', 'none', K.o(6)) : K.r(-13, -6, 26, 12, nb ? '#fff' : c('acier'), 6, K.o(3.4)), 1, a); }
      return g + [A, B].map(P => K.ro(...P, 8, nb ? '#fff' : c('or'), K.o(4))).join('') + pastille(K, ...mil(A, B), i + 1, 28, { f: c('or'), z: 42, dy: 5 }) + dit(K, ...mil(A, B).map((v, k) => v + (k ? -52 : q * 34)), hypotenuse(m, p) + ' m', 40); }
    /** La cote du pont : du pied du mur jusqu'au point d'attache, le nombre au milieu. */
    function cote(a, b, y, t) { const f = nb ? '#111' : c('creme'), q = Math.sign(b - a), m = (a + b) / 2, h = 45; return K.p(`M${a + q * 5} ${y}H${m - q * h}M${m + q * h} ${y}H${b}M${a + q * 16} ${y - 8}L${a + q * 5} ${y}L${a + q * 16} ${y + 8}M${b - q * 11} ${y - 8}L${b} ${y}L${b - q * 11} ${y + 8}`, 'none', K.o(3.8, '', f)) + K.t(m, y + 2, t, 36, { w: 700, f }); }
    /** Une chaîne de l'atelier : deux maillons, une plaque, sa longueur et sa lettre. */
    function chaine(x, y, n, l, i) { const M = (Y, k) => k ? K.p(`M${x + 62} ${Y - 9}V${Y + 9}`, 'none', K.o(6, '', nb ? '#111' : c('acier'))) : K.r(x + 55, Y - 13, 14, 26, 'none', 7, K.o(4.4, '', nb ? '#111' : c('acier'))); let g = M(y + 8, 0) + M(y + 27, 1) + M(y + 44, 0);
      g += F(`M${x} ${y + 56}H${x + 124}V${y + 124}Q${x + 124} ${y + 146} ${x + 62} ${y + 158}Q${x} ${y + 146} ${x} ${y + 124}Z`, c('creme')) + K.t(x + 62, y + 80, n + ' m', 38, { w: 700 }) + K.t(x + 62, y + 126, l, 50, { w: 700 });
      return g + (i >= 0 ? K.corr(K.ro(x + 62, y + 121, 29, 'none', K.o(6, '', K.nb ? '#555' : K.ROUGE)) + pastille(K, x + 118, y + 60, i + 1, 23, { f: K.ROUGE, t: '#ffffff', z: 36, dy: 4 })) : ''); }
    /** Le tatou : il est né avec sa carapace, il a juste ajouté un casque. */
    function tatou(x, y) { const P = c('tatou'), P2 = c('tatou2'), A = c('acier'); let g = '';
      g += F(`M${x + 84} ${y - 2}C${x + 122} ${y + 4} ${x + 138} ${y - 22} ${x + 134} ${y - 66}C${x + 120} ${y - 40} ${x + 104} ${y - 36} ${x + 84} ${y - 44}Z`, P2) + D(`M${x + 104} ${y - 38}l4 38M${x + 120} ${y - 44}l9 30`, 3.6);
      g += [-1, 1].map(q => F(`M${x + q * 40 - 24} ${y - 26}H${x + q * 40 + 24}V${y + 4}Q${x + q * 40 + 24} ${y + 14} ${x + q * 40 + 14} ${y + 14}H${x + q * 40 - 26}Q${x + q * 40 - 36} ${y - 2} ${x + q * 40 - 24} ${y - 10}Z`, A)).join('');
      // La carapace, en grand dôme derrière lui, et ses bandes.
      const dome = (r) => `M${x - r} ${y - 20}V${y - 130}A${r} ${r * 1.04} 0 0 1 ${x + r} ${y - 130}V${y - 20}`; g += F(dome(112) + 'Z', P2) + F(dome(92) + 'Z', P, '#ffffff') + F(dome(72) + 'Z', P2);
      g += [-1, 1].map(q => F(`M${x + q * 30} ${y - 214}C${x + q * 34} ${y - 262} ${x + q * 58} ${y - 284} ${x + q * 72} ${y - 282}C${x + q * 82} ${y - 262} ${x + q * 74} ${y - 226} ${x + q * 52} ${y - 204}Z`, P) + F(`M${x + q * 46} ${y - 220}C${x + q * 50} ${y - 248} ${x + q * 60} ${y - 262} ${x + q * 67} ${y - 264}C${x + q * 70} ${y - 248} ${x + q * 64} ${y - 230} ${x + q * 54} ${y - 216}Z`, c('milieu'), '#cccccc', 3)).join('');
      g += F(`M${x - 50} ${y - 210}C${x - 50} ${y - 252} ${x - 26} ${y - 268} ${x} ${y - 268}S${x + 50} ${y - 252} ${x + 50} ${y - 210}Z`, A) + F(`M${x - 4} ${y - 266}C${x - 12} ${y - 296} ${x + 18} ${y - 308} ${x + 44} ${y - 294}C${x + 28} ${y - 290} ${x + 20} ${y - 278} ${x + 10} ${y - 266}Z`, c('milieu'), '#cccccc');
      g += F(`M${x - 50} ${y - 210}H${x + 50}C${x + 48} ${y - 178} ${x + 24} ${y - 168} ${x + 17} ${y - 134}C${x + 14} ${y - 114} ${x - 14} ${y - 114} ${x - 17} ${y - 134}C${x - 24} ${y - 168} ${x - 48} ${y - 178} ${x - 50} ${y - 210}Z`, P) + F(`M${x - 56} ${y - 222}H${x + 56}V${y - 205}H${x - 56}Z`, A) + oeil(x - 23, y - 190, 11, -.8, .3) + oeil(x + 23, y - 190, 11, -.8, .3) + D(`M${x - 13} ${y - 156}q13 7 26 0`, 3.4);
      // Le bouclier, et sa devise.
      g += F(`M${x - 96} ${y - 142}Q${x} ${y - 122} ${x + 96} ${y - 142}V${y - 70}Q${x + 92} ${y - 14} ${x} ${y + 8}Q${x - 92} ${y - 14} ${x - 96} ${y - 70}Z`, c('or'), '#ffffff', 5) + K.t(x, y - 100, carres('3² + 4²', 44), 44, { w: 700 }) + K.t(x, y - 50, carres('= 5²', 44), 44, { w: 700 });
      return g + K.ov(x, y - 133, 13, 9, E, RIEN) + [-1, 1].map(q => Fv(x + q * 98, y - 92, 16, 20, A)).join(''); } },
  etapes: ['Pont 1 : 6² + 8² = 36 + 64 = 100, et 10² = 100, donc 10 m (S). Pont 2 : 12² + 9² = 144 + 81 = 225, donc 15 m (A). Pont 3 : 5² + 12² = 25 + 144 = 169, donc 13 m (U).', 'Les ponts 4 et 5 agrandissent 3, 4, 5. En multipliant par 4, on trouve 12, 16 et 20, donc 20 m (G). En multipliant par 10, on trouve 30, 40 et 50, donc 50 m (E). Le mot est SAUGE.'] };

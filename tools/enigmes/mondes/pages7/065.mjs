// FAUSSE MONNAIE — huit pièces déterrées, une égalité sur chacune. Le faussaire a bien fait les choses : toutes sont vraies pour x = 2. Une vraie pièce, c'est une égalité vraie pour TOUS les nombres : on développe, on réduit ; pour les autres, un contre-exemple suffit.
// Le piège du chapitre : « j'ai essayé, ça marche, donc c'est toujours vrai ».
// Unicité : verifier() exige que chaque égalité soit vraie pour x = 2, puis compare les coefficients des deux membres. Parmi les 255 choix possibles dans les huit lettres, aucun autre ne donne un mot de cinq lettres.
import { RIEN, crayon, ex, exige, pareil, pench, semis, signes, suite, titre, vaut } from '../outils-7-07.mjs';
const PIECES = [['5x − x', '4x', 'V'], ['x²', '2x', 'E'], ['3(x + 4)', '3x + 12', 'I'], ['x × 3x', '3x²', 'S'], ['x + 4', '3x', 'P'], ['−2(x − 1)', '−2x + 2', 'O'], ['x² + 4', '4x', 'U'], ['x + x + x', '3x', 'N']];
const vraie = ([a, b]) => pareil(a, b);
export default { nom: 'Fausse monnaie', reponse: 'VISON', dur: 2, maths: ['égalité toujours vraie, contre-exemple'], mecanisme: 'des pièces vraies pour tous les x', monde: 'un pré coupé en deux, huit pièces dans la terre et un kiwi au casque avec son détecteur', source: '4e, chapitre 7',
  police: 'poppins', polices: ['ultra'], C: { encre: '#2b1a12', ciel: '#bfe6ea', herbe: '#7fb241', terre: '#8a5230', terre2: '#6f3f25', argile: '#b9673a', or: '#ffcf45', or2: '#eda41e', creme: '#fff6dc', kiwi: '#a9714a', corr: '#c4003c' },
  NB: { ciel: '#ffffff', herbe: '#ffffff', terre: '#ffffff', terre2: '#ffffff', argile: '#ffffff', or: '#ffffff', or2: '#dddddd', creme: '#ffffff', kiwi: '#ffffff' },
  consigne: 'Pour <i>x</i> = 2, toutes ces égalités sont vraies. Mais une vraie pièce porte une égalité vraie pour TOUS les nombres\u00a0<i>x</i>. Écris, dans l’ordre, les lettres des vraies pièces.',
  pouce: 'Développe, réduis… ou cherche un x qui casse l’égalité : essaie 0, 1 ou 10.',
  verifier: () => { exige(PIECES.every(([a, b]) => vaut(a, { x: 2 }) === vaut(b, { x: 2 })), 'une égalité ne marche pas pour 2'); exige(PIECES.filter(p => !vraie(p)).length === 3, 'trois fausses'); return PIECES.filter(vraie).map(p => p[2]).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, cr = crayon(K, 4), { F, Fq, Fr, D, C, O } = cr;
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#9fd8e6'], [.34, '#fdf0cf']]));
    s += C([[160, 420, 1.1], [560, 380, .8]].map(([x, y, k]) => K.g(x, y, K.p('M-90 14C-90 -14 -54 -16 -46 -8C-38 -38 10 -38 18 -12C34 -26 72 -16 72 14Z', '#ffffff', `${RIEN} opacity=".7"`), k)).join(''));
    s += titre(K, 64, 104, 'Fausse monnaie', 78, { F: 'ultra', a: 'start', f: c('or'), bord: '#2b1a12', be: 14, ombre: '#2b1a12', dx: 5, dy: 6 });
    s += Fr(926, 100, 42, c('creme')) + K.t(926, 103, K.n, 48, { w: 800 }) + K.consigne(66, 162, 918, 262, { z: 42, w: 600, lh: 1.2 });
    // ── La terre, en coupe. ──
    s += F('M-40 566Q200 536 470 560T1090 548V1640H-40Z', c('terre'), '#ffffff', 5) + O('M-40 566Q200 536 470 560T1090 548V600Q760 628 480 606T-40 616Z', '#5d3420') + O('M-40 800Q300 760 620 806T1090 780V1000Q800 1030 480 990T-40 1010Z', '#a35f36') + O('M-40 1010Q240 970 480 990T1090 1000V1640H-40Z', '#6f3f25') + O('M-40 1200Q300 1170 620 1206T1090 1190V1640H-40Z', '#4b2917');
    s += F(`M-40 548${suite(38, i => `L${-26 + i * 30} ${556 - 14 * Math.sin((i * 30) / 170) - 24 - (i * 7) % 9}L${-10 + i * 30} ${566 - 14 * Math.sin((i * 30) / 170)}`).join('')}V590Q760 606 480 584T-40 594Z`, c('herbe'), '#ffffff', 4);
    s += C(semis(46, 0, 640, 1050, 640, 60, 7).map(([x, y, q]) => K.ov(x, y, 5 + q * 11, 4 + q * 7, q > .5 ? '#3f2212' : '#c98a55', `${RIEN} opacity=".55"`)).join(''));
    s += K.g(66, 912, ver(K, cr)) + K.g(980, 890, ver(K, cr), .8, -70);
    // ── Les huit pièces, toutes pareilles. ──
    const P = [[186, 736], [525, 736], [864, 736], [356, 934], [694, 934], [186, 1132], [525, 1132], [864, 1132]];
    s += PIECES.map(([a, b, l], i) => { const [x, y] = P[i], v = vraie(PIECES[i]), t = nb ? '#111' : '#2b1a12'; return Fr(x, y, 118, c('or2'), '#ffffff', 4.6) + suite(40, k => { const q = k * Math.PI / 20, u = Math.cos(q), w = Math.sin(q); return `M${(x + u * 116).toFixed(1)} ${(y + w * 116).toFixed(1)}L${(x + u * 107).toFixed(1)} ${(y + w * 107).toFixed(1)}`; }).join('').replace(/^(.*)$/, `<path d="$1" stroke="${nb ? '#777' : '#a96a0c'}" stroke-width="3"/>`) + K.ro(x, y, 104, nb ? '#fff' : c('or'), K.o(3.4)) + ex(K, x, y - 32, a, 42, { w: 700, f: t }) + ex(K, x, y + 17, '= ' + b, 42, { w: 700, f: t }) + Fr(x, y + 85, 30, '#ffffff', '#ffffff', 4) + K.t(x, y + 87, l, 42, { w: 800 }) + K.corr(v ? K.ro(x, y, 121, 'none', K.o(13, '', '#ffffff')) + K.ro(x, y, 121, 'none', K.o(7, '', K.ROUGE)) : D(`M${x - 88} ${y + 52}L${x + 88} ${y - 66}`, 13, '#ffffff', '#ffffff') + K.p(`M${x - 88} ${y + 52}L${x + 88} ${y - 66}`, 'none', K.o(6, '', K.ROUGE))) + Fr(x - 82, y - 86, 27, nb ? '#ffffff' : '#2b1a12', '#ffffff', 4) + K.t(x - 82, y - 84, i + 1, 38, { w: 800, f: nb ? '#111' : '#fff6dc' }); }).join('');
    s += K.g(846, 556, kiwi(K, cr));
    // ── Les cases, au fond du trou. ──
    s += K.cases(1330, { cote: 118, jeu: 30, x: 470, rx: 12, z: 90, dessin: (x, y, k) => K.r(x, y, k, k, '#ffffff', 12, K.o(4.6)) });
    s += signes(K, 896, 1350, 40, (p) => K.ov(0, 0, 25, 15, p ? (nb ? '#111' : c('or')) : nb ? '#ffffff' : '#4b2917', K.o(4, '', nb ? '#111' : '#ffcf45')), true); void Fq;
    return s + K.pied({ w: 600, z: 19, f: nb ? '#111' : '#fff6dc' }); },
  etapes: ['Vraies pour tous les x, on le prouve : 5x − x = 4x ; 3(x + 4) = 3x + 12 ; x × 3x = 3x² ; −2(x − 1) = −2x + 2 ; x + x + x = 3x.', 'Fausses, un contre-exemple suffit. Pour x = 1, x² vaut 1 et 2x vaut 2 ; x + 4 vaut 5 et 3x vaut 3 ; x² + 4 vaut 5 et 4x vaut 4.', 'Marcher pour x = 2 ne prouvait rien. Les vraies pièces donnent VISON.'].map(pench) };
/** Un ver de terre qui passe la tête. */
function ver(K, { D }) { const f = '#f2a0a0'; return D('M-30 26C-34 0 -8 -4 -4 12C0 28 26 24 24 0', 22) + D('M-30 26C-34 0 -8 -4 -4 12C0 28 26 24 24 0', 14, f, '#ffffff') + K.ro(20, -2, 2.8, K.encre, RIEN) + K.ro(29, -2, 2.8, K.encre, RIEN); }
/** Un kiwi (l'oiseau) coiffé d'un casque, détecteur en main ; ses pieds en (0, 0), haut de 180. */
function kiwi(K, { F, Fr, D }) { const nb = K.nb, c = K.c, p = c('kiwi');
  let s = D('M18 -44L30 -4M52 -46L62 -4', 13) + D('M18 -44L30 -4M52 -46L62 -4', 6, '#f0b06a', '#ffffff') + D('M30 -4L8 0M30 -4L20 8M30 -4L46 4M62 -4L40 -2M62 -4L54 9M62 -4L80 4', 7, '#8a5a34');
  s += F('M-32 -84C-26 -140 40 -156 84 -128C122 -104 116 -44 74 -36C30 -28 -34 -36 -32 -84Z', p) + D('M10 -112l-6 16M34 -120l-6 16M58 -118l-6 16M82 -106l-6 16M4 -78l-6 16M28 -86l-6 16M54 -86l-6 16M80 -78l-6 16M24 -56l-6 12M52 -56l-6 12', 4, '#7a4a2c', '#888888');
  s += F('M-70 -132C-72 -164 -36 -178 -14 -160C6 -142 -6 -104 -30 -92C-52 -94 -68 -108 -70 -132Z', p) + F('M-66 -146C-104 -138 -138 -116 -160 -84C-130 -106 -98 -118 -64 -122Z', '#ffe3b0') + K.ro(-46, -142, 10, '#ffffff', K.o(3)) + K.ro(-49, -141, 5, K.encre, RIEN);
  s += D('M-58 -166C-40 -192 -2 -184 -4 -146', 9) + Fr(-14, -138, 17, nb ? '#dddddd' : '#e2483c', '#dddddd') + K.ro(-14, -138, 7, nb ? '#111' : '#7d1d16', RIEN);
  s += D('M2 -72C-40 -70 -84 -74 -118 -86', 13) + D('M2 -72C-40 -70 -84 -74 -118 -86', 5, '#c98f63', '#ffffff') + D('M-96 -104L-250 -14', 12) + D('M-96 -104L-250 -14', 5, '#dfe6ea', '#ffffff') + F('M-126 -100L-104 -112L-92 -92L-114 -80Z', nb ? '#dddddd' : '#e2483c', '#dddddd') + K.ov(-262, -8, 56, 14, nb ? '#dddddd' : '#e2483c', K.o(4)) + K.ov(-262, -10, 26, 5, '#ffffff', K.o(3));
  return s + D('M-338 -34Q-352 -14 -338 6M-360 -46Q-380 -14 -360 18M-186 6Q-176 -8 -186 -28', 4.4, '#e2483c', '#555555'); }

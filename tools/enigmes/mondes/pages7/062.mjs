// LE FACTEUR D'ORGUES — le facteur commun est sorti de la parenthèse : quel nombre ? On le cherche sur les boutons de l'orgue. Un « facteur d'orgues » est l'artisan qui les fabrique : le jeu de mots est pour les élèves.
// Les pièges : prendre le nombre tout seul (12), ne diviser qu'un des deux termes, oublier le signe de −3x (3 est aussi sur un bouton).
// Unicité : verifier() essaie les douze boutons dans chaque égalité et exige qu'un seul la rende vraie pour tous les x. Les suites d'erreurs (deux ou trois par ligne) ont été passées au dictionnaire : aucun mot.
import { RIEN, cerne, crayon, m, pareil, pench, seul, signes, suite, titre } from '../outils-7-07.mjs'; import { nb as dit } from '../maths.mjs';
const LIGNES = [['6x + 12', '(x + 2)'], ['14x + 35', '(2x + 5)'], ['−3x + 12', '(x − 4)'], ['8x − 24', '(x − 3)'], ['10x − 4', '(5x − 2)'], ['9x + 9', '(x + 1)']];
const BOUTONS = [[3, 'A'], [7, 'U'], [12, 'E'], [8, 'S'], [1, 'T'], [4, 'C'], [2, 'I'], [-3, 'R'], [9, 'N'], [5, 'L'], [6, 'O'], [-8, 'M']];
const bouton = ([a, b]) => seul(BOUTONS, ([v]) => pareil(a, `(${dit(v)})${b}`), a);
export default { nom: 'Le facteur d’orgues', reponse: 'OURSIN', dur: 1, maths: ['factoriser : trouver le facteur commun'], mecanisme: 'le nombre sorti de la parenthèse, sur un bouton', monde: 'une tribune d’orgue baroque, un ornithorynque qui souffle dans un tuyau et une souris mal logée', source: '4e, chapitre 7',
  police: 'fraunces', polices: ['cinzel-decorative'], C: { encre: '#2a1020', nuit: '#5d1733', bois: '#a5532a', bois2: '#7c3718', or: '#f2b844', ivoire: '#fff7e2', etain: '#cfd8dc', bec: '#f28f3b', poil: '#4aa39c', corr: '#c8102e' },
  NB: { nuit: '#ffffff', bois: '#ffffff', bois2: '#dddddd', or: '#ffffff', ivoire: '#ffffff', etain: '#ffffff', bec: '#dddddd', poil: '#ffffff' },
  consigne: 'Quel nombre faut-il devant chaque parenthèse ? Trouve-le sur un bouton de l’orgue, puis écris sa lettre sur la touche.',
  pouce: '6x, c’est « combien » fois x ? Vérifie avec l’autre terme : 12, c’est « combien » fois 2 ?',
  verifier: () => LIGNES.map(l => bouton(l)[1]).join(''),
  feuille(K) { const nb = K.nb, c = K.c, cr = crayon(K, 4), { F, Fq, Fr, D, C, O } = cr, BL = nb ? '#111' : c('ivoire');
    let s = K.fond(nb ? '#fff' : K.degrade('nuit', [[0, '#7a2143'], [.45, '#4a1029'], [1, '#33091c']]));
    s += C(suite(7, i => K.p(`M${i * 175} -40V700`, 'none', 'stroke="#ffffff" stroke-width="60" opacity=".035"')).join(''));
    // ── Le titre, la consigne. ──
    s += titre(K, 66, 104, 'Le facteur d’orgues', 71, { F: 'cinzel-decorative', w: 900, a: 'start', f: c('or'), ombre: '#1d0510', dx: 4, dy: 5, be: 2 });
    s += K.consigne(66, 160, 918, 150, { z: 42, w: 500, lh: 1.14, f: BL });
    // ── Les tuyaux, de part et d'autre du facteur. ──
    const tuyau = (x, h, w = 58) => { const y = 640, f = nb ? '#ffffff' : K.degrade('etain', [[0, '#8fa0a8'], [.3, '#f3f8f9'], [.62, '#c3ced3'], [1, '#75868f']], 0); return K.p(`M${x - w / 2} ${y - h}Q${x} ${y - h - 13} ${x + w / 2} ${y - h}V${y - 62}L${x + 10} ${y}H${x - 10}L${x - w / 2} ${y - 62}Z`, f, K.o(4)) + D(`M${x - w / 2} ${y - 62}Q${x} ${y - 50} ${x + w / 2} ${y - 62}`, 3) + K.p(`M${x - 14} ${y - 68}V${y - 88}Q${x} ${y - 118} ${x + 14} ${y - 88}V${y - 68}Z`, nb ? '#111' : '#33202a', K.o(3)) + (nb ? '' : K.p(`M${x - w / 2 + 11} ${y - h + 12}V${y - 126}`, 'none', 'stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity=".75"')); };
    const H = [300, 268, 232, 198, 168]; s += H.map((h, i) => tuyau(96 + i * 65, h) + tuyau(954 - i * 65, h)).join('');
    s += [[64, 516, 1], [986, 516, -1]].map(([x, y, k]) => K.g(x, y, F('M-12 0C40 -14 90 6 130 2C190 -4 250 14 296 30L296 50C240 34 190 20 130 26C80 30 40 14 -12 24Z', c('or')), 1, 0, k)).join('');
    s += K.g(824, 402, souris(K, cr), .94) + K.g(520, 640, facteur(K, cr), .98);
    // ── La console : la partition entre deux rangées de boutons. ──
    s += Fq(26, 636, 998, 34, c('or'), 6) + Fq(40, 670, 970, 620, c('bois'), 0) + C(suite(9, i => K.p(`M40 ${712 + i * 64}Q${300 + i * 40} ${690 + i * 66} 1010 ${718 + i * 62}`, 'none', `stroke="${c('bois2')}" stroke-width="5" opacity=".5"`)).join(''));
    s += Fq(236, 694, 580, 572, c('ivoire'), 4) + O('M238 1264H814V1252H238Z', '#ecd9b0');
    LIGNES.forEach(([a, b], i) => { const y = 746 + i * 93, v = bouton([a, b])[0]; if (i) s += D(`M260 ${y - 46.5}H792`, 2.4, '#d9bf8c', '#999999', 'stroke-dasharray="2 9"');
      s += Fr(274, y, 25, c('or'), '#ffffff', 3.8) + K.t(274, y + 1, i + 1, 38, { w: 800 }) + K.t(526, y, m(a) + ' =', 43, { w: 600, a: 'end' }) + K.r(540, y - 33, 78, 66, '#ffffff', 8, K.o(4)) + K.t(630, y, m(b), 43, { w: 600, a: 'start' }) + K.corr(K.t(579, y + 1, dit(v), 44, { w: 800, f: K.ROUGE })); });
    s += BOUTONS.map(([v, l], i) => { const g = i % 2, x = g ? 870 : 91, y = 746 + (i >> 1) * 93, bon = LIGNES.findIndex(q => bouton(q)[1] === l); return Fr(x, y, 41, c('or'), '#ffffff', 4) + Fr(x, y, 32, c('ivoire'), '#ffffff', 3) + K.t(x, y + 1, dit(v), 40, { w: 800 }) + Fq(x + 47, y - 26, 52, 52, nb ? '#ffffff' : '#3a0d20', 9, '#ffffff', 3.6) + K.t(x + 73, y + 1, l, 40, { w: 800, f: nb ? '#111' : '#fff7e2' }) + (bon < 0 ? '' : cerne(K, `M${x + 41} ${y}A41 41 0 1 1 ${x + 41} ${y - .1}Z`, 6)); }).join('');
    // ── Le clavier : les touches blanches sont les cases. ──
    s += Fq(26, 1282, 998, 212, nb ? '#ffffff' : '#33091c', 8);
    s += K.cases(1376, { cote: 112, jeu: 14, x: 525, z: 84, dessin: (x, y, k) => K.r(x - 7, 1290, k + 14, y - 1290 + k + 6, c('ivoire'), 6, K.o(4.4)) });
    s += suite(6, i => K.t(525 - 315 + i * 126, 1344, i + 1, 44, { w: 800 })).join('') + suite(5, i => Fq(525 - 252 + i * 126 - 24, 1290, 48, 82, nb ? '#ffffff' : '#1c0610', 5, '#cccccc', 4)).join('');
    s += Fr(101, 1346, 36, c('or')) + K.t(101, 1348, K.n, 44, { w: 800 }) + signes(K, 962, 1330, 46, (p) => K.ro(-7, 10, 9, p ? c('or') : 'none', K.o(3.4, '', nb ? '#111' : '#f2b844')).replace(/fill="#ffffff"/, `fill="${p ? '#111' : '#fff'}"`) + K.p('M2 9V-18Q14 -14 13 -2', 'none', K.o(3.4, '', nb ? '#111' : '#f2b844')), true);
    s += O('M-40 1498H1090V1640H-40Z', '#33091c');
    return s + K.pied({ w: 600, z: 19, f: BL }); },
  etapes: ['Le nombre sorti multiplie les deux termes de la parenthèse. On le trouve avec le premier terme, on vérifie avec le second.', '6x = 6 × x et 12 = 6 × 2, donc 6 (O). 14x = 7 × 2x et 35 = 7 × 5, donc 7 (U). −3x = −3 × x et 12 = −3 × (−4), donc −3 (R).', 'De même, 8 pour 8x − 24 (S), 2 pour 10x − 4 (I), 9 pour 9x + 9 (N). Le mot est OURSIN.'].map(pench) };
/** L'ornithorynque : tablier de cuir, joues gonflées, il souffle dans un petit tuyau ; ses pieds en (0, 0), haut de 300. */
function facteur(K, { F, Fr, Fv, D, T, O }) { const c = K.c, nb = K.nb, p = c('poil'), b = c('bec');
  let s = F('M58 -40C110 -60 146 -40 150 -14C150 2 100 4 60 -6Z', '#2f7d78', '#dddddd') + D('M84 -46L104 -4M112 -50L130 -4M72 -20L146 -28', 3, '#17504d', '#777777');
  s += F('M-66 -4C-86 -80 -70 -170 -10 -176C52 -178 84 -90 68 -4Z', p) + F('M-46 -4C-58 -60 -50 -110 -8 -112C40 -112 54 -58 46 -4Z', nb ? '#ffffff' : '#a9dfd4') + F('M-52 -96L44 -102L58 -14H-62Z', c('bois2'), '#eeeeee') + D('M-52 -96C-40 -130 -30 -146 -24 -160M44 -102C40 -130 34 -146 26 -160', 6, '#4e2d1b') + F('M-28 -66H22V-32H-28Z', c('bois'), '#ffffff', 3.4) + D('M-12 -66V-92M6 -66V-98', 6, '#cfd8dc', '#555555');
  s += Fv(-40, -2, 34, 11, b, '#dddddd') + Fv(40, -2, 34, 11, b, '#dddddd');
  s += F('M-58 -208C-58 -256 -26 -280 8 -280C46 -280 70 -248 68 -210C66 -172 38 -156 4 -156C-32 -156 -58 -172 -58 -208Z', p) + F('M-24 -216C-60 -232 -118 -230 -126 -212C-130 -196 -70 -184 -28 -188C-14 -194 -12 -208 -24 -216Z', b, '#dddddd') + D('M-122 -208C-90 -206 -56 -204 -30 -204', 3.2) + K.ro(20, -196, 22, nb ? '#e4e4e4' : '#7cc7bd', RIEN);
  s += K.ro(-8, -240, 15, '#ffffff', K.o(3.4)) + K.ro(-13, -238, 7, K.encre, RIEN) + K.ro(30, -242, 15, '#ffffff', K.o(3.4)) + K.ro(25, -240, 7, K.encre, RIEN) + D('M-24 -264Q-12 -270 2 -264M22 -266Q36 -272 48 -264', 5);
  s += K.g(-150, -196, F('M-36 -14L-150 -20V20L-36 14L26 6V-6Z', c('etain'), '#ffffff') + K.p('M-52 -10V-2Q-76 6 -84 -8Z', nb ? '#111' : '#33202a', K.o(2.6)), 1, 4);
  s += T('M44 -138C70 -104 20 -104 -70 -148C-92 -160 -108 -170 -122 -178', 20, p) + Fr(-124, -180, 15, p) + O('', '');
  return s + [[-262, -262, 1], [-300, -226, .8]].map(([x, y, k]) => K.g(x, y, K.ro(-8, 14, 10, K.nb ? '#111' : c('or'), RIEN) + K.p('M1 13V-22Q18 -16 16 0', 'none', K.o(5, '', K.nb ? '#111' : c('or'))), k, 8)).join(''); }
/** Une souris qui sort du haut d'un tuyau, réveillée. */
function souris(K, { F, Fr, D }) { const g = '#b9b4c4'; return Fr(-24, -48, 17, '#f3b9b4') + Fr(24, -48, 17, '#f3b9b4') + F('M-30 0C-38 -46 -18 -56 0 -56S38 -46 30 0Z', g) + K.ro(-11, -30, 8, '#ffffff', K.o(3)) + K.ro(11, -30, 8, '#ffffff', K.o(3)) + K.ro(-11, -30, 3.4, K.encre, RIEN) + K.ro(11, -30, 3.4, K.encre, RIEN) + K.ro(0, -17, 4.4, K.nb ? '#111' : '#e0546c', RIEN) + D('M-8 -16L-30 -20M-8 -13L-28 -10M8 -16L30 -20M8 -13L28 -10', 2.4) + Fr(-18, 2, 8, '#f3b9b4', '#ffffff', 3) + Fr(18, 2, 8, '#f3b9b4', '#ffffff', 3); }

// LA CASCADE — six équations qui se suivent comme l'eau : la solution de la première (x) sert dans la deuxième, qui donne y, qui sert dans la troisième… Chaque nombre trouvé est écrit sur un seau de la roue, avec une lettre.
// Les pièges, tous sur la roue : l'opération affichée au lieu de l'inverse (21 − 3 = 18, 21 × 3 = 63, 12 + 7 = 19, 45 − 5 = 40, 9 − 6 = 3, 23 + 15 = 38). Une erreur se voit au pas suivant : la division ne tombe plus juste, ou le nombre n'est pas sur la roue.
// Unicité : verifier() résout les équations ÉCRITES l'une après l'autre, exige une seule solution à chacune et un seul seau à ce nombre. Aucun mélange avec les fausses lettres ne donne un autre mot (essayé sur le dictionnaire).
import { RIEN, alea, casesA, ex, lit, pinceau, seme, seule, suite } from '../outils-5-08.mjs';
const PAS = [['x', '3x = 21'], ['y', 'x + y = 12'], ['z', 'y × z = 45'], ['t', 't − z = 6'], ['u', 't + u = 23'], ['v', 'u × v = 48']];
const ROUE = [[9, 'U'], [40, 'S'], [7, 'T'], [38, 'L'], [15, 'I'], [3, 'N'], [6, 'E'], [18, 'A'], [5, 'R'], [63, 'C'], [8, 'T'], [19, 'O']];
const descend = () => { const v = {}; for (const [l, e] of PAS) { for (const q of e.match(/[a-z]/g)) if (q !== l && !(q in v)) throw new Error('inconnue trop tôt : ' + q); v[l] = seule(e, l, v); } return PAS.map(([l]) => v[l]); };
export default { nom: 'La cascade', reponse: 'TRUITE', dur: 2, maths: ['résoudre ax = c et x + b = c', 'remplacer une lettre par sa valeur'], mecanisme: 'une solution coule dans la suivante', monde: 'un moulin à eau au printemps, sa grande roue et son meunier-grenouille', source: '5e, chapitre 8',
  police: 'quicksand', polices: ['spicy-rice'], C: { encre: '#1e3b33', pre: '#d5e58b', eau: '#86d6e8', eau2: '#3fa9c9', bois: '#c88a4e', bois2: '#8f5a2f', mur: '#fff3da', tuile: '#e0633f', creme: '#fffbee', corr: '#b5124e' },
  NB: { pre: '#ffffff', eau: '#ffffff', eau2: '#dddddd', bois: '#e6e6e6', bois2: '#bbbbbb', mur: '#ffffff', tuile: '#ffffff', creme: '#ffffff' },
  consigne: 'Chaque solution coule dans l’équation suivante. Descends la cascade, trouve les six nombres sur la roue et écris leurs lettres.',
  pouce: 'Dès que tu connais x, écris sa valeur à sa place dans la deuxième équation.',
  verifier: () => descend().map(n => lit(ROUE, n)).join(''),
  feuille(K) { const { nb, c, n1 } = K, E = K.encre, P = pinceau(K, 4), T = 'spicy-rice', q = alea(77), V = descend();
    // ── Le ciel du matin, les collines, le pré.
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#bfe9ee'], [.24, '#fdf6d8'], [.4, '#f3f3bf']]));
    s += P.C(K.p('M-40 470Q200 330 470 440T1090 380V900H-40Z', '#b9d67c', RIEN)) + P.A('M-40 560Q260 470 560 560T1090 520V1640H-40Z', c('pre'), '#ffffff') + P.C(seme(46, -10, 620, 1070, 560, 70, 3).map(([x, y]) => K.p(`M${n1(x)} ${n1(y)}l-5 -15M${n1(x)} ${n1(y)}v-19M${n1(x)} ${n1(y)}l6 -14`, 'none', K.o(3.4, '', '#9fbd55'))).join('') + seme(15, 0, 640, 500, 540, 90, 8).map(([x, y], i) => K.ro(x, y, 6, ['#ffffff', '#ffd34f', '#f59ab0'][i % 3], K.o(2, '', '#9fbd55'))).join(''));
    // ── Le moulin : mur blanc, colombages, toit de tuiles ; la lucarne du meunier.
    s += P.F('M560 448H1090V1210H560Z', c('mur'), '#ffffff', 5) + P.C([[590, 640], [980, 700], [600, 1100], [960, 1130], [1010, 580]].map(([x, y]) => K.p(`M${x} ${y}h44v22h-44zM${x + 26} ${y + 22}h40v20h-40z`, '#ead9b4', RIEN)).join(''));
    s += P.F('M568 604H1090V628H568ZM568 456H592V604H568ZM1000 456H1024V604H1000Z', c('bois2'), '#e2e2e2', 4) + P.T('M604 590L700 474M1012 590L940 510', 14, c('bois2'), '#e2e2e2', 4) + P.F('M568 456H592V1210H568Z', c('bois2'), '#e2e2e2', 4);
    s += P.F('M520 456L640 330H1090V456Z', c('tuile'), '#ffffff', 5) + K.p(suite(4, r => suite(16, i => `M${n1(620 - r * 28 + i * 42)} ${n1(360 + r * 28)}q21 20 42 0`).join('')).join(''), 'none', K.o(3.4, '', nb ? '#aaa' : '#a83d22')).replace('<path', '<path clip-path="url(#toit)"');
    K.defs.toit = '<clipPath id="toit"><path d="M524 454L641 333H1090V454Z"/></clipPath>';
    s += K.g(846, 496, meunier(K, P), .9);
    // ── L'eau : le bassin du haut, les chutes d'une rigole à la suivante, la rivière du bas.
    const Y = suite(6, i => 392 + i * 134), X = (i) => i % 2 ? 68 : 48, chute = (i) => { const g = i % 2, x = g ? 82 : 434; return [x, Y[i] + 84, i < 5 ? Y[i + 1] + 8 : 1236]; };
    s += Y.map((y, i) => { const [x, a, b] = chute(i); return P.F(`M${x - 28} ${a - 12}C${x - 30} ${a + 20} ${x - 22} ${b - 20} ${x - 34} ${b}H${x + 34}C${x + 22} ${b - 20} ${x + 30} ${a + 20} ${x + 28} ${a - 12}Z`, c('eau'), '#ffffff', 4) + P.C(K.p(`M${x - 10} ${a}V${b - 8}M${x + 10} ${a + 8}V${b - 14}`, 'none', K.o(5, '', '#ffffff'))); }).join('');
    s += PAS.map(([l, e], i) => { const y = Y[i], x = X(i), g = i % 2; return P.F(`M${x - 8} ${y + 72}H${x + 412}L${x + 400} ${y + 96}H${x + 4}Z`, c('bois2'), '#c9c9c9', 4) + P.Fq(x, y, 404, 78, c('bois'), 8, '#f0f0f0', 4.5) + P.C(K.p(`M${x + 12} ${y + 10}H${x + 390}`, 'none', K.o(5, 'opacity=".7"', '#e9b67c'))) + P.Fq(x + 10, y + 9, 224, 60, c('creme'), 6, '#ffffff', 3.4) + ex(K, x + 122, y + 40, e, 42, { w: 700 }) + P.Fq(x + 244, y + 9, 150, 60, '#ffffff', 6, '#ffffff', 3.4) + ex(K, x + 256, y + 40, l + ' =', 42, { w: 700, a: 'start' }) + K.corr(K.t(x + 352, y + 41, V[i], 44, { w: 700, f: K.ROUGE })); }).join('');
    s += P.F('M-40 1236Q240 1218 525 1234T1090 1230V1640H-40Z', c('eau2'), '#ffffff', 5) + P.C(K.p('M-40 1262Q240 1246 525 1260T1090 1258V1640H-40Z', '#5cbdd6', RIEN) + suite(22, () => { const x = q(-20, 1000), y = q(1268, 1480), w = q(30, 90); return K.p(`M${n1(x)} ${n1(y)}q${n1(w / 4)} -8 ${n1(w / 2)} 0t${n1(w / 2)} 0`, 'none', K.o(4, 'opacity=".8"', '#a9e4ef')); }).join(''));
    // ── La roue : deux cercles de bois, douze rayons, douze seaux droits comme des seaux.
    const O = [746, 912], R = 208, roue = (r, z) => K.ro(O[0], O[1], r, 'none', K.o(z + 8)) + K.ro(O[0], O[1], r, 'none', K.o(z, '', c('bois'))), A = (i) => (-90 + i * 30) * Math.PI / 180;
    s += P.T(`M${O[0]} ${O[1]}L${O[0] - 86} 1250M${O[0]} ${O[1]}L${O[0] + 86} 1250`, 22, c('bois2'), '#dddddd', 4);
    s += suite(6, i => { const a = A(i) + Math.PI / 12, u = [Math.cos(a) * (R - 20), Math.sin(a) * (R - 20)]; return P.T(`M${n1(O[0] - u[0])} ${n1(O[1] - u[1])}L${n1(O[0] + u[0])} ${n1(O[1] + u[1])}`, 13, c('bois'), '#f0f0f0', 3.6); }).join('') + roue(R - 40, 15) + roue(R + 24, 15);
    s += ROUE.map(([n, l], i) => { const x = O[0] + R * Math.cos(A(i)), y = O[1] + R * Math.sin(A(i)), k = V.indexOf(n); return P.F(`M${n1(x - 37)} ${n1(y - 49)}H${n1(x + 37)}L${n1(x + 32)} ${n1(y + 49)}H${n1(x - 32)}Z`, c('creme'), '#ffffff', 4.2) + P.C(K.p(`M${n1(x - 36)} ${n1(y - 42)}h72`, 'none', K.o(6, '', c('bois')))) + K.t(x, y - 21, n, 40, { w: 700 }) + K.ro(x, y + 22, 23, '#ffffff', K.o(3.4)) + K.t(x, y + 24, l, 36, { w: 700 }) + (k < 0 ? '' : K.corr(K.ro(x, y + 22, 27, 'none', K.o(7, '', K.ROUGE)))); }).join('');
    s += P.Fr(...O, 66, c('bois'), '#f0f0f0', 5) + P.Fr(...O, 48, c('creme'), '#ffffff', 4.5) + K.t(O[0], O[1] + 2, K.n, 56, { w: 700 });
    // ── Le titre qui dégringole, trois gouttes, la consigne.
    s += [...'La cascade'].map((l, i) => l === ' ' ? '' : K.t([72, 122, 0, 218, 270, 330, 382, 435, 493, 554][i], 112 + [0, 0, 0, 0, 1, 3, 6, 9, 13, 18][i], l, 102, { F: T, a: 'start', f: nb ? '#fff' : c('tuile'), halo: nb ? '#111' : c('creme'), he: nb ? 10 : 14 })).join('');
    s += K.points(790, 104, { pas: 62, signe: (x, y, p) => K.p(`M${x} ${y - 34}C${x + 10} ${y - 14} ${x + 22} ${y - 4} ${x + 22} ${y + 10}A22 22 0 0 1 ${x - 22} ${y + 10}C${x - 22} ${y - 4} ${x - 10} ${y - 14} ${x} ${y - 34}Z`, p ? (nb ? '#555' : c('eau2')) : (nb ? '#fff' : c('creme')), K.o(4)) });
    s += P.F('M50 182H1000V326H50Z', c('creme'), '#ffffff', 4.5) + K.consigne(66, 180, 918, 146, { z: 43, w: 700, lh: 1.05, a: 'center', v: 'center', ls: -1 });
    // ── Les cases, sur l'eau.
    const pos = suite(6, i => [100 + i * 149, 1334]);
    return s + pos.map(([x, y]) => P.Fq(x - 8, y - 8, 122, 122, c('bois'), 12, '#ffffff', 4.2)).join('') + casesA(K, pos, { cote: 106, rx: 8, z: 80 }) + pos.map(([x, y], i) => P.Fr(x + 53, y - 26, 29, c('creme'), '#ffffff', 4) + ex(K, x + 53, y - 28, PAS[i][0], 42, { w: 700 })).join('') + K.pied({ z: 20, w: 700 }); },
  etapes: ['3x = 21, donc x = 21 : 3 = 7. Puis 7 + y = 12, donc y = 12 − 7 = 5. Puis 5 × z = 45, donc z = 9.', 't − 9 = 6 : on a enlevé 9, on les remet, t = 6 + 9 = 15. Puis 15 + u = 23, donc u = 8. Puis 8 × v = 48, donc v = 6.', 'Sur la roue, 7, 5, 9, 15, 8 et 6 donnent T, R, U, I, T, E. Qui remonte la rivière ? Une TRUITE.'] };

/** Le meunier : une grenouille à la lucarne, bonnet blanc, un sac de farine. (0, 0) : l'appui de la lucarne. */
function meunier(K, P) { const f = '#7cc152', nb = K.nb; return P.F('M-118 14V-92C-118 -176 118 -176 118 -92V14Z', '#5b3a24', '#c9c9c9', 5)
  + P.F('M-78 14C-84 -40 -44 -58 0 -58C44 -58 84 -40 78 14Z', '#ffffff') + P.F('M-30 14V-34H30V14Z', '#86d6e8', '#eeeeee', 3.6)
  + P.F('M-70 -84C-92 -120 -56 -146 -30 -124H30C56 -146 92 -120 70 -84C84 -44 40 -30 0 -30C-40 -30 -84 -44 -70 -84Z', f, '#ffffff', 4.5) + P.oeil(-46, -110, 20, .7, .6) + P.oeil(46, -110, 20, .3, .8) + P.D('M-50 -66Q0 -36 50 -66', 4.5) + P.C(K.ov(-54, -76, 11, 7, '#f59ab0', `${RIEN} opacity=".8"`) + K.ov(54, -76, 11, 7, '#f59ab0', `${RIEN} opacity=".8"`)) + K.ro(-7, -84, 2.6, K.encre, RIEN) + K.ro(7, -84, 2.6, K.encre, RIEN)
  + P.F('M-30 -122C-44 -160 -14 -180 6 -168C30 -186 56 -156 32 -122Q0 -134 -30 -122Z', '#ffffff', '#ffffff', 4) + P.F('M-130 14H130V34H-130Z', '#c88a4e', '#ffffff', 4.5)
  + [-1, 1].map(d => P.F(`M${d * 54} 16C${d * 44} -6 ${d * 66} -12 ${d * 70} 2C${d * 80} -10 ${d * 96} 0 ${d * 86} 16Z`, f, '#ffffff', 3.6)).join(''); }

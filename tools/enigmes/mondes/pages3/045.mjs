// LE HIBOU TOUT EN FORMES — le hibou est bâti de vingt-deux formes franches, posées l'une à côté de l'autre. On compte les triangles, les ronds, les carrés… puis le tableau change le nombre en lettre.
// Le piège : oublier les pattes, ou les cœurs au fond des yeux. L'unicité : verifier() compte les formes DESSINÉES, exige de deux à six de chacune, et un tableau sans doublon. Rien d'autre dans la page n'a l'une de ces cinq formes.
import { aplats, seul, versQuoi } from '../outils-3E.mjs';
const TABLEAU = [[2, 'O'], [3, 'I'], [4, 'A'], [5, 'B'], [6, 'L']], CASES = ['triangle', 'rond', 'carre', 'coeur', 'etoile'];
const HIBOU = [ // forme, x, y, taille (demi-largeur), couleur, rotation
  ['triangle', 226, 372, 82, 'ocre', -20], ['triangle', 824, 372, 82, 'ocre', 20], ['rond', 378, 552, 112, 'creme', 0], ['rond', 672, 552, 112, 'creme', 0], ['coeur', 388, 558, 62, 'brique', 0], ['coeur', 662, 558, 62, 'brique', 0], ['triangle', 525, 676, 56, 'ocre', 180],
  ['carre', 217, 738, 60, 'creme', 0], ['carre', 217, 880, 60, 'ciel', 0], ['carre', 217, 1022, 60, 'creme', 0], ['carre', 833, 738, 60, 'creme', 0], ['carre', 833, 880, 60, 'ciel', 0], ['carre', 833, 1022, 60, 'creme', 0],
  ['etoile', 525, 808, 66, 'creme', 0], ['coeur', 390, 794, 58, 'brique', 0], ['coeur', 660, 794, 58, 'brique', 0], ['etoile', 442, 912, 66, 'creme', 0], ['etoile', 608, 912, 66, 'creme', 0], ['rond', 446, 1038, 54, 'nuit', 0], ['rond', 604, 1038, 54, 'nuit', 0], ['triangle', 432, 1146, 54, 'ocre', 0], ['triangle', 618, 1146, 54, 'ocre', 0]];
const FORME = { triangle: 'M0 -92L100 84H-100Z', rond: 'M0 -100A100 100 0 1 1 -.1 -100Z', carre: 'M-100 -100H100V100H-100Z', coeur: 'M0 92C-60 50 -104 10 -102 -36C-100 -76 -68 -92 -42 -90C-20 -88 -6 -74 0 -56C6 -74 20 -88 42 -90C68 -92 100 -76 102 -36C104 10 60 50 0 92Z', etoile: 'M0 -106L30 -36L106 -32L48 16L68 90L0 48L-68 90L-48 16L-106 -32L-30 -36Z' };
export default { nom: 'Le hibou tout en formes', reponse: 'BALAI', dur: 2, maths: ['formes', 'compter jusqu’à six'], mecanisme: 'compter chaque forme, lire le tableau', monde: 'un grand tableau moderne, formes franches, bleu nuit, ocre et brique', source: 'petits 45', quoi: ['banana', 'broom', 'tiger-face'], quoiBon: 'broom',
  police: 'space-grotesk', polices: ['syncopate', 'courier-prime'], C: { encre: '#16223f', nuit: '#16223f', ocre: '#eda62f', brique: '#cf4a2c', creme: '#fbf0da', ciel: '#8fb7cc', rose: '#f0c3a8', corr: '#c4123f' }, NB: { ocre: '#ffffff', brique: '#ffffff', ciel: '#ffffff', rose: '#ffffff', nuit: '#ffffff', encre: '#111111' },
  consigne: 'Compte chaque forme. Écris sa lettre.', pouce: 'Pose le doigt sur chaque triangle en comptant : il a aussi des pattes !',
  verifier: () => { if (new Set(TABLEAU.flat()).size !== TABLEAU.length * 2) throw new Error('le tableau a un doublon'); return CASES.map(f => { const n = HIBOU.filter(h => h[0] === f).length; return seul(TABLEAU.filter(t => t[0] === n), f + ' (' + n + ')')[1]; }).join(''); },
  marque: (K, i) => K.g(0, 0, K.p(FORME[CASES[i]], K.nb ? '#fff' : K.c('ocre'), K.o(12)), .3) + K.corr(K.t(0, CASES[i] === 'triangle' ? 8 : 1, HIBOU.filter(h => h[0] === CASES[i]).length, 38, { w: 700, f: K.ROUGE })),
  feuille(K) { const nb = K.nb, c = K.c, S0 = 'syncopate', { F, R, Q, T, D, S, rien } = aplats(K, 4), N = '#16223f', CR = c('creme');
    let s = K.fond(nb ? '#fff' : CR);
    // Le tableau : de grands pans de couleur, un peu de toile, des lignes. Aucun carré, aucun rond, aucun triangle ici.
    s += nb ? '' : K.r(-30, 270, 250, 880, c('ciel'), 0, rien) + K.r(220, 270, 420, 880, c('rose'), 0, rien) + K.r(640, 270, 440, 880, '#f7d79a', 0, rien) + K.r(-30, 860, 200, 290, c('ocre'), 0, rien) + K.r(910, 270, 170, 460, c('brique'), 0, rien) + K.r(910, 730, 170, 420, '#5b88a5', 0, rien) + D('M936 300V700M962 300V700M988 300V700M1014 300V700', 6, '#fbf0da', '#111', 'opacity=".75"') + D('M-10 890H150M-10 920H150M-10 950H150M-10 980H150M-10 1010H150M-10 1040H150M-10 1070H150', 6, '#cf4a2c', '#111', 'opacity=".8"') + D('M20 300C60 360 -10 420 30 480S-10 600 30 660S-10 780 30 840M60 300C100 360 30 420 70 480S30 600 70 660S30 780 70 840', 6, '#fbf0da', '#111', 'opacity=".9"') + K.grain(.13, '#000000', { b: [-30, 270, 1110, 880] });
    // Le titre, en capitales larges, et la consigne.
    s += K.t(64, 96, 'LE HIBOU', 106, { F: S0, w: 700, a: 'start', f: nb ? '#111' : N }) + K.t(66, 178, 'TOUT EN FORMES', 49, { F: S0, w: 700, a: 'start', f: nb ? '#111' : c('brique') });
    s += F('M836 -30H1080V196H836Z', c('brique')) + K.t(918, 92, K.n, 78, { F: S0, w: 700, f: nb ? '#111' : CR });
    s += K.points(866, 158, { pas: 52, signe: (x, y, p) => K.p(`M${x - 20} ${y}Q${x} ${y - 24} ${x + 20} ${y}Q${x} ${y + 24} ${x - 20} ${y}Z`, p ? (nb ? '#111' : c('ocre')) : 'none', K.o(4, '', nb ? '#111' : CR)) });
    s += K.consigne(66, 206, 750, 54, { z: 38, w: 700, v: 'center' });
    let h = ''; const fond = s; s = '';
    const feuille = (a) => K.g(0, 0, K.p('M0 0Q14 -52 74 -44Q60 6 0 0Z', nb ? '#fff' : '#7fae8d', K.o(4.4)) + K.p('M8 -4L54 -32', 'none', K.o(4)), 1.15, a);
    // La branche, et deux feuilles.
    s += T('M-30 1204C200 1188 420 1210 640 1202S960 1190 1080 1204', 30, '#7a3b2a') + D('M20 1206C200 1196 300 1206 420 1208M700 1202C800 1196 900 1200 980 1204', 4, '#b56a48', '#999');
    // Le corps : une grande silhouette sombre, deux ailes, un plastron ; ce sont des supports, pas des formes à compter.
    s += F('M120 1096V590C120 440 220 366 356 388Q440 414 525 414Q610 414 694 388C830 366 930 440 930 590V1096Q870 1116 810 1098Q740 1120 660 1104Q525 1126 390 1104Q310 1120 240 1098Q180 1116 120 1096Z', nb ? '#fff' : N) + F('M140 1088V690Q140 660 176 660H258Q294 660 294 700V1088Q216 1106 140 1088ZM910 1088V690Q910 660 874 660H792Q756 660 756 700V1088Q834 1106 910 1088Z', c('brique')) + F('M318 1092V760C318 706 360 690 420 700Q525 760 630 700C690 690 732 706 732 760V1092Q525 1112 318 1092Z', c('ocre'));
    s += D('M170 566L236 558M168 612L240 594M178 520L238 524M880 566L814 558M882 612L810 594M872 520L812 524M478 440L494 476M525 436V476M572 440L556 476', 7, c('ocre'), '#999');
    // Les formes, toutes entières, chacune à sa place.
    s += HIBOU.map(([f, x, y, r, h, a]) => K.g(x, y, K.p(FORME[f], c(h), nb ? K.o(4 * 100 / r) : f === 'coeur' ? K.o(9, '', c('creme')) : rien), r / 100, a)).join('');
    s += nb ? '' : HIBOU.filter(h => h[0] === 'carre').map(([, x, y]) => D(`M${x - 38} ${y - 26}H${x + 38}M${x - 38} ${y}H${x + 38}M${x - 38} ${y + 26}H${x + 38}`, 6, '#cf4a2c', '#111', 'opacity=".55"')).join('');
    // Une souris en écharpe : elle n'a rien compris aux hiboux. (Pas de fleur dans sa patte : on la comptait avec les étoiles.)
    s += K.g(985, 1190, T('M34 -10C64 -14 66 -50 48 -62', 6, '#fbf0da') + F('M40 0C46 -40 20 -62 -6 -58C-30 -56 -48 -34 -56 -18C-60 -8 -54 0 -44 0Z', '#fbf0da') + F('M-6 -54C-22 -84 8 -98 12 -66C14 -56 2 -48 -6 -54Z', c('rose')) + K.ov(-34, -24, 4.5, 6, N, rien) + K.p('M-58 -16l-6 0', 'none', K.o(9, '', nb ? '#111' : c('brique'))) + D('M-14 -46Q-22 -24 -10 -4', 11, c('brique'), '#777') + D('M-52 -10L-68 -4M-52 -14L-70 -14', 3, '#fbf0da'), .9);
    s += K.g(66, 1172, feuille(-64) + feuille(-22), 1);
    s = fond + K.g(52.5, 300 - 276 * .895, s, .895, 0, .9);
    // ── En bas : le tableau des nombres, puis les cases. ──
    s += F('M-30 1148H1080V1640H-30Z', nb ? '#fff' : CR);
    // Le I vient d'une autre écriture : il lui faut ses deux barres, sinon « 3 I » se lit 31.
    s += Q(-30, 1148, 1110, 116, nb ? '#fff' : N) + TABLEAU.map(([n, l], i) => { const x = 66 + i * 191.5; return K.r(x, 1170, 54, 72, nb ? '#fff' : c('ocre'), 0, nb ? K.o(4) : rien) + K.p(`M${x + 59} 1206h13m-6 -7l7 7l-7 7`, 'none', K.o(4.6, '', nb ? '#111' : CR)) + K.r(x + 78, 1164, 74, 84, '#ffffff', 0, nb ? K.o(4) : rien) + K.t(x + 27, 1207, n, 52, { w: 700 }) + K.t(x + 115, l === 'I' ? 1212 : 1207, l, l === 'I' ? 84 : 66, { w: 700, ...(l === 'I' ? { F: 'courier-prime' } : {}) }); }).join('');
    // L'exemple : deux feuilles sur la branche, 2, donc O.
    s += K.g(686, 1346, feuille(-8), .8) + K.g(726, 1328, feuille(-8), .8) + K.p('M812 1312H846M835 1300L847 1312L835 1324', 'none', K.o(6)) + K.t(882, 1313, 2, 56, { w: 700 }) + K.p('M908 1312H934M924 1301L935 1312L924 1323', 'none', K.o(6)) + K.t(966, 1314, 'O', 56, { w: 700 });
    s += K.cases(1372, { x: 338, cote: 100, jeu: 11, rx: 0, z: 76, marque: 46 }) + versQuoi(K, 630, 1422, 32) + K.quoi(733, 1422, { r: 49, pas: 106, z: 82 });
    return s + K.pied({ z: 21, w: 600 }); },
  etapes: ['5 triangles, B. 4 ronds, A. 6 carrés, L. 4 cœurs, A. 3 étoiles, I.', 'Avec ça, le hibou fait le ménage la nuit, sans réveiller personne.'] };

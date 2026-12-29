// LES DEUX TIERS DU RESTE — un trésor descend une cascade ; à chaque palier, un perroquet prend une fraction de CE QUI RESTE. Quelle fraction du trésor entier emporte-t-il ? On multiplie : deux tiers de trois quarts font un demi.
// Les planches « reste » qui flottent sont là pour les étapes ; les deux premières sont déjà remplies. Les pièges sont des pièces : prendre la fraction du trésor entier (deux tiers), se tromper de reste (un sixième, trois huitièmes), écrire le reste au lieu de la part (trois quarts).
// Unicité : verifier() refait le partage avec les écriteaux DESSINÉS, contrôle que les cinq parts font le trésor, et exige une seule pièce par part. Toutes les suites d'erreurs ont été passées au dictionnaire : aucun autre mot.
import { FR, RIEN, cherche, colonne, crayon, exige, fois, lu, moins, pareil, pastille, plus, reduite, signes, suite, titre } from '../outils-7-04.mjs';
const PARTS = [['1', '4'], ['2', '3'], ['1', '2'], ['2', '3'], null];
const PIECES = [[[2, 3], 'E'], [[1, 24], 'O'], [[1, 6], 'N'], [[1, 2], 'R'], [[3, 8], 'U'], [[1, 12], 'G'], [[1, 4], 'F'], [[1, 3], 'L'], [[1, 8], 'I'], [[3, 4], 'A']];
const partage = () => { let r = [1, 1]; const L = PARTS.map(f => { const p = f ? fois(lu(f), r) : r; r = moins(r, p); return { p, r }; }); exige(r[0] === 0 && pareil(plusieurs(L.map(x => x.p)), [1, 1]), 'il reste de l’or'); exige(PIECES.every(([f]) => reduite(f)), 'une pièce se simplifie'); return L; }, plusieurs = (L) => L.reduce((a, b) => plus(a, b), [0, 1]);
export default { nom: 'Les deux tiers du reste', reponse: 'FRIGO', dur: 2, maths: ['prendre une fraction d’une fraction : problèmes de reste'], mecanisme: 'un partage qui descend la cascade', monde: 'une cascade dans la jungle, des perroquets pirates et leurs coffres', source: '4e, chapitre 4',
  police: 'baloo-2', polices: ['pirata-one', 'rubik'], C: { encre: '#0c2b2c', jungle: '#12705c', jungle2: '#0e5b4c', feuille: '#3f9e54', eau: '#2fb3c6', eau2: '#8fe0e4', roche: '#8a6a52', roche2: '#6d513f', bois: '#e9b56b', or: '#ffcf3f', creme: '#fff6dc', rouge: '#e5452f', corr: '#d1123f' },
  NB: { jungle: '#ffffff', jungle2: '#ffffff', feuille: '#e6e6e6', eau: '#ffffff', eau2: '#ffffff', roche: '#dddddd', roche2: '#cccccc', bois: '#ffffff', or: '#ffffff', creme: '#ffffff', rouge: '#dddddd' },
  consigne: 'Note sur chaque coffre la fraction du trésor ENTIER qu’il contient. Écris en bas la lettre de la pièce qui porte cette fraction.',
  pouce: 'Il reste trois quarts. Combien font les deux tiers de trois quarts ?',
  verifier: () => partage().map(({ p }) => cherche(PIECES, p)).join(''),
  marque: (K, i) => K.ro(0, 0, 25, K.nb ? '#fff' : K.c('rouge'), K.o(3.8)) + K.t(0, 1, i + 1, 36, { F: 'rubik', w: 600, f: K.nb ? '#111' : '#fff' }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, T = 'pirata-one', { F, Fr, Fv, Fq, C, D, T: Tb } = crayon(K, 4.4), Y = (i) => 494 + i * 144, L = partage(), CL = nb ? '#111' : c('creme');
    let s = K.fond(nb ? '#fff' : c('jungle'));
    // La jungle : de grandes feuilles, derrière.
    s += C([[40, 420, 30], [330, 60, 200], [650, 40, 160], [560, 380, 200], [20, 760, 10], [40, 1080, -20]].map(([x, y, a]) => palme(x, y, a, 1.5, '#0e5b4c')).join(''));
    s += titre(K, 68, 108, 'Les deux tiers', 100, { F: T, a: 'start', f: c('or'), bord: E, be: 14, ombre: E, dx: 3, dy: 7 }) + titre(K, 68, 187, 'du reste', 100, { F: T, a: 'start', f: c('creme'), bord: E, be: 14, ombre: E, dx: 3, dy: 7 });
    s += K.g(446, 200, Fr(0, 0, 41, c('or'), '#ffffff', 5) + K.ro(0, 0, 33, 'none', K.o(3)) + K.t(0, 2, K.n, 46, { F: T })) + signes(K, 528, 200, 44, (p) => Fr(0, 0, 16, p ? c('or') : 'none', p ? '#111111' : '#ffffff', 3.6) + (nb && !p ? '' : K.ro(0, 0, 8, 'none', K.o(2.4, '', nb ? '#fff' : E))));
    s += K.consigne(66, 252, 616, 182, { z: 42, w: 600, lh: 1.02, v: 'top', f: CL });
    // ── La cascade, de marche en marche. ──
    s += F('M690 402C680 640 700 900 676 1180H1000C1010 900 980 640 994 402Z', c('eau'), '#ffffff', 5) + (nb ? suite(7, i => D(`M${716 + i * 40} ${430 + (i * 53) % 120}v70M${712 + i * 42} ${820 + (i * 71) % 160}v60`, 3, '#bbb', '#bbbbbb')).join('') : suite(16, i => { const x = 704 + (i * 47) % 280, y = 410 + (i * 131) % 640; return K.p(`M${x} ${y}V${y + 60 + (i * 29) % 90}`, 'none', K.o(9, 'opacity=".75"', '#8fe0e4')); }).join(''));
    s += K.g(824, 402, capitaine());
    // ── Cinq paliers. ──
    PARTS.forEach((f, i) => { const y = Y(i), coul = [['#e5452f', '#ffcf3f'], ['#2f77d0', '#ffcf3f'], ['#7cc443', '#e5452f'], ['#f08a35', '#2f9ea8'], ['#b45fc0', '#ffcf3f']][i];
      s += F(`M-40 ${y + 58}H664C684 ${y + 58} 690 ${y + 74} 672 ${y + 82}C640 ${y + 92} 520 ${y + 82} 420 ${y + 90}S160 ${y + 84} -40 ${y + 92}Z`, c('roche'), '#dddddd', 4.6) + C(D(`M20 ${y + 72}h50M200 ${y + 74}h36M388 ${y + 72}h60M560 ${y + 72}h40`, 5, '#6d513f'));
      s += K.g(118, y + 58, perroquet(...coul)) + Fq(196, y - 50, 318, 96, c('bois'), 12, '#ffffff', 4.4) + D(`M214 ${y + 46}V${y + 58}M494 ${y + 46}V${y + 58}`, 9);
      s += (f ? colonne(K, 246, y - 1, f[0], f[1], 40, { F: 'rubik', w: 600 }) + K.t(284, y + 2, i ? 'du reste' : 'du trésor', 46, { w: 700, a: 'start' }) : K.t(355, y + 2, 'tout le reste', 46, { w: 700 })) + pastille(K, 196, y - 44, i + 1, 25, { f: c('rouge'), t: '#ffffff', F: 'rubik', z: 36, w: 600, dy: 1 });
      s += K.g(592, y + 58, coffre()) + K.corr(colonne(K, 592, y + 12, ...L[i].p, 36, { F: 'rubik', w: 600, f: K.ROUGE })); });
    // ── Ce qui reste, sur des planches qui flottent. ──
    s += suite(4, i => { const y = Y(i) + 72; return Fq(716, y - 50, 250, 100, c('bois'), 16, '#ffffff', 4.6) + D(`M728 ${y + 34}h30${i > 1 ? `M930 ${y - 34}h22` : ''}`, 3, '#b98440', '#999999') + K.t(790, y + 3, 'reste', 44, { w: 700 }) + (i > 1 ? K.r(860, y - 42, 92, 84, '#ffffff', 8, K.o(3.6)) + K.corr(colonne(K, 906, y, ...L[i].r, 36, { F: 'rubik', w: 600, f: K.ROUGE })) : colonne(K, 906, y, ...L[i].r, 38, { F: 'rubik', w: 600 })); }).join('');
    // ── Le bassin, les pièces. ──
    s += F('M-40 1172C60 1156 120 1184 220 1172S400 1158 500 1172S700 1186 800 1172S980 1160 1090 1174V1640H-40Z', c('eau'), '#ffffff', 4.6) + C(suite(5, i => D(`M${[-20, 930, 20, 940, 40, 900][i]} ${1350 + i * 34}q20 -10 40 0t40 0`, 5, '#8fe0e4')).join(''));
    s += PIECES.map(([f, l], i) => { const x = 111 + i * 92, bon = L.some(({ p }) => pareil(p, f)); return Fr(x, 1216, 44, c('or'), '#ffffff', 4.4) + colonne(K, x, 1214, f[0], f[1], 36, { F: 'rubik', w: 600 }) + Fq(x - 29, 1266, 58, 54, '#ffffff', 10, '#ffffff', 4) + K.t(x, 1294, l, 44, { F: 'rubik', w: 700 }) + (bon ? K.corr(K.r(x - 29, 1266, 58, 54, 'none', 10, K.o(8, '', K.ROUGE))) : ''); }).join('');
    s += K.cases(1386, { cote: 100, jeu: 58, z: 76, rx: 12, marque: 30 });
    
    return s + K.pied({ z: 21, w: 600, f: nb ? '#111' : E });
    function palme(x, y, a, k, f) { return K.g(x, y, K.p('M0 0C40 -50 130 -60 190 -20C130 30 50 40 0 0Z', f, RIEN) + suite(4, i => K.p(`M${36 + i * 34} -40L${50 + i * 34} -8L${36 + i * 34} 22`, 'none', K.o(4, '', '#12705c'))).join(''), k, a); }
    /** Un coffre, son bas au milieu en (0, 0) ; son étiquette blanche attend une fraction. */
    function coffre() { return F('M-64 -76C-64 -112 -44 -118 0 -118S64 -112 64 -76Z', '#a8602c', '#dddddd', 4.6) + Fq(-64, -78, 128, 78, '#c47a3a', 6, '#eeeeee', 4.6) + Fq(-48, -88, 96, 84, '#ffffff', 8, '#ffffff', 4) + D('M-12 -106H12', 7, nb ? '#111' : c('or')); }
    /** Un perroquet pirate, les pattes en (0, 0), haut de 116 ; il regarde l'écriteau. */
    function perroquet(f, f2) { return F('M-26 -30C-44 -10 -52 8 -56 30L-36 22L-30 34L-10 -8Z', f2, '#dddddd', 4) + D('M-6 -8V4M12 -8V4', 5) + F('M-30 -58C-34 -96 -14 -116 10 -114C34 -112 44 -92 38 -70C40 -40 24 -8 0 -8C-22 -8 -30 -30 -30 -58Z', f, '#ffffff', 4.4) + F('M-32 -56C-20 -66 0 -58 0 -36C0 -20 -12 -10 -28 -14C-38 -26 -38 -44 -32 -56Z', f2, '#dddddd', 4) + F('M34 -98C54 -100 62 -84 52 -66C50 -74 42 -76 34 -76Z', nb ? '#fff' : '#2b2b2b', '#999999', 4) + K.ro(17, -88, 11, '#ffffff', K.o(3.6)) + K.ro(20, -87, 5, E, RIEN) + F('M-24 -96C-14 -122 22 -128 36 -104Q6 -112 -24 -96Z', nb ? '#fff' : '#22333a', '#cccccc', 4) + D('M-24 -98L-40 -90M-24 -97L-36 -80', 5, nb ? '#111' : '#22333a'); }
    /** Le capitaine : sur son épaule, un tout petit pirate. Les pattes en (0, 0), haut de 350. */
    function capitaine() { const R = c('rouge'), J = c('or'), B = nb ? '#ffffff' : '#2f77d0'; let g = F('M-150 2C-130 -14 130 -14 160 4V24C90 34 -90 34 -150 24Z', c('roche'), '#dddddd', 5);
      g += D('M-24 -20V4M26 -20V4', 15) + D('M-24 -20V2M26 -20V2', 6, '#8c98a0', '#ffffff') + F('M-84 -186C-96 -110 -70 -14 0 -14C76 -14 98 -96 86 -186Z', R, '#ffffff', 5) + F('M-34 -170C-40 -110 -28 -50 0 -44C32 -50 42 -110 36 -170Z', J, '#ffffff', 4);
      g += F('M-84 -190C-122 -160 -128 -90 -96 -44C-76 -60 -62 -110 -66 -160Z', B, '#dddddd', 5) + F('M86 -190C124 -160 128 -90 98 -44C78 -60 64 -110 68 -160Z', B, '#dddddd', 5);
      g += F('M-78 -214C-84 -272 -48 -300 0 -300S84 -272 80 -214C78 -176 44 -158 0 -158S-76 -176 -78 -214Z', R, '#ffffff', 5) + [-1, 1].map(q => Fv(q * 40, -224, 27, 30, '#ffffff', '#ffffff', 4)).join('') + K.ro(42, -222, 9, E, RIEN) + D('M58 -252Q40 -262 22 -250', 5);
      // Le bandeau sur l'œil, le bec crochu, le tricorne.
      g += D('M-78 -246L70 -268', 6, E) + F('M-62 -242C-40 -256 -20 -250 -16 -232C-18 -208 -34 -200 -44 -200C-58 -206 -64 -224 -62 -242Z', E, '#444444', 4) + F('M-22 -214C-22 -244 22 -244 22 -214C24 -190 10 -170 0 -156C-10 -170 -24 -190 -22 -214Z', J, '#ffffff', 5) + D('M-14 -204Q0 -192 14 -204', 4);
      g += F('M-106 -274C-70 -296 -46 -350 0 -356C46 -350 70 -296 106 -274C66 -286 36 -292 0 -292S-66 -286 -106 -274Z', nb ? '#fff' : '#22333a', '#ffffff', 5) + D('M-90 -280Q0 -304 90 -280', 5, J) + K.ro(0, -322, 10, J, K.o(3.4));
      // Le tout petit pirate, sur l'épaule : moustache rousse, foulard, les bras croisés.
      g += K.g(108, -186, D('M-8 -8V2M8 -8V2', 9) + F('M-20 -44H20L16 -8H-16Z', '#ffffff', '#ffffff', 4) + D('M-19 -36H19M-18 -24H18M-17 -14H17', 4, nb ? '#999' : R, '#999999') + D('M-20 -40Q-30 -22 0 -24Q30 -22 20 -40', 8, E) + D('M-20 -40Q-30 -22 0 -24Q30 -22 20 -40', 3, '#ffd2b0', '#ffffff') + Fr(0, -62, 20, '#ffd2b0', '#ffffff', 4) + F('M-21 -66C-20 -88 20 -88 21 -66Q0 -74 -21 -66Z', B, '#dddddd', 4) + D('M20 -68l12 4M20 -70l12 -8', 4) + K.ro(-7, -62, 2.8, E, RIEN) + K.ro(7, -62, 2.8, E, RIEN) + F('M0 -56C-6 -60 -16 -56 -17 -48C-10 -46 -4 -48 0 -52C4 -48 10 -46 17 -48C16 -56 6 -60 0 -56Z', '#c4571f', '#cccccc', 3));
      return g; } },
  etapes: [`1 : ${FR(1, 4)} (F) ; il reste ${FR(3, 4)}. 2 : ${FR(2, 3)} × ${FR(3, 4)} = ${FR(1, 2)} (R), il reste ${FR(1, 4)}. 3 : ${FR(1, 2)} × ${FR(1, 4)} = ${FR(1, 8)} (I), il reste ${FR(1, 8)}. 4 : ${FR(2, 3)} × ${FR(1, 8)} = ${FR(1, 12)} (G), il reste ${FR(1, 24)}. 5 : ${FR(1, 24)} (O).`, '(Les deux premiers restes sont déjà écrits.) Contrôle : avec 24 pièces, ils prennent 6, 12, 3, 2 et 1 pièces. Le mot est FRIGO.'] };

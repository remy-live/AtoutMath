// LE TAMIS DE L'OURS — quinze pépites dans la rivière, trois tamis. Une pépite reste si la racine carrée de son nombre est entre les deux entiers du tamis : on cherche donc les nombres compris entre leurs CARRÉS (entre 7 et 8 : de 49 à 64).
// Les pièges : doubler au lieu de prendre le carré (11, 15 et 21 tombent juste au milieu de 10 et 12, 14 et 16, 20 et 22), et les nombres qui frôlent un carré parfait : 24, 37, 48, 65, 99, 122.
// Unicité : verifier() garde les pépites DESSINÉES dont le nombre est entre les deux carrés, en exige deux par tamis, et les range. Tous les tris faits avec ces erreurs ont été passés au dictionnaire : aucun autre mot.
import { RIEN, alea, caillou, crayon, exige, doux, pastille, signes, suite, titre } from '../outils-7-06.mjs';
const PEPITES = [[62, 'A'], [24, 'V'], [102, 'R'], [15, 'E'], [37, 'L'], [99, 'G'], [35, 'O'], [48, 'C'], [11, 'S'], [118, 'D'], [27, 'M'], [65, 'N'], [21, 'I'], [122, 'H'], [50, 'T']];
const TAMIS = [[5, 6], [7, 8], [10, 11]];
const reste = ([a, b]) => { const L = PEPITES.filter(([n]) => a * a < n && n < b * b).sort((p, q) => p[0] - q[0]); exige(L.length === 2, `${L.length} pépites entre ${a} et ${b}`); return L; };
export default { nom: 'Le tamis de l’ours', reponse: 'MOTARD', dur: 2, maths: ['trouver les nombres dont la racine carrée est entre deux entiers donnés'], mecanisme: 'trier des nombres par leur racine', monde: 'une rivière d’automne, un ours orpailleur et le saumon perché sur son chapeau', source: '4e, chapitre 6',
  police: 'baloo-2', polices: ['rye'], C: { encre: '#2b1a12', ciel: '#ffe2ae', foret: '#d9702c', foret2: '#a8471f', eau: '#4fb7bd', eau2: '#84d3cf', rive: '#8a5a33', or: '#ffc93c', or2: '#e09a1a', creme: '#fff4dc', poil: '#8d5a34', poil2: '#d9a878', rouge: '#c93a2b', corr: '#c4006a' },
  NB: { ciel: '#ffffff', foret: '#ffffff', foret2: '#dddddd', eau: '#ffffff', eau2: '#ffffff', rive: '#f1f1f1', or: '#ffffff', or2: '#cccccc', creme: '#ffffff', poil: '#ffffff', poil2: '#ffffff', rouge: '#cccccc' },
  consigne: 'Quelles pépites garde chaque tamis ? Celles dont la racine carrée est entre ses deux nombres. Écris leurs lettres, le plus petit nombre en premier.',
  pouce: 'Quel est le carré de 7 ? Et le carré de 8 ? La racine passe entre les deux…',
  verifier: () => TAMIS.flatMap(t => reste(t).map(p => p[1])).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, T = 'rye', { F, Fr, Fv, Fq, C, D, T: Tb, oeil } = crayon(K, 4.6), q = alea(5);
    let s = K.fond(c('ciel'));
    // ── La forêt rousse, les sapins, la rivière qui s'élargit. ──
    s += C(K.ro(330, 330, 250, '#fff1cf', RIEN) + K.p('M-30 420C120 300 260 330 420 380S760 300 1090 360V900H-30Z', '#f0a24e', RIEN));
    const sapin = (x, y, h, f) => C(K.p(`M${x} ${y - h}L${x + h * .3} ${y - h * .5}H${x + h * .16}L${x + h * .4} ${y - h * .1}H${x + h * .07}V${y}H${x - h * .07}V${y - h * .1}H${x - h * .4}L${x - h * .16} ${y - h * .5}H${x - h * .3}Z`, f, RIEN));
    s += [[20, 520, 150], [120, 500, 120], [620, 470, 150], [1010, 500, 190], [700, 480, 120], [560, 500, 100]].map(([x, y, h], i) => sapin(x, y, h, i % 2 ? '#c75f25' : '#a8471f')).join('');
    s += K.p('M-30 516C200 470 420 520 640 480S900 470 1090 500V1620H-30Z', c('rive'), K.o(5)) + K.p('M-30 548C200 504 420 552 640 510S900 502 1090 530V1090C800 1140 300 1070 -30 1130Z', c('eau'), K.o(5));
    s += C(suite(16, i => { const x = q(-20, 960), y = q(580, 1060), l = q(60, 150); return K.p(`M${x} ${y}q${l / 4} -14 ${l / 2} 0t${l / 2} 0`, 'none', K.o(5, 'opacity=".8"', c('eau2'))); }).join('') + K.p('M-30 1130C300 1070 800 1140 1090 1090V1112C800 1160 300 1092 -30 1152Z', '#e8d9b0', RIEN));
    s += ours();
    s += titre(K, 66, 104, 'Le tamis', 86, { F: T, a: 'start', f: c('rouge'), bord: c('creme'), be: 14, ombre: E, dx: 4, dy: 6 }) + titre(K, 66, 192, 'de l’ours', 72, { F: T, a: 'start', f: c('rouge'), bord: c('creme'), be: 14, ombre: E, dx: 4, dy: 6 });
    s += Fq(66, 236, 566, 294, c('creme'), 16, '#ffffff', 4.6) + K.consigne(84, 236, 540, 298, { z: 42, w: 600, lh: 1.09, v: 'center' });
    s += signes(K, 476, 184, 42, (p) => K.p('M-17 6L-10 -12L6 -15L17 -2L10 13L-8 14Z', p ? (nb ? '#111' : c('or')) : c('creme'), K.o(3.8)));
    s += K.g(598, 98, F('M-40 -34L38 -40L44 34L-36 40Z', c('creme')) + K.t(2, 4, K.n, 46, { F: T }) , 1, 3);
    // ── Quinze pépites dans le courant. ──
    PEPITES.forEach(([n, l], i) => { const r = Math.floor(i / 5), k = i % 5, x = 158 + k * 183, y = 664 + r * 152 + [6, -10, 4, -8, 8][(k + r) % 5], d = doux(caillou(86, 62, 9, i + 3, .13).map(([a, b]) => [x + a, y + b]), 7), g = TAMIS.some(t => reste(t).some(p => p[0] === n));
      s += C(K.ov(x + 4, y + 54, 88, 18, '#2d8f97', `${RIEN} opacity=".6"`)) + F(d, c('or'), '#ffffff', 5) + C(K.p(`M${x - 60} ${y - 24}L${x - 32} ${y - 46}L${x - 4} ${y - 44}`, 'none', K.o(7, '', '#fff0b0')) + K.p(`M${x - 46} ${y + 40}L${x + 10} ${y + 48}L${x + 62} ${y + 24}`, 'none', K.o(6, 'opacity=".8"', c('or2')))) + K.t(x - (n > 99 ? 26 : 30), y + 7, n, n > 99 ? 48 : 54, { w: 800 }) + pastille(K, x + 43, y + 2, l, 27, { f: c('creme'), z: 40, w: 700, dy: 4 }) + (g ? K.corr(K.p(d, 'none', K.o(9, '', K.ROUGE))) : ''); });
    // ── Les trois tamis, vus de dessus, sur la berge ; leurs cases sont celles du mot. ──
    s += K.p('M-30 1500H1090V1620H-30Z', c('rive'), RIEN);
    const grille = K.motif('grille', 17, 17, `<path d="M0 0V17M0 0H17" stroke="${nb ? '#bbbbbb' : '#b98a4a'}" stroke-width="2.4"/>`, 45), CX = [213, 525, 837], CY = 1306;
    TAMIS.forEach(([a, b], i) => { const x = CX[i]; s += C(K.ro(x + 7, CY + 12, 148, '#5c3a1e', RIEN)) + Fr(x, CY, 146, '#c98a45', '#ffffff', 5.4) + Fr(x, CY, 122, c('creme'), '#ffffff', 4.4) + K.ro(x, CY, 120, grille, RIEN) + suite(12, k => K.ro(x + 134 * Math.cos(k * Math.PI / 6 + .26), CY + 134 * Math.sin(k * Math.PI / 6 + .26), 3.4, E, RIEN)).join('');
      s += Fq(x - 136, CY - 106, 272, 62, c('or'), 10, '#ffffff', 4.6) + K.t(x, CY - 71, `entre ${a} et ${b}`, 42, { w: 700 }) + K.corr(K.t(x, CY + 101, `de ${a * a} à ${b * b}`, 38, { w: 800, f: K.ROUGE, halo: '#ffffff', he: 12 })); });
    s += `<g class="cases">${CX.flatMap((x, i) => [0, 1].map(k => { const X = x + (k ? 12 : -114), Y = CY - 30; return K.r(X, Y, 102, 102, '#fff', 8, K.o(5)) + K.corr(K.t(X + 51, Y + 56, this.reponse[2 * i + k], 80, { w: 800, f: K.ROUGE })); })).join('')}</g>`;
    return s + K.pied({ z: 21, w: 600, f: nb ? '#111' : c('creme') });
    /** L'ours, dans l'eau jusqu'à la taille ; le saumon a trouvé un meilleur poste. */
    function ours() { const P = c('poil'), P2 = c('poil2'), S = nb ? '#ffffff' : '#3f6ea8'; let g = '';
      g += F('M664 540C650 430 700 366 770 350H890C960 366 1006 430 994 540C880 520 760 524 664 540Z', P, '#ffffff', 5) + F('M706 536C704 460 736 410 760 404H900C924 410 954 460 952 526C880 516 780 518 706 536Z', S, '#dddddd') + F('M744 412L752 344L784 344L776 420ZM916 412L908 344L876 344L884 420Z', S, '#dddddd') + Fr(766, 424, 9, c('or'), '#ffffff', 3.6) + Fr(894, 424, 9, c('or'), '#ffffff', 3.6);
      // La tête.
      g += [-1, 1].map(k => Fr(830 + k * 92, 178, 34, P) + Fr(830 + k * 92, 178, 17, P2, '#dddddd', 3.6)).join('') + F('M722 260C716 168 944 168 938 260C944 330 900 366 830 366S716 330 722 260Z', P, '#ffffff', 5) + F('M772 300C772 262 888 262 888 300C892 340 862 354 830 354S768 340 772 300Z', P2) + F('M808 278Q830 268 852 278Q848 300 830 302Q812 300 808 278Z', E, '#111111', 3) + D('M830 302v12M806 318Q818 332 830 316Q842 332 854 318', 4.4) + [-1, 1].map(k => oeil(830 + k * 46, 246, 15, .3, -.9)).join('') + D('M766 222q14 -10 30 -4M894 222q-14 -10 -30 -4', 5);
      // Le chapeau cabossé et le saumon.
      g += F('M756 178C748 118 776 92 806 104C820 92 846 92 858 104C890 94 914 120 904 178Z', '#b98a55', '#dddddd') + F('M755 158Q830 176 905 158V180Q830 196 755 180Z', c('rouge')) + F('M688 176C740 190 780 192 830 192S930 190 976 168C984 194 936 214 830 214S676 206 688 176Z', '#b98a55', '#dddddd', 5);
      g += K.g(832, 74, F('M-74 6C-50 -34 28 -40 66 -4L96 -26C92 -8 92 10 100 26L66 10C30 40 -46 40 -74 6Z', '#f58b7c', '#ffffff') + D('M-40 -20Q-24 2 -40 24', 3.6) + K.ro(-52, -2, 7, '#ffffff', K.o(3)) + K.ro(-53, -2, 3, E, RIEN) + F('M-8 -26L10 -46L22 -22Z', '#f58b7c', '#ffffff', 4) + C(suite(4, i => K.ro(-16 + i * 20, -10 + (i % 2) * 8, 3.4, '#b94a44', RIEN)).join('')) + D('M-70 14q8 4 14 0', 3), 1, -10);
      // Son tamis : un cercle de bois, une vraie grille, trois paillettes ; et l'eau autour de lui.
      g += C(K.ov(830, 552, 196, 18, '#84d3cf', RIEN) + K.ov(830, 556, 170, 12, '#4fb7bd', RIEN));
      g += Tb('M688 412C640 432 640 484 690 498', 40, P, '#ffffff', 5) + Tb('M972 412C1020 432 1020 484 970 498', 40, P, '#ffffff', 5) + F('M688 484V512C688 572 972 572 972 512V484Z', '#c98a45', '#ffffff', 5) + D('M690 506C704 556 956 556 970 506', 3.4) + Fv(830, 484, 142, 42, '#e0a862', '#ffffff', 5) + Fv(830, 484, 120, 31, c('creme'), '#ffffff', 4);
      g += K.dans('maille', '<ellipse cx="830" cy="484" rx="118" ry="29"/>', K.p(suite(13, k => `M${686 + k * 24} 450L${638 + k * 24} 518M${670 + k * 24} 450L${718 + k * 24} 518`).join(''), 'none', K.o(3, '', nb ? '#777777' : '#8a5a33'))) + [[800, 480, 8], [846, 492, 6], [872, 476, 5]].map(([a, b, r]) => K.ro(a, b, r, c('or'), K.o(3))).join('');
      g += [-1, 1].map(k => F(`M${830 + k * 140 - 20} 482q0 -18 20 -18t20 18v20h-40Z`, P)).join('');
      return g; } },
  etapes: ['Si la racine est entre 7 et 8, le nombre est entre leurs carrés, 49 et 64. Premier tamis, de 25 à 36 : il garde 27 et 35 (M, O) ; 24 et 37 passent juste à côté. Deuxième, de 49 à 64 : 50 et 62 (T, A). Troisième, de 100 à 121 : 102 et 118 (R, D).', '11, 15 et 21 piègent ceux qui doublent au lieu de prendre le carré (2 × 5,5 ; 2 × 7,5 ; 2 × 10,5) : ils tombent. Le mot est MOTARD.'] };

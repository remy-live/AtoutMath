// QUEL ARCHER CHOISIR ? — cinq elfes, quatre flèches chacun. La moyenne donne la ligne, l'étendue la colonne : une lettre. Puis on choisit : la meilleure moyenne (trois elfes ont 7), et à égalité la plus petite étendue. Le choisi est le n° 1.
// Les pièges : prendre l'étendue pour le meilleur tir (la colonne 8 pour l'elfe 1), choisir l'elfe 3, aussi régulier mais moins bon (moyenne 5), ou choisir l'elfe 2 et ses deux « dix ». Aucun mélange de ces erreurs ne fait un mot.
// Chaque impact est posé par le code au milieu de sa couronne. Unicité : verifier() relit les points SUR le dessin (la distance au centre), calcule, et exige un seul élu.
import { RIEN, crayon, dit, etendue, etoile, exige, moyenne, note, pastille, seul, signes, suite, titre, vers } from '../outils-7-17.mjs';
const U = 22, TIRS = [[8, 6, 8, 6], [10, 2, 10, 6], [4, 6, 4, 6], [10, 4, 8, 6], [6, 8, 4, 6]], DIRS = [[35, 150, 215, 305], [200, 330, 20, 118], [60, 330, 190, 145], [300, 35, 130, 215], [20, 290, 110, 205]];
/** Les quatre impacts d'un elfe, autour de (0, 0) : le milieu de la couronne qui vaut p points. */
const impacts = (i) => TIRS[i].map((p, k) => vers([0, 0], DIRS[i][k], p === 10 ? 11 : U * (5 - p / 2 + .5))), points = ([x, y]) => 10 - 2 * Math.floor(Math.hypot(x, y) / U);
const MO = [5, 6, 7], ET = [2, 4, 6, 8], GRILLE = ['DAOS', 'UVCT', 'EPIN'];
const LUS = TIRS.map((_, i) => impacts(i).map(points)), M = LUS.map(L => moyenne(L)), D4 = LUS.map(L => etendue(L)), lettre = (i) => GRILLE[MO.indexOf(M[i] / 1000)][ET.indexOf(D4[i] / 1000)];
const ELU = (() => { const m = Math.max(...M), B = [0, 1, 2, 3, 4].filter(i => M[i] === m); return seul(B, i => D4[i] === Math.min(...B.map(j => D4[j])), 'élu'); })();
export default { nom: 'Quel archer choisir ?', reponse: 'ENDIVE', dur: 2, maths: ['comparer des séries : même moyenne, étendues différentes'], mecanisme: 'croiser moyenne et étendue, puis choisir', monde: 'un tournoi d’elfes maladroits à la lisière d’un bois, la nuit, et une archère clouée à son arbre par le bonnet', source: '4e, chapitre 17',
  police: 'nunito', polices: ['uncial-antiqua'], C: { encre: '#10201f', nuit: '#14524d', nuit2: '#0f403d', mousse: '#2f8a63', or: '#f5bb45', rouge: '#dd5140', creme: '#fdf4de', ecorce: '#8f5d3e', ecorce2: '#6f452e', peau: '#f7cda6', corr: '#c4005a' },
  NB: { nuit: '#ffffff', nuit2: '#ffffff', mousse: '#ffffff', or: '#ffffff', rouge: '#c9c9c9', creme: '#ffffff', ecorce: '#ffffff', ecorce2: '#dddddd', peau: '#ffffff' },
  consigne: 'Calcule la moyenne et l’étendue des quatre tirs de chaque elfe : le tableau donne sa lettre. En case 6, récris la lettre de l’archer choisi.',
  pouce: 'À moyenne égale, lequel te surprendra le moins au prochain tir ?',
  verifier: () => { TIRS.forEach((t, i) => exige(String(t) === String(LUS[i]), 'les impacts de l’elfe ' + (i + 1))); exige(M.filter(m => m === M[ELU]).length === 3, 'trois elfes à égalité'); return [0, 1, 2, 3, 4, ELU].map(lettre).join(''); },
  marque: (K, i) => pastille(K, 0, 0, i + 1, 27, { f: K.c('or'), z: 38, w: 800 }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, cr = crayon(K, 4), { A, F, Fr, Fv, Fq, T, D, O, C } = cr, clair = nb ? '#111111' : '#fdf4de';
    let s = K.fond(c('nuit')) + C(suite(9, i => { const x = -20 + i * 136, h = 250 + (i * 97) % 170; return K.p(`M${x} 420L${x + 74} ${420 - h}L${x + 148} 420Z`, c('nuit2'), RIEN); }).join('') + [[668, 40], [716, 74], [768, 34], [890, 46], [836, 52]].map(([x, y], i) => K.p(etoile(x, y, 7 + i % 3 * 2, 4, .35), '#d8efe2', RIEN)).join(''));
    s += titre(K, 66, 104, 'Quel archer', 84, { F: 'uncial-antiqua', a: 'start', f: c('or'), bord: E, be: 18 }) + titre(K, 66, 190, 'choisir ?', 84, { F: 'uncial-antiqua', a: 'start', f: c('or'), bord: E, be: 18 });
    s += K.g(560, 188, F('M-52 -40H52V6Q52 40 0 58Q-52 40 -52 6Z', c('rouge'), '#ffffff') + K.t(0, 2, K.n, 48, { w: 900, f: nb ? '#111' : '#ffffff' })) + signes(K, 650, 170, 42, (p) => D('M-10 26L8 -18', 4, clair) + F('M12 -28L-2 -14L14 -8Z', p ? c('or') : '#ffffff', p ? '#444444' : '#ffffff', 3));
    s += K.consigne(66, 244, 640, 252, { z: 42, w: 700, lh: 1.16, v: 'center', f: clair });
    s += archere();
    // ── Cinq cibles, et le barème. ──
    const P = [[196, 624], [500, 624], [804, 624], [196, 898], [500, 898]], R = 5 * U, anneaux = (x, y) => [[5, 'creme', '#ffffff'], [4, 'mousse', '#dcdcdc'], [3, 'creme', '#ffffff'], [2, 'rouge', '#bdbdbd'], [1, 'or', '#ffffff']].map(([k, f, g]) => Fr(x, y, k * U, c(f), g, 3)).join('');
    s += A('M-40 500H1090V1284H-40Z', c('mousse'), '#ffffff') + C(suite(8, i => K.p(((x, y) => `M${x} ${y}l-8 -16M${x} ${y}v-22M${x} ${y}l9 -15`)([345, 655, 960, 40, 350, 640, 1015, 30][i % 8], [560, 700, 760, 760, 1010, 590, 640, 1240][i % 8]), 'none', K.o(3.4, 'opacity=".5"', c('nuit')))).join('')) + D('M-40 500H1090', 4);
    s += P.map(([x, y], i) => anneaux(x, y) + impacts(i).map(([a, b]) => fleche(x + a, y + b, Math.atan2(b, a) * 180 / Math.PI)).join('') + pastille(K, x - 104, y - 88, i + 1, 27, { f: c('or'), z: 38, w: 800 })).join('');
    s += P.map(([x, y], i) => note(K, x, y + R + 21, `${dit(M[i])} | ${dit(D4[i])}`, 40, { w: 800 })).join('');
    { const [x, y] = [762, 896]; s += Fq(640, 776, 344, 248, '#cfe8da', 14, '#ffffff') + K.g(x - 6, y, anneaux(0, 0), .9) + [2, 4, 6, 8, 10].map((v, i) => { const yy = y - 94 + i * 47, q = vers([x - 6, y], [-55, -38, -14, 20, 60][i], v === 10 ? 8 : (4.5 - i) * U * .9); return D(`M${q[0].toFixed(1)} ${q[1].toFixed(1)}L${x + 122} ${yy}`, 3) + K.ro(q[0], q[1], 5.5, E, RIEN) + Fq(x + 122, yy - 20, 84, 40, '#ffffff', 8, '#ffffff', 3) + K.t(x + 164, yy + 2, v, 36, { w: 800 }); }).join(''); }
    // ── Le tableau, la règle du choix. ──
    { const x0 = 66, y0 = 1062, wl = 206, w = 76, h = 50; s += Fq(x0, y0, wl + 4 * w, 4 * h - 4 + 4, c('creme'), 10); s += suite(3, j => D(`M${x0} ${y0 + h * (j + 1)}h${wl + 4 * w}`, 3)).join('') + suite(4, i => D(`M${x0 + wl + w * i} ${y0}v${h * 4}`, 3)).join('') + K.t(x0 + 103, y0 + 27, 'étendue', 36, { w: 700 }) + ET.map((e, i) => K.t(x0 + wl + w * (i + .5), y0 + 27, e, 38, { w: 800 })).join('') + MO.map((m, j) => K.t(x0 + 103, y0 + h * (j + 1) + 27, `moyenne ${m}`, 36, { w: 700 })).join('');
      s += MO.map((m, j) => ET.map((e, i) => { const l = GRILLE[j][i], X = x0 + wl + w * (i + .5), Y = y0 + h * (j + 1.5), bon = [0, 1, 2, 3, 4].some(k => M[k] === m * 1000 && D4[k] === e * 1000); return K.t(X, Y + 2, l, 42, { w: 900, f: nb ? '#111' : c('rouge') }) + (bon ? K.corr(K.ro(X, Y, 23, 'none', K.o(5, '', K.ROUGE))) : ''); }).join('')).join(''); }
    s += Fq(594, 1062, 390, 200, c('or'), 14) + K.txt(612, 1066, 366, 192, '<b>L’archer choisi :</b> la meilleure moyenne.<br>À égalité, la plus petite étendue.', { z: 36, w: 700, lh: 1.18, v: 'center' });
    s += A('M-40 1284H1090V1640H-40Z', c('nuit2'), '#ffffff') + D('M-40 1284H1090', 4);
    s += K.cases(1358, { cote: 112, jeu: 44, rx: 12, marque: 30, z: 84 });
    return s + K.pied({ w: 600, z: 21, f: clair });
    /** Une flèche plantée, vue de face : l'impact est la pointe noire, l'empennage part vers le bord de la cible, pour ne rien cacher. */
    function fleche(x, y, a) { return K.g(x, y, D('M0 0h22', 6.5, E) + D('M2 0h20', 2.6, '#ffffff', '#ffffff') + F('M17 -5h15l-4 5l4 5h-15z', nb ? '#ffffff' : '#bfe3ff', '#ffffff', 2.2) + K.ro(0, 0, 7.5, E, K.o(2.2, '', '#ffffff')), 1, a.toFixed(1)); }
    /** L'arbre, et l'archère que sa propre flèche a clouée au tronc par le bonnet. */
    function archere() { let g = F('M916 -40C908 120 920 260 896 500H1090V-40Z', c('ecorce')) + D('M960 -20C950 80 968 150 954 240M1004 40C996 160 1012 260 998 380M940 300C934 360 944 420 930 480M1030 200v170', 4, c('ecorce2'), '#999999') + Fv(976, 330, 16, 26, c('ecorce2'));
      const p = c('peau');
      // Les jambes, la tunique, les bras écartés (« oups »), l'arc.
      g += D('M806 452V492M846 452V492', 22, E) + D('M806 452V492M846 452V492', 14, '#f3e3c3', '#ffffff') + F('M786 500q-2 -20 20 -20h14v20zM832 500v-20h14q22 0 20 20z', c('ecorce2')) + F('M786 356C772 400 768 430 766 464L788 452L806 468L826 452L846 468L864 452L886 464C884 430 880 400 866 356Z', '#5aa84f') + D('M776 422H876', 12, E) + D('M776 422H876', 6, c('or'), '#ffffff');
      g += D('M744 262C700 300 700 380 740 420M744 262L752 340L740 420', 5, E) + T('M790 366Q756 374 750 344', 18, '#5aa84f') + Fr(750, 336, 13, p) + T('M862 366Q898 380 900 346', 18, '#5aa84f') + F('M888 342q-6 -22 2 -22q6 0 6 10q2 -14 8 -12q6 2 2 14q8 -6 11 0q2 6 -12 16z', p);
      // La tête, les longues oreilles, les lunettes, la natte.
      g += F('M780 296L728 276Q738 310 784 316ZM872 296L924 276Q914 310 868 316Z', p) + F('M776 300C774 256 796 240 826 240S878 256 876 300C876 340 852 358 826 358S776 340 776 300Z', p) + F('M774 300C770 262 792 236 826 236S882 262 878 300C868 286 862 276 856 266C836 276 800 280 790 272C786 282 780 290 774 300Z', '#e8963c', '#dddddd');
      g += [-1, 1].map(m => Fr(826 + m * 21, 306, 17, '#ffffff') + K.ro(826 + m * 21 + 4, 304, 6.5, E, RIEN)).join('') + D('M824 306h4', 4) + D('M790 282q10 -8 22 -3M840 279q12 -5 22 3', 4) + D('M814 336q12 -8 24 0', 4) + C(K.ro(794, 328, 7, '#f0997c', RIEN) + K.ro(858, 328, 7, '#f0997c', RIEN)) + D('M824 318q4 4 7 0', 3);
      // Le bonnet étiré jusqu'au tronc, la flèche qui le cloue.
      g += F('M780 268C782 226 820 206 852 190L936 142Q950 146 944 162C912 206 890 236 872 268Q826 246 780 268Z', '#5aa84f') + F('M776 274Q826 246 876 274L880 256Q826 226 772 256Z', c('or')) + D('M858 236L870 216M830 222L850 196', 3.4);
      g += D('M932 158L862 104', 9, E) + D('M932 158L862 104', 4, '#ffffff', '#ffffff') + F('M870 122L846 106L834 86L860 92L882 108Z', c('rouge')) + D('M846 96L870 112', 3); return g; } },
  etapes: ['Elfe 1 : 28 : 4 = 7, étendue 8 − 6 = 2 (E). Elfe 2 : 28 : 4 = 7, étendue 10 − 2 = 8 (N). Elfe 3 : 20 : 4 = 5, étendue 6 − 4 = 2 (D). Elfe 4 : 28 : 4 = 7, étendue 10 − 4 = 6 (I). Elfe 5 : 24 : 4 = 6, étendue 8 − 4 = 4 (V).', 'Les elfes 1, 2 et 4 ont la meilleure moyenne. Le plus régulier des trois est l’elfe 1 : on récrit E. Le mot : ENDIVE.'] };

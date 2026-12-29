// LE CARRÉ PENCHÉ — quatre carrés posés de travers sur un quadrillage. On ne peut pas mesurer leur côté en carreaux ; on trouve d'abord leur AIRE (le grand carré droit autour, moins quatre triangles rectangles), et le côté en est la racine carrée : √10, √5, √13…
// Les pièges : compter les carreaux « d'un coin à l'autre » (3, 4 ou 5 : ce sont √9, √16, √25 sur le tableau), oublier d'enlever les coins, n'en enlever que deux (√7, √12).
// Unicité : verifier() calcule l'aire par les coordonnées DESSINÉES des sommets (formule des lacets), vérifie que c'est bien un carré, et exige une seule étiquette. Toutes les suites faites avec ces erreurs ont été passées au dictionnaire : aucun autre mot.
import { RAC, RIEN, calcul, crayon, exige, pastille, seul, signes, suite, titre } from '../outils-7-06.mjs';
/** Coin haut gauche du grand carré droit (en carreaux), puis les deux côtés a et b des coins : le côté penché est l'hypoténuse d'un triangle a, b. */
const CARRES = [[1, 1, 3, 1], [6, 2, 1, 2], [11, 1, 2, 3], [3, 6, 2, 2]], COL = 17, LIG = 11;
const COTES = [[4, 'N'], [5, 'O'], [7, 'V'], [8, 'F'], [9, 'H'], [10, 'G'], [12, 'P'], [13, 'L'], [16, 'R'], [18, 'S'], [20, 'A'], [25, 'B']];
const sommets = ([x, y, a, b]) => [[x + a, y], [x + a + b, y + a], [x + b, y + a + b], [x, y + b]];
const aire = (C) => { const S = sommets(C), v = S.map((p, i) => [S[(i + 1) % 4][0] - p[0], S[(i + 1) % 4][1] - p[1]]); exige(v.every((u, i) => u[0] ** 2 + u[1] ** 2 === v[0][0] ** 2 + v[0][1] ** 2 && u[0] * v[(i + 1) % 4][0] + u[1] * v[(i + 1) % 4][1] === 0), 'ce n\'est pas un carré'); return Math.abs(S.reduce((t, p, i) => { const q = S[(i + 1) % 4]; return t + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2; };
const cote = (C) => seul(COTES, k => k[0] === aire(C), 'étiquettes');
export default { nom: 'Le carré penché', reponse: 'GOLF', dur: 2, maths: ['le côté d’un carré est la racine carrée de son aire, même quand elle n’est pas entière'], mecanisme: 'l’aire d’un carré penché, par découpage', monde: 'un mur de mosaïque à Grenade, étoiles de faïence et lézard au soleil', source: '4e, chapitre 6',
  police: 'rubik', polices: ['almendra'], C: { encre: '#17264a', platre: '#fdf3df', platre2: '#f6e3bf', cobalt: '#2455b0', turq: '#1fa6a0', ocre: '#f0a92e', brique: '#d9542f', blanc: '#ffffff', corr: '#d3006c' },
  NB: { platre: '#ffffff', platre2: '#ffffff', cobalt: '#dddddd', turq: '#ffffff', ocre: '#ffffff', brique: '#cccccc' },
  consigne: 'Un petit carreau a pour aire 1. Trouve l’aire de chaque carré penché. Son côté est la racine carrée de cette aire : écris sa lettre.',
  pouce: 'Enlève ses quatre coins au grand carré droit : deux coins font un rectangle.',
  verifier: () => CARRES.map(C => cote(C)[1]).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, T = 'almendra', { F, Fr, Fv, Fq, C, D } = crayon(K, 4.4), u = 51, X0 = 91.5, Y0 = 556, P = ([x, y]) => [X0 + x * u, Y0 + y * u], tr = (Q) => 'M' + Q.map(q => P(q).join(' ')).join('L') + 'Z';
    let s = K.fond(c('turq'));
    // ── Le mur de faïence : des étoiles à huit branches et les croix qu'elles laissent entre elles. ──
    const etoile = (x, y, r, f, o = '') => K.p('M' + suite(16, i => { const t = i * Math.PI / 8 - Math.PI / 2, q = i % 2 ? r * .765 : r; return `${(x + q * Math.cos(t)).toFixed(1)} ${(y + q * Math.sin(t)).toFixed(1)}`; }).join('L') + 'Z', f, o), d = 76;
    const mur = K.motif('mur', 2 * d, 2 * d, [[0, 0, 0], [1, 0, 1], [2, 0, 0], [0, 1, 1], [1, 1, 0], [2, 1, 1], [0, 2, 0], [1, 2, 1], [2, 2, 0]].map(([i, j, k]) => etoile(i * d, j * d, d / 2, k ? '#fdf3df' : '#2455b0', K.o(3)) + etoile(i * d, j * d, d / 5, k ? '#d9542f' : '#f0a92e', K.o(2))).join(''));
    s += C(K.p('M-30 -30H1090V1620H-30Z', mur, RIEN));
    // ── La grande arche à lobes, dans le plâtre. ──
    { const N = 13, Q = suite(N + 1, i => { const t = Math.PI - i * Math.PI / N; return [525 + 485 * Math.cos(t), 330 - 296 * Math.sin(t)]; }), arche = `M40 1336V330` + Q.slice(1).map((q, i) => { const p = Q[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]) * .56; return `A${l.toFixed(1)} ${l.toFixed(1)} 0 0 1 ${q[0].toFixed(1)} ${q[1].toFixed(1)}`; }).join('') + 'V1336Z';
      s += K.p(arche, 'none', K.o(30)) + K.p(arche, 'none', K.o(20, '', c('ocre'))) + K.p(arche, c('platre'), K.o(4.4)); }
    s += titre(K, 525, 132, 'Le carré penché', 90, { F: T, w: 700, f: c('cobalt'), bord: '#fdf3df', be: 6, ombre: c('ocre'), dx: 4, dy: 5 });
    s += K.g(108, 104, etoile(0, 0, 60, '#ffffff', K.o(5)) + K.t(0, 3, K.n, 56, { F: T, w: 700 }));
    s += K.g(942, 104, etoile(0, 0, 60, '#ffffff', K.o(5))) + signes(K, 912, 104, 30, (p) => K.p('M0 -14L14 0L0 14L-14 0Z', p ? (nb ? '#111' : c('brique')) : 'none', K.o(3)));
    s += K.consigne(74, 206, 474, 326, { z: 42, w: 500, lh: 1.17, v: 'center' });
    // ── L'exemple : un carré d'aire 2, son grand carré droit, ses quatre coins, et les mots du calcul. ──
    { const x = 562, y = 212, q = u, X = x + 26, Y = y + 84, p = (a, b) => `${X + a * q} ${Y + b * q}`; s += C(K.r(x + 8, y + 10, 414, 316, '#e3c78f', 14, RIEN)) + Fq(x, y, 414, 316, '#ffffff', 14); // des carreaux de la même taille que ceux du quadrillage : u
      const h = K.hachures('coins', nb ? '#777' : c('brique'), { pas: 9, e: 3 }), Z = [[[0, 0], [1, 0], [0, 1]], [[1, 0], [2, 0], [2, 1]], [[2, 1], [2, 2], [1, 2]], [[0, 1], [1, 2], [0, 2]]]; s += Z.map(t => K.p('M' + t.map(([a, b]) => p(a, b)).join('L') + 'Z', h, RIEN)).join('') + K.p(`M${p(1, 0)}L${p(2, 1)}L${p(1, 2)}L${p(0, 1)}Z`, nb ? '#ffffff' : '#8fd6cf', K.o(5)) + K.p(`M${p(0, 0)}H${X + 2 * q}V${Y + 2 * q}H${X}Z`, 'none', K.o(3.6, 'stroke-dasharray="10 8"')) + K.p(`M${p(1, 0)}V${Y + 2 * q}M${p(0, 1)}H${X + 2 * q}`, 'none', K.o(2, '', nb ? '#999' : '#4e9c97'));
      s += K.t(x + 26, y + 38, 'Exemple', 38, { w: 600, a: 'start', f: nb ? '#111' : '#8a5a12' }) + ['grand carré : 4', 'les 4 coins : 2', 'aire : 4 − 2 = 2'].map((t, i) => K.t(X + 2 * q + 20, Y - 6 + i * 54, t, 36, { w: 500, a: 'start', q: i > 1 ? 'textLength="248" lengthAdjust="spacingAndGlyphs"' : '' })).join('') + K.t(x + 140, y + 268, 'son côté :', 38, { w: 500 }) + calcul(K, x + 282, y + 266, '√2', 46, { w: 600, k: 1.04 }).svg; }
    // ── Le quadrillage et ses carrés de faïence. ──
    s += K.r(X0, Y0, COL * u, LIG * u, '#ffffff', 0, K.o(15)) + K.r(X0, Y0, COL * u, LIG * u, '#ffffff', 0, K.o(8, '', nb ? '#ffffff' : c('turq')));
    CARRES.forEach((k, i) => { s += K.p(tr(sommets(k)), nb ? '#e6e6e6' : [c('turq'), c('ocre'), c('cobalt'), c('brique'), c('turq')][i], `${RIEN} opacity="${nb ? 1 : .42}"`); });
    s += K.p(suite(COL - 1, i => `M${X0 + (i + 1) * u} ${Y0}v${LIG * u}`).join('') + suite(LIG - 1, i => `M${X0} ${Y0 + (i + 1) * u}h${COL * u}`).join(''), 'none', K.o(2.2, 'opacity=".55"', nb ? '#777777' : '#3f5f8f'));
    s += lezard(X0 + 12.2 * u, Y0 + 8.5 * u);
    CARRES.forEach((k, i) => { const [x, y, a, b] = k, n = a + b, [mx, my] = P([x + n / 2, y + n / 2]); s += K.corr(K.p(tr([[x, y], [x + n, y], [x + n, y + n], [x, y + n]]), 'none', K.o(4.4, 'stroke-dasharray="10 9"', K.ROUGE))) + K.p(tr(sommets(k)), 'none', K.o(6)) + pastille(K, mx, my, i + 1, 27, { f: '#ffffff', z: 40, w: 600, dy: 2 }) + K.corr(calcul(K, mx, my + (n > 3 ? 54 : 46), '√' + aire(k), 36, { w: 700, f: K.ROUGE, k: 1.04, halo: '#ffffff', he: 8 }).svg); });
    // ── Les étiquettes de faïence, puis les cases. ──
    s += COTES.map(([n, l], i) => { const x = 70 + (i % 6) * 153.4, y = 1158 + Math.floor(i / 6) * 84; return Fq(x, y, 146, 74, '#ffffff', 6, '#ffffff', 4) + calcul(K, x + 48, y + 38, '√' + n, 40, { w: 600, k: 1.04 }).svg + pastille(K, x + 114, y + 37, l, 25, { f: c('ocre'), z: 36, w: 700, dy: 2 }) + (CARRES.some(k => cote(k)[1] === l) ? K.corr(K.ro(x + 114, y + 37, 27, 'none', K.o(6.4, '', K.ROUGE))) : ''); }).join('');
    s += K.cases(1374, { cote: 104, jeu: 86, x: 540, z: 78, rx: 4, dessin: (x, y, k, i) => K.r(x, y, k, k, '#fff', 4, K.o(12)) + K.r(x, y, k, k, '#fff', 4, K.o(5, '', nb ? '#ffffff' : c('ocre'))) + pastille(K, x - 8, y + 2, i + 1, 27, { f: '#ffffff', z: 38, w: 600, dy: 2 }) });
    return s + K.p('M-30 1500H1090V1620H-30Z', c('platre'), K.o(5)) + K.pied({ z: 20, w: 500 });
    /** Un lézard vu de dessus, qui se promène au soleil. */
    function lezard(x, y) { const V = c('turq'), V2 = nb ? '#dddddd' : '#157f7b'; let g = '';
      g += F('M-14 40C-24 90 6 104 34 100C70 94 84 116 70 128C96 124 96 84 40 82C16 82 12 62 14 40Z', V);
      g += [[-1, -34, -58, -66], [1, -34, 58, -52], [-1, 26, -56, 52], [1, 26, 52, 58]].map(([k, y0, X, Y]) => K.p(`M${k * 14} ${y0}Q${X * .9} ${y0 + (Y - y0) * .2} ${X} ${Y}`, 'none', K.o(19)) + K.p(`M${k * 14} ${y0}Q${X * .9} ${y0 + (Y - y0) * .2} ${X} ${Y}`, 'none', K.o(11, '', V)) + suite(4, i => { const t = (Y < 0 ? -150 : 30) + i * 40; return Fr(X + 13 * Math.cos(t * Math.PI / 180), Y + 13 * Math.sin(t * Math.PI / 180), 5.4, V, '#ffffff', 2.8); }).join('') + Fr(X, Y, 8, V, '#ffffff', 2.8)).join('');
      g += F('M0 -62C24 -54 28 -10 20 40C14 54 -14 54 -20 40C-28 -10 -24 -54 0 -62Z', V) + F('M0 -122C24 -118 34 -92 24 -70C16 -54 -16 -54 -24 -70C-34 -92 -24 -118 0 -122Z', V) + [-1, 1].map(k => Fr(k * 24, -90, 11, '#ffffff', '#ffffff', 3.4) + K.ro(k * 25, -92, 5.4, E, RIEN)).join('');
      g += [[0, -36, 7], [-9, -14, 5], [9, -12, 5], [0, 8, 7], [-7, 28, 4.6], [8, 28, 4.6]].map(([a, b, r]) => K.ro(a, b, r, c('ocre'), K.o(2.4))).join('') + C(D('M-8 -104q8 -5 16 0', 3, V2));
      return K.g(x, y, g, .98, 92); } },
  etapes: [`On entoure le carré penché d’un carré droit, et l’on enlève ses quatre coins : deux coins font un rectangle. 1 : le grand carré 16, les coins 6 ; 16 − 6 = 10, côté ${RAC(10)} (G). 2 : 9 − 4 = 5, côté ${RAC(5)} (O). 3 : 25 − 12 = 13, côté ${RAC(13)} (L). 4 : 16 − 8 = 8, côté ${RAC(8)} (F).`, 'Aucun de ces côtés n’est entier : la racine carrée donne leur longueur exacte. Le mot est GOLF.'] };

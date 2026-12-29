// LE TÉLÉGRAPHE — six rubans, six petits tableaux de valeurs ; dix expressions sur le tableau de l'opérateur. Une seule convient aux TROIS colonnes de chaque ruban.
// Le piège : s'arrêter à la première colonne. 1 → 3 convient à 2x + 1, à 3x et à x + 2 ; le ruban 6 (1 → 1, 3 → 9) ressemble au carré jusqu'à sa dernière colonne ; x − 10 est là pour qui retranche à l'envers.
// Unicité : verifier() calcule les dix formules sur les nombres ÉCRITS et exige, pour chaque ruban, une seule formule juste partout, et au moins une fausse qui convient à la première colonne.
import { RIEN, crayon, seul } from '../outils-5-18.mjs';
const FORMULES = [['2x + 1', 'U', x => 2 * x + 1], ['x + 5', 'I', x => x + 5], ['3x', 'E', x => 3 * x], ['x²', 'R', x => x * x], ['x − 10', 'A', x => x - 10], ['2x', 'S', x => 2 * x], ['4x − 3', 'T', x => 4 * x - 3], ['x + 2', 'N', x => x + 2], ['5x', 'M', x => 5 * x], ['10 − x', 'G', x => 10 - x]];
const RUBANS = [[[1, 3], [4, 9], [10, 21]], [[2, 4], [3, 9], [5, 25]], [[3, 7], [5, 5], [8, 2]], [[1, 3], [2, 6], [7, 21]], [[2, 4], [4, 6], [10, 12]], [[1, 1], [3, 9], [5, 17]]];
const bonne = (T) => { if (FORMULES.filter(f => f[2](T[0][0]) === T[0][1]).length < 2) throw new Error('la première colonne suffit : ' + T); return seul(FORMULES.filter(f => T.every(([x, y]) => f[2](x) === y)), 'formule de ' + T); };
export default { nom: 'Le télégraphe', reponse: 'URGENT', dur: 2, maths: ['associer un tableau de valeurs et une expression'], mecanisme: 'une expression pour trois colonnes', monde: 'un bureau de télégraphe de 1900, un pic-vert opérateur et ses rubans', source: '5e, chapitre 18',
  police: 'special-elite', polices: ['alfa-slab-one', 'stix-two-text'], C: { encre: '#2b1b12', mur: '#ecd9a4', mur2: '#e2ca8a', bois: '#8a5430', bois2: '#6a3c20', papier: '#fffaf0', rouge: '#d53c2c', vert: '#4d8a4e', laiton: '#e9b44a', corr: '#b3104f' },
  NB: { mur: '#ffffff', mur2: '#ffffff', bois: '#ffffff', bois2: '#dddddd', papier: '#ffffff', rouge: '#cccccc', vert: '#dedede', laiton: '#ffffff' },
  consigne: 'Quelle expression donne <i>y</i> en fonction de <i>x</i> ? Elle doit être juste pour les trois colonnes du ruban. Écris sa lettre.', pouce: 'Ruban 6 : le carré va pour 1 et pour 3. Et pour 5 ? Cherche encore.',
  verifier: () => RUBANS.map(T => bonne(T)[1]).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, P = crayon(K, 4), A = 'alfa-slab-one', S = 'stix-two-text', o = K.o, n1 = K.n1, it = (s) => s.replace(/x/g, '<tspan font-style="italic">x</tspan>');
    // Le papier peint du bureau, les fils et leurs isolateurs.
    let s = K.fond(nb ? '#fff' : c('mur')) + P.C(K.r(-30, -30, 1110, 1200, K.motif('raies', 60, 40, `<rect width="30" height="40" fill="#e2ca8a" opacity=".6"/><path d="M45 8l5 7l-5 7l-5 -7z" fill="#d2b26a" opacity=".7"/>`), 0, RIEN));
    s += K.p('M-40 22Q260 60 545 34T1090 30M-40 40Q260 80 545 54T1090 48', 'none', o(3.4)) + [240, 545, 860].map(x => P.Fq(x - 7, 4, 14, 60, c('papier'), 6, '#ffffff', 3.4)).join('');
    // Le titre, sa plaque émaillée, le numéro sur un cachet, et la difficulté : des isolateurs.
    s += K.t(66, 124, 'Le télégraphe', 84, { F: A, a: 'start', f: nb ? '#111' : c('rouge') });
    s += K.g(906, 128, K.p(K.suite(28, i => { const a = i * Math.PI / 14, r = i % 2 ? 60 : 68; return `${i ? 'L' : 'M'}${n1(r * Math.cos(a))} ${n1(r * Math.sin(a))}`; }).join('') + 'Z', nb ? '#fff' : c('papier'), o(4)) + K.ro(0, 0, 49, 'none', o(3)) + K.t(0, 5, K.n, 50), 1, -8);
    s += K.points(724, 120, { pas: 36, signe: (x, y, p) => P.F(`M${x - 11} ${y + 26}V${y + 2}H${x - 15}V${y - 8}H${x - 9}V${y - 22}Q${x} ${y - 32} ${x + 9} ${y - 22}V${y - 8}H${x + 15}V${y + 2}H${x + 11}V${y + 26}Z`, p ? c('rouge') : c('papier'), p ? '#777777' : '#ffffff', 3.4) });
    s += K.consigne(66, 180, 640, 240, { z: 42, lh: 1.1, v: 'center' });
    // Le tableau des formules : dix plaques.
    s += P.Fq(56, 430, 938, 274, c('bois'), 14, '#ffffff', 5) + P.C(K.r(66, 440, 918, 254, 'none', 10, o(3, '', '#b77a4c')));
    const bon = RUBANS.map(bonne); s += FORMULES.map((f, i) => { const x = 74 + (i % 5) * 182, y = 449 + (i > 4 ? 122 : 0), n = bon.indexOf(f); return P.Fq(x, y, 174, 114, c('papier'), 12, '#ffffff', 4) + [[x + 10, y + 10], [x + 164, y + 10]].map(([a, b]) => K.ro(a, b, 3, E, RIEN)).join('') + K.t(x + 87, y + 31, it(f[0]), 44, { F: S, w: 600 }) + K.ro(x + 87, y + 83, 23, nb ? '#fff' : c('laiton'), o(3.4)) + K.t(x + 87, y + 84, f[1], 38, { F: S, w: 700 }) + (n < 0 ? '' : K.corr(K.r(x - 2, y - 2, 178, 118, 'none', 14, o(7, '', K.ROUGE)) + K.t(x + 36, y + 84, n + 1, 38, { F: S, w: 700, f: K.ROUGE }))); }).join('');
    // Le pic-vert, juché sur le tableau, qui frappe la clé.
    s += K.g(830, 432, pic(K, P));
    // Les six rubans : la bobine porte le numéro, le ruban le tableau de valeurs.
    s += RUBANS.map((T, i) => { const x = 66 + (i % 2) * 468, y = 730 + (i >> 1) * 140, X = x + 74, W = 376, H = 116, w = 102, h0 = 62; let g = P.O(`M${X + 6} ${y + 10}h${W}v${H}h${-W}z`, '#8a6a3a', 'opacity=".35"') + P.F(`M${X} ${y}H${X + W - 8}l8 14l-8 14l8 15l-8 15l8 14l-8 15l8 14l-8 15H${X}Z`, c('papier'), '#ffffff', 4);
      g += K.r(X + 8, y + 5, h0 - 4, H - 10, nb ? '#eee' : '#f4e3b2', 4, RIEN) + K.p(`M${X + 8} ${y + H / 2}H${X + W - 14}` + K.suite(3, j => `M${X + h0 + 4 + j * w} ${y + 8}V${y + H - 8}`).join(''), 'none', o(3)) + ['x', 'y'].map((l, r) => K.t(X + 34, y + 29 + r * 57, l, 46, { F: S, w: 600, i: 1 })).join('');
      g += T.map((q, j) => q.map((v, r) => K.t(X + h0 + 4 + (j + .5) * w, y + 30 + r * 57, v, 46, { F: S, w: 600 })).join('')).join('');
      g += P.Fr(x + 42, y + 58, 50, c('bois2')) + K.ro(x + 42, y + 58, 40, 'none', o(2.6, '', nb ? '#999' : '#a9704a')) + K.ro(x + 42, y + 58, 29, nb ? '#fff' : c('laiton'), o(4)) + K.t(x + 42, y + 60, i + 1, 42, { F: S, w: 700 }); return g; }).join('');
    // Le bureau et l'appareil : une case par ruban.
    s += P.F('M-40 1160H1090V1640H-40Z', c('bois2'), '#ffffff', 5) + P.C(K.suite(5, i => K.p(`M${-20 + (i * 263) % 700} ${1186 + i * 62}q90 -10 190 0t200 0`, 'none', o(3, 'opacity=".4"', '#3f2010'))).join(''));
    s += P.Fq(74, 1206, 902, 252, c('bois'), 18, '#ffffff', 5) + P.F('M50 1452H1000L984 1484H66Z', c('laiton'), '#ffffff', 4.4) + P.C(K.r(86, 1218, 878, 226, 'none', 12, o(3, '', '#b77a4c')));
    s += K.suite(6, i => { const x = 156 + i * 147.6; return P.Fr(x, 1262, 31, c('laiton')) + K.t(x, 1264, i + 1, 42, { F: S, w: 700 }) + (i < 5 ? K.p(`M${x + 40} 1262h66`, 'none', o(5, 'stroke-dasharray="1 13"', nb ? '#999' : c('laiton'))) : ''); }).join('');
    return s + K.cases(1312, { cote: 106, jeu: 41.6, F: S, z: 82, dessin: (x, y, k) => P.Fq(x - 9, y - 9, k + 18, k + 18, c('laiton'), 10, '#ffffff', 4) + K.r(x, y, k, k, '#fff', 5, o(4)) }) + K.pied({ z: 21, f: nb ? '#111' : c('papier') }); },
  etapes: ['1 → 3 ne suffit pas : 2x + 1, 3x et x + 2 conviennent. Il faut essayer les trois colonnes !', 'Ruban 1 : 2x + 1 (3, 9, 21), U. Ruban 2 : x² (4, 9, 25), R. Ruban 3 : 10 − x (7, 5, 2), G. Ruban 4 : 3x, E. Ruban 5 : x + 2, N.', 'Ruban 6 : x² donne 1 et 9, puis 25 au lieu de 17. C’est 4x − 3 (1, 9, 17), T. Le message est URGENT !'] };
/** Le pic-vert opérateur, de profil, tourné vers la gauche ; ses pattes en (0, 0), haut de 250. Il frappe la clé posée devant lui. */
function pic(K, P) { const nb = K.nb, o = K.o, E = K.encre, V = '#5d9a55', G = '#e0e0e0', L = (d, e = 4) => K.p(d, 'none', o(e)); let s = '';
  // La clé de télégraphe.
  s += P.Fq(-128, -16, 116, 16, '#6a3c20', 4, '#cccccc') + P.D('M-112 -34L-34 -40', 14, E) + P.D('M-112 -34L-34 -40', 6, '#e9b44a', '#ffffff') + P.F('M-64 -16V-46H-48V-16Z', '#e9b44a', '#ffffff', 3.4) + P.Fv(-108, -45, 20, 8, '#2b1b12', '#777777') + L('M-134 -76l-16 -10M-128 -92l-10 -16M-112 -100l-2 -18', 5);
  // La queue, le corps, l'aile.
  s += P.F('M44 -76L122 4L96 14L84 4L74 18L22 -34Z', '#3f7040', '#bbbbbb') + P.F('M-6 -170C44 -176 76 -120 62 -60C52 -16 12 -2 -18 -14C-40 -24 -42 -70 -34 -110C-30 -140 -26 -166 -6 -170Z', V, G, 4.4) + P.F('M-30 -110C-10 -96 -4 -52 -12 -16C-34 -20 -42 -60 -30 -110Z', '#f3ecc4', '#ffffff', 3.4) + P.F('M14 -140C58 -134 78 -84 60 -36C34 -40 8 -78 14 -140Z', '#3f7040', '#c6c6c6') + L('M28 -106Q44 -78 58 -64M26 -84Q36 -64 50 -52', 3.4);
  // Le gilet de l'opérateur, la manchette, les pattes.
  s += L('M-8 -10V4M-8 4h-16M-8 4h12M22 -12V4M22 4h-14M22 4h14', 6);
  // La tête et son bec-marteau.
  s += K.p('M-56 -170L-114 -58L-40 -140Z', nb ? '#fff' : '#e9b44a', o(4.4)) + P.F('M-62 -172C-66 -212 -30 -236 4 -226C34 -218 38 -180 20 -158C4 -136 -30 -128 -46 -142C-56 -150 -60 -160 -62 -172Z', V, G, 4.4) + P.F('M-52 -146C-40 -164 -14 -160 -6 -150C-14 -132 -40 -128 -52 -146Z', '#d53c2c', '#8f8f8f', 3.4);
  s += P.F('M-58 -196C-44 -226 -6 -236 14 -220C34 -212 40 -196 54 -196C44 -180 30 -186 22 -194C-4 -212 -36 -206 -58 -196Z', '#d53c2c', '#bbbbbb', 4);
  // La visière verte du télégraphiste.
  s += P.F('M-70 -196Q-34 -218 6 -206L2 -192Q-34 -204 -84 -178Z', '#2f6f86', '#9a9a9a', 4) + P.oeil(-26, -178, 13, -.6, .6) + L('M-40 -188Q-28 -196 -14 -188', 4);
  return s; }

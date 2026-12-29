// À CHAQUE MUR SON POT — six murs blancs à peindre, dans une ville en escaliers. L'aire du rectangle : longueur × largeur ; on prend le pot qui couvre juste cette aire.
// Les pièges, un pot pour chacun : le demi-périmètre (9, 10) et le périmètre (16, 18, 20, 22) au lieu de l'aire. Les murs 4 et 5 ont la même aire, 24 m², sans avoir les mêmes côtés : il y a deux pots de 24 m².
// Unicité : verifier() relit les côtés sur le mur DESSINÉ à l'échelle, multiplie, et cherche le pot ; les erreurs d'élève ne donnent aucun autre mot (cherché au dictionnaire).
import { RIEN, aire, cote, crayon, enseigne, exige, suite } from '../outils-6-12.mjs';
const U = 40, MURS = [[5, 3], [7, 2], [5, 4], [6, 4], [8, 3], [9, 2]], LIEUX = [[190, 590], [560, 590], [120, 860], [628, 860], [72, 1100], [522, 1100]];
const POTS = [[24, 'T'], [10, 'I'], [15, 'G'], [18, 'E'], [9, 'A'], [20, 'U'], [16, 'L'], [24, 'T'], [22, 'S'], [14, 'O']];
const quad = (i) => { const [x, y] = LIEUX[i], [L, l] = MURS[i]; return [[x, y], [x + L * U, y], [x + L * U, y - l * U], [x, y - l * U]]; };
export default { nom: 'À chaque mur son pot', reponse: 'GOUTTE', dur: 1, maths: ['aire du rectangle : longueur × largeur'], mecanisme: 'le pot qui couvre juste le mur', monde: 'une ville du Chili en escaliers au-dessus du port, un pélican peintre en bâtiment', source: '6e, chapitre 12',
  police: 'baloo-2', polices: ['londrina-solid', 'barlow-condensed', 'rubik'], C: { encre: '#1d2352', ciel: '#2f6fd6', ciel2: '#8fc6f2', sable: '#ffe6b0', terre: '#f2a65e', quai: '#33407f', corr: '#d1003f' }, NB: { ciel: '#ffffff', ciel2: '#ffffff', sable: '#ffffff', terre: '#ffffff', quai: '#ffffff' },
  consigne: 'Calcule l’aire de chaque mur. Quel pot couvre juste cette aire ? Écris sa lettre.',
  pouce: 'Dans un mur de 5 m sur 3 m, combien de carrés de 1 m de côté ?',
  verifier: () => MURS.map((m, i) => { const a = aire(quad(i)) / U / U; exige(a === m[0] * m[1], 'mur mal tracé'); const P = POTS.filter(p => p[0] === a), qui = MURS.filter(n => n[0] * n[1] === a).length; exige(P.length === qui && new Set(P.map(p => p[1])).size === 1, 'les pots de ' + a); return P[0][1]; }).join(''),
  marque: (K, i) => numero(K, 0, 0, i + 1),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, P = crayon(K, 4), T = 'londrina-solid';
    // ── Le ciel, la mer au fond, la colline en terrasses. ──
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#2360c9'], [.3, '#7fbdf0'], [1, '#7fbdf0']]));
    s += P.A('M-40 420C120 380 250 356 420 372S760 330 1090 400V620H-40Z', '#f7c178', '#ffffff') + P.A('M-40 590H1090V860H-40Z', '#f6b469', '#ffffff') + P.A('M-40 860H1090V1100H-40Z', '#f2a05a', '#ffffff') + P.A('M-40 1100H1090V1330H-40Z', '#eb8d50', '#ffffff');
    // Les murs de soutènement, sous chaque rangée : clairs, pour qu'on y lise les longueurs.
    s += [590, 860, 1100].map((y) => K.p(`M-40 ${y}H1090V${y + 56}H-40Z`, nb ? '#fff' : '#ffe6b0', K.o(4.4))).join('');
    // Les escaliers, le linge, les palmiers, le chat.
    const marches = (x, y, n, g) => P.F(`M${x} ${y}` + suite(n, () => `v-22h${g * 24}`).join('') + `V${y}Z`, '#fff3d6', '#ffffff', 3.6);
    s += marches(478, 590, 3, 1) + marches(470, 860, 6, 1) + marches(1004, 860, 4, 1) + marches(60, 590, 4, 1);
    s += palmier(K, P, 30, 860) + palmier(K, P, 1016, 590);
    // ── Les six maisons : le mur blanc en bas, l'étage de tôle peinte au-dessus. ──
    const TOLE = ['#ff6f61', '#ffd447', '#38a3a5', '#e94f8a', '#7a5cc9', '#59b86b'], TOIT = ['pointu', 'plat', 'plat', 'plat', 'plat', 'pointu'];
    s += MURS.map(([L, l], i) => { const [x, y] = LIEUX[i], w = L * U, h = l * U, h1 = [50, 62, 38, 38, 50, 54][i], Y = y - h - h1, f = TOLE[i], n = Math.round(w / 74); let g = '';
      g += TOIT[i] === 'pointu' ? P.F(`M${x - 14} ${Y + 4}L${x + 34} ${Y - 28}H${x + w - 34}L${x + w + 14} ${Y + 4}Z`, '#c9455a', '#cccccc') : P.F(`M${x - 10} ${Y - 14}H${x + w + 10}V${Y + 4}H${x - 10}Z`, '#fff3d6', '#dddddd');
      g += P.F(`M${x} ${Y + 4}H${x + w}V${y - h}H${x}Z`, f, '#ffffff') + P.S(K.p(suite(Math.floor(w / 10) - 1, j => `M${x + 10 + j * 10} ${Y + 8}V${y - h - 4}`).join(''), 'none', K.o(2, 'opacity=".22"'))) + suite(n, j => { const X = x + (j + .5) * w / n; return P.F(`M${X - 16} ${Y + 14}h32v${h1 - 26}h-32Z`, '#dff2ff', '#ffffff', 3.4) + K.p(`M${X} ${Y + 14}v${h1 - 26}`, 'none', K.o(2.6)); }).join('');
      g += K.r(x, y - h, w, h, '#ffffff', 0, K.o(5.4)) + P.S(K.p(`M${x + w - 62} ${y - 14}h16M${x + w - 42} ${y - 14}h16M${x + w - 52} ${y - 24}h16M${x + 10} ${y - h + 14}h16M${x + 30} ${y - h + 14}h16`, 'none', K.o(3, 'opacity=".55"', '#e4c9a0')));
      g += cote(K, [x, y], [x + w, y], `${L} m`, { d: 28, z: 37, rappel: false, w: 600, F: 'rubik' }) + cote(K, [x + w, y], [x + w, y - h], `${l} m`, { d: 18, z: 37, rappel: false, dt: [46, 0], w: 600, F: 'rubik', halo: nb ? '#fff' : i > 3 ? '#f2a05a' : i > 1 ? '#f6b469' : '#f7c178', he: 9 });
      return g + numero(K, x + 12, y - h + 4, i + 1) + K.corr(K.t(x + w / 2 + 8, y - h / 2 + 2, `${L} × ${l} = ${L * l}`, Math.min(42, w / 5.1), { w: 700, f: K.ROUGE })); }).join('');
    // ── Le titre, peint au rouleau ; le pélican sur son échelle. ──
    s += K.g(136, 646, chat(K, P), .72) + enseigne(K, 66, 102, 'À chaque mur', 102, { F: T, w: 900, a: 'start', f: '#ffd447', bord: '#1d2352', be: 16, ombre: '#e94f8a', nb: '#111' }) + enseigne(K, 66, 180, 'son pot', 90, { F: T, w: 900, a: 'start', f: '#ffffff', bord: '#1d2352', be: 16, ombre: '#e94f8a', nb: '#111' });
    s += K.points(366, 190, { pas: 46, signe: (x, y, p) => P.F(`M${x - 5} ${y - 4}h10v28h-10Z`, '#f2a65e', '#ffffff', 3.2) + K.p(`M${x - 15} ${y - 30}h30v24h-30Z`, p ? nb ? '#111' : '#e94f8a' : '#ffffff', K.o(3.6)) });
    s += K.r(54, 238, 636, 148, nb ? '#fff' : '#fffaf0', 18, K.o(4.4)) + K.consigne(74, 232, 600, 160, { z: 42, w: 600, lh: 1.1, v: 'center', ls: -.6 });
    s += K.g(858, 246, pelican(K, P));
    // ── Le quai et ses dix pots. ──
    s += P.F('M-40 1310H1090V1640H-40Z', '#33407f', '#ffffff', 4.4) + P.S(K.p('M-40 1322H1090', 'none', K.o(4, 'opacity=".5"', '#8fc6f2')));
    s += POTS.map(([n, l], i) => { const x = 66 + 45.9 + i * 91.8, y = 1302, bon = MURS.some(m => m[0] * m[1] === n); return K.p(`M${x - 34} ${y - 104}C${x - 34} ${y - 146} ${x + 34} ${y - 146} ${x + 34} ${y - 104}`, 'none', K.o(4)) + P.F(`M${x - 42} ${y - 108}H${x + 42}L${x + 38} ${y}Q${x} ${y + 8} ${x - 38} ${y}Z`, '#eef2fb', '#ffffff') + K.p(`M${x - 44} ${y - 118}H${x + 44}V${y - 104}H${x - 44}Z`, nb ? '#fff' : '#ffd447', K.o(4)) + K.t(x, y - 81, `${n}\u202fm²`, 36, { F: 'barlow-condensed', w: 700 }) + K.ro(x, y - 32, 26, '#ffffff', K.o(3.6)) + K.t(x, y - 31, l, 38, { w: 700, F: 'rubik' }) + K.corr(bon ? K.ro(x, y - 32, 30, 'none', K.o(8, '', K.ROUGE)) : ''); }).join('');
    return s + K.cases(1380, { cote: 104, jeu: 40, z: 80, marque: 27, dessin: (x, y, k) => K.r(x, y, k, k, '#ffffff', 12, K.o(4.8)) }) + K.pied({ z: 21, w: 600, f: nb ? '#111' : '#ffffff' }); },
  etapes: ['L’aire d’un rectangle, c’est longueur × largeur.', 'Mur 1 : 5 × 3 = 15 m², G. Mur 2 : 7 × 2 = 14 m², O. Mur 3 : 5 × 4 = 20 m², U. Mur 4 : 6 × 4 = 24 m², T. Mur 5 : 8 × 3 = 24 m², T. Mur 6 : 9 × 2 = 18 m², E.', 'Ajouter 5 + 3, ou faire le tour du mur, donne une longueur, pas une aire.', 'Six murs, six pots ouverts, et pas une GOUTTE de trop.'] };
/** Le numéro d'un mur, sur sa plaque émaillée. */
function numero(K, x, y, n) { return K.ro(x, y, 25, K.nb ? '#111' : K.encre, K.o(3.4, '', '#ffffff')) + K.t(x, y + 1, n, 36, { w: 700, f: '#ffffff', F: 'rubik' }); }
function palmier(K, P, x, y) { return P.F(`M${x - 8} ${y}C${x - 2} ${y - 60} ${x - 10} ${y - 90} ${x + 2} ${y - 128}h12C${x + 6} ${y - 90} ${x + 14} ${y - 60} ${x + 10} ${y}Z`, '#a4643a', '#ffffff', 3.6) + [[-70, 10], [-52, -34], [0, -52], [56, -34], [72, 12]].map(([a, b]) => P.F(`M${x + 8} ${y - 128}Q${x + 8 + a * .5} ${y - 128 + b - 30} ${x + 8 + a} ${y - 128 + b + 18}Q${x + 8 + a * .5} ${y - 128 + b} ${x + 8} ${y - 128}Z`, '#38a36a', '#dddddd', 3.4)).join(''); }
/** Un chat assis de dos, qui regarde la mer. */
function chat(K, P) { return P.F('M-26 0C-34 -34 -20 -56 0 -56S34 -34 26 0Z', '#ffffff', '#ffffff', 3.6) + P.F('M-20 -88L-18 -66H18L20 -88L8 -78H-8Z', '#ffffff', '#ffffff', 3.6) + P.F('M-21 -66C-21 -86 21 -86 21 -66S-21 -46 -21 -66Z', '#ffffff', '#ffffff', 3.6) + K.p('M24 -6C52 -4 50 -34 36 -38', 'none', K.o(6)); }
/** Le pélican peintre : son bec sert de seau. (0, 0) : le milieu du corps. */
function pelican(K, P) { const nb = K.nb, E = K.encre, o = 4.2; let s = '';
  // L'échelle, les pattes.
  s += K.p('M-62 176L-40 -120M74 176L52 -120M-58 120H70M-54 66H66M-50 12H62', 'none', K.o(13)) + K.p('M-62 176L-40 -120M74 176L52 -120M-58 120H70M-54 66H66M-50 12H62', 'none', K.o(6, '', nb ? '#fff' : '#f2a65e'));
  s += K.p('M-10 84V118M28 84V118', 'none', K.o(12)) + K.p('M-10 84V118M28 84V118', 'none', K.o(5, '', nb ? '#fff' : '#ffb03a')) + P.F('M-30 120q20 -12 34 0ZM10 120q20 -12 36 0Z', '#ffb03a', '#ffffff', 3.6);
  // Le corps, la queue, la salopette.
  s += P.F('M88 58L128 82L84 88Z', '#cfd8ea', '#dddddd', o) + P.F('M-54 20C-60 -34 -22 -56 14 -52C70 -48 104 10 92 62C82 96 -4 104 -34 74C-46 60 -52 42 -54 20Z', '#ffffff', '#ffffff', o);
  // Le cou et la tête.
  s += P.F('M-44 10C-62 -40 -6 -70 -20 -110C-30 -140 6 -170 34 -154C62 -138 56 -100 40 -78C22 -54 28 -30 34 -8Z', '#ffffff', '#ffffff', o);
  s += P.F('M-14 -124C-60 -132 -120 -126 -164 -112L-160 -100C-116 -104 -60 -104 -14 -102Z', '#ffb03a', '#dddddd', o) + P.F('M-160 -100C-150 -40 -80 -14 -30 -58C-16 -72 -12 -88 -14 -102C-60 -104 -116 -104 -160 -100Z', '#ffd447', '#ffffff', o) + P.S(K.p('M-146 -78C-124 -52 -72 -40 -38 -70', 'none', K.o(5, 'opacity=".8"', '#fff3b8')));
  s += K.p('M-164 -112L-172 -92L-158 -98', nb ? '#ddd' : '#ff6f61', K.o(3.6)) + K.ro(12, -128, 13, '#ffffff', K.o(3.6)) + K.ro(8, -127, 6.4, E, RIEN) + K.ro(10, -130, 2, '#fff', RIEN) + K.p('M0 -146q12 -8 24 0', 'none', K.o(3.6));
  // Une casquette de peintre, la visière tachée.
  s += P.F('M-12 -146C-16 -190 50 -204 60 -152C62 -144 60 -138 56 -134Q22 -156 -12 -146Z', '#e94f8a', '#dddddd', o) + P.F('M-14 -148C-34 -156 -54 -152 -62 -142C-42 -138 -22 -140 -4 -144Q-8 -148 -14 -148Z', '#c93a72', '#ffffff', o) + K.ro(26, -186, 5, nb ? '#fff' : '#ffd447', K.o(3)) + P.S(K.p('M34 -166q8 2 12 10', 'none', K.o(5, '', '#ffb3d0')) + K.ro(-44, -148, 4, '#ffd447', RIEN));
  // L'aile et le rouleau, le numéro sur la bavette.
  s += K.p('M-86 34L-108 66', 'none', K.o(9)) + K.p('M-20 34L-86 34', 'none', K.o(9)) + P.F('M-146 48L-92 82L-104 104L-160 70Z', '#e94f8a', '#dddddd', o) + P.F('M56 -18C24 -14 -24 4 -34 34C-20 52 36 58 62 36Z', '#cfd8ea', '#e6e6e6', o) + K.p('M-22 36q16 -2 28 -12M2 46q16 -4 26 -16', 'none', K.o(3));
  return s + K.g(40, 66, K.ro(0, 0, 36, nb ? '#fff' : '#ffd447', K.o(4.2)) + K.t(0, 3, K.n, 37, { w: 800 })); }

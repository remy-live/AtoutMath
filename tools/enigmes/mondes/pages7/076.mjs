// RAMER DES DEUX CÔTÉS — cinq pirogues, cinq équations avec des x aux deux bouts. On résout, puis on relie à la règle la pirogue au ponton qui porte la solution : le trait passe sur un nénuphar, et un seul.
// Trois équations courtes, deux entières : cinq minutes avec la règle. Les pièges ont leur ponton : s'arrêter à 2x = 6 (6), enlever 3 au lieu de diviser (9), perdre un signe (3 au lieu de −3). Ces traits-là traversent un autre nénuphar, ou aucun.
// Unicité : verifier() résout les équations DESSINÉES et mesure, sur les coordonnées dessinées, quels nénuphars touche chaque trait : le bon en plein cœur, les autres à plus de 80 unités (une règle un peu de travers ne trompe personne). Placement et mélanges cherchés à part, passés au dictionnaire : aucun autre mot. Le mot, ses lettres une à une et les huit nénuphars ont été relus de haut en bas, de gauche à droite et en anagrammes : ni P, ni T, ni N ensemble, qui faisaient un gros mot.
import { RIEN, auTrait, crayon, dit, ex, exige, pastille, semis, seul, signes, solution, suite, titre } from '../outils-7-08.mjs';
const PIROGUES = ['5x = 3x + 6', '4x = x + 12', '3x + 10 = x + 4', 'x + 6 = 4x', '4x + 1 = 3x + 8'], PONTONS = [-3, -2, 2, 3, 4, 6, 7, 9];
const NENUPHARS = [[530, 605, 'V'], [799, 857, 'I'], [760, 590, 'D'], [565, 937, 'E'], [576, 1158, 'O'], [627, 531, 'F'], [670, 962, 'B'], [750, 1023, 'M']];
const A = (i) => [446, 560 + i * 158], B = (j) => [868, 492 + j * 98], ponton = (e) => { const [a, b] = solution(e); return seul(PONTONS.map((v, j) => j), j => b === 1 && PONTONS[j] === a, 'ponton de ' + e); };
const traverse = (i) => { const j = ponton(PIROGUES[i]), D = NENUPHARS.map(n => auTrait(n, A(i), B(j))); exige(D.filter(d => d < 80).length === 1 && Math.min(...D) < 3, 'le trait ' + (i + 1) + ' hésite'); return NENUPHARS[D.indexOf(Math.min(...D))]; };
export default { nom: 'Ramer des deux côtés', reponse: 'VIDEO', dur: 2, maths: ['résoudre ax + b = cx + d en regroupant les x dans un membre'], mecanisme: 'une règle tendue de la pirogue au ponton', monde: 'une rivière au matin, dix loutres dans cinq pirogues, et personne n’avance', source: '4e, chapitre 8',
  police: 'overpass', polices: ['bagel-fat-one'], C: { encre: '#17333a', foret: '#1d6b57', foret2: '#15574a', eau: '#a6e4e4', eau2: '#c9f1ee', sable: '#f6d79a', bois: '#c88a4d', bois2: '#a86d36', loutre: '#b07a4f', museau: '#f7e2c4', gilet: '#ff7a45', jaune: '#ffcf47', feuille: '#5fb760', creme: '#fffaec', corr: '#d1003f' },
  NB: { foret: '#ffffff', foret2: '#ffffff', eau: '#ffffff', eau2: '#ffffff', sable: '#ffffff', bois: '#ffffff', bois2: '#dddddd', loutre: '#ffffff', museau: '#ffffff', gilet: '#dddddd', jaune: '#ffffff', feuille: '#e4e4e4', creme: '#ffffff' },
  consigne: 'Résous chaque équation. Relie à la règle, de point à point, la pirogue au ponton de sa solution. Le trait passe sur une lettre : écris-la.',
  pouce: 'Enlève le plus petit nombre de x des deux côtés : il n’en reste plus que d’un seul.',
  verifier: () => PIROGUES.map((e, i) => traverse(i)[2]).join(''),
  marque: (K, i) => pastille(K, 0, 0, i + 1, 27, { f: K.c('jaune'), w: 900, z: 40, dy: 3 }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, cr = crayon(K, 4), { F, Fr, Fv, Fq, T, D, O, C } = cr, CL = nb ? '#111' : c('creme');
    let s = K.fond(c('eau')) + C(suite(30, i => { const x = (i * 337) % 1000, y = 500 + (i * 173) % 740; return K.p(`M${x} ${y}q16 -9 32 0t32 0t32 0`, 'none', K.o(6, '', c('eau2'))); }).join(''));
    // ── La rive et sa forêt : le titre, la consigne. ──
    s += F(`M-40 -40H1090V420C980 446 900 428 800 440S560 452 440 436S180 452 60 436S-20 440 -40 432Z`, c('foret'), '#ffffff', 5) + C(suite(9, i => K.p(`M${-30 + i * 136} 40l44 -96l44 96h-24l36 70h-112l36 -70z`, c('foret2'), RIEN)).join(''));
    s += titre(K, 66, 113, 'Ramer des', 96, { F: 'bagel-fat-one', a: 'start', f: c('jaune') }) + titre(K, 66, 205, 'deux côtés', 96, { F: 'bagel-fat-one', a: 'start', f: '#ffffff' });
    s += bouee(884, 128) + signes(K, 676, 92, 50, (p) => K.g(0, 0, F('M-4 -4L-4 40H4L4 -4Z', c('bois'), '#ffffff', 3) + Fv(0, -20, 12, 22, p ? c('gilet') : '#ffffff', p ? '#444444' : '#ffffff', 3.4), 1, 14));
    s += K.consigne(66, 278, 918, 152, { z: 42, w: 600, lh: 1.15, f: CL });
    // ── La rive d'en face et les huit pontons. ──
    s += F('M1090 440H1010C990 600 1022 760 1002 900S1016 1140 1006 1250H1090Z', c('feuille'), '#eeeeee', 4);
    s += PONTONS.map((v, j) => { const [x, y] = B(j); return C(K.r(x + 14, y + 30, 200, 14, '#17333a', 0, `${RIEN} opacity=".16"`)) + F(`M${x + 34} ${y + 28}V${y + 48}M${x + 126} ${y + 28}V${y + 48}`, 'none', 'none', 9) + Fq(x + 12, y - 36, 230, 70, c('bois'), 4) + D(`M${x + 126} ${y - 34}V${y + 32}M${x + 164} ${y - 34}V${y + 32}`, 3) + Fq(x + 20, y - 29, 98, 56, c('creme'), 6, '#ffffff', 3) + K.t(x + 69 - (v < 0 ? 4 : 0), y + 2, dit([v, 1]), 44, { w: 800 }) + Fr(x, y, 10, '#ffffff', '#ffffff', 5); }).join('');
    // ── Les nénuphars, puis les pirogues. ──
    s += K.corr(PIROGUES.map((e, i) => K.p(`M${A(i)}L${B(ponton(e))}`, 'none', K.o(6, '', nb ? '#555' : K.ROUGE))).join(''));
    s += NENUPHARS.map(([x, y, l], i) => { const a = i * 47 % 360, bon = PIROGUES.some((e, k) => traverse(k)[2] === l); return K.g(x, y, F('M0 0L41 -10A42 42 0 1 0 39 15Z', c('feuille'), '#e4e4e4', 3.4), 1, a) + Fr(x, y, 28, '#ffffff', '#ffffff', 3.4) + K.t(x, y + 3, l, 44, { w: 800 }) + (bon ? K.corr(K.ro(x, y, 30, 'none', K.o(8, '', nb ? '#555' : K.ROUGE))) : ''); }).join('');
    s += PIROGUES.map((e, i) => pirogue(e, i, ...A(i))).join('');
    // ── La plage et les cases. ──
    s += F('M-40 1262C160 1244 300 1270 480 1256S820 1270 1090 1250V1640H-40Z', c('sable'), '#ffffff', 5) + C(semis(34, 0, 1290, 1050, 270, 60, 7).map(([x, y, q]) => K.ro(x, y, 3 + 3 * q, '#e6bf78', RIEN)).join(''));
    s += K.cases(1352, { cote: 118, jeu: 54, rx: 14, marque: 32, z: 90, dessin: (x, y, k) => K.r(x, y, k, k, '#ffffff', 14, K.o(4.5)) });
    return s + K.pied({ w: 600, z: 20 });
    /** Une bouée de sauvetage : le numéro au milieu. */
    function bouee(x, y) { return Fr(x, y, 84, '#ffffff', '#ffffff', 5) + [0, 90, 180, 270].map(a => K.g(x, y, F('M-26 -80A84 84 0 0 1 26 -80L17 -52A55 55 0 0 0 -17 -52Z', c('gilet'), '#dddddd', 4), 1, a + 45)).join('') + Fr(x, y, 54, c('jaune'), '#ffffff', 5) + K.t(x, y + 4, K.n, 62, { w: 900 }); }
    /** Une pirogue de profil, son équation sur la coque, une loutre à chaque bout, qui rament chacune de leur côté. (x, y) : le point de la proue. */
    function pirogue(e, i, x, y) { const l = 62, r = x - 18, f = [c('gilet'), c('jaune'), '#ff9fb1', '#b9a3ee', '#ffffff'][i]; let g = C(K.p(`M${l + 10} ${y + 46}Q${(l + r) / 2} ${y + 66} ${r - 10} ${y + 46}`, 'none', K.o(10, 'opacity=".8"', '#ffffff')));
      g += loutre(l + 74, y - 28, -1) + loutre(r - 74, y - 28, 1);
      g += D(`M${(l + r) / 2} ${y - 20}V${y - 50}`, 6, c('bois2')) + pastille(K, (l + r) / 2, y - 68, i + 1, 29, { f: c('jaune'), w: 900, z: 42, dy: 3 });
      g += F(`M${l - 6} ${y - 42}Q${l + 24} ${y - 28} ${l + 60} ${y - 28}H${r - 60}Q${r - 24} ${y - 28} ${r + 6} ${y - 42}Q${r + 2} ${y + 44} ${r - 52} ${y + 44}H${l + 52}Q${l - 2} ${y + 44} ${l - 6} ${y - 42}Z`, f, '#ffffff', 4.5) + Fq(l + 12, y - 19, r - l - 24, 52, '#ffffff', 26, '#ffffff', 3) + ex(K, (l + r) / 2, y + 10, e, e.length > 15 ? 41 : 43, { w: 800 });
      return g + D(`M${r + 5} ${y - 20}L${x} ${y}`, 4) + Fr(x, y, 10, '#ffffff', '#ffffff', 5); }
    /** Une loutre au travail, u : le côté où elle rame. Les hanches en y. */
    function loutre(x, y, u) { const p = c('loutre'); let g = F(`M${x - 30} ${y + 10}Q${x - 32} ${y - 26} ${x} ${y - 30}Q${x + 32} ${y - 26} ${x + 30} ${y + 10}Z`, c('gilet'), '#dddddd', 3.6);
      g += K.g(x + u * 38, y - 16, F('M-3.5 -36H3.5V34H-3.5Z', c('bois'), '#ffffff', 3) + Fv(0, -48, 10, 18, c('bois'), '#ffffff', 3), 1, u * 30) + T(`M${x + u * 14} ${y - 14}L${x + u * 38} ${y - 16}`, 11, p, '#ffffff', 3);
      g += Fr(x - 23, y - 66, 8, p, '#ffffff', 3.4) + Fr(x + 23, y - 66, 8, p, '#ffffff', 3.4) + Fv(x, y - 50, 30, 27, p, '#ffffff', 3.6) + O(`M${x + u * 5 - 17} ${y - 41}a17 13 0 1 0 34 0a17 13 0 1 0 -34 0Z`, c('museau')) + K.ro(x - 10 + u * 5, y - 56, 4, E, RIEN) + K.ro(x + 12 + u * 5, y - 56, 4, E, RIEN) + Fv(x + u * 6, y - 47, 6, 4, E, '#111', 2) + D(`M${x + u * 6 - 7} ${y - 38}q7 6 14 0M${x + u * 6 - 14} ${y - 42}l-12 -3M${x + u * 6 + 14} ${y - 42}l12 -3`, 2.4);
      return g; } },
  etapes: ['On regroupe les <i>x</i> d’un côté, les nombres de l’autre.', 'Pirogue 1 : 5<i>x</i> − 3<i>x</i> = 6, soit 2<i>x</i> = 6, donc <i>x</i> = 3 (V). Pirogue 2 : 3<i>x</i> = 12, donc <i>x</i> = 4 (I). Pirogue 3 : 2<i>x</i> = −6, donc <i>x</i> = −3 (D). Pirogue 4 : 6 = 3<i>x</i>, donc <i>x</i> = 2 (E). Pirogue 5 : <i>x</i> = 8 − 1 = 7 (O).', 'Le mot : VIDEO. Quant aux loutres, elles rament des deux côtés : la pirogue ne bouge pas.'] };

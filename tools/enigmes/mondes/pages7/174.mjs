// LE RELAIS DES BISONS — deux pièces, une grande et une petite. Un bison compte trois résultats, l'autre en voit quatre : c'est lui qui a raison (pile-face et face-pile, cela fait deux). Six évènements, sept bidons de lait, une fraction et une lettre sur chacun.
// Les pièges : un tiers et deux tiers (les trois « résultats » du premier bison), un quart pour « une pile et une face » (l'ordre oublié). Deux évènements extrêmes : l'impossible (0) et le certain (1).
// Unicité : verifier() énumère les quatre issues, compte, et cherche le bidon qui porte la fraction : un seul. Toutes les suites d'erreurs ont été passées au dictionnaire : aucun autre mot.
import { DEUX_PIECES, RIEN, casesA, chance, crayon, etoile, exige, FR, frac, n1, pastille, signes, suite, surLaBande, titre } from '../outils-7-18.mjs';
const piles = (i) => i.filter(x => x === 'pile').length;
const EVT = [{ t: 'une pile et<br>une face', f: (i) => piles(i) === 1 }, { t: 'au moins<br>une pile', f: (i) => piles(i) >= 1 }, { t: 'deux faces', f: (i) => piles(i) === 0 }, { t: 'deux fois le<br>même côté', f: (i) => i[0] === i[1] }, { t: 'au plus<br>deux piles', f: (i) => piles(i) <= 2 }, { t: 'trois piles', f: (i) => piles(i) === 3 }];
const BIDONS = [[0, 1, 'N'], [1, 4, 'I'], [1, 3, 'U'], [1, 2, 'T'], [2, 3, 'D'], [3, 4, 'R'], [1, 1, 'O']];
export default { nom: 'Le relais des bisons', reponse: 'TRITON', dur: 2, maths: ['deux épreuves : les quatre issues de deux pièces, probabilités de 0 à 1'], mecanisme: 'quatre résultats et non trois', monde: 'un relais de diligence où l’on ne sert que du lait, deux bisons, une grande et une petite pièce', source: '4e, chapitre 18',
  police: 'overpass', polices: ['rye'], C: { encre: '#3a1f24', mur: '#f4c9b4', mur2: '#f8d8c7', bois: '#a4523c', bois2: '#7c382f', lait: '#ffffff', metal: '#cfe2e6', metal2: '#9fc0c8', sauge: '#3f8f83', or: '#ffc845', bison: '#c9824c', laine: '#8a4f30', creme: '#fff6e6', corr: '#c8003c' },
  NB: { mur: '#ffffff', mur2: '#ffffff', bois: '#ffffff', bois2: '#d5d5d5', metal: '#ffffff', metal2: '#d8d8d8', sauge: '#cccccc', or: '#ffffff', bison: '#ffffff', laine: '#c4c4c4', creme: '#ffffff' },
  consigne: 'On lance deux pièces équilibrées : note tous les résultats. Cherche la probabilité de chaque évènement, et écris la lettre du bidon.',
  pouce: 'La grande sur pile et la petite sur face, ou bien l’inverse : est-ce le même résultat ?',
  verifier: () => { exige(DEUX_PIECES.length === 4, 'quatre issues'); return EVT.map(e => surLaBande(BIDONS, chance(DEUX_PIECES, e.f))).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, { A, F, Fr, Fv, Fq, C, D, T } = crayon(K, 4.4);
    let s = K.fond(c('mur')) + C(suite(12, i => K.r(-30 + i * 96, -40, 48, 900, c('mur2'), 0, RIEN)).join(''));
    // ── L'enseigne pend à deux chaînes ; un fer à cheval porte le numéro. ──
    s += D('M150 -40V46M730 -40V46', 5) + Fq(66, 44, 742, 108, c('bois'), 14) + C(D('M80 78h714M80 118h714', 3, c('bois2'))) + titre(K, 437, 100, 'Le relais des bisons', 61, { F: 'rye', f: c('creme'), bord: nb ? '#fff' : c('bois2'), be: 8 });
    s += F('M850 150C820 60 872 28 906 28S992 60 962 150L934 146C954 78 928 58 906 58S858 78 878 146Z', c('metal2'), '#d8d8d8') + [[848, 92], [964, 92], [872, 52], [940, 52]].map(([x, y]) => K.ro(x, y, 3.6, E, RIEN)).join('') + K.t(906, 112, K.n, 38, { w: 800 });
    s += K.consigne(66, 164, 918, 160, { z: 43, w: 600, lh: 1.17, css: 'letter-spacing:-.4px' });
    s += signes(K, 866, 292, 48, (p) => K.p(etoile(0, 0, 21), p ? (nb ? '#666' : c('bois')) : '#ffffff', K.o(3.4)));
    // ── Les deux bisons discutent. ──
    s += bulle(66, 328, 452, 134, 210) + K.txt(82, 332, 420, 126, 'Deux piles, deux faces, une de chaque : trois résultats !', { z: 37, w: 600, lh: 1.08, a: 'center', v: 'center' }) + bulle(546, 328, 438, 134, 860) + K.txt(562, 332, 406, 126, 'Vraiment ? Regarde bien la petite, puis la grande.', { z: 37, w: 600, lh: 1.08, a: 'center', v: 'center' });
    s += bison(204, 772, 0) + bison(846, 772, 1);
    // ── La feuille où l'on écrit les résultats, sous les deux pièces. ──
    s += Fq(-60, 768, 1180, 64, c('bois'), 0) + C(D('M-40 800H1090', 3, c('bois2'))) + K.g(525, 0, Fq(-172, 512, 344, 288, '#ffffff', 6, '#ffffff', 4) + D('M0 604V792', 3) + D('M-172 604H172', 3.4) + piece(-86, 516, 37) + piece(86, 524, 25) + K.t(-86, 580, 'la grande', 36, { w: 700 }) + K.t(86, 580, 'la petite', 36, { w: 700 }));
    s += K.corr(['pile', 'pile', 'face', 'face'].map((t, i) => K.t(439, 632 + i * 45, t, 37, { w: 800, f: K.ROUGE }) + K.t(611, 632 + i * 45, ['pile', 'face', 'pile', 'face'][i], 37, { w: 800, f: K.ROUGE })).join(''));
    // ── Les sept bidons. ──
    s += Fq(-60, 832, 1180, 800, c('bois2'), 0, '#ffffff') + BIDONS.map(([a, b, l], i) => bidon(131 + i * 131.3, 1000, a, b, l)).join('') + Fq(-60, 1000, 1180, 20, c('bois'), 0);
    // ── Six commandes, six cases. ──
    s += EVT.map((e, i) => { const x = i % 2 ? 534 : 66, y = 1038 + Math.floor(i / 2) * 146; return Fq(x, y, 450, 132, c('creme'), 14) + pastille(K, x + 44, y + 66, i + 1, 30, { f: c('or'), z: 42, w: 800, dy: 3 }) + K.txt(x + 84, y + 4, 246, 124, e.t, { z: 43, w: 600, lh: 1.1, v: 'center' }); }).join('') + casesA(K, EVT.map((e, i) => [(i % 2 ? 534 : 66) + 332, 1038 + Math.floor(i / 2) * 146 + 13]), { cote: 106, rx: 10, z: 80, e: 4.6 });
    return s + Fq(60, 1492, 930, 60, c('creme'), 12, '#ffffff', 3) + K.pied({ w: 600, z: 20 });
    function bulle(x, y, w, h, q) { return F(`M${x + 20} ${y}H${x + w - 20}Q${x + w} ${y} ${x + w} ${y + 20}V${y + h - 20}Q${x + w} ${y + h} ${x + w - 20} ${y + h}H${q + 24}L${q} ${y + h + 30}L${q - 16} ${y + h}H${x + 20}Q${x} ${y + h} ${x} ${y + h - 20}V${y + 20}Q${x} ${y} ${x + 20} ${y}Z`, c('creme')); }
    function piece(x, y, r) { return Fr(x, y, r, c('or')) + Fr(x, y, r * .8, 'none', 'none', 2.4) + K.p(etoile(x, y + r * .04, r * .52), nb ? '#ffffff' : '#e39a1d', K.o(2.6)); }
    function bidon(x, y, a, b, l) { const m = c('metal'), m2 = c('metal2'); return D(`M${x - 40} ${y - 104}q-14 4 -14 24M${x + 40} ${y - 104}q14 4 14 24`, 6, m2, '#555') + F(`M${x - 34} ${y - 128}h68v22l24 22v80q0 6 -6 6h-104q-6 0 -6 -6v-80l24 -22Z`, m) + Fq(x - 40, y - 146, 80, 20, m2, 8, '#d8d8d8') + (b === 1 ? K.t(x - 26, y - 50, a, 46, { w: 700 }) : frac(K, x - 28, y - 52, a, b, 38, { w: 700 })) + pastille(K, x + 23, y - 52, l, 28, { f: '#ffffff', z: 40, w: 800, dy: 3, e: 3.4 }); }
    /** Un bison au comptoir. q : 0, l'élève sûr de lui, moustache de lait ; 1, l'autre, un sourcil levé. */
    function bison(x, y, q) { const P = c('bison'), L = c('laine'), M = nb ? '#ffffff' : '#ffdcc0'; let g = '';
      g += F('M-122 4C-136 -110 -96 -212 0 -212S136 -110 122 4Z', L, '#dddddd');
      g += F(`M-64 -150C-104 -146 -122 -172 -112 -204C-100 -186 -84 -178 -62 -182ZM64 -150C104 -146 122 -172 112 -204C100 -186 84 -178 62 -182Z`, c('creme')) + F('M-60 -138C-88 -146 -104 -130 -106 -112C-90 -104 -68 -108 -58 -120ZM60 -138C88 -146 104 -130 106 -112C90 -104 68 -108 58 -120Z', P);
      g += F('M-64 -140C-66 -96 -52 -40 -34 -18H34C52 -40 66 -96 64 -140C50 -180 -50 -180 -64 -140Z', P);
      // La toison, en boucles ; la barbiche.
      g += F('M-70 -136C-88 -160 -72 -190 -48 -188C-40 -210 -12 -214 0 -198C12 -214 40 -210 48 -188C72 -190 88 -160 70 -136C58 -122 44 -130 40 -140C28 -126 10 -128 0 -140C-10 -128 -28 -126 -40 -140C-44 -130 -58 -122 -70 -136Z', L, '#c4c4c4');
      g += [-29, 29].map(u => K.ro(u, -104, 15, '#ffffff', K.o(3.4)) + K.ro(u + (q ? -6 : 6), -102, 7, E, RIEN)).join('') + (q ? D('M-46 -121l30 -2M16 -124q14 -9 28 0', 4.6) : D('M-44 -124q14 -8 28 0M16 -124q14 -8 28 0', 4.6));
      g += F('M-44 -58C-46 -82 -20 -86 0 -84S46 -82 44 -58C42 -30 24 -22 0 -22S-42 -30 -44 -58Z', M) + [-15, 15].map(u => K.ov(u, -66, 6.4, 5, E, RIEN)).join('') + (q ? D('M-18 -40q18 6 36 -4', 4) : F('M-30 -50C-16 -60 -6 -54 0 -50C6 -54 16 -60 30 -50C22 -38 8 -40 0 -44C-8 -40 -22 -38 -30 -50Z', '#ffffff', '#ffffff', 3) + D('M-14 -34q14 8 28 0', 4));
      // Un foulard, et devant lui un grand verre de lait, avec une paille.
      g += F('M-58 -16C-30 0 30 0 58 -16L64 8H-64Z', q ? c('or') : c('sauge'), '#dddddd');
      const v = q ? -76 : 76; g += T(`M${v + (q ? -4 : 4)} -30L${v + (q ? -16 : 16)} -96L${v + (q ? -30 : 30)} -102`, 6, c('sauge'), '#ffffff', 3) + F(`M${v - 22} -58Q${v} -66 ${v + 22} -58L${v + 17} 4H${v - 17}Z`, '#ffffff');
      return K.g(x, y, g, 1.02); } },
  etapes: [`Quatre résultats : pile-pile, pile-face, face-pile, face-face. Une pile et une face : ${FR(2, 4)} = ${FR(1, 2)}, T. Au moins une pile : ${FR(3, 4)}, R. Deux faces : ${FR(1, 4)}, I. Deux fois le même côté : ${FR(2, 4)} = ${FR(1, 2)}, T.`, `Au plus deux piles : c’est certain, 1, O. Trois piles avec deux pièces : c’est impossible, 0, N. Les tiers piègent ceux qui, comme le premier bison, ne comptent que trois résultats. Le mot est TRITON.`] };

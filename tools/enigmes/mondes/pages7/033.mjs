// PRESSÉ DE SIMPLIFIER — cinq olives géantes, cinq produits de fractions. On barre les facteurs communs AVANT de multiplier : tout s'écrase, il ne reste qu'une goutte (deux tiers, un douzième…).
// Les pièges sont en bouteille : ajouter ce qui reste au lieu de le multiplier (un septième), oublier le 1 du numérateur quand tout est barré (12 au lieu d'un douzième), garder la fraction renversée.
// Unicité : verifier() calcule chaque olive DESSINÉE ; une seule bouteille porte ce nombre, écrit sous sa forme irréductible. Toutes les suites d'erreurs ont été passées au dictionnaire : aucun autre mot.
import { FR, RIEN, casesA, cherche, crayon, exige, ligne, lu, membre, pareil, pastille, reduite, signes, suite, titre, vaut } from '../outils-7-04.mjs';
const OLIVES = [[[14, 15], '×', [5, 7]], [[9, 16], '×', [4, 27]], [[8, 21], '×', [7, 12]], [[25, 36], '×', [18, 35]], [[33, 40], '×', [10, 11]]];
const FLACONS = [['12', 'T'], [[5, 14], 'O'], [[1, 3], 'R'], [[2, 3], 'G'], [[4, 3], 'D'], [[3, 4], 'N'], [[2, 9], 'Z'], [[1, 7], 'E'], [[1, 12], 'A'], [[5, 9], 'I']];
export default { nom: 'Pressé de simplifier', reponse: 'GAZON', dur: 1, maths: ['produit de deux fractions : simplifier avant de multiplier'], mecanisme: 'barrer les facteurs, trouver la bouteille', monde: 'un pressoir à olives où l’on presse… avec un éléphant assis dessus', source: '4e, chapitre 4',
  police: 'nunito', polices: ['oleo-script'], C: { encre: '#2b2a14', mur: '#fbeec9', mur2: '#f3dfa9', olive: '#d3df86', olive2: '#93a93c', feuille: '#5f7d32', bois: '#c98549', bois2: '#a4622f', terre: '#c74f2b', bleu: '#a9b9d2', bleu2: '#8c9ebc', rose: '#f3b0a8', huile: '#f0bd2f', corr: '#c9184a' },
  NB: { mur: '#ffffff', mur2: '#ffffff', olive: '#ffffff', olive2: '#dddddd', feuille: '#cccccc', bois: '#ffffff', bois2: '#dddddd', terre: '#ffffff', bleu: '#ffffff', bleu2: '#e4e4e4', rose: '#eeeeee', huile: '#dddddd' },
  consigne: 'Avant de multiplier, barre les facteurs communs. Le résultat de chaque olive est sur une bouteille : écris sa lettre.',
  pouce: 'Dans l’olive 1, les nombres 14 et 7 sont dans la même table. Et 15 avec 5 ?',
  verifier: () => { exige(FLACONS.every(([f]) => !Array.isArray(f) || reduite(f)), 'une bouteille se simplifie encore'); return OLIVES.map(L => cherche(FLACONS, vaut(L))).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, T = 'oleo-script', { F, Fr, Fv, Fq, C, D, T: Tb } = crayon(K, 4.4);
    let s = K.fond(nb ? '#fff' : c('mur'));
    // Le mur chaulé et son arche sur les oliviers.
    s += C(K.p('M560 1150V640C560 380 1090 380 1090 640V1150Z', '#bfe3e6', RIEN) + K.p('M560 860Q680 780 800 850T1090 800V1150H560Z', '#c6d48a', RIEN) + K.p('M560 940Q700 880 860 930T1090 890V1150H560Z', '#a9be63', RIEN) + suite(9, i => K.ov(590 + i * 62, 868 + (i * 37) % 60, 24, 18, '#7f9a45', RIEN)).join('') + K.p('M560 1150V640C560 380 1090 380 1090 640', 'none', K.o(16, '', '#e7c98c')) + K.p('M540 1150H1090', 'none', K.o(16, '', '#e7c98c')));
    // ── Le titre. ──
    s += titre(K, 72, 112, 'Pressé', 100, { F: T, w: 700, a: 'start', f: c('terre'), bord: '#fffaf0', be: 16, ombre: '#e6c98a', dx: 4, dy: 7 }) + titre(K, 72, 200, 'de simplifier', 106, { F: T, w: 700, a: 'start', f: c('feuille'), bord: '#fffaf0', be: 16, ombre: '#e6c98a', dx: 4, dy: 7 });
    s += K.g(926, 104, K.g(0, 0, F('M-52 4C-52 -34 -26 -50 2 -50C34 -50 56 -26 54 4C52 36 28 52 0 52S-52 36 -52 4Z', c('olive2'), '#ffffff', 5) + D('M20 -46C28 -62 44 -66 56 -60', 5)) + K.t(1, 4, K.n, 58, { F: T, w: 700, f: nb ? '#111' : '#fffaf0' }));
    s += signes(K, 748, 108, 40, (p) => K.p('M0 -24C10 -8 16 0 16 9A16 16 0 0 1 -16 9C-16 0 -10 -8 0 -24Z', p ? (nb ? '#111' : c('huile')) : 'none', K.o(3.6)));
    s += K.consigne(66, 266, 740, 160, { z: 42, w: 700, lh: 1.14, v: 'top', f: E });
    // ── Les olives et leurs produits. ──
    OLIVES.forEach((L, i) => { const x = 276 + (i % 2 ? 6 : -6), y = 502 + i * 130; s += C(K.ov(x + 7, y + 10, 196, 60, '#d8b86f', `${RIEN} opacity=".5"`)) + D(`M${x + 182} ${y - 30}C${x + 192} ${y - 42} ${x + 204} ${y - 46} ${x + 216} ${y - 46}`, 7) + F(`M${x + 202} ${y - 42}C${x + 184} ${y - 76} ${x + 148} ${y - 76} ${x + 130} ${y - 68}C${x + 148} ${y - 44} ${x + 176} ${y - 36} ${x + 202} ${y - 42}Z`, c('feuille'), '#dddddd', 3.6) + F(`M${x - 200} ${y + 1}C${x - 198} ${y - 44} ${x - 130} ${y - 62} ${x} ${y - 62}S${x + 192} ${y - 48} ${x + 202} ${y - 5}C${x + 198} ${y + 42} ${x + 130} ${y + 61} ${x} ${y + 61}S${x - 198} ${y + 46} ${x - 200} ${y + 1}Z`, c('olive'), '#ffffff', 5) + C(K.p(`M${x - 128} ${y - 38}Q${x - 80} ${y - 49} ${x - 30} ${y - 50}`, 'none', K.o(8, 'opacity=".8"', '#f4f8d0'))) + ligne(K, x - 14, y, L, 45, { w: 800, k: 1, e: .52 }).svg + K.corr(ligne(K, x + 144, y, ['=', vaut(L)], 36, { w: 800, k: 1, e: .3, f: K.ROUGE }).svg) + pastille(K, x - 168, y, i + 1, 30, { f: c('terre'), t: '#ffffff', w: 800, z: 46, dy: 2 }); });
    // ── Le pressoir, et sa presse. ──
    s += pressoir(782, 836) + K.g(770, 832, elephant(), .9);
    // ── L'étagère : une bouteille par nombre, sa lettre sur le bouchon. ──
    s += D('M50 1334H1000', 13, c('bois2')) + FLACONS.map(([f, l], i) => { const x = 111 + i * 92, y = 1328, bon = OLIVES.some(L => pareil(vaut(L), lu(f))); return F(`M${x - 14} ${y - 134}V${y - 124}C${x - 14} ${y - 112} ${x - 41} ${y - 114} ${x - 41} ${y - 94}V${y - 8}Q${x - 41} ${y} ${x - 33} ${y}H${x + 33}Q${x + 41} ${y} ${x + 41} ${y - 8}V${y - 94}C${x + 41} ${y - 114} ${x + 14} ${y - 112} ${x + 14} ${y - 124}V${y - 134}Z`, c('huile'), '#dddddd', 4) + Fq(x - 35, y - 98, 70, 91, '#ffffff', 5, '#ffffff', 3) + (Array.isArray(f) ? ligne(K, x, y - 53, [f], 37, { w: 800, k: 1.02 }).svg : K.t(x, y - 50, f, 48, { w: 800 })) + pastille(K, x, y - 156, l, 29, { z: 44, w: 800, dy: 2 }) + (bon ? K.corr(K.ro(x, y - 156, 32, 'none', K.o(8, '', K.ROUGE))) : ''); }).join('');
    // ── Les cases. ──
    s += suite(5, i => pastille(K, 98 + i * 186, 1427, i + 1, 28, { f: c('terre'), t: '#ffffff', w: 800, z: 40, dy: 2 })).join('') + casesA(K, suite(5, i => [136 + i * 186, 1376]), { cote: 102, rx: 10, z: 78 });
    return s + K.pied({ z: 20, w: 700, f: E });
    /** La cuve de bois cerclée, son plateau qui s'enfonce, et au bout du bec… une goutte. */
    function pressoir(x, y) { const B = c('bois'), B2 = c('bois2'), douves = suite(7, i => Fq(x - 154 + i * 44, y + 18, 44, 176, i % 2 ? B : '#d69a5c', 3, '#ffffff', 4)).join(''); let g = '';
      g += C(K.ov(x, y + 262, 236, 22, '#8fa552', `${RIEN} opacity=".6"`)) + douves + [y + 48, y + 152].map(Y => Fq(x - 164, Y, 328, 17, '#6d7384', 5, '#dddddd', 4)).join('');
      g += F(`M${x - 196} ${y + 192}H${x + 196}L${x + 180} ${y + 236}H${x - 180}Z`, B2, '#eeeeee', 5) + Fq(x - 160, y + 236, 44, 26, B2, 3, '#dddddd') + Fq(x + 116, y + 236, 44, 26, B2, 3, '#dddddd');
      // Le bec, la goutte unique, le flacon minuscule.
      g += F(`M${x - 192} ${y + 200}L${x - 232} ${y + 206}L${x - 228} ${y + 220}L${x - 184} ${y + 220}Z`, '#6d7384', '#dddddd', 4) + F(`M${x - 226} ${y + 226}c4 7 8 10 8 15a8 8 0 0 1 -16 0c0 -5 4 -8 8 -15Z`, c('huile'), '#dddddd', 2.8);
      return g + Fq(x - 176, y, 352, 20, '#d69a5c', 6, '#ffffff', 5); }
    /** Une patte de devant : elle tient à l'épaule, s'élargit, et finit par trois ongles, posée sur le genou. */
    function patte() { const m = membre([[86, -214], [134, -194], [150, -150], [112, -112]], 42, 52), P = c('bleu'), [x, y] = m.en(1); return K.p(m.fond, P, RIEN) + K.p(m.bord, 'none', K.o(4.8)) + [[-24, 4], [-10, 20], [11, 24]].map(([a, b]) => F(`M${x + a - 9} ${y + b - 2}C${x + a - 8} ${y + b - 13} ${x + a + 8} ${y + b - 13} ${x + a + 9} ${y + b - 2}Q${x + a} ${y + b + 5} ${x + a - 9} ${y + b - 2}Z`, '#fffaf0', '#ffffff', 3)).join(''); }
    /** L'éléphant, assis sur le plateau (son siège en y = 0), trompe en l'air, un rameau d'olivier au bout. */
    function elephant() { const P = c('bleu'), P2 = c('bleu2'), R = c('rose'); let g = '';
      g += [-1, 1].map(q => K.g(0, 0, F('M66 -400C150 -470 246 -420 242 -326C238 -246 168 -224 92 -262Z', P2, '#e9e9e9', 5) + F('M96 -388C156 -430 212 -396 210 -328C206 -272 156 -256 106 -280Z', R, '#ffffff', 3.4), 1, 0, q)).join('');
      g += F('M-150 -14C-186 -110 -140 -236 0 -250C140 -236 186 -110 150 -14C120 4 -120 4 -150 -14Z', P, '#ffffff', 5) + D('M-56 -60Q0 -34 56 -60', 4, P2, '#999999');
      // Les bras posés sur les genoux ; les pieds, plantes en avant.
      g += [-1, 1].map(q => K.g(0, 0, Fr(102, -8, 62, P2, '#e9e9e9', 5) + K.ov(102, -2, 36, 32, nb ? '#fff' : '#c9d5e8', RIEN) + suite(3, i => K.g(102 + (i - 1) * 32, i === 1 ? -62 : -52, F('M-13 10C-13 -8 13 -8 13 10Q0 16 -13 10Z', '#fffaf0', '#ffffff', 3.4))).join(''), 1, 0, q)).join('');
      g += [-1, 1].map(q => K.g(0, 0, patte(), 1, 0, q)).join('');
      // La tête, les défenses, les yeux mi-clos de celui qui travaille beaucoup.
      g += F('M-104 -330C-104 -400 -60 -434 0 -434S104 -400 104 -330C104 -262 60 -236 0 -236S-104 -262 -104 -330Z', P, '#ffffff', 5) + D('M-22 -426Q-14 -442 -24 -452M0 -430Q4 -448 0 -460M20 -426Q30 -440 28 -452', 4.4);
      g += [-1, 1].map(q => K.ro(q * 54, -342, 17, '#ffffff', K.o(3.6)) + K.ro(q * 54 + 3, -336, 9, E, RIEN) + F(`M${q * 54 - 20} -342C${q * 54 - 18} -368 ${q * 54 + 18} -368 ${q * 54 + 20} -342Z`, P2, '#dddddd', 3.6)).join('') + F('M-36 -286C-40 -254 -66 -232 -96 -232C-92 -254 -80 -274 -62 -292Z', '#fffaf0', '#ffffff', 3.8);
      // La trompe sort du front (pas de trait à la racine), s'amincit, et garde ses plis.
      const t = membre([[0, -338], [0, -288], [24, -238], [78, -220], [124, -254], [142, -318], [164, -372], [204, -392]], 50, 32); g += K.p(t.fond, P, RIEN) + K.p(t.bord, 'none', K.o(5)) + suite(9, i => D(t.pli(.1 + i * .09, -1, i % 2 ? .1 : .35), 3.4, P2, '#888888')).join('') + D(t.pli(.95, -.9, .9), 3.4);
      g += D('M204 -390C222 -404 230 -424 226 -448', 5) + F('M224 -430C204 -434 194 -450 194 -464C210 -462 222 -450 224 -430ZM228 -426C246 -434 254 -450 252 -466C236 -460 226 -446 228 -426Z', c('feuille'), '#cccccc', 3.4) + Fv(212, -412, 9, 12, c('olive2'), '#dddddd', 3.2);
      return g; } },
  etapes: [`On barre, puis on multiplie ce qui reste. 1 : ${FR(14, 15)} × ${FR(5, 7)} = ${FR(2, 3)} (G). 2 : ${FR(1, 12)} (A) ; quand tout est barré en haut, il reste 1, pas rien ! 3 : ${FR(2, 9)} (Z). 4 : ${FR(5, 14)} (O). 5 : ${FR(3, 4)} (N).`, `Par exemple, dans l’olive 3, on divise 8 et 12 par 4, puis 7 et 21 par 7 ; il reste ${FR(2, 3)} × ${FR(1, 3)}. Le mot est GAZON.`] };

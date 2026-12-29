// LES CUBES DE SUCRE — cinq gros blocs PLEINS, dessinés à la même échelle : un morceau de sucre a partout la même taille. On compte les morceaux d'une arête, on calcule le cube, on cherche la boîte.
// Les pièges sont sur les boîtes : 6, 12 (l'arête fois 3), 9, 16, 25, 100 (une seule face, le carré), 19 (les seuls morceaux qu'on voit dans le bloc de 3 : 27 − 8 cachés).
// Unicité : verifier() élève au cube l'arête TRACÉE, refait la liste des erreurs, vérifie que chacune mène à une fausse lettre, et exige une seule boîte par réponse.
import { nb as dit } from '../maths.mjs'; import { RIEN, cherche, crayon, exH, grosCube, n1, suite, unique } from '../outils-5-06.mjs';
// [rang, arête, x, y du coin bas gauche de la face avant]
const U = 31, BLOCS = [[4, 10, 74, 988], [3, 5, 640, 988], [5, 4, 818, 640], [1, 3, 640, 640], [2, 2, 905, 846]];
const BOITES = [[6, 'O'], [8, 'A'], [9, 'I'], [12, 'U'], [16, 'L'], [19, 'U'], [25, 'N'], [27, 'T'], [64, 'E'], [100, 'R'], [125, 'S'], [1000, 'S']];
export default { nom: 'Les cubes de sucre', reponse: 'TASSE', dur: 1, maths: ['cube d’un nombre', 'dénombrer un empilement plein'], mecanisme: 'des blocs de sucre à dénombrer', monde: 'une usine de sucre rose, ses tapis roulants et ses fourmis casquées', source: '5e, chapitre 6',
  police: 'poppins', polices: ['shrikhand'], C: { encre: '#43142a', rose: '#f9b9c6', rose2: '#f49fb1', framb: '#d5386a', framb2: '#a8244f', creme: '#fff4e2', turq: '#3dbdb6', turq2: '#1f918c', fourmi: '#8a3a22', fourmi2: '#6d2a18', casque: '#ffcf3f', sucre2: '#fff1ee', sucre3: '#f3cfd6', corr: '#0f6fd1' },
  NB: { rose: '#ffffff', rose2: '#ffffff', framb: '#ffffff', framb2: '#e4e4e4', creme: '#ffffff', turq: '#ffffff', turq2: '#dddddd', fourmi: '#9a9a9a', fourmi2: '#808080', casque: '#ffffff', sucre2: '#ffffff', sucre3: '#e4e4e4' },
  consigne: 'Combien de morceaux de sucre dans chaque bloc ? Les blocs sont pleins ! Trouve la bonne boîte et écris sa lettre.', pouce: 'Combien par rangée ? Combien de rangées par couche ? Combien de couches ?',
  verifier: () => { unique(BOITES.map(b => b[0]), 'boîte'); const B = [...BLOCS].sort((a, b) => a[0] - b[0]); return B.map(([, n]) => { const bon = cherche(BOITES, n ** 3); for (const faux of [3 * n, n * n, n ** 3 - (n - 1) ** 3]) if (faux !== n ** 3 && BOITES.some(b => b[0] === faux && b[1] === bon)) throw new Error('une erreur donne la bonne lettre : ' + faux); if (![3 * n, n * n].some(f => BOITES.some(b => b[0] === f))) throw new Error('pas de piège pour ' + n); return bon; }).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, { A, Ar, Aq, F, Fr, Fv, Fq, T, D, O, oeil } = crayon(K, 4), G = 'shrikhand';
    let s = K.fond(nb ? '#fff' : K.degrade('mur', [[0, '#fbc9d2'], [1, '#f7a9ba']]));
    // ── L'usine, au fond : ses verrières, ses silos, ses tuyaux. ──
    s += O(suite(6, i => K.p(`M${-20 + i * 190} 700V${430 + (i % 2) * 26}q74 -86 148 0V700Z`, '#fbdbe0', RIEN) + K.p(`M${54 + i * 190} ${392 + (i % 2) * 26}V700M${-20 + i * 190} 520h148M${-20 + i * 190} 610h148`, 'none', K.o(5, '', '#f7b3c2'))).join(''));
    const tuyau = (d) => T(d, 30, c('turq')) + O(K.p(d, 'none', K.o(6, 'opacity=".5" transform="translate(-6 -6)"', '#ffffff')));
    s += tuyau('M-20 520H20Q52 520 52 488V446H250Q282 446 282 478V600') + tuyau('M1080 392H1010Q978 392 978 424V470');
    s += Fq(946, 452, 64, 22, c('turq2'), 5);
    // Un cadran, parce qu'une usine a toujours un cadran.
    s += Fr(166, 446, 40, c('creme')) + K.p(suite(7, i => { const t = Math.PI * (1 + i / 6); return `M${n1(166 + 32 * Math.cos(t))} ${n1(450 + 32 * Math.sin(t))}L${n1(166 + 25 * Math.cos(t))} ${n1(450 + 25 * Math.sin(t))}`; }).join(''), 'none', K.o(3.4)) + K.li(166, 452, 184, 430, 5) + K.ro(166, 452, 6, E, RIEN);
    // ── Le sol, et le tapis roulant du haut. ──
    s += Aq(-40, 988, 1130, 640, c('framb'), 0) + D('M-40 988H1090', 5, E);
    const tapis = (x, X, y) => Fq(x, y, X - x, 38, c('framb2'), 19) + suite(Math.floor((X - x) / 62), i => Fr(x + 24 + i * 62, y + 19, 11, c('creme'), '#fff', 3)).join('');
    s += [600, 1000].map(x => F(`M${x - 11} 672h22v320h-22z`, c('turq2'), '#ddd') + F(`M${x - 30} 988l19 -30h22l19 30z`, c('turq2'), '#ddd')).join('') + tapis(516, 1100, 640);
    // ── Les fourmis. (0, 0) sous leurs pieds ; m : leurs deux mains. ──
    const fourmi = (x, y, k, m, o = {}) => { const FO = c('fourmi'), F2 = c('fourmi2'), g = nb ? '#a5a5a5' : FO, pat = (d) => T(d, 8, FO, '#a5a5a5', 3); const [m1, m2] = m;
      let a = pat(`M${m1[2] ?? -2} -82L${m1[0]} ${m1[1]}`) + pat('M-10 -66L-30 -36L-24 -4') + pat('M-2 -64L2 -34L-4 -4') + K.g(-48, -62, Fv(0, 0, 40, 27, FO, '#a5a5a5') + D('M-14 -24Q-4 0 -14 24M8 -26Q18 0 8 26', 4, F2, '#666') + O(K.ov(-6, -13, 18, 5, '#ffffff', 'stroke="none" opacity=".25"')), 1, 22) + Fv(-4, -78, 20, 17, FO, '#a5a5a5');
      a += pat('M4 -66L22 -36L18 -4') + D('M16 -128C6 -160 -10 -164 -22 -158M34 -130C38 -160 54 -168 66 -160', 5, E) + K.ro(-22, -158, 5.5, E, RIEN) + K.ro(66, -160, 5.5, E, RIEN) + Fr(24, -108, 27, FO, '#a5a5a5') + F('M-7 -112C-8 -152 56 -154 56 -114L62 -108L-10 -106Z', c('casque')) + D('M18 -142V-124M32 -142V-124', 3.4, E) + oeil(28, -99, 9.5, o.u ?? .8, o.v ?? 0) + D('M36 -86q8 0 10 -7', 3.4, E) + (o.leve ? '' : pat(`M4 -80L${m2[0]} ${m2[1]}`)); if (o.leve) a = pat(`M4 -80L${m2[0]} ${m2[1]}`) + a; return K.g(x, y, a, k, 0, o.miroir ? -k : k); };
    // Celle qui escalade le géant (derrière), et celle qui le bichonne.
    const bloc = ([r, n, x, y]) => grosCube(K, x, y, U, n, { f: '#ffffff', d: nb ? '#ffffff' : c('sucre2'), l: c('sucre3'), g: nb ? '#777' : '#b98996', e: n === 10 ? 2.4 : 2.8, E: 4.6 });
    const [geant, cinq, quatre, trois, deux] = BLOCS;
    s += bloc(geant) + bloc(cinq) + bloc(quatre) + bloc(trois);
    // Une échelle contre le géant, une fourmi tout en haut, un drapeau.
    s += fourmi(330, 597, .82, [[-34, -112], [66, -122]], { u: .5, v: .5, leve: 1 }) + D('M380 512L400 412', 6, E) + F('M400 414L454 428L394 446Z', c('casque'));
    s += fourmi(566, 988, .98, [[44, -120], [50, -76]], { u: .9, v: -.4 }) + fourmi(546, 640, .76, [[90, -90], [112, -66]], { u: .9 });
    // La plus fière : elle porte un bloc à elle toute seule.
    s += fourmi(938, 988, .98, [[-28, -142, -8], [66, -142]], { u: -.1, v: -.9, leve: 1 }) + bloc(deux);
    // ── Les numéros des blocs. ──
    const num = (x, y, n, r = 31) => Fr(x, y, r, c('casque')) + K.t(x, y + 2, n, 42, { w: 800 });
    s += BLOCS.map(([r, n, x, y]) => num(Math.max(97, x - 20), y - n * U - (n === 10 ? 71 : 28), r)).join('');
    // ── Le titre, le numéro, la difficulté : trois morceaux de sucre. ──
    s += K.t(72, 117, 'Les cubes', 102, { F: G, a: 'start', f: nb ? '#fff' : '#ffffff', q: `stroke="${nb ? '#111' : c('framb')}" stroke-width="${nb ? 7 : 18}" paint-order="stroke" stroke-linejoin="round"` }) + K.t(300, 205, 'de sucre', 102, { F: G, a: 'start', f: '#ffffff', q: `stroke="${nb ? '#111' : c('framb')}" stroke-width="${nb ? 7 : 18}" paint-order="stroke" stroke-linejoin="round"` });
    s += Fr(918, 112, 56, c('framb')) + Fr(918, 112, 44, c('creme'), '#fff', 3) + K.t(918, 115, K.n, 58, { F: G });
    s += K.points(850, 214, { pas: 50, signe: (x, y, p) => grosCube(K, x - 19, y + 19, 32, 1, { f: p ? (nb ? '#111' : c('casque')) : '#fff', d: p ? (nb ? '#555' : '#ffe48f') : '#fff', l: p ? (nb ? '#333' : '#e0a81c') : '#fff', E: 3 }) });
    s += K.consigne(72, 254, 900, 156, { z: 42, lh: 1.16, w: 600 });
    // ── Les boîtes. ──
    const LG = [144, 144, 144, 144, 144, 144, 134, 134, 134, 151, 151, 172];
    s += BOITES.map(([v, l], i) => { const d = i < 6 ? 0 : 6, w = LG[i], x = 68 + LG.slice(d, i).reduce((a, b) => a + b, 0) + (i - d) * (i < 6 ? 9.6 : 7.2), y = 1016 + (i / 6 | 0) * 142, h = 124, ok = BLOCS.some(b => b[1] ** 3 === v), m = w - 54; return F(`M${x} ${y + 22}l16 -22h${w - 32}l16 22z`, c('turq2'), '#ddd') + Fq(x, y + 22, w, h - 22, c('turq'), 4) + K.r(x + 7, y + 30, w - 14, h - 38, c('creme'), 8, K.o(2.6)) + K.t(x + 8 + (m - 8) / 2, y + 76, dit(v), v > 999 ? 41 : 44, { w: 600, ls: v > 999 ? '-1' : 0 }) + K.li(x + m, y + 40, x + m, y + h - 18, 2.4, 'stroke-dasharray="2 8"') + K.t(x + (m + w - 7) / 2 + .5, y + 76, l, 44, { w: 800 }) + (ok ? K.corr(K.r(x - 5, y - 5, w + 10, h + 12, 'none', 12, K.o(9, '', K.ROUGE))) : ''); }).join('');
    // ── Les cases : cinq gros morceaux de sucre. ──
    return s + K.cases(1356, { cote: 108, jeu: 66, z: 82, marque: 0, dessin: (x, y, k, i) => K.p(`M${x} ${y}l26 -26h${k}l-26 26z`, c('sucre2'), K.o(4)) + K.p(`M${x + k} ${y}l26 -26v${k}l-26 26z`, c('sucre3'), K.o(4)) + K.r(x, y, k, k, '#fff', 3, K.o(4)) + num(x + 4, y - 14, i + 1, 28.5) }) + K.pied({ z: 18, w: 600, f: nb ? "#111" : "#ffffff" }); },
  etapes: [exH('On compte une arête, puis on calcule son cube. Bloc 1 : 3^3 = 3 × 3 × 3 = 27 (9 par couche, et 3 couches). Bloc 2 : 2^3 = 8.'), exH('Bloc 3 : 5^3 = 125. Bloc 4 : 10^3 = 1\u202f000. Bloc 5 : 4^3 = 64.'), '9 ou 25, c’est une seule face ; 19, ce sont les morceaux qu’on voit : il en reste 8 cachés dedans.', 'Avec tout ce sucre, il ne manquait qu’une TASSE.'] };

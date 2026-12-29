// LES ERREURS DU PROFESSEUR ZINC — cinq calculs rédigés d'égalité en égalité. À quel signe « = » se glisse l'erreur ? Chaque signe porte une lettre ; un calcul est entièrement juste.
// Les erreurs sont celles des copies : retourner la première fraction au lieu de la seconde, garder le dénominateur commun dans un produit, simplifier de travers, écrire 4 comme quatre quarts.
// Unicité : verifier() calcule la valeur exacte de chaque membre DESSINÉ ; une égalité est fausse quand ses deux membres diffèrent, et chaque ligne en a une au plus. Les 324 suites de lettres possibles ont été passées au dictionnaire : une seule fait un mot ; et chaque ligne de lettres a été relue à voix haute.
import { FR, RIEN, crayon, exige, ligne, n1, pareil, pastille, signes, suite, titre, vaut } from '../outils-7-04.mjs';
const CALCULS = [
  { m: [[[2, 3], ':', [4, 5]], [[3, 2], '×', [4, 5]], [[6, 5]]], l: 'CIT' },
  { m: [[[1, 2], '×', [3, 5]], [[5, 10], '×', [6, 10]], [[30, 10]]], l: 'EOS' },
  { m: [['5', ':', [10, 3]], ['5', '×', [3, 10]], [[3, 2]]], l: 'OFB' },
  { m: [[[3, 4], ':', [9, 2]], [[3, 4], '×', [2, 9]], [[6, 36]], [[1, 3]]], l: 'LIRF' },
  { m: [['4', '×', [3, 8]], [[4, 4], '×', [3, 8]], [[12, 32]]], l: 'AMR' }];
const quel = ({ m, l }) => { const V = m.map(x => vaut(x)), F = V.slice(1).flatMap((v, i) => pareil(V[i], v) ? [] : [i]); exige(F.length < 2, 'deux erreurs sur la même ligne'); exige(l.length === m.length, 'une lettre par signe, et une pour « juste »'); return F.length ? F[0] : m.length - 1; };
export default { nom: 'Les erreurs du professeur Zinc', reponse: 'COBRA', dur: 2, maths: ['produits et quotients de fractions : relire un calcul et trouver l’égalité fausse'], mecanisme: 'le signe « = » qui ment', monde: 'le laboratoire d’un capybara très calme, juste après l’explosion', source: '4e, chapitre 4',
  police: 'quicksand', polices: ['bagel-fat-one'], C: { encre: '#35143f', rose: '#ff8fb4', rose2: '#f9769f', violet: '#7b3fa0', acide: '#c5ec45', poil: '#c98d56', poil2: '#e3b583', papier: '#fffdf4', blouse: '#ffffff', gris: '#cfc4d6', feu: '#ff9d2e', corr: '#d1122f' },
  NB: { rose: '#ffffff', rose2: '#ffffff', violet: '#dddddd', acide: '#ffffff', poil: '#ffffff', poil2: '#ffffff', papier: '#ffffff', gris: '#eeeeee', feu: '#ffffff' },
  consigne: 'Dans chaque calcul, cherche le signe « = » qui ment et écris sa lettre. S’il n’y en a aucun, prends celle de la colonne « juste ».',
  pouce: 'Diviser, c’est multiplier par l’inverse… mais de quelle fraction ?',
  verifier: () => CALCULS.map(C => C.l[quel(C)]).join(''),
  marque: (K, i) => K.ro(0, 0, 25, K.nb ? '#fff' : K.c('acide'), K.o(3.8)) + K.t(0, 1, i + 1, 38, { w: 700 }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, T = 'bagel-fat-one', { F, Fr, Fv, Fq, C, D, T: Tb } = crayon(K, 4.4);
    let s = K.fond(nb ? '#fff' : c('rose'));
    s += C(suite(9, i => { const x = (i * 317) % 1050, y = 60 + (i * 173) % 380; return K.ro(x, y, 26 + (i * 13) % 40, '#ff9fc0', `${RIEN} opacity=".8"`); }).join(''));
    s += titre(K, 68, 98, 'Les erreurs du', 72, { F: T, a: 'start', f: c('acide'), bord: E, be: 16, ombre: E, dx: 3, dy: 7 }) + titre(K, 68, 184, 'professeur Zinc', 78, { F: T, a: 'start', f: '#ffffff', bord: E, be: 16, ombre: E, dx: 3, dy: 7 });
    s += K.g(642, 92, F('M-14 -48H14V-22L50 34Q54 48 40 48H-40Q-54 48 -50 34L-14 -22Z', '#ffffff', '#ffffff', 5) + (nb ? '' : K.p('M-34 10L-50 34Q-54 48 -40 48H40Q54 48 50 34L34 10Q18 2 0 10T-34 10Z', c('acide'), RIEN)) + K.p('M-14 -48H14V-22L50 34Q54 48 40 48H-40Q-54 48 -50 34L-14 -22Z', 'none', K.o(5)) + D('M-20 -48H20', 8) + K.t(0, 25, K.n, 38, { F: T }));
    s += K.consigne(66, 249, 604, 234, { z: 42, w: 700, lh: 1.09, ls: -.6, v: 'top', f: E });
    // ── Le professeur, impassible, derrière sa paillasse. ──
    s += K.g(832, 330, zinc());
    s += K.g(0, 0, signes(K, 948, 1328, 46, (p) => K.p('M-8 -20H8V-8L18 12Q20 18 14 18H-14Q-20 18 -18 12L-8 -8Z', p ? (nb ? '#111' : c('acide')) : '#ffffff', K.o(3.6)), true));
    // ── La feuille du professeur : cinq calculs, une lettre par signe. ──
    s += C(K.p('M56 498L1000 490L1004 1278L50 1284Z', '#e25f8b', RIEN)) + F('M46 484L994 478L992 1268L52 1272Z', c('papier'), '#ffffff', 5) + K.dans('feuille', '<path d="M46 484L994 478L992 1268L52 1272Z"/>', suite(5, i => i % 2 ? '' : K.r(40, 544 + i * 145, 960, 145, nb ? '#ffffff' : '#fbeef6', 0, RIEN)).join('') + K.p('M812 470V1280', 'none', K.o(3.4, 'stroke-dasharray="3 11"'))) + K.p('M46 484L994 478L992 1268L52 1272Z', 'none', K.o(5));
    s += K.t(902, 516, 'juste', 44, { w: 700 }) + K.t(76, 516, 'cahier du professeur (ne pas toucher)', 36, { w: 600, a: 'start', f: nb ? '#555' : c('violet') });
    s += CALCULS.map((C, i) => rang(C, i)).join('');
    s += K.cases(1380, { cote: 102, jeu: 56, z: 78, rx: 12, marque: 34 });
    return s + K.pied({ z: 21, w: 700, f: E });
    function rang({ m, l }, i) { const y = 636 + i * 145 - 6, z = 46, bon = quel(CALCULS[i]); let g = pastille(K, 92, y, i + 1, 28, { f: c('acide'), z: 40, w: 700, dy: 1 }), x = 140; 
      m.forEach((membre, k) => { const W = ligne(K, 0, 0, membre, z, { w: 700, k: 1, e: .22 }).w; g += ligne(K, x, y, membre, z, { w: 700, k: 1, e: .22, a: 'start' }).svg; x += W + 50; if (k < m.length - 1) { g += D(`M${n1(x - 12)} ${y - 4}h24M${n1(x - 12)} ${y + 5 + 1}h24`, 4.6) + pastille(K, x, y - 46, l[k], 27, { z: 38, w: 700, dy: 1 }); if (k === bon) g += K.corr(K.ro(x, y - 46, 30, 'none', K.o(7, '', K.ROUGE)) + K.p(`M${n1(x + 10)} ${y - 14}L${n1(x - 10)} ${y + 16}`, 'none', K.o(6, '', K.ROUGE))); x += 50; } });
      exige(x - 50 < 800, 'la ligne ' + (i + 1) + ' déborde : ' + x); return g + pastille(K, 902, y, l.at(-1), 34, { z: 48, w: 700, dy: 1 }) + (bon === m.length - 1 ? K.corr(K.ro(902, y, 38, 'none', K.o(8, '', K.ROUGE))) : ''); }
    /** Le professeur : un capybara en blouse. Une mèche brûle ; lui, non. Le bas du buste en y = 160. */
    function zinc() { const P = c('poil'), P2 = c('poil2'); let g = '';
      g += C([[-120, -196, 40], [-84, -240, 52], [104, -214, 46], [58, -262, 40], [140, -168, 28]].map(([x, y, r]) => K.ro(x, y, r, '#f7d3e0', RIEN)).join(''));
      // La blouse et ses taches, les revers, le stylo.
      g += F('M-138 160C-138 92 -96 66 -52 60H52C96 66 138 92 138 160Z', c('blouse'), '#ffffff', 5) + F('M-34 62L0 150L34 62Z', c('violet'), '#dddddd', 4) + F('M-52 56L-8 160H-46L-82 74Z', c('blouse'), '#ffffff', 4.2) + F('M52 56L8 160H46L82 74Z', c('blouse'), '#ffffff', 4.2) + F('M88 106q10 -8 18 2q8 8 -2 14q-8 6 -16 -2q-8 -6 0 -14Z', c('acide'), '#eeeeee', 3);
      // La tête carrée, les petites oreilles, la mèche en feu.
      g += [-1, 1].map(q => Fr(q * 72, -106, 21, P, '#ffffff', 4.8) + K.ro(q * 72, -104, 9, nb ? '#ddd' : '#8a5630', RIEN)).join('');
      g += F('M-14 -122C-34 -150 -22 -172 -12 -186C-10 -170 0 -168 2 -204C22 -184 34 -160 16 -122Z', c('feu'), '#ffffff', 4.4) + F('M-5 -124C-14 -140 -6 -152 2 -162C10 -148 14 -138 8 -124Z', '#ffe36b', '#eeeeee', 3);
      g += F('M-94 -56C-94 -106 -54 -126 0 -126S94 -106 94 -56V22C94 62 58 78 0 78S-94 62 -94 22Z', P, '#ffffff', 5) + D('M-22 -118l-6 -12M0 -120v-10M22 -118l6 -12', 4.4);
      // Les lunettes de protection, relevées sur le front.
      g += F('M-95 -84Q0 -102 95 -84L95 -68Q0 -86 -95 -68Z', c('violet'), '#cccccc', 4) + [-1, 1].map(q => Fv(q * 31, -90, 28, 21, '#d9f3f7', '#ffffff', 5) + D(`M${q * 31 - 12} -86l12 -14`, 3.4, '#ffffff', '#999999')).join('');
      g += [-1, 1].map(q => Fv(q * 64, -40, 13, 12, '#ffffff', '#ffffff', 3.6) + K.ro(q * 64 - 2, -36, 7, E, RIEN) + F(`M${q * 64 - 16} -40C${q * 64 - 14} -58 ${q * 64 + 14} -58 ${q * 64 + 16} -40Z`, P, '#eeeeee', 3.8)).join('');
      // Le museau, large et sans émotion.
      g += F('M-68 -4C-66 -34 -36 -44 0 -44S66 -34 68 -4V22C68 52 38 64 0 64S-68 52 -68 22Z', P2, '#ffffff', 4.4) + F('M-34 -30Q0 -46 34 -30Q34 -8 0 -6Q-34 -8 -34 -30Z', nb ? '#999' : '#7a4a2c', '#999999', 4) + [-1, 1].map(q => K.ov(q * 15, -22, 6, 5, E, RIEN)).join('') + D('M0 -6V22M-24 30Q0 18 24 30', 4.6) + D('M-46 8l-34 -4M-46 20l-32 6M46 8l34 -4M46 20l32 6', 3);
      // La patte, et l'éprouvette qui reste.
      g += K.g(-122, 62, F('M-13 -76H13V26Q13 40 0 40T-13 26Z', '#ffffff', '#ffffff', 4.4) + (nb ? '' : K.p('M-10 -26H10V26Q10 37 0 37T-10 26Z', c('acide'), RIEN)) + D('M-18 -76H18', 7) + C(K.ro(-3, -44, 4, c('acide'), RIEN) + K.ro(5, -58, 3, c('acide'), RIEN)), 1, -10) + Tb('M-100 142C-124 138 -134 118 -126 96', 32, c('blouse'), '#ffffff', 4.6) + F('M-142 84C-142 66 -108 62 -102 78C-98 92 -106 104 -122 104S-142 96 -142 84Z', P, '#ffffff', 4.4);
      return g; } },
  etapes: [`1 : on retourne la SECONDE fraction, ${FR(4, 5)}, pas la première (C). 2 : ${FR(5, 10)} × ${FR(6, 10)} = ${FR(30, 100)} : dans un produit, les dénominateurs se multiplient aussi (O). 3 : tout est juste (B). 4 : ${FR(6, 36)} = ${FR(1, 6)}, pas ${FR(1, 3)} (R). 5 : 4 = ${FR(4, 1)} ; ${FR(4, 4)} vaut 1 (A).`, `Les bons résultats sont ${FR(5, 6)} ; ${FR(3, 10)} ; ${FR(3, 2)} ; ${FR(1, 6)} et ${FR(3, 2)}. Le mot est COBRA.`] };

// LA FORMULE DU PARFUMEUR — trois essences qui contiennent plus ou moins de rose, trois parfums qui mélangent deux essences. Des proportions de proportions : deux tiers d'Aurore, dont trois quarts sont de la rose.
// Les trois parfums contiennent 16, 17 et 15 vingt-quatrièmes de rose : on ne devine pas le gagnant, et ce n'est pas celui qui contient le plus d'Aurore (l'essence la plus riche). Pièges : oublier « le reste », ajouter les fractions sans multiplier.
// Unicité : verifier() refait les six produits avec les étiquettes DESSINÉES, exige un seul gagnant et contrôle la somme des chiffres imprimée sur le coffre ; les deux autres fractions n'ont pas cette somme.
import { FR, RIEN, colonne, compare, crayon, exige, fois, lu, moins, pareil, plus, signes, suite, titre } from '../outils-7-04.mjs';
const ESSENCES = { Aurore: ['3', '4'], Brume: ['2', '3'], 'Crépuscule': ['1', '2'] };
const PARFUMS = [['Aurore', ['2', '3'], 'Crépuscule'], ['Aurore', ['1', '2'], 'Brume'], ['Brume', ['3', '4'], 'Crépuscule']], SOMME = 14;
const rose = ([a, p, b]) => { const x = fois(lu(p), lu(ESSENCES[a])), y = fois(moins([1, 1], lu(p)), lu(ESSENCES[b])); return [x, y, plus(x, y)]; };
export default { nom: 'La formule du parfumeur', reponse: '1724', dur: 3, maths: ['fractions de fractions, sommes et comparaison : un problème à plusieurs étapes'], mecanisme: 'des mélanges de mélanges à comparer', monde: 'une parfumerie de Grasse en 1900, ses alambics de cuivre et un tamanoir au nez infaillible', source: '4e, chapitre 4',
  police: 'fraunces', polices: ['abril-fatface'], C: { encre: '#3b1524', fond: '#fbe3dc', fond2: '#f6cfc6', vin: '#8a2446', cuivre: '#d98748', cuivre2: '#b5652e', creme: '#fffaf0', Aurore: '#f59aa6', Brume: '#bcd3e6', 'Crépuscule': '#f3c46c', poil: '#a08a80', poil2: '#5a4742', vert: '#5d8b6a', corr: '#d1123f' },
  NB: { fond: '#ffffff', fond2: '#ffffff', vin: '#dddddd', cuivre: '#ffffff', cuivre2: '#dddddd', creme: '#ffffff', Aurore: '#ffffff', Brume: '#ffffff', 'Crépuscule': '#ffffff', poil: '#ffffff', poil2: '#bbbbbb', vert: '#dddddd' },
  consigne: 'Chaque parfum mélange deux essences, qui contiennent chacune de la rose. Calcule la fraction de rose de chaque parfum. La plus grande des trois, simplifiée, ouvre le coffre : écris son numérateur, puis son dénominateur.',
  pouce: 'Parfum 1 : deux tiers de trois quarts, puis la rose du reste.',
  verifier: () => { const R = PARFUMS.map(p => rose(p)[2]), T = [...R].sort((a, b) => compare(b, a)); exige(compare(T[0], T[1]) > 0, 'deux gagnants'); const code = (f) => f.join(''), som = (s) => [...s].reduce((a, d) => a + +d, 0); exige(som(code(T[0])) === SOMME, 'la somme du coffre est fausse'); exige([[16, 24], [15, 24], T[1], T[2]].every(f => som(code(f)) !== SOMME), 'une mauvaise fraction passe le contrôle'); exige(!pareil(R[0], T[0]), 'le plus chargé en Aurore ne doit pas gagner'); return code(T[0]); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, T = 'abril-fatface', { F, Fr, Fv, Fq, C, D, T: Tb } = crayon(K, 4);
    let s = K.fond(nb ? '#fff' : c('fond'));
    // Le papier peint : des boutons de rose, très pâles.
    s += C(`<rect x="-30" y="-30" width="1110" height="1640" fill="${K.motif('roses', 84, 84, '<circle cx="42" cy="42" r="9" fill="#f9dcd5"/><path d="M42 51V66M42 60Q34 58 32 50" fill="none" stroke="#f9dcd5" stroke-width="4"/>', 0)}"/>`);
    s += titre(K, 64, 108, 'La formule', 76, { F: T, a: 'start', f: c('vin'), bord: c('creme'), be: 12 }) + titre(K, 64, 196, 'du parfumeur', 76, { F: T, a: 'start', f: c('vin'), bord: c('creme'), be: 12 });
    s += K.dans('comptoir', '<rect x="560" y="-40" width="540" height="352"/>', K.g(838, 128, tamanoir(), .8)) + D('M600 312H1090', 10, c('cuivre2'), '#111111');
    s += K.g(954, 78, Fr(0, 0, 40, c('creme'), '#ffffff', 4.4) + K.t(0, 1, K.n, 44, { F: T })) + signes(K, 486, 108, 38, (p) => K.p('M0 -20C8 -8 14 0 14 7A14 14 0 0 1 -14 7C-14 0 -8 -8 0 -20Z', p ? (nb ? '#111' : c('vin')) : 'none', K.o(3.4)));
    s += K.consigne(66, 324, 918, 170, { z: 33, w: 500, lh: 1.24, v: 'center', f: E });
    // ── Les trois alambics, une essence chacun. ──
    s += D('M44 754H1006', 10, c('cuivre2'), '#111111');
    s += Object.entries(ESSENCES).map(([nom, f], i) => K.g(66 + i * 312, 500, alambic(nom, f))).join('');
    // ── Les trois parfums : la recette, le flacon à l'échelle, la ligne de calcul. ──
    s += PARFUMS.map((p, i) => K.g(66 + i * 312, 776, parfum(p, i))).join('');
    // ── Le brouillon et le coffre. ──
    s += Fq(66, 1200, 462, 276, nb ? '#fff' : '#fffdf6', 12, '#ffffff', 4) + K.t(86, 1226, 'brouillon', 30, { a: 'start', w: 500, f: nb ? '#555' : '#8d5b6a' });
    s += coffre();
    return s + K.pied({ z: 21, w: 600, f: E });
    /** Un alambic : la cucurbite et sa plaque, le chapiteau, le col de cygne, le petit flacon qui recueille l'essence. */
    function alambic(nom, f) { let g = Tb('M124 66C130 14 214 2 232 62V168', 20, c('cuivre'), '#ffffff', 4) + F('M214 200C214 186 222 184 222 172H242C242 184 250 186 250 200V240Q250 250 240 250H224Q214 250 214 240Z', '#ffffff', '#ffffff', 4) + (nb ? '' : K.p('M217 212H247V240Q247 247 240 247H224Q217 247 217 240Z', c(nom), RIEN)) + K.p('M214 200C214 186 222 184 222 172H242C242 184 250 186 250 200V240Q250 250 240 250H224Q214 250 214 240Z', 'none', K.o(4));
      g += F('M70 98C70 60 76 44 104 40C132 44 138 60 138 98Z', c('cuivre'), '#ffffff', 4.4) + F('M8 170C8 120 50 98 104 98S200 120 200 170C200 214 170 240 104 240S8 214 8 170Z', c('cuivre'), '#ffffff', 4.6) + D('M66 98H142', 9, c('cuivre2'), '#111111') + F('M34 236L26 252H182L174 236Z', c('cuivre2'), '#dddddd', 4);
      g += Fq(18, 120, 172, 98, c('creme'), 12, '#ffffff', 3.6) + colonne(K, 52, 169, f[0], f[1], 40, { w: 700 }) + K.t(132, 169, 'de rose', 28, { w: 600 });
      return g + K.g(104, 26, Fq(-104, -28, 208, 52, c(nom), 26, '#ffffff', 4) + K.t(0, -4, nom, 32, { w: 700, ls: nom.length > 8 ? -.6 : 0 })); }
    /** Un parfum : son numéro, les deux couches du flacon (hauteurs exactes), la recette, et les trois cases. */
    function parfum([a, p, b], i) { const h = 176, k = lu(p)[0] / lu(p)[1], x = 4, y = 64, w = 104, forme = `M${x} ${y + 14}Q${x} ${y} ${x + 14} ${y}H${x + w - 14}Q${x + w} ${y} ${x + w} ${y + 14}V${y + h - 14}Q${x + w} ${y + h} ${x + w - 14} ${y + h}H${x + 14}Q${x} ${y + h} ${x} ${y + h - 14}Z`, [u, v, t] = rose([a, p, b]); let g = Fq(x + 32, 34, 40, 30, c('cuivre'), 3, '#ffffff', 4) + F(`M${x + 52} -4C${x + 82} -4 ${x + 86} 34 ${x + 52} 36C${x + 18} 34 ${x + 22} -4 ${x + 52} -4Z`, c('vin'), '#ffffff', 4) + K.t(x + 52, 17, i + 1, 32, { w: 700, f: nb ? '#111' : c('creme') });
      g += K.dans('fl' + i, `<path d="${forme}"/>`, K.r(x, y, w, h * k, c(a), 0, RIEN) + K.r(x, y + h * k, w, h * (1 - k), c(b), 0, RIEN) + C(K.r(x + 12, y + 10, 10, h - 20, '#ffffff', 5, `${RIEN} opacity=".5"`))) + D(`M${x} ${y + h * k}H${x + w}`, 3.4) + K.p(forme, 'none', K.o(4.6));
      g += colonne(K, 140, 96, p[0], p[1], 38, { w: 700 }) + K.t(168, 97, a, 32, { w: 700, a: 'start' }) + K.t(120, 162, 'le reste :', 32, { w: 500, a: 'start' }) + K.t(120, 204, b, 32, { w: 700, a: 'start', ls: b.length > 8 ? -.9 : 0 });
      // La ligne de calcul : la rose de la première essence, celle de la seconde, le total.
      const Y = 266; g += [[0, u], [105.5, v], [211, t]].map(([X, val]) => K.r(X, Y, 83, 90, '#ffffff', 8, K.o(3.8)) + K.corr(colonne(K, X + 41.5, Y + 45, ...val, 32, { w: 700, f: K.ROUGE }))).join('') + K.t(94.3, Y + 44, '+', 31, { w: 600 }) + K.t(199.8, Y + 44, '=', 29, { w: 600 }) + D(`M2 ${Y + 98}V${Y + 108}H292V${Y + 98}`, 3) + K.t(147, Y + 128, `la rose du parfum ${i + 1}`, 28, { w: 500 });
      return g + (i === 1 ? K.corr(K.r(208, Y - 3, 89, 96, 'none', 10, K.o(6, '', K.ROUGE))) : ''); }
    /** Le coffre : quatre chiffres, et leur somme gravée dessous. */
    function coffre() { const x = 552, y = 1200; let g = D(`M${x + 40} ${y + 274}v16M${x + 392} ${y + 274}v16`, 16) + Fq(x, y, 432, 276, nb ? '#fff' : c('vin'), 16, '#ffffff', 5) + K.r(x + 12, y + 12, 408, 252, 'none', 10, K.o(3, '', nb ? '#111' : c('cuivre'))); const CC = nb ? '#111' : c('creme');
      g += K.t(x + 113, y + 43, 'numérateur', 28, { w: 600, f: CC, ls: -.3 }) + K.t(x + 314, y + 43, 'dénominateur', 28, { w: 600, f: CC, ls: -.7 }) + `<g class="cases">${[...K.P.reponse].map((d, i) => { const X = x + 26 + i * 92 + (i > 1 ? 18 : 0); return K.r(X, y + 70, 84, 94, '#fff', 8, K.o(4)) + K.corr(K.t(X + 42, y + 119, d, 66, { w: 700, f: K.ROUGE })); }).join('')}</g>` + D(`M${x + 215} ${y + 74}V${y + 160}`, 4, c('cuivre'), '#111111');
      return g + K.t(x + 216, y + 194, 'Pour vérifier : la somme', 30, { w: 500, f: CC }) + K.t(x + 216, y + 232, `des quatre chiffres est ${SOMME}.`, 30, { w: 500, f: CC }); }
    /** Le tamanoir : le plus grand nez de la profession, penché sur une bandelette de papier. L'œil en (0, 0). */
    function tamanoir() { const P = c('poil'), P2 = c('poil2'); let g = '';
      // Le corps, la bande noire bordée de blanc, le gilet.
      g += F('M40 -56C110 -60 190 -20 260 30V310H-10C-34 250 -30 170 10 96Z', P, '#ffffff', 4.8) + F('M22 92C80 110 150 90 262 20V80C190 140 120 170 4 190C0 150 8 118 22 92Z', nb ? '#fff' : '#fffaf0', '#ffffff', 4) + F('M12 112C80 128 160 104 262 42V66C190 122 110 150 5 168Z', P2, '#bbbbbb', 3.4);
      g += F('M2 196C70 180 180 150 262 92V310H-10C-22 268 -14 226 2 196Z', c('vin'), '#dddddd', 4.6) + suite(2, i => Fr(58 - i * 4, 226 + i * 46, 9, c('cuivre'), '#ffffff', 3)).join('');
      // La tête et le museau, long et fin comme une paille.
      g += F('M70 -62C44 -78 10 -74 -16 -56C-60 -26 -120 8 -236 50C-250 56 -250 78 -234 80C-150 78 -84 82 -20 88C36 92 84 62 94 10C98 -20 92 -48 70 -62Z', P, '#ffffff', 4.8) + F('M42 -62C38 -90 74 -98 84 -76C88 -60 76 -48 64 -46Z', P, '#ffffff', 4.4) + F('M-232 51C-250 54 -250 74 -238 78C-230 72 -228 60 -232 51Z', E, '#111111', 3) + D('M-226 74C-190 68 -160 68 -132 70', 3.4);
      g += K.ro(0, 0, 13, '#ffffff', K.o(3.6)) + K.ro(-4, 3, 7, E, RIEN) + Fr(0, 0, 25, 'none', 'none', 4.4) + D('M22 12C40 40 40 70 30 98', 2.6, c('cuivre'), '#777777') + D('M-22 -30Q-2 -44 18 -32', 4.6);
      // La rose, la patte qui la tient.
      g += D('M-268 78C-262 110 -250 136 -232 160', 7, c('vert'), '#111111') + F('M-256 126C-284 118 -300 128 -306 142C-286 150 -266 146 -256 126Z', c('vert'), '#dddddd', 3.6) + Fr(-276, 42, 40, c('Aurore'), '#ffffff', 4.4) + F('M-314 36C-308 74 -286 84 -276 84C-262 84 -242 72 -238 36C-252 54 -300 54 -314 36Z', '#e36f82', '#dddddd', 4) + D('M-276 42a8 8 0 1 1 8 -8a17 17 0 1 1 -17 -16a24 24 0 0 1 24 8', 4);
      g += Tb('M30 236C-40 276 -150 252 -214 172', 38, P, '#ffffff', 4.6) + suite(3, i => F(`M${-234 + i * 17} ${162 - i * 9}C${-250 + i * 13} ${146 - i * 8} ${-250 + i * 15} ${130 - i * 8} ${-240 + i * 15} ${122 - i * 8}C${-232 + i * 16} ${136 - i * 8} ${-224 + i * 16} ${144 - i * 8} ${-218 + i * 17} ${152 - i * 9}Z`, c('creme'), '#ffffff', 3.4)).join('');
      // Le nœud papillon.
      g += F('M34 104L2 84V128ZM34 104L68 82V126Z', c('Aurore'), '#eeeeee', 4) + Fr(35, 104, 9, c('Aurore'), '#ffffff', 3.6);
      return g; } },
  etapes: [`Parfum 1 : ${FR(2, 3)} × ${FR(3, 4)} + ${FR(1, 3)} × ${FR(1, 2)} = ${FR(1, 2)} + ${FR(1, 6)} = ${FR(2, 3)}. Parfum 2 : ${FR(1, 2)} × ${FR(3, 4)} + ${FR(1, 2)} × ${FR(2, 3)} = ${FR(3, 8)} + ${FR(1, 3)} = ${FR(17, 24)}. Parfum 3 : ${FR(3, 4)} × ${FR(2, 3)} + ${FR(1, 4)} × ${FR(1, 2)} = ${FR(1, 2)} + ${FR(1, 8)} = ${FR(5, 8)}.`, `En vingt-quatrièmes : ${FR(16, 24)}, ${FR(17, 24)} et ${FR(15, 24)}. Le parfum 2 gagne d’un nez ! Le code est 1724, et 1 + 7 + 2 + 4 = 14.`] };

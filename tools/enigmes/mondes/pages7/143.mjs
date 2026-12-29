// QUI TRANSFORME A EN B ? — quinze sous-marins en tutu, tous pareils, le hublot posé sur un nœud du quadrillage. La translation qui transforme A en B transforme C en… lequel ? Cinq fois.
// Le piège est le SENS : dans l'autre sens (B vers A), on tombe chaque fois sur un autre sous-marin. Ces cinq lettres-là, à la suite, donnent HJTKN : rien. Pas de I près de C, H et E : un doigt qui remontait le bord droit y lisait un gros mot.
// Unicité : verifier() compte le glissement en carreaux et cherche le seul hublot au bon nœud. Toutes les suites avec une ou plusieurs erreurs de sens ont été passées au dictionnaire : aucun autre mot.
import { RIEN, alea, crayon, de, doux, exige, fleche, glisse, mil, ombre, oppose, pareil, pastille, quadrille, rect, seul, signes, titre } from '../outils-7-15.mjs';
const SM = { C: [6, 9], D: [2, 15], F: [1, 4], O: [3, 2], A: [5, 12], H: [8, 8], N: [7, 15], G: [4, 10], B: [3, 13], L: [1, 9], K: [5, 7], E: [9, 1], J: [9, 5], R: [5, 3], T: [7, 4] }; // colonne, rangée (vers le bas)
const DEMANDES = ['ABC', 'ERK', 'JTR', 'JHG', 'GRH'], X0 = 354, Y0 = 462, Q = 63, px = ([a, b]) => [X0 + a * Q, Y0 + b * Q];
const qui = (P, quoi) => seul(Object.keys(SM), l => pareil(SM[l], P), quoi);
const image = ([a, b, z]) => qui(glisse(SM[z], de(SM[a], SM[b])), `${a} en ${b}, ${z}`);
export default { nom: 'Qui transforme A en B ?', reponse: 'GLOBE', dur: 1, maths: ['trouver l’image d’un point par la translation qui transforme A en B'], mecanisme: 'le même glissement, d’un autre départ', monde: 'un théâtre sous la mer, quinze sous-marins de poche en tutu et un hippocampe maître de ballet', source: '4e, chapitre 15',
  police: 'quicksand', polices: ['limelight'], C: { encre: '#10204a', fond: '#153a7a', fond2: '#0e2656', rayon: '#2f63ad', eau: '#e6f8f8', trait: '#5fa3bd', rideau: '#d8334a', rideau2: '#a81f3c', or: '#ffd166', creme: '#fff8e7', jaune: '#ffc928', jaune2: '#e39c12', tutu: '#ff9fc0', tutu2: '#ffd0e0', hippo: '#ff9552', hippo2: '#ffd9a6', corr: '#d3123f' }, NB: { fond: '#ffffff', fond2: '#ffffff', rayon: '#ffffff', eau: '#ffffff', trait: '#999999', rideau: '#ffffff', rideau2: '#cccccc', or: '#111111', creme: '#ffffff', jaune: '#ffffff', jaune2: '#cccccc', tutu: '#dddddd', tutu2: '#ffffff', hippo: '#ffffff', hippo2: '#dddddd' },
  consigne: 'Numéro 1 : la translation qui transforme A en B transforme C en un autre sous-marin. Écris sa lettre, et continue.', pouce: 'De A à B : combien de carreaux, dans quel sens ? Refais ce trajet en partant de C.',
  verifier: () => DEMANDES.map((d, i) => { const r = image(d), v = de(SM[d[0]], SM[d[1]]); exige(!d.includes(r), 'la réponse est un autre sous-marin'); exige(qui(glisse(SM[d[2]], oppose(v)), 'le sens contraire') !== r, 'le piège ' + (i + 1)); return r; }).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, L = 'limelight', { F, Fr, Fv, Fq, C, D, T, oeil } = crayon(K, 4.2);
    let s = K.fond(nb ? '#ffffff' : K.degrade('mer', [[0, c('fond')], [1, c('fond2')]])) + C([[180, -20], [470, 14], [760, 30]].map(([x, a]) => `<g transform="translate(${x} -40) rotate(${a})">${K.p('M-20 0H20L170 640H-170Z', c('rayon'), `${RIEN} opacity=".34"`)}</g>`).join(''));
    { const q = alea(3); s += C(Array.from({ length: 14 }, (_, i) => K.ro(i % 2 ? q(14, 46) : q(1008, 1036), q(470, 1480), q(5, 13), 'none', K.o(2.6, 'opacity=".5"', '#7db4e0'))).join('')); }
    // ── Le rideau de scène. ──
    s += F('M-40 -40H1090V30' + Array.from({ length: 9 }, () => 'q-63 62 -126 0').join('') + 'Z', c('rideau'), '#ffffff', 5) + D('M-40 18H1090', 7, c('or'), '#ffffff');
    s += [66, 192, 318, 444, 570, 696, 822, 948].map(x => D(`M${x} -30Q${x + 10} 8 ${x - 2} 32`, 4, c('rideau2'), '#999999')).join('');
    s += titre(K, 66, 122, 'Qui transforme', 76, { F: L, a: 'start', f: c('or') }) + titre(K, 66, 202, 'A en B ?', 76, { F: L, a: 'start', f: c('or') });
    s += signes(K, 412, 198, 56, (p) => K.p('M-20 -8Q0 -30 20 -8L24 8Q0 20 -24 8Z', p ? (nb ? '#111' : c('tutu')) : nb ? '#fff' : 'none', K.o(4, '', nb ? E : c('tutu2')))) + pastille(K, 632, 200, K.n, 45, { f: c('creme'), z: 46, w: 700, dy: 0, e: 5 });
    s += K.consigne(66, 250, 700, 200, { z: 42, w: 700, lh: 1.14, f: nb ? E : c('creme') });
    s += hippocampe(882, 266);
    // ── La scène : le quadrillage, les danseurs. ──
    s += F(rect(X0 - 12, Y0 - 12, 10 * Q + 24, 16 * Q + 24, 18), c('or'), '#ffffff', 4.6) + K.p(rect(X0, Y0, 10 * Q, 16 * Q), c('eau'), RIEN) + quadrille(K, X0, Y0, Q, 10, 16, { f: c('trait'), e: 2.3 }) + K.p(rect(X0, Y0, 10 * Q, 16 * Q), 'none', K.o(4.4));
    const R = nb ? '#555' : K.ROUGE, court = (A, B, r) => { const l = Math.hypot(B[0] - A[0], B[1] - A[1]); return [mil(A, B, r / l), mil(A, B, 1 - r / l)]; };
    s += K.corr(DEMANDES.map((d) => fleche(K, ...court(px(SM[d[0]]), px(SM[d[1]]), 6), { f: '#5a6b8c', e: 5, tirets: '4 12', q: 24 })).join(''));
    s += Object.entries(SM).map(([l, p]) => K.g(...px(p), danseur(), .9) + pastille(K, ...px(p), l, 26, { z: 40, w: 700, e: 4, dy: 1 })).join('');
    s += K.corr(DEMANDES.map((d, i) => { const A = px(SM[d[2]]), B = px(SM[image(d)]), [p, q] = court(A, B, 27), m = mil(p, q, .42); return fleche(K, p, q, { f: R, e: 7, cerne: '#ffffff', ce: 7 }) + K.ro(...B, 30, 'none', K.o(7, '', R)) + pastille(K, ...m, i + 1, 22, { f: R, t: '#ffffff', z: 36, w: 700, e: 3 }); }).join(''));
    // ── Les cinq demandes : deux lignes, et la case au bout. ──
    const boites = []; DEMANDES.forEach((d, i) => { const x = 66, y = 450 + i * 207, w = 262; s += ombre(K, rect(x, y, w, 194, 22), 5, 7, .3) + F(rect(x, y, w, 194, 22), c('creme'), '#ffffff', 4.6);
      const lg = (a, b, Y) => K.t(x + 62, Y + 1, a, 56, { w: 700 }) + fleche(K, [x + 98, Y], [x + 142, Y], { e: 6.5, q: 22 }) + (b ? K.t(x + 202, Y + 1, b, 56, { w: 700 }) : ''); s += lg(d[0], d[1], y + 41) + lg(d[2], '', y + 130); boites.push([x + 152, y + 78]); });
    s += `<g class="cases">${boites.map(([x, y], i) => K.r(x, y, 100, 104, '#fff', 12, K.o(4.6)) + K.corr(K.t(x + 50, y + 54, K.P.reponse[i], 78, { w: 700, f: K.ROUGE }))).join('')}</g>` + DEMANDES.map((d, i) => pastille(K, 80, 450 + i * 207 + 14, i + 1, 25, { f: c('rideau'), t: '#ffffff', z: 38, w: 700, dy: 1 })).join('');
    return s + K.pied({ w: 600, z: 20, f: nb ? '#111' : c('creme') });
    /** Un sous-marin de poche, en tutu, le hublot du milieu sur le nœud. */
    function danseur() { let g = ''; g += F('M-50 -8L-66 -20V20L-50 8Z', c('jaune2'), '#cccccc', 3.6) + F('M-14 -26V-40H10V-26Z', c('jaune2'), '#cccccc', 3.6) + D('M4 -40V-54H16', 5.4);
      g += F('M-52 0C-52 -20 -30 -29 0 -29C34 -29 56 -18 56 0S34 29 0 29C-30 29 -52 20 -52 0Z', c('jaune')); g += K.ro(41, -6, 6.4, '#ffffff', K.o(2.8)) + K.ro(43, -6, 3, E, RIEN) + D('M37 -14l-5 -5M43 -15l0 -6', 2.4) + D('M42 9q6 1 9 -3', 2.8);
      g += F('M-34 18Q-44 44 -28 36Q-20 50 -10 37Q0 52 10 37Q20 50 28 36Q44 44 34 18Q0 34 -34 18Z', c('tutu'), '#dddddd', 3.6) + D('M-14 26V34M14 26V34M0 28V36', 2.4, c('tutu2'), '#ffffff'); return g; }
    /** L'hippocampe maître de ballet : la canne, le nœud papillon, et l'air de n'être jamais content. */
    function hippocampe(x, y) { const P = c('hippo'), P2 = c('hippo2'); let g = T(`M${x + 64} ${y - 56}L${x + 86} ${y + 146}`, 8, c('or'), '#ffffff') + Fr(x + 63, y - 62, 11, c('creme'));
      g += T(`M${x + 2} ${y + 92}C${x + 16} ${y + 136} ${x - 22} ${y + 156} ${x - 36} ${y + 134}C${x - 42} ${y + 118} ${x - 20} ${y + 112} ${x - 20} ${y + 128}`, 20, P);
      g += F(`M${x + 34} ${y - 6}C${x + 60} ${y - 4} ${x + 58} ${y + 34} ${x + 36} ${y + 36}Z`, P2, '#dddddd');
      g += F(`M${x - 16} ${y - 76}C${x + 24} ${y - 92} ${x + 46} ${y - 58} ${x + 32} ${y - 26}C${x + 54} ${y + 14} ${x + 34} ${y + 74} ${x + 12} ${y + 104}L${x - 12} ${y + 98}C${x - 8} ${y + 70} ${x - 40} ${y + 50} ${x - 36} ${y + 14}C${x - 34} ${y - 8} ${x - 22} ${y - 14} ${x - 18} ${y - 24}L${x - 26} ${y - 34}L${x - 74} ${y - 30}Q${x - 84} ${y - 44} ${x - 72} ${y - 52}L${x - 36} ${y - 58}Q${x - 30} ${y - 72} ${x - 16} ${y - 76}Z`, P);
      g += D(`M${x - 32} ${y + 14}Q${x - 14} ${y + 20} ${x + 2} ${y + 14}M${x - 33} ${y + 36}Q${x - 12} ${y + 42} ${x + 6} ${y + 34}M${x - 20} ${y + 60}Q${x - 6} ${y + 64} ${x + 8} ${y + 58}`, 4) + F(`M${x - 10} ${y - 78}L${x - 4} ${y - 102}L${x + 8} ${y - 84}L${x + 20} ${y - 102}L${x + 24} ${y - 76}`, P2, '#dddddd');
      g += oeil(x - 6, y - 52, 12, -.8, .5) + D(`M${x - 24} ${y - 68}L${x + 8} ${y - 62}`, 5) + F(`M${x - 6} ${y - 16}L${x - 34} ${y - 30}V${y}ZM${x - 6} ${y - 16}L${x + 22} ${y - 30}V${y}Z`, c('rideau'), '#cccccc') + Fr(x - 6, y - 16, 7, c('rideau2'), '#cccccc');
      return g + T(`M${x + 14} ${y + 6}C${x + 34} ${y + 16} ${x + 56} ${y + 12} ${x + 70} ${y - 2}`, 13, P); } },
  etapes: ['On compte le glissement de la 1<sup>re</sup> ligne, puis on le refait depuis l’autre lettre. Numéro 1, de A à B, « 2 à gauche, 1 vers le bas » : C arrive en G. Numéro 2, de E à R, « 4 à gauche, 2 vers le bas » : K arrive en L.', 'Numéro 3, de J à T, « 2 à gauche, 1 vers le haut » : R arrive en O. Numéro 4, de J à H, « 1 à gauche, 3 vers le bas » : G arrive en B. Numéro 5, de G à R, « 1 à droite, 7 vers le haut » : H arrive en E. Le mot est GLOBE.'] };

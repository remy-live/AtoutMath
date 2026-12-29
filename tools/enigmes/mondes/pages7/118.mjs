// LE BON ÉCRAN — on vend un écran par sa diagonale, mais c'est sa LARGEUR qui doit tenir dans le meuble. Largeur² = diagonale² − hauteur² : 81 − 25 = 56, et 56 est entre 7² et 8², donc il faut un meuble de 8 dm.
// Les pièges : chercher un meuble pour la diagonale, prendre l'entier du dessous (le meuble de 7 dm est trop étroit), ajouter les carrés, soustraire les longueurs. Les suites faites avec une ou deux de ces erreurs ont été passées au dictionnaire : aucun autre mot.
// Unicité : aucune largeur n'est entière ; verifier() mesure chaque écran SUR LE DESSIN et prend le plus étroit des meubles où il tient.
import { RIEN, aLEchelle, chemin, code, crayon, dit, droit, exige, mil, pastille, petitCote, radical, signes, titre, vraie } from '../outils-7-12.mjs';
// Un écran : [diagonale, hauteur, x et y du coin bas gauche], en décimètres ; tous à la même échelle.
const U = 25.4, TV = [[9, 5, 150, 548], [7, 4, 470, 548], [12, 7, 720, 548], [13, 8, 150, 872], [8, 4, 510, 872]];
const MEUBLES = [[5, 'C'], [6, 'O'], [7, 'T'], [8, 'D'], [9, 'L'], [10, 'I'], [11, 'G'], [12, 'S'], [13, 'H'], [14, 'N']];
const largeur = ([d, h]) => petitCote(d, h), pts = (t) => { const [, h, x, y] = t, w = vraie(largeur(t)) * U; return { R: [x, y], A: [x, y - h * U], B: [x + w, y] }; };
const range = (t) => MEUBLES.filter(([m]) => m * m >= largeur(t).r).sort((a, b) => a[0] - b[0])[0];
export default { nom: 'Le bon écran', reponse: 'DOIGT', dur: 2, maths: ['calculer un côté de l’angle droit ; encadrer une racine carrée par deux entiers'], mecanisme: 'une largeur d’écran, un meuble juste', monde: 'le salon rose, un poulpe en lunettes de cinéma, une télécommande par bras libre', source: '4e, chapitre 12',
  police: 'poppins', polices: ['righteous'], C: { encre: '#2a1745', mur: '#ffb3b8', mur2: '#ffa3ad', bois: '#b8623b', bois2: '#8f4527', creme: '#fff4e3', ecran: '#e6f7ff', jaune: '#ffc93c', orange: '#ff7d3b', violet: '#8a55c9', violet2: '#6a3aa8', ventouse: '#d9b8f2', bleu: '#2fa7b8', corr: '#c20f45' }, NB: { mur: '#ffffff', mur2: '#ffffff', bois: '#ffffff', bois2: '#dddddd', creme: '#ffffff', ecran: '#ffffff', jaune: '#ffffff', orange: '#dddddd', violet: '#ffffff', violet2: '#dddddd', ventouse: '#eeeeee', bleu: '#dddddd' },
  consigne: 'Calcule la largeur de chaque écran, en dm, puis range-le dans le meuble le plus étroit où il tient. Écris la lettre du meuble.', pouce: 'Le carré de la largeur est 56 : il est entre 7 × 7 et 8 × 8. Quel meuble faut-il ?',
  verifier: () => TV.map((t, i) => { const { R, A, B } = pts(t), l = largeur(t); exige(droit(A, R, B) && typeof l === 'object', 'écran ' + (i + 1)); aLEchelle([[R, A, t[1]], [R, B, l], [A, B, t[0]]], 'écran ' + (i + 1)); return range(t)[1]; }).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, RI = 'righteous', { F, Fr, Fv, Fq, C, D, T: Tb, oeil } = crayon(K, 4.6);
    const papier = nb ? '#ffffff' : K.motif('papier', 120, 120, `<rect width="120" height="120" fill="${c('mur')}"/><circle cx="60" cy="60" r="46" fill="none" stroke="${c('mur2')}" stroke-width="13"/><circle cx="60" cy="60" r="18" fill="${c('mur2')}"/><path d="M0 -14a14 14 0 0 0 0 28zM120 -14v28a14 14 0 0 1 0 -28zM0 106a14 14 0 0 0 0 28M120 106a14 14 0 0 1 0 28" fill="${c('mur2')}"/>`);
    let s = K.fond(papier) + F('M-40 -40H1090V312H-40Z', c('creme'));
    s += titre(K, 66, 98, 'Le bon écran', 92, { F: RI, a: 'start', w: 400, f: c('orange'), bord: c('creme'), be: 13, ombre: E, dx: 5, dy: 7 });
    s += K.consigne(66, 158, 918, 150, { z: 42, w: 500, lh: 1.13 });
    s += TV.map(ecran).join('');
    // ── Le mur de meubles, du plus étroit au plus large : tous à la même échelle. ──
    s += F('M-40 1336H1090V1620H-40Z', c('bois2'), '#ffffff', 5) + MEUBLES.map(([m, l], i) => { const Y = i < 5 ? 960 : 1146, d = i < 5 ? 0 : 5, x = (i < 5 ? 246 : 72) + MEUBLES.slice(d, i).reduce((q, [n]) => q + n * 13.3 + 27, 0), g = TV.findIndex(t => range(t)[0] === m); return meuble(x, Y, m * 13.3, m, l, g); }).join('');
    s += poulpe(862, 742);
    s += Fr(934, 90, 45, c('jaune'), '#ffffff', 5) + K.t(934, 92, K.n, 44, { w: 700 }) + signes(K, 724, 100, 54, (p) => K.r(-20, -14, 40, 30, p ? (nb ? '#111' : c('orange')) : '#ffffff', 7, K.o(3.8)) + K.p('M-9 -26L0 -14L9 -26', 'none', K.o(3.8)));
    s += K.cases(1370, { cote: 104, jeu: 56, x: 535, z: 80, rx: 18, dessin: (x, y, q, i) => K.r(x, y, q, q, '#fff', 18, K.o(5)) + pastille(K, x - 6, y + 6, i + 1, 26, { f: c('jaune'), z: 38 }) });
    return s + K.pied({ w: 500, z: 20, f: nb ? '#111' : c('creme') });
    /** Un téléviseur : la vitre a exactement les mesures écrites ; la diagonale est tracée dessus, la hauteur est cotée à gauche, la largeur manque. */
    function ecran(t, i) { const { R, A, B } = pts(t), [d, h] = t, w = B[0] - R[0], H = R[1] - A[1], o = 15, f = [c('jaune'), c('bleu'), c('violet'), c('orange'), c('bleu')][i]; let g = '';
      g += K.p(`M${R[0] + w / 2 - 6} ${A[1] - o}l${-w * .16} -30M${R[0] + w / 2 + 6} ${A[1] - o}l${w * .16} -30`, 'none', K.o(5)) + [-1, 1].map(q => K.p(`M${R[0] + w / 2 + q * w * .3} ${R[1] + o}l${q * 9} 16`, 'none', K.o(9))).join('');
      g += Fq(R[0] - o, A[1] - o, w + 2 * o, H + 2 * o, f, 14, '#dddddd', 5) + K.r(R[0], A[1], w, H, c('ecran'), 0, K.o(5));
      g += code(K, A, R, B, 24, { e: 4.6 }) + K.p(chemin([A, B], ''), 'none', K.o(5));
      const M = mil(A, B, .5); g += Fq(M[0] - 33, M[1] - 25, 66, 50, '#ffffff', 10, '#ffffff', 3.8) + K.t(M[0], M[1] + 1, d, 40, { w: 700 });
      // Les cotes : une flèche pour la hauteur, une pour la largeur.
      const X = R[0] - 30, Y = R[1] + 40; g += fleche([X, A[1]], [X, R[1]]) + K.t(X - 12, (A[1] + R[1]) / 2, h, 38, { w: 700, a: 'end' }) + '';
      return g + fleche([R[0], Y], [B[0], Y]) + pastille(K, M[0], Y, i + 1, 26, { f: c('jaune'), z: 38 }) + K.corr(K.r(M[0] + 32, Y - 25, 92, 50, '#ffffff', 10, K.o(3, '', nb ? '#555' : K.ROUGE)) + radical(K, M[0] + 78, Y + 1, largeur(t).r, 36, { w: 700, f: nb ? '#555' : K.ROUGE }).svg); }
    function fleche(a, b) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], p = ([x, y], q) => `M${x + q * u[0] * 12 - u[1] * 8} ${y + q * u[1] * 12 + u[0] * 8}L${x} ${y}L${x + q * u[0] * 12 + u[1] * 8} ${y + q * u[1] * 12 - u[0] * 8}`; return K.p(`M${a}L${b}` + p(a, 1) + p(b, -1), 'none', K.o(4)); }
    function meuble(x, y, w, m, l, g) { const H = 118; return F(`M${x + 8} ${y + H + 8}l-5 24M${x + w - 8} ${y + H + 8}l5 24`, 'none', 'none', 8) + F(`M${x - 11} ${y - 11}H${x + w + 11}V${y + H + 11}H${x - 11}Z`, c('bois'), '#dddddd') + K.r(x, y, w, H, '#ffffff', 0, K.o(4.6)) + K.t(x + w / 2, y + 25, m, 40, { w: 600 }) + fleche([x + 7, y + 52], [x + w - 7, y + 52]) + K.t(x + w / 2, y + 87, l, 52, { w: 700 }) + (g >= 0 ? K.corr(K.ro(x + w / 2, y + 86, 30, 'none', K.o(7, '', nb ? '#555' : K.ROUGE)) + pastille(K, x + w - 4, y + H - 4, g + 1, 23, { f: K.ROUGE, t: '#ffffff', z: 36 })) : ''); }
    /** Le poulpe, vautré dans le coin, ses lunettes de cinéma, ses télécommandes. (x, y) : le milieu de sa tête. */
    function poulpe(x, y) { const V = c('violet'), P = c('ventouse'); let g = '';
      const bras = (q, d, V0, T) => { const m = (s) => s.replace(/(-?[\d.]+) (-?[\d.]+)/g, (t, a, b) => `${x + q * a} ${y + +b}`); g += Tb(m(d), 30, V) + V0.map(([a, b, r]) => K.ro(x + q * a, y + b, r || 5.5, nb ? '#fff' : P, nb ? K.o(2.4) : RIEN)).join(''); if (T) g += K.g(x + q * T[0], y + T[1], telecommande(), 1, q * T[2]); };
      for (const q of [-1, 1]) {
        bras(q, 'M46 60C84 70 116 40 112 -6', [[106, 34], [112, 14]], [112, -34, 8]);
        bras(q, 'M40 74C90 96 128 92 122 52', [[78, 90], [100, 90], [116, 76]], null);
        bras(q, 'M26 84C40 128 82 138 104 122', [[44, 118], [62, 130], [82, 132]], [112, 104, 24]);
        bras(q, 'M10 84C14 120 22 140 46 146', [[13, 112], [20, 130]], null); }
      g += F(`M${x - 68} ${y + 34}C${x - 118} ${y - 14} ${x - 96} ${y - 110} ${x} ${y - 110}S${x + 118} ${y - 14} ${x + 68} ${y + 34}C${x + 76} ${y + 66} ${x + 60} ${y + 92} ${x} ${y + 92}S${x - 76} ${y + 66} ${x - 68} ${y + 34}Z`, V) + C(K.ov(x - 48, y - 74, 15, 9, P, RIEN) + K.ro(x - 70, y - 54, 6, P, RIEN));
      // Les lunettes de cinéma en carton : un verre rouge, un verre bleu.
      g += F(`M${x - 84} ${y - 42}H${x + 84}V${y + 4}Q${x + 60} ${y + 16} ${x + 22} ${y + 4}Q${x} ${y - 16} ${x - 22} ${y + 4}Q${x - 60} ${y + 16} ${x - 84} ${y + 4}Z`, '#ffffff') + [-1, 1].map(q => Fq(x + q * 45 - 27, y - 34, 54, 34, q < 0 ? '#f04a4a' : '#3aa0e8', 7, q < 0 ? '#bbbbbb' : '#dddddd') + K.ro(x + q * 45 - 5, y - 16, 9, E, RIEN) + K.ro(x + q * 45 - 2, y - 20, 3, '#ffffff', RIEN)).join('');
      return g + D(`M${x - 22} ${y + 42}Q${x} ${y + 64} ${x + 22} ${y + 42}`, 5) + C(K.ro(x - 48, y + 34, 10, '#ff8fb0', `${RIEN} opacity=".6"`) + K.ro(x + 48, y + 34, 10, '#ff8fb0', `${RIEN} opacity=".6"`)); }
    function telecommande() { return F('M-13 -32H13Q17 -32 17 -28V28Q17 32 13 32H-13Q-17 32 -17 28V-28Q-17 -32 -13 -32Z', E, '#ffffff') + K.ro(0, -19, 5.5, nb ? '#111' : c('orange'), RIEN) + [-7, 7].map(u => [-4, 8, 20].map(v => K.ro(u, v, 3.6, nb ? '#111' : '#ffffff', RIEN)).join('')).join(''); } },
  etapes: ['La diagonale est l’hypoténuse, donc largeur² = diagonale² − hauteur². 1 : 9² − 5² = 56, entre 7² et 8², donc un meuble de 8 dm (D). 2 : 7² − 4² = 33, entre 5² et 6², donc 6 dm (O).', '3 : 12² − 7² = 95, donc 10 dm (I). 4 : 13² − 8² = 105, donc 11 dm (G). 5 : 8² − 4² = 48, donc 7 dm (T). Le mot est DOIGT.'] };

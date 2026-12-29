// IMPOSSIBLE ! — un château de cubes en bois : au-dessus d'un fossé de 9, deux volets de 3 et de 4 ne se rejoignent pas. Chaque chevalier-lapin a deux planches ; parmi trois, une seule ferme un triangle.
// Les pièges : une planche trop courte, une trop longue, et la planche « tout juste » (5 + 3 = 8 : tout est à plat). La bonne est tantôt la plus courte, tantôt la plus longue, tantôt celle du milieu.
// Unicité : verifier() teste l'inégalité triangulaire sur les longueurs DESSINÉES (les planches sont à l'échelle, brique par brique) ; aucun autre choix de lettres ne fait un mot (dictionnaire).
import { RIEN, crayon, doux, ferme, seul, signes, vers } from '../outils-6-16.mjs';
// Pour chaque chevalier : ses deux planches, puis les trois du coffre [longueur, lettre].
const LOTS = [{ a: [5, 8], c: [[2, 'G'], [3, 'M'], [10, 'T']] }, { a: [4, 6], c: [[1, 'O'], [7, 'R'], [10, 'U']] }, { a: [3, 9], c: [[8, 'E'], [12, 'A'], [13, 'I']] },
  { a: [7, 7], c: [[2, 'F'], [14, 'V'], [15, 'D']] }, { a: [6, 10], c: [[3, 'N'], [4, 'S'], [15, 'L']] }, { a: [2, 11], c: [[9, 'I'], [12, 'E'], [13, 'S']] }];
const bonne = ({ a, c }) => seul(c, ([l]) => ferme(...a, l) === 'oui', 'planche'), u = 19;
export default { nom: 'Impossible !', reponse: 'TREFLE', dur: 1, maths: ['trois longueurs font-elles un triangle ?'], mecanisme: 'choisir la troisième planche', monde: 'un château de cubes, des lapins chevaliers coiffés de casseroles', source: '6e, chapitre 16',
  police: 'fredoka', polices: ['chango'], C: { encre: '#3b2230', mur: '#cfe8e2', sol: '#f3cf97', rouge: '#e4553f', bleu: '#3f86c6', jaune: '#f7c544', bois: '#e2a862', creme: '#fffaf0', corr: '#c4123f' }, NB: { mur: '#ffffff', sol: '#ffffff', rouge: '#ffffff', bleu: '#ffffff', jaune: '#ffffff', bois: '#ffffff', creme: '#ffffff' },
  consigne: 'Chaque lapin a deux planches. Laquelle des trois autres lui faut-il pour fermer un triangle ? Écris sa lettre.', pouce: 'Mets les deux plus courtes bout à bout : dépassent-elles la plus longue ?',
  verifier: () => { if (ferme(3, 4, 9) !== 'non') throw new Error('l’exemple ferme'); return LOTS.map(l => bonne(l)[1]).join(''); },
  marque: (K, i) => K.ro(0, 6, 25, K.c('jaune'), K.o(4)) + K.t(0, 8, i + 1, 38, { w: 700 }),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, n1 = K.n1, G = 'chango', { A, F, Fr, Fv, Fq, T, D, O, C } = crayon(K, 4.4), BOIS = ['#e4553f', '#3f86c6', '#f7c544', '#4fa77d', '#e2a862'];
    // Le mur de la chambre, à fanions ; le plancher.
    let s = K.fond(c('mur')) + C(K.suite(9, i => K.p(`M${i * 130 - 40} -40h65v640h-65z`, '#c3e1da', RIEN)).join(''));
    s += A('M-40 508H1090V1640H-40Z', c('sol')) + C(K.p('M-40 508H1090V524H-40Z', '#fffaf0', RIEN) + K.p(K.suite(9, i => `M-40 ${640 + i * 118}H1090`).join('') + K.suite(24, i => `M${(i * 263) % 1090 - 10} ${524 + (i % 9) * 118 + (i % 9 ? -2 : 0)}v118`).join(''), 'none', K.o(3.4, 'opacity=".5"', '#d9a868'))) + K.p('M-40 508H1090M-40 524H1090', 'none', K.o(4));
    // Le titre et la consigne.
    s += C(K.decor(K.t(71, 115, 'Impossible !', 88, { F: G, a: 'start' }))) + K.t(66, 109, 'Impossible !', 88, { F: G, a: 'start', f: nb ? '#111' : c('rouge'), q: nb ? '' : `stroke="${c('creme')}" stroke-width="14" stroke-linejoin="round" paint-order="stroke"` });
    s += K.consigne(66, 176, 400, 330, { z: 42, w: 500, lh: 1.12, v: 'top' });
    // ── Le château : deux tours, un fossé de 9 briques, deux volets de 3 et de 4 qui ne se touchent pas. ──
    const X0 = 612, U = 27, Y0 = 440, X1 = X0 + 9 * U;
    s += F(`M${X0 - 6} ${Y0}H${X1 + 6}V508H${X0 - 6}Z`, '#8fc7e8') + C(K.p(`M${X0 + 14} ${Y0 + 50}q12 -9 24 0t24 0M${X0 + 150} ${Y0 + 56}q12 -9 24 0t24 0`, 'none', K.o(4, '', '#ffffff')));
    const cube = (x, y, w, h, i) => F(doux([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], 7), BOIS[i]) + C(K.p(`M${x + 10} ${y + 9}h${w - 20}`, 'none', K.o(4, 'opacity=".5"', '#fff')));
    const tour = (x, g) => cube(x, 452, 104, 56, 4) + cube(x, 392, 104, 60, g ? 1 : 0) + cube(x, 332, 104, 60, g ? 2 : 3) + [0, 1, 2].map(i => cube(x + i * 38, 304, 28, 28, g ? 0 : 1)).join('') + F(`M${x + 34} 392V372A18 18 0 0 1 ${x + 70} 372V392Z`, '#3b2230', '#111111');
    s += K.p('M934 60V330', 'none', K.o(8, '', nb ? '#777' : '#b07a3e')) + F('M934 62H812L834 100L812 138H934Z', c('jaune')) + K.t(886, 102, K.n, 46, { w: 700 });
    s += K.g(X0 - 54, 296, lapin(0, -1), .74) + K.g(X1 + 54, 296, lapin(1, -1), .74) + tour(X0 - 106, 0) + tour(X1 + 2, 1);
    const volet = (x, sens, n, f) => { const a = sens > 0 ? -38 : -142, L = n * U; return K.g(x, Y0, F(`M0 -12H${L}V12H0Z`, f) + K.p(K.suite(n - 1, i => `M${(i + 1) * U} -12v24`).join(''), 'none', K.o(2.6)), 1, a) + Fr(x, Y0, 9, '#fffaf0'); };
    s += volet(X0, 1, 3, c('jaune')) + volet(X1, -1, 4, c('rouge'));
    const p3 = vers([X0, Y0], -38, 1.5 * U), p4 = vers([X1, Y0], -142, 2 * U); s += K.t(p3[0] - 16, p3[1] - 40, 3, 42, { w: 700 }) + K.t(p4[0] + 18, p4[1] - 42, 4, 42, { w: 700 });
    s += K.p(`M${X0} ${Y0 + 4}V${Y0 + 20}M${X1} ${Y0 + 4}V${Y0 + 20}M${X0} ${Y0 + 12}H${X1}`, 'none', K.o(4)) + K.ro((X0 + X1) / 2, Y0 + 14, 25, '#fff', K.o(4)) + K.t((X0 + X1) / 2, Y0 + 16, 9, 40, { w: 700 });
    // Le trou, entre les deux volets.
    const q3 = vers([X0, Y0], -38, 3 * U), q4 = vers([X1, Y0], -142, 4 * U); s += K.p(`M${n1(q3[0] + 10)} ${n1(q3[1] - 6)}L${n1(q4[0] - 10)} ${n1(q4[1] - 2)}`, 'none', K.o(5, 'stroke-dasharray="1 11"', nb ? '#111' : c('rouge')));
    s += F('M640 214H826Q842 214 842 230V288Q842 304 826 304H760L742 330L728 304H640Q624 304 624 288V230Q624 214 640 214Z', '#ffffff') + K.t(733, 261, '3 + 4 &lt; 9', 46, { w: 700 });
    // Le numéro sur l'oriflamme, la difficulté en trois petites casseroles.
    s += signes(K, 700, 174, 46, (p) => F('M-13 -10H13V8Q13 13 8 13H-8Q-13 13 -13 8Z', p ? c('rouge') : '#fffaf0', p ? '#111111' : '#ffffff', 3.4) + K.p('M13 -5H27', 'none', K.o(5)));
    // ── Les six coffres : les deux planches du lapin, puis les trois du coffre. ──
    s += LOTS.map((l, i) => coffre(l, i)).join('');
    s += A('M-40 1494H1090V1640H-40Z', '#fffaf0', '#ffffff');
    return s + K.cases(1366, { cote: 112, jeu: 36, marque: 44, z: 82, dessin: (x, y, k) => F(doux([[x - 9, y - 9], [x + k + 9, y - 9], [x + k + 9, y + k + 9], [x - 9, y + k + 9]], 12), c('bois')) + K.r(x, y, k, k, '#fff', 5, K.o(4)) }) + K.pied({ z: 20, w: 600 });
    /** Une planche de n briques, son nombre au milieu. */
    function planche(x, y, n, f, dit = true) { const L = n * u; return F(doux([[x, y], [x + L, y], [x + L, y + 34], [x, y + 34]], 4), f, '#ffffff', 4) + K.p(K.suite(n - 1, i => `M${n1(x + (i + 1) * u)} ${y + 2}v30`).join(''), 'none', K.o(2.2, `opacity="${nb ? .55 : .4}"`)); }
    function coffre({ a, c: L }, i) { const x = 66 + (i % 2) * 470, y = 548 + Math.floor(i / 2) * 254, w = 448, h = 236, f = BOIS[(i * 2 + 1) % 5 === 2 ? 0 : (i * 2 + 1) % 5], tag = (X, Y, t) => K.ov(X, Y, String(t).length > 1 ? 27 : 20, 20, '#fff', K.o(3)) + K.t(X, Y + 2, t, 36, { w: 700 });
      let g = F(doux([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], 14), c('creme'), '#ffffff', 5) + K.dans('lot' + i, `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14"/>`, K.g(x + w - (i === 3 || i === 4 ? 42 : 48), y + h - 4, lapin(i, 1), i === 3 || i === 4 ? .6 : .7)) + K.p(doux([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], 14), 'none', K.o(5));
      g += Fr(x + 34, y + 30, 25, c('jaune')) + K.t(x + 34, y + 32, i + 1, 38, { w: 700 });
      const xa = x + 72, court = a[0] < 3, xb = xa + a[0] * u + (court ? 58 : 10); g += planche(xa, y + 13, a[0], '#f7c544') + tag(court ? xa + a[0] * u + 28 : xa + a[0] * u / 2, y + 30, a[0]) + planche(xb, y + 13, a[1], '#f7c544') + tag(xb + a[1] * u / 2, y + 30, a[1]);
      g += K.p(`M${x + 14} ${y + 60}H${x + w - 14}`, 'none', K.o(3, 'stroke-dasharray="2 9"'));
      return g + L.map(([n, l], j) => { const Y = y + 75 + j * 52, ok = l === bonne(LOTS[i])[1]; return K.ro(x + 34, Y + 19, 24, '#fff', K.o(3.6)) + K.t(x + 34, Y + 21, l, 42, { w: 700 }) + planche(xa, Y + 2, n, '#ffe3b5') + tag(xa + Math.max(n * u / 2, n < 3 ? n * u + 26 : 0), Y + 19, n) + (ok ? K.corr(K.ro(x + 34, Y + 19, 27, 'none', K.o(7, '', K.ROUGE))) : ''); }).join(''); }
    /** Un lapin chevalier, vu jusqu'au menton : casserole, passoire ou chapeau de papier. (0, 0) : le bord derrière lequel il se cache. */
    function lapin(i, sens) { const k = i % 3, f = ['#ffffff', '#d9c3b0', '#c9ccd6'][(i + (i > 2 ? 1 : 0)) % 3]; let g = '';
      g += [-1, 1].map(d => K.g(d * 22, -92, F('M-13 14C-22 -30 -16 -78 0 -84C16 -78 22 -30 13 14Z', f, '#ffffff', 5) + O('M-6 4C-11 -30 -8 -60 0 -66C8 -60 11 -30 6 4Z', '#f6b3b0'), 1, d * 13)).join('');
      g += F('M-50 10C-62 -40 -46 -88 0 -88C46 -88 62 -40 50 10Z', f, '#ffffff', 5) + C(K.ov(-32, -20, 11, 7, '#f6b3b0', RIEN) + K.ov(32, -20, 11, 7, '#f6b3b0', RIEN)) + [-1, 1].map(d => K.ro(d * 19, -38, 8, E, RIEN) + K.ro(d * 19 + 3, -41, 2.8, '#fff', RIEN)).join('') + F('M-8 -25H8L0 -16Z', '#e4553f', '#111111', 3) + K.p('M0 -16V-10M-10 -8Q-4 0 0 -8Q4 0 10 -8', 'none', K.o(3.6));
      if (k === 0) g += F('M-52 -56V-88Q-52 -112 -28 -112H28Q52 -112 52 -88V-56Z', '#8fa6b5', '#dddddd', 5) + (sens < 0 ? T('M-54 -70H-100', 9, '#3b2230', '#ffffff', 4) : [-1, 1].map(d => F(`M${d * 52} -84h${d * 11}q${d * 5} 0 ${d * 5} 7v6q0 7 ${d * -5} 7h${d * -11}Z`, '#3b2230', '#ffffff', 4)).join('')) + O('M-40 -98H-14V-92H-40Z', '#ffffff', 'opacity=".6"');
      else if (k === 1) g += F('M-54 -56C-54 -122 54 -122 54 -56Z', '#e4553f', '#dddddd', 5) + [[-26, -72], [0, -72], [26, -72], [-13, -90], [13, -90]].map(p => K.ro(...p, 5, E, RIEN)).join('') + F('M-62 -62H62V-50H-62Z', '#e4553f', '#dddddd', 5);
      else g += F('M-66 -54L0 -124L66 -54Z', '#fffaf0', '#ffffff', 5) + F('M-66 -54H66V-74L48 -72L0 -78L-48 -72L-66 -74Z', '#f7c544', '#dddddd', 5);
      return g; } },
  etapes: ['Les deux planches les plus courtes, bout à bout, doivent dépasser la plus longue. 1 : 5 + 8 = 13, plus long que 10, donc T. 2 : 4 + 6 = 10, plus long que 7, donc R.', '3 : 3 + 8 = 11, plus long que 9, donc E. 4 : 2 + 7 = 9, plus long que 7, donc F. 5 : 6 + 10 = 16, plus long que 15, donc L. 6 : 2 + 11 = 13, plus long que 12, donc E.', 'Si c’est égal, tout reste à plat : 5 + 3 = 8. Le trésor des lapins ? Un TRÈFLE.'] };

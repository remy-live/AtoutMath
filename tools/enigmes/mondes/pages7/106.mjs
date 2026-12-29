// DE COMBIEN POUR CENT ? — trois courges pesées en juin, en juillet, en août. Six flèches, six évolutions à calculer en pourcentage ; le registre du notaire donne les lettres.
// Le piège du chapitre : de 40 à 50 kg, puis de 50 à 40 kg, l'écart est le même (10 kg) mais pas le pourcentage (+25 %, puis −20 %) : on divise par la masse de DÉPART. Diviser par l'arrivée, donner l'écart en kilos ou se tromper de sens : tout est dans le registre, avec d'autres lettres.
// Unicité : verifier() divise en entiers exacts les masses DESSINÉES et exige une seule ligne du registre. Toutes les suites faites avec ces erreurs, au dictionnaire : STUDIO est le seul mot.
import { RIEN, boite, crayon, dit, evolue, exige, pastille, seul, signes, suite, titre } from '../outils-7-11.mjs';
const COURGES = [[40, 50, 40], [20, 40, 20], [50, 60, 45]], MOIS = ['juin', 'juillet', 'août'];
const REGISTRE = [[-100, 'L'], [-50, 'D'], [-25, 'O'], [-20, 'T'], [-15, 'F'], [-10, 'M'], [10, 'N'], [20, 'I'], [25, 'S'], [50, 'G'], [100, 'U'], [200, 'B']];
const FLECHES = COURGES.flatMap(([a, b, d]) => [[a, b], [b, d]]), ligne = ([a, b]) => { exige(new Set(REGISTRE.map(r => r[0])).size === 12, 'douze lignes différentes'); return seul(REGISTRE, ([v]) => v === evolue(a, b), `de ${a} à ${b}`); };
export default { nom: 'De combien pour cent ?', reponse: 'STUDIO', dur: 2, maths: ['calculer une évolution en pourcentage, par rapport à la valeur de départ'], mecanisme: 'des courges qui grossissent, puis maigrissent', monde: 'un concours de courges à la foire du village, un notaire-limace qui goûte les concurrentes', source: '4e, chapitre 11',
  police: 'quicksand', polices: ['bagel-fat-one'], C: { encre: '#2a1a3d', ciel: '#bfe9dd', ciel2: '#d5f3ea', orange: '#ff8a2b', rouge: '#e5502f', vert: '#7fa38f', feuille: '#3f9a57', chair: '#ffd98a', creme: '#fff9ea', lilas: '#b49be8', nappe: '#e23d5b', or: '#ffc93c', corr: '#1b4fd1' },
  NB: { ciel: '#ffffff', ciel2: '#ffffff', orange: '#ffffff', rouge: '#e3e3e3', vert: '#cfcfcf', feuille: '#bbbbbb', chair: '#ffffff', creme: '#ffffff', lilas: '#ffffff', nappe: '#ffffff', or: '#ffffff' },
  consigne: 'Sur chaque flèche, écris l’évolution en pourcentage. Cherche sa lettre dans le registre, puis écris-la en bas.',
  pouce: 'La courge a pris 10 kg. 10 kg, c’est quelle part de sa masse de départ ?',
  verifier: () => FLECHES.map(f => ligne(f)[1]).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, T = 'bagel-fat-one', { F, Fr, Fv, Fq, C, D, T: Tb, oeil } = crayon(K, 4.6), X = [164, 525, 886], Y = [592, 792, 992];
    let s = K.fond(c('ciel')) + C(K.ro(525, 760, 560, c('ciel2'), RIEN));
    // ── Les fanions de la foire. ──
    s += K.p('M-30 14Q520 62 1080 6', 'none', K.o(4)) + suite(13, i => { const x = -6 + i * 86, y = 16 + 26 * Math.sin((x + 30) / 1110 * Math.PI) - i * .5; return F(`M${x - 24} ${y}L${x + 26} ${y + 1}L${x} ${y + 38}Z`, [c('nappe'), c('or'), c('creme')][i % 3], '#ffffff', 3.6); }).join('');
    s += titre(K, 70, 108, 'De combien', 74, { F: T, a: 'start', f: c('orange'), bord: E, be: 18 }) + titre(K, 70, 180, 'pour cent ?', 74, { F: T, a: 'start', f: c('orange'), bord: E, be: 18 });
    s += notaire(828, 424);
    s += K.consigne(66, 232, 606, 226, { z: 42, w: 700, lh: 1.18, v: 'center' });
    // ── Les trois tables de pesée. ──
    MOIS.forEach((m, i) => { s += Fq(X[i] - 84, 470, 168, 46, nb ? '#ffffff' : c('nappe'), 23, '#ffffff', 4) + K.t(X[i], 493, m, 36, { w: 700, f: nb ? '#111' : '#ffffff' }); });
    COURGES.forEach((M, r) => { const y = Y[r] + 88; s += C(K.p(`M40 ${y + 12}H1010`, 'none', K.o(12, 'opacity=".2"', '#1f6b52'))) + F(`M44 ${y - 6}H1006V${y + 8}H44Z`, nb ? '#ffffff' : '#c98a4b', '#ffffff', 4);
      M.forEach((m, j) => { s += courge(X[j], y - 6, m, r, j === 2); });
      [0, 1].forEach(j => { const n = r * 2 + j, x = (X[j] + X[j + 1]) / 2 + [2, -2][j], v = evolue(M[j], M[j + 1]); s += fleche(x, Y[r] + 58) + Fq(x - 68, Y[r] - 36, 142, 74, '#ffffff', 12, '#ffffff', 4.6) + K.t(x + 64, Y[r] + 3, '%', 38, { w: 700, a: 'end' }) + pastille(K, x - 62, Y[r] - 44, n + 1, 27, { f: c('or'), z: 40, dy: 2 }) + K.corr(K.t(x - (v > 99 ? 16 : 10), Y[r] + 3, dit(v).replace('\u00a0%', ''), v > 99 ? 37 : 42, { w: 700, f: K.ROUGE })); }); });
    // ── La nappe vichy, et le registre ouvert dessus. ──
    s += Fq(-40, 1150, 1130, 500, c('nappe'), 0) + C(`<rect x="-30" y="1153" width="1110" height="460" fill="${K.vichy('nappe', '#ffffff', 54, .22)}"/>`);
    s += C(K.p('M50 1110H1000V1352H50Z', '#5d0f22', `${RIEN} opacity=".4" transform="translate(8 9)"`)) + F('M44 1108H1006V1346H44Z', nb ? '#dddddd' : '#6a3fa0') + F('M56 1330V1104Q290 1084 525 1108Q760 1084 994 1104V1330Q760 1314 525 1336Q290 1314 56 1330Z', c('creme')) + D('M525 1108V1336', 4);
    REGISTRE.forEach(([v, l], i) => { const p = Math.floor(i / 6), q = i % 6, x = 84 + p * 470 + (q % 2) * 226, y = 1150 + Math.floor(q / 2) * 68, k = FLECHES.findIndex(f => ligne(f)[1] === l); s += K.t(x + 122, y + 3, dit(v), 38, { w: 700, a: 'end' }) + pastille(K, x + 162, y, l, 28, { z: 42, dy: 2 }); if (k >= 0) s += K.corr(K.ro(x + 162, y, 29, 'none', K.o(8, '', K.ROUGE))); });
    // ── Les cases. ──
    s += K.cases(1378, { cote: 104, jeu: 31, x: 470, z: 78, rx: 12, marque: 0, dessin: (x, y, q, i) => K.r(x, y, q, q, '#fff', 12, K.o(5)) + pastille(K, x + 2, y + 2, i + 1, 25, { f: c('or'), z: 38, dy: 2 }) });
    s += Fq(-40, 1500, 1130, 130, nb ? '#ffffff' : '#a51d3b', 0, '#ffffff', 0) + signes(K, 898, 1420, 39, (p) => cocarde(p));
    return s + K.pied({ z: 20, w: 700, f: nb ? '#111' : c('creme') });
    function cocarde(p) { return K.p('M-9 6L-13 34L-2 26L4 36L9 6Z', p ? (nb ? '#444' : c('or')) : (nb ? '#fff' : c('nappe')), K.o(3)) + K.ro(0, 0, 15, p ? (nb ? '#444' : c('or')) : (nb ? '#fff' : c('nappe')), K.o(3.4)) + K.ro(0, 0, 6, '#ffffff', K.o(2.4)); }
    /** La flèche d'une pesée à la suivante, sous son étiquette. */
    function fleche(x, y) { return K.p(`M${x - 66} ${y}H${x + 54}`, 'none', K.o(9)) + K.p(`M${x + 42} ${y - 17}L${x + 74} ${y}L${x + 42} ${y + 17}Z`, E, K.o(4)); }
    /** Une courge posée en (x, y), d'autant plus grosse qu'elle est lourde ; en août, on y a goûté. */
    function courge(x, y, m, r, goutee) { const f = [c('orange'), c('vert'), c('rouge')][r], w = 46 + m * .56, h = [m * .66 + 40, m * .7 + 38, m * .5 + 42][r], cy = y - h * .82, L = [[-.62, .5, .92], [.62, .5, .92], [-.32, .46, .98], [.32, .46, .98], [0, .42, 1]].map(([a, b, k]) => [x + a * w, cy, w * b, h * .82 * k]), id = `c${r}${goutee ? 'g' : m}`; let g = '';
      g += F(`M${x - 8} ${cy - h * .62}C${x - 6} ${cy - h * .95} ${x - 14} ${cy - h * 1.06} ${x - 24} ${cy - h * 1.12}L${x - 4} ${cy - h * 1.22}C${x + 10} ${cy - h * 1.08} ${x + 10} ${cy - h * .85} ${x + 12} ${cy - h * .62}Z`, c('feuille'));
      g += L.map(q => Fv(...q, f)).join('') + C(K.p(`M${x - w * .86} ${cy - h * .3}Q${x - w * .78} ${cy - h * .56} ${x - w * .6} ${cy - h * .62}`, 'none', K.o(6, 'opacity=".55"', '#ffffff')));
      // La morsure : on retire trois ronds, la chair reste au bord.
      if (goutee) { const B = [[x + w * .5, cy - h * .86], [x + w * .86, cy - h * .62]], ronds = (k, q) => B.map(([a, b], n) => K.ro(a, b, (n === 1 ? 25 : 21) + k, q, RIEN)).join(''), masque = K.def('mord' + id, d => `<mask id="${d}" maskUnits="userSpaceOnUse" x="${x - 160}" y="${cy - 160}" width="320" height="320"><rect x="${x - 160}" y="${cy - 160}" width="320" height="320" fill="#fff"/>${ronds(0, '#000')}</mask>`);
        g = `<g mask="url(#${masque})">${g + K.dans('peau' + id, L.map(q => `<ellipse cx="${q[0]}" cy="${q[1]}" rx="${q[2] + 2}" ry="${q[3] + 2}"/>`).join(''), ronds(16, E) + ronds(12.5, c('chair')) + ronds(4.4, E))}</g>`; }
      return g + Fq(x - 65, cy - 24 + h * .12, 130, 58, c('creme'), 10, '#ffffff', 4) + K.t(x, cy + 7 + h * .12, m + '\u00a0kg', 41, { w: 700 }); }
    /** Maître Limace, notaire : huit-de-forme, lorgnon, serviette au cou et miettes au menton. (x, y) : le sol. */
    function notaire(x, y) { const V = c('lilas'), V2 = nb ? '#dddddd' : '#9a7fd6'; let g = '';
      g += F(`M${x - 150} ${y + 14}C${x - 168} ${y - 14} ${x - 110} ${y - 22} ${x - 92} ${y - 50}C${x - 76} ${y - 90} ${x - 96} ${y - 130} ${x - 92} ${y - 180}C${x - 88} ${y - 250} ${x + 74} ${y - 256} ${x + 82} ${y - 176}C${x + 88} ${y - 110} ${x + 92} ${y - 70} ${x + 130} ${y - 46}C${x + 160} ${y - 30} ${x + 186} ${y - 12} ${x + 168} ${y + 14}Z`, V) + F(`M${x - 150} ${y + 14}q10 -18 26 -8q12 -16 30 -4q14 -14 30 -2q14 -12 30 0q14 -12 30 0q14 -12 30 0q14 -12 30 0q14 -14 30 2q14 -12 28 4q14 -8 24 8Z`, V2);
      // La queue-de-pie et la serviette.
      g += F(`M${x - 88} ${y - 118}C${x - 84} ${y - 70} ${x - 92} ${y - 40} ${x - 112} ${y - 22}Q${x + 10} ${y + 6} ${x + 122} ${y - 24}C${x + 88} ${y - 60} ${x + 84} ${y - 90} ${x + 82} ${y - 118}Q${x} ${y - 92} ${x - 88} ${y - 118}Z`, nb ? '#cccccc' : '#2f2350') + F(`M${x - 60} ${y - 122}Q${x - 6} ${y - 98} ${x + 54} ${y - 122}L${x - 2} ${y - 26}Z`, '#ffffff') + C(K.ov(x - 10, y - 76, 8, 6, c('orange'), RIEN) + K.ov(x + 12, y - 92, 6, 5, c('orange'), RIEN)) + F(`M${x - 4} ${y - 112}L${x - 40} ${y - 130}V${y - 92}ZM${x - 4} ${y - 112}L${x + 32} ${y - 130}V${y - 92}Z`, c('nappe')) + Fr(x - 4, y - 112, 9, c('nappe'));
      // Les yeux au bout de leurs cornes, le lorgnon, la bouche pleine.
      g += [-1, 1].map(q => Tb(`M${x - 6 + q * 34} ${y - 214}Q${x - 6 + q * 46} ${y - 240} ${x - 6 + q * 82} ${y - 262}`, 16, V)).join('') + oeil(x - 92, y - 272, 27, -.7, .5) + oeil(x + 80, y - 272, 27, -.7, .5) + K.ro(x + 80, y - 272, 34, 'none', K.o(5, '', nb ? '#111' : '#b57a12')) + D(`M${x + 108} ${y - 254}Q${x + 122} ${y - 190} ${x + 78} ${y - 104}`, 3.4, '#b57a12', '#111111');
      g += F(`M${x - 48} ${y - 178}Q${x - 6} ${y - 158} ${x + 38} ${y - 180}Q${x + 34} ${y - 138} ${x - 4} ${y - 138}T${x - 48} ${y - 178}Z`, nb ? '#555555' : '#5b1a4a', '#555555') + C(K.p(`M${x - 28} ${y - 152}Q${x - 4} ${y - 166} ${x + 22} ${y - 152}Q${x - 2} ${y - 134} ${x - 28} ${y - 152}Z`, '#f58ba4', RIEN)) + [[-62, -152], [50, -154], [58, -138]].map(([a, b]) => Fr(x + a, y + b, 5, c('orange'), '#ffffff', 2.4)).join('') + C([-1, 1].map(q => K.ov(x - 6 + q * 62, y - 186, 14, 9, '#e58fc4', `${RIEN} opacity=".7"`)).join(''));
      // Le chapeau, entre les deux cornes ; il porte le numéro.
      g += F(`M${x - 50} ${y - 232}L${x - 44} ${y - 330}Q${x - 4} ${y - 342} ${x + 34} ${y - 330}L${x + 40} ${y - 232}Q${x - 4} ${y - 218} ${x - 50} ${y - 232}Z`, nb ? '#ffffff' : '#2f2350') + F(`M${x - 74} ${y - 236}Q${x - 6} ${y - 208} ${x + 64} ${y - 236}Q${x - 6} ${y - 186} ${x - 74} ${y - 236}Z`, nb ? '#cccccc' : '#2f2350') + K.t(x - 5, y - 280, K.n, 44, { F: T, f: nb ? '#111' : c('or') });
      return g; } },
  etapes: ['On divise l’écart par la masse de départ. 1 : 10 kg sur 40 kg, c’est un quart, donc +25 % (S). 2 : 10 kg sur 50 kg, un cinquième, donc −20 % (T). 3 : 20 kg sur 20 kg, c’est toute la masse de départ, donc +100 % (U). 4 : 20 kg sur 40 kg, la moitié, donc −50 % (D). 5 : 10 kg sur 50 kg, donc +20 % (I). 6 : 15 kg sur 60 kg, un quart, donc −25 % (O).', 'Même écart, départ différent : le pourcentage change. Le mot est STUDIO.'] };

// LA BONNE CLÉ — cinq cachots, trois clés à chacun : −2, 3 et 5. On ne résout pas, on TESTE : la clé ouvre si l'égalité est vraie quand x vaut son nombre.
// Les équations ont des x des deux côtés, ou un x² : rien à défaire, il faut remplacer. Le piège est −2 : (−2)² = 4, et 4 × (−2) + 6 = −2.
// Unicité : verifier() remplace x dans l'équation DESSINÉE, membre par membre, pour les trois clés, et exige qu'une seule convienne. Les 243 trousseaux possibles ont été passés au dictionnaire : aucun autre mot.
import { RIEN, boucle, crayon, dit, doux, ex, exige, nombre, pastille, rect, signes, suite, titre, vraie } from '../outils-7-08.mjs';
const CLES = ['−2', '3', '5'], PORTES = [['x² = 4x + 5', 'SLI'], ['4x + 6 = x', 'NRX'], ['2x − 1 = x + 2', 'CDR'], ['x² + x = 2', 'ETO'], ['7 − x = 3x − 5', 'LXZ']];
const ouvre = ([e]) => { const L = CLES.map((k, i) => i).filter(i => vraie(e, CLES[i])); exige(L.length === 1, `${e} : ${L.length} clés`); return L[0]; };
export default { nom: 'La bonne clé', reponse: 'INDEX', dur: 1, maths: ['tester une égalité : ce nombre est-il solution de l’équation ?'], mecanisme: 'trois clés par porte, une seule tourne', monde: 'le couloir d’un cachot, cinq portes, des yeux aux guichets et un geôlier blaireau endormi', source: '4e, chapitre 8',
  police: 'overpass', polices: ['almendra'], C: { encre: '#241430', mur: '#6d4a7d', mur2: '#7d5a8e', sol: '#432a52', porte: '#2f8f8a', porte2: '#257370', fer: '#39324a', or: '#ffc23d', or2: '#e69a1c', creme: '#fff6df', gris: '#8d8797', bleu: '#3f5fa8', corr: '#d0103a' },
  NB: { mur: '#ffffff', mur2: '#ffffff', sol: '#ffffff', porte: '#ffffff', porte2: '#e2e2e2', fer: '#bbbbbb', or: '#ffffff', or2: '#dddddd', creme: '#ffffff', gris: '#cccccc', bleu: '#dddddd' },
  consigne: 'Une clé ouvre si l’égalité est vraie quand <i style="margin-right:.08em">x</i> vaut le nombre de la clé. À chaque porte, teste les clés et écris la lettre de la bonne.',
  pouce: 'Remplace x par −2 des deux côtés : trouves-tu deux fois le même nombre ?',
  verifier: () => PORTES.map(p => p[1][ouvre(p)]).join(''),
  marque: (K, i) => pastille(K, 0, 0, i + 1, 27, { f: K.c('or'), w: 900, z: 40, dy: 3 }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, cr = crayon(K, 4), { A, F, Fr, Fv, Fq, T, D, O, C } = cr, CL = nb ? '#111' : c('creme');
    let s = K.fond(c('mur'));
    s += C(suite(17, r => suite(8, k => (k * 7 + r * 5) % 4 ? '' : K.r(-40 + k * 156 + (r % 2 ? 78 : 0), 14 + r * 78, 146, 68, c('mur2'), 10, RIEN)).join('')).join(''));
    // ── Une clé géante pour enseigne : le numéro dans l'anneau, la difficulté sur les dents. ──
    s += F('M760 150H800V196H760ZM822 150H862V214H822ZM884 150H924V196H884Z', c('or2'));
    s += [0, 1, 2].map(i => K.ro([780, 842, 904][i], [176, 186, 176][i], 11, i < K.dur ? (nb ? '#444' : '#b3202c') : '#ffffff', K.o(3.4))).join('');
    s += F(rect(200, 60, 784, 92, 20), c('or'), '#ffffff', 5) + Fr(150, 106, 86, c('or'), '#ffffff', 5) + Fr(150, 106, 56, c('creme'), '#ffffff', 5) + C(K.p('M88 74A70 70 0 0 1 128 42M250 74H960', 'none', K.o(7, 'opacity=".7"', '#fff3c4'))) + K.t(150, 110, K.n, 64, { w: 900 });
    s += K.t(596, 108, 'La bonne clé', 100, { F: 'almendra', w: 700 });
    s += K.consigne(66, 240, 918, 180, { z: 44, w: 600, lh: 1.2, f: CL });
    // ── Le sol, puis les portes. ──
    s += A('M-40 1238H1090V1640H-40Z', c('sol')) + D('M-40 1238H1090', 5);
    s += Fq(-40, 830, 1130, 14, c('or2'), 0, '#dddddd') + C(K.r(-40, 844, 1130, 12, '#241430', 0, `${RIEN} opacity=".2"`));
    const P = [[207, 448], [525, 448], [843, 448], [207, 854], [525, 854]];
    s += PORTES.map((p, i) => porte(p, i, ...P[i])).join('') + geolier(850, 1240);
    s += K.cases(1342, { cote: 118, jeu: 54, rx: 12, marque: 34, z: 90, dessin: (x, y, k) => K.r(x, y, k, k, '#ffffff', 12, K.o(4.5, '', nb ? '#111' : c('or2'))) });
    return s + K.pied({ w: 600, z: 21, f: CL });
    /** Une porte de cachot : le guichet et ses yeux, l'équation, les trois clés pendues. (x, y) : le milieu du haut. */
    function porte([e, L], i, x, y) { const l = 290, h = 384, ok = ouvre([e]); let g = F(`M${x - l / 2 - 10} ${y + h}V${y + 70}Q${x - l / 2 - 10} ${y - 8} ${x} ${y - 8}Q${x + l / 2 + 10} ${y - 8} ${x + l / 2 + 10} ${y + 70}V${y + h}Z`, c('fer'));
      const d = `M${x - l / 2 + 6} ${y + h}V${y + 74}Q${x - l / 2 + 6} ${y + 8} ${x} ${y + 8}Q${x + l / 2 - 6} ${y + 8} ${x + l / 2 - 6} ${y + 74}V${y + h}Z`; g += F(d, c('porte')) + C(K.dans('po' + i, `<path d="${d}"/>`, suite(3, k => K.r(x - 139 + k * 93 + (k ? 0 : 0), y, 46, h, c('porte2'), 0, RIEN)).join('')) + K.p(d, 'none', K.o(4)));
      // Le guichet.
      g += Fq(x - 60, y + 26, 120, 58, nb ? '#ffffff' : '#241430', 10, '#ffffff', 4.5) + yeux(i, x, y + 55) + K.p(`M${x - 42} ${y + 27}V${y + 84}M${x} ${y + 27}V${y + 84}M${x + 42} ${y + 27}V${y + 84}`, 'none', K.o(6, '', nb ? '#111' : '#8f879c'));
      g += pastille(K, x - 108, y + 62, i + 1, 29, { f: c('or'), w: 900, z: 42, dy: 3 });
      // L'équation, sur sa plaque.
      g += Fq(x - 139, y + 104, 278, 72, c('creme'), 10) + ex(K, x, y + 144, e, e.length > 13 ? 38 : 43, { w: 800 });
      // La barre et ses trois clés.
      g += Fq(x - 134, y + 192, 268, 12, c('fer'), 6, '#bbbbbb', 3.4);
      CLES.forEach((k, j) => { const X = x + (j - 1) * 91; g += D(`M${X} ${y + 200}V${y + 214}`, 5) + F(`M${X - 9} ${y + 280}H${X + 9}V${y + 322}H${X - 9}ZM${X + 9} ${y + 291}h13v14h-13Z`, c('or')) + Fr(X, y + 250, 38, c('or')) + Fr(X, y + 250, 29, c('creme'), '#ffffff', 3) + K.t(X, y + 253, k, 40, { w: 900 }) + Fr(X, y + 344, 29, '#ffffff') + K.t(X, y + 347, L[j], 44, { w: 900 }) + (j === ok ? K.corr(K.ro(X, y + 344, 36, 'none', K.o(13, '', '#ffffff')) + K.ro(X, y + 344, 36, 'none', K.o(8, '', nb ? '#555' : K.ROUGE)) + K.ro(X, y + 250, 42, 'none', K.o(7, '', nb ? '#555' : K.ROUGE))) : ''); });
      return g; }
    /** Ce qu'on voit d'un prisonnier : ses yeux. */
    function yeux(i, x, y) { const o = (dx, dy, r, u, v, f = '#ffffff') => K.ro(x + dx, y + dy, r, nb ? '#fff' : f, K.o(2.6)) + K.ro(x + dx + u * r * .4, y + dy + v * r * .4, r * .5, '#1c1024', RIEN);
      return [() => o(-15, 0, 15, 1, 0) + o(16, 0, 15, 1, 0), () => K.p(`M${x - 40} ${y}Q${x - 22} ${y - 18} ${x - 4} ${y + 4}Q${x - 24} ${y + 14} ${x - 40} ${y}ZM${x + 40} ${y}Q${x + 22} ${y - 18} ${x + 4} ${y + 4}Q${x + 24} ${y + 14} ${x + 40} ${y}Z`, nb ? '#fff' : '#ffe15a', K.o(2.6)) + K.ov(x - 21, y - 1, 3.6, 9, '#1c1024', RIEN) + K.ov(x + 21, y - 1, 3.6, 9, '#1c1024', RIEN), () => o(2, 0, 23, -.6, .3, '#d9f7c5'), () => o(-18, 4, 13, 0, 1) + o(14, -6, 19, 0, 1), () => K.p(`M${x - 34} ${y + 4}q13 -14 26 0M${x + 8} ${y + 4}q13 -14 26 0`, 'none', K.o(5, '', nb ? '#111' : '#fff6df'))][i](); }
    /** Le geôlier : un blaireau, une casquette, une chaise, un trousseau, et un petit somme de huit heures. Les pieds en y. */
    function geolier(x, y) { const u = c('bleu'), g1 = c('gris'), W = '#ffffff', N = nb ? '#444444' : '#2c2536'; let g = C(K.ov(x, y + 6, 150, 16, '#241430', `${RIEN} opacity=".5"`));
      g += F(`M${x - 92} ${y - 120}H${x + 92}V${y - 96}H${x - 92}Z`, c('or2')) + T(`M${x - 78} ${y - 96}L${x - 92} ${y - 4}M${x + 78} ${y - 96}L${x + 92} ${y - 4}`, 12, c('or2'));
      g += T(`M${x - 34} ${y - 112}C${x - 52} ${y - 70} ${x - 50} ${y - 40} ${x - 50} ${y - 16}M${x + 34} ${y - 112}C${x + 52} ${y - 70} ${x + 50} ${y - 40} ${x + 50} ${y - 16}`, 34, u) + F(`M${x - 82} ${y}Q${x - 82} ${y - 30} ${x - 50} ${y - 30}Q${x - 28} ${y - 28} ${x - 28} ${y}ZM${x + 82} ${y}Q${x + 82} ${y - 30} ${x + 50} ${y - 30}Q${x + 28} ${y - 28} ${x + 28} ${y}Z`, N, '#999999');
      g += F(boucle([[x - 66, y - 230], [x, y - 250], [x + 66, y - 230], [x + 88, y - 150], [x + 60, y - 100], [x, y - 92], [x - 60, y - 100], [x - 88, y - 150]]), u) + D(`M${x} ${y - 214}V${y - 96}`, 3.4) + [-190, -160, -130].map(v => Fr(x + 13, y + v, 6, c('or'), '#ffffff', 2.8)).join('');
      g += T(`M${x + 62} ${y - 220}C${x + 112} ${y - 190} ${x + 104} ${y - 140} ${x + 40} ${y - 146}`, 30, u) + Fr(x + 28, y - 146, 17, N, '#999999');
      // Le trousseau, au bout du bras qui pend.
      g += T(`M${x - 62} ${y - 220}C${x - 108} ${y - 190} ${x - 116} ${y - 150} ${x - 112} ${y - 104}`, 30, u) + K.ro(x - 112, y - 48, 32, 'none', K.o(15)) + K.ro(x - 112, y - 48, 32, 'none', K.o(7, '', c('or'))) + Fr(x - 112, y - 86, 17, N, '#999999');
      // La tête, penchée : blanche, deux bandes noires, et un filet de bave (de geôlier).
      g += K.g(x - 4, y - 284, Fr(-60, -46, 17, N, '#999999') + Fr(60, -46, 17, N, '#999999') + Fr(-60, -44, 8, W, '#ffffff', 2.6) + Fr(60, -44, 8, W, '#ffffff', 2.6) + F(boucle([[0, -66], [54, -54], [74, -6], [50, 40], [22, 66], [0, 72], [-22, 66], [-50, 40], [-74, -6], [-54, -54]]), W, '#ffffff') + A('M-52 -54Q-26 -60 -16 -44Q-12 0 -8 44Q-24 46 -40 26Q-66 0 -52 -54ZM52 -54Q26 -60 16 -44Q12 0 8 44Q24 46 40 26Q66 0 52 -54Z', '#2c2536', '#d8d8d8') + K.p('M-46 2Q-33 13 -21 2M21 2Q33 13 46 2', 'none', K.o(5, '', nb ? '#111' : '#fff6df')) + Fv(0, 48, 17, 12, N, '#444444') + D('M0 60V66M-14 70Q0 60 14 70', 3.4)
        + F('M-66 -38C-72 -78 -40 -100 0 -100C40 -100 72 -78 66 -38Q0 -62 -66 -38Z', u) + F('M-70 -34Q0 -66 70 -34Q0 -14 -70 -34Z', N, '#999999') + Fr(0, -74, 11, c('or'), '#ffffff', 3), 1, -9);
      g += K.decor(K.t(x + 92, y - 322, 'z', 44, { F: 'almendra', w: 700, f: CL }) + K.t(x + 116, y - 356, 'z', 58, { F: 'almendra', w: 700, f: CL }));
      return g; } },
  etapes: ['On remplace <i>x</i> par le nombre de la clé, à gauche et à droite.', 'Porte 1, clé 5 : 5² = 25 et 4 × 5 + 5 = 25 (I). Porte 2, clé −2 : 4 × (−2) + 6 = −2 (N). Porte 3, clé 3 : 2 × 3 − 1 = 5 et 3 + 2 = 5 (D).', 'Porte 4, clé −2 : (−2)² + (−2) = 4 − 2 = 2 (E). Porte 5, clé 3 : 7 − 3 = 4 et 3 × 3 − 5 = 4 (X). Le mot : INDEX.'] };

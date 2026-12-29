// POUR CENT, SUR CENT — six cadres de ruche, chacun de cent alvéoles carrées ; on dit quel pourcentage est plein de miel. Une alvéole, c'est 1 %.
// Tout est malin : un quart, un damier, un contour, un cadre presque plein (compter les dix vides). Les pièges ont leur lettre au tableau : compter les vides (63, 10), compter deux fois les coins du contour (40) ou le croisement (20), lire 5 % pour cinq rangées.
// Unicité : verifier() compte les alvéoles DESSINÉES et lit le tableau. Ces erreurs, seules ou mêlées, n'écrivent aucun mot qu'un élève connaisse (essayées au dictionnaire).
import { RIEN, crayon, enPourcent, exige, seul, suite, titre } from '../outils-6-09.mjs';
// Un cadre : l'alvéole (ligne, colonne) est-elle pleine ?
const CADRES = [(l, c) => l < 5 && c < 5, (l, c) => l > 6 || (l === 6 && c < 7), (l, c) => (l + c) % 2 === 0, (l, c) => l !== c, (l, c) => l === 0 || l === 9 || c === 0 || c === 9, (l, c) => l === 4 || c === 6];
const TABLEAU = [[5, 'L'], [10, 'N'], [19, 'U'], [20, 'I'], [25, 'B'], [36, 'A'], [37, 'U'], [40, 'O'], [50, 'R'], [63, 'S'], [75, 'T'], [90, 'E']];
const cases = suite(100, i => [i / 10 | 0, i % 10]), taux = (f) => enPourcent(cases.filter(([l, c]) => f(l, c)).length, cases.length);
export default { nom: 'Pour cent, sur cent', reponse: 'BUREAU', dur: 1, maths: ['lire un pourcentage sur une grille de cent'], mecanisme: 'compter malin sur des cadres de cent', monde: 'une ruche moderne tout en verre, alvéoles carrées et abeilles pressées', source: '6e, chapitre 9',
  police: 'sora', polices: ['unbounded'], C: { encre: '#1b1a24', ciel: '#dfe3f6', miel: '#ffb71c', miel2: '#ffd772', blanc: '#ffffff', lilas: '#b9bfe6', corail: '#ff6f59', corr: '#0a7a4b' }, NB: { ciel: '#ffffff', miel: '#a9a9a9', miel2: '#ffffff', lilas: '#eeeeee', corail: '#ffffff' },
  consigne: 'Chaque cadre a 100 alvéoles. Écris quel pourcentage est plein de miel, puis la lettre qui va avec.', pouce: 'Une alvéole sur cent, c’est 1 %. Faut-il vraiment les compter une par une ?',
  verifier: () => { exige(new Set(TABLEAU.map(t => t[0])).size === TABLEAU.length, 'un nombre deux fois'); return CADRES.map(f => seul(TABLEAU, t => t[0] === taux(f), 'la lettre')[1]).join(''); },
  marque: (K, i) => K.t(0, 0, i + 1, 36, { w: 700, f: K.nb ? '#111' : '#ffb71c' }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, U = 'unbounded', { A, F, Fr, Fq, T, D, C } = crayon(K, 4), n1 = K.n1;
    // ── Le ciel du quartier d'affaires : des tours pâles, un soleil, des nuages carrés. ──
    let s = K.fond(c('ciel')) + C(K.ro(210, 1010, 330, '#eef0fb', RIEN) + [[-20, 700, 130], [120, 820, 110], [240, 640, 130], [1000, 420, 120]].map(([x, y, w], i) => K.r(x, y, w, 800, '#cdd3ef', 0, RIEN) + suite(24, k => K.r(x + 14 + (k % 3) * (w - 20) / 3, y + 20 + (k / 3 | 0) * 48, (w - 50) / 3, 26, i % 2 ? '#dde1f5' : '#d8dcf3', 3, RIEN)).join('')).join(''));
    // ── La tour : le toit planté, trois étages de deux bureaux. ──
    const G = 25.4, P = 10 * G, XC = (i) => 432 + (i % 2) * 290, YC = (i) => 236 + (i / 2 | 0) * 366;
    s += Fq(398, 196, 602, 1130, c('blanc'), 0, '#ffffff', 5) + Fq(384, 180, 630, 24, E, 0, '#ffffff', 5) + Fq(1000, 214, 60, 1112, c('lilas'), 0, '#eeeeee', 5);
    s += CADRES.map((f, i) => { const x = XC(i), y = YC(i), k = taux(f); let g = Fq(x - 9, y - 9, P + 18, P + 18, E, 6, '#ffffff', 4);
      g += cases.map(([l, co]) => K.r(x + co * G, y + l * G, G, G, f(l, co) ? c('miel') : '#ffffff', 0, K.o(1.7, '', nb ? '#444' : '#1b1a24'))).join('') + D(`M${n1(x + P / 2)} ${y}V${n1(y + P)}M${x} ${n1(y + P / 2)}H${n1(x + P)}`, 4);
      // Sous chaque cadre : son numéro, et la place du pourcentage.
      g += Fr(x + 24, y + 306, 28, E, '#111111') + K.t(x + 24, y + 307, i + 1, 36, { w: 700, f: '#ffffff' }) + Fq(x + 68, y + 272, 126, 66, '#ffffff', 10) + K.t(x + 222, y + 307, '%', 44, { w: 700 }) + K.corr(K.t(x + 131, y + 307, k, 46, { w: 700, f: K.ROUGE }));
      return g; }).join('') + D('M398 583H1000M398 949H1000', 4);
    // Le toit : deux bacs de fleurs, une parabole, une employée qui arrive en retard.
    s += [600, 690].map(x => Fq(x, 152, 74, 28, c('corail')) + D(`M${x + 14} 152v-10M${x + 37} 152v-14M${x + 60} 152v-10`, 4) + Fr(x + 14, 139, 8, c('miel2')) + Fr(x + 37, 134, 10, '#ffffff') + Fr(x + 60, 139, 8, c('miel2'))).join('');
    s += K.g(936, 112, abeille(K, 1), .52, -8) + D('M884 160q-20 8 -40 0t-40 4', 3, E, '#111111', 'stroke-dasharray="1 11"');
    // ── Le titre, la consigne. ──
    s += titre(K, 66, 82, 'Pour cent, sur cent', 65, { F: U, w: 800, a: 'start', f: c('encre') });
    s += K.r(66, 130, 292, 16, nb ? '#111' : c('miel'), 0, RIEN) + K.consigne(66, 168, 316, 470, { z: 42, w: 600, lh: 1.16, v: 'top', ls: -.6 });
    // ── L'organigramme : un pourcentage, une lettre. ──
    s += Fq(66, 634, 320, 402, '#ffffff', 10, '#ffffff', 5) + D('M226 634V1036' + suite(5, i => `M66 ${701 + i * 67}H386`).join(''), 3.4);
    s += TABLEAU.map(([v, l], i) => { const x = 66 + (i / 6 | 0) * 160, y = 667.5 + (i % 6) * 67; return K.t(x + 98, y + 2, `${v}\u202f%`, 36, { w: 600, a: 'end', ls: -1 }) + K.r(x + 106, y - 23, 46, 46, c('miel2'), 10, K.o(3)) + K.t(x + 129, y + 2, l, 38, { w: 800 }); }).join('');
    // ── La directrice, sa tablette, sa cravate. ──
    s += K.g(212, 1214, abeille(K, 0), 1.16);
    // ── Le trottoir, les cases. ──
    s += A('M-40 1326H1090V1640H-40Z', nb ? '#fff' : '#1b1a24') + D('M-40 1326H1090', 5) + C(K.r(-40, 1326, 1130, 12, '#ffb71c', 0, RIEN));
    s += K.t(70, 1398, K.n, 58, { F: U, w: 800, a: 'start', f: nb ? '#111' : c('miel') }) + K.points(86, 1458, { pas: 40, signe: (x, y, p) => K.r(x - 15, y - 15, 30, 30, p ? (nb ? '#111' : c('miel')) : nb ? '#fff' : E, 3, K.o(3.4, '', nb ? '#111' : c('miel'))) });
    s += K.cases(1384, { x: 608, cote: 104, jeu: 23, z: 76, F: U, marque: 24, dessin: (x, y, k, i) => K.r(x, y, k, k, '#ffffff', 6, K.o(5, '', nb ? '#111' : c('miel'))) });
    return s + K.pied({ z: 19, w: 600, f: nb ? '#111' : '#ffffff' }); },
  etapes: ['Pour cent veut dire « sur cent » : 25 alvéoles pleines sur 100, c’est 25 %. Cadre 1 : 5 × 5 = 25, B.', 'Cadre 2 : 3 rangées et 7, soit 37, U. Cadre 3 : une sur deux, 50, R. Cadre 4 : 10 vides, donc 100 − 10 = 90, E.', 'Cadre 5 : 10 + 10 + 8 + 8 = 36, A (les coins ne comptent qu’une fois). Cadre 6 : 10 + 9 = 19, U.', 'Ces abeilles-là vont au BUREAU.'] };
/** Une abeille de bureau, haute de 200, le ventre en (0, 0). q : 0, la directrice et sa tablette ; 1, l'employée en vol, sa mallette. */
function abeille(K, q) { const nb = K.nb, E = K.encre, { F, Fr, Fv, D, T, oeil } = crayon(K, 4), M = nb ? '#ffffff' : '#ffb71c', N = nb ? '#444444' : '#1b1a24';
  let s = [-1, 1].map(g => K.g(0, 0, F('M20 -34C60 -92 132 -104 140 -66C146 -32 90 -10 30 -14Z', nb ? '#ffffff' : '#ffffff') + F('M26 -12C70 -22 112 -4 104 20C94 40 52 24 24 6Z', '#ffffff') + D('M36 -30Q80 -62 116 -64M36 -6Q64 2 86 8', 2.6, '#9aa1c9', '#999999'), 1, 0, g)).join('');
  // Le ventre rayé, la tête, les antennes.
  s += K.dans('ventre' + q, '<path d="M-46 -30C-50 20 -34 62 0 84C34 62 50 20 46 -30Z"/>', K.r(-60, -40, 120, 130, M, 0, RIEN) + [4, 40].map(y => K.r(-60, y, 120, 20, N, 0, RIEN)).join('')) + D('M-46 -30C-50 20 -34 62 0 84C34 62 50 20 46 -30', 4);
  s += D('M-16 -104C-22 -128 -36 -136 -48 -132M16 -104C22 -128 36 -136 48 -132', 4) + Fr(-49, -131, 7, M) + Fr(49, -131, 7, M) + Fv(0, -66, 52, 46, M);
  s += oeil(-19, -70, 15, .3, .3) + oeil(19, -70, 15, .3, .3) + (q ? D('M-8 -42Q0 -34 8 -42', 3.4) : D('M-12 -42Q2 -32 16 -44', 3.4) + K.r(-39, -88, 36, 34, 'none', 8, K.o(4)) + K.r(3, -88, 36, 34, 'none', 8, K.o(4)) + D('M-3 -74H3', 4)) + (nb ? '' : K.ro(-38, -48, 6, '#ff6f59', 'stroke="none" opacity=".5"') + K.ro(38, -48, 6, '#ff6f59', 'stroke="none" opacity=".5"'));
  s += F('M-18 -26L0 -14L18 -26L12 -32H-12Z', '#ffffff') + F('M-7 -18H7L4 -8L12 24L0 36L-12 24L-4 -8Z', nb ? '#ffffff' : '#ff6f59', '#dddddd', 3.4);
  return s + (q ? T('M42 -8Q66 6 66 24', 7, N) + F('M36 26H98V70H36ZM54 26V14H80V26', nb ? '#ffffff' : '#b9bfe6', '#dddddd') + D('M36 44H98', 3) : T('M44 -8Q72 4 84 -14', 7, N) + K.g(100, 0, K.r(-26, -44, 52, 70, '#ffffff', 6, K.o(4)) + D('M-14 -26H14M-14 -10H14M-14 6H4', 3.4), 1, 12) + T('M-44 -8Q-74 6 -70 34', 7, N)); }

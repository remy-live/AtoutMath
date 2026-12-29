// LE FAUSSAIRE — cinq paires de toiles. Dans chacune, un triangle rectangle et un presque rectangle : l'angle de la copie vaut entre 88,9° et 91,5°, l'œil ne voit rien. On compare les carrés.
// Un seul test par paire suffit : si la première toile est fausse, l'autre est vraie. Les pièges : « 170, c'est presque 169 » ; mettre au carré la mauvaise longueur ; oublier les carrés.
// Unicité : chaque triangle est tracé d'après ses trois longueurs ; verifier() les relit sur le dessin, refait le test en entiers et exige un seul triangle rectangle par paire. Les 32 suites d'originaux et de copies ont été passées au dictionnaire : aucun autre mot.
import { RIEN, aLEchelle, boucle, cerne, chemin, crayon, deTrois, dehors, doux, exige, mesure, oval, pastille, seul, signes, suite, test, titre } from '../outils-7-13.mjs';
/** Une toile : trois longueurs (les deux courtes, puis la longue), sa lettre, la direction du premier côté, le retournement, l'inclinaison du cadre. */
const PAIRES = [
  [{ L: [6, 8, 10], l: 'T', t: 24, s: 1, a: -3 }, { L: [7, 11, 13], l: 'L', t: 18, s: 1, a: 2 }],
  [{ L: [5, 11, 12], l: 'G', t: 112, s: -1, a: 3 }, { L: [5, 12, 13], l: 'E', t: 108, s: -1, a: -2 }],
  [{ L: [9, 13, 16], l: 'H', t: 200, s: 1, a: 2 }, { L: [9, 12, 15], l: 'M', t: 205, s: 1, a: -4 }],
  [{ L: [8, 15, 17], l: 'P', t: 68, s: 1, a: -2 }, { L: [4, 7, 8], l: 'E', t: 63, s: 1, a: 3 }],
  [{ L: [8, 9, 12], l: 'B', t: -38, s: -1, a: -3 }, { L: [3, 4, 5], l: 'O', t: -34, s: -1, a: 2 }]];
const COTE = 120, trace = ({ L, t, s }) => { const k = COTE / L[2]; return deTrois(L, k, t, [0, 0], s); };
export default { nom: 'Le faussaire', reponse: 'TEMPO', dur: 1, maths: ['tester un triangle : réciproque et contraposée de Pythagore, sans se fier à l’œil'], mecanisme: 'l’original et sa copie presque rectangle', monde: 'l’atelier d’un furet faussaire, la nuit, dix toiles de guingois et une lampe jaune', source: '4e, chapitre 13',
  police: 'jost', polices: ['shrikhand', 'barlow-condensed'], C: { encre: '#2a1030', mur: '#8a2f5e', mur2: '#9c3b6b', lampe: '#ffc94a', sol: '#4b1d45', cadre: '#e2a13b', toile: '#fff8ea', creme: '#fff4dc', furet: '#c89a68', masque: '#8d6240', blouse: '#5fa8a0', corr: '#d3123f' },
  NB: { mur: '#ffffff', mur2: '#ffffff', lampe: '#ffffff', sol: '#ffffff', cadre: '#d6d6d6', toile: '#ffffff', creme: '#ffffff', furet: '#e4e4e4', masque: '#bbbbbb', blouse: '#dddddd' },
  consigne: 'Dans chaque paire, l’original est un vrai triangle rectangle ; la copie l’est… presque. Ton œil ne suffit pas : calcule, et écris la lettre de l’original.',
  pouce: 'Le carré du plus grand côté est-il égal, pile, à la somme des carrés des deux autres ?',
  verifier: () => PAIRES.map((p, i) => { p.forEach(o => { const [S, A, B] = trace(o), [a, b, c] = o.L, m = mesure(A, S, B); aLEchelle([[S, A, a], [S, B, b], [A, B, c]], 'toile ' + o.l); exige(Math.abs(m - 90) < 1.6 && (Math.abs(m - 90) < 1e-6) === test(o.L).droit, 'presque droit : ' + m); }); return seul(p, o => test(o.L).droit, 'paire ' + (i + 1)).l; }).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, SH = 'shrikhand', cr = crayon(K, 4.6), { F, Fr, Fv, Fq, C, D, T } = cr, CL = nb ? '#111' : c('creme');
    let s = K.fond(c('mur')) + C(suite(8, i => K.r(-30 + i * 150, -40, 75, 1340, c('mur2'), 0, RIEN)).join(''));
    // ── La lampe : son cône jaune tombe sur le titre. ──
    s += C(K.p('M880 60L300 420H1240Z', c('lampe'), `${RIEN} opacity=".18"`));
    s += D('M880 -40V26', 7) + F('M820 78C820 14 940 14 940 78Z', c('lampe')) + Fv(880, 80, 60, 10, '#fff3b8', '#ffffff');
    s += titre(K, 72, 122, 'Le faussaire', 108, { F: SH, a: 'start', f: c('lampe'), bord: E, be: 15, ombre: E, dx: 4, dy: 7 });
    s += Fr(896, 164, 50, c('creme'), '#ffffff', 5) + K.t(896, 166, K.n, 56, { w: 800, F: 'barlow-condensed' }) + signes(K, 836, 246, 58, (p) => F(oval(0, 0, 25, 19), p ? c('lampe') : nb ? '#ffffff' : c('mur'), p ? '#555555' : '#ffffff', 4) + [[-11, -5], [2, -10], [12, -1]].map(([x, y]) => K.ro(x, y, 3.6, p && nb ? '#ffffff' : E, RIEN)).join(''));
    s += K.consigne(66, 204, 730, 200, { z: 42, w: 600, lh: 1.15, f: CL, css: 'letter-spacing:-.4px' });
    // ── Les cinq paires, et le sol. ──
    s += F('M-40 1262H1090V1640H-40Z', c('sol')) + furet(790, 1262);
    const P = [[278, 536], [772, 536], [278, 822], [772, 822], [278, 1108]];
    s += PAIRES.map((p, i) => { const [x, y] = P[i]; return p.map((o, j) => toile(o, x + (j ? 109 : -109), y, i)).join('') + pastille(K, x, y - 104, i + 1, 29, { f: c('lampe'), z: 47, w: 800, dy: 1, F: 'barlow-condensed' }); }).join('');
    s += K.cases(1356, { cote: 108, jeu: 72, rx: 8, z: 82, x: 551, dessin: (x, y, q, i) => K.r(x - 10, y - 10, q + 20, q + 20, c('cadre'), 6, K.o(4.6)) + K.r(x, y, q, q, '#fff', 4, K.o(4.6)) + pastille(K, x - 34, y + 54, i + 1, 27, { f: c('lampe'), z: 44, w: 800, dy: 1, F: 'barlow-condensed' }) });
    return s + K.pied({ w: 500, z: 20, f: CL });
    /** Une toile et son cadre, de travers ; le triangle, ses trois longueurs, sa lettre sur le cartel. */
    function toile(o, x, y, i) { const [S, A, B] = trace(o), G = [0, 1].map(k => (S[k] + A[k] + B[k]) / 3), [a, b, h] = o.L, f = ['#ff7f5f', '#4fb0a5', '#8f7bd8', '#ffc94a', '#6aa9e0'][i], W = 206, H = 216, bon = test(o.L).droit, R = o.a * Math.PI / 180, p0 = [x - Math.sin(R) * (H / 2 - 2), y + Math.cos(R) * (H / 2 - 2)];
      const N = [[S, A, a], [S, B, b], [A, B, h]].map(([p, q, n]) => [n, ...dehors(p, q, G, 25 + (n > 9 ? 3 : 0))]), Xs = [S[0], A[0], B[0], ...N.flatMap(([n, u]) => [u - (n > 9 ? 19 : 10), u + (n > 9 ? 19 : 10)])], Ys = [S[1], A[1], B[1], ...N.flatMap(([, , v]) => [v - 17, v + 17])], m = (L) => (Math.min(...L) + Math.max(...L)) / 2;
      let g = Fq(-W / 2, -H / 2, W, H, c('cadre'), 6, '#d6d6d6', 5) + Fq(-W / 2 + 11, -H / 2 + 11, W - 22, H - 22, c('toile'), 2, '#ffffff', 3.6);
      g += K.g(-m(Xs), -14 - m(Ys), K.p(chemin([S, A, B]), nb ? '#e6e6e6' : f, K.o(4.6)) + N.map(([n, u, v]) => K.t(u, v + 2, n, 42, { F: 'barlow-condensed', w: 700 })).join(''));
      return D(`M${x - 30} ${y - H / 2 + 4}L${x} ${y - H / 2 - 18}L${x + 30} ${y - H / 2 + 4}`, 3.4) + K.g(x, y, g, 1, o.a) + pastille(K, ...p0, o.l, 29, { z: 48, w: 800, dy: 1, F: 'barlow-condensed' }) + (bon ? cerne(K, oval(...p0, 35), 8) : ''); }
    /** Le furet : blouse, béret, palette ; et ce masque-là, c'est le sien. */
    function furet(x, y) { const P = c('furet'), M = c('masque'), B = c('blouse'), W = nb ? '#ffffff' : '#fff3dd'; let g = '';
      g += C(K.ov(6, 4, 190, 14, '#1d0820', `${RIEN} opacity=".45"`)) + T('M44 -26C110 6 176 -14 178 -70C180 -104 156 -118 146 -98', 34, P, '#e4e4e4');
      g += [-1, 1].map(q => F(`M${q * 14} 0C${q * 10} -34 ${q * 66} -34 ${q * 70} 0Z`, M, '#bbbbbb') + D(`M${q * 34} -14V-3M${q * 50} -14V-3`, 3.4)).join('');
      g += F('M-62 -18C-74 -90 -52 -160 -34 -186H34C52 -160 74 -90 62 -18Q0 -2 -62 -18Z', B, '#dddddd') + D('M0 -168V-14', 3.4) + [-140, -104, -68].map(v => Fr(11, v, 5.5, W, '#ffffff', 3)).join('') + C([[-38, -60, 11, '#ffc94a'], [-26, -40, 7, '#ff7f5f'], [40, -92, 9, '#8f7bd8'], [34, -40, 12, '#ff7f5f'], [-42, -112, 7, '#fff4dc']].map(([a, b, r, f]) => K.ro(a, b, r, f, RIEN)).join(''));
      // La palette, au bout du bras droit ; le pinceau, levé, dans la patte gauche.
      g += T('M40 -154C96 -146 108 -112 92 -92', 28, B, '#dddddd') + K.g(116, -86, F('M-50 6C-54 -30 -8 -44 34 -34C74 -24 72 26 34 34C20 38 16 22 4 24C-14 28 -46 34 -50 6Z', '#f0cf95', '#ffffff') + [[-22, -8, '#ff7f5f'], [4, -20, '#ffc94a'], [32, -10, '#4fb0a5'], [36, 12, '#8f7bd8']].map(([a, b, f]) => Fr(a, b, 10, f, '#dddddd', 3)).join('')) + Fr(88, -84, 15, P, '#e4e4e4');
      g += T('M-40 -154C-104 -150 -124 -176 -122 -206', 28, B, '#dddddd') + K.g(-128, -226, D('M0 34V-34', 9, '#ffe2a6', '#ffffff') + K.p('M-5 34V-34M5 34V-34', 'none', K.o(3)) + F('M-9 -34H9V-50H-9Z', '#c6cbd8', '#dddddd', 3.6) + F('M-10 -50C-14 -74 4 -78 2 -96C16 -80 14 -62 10 -50Z', '#ff7f5f', '#999999', 3.6), 1, -14) + Fr(-124, -216, 16, P, '#e4e4e4');
      // La tête, le masque naturel, le béret.
      g += [-1, 1].map(q => Fr(q * 54, -268, 19, P, '#e4e4e4') + Fr(q * 54, -267, 9, '#ffb9ac', '#ffffff', 3)).join('');
      g += F(boucle([[0, -296], [46, -284], [70, -244], [52, -206], [22, -186], [0, -182], [-22, -186], [-52, -206], [-70, -244], [-46, -284]]), W);
      g += F('M-68 -248C-46 -270 -18 -264 0 -248C18 -264 46 -270 68 -248C64 -218 34 -212 18 -222C8 -230 -8 -230 -18 -222C-34 -212 -64 -218 -68 -248Z', M, '#cfcfcf', 3.6) + [-1, 1].map(q => K.ro(q * 32, -241, 13, '#ffffff', K.o(3)) + K.ro(q * 32 - 5, -240, 6.6, E, RIEN)).join('') + D('M-48 -262L-20 -254M20 -254L48 -262', 4.6);
      g += F('M-11 -218H11L0 -205Z', '#e8867c', '#777777', 3) + D('M0 -205V-200Q-10 -192 -20 -199M0 -200Q10 -192 20 -199', 3.6) + D('M-30 -208L-70 -214M-30 -202L-66 -194M30 -208L70 -214M30 -202L66 -194', 2.8);
      g += F('M-62 -274C-78 -316 -22 -330 18 -322C66 -316 78 -288 58 -272C24 -288 -28 -290 -62 -274Z', E, '#777777') + D('M8 -322L14 -338', 7);
      return K.g(x, y, g, .93); } },
  etapes: ['On compare le carré du plus grand côté à la somme des carrés des deux autres. Originaux : 6² + 8² = 100 = 10² (T) ; 5² + 12² = 169 = 13² (E) ; 9² + 12² = 225 = 15² (M) ; 8² + 15² = 289 = 17² (P) ; 3² + 4² = 25 = 5² (O).', 'Les copies ratent de peu : 7² + 11² = 170, mais 13² = 169 ; 4² + 7² = 65, mais 8² = 64. Presque égal, ce n’est pas égal. Le mot est TEMPO.'] };

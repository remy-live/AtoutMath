// LA LAMPE DU BUREAU — trois parallélogrammes articulés ; dans chacun, l'angle donné livre les autres. Les six mesures se lisent sur le grand rapporteur éclairé : une graduation, une lettre.
// Les pièges, tous sur le rapporteur : le complément à 90° au lieu de 180° (25°, 40°), l'angle droit « à l'œil » (90°), la différence des deux angles de la barre au lieu de leur somme (15°), un seul des deux pris (150°).
// Unicité : verifier() mesure les angles TRACÉS, contrôle que les nombres écrits disent vrai, calcule les six réponses avec ces seuls nombres, et exige une seule lettre à chaque graduation. Le rapporteur est exact : chaque lettre est au bout de sa graduation.
import { RIEN, angle, crayon, mesure, milieu, trace, vers } from '../outils-5-11.mjs';
// Un parallélogramme [A, B, C, D] : A, la direction et la longueur de [AB], l'angle en A (vers le haut si > 0), la longueur de [AD]. Les directions se comptent comme en maths.
const pg = (A, d, l, a, h) => { const B = vers(A, -d, l), D = vers(A, -(d + a), h); return [A, B, [B[0] + D[0] - A[0], B[1] + D[1] - A[1]], D]; };
const P1 = pg([88, 886], 0, 156, 65, 250), P2 = pg([384, 646], 20, 296, 130, 176), L3 = 246, P3 = pg([700, 508], -4, L3, -75, L3 * Math.sin(Math.PI / 6) / Math.sin(Math.PI / 4)), ECRIT = [65, 130, 30, 45];
// La rangée se lit d'un coup d'œil, dans les deux sens : MRQAEHUCLODV et VDOLCUHEAQRM ne disent rien (les premiers leurres, si, et la classe n'aurait vu que ça).
const RAPP = [[15, 'V'], [25, 'D'], [40, 'O'], [50, 'L'], [65, 'C'], [75, 'U'], [90, 'H'], [105, 'E'], [115, 'A'], [130, 'Q'], [150, 'R'], [165, 'M']];
// Où sont les angles demandés : le parallélogramme, le sommet, et le calcul permis par les nombres écrits.
const DEMANDE = [[P1, 2, () => 65], [P1, 3, () => 180 - 65], [P2, 1, () => 180 - 130], [P2, 2, () => 130], [P3, 2, () => 30 + 45], [P3, 1, () => 180 - (30 + 45)]];
const an = (Q, i) => mesure(Q[(i + 3) % 4], Q[i], Q[(i + 1) % 4]), pres = (a, b) => Math.abs(a - b) < .05;
const lettre = (v) => { const L = RAPP.filter(r => r[0] === v); if (L.length !== 1) throw new Error(L.length + ' lettres à ' + v); return L[0][1]; };
export default { nom: 'La lampe du bureau', reponse: 'CALQUE', dur: 2, maths: ['angles opposés, angles consécutifs d’un parallélogramme'], mecanisme: 'trois bras articulés, un rapporteur', monde: 'un bureau d’architecte la nuit, sa grande lampe et une chauve-souris', source: '5e, chapitre 11',
  police: 'space-grotesk', polices: ['poiret-one'], C: { encre: '#101a3c', nuit: '#22336f', nuit2: '#1a2859', lampe: '#6fd3bd', lampe2: '#46ab98', lumiere: '#ffe9a3', creme: '#fffbe9', bois: '#b9764a', bois2: '#8d5433', corail: '#ff8a6b', corr: '#c4123f' },
  NB: { nuit: '#ffffff', nuit2: '#ffffff', lampe: '#d9d9d9', lampe2: '#bbbbbb', lumiere: '#ffffff', creme: '#ffffff', bois: '#ffffff', bois2: '#eeeeee', corail: '#ffffff' },
  consigne: 'Cette lampe a trois parallélogrammes. Calcule les angles 1 à 6, trouve-les sur le rapporteur, et écris leurs lettres.',
  pouce: 'Deux angles consécutifs font 180° à eux deux. Et deux angles opposés ?',
  verifier: () => { if (!pres(an(P1, 0), ECRIT[0]) || !pres(an(P2, 0), ECRIT[1]) || !pres(mesure(P3[1], P3[0], P3[2]), ECRIT[2]) || !pres(mesure(P3[2], P3[0], P3[3]), ECRIT[3])) throw new Error('les angles écrits mentent'); return DEMANDE.map(([Q, i, f]) => { if (!pres(an(Q, i), f())) throw new Error('angle ' + an(Q, i)); return lettre(f()); }).join(''); },
  marque: (K, i) => K.ro(0, 0, 25, K.c('corail'), K.o(3.6)) + K.t(0, 1, i + 1, 38, { w: 700 }),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, n1 = K.n1, P = crayon(K, 3.6);
    let s = K.fond(nb ? '#fff' : K.degrade('mur', [[0, '#16224f'], [.5, '#2a3d80'], [.62, '#2a3d80']]));
    // Le mur : la fenêtre, la lune, une étagère de maquettes et de plans roulés.
    s += nb ? '' : K.g(0, 0, K.r(-30, 372, 330, 250, '#0f1941', 6, RIEN) + K.ro(96, 470, 46, '#fff3c4', RIEN) + K.ro(116, 458, 40, '#0f1941', RIEN) + [[210, 410], [40, 398], [250, 500], [170, 560], [24, 560]].map(([x, y]) => K.p(`M${x} ${y - 9}L${x + 2} ${y - 2}L${x + 9} ${y}L${x + 2} ${y + 2}L${x} ${y + 9}L${x - 2} ${y + 2}L${x - 9} ${y}L${x - 2} ${y - 2}Z`, '#fff3c4', RIEN)).join('') + K.p('M150 372V622M-30 502H300', 'none', K.o(9, '', '#35499a')) + K.r(-30, 372, 330, 250, 'none', 6, K.o(11, '', '#35499a')));
    // Le bureau, et le grand cône de lumière.
    s += P.A('M-40 930H1090V1640H-40Z', '#6d4334', '#ffffff') + P.O('M-40 930H1090V946H-40Z', '#8d5a43') + K.li(-40, 930, 1090, 930, 4.5) + P.O('M-40 1012H1090M-40 1120H1090', 'none');
    s += nb ? '' : K.avec(K.fx.flou(10), K.p('M742 800L878 850L1010 1330L20 1330L200 960Z', K.degrade('cone', [[0, '#ffe9a3', .75], [1, '#ffe9a3', .32]]), RIEN));
    // ── Le rapporteur : la règle exacte, une graduation tous les 5°, une lettre au bout de douze d'entre elles. ──
    const O = [525, 1290], R = 272, pt = (a, r) => vers(O, -a, r), dd = (r) => `M${n1(O[0] - r)} ${O[1] + 26}V${O[1]}A${r} ${r} 0 0 1 ${n1(O[0] + r)} ${O[1]}V${O[1] + 26}Z`;
    s += (nb ? '' : K.p(dd(350), '#2b1712', `${RIEN} opacity=".35" transform="translate(6 9)"`)) + K.p(dd(350), c('creme'), K.o(4.6)) + K.p(`M${O[0] - R} ${O[1]}A${R} ${R} 0 0 1 ${O[0] + R} ${O[1]}Z`, nb ? '#fff' : '#ffeeb2', K.o(3.6));
    s += K.suite(37, i => { const a = i * 5, g = a % 10 === 0, [x, y] = pt(a, R), [u, v] = pt(a, R - (a % 30 === 0 ? 40 : g ? 29 : 17)); return K.li(x, y, u, v, a % 30 === 0 ? 5 : g ? 3.6 : 2.6); }).join('');
    s += [0, 30, 60, 90, 120, 150, 180].map(a => { const [x, y] = pt(a, a % 180 ? 194 : 184); return K.t(x, y - (a % 180 ? 0 : 20), a + '°', 38, { w: 700 }); }).join('');
    s += RAPP.map(([a, l]) => { const [x, y] = pt(a, R + 40), [u, v] = pt(a, R), [p, q] = pt(a, R + 18); return K.li(u, v, p, q, 5) + K.ro(x, y, 23, '#ffffff', K.o(3.4)) + K.t(x, y + 1, l, 38, { w: 700 }); }).join('');
    s += K.corr(DEMANDE.map(([, , f], i) => { const [x, y] = pt(f(), R + 40), [u, v] = pt(f(), R - 58), [p, q] = pt(f(), 20); return K.li(p, q, u, v, 5, `stroke="${K.ROUGE}"`).replace(/stroke="[^"]*" /, '') + K.ro(x, y, 29, 'none', K.o(7, '', K.ROUGE)) + K.t(...pt(f(), R + 102), i + 1, 40, { w: 700, f: K.ROUGE, halo: '#ffffff', he: 12 }); }).join(''));
    s += K.ro(...O, 9, E, RIEN) + K.p(`M${O[0] - 84} ${O[1]}A84 84 0 0 1 ${O[0] + 84} ${O[1]}Z`, 'none', K.o(3));
    // ── La lampe. Le socle, le coude, l'abat-jour, puis les trois parallélogrammes, l'intérieur clair pour écrire. ──
    const bras = (A, B, z = 13) => K.p(trace([A, B], false), 'none', K.o(z + 8)) + K.p(trace([A, B], false), 'none', K.o(z, '', c('lampe'))), vis = ([x, y], r = 13) => K.ro(x, y, r, c('lampe2'), K.o(4)) + K.ro(x, y, 3.6, E, RIEN);
    s += P.F('M58 930Q58 900 92 900H238Q274 900 274 930Z', '#46ab98', '#bbbbbb', 4.4) + P.Fq(86, 878, 158, 24, '#6fd3bd', 6, '#d9d9d9', 4);
    s += bras(P1[2], P2[0], 20) + bras(P1[3], P2[3], 12) + bras(P2[1], [P3[0][0], P3[0][1]], 20) + bras(P2[2], P3[0], 12);
    // L'abat-jour, tourné vers le rapporteur.
    s += K.g(826, 776, P.F('M-34 -52Q-30 -84 0 -84Q30 -84 34 -52Z', '#46ab98', '#bbbbbb', 4.4) + P.F('M-34 -54H34Q92 -20 104 46H-104Q-92 -20 -34 -54Z', '#6fd3bd', '#d9d9d9', 4.8) + P.O('M-30 -48H-6Q-52 -10 -66 40H-94Q-80 -20 -30 -48Z', '#b4eee0', 'opacity=".8"') + K.p('M-44 48A44 34 0 0 0 44 48Z', nb ? '#fff' : '#fff6cf', K.o(4)) + P.Fq(-110, 38, 220, 15, '#46ab98', 7, '#bbbbbb', 4.4), 1, 14);
    s += bras(milieu(P3[3], P3[2]), [820, 712], 16);
    const DON = nb ? '#d6d6d6' : '#ffd98a', CH = nb ? '#ffffff' : '#ffc3a8', pann = (Q, fond = '') => K.p(trace(Q), nb ? '#fff' : '#fff6d6', RIEN) + fond + Q.map((A, i) => bras(A, Q[(i + 1) % 4])).join('');
    s += pann(P1) + pann(P2) + pann(P3, angle(K, P3[1], P3[2], P3[3], { r: 60, e: 1, plein: CH })) + bras(P3[0], P3[2], 8);
    // Les angles : une donnée, un secteur plein et un arc continu ; un angle cherché, un arc en tirets et son numéro (cela se voit aussi en noir et blanc). La diagonale va jusqu'au sommet, SOUS l'arc de l'angle 5, qui la traverse.
    const dans = (A, S, B, d) => { const u = Math.atan2(A[1] - S[1], A[0] - S[0]), v = Math.atan2(B[1] - S[1], B[0] - S[0]), x = Math.cos(u) + Math.cos(v), y = Math.sin(u) + Math.sin(v), l = Math.hypot(x, y); return [S[0] + x / l * d, S[1] + y / l * d]; };
    const arc = (A, S, B, r, f, tir) => tir ? `<g stroke-dasharray="9 9">${angle(K, A, S, B, { r, e: 4.6, plein: f })}</g>` : angle(K, A, S, B, { r, e: 4.2, plein: f }), don = (Q, i, t, d) => arc(Q[(i + 3) % 4], Q[i], Q[(i + 1) % 4], 40, DON) + K.t(...dans(Q[(i + 3) % 4], Q[i], Q[(i + 1) % 4], d), t + '°', 38, { w: 700 });
    s += don(P1, 0, 65, 82) + don(P2, 0, 130, 66) + arc(P3[1], P3[0], P3[2], 58, DON) + arc(P3[2], P3[0], P3[3], 46, DON) + K.t(...dans(P3[1], P3[0], P3[2], 142), '30°', 37, { w: 700 }) + K.t(...dans(P3[2], P3[0], P3[3], 113), '45°', 37, { w: 700 });
    s += DEMANDE.map(([Q, i], k) => { const A = Q[(i + 3) % 4], S = Q[i], B = Q[(i + 1) % 4], a = an(Q, i), p = dans(A, S, B, a < 60 ? 80 : k === 4 ? 92 : a < 80 ? 70 : 61); return arc(A, S, B, k === 4 ? 60 : a < 60 ? 44 : 34, k === 4 ? undefined : CH, true) + K.ro(...p, 23, c('corail'), K.o(3.4)) + K.t(p[0], p[1] + 1, k + 1, 37, { w: 700 }); }).join('');
    s += [...P1, ...P2, ...P3].map(p => vis(p)).join('');
    // La chauve-souris architecte, pendue au bras, qui prend des mesures à l'envers.
    s += K.g(508, 622, chauve(K, P));
    // ── Le titre, le numéro, la consigne. ──
    s += K.decor(K.t(424, 96, 'La lampe du bureau', 85, { F: 'poiret-one', f: nb ? '#111' : '#ffe9a3', q: `stroke="${nb ? '#111' : '#ffe9a3'}" stroke-width="2.6"` })) + K.p('M70 158H760', 'none', K.o(3, 'stroke-dasharray="26 8 4 8"', nb ? '#111' : '#6fd3bd'));
    s += K.g(910, 96, P.Fq(-62, -44, 124, 88, '#fffbe9', 6, '#ffffff', 4.4) + K.p('M-62 -44M-50 -44V-30M-38 -44V-36M-26 -44V-30M-14 -44V-36M-2 -44V-30M10 -44V-36M22 -44V-30M34 -44V-36M46 -44V-30', 'none', K.o(3)) + K.t(0, 8, K.n, 52, { w: 700 }));
    s += K.points(868, 166, { pas: 42, signe: (x, y, p) => K.p(`M${x - 13} ${y - 6}A13 13 0 1 1 ${x + 13} ${y - 6}Q${x + 11} ${y + 3} ${x + 6} ${y + 8}H${x - 6}Q${x - 11} ${y + 3} ${x - 13} ${y - 6}Z`, p ? (nb ? '#111' : '#ffe9a3') : (nb ? '#fff' : '#22336f'), K.o(3, '', nb ? '#111' : '#ffe9a3')) + K.li(x - 5, y + 13, x + 5, y + 13, 4, `style="stroke:${nb ? '#111' : '#ffe9a3'}"`) });
    s += K.consigne(68, 188, 914, 156, { z: 42.5, w: 500, lh: 1.16, ls: -1, a: 'center', v: 'center', f: nb ? '#111' : '#fffbe9' });
    return s + K.cases(1384, { cote: 100, jeu: 32, z: 76, marque: 33, dessin: (x, y, w) => (nb ? '' : K.r(x + 5, y + 7, w, w, '#2b1712', 6, `${RIEN} opacity=".45"`)) + K.r(x, y, w, w, '#ffffff', 6, K.o(4.6)) + (nb ? '' : K.p(`M${x + 8} ${y + 22}V${y + 8}H${x + 22}`, 'none', K.o(3, '', '#46ab98'))) }) + K.pied({ z: 20, w: 500, f: nb ? '#111' : '#fffbe9' }); },
  etapes: ['Dans un parallélogramme, deux angles opposés sont égaux, deux angles consécutifs font 180°. Bras 1 : l’angle 1 mesure 65°, et l’angle 2, 180 − 65 = 115°.', 'Bras 2 : angle 3, 180 − 130 = 50° ; angle 4, 130°. Bras 3 : la barre coupe l’angle en deux, il mesure 30 + 45 = 75°, comme l’angle 5 ; angle 6, 180 − 75 = 105°.', 'Il ne manquait à l’architecte que son papier CALQUE.'] };
/** Une chauve-souris à lunettes, la tête en bas, une équerre dans l'aile ; (0, 0) : les pattes, sur le bras. */
function chauve(K, P) { const nb = K.nb, V = '#8d7bc9', V2 = '#6a58a8';
  return K.p('M-16 -12V30M16 -18V30', 'none', K.o(9)) + P.F('M-28 40C-110 30 -150 84 -136 170C-116 144 -98 146 -88 168C-76 146 -58 146 -44 164Z', V2, '#dddddd') + P.F('M28 40C110 30 150 84 136 170C116 144 98 146 88 168C76 146 58 146 44 164Z', V2, '#dddddd') + K.p('M-34 60Q-80 90 -88 164M34 60Q80 90 88 164', 'none', K.o(3)) + P.F('M-44 86C-48 24 -26 14 0 14S48 24 44 86C42 140 24 156 0 156S-42 140 -44 86Z', V) + P.Fv(0, 84, 26, 42, '#d9cff2')
    + P.F('M-46 206L-62 258L-18 240ZM46 206L62 258L18 240Z', V) + P.F('M-54 190Q-54 142 0 142Q54 142 54 190Q54 242 0 242Q-54 242 -54 190Z', V) + K.ro(-22, 194, 20, '#ffffff', K.o(4.4)) + K.ro(22, 194, 20, '#ffffff', K.o(4.4)) + K.li(-2, 194, 2, 194, 5) + K.ro(-18, 198, 7.5, K.encre, RIEN) + K.ro(26, 198, 7.5, K.encre, RIEN) + P.F('M-8 170Q0 162 8 170L0 176Z', '#ff8a6b', '#999999', 3) + K.p('M-14 158Q0 148 14 158', 'none', K.o(3.4)) + P.F('M-9 156L-5 146L-1 153ZM9 156L5 146L1 153Z', '#ffffff', '#ffffff', 2.4); }

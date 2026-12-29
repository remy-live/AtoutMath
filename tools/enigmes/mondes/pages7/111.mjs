// L'HYPOTÉNUSE SE CACHE — huit triangles jonglés, tournés dans tous les sens. L'hypoténuse est le côté OPPOSÉ à l'angle droit : on la repère d'après le petit carré, jamais d'après sa pente.
// Trois triangles n'ont pas d'angle droit : ils n'ont pas d'hypoténuse, même s'ils ont un plus grand côté. Leurs lettres, et celles des côtés de l'angle droit, ont été passées au dictionnaire (toutes les suites, intrus gardés ou non) : aucun autre mot.
// Unicité : verifier() cherche l'angle droit SUR LE DESSIN (au centième de degré), exige qu'il soit codé, et prend la lettre du côté d'en face.
import { RIEN, centre, chemin, code, crayon, cerne, dist, droit, etoile, exige, mesure, mil, ombre, pastille, rectangleEn, signes, titre, angle, vers } from '../outils-7-12.mjs';
// Un triangle : ses sommets, les lettres des côtés opposés à chaque sommet, et le sommet dont l'angle droit est codé (ou rien).
const autre = (P, o) => centre(P, o);
const T = [
  { P: rectangleEn(228, 172, 143, -1, [206, 520]), L: 'NUO', d: 0, n: [104, 476] },
  { P: autre([[0, 0], [238, 26], [97.4, 218.7]], [528, 520]), L: 'PIL', arcs: [1, 2], n: [412, 596] },
  { P: rectangleEn(186, 168, 222, -1, [864, 540]), L: 'AKG', d: 0, n: [940, 456] },
  { P: autre([[0, 0], [72, 150], [252, 124]], [194, 770]), L: 'BUG', n: [82, 862] },
  { P: rectangleEn(192, 192, -52, -1, [520, 772]), L: 'CDL', d: 0, n: [404, 826] },
  { P: rectangleEn(152, 244, 100, 1, [846, 796]), L: 'RPS', d: 0, n: [764, 850] },
  { P: rectangleEn(230, 150, 84, 1, [186, 1036]), L: 'EHT', d: 0, n: [94, 1106] },
  { P: autre([[0, 34], [222, 0], [128, 200]], [868, 1044]), L: 'MUV', n: [950, 1116] }];
const cotes = (P) => [[P[1], P[2]], [P[0], P[2]], [P[0], P[1]]];
const milieu = (P) => [0, 1].map(k => (P[0][k] + P[1][k] + P[2][k]) / 3);
const hypo = ({ P, L, d, arcs }) => { exige(!arcs || Math.abs(mesure(P[2], P[1], P[0]) - mesure(P[1], P[2], P[0])) < .2, 'deux angles égaux'); [0, 1, 2].forEach(i => exige(i === d || Math.abs(mesure(P[(i + 1) % 3], P[i], P[(i + 2) % 3]) - 90) > 13, 'un angle presque droit')); const D = [0, 1, 2].filter(i => droit(P[(i + 1) % 3], P[i], P[(i + 2) % 3])); exige(D.length < 2 && (D.length ? D[0] === d : d === undefined), 'codage des angles droits'); if (!D.length) return null; const l = cotes(P).map(c => dist(...c)); exige(l[d] === Math.max(...l), 'l\'hypoténuse est le plus grand côté'); return L[d]; };
export default { nom: 'L’hypoténuse se cache', reponse: 'NACRE', dur: 1, maths: ['reconnaître l’hypoténuse d’un triangle rectangle d’après son angle droit'], mecanisme: 'le côté d’en face de l’angle droit', monde: 'une piste de cirque jaune d’or, un hippopotame en maillot rayé qui jongle avec des triangles', source: '4e, chapitre 12',
  police: 'dm-sans', polices: ['chango'], C: { encre: '#241a3f', fond: '#ffc93f', rayon: '#ffd970', piste: '#cf2f4a', piste2: '#a81f3a', creme: '#fff6df', peau: '#9d8bd0', peau2: '#7f6cb6', museau: '#b9a9e2', tube: '#12a594', rose: '#ff8fa3', corr: '#c8102e' }, NB: { fond: '#ffffff', rayon: '#ffffff', piste: '#ffffff', piste2: '#dddddd', creme: '#ffffff', peau: '#ffffff', peau2: '#dddddd', museau: '#ffffff', tube: '#cccccc', rose: '#dddddd' },
  consigne: 'Dans l’ordre des numéros, écris la lettre de chaque hypoténuse. Raye les triangles qui ne sont pas rectangles : ils n’en ont pas.', pouce: 'Pose ton doigt sur le petit carré de l’angle droit : quel côté ne le touche pas ?',
  verifier: () => T.map(hypo).filter(Boolean).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, CH = 'chango', { F, Fr, Fv, C, D, T: Tb, oeil } = crayon(K, 4.6);
    let s = K.fond(c('fond')) + C(Array.from({ length: 12 }, (_, i) => { const a = 180 + i * 15 + 3, [x, y] = vers([525, 1180], a, 1700), [u, v] = vers([525, 1180], a + 7.5, 1700); return K.p(`M525 1180L${x} ${y}L${u} ${v}Z`, c('rayon'), RIEN); }).join(''));
    const ti = { F: CH, a: 'start', f: c('piste'), bord: '#fff6df', be: 16, ombre: E, dx: 5, dy: 7 };
    s += titre(K, 66, 98, 'L’hypoténuse', 92, ti) + titre(K, 66, 190, 'se cache', 92, ti);
    s += signes(K, 640, 188, 58, (p) => K.p(etoile(0, 0, 27, 5, .48), p ? (nb ? '#111' : c('piste')) : nb ? '#fff' : c('creme'), K.o(4)));
    s += Fr(926, 200, 45, c('creme'), '#ffffff', 5) + K.t(926, 203, K.n, 44, { w: 800 });
    s += K.consigne(66, 242, 918, 150, { z: 42, w: 600, lh: 1.17 });
    s += hippo();
    // ── La piste, et les cases sur sa banquette. ──
    s += F('M-40 1236H1090V1330H-40Z', c('piste')) + F('M-40 1318H1090V1620H-40Z', c('piste2'), '#ffffff') + C([45, 205, 365, 525, 685, 845, 1005].map(x => K.p(etoile(x, 1277, 26, 5, .46), c('fond'), RIEN)).join('')) + K.p('M-40 1318H1090', 'none', K.o(4.6));
    // ── Les huit triangles. ──
    s += T.map((t, i) => tri(t, i)).join('');
    s += K.cases(1352, { cote: 110, jeu: 34, rx: 14, z: 82, dessin: (x, y, q) => K.r(x - 9, y - 9, q + 18, q + 18, nb ? '#fff' : c('fond'), 20, K.o(4.6)) + K.r(x, y, q, q, '#fff', 13, K.o(4.6)) });
    return s + K.pied({ w: 600, z: 20, f: nb ? '#111' : c('creme') });
    function tri({ P, L, d, arcs, n }, i) { const o = milieu(P), k = chemin(P), S = cotes(P), G = nb ? '#777777' : K.ROUGE; let g = ombre(K, k, 8, 10, .2) + K.p(k, nb ? '#fff' : c('creme'), RIEN);
      if (arcs) g += arcs.map(a => angle(K, P[(a + 1) % 3], P[a], P[(a + 2) % 3], { r: 56, e: 4.6 })).join('');
      if (d !== undefined) g += code(K, P[(d + 1) % 3], P[d], P[(d + 2) % 3], 42, { e: 5 });
      g += K.p(k, 'none', K.o(17)) + K.p(k, 'none', K.o(8, '', nb ? '#ffffff' : c('tube')));
      const T = (q) => K.p(q, 'none', K.o(19, '', '#ffffff')) + K.p(q, 'none', K.o(12, '', G)); if (d !== undefined) g += K.corr(T(chemin(S[d], '')));
      g += S.map(([a, b], j) => pastille(K, ...mil(a, b), L[j], 29, { z: 44, w: 800 })).join('') + pastille(K, ...n, i + 1, 25, { f: E, t: '#ffffff', z: 38, w: 800 });
      return g + K.corr(d !== undefined ? K.ro(...mil(...S[d]), 34, 'none', K.o(7, '', G)) : T(`M${o[0] - 84} ${o[1] - 70}L${o[0] + 84} ${o[1] + 70}M${o[0] - 84} ${o[1] + 70}L${o[0] + 84} ${o[1] - 70}`)); }
    /** L'hippopotame, de face, bras levés, un triangle en équilibre sur le crâne. */
    function hippo() { const P = c('peau'), P2 = c('peau2'), M = c('museau'), R = c('rose'); let g = '';
      g += [-1, 1].map(q => { const X = (v) => 525 + q * v; return Tb(`M${X(120)} 1216C${X(170)} 1210 ${X(196)} 1176 ${X(190)} 1128`, 56, P) + F(`M${X(160)} 1124C${X(150)} 1096 ${X(158)} 1078 ${X(170)} 1080L${X(176)} 1096C${X(176)} 1070 ${X(194)} 1062 ${X(200)} 1072V1094C${X(206)} 1074 ${X(224)} 1074 ${X(224)} 1092C${X(228)} 1112 ${X(224)} 1126 ${X(216)} 1140Z`, P) + F(`M${X(150)} 1150L${X(224)} 1144L${X(222)} 1168L${X(158)} 1174Z`, c('piste'), '#dddddd'); }).join('');
      g += K.dans('maillot', '<path d="M392 1250C388 1180 440 1140 525 1140S662 1180 658 1250Z"/>', F('M392 1250C388 1180 440 1140 525 1140S662 1180 658 1250Z', c('creme')) + [1158, 1194, 1230].map(y => K.p(`M380 ${y}Q525 ${y + 30} 670 ${y}V${y + 18}Q525 ${y + 48} 380 ${y + 18}Z`, nb ? '#cccccc' : c('piste'), RIEN)).join('')) + K.p('M392 1250C388 1180 440 1140 525 1140S662 1180 658 1250', 'none', K.o(4.6));
      g += [-1, 1].map(q => Fv(525 + q * 84, 904, 27, 30, P) + Fv(525 + q * 84, 908, 13, 16, R, '#dddddd', 3.4)).join('');
      g += F('M438 940C440 884 478 872 525 872S610 884 612 940C616 976 654 1006 656 1062C658 1126 602 1150 525 1150S392 1126 394 1062C396 1006 434 976 438 940Z', P);
      g += F('M394 1062C396 1016 450 992 525 992S654 1016 656 1062C658 1126 602 1150 525 1150S392 1126 394 1062Z', M);
      g += [-1, 1].map(q => oeil(525 + q * 44, 936, 23, -q * .2, -1.1) + Fv(525 + q * 62, 1028, 13, 9, P2, '#999999', 3.4) + D(`M${525 + q * 76} 898q${-q * 22} -14 ${-q * 44} -4`, 5)).join('');
      g += D('M430 1072Q470 1112 525 1112T620 1072', 5) + [-1, 1].map(q => F(`M${525 + q * 34} 1110v24q0 6 ${q * 6} 6h${q * 12}q${q * 6} 0 ${q * 6} -6v-29Z`, '#ffffff', '#ffffff', 3.8)).join('');
      g += C([-1, 1].map(q => K.ov(525 + q * 106, 1064, 17, 11, R, `${RIEN} opacity=".7"`)).join(''));
      return g; } },
  etapes: ['L’hypoténuse est le côté opposé à l’angle droit, celui que le petit carré ne touche pas. Triangle 1, N ; triangle 3, A ; triangle 5, C ; triangle 6, R ; triangle 7, E.', 'Les triangles 2, 4 et 8 n’ont pas d’angle droit. Le 4 et le 8 ont bien un plus grand côté, mais ce n’est pas une hypoténuse. Le mot est NACRE.'] };

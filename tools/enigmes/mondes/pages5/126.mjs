// MÊME AIRE, AUTRE ALLURE — six terrains sur un vieux cadastre, trois paires de même aire (24, 30 et 36 m²). On relie à la règle les deux bornes d'une paire : le trait passe sur deux lettres.
// Les pièges : oublier la moitié du triangle (48, 72) ; multiplier deux côtés du parallélogramme (6 × 5,5 = 33 ; 8 × 4 = 32).
// Unicité : verifier() relit chaque aire sur les sommets TRACÉS, exige trois paires exactement, puis suit les trois traits de borne à borne : deux lettres dessus (à moins de 3 unités), toutes les autres à plus de 62 (5 mm sur la carte). Les lettres ont été placées par une recherche (min. 110 entre deux centres).
import { RIEN, aire, codePara, cote, crayon, dist, doux, droit, ecart, hauteur, para, plus, rect, semis, trace } from '../outils-5-13.mjs';
const U = 25, P2 = (Q) => Q.map(p => [p[0] * U, p[1] * U]);
// Les terrains du haut ont leur borne en bas, ceux du bas l'ont en haut. Q : les sommets, en mètres ; B : la borne, en mètres.
const TERRAINS = [{ n: 'tri24', Q: [[0, 0], [8, 0], [5, 6]], B: [5, 6], x: 84, y: 442, A: 24 }, { n: 'rec36', Q: [[0, 0], [9, 0], [9, 4], [0, 4]], B: [4.5, 4], x: 372, y: 442, A: 36 }, { n: 'par30', Q: plus(para(6, 5, 5.5), 0, 5), B: [4.4, 5], x: 712, y: 442, A: 30 },
  { n: 'tri36', Q: [[0, 8], [9, 8], [4, 0]], B: [4, 0], x: 84, y: 1056, A: 36 }, { n: 'rec30', Q: [[0, 0], [10, 0], [10, 3], [0, 3]], B: [5, 0], x: 356, y: 1181, A: 30 }, { n: 'par24', Q: plus(para(8, 3, 4), 0, 3), B: [Math.sqrt(7) + 4, 0], x: 696, y: 1181, A: 24 }];
// Les six bonnes sont sur les traits justes ; les sept autres, sur des traits qu'on tirerait en se trompant.
const LETTRES = [[317, 689, 'H'], [493, 847, 'A'], [683, 817, 'M'], [548, 1060, 'E'], [315, 832, 'A'], [236, 968, 'U'], [483, 678, 'R'], [719, 935, 'S'], [836, 789, 'O'], [855, 1078, 'I'], [201, 742, 'L'], [397, 1000, 'T'], [650, 699, 'N']];
const borne = (t) => [t.x + t.B[0] * U, t.y + t.B[1] * U];
const paires = () => { for (const t of TERRAINS) if (Math.abs(aire(t.Q) - t.A) > 1e-6) throw new Error(t.n + ' mal tracé'); const S = [...new Set(TERRAINS.map(t => t.A))].sort((a, b) => a - b), L = S.map(a => TERRAINS.filter(t => t.A === a)); if (L.length !== 3 || L.some(p => p.length !== 2)) throw new Error('pas trois paires'); return L; };
const sur = ([a, b]) => { const A = borne(a), B = borne(b), L = LETTRES.filter(l => ecart(l, A, B) < 3); if (LETTRES.some(l => !L.includes(l) && ecart(l, A, B) < 62) || L.length !== 2) throw new Error('trait douteux : ' + L.map(l => l[2])); return L.sort((p, q) => p[1] - q[1]); };
export default { nom: 'Même aire, autre allure', reponse: 'HAMEAU', dur: 2, maths: ['aires : triangle, rectangle, parallélogramme'], mecanisme: 'relier les terrains de même aire', monde: 'un vieux cadastre à l’encre pâle, une cigogne arpenteuse aux pattes de compas', source: '5e, chapitre 13',
  police: 'old-standard-tt', polices: ['macondo-swash-caps'], C: { encre: '#3b2616', papier: '#f1e2bf', cire: '#b3312a', corr: '#b3112e' }, NB: { papier: '#ffffff', cire: '#ffffff' },
  consigne: 'Relie à la règle les bornes <svg viewBox="-16 -16 32 32" style="display:inline-block;height:.82em;width:.82em;vertical-align:-.1em"><circle r="12.5" fill="#fff" stroke="currentColor" stroke-width="4.4"/><circle r="4.4" fill="currentColor"/></svg> des terrains de même aire. Écris, de haut en bas, les deux lettres que traverse chaque trait.',
  pouce: 'Un triangle est la moitié d’un parallélogramme. Quel côté ne sert à rien ?',
  verifier: () => paires().map(p => sur(p).map(l => l[2]).join('')).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, n1 = K.n1, P = crayon(K, 3.6), sepia = nb ? '#aaaaaa' : '#a9844f', q = K.alea(126);
    // Le parchemin : ses taches, ses bords brûlés, ses plis.
    let s = K.fond(nb ? '#fff' : K.degrade('papier', [[0, '#f8edd2'], [.7, '#efdcb2'], [1, '#d9b97d']], 'rond')) + K.grain(.2, '#7a5320');
    if (!nb) s += K.avec(K.fx.flou(9), semis(K, 9, 0, 0, 1050, 1575, 200, 8).map(([x, y, k]) => K.ov(x, y, 50 + 70 * k, 34 + 50 * k, '#c79a55', `${RIEN} opacity=".2"`)).join('')) + K.p('M525 -30V1605M-30 800H1080', 'none', K.o(3, 'opacity=".16"', '#7a5320'));
    // Le titre et le sceau.
    s += K.t(66, 102, 'Même aire,', 100, { F: 'macondo-swash-caps', a: 'start' }) + K.t(150, 186, 'autre allure', 100, { F: 'macondo-swash-caps', a: 'start' }) + K.p('M70 196q26 -22 60 -6', 'none', K.o(3.6)) ;
    s += K.g(716, 92, K.p('M-64 6Q-74 -34 -42 -52Q-6 -76 34 -58Q74 -44 68 0Q74 42 38 60Q0 76 -38 60Q-66 46 -64 6Z', nb ? '#fff' : '#b3312a', K.o(4)) + K.ro(0, 0, 45, 'none', K.o(2.6, nb ? '' : 'opacity=".6"', nb ? '#777' : '#6e1712')) + K.t(0, 0, K.n, 46, { w: 700, f: nb ? '#111' : '#fff3da' }));
    s += K.suite(3, i => K.g(680 + i * 38, 186, K.p('M0 -20L7 18H-7Z', i < K.dur ? (nb ? '#111' : '#b3312a') : nb ? '#fff' : '#fbf2dc', K.o(3)))).join('');
    s += K.consigne(66, 226, 770, 152, { z: 42, w: 700, lh: 1.17, ls: -.8 });
    // La carte : son cadre, ses collines hachurées, sa rivière, ses arbres. Rien d'utile là-dedans, tout est pâle.
    s += K.p('M52 382H998V1314H52Z', nb ? '#fff' : '#fbf3de', K.o(5));
    s += K.dans('carte', '<path d="M55 385H995V1311H55Z"/>', (nb ? '' : K.p('M-20 900Q180 860 300 930T600 950T820 880T1080 760', 'none', K.o(30, 'opacity=".55"', '#b9d3cf')) + K.p('M-20 900Q180 860 300 930T600 950T820 880T1080 760', 'none', K.o(20, 'opacity=".6"', '#d3e6e0'))) + K.p('M-20 884Q180 844 300 914T600 934T820 864T1080 744M-20 916Q180 876 300 946T600 966T820 896T1080 776', 'none', K.o(2, nb ? 'opacity=".5"' : 'opacity=".6"', sepia))
      + [[600, 720, 1], [900, 700, .8], [110, 860, .9], [640, 1050, .9]].map(([x, y, k]) => K.g(x, y, K.p('M-44 10Q0 -40 44 10M-26 -8l-8 22M-12 -14l-5 26M2 -16l0 28M16 -13l6 26M30 -4l8 18', 'none', K.o(2.2, 'opacity=".7"', sepia)), k)).join('') + semis(K, 26, 90, 620, 880, 520, 62, 3, LETTRES.map(l => [l[0] - 50, l[1] - 54, 100, 108])).filter(p => !(p[0] < 330 && p[1] > 960)).map(([x, y]) => K.p(`M${n1(x)} ${n1(y + 10)}v-8m-8 0q-2 -16 8 -17q10 1 8 17z`, 'none', K.o(2.2, 'opacity=".75"', sepia))).join(''));
    // Les treize lettres : des lieux-dits.
    s += LETTRES.map(([x, y, l]) => K.ro(x, y, 31, '#ffffff', K.o(3.4)) + K.ro(x, y, 25.5, 'none', K.o(1.4, '', nb ? '#999' : '#a9844f')) + K.t(x, y + 1, l, 42, { w: 700 })).join('');
    // Les six terrains, leur lavis, leurs mesures.
    const LAVIS = { tri24: '#f3c3ae', rec36: '#cfdcae', par30: '#bcd6dc', tri36: '#f4d68e', rec30: '#dcc6e0', par24: '#f0c9c0' };
    TERRAINS.forEach((t, i) => { const Q = P2(t.Q), T = trace(Q), haut = i < 3, m = (v) => v + ' m', z = 38, W = 700; let g = K.p(T, nb ? '#fff' : LAVIS[t.n], RIEN) + (nb ? '' : K.dans('t' + i, `<path d="${T}"/>`, K.p(T, 'none', K.o(20, 'opacity=".3"', '#7a5320')))) + K.p(T, 'none', K.o(4.6));
      const dit = (x, y, v, a = 0) => K.g(x, y, K.t(0, 0, m(v), z, { w: W }), 1, a), larg = (A, B, v, d) => cote(K, A, B, m(v), { d, z, w: W, e: 3, h: 10 });
      if (t.n === 'tri24') g += larg(Q[0], Q[1], 8, -34) + hauteur(K, Q[2], [Q[2][0], 0], Q[1], { c: 16 }) + dit(82, 40, 6);
      if (t.n === 'rec36') g += larg(Q[0], Q[1], 9, -34) + cote(K, Q[2], Q[1], '', { d: 18, e: 3, h: 10 }).replace(/<text.*?<\/text>/, '') + dit(Q[1][0] + 58, 50, 4);
      if (t.n === 'par30') g += larg(Q[3], Q[2], 6, -34) + hauteur(K, Q[3], [Q[3][0], Q[0][1]], Q[0], { c: 16 }) + dit(Q[3][0] + 42, 62, 5) + dit((Q[1][0] + Q[2][0]) / 2 + 34, Q[0][1] / 2 + 6, '5,5', -Math.atan2(Q[1][1], Q[2][0] - Q[1][0]) * 180 / Math.PI);
      if (t.n === 'tri36') g += larg(Q[0], Q[1], 9, 34) + hauteur(K, Q[2], [Q[2][0], Q[0][1]], Q[1], { c: 16 }) + dit(Q[2][0] + 41, 152, 8);
      if (t.n === 'rec30') g += larg(Q[3], Q[2], 10, 34) + cote(K, Q[2], Q[1], '', { d: -24, e: 3, h: 9, rappel: false }).replace(/<text.*?<\/text>/, '') + dit(Q[1][0] - 66, 40, 3);
      if (t.n === 'par24') g += larg(Q[0], Q[1], 8, 34) + hauteur(K, Q[3], [Q[3][0], Q[0][1]], Q[1], { c: 14 }) + dit(Q[3][0] + 56, 42, 3) + dit(Q[3][0] / 2 - 21, Q[0][1] / 2 - 18, 4, -Math.atan2(Q[0][1], Q[3][0]) * 180 / Math.PI);
      if (t.n === 'par30') g += codePara(K, Q, { b: .12, h: .8, c: .08, d: .5 }); if (t.n === 'par24') g += codePara(K, Q, { b: .85, h: .15, c: .5, d: .75 });
      if (Q.length === 4 && t.n[0] === 'r') g += K.suite(4, k => droit(K, Q[(k + 3) % 4], Q[k], Q[(k + 1) % 4], 13, 2.6)).join('');
      s += K.g(t.x, t.y, g); const [x, y] = borne(t); s += K.ro(x, y, 13, nb ? '#fff' : '#fff7e3', K.o(4)) + K.ro(x, y, 4.6, nb ? '#111' : '#b3312a', RIEN) + K.corr(K.t(t.x + { tri24: 154, rec36: 112, par30: 164, tri36: 56, rec30: 66, par24: 192 }[t.n], t.y + { tri24: 32, rec36: 50, par30: 28, tri36: 178, rec30: 40, par24: 48 }[t.n], t.A, 40, { w: 700, f: K.ROUGE })); });
    s += K.corr(paires().map(([a, b]) => { const [x, y] = borne(a), [X, Y] = borne(b); return K.p(`M${n1(x)} ${n1(y)}L${n1(X)} ${n1(Y)}`, 'none', K.o(6, 'opacity=".75"', K.ROUGE)); }).join(''));
    // La cigogne, debout sur le cadre.
    s += cigogne(K, P, 908, 382);
    // Les cases, deux par deux.
    s += [['plus petite aire', 0], ['aire du milieu', 1], ['plus grande aire', 2]].map(([t, i]) => K.p(`M${71 + i * 312} 1342Q${71 + i * 312} 1326 ${87 + i * 312} 1326H${339 + i * 312}Q${355 + i * 312} 1326 ${355 + i * 312} 1342V1480H${71 + i * 312}Z`, nb ? '#fff' : '#fbf3de', K.o(3.4)) + K.t(213 + i * 312, 1346, t, 36, { w: 700, ls: -.6 })).join('');
    return s + K.cases(1368, { cote: 100, jeu: 56, z: 74, dessin: (x, y, w) => K.r(x, y, w, w, '#ffffff', 3, K.o(4.6)) }) + K.pied({ z: 20, w: 700 }); },
  etapes: ['Triangles : 8 × 6 : 2 = 24 et 9 × 8 : 2 = 36. Parallélogrammes : base × hauteur, donc 6 × 5 = 30 et 8 × 3 = 24. Rectangles : 9 × 4 = 36 et 10 × 3 = 30.', 'Trois paires, en m² : 24, 30 et 36. Chaque trait, de borne à borne, passe sur HA, puis ME, puis AU.', 'Le parallélogramme du haut ne vaut pas 6 × 5,5 : son côté penché ne sert à rien. Au bout des chemins, un HAMEAU.'] };
/** La cigogne arpenteuse : ses pattes sont un compas ouvert. (x, y) : le sol. */
function cigogne(K, P, x, y) { const nb = K.nb, E = K.encre; return K.g(x, y, P.T('M-6 -120L-46 -2', 6, '#e07b39', '#ffffff', 3) + P.T('M8 -120L50 -4', 6, '#e07b39', '#ffffff', 3) + P.Fr(1, -124, 9, '#d9a441', '#dddddd', 3) + K.p('M-34 -40Q2 -58 38 -40', 'none', K.o(3.4)) + P.F('M-70 -150L-46 -182Q-10 -200 34 -184Q58 -166 44 -142Q26 -122 -8 -124Q-40 -126 -70 -150Z', '#fffdf5') + P.F('M-78 -150Q-40 -182 10 -164Q0 -136 -42 -134Z', '#3b2616', '#bbbbbb') + P.F('M22 -178Q38 -204 26 -232Q16 -262 40 -270Q64 -270 62 -244Q58 -200 52 -160Z', '#fffdf5') + P.F('M58 -262L58 -244L-2 -224Z', '#e07b39', '#dddddd', 3).replace('M58 -262L58 -244L-2 -224Z', 'M24 -262L22 -244L-52 -232Z') + K.ro(40, -254, 4.6, E, RIEN) + K.ro(40, -254, 11, 'none', K.o(2.6)) + P.F('M14 -276Q40 -306 74 -272Q44 -268 14 -276Z', '#b3312a', '#dddddd', 3) + K.p('M-60 -246L-34 -216', 'none', K.o(3)) + P.F('M-92 -262Q-66 -258 -58 -242Q-80 -236 -92 -262Z', '#ffffff', '#ffffff', 2.8)); }

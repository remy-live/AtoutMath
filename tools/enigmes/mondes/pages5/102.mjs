// LE QUATRIÈME PIQUET — six parcelles quadrillées ; trois piquets A, B, C y sont plantés. Où va D pour que ABCD, lu dans cet ordre, soit un parallélogramme ? Trois arbres en fleurs attendent, avec trois lettres.
// Les pièges : les deux autres arbres sont les deux AUTRES parallélogrammes qui passent par A, B et C (celui de ABDC, celui de ADBC) ; dans la parcelle 2, le faux donne même un joli carré.
// Unicité : verifier() calcule D sur les points dessinés (on va de A à D comme on va de B à C), exige un seul arbre à cette place, et contrôle que les deux leurres sont bien les deux autres parallélogrammes.
import { RIEN, boules, crayon, dist, trace } from '../outils-5-11.mjs';
const c0 = 43, NX = 10, NY = 6;
// Chaque parcelle : A, B, C en carreaux (x vers la droite, y vers le bas) ; les lettres de ABCD, ABDC et ADBC ; où écrire A, B, C autour de leur piquet.
const PARCELLES = [
  { A: [3, 2], B: [4, 4], C: [6, 3], l: ['P', 'F', 'V'], e: [[-28, -20], [-12, 34], [30, 18]] },
  { A: [5, 4], B: [4, 2], C: [7, 3], l: ['O', 'U', 'I'], e: [[4, 34], [-26, -22], [32, 12]] },
  { A: [7, 3], B: [5, 2], C: [3, 4], l: ['L', 'G', 'M'], e: [[32, 10], [-6, -34], [-26, 28]] },
  { A: [6, 2], B: [4, 3], C: [6, 4], l: ['L', 'R', 'T'], e: [[2, -34], [-32, 0], [4, 34]] },
  { A: [3, 2], B: [7, 3], C: [5, 4], l: ['E', 'O', 'I'], e: [[-24, -24], [30, -14], [0, 35]] },
  { A: [7, 3], B: [4, 2], C: [5, 4], l: ['N', 'G', 'T'], e: [[32, -6], [-20, -28], [-14, 34]] }];
const somme = (P, Q, R) => [P[0] + Q[0] - R[0], P[1] + Q[1] - R[1]], arbres = ({ A, B, C, l }) => [[somme(A, C, B), l[0]], [somme(B, C, A), l[1]], [somme(A, B, C), l[2]]];
const quatrieme = (p) => { const { A, B, C } = p, D = [A[0] + C[0] - B[0], A[1] + C[1] - B[1]], T = arbres(p), L = T.filter(([q]) => q[0] === D[0] && q[1] === D[1]), tous = [A, B, C, ...T.map(t => t[0])]; if (L.length !== 1) throw new Error(L.length + ' arbres'); for (const [x, y] of T.map(t => t[0])) if (x < 1 || x > NX - 1 || y < 1 || y > NY - 1) throw new Error('arbre au bord'); for (let i = 0; i < 6; i++) for (let j = 0; j < i; j++) if (dist(tous[i], tous[j]) < 1.9) throw new Error('trop près'); return L[0][1]; };
export default { nom: 'Le quatrième piquet', reponse: 'POLLEN', dur: 1, maths: ['construire le quatrième sommet d’un parallélogramme'], mecanisme: 'trois piquets, trois arbres en fleurs', monde: 'un verger en fleurs vu de haut, un jardinier, sa corde et son chat', source: '5e, chapitre 11',
  police: 'nunito', polices: ['emilys-candy'], C: { encre: '#243b2c', pre: '#6fb77c', pre2: '#5da56c', herbe: '#e9f6d4', trait: '#97c98a', chemin: '#f1deb2', rose: '#f8b8cf', rose2: '#ec86ac', bois: '#b8794a', paille: '#f4cf72', bleu: '#5b87b5', creme: '#fffaf0', corr: '#c4123f' },
  NB: { pre: '#ffffff', pre2: '#eeeeee', herbe: '#ffffff', trait: '#b5b5b5', chemin: '#ffffff', rose: '#ffffff', rose2: '#dddddd', bois: '#dddddd', paille: '#ffffff', bleu: '#e2e2e2', creme: '#ffffff' },
  consigne: 'ABCD doit être un parallélogramme. Relie A, B, C dans l’ordre : sur quel arbre tombe le piquet D ? Écris sa lettre.',
  pouce: 'Pour aller de B à C, combien de carreaux ? Fais le même trajet en partant de A.',
  verifier: () => PARCELLES.map(quatrieme).join(''),
  marque: (K, i) => K.ro(0, 0, 25, K.c('rose'), K.o(3.6)) + K.t(0, 1, i + 1, 36, { w: 900 }),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, n1 = K.n1, P = crayon(K, 3.6), q = K.alea(102);
    let s = K.fond(nb ? '#fff' : '#6fb77c');
    // L'herbe tondue en bandes, puis les chemins de sable entre les parcelles.
    s += nb ? '' : K.suite(12, i => K.r(-30 + i * 96, -30, 48, 1640, '#5da56c', 0, `${RIEN} opacity=".45"`)).join('') + K.p(K.suite(110, () => { const x = q(-20, 1050), y = q(0, 1560); return `M${n1(x)} ${n1(y)}l-4 -11M${n1(x)} ${n1(y)}l5 -10`; }).join(''), 'none', K.o(2.4, 'opacity=".5"', '#3f8a55'));
    s += P.A('M-40 380Q200 370 520 382T1090 376V1296Q700 1308 420 1296T-40 1300Z', '#f1deb2', '#ffffff') + P.O(K.suite(60, () => { const x = q(0, 1040), y = q(390, 1290); return `M${n1(x)} ${n1(y)}h5v4h-5Z`; }).join(''), '#cfae74', 'opacity=".8"');
    // Un arbre en fleurs vu du ciel : sa couronne de boules, ses fleurs. ──
    const arbre = (x, y, r, g, plein = 1) => { const a = K.alea(g), n = 9, B = K.suite(n, i => { const t = i * 2 * Math.PI / n + a(0, .5); return [r * .62 * Math.cos(t), r * .62 * Math.sin(t), r * a(.36, .46)]; }).concat([[0, 0, r * .6]]); return K.g(x, y, (nb ? '' : K.p(boules(B), '#243b2c', `${RIEN} opacity=".22" transform="translate(${n1(r * .14)} ${n1(r * .2)})"`)) + K.p(boules(B), 'none', K.o(7)) + K.p(boules(B), c('rose'), RIEN) + (nb ? '' : K.suite(plein ? 13 : 30, () => { const t = a(0, 6.3), d = r * a(.05, .92); return K.ro(d * Math.cos(t), d * Math.sin(t), r * a(.06, .11), ['#ffffff', '#fde1ea', '#ec86ac'][Math.floor(a(0, 3))], RIEN); }).join(''))); };
    s += [[8, 28, 96, 3], [1046, 300, 84, 8], [-10, 330, 62, 5], [-14, 1404, 72, 6], [1066, 1290, 66, 7]].map(([x, y, r, g]) => arbre(x, y, r, g, 0)).join('');
    // ── Le titre, le numéro dans sa marguerite, trois boutons de fleur. ──
    s += K.decor(K.t(356, 76, 'Le quatrième', 92, { F: 'emilys-candy', f: nb ? '#111' : '#fffaf0', halo: nb ? '#fff' : E, he: 16 }) + K.t(230, 146, 'piquet', 90, { F: 'emilys-candy', f: nb ? '#111' : '#ffd6e3', halo: nb ? '#fff' : E, he: 16 }));
    s += K.g(916, 104, K.suite(12, i => { const t = i * 30; return `<g transform="rotate(${t})">${K.ov(0, -50, 15, 25, '#ffffff', K.o(3.4))}</g>`; }).join('') + K.ro(0, 0, 41, c('paille'), K.o(3.6)) + K.t(0, 1, K.n, 40, { w: 900 }));
    s += K.points(392, 164, { pas: 48, signe: (x, y, p) => K.suite(5, i => K.g(x, y, K.ov(0, -10.5, 7.5, 9, p ? (nb ? '#555' : '#ec86ac') : '#fff', K.o(2.6)), 1, i * 72)).join('') + K.ro(x, y, 5.5, p ? (nb ? '#fff' : '#f4cf72') : '#fff', K.o(2.6)) });
    // ── Le jardinier, vu de tout en haut : un chapeau, deux bras, un piquet, une corde. ──
    s += K.g(724, 116, P.T('M-52 26C-110 40 -96 78 -60 66C-30 56 -60 30 -82 52', 5, '#fffaf0', '#ffffff', 2.6) + P.Fv(-24, 62, 15, 26, '#6b4a35', '#cccccc') + P.Fv(24, 66, 15, 26, '#6b4a35', '#cccccc') + P.T('M-46 0Q-74 0 -68 30M46 0Q82 -4 84 -34', 24, '#5b87b5', '#e2e2e2') + P.Fv(0, 10, 66, 40, '#5b87b5', '#e2e2e2') + P.Fr(-66, 36, 14, '#f0b892') + P.Fq(77, -78, 14, 76, '#b8794a', 4, '#dddddd') + P.Fr(84, -38, 14, '#f0b892') + P.Fr(0, 0, 58, '#f4cf72') + K.p(K.suite(24, i => { const t = i * Math.PI / 12; return `M${n1(40 * Math.cos(t))} ${n1(40 * Math.sin(t))}L${n1(53 * Math.cos(t))} ${n1(53 * Math.sin(t))}`; }).join(''), 'none', K.o(2.2, 'opacity=".6"')) + P.Fr(0, 0, 34, '#d2435f', '#bbbbbb') + P.Fr(0, 0, 27, '#f4cf72') + K.p('M-15 0A15 15 0 0 1 15 0M-7 0A7 7 0 0 1 7 0', 'none', K.o(2.4, 'opacity=".6"')));
    // ── La consigne, sur une ardoise de jardinier. ──
    s += (nb ? '' : K.r(72, 224, 918, 150, '#243b2c', 14, `${RIEN} opacity=".3"`)) + K.r(66, 216, 918, 150, c('creme'), 14, K.o(4.6)) + K.consigne(80, 216, 890, 150, { z: 42, w: 700, lh: 1.1, a: 'center', v: 'center', ls: -.6 });
    // ── Les six parcelles. ──
    const L = NX * c0, H = NY * c0, X = [76, 544], Y = [404, 704, 1004], VOIT = 8;
    s += PARCELLES.map((p, i) => { const x = X[i % 2], y = Y[i / 2 | 0], pt = ([a, b]) => [a * c0, b * c0], bon = arbres(p)[0][0];
      let g = (nb ? '' : K.r(-VOIT + 6, -VOIT + 8, L + 2 * VOIT, H + 2 * VOIT, '#b08d52', 16, `${RIEN} opacity=".45"`)) + K.r(-VOIT, -VOIT, L + 2 * VOIT, H + 2 * VOIT, nb ? '#fff' : '#5da56c', 16, K.o(4)) + K.r(0, 0, L, H, c('herbe'), 6, nb ? K.o(2, '', '#b5b5b5') : RIEN);
      g += K.p(K.suite(NX - 1, j => `M${(j + 1) * c0} 0V${H}`).join('') + K.suite(NY - 1, j => `M0 ${(j + 1) * c0}H${L}`).join(''), 'none', K.o(2.2, '', c('trait')));
      g += K.corr(K.p(trace([p.A, p.B, p.C, bon].map(pt)), 'none', K.o(7, '', K.ROUGE)));
      g += arbres(p).map(([d, l], j) => { const [a, b] = pt(d); return arbre(a, b, 37, i * 5 + j * 3 + 2) + K.ro(a, b, 23, '#ffffff', K.o(3)) + K.t(a, b + 1, l, 38, { w: 900 }) + (j ? '' : K.corr(K.ro(a, b, 31, 'none', K.o(7, '', K.ROUGE)))); }).join('');
      g += ['A', 'B', 'C'].map((m, j) => { const [a, b] = pt(p[m]), [u, v] = p.e[j]; return (nb ? '' : K.ov(a + 5, b + 6, 12, 11, '#243b2c', `${RIEN} opacity=".3"`)) + K.ro(a, b, 11, c('bois'), K.o(3.6)) + K.ro(a, b, 3.4, E, RIEN) + K.t(a + u, b + v, m, 40, { w: 900, halo: c('herbe'), he: 9 }); }).join('');
      return K.g(x, y, g) + K.ro(x + 6, y + 6, 27, c('rose'), K.o(4)) + K.t(x + 6, y + 7, i + 1, 38, { w: 900 }); }).join('');
    // Des pétales tombés sur les chemins ; le chat au soleil.
    s += nb ? '' : K.suite(46, () => { const x = q(20, 1030), y = q(1300, 1500); return K.ov(x, y, 6, 3.6, '#fde1ea', `${RIEN} transform="rotate(${n1(q(0, 180))} ${n1(x)} ${n1(y)})"`); }).join('');
    s += K.g(914, 1412, chat(K, P), 1.1);
    return s + K.cases(1370, { cote: 104, jeu: 22, x: 444, z: 78, marque: 37, F: 'nunito', dessin: (x, y, w) => K.r(x - 8, y - 8, w + 16, w + 16, c('bois'), 8, K.o(4)) + K.r(x, y, w, w, '#ffffff', 4, K.o(4)) }) + K.pied({ z: 20, w: 700 }); },
  etapes: ['On trace [AB] et [BC]. Dans ABCD, on va de A à D comme on va de B à C : même déplacement, en carreaux. Parcelle 1 : de B à C, 2 carreaux à droite et 1 vers le haut ; de A, le même trajet mène à P.', 'Les deux autres arbres donnent ABDC et ADBC : des parallélogrammes aussi, mais les sommets ne se lisent plus dans le bon ordre. Attention au rhume : voilà le POLLEN.'] };
/** Un chat roulé en boule, vu de haut. */
function chat(K, P) { const nb = K.nb; return P.O('M-44 34q60 26 96 -8q-20 40 -96 8Z', '#243b2c', 'opacity=".3"') + P.Fv(0, 0, 54, 46, '#ee9a4d') + P.D('M-40 -22Q-20 -14 -16 4M-20 -38Q-2 -28 2 -10M6 -42Q22 -30 24 -14', 5, '#c26f29', '#777777') + P.T('M44 22C30 52 -30 54 -48 26C-54 14 -44 8 -36 16', 17, '#ee9a4d') + P.F('M8 6L6 -22L24 -10Q34 -12 42 -8L58 -20L58 8Q56 32 32 32Q10 30 8 6Z', '#f6b26e', '#ffffff') + K.p('M20 10q5 5 10 0M40 10q5 5 10 0M33 18l3 3l3 -3M22 22l-14 2M50 22l14 2', 'none', K.o(2.8)); }

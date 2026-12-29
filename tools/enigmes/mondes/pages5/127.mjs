// CLÔTURE OU GAZON ? — six clients ; chacun montre le plan de son terrain et dit ce qu'il lui faut. Une clôture, une haie, une bordure suivent le TOUR (en m) ; du gazon, des pavés, une bâche couvrent la SURFACE (en m²).
// Les pièges sont en rayon : 24 m ET 24 m², 35 m² pour qui sème au lieu de clôturer, 32 m² et 12 m² de même, 30 m² (côté penché), 12 m (triangle à paver).
// Unicité : verifier() relit côtés et aire sur les sommets TRACÉS, choisit d'après le mot du client, et exige un seul article à ce nombre ET à cette unité.
import { RIEN, aire, codePara, crayon, dist, doux, droit, etoile, hauteur, para, plus, rect, semis, trace } from '../outils-5-13.mjs';
const up = (Q, h) => plus(Q, 0, h);
// Chaque client : ce qu'il veut, ses sommets en m (origine en haut à gauche), s'il lui faut le tour, et l'échelle de son plan.
const CLIENTS = [{ v: 'une clôture', tour: true, Q: [[0, 0], [7, 0], [7, 5], [0, 5]], k: 21 }, { v: 'du gazon', tour: false, Q: [[0, 0], [6, 0], [6, 6], [0, 6]], k: 18 }, { v: 'des pavés', tour: false, Q: [[0, 0], [4, 3], [0, 3]], k: 33 },
  { v: 'une haie', tour: true, Q: up(para(8, 4, 5), 4), k: 20 }, { v: 'une bâche', tour: false, Q: up(para(6, 4, 5), 4), k: 23 }, { v: 'une bordure', tour: true, Q: [[0, 4], [6, 4], [3, 0]], k: 30 }];
const RAYON = [[[24, 'm', 'P'], [26, 'm', 'S'], [12, 'm', 'T'], [22, 'm', 'A'], [16, 'm', 'L']], [[32, 'm²', 'O'], [36, 'm²', 'E'], [24, 'm²', 'I'], [35, 'm²', 'N'], [6, 'm²', 'R']]];
const mesure = ({ Q, tour }) => tour ? [Q.reduce((s, p, i) => s + dist(p, Q[(i + 1) % Q.length]), 0), 'm'] : [aire(Q), 'm²'];
const article = (q) => { const [v, u] = mesure(q), L = RAYON.flat().filter(r => Math.abs(r[0] - v) < 1e-6 && r[1] === u); if (L.length !== 1) throw new Error(L.length + ' articles à ' + v + ' ' + u); return L[0]; };
export default { nom: 'Clôture ou gazon ?', reponse: 'PERSIL', dur: 2, maths: ['périmètre ou aire', 'unités m et m²'], mecanisme: 'le tour ou la surface', monde: 'une jardinerie orange vif, six clients à poils et à piquants, des rouleaux et des sacs', source: '5e, chapitre 13',
  police: 'rubik', polices: ['luckiest-guy'], C: { encre: '#1d2b22', orange: '#ff8142', creme: '#fff8e4', corr: '#c2006b' }, NB: { orange: '#ffffff', creme: '#ffffff' },
  consigne: 'Chaque client montre le plan de son terrain. Que faut-il calculer : le périmètre ou l’aire ? Trouve son article en rayon, et écris sa lettre.',
  pouce: 'Le client va-t-il faire le tour de son terrain, ou le recouvrir ?',
  verifier: () => CLIENTS.map(q => article(q)[2]).join(''),
  marque: (K, i) => K.t(0, 0, i + 1, 37, { w: 800, f: K.nb ? '#111' : '#fff8e4' }),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, n1 = K.n1, P = crayon(K, 3.8);
    // Le mur orange, la verrière, les grandes feuilles qui pendent.
    let s = K.fond(c('orange')) + (nb ? '' : K.p(K.suite(9, i => `M${-40 + i * 140} -40V1320`).join('') + 'M-40 320H1090M-40 640H1090M-40 960H1090', 'none', K.o(5, 'opacity=".22"', '#ffd9a8')));
    const feuille = (x, y, a, k, f) => K.g(x, y, P.F('M0 0C-46 -40 -58 -110 0 -170C58 -110 46 -40 0 0Z', f, '#f2f2f2', 3.4 / k) + K.p('M0 0V-150M0 -40L-28 -70M0 -40L28 -70M0 -78L-26 -106M0 -78L26 -106', 'none', K.o(3 / k, nb ? '' : 'opacity=".55"', nb ? '#aaa' : '#0f3d2b')), k, a);
    s += [[-20, 40, 118, 1, '#1f7a55'], [-24, 10, 96, .8, '#39a06b'], [1076, 300, -96, .95, '#1f7a55'], [1080, 340, -70, .8, '#39a06b'], [1070, 640, -88, .7, '#1f7a55'], [-20, 640, 84, .72, '#39a06b']].map(q => feuille(...q)).join('');
    // Le titre et son étiquette de prix.
    s += (nb ? '' : K.decor(K.t(77, 105, 'Clôture ou gazon ?', 78, { F: 'luckiest-guy', a: 'start', f: E, halo: E, he: 12 }))) + K.t(70, 98, 'Clôture ou gazon ?', 78, { F: 'luckiest-guy', a: 'start', f: nb ? '#111' : '#fff8e4', halo: nb ? '#fff' : E, he: 12 });
    s += K.g(908, 88, K.p('M-74 -8L-40 -44H70Q78 -44 78 -36V28Q78 36 70 36H-40Z', nb ? '#fff' : '#ffe14d', K.o(4.4)) + K.ro(-46, -4, 8, nb ? '#fff' : '#ff8142', K.o(3.4)) + K.t(18, -3, K.n, 50, { w: 900 }), 1, 6) + K.suite(3, i => K.g(852 + i * 44, 150 + i * 4, P.F('M-13 -8H13L9 15H-9Z', i < K.dur ? '#b7472a' : '#fff8e4', i < K.dur ? '#111111' : '#ffffff', 3) + K.p('M0 -8Q-2 -20 -11 -22M0 -10Q2 -22 11 -24', 'none', K.o(3.4)))).join('');
    s += P.F('M58 160H992V318H58Z', '#fff8e4', '#ffffff', 4.4).replace('M58 160H992V318H58Z', doux([[58, 172], [992, 166], [988, 320], [62, 324]], 10)) + K.consigne(76, 168, 898, 154, { z: 42, w: 600, lh: 1.16, a: 'center', v: 'center', ls: -1.2 });
    // Les six clients : la tête, les pattes sur le plan, le plan.
    CLIENTS.forEach((q, i) => { const x = 66 + (i % 3) * 312, y = 424 + Math.floor(i / 3) * 322, w = 294, h = 222, Q0 = q.Q.map(p => [p[0] * q.k, p[1] * q.k]), X = Q0.map(p => p[0]), bw = Math.max(...X), bh = Math.max(...Q0.map(p => p[1])); let g = K.g(w / 2, 0, tete(K, P, i));
      g += (nb ? '' : K.r(6, 8, w, h, E, 10, `${RIEN} opacity=".3"`)) + K.r(0, 0, w, h, nb ? '#fff' : '#fff8e4', 10, K.o(4.4));
      g += [-62, 62].map(d => pattes(K, P, i, w / 2 + d)).join('') + K.t(w / 2 + (i === 5 ? 21 : 12), 32, q.v, i === 5 ? 37 : 38, { w: 700 }) + K.ro(13, 13, 27, nb ? '#fff' : '#1f7a55', K.o(4)) + K.t(13, 14, i + 1, 38, { w: 800, f: nb ? '#111' : '#fff8e4' });
      const ox = (w - bw) / 2 + [-20, 0, 14, -6, -12, 0][i], oy = 60 + (h - 60 - (i === 1 ? 46 : 40) - bh) / 2, Q = plus(Q0, ox, oy), T = trace(Q), m = (a, b, v, d, tourne = false) => { const p = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], l = dist(a, b), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], an = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; return K.g(p[0] + n[0] * d, p[1] + n[1] * d, K.t(0, 0, v + ' m', 36.6, { w: 700 }), 1, tourne ? (Math.abs(an) > 90 ? an + 180 : an) : 0); };
      g += K.p(T, nb ? '#eeeeee' : ['#ffd8a6', '#cfe8a9', '#f6c6b8', '#cfe8a9', '#b9e0ea', '#ffe08f'][i], K.o(4.8));
      if (i === 0) g += K.suite(4, k => droit(K, Q[(k + 3) % 4], Q[k], Q[(k + 1) % 4], 12, 2.8)).join('') + m(Q[3], Q[2], 7, 22) + m(Q[2], Q[1], 5, 40);
      if (i === 1) g += K.suite(4, k => droit(K, Q[(k + 3) % 4], Q[k], Q[(k + 1) % 4], 12, 2.8) + egalite(K, Q[k], Q[(k + 1) % 4])).join('') + m(Q[3], Q[2], 6, 29);
      if (i === 2) g += droit(K, Q[0], Q[2], Q[1], 16, 3.4) + m(Q[2], Q[1], 4, 22) + m(Q[2], Q[0], 3, -38) + m(Q[0], Q[1], 5, -23, true);
      if (i === 3 || i === 4) { const H = [Q[3][0], Q[0][1]]; g += hauteur(K, Q[3], H, Q[1], { c: 13, e: 3.4, tir: '7 7' }) + K.t(H[0] + 40, (Q[3][1] + H[1]) / 2 - 3, '4 m', 36, { w: 700 }) + m(Q[0], Q[1], i === 3 ? 8 : 6, 22) + m(Q[1], Q[2], 5, 22, true) + codePara(K, Q, { b: .82, h: .8, c: .8, d: .5 }); }
      if (i === 5) g += hauteur(K, Q[2], [Q[2][0], Q[0][1]], Q[1], { c: 13, e: 3.4, tir: '7 7' }) + K.t(Q[2][0] - 33, Q[0][1] - 24, '4 m', 36, { w: 700 }).replace(/x="[^"]*"/, `x="${n1(Q[2][0] - 37)}"`) + m(Q[0], Q[1], 6, 22) + m(Q[2], Q[1], 5, -23, true) + egalite(K, Q[1], Q[2], .27) + egalite(K, Q[0], Q[2], .62);
      const [v, u] = mesure(q); g += K.corr(K.g(w - 50, h + 2, K.r(-62, -24, 124, 46, '#ffffff', 10, K.o(3, '', K.ROUGE)) + K.t(0, 0, v + ' ' + u, 36, { w: 800, f: K.ROUGE })));
      s += K.g(x, y, g, 1, 0); });
    // Le rayon : les rouleaux en haut, les sacs en bas.
    s += P.A('M-40 1138H1090V1160H-40Z', '#8a4a22', '#dddddd') + P.A('M-40 1300H1090V1640H-40Z', '#8a4a22', '#ffffff') + (nb ? K.li(-40, 1300, 1090, 1300, 5) : K.r(-40, 1160, 1130, 10, '#5f2f12', 0, `${RIEN} opacity=".45"`) + K.r(-40, 1300, 1130, 12, '#5f2f12', 0, RIEN));
    const pris = CLIENTS.map(q => article(q)[2]);
    RAYON.forEach((R, r) => R.forEach(([v, u, l], i) => { const x = 158 + i * 184, y = r ? 1300 : 1138; let g = '';
      if (!r) { const f = ['#3f8f6b', '#7a8b99', '#3f8f6b', '#7a8b99', '#3f8f6b'][i]; g += P.F('M-66 -8V-124H66V-8Q0 14 -66 -8Z', f, '#ffffff', 4) + K.dans('g' + i, '<path d="M-66 -8V-124H66V-8Q0 14 -66 -8Z"/>', K.p(K.suite(14, k => `M${-140 + k * 22} -130l140 140M${140 - k * 22} -130l-140 140`).join(''), 'none', K.o(2.4, '', nb ? '#bbb' : '#cfe3d6'))) + K.p('M-66 -8V-124H66V-8Q0 14 -66 -8Z', 'none', K.o(4)) + P.Fv(0, -124, 66, 17, f) + K.ov(0, -124, 40, 10, 'none', K.o(2.6)) + K.ov(0, -124, 16, 4, nb ? '#fff' : '#1d2b22', K.o(2)); }
      else { const f = ['#f0c33c', '#e4573d', '#58a7c4', '#f0c33c', '#e4573d'][i]; g += P.F('M-74 -6Q-82 -60 -70 -118Q-60 -126 -56 -142Q0 -132 56 -142Q60 -126 70 -118Q82 -60 74 -6Q0 8 -74 -6Z', f, '#ffffff', 4) + K.p('M-62 -122Q0 -112 62 -122', 'none', K.o(3)) + K.p('M-50 -134v10M-30 -132v10M-10 -131v10M10 -131v10M30 -132v10M50 -134v10', 'none', K.o(3)); }
      const yy = r ? -58 : -50; g += K.r(-85, yy - 40, 170, 78, '#ffffff', 10, K.o(3.6)) + K.t(-30, yy, `${v} ${u}`, u === 'm' ? 41 : 38, { w: 700, ls: -.6 }) + K.ro(53, yy - 1, 25, nb ? '#fff' : '#ffe14d', K.o(3.4)) + K.t(53, yy, l, 38, { w: 700 }) + K.corr(pris.includes(l) ? K.ro(53, yy - 1, 32, 'none', K.o(7, '', K.ROUGE)) : '');
      s += K.g(x, y, g); }));
    // Six pots de terre cuite : leur étiquette est la case.
    const X = K.suite(6, i => 140 + i * 154);
    s += X.map((x, i) => K.g(x, 0, P.F('M-66 1354H66L56 1486H-56Z', '#c9562f', '#ffffff', 4) + P.F('M-72 1311H72V1363H-72Z', '#a8431f', '#ffffff', 4))).join('');
    return s + K.cases(1370, { cote: 102, jeu: 52, z: 74, marque: 33, dessin: (x, y, w) => K.r(x, y, w, w, '#ffffff', 6, K.o(4.6)) }) + K.pied({ z: 21, w: 500, f: nb ? '#111' : '#fff8e4' }); },
  etapes: ['Clôture, haie, bordure font le TOUR : 7 + 5 + 7 + 5 = 24 m ; 8 + 5 + 8 + 5 = 26 m ; 5 + 5 + 6 = 16 m.', 'Gazon, pavés, bâche RECOUVRENT : 6 × 6 = 36 m² ; 4 × 3 : 2 = 6 m² ; 6 × 4 = 24 m².', '24 m et 24 m² sont tous deux en rayon, et ce n’est pas le même article : le mètre mesure une longueur, le mètre carré une surface. Le tout sent bon le PERSIL.'] };
/** Deux petits traits : des côtés de même longueur. */
function egalite(K, [a, b], [c, d], p = .5) { const l = Math.hypot(c - a, d - b), u = [(c - a) / l, (d - b) / l], x = a + (c - a) * p, y = b + (d - b) * p; return [-4, 4].map(k => K.p(`M${K.n1(x + u[0] * k - u[1] * 9)} ${K.n1(y + u[1] * k + u[0] * 9)}L${K.n1(x + u[0] * k + u[1] * 9)} ${K.n1(y + u[1] * k - u[0] * 9)}`, 'none', K.o(3))).join(''); }
const PELAGE = ['#4a4038', '#fffaf0', '#7fb069', '#e9c9a0', '#6fbf5a', '#c9c3d4'];
/** Les pattes d'un client, posées sur le haut de son plan. */
function pattes(K, P, i, x) { return P.Fv(x, 2, 19, 13, PELAGE[i], i === 0 ? '#999999' : '#ffffff', 3.4) + K.p(`M${x - 6} 3v8M${x + 6} 3v8`, 'none', K.o(2.6)); }
/** Les six têtes, le menton en (0, 0). */
function tete(K, P, i) { const E = K.encre, nb = K.nb, oeil = (x, y, r = 5) => K.ro(x, y, r, E, RIEN), f = PELAGE[i];
  if (i === 0) return P.F('M-56 6Q-76 -14 -58 -34Q-66 -60 -38 -64Q-22 -84 0 -72Q22 -84 38 -64Q66 -60 58 -34Q76 -14 56 6Z', '#fffaf0') + P.F('M-28 6Q-34 -44 0 -48Q34 -44 28 6Z', f, '#cccccc') + P.F('M-30 -34Q-58 -40 -56 -20Q-40 -14 -28 -24ZM30 -34Q58 -40 56 -20Q40 -14 28 -24Z', f, '#cccccc', 3) + K.ro(-11, -24, 7, '#fff', RIEN) + K.ro(11, -24, 7, '#fff', RIEN) + oeil(-10, -23, 4) + oeil(12, -23, 4);
  if (i === 1) return P.F('M-44 -58Q-62 -66 -56 -84Q-46 -70 -32 -70ZM44 -58Q62 -66 56 -84Q46 -70 32 -70Z', '#f0dcae') + P.F('M-42 -46Q-78 -56 -80 -36Q-60 -22 -38 -32ZM42 -46Q78 -56 80 -36Q60 -22 38 -32Z', '#8a5a3c', '#cccccc') + P.F('M-42 6V-52Q-40 -74 0 -74Q40 -74 42 -52V6Z', f) + P.F('M4 -73Q40 -74 42 -52V-28Q10 -26 4 -73Z', '#8a5a3c', '#cccccc', 3) + oeil(-18, -42) + (nb ? oeil(22, -44) : K.ro(22, -44, 6, '#fff', RIEN) + oeil(22, -44, 4)) + P.F('M-46 8Q-50 -24 0 -24Q50 -24 46 8Z', '#ffc2b5') + oeil(-14, -10, 4) + oeil(14, -10, 4);
  if (i === 2) return P.F('M-78 8Q-74 -50 0 -52Q74 -50 78 8Z', '#a8743f', '#dddddd') + K.p('M-40 -40L-52 4M40 -40L52 4', 'none', K.o(3)) + P.F('M-32 8Q-40 -72 0 -76Q40 -72 32 8Z', f) + K.ro(-14, -44, 14, '#fff', K.o(3.4)) + K.ro(14, -44, 14, '#fff', K.o(3.4)) + oeil(-12, -43) + oeil(16, -43) + K.p('M-12 -18Q0 -8 12 -18', 'none', K.o(3.4));
  if (i === 3) return P.F('M-66 8L-82 -6L-64 -16L-78 -36L-56 -38L-62 -60L-40 -56L-38 -80L-18 -68L-6 -88L8 -70L26 -84L32 -62L54 -66L52 -44L74 -42L64 -20L82 -10L66 8Z', '#7a5238', '#dddddd') + P.F('M-40 8Q-46 -46 0 -46Q46 -46 40 8Z', f) + oeil(-17, -22) + oeil(17, -22) + P.Fv(0, -6, 9, 7, '#3b2a20', '#111111', 2);
  if (i === 4) return P.Fr(-26, -56, 20, f) + P.Fr(26, -56, 20, f) + P.F('M-60 8Q-68 -48 0 -52Q68 -48 60 8Z', f) + K.ro(-26, -58, 11, '#fff', K.o(3)) + K.ro(26, -58, 11, '#fff', K.o(3)) + oeil(-23, -57) + oeil(29, -57) + K.p('M-38 -20Q0 2 38 -20', 'none', K.o(4)) + oeil(-6, -34, 2.4) + oeil(6, -34, 2.4);
  return P.F('M-30 -40Q-44 -92 -26 -98Q-6 -94 -8 -44ZM30 -40Q44 -92 26 -98Q6 -94 8 -44Z', f) + P.F('M-24 -52Q-30 -84 -24 -86Q-14 -80 -15 -50ZM24 -52Q30 -84 24 -86Q14 -80 15 -50Z', '#f6b7b0', '#ffffff', 2.4) + P.F('M-42 8Q-50 -52 0 -54Q50 -52 42 8Z', f) + oeil(-17, -28) + oeil(17, -28) + P.F('M-7 -16H7L0 -7Z', '#e4573d', '#111111', 2) + K.p('M-20 -8L-46 -14M-20 -3L-46 0M20 -8L46 -14M20 -3L46 0', 'none', K.o(2.6)); }

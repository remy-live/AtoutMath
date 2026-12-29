// LA TÊTE EN BAS — la charpente d'une grange : des triangles emboîtés, cinq angles numérotés, le premier déjà fait. Chaque angle trouvé sert plus loin ; la chauve-souris qui porte la mesure donne sa lettre.
// Allégée après la première lecture : l'angle 1 est donné (95°, lettre S), 40° est écrit aux deux bouts du toit isocèle, et c'est dit dans le ciel. Il reste quatre calculs d'une ligne.
// Les pièges : 135 (ne soustraire qu'un angle), 140 (oublier de partager en deux), 45 et 40 (recopier un angle donné), 110. Les deux pentes sont égales : la flèche en mesure toute la longueur, pour qu'on ne lise pas le code sur un morceau.
// Unicité : la charpente est tracée à ses vraies mesures ; verifier() lit les cinq angles sur le dessin, vérifie les données (40°, 45°, angle droit, longueurs égales) et refait le raisonnement par le calcul ; chaque mesure est sur une chauve-souris et une seule.
import { M, RIEN, alea, angle, crayon, dansAngle, dist, doux, egal, mesure, seul, signes } from '../outils-6-16.mjs';
const Y = 722, L0 = 443, H = [525, Y], A = [525 - L0, Y], B = [525 + L0, Y], S = [525, Y - L0 * Math.tan(40 * Math.PI / 180)];
const R = Math.PI / 180, sur = (P, Q, d) => { const l = dist(P, Q); return [P[0] + (Q[0] - P[0]) * d / l, P[1] + (Q[1] - P[1]) * d / l]; }, P = sur(A, S, L0 * Math.sin(45 * R) / Math.sin(95 * R)), Q = sur(B, S, L0);
const CHERCHE = [[A, P, H], [H, P, S], [P, S, H], [B, Q, H], [Q, H, S]], BETES = [[20, 'R'], [40, 'I'], [45, 'T'], [50, 'N'], [70, 'A'], [85, 'O'], [95, 'S'], [110, 'U'], [135, 'L'], [140, 'M']];
const bete = (m) => seul(BETES, b => b[0] === m, 'chauve-souris à ' + m);
export default { nom: 'La tête en bas', reponse: 'SONAR', dur: 2, maths: ['angles d’un triangle, isocèle, rectangle : de proche en proche'], mecanisme: 'des angles de poutre en poutre', monde: 'la charpente d’une grange, la nuit, un dortoir de chauves-souris', source: '6e, chapitre 16',
  police: 'overpass', polices: ['lilita-one'], C: { encre: '#1c1a3a', nuit: '#232a5c', lueur: '#ffe7a3', planche: '#e0a45c', poutre: '#a4602f', lilas: '#bba9dc', prune: '#7a659f', creme: '#fff8e6', corr: '#c8102e' }, NB: { nuit: '#ffffff', lueur: '#ffffff', planche: '#ffffff', poutre: '#ffffff', lilas: '#ffffff', prune: '#dddddd', creme: '#ffffff' },
  consigne: 'Dans chaque angle numéroté dort la <span style="white-space:nowrap">chauve-souris</span> qui porte sa mesure. Calcule ces angles dans l’ordre et écris leurs lettres.', pouce: 'Cherche un angle plat, un angle droit, puis un triangle qui a deux côtés de même code.',
  verifier: () => { const m = (a, s, b, v) => { if (Math.abs(mesure(a, s, b) - v) > .02) throw new Error(`${v}° attendus, ${mesure(a, s, b)} dessinés`); }; m(S, A, H, 40); m(S, B, H, 40); m(A, H, P, 45); m(A, H, S, 90); if (Math.abs(dist(S, A) - dist(S, B)) > .01 || Math.abs(dist(B, H) - dist(B, Q)) > .01) throw new Error('longueurs');
    const a1 = 180 - 40 - 45, a2 = 180 - a1, a3 = 180 - 90 - 40, a4 = (180 - 40) / 2, a5 = 90 - a4, T = [a1, a2, a3, a4, a5]; CHERCHE.forEach((c, i) => m(...c, T[i])); return T.map(t => bete(t)[1]).join(''); },
  marque: (K, i) => lanterne(K, 0, 0, i + 1),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, n1 = K.n1, G = 'lilita-one', { A: Ap, F, Fr, Fv, T, D, O, C } = crayon(K, 4), q = alea(158);
    // La nuit, ses étoiles, la lune.
    let s = K.fond(nb ? '#fff' : K.degrade('nuit', [[0, '#151a40'], [.35, '#343b7c']])) + C(K.suite(120, () => { const x = q(-20, 1070), y = q(-10, 660); return x > 50 && x < 1000 && y > 40 && y < 440 || y > 480 && x > 60 && x < 990 ? '' : K.ro(x, y, q(1.4, 3.6), '#fff4c9', `${RIEN} opacity="${n1(q(.4, 1))}"`); }).join('') + K.ro(912, 108, 96, '#fff1b8', `${RIEN} opacity=".18"`));
    s += Fr(912, 108, 62, '#fff1b8', '#ffffff', nb ? 4 : 0.1) + C([[-34, -24, 12], [30, 30, 15], [36, -30, 8]].map(([u, v, r]) => K.ro(912 + u, 108 + v, r, '#f3dc8e', RIEN)).join('')) + K.t(912, 111, K.n, 58, { F: G });
    s += signes(K, 702, 108, 52, (p) => F('M0 -8C6 -18 14 -20 24 -18C20 -8 22 2 22 10C14 4 8 6 0 14C-8 6 -14 4 -22 10C-22 2 -20 -8 -24 -18C-14 -20 -6 -18 0 -8Z', p ? c('lilas') : 'none', p ? '#111111' : '#ffffff', nb ? 3 : 0.1) + (nb ? '' : K.p('M0 -8C6 -18 14 -20 24 -18C20 -8 22 2 22 10C14 4 8 6 0 14C-8 6 -14 4 -22 10C-22 2 -20 -8 -24 -18C-14 -20 -6 -18 0 -8Z', 'none', K.o(3.4, '', '#bba9dc'))));
    // Le titre : la moitié dort comme les habitantes.
    s += K.t(66, 106, 'La tête', 96, { F: G, a: 'start', f: nb ? '#111' : '#ffd766' }) + `<g transform="rotate(180 498 106)">${K.t(498, 106, 'en bas', 96, { F: G, f: nb ? '#111' : c('lilas') })}</g>`;
    s += K.consigne(66, 172, 918, 156, { z: 42, w: 600, lh: 1.16, f: nb ? '#111' : c('creme'), v: 'top' });
    // ── La grange : le pignon éclairé, le mur de planches. ──
    s += Ap(`M${A[0]} ${Y}H${B[0]}V1640H${A[0]}Z`, c('planche')) + C(K.p(K.suite(8, i => `M${A[0] + 98 * (i + 1)} ${Y}V1300`).join(''), 'none', K.o(4, 'opacity=".5"', '#b87a3c')));
    s += K.p(`M${M(A)}L${M(S)}L${M(B)}Z`, c('lueur'), RIEN) + C(K.dans('pignon', `<path d="M${M(A)}L${M(S)}L${M(B)}Z"/>`, K.ro(525, Y - 60, 250, '#fff6d6', `${RIEN} opacity=".9"`)));
    // Les poutres.
    const tr = (a, b, z = 15) => K.p(`M${M(a)}L${M(b)}`, 'none', K.o(z + 7)) + K.p(`M${M(a)}L${M(b)}`, 'none', K.o(z, '', c('poutre')));
    s += tr(H, P, 9) + tr(H, Q, 9) + tr(S, [525, Y + 60], 11) + tr([A[0] - 26, Y], [B[0] + 26, Y], 17) + tr(sur(S, A, dist(S, A) + 30), S, 17) + tr(sur(S, B, dist(S, B) + 30), S, 17) + tr([A[0], Y], S, 17);
    // Le même code, le long des deux pentes : la flèche en mesure toute la longueur.
    const cl = nb ? '#111' : '#ffd766', dehors = (X, g) => { const u = [(X[0] - S[0]) / dist(S, X), (X[1] - S[1]) / dist(S, X)], n = [-u[1] * g, u[0] * g], k = 44, a = [S[0] + n[0] * k + u[0] * 14, S[1] + n[1] * k + u[1] * 14], b = [X[0] + n[0] * k + u[0] * 6, X[1] + n[1] * k + u[1] * 6], pt = (P, d) => `M${n1(P[0] - u[0] * d * 16 + n[0] * 10)} ${n1(P[1] - u[1] * d * 16 + n[1] * 10)}L${M(P)}L${n1(P[0] - u[0] * d * 16 - n[0] * 10)} ${n1(P[1] - u[1] * d * 16 - n[1] * 10)}`; return K.p(`M${M(a)}L${M(b)}${pt(a, -1)}${pt(b, 1)}`, 'none', K.o(4.4, '', cl)) + egal(K, a, b, 1, { f: cl, e: 5, h: 13 }); };
    s += dehors(A, 1) + dehors(B, -1) + egal(K, B, Q, 2, { f: nb ? '#111' : c('creme'), e: 5, h: 15, pas: 13 }) + egal(K, H, B, 2, { f: nb ? '#111' : c('creme'), e: 5, h: 15, pas: 13 });
    // Les données : 40°, 65°, l'angle droit sous l'entrait ; puis les cinq angles numérotés.
    s += angle(K, A, H, [525, Y + 60], { droit: true, r: 62, e: 5 });
    const ecrit = (a, x, b, t, r) => { const p = dansAngle(a, x, b, 70, 30, 15, r + 6); return angle(K, a, x, b, { r, e: 4.4 }) + K.t(p[0], p[1] + 2, t, 40, { w: 800 }); };
    s += ecrit(H, A, S, '40°', 78) + ecrit(S, B, H, '40°', 78) + ecrit(A, H, P, '45°', 60);
    s += CHERCHE.map(([a, x, b], i) => { const d = [62, 66, 92, 66, 164][i], u = [(a[0] - x[0]) / dist(a, x) + (b[0] - x[0]) / dist(b, x), (a[1] - x[1]) / dist(a, x) + (b[1] - x[1]) / dist(b, x)], l = Math.hypot(...u), r = d - 32, m = [x[0] + u[0] / l * d, x[1] + u[1] / l * d]; return angle(K, a, x, b, { r: Math.max(r, 30), e: 4.4, plein: nb ? '#ddd' : '#ffb347' }) + lanterne(K, ...m, i + 1); }).join('');
    // L'angle 1, déjà trouvé, et le mot sur le toit.
    s += K.t(P[0] - 2, P[1] + 113, '95°', 40, { w: 800, f: nb ? '#555' : '#c2571a' }) + K.t(190, 396, 'toit isocèle', 38, { w: 700, f: cl }) + K.t(848, 396, 'l’angle 1 est fait', 36, { w: 700, f: cl });
    s += [A, B, S, H, P, Q].map(p => K.ro(p[0], p[1], 5, '#fff', K.o(3))).join('');
    // ── Les dormeuses : dix, sur deux poutres. ──
    const RY = [786, 1046]; s += tr([A[0] + 4, RY[0]], [B[0] - 4, RY[0]], 15) + tr([A[0] + 4, RY[1]], [B[0] - 4, RY[1]], 15) + BETES.map(([m, l], i) => dormeuse(154 + (i % 5) * 185.5, RY[i < 5 ? 0 : 1] + 12, m, l, i)).join('');
    s += K.corr(CHERCHE.map((_, i) => { const v = [95, 85, 50, 70, 20][i], j = BETES.findIndex(b => b[0] === v), x = 154 + (j % 5) * 185.5, y = RY[j < 5 ? 0 : 1] + 12; return K.ro(x, y + 64, 38, 'none', K.o(8, '', K.ROUGE)) + K.ro(x + 62, y + 30, 23, '#fff', K.o(4, '', K.ROUGE)) + K.t(x + 62, y + 32, i + 1, 36, { w: 800, f: K.ROUGE }); }).join(''));
    s += Ap('M-40 1302H1090V1640H-40Z', c('nuit')) + K.p('M-40 1302H1090', 'none', K.o(5));
    return s + K.cases(1356, { cote: 114, jeu: 56, marque: 30, z: 86, dessin: (x, y, k, i) => F(doux([[x, y], [x + k, y], [x + k, y + k], [x, y + k]], 16), '#ffffff', '#ffffff', 5) + (i || K.corr('oui') ? '' : K.t(x + k / 2, y + k / 2 + 1, 'S', 86, { w: 700, f: nb ? '#777' : '#e08a3c' })) }) + K.pied({ z: 20, w: 600, f: nb ? '#111' : c('creme') });
    /** Une dormeuse : les pieds à la poutre, les ailes en couverture, la tête en bas. (x, y) : sous la poutre. */
    function dormeuse(x, y, m, l, i) { const f = ['#bba9dc', '#d9c3a5', '#a9bfe0'][i % 3], g = ['#8d76b8', '#b0916a', '#7a94bf'][i % 3]; let t = K.p('M-16 -4V18M16 -4V18', 'none', K.o(8, '', nb ? '#111' : '#5a4a78'));
      t += [-1, 1].map(d => F(`M${d * 10} 168C${d * 14} 196 ${d * 26} 212 ${d * 40} 220C${d * 48} 202 ${d * 48} 180 ${d * 36} 158Z`, g, '#dddddd', 4)).join('') + F('M-42 150C-42 124 42 124 42 150C42 186 24 200 0 200C-24 200 -42 186 -42 150Z', f, '#ffffff', 4.4);
      t += F('M-22 12C-52 20 -72 60 -70 100C-68 134 -40 146 0 146C40 146 68 134 70 100C72 60 52 20 22 12Q0 20 -22 12Z', f, '#ffffff', 4.6) + K.p(`M-22 14C-40 40 -52 90 -46 140M22 14C40 40 52 90 46 140`, 'none', K.o(3.4, '', nb ? '#777' : g));
      t += K.p('M-26 168q8 -8 16 0M10 168q8 -8 16 0', 'none', K.o(3.6)) + K.p('M-5 182H5L0 176Z', E, RIEN) + K.p('M-10 190l3 -6l3 6M4 190l3 -6l3 6', '#ffffff', K.o(2.4));
      return K.g(x, y, t) + K.ro(x, y + 64, 30, '#ffffff', K.o(4)) + K.t(x, y + 67, l, 47, { w: 800 }) + K.t(x + 4, y + 120, m + '°', 40, { w: 800 }); } },
  etapes: ['Angle 1 : déjà fait, dans le petit triangle de gauche, 180 − 40 − 45 = 95, S. Angle 2 : sur la poutre, angle plat, 180 − 95 = 85, O. Angle 3 : dans le triangle rectangle, 180 − 90 − 40 = 50, N.', 'Angle 4 : le petit triangle de droite est isocèle, 40° au sommet principal, (180 − 40) : 2 = 70, A. Angle 5 : avec l’angle droit, 90 − 70 = 20, R.', 'Pour voler dans le noir, la chauve-souris a mieux qu’une lampe : son SONAR.'] };
/** Un numéro, dans la lumière d'une petite lampe ronde. */
function lanterne(K, x, y, n) { return K.ro(x, y, 26, K.nb ? '#fff' : '#ffb347', K.o(4)) + K.t(x, y + 2, n, 40, { w: 900 }); }

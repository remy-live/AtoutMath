// LE TRIANGLE MENTEUR — cinq procès devant une juge chouette. À chaque fois, deux croquis de triangle : dans l'un, les trois angles font 180° ; dans l'autre, non. On écrit la lettre du menteur.
// Les dessins sont des croquis à main levée (c'est écrit) : l'œil ne dit rien, il faut additionner. De plus en plus serré : 190°, 170° (avec un angle droit à lire sur son petit carré), 190°, 190°, puis 179°.
// Unicité : verifier() additionne les mesures ÉCRITES : exactement un menteur par procès ; aucun mélange de lettres ne fait un autre mot (dictionnaire).
import { RIEN, angle, centre, crayon, dansAngle, doux, mainLevee, plus, seul, signes, tri } from '../outils-6-16.mjs';
// Chaque procès : à gauche, à droite ; [lettre, angle à gauche, angle à droite, angle en haut]. Un 90 est dessiné par son petit carré.
const PROCES = [[['O', 40, 60, 80], ['A', 55, 50, 85]], [['V', 90, 30, 50], ['T', 35, 90, 55]], [['I', 65, 35, 80], ['E', 65, 40, 85]], [['U', 54, 58, 78], ['S', 62, 48, 70]], [['R', 47, 41, 92], ['X', 37, 58, 84]]];
const somme = (t) => t[1] + t[2] + t[3], ment = (t) => somme(t) !== 180, menteur = (p) => seul(p, ment, 'menteur');
export default { nom: 'Le triangle menteur', reponse: 'AVEUX', dur: 2, maths: ['somme des angles d’un triangle : contrôler'], mecanisme: 'démasquer la somme fausse', monde: 'un tribunal de chouettes, boiseries, perruque et croquis d’audience', source: '6e, chapitre 16',
  police: 'stix-two-text', polices: ['abril-fatface'], C: { encre: '#2a1a1c', mur: '#7c2b36', fonce: '#5f1e29', bois: '#a8693c', clair: '#d39a5f', or: '#ecb84b', papier: '#fff9ec', corr: '#0b57b8' }, NB: { mur: '#ffffff', fonce: '#ffffff', bois: '#ffffff', clair: '#ffffff', or: '#ffffff', papier: '#ffffff' },
  consigne: 'À chaque procès, un des deux triangles ment : ses trois angles ne font pas 180°. Écris la lettre du menteur.', pouce: 'Additionne les trois angles de chaque triangle. Et le petit carré, combien vaut-il ?',
  verifier: () => PROCES.map(p => menteur(p)[0]).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, n1 = K.n1, G = 'abril-fatface', { A, F, Fr, Fv, Fq, T, D, O, C } = crayon(K, 4), q = K.alea(156), Y0 = 398, H = 183;
    // Le prétoire : velours bordeaux, boiseries.
    let s = K.fond(c('mur')) + C(K.p(K.suite(14, i => `M${i * 82 - 14} -40V1640`).join(''), 'none', K.o(20, 'opacity=".5"', '#6d2430')));
    // La tribune de la juge, à droite.
    s += juge(862, 350);
    s += K.t(66, 100, 'Le triangle menteur', 68, { F: G, a: 'start', f: nb ? '#111' : '#ffdc8f' });
    s += K.consigne(66, 140, 640, 192, { z: 42, w: 600, lh: 1.1, v: 'center', f: nb ? '#111' : c('papier') });
    s += F(doux([[66, 340], [648, 340], [648, 390], [66, 390]], 8), c('or'), '#ffffff', 4)  + K.t(357, 367, 'croquis d’audience, à main levée', 37, { w: 700 });
    // ── Les cinq procès : une barre, deux témoins, leurs croquis. ──
    s += PROCES.map((p, i) => { const y = Y0 + i * H, b = y + 174, L = menteur(p); return A(`M-40 ${y + 8}H1090V${b}H-40Z`, i % 2 ? '#8d3440' : c('mur'), '#ffffff', 'opacity="1"') + F(`M-40 ${b - 8}H1090V${b + 10}H-40Z`, c('clair'), '#ffffff', 3.6) + p.map((t, k) => croquis(t, k, i, y) + temoin(k ? 916 : 134, b - 8, k, i, t[0]) + (t === L ? K.corr(K.ro(k ? 916 : 134, b - 58, 38, 'none', K.o(8, '', K.ROUGE)) + K.t((k ? 709 : 341) + (t[1] > t[2] ? 78 : -78), y + 34, somme(t) + '°', 38, { w: 700, f: K.ROUGE, halo: '#fff9ec', he: 8 })) : '')).join('') + K.p(`M525 ${y + 10}V${b - 8}`, 'none', K.o(10, '', nb ? '#999' : '#a8693c')) + Fr(525, y + 88, 31, c('or')) + K.t(525, y + 90, i + 1, 44, { F: G }); }).join('');
    // Le greffe.
    s += A(`M-40 1322H1090V1640H-40Z`, c('bois')) + C(K.p('M-40 1322H1090V1334H-40Z', '#d39a5f', RIEN) + K.p('M-40 1492H1090', 'none', K.o(4, '', '#7a4726')));
    return s + K.cases(1358, { x: 556, cote: 112, jeu: 64, z: 86, dessin: (x, y, k, i) => Fr(x - 32, y + k / 2, 27, c('or')) + K.t(x - 32, y + k / 2 + 2, i + 1, 38, { F: G }) + F(doux([[x, y], [x + k, y], [x + k, y + k], [x, y + k]], 6), '#ffffff', '#ffffff', 5) }) + K.pied({ z: 20, w: 600, f: nb ? '#111' : '#2a1a1c' });
    /** Un croquis épinglé : le triangle tracé d'une main qui tremble, ses trois mesures. */
    function croquis([, a, b, h], k, i, y) { const X = k ? 709 : 341, W2 = 146, m = 180 / (a + b + h), Q0 = tri(a * m, b * m, 100), et = (j) => Math.max(...Q0.map(p => p[j])) - Math.min(...Q0.map(p => p[j])), z = Math.min(262 / et(0), 142 / et(1)), Q = plus(centre(Q0), X, y + 88, z), t = K.alea(i * 7 + k * 3 + 5);
      let g = C(K.p(`M${X - W2 + 5} ${y + 14}h${2 * W2}v150h${-2 * W2}Z`, '#3c1018', `${RIEN} opacity=".45"`)) + K.g(X, y + 87, F(`M${-W2} -77L${W2} -79L${W2 - 2} 78L${-W2 + 2} 76Z`, c('papier'), '#ffffff', 3.6), 1, (k ? -1 : 1) * (i % 2 ? .6 : -.6));
      g += K.p(mainLevee(Q, t, 5), nb ? 'none' : '#f4e3c8', K.o(5.5)) + C(K.p(mainLevee(Q, K.alea(i * 5 + k + 40), 6), 'none', K.o(2, 'opacity=".45"')));
      g += [a, b, h].map((v, j) => { const S = Q[j], U = Q[(j + 1) % 3], V = Q[(j + 2) % 3]; if (v === 90) return angle(K, U, S, V, { droit: true, r: 48, e: 4.4 }); const P = dansAngle(U, S, V, String(v).length * 18 + 14, 27, 7, v > 75 ? 26 : 36); return angle(K, U, S, V, { r: v > 75 ? 24 : 34, e: 4 }) + K.t(P[0] + 2, P[1] + 2, v + '°', 37, { w: 700 }); }).join('');
      return g + Fr(X + (Q[2][0] > X ? -128 : 128), y + 16, 8, '#0f8b8d', '#bbbbbb', 3); }
    /** Une chouette témoin sur la barre, sa lettre au plastron ; elle regarde la juge. (x, y) : ses pattes. */
    function temoin(x, y, k, i, l) { const f = [['#c98f5a', '#f3dcb8'], ['#8c93a3', '#e6e9ee'], ['#fffaf0', '#ffffff'], ['#b0643f', '#f2cfa9'], ['#6f5a52', '#e2d2c4']][(i * 2 + k * 3) % 5], g = k ? -1 : 1; let h = K.p('M-20 0V10M-10 0V10M10 0V10M20 0V10', 'none', K.o(6, '', nb ? '#111' : '#ecb84b'));
      h += F('M-52 -4C-66 -60 -62 -112 -46 -132C-26 -156 26 -156 46 -132C62 -112 66 -60 52 -4Q0 10 -52 -4Z', f[0], '#ffffff', 4.4) + F('M-52 -6C-72 -40 -70 -74 -58 -90C-46 -66 -42 -34 -42 -4ZM52 -6C72 -40 70 -74 58 -90C46 -66 42 -34 42 -4Z', f[0], '#dddddd', 4);
      h += F('M0 -88C-14 -86 -46 -90 -46 -114C-46 -140 -14 -142 0 -128C14 -142 46 -140 46 -114C46 -90 14 -86 0 -88Z', f[1], '#ffffff', 3.4) + [-1, 1].map(d => K.ro(d * 23, -114, 15, '#ffffff', K.o(3.4)) + K.ro(d * 23 + g * 5, -118, 8, E, RIEN) + K.ro(d * 23 + g * 5 + 3, -121, 2.6, '#fff', RIEN)).join('') + F('M-7 -112H7L0 -94Z', '#ecb84b', '#ffffff', 3);
      return K.g(x, y, h) + K.ro(x, y - 50, 31, '#ffffff', K.o(4)) + K.t(x, y - 48, l, 48, { w: 700 }); }
    /** La juge : perruque à rouleaux, robe noire, rabat, marteau. (x, y) : le dessus de sa tribune. */
    function juge(x, y) { const N = nb ? '#ffffff' : '#2f2430', R = nb ? '#ffffff' : '#fffaf0'; let g = '';
      g += F('M-104 8C-120 -60 -96 -106 -56 -116H56C96 -106 120 -60 104 8Z', N, '#ffffff', 5) + F('M-20 -116H20L26 -44Q0 -34 -26 -44Z', R, '#ffffff', 4) + K.p('M0 -112V-42', 'none', K.o(3));
      g += F('M-84 -170C-84 -232 -44 -262 0 -262C44 -262 84 -232 84 -170C84 -124 44 -100 0 -100C-44 -100 -84 -124 -84 -170Z', '#c98f5a', '#ffffff', 5) + F('M0 -122C-20 -112 -72 -122 -72 -166C-72 -210 -22 -214 0 -190C22 -214 72 -210 72 -166C72 -122 20 -112 0 -122Z', '#f6e2c0', '#ffffff', 4);
      g += [-1, 1].map(d => K.ro(d * 35, -168, 25, '#ffffff', K.o(4.4)) + K.ro(d * 35 - 7, -160, 13, nb ? '#111' : '#2a1a1c', RIEN) + K.ro(d * 35 - 2, -165, 4.4, '#fff', RIEN) + K.p(`M${d * 14} -198L${d * 58} -${d < 0 ? 204 : 204}`, 'none', K.o(7))).join('') + F('M-12 -164H12L0 -132Z', c('or'), '#ffffff', 4);
      g += [[-86, -222], [-100, -184], [-98, -144], [86, -222], [100, -184], [98, -144], [-62, -254], [-22, -270], [22, -270], [62, -254]].map(([u, v]) => K.ro(u, v, 23, R, K.o(4)) + K.p(`M${u - 9} ${v + 1}a9 9 0 1 1 9 9a5 5 0 1 1 1 -8`, 'none', K.o(3))).join('');
      g += K.g(118, -58, F('M-7 4H7V72H-7Z', c('clair'), '#ffffff', 4) + F('M-36 -28H36V6H-36Z', c('bois'), '#ffffff', 4.4) + F('M-42 -32H-30V10H-42ZM30 -32H42V10H30Z', c('clair'), '#ffffff', 4), .8, 24) + F('M84 -22C98 -34 120 -28 124 -10C112 4 92 4 84 -6Z', '#c98f5a', '#ffffff', 4.4);
      g += F('M-164 6H150V46H-164Z', c('bois'), '#ffffff', 4.4) + C(K.p('M-158 14H144', 'none', K.o(4, 'opacity=".5"', '#fff'))) + F(doux([[-162, -52], [-84, -52], [-84, 4], [-162, 4]], 6), c('or'), '#ffffff', 4) + K.t(-123, -21, K.n, 40, { F: G }) + signes(K, -44, 27, 44, (p) => F('M-15 -9H15V5H-15Z', p ? c('or') : '#fff9ec', p ? '#111111' : '#ffffff', 3) + K.p('M0 5V15', 'none', K.o(5)));
      return K.g(x, y, g, .93); } },
  etapes: ['1 : 55 + 50 + 85 = 190, A ment. 2 : le petit carré vaut 90°, et 90 + 30 + 50 = 170, V ment. 3 : 65 + 40 + 85 = 190, E ment.', '4 : 54 + 58 + 78 = 190, U ment. 5 : 37 + 58 + 84 = 179. Il ne manque qu’un degré, mais X ment.', 'Les cinq autres font bien 180°. La juge a gagné : les menteurs passent aux AVEUX.'] };

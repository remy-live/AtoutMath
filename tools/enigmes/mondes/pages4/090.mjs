// LA VILLE EN SILHOUETTE — cinq quartiers vus du dessus : chaque case dit combien d'étages a sa tour. On se met devant, là où est l'œil : de chaque colonne, on ne voit que la tour la plus haute.
// Les pièges : ne regarder que la rangée de devant (L), ou lire de droite à gauche (A et S sont les reflets de M et de T).
// L'unicité : verifier() prend le plus grand de chaque colonne du plan DESSINÉ et exige qu'une seule des huit silhouettes DESSINÉES lui corresponde.
import { cubes } from '../maths.mjs'; import { RIEN, pinceau, titre } from '../outils-4H.mjs';
// Un plan : la rangée du fond, puis celle de devant. Une silhouette : trois hauteurs, de gauche à droite.
const PLANS = [[[2, 1, 1], [1, 4, 1]], [[3, 1, 2], [1, 1, 4]], [[4, 1, 2], [2, 3, 1]], [[1, 3, 1], [1, 2, 3]], [[4, 1, 2], [2, 2, 4]]], VUES = [['A', [1, 4, 2]], ['T', [4, 3, 2]], ['E', [3, 1, 4]], ['O', [4, 2, 4]], ['L', [1, 1, 4]], ['M', [2, 4, 1]], ['S', [2, 3, 4]], ['R', [1, 3, 3]]], EXEMPLE = [[1, 3, 1], [2, 1, 1]];
const face = (p) => p[0].map((v, i) => Math.max(...p.map(r => r[i]))), vue = (p) => { const f = face(p).join(), L = VUES.filter(v => v[1].join() === f); if (L.length !== 1) throw new Error(f + ' : ' + L.length + ' silhouettes'); return L[0]; };
export default { nom: 'La ville en silhouette', reponse: 'METRO', dur: 3, maths: ['vue de face, vue du dessus', 'solides et assemblages de cubes'], mecanisme: 'le plan devient une silhouette', monde: 'une ville de papier millimétré, au soleil corail', source: 'classe 90',
  police: 'space-grotesk', polices: ['unbounded'], C: { encre: '#1d2a52', papier: '#fff5ec', ligne: '#ffc9b8', corail: '#ff6f59', tour: '#27407c', tour2: '#3d62a8', tour3: '#6d93cf', creme: '#fffdf8', jaune: '#ffd873', menthe: '#a5dfd2', corr: '#c4007a' }, NB: { papier: '#ffffff', ligne: '#e2e2e2', corail: '#e6e6e6', tour: '#ffffff', tour2: '#ffffff', tour3: '#dddddd', creme: '#ffffff', jaune: '#ffffff', menthe: '#ffffff' },
  consigne: 'Chaque nombre dit la hauteur d’une tour. Quelle silhouette voit-on de face, depuis l’œil ? Écris sa lettre.', pouce: 'Dans chaque colonne du plan, la plus haute tour cache les autres.',
  verifier: () => PLANS.map(p => vue(p)[0]).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, n1 = K.n1, P = pinceau(K, { e: 4, en: 3.4 }), T = 'unbounded', q = K.alea(90);
    // Le papier millimétré.
    let s = K.fond(nb ? '#fff' : c('papier')) + (nb ? K.r(-30, 612, 1110, 460, K.motif('mm', 44, 44, '<path d="M0 0H44M0 0V44" stroke="#e4e4e4" stroke-width="2"/>'), 0, RIEN) : K.r(-30, -30, 1110, 1640, K.motif('mm', 88, 88, K.suite(8, i => `<path d="M0 ${i * 11}H88M${i * 11} 0V88" stroke="#ffd9cc" stroke-width="${i ? 1 : 0}"/>`).join('') + '<path d="M0 44H88M44 0V88" stroke="#ffc4b2" stroke-width="1.6"/><path d="M0 0H88M0 0V88" stroke="#ffad97" stroke-width="2.6"/>'), 0, RIEN));
    // Le soleil corail, énorme, derrière la ville.
    const HZ = [806, 1036]; s += nb ? K.ro(525, 856, 268, '#fff', K.o(3, '', '#aaa')) : K.ro(525, 850, 292, '#ff6f59', RIEN) + K.ro(525, 850, 326, 'none', K.o(5, 'opacity=".55"', '#ff6f59')) + K.ro(525, 850, 360, 'none', K.o(3.4, 'opacity=".35"', '#ff6f59'));
    s += [[60, 676, 1], [990, 700, .8]].map(([x, y, k]) => K.g(x, y, P.F('M-62 16C-88 16 -88 -14 -58 -14C-54 -44 -10 -46 0 -24C20 -38 48 -26 46 -6C76 -6 76 16 52 16Z', 'creme', '#fff', 3.6), k)).join('');
    // Une tour en étages carrés : on peut les compter. face : le mur, une fenêtre par étage.
    const UN = 44, tour = (x, sol, h, f, k = UN) => K.suite(h, j => K.r(x, sol - (j + 1) * k, k, k, nb ? '#fff' : f, 0, K.o(3.6)) + K.r(x + k * .3, sol - (j + 1) * k + k * .24, k * .4, k * .46, nb ? '#ddd' : (j * 7 + x) % 3 < 1.4 ? '#ffd873' : '#fff5ec', 2, RIEN)).join('');
    const sil = (V, x, sol, k = UN) => V.map((h, i) => tour(x + i * k, sol, h, [K.P.C.tour2, K.P.C.tour, K.P.C.tour2][i], k)).join('');
    const juste = PLANS.map(p => vue(p)[0]);
    s += VUES.map(([l, V], i) => { const x = 152 + (i % 4) * 228, sol = HZ[i / 4 | 0]; return sil(V, x - 82, sol) + K.ro(x + 88, sol - 32, 32, '#fff', K.o(4.4)) + K.t(x + 88, sol - 31, l, 48, { w: 700 }) + (juste.includes(l) ? K.corr(K.ro(x + 88, sol - 32, 39, 'none', K.o(8, '', K.ROUGE))) : ''); }).join('');
    s += HZ.map(y => P.Q(-30, y, 1110, 15, 'corail', 0, '#ddd', 4)).join('');
    // L'exemple, sur un carnet : le plan, les tours, la silhouette.
    const plan = (p, x, y, k) => K.r(x + 5, y + 7, k * 3, k * 2, nb ? 'none' : '#f0b7a5', 0, RIEN) + p.map((r, j) => r.map((v, i) => K.r(x + i * k, y + j * k, k, k, nb ? '#fff' : c('creme'), 0, K.o(4)) + K.t(x + (i + .5) * k, y + (j + .5) * k + 1, v, k * .8, { w: 700 })).join('')).join('');
    const oeilA = (x, y, k = 1) => K.g(x, y, P.F('M-34 0C-20 -22 20 -22 34 0C20 22 -20 22 -34 0Z', '#ffffff', '#fff', 4) + P.R(0, 0, 12.5, 'corail', '#ccc', 3.6) + K.ro(0, 0, 5.4, E, RIEN) + K.p('M0 -27V-40M-11 -31L0 -42L11 -31', 'none', K.o(5)), k);
    s += (nb ? '' : K.r(73, 404, 918, 212, '#e9a08c', 18, RIEN + ' opacity=".6"')) + P.Q(66, 396, 918, 212, 'creme', 18, '#fff', 4);
    const YE = 548; s += plan(EXEMPLE, 104, 420, 56) + oeilA(188, 582, .74);
    s += cubes(K, 400, YE, 36, EXEMPLE, { f: nb ? '#fff' : '#3d62a8', d: nb ? '#fff' : '#ffd873', c: nb ? '#ccc' : '#27407c', e: 3.6 }) + oeilA(454, 588, .74);
    s += sil(face(EXEMPLE), 754, YE, 42) + oeilA(817, 588, .74);
    s += [[290, 372], [600, 726]].map(([a, b]) => K.p(`M${a} 478H${b}M${b - 16} 464L${b} 478L${b - 16} 492`, 'none', K.o(7, '', nb ? '#111' : c('corail')))).join('');
    // Le titre et le numéro, dans le petit soleil du haut.
    s += titre(K, 66, 100, 'La ville', 92, { F: T, w: 900, a: 'start', f: '#ff6f59', g: '#fff', bord: E, be: 9, ombre: E, dx: 5, dy: 6 }) + K.t(68, 186, 'en silhouette', 60, { F: T, w: 800, a: 'start' });
    s += K.suite(16, i => { const a = i * Math.PI / 8; return K.li(888 + 76 * Math.cos(a), 118 + 76 * Math.sin(a), 888 + 92 * Math.cos(a), 118 + 92 * Math.sin(a), 7); }).join('') + P.R(888, 118, 62, 'jaune') + K.t(888, 120, K.n, 62, { w: 700 });
    s += K.points(650, 114, { pas: 48, signe: (x, y, p) => [0, 1, 2].map(j => K.r(x - 14, y + 10 - j * 22, 28, 22, p ? (nb ? '#111' : c('tour')) : '#fff', 0, K.o(3, '', p ? (nb ? '#777' : '#fff5ec') : E))).join('') });
    s += K.consigne(66, 230, 918, 154, { z: 42, w: 600, lh: 1.14, a: 'left', v: 'center', ls: -1 });
    // Le quai du bas : les cinq plans, l'œil, et la case.
    s += P.F('M-30 1068H1080V1640H-30Z', 'menthe', '#fff', 4);
    const W = 168, J = 18, XP = 525 - (5 * W + 4 * J) / 2; s += PLANS.map((p, i) => plan(p, XP + i * (W + J), 1090, 56) + oeilA(XP + i * (W + J) + W / 2, 1268, 1.04) + K.corr(face(p).map((v, j) => { const r = p[0][j] >= p[1][j] ? 0 : 1; return K.ro(XP + i * (W + J) + (j + .5) * 56, 1090 + (r + .5) * 56, 25, 'none', K.o(6, '', K.ROUGE)); }).join(''))).join('');
    return s + K.cases(1320, { cote: 126, jeu: W + J - 126, z: 92, dessin: (x, y, k) => (nb ? '' : K.r(x + 6, y + 8, k, k, '#4f9f92', 6, RIEN)) + K.r(x, y, k, k, '#fff', 6, K.o(4.6)) }) + K.pied({ z: 20, w: 600 }); },
  etapes: ['On garde le plus grand nombre de chaque colonne. Le premier plan donne 2, 4, 1 : silhouette M.', 'Les suivants : 3, 1, 4 ; puis 4, 3, 2 ; 1, 3, 3 ; et 4, 2, 4. Le seul qui ne dépasse jamais les toits, c’est le METRO.'] };

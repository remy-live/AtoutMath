// LE PARTAGE DU GÂTEAU — cinq parts triangulaires posées sur une nappe à carreaux ; de la cerise (un sommet), un seul coup de couteau droit doit donner deux aires égales : c'est la médiane. L'élève compte les carreaux de la base, marque le milieu, trace, prolonge : le trait touche un bonbon à lettre.
// Les pièges : un bonbon au bout de la hauteur, un autre au bout de la bissectrice (« couper l'angle en deux ») ou de la perpendiculaire au milieu ; une base de sept carreaux (milieu à 3,5) ; une base en biais, dont le milieu tombe quand même sur un croisement.
// Unicité : verifier() calcule les deux aires de chaque coupe sur les points TRACÉS, et la distance de chaque bonbon à la médiane : un seul à moins d'une unité ; deux bonbons sont toujours à 62 unités au moins (5 mm sur la carte). Seul FOUET se lit avec ces vingt lettres.
import { RIEN, crayon, dist, doux, ecart, etoile, milieu, pied, trace, vers } from '../outils-5-10.mjs';
const C0 = 45, gx = 75, gy = 494, G = ([i, j]) => [gx + i * C0, gy + j * C0], mi = (a, b, k = .5) => milieu(a, b, k);
// Chaque part, en carreaux : le sommet S (la cerise), la base [BC], et la distance des bonbons à la base (en fraction de la hauteur) ; puis quatre lettres : la médiane, et trois erreurs.
const PARTS = [
  { S: [1, 1], B: [1, 4], C: [7, 4], r: .56, L: [['m', 'F'], ['h', 'B'], ['b', 'Z'], [1.75, 'K']] },
  { S: [18, 5], B: [12, 2], C: [19, 2], r: .54, L: [['m', 'O'], ['h', 'E'], ['b', 'I'], [-1.75, 'A']] },
  { S: [6, 13], B: [3, 7], C: [3, 12], r: .56, L: [['m', 'U'], ['h', 'H'], ['b', 'J'], [2.95, 'X']] },
  { S: [18, 7], B: [11, 8], C: [17, 10], r: .55, L: [['m', 'E'], ['h', 'O'], ['b', 'Y'], [-1.6, 'A']] },
  { S: [10, 12], B: [12, 15], C: [18, 15], r: .53, L: [['m', 'T'], ['h', 'D'], ['b', 'C'], [1.72, 'N']] }].map(p => { const S = G(p.S), B = G(p.B), C = G(p.C), M = mi(B, C), u = [(C[0] - B[0]) / dist(B, C), (C[1] - B[1]) / dist(B, C)], T = [S[0] + (M[0] - S[0]) * (1 + p.r), S[1] + (M[1] - S[1]) * (1 + p.r)], au = (P) => [S[0] + (P[0] - S[0]) * (1 + p.r), S[1] + (P[1] - S[1]) * (1 + p.r)], b = mi(B, C, dist(S, B) / (dist(S, B) + dist(S, C))), perp = (() => { const H = pied(S, B, C), n = [H[0] - S[0], H[1] - S[1]]; return [M[0] + n[0] * p.r, M[1] + n[1] * p.r]; })();
  return { ...p, S, B, C, M, T, bonbons: p.L.map(([g, l]) => ({ l, P: g === 'm' ? T : g === 'h' ? au(pied(S, B, C)) : g === 'b' ? au(b) : g === 'p' ? perp : [T[0] + u[0] * g * C0, T[1] + u[1] * g * C0] })) }; });
const aire = (a, b, c) => Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2;
export default { nom: 'Le partage du gâteau', reponse: 'FOUET', dur: 2, maths: ['médiane : deux triangles de même aire'], mecanisme: 'couper au milieu, viser un bonbon', monde: 'un salon de thé tenu par un renard, nappe à carreaux et parts de gâteau', source: '5e, chapitre 10',
  police: 'josefin-sans', polices: ['lily-script-one'], C: { encre: '#4b1d2a', mur: '#b93f5e', nappe: '#fffaf5', ligne: '#f3b5b9', chocolat: '#6b3626', creme: '#fff3dd', menthe: '#bfe3d2', roux: '#e2743a', corr: '#0f5fae' },
  NB: { mur: '#ffffff', nappe: '#ffffff', ligne: '#c9c9c9', chocolat: '#dcdcdc', creme: '#ffffff', menthe: '#ffffff', roux: '#ffffff' },
  consigne: 'De la cerise, coupe tout droit pour faire deux parts de même aire. Prolonge ton trait jusqu’à une lettre : écris-la.',
  pouce: 'Les deux parts auront la même hauteur. Quelles bases leur faut-il ?',
  verifier: () => PARTS.map((p, i) => { const a = aire(p.S, p.B, p.M), b = aire(p.S, p.M, p.C); if (Math.abs(a - b) > .01) throw new Error('aires ' + a + ' et ' + b); const J = p.bonbons.filter(z => { const e = ecart(z.P, p.S, p.M); if (e > 1 && e < 38) throw new Error(`part ${i + 1} : ${z.l} à ${e.toFixed(0)} de la médiane`); return e <= 1; }); for (const x of p.bonbons) for (const y of p.bonbons) if (x !== y && dist(x.P, y.P) < 62) throw new Error(`part ${i + 1} : ${x.l} et ${y.l} trop proches`); if (J.length !== 1) throw new Error('part ' + (i + 1)); return J[0].l; }).join(''),
  marque: (K, i) => pic(K, i + 1),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, n1 = K.n1, F = 'lily-script-one', P = crayon(K, 3.8), q = K.alea(97);
    // Le mur du salon, rayé framboise ; la nappe blanche et ses carreaux, qui servent de règle.
    let s = K.fond(c('mur')) + (nb ? '' : K.suite(14, i => K.r(-30 + i * 80, -30, 40, 400, '#c9516e', 0, RIEN)).join(''));
    s += K.r(-40, 312, 1130, 1360, c('nappe'), 0, RIEN) + K.p(K.suite(26, i => `M${gx - 90 + i * C0} 312V1640`).join('') + K.suite(30, j => `M-40 ${gy - 180 + j * C0}H1090`).join(''), 'none', K.o(nb ? 1.8 : 2.2, '', c('ligne')));
    s += (nb ? '' : K.p('M-40 312' + K.suite(24, i => `q23.5 46 47 0`).join('') + 'V300H-40Z', '#7d2239', `${RIEN} opacity=".18" transform="translate(0 8)"`)) + K.p('M-40 308' + K.suite(24, () => 'q23.5 44 47 0').join('') + 'V290H-40Z', '#ffffff', K.o(3.6)) + K.suite(24, i => K.ro(-16.5 + i * 47, 317, 4.4, nb ? '#fff' : '#f3b5b9', K.o(2.2))).join('') + K.r(-40, 278, 1130, 20, '#ffffff', 0, K.o(3.6));
    // Le renard pâtissier, derrière la table.
    s += K.g(796, 288, renard(K, P), .74);
    // Le titre au glaçage.
    s += [['Le partage', 66, 118, 104], ['du gâteau', 122, 208, 108]].map(([t, x, y, z]) => (nb ? '' : K.decor(K.t(x + 4, y + 8, t, z, { F, a: 'start', f: '#6d1b33', q: 'stroke="#6d1b33" stroke-width="15" stroke-linejoin="round"' }))) + K.t(x, y, t, z, { F, a: 'start', f: nb ? '#fff' : '#fff3dd', q: `stroke="${nb ? '#111' : '#6d1b33'}" stroke-width="${nb ? 6 : 13}" stroke-linejoin="round" paint-order="stroke"` })).join('');
    s += K.g(940, 84, K.p(etoile(48, 41, 16), nb ? '#fff' : '#fff3dd', K.o(4)) + K.ro(0, 0, 34, nb ? '#fff' : '#ffd9a8', K.o(3)) + K.t(0, 3, K.n, 44, { F })) + K.suite(3, i => K.g(940, 158 + i * 48, P.F('M-17 0H17L11 20H-11Z', i < K.dur ? '#e2743a' : '#fff3dd', i < K.dur ? '#111' : '#fff', 3.4) + P.F('M-20 1C-22 -12 -8 -14 0 -18C8 -14 22 -12 20 1Z', i < K.dur ? '#f6a3b3' : '#fff3dd', i < K.dur ? '#111' : '#fff', 3.4))).join('');
    // La consigne, sur la carte du salon, posée sur la dentelle.
    s += (nb ? '' : K.r(66, 336, 918, 146, '#7d2239', 20, `${RIEN} opacity=".25" transform="translate(5 9)"`)) + K.r(66, 332, 918, 146, nb ? '#fff' : '#fff3dd', 20, K.o(4.5)) + (nb ? '' : K.r(76, 342, 898, 126, 'none', 13, K.o(2.6, 'stroke-dasharray="1 9"', '#b93f5e'))) + K.consigne(84, 336, 882, 144, { z: 42, w: 700, lh: 1.04, a: 'center', v: 'center', ls: -1.1 });
    // Les cinq parts.
    const GOUT = [['#ffd3d6', '#e4677b'], ['#fff0b3', '#eebb3c'], ['#dcefcf', '#86b86b'], ['#ead2c0', '#8a4b32'], ['#ddd6f3', '#8b78c9']];
    s += PARTS.map((p, i) => { const { S, B, C, M, T } = p, [f, g] = GOUT[i], tr = trace([S, B, C]), n = Math.hypot(C[0] - B[0], C[1] - B[1]), h = pied(S, B, C), d = [(h[0] - S[0]) / dist(h, S), (h[1] - S[1]) / dist(h, S)];
      let t = nb ? '' : K.p(tr, '#7d2239', `${RIEN} opacity=".2" transform="translate(7 10)"`); t += K.p(tr, nb ? '#fff' : f, RIEN);
      // Le glaçage : une bordure de crème à l'intérieur des deux côtés, la croûte le long de la base ; le milieu reste nu pour le crayon.
      t += K.dans('part' + i, `<path d="${tr}"/>`, K.p(trace([B, C], false), 'none', K.o(26, '', nb ? '#e4e4e4' : g)) + (nb ? '' : K.p(trace([B, S, C], false), 'none', K.o(20, 'opacity=".45"', g))));
      t += K.p(tr, 'none', K.o(5)) + K.suite(5, j => { const k = (j + 1) / 6; return [B, C].map(v => { const z = mi(S, v, k), o = pied(z, B, C), w = mi(z, M, 12 / dist(z, M)); return K.ro(w[0], w[1], 4.6, nb ? '#fff' : '#ffffff', K.o(2, '', nb ? '#888' : g)); }).join(''); }).join('');
      // La cerise, exactement sur le sommet.
      t += K.p(`M${n1(S[0])} ${n1(S[1])}q4 -20 20 -28`, 'none', K.o(4)) + K.ro(S[0], S[1], 14, nb ? '#111' : '#d5203f', K.o(3.6)) + K.ro(S[0] - 4, S[1] - 4, 3.6, '#fff', RIEN);
      t += K.corr(K.p(trace([S, T], false), 'none', K.o(7, '', K.ROUGE)) + [[B, M], [M, C]].map(([a, b]) => { const m = mi(a, b), u = [(b[0] - a[0]) / dist(a, b), (b[1] - a[1]) / dist(a, b)]; return K.p(`M${n1(m[0] - u[1] * 15 - 5)} ${n1(m[1] + u[0] * 15)}L${n1(m[0] + u[1] * 15 - 5)} ${n1(m[1] - u[0] * 15)}M${n1(m[0] - u[1] * 15 + 5)} ${n1(m[1] + u[0] * 15)}L${n1(m[0] + u[1] * 15 + 5)} ${n1(m[1] - u[0] * 15)}`, 'none', K.o(4.5, '', K.ROUGE)); }).join(''));
      // Les bonbons, dans leur papier.
      t += p.bonbons.map((z, j) => { const [x, y] = z.P, a = [18, -14, 8, -24][(i + j) % 4]; return K.g(x, y, K.g(0, 0, P.F('M-22 0L-39 -15Q-34 0 -39 15ZM22 0L39 -15Q34 0 39 15Z', ['#f6a3b3', '#bfe3d2', '#ffd98a'][(i + j) % 3], '#eeeeee', 3), 1, a) + K.ro(0, 0, 27, '#ffffff', K.o(3.6)) + K.t(0, 3, z.l, 46, { w: 700 })) + (j === 0 ? K.corr(K.ro(x, y, 34, 'none', K.o(8, '', K.ROUGE))) : ''); }).join('');
      return t; }).join('');
    // Les numéros, piqués sur des cure-dents.
    s += [[5.4, 1.1], [12.4, 4.3], [6.6, 9.4], [12.4, 6.5], [15, 12.7]].map(([i, j], k) => K.g(...G([i, j]), pic(K, k + 1))).join('');
    // La théière et sa tasse, vues du dessus, dans le coin libre.
    s += K.g(...G([4.1, 15.5]), theiere(K, P), .76);
    return s + K.cases(1356, { x: 525, cote: 108, jeu: 48, z: 80, marque: 38, dessin: (x, y, w) => { const f = K.suite(5, i => i), b = 9, D = `M${x} ${y}` + f.map(() => `q${w / 10} ${-b} ${w / 5} 0`).join('') + f.map(() => `q${b} ${w / 10} 0 ${w / 5}`).join('') + f.map(() => `q${-w / 10} ${b} ${-w / 5} 0`).join('') + f.map(() => `q${-b} ${-w / 10} 0 ${-w / 5}`).join('') + 'Z'; return (nb ? '' : K.p(D, '#7d2239', `${RIEN} opacity=".25" transform="translate(5 8)"`)) + K.p(D, nb ? '#fff' : '#f6a3b3', K.o(4)) + K.r(x + 3, y + 3, w - 6, w - 6, '#ffffff', 8, K.o(3.4)); } }) + K.pied({ z: 20, w: 700 }); },
  etapes: ['Une médiane partage un triangle en deux triangles de même aire : même hauteur, et deux bases égales. On compte donc les carreaux de la base et l’on vise son milieu.', 'Part 1 : 6 carreaux, le milieu est à 3. Part 2 : 7 carreaux, il est à 3,5. Part 4 : la base est penchée, mais son milieu tombe sur un croisement.', 'Couper l’angle en deux, ou tomber d’équerre, donne deux parts inégales. Le renard n’a plus qu’à prendre son FOUET.'] };
/** Un cure-dent et son petit drapeau numéroté. */
function pic(K, n) { return K.li(-24, 30, -24, -24, 5) + K.p('M-23 -24H27L20 0L27 24H-23Z', K.nb ? '#fff' : '#fff3dd', K.o(3.6)) + K.t(-2, 3, n, 40, { w: 700 }); }
/** Le renard pâtissier, jusqu'à la taille ; la table le coupe en y = 0. */
function renard(K, P) { const nb = K.nb, R = '#e2743a'; return P.F('M-104 20C-108 -60 -72 -98 -30 -106H30C72 -98 108 -60 104 20Z', '#fff3dd', '#ffffff', 4) + P.F('M-34 -108L0 -70L34 -108L22 -40L0 -56L-22 -40Z', '#bfe3d2', '#e4e4e4', 3.6) + [-28, 2].map(y => K.ro(0, y, 6, nb ? '#fff' : '#b93f5e', K.o(3))).join('')
  + P.F('M-88 -232L-94 -306L-40 -272ZM88 -232L94 -306L40 -272Z', R, '#dddddd', 4) + P.F('M-80 -248L-84 -286L-56 -268ZM80 -248L84 -286L56 -268Z', '#4b1d2a', '#888888', 3)
  + P.F('M-98 -196C-104 -252 -56 -284 0 -284C56 -284 104 -252 98 -196C92 -152 40 -112 0 -94C-40 -112 -92 -152 -98 -196Z', R, '#dddddd', 4) + P.F('M-97 -188C-60 -196 -30 -184 -12 -152Q0 -142 12 -152C30 -184 60 -196 97 -188C88 -148 40 -112 0 -94C-40 -112 -88 -148 -97 -188Z', '#fff8ee', '#ffffff', 3.6)
  + P.F('M-16 -132Q0 -142 16 -132Q12 -112 0 -112Q-12 -112 -16 -132Z', K.encre, '#111111', 2) + P.D('M0 -112V-106', 3.4, K.encre) + P.D('M-46 -198Q-34 -214 -20 -198M20 -198Q34 -214 46 -198', 6, K.encre) + P.D('M-66 -160l-34 -6M-64 -150l-32 6M66 -160l34 -6M64 -150l32 6', 2.6, '#b98a72', '#888888')
  // La toque.
  + P.F('M-52 -262C-96 -286 -84 -344 -40 -340C-26 -372 34 -372 44 -340C88 -342 96 -286 52 -262Z', '#ffffff', '#ffffff', 4) + P.F('M-54 -262Q0 -286 54 -262L50 -238Q0 -262 -50 -238Z', '#ffffff', '#ffffff', 4) + P.D('M-26 -284V-310M0 -288V-318M26 -284V-310', 3, '#d9c3b8', '#999999')
  // La pelle à tarte.
  + P.T('M-84 -54C-124 -60 -146 -84 -150 -112', 34, '#fff3dd') + K.g(-154, -140, P.F('M-7 40V-26H7V40Z', '#6b3626', '#999999', 3.6) + P.F('M0 -112L30 -30H-30Z', '#e6ecef', '#ffffff', 4) + P.D('M0 -92V-42', 3, '#a9b7bd', '#999999'), 1, -8) + P.Fr(-152, -124, 21, R, '#dddddd', 4); }
/** La théière vue du dessus, sa tasse, une petite cuillère. */
function theiere(K, P) { const nb = K.nb; return (nb ? '' : K.ov(-20, 14, 96, 84, '#7d2239', `${RIEN} opacity=".18"`)) + P.F('M52 -22C84 -40 112 -46 134 -40L128 -14C104 -14 84 2 58 26Z', '#8fcbb4', '#ffffff', 4) + K.p('M-98 -30C-146 -44 -152 44 -98 28', 'none', K.o(20)) + K.p('M-98 -30C-146 -44 -152 44 -98 28', 'none', K.o(12, '', nb ? '#fff' : '#8fcbb4')) + P.Fr(-20, 0, 84, '#bfe3d2', '#ffffff', 4.6) + (nb ? '' : K.ro(-20, 0, 66, 'none', K.o(3, 'stroke-dasharray="2 12"', '#ffffff'))) + P.Fr(-20, 0, 46, '#e2f3ea', '#ffffff', 4) + P.Fr(-20, 0, 14, '#f6a3b3', '#dddddd', 4)
  + K.g(128, 62, P.Fr(0, 0, 50, '#ffffff', '#ffffff', 4) + P.Fr(0, 0, 33, '#fff3dd', '#ffffff', 3.6) + P.Fr(0, 0, 25, '#c98442', '#dddddd', 3) + P.O('M-12 -10a12 6 0 1 0 .1 0', '#e0a566') + K.p('M31 -10Q50 -16 46 6Q42 14 32 8', 'none', K.o(6))); }

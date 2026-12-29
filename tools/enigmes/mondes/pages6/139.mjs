// LE MAÎTRE-VERRIER — un vrai programme de construction, sur la table blanchie d'un verrier : deux points donnés (O et A), six lignes, et à chaque ligne un point nouveau. Bien construit, il tombe au centre d'une lettre.
// Les pièges : prendre l'autre intersection (N, en bas ; S, à gauche), confondre milieu et point du cercle, tracer la perpendiculaire « à plat » : la figure est penchée de 18° exprès.
// Unicité : verifier() exécute le programme avec les points DESSINÉS ; chaque point construit est au centre d'une lettre, et aucune autre lettre n'est à moins de 70 unités (près de 9 mm sur la demi-feuille).
import { RIEN, angle, crayon, croise, croix, dist, jeton, milieu, n1, signes, suite, vers } from '../outils-6-14.mjs';
const O = [412, 1008], RAYON = 286, A = vers(O, 162, RAYON);
/** Le programme, ligne à ligne : chaque étape rend le point qu'elle fait naître. */
const construire = () => { const R = dist(O, A), B = [2 * O[0] - A[0], 2 * O[1] - A[1]], u = [(B[0] - A[0]) / dist(A, B), (B[1] - A[1]) / dist(A, B)], D = [O[0] + u[1] * R, O[1] - u[0] * R], I = milieu(O, D), m = milieu(O, D), h = R * Math.sqrt(3) / 2, F = [m[0] + u[0] * h, m[1] + u[1] * h], G = [2 * O[0] - F[0], 2 * O[1] - F[1]], H = croise(B, D, F, O); if (Math.abs(dist(F, D) - R) > .01 || Math.abs(dist(F, O) - R) > .01) throw new Error('F n’est pas sur les deux cercles'); return { B, D, I, F, G, H }; };
const Q = construire(), LETTRES = [...[['C', 'B'], ['R', 'D'], ['Y', 'I'], ['P', 'F'], ['T', 'G'], ['E', 'H']].map(([l, p]) => [l, ...Q[p].map(v => Math.round(v * 100) / 100)]), ['S', ...[vers(O, 192, RAYON)][0].map(Math.round)], ['N', ...vers(O, 72, RAYON).map(Math.round)], ['L', 276, 1052], ['U', 618, 1066], ['M', 700, 1230], ['V', 190, 806], ['K', 712, 738]];
export default { nom: 'Le maître-verrier', reponse: 'CRYPTE', dur: 3, maths: ['suivre un programme de construction : cercles, milieu, perpendiculaire'], mecanisme: 'un programme, six points à construire', monde: 'le chantier d’une cathédrale, la table blanchie d’une chouette maître-verrier', source: '6e, chapitre 14',
  police: 'overpass', polices: ['grenze-gotisch'], C: { encre: '#261c38', ciel: '#4a3d78', peche: '#f3b98f', pierre: '#e9dfcd', bois: '#b57a45', parch: '#fff6e2', rubis: '#cf3a4e', cobalt: '#3465bd', ambre: '#eeb03e', vert: '#3f9470', corr: '#d0203c' },
  NB: { ciel: '#ffffff', peche: '#ffffff', pierre: '#ffffff', bois: '#dddddd', parch: '#ffffff', rubis: '#cfcfcf', cobalt: '#bdbdbd', ambre: '#ffffff', vert: '#e6e6e6' },
  consigne: 'Suis ce programme sur la table, à la règle, à l’équerre et au compas. Chaque nouveau point (B, D, I, F, G, H) tombe au centre d’une lettre. Écris-la dans la case de ce point.', pouce: 'Fais une ligne à la fois, note le nom de chaque point, et garde l’écartement OA.',
  verifier: () => { const P = construire(); return ['B', 'D', 'I', 'F', 'G', 'H'].map(k => { const S = LETTRES.filter(l => dist(l.slice(1), P[k]) < 1), N = LETTRES.filter(l => dist(l.slice(1), P[k]) < 70); if (S.length !== 1 || N.length !== 1) throw new Error('le point ' + k + ' : ' + N.map(l => l[0])); return S[0][0]; }).join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, P = crayon(K, 3.6), T = 'grenze-gotisch', M = (p) => p.map(n1).join(' ');
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#3d3168'], [.1, '#7a5488'], [.19, '#f0a27f'], [.24, '#f8cf9f']]));
    // La cathédrale en chantier, au fond : tours, rosace vide, échafaudage, grue.
    s += cathedrale(K, P);
    s += K.t(72, 116, 'Le maître-verrier', 100, { F: T, w: 800, a: 'start', f: nb ? '#fff' : '#fff6e2', q: `stroke="${E}" stroke-width="${nb ? 7 : 12}" stroke-linejoin="round" paint-order="stroke"` });
    // Le mur de pierre, dessous.
    s += K.r(-40, 330, 1130, 1300, c('pierre'), 0, RIEN) + (nb ? '' : K.p(suite(9, i => `M-40 ${630 + i * 104}H1090`).join('') + suite(9, i => suite(6, j => `M${(i % 2 ? 60 : 150) + j * 196} ${630 + i * 104}v104`).join('')).join(''), 'none', K.o(4, '', '#d3c6ad')));
    // La consigne et le programme, sur un long parchemin.
    s += (nb ? '' : K.r(52, 196, 958, 464, '#7a6342', 10, `${RIEN} opacity=".35"`)) + K.r(44, 184, 962, 472, c('parch'), 10, K.o(4.4)) + [172, 645].map(y => P.Fq(28, y, 994, 24, '#b57a45', 12, '#dddddd', 4) + [28, 1000].map(x => P.Fq(x - 10, y - 5, 32, 34, '#cf3a4e', 8, '#cfcfcf', 4)).join('')).join('');
    s += K.consigne(70, 198, 912, 126, { z: 32, w: 700, lh: 1.22, a: 'left', v: 'center' }) + K.li(70, 332, 980, 332, 3);
    const LIGNES = [['Trace le cercle de centre O qui passe par A, puis la droite (AO). Elle recoupe ce cercle en B.', 2], ['Trace la perpendiculaire à (AB) qui passe par O. Elle coupe le cercle en deux points : D est celui du haut.', 2], ['Place I, le milieu du segment [OD].', 1], ['Trace, sans sortir du cadre, l’arc de cercle de centre D qui passe par O. Il coupe le cercle en deux points : F est celui de droite.', 2], ['Trace la droite (FO). Elle recoupe le cercle en G.', 1], ['Trace le segment [BD]. Il coupe la droite (FO) en H.', 1]];
    let y = 339; s += LIGNES.map(([l, n], i) => { const h = n * 31.4 + 3, r = K.ro(90, y + 16, 16.5, nb ? '#111' : c('cobalt'), RIEN) + K.t(90, y + 18, i + 1, 28, { w: 800, f: '#ffffff' }) + K.txt(120, y, 866, h + 2, l, { z: 29, w: 600, lh: 1.08, ls: -.5 }); y += h; return r; }).join('');
    // La table blanchie du verrier, ses éclats de couleur sur les bords.
    s += (nb ? '' : K.r(66, 690, 724, 662, '#7a6342', 10, `${RIEN} opacity=".4"`)) + K.r(56, 678, 724, 662, c('bois'), 10, K.o(4.6)) + (nb ? '' : K.p('M62 700H774M62 1318H774M70 684V1334M766 684V1334', 'none', K.o(3, '', '#8c5a2e'))) + K.r(80, 702, 676, 614, '#ffffff', 4, K.o(4));
    // La solution, dans l'ordre du programme.
    const R = RAYON, U = [(Q.B[0] - A[0]) / dist(A, Q.B), (Q.B[1] - A[1]) / dist(A, Q.B)], trait = (a, b, e = 5, q = '') => K.p(`M${M(a)}L${M(b)}`, 'none', K.o(e, q, K.ROUGE)), loin = (a, b, d) => [b[0] + (b[0] - a[0]) / dist(a, b) * d, b[1] + (b[1] - a[1]) / dist(a, b) * d];
    s += K.corr(K.dans('table', '<rect x="82" y="704" width="672" height="610"/>', K.ro(...O, R, 'none', K.o(5, '', K.ROUGE)) + K.ro(...Q.D, R, 'none', K.o(4.4, 'stroke-dasharray="16 11"', K.ROUGE)) + trait(loin(Q.B, A, 40), loin(A, Q.B, 40)) + trait(O, loin(O, Q.D, 34)) + trait(loin(Q.F, Q.G, 34), loin(Q.G, Q.F, 40)) + trait(Q.B, Q.D) + angle(K, Q.D, O, Q.B, { droit: true, r: 44, e: 4.4, f: K.ROUGE })));
    // Les lettres, serties dans leur verre ; les deux points de départ.
    const VER = ['rubis', 'cobalt', 'ambre', 'vert'];
    s += (nb ? '' : K.dans('verre', '<rect x="82" y="704" width="672" height="610"/>', LETTRES.map(([, x, y], i) => K.p(eclat(x, y, 38, i), c(VER[i % 4]), `${RIEN} opacity=".3"`)).join(''))) + LETTRES.map(([l, x, y]) => jeton(K, x, y, l, 23, { z: 34, e: 3.4, w: 700, dy: 2.5 })).join('');
    s += [[O, 'O', 26, -20], [A, 'A', -4, 40]].map(([p, n, dx, dy]) => croix(K, p, 13, 5.4) + K.t(p[0] + dx, p[1] + dy, n, 42, { w: 800, halo: '#ffffff', he: 7 })).join('');
    s += K.corr([['B', 34, 26], ['D', -42, -4], ['I', 38, 14], ['F', 40, 8], ['G', -38, 14], ['H', -8, -40]].map(([p, dx, dy]) => K.t(Q[p][0] + dx, Q[p][1] + dy, p, 38, { w: 800, f: K.ROUGE, halo: '#ffffff', he: 7 })).join(''));
    // La chouette et ses plaques de verre.
    s += [[806, 716, 92, 128, 'cobalt', -5], [908, 706, 84, 150, 'rubis', 4], [812, 862, 78, 96, 'ambre', 6], [906, 874, 88, 92, 'vert', -4]].map(([x, y, w, h, f, a]) => K.g(x + w / 2, y + h / 2, P.Fq(-w / 2, -h / 2, w, h, c(f), 5, { cobalt: '#bdbdbd', rubis: '#dddddd', ambre: '#ffffff', vert: '#eeeeee' }[f], 4.4) + K.p(`M${-w / 2 + 12} ${-h / 2 + 34}L${-w / 2 + 34} ${-h / 2 + 12}M${-w / 2 + 12} ${-h / 2 + 56}L${-w / 2 + 56} ${-h / 2 + 12}`, 'none', K.o(4.6, 'opacity=".75"', '#ffffff')), 1, a)).join('');
    s += K.g(894, 1338, chouette(K, P)) ;
    s += K.g(944, 1424, P.F('M0 -48L42 -24V24L0 48L-42 24V-24Z', '#fff6e2', '#ffffff', 4.4) + K.t(0, 2, K.n, 38, { w: 800 }));
    s += signes(K, 82, 1398, 34, p => K.p('M0 -16L14 0L0 16L-14 0Z', p ? (nb ? '#111' : c('rubis')) : '#ffffff', K.o(3.4)), true);
    return s + K.cases(1390, { x: 500, cote: 88, jeu: 32, z: 68, marque: 24, dessin: (x, y, k) => K.p(`M${x} ${y + 12}Q${x} ${y} ${x + 12} ${y}H${x + k - 12}Q${x + k} ${y} ${x + k} ${y + 12}V${y + k}H${x}Z`, '#ffffff', K.o(4.6)) }) + K.pied({ z: 20, w: 600 }); },
  marque: (K, i) => K.t(0, 0, 'BDIFGH'[i], 40, { w: 800 }),
  etapes: ['1 : B tombe sur C, juste en face de A. 2 : D tombe sur R. 3 : I est au milieu du rayon [OD], sur Y. 4 : même écartement, on pique en D : F tombe sur P.', '5 : G est en face de F, sur T. 6 : H tombe sur E.', 'S et N attendent ceux qui prennent le mauvais des deux points : à gauche au lieu d’à droite, en bas au lieu d’en haut. Sous la cathédrale, il y a une CRYPTE.'] };
/** Un éclat de verre autour de (x, y). */
function eclat(x, y, r, g) { return 'M' + suite(6, i => vers([x, y], i * 60 + (g * 37) % 60, r * (1 + ((g * 7 + i * 5) % 5) / 9)).map(n1).join(' ')).join('L') + 'Z'; }
/** La cathédrale au loin, son échafaudage et sa grue ; le bas en y = 184. */
function cathedrale(K, P) { const nb = K.nb, E = K.encre, p = '#d9b99b', o = '#a97e86', g = '#ffffff'; let s = '';
  s += P.F('M806 190V84H874V190Z', p, g, 3.4) + P.F('M926 190V104H990V190Z', p, g, 3.4) + P.F('M866 190V118L900 82L934 118V190Z', p, g, 3.4) + P.F('M800 84L840 22L880 84Z', o, '#dddddd', 3.4) + P.Fr(900, 134, 17, '#fff6e2', '#ffffff', 3.4) + K.p('M900 117V151M883 134H917M888 122L912 146M912 122L888 146', 'none', K.o(2)) + [824, 848].map(x => P.F(`M${x} 134V112Q${x + 5} 100 ${x + 10} 112V134Z`, '#5a4a7e', '#dddddd', 2.4)).join('') + [942, 964].map(x => P.F(`M${x} 154V132Q${x + 5} 120 ${x + 10} 132V154Z`, '#5a4a7e', '#dddddd', 2.4)).join('');
  s += K.p('M920 104H1000M920 132H1000M920 160H1000M926 176V70M956 104V56M990 176V70', 'none', K.o(3.2, '', nb ? '#111' : '#6d4526')) + K.p('M956 60L1016 34M956 60V104M1008 38V72M1002 72h12v10h-12Z', 'none', K.o(3.6, '', nb ? '#111' : '#6d4526'));
  return s; }
/** La chouette en tablier, bésicles sur le bec, un compas d'appareilleur sous l'aile ; (0, 0) entre ses pattes. */
function chouette(K, P) { const nb = K.nb, E = K.encre, f = '#a9795a', o = '#7f553b', cr = '#f7e4c4', g = '#dddddd';
  let s = nb ? '' : K.ov(0, 2, 92, 11, '#b9a987', RIEN);
  s += [-1, 1].map(k => K.p(`M${k * 26} -4l-10 8M${k * 26} -4v10M${k * 26} -4l10 8`, 'none', K.o(6, '', nb ? '#111' : '#e08a2e'))).join('');
  s += P.F('M0 -262C64 -262 88 -206 84 -130C80 -46 52 -8 0 -8C-52 -8 -80 -46 -84 -130C-88 -206 -64 -262 0 -262Z', f, g, 4.4);
  s += P.F('M-46 -128H46L54 -34Q0 -10 -54 -34Z', '#3465bd', '#ffffff', 4) + K.p('M-46 -128L-62 -170M46 -128L62 -170', 'none', K.o(6)) + P.F('M-26 -92H26V-62Q0 -50 -26 -62Z', '#2a519a', '#eeeeee', 3.4);
  s += P.F('M-82 -150C-112 -120 -108 -66 -78 -48C-66 -80 -66 -118 -70 -150Z', o, '#c4c4c4', 4) + P.F('M80 -158C108 -140 112 -98 96 -74C78 -92 68 -122 68 -150Z', o, '#c4c4c4', 4);
  // La face en cœur, les bésicles, le bec.
  s += P.F('M-62 -250L-78 -292L-30 -262ZM62 -250L78 -292L30 -262Z', o, '#c4c4c4', 4) + P.F('M0 -238C22 -262 72 -252 70 -208C68 -172 32 -152 0 -146C-32 -152 -68 -172 -70 -208C-72 -252 -22 -262 0 -238Z', cr, '#ffffff', 4);
  s += [-1, 1].map(k => K.ro(k * 31, -206, 25, '#ffffff', K.o(5)) + K.ro(k * 31, -206, 11, E, RIEN) + K.ro(k * 31 + 4, -210, 3.6, '#fff', RIEN)).join('') + K.p('M-7 -210Q0 -217 7 -210', 'none', K.o(5)) + P.F('M-9 -190L0 -166L9 -190Q0 -197 -9 -190Z', '#e08a2e', '#cccccc', 3.4);
  // Le compas.
  return s + K.p('M88 -92L64 -4M88 -92L104 -4', 'none', K.o(10)) + K.p('M88 -92L64 -4M88 -92L104 -4', 'none', K.o(4.4, '', nb ? '#fff' : '#e6c35c')) + P.Fr(88, -96, 9, '#eeb03e', '#ffffff', 3.4); }

// À RECULONS — une piste de lavage en lacet. À chaque portique, le nombre de la voiture change ; on ne connaît que celui de la sortie. On remonte la piste, opération inverse après opération inverse.
// Les pièges, tous au tableau : faire l'opération affichée au lieu de l'inverse (41 − 6 = 35, 47 + 9 = 56, 38 × 2 = 76, 19 − 7 = 12, 26 + 8 = 34, 18 × 3 = 54). Une erreur donne un nombre qui, au portique suivant, ne mène plus à rien : on la voit tout de suite.
// Unicité : verifier() remonte les opérations ÉCRITES sur les portiques, résout chaque « x + 9 = 47 », puis refait le trajet dans l'autre sens. Aucun mélange avec les fausses lettres ne donne un autre mot (64 essayés sur le dictionnaire).
import { RIEN, alea, casesA, lit, pinceau, seme, seule, suite, val } from '../outils-5-08.mjs';
const PORTIQUES = ['× 3', '+ 8', '− 7', '× 2', '+ 9', '− 6'], SORTIE = 41;
const TABLEAU = [[6, 'B'], [12, 'R'], [18, 'O'], [19, 'I'], [26, 'L'], [34, 'U'], [35, 'N'], [38, 'D'], [47, 'E'], [54, 'T'], [56, 'S'], [76, 'A']];
const remonte = () => { let n = SORTIE; const R = []; for (const op of [...PORTIQUES].reverse()) { n = seule(`x ${op} = ${n}`); R.unshift(n); } if (PORTIQUES.reduce((a, op) => val(`${a} ${op}`), R[0]) !== SORTIE) throw new Error('le trajet ne tient pas'); return R; };
export default { nom: 'À reculons', reponse: 'BOLIDE', dur: 1, maths: ['opération inverse pour trouver un nombre inconnu'], mecanisme: 'la piste qu’on remonte', monde: 'un lavage automatique tenu par une pieuvre à casquette', source: '5e, chapitre 8',
  police: 'baloo-2', polices: ['bungee', 'poppins'], C: { encre: '#1b1b4b', bleu: '#3f6bf5', piste: '#dfe7fb', jaune: '#ffd02e', rose: '#ff5f8f', pieuvre: '#ff8a6b', blanc: '#ffffff', corr: '#c4123f' },
  NB: { bleu: '#ffffff', piste: '#ffffff', jaune: '#ffffff', rose: '#cfcfcf', pieuvre: '#ffffff' },
  consigne: 'Chaque portique change le nombre. À la sortie : 41. Remonte : écris les nombres sur la piste, puis leurs lettres en bas.',
  pouce: 'Avant qu’on lui enlève 6, la voiture portait un nombre plus grand que 41. Lequel ?',
  verifier: () => remonte().map(n => lit(TABLEAU, n)).join(''),
  feuille(K) { const { nb, c, n1 } = K, E = K.encre, P = pinceau(K, 4), T = 'bungee', q = alea(72);
    let s = K.fond(c('bleu'));
    // ── Le sol mouillé : des carreaux, des flaques de mousse.
    s += P.C(K.p(suite(16, i => `M${-60 + i * 84} -40V1620`).join('') + suite(22, i => `M-40 ${-20 + i * 84}H1090`).join(''), 'none', K.o(3, 'opacity=".55"', '#6d8ffa')));
    const Y = [508, 700, 892], H = 124;
    // ── La piste, en lacet : on entre en haut à gauche, on sort en bas à droite.
    const route = `M-60 ${Y[0]}H862A96 96 0 0 1 862 ${Y[1]}H182A96 96 0 0 0 182 ${Y[2]}H1110`;
    s += K.p(route, 'none', K.o(H + 26, 'stroke-linejoin="round"', E)) + K.p(route, 'none', K.o(H + 16, '', nb ? '#fff' : c('jaune'))) + P.C(K.p(route, 'none', K.o(H + 16, 'stroke-dasharray="26 26" style="stroke-linecap:butt"', E))) + (nb ? K.p(route, 'none', K.o(H + 16, 'stroke-dasharray="26 26" style="stroke-linecap:butt"', '#cfcfcf')) : '') + K.p(route, 'none', K.o(H + 5, '', E)) + K.p(route, 'none', K.o(H - 3, '', c('piste')));
    // Les reflets d'eau, les flèches du sens de la marche.
    s += P.C(seme(26, 20, 440, 1000, 520, 84, 5).map(([x, y]) => Y.some(v => Math.abs(y - v) < 48) ? K.p(`M${n1(x)} ${n1(y)}h${n1(q(18, 44))}`, 'none', K.o(5, '', '#ffffff')) : '').join(''));
    const fleche = (x, y, a) => K.g(x, y, K.p('M-20 -9H2V-22L26 0L2 22V9H-20Z', nb ? '#fff' : '#9fb4ee', nb ? K.o(3) : RIEN), 1, a);
    s += fleche(958, (Y[0] + Y[1]) / 2, 90) + fleche(86, (Y[1] + Y[2]) / 2, 90);
    // ── Où tout se trouve : les places (où la voiture porte le nombre cherché) et les portiques.
    const places = [[264, Y[0]], [588, Y[0]], [822, Y[1]], [490, Y[1]], [212, Y[2]], [532, Y[2]]], ports = [[424, Y[0]], [750, Y[0]], [655, Y[1]], [316, Y[1]], [372, Y[2]], [694, Y[2]]];
    // La voiture sale qui entre, la voiture propre qui sort avec son nombre.
    s += K.g(98, Y[0], voiture(K, P, '#a98a66', true)) + K.g(900, Y[2], voiture(K, P, c('rose'), false), 1.12) + K.r(840, Y[2] - 34, 102, 68, '#fff', 10, K.o(4.5)) + K.t(891, Y[2] + 2, SORTIE, 54, { w: 800 }) + P.F(etincelle(826, Y[2] - 66, 20), '#ffffff', '#ffffff', 3.4) + P.F(etincelle(978, Y[2] + 60, 17), '#ffffff', '#ffffff', 3.4);
    s += places.map(([x, y], i) => K.r(x - 60, y - 46, 120, 92, '#ffffff', 12, K.o(4.5)) + P.Fr(x - 58, y - 46, 26, c('jaune'), '#ffffff', 4) + K.t(x - 58, y - 45, i + 1, 36, { w: 700, F: 'poppins' }) + K.corr(K.t(x + 6, y + 3, remonte()[i], 60, { w: 800, f: K.ROUGE }))).join('');
    s += ports.map(([x, y], i) => K.g(x, y, portique(K, P, PORTIQUES[i], i))).join('');
    // ── La solution : le chemin du retour.
    s += K.corr([...ports].map(([x, y], i) => { const g = [1, 1, -1, -1, 1, 1][i]; return K.p(`M${x + g * 60} ${y + 76}Q${x} ${y + 104} ${x - g * 60} ${y + 76}m${g * 22} -4l${-g * 22} 4l${g * 6} 20`, 'none', K.o(7, '', K.ROUGE)); }).join(''));
    // ── La pieuvre : elle tient tout le lavage.
    s += K.g(850, 250, pieuvre(K, P));
    // ── Le titre sur son panneau lumineux, le numéro, trois gouttes.
    s += P.C(K.decor(K.t(75, 125, 'A reculons', 88, { F: T, a: 'start', f: E, halo: E, he: 18 }))) + K.p('M80 52L114 46L126 70L98 74Z', nb ? '#fff' : c('jaune'), K.o(16, 'paint-order="stroke"')) + K.t(68, 116, 'A reculons', 88, { F: T, a: 'start', f: nb ? '#fff' : c('jaune'), halo: E, he: 16 });
    s += P.F('M66 176H700V400H66Z', '#ffffff', '#ffffff', 5) + P.C(K.p('M66 176H700V188H66ZM66 388H700V400H66Z', c('rose'), RIEN)) + K.p('M66 176H700V400H66Z', 'none', K.o(5)) + K.consigne(80, 180, 606, 216, { z: 43, w: 600, lh: 1.08, a: 'center', v: 'center', ls: -.6 });
    s += K.points(884, 78, { pas: 46, signe: (x, y, p) => K.p(`M${x} ${y - 28}C${x + 8} ${y - 12} ${x + 18} ${y - 4} ${x + 18} ${y + 8}A18 18 0 0 1 ${x - 18} ${y + 8}C${x - 18} ${y - 4} ${x - 8} ${y - 12} ${x} ${y - 28}Z`, p ? (nb ? '#111' : c('jaune')) : (nb ? '#fff' : '#8fabff'), K.o(4)) });
    // ── Le tableau des clés : un nombre, une lettre dans sa pastille.
    s += P.F('M46 1000H1004V1232H46Z', '#ffffff', '#ffffff', 5) + TABLEAU.map(([n, l], i) => { const x = 62 + (i % 6) * 155, y = 1014 + Math.floor(i / 6) * 104, k = remonte().indexOf(n); return P.Fq(x, y, 150, 94, '#ffe99a', 14, '#ffffff', 3.6) + K.t(x + 44, y + 49, n, 46, { w: 700 }) + K.ro(x + 108, y + 47, 32, '#fff', K.o(3.6)) + K.t(x + 108, y + 49, l, 46, { w: 800 }) + (k < 0 ? '' : K.corr(K.ro(x + 108, y + 47, 36, 'none', K.o(8, '', K.ROUGE)))); }).join('');
    // ── Les cases, dans la mousse.
    s += P.A('M-40 1300C20 1262 60 1290 90 1300C130 1262 190 1266 220 1300C260 1268 320 1270 350 1296C400 1262 450 1268 480 1298C520 1264 580 1270 610 1298C650 1264 710 1268 740 1298C790 1264 840 1270 866 1298C910 1264 960 1270 980 1296C1010 1276 1060 1276 1090 1296V1640H-40Z', '#eaf1ff', '#ffffff') + P.C(seme(34, -10, 1310, 1070, 170, 52, 11).map(([x, y]) => K.ro(x, y, q(8, 20), '#ffffff', K.o(2.4, 'opacity=".9"', '#b7c9f7'))).join(''));
    const pos = suite(6, i => [94 + i * 152, 1352]);
    return s + casesA(K, pos, { cote: 108, rx: 14, z: 82, e: 4.5 }) + pos.map(([x, y], i) => P.Fr(x + 4, y + 4, 27, c('jaune'), '#ffffff', 4) + K.t(x + 4, y + 5, i + 1, 36, { w: 700, F: 'poppins' })).join('') + K.pied({ z: 20, w: 600 }); },
  etapes: ['On part de la sortie. x − 6 = 41 : le dernier portique avait enlevé 6, on les remet, 41 + 6 = 47, lettre E.', 'On continue : 47 − 9 = 38 ; 38 : 2 = 19 ; 19 + 7 = 26 ; 26 − 8 = 18 ; 18 : 3 = 6.', 'On vérifie en repartant du début : 6 × 3 = 18, 18 + 8 = 26… jusqu’à 41. La voiture brille comme un BOLIDE.'] };

const etincelle = (x, y, r) => `M${x} ${y - r}Q${x + r * .16} ${y - r * .16} ${x + r} ${y}Q${x + r * .16} ${y + r * .16} ${x} ${y + r}Q${x - r * .16} ${y + r * .16} ${x - r} ${y}Q${x - r * .16} ${y - r * .16} ${x} ${y - r}Z`;
/** Une voiture vue de dessus, le nez à droite. */
function voiture(K, P, f, sale) { const nb = K.nb, E = K.encre; let s = [[-46, -48], [38, -48], [-46, 40], [38, 40]].map(([x, y]) => K.r(x, y, 32, 12, E, 4, RIEN)).join('') + P.F('M-78 -26Q-78 -44 -58 -44H46Q80 -42 82 0Q80 42 46 44H-58Q-78 44 -78 26Z', f, '#ffffff', 4.5) + P.F('M22 -34Q40 -30 42 0Q40 30 22 34L10 26V-26Z', '#bfe6ff', '#e8e8e8', 3.6) + P.F('M-56 -30L-44 -24V24L-56 30Q-62 0 -56 -30Z', '#bfe6ff', '#e8e8e8', 3.6) + P.F('M76 -30l-10 -4v12zM76 30l-10 4v-12z', '#fff3b0', '#ffffff', 3);
  if (sale) s += P.F('M-70 -30C-50 -44 -30 -20 -16 -34C-6 -20 -30 -6 -40 -14C-56 -4 -76 -14 -70 -30ZM-22 18C-6 8 14 20 6 32C-6 42 -30 36 -22 18ZM54 6C66 0 74 12 66 20C54 24 46 14 54 6Z', '#6b4a2c', '#bbbbbb', 3) + K.t(-12, 4, '?', 50, { w: 800, f: nb ? '#111' : '#fff', halo: nb ? '#fff' : '#6b4a2c', he: 9 }); return s; }
/** Un portique : deux gros rouleaux de poils, un toit, son opération. */
function portique(K, P, op, i) { const f = ['#ff5f8f', '#35c6c0'][i % 2], poils = (x) => { let d = `M${x - 17} -82`; for (let k = 0; k < 14; k++) d += `L${x + 17 + (k % 2 ? 9 : 0)} ${-82 + k * 12.6}`; d += `L${x + 17} 82`; for (let k = 13; k >= 0; k--) d += `L${x - 17 - (k % 2 ? 9 : 0)} ${-82 + k * 12.6}`; return P.F(d + 'Z', f, i % 2 ? '#e4e4e4' : '#d2d2d2', 3.6) + K.li(x, -76, x, 76, 3, 'stroke-dasharray="4 13"'); };
  return poils(-54) + poils(54) + P.Fq(-50, -88, 100, 176, '#ffd02e', 14, '#ffffff', 4.5) + P.C(K.p('M-40 -70V70', 'none', K.o(6, 'opacity=".8"', '#fff0ab'))) + [[-34, -74], [34, -74], [-34, 74], [34, 74]].map(([x, y]) => K.ro(x, y, 4, K.encre, RIEN)).join('') + K.r(-46, -40, 92, 80, '#ffffff', 10, K.o(4.5)) + K.t(0, 3, op, 48, { w: 800 }) + [[-66, 84, 15], [-46, 94, 11], [60, -86, 13], [76, -72, 9], [64, 88, 12]].map(([x, y, r]) => P.Fr(x, y, r, '#ffffff', '#ffffff', 3)).join(''); }
/** La pieuvre : casquette, sourire en coin, un outil par bras. (0, 0) : le milieu du front. */
function pieuvre(K, P) { const f = '#ff8a6b', F2 = '#ffb59f', nb = K.nb; const bras = (d, z = 30) => P.T(d, z, f, '#ffffff', 4), bulle = (x, y, r) => P.Fr(x, y, r, '#ffffff', '#ffffff', 3);
  return bras('M-60 80C-120 100 -150 60 -138 16C-134 -6 -112 -8 -108 8', 28) + bras('M60 80C120 104 156 60 140 10', 28) + bras('M-30 100C-60 180 -130 160 -128 122', 28) + bras('M30 100C64 176 128 160 124 128', 28) + bras('M-10 110C-14 150 -30 176 -58 172', 26) + bras('M10 110C14 150 30 176 58 172', 26)
  // L'éponge, le pistolet à eau savonneuse, la brosse.
  + K.g(-112, 2, P.Fq(-34, -46, 62, 44, '#ffd02e', 9, '#ffffff', 4) + [[-18, -32, 5], [2, -20, 6], [14, -36, 4], [-8, -14, 3]].map(([x, y, r]) => P.Fr(x, y, r, '#e5a900', '#cccccc', 0)).join(''), 1, -12) + bulle(-150, -56, 12) + bulle(-128, -76, 8) + bulle(-96, -68, 14)
  + K.g(140, 6, P.Fq(-9, -64, 18, 66, '#35c6c0', 8, '#e4e4e4', 4) + P.F('M-30 -88H30V-62H-30Z', '#35c6c0', '#e4e4e4', 4) + K.p(suite(7, i => `M${-26 + i * 8.7} -90V-112`).join(''), 'none', K.o(5, '', nb ? '#111' : '#ffffff')), 1, 14)
  // La tête.
  + P.F('M-92 60C-124 -30 -78 -116 0 -116C78 -116 124 -30 92 60C80 116 -80 116 -92 60Z', f, '#ffffff', 5) + P.C(K.p('M-78 -20C-72 -60 -50 -84 -26 -92', 'none', K.o(11, 'opacity=".9"', F2)) + K.ov(-62, 58, 17, 11, '#ff5f8f', `${RIEN} opacity=".55"`) + K.ov(62, 58, 17, 11, '#ff5f8f', `${RIEN} opacity=".55"`))
  + P.oeil(-32, 14, 29, -.5, .7, f) + P.oeil(32, 14, 29, -.5, .7, f) + P.D('M-34 62Q0 88 40 56', 5) + P.D('M34 50Q44 54 44 64', 4)
  // La casquette du patron, et le numéro dessus.
  + P.F('M-84 -56C-84 -138 84 -138 84 -56Q0 -84 -84 -56Z', '#1b1b4b', '#ffffff', 5) + P.F('M-88 -52Q0 -86 88 -52Q96 -36 74 -34Q0 -60 -74 -34Q-96 -36 -88 -52Z', '#ffd02e', '#d9d9d9', 4.5) + K.ro(0, -92, 34, '#ffffff', K.o(4.5)) + K.t(0, -90, K.n, 40, { w: 800, f: nb ? '#111' : '#1b1b4b' }); }

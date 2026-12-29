// LA MOSAÏQUE DE L'EMPEREUR — un carré de tesselles dorées, une bordure de tesselles bleues ; on voit les étapes 1, 2, 3. On cherche les dorées de l'étape 6, les bleues de l'étape 20, et l'étape qui a exactement 40 bleues : trois nombres, un code.
// Les pièges : oublier les quatre coins de la bordure (80 pour 84, étape 10 pour 9) ou les compter deux fois (88, étape 8), multiplier au lieu d'élever le côté au carré (24 pour 36). La somme des chiffres les démasque tous.
// Unicité : verifier() compte les tesselles de la mosaïque que feuille() DESSINE, étape par étape jusqu'à la centième : une seule étape a 40 bleues.
import { alea } from '../kit.mjs'; import { RIEN, boucle, crayon, etoile, n1, pastille, seul, signes, suite } from '../outils-6-20.mjs';
/** La mosaïque de l'étape n : [colonne, rang, dorée ?]. */
const mosaique = (n) => suite((n + 2) ** 2, i => { const x = i % (n + 2), y = Math.floor(i / (n + 2)); return [x, y, x > 0 && y > 0 && x <= n && y <= n]; });
const dorees = (n) => mosaique(n).filter(t => t[2]).length, bleues = (n) => mosaique(n).filter(t => !t[2]).length, BLEUES = 40, SOMME = 30, ETAPES = [1, 2, 3, 6, 20];
const A = bleues(20), B = dorees(6), C = seul(suite(100, i => i + 1), n => bleues(n) === BLEUES, 'étape à 40 bleues');
export default { nom: 'La mosaïque de l’empereur', reponse: '84369', dur: 3, maths: ['motif évolutif : bordure et intérieur, étapes lointaines, retrouver une étape'], mecanisme: 'une bordure, quatre coins, un tableau', monde: 'un atelier de mosaïstes à Ravenne, tesselles d’or et de lapis, et l’empereur est un chat', source: '6e, chapitre 20',
  police: 'fraunces', polices: ['cinzel-decorative'], C: { encre: '#1a1838', lapis: '#22438f', lapis2: '#1a3576', or: '#f0bd45', or2: '#d99a26', pourpre: '#7a2a5c', creme: '#fdf5e0', ciel: '#7fb8d8', poil: '#c9c5d4', corr: '#c3123f' }, NB: { lapis: '#ffffff', lapis2: '#ffffff', or: '#ffffff', or2: '#e6e6e6', pourpre: '#dddddd', creme: '#ffffff', ciel: '#ffffff', poil: '#ffffff' },
  consigne: 'À chaque étape, on agrandit le carré de tesselles dorées et sa bordure bleue. Complète le tableau, puis écris A, B et C côte à côte sur le coffre : c’est le code.', pouce: 'Le long d’un côté, combien de tesselles bleues touchent les dorées ? Et les coins ?',
  verifier: () => { const c = `${A}${B}${C}`; if ([...c].reduce((a, q) => a + +q, 0) !== SOMME) throw new Error('la somme des chiffres ne va pas'); return c; },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, P = crayon(K, 4), T = 'cinzel-decorative', BLEU = nb ? '#8f8f8f' : '#2d5fc4';
    // Le mur de lapis : des tesselles, chacune un peu différente.
    const q = alea(7), mur = suite(100, i => { const f = ['#22438f', '#1e3c84', '#284c9c', '#1a3576', '#2f56a8', '#20408a'][Math.floor(q(0, 5.99))]; return `<rect x="${n1((i % 10) * 18 + 1.2 + q(-.6, .6))}" y="${n1(Math.floor(i / 10) * 18 + 1.2 + q(-.6, .6))}" width="15.4" height="15.4" rx="2" fill="${f}"/>`; }).join('');
    let s = K.fond(c('lapis2')) + (nb ? '' : K.fond(K.motif('mur', 180, 180, mur)));
    s += [['La mosaïque', 100, 72], ['de l’empereur', 184, 66]].map(([t, y, z]) => K.t(68, y, t, z, { F: T, w: 900, a: 'start', f: nb ? '#fff' : c('or'), halo: nb ? '#111' : '#10204d', he: nb ? 7 : 12 })).join('');
    s += abside(K, P, 838, 474);
    s += K.r(66, 238, 604, 236, nb ? '#fff' : c('creme'), 10, K.o(4.4)) + K.r(74, 246, 588, 220, 'none', 6, K.o(2.4, '', nb ? E : c('or2'))) + K.consigne(92, 250, 556, 212, { z: 33, w: 600, lh: 1.24, v: 'center' });
    // ── Les trois premières étapes, et un quadrillage pour dessiner la quatrième. ──
    s += K.r(66, 494, 918, 312, nb ? '#fff' : c('creme'), 10, K.o(4.4)); const u = 37;
    const tess = (x, y, d, k = u) => K.r(x + 1.500, y + 1.5, k - 3, k - 3, d ? (nb ? '#fff' : c('or')) : BLEU, 4, K.o(2.6)) + (d ? nb ? K.ro(x + k / 2, y + k / 2, 3.4, E, RIEN) : K.p(`M${n1(x + 7)} ${n1(y + 11)}L${n1(x + 14)} ${n1(y + 7)}`, 'none', K.o(3, '', '#fff3c4')) : nb ? '' : K.p(`M${n1(x + 7)} ${n1(y + 11)}L${n1(x + 14)} ${n1(y + 7)}`, 'none', K.o(3, '', '#8db4f0')));
    s += [[156, 1], [342, 2], [562, 3]].map(([x, n]) => mosaique(n).map(([a, b, d]) => tess(x - (n + 2) * u / 2 + a * u, 742 - (n + 2) * u + b * u, d)).join('') + K.t(x, 774, 'étape ' + n, 32, { w: 700 })).join('');
    s += K.r(711, 508, 240, 240, '#ffffff', 4, K.o(3)) + suite(6, i => K.li(711 + (i + 1) * 34.3, 508, 711 + (i + 1) * 34.3, 748, 1.8, `opacity="${nb ? .45 : .35}"`) + K.li(711, 508 + (i + 1) * 34.3, 951, 508 + (i + 1) * 34.3, 1.8, `opacity="${nb ? .45 : .35}"`)).join('') + K.t(831, 774, 'pour dessiner', 30, { w: 600 });
    // ── Le tableau. ──
    const X = (i) => 290 + i * 115.7, Y = (i) => 826 + i * 98, L = [...ETAPES, null];
    s += K.r(66, 826, 918, 294, '#ffffff', 10, K.o(5)) + K.p('M66 836Q66 826 76 826H974Q984 826 984 836V924H66Z', nb ? '#ececec' : '#f6dc9a', K.o(4.4)) + suite(6, i => K.li(X(i), 826, X(i), 1120, 3.4)).join('') + K.li(66, 1022, 984, 1022, 3.4) + K.r(66, 826, 918, 294, 'none', 10, K.o(5));
    s += K.t(88, Y(0) + 49, 'étape', 36, { w: 800, a: 'start' }) + tess(82, Y(1) + 31, true, 38) + K.t(130, Y(1) + 50, 'dorées', 36, { w: 700, a: 'start' }) + tess(82, Y(2) + 31, false, 38) + K.t(130, Y(2) + 50, 'bleues', 36, { w: 700, a: 'start' });
    s += L.map((n, i) => n ? K.t(X(i) + 58, Y(0) + 50, n, 46, { w: 800 }) : '').join('') + K.t(X(5) + 58, Y(2) + 50, BLEUES, 46, { w: 800 });
    const marque = (l, x, y) => K.p(`M${n1(x)} ${n1(y)}h40v26q0 14 -14 14h-26z`, nb ? '#111' : c('pourpre'), RIEN) + K.t(x + 18, y + 20, l, 30, { w: 800, f: '#ffffff' });
    s += marque('A', X(4) + 2, Y(2) + 2) + marque('B', X(3) + 2, Y(1) + 2) + marque('C', X(5) + 2, Y(0) + 2.500);
    s += K.corr(L.map((n, i) => [[0, n ? '' : C], [1, dorees(n || C)], [2, n ? bleues(n) : '']].map(([r, v]) => v === '' ? '' : K.t(X(i) + 67, Y(r) + 58, v, 40, { w: 700, f: K.ROUGE })).join('')).join(''));
    // ── Le coffre de l'empereur : le code. ──
    s += coffre(K, P);
    const cx = [318, 422, 541, 645, 764]; s += [['A', 370, 202], ['B', 593, 202], ['C', 764, 98]].map(([l, x, w]) => K.r(x - w / 2, 1290, w, 44, nb ? '#111' : c('pourpre'), 10, K.o(3.4)) + K.t(x, 1313, l, 34, { w: 800, f: '#ffffff' })).join('');
    s += `<g class="cases">${[...K.P.reponse].map((q, i) => K.r(cx[i] - 49, 1340, 98, 98, '#ffffff', 10, K.o(5)) + K.corr(K.t(cx[i], 1391, q, 74, { w: 800, f: K.ROUGE }))).join('')}</g>`;
    return s + (nb ? '' : K.p('M-40 1500H1090V1640H-40Z', '#10204d', RIEN)) + K.pied({ z: 20, w: 600, f: nb ? E : '#fdf5e0' }); },
  etapes: ['Dorées : un carré de 6 rangées de 6, soit 6 × 6 = 36. C’est B. À l’étape 20, il y en a 20 × 20 = 400.', 'Bleues : quatre côtés de même longueur que le carré doré, plus 4 coins. Étape 6 : 4 × 6 + 4 = 28. Étape 20 : 4 × 20 + 4 = 84. C’est A.', 'Pour 40 bleues, on retire les 4 coins, il en reste 36, puis 36 : 4 = 9. C’est l’étape 9 : C.', 'Code 84369, et 8 + 4 + 3 + 6 + 9 = 30. Dans le coffre : les croquettes de l’empereur.'] };
/** L'abside d'or : l'empereur chat, de face, en pourpre, avec sa couronne à pendeloques et son auréole. (x, y) : le milieu du bas. */
function abside(K, P, x, y) { const c = K.c, nb = K.nb, E = K.encre, G = c('poil'), arc = `M${x - 146} ${y}V${y - 270}A146 146 0 0 1 ${x + 146} ${y - 270}V${y}Z`, inte = `M${x - 122} ${y}V${y - 268}A122 122 0 0 1 ${x + 122} ${y - 268}V${y}Z`; let s = '';
  s += P.F(arc, c('pourpre'), '#ffffff', 5) + suite(17, i => { const a = Math.PI + (i - 2) * Math.PI / 12, d = i < 2 || i > 14; const [a1, b1] = d ? [x + (i < 2 ? -134 : 134), y - 30 - ((i < 2 ? i : 16 - i) * 110)] : [x + 134 * Math.cos(a), y - 270 + 134 * Math.sin(a)]; return P.Fr(n1(a1), n1(b1), i % 2 ? 6 : 8.5, i % 2 ? c('ciel') : c('or'), '#ffffff', 3); }).join('') + P.F(inte, c('or'), '#ffffff', 4.4);
  let d = P.Fr(0, -204, 88, '#ffe08a', '#ffffff', 4.4) + K.ro(0, -204, 77, 'none', K.o(3, '', nb ? E : '#c3303a'));
  // La chlamyde, le tablion, la fibule.
  d += P.F('M-108 0C-106 -72 -72 -122 -34 -132H34C72 -122 106 -72 108 0Z', c('pourpre'), '#ffffff', 5) + P.F('M-6 -60L70 -84L84 0H-6Z', c('or'), '#ffffff', 4) + [[20, -44], [52, -50], [22, -14], [56, -18]].map(([a, b]) => P.Fr(a, b, 8, c('pourpre'), '#dddddd', 3)).join('') + K.p('M-34 -132C-20 -90 -30 -40 -44 0M-70 -84C-66 -54 -76 -24 -80 0', 'none', K.o(3.6)) + P.F('M-52 -128C-30 -104 30 -104 52 -128L62 -110C34 -80 -34 -80 -62 -110Z', c('or'), '#ffffff', 4.4) + suite(5, i => P.Fr(-40 + i * 20, -99 + Math.abs(i - 2) * -5, 5, i % 2 ? c('ciel') : '#c3303a', '#dddddd', 2.6)).join('');
  // La tête du chat : très sérieuse, les yeux en amande.
  d += [-1, 1].map(m => P.F(`M${m * 60} -206L${m * 74} -290L${m * 20} -258Z`, G, '#ffffff', 4.4) + P.F(`M${m * 57} -226L${m * 65} -270L${m * 38} -252Z`, '#f0b3b8', '#e4e4e4', 3)).join('') + P.F('M0 -266C36 -266 62 -240 62 -204C62 -166 38 -142 0 -142C-38 -142 -62 -166 -62 -204C-62 -240 -36 -266 0 -266Z', G, '#ffffff', 5);
  d += [-1, 1].map(m => K.p(`M${m * 10} -202Q${m * 28} -222 ${m * 48} -206Q${m * 32} -190 ${m * 10} -202Z`, nb ? '#ffffff' : '#ffe27a', K.o(4)) + K.ov(m * 29, -204, 5, 9.500, E, RIEN) + K.p(`M${m * 34} -172L${m * 78} -180M${m * 34} -165L${m * 76} -162`, 'none', K.o(2.8)) + K.p(`M${m * 8} -222Q${m * 28} -238 ${m * 50} -224`, 'none', K.o(4))).join('') + P.F('M-9 -186H9L0 -176Z', '#e8808a', '#cccccc', 3.4) + K.p('M0 -176V-169M-16 -162Q-6 -158 0 -169Q6 -158 16 -162', 'none', K.o(4)) + K.p('M-52 -184L-62 -182M52 -184L62 -182', 'none', K.o(3));
  // La couronne à pendeloques.
  d += P.F('M-40 -246L-44 -300H44L40 -246Q0 -262 -40 -246Z', c('or'), '#ffffff', 5) + [-26, 0, 26].map((a, i) => P.F(`M${a} ${i % 2 ? -293 : -290}l10 14l-10 14l-10 -14Z`, i % 2 ? '#c3303a' : c('ciel'), '#dddddd', 3.4)).join('') + suite(5, i => P.Fr(-40 + i * 20, -302, 6, '#ffffff', '#ffffff', 3)).join('') + [-1, 1].map(m => suite(4, i => P.Fr(m * (66 + i * 1.500), -222 + i * 14, i === 3 ? 7 : 5, i === 3 ? c('ciel') : '#ffffff', '#ffffff', 2.8)).join('')).join('');
  s += K.dans('niche', `<path d="${inte}"/>`, K.g(x, y, d, .98)) + K.p(inte, 'none', K.o(4.4));
  // Tout est en tesselles : un quadrillage de joints, très fin.
  return s + (nb ? '' : K.dans('joints', `<path d="${arc}"/>`, K.r(x - 150, y - 420, 300, 424, K.motif('joints', 13, 13, '<path d="M0 0H13M0 0V13" stroke="#2a1838" stroke-width="1.5" opacity=".3"/>'), 0, RIEN))); }
/** Le coffre : couvercle bombé, ferrures, plaque du contrôle ; le numéro sur une médaille, trois tas de tesselles pour la difficulté. */
function coffre(K, P) { const c = K.c, nb = K.nb, E = K.encre; let s = '';
  s += P.F('M214 1240C214 1172 268 1144 330 1144H752C814 1144 868 1172 868 1240V1262H214Z', '#a8683c', '#ffffff', 5) + P.F('M204 1256H878V1466Q878 1476 868 1476H214Q204 1476 204 1466Z', '#a8683c', '#ffffff', 5) + P.O('M214 1270H868V1282H214Z', '#8a5230') + [[214, 34], [834, 34]].map(([x, w]) => P.F(`M${x} 1146V1476H${x + w}V1146Z`, c('or'), '#e6e6e6', 4)).join('') + [1172, 1214, 1286, 1330, 1374, 1418, 1456].flatMap(y => [231, 851].map(x => K.ro(x, y, 5, nb ? '#fff' : '#a8683c', K.o(3)))).join('');
  s += K.r(322, 1176, 438, 62, nb ? '#fff' : c('creme'), 12, K.o(4.4)) + K.t(541, 1208, 'somme des chiffres : ' + SOMME, 36, { w: 600 });
  s += K.g(124, 1390, suite(16, i => K.g(0, 0, K.r(-9, -68, 18, 16, nb ? (i % 2 ? '#fff' : '#ddd') : i % 2 ? c('or') : c('ciel'), 3, K.o(2.8)), 1, i * 22.5)).join('') + K.ro(0, 0, 50, nb ? '#fff' : c('creme'), K.o(4)) + K.t(0, 1, K.n, 42, { w: 800 }));
  s += suite(3, i => { const f = i < K.dur ? c('or') : '#ffffff', g = i < K.dur ? '#111111' : '#ffffff'; return K.g(936, 1310 + i * 56, P.F('M-18 -18H18V18H-18Z', f, g, 4)) + (nb ? '' : K.p(`M${926} ${1306 + i * 56}l9 -6`, 'none', K.o(3.4, '', '#fff3c4'))); }).join('');
  return s; }

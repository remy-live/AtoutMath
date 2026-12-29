// LA TOURNÉE DU GLACIER — les deux roues de la roulotte sont deux diagrammes circulaires, partagés en huitièmes par les boulons du pneu. On calcule combien d'élèves ont choisi chaque parfum, on prend la lettre du cornet qui porte ce nombre.
// Les pièges : la même part n'est pas le même nombre dans les deux écoles (40 et 24 élèves) : se tromper d'école donne 6, 15 ou 20 ; lire « un huitième » comme 8. Ces quatre nombres ont leur cornet.
// Unicité : verifier() compte les huitièmes de chaque part DESSINÉE, multiplie, et exige un seul cornet de ce nombre. Les erreurs mêlées n'écrivent aucun autre mot (essayées au dictionnaire).
import { RIEN, casesA, crayon, deux, doux, exige, oeil, part, pastille, seul, signes, somme, suite, titre, unique, vers } from '../outils-6-19.mjs';
const PARFUMS = ['vanille', 'chocolat', 'fraise'];
// Une école : son nom, ses élèves, ses parts en huitièmes dans l'ordre vanille, chocolat, fraise ; l'ordre des parts sur la roue et l'angle du départ.
const ECOLES = [{ nom: 'École du Nord', n: 40, h: [2, 1, 5], ordre: [0, 2, 1], de: -90, x: 262 }, { nom: 'École du Sud', n: 24, h: [4, 3, 1], ordre: [2, 0, 1], de: -45, x: 788 }];
const CORNETS = [[12, 'I'], [6, 'A'], [5, 'O'], [20, 'U'], [9, 'E'], [25, 'S'], [3, 'R'], [15, 'N'], [10, 'G'], [8, 'T']], YR = 742;
/** Les parts d'une roue : [parfum, angle de départ, angle d'arrivée]. */
const parts = (e) => { let a = e.de; return e.ordre.map(p => { const L = [p, a, a + e.h[p] * 45]; a = L[2]; return L; }); };
const eleves = (e, p) => { const [, a, b] = seul(parts(e), q => q[0] === p, 'la part'), k = (b - a) / 45; exige(Number.isInteger(k) && e.n % 8 === 0, 'des huitièmes entiers'); return e.n / 8 * k; };
export default { nom: 'La tournée du glacier', reponse: 'GOSIER', dur: 2, maths: ['lire un diagramme circulaire : quarts, huitièmes, effectifs'], mecanisme: 'deux roues à lire comme des disques', monde: 'une roulotte de glacier au plein soleil, une guêpe marchande et deux énormes roues', source: '6e, chapitre 19',
  police: 'fredoka', polices: ['oleo-script', 'rubik'], C: { encre: '#4a1631', soleil: '#ffd84f', framboise: '#dd2a63', creme: '#fff6e0', vanille: '#ffeaa3', chocolat: '#7a452d', fraise: '#ff9db3', pneu: '#4a3a4c', cornet: '#e6a452', corr: '#1c55c4' },
  NB: { soleil: '#ffffff', framboise: '#ffffff', creme: '#ffffff', vanille: '#ffffff', chocolat: '#8a8a8a', fraise: '#e2e2e2', pneu: '#ffffff', cornet: '#ffffff' },
  consigne: 'Chaque roue montre les parfums choisis dans une école. Écris l’effectif de chaque parfum, puis la lettre du cornet qui porte ce nombre.', pouce: 'Les boulons partagent la roue en 8 parts égales. Un huitième de 40, combien d’élèves ?',
  verifier: () => { ECOLES.forEach(e => exige(somme(e.h) === 8, 'la roue entière')); const L = unique(ECOLES.flatMap(e => PARFUMS.map((_, p) => eleves(e, p))), 'effectif'); return L.map(v => seul(CORNETS, c => c[0] === v, 'le cornet de ' + v)[1]).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, G = 'oleo-script', P = crayon(K, 4), { A, F, Fr, Fv, Fq, T, D, O, C } = P;
    // Le motif de chaque parfum : des grains de vanille, des pépites, des graines de fraise.
    const M = [K.motif('van', 34, 34, `<rect width="34" height="34" fill="${c('vanille')}"/><circle cx="9" cy="9" r="2.600" fill="${nb ? '#666' : '#b98a34'}"/><circle cx="26" cy="26" r="2.600" fill="${nb ? '#666' : '#b98a34'}"/>`), K.motif('cho', 40, 40, `<rect width="40" height="40" fill="${c('chocolat')}"/><path d="M6 8l10 3l-4 7l-8 -3zM26 26l10 2l-3 8l-9 -4z" fill="${nb ? '#ffffff' : '#4b2414'}"/>`), K.motif('fra', 36, 36, `<rect width="36" height="36" fill="${c('fraise')}"/><path d="M10 5q5 7 0 11q-5 -4 0 -11zM28 23q5 7 0 11q-5 -4 0 -11z" fill="${nb ? '#555' : '#d3264f'}"/>`)];
    let s = K.fond(nb ? '#fff' : c('soleil')) + C(suite(16, i => K.p(part(525, 560, 1300, i * 22.5, i * 22.5 + 11.25), '#ffe37c', RIEN)).join(''));
    s += titre(K, 66, 106, 'La tournée du glacier', 88, { F: G, w: 700, a: 'start', f: c('framboise'), ombre: '#ffffff', dx: 0, dy: 0, bord: '#fffaf0', be: 16 });
    s += signes(K, 870, 100, 50, p => K.p('M-13 4H13L0 36Z', nb ? '#ffffff' : c('cornet'), K.o(3.4)) + K.ro(0, -10, 19, p ? nb ? '#111' : c('framboise') : '#ffffff', K.o(3.4)));
    s += K.consigne(66, 164, 918, 156, { z: 43, w: 500, lh: 1.17, v: 'center' });
    // ── La roulotte : le toit et son cornet géant, l'auvent, la guêpe, deux plaques, les ailes des roues. ──
    s += C(K.r(-40, 930, 1130, 700, c('framboise'), 0, RIEN)) + D('M-40 930H1090', 5) + C(K.r(-40, 930, 1130, 14, '#b01a4b', 0, RIEN));
    s += F('M70 372H980Q1000 372 1000 392V760Q1000 790 970 790H80Q50 790 50 760V392Q50 372 70 372Z', c('creme')) + C(K.dans('rou', '<path d="M70 372H980Q1000 372 1000 392V760Q1000 790 970 790H80Q50 790 50 760V392Q50 372 70 372Z"/>', K.r(40, 640, 980, 160, '#ff9db3', 0, RIEN))) + D('M50 640H1000', 4) + F('M34 372Q34 340 66 340H984Q1016 340 1016 372Z', c('framboise'), '#ffffff');
    // La fenêtre et la marchande.
    s += Fq(404, 400, 242, 200, nb ? '#ffffff' : '#7fd3cf', 10) + K.dans('fen', '<rect x="406" y="402" width="238" height="196" rx="9"/>', K.g(525, 602, guepe(K, P))) + K.p('M414 400H636Q646 400 646 410V590Q646 600 636 600H414Q404 600 404 590V410Q404 400 414 400Z', 'none', K.o(4)) + Fq(386, 594, 278, 22, c('cornet'), 6);
    s += suite(8, i => K.p(`M${389 + i * 34} 372H${423 + i * 34}V408A17 17 0 0 1 ${389 + i * 34} 408Z`, i % 2 ? '#ffffff' : nb ? '#d6d6d6' : c('framboise'), K.o(3.6))).join('');
    s += ECOLES.map(e => { const x = e.x === 262 ? 224 : 826; return F(doux([[x - 150, 414], [x + 150, 414], [x + 150, 530], [x - 150, 530]], 16), '#ffffff') + K.t(x, 446, e.nom, 40, { w: 600 }) + K.t(x, 498, `${e.n}\u00a0élèves`, 48, { w: 700, F: 'rubik' }) + D(`M${x - 132} 472H${x + 132}`, 3); }).join('');
    s += Fq(478, 684, 94, 62, '#ffffff', 10) + K.t(525, 716, K.n, 46, { F: 'rubik', w: 700 });
    // ── Les roues : le pneu, huit boulons, le disque et ses trois parts. ──
    s += ECOLES.map((e, j) => { const O2 = [e.x, YR], R = 186, r = 146; let g = K.p(`M${e.x - 206} 790V${YR}A206 206 0 0 1 ${e.x + 206} ${YR}V790Z`, nb ? '#ffffff' : '#c81d55', K.o(4)) + C(K.ov(e.x, 932, 160, 12, '#9d1441', RIEN)) + Fr(e.x, YR, R, c('pneu')) + K.ro(e.x, YR, r + 5, '#ffffff', K.o(4));
      g += suite(8, i => { const [x, y] = vers(O2, i * 45, 169); return K.ro(x, y, 9, nb ? '#111' : '#ffffff', RIEN); }).join('');
      g += parts(e).map(([p, a, b]) => K.p(part(...O2, r, a, b), M[p], K.o(5))).join('') + K.ro(e.x, YR, 15, '#ffffff', K.o(4));
      return g + K.corr(parts(e).map(([p, a, b]) => { const [x, y] = vers(O2, (a + b) / 2, b - a < 50 ? 100 : 82); return K.r(x - 36, y - 24, 72, 48, '#ffffff', 10, K.o(3.6, '', K.ROUGE)) + K.t(x, y + 1, eleves(e, p), 40, { F: 'rubik', w: 700, f: K.ROUGE }); }).join('')); }).join('');
    // ── Dix cornets plantés dans le comptoir. ──
    s += K.r(-40, 944, 1130, 168, nb ? '#ffffff' : '#ffd84f', 0, K.o(4)) + C(K.r(-40, 1088, 1130, 22, '#f2bd2f', 0, RIEN));
    s += CORNETS.map(([n, l], i) => { const x = 112 + i * 91.8, bon = ECOLES.some(e => PARFUMS.some((_, p) => eleves(e, p) === n)); return F(`M${x - 29} 1020H${x + 29}L${x} 1106Z`, c('cornet')) + D(`M${x - 18} 1050L${x + 12} 1072M${x + 18} 1050L${x - 12} 1072`, 2.4, '#a8692a', '#999999') + Fr(x, 992, 40, '#ffffff') + K.t(x, 993, n, 44, { F: 'rubik', w: 700 }) + pastille(K, x, 1053, l, 25, { F: 'rubik', z: 42 }) + (bon ? K.corr(K.ro(x, 1053, 32, 'none', K.o(7, '', nb ? '#555' : K.ROUGE))) : ''); }).join('');
    // ── Le carnet de commandes : une page par école, une colonne par parfum. ──
    s += ECOLES.map((e, j) => { const x0 = j ? 550 : 66; return C(K.r(x0 + 8, 1138, 434, 346, '#b01a4b', 18, RIEN)) + Fq(x0, 1128, 434, 346, c('creme'), 18) + D(`M${x0} 1178H${x0 + 434}M${x0 + 144.7} 1178V1474M${x0 + 289.3} 1178V1474`, 3) + K.t(x0 + 217, 1154, e.nom, 38, { w: 600 }) + PARFUMS.map((q, p) => { const x = x0 + 72.3 + p * 144.7; return K.ro(x, 1206, 21, M[p], K.o(3.4)) + K.t(x, 1248, q, 36, { w: 500, ls: -1 }) + K.r(x - 58, 1271, 116, 70, '#ffffff', 10, K.o(3)) + K.corr(K.t(x, 1307, eleves(e, p), 48, { F: 'rubik', w: 700, f: K.ROUGE })); }).join(''); }).join('');
    s += casesA(K, ECOLES.flatMap((e, j) => PARFUMS.map((_, p) => [(j ? 550 : 66) + 72.3 + p * 144.7 - 52, 1355])), { cote: 104, z: 78, rx: 12, F: 'rubik', e: 5 });
    return s + K.pied({ z: 20, w: 500, f: nb ? '#111' : '#ffffff' }); },
  etapes: ['Chaque roue a 8 boulons, donc 8 parts égales. Au Nord, un huitième de 40, c’est 5 élèves ; au Sud, un huitième de 24, c’est 3.', 'Nord : vanille 2 × 5 = 10, G ; chocolat 5, O ; fraise 5 × 5 = 25, S.', 'Sud : vanille 4 × 3 = 12, I ; chocolat 3 × 3 = 9, E ; fraise 3, R.', 'Une boule de glace par 35 degrés, et c’est la fête dans le GOSIER.'] };
/** La guêpe marchande, à mi-corps derrière son comptoir ((0, 0) : le milieu du bas de la fenêtre) : les ailes, le tablier, la toque de papier. */
function guepe(K, P) { const nb = K.nb, c = K.c, { F, Fr, Fv, D, T } = P, J = nb ? '#ffffff' : '#ffc62e', N = nb ? '#555555' : '#3b2030';
  let s = deux(K, F('M34 -70C70 -130 118 -128 116 -96C114 -66 74 -50 38 -48Z', '#ffffff', '#ffffff', 3.4) + D('M46 -66Q80 -90 104 -96', 2.6)) + F('M-46 6C-54 -40 -34 -68 0 -68S54 -40 46 6Z', J) + F('M-49 -26Q0 -10 49 -26L47 -8Q0 8 -47 -8Z', N, '#777777', 3) + F('M-40 -52Q0 -38 40 -52L45 -40Q0 -26 -45 -40Z', N, '#777777', 3);
  s += T('M42 -46C66 -40 74 -58 70 -74', 9, N, '#777777', 3) + T('M-42 -46C-66 -40 -74 -58 -72 -70', 9, N, '#777777', 3);
  // La tête ronde, les antennes, la toque.
  s += deux(K, D('M16 -160C22 -182 36 -186 44 -176', 4.4) + Fr(45, -174, 6, N, '#777777', 3)) + F('M0 -160C36 -160 52 -138 50 -110C48 -82 28 -66 0 -66S-48 -82 -50 -110C-52 -138 -36 -160 0 -160Z', J) + [-1, 1].map(k => oeil(K, k * 21, -114, 15, .3, .3, .62)).join('') + D('M-16 -86Q0 -72 16 -86', 4) + (nb ? '' : K.ro(-34, -92, 7, '#ff8a5c', 'stroke="none" opacity=".6"') + K.ro(34, -92, 7, '#ff8a5c', 'stroke="none" opacity=".6"'));
  s += F('M-34 -146Q0 -160 34 -146L40 -172L20 -162L0 -182L-20 -162L-40 -172Z', '#ffffff');
  // Une cuillère à glace d'un côté, une boule de l'autre.
  return s + K.g(70, -86, F('M-13 0A13 13 0 0 1 13 0Z', nb ? '#dddddd' : '#ff9db3', '#dddddd', 3) + F('M-15 0H15A15 15 0 0 1 -15 0Z', '#dfe8ee', '#ffffff', 3)) + K.g(-72, -82, F('M-9 0H9L0 26Z', c('cornet'), '#ffffff', 3) + Fr(0, -8, 13, nb ? '#ffffff' : '#ffeaa3', '#ffffff', 3)); }

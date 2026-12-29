// LE GRAND PLATEAU — « Qui suis-je ? » : six portraits, à chaque fois un seul nom, le plus précis. Le nom donne la DIRECTION (quatre noms, quatre diagonales du plateau) ; on avance d'une case depuis l'étoile, et l'on ramasse la lettre.
// Les pièges : « quatre côtés égaux, donc un carré » (5) ; « un angle droit, donc un carré » (1) ; un losange aux diagonales de même longueur, qu'on laisse losange (2) ; un nom juste mais trop vague. Un mauvais nom sort du plateau, revient sur l'étoile, ou ramasse une lettre qui ne va pas.
// Unicité : chaque portrait est écrit comme un codage ; prouve() en tire ce qui est sûr, donc un seul nom le plus précis ; verifier() suit le chemin. Aucun autre chemin de six pas sur ces seize cases n'écrit un mot (essayé, tous les chemins).
import { RIEN, boules, crayon, etoile, prouve, trace } from '../outils-5-11.mjs';
const PHRASES = [['Je suis un parallélogramme et j’ai un angle droit.', { chev: [1, 2, 1, 2], droits: [0] }], ['Losange, mes diagonales ont la même longueur.', { cotes: [1, 1, 1, 1], diag: { n: [1, 1, 1, 1] } }], ['Parallélogramme, mes diagonales sont perpendiculaires.', { chev: [1, 2, 1, 2], diag: { perp: true } }], ['J’ai quatre côtés de même longueur, quatre angles droits.', { cotes: [1, 1, 1, 1], droits: [0, 1, 2, 3] }], ['J’ai quatre côtés de même longueur, c’est tout.', { cotes: [1, 1, 1, 1] }], ['Mes diagonales ont le même milieu, c’est tout.', { diag: { n: [1, 2, 1, 2] } }]];
const nom = ([, k]) => { const p = prouve(k); if (!p.para) throw new Error('portrait sans nom'); return p.carre ? 'carré' : p.los ? 'losange' : p.rect ? 'rectangle' : 'parallélogramme'; };
// Une case : [combien de pas vers le bas à gauche, combien vers le bas à droite], depuis la case du haut.
const DIR = { losange: [1, 0], 'carré': [0, 1], rectangle: [-1, 0], 'parallélogramme': [0, -1] }, DEPART = [1, 1];
const CASES = { '0,1': 'V', '0,2': 'I', '1,2': 'N', '1,3': 'Y', '2,3': 'L', '2,2': 'E', '0,0': 'C', '0,3': 'A', '1,0': 'R', '2,0': 'T', '2,1': 'O', '3,0': 'U', '3,1': 'S', '3,2': 'M', '3,3': 'P' };
const chemin = () => { let [v, f] = DEPART; return PHRASES.map(p => { const [a, b] = DIR[nom(p)]; v += a; f += b; if (!CASES[v + ',' + f]) throw new Error('hors du plateau'); return [v, f]; }); };
export default { nom: 'Le grand plateau', reponse: 'VINYLE', dur: 2, maths: ['caractériser un rectangle, un losange, un carré'], mecanisme: 'quatre noms, quatre directions', monde: 'un jeu télévisé des années 80, un lion permanenté et sa candidate', source: '5e, chapitre 11',
  police: 'barlow-condensed', polices: ['monoton', 'righteous'], C: { encre: '#2a1446', rose: '#e23a8e', rose2: '#c42678', jaune: '#ffd23f', turquoise: '#25b9b4', creme: '#fff8e8', violet: '#5b2a9d', clair: '#ffe3ef', corr: '#1c5fd4' },
  NB: { rose: '#ffffff', rose2: '#ffffff', jaune: '#ffffff', turquoise: '#dddddd', creme: '#ffffff', violet: '#ffffff', clair: '#eeeeee' },
  consigne: 'Qui parle ? Son nom le plus précis donne la direction. Avance d’une case depuis l’étoile, puis toujours depuis la case où tu es. Écris les six lettres.',
  pouce: 'Un carré est aussi un losange et un rectangle. Que faut-il ajouter à un losange pour l’avoir ?',
  verifier: () => { const C = chemin(); if (new Set(C.map(String)).size !== 6) throw new Error('une case deux fois'); return C.map(p => CASES[p]).join(''); },
  marque: (K, i) => K.ro(0, 0, 25, K.c('jaune'), K.o(3.6)) + K.t(0, 1, i + 1, 40, { w: 800 }),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, n1 = K.n1, P = crayon(K, 3.6);
    let s = K.fond(nb ? '#fff' : '#d42f84');
    // Les rayons du décor, qui partent du plateau, et les colonnes d'ampoules.
    s += nb ? '' : K.suite(18, i => { const a = i * 20 * Math.PI / 180, b = a + 10 * Math.PI / 180, R = 1500; return K.p(`M525 960L${n1(525 + R * Math.cos(a))} ${n1(960 + R * Math.sin(a))}L${n1(525 + R * Math.cos(b))} ${n1(960 + R * Math.sin(b))}Z`, '#e8559f', `${RIEN} opacity=".75"`); }).join('');
    // Le sol du studio : un damier qui fuit.
    s += P.A('M-40 1240H1090V1640H-40Z', '#5b2a9d', '#ffffff') + (nb ? '' : K.dans('sol', '<path d="M-40 1240H1090V1640H-40Z"/>', K.suite(6, r => { const y = 1240 + 14 * r * (r + 1.6), Y = 1240 + 14 * (r + 1) * (r + 2.6); return K.suite(16, i => (i + r) % 2 ? '' : K.poly([[525 + (i - 8) * (y - 960) * .42, y], [525 + (i - 7) * (y - 960) * .42, y], [525 + (i - 7) * (Y - 960) * .42, Y], [525 + (i - 8) * (Y - 960) * .42, Y]], '#7a45c0', RIEN)).join(''); }).join(''))) + K.li(-40, 1240, 1090, 1240, 4.5);
    // ── L'enseigne : le titre tout en tubes, un cadre d'ampoules. ──
    const amp = (x, y) => K.ro(x, y, 8, nb ? '#fff' : '#ffd23f', K.o(2.6));
    s += (nb ? '' : K.r(72, 50, 732, 164, '#2a1446', 30, `${RIEN} opacity=".35"`)) + P.Fq(66, 42, 732, 162, '#5b2a9d', 30, '#ffffff', 5) + K.r(82, 58, 700, 130, nb ? '#fff' : '#3a1a6e', 18, K.o(3)) + K.suite(23, i => amp(98 + i * 30.4, 50) + amp(98 + i * 30.4, 196)).join('') + K.suite(4, i => amp(74, 74 + i * 32) + amp(790, 74 + i * 32)).join('');
    s += K.decor(K.t(212, 86, 'LE GRAND', 42, { F: 'righteous', f: nb ? '#111' : '#7ff0e6', ls: 3 }) + K.t(462, 141, 'PLATEAU', 86, { F: 'monoton', f: nb ? '#111' : '#ffd23f' }));
    // Le numéro : un petit téléviseur à antennes ; la difficulté, ses trois boutons.
    s += K.g(898, 112, K.p('M-16 -42L-40 -72M16 -42L40 -72', 'none', K.o(4.6)) + K.ro(-40, -72, 6, E, RIEN) + K.ro(40, -72, 6, E, RIEN) + P.Fq(-84, -44, 168, 128, '#25b9b4', 20, '#dddddd', 5) + K.r(-70, -30, 140, 72, c('creme'), 16, K.o(4)) + K.t(0, 8, K.n, 60, { w: 800 }));
    s += K.points(860, 176, { pas: 38, signe: (x, y, p) => K.ro(x, y, 12, p ? (nb ? '#111' : '#ffd23f') : '#ffffff', K.o(3.4)) });
    // ── La consigne. ──
    s += P.Fq(66, 214, 918, 148, '#fff8e8', 14, '#ffffff', 4.6) + K.consigne(80, 213, 890, 150, { z: 43, w: 600, lh: 1.08, a: 'center', v: 'center', ls: -.3 });
    // Une flèche en diagonale : le même signe sur les pancartes et dans la solution.
    const fleche = (x, y, [v, f], k = 1, col = E) => { const [dx, dy] = [f - v, v + f]; return K.g(x, y, K.p(`M${-18 * dx} ${-18 * dy}L${17 * dx} ${17 * dy}M${17 * dx} ${-7 * dy}V${17 * dy}H${-7 * dx}`, 'none', K.o(8 / Math.sqrt(k), '', col)), k); };
    // ── L'écran géant et ses six phrases. ──
    s += P.Fq(66, 374, 918, 346, '#25b9b4', 30, '#dddddd', 5) + K.r(79, 386, 892, 322, c('creme'), 22, K.o(4)) + PHRASES.map(([d], i) => { const y = 415 + i * 53; return (i ? K.li(100, y - 26.5, 950, y - 26.5, 2.2, 'stroke-dasharray="3 9" opacity=".5"') : '') + K.ro(118, y, 20.5, c('jaune'), K.o(3.2)) + K.t(118, y + 1, i + 1, 36, { w: 800 }) + K.t(152, y + 1, d, 38, { w: 600, a: 'start' }) + K.corr(fleche(953, y, DIR[nom(PHRASES[i])], .52, K.ROUGE)); }).join('');
    // ── Le plateau : un grand losange de seize petits. ──
    const a = 87, b = 66, X = 525, Y = 818, cel = (v, f) => [X + (f - v) * a, Y + (v + f) * b], los = (x, y, k = 1) => trace([[x, y - b * k], [x + a * k, y], [x, y + b * k], [x - a * k, y]]);
    s += K.p(trace([[X, Y - b - 22], [X + 4 * a + 29, Y + 3 * b], [X, Y + 7 * b + 22], [X - 4 * a - 29, Y + 3 * b]].map(([x, y]) => [x, y + 16])), nb ? '#ccc' : '#8c1b56', K.o(5)) + K.p(trace([[X, Y - b - 22], [X + 4 * a + 29, Y + 3 * b], [X, Y + 7 * b + 22], [X - 4 * a - 29, Y + 3 * b]]), c('violet'), K.o(5));
    s += K.suite(16, i => { const v = i % 4, f = i / 4 | 0, [x, y] = cel(v, f), l = CASES[v + ',' + f]; return K.p(los(x, y), (v + f) % 2 ? c('creme') : c('clair'), K.o(4)) + (l ? K.t(x, y + 1, l, 62, { w: 800 }) : K.g(x, y + 2, K.p(etoile(36, 16), nb ? '#111' : c('jaune'), K.o(3.6)))); }).join('');
    s += K.corr(K.p(trace([DEPART, ...chemin()].map(p => { const [x, y] = cel(...p); return [x, y]; }), false), 'none', K.o(9, 'opacity=".45"', K.ROUGE)) + chemin().map(p => K.p(los(...cel(...p), .84), 'none', K.o(6, '', K.ROUGE))).join(''));
    // ── Le lion présentateur, à gauche ; la candidate, à droite. ──
    s += K.g(160, 1206, lion(K, P), .8) + K.g(890, 1196, candidate(K, P), .92);
    // Les quatre pancartes : un nom, une direction, chacune du côté où l'on part.
    const pan = (x, y, w, n) => { const d = DIR[n], g = d[1] - d[0]; return (nb ? '' : K.r(x - w / 2 + 6, y - 24, w, 64, '#2a1446', 14, `${RIEN} opacity=".3"`)) + P.Fq(x - w / 2, y - 32, w, 64, '#ffd23f', 14, '#ffffff', 4.6) + K.t(x - g * 27, y + 1, n, n.length > 12 ? 41 : 44, { w: 700 }) + fleche(x + g * (w / 2 - 32), y, d); };
    s += pan(230, 768, 328, 'parallélogramme') + pan(870, 768, 228, 'rectangle') + pan(174, 1276, 206, 'losange') + pan(884, 1276, 180, 'carré');
    return s + K.cases(1384, { cote: 102, jeu: 30, z: 80, marque: 34, dessin: (x, y, w) => K.r(x - 7, y - 7, w + 14, w + 14, nb ? '#fff' : '#25b9b4', 18, K.o(4)) + K.r(x, y, w, w, '#ffffff', 12, K.o(4)) }) + K.pied({ z: 23, w: 600, f: nb ? '#111' : '#ffffff' }); },
  etapes: ['1 : un parallélogramme à un angle droit est un rectangle. 2 : un losange aux diagonales de même longueur est un carré. 3 : un parallélogramme aux diagonales perpendiculaires est un losange.', '4 : un carré. 5 : un losange, rien ne dit qu’il a des angles droits. 6 : un parallélogramme.', 'Six pas sur le plateau, et la candidate gagne un VINYLE.'] };
/** Le présentateur : un lion au brushing vertigineux, veste à paillettes, micro. */
function lion(K, P) { const nb = K.nb, O = '#f08a2c', B = [[0, -70, 74], [-62, -40, 48], [62, -40, 48], [-78, -94, 46], [78, -94, 46], [-54, -140, 50], [54, -140, 50], [0, -164, 54], [-66, 10, 34], [66, 10, 34]], q = K.alea(8);
  let s = K.p(boules(B), 'none', K.o(8)) + K.p(boules(B), nb ? '#fff' : O, RIEN) + K.p('M-96 -110q16 -22 40 -14M-70 -156q18 -22 44 -10M-10 -192q20 -14 42 4M56 -156q26 -2 32 22M92 -104q14 14 4 34M-104 -70q-6 18 10 34M-72 -20q-8 20 10 34M74 -16q10 14 0 32', 'none', K.o(4, '', nb ? '#999' : '#c96414'));
  s += P.F('M-86 128Q-92 58 -46 40H46Q92 58 86 128Z', '#25b9b4', '#dddddd') + P.F('M-20 38L0 92L20 38Z', '#fff8e8') + P.F('M-46 40L-20 36L0 92L-30 74Z', '#7ff0e6') + P.F('M46 40L20 36L0 92L30 74Z', '#7ff0e6') + P.F('M-13 44L0 54L13 44V64L0 54L-13 64Z', '#e23a8e', '#999999', 3);
  s += K.suite(18, i => { const x = (i % 2 ? 1 : -1) * q(40, 74), y = q(80, 122); return K.g(x, y, K.p('M0 -7L2 -2L7 0L2 2L0 7L-2 2L-7 0L-2 -2Z', nb ? '#fff' : '#fff8e8', nb ? K.o(1.4) : RIEN)); }).join('');
  s += P.F('M-50 -84Q-50 -124 0 -124Q50 -124 50 -84Q52 -36 0 -30Q-52 -36 -50 -84Z', '#ffc56b') + P.Fv(0, -52, 32, 24, '#fff1d6') + P.F('M-14 -72H14L0 -58Z', '#2a1446', '#111111', 3) + K.p('M0 -58V-50M-20 -52Q-10 -40 0 -50Q10 -40 20 -52', 'none', K.o(3.4)) + P.F('M-11 -44Q0 -32 11 -44Q6 -46 0 -46T-11 -44Z', '#e23a8e', '#999999', 3) + P.oeil(-20, -88, 10, .4, .1) + P.oeil(20, -88, 10, .4, .1) + K.p('M-34 -106q12 -9 26 -2M34 -106q-12 -9 -26 -2', 'none', K.o(5));
  s += P.T('M72 98C100 92 100 40 74 20', 30, '#25b9b4', '#dddddd') + P.F('M50 10L30 -26L46 -36L64 -2Z', '#5b2a9d', '#cccccc') + P.Fr(33, -38, 17, '#cfd6e6', '#eeeeee') + P.Fr(64, 6, 19, '#ffc56b'); return s; }
/** La candidate : une poule à bandeau éponge et grandes lunettes, derrière son pupitre à gros bouton. */
function candidate(K, P) { const nb = K.nb;
  let s = P.F('M-50 60C-62 -10 -40 -96 4 -98C46 -96 58 -20 50 60Z', '#fff8e8') + P.F('M-16 -92Q-34 -120 -14 -122Q-10 -142 8 -130Q26 -140 28 -118Q44 -112 28 -92Z', '#ee3b52', '#cccccc') + P.F('M-36 -78Q0 -96 40 -76L42 -60Q0 -80 -38 -62Z', '#7ff0e6', '#dddddd') + P.F('M-20 -34L-48 -24L-20 -16Z', '#ffd23f') + P.F('M-26 -14Q-38 6 -26 14Q-14 6 -18 -12Z', '#ee3b52', '#cccccc', 3);
  s += K.ro(-16, -44, 19, '#ffffff', K.o(4.6)) + K.ro(24, -44, 19, '#ffffff', K.o(4.6)) + K.li(3, -46, 6, -46, 5) + K.ro(-20, -42, 7, K.encre, RIEN) + K.ro(19, -42, 7, K.encre, RIEN) + P.F('M36 0C66 -6 78 24 64 48Q44 40 34 22Z', '#fff8e8');
  return s + P.Fq(-86, 44, 172, 22, '#ffd23f', 8) + P.F('M-74 66H74L64 124H-64Z', '#e23a8e', '#ffffff') + P.Fv(-56, 42, 24, 9, '#5b2a9d', '#cccccc') + P.F('M-74 40Q-72 20 -56 20Q-40 20 -38 40Z', '#ee3b52', '#bbbbbb'); }

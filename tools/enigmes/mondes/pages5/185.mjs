// DES BLOCS ET DES CALCULS — cinq blocs verts emboîtés, sept expressions : on relie, à la règle, ceux qui font le même calcul. Le bloc du dedans se calcule d'abord ; dans l'expression, ce sont les parenthèses OU la priorité de la multiplication qui le disent.
// Les pièges : « (3 + 5) × 2 » lu « 3 + 5 × 2 », et l'inverse ; croire qu'il faut toujours des parenthèses (3 × 5 + 2 n'en a pas besoin). Le mauvais trait passe sur une autre lettre ; les sept résultats sont différents, on peut donc aussi vérifier en calculant.
// Unicité : verifier() lit les expressions DESSINÉES avec les priorités, compare les arbres, trace les cinq segments, et exige que chacun passe sur une lettre et à plus de 50 unités de toutes les autres.
import { RIEN, aplats, etoileFois, jeton, op, suite, vaut } from '../outils-5-19.mjs';
const BLOCS = [op(op(3, '+', 5), '*', 2), op(3, '+', op(5, '*', 2)), op(op(3, '*', 5), '+', 2), op(3, '*', op(5, '+', 2)), op(op(8, '-', 2), '*', 3)];
const FORMULES = ['3 + 5 × 2', '8 − 2 × 3', '(3 + 5) × 2', '3 × (5 + 2)', '2 × 3 + 5', '3 × 5 + 2', '(8 − 2) × 3'];
const XG = 412, XD = 722, yG = (i) => 566 + i * 148, yD = (j) => 552 + j * 103;
const LETTRES = [['J', 486, 612], ['E', 610, 610], ['T', 648, 1018], ['O', 648, 897], ['N', 524, 1162], ['A', 542, 560], ['R', 524, 730], ['L', 524, 862], ['C', 524, 1030], ['M', 629, 806]];
/** Une expression écrite, lue comme on la calcule : la multiplication d'abord, sauf parenthèses. */
const lis = (s) => { const J = s.replace(/−/g, '-').replace(/×/g, '*').match(/\d+|[-+*()]/g); let i = 0; const f = () => { if (J[i] === '(') { i++; const e = S(); i++; return e; } return +J[i++]; }, M = () => { let e = f(); while (J[i] === '*') { i++; e = op(e, '*', f()); } return e; }, S = () => { let e = M(); while (J[i] === '+' || J[i] === '-') { const o = J[i++]; e = op(e, o, M()); } return e; }; return S(); };
const pareil = (a, b) => JSON.stringify(a) === JSON.stringify(b), formule = (b) => { const L = FORMULES.map((f, j) => j).filter(j => pareil(lis(FORMULES[j]), b)); if (L.length !== 1) throw new Error(L.length + ' expressions pour un bloc'); return L[0]; };
const ecart = ([x, y], [ax, ay], [bx, by]) => { const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - ax - t * dx, y - ay - t * dy); };
const traversee = (i) => { const j = formule(BLOCS[i]), D = LETTRES.map(([l, x, y]) => [ecart([x, y], [XG, yG(i)], [XD, yD(j)]), l]).sort((a, b) => a[0] - b[0]); if (D[0][0] > 4 || D[1][0] < 50) throw new Error(`le trait ${i + 1} hésite : ${D.slice(0, 2)}`); return D[0][1]; };
export default { nom: 'Des blocs et des calculs', reponse: 'JETON', dur: 2, maths: ['traduire une expression en blocs, priorités'], mecanisme: 'un trait de règle, une lettre', monde: 'une salle de jeux, un dinosaure de briques et un grand tapis', source: '5e, chapitre 19',
  police: 'nunito', polices: ['bagel-fat-one', 'overpass'], C: { encre: '#3a2236', mur: '#ffb3a3', mur2: '#ff9f8d', tapis: '#fff6e4', corail: '#f4604f', jaune: '#ffc83a', bleu: '#5b9bea', violet: '#a47bdb', corr: '#c4007a' }, NB: { mur: '#ffffff', mur2: '#ffffff', tapis: '#ffffff', corail: '#ffffff', jaune: '#ffffff', bleu: '#ffffff', violet: '#ffffff' },
  consigne: 'Relie à la règle, point à point, chaque bloc à l’expression du même calcul. Écris la lettre traversée sous le numéro du bloc.', pouce: 'Quelle opération est dans le bloc du dedans ? C’est elle qu’on fait en premier.',
  verifier: () => { const V = FORMULES.map(f => vaut(lis(f))); if (new Set(V).size !== V.length) throw new Error('deux expressions donnent le même résultat'); return BLOCS.map((b, i) => traversee(i)).join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, n1 = K.n1, { F, R, V, Q, T, L, D } = aplats(K, { trait: 4 }), BG = 'bagel-fat-one';
    /** Une brique vue de face : ses tenons, son reflet. n : combien de tenons. */
    const brique = (x, y, w, h, f, n = Math.round(w / 38), o = {}) => suite(n, i => Q(x + (i + .5) * w / n - 11, y - 9, 22, 13, f, 3, '#ffffff', 4)).join('') + Q(x, y, w, h, f, 6, o.g || '#ffffff', 4.4) + D(K.r(x + 6, y + 6, w - 12, 5, '#ffffff', 2.5, 'stroke="none" opacity=".4"') + K.r(x + 5, y + h - 12, w - 10, 8, E, 3, 'stroke="none" opacity=".13"'));
    // ── Le mur et ses confettis. ──
    let s = K.fond(c('mur')) + D(K.r(-30, -30, 1110, 1640, K.motif('conf', 150, 150, `<g fill="${c('mur2')}"><circle cx="30" cy="36" r="10"/><path d="M96 20l22 8l-16 16z"/><rect x="60" y="92" width="20" height="20" rx="4" transform="rotate(20 70 102)"/><path d="M118 110q12 -14 24 0t-24 0"/></g>`), 0, RIEN));
    // ── Le dinosaure : ses briques portent le titre. ──
    const r1 = 104, r2 = 180, h = 74;
    s += [[272, 254, 66], [352, 254, 40], [640, 254, 66], [600, 254, 34]].map(([x, y, w], i) => brique(x, y, w, 44, i % 2 ? c('violet') : c('bleu'), 1, { g: '#e4e4e4' })).join('');
    s += brique(66, 232, 62, 22, c('jaune'), 1) + brique(122, 208, 74, 46, c('corail'), 2) + brique(194, r2, 62, h, c('bleu'), 2);
    s += brique(256, r2, 100, h, c('jaune'), 0) + brique(356, r2, 128, h, c('corail'), 0) + brique(484, r2, 300, h, c('jaune'), 0) + brique(784, r2, 62, h, c('violet'), 0);
    s += brique(276, r1, 62, h, c('violet'), 2) + brique(338, r1, 136, h, c('bleu'), 3) + brique(474, r1, 206, h, c('jaune'), 5) + brique(680, r1, 62, h, c('corail'), 2);
    s += brique(790, 134, 76, 48, c('corail'), 0) + brique(806, 88, 76, 48, c('bleu'), 1) + brique(842, 42, 142, 48, c('corail'), 3) + brique(884, 92, 94, 22, c('corail'), 0) + suite(4, i => K.r(896 + i * 20, 88, 12, 10, '#fff', 1, K.o(2.6))).join('') + K.ro(908, 63, 14, '#fff', K.o(4)) + K.ro(912, 64, 6.5, E, RIEN) + K.li(892, 46, 924, 52, 5) + K.ro(970, 56, 4, E, RIEN);
    s += [['Des', 406, r1], ['blocs', 577, r1], ['et', 306, r2], ['des', 420, r2], ['calculs', 634, r2]].map(([t, x, y]) => K.t(x, y + h / 2 + 1, t, 58, { F: BG })).join('');
    s += Q(66, 52, 146, 78, c('violet'), 8, '#fff', 4.4) + suite(3, i => Q(82 + i * 44, 43, 26, 12, c('violet'), 3, '#fff', 4)).join('') + K.t(139, 93, K.n, 54, { F: BG });
    s += K.points(88, 168, { pas: 40, signe: (x, y, p) => K.r(x - 13, y - 8, 26, 24, p ? (nb ? '#111' : c('corail')) : '#fff', 3, K.o(4)) + K.r(x - 7, y - 15, 14, 8, p ? (nb ? '#111' : c('corail')) : '#fff', 2, K.o(3.4)) });
    s += K.consigne(72, 306, 912, 176, { z: 43, lh: 1.24, w: 800, v: 'center' });
    // ── Le tapis, ses franges. ──
    s += suite(34, i => [508, 1248].map(y => K.li(66 + i * 27.8, y - (y < 900 ? 12 : 0), 66 + i * 27.8, y + (y < 900 ? 0 : 12), nb ? 3 : 6, '')).join('')).join('') + K.avec(K.fx.ombre(4, 7, 5, .22, '#3a2236'), Q(46, 502, 958, 742, c('tapis'), 22, '#fff', 5)) + D(K.r(58, 514, 934, 718, 'none', 14, K.o(7, '', '#ffd9a8')));
    // ── La solution, sous les lettres ; puis les blocs, les expressions, les lettres. ──
    s += K.corr(BLOCS.map((b, i) => K.p(`M${XG} ${yG(i)}L${XD} ${yD(formule(b))}`, 'none', K.o(8, '', K.ROUGE))).join(''));
    s += BLOCS.map((b, i) => jeton(K, b, 110, yG(i), 40) + K.ro(XG, yG(i), 9, E, 'stroke="#fff" stroke-width="3"') + K.ro(86, yG(i) - (i ? 0 : 0), 26, nb ? '#111' : E, RIEN) + K.t(86, yG(i) + 2, i + 1, 38, { w: 900, f: '#ffffff' })).join('');
    const TEINT = [c('jaune'), c('bleu'), c('corail'), c('violet')]; s += FORMULES.map((f, j) => brique(736, yD(j) - 34, 246, 70, TEINT[j % 4], 6) + K.t(859, yD(j) + 3, f, 43, { w: 900 }) + K.ro(XD, yD(j), 9, E, 'stroke="#fff" stroke-width="3"')).join('');
    s += LETTRES.map(([l, x, y]) => K.ro(x, y, 27, '#ffffff', K.o(4)) + K.t(x, y + 2, l, 42, { w: 900 })).join('');
    // Le mémo de l'étoile, sur le tapis.
    s += K.g(236, 1244, K.avec(K.fx.ombre(3, 5, 3, .3), K.r(-134, -34, 268, 66, nb ? '#fff' : '#ffe58a', 6, K.o(3.4))) + K.t(-2, 0, 'veut dire', 38, { w: 800 }) + etoileFois(K, -104, 0, 46) + K.p('M92 -10l20 20M112 -10l-20 20', 'none', K.o(5.4)), 1, -2);
    // ── Les cinq cases, sur leurs briques ; les jouets qui traînent. ──
    s += K.g(116, 1478, ours(K, { F, R, V, Q, L, D })) + K.g(944, 1478, anneaux(K, { Q, F }));
    s += K.cases(1368, { cote: 104, jeu: 30, z: 84, dessin: (x, y, k, i) => brique(x - 9, y - 54, k + 18, k + 68, c('tapis'), 3) + K.t(x + k / 2, y - 26, i + 1, 40, { w: 900 }) + K.r(x, y, k, k, '#fff', 6, K.o(4)) });
    s += K.p('M-40 1486H1090V1640H-40Z', nb ? '#fff' : '#e2745f', RIEN) + K.li(-40, 1486, 1090, 1486, 5);
    return s + K.pied({ z: 20, w: 700, f: nb ? '#111' : '#2b1628' }); },
  etapes: ['Le bloc du dedans se calcule d’abord. 1 : on ajoute 3 et 5, puis on double : (3 + 5) × 2, J. 2 : 5 × 2 d’abord, puis on l’ajoute à 3, soit 3 + 5 × 2, E.', '3 : 3 × 5 + 2, T. Pas de parenthèses : la multiplication est prioritaire.', '4 : 3 × (5 + 2), O. 5 : (8 − 2) × 3, N. Sans ces parenthèses, on calculerait autre chose.', 'Pour vérifier, calcule : 16, 13, 17, 21 et 18.'] };
/** Un ours en peluche assis, le bas en (0, 0), haut de 180. */
function ours(K, { F, R, V, Q, L, D }) { const P = '#c98a5e', P2 = '#eec59b'; return V(-34, -14, 22, 15, P, '#fff', 4) + V(34, -14, 22, 15, P, '#fff', 4) + V(-36, -14, 10, 7, P2, '#ddd', 3) + V(36, -14, 10, 7, P2, '#ddd', 3) + V(0, -48, 40, 42, P, '#fff', 4) + V(0, -42, 24, 27, P2, '#fff', 3) + V(-38, -62, 12, 24, P, '#fff', 4) + V(38, -62, 12, 24, P, '#fff', 4) + R(-32, -146, 16, P, '#fff', 4) + R(32, -146, 16, P, '#fff', 4) + R(-32, -146, 7, P2, '#ddd', 3) + R(32, -146, 7, P2, '#ddd', 3) + V(0, -114, 44, 38, P, '#fff', 4) + V(0, -102, 20, 15, P2, '#fff', 3) + R(-16, -120, 4.5, K.encre, '#111', 0) + R(16, -120, 4.5, K.encre, '#111', 0) + F('M-7 -110H7L0 -102Z', K.encre, '#111', 2) + L('M0 -102v5q-6 6 -11 0M0 -97q6 6 11 0', 3) + F('M-22 -80L-4 -74L-22 -64ZM22 -80L4 -74L22 -64Z', '#f4604f', '#ddd', 3.4) + R(0, -73, 6, '#f4604f', '#ddd', 3.4); }
/** Une tour d'anneaux de bois. */
function anneaux(K, { Q, F }) { return [[52, '#5b9bea'], [44, '#ffc83a'], [36, '#f4604f'], [28, '#a47bdb']].map(([w, f], i) => Q(-w, -30 - i * 28, 2 * w, 28, f, 14, i % 2 ? '#e4e4e4' : '#ffffff', 4)).join('') + F('M-9 -116C-22 -122 -22 -146 0 -148C22 -146 22 -122 9 -116Z', '#ffc83a', '#fff', 4); }

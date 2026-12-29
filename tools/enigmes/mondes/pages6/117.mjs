// UN IGLOO SUR MESURE — cinq pièces composées de rectangles, neuf briques de neige qui portent un calcul. Quel calcul donne l'aire de chaque pièce ? On découpe (une somme) ou l'on complète (une différence).
// Les pièges : prendre la hauteur totale pour celle d'un morceau, et compter deux fois le même coin (3 × 5 + 6 × 2) ; ajouter le trou au lieu de l'enlever (7 × 4 + 2 × 1). Dans les pièces 2 et 5, une longueur n'est pas écrite : 5 − 2 = 3.
// Unicité : verifier() relit l'aire de chaque pièce sur les sommets DESSINÉS (trous déduits), refait les neuf calculs écrits, tous différents, et exige une seule brique par pièce ; il contrôle aussi chaque cote sur la figure.
import { RIEN, aire, cote, crayon, distincts, enseigne, exige, seul, suite, trace } from '../outils-6-12.mjs';
const U = 32, d = (a, b, t, o) => ({ a, b, t, ...o });
const PIECES = [{ x: 112, y: 456, Q: [[0, 0], [3, 0], [3, 3], [6, 3], [6, 5], [0, 5]], coupe: [[0, 3], [3, 3]], C: [d([3, 0], [0, 0], 3, { d: 22 }), d([3, 3], [3, 0], 3, { d: 18, dt: [37, 0] }), d([0, 5], [6, 5], 6, { d: 26 }), d([6, 5], [6, 3], 2, { d: 18, dt: [37, 0] })] },
  { x: 440, y: 456, Q: [[0, 0], [6, 0], [6, 2], [4, 2], [4, 5], [3, 5], [3, 2], [0, 2]], coupe: [[3, 2], [4, 2]], C: [d([6, 0], [0, 0], 6, { d: 22 }), d([0, 0], [0, 2], 2, { d: 18, dt: [-37, 0] }), d([6, 5], [6, 0], 5, { d: 18, dt: [37, 0] }), d([3, 5], [4, 5], 1, { d: 26, nu: true })] },
  { x: 742, y: 474, Q: [[0, 0], [7, 0], [7, 4], [0, 4]], trou: [[3, 2], [5, 2], [5, 3], [3, 3]], C: [d([0, 4], [7, 4], 7, { d: 26 }), d([0, 4], [0, 0], 4, { d: 16, dt: [31, 0] }), d([5, 2], [3, 2], 2, { d: 13, dt: [0, -26] }), d([5, 3], [5, 2], 1, { nu: true, dx: 31 })] },
  { x: 112, y: 766, Q: [[0, 0], [6, 0], [6, 1], [3, 1], [3, 3], [6, 3], [6, 4], [0, 4]], coupe: [[6, 1], [6, 3]], C: [d([0, 4], [0, 0], 4, { d: 16, dt: [32, 0] }), d([6, 1], [3, 1], 3, { d: -20, vide: 0, dt: [0, 21] }), d([6, 3], [6, 1], 2, { d: 18, dt: [37, 0] }), d([0, 4], [6, 4], 6, { d: 26 })] },
  { x: 440, y: 752, Q: [[0, 0], [4, 0], [4, 2], [7, 2], [7, 5], [2, 5], [2, 2], [0, 2]], coupe: [[2, 2], [4, 2]], C: [d([4, 0], [0, 0], 4, { d: 22 }), d([0, 0], [0, 2], 2, { d: 18, dt: [-37, 0] }), d([7, 5], [7, 0], 5, { d: 18, dt: [37, 0] }), d([2, 5], [7, 5], 5, { d: 26 })] }];
const BRIQUES = [['6 × 2 + 1 × 3', 'A'], ['3 × 5 + 6 × 2', 'E'], ['7 × 4 − 2 × 1', 'U'], ['7 × 4 + 2 × 1', 'I'], ['6 × 4 − 2 × 3', 'N'], ['4 × 2 + 5 × 5', 'R'], ['4 × 2 + 5 × 3', 'A'], ['6 × 2 + 1 × 5', 'O'], ['3 × 3 + 6 × 2', 'S']];
const calcule = (t) => { exige(/^\d × \d [+−] \d × \d$/.test(t), 'calcul mal écrit : ' + t); const [a, b, s, x, y] = t.replace(/ × /g, ' ').split(' '); return a * b + (s === '+' ? 1 : -1) * x * y; };
const mesure = (p) => { p.C.forEach(c => exige(Math.abs(Math.hypot(c.a[0] - c.b[0], c.a[1] - c.b[1]) - c.t) < 1e-9, 'cote fausse')); return aire(p.Q) - (p.trou ? aire(p.trou) : 0); };
export default { nom: 'Un igloo sur mesure', reponse: 'SAUNA', dur: 2, maths: ['aire d’une figure composée de rectangles'], mecanisme: 'à chaque pièce son calcul', monde: 'la banquise sous une aurore boréale, un igloo de luxe et son ours architecte', source: '6e, chapitre 12',
  police: 'nunito', polices: ['sniglet', 'barlow-condensed'], C: { encre: '#12284a', nuit: '#1a3f73', neige: '#f2f9fd', glace: '#bfe2f4', vert: '#7fe6c0', orange: '#ff8a3d', corr: '#cf1f4a' }, NB: { nuit: '#ffffff', neige: '#ffffff', glace: '#e6e6e6', vert: '#ffffff', orange: '#ffffff' },
  consigne: 'Quel calcul donne l’aire de chaque pièce ? Écris la lettre de la bonne brique.',
  pouce: 'Trace un trait pour faire deux rectangles, ou enlève le morceau qui manque.',
  verifier: () => { distincts(BRIQUES.map(b => calcule(b[0])), 'aires des briques'); return PIECES.map(p => seul(BRIQUES, b => calcule(b[0]) === mesure(p), 'brique')[1]).join(''); },
  marque: (K, i) => numero(K, 0, 0, i + 1),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, n1 = K.n1, P = crayon(K, 4), T = 'sniglet';
    // ── La nuit polaire, l'aurore, les étoiles ; la banquise. ──
    let s = K.fond(nb ? '#fff' : K.degrade('nuit', [[0, '#122a55'], [.26, '#2b6a97'], [1, '#2b6a97']]));
    s += P.S([['M-40 150C160 40 300 220 520 110S860 30 1090 130V230C880 130 720 210 520 210S180 140 -40 250Z', '#7fe6c0', .5], ['M-40 70C200 130 340 20 600 70S920 130 1090 40V110C900 190 760 90 600 130S220 200 -40 130Z', '#5fc6d8', .4]].map(([D, f, q]) => K.p(D, f, `${RIEN} opacity="${q}" ${K.fx.flou(9)}`)).join('') + suite(22, i => K.ro((i * 197) % 1050, 20 + (i * 83) % 210, 2 + i % 3, '#ffffff', `${RIEN} opacity=".85"`)).join(''));
    s += P.F('M-40 392C140 356 330 380 560 374S900 360 1090 388V1640H-40Z', c('neige'), '#ffffff', 4.4);
    // ── L'igloo de luxe : une cheminée, un hublot, une antenne ; la fumée. ──
    s += K.g(822, 384, igloo(K, P));
    // ── Le titre et la consigne. ──
    s += enseigne(K, 66, 106, 'Un igloo', 98, { F: T, w: 800, a: 'start', f: '#ffffff', bord: '#12284a', be: 15, ombre: '#5fc6d8', nb: '#111' }) + enseigne(K, 66, 194, 'sur mesure', 86, { F: T, w: 800, a: 'start', f: '#c8f5e2', bord: '#12284a', be: 15, ombre: '#5fc6d8', nb: '#111' });
    s += K.r(52, 244, 600, 156, nb ? '#fff' : '#ffffff', 20, K.o(4.2)) + K.consigne(72, 248, 566, 148, { z: 42, w: 700, lh: 1.12, v: 'center', ls: -.9 });
    // ── Les pièces, sur le plan. ──
    s += PIECES.map((p, i) => { const M = (Q) => Q.map(([x, y]) => [p.x + x * U, p.y + y * U]), Q = M(p.Q); let g = P.S(K.g(6, 8, K.p(trace(Q), '#9cc6dd', RIEN)));
      g += K.p(trace(Q), nb ? K.motif('glace', 30, 30, '<rect width="30" height="30" fill="#fff"/>') : c('glace'), K.o(5.4)) + P.S(K.dans('piece' + i, `<path d="${trace(Q)}"/>`, K.p(suite(9, j => `M${p.x - 60 + j * 44} ${p.y + 190}l70 -200`).join(''), 'none', K.o(6, 'opacity=".45"', '#ffffff'))));
      if (p.trou) { const T0 = M(p.trou); g += K.p(trace(T0), nb ? '#fff' : '#2b6a97', K.o(5)) + (nb ? K.p(trace(T0), K.hachures('eau', '#999', { pas: 9 }), K.o(5)) : K.p(`M${T0[0][0] + 14} ${T0[0][1] + 18}q10 -8 20 0t20 0M${T0[0][0] + 44} ${T0[0][1] + 26}q10 -8 20 0`, 'none', K.o(3, '', '#8fd0e8'))); }
      g += p.C.map(q => { const [A, B] = M([q.a, q.b]), o = { d: q.d, z: 41, w: 700, rappel: false, h: 8, e: 3.2, F: 'barlow-condensed' }; if (q.nu) return q.a[0] === q.b[0] ? K.t(A[0] + (q.dx || 28), (A[1] + B[1]) / 2 + 1, `${q.t} m`, 41, { w: 700, F: 'barlow-condensed' }) : K.t((A[0] + B[0]) / 2, A[1] + q.d, `${q.t} m`, 41, { w: 700, F: 'barlow-condensed' }); return cote(K, A, B, `${q.t} m`, q.dt ? { ...o, dt: q.dt } : { ...o, vide: 56 }); }).join('');
      if (p.coupe) { const [A, B] = M(p.coupe); g += K.corr(K.p(`M${A}L${B}`, 'none', K.o(6, 'stroke-dasharray="10 9"', nb ? '#555' : K.ROUGE))); }
      return g + numero(K, p.x - 34 + (i === 2 ? 24 : 0), p.y - 18 - (i === 2 ? 12 : 0), i + 1); }).join('');
    // ── L'ours architecte et sa pancarte. ──
    s += K.g(876, 806, ours(K, P), .96);
    s += K.r(720, 906, 270, 98, nb ? '#fff' : '#fff3d8', 10, K.o(4.2)) + K.t(855, 934, 'Tous les angles', 36, { w: 800, ls: -1.2 }) + K.t(855, 974, 'sont droits.', 36, { w: 800, ls: -1.2 });
    // ── Le mur de neige : neuf briques, un calcul et une lettre. ──
    s += BRIQUES.map(([t, l], i) => { const j = (i / 3) | 0, x = 56 + (i % 3) * 315, y = 1024 + j * 92, bon = PIECES.some(p => mesure(p) === calcule(t)); return P.S(K.r(x + 5, y + 7, 306, 80, '#9cc6dd', 14, RIEN)) + K.r(x, y, 306, 80, '#ffffff', 14, K.o(4.2)) + K.t(x + 122, y + 42, t, 38, { w: 800, ls: -1 }) + K.ro(x + 268, y + 40, 28, nb ? '#fff' : c('vert'), K.o(3.8)) + K.t(x + 268, y + 42, l, 42, { w: 800 }) + K.corr(bon ? K.ro(x + 268, y + 40, 32, 'none', K.o(8, '', K.ROUGE)) : ''); }).join('');
    // ── Les cases : cinq glaçons. ──
    s += P.F('M-40 1322C240 1300 520 1326 760 1314S1000 1306 1090 1318V1640H-40Z', '#9fd0e8', '#ffffff', 4.2);
    s += K.points(850, 1376, { pas: 48, signe: (x, y, p) => flocon(K, x, y, p) }) + K.t(898, 1446, K.n, 58, { F: T, w: 800 });
    return s + K.cases(1372, { x: 408, cote: 104, jeu: 38, z: 82, marque: 28, dessin: (x, y, k) => P.S(K.r(x + 5, y + 7, k, k, '#5fa6c8', 18, RIEN)) + K.r(x, y, k, k, '#ffffff', 18, K.o(4.8)) + P.S(K.p(`M${x + 14} ${y + 30}q0 -16 16 -16h14`, 'none', K.o(5, '', '#bfe2f4'))) }) + K.pied({ z: 20, w: 700 }); },
  etapes: ['1 : un carré de 3 × 3 et, dessous, un rectangle de 6 × 2, S. 2 : une barre de 6 × 2 et un pied de 1 m sur 5 − 2 = 3 m, A. 3 : 7 × 4, moins le trou, U.', '4 : 6 × 4, moins le creux de 2 × 3, N. 5 : 4 × 2 et 5 × 3, car 5 − 2 = 3, A.', 'Pour la pièce 1, avec 3 × 5 + 6 × 2, le coin du bas est compté deux fois.', 'Dans un igloo, l’ours a installé un SAUNA. Depuis, il n’y a plus d’igloo.'] };
function numero(K, x, y, n) { return K.ro(x, y, 25, K.nb ? '#111' : K.encre, K.o(3.4, '', '#ffffff')) + K.t(x, y + 1, n, 36, { w: 800, f: '#ffffff' }); }
function flocon(K, x, y, p) { const f = p ? K.nb ? '#111' : '#12284a' : K.nb ? '#aaa' : '#ffffff'; return K.p(suite(3, i => { const a = (i * 60 + 30) * Math.PI / 180, X = Math.cos(a) * 19, Y = Math.sin(a) * 19; return `M${K.n1(x - X)} ${K.n1(y - Y)}L${K.n1(x + X)} ${K.n1(y + Y)}`; }).join('') + suite(6, i => { const a = (i * 60 + 30) * Math.PI / 180, q = (r, t) => `${K.n1(x + r * Math.cos(a + t))} ${K.n1(y + r * Math.sin(a + t))}`; return `M${q(17, .5)}L${q(10, 0)}L${q(17, -.5)}`; }).join(''), 'none', K.o(p ? 5 : 4, '', f)); }
/** L'igloo : (0, 0) au milieu de sa base. */
function igloo(K, P) { const nb = K.nb, br = K.o(3, '', nb ? '#999' : '#a9d3e8'); let s = '';
  s += P.F('M66 -140V-196H104V-118Z', '#ff8a3d', '#dddddd', 4.2) + P.F('M58 -210H112V-192H58Z', '#ffffff', '#ffffff', 4.2) + (nb ? '' : K.p('M86 -222c-16 -18 14 -28 0 -48s16 -26 4 -46', 'none', K.o(9, 'opacity=".75"', '#ffffff')));
  s += P.F('M-150 6C-156 -100 -86 -172 0 -172S156 -100 150 6Z', '#ffffff', '#ffffff', 5) + K.p('M-146 -46Q0 -30 146 -46M-122 -102Q0 -86 122 -102M-66 -156Q0 -146 66 -156M-60 -162V-150M0 -150V-91M-70 -148V-95M70 -148V-95M-104 -96L-110 -42M-36 -90V-38M36 -90V-38M104 -96L110 -42M-66 -40V4M-124 -44V4M66 -40V4M124 -44V4', 'none', br);
  s += P.F('M-52 8V-26C-52 -62 -26 -78 0 -78S52 -62 52 -26V8Z', '#ffffff', '#ffffff', 4.6) + P.F('M-34 8V-24C-34 -48 -18 -60 0 -60S34 -48 34 -24V8Z', '#1a3f73', '#cccccc', 4) + P.Fr(92, -76, 19, '#ffd45c', '#ffffff', 4.2) + K.p('M92 -95V-57M73 -76H111', 'none', K.o(3));
  s += K.p('M-96 -132L-122 -190M-122 -190l-16 10M-122 -190l18 -4', 'none', K.o(4)) + P.Fr(-122, -192, 6, '#ff8a3d', '#fff', 3) + P.F('M-46 8H46L62 22H-62Z', '#ff8a3d', '#dddddd', 3.6);
  return s; }
/** L'ours polaire, vu jusqu'à la taille : un casque de chantier, un crayon sur l'oreille, une équerre. */
function ours(K, P) { const nb = K.nb, E = K.encre, B = '#ffffff', o = 4.4; let s = '';
  s += P.F('M-86 112C-96 30 -62 -14 0 -14S96 30 86 112Z', B, '#ffffff', o) + [-1, 1].map(g => P.Fr(g * 58, -92, 20, B, '#ffffff', o) + P.Ar(g * 58, -90, 10, '#ffc7b0', '#ffffff', 'opacity="1"')).join('');
  s += P.F('M0 -122C48 -122 76 -92 76 -54C76 -12 44 10 0 10S-76 -12 -76 -54C-76 -92 -48 -122 0 -122Z', B, '#ffffff', o) + P.F('M0 -50C24 -54 40 -38 38 -20C36 0 18 4 0 4S-36 0 -38 -20C-40 -38 -24 -54 0 -50Z', '#e3f1f8', '#ffffff', 3.6);
  s += P.F('M-15 -40Q0 -50 15 -40Q12 -26 0 -24Q-12 -26 -15 -40Z', E, '#111111', 2.6) + K.p('M0 -24V-14M-16 -12Q-8 -4 0 -13Q8 -4 16 -12', 'none', K.o(3.8)) + [-32, 32].map(x => P.oeil(x, -62, 11, -.6, .7)).join('');
  s += P.F('M-72 -84C-70 -132 -38 -150 0 -150S70 -132 72 -84Q0 -104 -72 -84Z', '#ff8a3d', '#dddddd', o) + P.F('M-86 -78Q0 -108 86 -78Q82 -68 74 -68Q0 -92 -74 -68Q-82 -68 -86 -78Z', '#ffa869', '#ffffff', 4) + P.F('M-12 -149Q0 -153 12 -149L10 -99Q0 -101 -10 -99Z', '#ffc79a', '#ffffff', 3.4);
  s += P.F('M-66 4C-30 26 30 26 66 4L74 26C36 50 -36 50 -74 26Z', '#d63d52', '#cccccc', o) + P.F('M34 34L70 28L82 82L46 88Z', '#d63d52', '#cccccc', o) + P.S(K.p('M50 74l26 -5M47 62l26 -5', 'none', K.o(4, '', '#ffd0c0')));
  s += P.F('M-128 92L-128 -10L-44 92Z', '#ffd45c', '#ffffff', o) + K.p('M-112 78V36L-78 78Z', nb ? '#fff' : '#f2f9fd', K.o(3.4)) + P.F('M-86 40C-108 52 -112 74 -98 88C-84 92 -70 82 -66 68Z', B, '#ffffff', o);
  return s; }

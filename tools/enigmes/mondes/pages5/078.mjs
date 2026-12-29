// LES CERFS-VOLANTS MESURÉS — cinq figures codées, chacune avec son périmètre ou son aire : l'équation sort du dessin (3x = 36, 5x = 30, x + 7 + 8 = 24). On compte x nœuds sur la queue du cerf-volant, et l'on tombe sur la lettre.
// Les pièges : prendre l'aire du rectangle pour un périmètre (30 − 5 − 5 = 20, donc 10) ; partager le périmètre du carré en 2 (10) ; oublier un côté du triangle (24 − 7 = 17, il n'y a pas tant de nœuds).
// Unicité : verifier() relit le codage, écrit l'équation, la résout, et contrôle que chaque figure est TRACÉE à ses vraies proportions. Les lettres voisines (x − 1, x + 1) et celles des erreurs ne donnent aucun mot (essayé sur le dictionnaire).
import { RIEN, alea, casesA, ex, pinceau, seule, suite, trace } from '../outils-5-08.mjs'; import { angle, egal, mesure } from '../maths.mjs';
const dist = (A, B) => Math.hypot(A[0] - B[0], A[1] - B[1]);
// Une figure : ses côtés dans l'ordre (x, un nombre, ou null : rien n'est écrit), ce que dit son étiquette, et ses sommets, à l'échelle. codes : les petits traits ; droit : les angles droits codés ; ou : les côtés où l'on écrit.
const tri = (a, b, c, k) => { const X = (b * b + c * c - a * a) / (2 * c), Y = Math.sqrt(b * b - X * X); return [[0, 0], [X * k, -Y * k], [c * k, 0]]; }; // côtés : gauche b, droite a, base c
const FIGS = [
  { nom: 'carré', q: 'périmètre', v: 20, cotes: ['x', 'x', 'x', 'x'], ecrit: [3], codes: 1, droit: true, S: [[0, 0], [0, -118], [118, -118], [118, 0]] },
  { nom: 'triangle équilatéral', q: 'périmètre', v: 36, cotes: ['x', 'x', 'x'], ecrit: [2], codes: 1, S: tri(12, 12, 12, 13) },
  { nom: 'rectangle', q: 'aire', v: 30, cotes: [5, 'x', 5, 'x'], ecrit: [0, 3], droit: true, S: [[0, 0], [0, -105], [126, -105], [126, 0]] },
  { nom: 'losange', q: 'périmètre', v: 28, cotes: ['x', 'x', 'x', 'x'], ecrit: [0], codes: 2, S: [[74, 0], [0, -94], [74, -188], [148, -94]] },
  { nom: 'triangle', q: 'périmètre', v: 24, cotes: [7, 8, 'x'], ecrit: [0, 1, 2], S: tri(8, 7, 9, 16.4) }];
const QUEUES = ['SRAUEITLOPNM', 'ATISOURLEMIN', 'LESARVTOICUD', 'TIRENUOASLCP', 'NOERASIMLUDC'];
const equation = (f) => { if (f.q === 'aire') return `5 × x = ${f.v}`; const nx = f.cotes.filter(c => c === 'x').length, n = f.cotes.filter(c => c !== 'x'); return `${nx > 1 ? nx : ''}x${n.map(v => ' + ' + v).join('')} = ${f.v}`; }, longueur = (f) => seule(equation(f));
const honnete = (f) => { const x = longueur(f), n = f.S.length, U = f.S.map((A, i) => dist(A, f.S[(i + 1) % n]) / (f.cotes[i] === 'x' ? x : f.cotes[i])); if (Math.max(...U) / Math.min(...U) > 1.006) throw new Error(f.nom + ' mal tracé : ' + U.map(u => u.toFixed(2))); if (f.droit && f.S.some((A, i) => Math.abs(mesure(f.S[(i + n - 1) % n], A, f.S[(i + 1) % n]) - 90) > .1)) throw new Error(f.nom + ' : angle droit'); return x; };
export default { nom: 'Les cerfs-volants mesurés', reponse: 'ENVOL', dur: 2, maths: ['équation tirée d’un périmètre ou d’une aire'], mecanisme: 'compter x nœuds sur la queue', monde: 'l’atelier d’un panda roux, fabricant de petits cerfs-volants de papier', source: '5e, chapitre 8',
  police: 'zen-maru-gothic', polices: ['chango', 'barlow-condensed', 'nunito'], C: { encre: '#3a1420', mur: '#ffd9cf', rose: '#ff9d92', rouge: '#d8334a', jaune: '#ffc845', papier: '#fffaf0', bambou: '#a9c66c', roux: '#d9622b', corr: '#0a6fa8' },
  NB: { mur: '#ffffff', rose: '#ffffff', rouge: '#d6d6d6', jaune: '#ffffff', papier: '#ffffff', bambou: '#ffffff', roux: '#d0d0d0' },
  consigne: 'Trouve la longueur <i>x</i> du côté, en cm. Compte <i>x</i> nœuds depuis le haut de la queue et écris la lettre.',
  pouce: 'Périmètre : on ajoute tous les côtés. Aire du rectangle : on multiplie longueur et largeur.',
  verifier: () => FIGS.map((f, i) => { const x = honnete(f); if (!Number.isInteger(x) || x < 1 || x > QUEUES[i].length) throw new Error(f.nom + ' : ' + x); return QUEUES[i][x - 1]; }).join(''),
  feuille(K) { const { nb, c, n1 } = K, E = K.encre, P = pinceau(K, 4), T = 'chango', X = suite(5, i => 157 + i * 184), F2 = 'barlow-condensed';
    // ── Le mur de papier de l'atelier, ses panneaux ; la tringle de bambou.
    let s = K.fond(c('mur')) + P.C(suite(60, i => { const x = (i % 10) * 118 - 10 + (Math.floor(i / 10) % 2) * 59, y = Math.floor(i / 10) * 60 + 10; return K.p(`M${x - 34} ${y}A34 34 0 0 1 ${x + 34} ${y}M${x - 20} ${y}A20 20 0 0 1 ${x + 20} ${y}`, 'none', K.o(4, 'opacity=".55"', c('rose'))); }).join(''));
    s += X.map((x, i) => P.Fq(x - 90, 412, 180, 1072, c('papier'), 0, '#ffffff', 4)).join('') + P.C(X.map(x => K.p(`M${x - 84} 420h168v14h-168z`, '#f3dcc4', RIEN)).join(''));
    // ── Le panda roux, derrière la tringle ; le titre ; le numéro sur une bobine.
    s += K.g(872, 406, panda(K, P));
    s += P.C(K.decor(K.t(71, 82, 'Les cerfs-volants', 58, { F: T, a: 'start', f: E, halo: E, he: 12 }) + K.t(71, 142, 'mesurés', 58, { F: T, a: 'start', f: E, halo: E, he: 12 }))) + K.t(66, 76, 'Les cerfs-volants', 58, { F: T, a: 'start', f: nb ? '#fff' : c('jaune'), halo: E, he: 12 }) + K.t(66, 136, 'mesurés', 58, { F: T, a: 'start', f: nb ? '#fff' : c('jaune'), halo: E, he: 12 });
    s += K.g(470, 138, P.Fq(-46, -34, 92, 68, c('rouge'), 4, '#ffffff', 4) + P.Fq(-56, -40, 14, 80, c('bambou'), 4, '#ffffff', 4) + P.Fq(42, -40, 14, 80, c('bambou'), 4, '#ffffff', 4) + K.r(-32, -26, 64, 52, '#ffffff', 8, K.o(3.4)) + K.t(0, 0, K.n, 44, { w: 900 }));
    s += K.points(562, 138, { pas: 48, signe: (x, y, p) => K.p(`M${x} ${y - 24}L${x + 18} ${y - 4}L${x} ${y + 26}L${x - 18} ${y - 4}Z`, p ? (nb ? '#555' : c('rouge')) : (nb ? '#fff' : c('papier')), K.o(4)) + K.p(`M${x} ${y - 24}V${y + 26}M${x - 18} ${y - 4}H${x + 18}`, 'none', K.o(2.6, '', p && nb ? '#fff' : E)) });
    s += P.F('M50 178H738V392H50Z', c('papier'), '#ffffff', 4.5) + K.consigne(65, 176, 660, 172, { z: 42, w: 700, lh: .98, a: 'center', v: 'center', ls: -1.6 }) + K.li(74, 346, 714, 346, 3, 'stroke-dasharray="2 10"') + K.t(394, 369, 'Les figures ne sont pas à la même échelle.', 38, { F: F2, w: 600 });
    s += P.Fq(-20, 392, 1090, 24, c('bambou'), 0, '#ffffff', 4.5) + K.p('M130 392V416M340 392V416M560 392V416M770 392V416M980 392V416', 'none', K.o(4)) + P.C(K.p('M-20 399H1070', 'none', K.o(4, 'opacity=".7"', '#d6e8a4')));
    // ── Les cinq cerfs-volants, leur étiquette, leur queue.
    s += FIGS.map((f, i) => { const xs = f.S.map(p => p[0]), ys = f.S.map(p => p[1]), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys), x0 = X[i] - w / 2 - Math.min(...xs) + (i === 2 ? 14 : 0), y0 = 531 + h / 2 - (i === 3 ? 0 : i === 0 ? 10 : 6) - (i === 4 || i === 1 ? 8 : 0), S = f.S.map(([a, b]) => [a + x0, b + y0]), cx = S.reduce((a, p) => a + p[0], 0) / S.length, cy = S.reduce((a, p) => a + p[1], 0) / S.length, haut = Math.min(...S.map(p => p[1])), n = S.length, L = longueur(f);
      let g = K.p(f.droit ? `M${X[i]} 416V444L${n1(S[1][0])} ${n1(S[1][1])}M${X[i]} 444L${n1(S[2][0])} ${n1(S[2][1])}` : `M${n1(S.find(p => p[1] === haut)[0])} 416V${n1(haut)}`, 'none', K.o(3.4)) + (nb ? '' : K.p(trace(S), E, `${RIEN} opacity=".16" transform="translate(7 9)"`)) + K.p(trace(S), nb ? '#fff' : ['#ffc845', '#8fd3d1', '#ff9d92', '#ffc845', '#8fd3d1'][i], RIEN);
      // Un seul motif de papier, pâle, qui ne coupe pas les écritures ; les baguettes ; le bord.
      g += P.C(K.dans('cv' + i, `<path d="${trace(S)}"/>`, suite(9, k => K.p(`M${n1(cx - 160)} ${n1(cy - 90 + k * 26)}q20 -14 40 0t40 0t40 0t40 0t40 0t40 0t40 0`, 'none', K.o(4, 'opacity=".32"', '#ffffff'))).join(''))) + K.p(trace(S), 'none', K.o(5.5));
      if (f.droit) g += S.map((A, k) => angle(K, S[(k + n - 1) % n], A, S[(k + 1) % n], { droit: true, r: 30, e: 3.4 })).join('');
      if (f.codes) g += S.map((A, k) => egal(K, A, S[(k + 1) % n], f.codes, { e: 4.5, h: 12, pas: 10 })).join('');
      f.ecrit.forEach(k => { const A = S[k], B = S[(k + 1) % n], m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], l = Math.hypot(m[0] - cx, m[1] - cy) || 1, u = [-(B[1] - A[1]) / dist(A, B), (B[0] - A[0]) / dist(A, B)], sg = u[0] * (m[0] - cx) + u[1] * (m[1] - cy) > 0 ? 1 : -1, v = f.cotes[k], d = v === 'x' ? (f.codes === 2 ? 36 : 26) : Math.abs(u[0]) > .9 ? 24 : 27, e = f.codes ? 6 : 0; g += ex(K, m[0] + sg * u[0] * (d + e * Math.abs(u[0])), m[1] + sg * u[1] * (d + e * Math.abs(u[1])) + (v === 'x' ? -3 : 0), v, v === 'x' ? 46 : 38, { w: 900 }); });
      // L'étiquette ; la queue et ses douze nœuds.
      g += P.Fq(X[i] - 80, 650, 160, 82, '#ffffff', 10, '#ffffff', 4) + K.t(X[i], 671, f.q, 36, { F: F2, w: 700 }) + K.t(X[i], 709, `${f.v} ${f.q === 'aire' ? 'cm²' : 'cm'}`, 40, { F: F2, w: 800 });
      const N = suite(12, k => [X[i] + (k % 2 ? 8 : -8), 759 + k * 50.6]);
      g += K.p(`M${X[i]} 732` + N.map(([a, b]) => `L${a} ${b}`).join(''), 'none', K.o(4));
      g += N.map(([a, b], k) => P.F(`M${a - 14} ${b}C${a - 30} ${b - 24} ${a - 58} ${b - 24} ${a - 62} ${b - 16}Q${a - 56} ${b} ${a - 62} ${b + 16}C${a - 58} ${b + 24} ${a - 30} ${b + 24} ${a - 14} ${b}ZM${a + 14} ${b}C${a + 30} ${b - 24} ${a + 58} ${b - 24} ${a + 62} ${b - 16}Q${a + 56} ${b} ${a + 62} ${b + 16}C${a + 58} ${b + 24} ${a + 30} ${b + 24} ${a + 14} ${b}Z`, k % 2 ? c('rouge') : c('rose'), k % 2 ? '#dddddd' : '#ffffff', 3.4) + K.ro(a, b, 24, '#ffffff', K.o(3.6)) + K.t(a, b + 1, QUEUES[i][k], 36, { w: 900, F: 'nunito' }) + (k + 1 === L ? K.corr(K.ro(a, b, 28, 'none', K.o(8, '', K.ROUGE)) + K.t(a + 48, b, L, 36, { w: 900, f: K.ROUGE, halo: '#fff', he: 9 })) : '')).join('');
      return g; }).join('');
    // ── Les cases, au bout de chaque queue.
    s += P.A('M-40 1496H1090V1640H-40Z', c('rouge'), '#ffffff');
    return s + casesA(K, X.map(x => [x - 53, 1366]), { cote: 106, rx: 10, z: 82, e: 5 }) + K.pied({ z: 20, w: 700, f: nb ? '#111' : '#fffaf0' }); },
  etapes: ['Carré : 4x = 20, x = 5. Triangle équilatéral : 3x = 36, x = 12, tout au bout de la queue.', 'Rectangle : aire = 5 × x = 30, x = 6. (Avec 10, tu aurais pris 30 pour le périmètre.)', 'Losange : ses quatre côtés sont égaux, 4x = 28, x = 7. Dernier triangle : x + 7 + 8 = 24, donc x = 24 − 15 = 9.', 'Et c’est l’ENVOL !'] };

/** Le panda roux : il guette par-dessus la tringle, un pinceau derrière l'oreille. (0, 0) : le milieu de la tringle. */
function panda(K, P) { const R = '#d9622b', B = '#fffaf0', S = '#5a2316'; return P.F('M-96 0C-96 -44 -60 -66 -30 -70H30C60 -66 96 -44 96 0Z', '#3f6f8f', '#e8e8e8', 4.5) + P.D('M-20 -68L0 -30L20 -68', 4.5, B, '#111111')
  + P.F('M-92 -218C-112 -262 -72 -276 -40 -246ZM92 -218C112 -262 72 -276 40 -246Z', R, '#cfcfcf', 4.5) + P.F('M-84 -226C-94 -250 -74 -258 -54 -242ZM84 -226C94 -250 74 -258 54 -242Z', B, '#ffffff', 3.4)
  + P.F('M-108 -146C-112 -262 112 -262 108 -146C104 -80 60 -56 0 -56C-60 -56 -104 -80 -108 -146Z', R, '#dcdcdc', 5)
  + P.F('M-104 -128C-112 -166 -66 -170 -56 -132C-50 -108 -66 -90 -84 -92ZM104 -128C112 -166 66 -170 56 -132C50 -108 66 -90 84 -92Z', B, '#ffffff', 3.4) + P.F('M-62 -206C-56 -226 -26 -222 -26 -204C-30 -192 -58 -192 -62 -206ZM62 -206C56 -226 26 -222 26 -204C30 -192 58 -192 62 -206Z', B, '#ffffff', 3.4)
  + P.F('M-46 -102C-46 -134 -20 -140 0 -140C20 -140 46 -134 46 -102C44 -72 -44 -72 -46 -102Z', B, '#ffffff', 4) + P.D('M-58 -148C-66 -128 -66 -110 -60 -96M58 -148C66 -128 66 -110 60 -96', 8, S, '#999999')
  + P.oeil(-42, -164, 17, -.8, .6) + P.oeil(42, -164, 17, -.8, .6) + P.F('M-14 -130Q0 -138 14 -130Q12 -116 0 -114Q-12 -116 -14 -130Z', '#3a1420', '#111111', 3) + P.D('M0 -114V-104M-20 -98Q-8 -90 0 -104Q8 -90 20 -98', 4)
  + P.T('M66 -238L124 -286', 9, '#a9c66c') + P.F('M120 -298C130 -306 146 -308 150 -304C152 -296 142 -282 132 -276Z', '#d8334a', '#cfcfcf', 3.6)
  + [-1, 1].map(d => P.F(`M${d * 48} 4C${d * 40} -30 ${d * 92} -34 ${d * 92} 2C${d * 92} 22 ${d * 50} 22 ${d * 48} 4Z`, S, '#bbbbbb', 4) + P.D(`M${d * 62} 12V0M${d * 76} 12V0`, 3, '#fffaf0', '#111111')).join(''); }

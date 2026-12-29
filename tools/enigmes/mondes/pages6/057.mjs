// LE ZÉRO DU MILIEU — six pistes, une division et trois quilles sur chacune. Un seul quotient est juste ; l'ordre de grandeur dit d'abord combien de chiffres il aura.
// Les pièges : le zéro oublié (612 : 6 = « 12 »), le zéro mis au bout (« 120 »), et une piste où le zéro est de trop (245 : 7 = 35, pas 305).
// Unicité : verifier() refait les dix-huit produits quotient × diviseur ; un seul par piste retombe sur le dividende. Les leurres ont été choisis au dictionnaire : aucune des 728 autres suites n'est un mot.
import { RIEN, casesA, crayon, euclide, mil, seul, suite, tube, yeux } from '../outils-6-06.mjs';
const PISTES = [[612, 6, [[12, 'R'], [120, 'V'], [102, 'P']]], [1020, 5, [[204, 'I'], [24, 'T'], [240, 'U']]], [4032, 4, [[108, 'A'], [1008, 'O'], [1080, 'N']]], [245, 7, [[305, 'A'], [350, 'O'], [35, 'C']]], [2412, 3, [[84, 'M'], [804, 'H'], [840, 'B']]], [8160, 8, [[1020, 'E'], [102, 'L'], [120, 'G']]]];
const debout = ([a, b, Q]) => { const { q, r } = euclide(a, b); if (r) throw new Error(`${a} : ${b} ne tombe pas juste`); return seul(Q, x => x[0] * b === a && x[0] === q, `${a} : ${b}`); };
const CX = [285, 765], CY = [704, 984, 1264], XQ = [-146, 0, 146];
export default { nom: 'Le zéro du milieu', reponse: 'PIOCHE', dur: 2, maths: ['le zéro au quotient', 'ordre de grandeur d’un quotient'], mecanisme: 'la quille qui reste debout', monde: 'six pistes de quilles dans un pré, arbitrées par des taupes', source: '6e, chapitre 6',
  police: 'fredoka', polices: ['sniglet'], C: { encre: '#241f3d', ciel: '#a5def3', herbe: '#8acb55', herbe2: '#6fb340', sable: '#f8dfa6', quille: '#fffaec', rouge: '#e8482f', bois: '#d79a5b', terre: '#7b4a33', taupe: '#5d4f6e', rose: '#f8a9b4', corr: '#1d3fc8' },
  NB: { ciel: '#ffffff', herbe: '#ffffff', herbe2: '#eeeeee', sable: '#ffffff', quille: '#ffffff', rouge: '#d4d4d4', bois: '#eeeeee', terre: '#ffffff', taupe: '#bdbdbd', rose: '#ffffff' },
  consigne: 'Sur chaque piste, quelle quille porte le bon quotient ? Estime d’abord : a-t-il 2, 3 ou 4 chiffres ? Écris sa lettre.',
  pouce: '612, c’est 6 centaines et 12 unités. Partage les centaines, puis les unités.',
  verifier: () => PISTES.map(p => debout(p)[1]).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, SN = 'sniglet', { F, Fr, Fv, Fq, C, D } = crayon(K, 4), n1 = K.n1;
    // ── Le ciel, les collines, la grange. ──
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#8fd3ef'], [.3, '#d9f3f7']]));
    s += C([[70, 20, .9], [700, 26, .8], [330, 6, .7]].map(([x, y, k]) => K.g(x, y, K.p('M-70 20Q-84 -10 -48 -12Q-36 -44 0 -32Q34 -50 48 -14Q86 -14 72 20Z', '#ffffff', RIEN), k)).join(''));
    s += F('M-40 414C120 434 300 440 470 432S860 330 1090 372V1700H-40Z', c('herbe2'), '#ffffff') + F('M-40 446C200 432 420 444 640 438S980 418 1090 434V1700H-40Z', c('herbe'), '#ffffff') + C(suite(7, i => K.p(`M-40 ${520 + i * 124}Q525 ${490 + i * 124} 1090 ${520 + i * 124}V${582 + i * 124}Q525 ${552 + i * 124} -40 ${582 + i * 124}Z`, '#7fc14b', 'stroke="none" opacity=".55"')).join(''));
    // ── L'arbitre en chef. ──
    s += K.g(862, 456, arbitre(K));
    const titre = (x, y, t, z) => K.t(x, y, t, z, { F: SN, w: 800, a: 'start', f: nb ? '#111' : c('rouge'), halo: nb ? '#fff' : '#ffffff', he: 16 });
    s += titre(68, 100, 'Le zéro', 90) + titre(68, 186, 'du milieu', 90);
    s += boule(K, 500, 98, 44) + K.t(500, 101, K.n, 42, { w: 600, f: nb ? '#111' : '#ffffff' }) + K.points(580, 98, { pas: 44, signe: (x, y, p) => K.g(x, y + 30, quille(K, p ? (nb ? '#555' : c('rouge')) : '#ffffff', 7), .32) });
    s += K.consigne(68, 236, 640, 196, { z: 42, w: 500, lh: 1.13, v: 'center' });
    // ── Les six pistes. ──
    PISTES.forEach((p, i) => { const [a, b, Q] = p, x = CX[i % 2], y = CY[i / 2 | 0], ok = debout(p);
      s += F(`M${x - 219} ${y - 34}Q${x - 219} ${y - 58} ${x - 195} ${y - 58}H${x + 195}Q${x + 219} ${y - 58} ${x + 219} ${y - 34}V${y - 6}Q${x + 219} ${y + 18} ${x + 195} ${y + 18}H${x - 195}Q${x - 219} ${y + 18} ${x - 219} ${y - 6}Z`, c('sable'), '#ffffff');
      s += K.g(x + 168, y - 208, taupe(K, i), .62);
      s += K.p(`M${x - 60} ${y - 214}V${y - 60}M${x + 60} ${y - 214}V${y - 60}`, 'none', K.o(12)) + K.p(`M${x - 60} ${y - 214}V${y - 60}M${x + 60} ${y - 214}V${y - 60}`, 'none', K.o(5, '', nb ? '#fff' : c('bois'))) + Fq(x - 122, y - 262, 244, 60, c('bois'), 8, '#ffffff') + K.t(x, y - 230, `${mil(a)} : ${b}`, 47, { w: 600 });
      s += Fr(x - 168, y - 232, 30, E, '#111111') + K.t(x - 168, y - 230, i + 1, 40, { w: 600, f: '#ffffff' });
      Q.forEach((q, k) => { const X = x + XQ[k], bon = q === ok; s += K.g(X, y, quille(K, c('quille'), 4)) + K.t(X, y - 158, q[1], 44, { w: 600 }) + K.t(X, y - 68, mil(q[0]), 42, { w: 600 });
        s += K.corr(bon ? K.ro(X, y - 160, 35, 'none', K.o(8, '', K.ROUGE)) : K.p(`M${X - 48} ${y - 24}L${X + 48} ${y - 112}`, 'none', K.o(7, 'opacity=".75"', nb ? '#555' : K.ROUGE))); }); });
    // ── Sous la terre : les cases, dans les galeries. ──
    s += F('M-40 1304Q200 1286 420 1302T860 1300T1090 1298V1700H-40Z', c('terre'), '#ffffff') + C(K.p('M-40 1304Q200 1286 420 1302T860 1300T1090 1298V1318Q860 1318 640 1314T200 1306T-40 1324Z', '#5da23a', RIEN) + suite(22, i => { const q = K.alea(i + 21); return K.ov(q(10, 1040), q(1340, 1570), q(5, 12), q(4, 8), '#94603f', RIEN); }).join(''));
    const L = suite(6, i => [83 + i * 152, 1366]);
    s += K.p('M140 1426H905', 'none', K.o(46, '', nb ? '#111' : '#4b2a1d')) + K.p('M140 1426H905', 'none', K.o(38, '', nb ? '#ffffff' : '#4b2a1d'));
    s += casesA(K, L, { cote: 118, z: 90, dessin: (x, y, k) => K.r(x, y, k, k, '#fff', 34, K.o(5)) }) + L.map(([x, y], i) => K.ro(x + 59, y - 12, 25, nb ? '#111' : E, K.o(3, '', '#ffffff')) + K.t(x + 59, y - 10, i + 1, 36, { w: 600, f: '#ffffff' })).join('');
    return s + K.pied({ z: 21, w: 500, f: nb ? '#111' : '#fff3dc' }); },
  etapes: ['612 est proche de 600 : le quotient est proche de 100, c’est 102 (P). 1 020 : 5 = 204 (I). 4 032 : 4 = 1 008 (O).', '245 : 7 = 35 (C). Avec trois chiffres, on aurait au moins 7 × 100 = 700, bien trop !', '2 412 : 3 = 804 (H). 8 160 : 8 = 1 020 (E).', 'Et la taupe retourne creuser avec sa PIOCHE.'] };
/** Une quille, son pied en (0, 0), haute de 196 : la lettre dans la tête, le nombre sur le ventre. */
function quille(K, f, e) { const d = 'M-30 0C-50 -28 -62 -52 -60 -76C-58 -104 -24 -108 -20 -130C-44 -146 -36 -196 0 -196S44 -146 20 -130C24 -108 58 -104 60 -76C62 -52 50 -28 30 0Z'; return K.p(d, f, K.o(e)) + (e > 5 ? '' : K.p('M-24 -118Q0 -110 24 -118', 'none', K.o(8, '', K.nb ? '#777' : K.c('rouge'))) + K.p('M-41 -20Q0 -10 41 -20', 'none', K.o(6, '', K.nb ? '#999' : K.c('rouge')))); }
/** Une grosse boule de bois. */
function boule(K, x, y, r) { return K.ro(x, y, r, K.nb ? '#fff' : '#5a3fa0', K.o(4)) + (K.nb ? '' : K.p(`M${x - r * .62} ${y - r * .3}Q${x - r * .4} ${y - r * .72} ${x} ${y - r * .74}`, 'none', K.o(6, 'opacity=".5"', '#ffffff'))); }
/** Une taupe qui sort de son trou ; son menton en (0, 0). q : son humeur. */
function taupe(K, q) { const nb = K.nb, c = K.c, o = (e = 5) => K.o(e), T = c('taupe'), R = c('rose');
  let s = K.p('M-74 36C-60 6 -30 8 0 4S60 6 74 36Z', nb ? '#ddd' : c('terre'), o()) + K.p('M-46 22C-56 -50 -36 -84 0 -84S56 -50 46 22Z', T, o());
  s += K.p('M-20 -34C-20 -50 20 -50 20 -34C20 -20 8 -18 0 -18S-20 -20 -20 -34Z', R, o(4)) + (nb ? '' : K.ov(-6, -40, 6, 3, '#ffffff', RIEN)) + K.p(['M-14 -6Q0 6 14 -6', 'M-10 -4H10', 'M-14 -2Q0 -12 14 -2', 'M-8 -8Q0 4 8 -8Q0 -2 -8 -8Z', 'M-14 -6Q0 8 14 -6', 'M-8 -2Q2 -8 10 0'][q], 'none', o(4)) + [-1, 1].map(g => (q === 3 ? K.p(`M${g * 22 - 8} -56q8 8 16 0`, 'none', o(4)) : K.ro(g * 22, -56, 5.5, K.encre, RIEN))).join('') + K.p('M-22 -26L-52 -32M-22 -20L-50 -14M22 -26L52 -32M22 -20L50 -14', 'none', o(2.6));
  if (q === 1 || q === 4) s += [-1, 1].map(g => K.ro(g * 22, -56, 14, 'none', o(4))).join('') + K.p('M-8 -58Q0 -64 8 -58', 'none', o(4));
  s += [-1, 1].map(g => K.p(`M${g * 60} 26C${g * 40} 26 ${g * 38} 2 ${g * 56} 0C${g * 76} -2 ${g * 82} 22 ${g * 60} 26ZM${g * 48} 18l${g * -6} 10M${g * 58} 22v12M${g * 68} 18l${g * 6} 10`, R, o(4))).join('');
  return s; }
/** L'arbitre en chef : maillot rayé, casquette, sifflet, et sa pancarte où tout est dit. */
function arbitre(K) { const nb = K.nb, c = K.c, o = (e = 4) => K.o(e), T = c('taupe'), R = c('rose'), co = 'M-86 0C-96 -90 -70 -132 -44 -136H44C70 -132 96 -90 86 0Z';
  let s = K.p('M-150 18C-120 -34 -60 -20 0 -26S120 -34 150 18Z', nb ? '#dddddd' : c('terre'), o());
  s += tube(K, 'M66 -112C104 -120 112 -170 104 -214', 34, '#ffffff') + K.p(co, '#ffffff', o()) + K.dans('maillot', `<path d="${co}"/>`, suite(6, i => K.r(-92 + i * 34, -140, 15, 150, nb ? '#555' : K.encre, 0, RIEN)).join('')) + K.p(co, 'none', o()) + K.p('M-34 -136Q0 -104 34 -136', nb ? '#fff' : T, o()) + K.p('M-20 -124L4 -72L26 -122', 'none', o(3));
  // Le sifflet, puis la tête.
  s += K.p('M-76 -210C-82 -270 -44 -300 0 -300S82 -270 76 -210C72 -156 40 -130 0 -130S-72 -156 -76 -210Z', T, o()) + K.p('M-34 -206C-34 -232 34 -232 34 -206C34 -182 14 -176 0 -176S-34 -182 -34 -206Z', R, o()) + (nb ? '' : K.ov(-11, -214, 9, 5, '#ffffff', RIEN)) + K.p('M-34 -196L-78 -208M-34 -188L-76 -182M34 -196L78 -208M34 -188L76 -182', 'none', o(2.8)) + yeux(K, 0, -238, 32, 15, -.5, .3) + K.p('M-52 -262l22 8M52 -262l-22 8', 'none', o(5));
  s += K.p('M-14 -172H18C34 -172 34 -146 16 -146C2 -146 0 -156 0 -162H-14Z', nb ? '#fff' : '#ffc93c', o(3.4)) + K.ro(16, -158, 4, K.encre, RIEN);
  s += K.p('M-66 -262C-66 -326 66 -326 66 -262Q0 -286 -66 -262Z', c('rouge'), o()) + K.p('M-68 -262Q0 -288 68 -262Q86 -254 74 -246Q0 -272 -74 -246Q-86 -254 -68 -262Z', c('rouge'), o()) + K.ro(0, -312, 7, '#ffffff', o(3));
  // Les pattes : l'une sur la hanche, l'autre lève un carton.
  s += tube(K, 'M-66 -112C-112 -100 -116 -54 -80 -40', 34, '#ffffff') + K.p('M-92 -56C-70 -64 -54 -46 -62 -32C-70 -18 -94 -20 -98 -36Z', R, o(3.6));
  s += K.g(112, -276, K.r(-34, -50, 68, 92, nb ? '#fff' : '#ffc93c', 8, o()) + K.ov(0, -4, 16, 24, 'none', K.o(8, '', nb ? '#111' : K.encre)), 1, 8) + K.p('M86 -236C82 -256 118 -258 124 -238C128 -218 114 -208 102 -210C90 -212 86 -222 86 -236Z', R, o(3.6)) + K.p('M96 -248v14M108 -250v14', 'none', o(2.8));
  return s; }

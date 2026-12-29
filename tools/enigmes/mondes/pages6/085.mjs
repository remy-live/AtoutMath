// LE CONCERT — huit gradins, et sur chaque pancarte la part des places vendues. On calcule les huit ventes ; deux gradins sont à égalité, on les barre ; les six autres, du plus petit nombre au plus grand, font le mot.
// Les pièges : ranger d'après le pourcentage, ou d'après la taille du gradin (deux ordres dessinés pour ne rien écrire) ; croire que 25 % de 100 et 50 % de 50 n'ont rien à voir ; prendre 10 % en enlevant 10.
// Deux gradins de trop, pour qu'on ne range pas des lettres au lieu de ranger des nombres : on ne sait lesquels écarter qu'après avoir tout calculé.
// Unicité : verifier() recalcule chaque vente en entiers, exige une seule égalité, entre deux gradins, et vérifie que les deux ordres pièges ne sont pas le bon. Des 720 ordres des six lettres, un seul est un mot (dictionnaire).
import { RIEN, alea, crayon, exige, pourcent, suite, titre } from '../outils-6-09.mjs';
// Un gradin : [sa lettre, le pourcentage vendu, ses places], dans l'ordre de la page.
const GRADINS = [['A', 75, 40], ['P', 10, 230], ['Y', 50, 36], ['N', 20, 200], ['S', 50, 50], ['T', 25, 60], ['M', 25, 80], ['O', 25, 100]];
const vendu = ([, p, n]) => pourcent(p, n), egaux = GRADINS.filter(g => GRADINS.filter(h => vendu(h) === vendu(g)).length > 1), SEULS = GRADINS.filter(g => !egaux.includes(g)), range = (f) => [...SEULS].sort((a, b) => f(a) - f(b)).map(g => g[0]).join('');
export default { nom: 'Le concert', reponse: 'TYMPAN', dur: 2, maths: ['appliquer un pourcentage à un nombre'], mecanisme: 'ranger des gradins d’après les ventes', monde: 'un concert de rock donné par une cigale, projecteurs et public à antennes', source: '6e, chapitre 9',
  police: 'rubik', polices: ['permanent-marker'], C: { encre: '#160b2b', nuit: '#1f1040', mauve: '#4a2391', rose: '#ff3d8b', acide: '#f7ee3a', turq: '#2fd9c4', vert: '#8fdc5a', craie: '#fff7ff', corr: '#d3003f' }, NB: { nuit: '#ffffff', mauve: '#ffffff', rose: '#d6d6d6', acide: '#ffffff', turq: '#eeeeee', vert: '#ffffff', craie: '#111111' },
  consigne: 'Calcule le nombre de places vendues. Barre les deux gradins à égalité. Range les autres, du plus petit nombre au plus grand, et écris leurs lettres.', pouce: 'Dix pour cent, c’est un dixième. Et vingt-cinq pour cent, quelle fraction est-ce ?',
  verifier: () => { exige(egaux.length === 2 && vendu(egaux[0]) === vendu(egaux[1]) && SEULS.length === 6, 'une égalité, et une seule'); const m = range(vendu); exige(range(g => g[1]) !== m && range(g => g[2]) !== m, 'un ordre piège qui marche'); return m; },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, M = 'permanent-marker', W = c('craie'), { A, F, Fr, Fq, T, D, O, C } = crayon(K, 3.6), n1 = K.n1;
    // ── La nuit, les projecteurs, le halo derrière la vedette. ──
    let s = K.fond(nb ? '#fff' : K.degrade('nuit', [[0, '#1f1040'], [.36, '#4a2391'], [.62, '#2a1457'], [1, '#160b2b']]));
    s += [[330, '#2fd9c4', 90, 330], [620, '#ff3d8b', 560, 900], [790, '#f7ee3a', 640, 980], [980, '#2fd9c4', 780, 1120]].map(([x, f, a, b]) => nb ? K.p(`M${x} -30L${a} 560M${x} -30L${b} 560`, 'none', K.o(2, '', '#d0d0d0')) : K.p(`M${x - 14} -30H${x + 14}L${b} 560H${a}Z`, f, 'stroke="none" opacity=".2"')).join('');
    s += C(K.ro(806, 300, 215, '#ff3d8b', 'stroke="none" opacity=".35"') + K.ro(806, 300, 165, '#ffb3d1', 'stroke="none" opacity=".35"'));
    s += [330, 620, 790, 980].map((x, i) => K.g(x, 14, F('M-26 -30H26L34 22H-34Z', nb ? '#fff' : '#160b2b', '#ffffff', 4) + K.r(-34, 20, 68, 10, nb ? '#ddd' : ['#2fd9c4', '#ff3d8b', '#f7ee3a', '#2fd9c4'][i], 4, K.o(3)), .8)).join('');
    // ── La scène, la batterie (elle porte le numéro), la cigale. ──
    s += A('M-40 520H1090V600H-40Z', nb ? '#fff' : '#160b2b') + D('M-40 520H1090', 5, E, '#111111');
    s += K.g(612, 432, D('M-60 50L-74 88M60 50L74 88', 6, W) + Fr(0, 18, 68, '#ffffff', '#ffffff', 5) + K.ro(0, 18, 55, nb ? '#fff' : c('acide'), K.o(3)) + K.t(0, 22, K.n, 62, { F: M }));
    s += K.g(800, 306, cigale(K), 1);
    // ── Le titre au marqueur, les médiators, la consigne. ──
    s += K.g(68, 126, titre(K, 0, 0, 'Le concert', 80, { F: M, a: 'start', f: c('acide'), ombre: '#ff3d8b', dx: 5, dy: 6, be: 1 }), 1, -3);
    s += K.points(84, 178, { pas: 44, signe: (x, y, p) => K.p(`M${x} ${y + 17}C${x - 7} ${y + 11} ${x - 16} ${y - 3} ${x - 14} ${y - 10}Q${x} ${y - 17} ${x + 14} ${y - 10}C${x + 16} ${y - 3} ${x + 7} ${y + 11} ${x} ${y + 17}Z`, p ? (nb ? '#111' : c('rose')) : 'none', K.o(4, '', nb ? '#111' : '#fff7ff')) });
    s += K.consigne(66, 198, 478, 318, { z: 42, w: 600, lh: 1.06, f: W, v: 'center', ls: -.5 });
    // ── Les gradins, du plus près de la scène au plus proche de nous. ──
    const q = alea(85), DOS = ['#e94f4f', '#8fdc5a', '#ff9d3c', '#5db7ff', '#c78bff', '#f7ee3a'];
    s += suite(4, i => { const y = 606 + i * 180, bord = (x) => y - 40 + 34 * (1 - ((x - 525) / 565) ** 2); let r = '';
      r += suite(18, k => { const x = -18 + k * 64 + (i % 2) * 30 + q(-5, 5), Y = bord(x) - 16 + q(-5, 4), t = Math.floor(q(0, 5)); return tete(K, x, Y, DOS[(k * 5 + i * 2) % 6], t); }).join('');
      r += A(`M-40 ${n1(bord(-40))}Q525 ${y + 28} 1090 ${n1(bord(1090))}V${y + 190}H-40Z`, nb ? '#fff' : i % 2 ? '#3a1c78' : '#2d1560') + D(`M-40 ${n1(bord(-40))}Q525 ${y + 28} 1090 ${n1(bord(1090))}`, 6, '#ff3d8b');
      return r; }).join('');
    // Les pancartes par-dessus : une antenne ne doit pas mordre sur un nombre. « 75 % des 40 places sont vendues » : le pourcentage est la part vendue, et cela se lit.
    s += GRADINS.map((g, i) => { const x = i % 2 ? 532 : 66, y = 586 + (i / 2 | 0) * 180, [l, p, n] = g; return Fq(x, y, 452, 134, '#ffffff', 16, '#ffffff', 4.6) + Fr(x + 48, y + 67, 36, c('acide'), '#ffffff', 4) + K.t(x + 48, y + 70, l, 52, { w: 800 }) + K.t(x + 92, y + 39, `${p}\u202f% des ${n} places`, 36, { w: 600, a: 'start', ls: -.7 }) + K.t(x + 92, y + 95, 'sont vendues :', 36, { w: 600, a: 'start', ls: -.7 }) + K.r(x + 350, y + 66, 90, 58, '#ffffff', 8, K.o(3.6, 'stroke-dasharray="9 8"')) + K.corr(K.t(x + 395, y + 98, vendu(g), 46, { w: 700, f: K.ROUGE }) + (egaux.includes(g) ? K.p(`M${x + 14} ${y + 122}L${x + 438} ${y + 12}`, 'none', K.o(9, 'opacity=".75"', K.ROUGE)) : '')); }).join('');
    // ── Les cases : des amplis, du plus petit au plus grand. ──
    s += A('M-40 1312H1090V1640H-40Z', nb ? '#fff' : '#160b2b') + D('M-40 1312H1090', 5, '#2fd9c4');
    const cote = 104, jeu = 46, x0 = 525 - (6 * cote + 5 * jeu) / 2; s += suite(5, i => K.t(x0 + (i + 1) * (cote + jeu) - jeu / 2, 1402, '&lt;', 48, { w: 700, f: W })).join('');
    s += K.cases(1346, { cote, jeu, z: 80, dessin: (x, y, k) => K.r(x - 8, y - 8, k + 16, k + 16, nb ? '#fff' : c('mauve'), 12, K.o(4, '', nb ? '#111' : c('turq'))) + K.r(x, y, k, k, '#ffffff', 5, K.o(3.6)) });
    return s + K.pied({ z: 20, w: 600, f: W }); },
  etapes: ['50 %, c’est la moitié ; 75 %, trois quarts ; 25 %, un quart ; 20 %, un cinquième ; 10 %, un dixième.', 'A, 40 : 4 × 3 = 30. P, 230 : 10 = 23. Y, 36 : 2 = 18. N, 200 : 5 = 40. T, 60 : 4 = 15. M, 80 : 4 = 20.', 'Gradin S, 50 : 2 = 25, et gradin O, 100 : 4 = 25. Égalité : on les barre.', 'Les autres, dans l’ordre : 15, 18, 20, 23, 30, 40, donc T, Y, M, P, A, N.', 'Au premier rang, protège bien ton TYMPAN !'] };
/** Un spectateur de dos : une tête d'insecte, ses antennes. t : son genre. */
function tete(K, x, y, f, t) { const nb = K.nb, { F, Fr, D } = crayon(K, 3), n = K.n1, g = nb ? '#ffffff' : f, tr = nb ? '#111' : '#160b2b';
  let s = K.p([`M-8 -18Q-14 -36 -24 -36M8 -18Q14 -36 24 -36`, `M-6 -18V-34M6 -18V-34`, `M-8 -18L-18 -32L-28 -30M8 -18L18 -32L28 -30`, `M-8 -18Q-4 -34 -16 -42M8 -18Q4 -34 16 -42`, 'M-10 -18Q-20 -26 -18 -40M10 -18Q20 -26 18 -40'][t], 'none', K.o(3.4, '', nb ? '#111' : f));
  if (t === 0) s += Fr(-24, -36, 4, f, '#fff', 2.4) + Fr(24, -36, 4, f, '#fff', 2.4); if (t === 4) s += F('M-18 -30Q-30 -40 -20 -54Q-8 -42 -18 -30ZM18 -30Q30 -40 20 -54Q8 -42 18 -30Z', f, '#fff', 2.6);
  s += Fr(0, 0, 22, f, '#ffffff', 3) + F('M-30 46C-30 22 30 22 30 46Z', f, '#ffffff', 3); if (t === 1) s += [[-9, -6], [8, -9], [0, 6]].map(([a, b]) => K.ro(a, b, 3.6, tr, RIEN)).join(''); if (t === 3) s += D('M0 -21V21', 3);
  return `<g transform="translate(${n(x)} ${n(y)})">${s}</g>`; }
/** La cigale guitariste, de face, debout : le cou en (0, -60), les pattes sur la scène en y = 214. */
function cigale(K) { const nb = K.nb, E = K.encre, { F, Fr, Fv, D, T, C } = crayon(K, 4), V = nb ? '#ffffff' : '#8fdc5a', V2 = nb ? '#ffffff' : '#5bb338', R = nb ? '#dddddd' : '#ff3d8b';
  // Les ailes : longues, transparentes, nervurées.
  let s = [-1, 1].map(g => K.g(0, 0, K.p('M26 -46C70 -170 170 -238 206 -216C240 -190 200 -40 150 40C120 86 60 60 30 12Z', nb ? '#ffffff' : '#d9fff6', K.o(4, 'fill-opacity=".82"')) + D('M30 -30C90 -120 150 -190 200 -204M32 -10C100 -70 170 -130 212 -160M36 6C100 -20 150 -50 198 -84M46 22C90 14 130 0 172 -10M96 -122L118 -84L104 -34M146 -178L162 -120L146 -54L134 4', 3, '#3d9c8d', '#999999'), 1, 0, g)).join('');
  // Les jambes, le ventre à anneaux.
  s += T('M-26 120Q-52 160 -46 206', 11, V2) + T('M26 120Q52 160 46 206', 11, V2) + F('M-72 214Q-70 198 -42 200Q-32 204 -34 214ZM72 214Q70 198 42 200Q32 204 34 214Z', nb ? '#dddddd' : '#ffffff');
  s += F('M-54 -30C-60 40 -40 120 0 168C40 120 60 40 54 -30Z', V) + D('M-54 14Q0 34 54 14M-50 46Q0 66 50 46M-42 78Q0 98 42 78M-30 110Q0 128 30 110', 3.6);
  s += F('M-62 -76C-70 -30 -56 -6 0 -4C56 -6 70 -30 62 -76Q0 -96 -62 -76Z', V2, '#ffffff') + D('M-30 -76Q-24 -40 0 -34Q24 -40 30 -76', 3.4);
  // La tête : large, les yeux aux deux bouts, trois petits rubis au front.
  s += D('M-34 -156Q-44 -188 -62 -196M34 -156Q44 -188 62 -196', 4.6, '#fff7ff') + F('M-78 -140C-70 -168 70 -168 78 -140C76 -96 36 -66 0 -66C-36 -66 -76 -96 -78 -140Z', V);
  s += [-1, 1].map(g => Fr(g * 80, -134, 27, R, '#dddddd') + K.ro(g * 80 - 8, -143, 8, '#ffffff', RIEN)).join('') + [[-13, -146], [13, -146], [0, -154]].map(([x, y]) => Fr(x, y, 5.5, R, '#dddddd', 2.4)).join('');
  s += F('M-52 -136H-6Q-4 -108 -28 -106Q-50 -108 -52 -136ZM52 -136H6Q4 -108 28 -106Q50 -108 52 -136Z', E, '#111111', 3) + D('M-54 -134H54', 6) + D('M-42 -128L-34 -116M14 -128L22 -116', 3, '#ffffff', '#ffffff') + F('M-24 -94Q0 -86 26 -98Q22 -74 2 -74Q-18 -76 -24 -94Z', '#ffffff', '#ffffff', 3.4);
  // La guitare en V, posée en travers, et les quatre bras.
  const gui = T('M-226 0H20', 15, nb ? '#fff' : '#7a3f1d') + suite(9, i => D(`M${-206 + i * 24} -8V8`, 2.4, '#fff7ff')).join('') + F('M-226 -14L-282 -24L-296 -2L-280 18L-226 14Z', nb ? '#ddd' : '#160b2b', '#dddddd') + [-272, -256, -240].map(x => Fr(x, -24, 5, '#ffffff', '#ffffff', 2.4) + Fr(x, 20, 5, '#ffffff', '#ffffff', 2.4)).join('')
    + F('M0 -24L52 -32L176 -104Q204 -106 200 -78L112 0L200 78Q204 106 176 104L52 32L0 24Z', nb ? '#ffffff' : '#ff3d8b') + F('M20 -18H34V18H20ZM48 -18H62V18H48Z', E, '#444444', 2.4) + F('M80 -16H92V16H80Z', '#ffffff', '#ffffff', 2.6) + D('M-226 -4H86M-226 4H86', 1.8, '#ffffff', '#777777');
  s += T('M-52 -56Q-116 -40 -124 6', 11, V2) + K.g(26, 60, gui, .8, 14) + T('M52 -56Q104 -24 78 40', 11, V2) + Fr(74, 48, 12, V, '#ffffff') + Fr(-122, 14, 12, V, '#ffffff') + T('M-54 -30Q-92 0 -80 30', 9, V2) + Fr(-79, 34, 9, V, '#ffffff');
  return s; }

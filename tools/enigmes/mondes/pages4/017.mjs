// LE CALENDRIER DU LUTIN — un seul mois, une lettre par jour, et six petites phrases (« la veille du 10 », « le deuxième mardi »…) qui désignent chacune une case.
// Les pièges : compter le jour de départ dans « 3 jours après le 19 » (et il faut passer à la ligne), prendre la deuxième rangée pour le deuxième mardi alors que la première n'en a pas. L'erreur donne T, S ou C : le mot ne se lit plus.
// Unicité : chaque phrase est une fonction sur le mois DESSINÉ ; verifier() exige qu'elle ne garde qu'un jour.
import { aplats, doux } from '../outils-4B.mjs';
const DEBUT = 2, JOURS = 30, NOMS = ['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.', 'dim.'];
const MOIS = Array.from({ length: JOURS }, (_, i) => { const n = i + 1, k = i + DEBUT; return { n, col: k % 7, lig: k / 7 | 0, l: { 1: 'E', 2: 'U', 3: 'N', 4: 'B', 5: 'P', 6: 'I', 7: 'S', 8: 'L', 9: 'M', 10: 'O', 11: 'I', 12: 'E', 13: 'T', 14: 'A', 15: 'C', 16: 'F', 17: 'P', 18: 'E', 19: 'L', 20: 'D', 21: 'T', 22: 'R', 23: 'S', 24: 'R', 25: 'O', 26: 'U', 27: 'I', 28: 'G', 29: 'E', 30: 'S' }[n] }; });
const jour = (n) => MOIS[n - 1], mardi = 1, samedi = 5, tous = (c) => MOIS.filter(j => j.col === c);
const PHRASES = [['la veille du 10', j => j.n === jour(10).n - 1], ['le deuxième mardi', j => j === tous(mardi)[1]], ['3 jours après le 19', j => j.n === 19 + 3], ['une semaine après le 17', j => j.n === 17 + 7], ['le dernier samedi', j => j === tous(samedi).at(-1)], ['2 jours avant le 5', j => j.n === 5 - 2]];
const qui = (f) => { const L = MOIS.filter(f); if (L.length !== 1) throw new Error('phrase à ' + L.length + ' jours'); return L[0]; };
export default { nom: 'Le calendrier du lutin', reponse: 'MARRON', dur: 1, maths: ['lire un calendrier', 'avant et après'], mecanisme: 'des jours à retrouver dans le mois', monde: 'une forêt en linogravure, un lutin saute devant la lune', source: 'classe 17',
  police: 'patrick-hand', polices: ['londrina-solid'], C: { encre: '#173526', foret: '#1f4a37', foret2: '#2f6a4c', mousse: '#8db163', papier: '#fbf0d3', papier2: '#f1dfae', rouille: '#e0592a', corr: '#c4152f' }, NB: { foret: '#ffffff', foret2: '#c9c9c9', mousse: '#dddddd', papier: '#ffffff', papier2: '#e6e6e6', rouille: '#bbbbbb' },
  consigne: 'Trouve chaque jour, puis écris sa lettre en bas.', pouce: 'La veille, c’est le jour juste avant. Ne compte pas le jour d’où tu pars.',
  verifier: () => PHRASES.map(([, f]) => qui(f).l).join(''),
  marque: (K, i) => K.ro(0, 0, 25, K.nb ? '#fff' : K.c('rouille'), K.o(3.6)) + K.t(0, 0, i + 1, 41, { f: K.nb ? '#111' : '#fff' }),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, G = 'londrina-solid', n1 = K.n1, { F, R, V, Q, T, L, D } = aplats(K, { nb: 3.6 }), sans = 'stroke="none"', q = K.alea(17), PA = c('papier'), RO = c('rouille'), MO = c('mousse');
    // Un coup de gouge : une petite feuille pointue.
    const gouge = (x, y, l, w, a, f) => K.p(`M${n1(-l / 2)} 0Q0 ${n1(-w)} ${n1(l / 2)} 0Q0 ${n1(w)} ${n1(-l / 2)} 0Z`, f, sans).replace('<path', `<path transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(a)})"`);
    const LX = 812, LY = 158;
    let s = K.fond(c('foret'));
    // Le ciel gravé : des coups de gouge en rond autour de la lune.
    const ciel = K.suite(22, r => { const R0 = 168 + r * 27, n = Math.floor(2 * Math.PI * R0 / 62); return K.suite(n, i => { const a = (i + (r % 2) * .5 + q(-.12, .12)) / n * 2 * Math.PI, x = LX + R0 * Math.cos(a), y = LY + R0 * Math.sin(a); return y > 330 || y < -30 || x < -30 || x > 1080 ? '' : gouge(x, y, q(38, 54), q(4, 7.5), a * 180 / Math.PI + 90, nb ? '#d6d6d6' : r % 3 ? '#2f6a4c' : MO); }).join(''); }).join('');
    // Des sapins, en rang, devant le ciel.
    const sapin = (x, y, h) => { const w = h * .42; return K.g(x, y, K.suite(4, i => { const Y = -h + i * h * .22, W = w * (.3 + i * .22); return `M0 ${n1(Y - 4)}L${n1(W)} ${n1(Y + h * .3)}Q${n1(W * .5)} ${n1(Y + h * .25)} 0 ${n1(Y + h * .31)}Q${n1(-W * .5)} ${n1(Y + h * .25)} ${n1(-W)} ${n1(Y + h * .3)}Z`; }).reverse().map(d => F(d, '#11301f', '#ffffff', nb ? 3 : 0)).join('') + K.suite(4, i => { const Y = -h + i * h * .22, W = w * (.3 + i * .22); return K.suite(3, k => gouge(-W * .1 + k * W * .3, Y + h * (.17 + k * .03), h * .1, 3.4, 62 - k * 8, nb ? '#999' : MO)).join(''); }).join('')); };
    s += K.avec(K.fx.rugueux(3, .05, 7), (nb ? K.ro(LX, LY, 148, '#fff', K.o(4)) : K.ro(LX, LY, 148, '#f6dc8c', sans)) + ciel + [[30, 380, 330], [1030, 360, 300], [130, 390, 220], [560, 380, 200], [946, 392, 210], [480, 390, 150]].map(([x, y, h]) => sapin(x, y, h)).join(''));
    if (!nb) s += K.avec(K.fx.rugueux(3, .05, 3), K.suite(9, i => gouge(LX - 90 + i * 22, LY + [70, -66, 96, 30, -98, 104, 84, -40, 20][i], 44, 4.5, -12, '#fdf0c0')).join(''));
    // Le titre, taillé au couteau.
    const grave = (x, y, t, z, f) => K.decor(K.t(x + 5, y + 6, t, z, { F: G, w: 900, a: 'start', f: nb ? '#bbb' : '#0d2618', halo: nb ? '#bbb' : '#0d2618', he: 13 })) + K.t(x, y, t, z, { F: G, w: 900, a: 'start', f, halo: nb ? '#111' : '#0d2618', he: 13 });
    s += grave(70, 118, 'Le calendrier', 116, nb ? '#fff' : PA) + grave(70, 218, 'du lutin', 104, nb ? '#fff' : '#ff8a4f');
    // ── Le lutin, en plein saut devant la lune. ──
    s += K.avec(K.fx.rugueux(2.4, .06, 5), K.g(LX + 4, LY + 1, lutin(K, { F, R, V, T, L, D, gouge }), 1.12));
    // Le numéro, sur un chapeau de champignon ; la difficulté, en glands.
    const champi = (x, y, k, tx) => K.g(x, y, F('M-15 0Q-19 40 -24 52H24Q19 40 15 0Z', PA, '#fff', 3.4) + F('M-62 8C-62 -46 -30 -64 0 -64C30 -64 62 -46 62 8Q0 24 -62 8Z', RO, '#ffffff', 4) + (tx || [[-34, -16, 10], [2, -40, 11], [34, -12, 11], [0, -6, 7]].map(([a, b, r]) => K.ro(a, b, r, nb ? '#ddd' : PA, sans)).join('')), k);
    s += champi(440, 231, .84, ' ') + K.t(440, 211, K.n, 41, { f: nb ? '#111' : '#fff' });
    s += K.points(524, 230, { pas: 44, signe: (x, y, p) => K.g(x, y, K.p('M-13 -4C-13 14 -4 22 0 26C4 22 13 14 13 -4Z', p ? (nb ? '#111' : '#ff8a4f') : nb ? '#fff' : '#1f4a37', K.o(3.2, '', nb ? '#111' : PA)) + K.p('M-17 -2C-17 -18 17 -18 17 -2Q0 6 -17 -2ZM0 -15V-24', p ? (nb ? '#111' : PA) : nb ? '#fff' : '#1f4a37', K.o(3.2, '', nb ? '#111' : PA)), 1.05, 12) });
    // ── La feuille du mois. ──
    s += D(K.r(58, 292, 950, 958, '#0d2618', 6, 'stroke="none" opacity=".5"')) + K.avec(K.fx.rugueux(5, .03, 2), K.r(46, 280, 958, 960, PA, 4, K.o(nb ? 4 : 1, '', nb ? '#111' : PA)));
    s += K.consigne(66, 279, 918, 60, { z: 45, a: 'center', v: 'center' });
    const X0 = 66, C = 131.1, Y0 = 406, H = 108, x = (j) => X0 + j.col * C, y = (j) => Y0 + j.lig * H;
    s += K.r(X0, 350, 918, 56, nb ? '#fff' : c('foret'), 0, K.o(4)) + NOMS.map((n, i) => K.t(X0 + (i + .5) * C, 374, n, 39, { f: nb ? '#111' : PA })).join('');
    s += MOIS.map(j => { const a = x(j), b = y(j), w = j.col > 4; return K.r(a, b, C, H, nb ? '#fff' : w ? c('papier2') : '#fffaf0', 0, K.o(3.4)) + K.p(`M${n1(a)} ${b}h56v44q0 6 -6 6h-50Z`, nb ? '#fff' : c('foret2'), K.o(3)) + K.t(a + 28, b + 25, j.n, 40, { f: nb ? '#111' : '#fff' }) + K.t(a + 88, b + 68, j.l, 66); }).join('') + K.r(X0, Y0, 918, 5 * H, 'none', 0, K.o(5));
    // Les cases sans jour : des feuilles mortes, puis un escargot et ses champignons.
    const feuille = (a, b, k, r, f) => K.g(a, b, F('M0 -44C10 -34 8 -24 14 -20C22 -28 32 -28 38 -24C36 -12 26 -4 26 2C34 6 38 14 36 22C24 24 14 18 6 22L2 46H-4L-6 22C-14 18 -24 24 -36 22C-38 14 -34 6 -26 2C-26 -4 -36 -12 -38 -24C-32 -28 -22 -28 -14 -20C-8 -24 -10 -34 0 -44Z', f, '#ffffff', 3.4) + L('M0 40V-26M0 14L22 -8M0 14L-22 -8', 3, PA, '#999'), k, r);
    s += feuille(124, 462, 1, -24, RO) + feuille(216, 450, .78, 30, MO) + feuille(280, 484, .55, -50, c('foret2'));
    s += champi(648, 896, .72) + champi(934, 902, .6) + K.g(800, 938, F('M-66 0C-76 -14 -70 -40 -56 -44C-46 -46 -44 -30 -34 -22H36Q58 -16 66 0Z', MO, '#ffffff', 3.6) + T('M-60 -42L-72 -64M-52 -44L-50 -68', 4, MO) + R(10, -36, 34, RO, '#ffffff', 3.6) + L('M10 -36C14 -46 28 -40 22 -28C14 -16 -8 -22 -6 -40C-2 -62 30 -62 34 -38', 5, PA, '#777') + K.ro(-60, -26, 3, E, sans), .86);
    // Les six phrases.
    s += PHRASES.map(([t], i) => { const a = 66 + (i % 2) * 432, b = 1002 + (i / 2 | 0) * 82; return K.g(a + 27, b, K.ro(0, 0, 26, nb ? '#fff' : RO, K.o(3.6)) + K.t(0, 0, i + 1, 42, { f: nb ? '#111' : '#fff' })) + K.t(a + 66, b, t, 44, { a: 'start' }) + (i < 4 ? L(`M${a + 4} ${b + 40}H${a + (i % 2 ? 482 : 408)}`, 2.6, '#c9b57e', '#bbb', 'stroke-dasharray="3 9"') : ''); }).join('');
    // La solution : le jour trouvé, cerclé, avec son numéro.
    s += K.corr(PHRASES.map(([, f], i) => { const j = qui(f); return K.r(x(j) + 5, y(j) + 5, C - 10, H - 10, 'none', 12, K.o(8, '', K.ROUGE)) + K.ro(x(j) + C - 20, y(j) + 18, 21, '#fff', K.o(4, '', K.ROUGE)) + K.t(x(j) + C - 20, y(j) + 18, i + 1, 36, { f: K.ROUGE }); }).join(''));
    // ── La mousse, en bas, et les cases taillées dans des rondins. ──
    s += K.avec(K.fx.rugueux(3, .05, 9), K.suite(46, i => { const a = q(-20, 1070), b = i % 2 ? q(1262, 1330) : q(1452, 1488); return gouge(a, b, q(26, 50), q(3, 6), q(-14, 14), nb ? '#dddddd' : i % 3 ? '#2f6a4c' : MO); }).join(''));
    return s + K.cases(1332, { cote: 108, jeu: 42, z: 88, marque: 44, dessin: (x, y, k) => K.r(x - 12, y - 12, k + 24, k + 24, nb ? '#e6e6e6' : '#c98a4a', 14, K.o(nb ? 4 : 5)) + K.r(x, y, k, k, nb ? '#fff' : '#fffaf0', 6, K.o(3.6)) }) + K.pied({ z: 23, f: nb ? '#111' : PA }); },
  etapes: ['La veille du 10, c’est le 9 : M. La première semaine n’a pas de mardi, donc le deuxième mardi est le 14 : A.', 'Puis le 22, le 24, le 25 et le 3. Le lutin a caché un marron dans son bonnet. Au cas où.'] };
/** Le lutin, jambes écartées, bonnet au vent ; centré sur (0, 0), 230 de haut. */
function lutin(K, { F, R, V, T, L, D, gouge }) { const nb = K.nb, PA = K.c('papier'), VE = '#8db163', RO = '#e0592a', PEAU = '#f7c79a';
  return T('M-22 44C-46 50 -64 58 -84 42M20 44C44 48 58 66 66 88', 22, VE, '#dddddd') + F('M-76 30C-84 22 -96 20 -108 6C-118 14 -116 34 -104 46C-96 56 -84 58 -78 54ZM54 88C56 80 72 78 80 86C94 92 108 88 116 100C112 112 78 114 60 108C52 104 52 96 54 88Z', '#7a3b1c', '#999999', 4)
    + T('M-26 -2C-52 -12 -66 -30 -84 -34M26 -2C48 0 66 -14 82 -34', 17, RO, '#ffffff') + R(-90, -37, 11, PEAU) + R(87, -40, 11, PEAU) + F('M-34 54C-40 18 -32 -10 0 -12C32 -10 40 18 34 54L22 46L12 60L0 48L-12 60L-22 46Z', RO, '#ffffff', 4) + F('M-36 26Q0 36 36 26V37Q0 48 -36 37Z', '#5b2a12', '#777777', 3) + K.r(-9, 25, 18, 18, nb ? '#fff' : '#ffcf52', 3, K.o(3.4))
    + R(-36, -36, 10, PEAU) + R(36, -36, 10, PEAU) + R(0, -38, 34, PEAU) + F('M-34 -34C-36 0 -14 24 4 30C16 16 36 0 34 -34C24 -18 12 -22 0 -22C-12 -22 -24 -18 -34 -34Z', '#ffb14f', '#ffffff', 4) + L('M-18 -4Q-10 10 1 18M16 -6Q15 6 8 14', 3.4, '#c4531f', '#999') + K.ro(-12, -42, 4.4, K.encre, '') + K.ro(13, -42, 4.4, K.encre, '') + R(1, -29, 9, '#f0744a', '#dddddd') + L('M-9 -14Q1 -5 11 -14', 3.6)
    + F('M-40 -50C-34 -84 -8 -104 28 -112C54 -118 74 -106 84 -88C62 -94 50 -88 42 -76C42 -64 42 -58 40 -50Q0 -66 -40 -50Z', '#4f8a4a', '#ffffff', 4) + F('M-43 -48Q0 -68 43 -48V-60Q0 -80 -43 -60Z', RO, '#cccccc', 3.6) + R(88, -84, 9, '#ffcf52', '#ffffff') + D([[-6, -84, 24, -40], [14, -94, 26, -28], [36, -100, 24, -10]].map(([x, y, l, a]) => gouge(x, y, l, 3.6, a, '#a9d07c')).join('')); }

// L'ARBRE DES QUESTIONS — un baobab à trois étages de questions sur les DIAGONALES ; sept figures, codées sur leurs CÔTÉS et leurs ANGLES. Chacune monte de fourche en fourche jusqu'à la lettre d'une cabane.
// Il faut donc nommer la figure, puis se rappeler ce que font ses diagonales. Les pièges : le trapèze isocèle (7), dont les diagonales sont égales sans avoir le même milieu ; le carré sur la pointe ; le parallélogramme à un angle droit, qui est un rectangle.
// Unicité : verifier() lit le codage (prouve), en tire les réponses aux trois questions, les recalcule sur les diagonales de la figure TRACÉE, et suit l'arbre. honnete() vérifie que chaque figure est tracée comme elle est codée.
import { RIEN, boules, centre, code, crayon, croise, dist, honnete, marqueAngle, mesure, para, prouve, trace } from '../outils-5-11.mjs';
const FIGS = [
  { Q: para(166, 100, 90, 0), c: { droits: [0, 1, 2, 3], cotes: [1, 2, 1, 2] } },
  { Q: centre([[0, 0], [58, 52], [0, 158], [-58, 52]]), c: { cotes: [1, 2, 2, 1] } },
  { Q: para(112, 112, 90, 45), c: { cotes: [1, 1, 1, 1], droits: [3] } },
  { Q: para(134, 134, 68, 0), c: { cotes: [1, 1, 1, 1], ang: { 0: 68 } } },
  { Q: para(166, 122, 112, -5), c: { cotes: [2, 1, 2, 1], ang: { 1: 68 } } },
  { Q: para(154, 88, 90, -14), c: { cotes: [2, 1, 2, 1], droits: [0] } },
  { Q: centre([[0, 0], [176, 0], [130, -112], [46, -112]]), c: { cotes: [3, 1, 2, 1] } }];
// Les cabanes : [même milieu ?, même longueur ?, perpendiculaires ?] → la lettre.
const CABANES = { non: 'E', 'oui non non': 'I', 'oui non oui': 'M', 'oui oui non': 'T', 'oui oui oui': 'R' }, on = (b) => b ? 'oui' : 'non';
const monte = ({ Q, c }, i) => { honnete(Q, c, i + 1); const p = prouve(c), dit = !p.para ? ['non'] : [on(true), on(p.rect), on(p.los)], O = croise(Q[0], Q[2], Q[1], Q[3]), D = Q.map(q => dist(O, q)), mm = Math.abs(D[0] - D[2]) < .5 && Math.abs(D[1] - D[3]) < .5, vu = !mm ? ['non'] : [on(true), on(Math.abs(D[0] - D[1]) < .5), on(Math.abs(mesure(Q[0], O, Q[1]) - 90) < .3)]; if (dit.join(' ') !== vu.join(' ')) throw new Error(`figure ${i + 1} : ${dit} / ${vu}`); return dit.join(' '); };
export default { nom: 'L’arbre des questions', reponse: 'TERMITE', dur: 2, maths: ['diagonales des parallélogrammes particuliers'], mecanisme: 'trois questions, cinq cabanes', monde: 'un baobab à cabanes, ses écriteaux et un caméléon qui doute', source: '5e, chapitre 11',
  police: 'baloo-2', polices: ['londrina-solid'], C: { encre: '#3a1e2b', ciel: '#d3f0e2', terre: '#d9683f', terre2: '#bf5230', tronc: '#b07a5e', tronc2: '#8e5c47', feuille: '#7fae4a', feuille2: '#5f9040', paille: '#f3cf73', creme: '#fff9ea', turquoise: '#1d7f78', corr: '#c4123f' },
  NB: { ciel: '#ffffff', terre: '#ffffff', terre2: '#ffffff', tronc: '#eeeeee', tronc2: '#d9d9d9', feuille: '#ffffff', feuille2: '#eeeeee', paille: '#ffffff', creme: '#ffffff', turquoise: '#dddddd' },
  consigne: 'Reconnais chaque figure à son codage, pense à ses diagonales, et grimpe jusqu’à une cabane. Écris sa lettre.',
  pouce: 'Dessine la figure à main levée, ajoute ses diagonales : que vois-tu au milieu ?',
  verifier: () => FIGS.map((f, i) => CABANES[monte(f, i)]).join(''),
  marque: (K, i) => K.ro(0, 0, 24, K.c('paille'), K.o(3.6)) + K.t(0, 1, i + 1, 40, { F: 'londrina-solid', w: 400 }),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, n1 = K.n1, P = crayon(K, 3.8), q = K.alea(107);
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#a9e0d6'], [.35, '#dff3dc'], [.6, '#fff0c4']]));
    s += nb ? '' : K.ro(905, 620, 190, '#fff7d9', `${RIEN} opacity=".8"`) + K.p('M-40 900Q120 850 300 884T700 872T1090 890V980H-40Z', '#e9a868', RIEN) + [[60, 868, .7], [975, 872, .8]].map(([x, y, k]) => K.g(x, y, K.p('M0 0V-54M0 -30L-22 -52M0 -34L20 -56', 'none', K.o(6, '', '#8a6a4a')) + K.p('M-52 -54Q-40 -78 0 -78T52 -54Q0 -46 -52 -54Z', '#7d9c4c', RIEN), k)).join('');
    s += P.A('M-40 936Q260 912 520 930T1090 926V1640H-40Z', '#d9683f', '#ffffff') + P.O('M-40 1330Q300 1306 620 1326T1090 1318V1640H-40Z', '#bf5230') + (nb ? '' : K.p(K.suite(34, () => { const x = q(-10, 1040), y = q(956, 1320); return `M${n1(x)} ${n1(y)}q9 -5 18 0`; }).join(''), 'none', K.o(3, 'opacity=".45"', '#a5401f')));
    // ── Le baobab : ses boules de feuilles, son tronc ventru, et cinq branches qui portent les cabanes. ──
    const N1 = [452, 846], N2 = [622, 700], N3 = [[437, 556], [800, 556]], HUT = [[142, 640, 'E'], [330, 398, 'I'], [516, 398, 'M'], [716, 398, 'T'], [906, 398, 'R']], b0 = (x) => [x, 480];
    const touffe = (x, y, r, g) => { const a = K.alea(g), B = K.suite(8, i => { const t = i * .785 + a(0, .4); return [r * .8 * Math.cos(t), r * .46 * Math.sin(t), r * a(.36, .5)]; }).concat([[0, 0, r * .6]]).map(v => v.map(n1)); return K.g(x, y, K.p(boules(B), 'none', K.o(8)) + K.p(boules(B), c('feuille'), RIEN) + (nb ? '' : K.p(B.slice(0, 8).map(([a1, b1, r1]) => `M${n1(a1 - r1 * .5)} ${n1(b1)}q${n1(r1 * .5)} ${n1(-r1 * .6)} ${n1(r1)} 0`).join(''), 'none', K.o(4, 'opacity=".8"', '#5f9040')))); };
    s += [[66, 566, 84, 3], [224, 590, 70, 5], [250, 356, 74, 7], [424, 352, 84, 2], [616, 350, 88, 9], [812, 352, 84, 4], [990, 380, 74, 6]].map(a => touffe(...a)).join('');
    const br = (L, z) => { let d = `M${L[0]}`; for (let i = 1; i < L.length; i++) d += `${L[i].length === 4 ? 'Q' + L[i].slice(0, 2) + ' ' + L[i].slice(2) : 'L' + L[i]}`; return [d, z]; };
    const B = [br([[430, 850], [270, 820, 160, 712]], 40), br([[480, 850], [600, 800, 622, 700]], 58), br([[612, 710], [560, 620, 437, 560]], 40), br([[632, 710], [700, 620, 800, 560]], 40), br([[430, 560], [380, 520, 334, 462]], 27), br([[444, 560], [490, 520, 512, 462]], 27), br([[793, 560], [740, 520, 718, 462]], 27), br([[807, 560], [860, 520, 902, 462]], 27)];
    const TR = 'M318 958C352 900 336 850 380 812C430 790 520 792 548 822C590 860 566 910 612 958Q540 940 500 962Q450 944 410 964Q370 946 318 958Z';
    s += K.p(TR, 'none', K.o(8)) + B.map(([d, z]) => K.p(d, 'none', K.o(z + 8))).join('') + K.p(TR, c('tronc'), RIEN) + B.map(([d, z]) => K.p(d, 'none', K.o(z, '', c('tronc')))).join('') + P.D('M362 930Q384 900 378 874M560 930Q546 900 552 880M250 806Q200 780 176 732M584 770Q606 740 610 716M700 640Q740 604 780 584', 5, '#8e5c47', '#aaaaaa');
    // Les cabanes : un toit de paille, une façade claire, la lettre en grand.
    s += HUT.map(([x, y, l], i) => K.g(x, y, P.Fq(-66, 58, 132, 14, '#8e5c47', 4, '#d9d9d9') + P.Fq(-52, -8, 104, 68, '#fff9ea', 3) + P.F('M-76 -4L-20 -56Q0 -68 20 -56L76 -4Q38 6 0 4T-76 -4Z', '#f3cf73') + K.p('M-40 -8L-14 -44M-14 -4L-4 -50M14 -4L6 -50M42 -8L16 -44', 'none', K.o(3, nb ? 'opacity=".5"' : '', nb ? '#111' : '#c39a3c')) + K.t(0, 32, l, 58, { w: 800 }) + K.corr(FIGS.map((f, j) => CABANES[monte(f, j)] === l ? j + 1 : 0).filter(Boolean).map((v, j, L) => K.ro((j - (L.length - 1) / 2) * 52, -27, 24, '#fff', K.o(5, '', K.ROUGE)) + K.t((j - (L.length - 1) / 2) * 52, -25, v, 36, { w: 800, f: K.ROUGE })).join('')))).join('');
    // Les écriteaux et les « oui » / « non ».
    const ecr = (x, y, w, t) => (nb ? '' : K.r(x - w / 2 + 5, y - 22, w, 56, E, 8, `${RIEN} opacity=".3"`)) + K.r(x - w / 2, y - 29, w, 58, c('creme'), 8, K.o(4.4)) + K.t(x, y + 3, t, 40, { w: 700 });
    const ON = (x, y, t) => K.r(x - 38, y - 22, 76, 44, t === 'oui' ? c('turquoise') : c('creme'), 22, K.o(3.8)) + K.t(x, y, t, 39, { F: 'londrina-solid', w: 400, ls: 1, f: t === 'oui' && !nb ? '#ffffff' : E });
    s += ecr(...N1, 560, 'Diagonales de même milieu ?') + ecr(...N2, 396, 'De même longueur ?') + N3.map(([x, y]) => ecr(x, y, 352, 'Perpendiculaires ?')).join('');
    s += ON(238, 782, 'non') + ON(606, 778, 'oui') + ON(520, 632, 'non') + ON(724, 632, 'oui') + ON(366, 502, 'non') + ON(500, 502, 'oui') + ON(744, 502, 'non') + ON(870, 502, 'oui');
    // Le caméléon, dont la queue pose la question.
    s += K.g(866, 838, cameleon(K, P));
    // ── Les sept figures, au pied de l'arbre. ──
    const X = [[164, 1062], [402, 1052], [640, 1048], [880, 1046], [262, 1232], [552, 1246], [812, 1236]];
    s += FIGS.map(({ Q, c: k }, i) => { const [x, y] = X[i], b = Q.map(p => p[0]), g0 = Math.min(...b); let g = (nb ? '' : K.p(trace(Q), E, `${RIEN} opacity=".3" transform="translate(5 8)"`)) + K.p(trace(Q), c('creme'), K.o(5)) + code(K, Q, k, { e: 4.8, h: 13, r: 36, hc: 11, k: i === 6 ? .7 : .5 });
      for (const [j, a] of Object.entries(k.ang || {})) g += marqueAngle(K, Q[(+j + 3) % 4], Q[j], Q[(+j + 1) % 4], a + '°', { z: 36, r: 30, e: 4, w: 700, m: 5, kw: .5 });
      const nx = [-72, -78, -84, -112, -146, -112, -92][i], ny = [-76, -52, -52, -48, -52, -48, -48][i]; return K.g(x, y, g) + K.ro(x + nx, y + ny, 25, c('paille'), K.o(3.8)) + K.t(x + nx, y + ny + 1, i + 1, 40, { F: 'londrina-solid', w: 400 }); }).join('');
    // ── Le titre, le numéro sur sa calebasse, trois fruits de baobab. ──
    s += K.decor(K.t(452, 104, 'L’arbre des questions', 92, { F: 'londrina-solid', w: 900, f: nb ? '#111' : '#fff9ea', halo: nb ? '#fff' : E, he: 20 }));
    s += K.g(922, 98, P.F('M-10 -62Q0 -72 10 -62V-46Q62 -40 62 8Q60 54 0 56Q-60 54 -62 8Q-62 -40 -10 -46Z', '#f3cf73', '#ffffff', 4.6) + P.D('M-50 -14Q0 -30 50 -14M-56 32Q0 46 56 32', 3.4, '#c39a3c', '#999999') + K.t(0, 10, K.n, 50, { w: 800 }));
    s += K.points(816, 150, { pas: 0, signe: () => '' }) + K.suite(3, i => K.g(876 + i * 46, 176, K.li(0, -20, 0, -10, 4) + K.ov(0, 4, 13, 16, i < K.dur ? (nb ? '#111' : c('turquoise')) : '#ffffff', K.o(3.2)))).join('');
    s += P.Fq(66, 174, 780, 142, '#fff9ea', 12, '#ffffff', 4.4) + K.consigne(84, 168, 744, 156, { z: 42, w: 600, lh: 1.03, a: 'center', v: 'center' });
    return s + K.cases(1382, { cote: 102, jeu: 24, z: 78, marque: 34, dessin: (x, y, w) => K.r(x - 6, y - 6, w + 12, w + 12, c('tronc'), 12, K.o(4)) + K.r(x, y, w, w, '#ffffff', 7, K.o(4)) }) + K.pied({ z: 21, w: 600, f: nb ? '#111' : '#fff9ea' }); },
  etapes: ['1 : un rectangle, diagonales de même milieu et de même longueur (T). 3 : un carré, trois fois oui (R). 4 : un losange, perpendiculaires seulement (M). 5 : un parallélogramme (I).', '6 : parallélogramme avec un angle droit, donc rectangle (T). 2 et 7 : ni l’un ni l’autre n’est un parallélogramme, leurs diagonales n’ont pas le même milieu (E). Dans le tronc grignote un TERMITE.'] };
/** Un caméléon perplexe, tourné vers la gauche ; sa queue s'enroule en point d'interrogation. */
function cameleon(K, P) { const nb = K.nb, V = '#8cc152';
  return K.p('M66 34C128 44 146 -10 108 -30C74 -44 52 -8 82 2C98 6 106 -10 94 -16', 'none', K.o(24)) + K.p('M66 34C128 44 146 -10 108 -30C74 -44 52 -8 82 2C98 6 106 -10 94 -16', 'none', K.o(16.5, '', nb ? '#fff' : V)) + P.T('M-26 40L-44 62L-62 58M44 42L52 66L36 74', 15, V) + P.F('M-72 -4C-60 -52 30 -56 72 10C82 40 50 52 10 50C-34 52 -62 44 -72 -4Z', V) + P.O('M-40 -26l16 16l16 -22l16 22l16 -18l14 24', 'none') + K.p('M-34 -30L-22 -10L-6 -36L8 -8L24 -30L34 2', 'none', K.o(6, 'opacity=".85"', nb ? '#aaa' : '#f3cf73')) + P.F('M-58 26C-104 34 -132 14 -128 -4C-122 -34 -92 -62 -52 -58C-48 -40 -44 -6 -58 26Z', V) + K.p('M-126 6Q-104 16 -82 6', 'none', K.o(4)) + K.ro(-88, -20, 21, nb ? '#fff' : '#f3cf73', K.o(4)) + K.ro(-92, -24, 8, K.encre, RIEN) + K.ro(-95, -27, 2.6, '#fff', RIEN); }

// MÊME NOMBRE, AUTRE COSTUME — cinq loges de théâtre, trois costumes sur chaque tringle : deux portent le même nombre écrit autrement, le troisième est un intrus. Sa lettre va dans le miroir de la loge.
// Les pièges : 4,17 pris pour 4 + cent sept millièmes ; 1,20 cru plus grand que 1,2 ; cinq dixièmes et trois centièmes additionnés en 0,8.
// Unicité : verifier() recalcule les quinze écritures en dix-millièmes et exige, dans chaque loge, deux égales et une seule différente. Aucune autre suite de lettres n'écrit un mot (dictionnaire).
import { FR, RIEN, calcul, casesA, crayon, dm, doux, etoile, n1, suite } from '../outils-6-02.mjs';
// Une écriture : une liste de termes, comme pour `calcul` ; [3, 10] est une fraction.
const LOGES = [[['M', ['0,3']], ['C', [[3, 100]]], ['D', [[3, 10]]]], [['L', ['1,02']], ['P', ['1,20']], ['A', ['1,2']]], [['A', ['4', '+', [107, 1000]]], ['D', ['4,107']], ['O', ['4,17']]], [['C', [[7, 100]]], ['N', ['0,7']], ['A', ['0,07']]], [['M', ['0,53']], ['O', [[5, 10], '+', [3, 100]]], ['E', ['0,8']]]];
const valeur = (L) => L.filter(t => t !== '+').reduce((s, t) => s + (Array.isArray(t) ? t[0] * 10000 / t[1] : dm(t)), 0);
const intrus = (R) => { const V = R.map(r => valeur(r[1])), k = V.map((v, i) => V.filter(w => w === v).length === 1 ? i : -1).filter(i => i >= 0); if (k.length !== 1 || V.some(v => !Number.isInteger(v))) throw new Error('loge sans intrus net : ' + V); return k[0]; };
const Y = (i) => 376 + i * 222, HABITS = [[4, 0, 6], [2, 7, 1], [5, 3, 0], [6, 1, 2], [3, 5, 7]], mille = (t) => t === 1000 ? '1\u202f000' : t;
export default { nom: 'Même nombre, autre costume', reponse: 'CLONE', dur: 1, maths: ['les écritures d’un décimal : virgule, fractions décimales'], mecanisme: 'l’intrus de chaque loge', monde: 'les loges d’un théâtre, des costumes sur leurs tringles et des miroirs à ampoules', source: '6e, chapitre 2',
  police: 'baloo-2', polices: ['limelight'], C: { encre: '#33143d', prune: '#5b2368', rose: '#f6c4bd', poudre: '#fbe3da', canard: '#1d8c8a', or: '#efb440', creme: '#fff8ec', corail: '#ee6a5b', corr: '#c4145c' },
  NB: { prune: '#ffffff', rose: '#ffffff', poudre: '#ffffff', canard: '#ffffff', or: '#ffffff', creme: '#ffffff', corail: '#ffffff' },
  consigne: 'Dans chaque loge, deux costumes portent le même nombre. Écris la lettre de l’intrus dans le miroir.',
  pouce: 'Lis chaque écriture à voix haute, avec les mots dixièmes, centièmes, millièmes.',
  verifier: () => LOGES.map(R => R[intrus(R)][0]).join(''),
  feuille(K) { const nb = K.nb, E = K.encre, c = K.c, P = crayon(K, 4), { A, F, Fr, Fq, T, D, O, C } = P, L = 'limelight', OR = c('or');
    let s = K.fond(nb ? '#fff' : c('prune'));
    // ── Le rideau de scène, relevé, et sa frange. ──
    s += C(suite(15, i => K.p(`M${-40 + i * 80} -40C${-20 + i * 80} 100 ${-50 + i * 80} 220 ${-30 + i * 80} 340H${6 + i * 80}C${-10 + i * 80} 220 ${20 + i * 80} 100 ${0 + i * 80} -40Z`, '#4a1956', RIEN)).join(''));
    // ── Les cinq loges : deux papiers peints qui alternent, une plinthe. ──
    s += LOGES.map((R, i) => { const y = Y(i), a = i % 2; let t = K.r(-40, y - 16, 1130, 222, nb ? '#fff' : a ? c('poudre') : c('rose'), 0, RIEN) + C(a ? suite(24, k => K.p(`M${-10 + k * 46} ${y - 16}V${y + 196}`, 'none', K.o(6, '', '#f8d3c9'))).join('') : suite(16, k => suite(4, m => K.p(etoile(-10 + k * 72 + (m % 2) * 36, y + 12 + m * 56, 9, 4, .35), '#ee9f98', 'stroke="none" opacity=".6"')).join('')).join(''));
      t += Fq(-40, y + 192, 1130, 15, '#efb440', 0, '#ffffff', 3.6);
      // La tringle de laiton.
      t += Fr(152, y + 14, 11, '#efb440') + Fr(828, y + 14, 11, '#efb440') + K.r(154, y + 9, 672, 10, nb ? '#fff' : OR, 5, K.o(3.6));
      t += R.map(([l, e], k) => K.g(250 + k * 232, y + 14, habit(K, P, HABITS[i][k], (i + k * 2 + (i > 1)) % 4) + calcul(K, e.length > 1 ? -9 : 0, e.some(Array.isArray) ? 126 : 124, e.map(t => Array.isArray(t) ? t.map(mille) : t), e.some(Array.isArray) ? 37 : 48, { w: 700, e: .1, k: 1 }) + K.p('M52 36Q70 44 84 58', 'none', K.o(3)) + K.g(92, 80, K.p(doux([[-24, -20], [0, -34], [24, -20], [24, 30], [-24, 30]], 6), nb ? '#fff' : '#fffdf6', K.o(3.6)) + Fr(0, -20, 3.4, '#33143d', '#111', 1) + K.t(0, 10, l, 42, { w: 700 }) + (k === intrus(R) ? K.corr(K.p(doux([[-34, -30], [0, -48], [34, -30], [34, 40], [-34, 40]], 8), 'none', K.o(8, '', K.ROUGE))) : ''), 1, 5))).join('');
      // L'étoile de la loge.
      return t + K.p(etoile(86, y + 98, 48, 5, .52), nb ? '#fff' : '#fff8ec', K.o(4)) + K.t(86, y + 102, i + 1, 44, { w: 800 }); }).join('');
    // ── Les miroirs à ampoules : les cases. ──
    const co = 104; s += LOGES.map((R, i) => { const x = 878, y = Y(i) + 40, k = co; return Fq(x - 24, y - 24, k + 48, k + 48, '#1d8c8a', 14) + Fq(x - 10, y + k + 24, k + 20, 12, '#efb440', 3, '#ffffff', 3.4) + [0, 1, 2, 3].flatMap(j => [[x + 2 + j * (k - 4) / 3, y - 12], [x + 2 + j * (k - 4) / 3, y + k + 12], ...(j === 1 || j === 2 ? [[x - 12, y + 2 + j * (k - 4) / 3], [x + k + 12, y + 2 + j * (k - 4) / 3]] : [])]).map(([a, b]) => K.ro(a, b, 7, nb ? '#fff' : '#fff6c4', K.o(2.4))).join(''); }).join('');
    s += casesA(K, LOGES.map((_, i) => [878, Y(i) + 40]), { cote: co, z: 82, rx: 5 });
    // ── Le lambrequin en festons. ──
    s += suite(12, i => K.p(`M${-30 + i * 96} -40H${66 + i * 96}V6C${50 + i * 96} 42 ${-14 + i * 96} 42 ${-30 + i * 96} 6Z`, nb ? '#fff' : i % 2 ? c('corail') : '#d9503f', K.o(3.6)) + C(K.p(`M${-24 + i * 96} 8C${-8 + i * 96} 34 ${44 + i * 96} 34 ${60 + i * 96} 8`, 'none', K.o(4, '', '#efb440')))).join('');
    // ── Le titre, la consigne, le petit chien qui se prend pour un lion. ──
    const tit = { F: L, a: 'start', f: nb ? '#111' : '#ffd873' };
    s += K.t(68, 100, 'Même nombre,', 75, tit) + K.t(68, 170, 'autre costume', 75, tit);
    s += K.consigne(66, 202, 690, 156, { z: 42, w: 600, lh: 1.12, f: nb ? '#111' : '#fff8ec' });
    s += K.g(872, 361, lion(K, P), 1.04) + K.t(872, 82, K.n, 58, { F: L, f: tit.f });
    s += K.points(706, 84, { pas: 44, signe: (x, y, p) => K.p(etoile(x, y, 20, 5, .5), p ? nb ? '#111' : OR : nb ? '#fff' : '#3d1249', K.o(3.4, '', nb ? '#111' : OR)) });
    s += K.p('M-40 1484H1090V1640H-40Z', nb ? '#fff' : c('prune'), RIEN);
    return s + K.pied({ z: 21, w: 600, f: nb ? '#111' : '#fff8ec' }); },
  etapes: [`Loge 1 : ${FR(3, 10)} = 0,3, mais ${FR(3, 100)} = 0,03. Loge 2 : 1,20 = 1,2 (deux dixièmes, c’est vingt centièmes), mais 1,02 n’a que 2 centièmes.`, `Loge 3 : 107 millièmes s’écrivent 0,107, donc 4,107 ; 4,17 est l’intrus. Loge 4 : ${FR(7, 100)} = 0,07, pas 0,7.`, `Loge 5 : ${FR(5, 10)} + ${FR(3, 100)}, c’est 5 dixièmes et 3 centièmes, 0,53, pas 0,8.`, 'Deux costumes, un seul nombre : l’un est le CLONE de l’autre.'] };
/** Huit costumes sur leur cintre. (0, 0) : la tringle ; le texte tient entre 74 et 170, sur 150 de large. t : la teinte. */
function habit(K, P, n, t) { const { F, Fr, Fq, D, T, C } = P, nb = K.nb, f = ['#fff8ec', '#bfe3dc', '#ffe1a1', '#f9b9ab'][t], g = ['#efb440', '#1d8c8a', '#ee6a5b', '#5b2368'][t], G = '#dddddd';
  const cintre = K.p('M0 34V22C0 14 14 12 12 2C10 -9 -8 -8 -8 3', 'none', K.o(5)) + K.p('M-60 52L0 32L60 52', 'none', K.o(9)) + K.p('M-60 52L0 32L60 52', 'none', K.o(3, '', nb ? '#fff' : '#efb440'));
  const bout = (x, y) => Fr(x, y, 5, g, G, 2.4);
  return cintre + [
    // Une robe de bal.
    () => F('M-30 44C-28 60 -34 66 -32 74C-60 90 -84 140 -92 178Q-46 192 0 184Q46 192 92 178C84 140 60 90 32 74C34 66 28 60 30 44Q0 62 -30 44Z', f) + D('M-32 74Q0 84 32 74', 3.4) + F('M-32 70Q0 80 32 70L33 80Q0 90 -33 80Z', g, G, 3),
    // Un manteau de roi : col d'hermine.
    () => F('M-40 44C-70 56 -88 120 -94 180H94C88 120 70 56 40 44Z', f) + F('M-46 42Q0 26 46 42Q58 60 50 72Q0 58 -50 72Q-58 60 -46 42Z', '#ffffff', '#ffffff', 3.4) + [[-34, 54], [-12, 50], [12, 50], [34, 54]].map(([x, y]) => K.p(`M${x} ${y - 5}v9`, 'none', K.o(4))).join('') + D('M-90 164H90', 4, g, '#999'),
    // Un kimono.
    () => F('M-34 42L-96 62V122L-64 124V182H64V124L96 122V62L34 42L0 78Z', f) + D('M-34 42L6 84M34 42L-6 84', 6, g, '#777'),
    // Une vareuse de marin : le grand col.
    () => F('M-36 42L-90 74L-78 112L-64 106V180H64V106L78 112L90 74L36 42Z', f) + F('M-36 42Q0 62 36 42L48 76L0 74L-48 76Z', g, G, 3.4),
    // Un habit de clown : la collerette, les boutons.
    () => F('M-38 50L-92 82L-80 124L-66 116V180Q-33 170 0 180Q33 170 66 180V116L80 124L92 82L38 50Z', f) + F('M-50 50q-4 -16 12 -14q4 -12 18 -6q8 -10 20 -2q12 -8 20 2q14 -6 18 6q16 -2 12 14q4 14 -12 14q-8 12 -18 4q-10 10 -20 2q-10 8 -20 -2q-10 8 -18 -4q-16 0 -12 -14Z', g, G, 3.4),
    // Un tutu.
    () => F('M-28 42C-26 58 -32 66 -30 78H30C32 66 26 58 28 42Q0 60 -28 42Z', g, G) + F('M-30 74C-66 72 -104 92 -106 124Q-106 144 -96 150Q-96 172 -80 169Q-70 186 -54 177Q-40 191 -26 181Q-12 193 0 183Q12 193 26 181Q40 191 54 177Q70 186 80 169Q96 172 96 150Q106 144 106 124C104 92 66 72 30 74Z', f),
    // Une redingote.
    () => F('M-34 42L-70 58L-88 132L-66 138L-62 182H62L66 138L88 132L70 58L34 42L0 70Z', f) + F('M-34 42L-46 72L0 84L46 72L34 42L0 70Z', g, G, 3.4),
    // Une cape à col droit.
    () => F('M-30 60C-64 70 -84 130 -96 182Q-64 170 -48 184Q-24 170 0 184Q24 170 48 184Q64 170 96 182C84 130 64 70 30 60Z', f) + F('M-46 34Q-34 62 0 72Q34 62 46 34Q38 74 20 82H-20Q-38 74 -46 34Z', g, G, 3.4) + bout(0, 80)][n](); }
/** Un carlin sous une crinière de lion en feutrine ; (0, 0) : le bas du buste. */
function lion(K, P) { const { F, Fr, Fv, D, oeil, T } = P, nb = K.nb, q = K.suite(16, i => { const a = i * Math.PI / 8; return `${i ? 'Q' : 'M'}${i ? n1(130 * Math.cos(a - .196)) + ' ' + n1(-128 + 126 * Math.sin(a - .196)) + ' ' : ''}${n1(98 * Math.cos(a))} ${n1(-128 + 95 * Math.sin(a))}`; }).join('') + `Q${n1(130 * Math.cos(-.196))} ${n1(-128 + 126 * Math.sin(-.196))} 98 -128Z`;
  return F('M-86 6C-88 -50 -50 -74 0 -74C50 -74 88 -50 86 6Z', '#efb440') + F('M-44 6C-46 -34 -26 -52 0 -52C26 -52 46 -34 44 6Z', '#fff8ec') + F(q, '#ee6a5b') + D(K.suite(16, i => { const a = i * Math.PI / 8 + .19; return `M${n1(86 * Math.cos(a))} ${n1(-128 + 84 * Math.sin(a))}L${n1(108 * Math.cos(a))} ${n1(-128 + 104 * Math.sin(a))}`; }).join(''), 3) + [-1, 1].map(g => Fr(g * 52, -206, 19, '#efb440') + Fr(g * 52, -206, 9, '#f9b9ab', '#dddddd', 2.6)).join('')
    // La tête du carlin : masque noir, plis, langue.
    + F('M0 -202C46 -204 72 -176 72 -138C72 -96 44 -66 0 -66C-44 -66 -72 -96 -72 -138C-72 -176 -46 -204 0 -202Z', '#f0cfa0') + [-1, 1].map(g => K.g(0, 0, F('M-66 -168C-84 -176 -90 -140 -78 -118C-64 -126 -54 -150 -54 -168Z', '#4b3040', '#777777', 3.6), 1, 0, g)).join('') + F('M0 -140C30 -146 48 -122 44 -98C38 -76 20 -70 0 -70C-20 -70 -38 -76 -44 -98C-48 -122 -30 -146 0 -140Z', '#4b3040', '#8a8a8a', 3)
    + oeil(-34, -142, 17, .2, .1) + oeil(34, -142, 17, -.2, .1) + D('M-20 -180Q0 -170 20 -180M-14 -168Q0 -160 14 -168', 3.4) + K.p('M-13 -122Q0 -130 13 -122Q10 -110 0 -108Q-10 -110 -13 -122Z', '#1c0a22', K.o(2.6)) + D('M0 -108V-98M-24 -90Q-10 -84 0 -98Q10 -84 24 -90', 4, nb ? '#111' : '#1c0a22') + F('M-10 -90H10V-76Q0 -64 -10 -76Z', '#f58a8a', '#ffffff', 3) + D('M-48 -112h-22M-46 -104l-20 8M48 -112h22M46 -104l20 8', 2.6); }

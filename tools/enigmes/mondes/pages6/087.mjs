// LE TESTAMENT DE L'ÉCUREUIL — soixante noisettes, cinq héritiers servis dans l'ordre : le tiers des 60, le quart de ce qui RESTE, la moitié de ce qui reste, le quart du tiers des 60, les trois cinquièmes de ce qui reste.
// On distribue pour de bon, noisette après noisette ; la dernière de chaque part porte la bonne lettre. Le piège est partout le même : de QUOI prend-on la fraction ? Le quart des 60 au lieu du quart du reste mène à la noisette 35, une autre lettre.
// Unicité : verifier() rejoue le testament en entiers, compte les noisettes DESSINÉES, et lit la dernière de chaque part. Les lettres des erreurs, seules ou mêlées, n'écrivent aucun mot (dictionnaire) ; aucune ligne ni colonne n'en cache un.
import { FR, RIEN, boucle, crayon, exige, prendre, suite, titre } from '../outils-6-09.mjs';
const LIGNES = ['LEQPFNRVMN', 'APUNMTUCDM', 'HFULCAUCNA', 'BRTDBJFOLC', 'JEVFGNMHRO', 'LLSHRTHSPG'], NOIX = LIGNES.flatMap(l => [...l]);
// Une clause : [le texte, la part d'après le total et d'après le reste].
const CLAUSES = [['Au mulot, le tiers des 60 noisettes.', (t) => prendre([1, 3], t)], ['Au pic-vert, le quart de ce qui reste.', (t, r) => prendre([1, 4], r)], ['Au loir, la moitié de ce qui reste.', (t, r) => prendre([1, 2], r)], ['Au geai, le quart du tiers des 60 noisettes.', (t) => prendre([1, 4], prendre([1, 3], t))], ['Au hérisson, les trois cinquièmes du reste.', (t, r) => prendre([3, 5], r)]];
const partage = () => { let pris = 0; return CLAUSES.map(([, f]) => { const p = f(NOIX.length, NOIX.length - pris); pris += p; exige(pris <= NOIX.length, 'plus de noisettes'); return { p, fin: pris, l: NOIX[pris - 1] }; }); };
export default { nom: 'Le testament de l’écureuil', reponse: 'MAGOT', dur: 2, maths: ['une fraction de quoi ? du tout, ou de ce qui reste'], mecanisme: 'distribuer des noisettes une à une', monde: 'l’étude d’un écureuil notaire, boiseries, plume et cachet de cire', source: '6e, chapitre 9',
  police: 'fraunces', polices: ['abril-fatface'], C: { encre: '#2c1a12', bois: '#1f4a3f', bois2: '#173a32', parchemin: '#fbeccb', cire: '#c92f3a', roux: '#d9692e', noisette: '#f3cf97', feuille: '#8fae52', corr: '#1747c4' }, NB: { bois: '#ffffff', bois2: '#ffffff', parchemin: '#ffffff', cire: '#dddddd', roux: '#ffffff', noisette: '#ffffff', feuille: '#d4d4d4' },
  consigne: 'Calcule, puis barre la part de chacun, ligne par ligne. Écris la lettre de sa dernière noisette.', pouce: 'Après le mulot, combien en reste-t-il ? C’est de celles-là qu’on prend le quart.',
  verifier: () => { exige(NOIX.length === 60 && LIGNES.every(l => l.length === 10), '60 noisettes'); return partage().map(q => q.l).join(''); },
  marque: (K, i) => K.t(0, 0, i + 1, 40, { w: 700, f: K.nb ? '#111' : '#ffd98a' }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, G = 'abril-fatface', { A, F, Fr, Fq, T, D, C } = crayon(K, 4), n1 = K.n1, P = partage();
    // ── L'étude : des panneaux de bois vert, une lampe, la lumière sur le bureau. ──
    let s = K.fond(c('bois')) + C(suite(4, i => K.r(-10 + i * 272, 20, 246, 380, '#173a32', 6, RIEN) + K.r(2 + i * 272, 32, 222, 356, '#255a4d', 4, RIEN)).join('') + K.ro(800, 240, 260, '#ffe9a8', 'stroke="none" opacity=".18"'));
    s += A('M-40 838H1090V1640H-40Z', nb ? '#fff' : '#6b3a20') + C(suite(9, i => K.p(`M-40 ${880 + i * 84}q300 -18 560 4t580 -6`, 'none', K.o(4, 'opacity=".5"', '#5a2f19'))).join('')) + D('M-40 838H1090', 5);
    s += K.g(822, 262, notaire(K), 1);
    // ── Le titre en lettres dorées, la consigne. ──
    s += titre(K, 66, 100, 'Le testament', 82, { F: G, a: 'start', f: '#ffd98a', ombre: '#0f2a24', be: 2 }) + titre(K, 66, 180, 'de l’écureuil', 82, { F: G, a: 'start', f: '#ffd98a', ombre: '#0f2a24', be: 2 });
    s += K.consigne(66, 226, 560, 200, { z: 42, w: 600, lh: 1.14, f: nb ? '#111' : '#fff6e0', v: 'center', ls: -.6 });
    // ── Le parchemin et ses cinq clauses. ──
    s += F('M58 452Q50 436 70 432H980Q1000 436 992 452L984 470V792L992 808Q1000 826 980 828H70Q50 826 58 808L66 792V470Z', c('parchemin')) + F('M58 452Q50 436 70 432H980Q1000 436 992 452Q525 462 58 452ZM58 808Q50 826 70 828H980Q1000 826 992 808Q525 800 58 808Z', nb ? '#eeeeee' : '#e8cf9a', '#eeeeee', 3.4);
    s += CLAUSES.map(([t], i) => { const y = 491 + i * 69; return Fr(112, y, 28, c('cire'), '#ffffff', 3.6) + K.t(112, y + 1, i + 1, 38, { w: 700, f: nb ? '#111' : '#fff6e0' }) + K.t(152, y + 2, t.replace(/ (?=60|\?)/, '\u00a0'), 36, { w: 600, a: 'start', ls: -.9 }) + Fq(874, y - 32, 90, 64, '#ffffff', 6, '#ffffff', 3.4) + K.corr(K.t(919, y + 2, P[i].p, 44, { w: 700, f: K.ROUGE })) + (i < 4 ? K.p(`M150 ${y + 35}H964`, 'none', K.o(1.8, 'stroke-dasharray="2 8"', nb ? '#999' : '#b08a4e')) : ''); }).join('');
    // ── Les soixante noisettes. ──
    const px = 88, py = 76, X = (i) => 131 + (i % 10) * px, Y = (i) => 889 + (i / 10 | 0) * py;
    // Un plateau clair : on doit pouvoir y crayonner la part de chacun.
    s += Fq(68, 838, 918, 482, nb ? '#fff' : '#c98a4c', 24, '#ffffff', 4.6) + Fq(82, 850, 890, 458, c('parchemin'), 14, '#ffffff', 3) + K.p('M30 889H58M50 878L62 889L50 900', 'none', K.o(6, '', nb ? '#111' : '#ffd98a'));
    // Le corrigé : une bande sous chaque part, claire puis foncée ; elle s'arrête sous la dernière noisette.
    s += K.corr(P.map((q, i) => suite(q.p, k => { const n = q.fin - q.p + k; return K.r(X(n) - 44, Y(n) - 38, 88, 76, K.ROUGE, 0, `stroke="none" opacity="${i % 2 ? .62 : .26}"`); }).join('')).join(''));
    s += NOIX.map((l, i) => K.g(X(i), Y(i), noisette(K) + K.t(0, -7, l, 37, { w: 700 }))).join('');
    s += K.corr(P.map(q => K.ro(X(q.fin - 1), Y(q.fin - 1) + 1, 36, 'none', K.o(8, '', K.ROUGE))).join(''));
    // ── Le numéro au cachet de cire, la difficulté en noisettes, les cases. ──
    s += K.g(124, 1416, F(boucle(suite(12, i => [58 * (1 + .07 * Math.sin(i * 2.4)) * Math.cos(i * Math.PI / 6), 56 * (1 + .07 * Math.cos(i * 1.9)) * Math.sin(i * Math.PI / 6)])), c('cire'), '#ffffff') + Fr(0, 0, 42, 'none', 'none', 3) + K.t(0, 1, K.n, 52, { F: G, f: nb ? '#111' : '#fff6e0' }));
    s += K.points(892, 1422, { pas: 40, signe: (x, y, p) => K.g(x, y, K.p('M0 -20C8 -17 17 -11 17 0C17 12 10 18 0 18C-10 18 -17 12 -17 0C-17 -11 -8 -17 0 -20Z', p ? (nb ? '#111' : '#ffd98a') : nb ? '#fff' : '#6b3a20', K.o(3.4, '', nb ? '#111' : '#ffd98a')) + K.p('M-17 4L-8 8L0 13L8 8L17 4', 'none', K.o(3, '', p ? (nb ? '#fff' : '#6b3a20') : nb ? '#111' : '#ffd98a'))) });
    s += K.cases(1378, { x: 526, cote: 104, jeu: 24, z: 80, F: 'fraunces', marque: 25, dessin: (x, y, k) => K.r(x, y, k, k, '#ffffff', 4, K.o(5, '', nb ? '#111' : '#ffd98a')) });
    return s + K.pied({ z: 19, w: 600, f: nb ? '#111' : '#fff6e0' }); },
  etapes: [`Pour le mulot, ${FR(1, 3)} de 60, c’est 20 noisettes. Il en reste 40. Pour le pic-vert, 40 : 4 = 10, et pas le quart des 60 ! Il en reste 30.`, 'Pour le loir, 30 : 2 = 15. Il en reste 15. Pour le geai, le tiers des 60, c’est 20, et 20 : 4 = 5. Il en reste 10.', `Pour le hérisson, ${FR(3, 5)} de 10, c’est 6. Dernières noisettes : 20, 30, 45, 50 et 56.`, 'Et les 4 qui restent ? Pour le notaire, qui arrondit son MAGOT.'] };
/** Une noisette dans sa collerette de feuilles, la pointe en haut. (La cupule en haut et la pointe en bas, c'était un gland.) */
const noisette = (K) => { const { F, D } = crayon(K, 3.6); return F('M0 -37C13 -32 34 -25 35 -2C36 22 20 35 0 35C-20 35 -36 22 -35 -2C-34 -25 -13 -32 0 -37Z', K.c('noisette')) + F('M-36 7C-34 31 -16 38 0 38C16 38 34 31 36 7L28 20L21 15L14 25L7 20L0 29L-7 20L-14 25L-21 15L-28 20Z', K.c('feuille'), '#d4d4d4', 3); };
/** Maître Écureuil, en buste, derrière son bureau : le bas du buste en y = 172. */
function notaire(K) { const nb = K.nb, E = K.encre, { F, Fr, Fv, T, D, C, oeil } = crayon(K, 4), R = K.c('roux'), Q = nb ? '#ffffff' : '#ee8e4c', N = nb ? '#ffffff' : '#fbe3c0';
  // La queue, en grand point d'interrogation derrière lui.
  let s = F('M60 172C150 160 176 80 160 10C146 -50 190 -80 176 -130C160 -186 84 -190 62 -140C52 -112 74 -96 88 -110C100 -90 70 -60 66 -20C62 40 70 90 30 120Z', R) + F('M86 150C136 120 146 60 134 8C122 -50 166 -84 150 -126C136 -152 104 -156 88 -134C112 -140 122 -120 112 -96C100 -66 92 -40 94 0C98 60 100 110 60 140Z', Q, '#ffffff', 3);
  // La robe noire, le rabat blanc.
  s += F('M-104 172C-104 90 -70 40 0 40C70 40 104 90 104 172Z', nb ? '#ffffff' : '#2b2430') + D('M-62 172C-64 130 -56 100 -44 84M62 172C64 130 56 100 44 84', 3.4, '#5b5066', '#888888') + F('M-24 52H24L30 128Q15 120 0 130Q-15 120 -30 128Z', '#ffffff') + D('M0 60V126M-14 60L-16 122M14 60L16 122', 2.6);
  // La tête : oreilles à pinceaux, joues claires, lorgnon, et l'air de ne rien oublier.
  s += [-1, 1].map(g => K.g(0, 0, F('M24 -76C30 -112 44 -130 58 -142C64 -116 68 -92 56 -62Z', R) + F('M36 -78C40 -98 46 -110 52 -118C54 -98 56 -84 50 -68Z', Q, '#ffffff', 3), 1, 0, g)).join('');
  s += F('M-62 -30C-66 -74 -34 -96 0 -96C34 -96 66 -74 62 -30C60 10 34 48 0 52C-34 48 -60 10 -62 -30Z', R) + F('M-50 2C-58 -26 -22 -34 0 -14C22 -34 58 -26 50 2C44 32 24 48 0 50C-24 48 -44 32 -50 2Z', N, '#ffffff', 3);
  s += oeil(-26, -34, 14, .1, .4) + oeil(26, -34, 14, .1, .4) + K.ro(26, -34, 22, 'none', K.o(4, '', nb ? '#111' : '#e0a92f')) + D('M47 -26Q70 0 54 60', 3, '#e0a92f') + D('M-42 -60Q-28 -68 -14 -58M14 -62Q30 -74 44 -62', 4.4) + F('M-10 -6Q0 -14 10 -6Q6 6 0 8Q-6 6 -10 -6Z', E, '#111111', 2) + D('M0 8V16M-16 16Q-8 26 0 16Q8 26 16 16', 3.4) + F('M-7 21H7V34H-7ZM0 21V34', '#ffffff', '#ffffff', 2.8) + D('M-30 8l-34 -4M-30 14l-34 6M30 8l34 -4M30 14l34 6', 2.4);
  // La plume d'oie, une patte ; l'autre tient une noisette sous scellés.
  s += T('M-84 128Q-120 108 -128 76', 20, nb ? '#fff' : '#2b2430') + Fv(-130, 68, 17, 15, Q) + F('M-134 74C-150 20 -160 -30 -196 -70C-200 -20 -186 30 -146 58Z', '#ffffff') + D('M-190 -58Q-160 0 -132 78M-190 -20l20 4M-184 4l22 0M-172 26l20 -4', 3);
  return s + F('M-130 172Q0 156 130 172V190H-130Z', nb ? '#ffffff' : '#6b3a20', '#ffffff', 0.1); }

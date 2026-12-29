// LA FANFARE — les hérissons défilent, et le chef prépare le matériel pour 12, 18, 30 ou 48 musiciens. Quatre lignes, une seule donnée par ligne, chaque fois dans une autre colonne : on passe par 6, ou l'on ajoute 18 et 30 pour faire 48. La quatrième ligne est le piège : à 48, le morceau ne dure pas plus longtemps qu'à 12.
// Les ballons des mauvaises réponses : ajouter la différence (8 m pour 12, « donc 26 pour 30 »), multiplier la durée (28 min), prendre la moitié (5 L).
// Unicité : verifier() calcule les cases numérotées à partir de la donnée de leur ligne et exige un seul ballon par nombre ; les lettres des erreurs ne font aucun mot avec les bonnes (dictionnaire, 29 décembre).
import { crayon, donne, etoile, exige, n1, pareil, pastille, RIEN, seul, signes, suite, titre, vers } from '../outils-6-10.mjs';
const MUSICIENS = ['12', '18', '30', '48'];
// La ligne, la colonne connue, sa valeur, proportionnelle ou non ; puis les cases numérotées { colonne: numéro }.
const LIGNES = [['galon (m)', 0, '8', true, { 2: 1, 3: 5 }], ['boutons', 1, '90', true, { 0: 2, 3: 6 }], ['limonade (L)', 2, '10', true, { 1: 3, 0: 7 }], ['durée du morceau (min)', 0, '7', false, { 3: 4 }]];
const BALLONS = [['84', 'I'], ['20', 'C'], ['4', 'E'], ['26', 'O'], ['240', 'L'], ['7', 'B'], ['5', 'U'], ['60', 'Y'], ['28', 'R'], ['32', 'A'], ['6', 'M']];
// Les sept cases portent le nom des notes, pas un numéro : il y a un 4, un 5, un 6 et un 7 sur les ballons.
const NOTES = ['do', 'ré', 'mi', 'fa', 'sol', 'la', 'si'], note = (K, x, y, n) => { const w = n.length > 2 ? 56 : 46; return K.r(x - w / 2, y - 18, w, 36, K.nb ? '#ffffff' : K.encre, 12, K.o(3)) + K.t(x, y + (n === 'ré' ? -.5 : 1), n, 28, { w: 700, f: K.nb ? '#111111' : '#ffffff' }); };
const val = ([, k, v, prop], j) => prop ? donne([MUSICIENS[k], v], MUSICIENS[j]) : v, ballon = (v) => seul(BALLONS, b => pareil(b[0], v), 'ballon ' + v);
const CASES = LIGNES.flatMap((l, i) => Object.entries(l[4]).map(([j, n]) => [n, i, +j])).sort((a, b) => a[0] - b[0]);
export default { nom: 'La fanfare', reponse: 'CYMBALE', dur: 3, maths: ['tableau de proportionnalité, une donnée par ligne', 'reconnaître ce qui n’est pas proportionnel'], mecanisme: 'une ligne du tableau ne suit pas', monde: 'une fanfare de hérissons en costume bordeaux, un jour de fête, sous les ballons', source: '6e, chapitre 10',
  police: 'dm-sans', polices: ['chango'], C: { encre: '#2a1526', ciel: '#7cc6e8', ciel2: '#bfe5f3', bordeaux: '#9c2440', or: '#f6bf3c', creme: '#fff7e3', pave: '#d9c3a0', corr: '#1a4fc0' },
  NB: { ciel: '#ffffff', ciel2: '#ffffff', bordeaux: '#dddddd', or: '#ffffff', creme: '#ffffff', pave: '#ffffff' },
  consigne: 'Tous les musiciens ont le même costume et boivent autant de limonade. Complète tout le tableau : une ligne n’est pas proportionnelle, trouve laquelle ! Cherche le nombre de chaque note sur les ballons et écris sa lettre.',
  pouce: 'Cherche d’abord pour 6. Et à 48, le même morceau dure-t-il plus longtemps ?',
  verifier: () => { exige(LIGNES.filter(l => !l[3]).length === 1, 'une seule ligne ne suit pas'); exige(new Set(BALLONS.map(b => b[0])).size === BALLONS.length && CASES.length === 7, 'sept cases, un nombre par ballon'); return CASES.map(([, i, j]) => ballon(val(LIGNES[i], j))[1]).join(''); },
  marque: (K, i) => K.g(0, 0, note(K, 0, 0, NOTES[i]), 1.15),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { A, F, Fr, Fv, Fq, T, D, C } = crayon(K, 4), T1 = 'chango';
    // ── Le ciel, les façades pâles, les fanions, la chaussée. ──
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#66bbe4'], [.45, '#c9ebf5']])) + C([[-40, 150, '#b5dcea'], [96, 210, '#a9d5e6'], [240, 170, '#b5dcea'], [420, 230, '#a9d5e6'], [560, 160, '#b5dcea'], [700, 220, '#a9d5e6'], [860, 180, '#b5dcea'], [980, 230, '#a9d5e6']].map(([x, h, f], i) => K.p(`M${x} 770V${770 - h}L${x + 70} ${730 - h}L${x + 140} ${770 - h}V770Z`, f, RIEN) + suite(4, k => K.r(x + 26 + (k % 2) * 56, 800 - h + (k >> 1) * 62, 32, 40, '#d6eef6', 3, RIEN)).join('')).join(''));
    s += Fq(-40, 742, 1130, 900, c('pave'), 0) + C(suite(16, i => K.ov(40 + i * 66, 762, 24, 7, '#c4aa82', RIEN)).join(''));
    s += C(suite(46, i => { const q = K.alea(i * 5 + 11), x = q() * 1050, y = 30 + q() * 700; return K.g(x, y, K.r(-5, -9, 10, 18, ['#f6bf3c', '#9c2440', '#ffffff', '#4aa57a'][i % 4], 2, RIEN), 1, q() * 180); }).join(''));
    // ── Le titre, la consigne. ──
    s += titre(K, 64, 106, 'La fanfare', 92, { F: T1, a: 'start', f: c('or'), bord: E, be: 16, ombre: '#5a1226', dx: 0, dy: 9 });
    s += pastille(K, 934, 104, K.n, 44, { fond: '#ffffff', z: 50 }) + signes(K, 756, 106, 46, p => K.p(etoile(0, 2, 24, 5, .48), p ? (nb ? '#555' : c('or')) : '#ffffff', K.o(3.6)));
    s += Fq(50, 170, 950, 172, c('creme'), 16) + K.consigne(72, 171, 914, 170, { z: 32.5, w: 600, lh: 1.2, v: 'center' });
    // ── Les ballons : le nombre dans le ballon, la lettre sur l'étiquette pendue au fil. ──
    s += BALLONS.map(([v, l], i) => { const x = 105 + i * 84, y = 402 + (i % 2) * 8, ok = CASES.findIndex(([, a, j]) => ballon(val(LIGNES[a], j))[1] === l); return D(`M${n1(x)} ${y + 46}q-6 9 0 18`, 3) + F(`M${n1(x - 7)} ${y + 54}L${n1(x)} ${y + 43}L${n1(x + 7)} ${y + 54}Z`, '#ffffff', '#ffffff', 3) + Fv(x, y, 38, 46, ['#ff9d8a', '#ffd76a', '#9fdcc0', '#ffffff'][i % 4]) + K.t(x, y + 1, v, v.length > 2 ? 36 : 42, { w: 700 }) + Fq(x - 25, y + 62, 50, 48, '#ffffff', 8, '#ffffff', 3.6) + K.t(x, y + 87, l, 36, { w: 800 }) + (ok >= 0 ? K.corr(K.r(x - 29, y + 58, 58, 56, 'none', 11, K.o(8, '', K.ROUGE))) : ''); }).join('');
    // ── Le défilé. ──
    s += ['triangle', 'flute', 'caisse', 'trompette', 'chef'].map((q, i) => K.g([108, 300, 500, 716, 922][i], 768, herisson(K, q, i), .93)).join('');
    // ── Le tableau du chef. ──
    const x0 = 66, L0 = 390, L = 132, y0 = 794, h0 = 58, h = 66;
    s += C(K.r(x0 + 8, y0 + 10, 918, h0 + 4 * h, '#8a6f45', 0, 'stroke="none" opacity=".45"')) + K.r(x0, y0, L0, h0, nb ? '#eee' : c('bordeaux'), 0, K.o(4)) + K.t(x0 + 18, y0 + h0 / 2 + 2, 'musiciens', 34, { w: 700, a: 'start', f: nb ? '#111' : '#ffffff' });
    s += MUSICIENS.map((m, j) => K.r(x0 + L0 + j * L, y0, L, h0, nb ? '#eee' : c('bordeaux'), 0, K.o(4)) + K.t(x0 + L0 + (j + .5) * L, y0 + h0 / 2 + 3, m, 38, { w: 700, f: nb ? '#111' : '#ffffff' })).join('');
    s += LIGNES.map((l, i) => { const y = y0 + h0 + i * h; return K.r(x0, y, L0, h, nb ? '#fff' : c('creme'), 0, K.o(4)) + K.t(x0 + 18, y + h / 2 + 2, l[0], 31, { w: 600, a: 'start' }) + MUSICIENS.map((m, j) => { const x = x0 + L0 + j * L, su = j === l[1], n = l[4][j]; return K.r(x, y, L, h, su ? (nb ? '#eee' : '#ffe08c') : '#ffffff', 0, K.o(4)) + (su ? K.t(x + L / 2, y + h / 2 + 3, l[2], 38, { w: 700 }) : K.corr(K.t(x + (n ? 90 : L / 2), y + h / 2 + 3, val(l, j), 36, { w: 700, f: K.ROUGE }))) + (n ? note(K, x + (NOTES[n - 1].length > 2 ? 32 : 27), y + 22, NOTES[n - 1]) : ''); }).join(''); }).join('');
    // ── Le brouillon, les cases. ──
    s += Fq(66, 1140, 918, 144, '#ffffff', 10) + K.t(84, 1164, 'brouillon', 28, { a: 'start', f: nb ? '#777' : '#8d7452' });
    return s + Fq(-40, 1306, 1130, 400, c('bordeaux'), 0, '#ffffff') + C(K.r(-40, 1306, 1130, 14, c('or'), 0, RIEN)) + K.cases(1386, { cote: 92, jeu: 34, z: 70, marque: 30, dessin: (x, y, k) => K.r(x, y, k, k, '#fff', 12, K.o(5, '', nb ? '#111' : c('or'))) }) + K.pied({ z: 20, w: 500, f: nb ? '#111' : '#fff7e3' }); },
  etapes: ['Je cherche pour 6 musiciens : 4 m de galon, 30 boutons, 2 L de limonade. Puis 12, c’est 2 fois 6 ; 18, 3 fois ; 30, 5 fois ; 48, 8 fois.', 'Do : 20 m (C). Ré : 60 boutons (Y). Mi : 6 L (M). Sol : 32 m (A). La : 240 boutons (L). Si : 4 L (E).', 'Fa : le même morceau dure toujours 7 min, à 12 comme à 48 (B). C’est la ligne qui n’est pas proportionnelle.', 'Il manquait la CYMBALE.'] };
/** Un hérisson de la fanfare, en marche vers la droite ; les pieds en y = 0. Cinq boutons par costume, comme dans le tableau. */
function herisson(K, q, i) { const nb = K.nb, E = K.encre, { F, Fr, Fv, Fq, D, T, C } = crayon(K, 3.8), P = '#f4d3a8', B = '#b02c4c', OR = '#f6bf3c', S = '#7a5240', bras = (d) => K.p(d, 'none', K.o(23)) + K.p(d, 'none', K.o(16, '', nb ? '#dddddd' : B));
  const pic = suite(19, k => vers([-16, -84], -66 - k * 11.6, k % 2 ? 56 : 80).map(n1).join(' ')).join('L');
  let s = F(`M10 -84L${pic}L10 -30Z`, S, '#ffffff') + C(suite(9, k => { const [x, y] = vers([-16, -84], -90 - k * 20, 56), [u, v] = vers([-16, -84], -90 - k * 20, 42); return K.p(`M${n1(x)} ${n1(y)}L${n1(u)} ${n1(v)}`, 'none', K.o(3, '', '#a87a5e')); }).join(''));
  // Les jambes : un pas.
  s += F('M-24 -36L-38 -8H-58C-60 2 -52 4 -44 4H-20L-2 -34Z', '#3a3450', '#ffffff') + F('M8 -36L26 -16L20 0C22 6 30 6 34 4L54 -8C54 -18 46 -18 42 -16L28 -42Z', '#3a3450', '#ffffff');
  // Le costume, la fourragère, les cinq boutons.
  s += F('M-32 -34C-44 -74 -34 -112 -4 -116C28 -118 42 -84 36 -34Q2 -24 -32 -34Z', B, '#ffffff') + D('M-30 -46Q2 -36 36 -46', 5, OR, '#111') + suite(5, k => Fr(n1(24 + Math.sin(k * .8) * 3), -100 + k * 13, 4, OR, '#ffffff', 2.4)).join('') + D('M-20 -106C-8 -92 6 -92 18 -104', 3.4, OR, '#777');
  // La tête.
  s += F('M-16 -140C-20 -174 6 -186 30 -178C46 -172 54 -158 78 -148C88 -142 84 -130 72 -130C52 -128 40 -112 16 -112S-14 -120 -16 -140Z', P) + K.ro(80, -142, 8, E, RIEN) + Fv(-2, -146, 11, 14, P, '#ffffff', 3.4) + K.ro(37, -154, 6, E, RIEN) + K.ro(39, -156, 2, '#fff', RIEN) + D('M44 -130Q52 -126 60 -132', 3.4) + C(K.ov(28, -136, 8, 5, '#f09a86', 'stroke="none" opacity=".8"'));
  // Le shako et son plumet.
  const coiffe = q === 'chef' ? 58 : 40; s += K.g(12, -172, F(`M-24 0L-27 ${-coiffe}H27L24 0Q0 8 -24 0Z`, q === 'chef' ? '#ffffff' : '#3a3450', '#ffffff') + D(`M-27 ${-coiffe + 8}H27`, 5, OR, '#111') + Fr(4, -coiffe / 2, 8, OR, '#ffffff', 3) + F('M-24 0Q4 12 36 4Q34 -6 24 -6Q0 2 -24 -6Z', '#2a1526', '#777777') + F(`M4 ${-coiffe}C-6 ${-coiffe - 14} -2 ${-coiffe - 30} 8 ${-coiffe - 34}C18 ${-coiffe - 26} 16 ${-coiffe - 10} 4 ${-coiffe}Z`, ['#ffffff', '#ff9d8a', '#9fdcc0', '#ffd76a', '#e0405a'][i]), 1, -10);
  // L'instrument, puis le bras.
  const main = (x, y) => Fr(x, y, 10, P);
  s += { triangle: () => D('M66 -118V-104', 3) + K.p('M66 -104L40 -62H88Z', 'none', K.o(11)) + K.p('M66 -104L40 -62H88Z', 'none', K.o(4.6, '', nb ? '#fff' : '#d6dde2')) + bras('M2 -92Q30 -84 60 -118') + main(66, -121) + D('M100 -88L78 -74', 5),
    flute: () => K.g(58, -124, K.p('M-6 0H92', 'none', K.o(15)) + K.p('M-6 0H92', 'none', K.o(8, '', nb ? '#fff' : '#dfe6ea')) + suite(5, k => K.ro(24 + k * 14, 0, 2.6, E, RIEN)).join(''), 1, 16) + bras('M4 -92Q40 -72 84 -98') + main(90, -100),
    caisse: () => K.g(74, -72, Fv(20, 0, 26, 52, B, '#eeeeee') + F('M-20 -52H20C6 -40 6 40 20 52H-20Z', OR, '#ffffff') + Fv(-18, 0, 24, 52, '#fff7e3') + D('M-8 -48L16 -20M4 -30L14 24M0 34L14 2', 3)) + bras('M0 -92Q20 -84 28 -74') + D('M30 -74L52 -82', 6) + Fr(56, -84, 11, '#ffffff'),
    trompette: () => K.g(70, -132, K.p('M0 0H78', 'none', K.o(13)) + K.p('M0 0H78', 'none', K.o(6, '', nb ? '#fff' : OR)) + F('M70 -5C88 -6 98 -14 106 -24V24C98 14 88 6 70 5Z', OR) + K.r(18, 2, 36, 18, 'none', 9, K.o(11)) + K.r(18, 2, 36, 18, 'none', 9, K.o(5, '', nb ? '#fff' : OR)) + suite(3, k => Fq(24 + k * 10, -14, 6, 14, OR, 2, '#ffffff', 2.6)).join(''), 1, -8) + bras('M4 -92Q36 -78 88 -112') + main(96, -116),
    chef: () => K.g(74, -120, K.p('M-26 60L22 -62', 'none', K.o(12)) + K.p('M-26 60L22 -62', 'none', K.o(6, '', nb ? '#fff' : '#fff7e3')) + Fr(26, -72, 13, OR)) + bras('M2 -92Q34 -72 62 -98') + main(68, -104) }[q]();
  return s; }

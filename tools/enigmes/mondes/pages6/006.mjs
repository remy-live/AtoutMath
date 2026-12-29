// ADJUGÉ, VENDU ! — une vente aux enchères de lévriers : chaque lot a un prix, et se paie en billets tous pareils, de 10, de 100 ou de 1 000. Combien de billets ? La palette qui porte ce nombre porte aussi la lettre.
// Le piège du chapitre : le NOMBRE de centaines (124 dans 12 400) n'est pas le CHIFFRE des centaines (4). Les palettes 4, 7, 5 et 6 attendent ceux qui confondent ; 83 et 26, ceux qui perdent un zéro.
// Unicité : verifier() divise le prix écrit par la valeur du billet dessiné, exige un quotient entier et une seule palette ; il vérifie que le « chiffre des… » a lui aussi sa palette (sauf le lot 2, où il vaut 0).
import { RIEN, crayon, doux, etoile, lu, oval, seul, suite, tranches } from '../outils-6-01.mjs';
const LOTS = [['12 400', '100', 'os'], ['8 300', '10', 'chat'], ['47 000', '1 000', 'pantoufle'], ['3 500', '100', 'balle'], ['20 600', '100', 'borne'], ['215 000', '1 000', 'baton']];
const PALETTES = [[5, 'R'], [206, 'S'], [47, 'I'], [4, 'N'], [830, 'A'], [26, 'V'], [35, 'S'], [6, 'T'], [124, 'L'], [7, 'O'], [83, 'U'], [215, 'E']];
const combien = ([p, b]) => { const n = lu(p) / lu(b); if (n % 1) throw new Error('le compte n’est pas juste'); return n; }, palette = (n) => seul(PALETTES, q => q[0] === n, 'la palette ' + n);
export default { nom: 'Adjugé, vendu !', reponse: 'LAISSE', dur: 2, maths: ['nombre de centaines, chiffre des centaines'], mecanisme: 'compter les billets de 10, 100 ou 1 000', monde: 'une salle des ventes très chic, tenue par des lévriers', source: '6e, chapitre 1',
  police: 'playfair-display', polices: ['limelight', 'rubik', 'jost'], C: { encre: '#231823', rose: '#f3bcbc', vieux: '#d98c94', prune: '#5b2744', creme: '#fff5ea', or: '#e2ad4b', vert: '#7fb79a', corr: '#c4123f' }, NB: { rose: '#ffffff', vieux: '#dddddd', prune: '#ffffff', creme: '#ffffff', or: '#ffffff', vert: '#ffffff' },
  consigne: 'Combien de billets pour chaque lot ? Écris la lettre de la palette qui porte ce nombre.', pouce: 'Dans 12 400, il y a bien plus de 4 centaines ! Pour 1 000, combien de billets de 100 ?',
  verifier: () => { LOTS.forEach(([p, b], i) => { const d = combien([p, b]) % 10; if (d) palette(d); else if (i !== 1) throw new Error('lot ' + (i + 1)); }); return LOTS.map(l => palette(combien(l))[1]).join(''); },
  marque: (K, i) => K.t(0, 0, i + 1, 40, { w: 800, f: K.nb ? '#111' : '#ffe4c4' }),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { A, F, Fr, Fv, Fq, T, D, C } = crayon(K, 3.8), OR = c('or'), P = 'playfair-display';
    // Le mur rose et ses moulures ; le parquet prune du premier rang.
    let s = K.fond(nb ? '#fff' : c('rose')) + C(suite(15, i => Fq(-10 + i * 74, -40, 37, 1400, '#efb0b1', 0, '#fff', 0).replace(/ stroke="[^"]*"/, '')).join(''));
    // ── Le commissaire-priseur et son pupitre. ──
    s += C(K.ro(872, 214, 170, '#fbe0cf', RIEN)) + commissaire(K, 838, 214);
    const tit = (x, y, t, z) => K.t(x, y, t, z, { F: 'limelight', a: 'start', f: nb ? '#111' : c('prune') });
    s += tit(64, 104, 'Adjugé,', 98) + tit(64, 194, 'vendu !', 98);
    s += K.consigne(66, 244, 610, 150, { z: 43, w: 600, lh: 1.08, v: 'center' });
    // ── Les six lots, sur leurs cartels. ──
    s += LOTS.map(([p, b, q], i) => { const x = 62 + (i % 3) * 312, y = 404 + (i / 3 | 0) * 240, n = combien([p, b]); return K.g(x, y, K.r(6, 8, 302, 228, nb ? 'none' : '#a8626d', 14, 'stroke="none" opacity=".45"') + Fq(0, 0, 302, 228, c('creme'), 14) + Fq(8, 8, 286, 212, 'none', 9, 'none', 2.4)
      + K.g(72, 146, objet(K, q)) + K.ro(36, 38, 26, nb ? '#111' : c('prune'), RIEN) + K.t(36, 39, i + 1, 37, { w: 800, f: '#ffffff' }) + prix(K, 287, 40, p, p.length > 6 ? 40 : 43) + D('M84 68H284', 3, '#d98c94', '#999999')
      + K.r(140, 80, 104, 58, '#ffffff', 6, K.o(3.4)) + K.corr(K.t(192, 111, n, 44, { F: 'jost', w: 700, f: K.ROUGE })) + K.t(266, 110, '×', 46, { F: 'rubik', w: 500 }) + billet(K, 138, 144, b)); }).join('');
    // ── Le public, de dos, et ses palettes levées sur deux rangs. ──
    s += PALETTES.map(([n, l], i) => { const r = i / 6 | 0, x = 134 + (i % 6) * 146 + r * 60, y = 936 + r * 112, ok = LOTS.some(q => combien(q) === n); return K.r(x - 7, y + 20, 14, r ? 100 : 330, nb ? '#fff' : '#b0713f', 4, K.o(3.4)) + K.r(x - 68, y - 39, 136, 78, '#ffffff', 26, K.o(4)) + K.t(x - 24, y + 2, n, 37, { F: 'jost', w: 700 }) + K.ro(x + 40, y, 21, nb ? '#fff' : '#ffe08f', K.o(3)) + K.t(x + 40, y + 2, l, 36, { F: 'rubik', w: 700 }) + (ok ? K.corr(K.r(x - 73, y - 44, 146, 88, 'none', 30, K.o(7, '', K.ROUGE))) : ''); }).join('');
    s += suite(6, i => { const x = 194 + i * 146, f = ['#3a3040', '#7fb79a', '#5b2744'][i % 3]; return F(`M${x - 21} 1330C${x - 22} 1250 ${x - 18} 1190 ${x - 14} 1160H${x + 14}C${x + 18} 1190 ${x + 22} 1250 ${x + 24} 1330Z`, f, '#dddddd') + F(`M${x - 16} 1166C${x - 24} 1146 ${x - 18} 1126 ${x} 1126S${x + 24} 1146 ${x + 16} 1166Z`, ['#8f8a9c', '#caa27e', '#f0e3d4'][i % 3]) + D(`M${x - 6} 1128v12M${x + 6} 1128v12`, 3) + F(`M${x - 17} 1164H${x + 17}V1176H${x - 17}Z`, '#ffffff', '#ffffff', 3); }).join('');
    s += suite(7, i => K.g(121 + i * 146, 1246, dos(K, i))).join('');
    // ── La barrière de velours, les cases. ──
    s += Fq(-40, 1326, 1130, 320, c('prune')) + Fq(-40, 1320, 1130, 14, OR, 0, '#dddddd');
    s += Fr(114, 1428, 46, OR) + Fr(114, 1428, 37, 'none', 'none', 2.6) + K.t(114, 1429, K.n, 54, { w: 800 });
    s += K.points(908, 1430, { pas: 34, signe: (x, y, p) => K.g(x, y, K.p('M-9 -13C-17 -20 -17 -29 -9 -29C-4 -29 -3 -26 0 -23C3 -26 4 -29 9 -29C17 -29 17 -20 9 -13V13C17 20 17 29 9 29C4 29 3 26 0 23C-3 26 -4 29 -9 29C-17 29 -17 20 -9 13Z', p ? (nb ? '#111' : OR) : nb ? '#fff' : c('prune'), K.o(3.4, '', nb ? '#111' : OR)), .8) });
    s += C(K.grain(.08, '#5b2744'));
    return s + K.cases(1384, { cote: 102, jeu: 18, x: 526, z: 78, F: 'rubik', marque: 28, dessin: (x, y, k) => K.r(x, y, k, k, '#fff', 8, K.o(5, '', nb ? '#111' : OR)) }) + K.pied({ z: 20, w: 600, f: nb ? '#111' : '#ffe9d8' }); },
  etapes: ['Je cherche combien de fois le billet est contenu dans le prix entier. 1 : 12 400 = 124 × 100, L. Le 4, c’est seulement le chiffre des centaines ! 2 : 8 300 = 830 × 10, A.', '3 : 47 000 = 47 × 1 000, I. 4 : 3 500 = 35 × 100, S. 5 : 20 600 = 206 × 100, S. 6 : 215 000 = 215 × 1 000, E.', 'Le lévrier repart avec sa LAISSE.'] };
/** L'os, monnaie du pays : un petit signe après le nombre, comme « € ». */
function osselet(K, x, y, k = 1, a = -28) { return K.g(x, y, K.p('M-9 -5C-10 -13 -20 -12 -19 -4C-26 0 -21 10 -14 7C-13 7 -10 5 -9 5H9C10 5 13 7 14 7C21 10 26 0 19 -4C20 -12 10 -13 9 -5Z', K.nb ? '#fff' : '#fff5ea', K.o(3.2)), k, a); }
function prix(K, x, y, p, z) { return tranches(K, x - 41, y + 2, p, z, { F: 'jost', w: 700, a: 'end', e: .2 }) + osselet(K, x - 16, y - 2, .92); }
/** Un billet, large de 140, haut de 72. */
function billet(K, x, y, b) { const nb = K.nb, { F, Fr, Fq, D, C } = crayon(K, 3.4), f = { 10: '#f3c9a0', 100: '#a9d3bb', '1 000': '#c3b4dc' }[b]; return K.g(x, y, Fq(0, 0, 148, 68, f, 5) + Fq(5, 5, 138, 58, '#ffffff', 3, '#ffffff', 2.2) + tranches(K, 57, 36, b, 36, { F: 'jost', w: 700, e: .17 }) + osselet(K, 125, 34, .66)); }
/** Un lévrier du public, vu de dos : deux oreilles repliées, le col, les épaules. */
function dos(K, i) { const nb = K.nb, { F, D } = crayon(K, 3.8), p = ['#8f8a9c', '#caa27e', '#f0e3d4', '#5d5866'][i % 4], h = ['#7a3b5e', '#3a3040', '#2f6a62', '#3a3040'][i % 4];
  return F('M-62 100C-60 48 -34 34 -18 28H18C34 34 60 48 62 100Z', h, '#eeeeee') + F('M-19 34C-20 12 -24 0 -22 -26H22C24 0 20 12 19 34Q0 42 -19 34Z', p) + F('M-24 14Q0 26 24 14V28Q0 40 -24 28Z', ['#e2ad4b', '#c4123f', '#7fb79a', '#ffffff'][i % 4], '#dddddd', 3) + F('M0 -72C24 -72 34 -52 30 -30C26 -12 14 -6 0 -6S-26 -12 -30 -30C-34 -52 -24 -72 0 -72Z', p) + F('M-24 -58C-44 -66 -54 -54 -50 -38C-46 -24 -36 -18 -30 -22C-24 -30 -20 -44 -24 -58ZM24 -58C44 -66 54 -54 50 -38C46 -24 36 -18 30 -22C24 -30 20 -44 24 -58Z', nb ? '#dddddd' : K.mele(p, '#231823', .28), '#dddddd') + D('M0 -64V-20', 2.6, K.mele(p, '#231823', .4), '#999999'); }
/** Les six trésors de la vente, dans une boîte de 130. */
function objet(K, q) { const nb = K.nb, E = K.encre, { F, Fr, Fv, Fq, D, C } = crayon(K, 3.6), OR = nb ? '#ffffff' : '#e2ad4b', socle = F('M-44 46H44L50 60H-50Z', nb ? '#dddddd' : '#5b2744');
  return { os: () => socle + F('M-40 46Q-46 28 -30 30H30Q46 28 40 46Z', '#c4506a', '#dddddd') + K.g(0, 4, K.p('M-9 -5C-10 -13 -20 -12 -19 -4C-26 0 -21 10 -14 7C-13 7 -10 5 -9 5H9C10 5 13 7 14 7C21 10 26 0 19 -4C20 -12 10 -13 9 -5Z', OR, K.o(1.9)), 2, -14) + D('M-46 46V6C-46 -30 -24 -52 0 -52S46 -30 46 6V46', 3, nb ? '#111' : '#8f7a86') + Fr(0, -57, 5, OR) + D('M-32 -8Q-28 -30 -14 -38', 4, '#ffffff', '#bbbbbb'),
    chat: () => Fq(-46, -56, 92, 112, OR, 4) + Fq(-33, -43, 66, 86, '#7fb79a', 2) + F('M-26 40C-28 18 -14 12 0 12S28 18 26 40Z', '#3a3040', '#dddddd') + F('M-22 -20L-24 -38L-10 -28Q0 -32 10 -28L24 -38L22 -20C28 0 16 14 0 14S-28 0 -22 -20Z', '#f0a75a') + D('M-13 -10h7M6 -10h7', 4) + D('M-3 -2h6l-3 3ZM-9 8Q0 2 9 8', 3) + D('M-46 -56L-33 -43M46 -56L33 -43M-46 56L-33 43M46 56L33 43', 2.6),
    pantoufle: () => socle + F('M-50 46C-58 26 -50 10 -34 4C-18 0 -6 -12 6 -26C22 -40 44 -30 48 -6C50 14 52 30 48 46Z', '#4f7fa8') + C(D('M-40 8L-24 46M-22 0L-4 46M-6 -12L18 46M-52 30H50M-40 14H48', 3, '#a9cbe0')) + F('M6 -26C10 -8 22 0 46 -8C48 -30 24 -42 6 -26Z', '#ffe4c4', '#dddddd') + F('M-50 46H48V54H-50Z', '#3a3040', '#999999') + K.p('M-56 30a10 10 0 0 0 12 -13a10 10 0 0 0 9 -14L-60 -4Z', nb ? '#fff' : '#fff5ea', RIEN) + D('M-52 32Q-46 28 -46 20Q-38 18 -36 5', 3.6),
    balle: () => F('M-22 46C-14 30 -14 22 -18 12H18C14 22 14 30 22 46Z', '#fff5ea') + socle + Fr(0, -22, 32, '#d5e04a') + D('M-26 -40Q-4 -26 -18 5M26 -40Q4 -26 18 5', 4, '#ffffff', '#999999'),
    borne: () => socle + Fq(-24, -24, 48, 70, '#d8452f', 4) + F('M-24 -24C-24 -46 24 -46 24 -24Z', '#d8452f') + Fq(-7, -54, 14, 13, OR, 3) + Fq(-30, -28, 60, 11, '#a8301f', 4, '#dddddd') + Fq(-40, -4, 17, 20, OR, 3) + Fq(23, -4, 17, 20, OR, 3) + Fr(0, 8, 13, OR) + K.ro(0, 8, 5, E, RIEN),
    baton: () => Fq(-54, -50, 108, 100, '#ffffff', 2) + Fq(-60, -56, 120, 112, 'none', 2, 'none', 5) + F('M-40 26L16 -20L10 -36L18 -38L24 -26L38 -37L44 -29L-33 34Z', '#a5633a') + D('M-14 10l8 -6M6 -8l6 -5', 3) }[q](); }
/** Le commissaire-priseur : un lévrier de profil, monocle et nœud papillon, le marteau levé. */
function commissaire(K, x, y) { const nb = K.nb, E = K.encre, { F, Fr, Fq, D, T, C } = crayon(K, 4), G = '#9a95a8', OR = nb ? '#ffffff' : '#e2ad4b', N = nb ? '#dddddd' : '#3a3040';
  let s = F('M-34 190C-40 120 -22 84 8 74C50 60 92 78 104 116C114 146 116 170 116 190Z', N, '#dddddd') + F('M-28 190C-36 140 -26 100 6 82L34 92L20 190Z', '#ffffff');
  // Le long cou, la tête fine, l'oreille repliée.
  s += F('M4 -40C-4 0 -2 48 0 88C20 104 48 100 62 84C68 34 74 -10 58 -52Z', G) + F('M50 -98C26 -112 0 -108 -18 -94C-54 -76 -94 -58 -124 -40C-138 -32 -136 -14 -120 -12C-84 -8 -44 -14 -16 -14C10 -6 46 -8 62 -36C74 -58 70 -86 50 -98Z', G) + F('M-124 -40C-140 -38 -144 -22 -134 -16C-124 -14 -116 -20 -114 -30Z', E, '#333333') + D('M-120 -18C-90 -22 -66 -22 -44 -28', 3.6);
  s += F('M30 -100C54 -116 92 -100 106 -70C94 -58 70 -62 48 -74C36 -80 28 -90 30 -100Z', '#77728a', '#dddddd') + D('M46 -90Q70 -92 90 -74', 3) + D('M-34 -80Q-22 -90 -8 -84', 4) + K.ro(-18, -62, 17, '#ffffff', K.o(5, '', nb ? '#111' : '#e2ad4b')) + K.ro(-22, -61, 7.5, E, RIEN) + K.ro(-24, -64, 2.6, '#fff', RIEN) + D('M-6 -50Q14 -20 8 30T16 96', 2.6, '#e2ad4b', '#777777');
  // Le nœud papillon.
  s += F('M14 92L-22 74V116ZM14 92L50 74V116Z', '#c4123f', '#ffffff') + Fr(14, 94, 9, '#c4123f', '#ffffff');
  // La patte et le marteau.
  s += K.g(118, 30, K.r(-6, -78, 12, 96, nb ? '#fff' : '#b0713f', 4, K.o(3.6)) + K.g(0, -86, Fq(-38, -20, 76, 40, '#8a4a2a', 6) + Fq(-30, -24, 10, 48, OR, 3) + Fq(20, -24, 10, 48, OR, 3), 1, 0), 1, 22) + F('M84 120C96 92 98 66 96 46L128 48C134 80 126 124 104 146Z', N, '#dddddd') + F('M94 50C88 34 92 18 108 14C126 12 136 26 130 52Z', G) + D('M100 26l14 5M99 37l14 4', 3);
  // Le pupitre.
  s += F('M-62 164H146L136 190H-52Z', '#8a4a2a');
  return K.g(x, y, s, 1.0); }

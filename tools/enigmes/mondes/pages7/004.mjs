// LE CARRÉ DES FACTEURS — une table de multiplication à trous, tracée en rouge sur le parquet d'un court de squash vu du plafond. Trois facteurs manquent (on les retrouve par une division), puis trois produits.
// Les pièges : −40 : 8 = 5 (le signe oublié), (−7) × 6 = 42, (−4) × (−3) = −12. Chaque opposé porte un leurre.
// Unicité : verifier() essaie, pour chaque facteur caché, tous les entiers de −20 à 20 et n'en garde qu'un qui respecte TOUTES les cases imprimées ; les 64 mélanges de lettres justes et fausses ne donnent aucun autre mot.
import { RIEN, casesA, crayon, etoile, exige, nb as ecris, seul, suite } from '../outils-7-01.mjs';
const COL = [-3, -5, 6], LIG = [-7, 8, -4], TROUS = ['c1', 'l0', 'p01', 'p02', 'l2', 'p20'];   // c : en-tête de colonne, l : de ligne, p : produit (ligne, colonne)
const TABLEAU = { '-42': 'R', '-35': 'G', '-12': 'B', '-7': 'A', '-5': 'S', '-4': 'A', 4: 'U', 5: 'P', 7: 'E', 12: 'N', 35: 'F', 42: 'L' };
const cache = (q) => TROUS.includes(q), produitDe = (i, j) => LIG[i] * COL[j], ENTIERS = suite(41, i => i - 20);
/** Ce que l'élève retrouve à partir des seuls nombres imprimés. */
const resoudre = () => { const connu = {}, C = COL.map((v, j) => cache('c' + j) ? null : v), L = LIG.map((v, i) => cache('l' + i) ? null : v);
  for (let tour = 0; tour < 4; tour++) { C.forEach((v, j) => { if (v === null) { const I = suite(3, i => i).filter(i => L[i] !== null && !cache(`p${i}${j}`)); if (I.length) C[j] = seul(ENTIERS, x => I.every(i => x * L[i] === produitDe(i, j)), 'colonne ' + j); } }); L.forEach((v, i) => { if (v === null) { const J = suite(3, j => j).filter(j => C[j] !== null && !cache(`p${i}${j}`)); if (J.length) L[i] = seul(ENTIERS, x => J.every(j => x * C[j] === produitDe(i, j)), 'ligne ' + i); } }); }
  exige(![...C, ...L].includes(null), 'un facteur introuvable'); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { if (!cache(`p${i}${j}`)) exige(C[j] * L[i] === produitDe(i, j), 'une case contredite'); connu[`p${i}${j}`] = C[j] * L[i]; } C.forEach((v, j) => { connu['c' + j] = v; }); L.forEach((v, i) => { connu['l' + i] = v; }); return connu; };
export default { nom: 'Le carré des facteurs', reponse: 'SAFRAN', dur: 2, maths: ['multiplier et diviser des relatifs', 'retrouver un facteur manquant'], mecanisme: 'une table de multiplication à trous', monde: 'un court de squash vu du plafond, deux joueurs et une balle molle', source: '4e, chapitre 1',
  police: 'barlow-condensed', polices: ['anton'], C: { encre: '#231a16', bois: '#f3cd8f', bois2: '#e9bb74', rouge: '#d6342c', mur: '#fffdf5', bleu: '#1f63b0', peau: '#f4c09a', corr: '#0b7a4b' },
  NB: { bois: '#ffffff', bois2: '#ffffff', rouge: '#555555', mur: '#ffffff', bleu: '#bbbbbb', peau: '#ffffff' },
  consigne: 'Chaque case de l’intérieur est le produit du nombre en haut de sa colonne et du nombre à gauche de sa ligne. Complète les cases 1 à 6, puis écris leurs lettres.',
  pouce: 'Commence par le trou du haut : 8 fois quel nombre donne −40 ?',
  verifier: () => { const R = resoudre(); return TROUS.map(q => { exige(TABLEAU[R[q]] && TABLEAU[-R[q]], 'l’opposé doit être un leurre'); return TABLEAU[R[q]]; }).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, A = 'anton', { F, Fr, Fq, C, D } = crayon(K, 4.5), R = c('rouge');
    let s = K.fond(c('bois'));
    // Le parquet : des lames verticales, quelques joints.
    s += C(suite(20, i => K.r(-30 + i * 56, 180, 56, 1430, i % 2 ? '#f3cd8f' : '#efc584', 0, RIEN) + suite(5, k => { const y = 214 + ((i * 137 + k * 293) % 1270); return y < 392 || y > 1480 ? '' : K.li(-30 + i * 56, y, 26 + i * 56, y, 2, 'opacity=".25"'); }).join('')).join(''));
    // ── Le mur du fond, sa plinthe rouge, le titre et les traces de balle. ──
    s += Fq(-40, -40, 1130, 218, c('mur'), 0) + Fq(-40, 176, 1130, 18, R, 0, '#555555') + K.t(66, 106, 'Le carré des facteurs', 82, { F: A, a: 'start', f: nb ? '#111' : R });
    s += Fr(842, 104, 38, E, '#ffffff') + K.t(842, 107, K.n, 48, { w: 800, f: nb ? '#111' : '#fff' }) + K.points(906, 104, { pas: 34, signe: (x, y, p) => K.ro(x, y, 13, p ? (nb ? '#111' : c('bleu')) : '#fff', K.o(3.4)) });
    s += K.consigne(66, 210, 918, 168, { z: 44, w: 600, lh: 1.18, v: 'center' });
    // ── Les lignes du court, puis la grille. ──
    const T = 144, X = 66, Y = 400, reste = resoudre();
    s += C(K.p(`M-40 ${Y + T * 2}H66M${X + 4 * T} ${Y + T * 2}H1090`, 'none', K.o(12, '', R)));
    s += K.r(X, Y, T * 4, T * 4, nb ? '#fff' : '#fff8e8', 0, RIEN) + C(K.p(`M${X} ${Y}h${4 * T}v${T}h${-3 * T}v${3 * T}h${-T}Z`, '#ffe3ae', RIEN)) + (nb ? K.p(`M${X} ${Y}h${4 * T}v${T}h${-3 * T}v${3 * T}h${-T}Z`, '#eeeeee', RIEN) : '');
    const cellule = (l, k, q, v) => { const x = X + k * T, y = Y + l * T; if (!cache(q)) return K.t(x + T / 2, y + T / 2 + 3, ecris(v), 64, { w: 700 }); const n = TROUS.indexOf(q) + 1; return K.r(x + 12, y + 12, T - 24, T - 24, '#ffffff', 8, K.o(3.4)) + K.ro(x + 32, y + 32, 21, nb ? '#fff' : c('bleu'), K.o(3)) + K.t(x + 32, y + 34, n, 36, { w: 800, f: nb ? '#111' : '#fff' }) + K.corr(K.t(x + T / 2 + 6, y + T / 2 + 14, ecris(reste[q]), 62, { w: 800, f: K.ROUGE })); };
    s += K.t(X + T / 2, Y + T / 2 + 2, '×', 90, { w: 700, f: nb ? '#111' : R }) + COL.map((v, j) => cellule(0, j + 1, 'c' + j, v)).join('') + LIG.map((v, i) => cellule(i + 1, 0, 'l' + i, v) + COL.map((w, j) => cellule(i + 1, j + 1, `p${i}${j}`, v * w)).join('')).join('');
    s += K.p(suite(5, i => `M${X} ${Y + i * T}h${4 * T}M${X + i * T} ${Y}v${4 * T}`).join(''), 'none', K.o(6, '', R)) + K.p(`M${X} ${Y + T}h${4 * T}M${X + T} ${Y}v${4 * T}`, 'none', K.o(12, '', R));
    // ── Les deux joueurs, vus du plafond, et la balle. ──
    s += K.g(872, 540, joueur(K, c('bleu'), '#ffffff', nb ? '#555' : '#5b3a22', 1), .86, -12) + K.g(800, 882, joueur(K, '#ffffff', c('rouge'), nb ? '#ddd' : '#e8a33c', 2), .86, 10, -.86);
    s += C(K.ov(928, 742, 17, 9, '#7a4a12', 'stroke="none" opacity=".3"')) + D('M956 640Q966 676 940 712', 3.5, '#231a16', '#777777', 'stroke-dasharray="2 13"') + K.ro(932, 728, 15, '#231a16', K.o(3)) + K.ro(928, 724, 3.6, nb ? '#fff' : '#ffd84a', RIEN) + K.ro(937, 732, 3.6, nb ? '#fff' : '#ffd84a', RIEN);
    // ── Le tableau des scores : nombre et lettre. ──
    const L = Object.entries(TABLEAU).map(([v, l]) => [+v, l]).sort((a, b) => a[0] - b[0]), w = 153;
    s += Fq(56, 1012, 938, 172, nb ? '#fff' : '#1d3b63', 12) + L.map(([v, l], i) => { const x = 66 + (i % 6) * w, y = 1022 + Math.floor(i / 6) * 78, bon = TROUS.some(q => reste[q] === v); return K.r(x + 3, y, w - 6, 74, '#ffffff', 6, K.o(3)) + K.t(x + 52, y + 39, ecris(v), 46, { w: 600 }) + K.r(x + 94, y + 8, 48, 58, nb ? '#fff' : '#ffe3ae', 6, K.o(3)) + K.t(x + 118, y + 39, l, 48, { w: 800 }) + (bon ? K.corr(K.r(x + 94, y + 8, 48, 58, 'none', 6, K.o(7, '', K.ROUGE))) : ''); }).join('');
    // ── Les cases : six carrés de service. ──
    const Q = suite(6, i => [105 + i * 145, 1326]);
    s += C(K.p('M-40 1212H1090', 'none', K.o(12, '', R))) + Q.map(([x, y], i) => K.ro(x + 57, y - 42, 25, nb ? '#fff' : c('bleu'), K.o(3)) + K.t(x + 57, y - 40, i + 1, 42, { w: 800, f: nb ? '#111' : '#fff' })).join('') + casesA(K, Q, { cote: 114, z: 92, dessin: (x, y, k) => K.r(x, y, k, k, '#fff', 0, K.o(8, '', R)) });
    return s + K.pied({ z: 23, w: 600 }); },
  etapes: ['Trou 1 : 8 × … = −40, donc −5 (S). Trou 2 : … × (−3) = 21, donc −7 (A). Trou 5 : … × 6 = −24, donc −4 (A).', 'Il reste à multiplier. Trou 3 : (−7) × (−5) = 35 (F). Trou 4 : (−7) × 6 = −42 (R). Trou 6 : (−4) × (−3) = 12 (N).', 'La case 20 permet de vérifier : (−4) × (−5) = 20. Jeu, set et SAFRAN.'] };
/** Un joueur vu d'en haut : la tête, les épaules, une raquette au bout du bras droit. Son nombril en (0, 0), il regarde vers le haut. */
function joueur(K, maillot, bandeau, cheveux, g) { const nb = K.nb, c = K.c, P = c('peau'), { F, Fr, Fv, D, T, C } = crayon(K, 4.5);
  const membre = (d, z, f) => K.p(d, 'none', K.o(z + 9)) + K.p(d, 'none', K.o(z, '', f)), chaussure = (x, y, a) => K.g(x, y, F('M-17 26C-22 0 -18 -30 0 -30S22 0 17 26C14 38 -14 38 -17 26Z', '#ffffff') + D('M-8 -8h16M-8 2h16M-8 12h16', 3), 1, a);
  let s = C(`<ellipse cx="16" cy="22" rx="112" ry="86" fill="#7a4a12" opacity=".22"/>`);
  // Les jambes en fente, le short, puis les bras.
  s += membre('M-22 22C-46 40 -62 62 -70 84', 24, P) + chaussure(-76, 100, 28) + membre('M24 14C38 2 44 -14 46 -26', 24, P) + chaussure(48, -48, 6) + F('M-50 -4C-52 42 -30 56 -4 40C24 50 52 24 48 -8Z', nb ? '#fff' : '#2b2f3a', '#dddddd');
  s += membre('M-58 6C-92 2 -106 -22 -100 -48', 19, P) + membre('M58 2C92 -14 104 -46 92 -78', 19, P);
  // La raquette : le manche, le tamis et ses cordes.
  s += D('M92 -78L62 -124', 16) + D('M92 -78L62 -124', 8, c('rouge'), '#ffffff') + K.g(44, -156, C('') + K.ov(0, 0, 33, 45, nb ? '#fff' : '#fffdf5', K.o(12)) + K.ov(0, 0, 33, 45, 'none', K.o(5, '', nb ? '#fff' : maillot === '#ffffff' ? '#ffb32e' : '#3fa7d6')) + D('M-22 -28V28M-11 -38V38M0 -42V42M11 -38V38M22 -28V28M-27 -20H27M-31 -7H31M-31 7H31M-27 20H27', 1.8, '#777777', '#999999'), 1, -30);
  s += Fr(92, -78, 14, P) + Fr(-100, -50, 14, P);
  s += F('M-76 4C-76 -28 -40 -34 0 -34S76 -28 76 4C76 32 40 36 0 36S-76 32 -76 4Z', maillot, maillot === '#ffffff' ? '#ffffff' : '#bbbbbb') + D('M-48 -28C-40 -8 -40 14 -46 32M48 -28C40 -8 40 14 46 32', 3.4);
  // La tête : les cheveux, le bandeau, le bout du nez et les oreilles.
  s += F('M-9 -36Q0 -52 9 -36Z', P) + Fv(-35, -8, 7, 10, P) + Fv(35, -8, 7, 10, P) + Fr(0, -4, 34, cheveux, g === 1 ? '#777777' : '#ffffff') + (g === 1 ? D('M0 -4q6 -8 12 0t-10 14q-18 0 -16 -18q4 -16 22 -16', 3.4, '#8a5c38', '#ffffff') : D('M-20 8q8 -26 22 -28M-8 20q8 -28 26 -28M10 22q4 -14 18 -18', 3.4, '#b8761d', '#555555')) + D('M-31 -18Q0 -46 31 -18', 8, bandeau === '#ffffff' ? '#ffffff' : bandeau, '#ffffff') + D('M-33 -14Q0 -40 33 -14', 2.6);
  return s; }

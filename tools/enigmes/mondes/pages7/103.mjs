// HAUSSE OU BAISSE ? — le cours de la miette à la Bourse des fourmis. Chaque jour, le prix est multiplié par un nombre : on cherche la ligne de l'évolution, on entoure la lettre au croisement, et la courbe se trace.
// Les pièges : ×1,2 lu « +2 % », ×2 lu « +200 % », ×0,88 lu « −88 % », ×0,8 lu « −80 % ». Chaque erreur a sa ligne, donc sa lettre : toutes les suites possibles avec ces erreurs ont été passées au dictionnaire, PYTHON est le seul mot.
// Unicité : verifier() lit les coefficients et les évolutions ÉCRITS, et exige une seule ligne par jour.
import { RIEN, boite, coef, crayon, ditCoef, exige, lireCoef, seul, signes, suite, titre } from '../outils-7-11.mjs';
const JOURS = [['lun.', '1,2'], ['mar.', '0,88'], ['mer.', '2'], ['jeu.', '0,8'], ['ven.', '1,02'], ['sam.', '0,5']];
const LIGNES = [['+200 %', 'OUINSL'], ['+100 %', 'ICTEUO'], ['+20 %', 'PGEATS'], ['+2 %', 'FBLCOR'], ['−12 %', 'CYOLFT'], ['−20 %', 'MASHGI'], ['−50 %', 'DECPLN'], ['−80 %', 'SRPBEU'], ['−88 %', 'TFAGIB']];
const rang = ([, c]) => { exige(LIGNES.every(([e], i) => !i || coef(e) < coef(LIGNES[i - 1][0])), 'les lignes descendent'); exige(ditCoef(lireCoef(c)) === c, 'coefficient mal écrit : ' + c); return LIGNES.indexOf(seul(LIGNES, ([e]) => coef(e) === lireCoef(c), 'ligne de × ' + c)); };
export default { nom: 'Hausse ou baisse ?', reponse: 'PYTHON', dur: 1, maths: ['lire un coefficient multiplicateur : hausse ou baisse, et de combien pour cent'], mecanisme: 'une courbe de Bourse à tracer', monde: 'la Bourse de la miette un jour de panique, des fourmis en veston qui crient toutes ensemble', source: '4e, chapitre 11',
  police: 'overpass', polices: ['bowlby-one'], C: { encre: '#1f1a2b', fond: '#1d7a55', fond2: '#176647', papier: '#fffaea', haut: '#dff3df', bas: '#ffe3d8', fourmi: '#f0713a', bois: '#6d2440', bois2: '#8b3153', or: '#ffc83d', grille: '#9fb7a6', corr: '#1546d6' },
  NB: { fond: '#ffffff', fond2: '#ffffff', papier: '#ffffff', haut: '#ffffff', bas: '#ffffff', fourmi: '#ffffff', bois: '#ffffff', bois2: '#e4e4e4', or: '#ffffff', grille: '#aaaaaa' },
  consigne: 'Chaque jour, le prix de la miette est multiplié par un nombre. Dans sa colonne, entoure la lettre de la bonne évolution. Relie les six points, puis écris les lettres.',
  pouce: 'Multiplier par 1, cela ne change rien. Et par un peu plus que 1 ? Et par un peu moins ?',
  verifier: () => JOURS.map((j, i) => LIGNES[rang(j)][1][i]).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, T = 'bowlby-one', { F, Fr, Fv, Fq, C, D, T: Tb, oeil } = crayon(K, 4.6), X = (i) => 282 + i * 126, Y = (r) => 542 + r * 72 + (r > 3 ? 18 : 0), CL = nb ? '#111' : c('papier');
    let s = K.fond(c('fond')) + C(suite(8, i => K.p(`M525 760L${-900 + i * 400} -300h200Z`, c('fond2'), RIEN)).join(''));
    s += titre(K, 66, 96, 'Hausse', 70, { F: T, a: 'start', f: c('or'), ombre: E, dx: 5, dy: 6 }) + K.g(446, 88, F('M-24 32V-2H-42L0 -44L42 -2H24V32Z', nb ? '#fff' : '#8fdc8a')) + titre(K, 502, 98, 'ou baisse ?', 49, { F: T, a: 'start', f: CL, ombre: E, dx: 4, dy: 5 });
    s += K.g(930, 90, F('M-46 -50V8H-62L0 50L62 8H46V-50Z', nb ? '#fff' : '#ff8a6b') + K.t(0, -10, K.n, 37, { F: T }));
    s += K.consigne(66, 146, 918, 208, { z: 42, w: 600, lh: 1.2, v: 'center', f: CL });
    // ── Le grand tableau : une colonne par jour, une ligne par évolution. ──
    s += C(K.p(boite(44, 366, 976, 852, 16), '#0a3524', `${RIEN} opacity=".5"`)) + Fq(36, 358, 978, 852, c('papier'), 16);
    s += C(K.r(39, 500, 972, Y(3) + 45 - 500, c('haut'), 0, RIEN) + K.p(`M39 ${Y(3) + 45}H1011V1194Q1011 1207 998 1207H52Q39 1207 39 1194Z`, c('bas'), RIEN));
    s += F(`M36 500V374Q36 358 52 358H998Q1014 358 1014 374V500Z`, c('bois')) + K.t(140, 406, 'cours de', 36, { w: 700, f: CL }) + K.t(140, 450, 'la miette', 36, { w: 700, f: CL });
    JOURS.forEach(([j, v], i) => { const x = X(i); s += K.p(`M${x} 500V1186`, 'none', K.o(3, '', c('grille'))) + K.t(x, 392, j, 38, { w: 600, f: CL }) + Fq(x - 59, 420, 118, 64, '#ffffff', 10, '#ffffff', 4) + K.t(x, 455, '×' + v, 37, { w: 800 }); });
    LIGNES.forEach(([e], r) => { const y = Y(r); s += K.p(`M220 ${y}H990`, 'none', K.o(3, '', c('grille'))) + K.t(214, y + 3, e, 40, { w: 700, a: 'end' }); });
    s += K.p(`M40 ${Y(3) + 45}H1010`, 'none', K.o(5, 'stroke-dasharray="16 12"'));
    if (K.sol) { const P = JOURS.map((j, i) => [X(i), Y(rang(j))]); s += K.p('M' + P.map(p => p.join(' ')).join('L'), 'none', K.o(10, '', nb ? '#777' : K.ROUGE)); }
    LIGNES.forEach(([, L], r) => [...L].forEach((l, i) => { const bon = K.sol && rang(JOURS[i]) === r; s += K.ro(X(i), Y(r), bon ? 32 : 29, '#ffffff', bon ? K.o(8, '', nb ? '#555' : K.ROUGE) : K.o(3)) + K.t(X(i), Y(r) + 3, l, 41, { w: 800, f: bon ? K.ROUGE : undefined }); }));
    // ── La corbeille : cinq fourmis, dix bras en l'air. ──
    s += [[118, 1296, 0], [318, 1306, 1], [525, 1294, 2], [732, 1306, 3], [932, 1296, 4]].map(([x, y, i]) => fourmi(x, y, i)).join('');
    s += F('M-40 1364Q525 1334 1090 1364V1620H-40Z', c('bois')) + C(K.p('M-40 1378Q525 1348 1090 1378', 'none', K.o(6, '', c('bois2'))));
    s += K.cases(1382, { cote: 102, jeu: 26, x: 484, z: 74, rx: 8, marque: 0 });
    s += signes(K, 890, 1436, 38, (p) => K.p('M-15 -4L0 -20L15 -4L8 18H-8Z', p ? (nb ? '#444' : c('or')) : (nb ? '#fff' : c('bois')), K.o(3.2, '', nb ? '#111' : c('papier'))));
    return s + K.pied({ z: 20, w: 600, f: CL });
    /** Une fourmi en veston : la tête en (x, y). */
    function fourmi(x, y, i) { const V = c('fourmi'), veste = ['#3454d1', '#ffc83d', '#8b3153', '#2aa198', '#e8e2d0'][i], cr = nb ? '#dddddd' : ['#ffc83d', '#1f1a2b', '#8fdc8a', '#ff8a6b', '#3454d1'][i], q = i % 2 ? -1 : 1; let g = '';
      const bras = (a, b, u, v) => Tb(`M${x + a} ${y + 66}Q${x + b} ${y + 40} ${x + u} ${y + v}`, 13, veste, '#ffffff', 4) + Fr(x + u, y + v, 11, V, '#ffffff', 4);
      g += bras(-40, -84, -78, -26) + bras(40, 84, 78, -26);
      g += [() => K.g(x + 84, y - 48, F('M-14 -20H20L24 20H-10Z', '#ffffff')) + K.g(x - 82, y - 44, F('M-20 -16H12L18 18H-14Z', '#ffffff')), () => K.g(x - 78, y - 44, F('M-10 -26H10V22H-10Z', E, '#666666')), () => K.g(x + 80, y - 46, F('M-20 -18H16L20 16H-16Z', '#ffffff')) + K.g(x - 80, y - 50, F('M-16 -18H20L16 18H-20Z', '#ffffff')), () => K.g(x + 78, y - 46, F('M-13 -16H13L10 18H-10Z', '#ffffff') + D('M-12 -8H12', 3)), () => K.g(x - 82, y - 46, F('M-18 -18H18L14 18H-22Z', '#ffffff'))][i]();
      g += F(`M${x - 62} ${y + 100}C${x - 62} ${y + 44} ${x - 30} ${y + 38} ${x} ${y + 38}S${x + 62} ${y + 44} ${x + 62} ${y + 100}Z`, veste) + F(`M${x - 20} ${y + 40}L${x} ${y + 70}L${x + 20} ${y + 40}Z`, '#ffffff') + F(`M${x - 8} ${y + 46}h16l-3 12l8 40h-26l8 -40Z`, cr, '#cccccc', 3.4);
      g += D(`M${x - 18} ${y - 36}Q${x - 26} ${y - 66} ${x - 48} ${y - 62}M${x + 18} ${y - 36}Q${x + 26} ${y - 66} ${x + 48} ${y - 62}`, 5) + Fr(x - 49, y - 62, 7, V, '#ffffff', 3.4) + Fr(x + 49, y - 62, 7, V, '#ffffff', 3.4);
      g += F(`M${x} ${y - 44}C${x + 40} ${y - 44} ${x + 58} ${y - 18} ${x + 54} ${y + 8}C${x + 50} ${y + 36} ${x + 26} ${y + 48} ${x} ${y + 48}S${x - 50} ${y + 36} ${x - 54} ${y + 8}C${x - 58} ${y - 18} ${x - 40} ${y - 44} ${x} ${y - 44}Z`, V);
      g += oeil(x - 22, y - 10, 19, q * .5, -.7) + oeil(x + 22, y - 10, 19, q * .5, -.7) + D(`M${x - 40} ${y - 34}l22 ${i % 2 ? -6 : 6}M${x + 40} ${y - 34}l-22 ${i % 2 ? -6 : 6}`, 4.4);
      return g + (i === 1 ? D(`M${x - 12} ${y + 26}h24`, 4.6) : F(`M${x - 14} ${y + 18}Q${x} ${y + 12} ${x + 14} ${y + 18}Q${x + 12} ${y + 40} ${x} ${y + 40}T${x - 14} ${y + 18}Z`, nb ? '#444444' : '#5d1330', '#444444', 3.4)); } },
  etapes: ['On compare le coefficient à 1. Lundi : 1,2, c’est 120 %, donc +20 % (P). Mardi : 0,88, c’est 88 %, il manque 12 %, donc −12 % (Y). Mercredi : 2, c’est 200 %, donc +100 % (T). Jeudi : 0,8, c’est 80 %, donc −20 % (H). Vendredi : 1,02, c’est 102 %, donc +2 % (O). Samedi : 0,5, c’est 50 %, donc −50 % (N).', 'Plus grand que 1 : hausse ; plus petit : baisse. Le mot est PYTHON.'] };

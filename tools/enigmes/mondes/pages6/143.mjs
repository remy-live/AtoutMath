// SOUS LA TENTE — une tente berbère, cinq piquets nommés A, B, C, D, E, neuf angles, neuf lanternes. Six noms d'angles : la lettre du milieu dit le sommet, on écrit la lettre de la lanterne.
// Les pièges : prendre la première lettre pour le sommet (R N M S I R) ou la dernière (E G E T N M) ; oublier les deux autres lettres, alors qu'en B, C et E il y a deux ou trois angles.
// Unicité : verifier() cherche, sur la figure DESSINÉE, les angles qui ont ce sommet et ces deux côtés : un seul à chaque fois, et chacun a sa lanterne.
import { M, RIEN, cap, code, crayon, dist, mesure, nomAngle, secteur, signes, vers } from '../outils-6-15.mjs';
const P = { A: [104, 1080], B: [312, 604], C: [738, 604], D: [946, 1080], E: [525, 1080] };
const COTES = ['AB', 'BC', 'CD', 'AE', 'ED', 'BE', 'CE'];
// Les neuf angles de la figure : premier côté, sommet, second côté ; la lettre de la lanterne ; sa distance au sommet.
const ANGLES = [['BAE', 'I', 112], ['ABE', 'N', 132], ['EBC', 'R', 130], ['BCE', 'E', 130], ['ECD', 'A', 132], ['CDE', 'T', 112], ['AEB', 'G', 112], ['BEC', 'M', 128], ['CED', 'S', 112]];
const NOMS = ['BEC', 'EAB', 'CBE', 'DCE', 'AEB', 'BCE'], retourne = (s) => [...s].reverse().join('');
const relie = (a, b) => COTES.includes(a + b) || COTES.includes(b + a);
const lanterne = (nom) => { const [a, s, b] = nom; if (!relie(s, a) || !relie(s, b)) throw new Error(nom + ' : un côté n’est pas tracé'); const L = ANGLES.filter(([n]) => n === nom || n === retourne(nom)); if (L.length !== 1) throw new Error(nom + ' : ' + L.length + ' lanternes'); return L[0][1]; };
export default { nom: 'Sous la tente', reponse: 'MIRAGE', dur: 1, maths: ['nommer un angle : son sommet est la lettre du milieu'], mecanisme: 'un nom d’angle, une lanterne', monde: 'une grande tente berbère au soleil, et un dromadaire curieux', source: '6e, chapitre 15',
  police: 'overpass', polices: ['macondo-swash-caps'], C: { encre: '#3b1a12', ciel: '#7ccfcf', sable: '#f3c98b', dune: '#e9ad62', brique: '#c4482f', rouille: '#9d3322', safran: '#f1b13b', creme: '#fff4de', corr: '#0a5db0' }, NB: { ciel: '#ffffff', sable: '#ffffff', dune: '#ffffff', brique: '#ffffff', rouille: '#ffffff', safran: '#ffffff', creme: '#ffffff' },
  consigne: 'Chaque étiquette nomme un angle de la tente. La lettre du milieu est son sommet. Écris la lettre de sa lanterne.', pouce: 'Suis les trois lettres du doigt, dans l’ordre : ton doigt dessine l’angle.',
  verifier: () => { ANGLES.forEach(([n]) => { const [a, s, b] = [...n].map(c => P[c]); if (mesure(a, s, b) < 40) throw new Error(n + ' trop fermé'); }); return NOMS.map(lanterne).join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { A, F, Fr, Fv, Fq, T, D, O, C, oeil } = crayon(K, 4), n1 = K.n1, G = 'macondo-swash-caps';
    // Le ciel, le soleil blanc, les dunes, la terre battue.
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#4fb7c1'], [.4, '#a5dfd6'], [.62, '#fbe7bd']])) + (nb ? '' : K.ro(856, 420, 118, '#fff3cf', 'stroke="none" opacity=".45"') + K.ro(856, 420, 76, '#fff9e6', RIEN)) + (nb ? K.ro(856, 420, 76, '#fff', K.o(3, '', '#999')) : '');
    s += A('M-40 760C120 690 260 700 420 760S760 830 1090 700V1200H-40Z', '#f0c07c') + O('M-40 760C120 690 260 700 420 760C300 750 180 800 60 900L-40 940Z', '#f8d7a0') + A('M-40 960C240 900 520 990 760 930S1000 900 1090 920V1640H-40Z', '#eab06a') + A('M-40 1070C200 1056 800 1056 1090 1072V1640H-40Z', c('dune'));
    // Le dromadaire regarde par-dessus la toile.
    const bosse = '#c98b4e', clair = '#e0ac72';
    s += F('M418 640C424 560 452 520 470 470C478 440 486 424 500 414L560 410C590 420 610 436 606 456C602 474 578 478 556 476C540 520 530 570 540 640Z', bosse) + O('M418 640C424 560 452 520 470 470C478 440 486 424 500 414C496 470 456 560 452 640Z', '#b97a40')
      + F('M492 420C484 396 500 372 528 372C552 372 566 384 580 396C612 398 640 412 642 434C644 460 616 474 588 472C552 476 500 460 492 420Z', bosse) + F('M584 398C614 398 642 412 642 434C644 460 616 474 588 472C574 454 572 418 584 398Z', clair) + F('M506 384C488 372 476 352 486 340C504 340 522 356 526 374Z', bosse) + O('M508 378C498 370 490 358 492 350C504 354 514 364 518 374Z', '#8d4f2c')
      + D('M612 414q8 -3 12 4M590 454Q612 450 632 440', 4) + F('M500 378C504 350 536 344 552 360C566 356 572 372 564 382C548 374 520 372 500 378Z', '#8d4f2c', '#dddddd') + Fv(548, 402, 13, 11, '#ffffff', '#ffffff') + K.ro(552, 404, 6.4, E, RIEN) + D('M533 391Q548 384 563 390', 5)
      + T('M500 462Q540 486 578 478', 7, c('brique')) + [[512, 474], [536, 484], [560, 485]].map(([x, y]) => Fr(x, y + 7, 7, c('safran'), '#dddddd', 3)).join('');
    // ── La toile : trois pans de laine, chacun son tissage. ──
    const pan = (id, Q, f, dessin) => { const d = 'M' + [...Q].map(q => M(P[q])).join('L') + 'Z'; return K.p(d, nb ? '#fff' : f, RIEN) + K.dans('pan' + id, `<path d="${d}"/>`, dessin); }, tr = nb ? '#c4c4c4' : null;
    const losanges = (y, f, h = 20) => K.suite(34, i => K.p(`M${i * 32 - 20} ${y}l16 ${-h}l16 ${h}l-16 ${h}z`, nb ? 'none' : f, nb ? K.o(2.2, '', tr) : RIEN)).join(''), bande = (y, h, f) => nb ? K.p(`M-40 ${y}H1090M-40 ${y + h}H1090`, 'none', K.o(2.2, '', tr)) : K.r(-40, y, 1130, h, f, 0, RIEN), zig = (y, f, e = 6) => K.p(`M-40 ${y}` + K.suite(40, () => 'l14 -16l14 16').join(''), 'none', K.o(nb ? 2.2 : e, '', tr || f));
    const tissage = (f, g, h) => bande(676, 16, f) + zig(724, g) + bande(746, 52, f) + losanges(772, h) + bande(822, 10, g) + zig(868, f) + bande(888, 52, g) + losanges(914, f) + bande(962, 12, h) + zig(1006, g) + bande(1022, 14, f);
    s += pan('g', 'ABE', c('brique'), tissage('#9d3322', '#f1b13b', '#fff4de')) + pan('m', 'BCE', c('rouille'), tissage('#c4482f', '#fff4de', '#f1b13b')) + pan('d', 'CDE', c('brique'), tissage('#9d3322', '#f1b13b', '#fff4de'));
    // Les bouts des mâts et leurs fanions.
    s += [['B', -1], ['C', 1]].map(([q, g]) => K.g(P[q][0], P[q][1], T('M0 8V-62', 9, '#9a6a3c') + F('M0 -62L46 -48L0 -32Z', c('safran'), '#ffffff', 3.4), 1, 0, g)).join('');
    // Les angles : le secteur clair, l'arc ; puis les bords de la toile, et les lanternes.
    s += ANGLES.map(([n]) => { const [a, S, b] = [...n].map(q => P[q]); let u = cap(S, a), v = cap(S, b); if ((v - u + 360) % 360 > 180) [u, v] = [v, u]; return code(K, S, u, v, { r: 62, plein: nb ? '#fff' : '#fff4de', arc: true }); }).join('');
    s += COTES.map(q => K.p(`M${M(P[q[0]])}L${M(P[q[1]])}`, 'none', K.o(9))).join('');
    s += Object.values(P).map(q => K.ro(...q, 10, nb ? '#fff' : c('safran'), K.o(4))).join('');
    const place = ([n, , d]) => { const [a, S, b] = [...n].map(q => P[q]), u = cap(S, a), v = cap(S, b), m = (((v - u + 540) % 360) - 180) / 2 + u; return vers(S, m, d); };
    s += ANGLES.map(q => { const [x, y] = place(q); return C(K.ro(x, y + 4, 48, '#ffe9a8', 'stroke="none" opacity=".35"')) + K.p(`M${n1(x - 13)} ${n1(y - 31)}h26l-6 -12h-14z`, nb ? '#fff' : c('safran'), K.o(3.4)) + K.ro(x, y - 49, 5, 'none', K.o(3.4)) + K.ro(x, y + 2, 34, '#fffdf4', K.o(4.4)) + K.t(x, y + 6, q[1], 48, { w: 800 }); }).join('');
    // Un fennec dort devant la porte ; le thé attend sur son plateau.
    s += K.g(300, 1188, F('M-78 26C-92 -22 -34 -44 10 -34C58 -34 84 -8 78 26Z', '#efc58e') + F('M-20 26C-34 0 -8 -22 18 -16L62 -8C92 -2 96 22 74 26Z', '#e2ab6c', '#e6e6e6') + F('M-104 22C-110 -8 -86 -26 -62 -24C-40 -22 -26 -4 -30 14C-34 26 -90 32 -104 22Z', '#efc58e') + F('M-92 -14L-116 -62L-66 -28ZM-54 -26L-30 -68L-30 -8Z', '#efc58e') + D('M-90 4q7 6 14 0M-62 4q7 6 14 0', 3.4) + K.ro(-72, 15, 4.6, E, RIEN) + F('M74 26C50 28 44 12 62 6L92 14Q96 26 74 26Z', '#fff4de', '#ffffff', 3.4));
    s += K.g(760, 1190, Fv(0, 24, 108, 14, c('safran'), '#ffffff') + [-74, 74].map(x => F(`M${x - 15} -12H${x + 15}L${x + 11} 24H${x - 11}Z`, '#fff4de') + F(`M${x - 13} 2H${x + 13}L${x + 11} 24H${x - 11}Z`, '#b9702f', '#dddddd', 3)).join('') + K.g(0, -2, F('M-26 8L-58 -22L-46 -28L-16 -8Z', '#cfd8dc') + T('M28 -10C62 -18 62 28 24 24', 6, '#cfd8dc') + F('M-32 28C-46 0 -26 -22 -18 -26H18C26 -22 46 0 32 28Z', '#e4eaec') + F('M-18 -26Q0 -56 18 -26Z', '#cfd8dc') + K.ro(0, -46, 5, E, RIEN)));
    // Les noms des piquets, hors de la toile.
    s += [['A', -2, 54], ['B', -50, -2], ['C', 50, -2], ['D', 2, 54], ['E', 0, 54]].map(([q, u, v]) => K.t(P[q][0] + u, P[q][1] + v, q, 58, { w: 800, f: nb ? '#111' : E, halo: nb ? '#fff' : '#fff4de', he: 10 })).join('');
    // La solution : la bonne lanterne de chaque nom.
    s += K.corr(NOMS.map((n, i) => { const q = ANGLES.find(z => z[1] === lanterne(n)), [x, y] = place(q); return K.ro(x, y + 2, 41, 'none', K.o(7, '', K.ROUGE)); }).join(''));
    // Le titre, le numéro en médaille, la difficulté en trois théières.
    s += K.t(92, 112, 'Sous la tente', 112, { F: G, a: 'start', f: nb ? '#111' : c('creme'), halo: nb ? '' : E, he: 14 });
    s += Fr(924, 106, 54, c('safran')) + K.ro(924, 106, 42, nb ? '#fff' : c('creme'), K.o(3)) + K.t(924, 111, K.n, 46, { w: 800 });
    const theiere = (p) => { const f = p ? c('brique') : '#fff4de', g = p ? '#111111' : '#ffffff'; return T('M14 -6C32 -10 32 14 12 14', 4, f, g, 2.6) + F('M-13 4L-28 -10L-22 -14L-8 -4Z', f, g, 3) + F('M-16 18C-24 2 -14 -10 -9 -12H9C14 -10 24 2 16 18Z', f, g, 3) + F('M-9 -12Q0 -28 9 -12Z', f, g, 3) + K.ro(0, -22, 3, E, RIEN); };
    s += signes(K, 716, 112, 58, theiere) + `<g class="texte">${K.txt(66, 178, 918, 160, K.P.consigne, { z: 43, w: 700, lh: 1.16, v: 'center' })}</g>`;
    // Les cases : six petits tapis accrochés, l'étiquette au-dessus.
    s += K.p('M-40 1246Q525 1262 1090 1246', 'none', K.o(4));
    const tapis = (x, y, k, i) => F(`M${x - 12} ${y - 82}H${x + k + 12}V${y + k + 12}H${x - 12}Z`, c('creme')) + K.r(x - 12, y - 6, k + 24, k + 18, nb ? '#fff' : c('brique'), 0, K.o(4)) + K.suite(8, i => K.p(`M${n1(x - 5 + i * (k + 10) / 7)} ${y + k + 12}v13`, 'none', K.o(4))).join('') + K.r(x, y, k, k, '#fff', 4, K.o(4)) + K.p(`M${x + 14} ${y - 82}v-14M${x + k - 14} ${y - 82}v-14`, 'none', K.o(5)) + nomAngle(K, x + k / 2, y - 34, NOMS[i], 42, { l: 84 });
    return s + K.cases(1346, { cote: 104, jeu: 40, z: 78, marque: 36, dessin: tapis }) + K.pied({ z: 20, w: 700 }); },
  etapes: ['La lettre du milieu donne le sommet, les deux autres donnent les côtés. L’angle BEC a son sommet en E et s’ouvre vers B et C : lanterne M.', 'EAB : sommet A, lanterne I. CBE : sommet B, vers C et E, lanterne R. DCE : sommet C, vers D et E, lanterne A. AEB : lanterne G. BCE : lanterne E.', 'BEC et BCE ont les mêmes lettres, pas le même angle. Dans le désert, gare au MIRAGE !'] };

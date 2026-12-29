// LE COLLIER DU VIKING — six triangles attachés par la pointe. À chaque attache, les deux angles sont opposés par le sommet : l'angle trouvé entre tel quel dans le triangle suivant. Un seul angle au départ : 50°.
// Les pièges : 110 (oublier un angle), 120 (additionner sans soustraire), 150 (oublier de partager en deux dans l'isocèle), 70 et 140 (prendre 40° pour l'angle du sommet principal), 80.
// Unicité : le collier est tracé à ses vraies mesures (points trouvés par un petit programme, qui écarte les triangles d'au moins 3 cm sur la page) ; verifier() relit chaque donnée et chaque code sur le dessin, refait la chaîne par le calcul, puis compare aux angles tracés. Somme des six mesures : 340, écrite sur la page.
import { M, RIEN, angle, casesA, crayon, dansAngle, dist, doux, egal, mesure, seul, signes, trace } from '../outils-6-16.mjs';
const DX = 99, DY = 354, PIERRES = [[[188.34, -26.72], [104.9, 190.84], [-14.69, 43.26]], [[104.9, 190.84], [285.39, 413.6], [53.56, 324.69]], [[285.39, 413.6], [514.83, 501.6], [440.1, 604.53]], [[514.83, 501.6], [646.94, 319.67], [663.72, 558.7]], [[646.94, 319.67], [750.78, 176.66], [627.97, 49.56]], [[750.78, 176.66], [863.58, 21.31], [858.99, 288.65]]].map(T => T.map(([x, y]) => [x + DX, y + DY]));
// Ce qu'on sait de chaque pierre : l'angle du troisième sommet (F), ou le rang du sommet principal (0 : l'entrée, 1 : la sortie).
const SAIT = [{ f: 70 }, { f: 90 }, { iso: 0 }, { f: 65 }, { iso: 1 }, { f: 45 }], DEPART = 50;
const TABLE = [[30, 'R'], [35, 'T'], [40, 'E'], [60, 'A'], [70, 'O'], [75, 'G'], [80, 'S'], [100, 'N'], [110, 'I'], [120, 'C'], [140, 'L'], [150, 'P']];
const chaine = () => { let e = DEPART; return SAIT.map(k => e = k.f ? 180 - e - k.f : k.iso === 0 ? (180 - e) / 2 : 180 - 2 * e); };
export default { nom: 'Le collier du Viking', reponse: 'ARGENT', dur: 3, maths: ['angles d’un triangle et angles opposés par le sommet, en chaîne'], mecanisme: 'six triangles, l’un nourrit l’autre', monde: 'un orfèvre viking à la barbe tressée, qui montre son plus beau collier', source: '6e, chapitre 16',
  police: 'overpass', polices: ['metamorphous'], C: { encre: '#14232e', nuit: '#1f4152', fonce: '#173341', creme: '#f8f1df', or: '#e6b041', rouge: '#b8392c', roux: '#d9682a', roux2: '#b04f1b', peau: '#f2c4a0', fer: '#a9bac2', fourrure: '#c9b79c', glace: '#e3f3f6', corr: '#c8102e' }, NB: { nuit: '#ffffff', fonce: '#ffffff', creme: '#ffffff', or: '#ffffff', rouge: '#ffffff', roux: '#ffffff', roux2: '#aaaaaa', peau: '#ffffff', fer: '#ffffff', fourrure: '#ffffff', glace: '#ffffff' },
  consigne: 'Là où deux triangles se touchent, les angles sont opposés par le sommet, donc égaux. Pars du triangle en haut à gauche : calcule l’angle 1, puis 2… jusqu’à 6. Écris les six mesures, puis leurs lettres.', pouce: 'L’angle trouvé passe de l’autre côté de la pointe, sans changer. Puis : 180° en tout.',
  verifier: () => { const V = chaine(), ok = (a, b, q) => { if (Math.abs(a - b) > .05) throw new Error(`${q} : ${a.toFixed(2)} dessiné, ${b} écrit`); }; let e = DEPART; PIERRES.forEach(([E, X, F], i) => { ok(mesure(X, E, F), e, 'entrée ' + (i + 1)); ok(mesure(E, X, F), V[i], 'sortie ' + (i + 1)); if (SAIT[i].f) ok(mesure(E, F, X), SAIT[i].f, 'donnée ' + (i + 1)); else { const s = [E, X][SAIT[i].iso], o = [X, E][SAIT[i].iso]; if (Math.abs(dist(s, o) - dist(s, F)) > .05) throw new Error('isocèle ' + (i + 1)); } if (i && dist(E, PIERRES[i - 1][1]) > .01) throw new Error('collier cassé'); e = V[i]; }); if (V.reduce((a, b) => a + b) !== 340) throw new Error('le contrôle est faux'); return V.map(v => seul(TABLE, t => t[0] === v, 'mesure ' + v)[1]).join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, n1 = K.n1, G = 'metamorphous', { A, F, Fr, Fv, Fq, T, D, O, C } = crayon(K, 4), V = chaine(), sol = K.corr('oui');
    // L'atelier : un mur bleu de fjord, un entrelacs d'or qui court en haut.
    let s = K.fond(c('nuit')) + C(K.ro(518, 560, 470, '#2b5669', `${RIEN} opacity=".8"`) + K.ro(518, 560, 330, '#356678', `${RIEN} opacity=".8"`));
    const tresse = (y, f) => K.p(K.suite(20, i => `M${i * 60 - 50} ${y}c15 -20 45 -20 60 0`).join('') + K.suite(20, i => `M${i * 60 - 50} ${y}c15 20 45 20 60 0`).join('') + K.suite(20, i => `M${i * 60 - 20} ${y - 15}l0 .1`).join(''), 'none', K.o(6, '', f));
    s += C(tresse(24, '#e6b041'));
    s += K.t(66, 96, 'Le collier du Viking', 58, { F: G, a: 'start', f: nb ? '#111' : c('or') });
    s += K.consigne(66, 153, 918, 166, { z: 34, w: 500, lh: 1.16, f: nb ? '#111' : c('creme') });
    // Le bouclier au numéro ; trois petites voiles pour la difficulté.
    s += Fr(926, 92, 54, c('rouge')) + K.p('M926 50V134M884 92H968', 'none', K.o(18, '', nb ? '#ddd' : c('creme'))) + K.ro(926, 92, 54, 'none', K.o(5)) + Fr(926, 92, 33, c('or')) + K.t(926, 94, K.n, 34, { F: G });
    s += signes(K, 722, 96, 46, (p) => K.p('M0 -24V12', 'none', K.o(4, '', nb ? '#111' : c('creme'))) + F('M-15 -20H15C19 -10 19 -4 15 4H-15C-11 -4 -11 -10 -15 -20Z', p ? c('rouge') : c('creme'), p ? '#111111' : '#ffffff', 3) + F('M-20 10Q0 20 20 10Q18 24 8 25H-8Q-18 24 -20 10Z', c('or'), '#ffffff', 3));
    s += viking();
    // ── Le collier. ──
    const [P0] = PIERRES, fin = PIERRES[5][1]; s += K.p(`M${M(P0[2])}L58 396M${M(fin)}L998 344`, 'none', K.o(9)) + K.p(`M${M(P0[2])}L58 396M${M(fin)}L998 344`, 'none', K.o(4, '', c('or')));
    s += PIERRES.map((T3, i) => pierre(T3, i)).join('') + PIERRES.slice(1).map(([p]) => K.ro(...p, 9, c('or'), K.o(3.4))).join('');
    // ── La baguette de l'orfèvre : une mesure, une lettre. ──
    s += A('M-40 1092H1090V1640H-40Z', c('fonce')) + C(K.p('M-40 1092H1090', 'none', K.o(5)));
    const w = 918 / 12; s += F(doux([[56, 982], [994, 982], [994, 1078], [56, 1078]], 12), c('or'), '#ffffff', 5) + TABLE.map(([m, l], i) => { const x = 66 + i * w, x1 = x + w / 2; return K.r(x, 991, w, 78, nb ? '#fff' : i % 2 ? '#fffaf0' : c('creme'), 0, K.o(3.4)) + K.t(x1 + 3, 1012, m + '°', 31, { w: 700 }) + K.t(x1, 1047, l, 38, { w: 800 }) + (V.includes(m) ? K.corr(K.ro(x1, 1046, 24, 'none', K.o(6, '', K.ROUGE))) : ''); }).join('');
    // Le brouillon, le contrôle, les deux rangs de cases.
    s += F(doux([[66, 1114], [420, 1114], [420, 1476], [66, 1476]], 14), c('creme'), '#ffffff', 4.4) + K.t(90, 1142, 'brouillon', 30, { w: 500, a: 'start', f: nb ? '#555' : '#7a6a52' });
    const xs = [0, 1, 2, 3, 4, 5].map(i => 452 + i * 91);
    s += xs.map((x, i) => rond(x + 38, 1137, i + 1) + F(doux([[x, 1166], [x + 77, 1166], [x + 77, 1234], [x, 1234]], 8), '#ffffff', '#ffffff', 4) + (sol ? K.t(x + 40, 1202, V[i] + '°', V[i] > 99 ? 29 : 34, { w: 700, f: K.ROUGE }) : K.t(x + 65, 1190, '°', 34, { w: 600, f: nb ? '#777' : '#53636c' }))).join('');
    s += casesA(K, xs.map(x => [x, 1246]), { cote: 77, rx: 8, e: 5, z: 58 });
    s += F(doux([[452, 1350], [984, 1350], [984, 1464], [452, 1464]], 12), c('or'), '#ffffff', 4.4) + K.txt(470, 1352, 496, 110, 'Pour vérifier : les six mesures font 340° en tout.', { z: 34, w: 700, a: 'center', v: 'center', lh: 1.15 });
    return s + K.pied({ z: 21, w: 500, f: nb ? '#111' : c('creme') });
    function rond(x, y, n) { return K.ro(x, y, 21, c('or'), K.o(3.6)) + K.t(x, y + 1, n, 32, { w: 800 }); }
    /** Une pierre : le triangle, ses données, l'angle numéroté. */
    function pierre([P, X, Q], i) { const k = SAIT[i], T0 = [P, X, Q]; let g = C(K.p(trace(T0.map(([x, y]) => [x + 5, y + 8])), '#0c1c26', `${RIEN} opacity=".4"`)) + K.p(trace(T0), nb ? '#fff' : ['#e3f3f6', '#fbe9c0'][i % 2], K.o(7, '', nb ? '#111' : c('or'))) + K.p(trace(T0), 'none', K.o(3.4));
      const m = [(P[0] + X[0] + Q[0]) / 3, (P[1] + X[1] + Q[1]) / 3];
      const mes = (a, x, b, t, r, z = 32) => { const p = dansAngle(a, x, b, z * t.length * .5, z * .72, 8, r + 5); return angle(K, a, x, b, { r, e: 4 }) + K.t(p[0] + 2, p[1] + 1, t, z, { w: 700 }); };
      if (i === 0) g += mes(X, P, Q, '50°', 40);
      if (k.f === 90) g += angle(K, P, Q, X, { droit: true, r: 44, e: 4.4 }); else if (k.f) g += mes(P, Q, X, k.f + '°', 40);
      if (k.iso !== undefined) { const S = [P, X][k.iso], O2 = [X, P][k.iso]; g += egal(K, S, O2, i === 2 ? 1 : 2, { e: 5, h: 13 }) + egal(K, S, Q, i === 2 ? 1 : 2, { e: 5, h: 13 }); }
      const p = dansAngle(P, X, Q, 38, 38, 6, 34); g += angle(K, P, X, Q, { r: 34, e: 4, plein: nb ? '#ddd' : '#f3b8a8' }) + rond(p[0], p[1], i + 1);
      return g; }
    /** L'orfèvre : le casque rond (sans cornes, c'est plus vrai), la barbe tressée, les bras levés pour montrer son collier. */
    function viking() { let g = ''; const R0 = c('rouge');
      const bras = (d) => T(d, 78, R0, '#ffffff', 5);
      g += bras('M300 830C150 880 14 800 20 650C24 570 32 520 44 462') + bras('M740 830C900 890 1040 800 1030 640C1026 540 1012 470 1002 420');
      g += C(K.p('M30 552L78 562M1040 520L988 530', 'none', K.o(12, '', c('or'))));
      g += K.g(-20, 0, F('M34 440C22 408 38 376 70 372C98 370 112 392 106 416C102 440 92 456 88 464Z', c('peau'), '#ffffff', 5) + K.p('M62 374C58 392 60 402 70 410M82 374C80 390 84 398 92 402', 'none', K.o(3.6))) + F('M1024 404C1034 370 1016 340 988 338C964 338 954 356 962 380C966 400 976 416 980 424Z', c('peau'), '#ffffff', 5) + K.p('M996 340C1000 356 998 366 990 374M978 342C980 354 978 362 972 368', 'none', K.o(3.6));
      // La tunique, la fourrure sur les épaules.
      g += F('M236 980C236 860 300 790 400 760H640C742 790 800 860 800 980Z', R0, '#ffffff', 5) + F('M226 852C262 770 340 736 420 716H616C700 736 776 770 812 852L778 846L782 880L744 860L738 898L700 866L684 902L652 862L630 890L604 852H432L406 890L384 862L352 902L336 866L298 898L292 860L254 880L258 846Z', c('fourrure'), '#ffffff', 5);
      // La tête, le casque, la barbe.
      g += F('M392 520C388 440 440 392 518 392C596 392 648 440 644 520C644 600 610 660 518 660C426 660 392 600 392 520Z', c('peau'), '#ffffff', 5);
      g += F('M392 566C410 588 440 574 462 590C486 604 500 596 518 598C536 596 550 604 574 590C596 574 626 588 644 566C654 640 628 706 590 742C572 776 562 812 546 836H490C474 812 464 776 446 742C408 706 382 640 392 566Z', c('roux'), '#ffffff', 5) + K.p('M420 620C430 670 450 700 470 726M616 620C606 670 586 700 566 726M452 630C462 670 480 700 492 720M584 630C574 670 556 700 544 720', 'none', K.o(4, '', c('roux2')));
      g += F('M488 752C500 740 536 740 548 752V772C536 780 500 780 488 772Z', c('or'), '#ffffff', 4);
      g += F('M462 604C480 586 506 590 518 602C530 590 556 586 574 604C584 616 600 618 612 606C606 636 566 642 546 630C534 622 502 622 490 630C470 642 430 636 424 606C436 618 452 616 462 604Z', c('roux2'), '#dddddd', 4) + K.p('M498 636Q518 650 538 636', 'none', K.o(4.4));
      g += K.ro(476, 536, 15, '#ffffff', K.o(4)) + K.ro(560, 536, 15, '#ffffff', K.o(4)) + K.ro(472, 540, 7.4, E, RIEN) + K.ro(556, 540, 7.4, E, RIEN) + K.p('M452 512Q472 498 494 512M542 512Q564 498 584 512', 'none', K.o(9, '', nb ? '#111' : c('roux2')));
      g += F('M378 500C376 410 430 356 518 352C606 356 660 410 658 500Q518 460 378 500Z', c('fer'), '#ffffff', 5) + F('M372 508C420 478 616 478 664 508V478C616 446 420 446 372 478Z', c('or'), '#ffffff', 4.4) + F('M504 356H532V452H504Z', c('or'), '#ffffff', 4) + F('M500 462H536L532 566Q518 580 504 566Z', c('fer'), '#ffffff', 4.4) + [398, 440, 596, 638].map((x, i) => K.ro(x, i % 3 ? 474 : 482, 6, nb ? '#111' : '#14232e', RIEN)).join('') + Fr(518, 350, 12, c('or'), '#ffffff', 4);
      return g; } },
  etapes: ['1 : 180 − 50 − 70 = 60, A. 2 : 60° de l’autre côté, un angle droit, donc 180 − 60 − 90 = 30, R. 3 : isocèle, 30° au sommet principal, (180 − 30) : 2 = 75, G.', '4 : 180 − 75 − 65 = 40, E. 5 : isocèle, 40° à la base, 180 − 2 × 40 = 100, N. 6 : 180 − 100 − 45 = 35, T.', 'Contrôle : 60 + 30 + 75 + 40 + 100 + 35 = 340. Le métal préféré du Viking : l’ARGENT.'] };

// LES CHAMPS CARRÉS — six étapes de vol, douze champs, tous carrés. Le plan de vol donne le côté : on cherche l'aire (11 × 11). Il donne l'aire : on cherche le côté (49 = 7 × 7). On relie les étapes à la règle, on lit les lettres.
// Les pièges sont des champs : le double du côté (22 m², 12 m², 20 m², 14 m), la moitié ou le quart de l'aire (32 m, 36 m), et l'unité : 36 m n'est pas 36 m², 12 m n'est pas 12 m².
// Unicité : verifier() passe du côté à l'aire et de l'aire au côté, et exige un seul champ qui porte cette mesure AVEC cette unité ; il vérifie aussi que chaque étape a son piège.
import { RIEN, boules, carre, crayon, doux, exH, n1, suite } from '../outils-5-06.mjs';
// Le plan de vol : c = côté en m, a = aire en m².
const VOL = [['c', 11], ['a', 49], ['c', 6], ['a', 64], ['c', 10], ['a', 144]];
// La carte, rangée par rangée : ce que porte le champ, et sa lettre. Placés pour que chaque trait de l'élève passe à plus de 75 unités de toute autre lettre.
const CARTE = [[['c', 8, 'G'], ['a', 36, 'N'], ['c', 7, 'A'], ['a', 22, 'B']], [['a', 100, 'A'], ['a', 121, 'H'], ['c', 32, 'U'], ['c', 14, 'O']], [['c', 12, 'R'], ['a', 20, 'E'], ['a', 12, 'S'], ['c', 36, 'T']]];
const CH = CARTE.flatMap((r, j) => r.map(([q, v, l], i) => ({ q, v, l, d: (i + 2 * j) % 4, x: 180 + i * 230, y: 670 + j * 232, i, j }))), dit = (q, v) => q === 'c' ? `${v} m` : `${v} m^2`;
const but = ([q, v]) => { const [Q, V] = q === 'c' ? ['a', v * v] : ['c', Math.sqrt(v)]; if (!Number.isInteger(V)) throw new Error('racine laide : ' + v); const L = CH.filter(h => h.q === Q && h.v === V); if (L.length !== 1) throw new Error(`${V} : ${L.length} champs`); return L[0]; };
export default { nom: 'Les champs carrés', reponse: 'HANGAR', dur: 2, maths: ['carré d’un nombre : du côté à l’aire, et retour'], mecanisme: 'côté ou aire : relier les étapes', monde: 'des champs d’hiver sous l’avion d’un mulot, banderole au vent', source: '5e, chapitre 6',
  police: 'nunito', polices: ['oleo-script'], C: { encre: '#2a2848', ciel: '#cfe0f4', neige: '#ffffff', gel: '#e3e9fa', ombre: '#c5cde8', labour: '#c49a7c', ble: '#bcd0a2', chaume: '#f0cd85', lavande: '#d6d3f0', haie: '#6c8a70', rouge: '#dc4632', creme: '#fff6e0', brun: '#a07458', corr: '#d3123f' },
  NB: { ciel: '#ffffff', gel: '#ffffff', ombre: '#e8e8e8', labour: '#ffffff', ble: '#ffffff', chaume: '#ffffff', lavande: '#ffffff', haie: '#8a8a8a', rouge: '#ffffff', creme: '#ffffff', brun: '#cfcfcf' },
  consigne: 'Relie dans l’ordre les six champs carrés du plan de vol : il donne le côté ou l’aire, la carte donne l’autre. Écris les lettres.', pouce: 'Côté 11 m : combien de carrés de 1 m sur 1 m ? Et 49, c’est quel nombre fois lui-même ?',
  verifier: () => { const P = VOL.map(but); VOL.forEach(([q, v], i) => { const F = q === 'c' ? [['a', 2 * v], ['a', 4 * v]] : [['c', v / 2], ['c', v / 4], ['c', 2 * Math.sqrt(v)]]; const S = F.filter(([Q, V]) => CH.some(h => h.q === Q && h.v === V)); if (!S.length) throw new Error('étape sans piège : ' + (i + 1)); if (S.some(([Q, V]) => CH.find(h => h.q === Q && h.v === V).l === P[i].l)) throw new Error('un piège donne la bonne lettre'); }); if (CH.some(h => h.q === 'a' && carre(h.v) && !P.includes(h))) throw new Error('un champ carré de trop'); return P.map(h => h.l).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, { A, F, Fr, Fv, Fq, T, D, O, oeil } = crayon(K, 4), G = 'oleo-script', alea = K.alea(54), m2 = (s) => s.replace('^2', '²');
    // ── Le ciel d'hiver, un soleil pâle, les collines. ──
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#a9c8ec'], [.13, '#cfe0f4'], [.25, '#ffeedd'], [1, '#ffeedd']]));
    s += O([[120, 220, 1], [520, 30, .8], [980, 330, .9]].map(([x, y, k]) => K.g(x, y, `<g opacity=".6">${K.p(boules([[-70, 0, 26], [-30, -14, 36], [20, -10, 32], [64, 4, 24]]), '#ffffff', RIEN)}${K.r(-92, -2, 176, 28, '#ffffff', 14, RIEN)}</g>`, k)).join(''));
    s += F('M-40 412C120 380 260 392 380 402S640 352 780 376S980 372 1090 340V620H-40Z', '#dfe5f6', '#fff', 3) + F('M-40 450C140 398 330 424 480 436S800 396 1090 428V700H-40Z', '#eef1fb', '#fff', 3);
    s += O([[40, 398], [70, 390], [98, 384], [980, 380], [1012, 372]].map(([x, y]) => K.p(`M${x} ${y + 26}l-13 0l13 -44l13 44z`, '#7f93b8', RIEN)).join(''));
    s += K.r(-40, 540, 1130, 1100, nb ? '#fff' : '#f4f6fd', 0, RIEN);
    // Les chemins de neige entre les champs.
    s += O(K.p(`M-40 780C200 772 420 790 640 778S900 772 1090 784M-40 1012C240 1020 480 1000 700 1014S960 1006 1090 1016M294 540C300 760 288 980 294 1236M526 540C520 800 532 1040 526 1236M756 540C762 780 748 1010 756 1236`, 'none', K.o(16, '', '#d9e0f3')) + K.p(`M-40 780C200 772 420 790 640 778S900 772 1090 784M-40 1012C240 1020 480 1000 700 1014S960 1006 1090 1016M294 540C300 760 288 980 294 1236M526 540C520 800 532 1040 526 1236M756 540C762 780 748 1010 756 1236`, 'none', K.o(2.4, 'stroke-dasharray="14 12"', '#b3bfe0')));
    // ── Les douze champs. ──
    const H = 101, motif = (d, g) => { const q = K.alea(g), gr = nb ? '#c4c4c4' : null;
      if (d === 0) return suite(13, i => K.li(-H + 8 + i * 15.6, -H, -H + 8 + i * 15.6, H, 5).replace(E, gr || '#e9d3c2')).join('');
      if (d === 1) return D(suite(9, i => { const t = i / 8, x = -84 + 168 * t, y = 60 * Math.sin(t * 5) - 26 * (1 - 2 * t); return `M${n1(x)} ${n1(y)}l1 7M${n1(x + 9)} ${n1(y - 2)}l1 7M${n1(x + 3)} ${n1(y + 14)}l.1 .1M${n1(x + 11)} ${n1(y + 15)}l.1 .1`; }).join(''), 5, '#9aa6cc', '#b5b5b5');
      if (d === 2) return D(suite(9, j => suite(8, i => `M${n1(-88 + i * 24 + (j % 2) * 10)} ${n1(-88 + j * 22)}l6 -9M${n1(-86 + i * 24 + (j % 2) * 10)} ${n1(-88 + j * 22)}l8 -4`).join('')).join(''), 3, '#7f9d64', '#c4c4c4');
      return D(suite(46, () => `M${n1(q(-92, 92))} ${n1(q(-92, 92))}l3 -9`).join(''), 4, '#cf9f45', '#c4c4c4'); }, TON = ['labour', 'gel', 'ble', 'chaume'];
    s += CH.map((h, k) => { const a = [-1.4, 1, -.6, 1.5, .8, -1.2, 1.3, -.9, 1.1, -1.5, .7, -.8][k], B = `M${-H} ${-H}H${H}V${H}H${-H}Z`; let t = O(K.r(-H + 7, -H + 9, 2 * H, 2 * H, '#7f8cbb', 4, 'stroke="none" opacity=".35"')) + K.dans('ch' + k, `<path d="${B}"/>`, K.p(B, c(TON[h.d]), RIEN) + motif(h.d, k + 3));
      t += nb ? K.p(B, 'none', K.o(12)) + K.p(B, 'none', K.o(6, '', '#ffffff')) + K.p(B, 'none', K.o(6, 'stroke-dasharray="3 12"')) : K.p(B, 'none', K.o(20)) + K.p(B, 'none', K.o(13, '', c('haie'))) + K.p(B, 'none', K.o(13, 'stroke-dasharray="0 18"', '#88a886')) + K.g(-2, -3.5, K.p(B, 'none', K.o(6, 'stroke-dasharray="16 15 5 19"', '#ffffff')));
      const ly = h.q === 'c' ? -18 : -30; t += Fr(0, ly, 39, '#ffffff', '#fff', 3.6) + K.t(0, ly + 2, h.l, 54, { w: 800 });
      t += h.q === 'a' ? K.r(-78, 24, 156, 54, '#ffffff', 27, K.o(3.4)) + K.t(0, 52, m2(dit(h.q, h.v)), 42, { w: 800 })
        : K.p(`M${-H + 12} 58H${H - 12}M${-H + 26} 46L${-H + 11} 58L${-H + 26} 70M${H - 26} 46L${H - 11} 58L${H - 26} 70`, 'none', K.o(12, '', '#ffffff')) + K.p(`M${-H + 12} 58H${H - 12}M${-H + 26} 46L${-H + 11} 58L${-H + 26} 70M${H - 26} 46L${H - 11} 58L${H - 26} 70`, 'none', K.o(5)) + K.r(h.v > 9 ? -58 : -44, 32, h.v > 9 ? 116 : 88, 52, '#ffffff', 10, RIEN) + K.t(0, 59, m2(dit(h.q, h.v)), 42, { w: 800 });
      return K.g(h.x, h.y, t, 1, a); }).join('');
    { const P = VOL.map(but), pt = P.map(h => [h.x, h.y + (h.q === 'c' ? -18 : -30)]); s += K.corr(suite(5, i => { const [a, b] = [pt[i], pt[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l * 44, (b[1] - a[1]) / l * 44]; return K.p(`M${n1(a[0] + u[0])} ${n1(a[1] + u[1])}L${n1(b[0] - u[0])} ${n1(b[1] - u[1])}`, 'none', K.o(9, '', nb ? '#555' : K.ROUGE)); }).join('') + pt.map(([x, y]) => K.entoure(x, y, 44, 8)).join('')); }
    // L'ombre du petit avion, sur la neige.
    const sapin = (x, y, k) => K.g(x, y, Fq(-6, -8, 12, 20, c('brun'), 2) + F('M0 -92L34 -46H18L44 -4H-44L-18 -46H-34Z', '#6c8a9f', '#fff') + F('M0 -92L22 -62Q8 -54 0 -62Q-10 -54 -22 -62Z', '#ffffff', '#fff', 3), k);
    s += sapin(92, 1318, .86) + sapin(154, 1328, .6) + sapin(964, 1322, .8);
    // Un bonhomme de neige regarde passer l'avion.
    s += K.g(872, 1322, Fr(0, -16, 27, '#ffffff') + Fr(0, -56, 19, '#ffffff') + F('M-20 -68H20V-74H13V-94H-13V-74H-20Z', '#3a3866', '#777', 3) + K.ro(-7, -60, 3, E, RIEN) + K.ro(5, -60, 3, E, RIEN) + F('M-2 -54L-22 -58L-2 -48Z', '#ff9a3c', '#fff', 2.6) + D('M24 -26L46 -48M40 -42l10 2M-24 -26L-44 -40', 4, c('brun')) + D('M-15 -40Q0 -32 15 -40', 7, c('rouge')), .9);
    s += K.t(500, 1276, 'La carte n’est pas à l’échelle.', 36, { w: 700 });
    // ── La banderole et l'avion du mulot. ──
    s += D('M664 92L792 116M664 150L792 126', 3.4, E) + F('M66 62C170 34 270 88 380 66S570 52 664 82C650 100 652 132 664 158C560 128 470 150 380 152S170 128 66 152C84 126 82 88 66 62Z', c('creme'), '#fff', 4) + K.t(364, 111, 'Les champs carrés', 72, { F: G, w: 700, f: nb ? '#111' : c('rouge') });
    s += K.g(886, 126, D('M-18 16L-4 -112M50 16L70 -112', 5, E) + F('M-16 -122H88Q98 -114 88 -106H-16Q-26 -114 -16 -122Z', c('creme'), '#fff') + F('M-122 -14L-142 -52L-112 -56L-84 -18Z', c('rouge')) + F('M30 34L16 74M46 34L60 74', 'none') + Fr(18, 78, 15, E, '#555') + Fr(18, 78, 5, '#fff') + Fr(62, 78, 15, E, '#555') + Fr(62, 78, 5, '#fff')
      + F('M-128 -10C-90 -26 -40 -30 20 -30C62 -30 92 -16 92 4C92 26 60 38 20 36C-30 34 -90 12 -128 -2Z', c('rouge')) + D('M-104 0C-60 10 0 14 84 12', 6, '#ffd9a8', '#111') + F('M92 -10Q108 -8 110 4Q108 16 92 18Z', c('creme'))
      // le mulot : ses oreilles, ses lunettes, son écharpe
      + F('M-26 -40C-60 -34 -84 -58 -120 -46C-104 -40 -112 -30 -122 -22C-88 -16 -58 -14 -24 -24Z', '#ffcf4a', '#fff', 3.4) + F('M-34 -26C-36 -60 -18 -84 10 -84C34 -84 58 -58 60 -46C52 -36 30 -30 26 -26Z', c('brun'), '#d6d6d6') + Fr(-22, -84, 19, c('brun'), '#d6d6d6') + Fr(-22, -84, 10, '#f3b9a8', '#fff', 2.6) + F('M-14 -80Q6 -96 30 -78', 'none') + Fr(22, -62, 16, '#ffffff', '#fff', 4.5) + K.ro(27, -61, 7, E, RIEN) + K.ro(60, -47, 6, E, RIEN) + D('M8 -64L-30 -58', 6, E) + D('M30 -40Q42 -34 50 -40M46 -50l22 -8M48 -46l24 2', 3, E)
      + F('M-36 -28Q-4 -38 34 -28L32 -20H-34Z', '#ffd9a8', '#fff', 3)
      // les ailes et leurs mâts
      + F('M-34 10H52Q62 18 52 26H-34Q-44 18 -34 10Z', c('creme'), '#fff')
      + K.ov(114, 4, 9, 66, nb ? '#fff' : '#ffffff', K.o(3, 'opacity=".75"')) + Fr(114, 4, 8, c('rouge'), '#111'), .74);
    // ── La consigne, dans le ciel. ──
    s += K.consigne(70, 188, 912, 152, { z: 42, lh: 1.14, w: 700 });
    // ── Le plan de vol. ──
    s += F('M664 392L676 344Q678 336 686 336H962Q970 336 972 344L984 392Z', c('rouge'), '#fff') + K.t(824, 364, 'Plan de vol', 40, { w: 800, f: nb ? '#111' : '#fff' }) + O(K.r(73, 393, 918, 146, '#5b648f', 14, 'stroke="none" opacity=".3"')) + Fq(66, 384, 918, 146, c('creme'), 12) + VOL.map(([q, v], i) => { const x = [84, 380, 688][i % 3], y = 421 + (i / 3 | 0) * 72; return Fr(x + 22, y, 27, c('rouge'), '#111', 3.4) + K.t(x + 22, y + 2, i + 1, 40, { w: 900, f: '#fff' }) + K.t(x + 58, y + 2, `${q === 'c' ? 'côté' : 'aire'} ${m2(dit(q, v))}`, 40, { w: 800, a: 'start' }); }).join('') + D('M368 400V514M675 400V514M86 457H964', 2.6, '#d8c49a', '#bbb');
    // ── Les cases, le numéro et trois flocons. ──
    s += O(K.r(-40, 1500, 1130, 120, '#e3e9f8', 0, RIEN));
    s += Fr(112, 1398, 46, c('rouge'), '#fff') + K.t(112, 1401, K.n, 54, { F: G, w: 700, f: nb ? '#111' : '#fff' });
    s += K.points(908, 1398, { signe: (x, y, p) => '' }) + suite(3, i => { const x = 938, y = 1352 + i * 46, p = i < K.dur; return K.p(suite(3, k => { const t = k * Math.PI / 3 + Math.PI / 6; return `M${n1(x - 17 * Math.cos(t))} ${n1(y - 17 * Math.sin(t))}L${n1(x + 17 * Math.cos(t))} ${n1(y + 17 * Math.sin(t))}`; }).join(''), 'none', K.o(p ? 7 : 3, '', p ? (nb ? '#111' : c('rouge')) : nb ? '#aaa' : '#a7b2d6')); }).join('');
    return s + K.cases(1344, { cote: 104, jeu: 16, x: 525, z: 80, marque: 0, dessin: (x, y, k) => O(K.r(x + 5, y + 8, k, k, '#7f8cbb', 10, 'stroke="none" opacity=".4"')) + K.r(x, y, k, k, '#fff', 8, K.o(4.4)) }) + K.pied({ z: 19, w: 700 }); },
  etapes: [exH('Du côté à l’aire, on multiplie le côté par lui-même : 11^2 = 121 ; 6^2 = 36 ; 10^2 = 100.'), 'De l’aire au côté, on fait le chemin inverse : 49 = 7 × 7, donc 7 m ; 64 = 8 × 8, donc 8 m ; 144 = 12 × 12, donc 12 m.', 'On relie 121 m², 7 m, 36 m², 8 m, 100 m², 12 m. Attention au champ marqué 36 m : c’est un côté.', 'L’avion rentre au HANGAR.'] };

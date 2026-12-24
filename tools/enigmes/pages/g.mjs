import { ABC, ENC, alphabet, ampoule, cable, cadeau, cadenas, ciel, colline, degrade, etoile, etoiles, fil, fleche, flocons, flou, frac, g, halo, hasard, ico, large, li, ligne, lune, maison, melange, n1, nb, note, nuage, ov, p, papierPeint, para, parquet, pince, plaque, poli, poly, rad, rang, ro, rogne, rouge, rr, sapin, signe, soleil, suite, t, vide } from '../outils.mjs';

// ─── 15. LA RUE EN FÊTE ─────────────────────────────────────────────────────
// [largeur de la rue, hauteur du crochet de gauche, hauteur du crochet de droite], en mètres
const RUE = [[12, 9, 4], [8, 4, 19], [8, 19, 13], [12, 13, 4], [6, 4, 12], [24, 12, 19]];
const PLAQUES = [['P', 7], ['I', 10], ['O', 12], ['M', 13], ['S', 14], ['R', 15], ['A', 17], ['N', 20], ['T', 23], ['E', 25], ['L', 31]];
const P15 = {
    n: 15, titre: 'La rue en fête', type: 'guirlande', niveau: 4, maths: ['théorème de Pythagore'], teinte: '#8c3b12', reponse: 'MAIRIE', libelle: 'Où mènent les guirlandes ?',
    histoire: 'Six guirlandes bien tendues relient les façades de la rue. Les ouvriers ont écrit la hauteur de chaque crochet et la largeur de chaque passage, mais pas la longueur des guirlandes. Elle seule te dira où commence la fête.',
    dessin() {
        let s = ciel([[0, '#22305e'], [.5, '#5a5f9c'], [.8, '#f0a977'], [1, '#f6cf9a']]) + etoiles(60, 0, 190, 1050, 420, 23);
        [[180, 330, '#ffd34d'], [860, 300, '#ff8fa3']].forEach(([x, y, c], j) => { s += suite(12, i => { const a = i * Math.PI / 6 + j * .2; return li(x + 22 * Math.cos(a), y + 22 * Math.sin(a), x + 58 * Math.cos(a), y + 58 * Math.sin(a), c, 4) + ro(x + 70 * Math.cos(a), y + 70 * Math.sin(a), 4, c); }).join(''); });
        const e = 13.4, x0 = 56, sol = 930; let x = x0; const H = [], co = ['#e8b98a', '#d99a86', '#c9b7a0', '#e3c07a', '#b9c4c9', '#d7a77a', '#f1e2c4'];
        RUE.forEach(([w, a, b], i) => { H.push([x, a]); x += w * e; }); H.push([x, 19]);
        // les façades, derrière les crochets
        s += rr(0, sol, 1050, 1485 - sol, 0, '#8d8378') + rr(0, sol, 1050, 22, 0, '#b3a99c', ENC, 2);
        H.forEach(([X, h], i) => { const top = sol - h * e * 1.0 - 34, w = i === 6 ? 150 : 66, X0 = i === 6 ? X - 60 : X - 33; s += rr(X0, top, w, sol - top, 2, co[i], ENC, 2.5) + (i === 6 ? poly([[X0 - 8, top], [X0 + w / 2, top - 44], [X0 + w + 8, top]], '#4a5a78', ENC, 2.5) + li(X0 + w / 2, top - 44, X0 + w / 2, top - 92, ENC, 4) + p(`M${X0 + w / 2} ${top - 92}h-44l10 13-10 13h44z`, '#2f6fd0', ENC, 2) : poly([[X0 - 5, top], [X0 + 8, top - 22], [X0 + w - 8, top - 22], [X0 + w + 5, top]], ['#a8402f', '#5c4a42', '#7a4b3a'][i % 3], ENC, 2.5));
            for (let k = 0; k * 58 + 60 < sol - top; k++) { const Y = sol - 58 - k * 58; if (k === 0) s += rr(X0 + w / 2 - 13, sol - 44, 26, 44, 3, '#5b3a2a', ENC, 2); else s += rr(X0 + 10, Y, 17, 27, 2, '#ffe9a3', ENC, 2) + rr(X0 + w - 27, Y, 17, 27, 2, '#ffe9a3', ENC, 2); } });
        // les guirlandes tendues et leurs mesures
        x = x0; RUE.forEach(([w, a, b], i) => { const X = x + w * e, y1 = sol - a * e, y2 = sol - b * e, n = Math.round(Math.hypot(w * e, y1 - y2) / 21), bas = Math.max(y1, y2), mx = (x + X) / 2, my = (y1 + y2) / 2; s += li(x, bas, X, bas, '#fff', 2.5, 'stroke-dasharray="7 7"') + li(x, y1, X, y2, '#1d2430', 4) + suite(n - 1, j => ro(x + (X - x) * (j + 1) / n, y1 + (y2 - y1) * (j + 1) / n + 7, 7.5, ['#ffd34d', '#ff6b5e', '#7fd8ff', '#9be37f'][j % 4], ENC, 1.5)).join(''); s += ro(x, y1, 7, '#fff', ENC, 2.5) + ro(X, y2, 7, '#fff', ENC, 2.5); s += fleche(mx - 8, sol + 27, x + 5, sol + 27, '#fff', 3) + fleche(mx + 8, sol + 27, X - 5, sol + 27, '#fff', 3) + rr(mx - 26, sol + 12, 52, 30, 7, '#fffdf6', ENC, 2) + t(mx, sol + 27, w + ' m', 18, ENC, 800); const ny = my - 40 - (i === 5 ? 8 : 0); s += ro(mx + (y2 < y1 ? -16 : 16), ny, 18, '#8c3b12', '#fff', 2.5) + t(mx + (y2 < y1 ? -16 : 16), ny, i + 1, 22, '#fff', 800); x = X; });
        H.forEach(([X, h], i) => { const y = sol - h * e, bas = h < 10; s += rr(X - 29, bas ? y + 14 : y - 44, 58, 28, 7, '#1d2430', '#fff', 1.5) + t(X, (bas ? y + 28 : y - 30), h + ' m', 18, '#fff', 800); });
        // le tableau des calculs
        s += rr(36, 1110, 978, 118, 14, '#fffdf6', '#8c3b12', 3) + suite(6, i => { const X = 192 + i * 140, L = Math.hypot(RUE[i][0], RUE[i][1] - RUE[i][2]); return ro(X + 44, 1131, 15, '#8c3b12') + t(X + 44, 1131, i + 1, 18, '#fff', 800) + vide(X + 44, 1167, 96, 34, Math.abs(RUE[i][1] - RUE[i][2]), 21) + vide(X + 44, 1206, 96, 34, L, 21); }).join('') + t(52, 1167, 'différence (m)', 19, ENC, 700, 'start') + t(52, 1206, 'longueur (m)', 19, ENC, 700, 'start');
        // les plaques de la rue
        s += PLAQUES.map(([L, v], i) => { const X = 40 + i * 88.6; return rr(X, 1246, 82, 84, 8, '#1f4f8f', '#fff', 3) + t(X + 41, 1270, v + ' m', 21, '#fff', 800) + ro(X + 41, 1306, 18, '#fff') + t(X + 41, 1306, L, 23, '#1f4f8f', 800); }).join('');
        s += plaque(this) + note(1, 36, 1000, 312, 'Trouve la *différence de hauteur* entre les deux crochets.', '#8c3b12', { z: 20 }) + note(2, 364, 1000, 330, 'Un triangle rectangle se cache sous chaque guirlande : calcule sa *longueur*.', '#8c3b12', { z: 20 }) + note(3, 710, 1000, 304, 'Lis la lettre de la *plaque* qui porte cette longueur.', '#8c3b12', { z: 20 });
        return s + cadenas(this, { lib: 340, h: 96 });
    },
    verifier() { return RUE.map(([w, a, b], i) => { if (i && RUE[i - 1][2] !== a) throw Error('crochet'); const c = Math.sqrt(w * w + (a - b) ** 2), q = PLAQUES.filter(x => x[1] === c); if (q.length !== 1) throw Error('plaque ' + c); return q[0][0]; }).join(''); },
    solution: ['Différences de hauteur : 5, 15, 6, 9, 8 et 7 m.', 'Longueurs : √(12² + 5²) = 13 ; √(8² + 15²) = 17 ; √(8² + 6²) = 10 ; √(12² + 9²) = 15 ; √(6² + 8²) = 10 ; √(24² + 7²) = 25, en mètres.', 'M, A, I, R, I, E : la mairie, au bout de la rue, avec son drapeau.']
};

// ─── 16. JOYEUX ANNIVERSAIRE ────────────────────────────────────────────────
const JOY = 'JOYEUXANNIVERSAIRE', CLES = [[2, 3, 21, 'des *21 bonbons*', 14, 'candy'], [1, 8, 16, 'des bougies', 2, 'candle'], [1, 4, 20, 'des ballons', 5, 'balloon'], [1, 2, 22, 'des *22 biscuits*', 11, 'cookie'], [2, 3, 18, 'des *18 invités*', 12, 'partying-face'], [3, 5, 15, 'des chapeaux', 9, 'party'], [2, 5, 25, 'des *25 verres*', 10, 'cup-with-straw'], [1, 3, 39, 'des *39 serpentins*', 13, 'confetti-ball']];
const chapeau = (x, y, k, c, c2) => g(x, y, poly([[-20, 24], [20, 24], [0, -30]], c, ENC, 2.5) + ro(-5, 8, 4, c2) + ro(7, 15, 4, c2) + ro(1, -8, 3.5, c2) + ro(0, -32, 7, c2, ENC, 2), k);
const P16 = {
    n: 16, titre: 'Joyeux anniversaire !', type: 'guirlande', niveau: 6, maths: ['fraction d\'une quantité'], teinte: '#c2257a', reponse: 'SOUVENIR', libelle: 'Que gardera chaque invité ?',
    histoire: 'Pour ses onze ans, Inès a caché un cadeau pour chaque invité. Le nom du cadeau est dans la guirlande : il faut huit lettres, et pour chacune, il faut savoir compter la fête.',
    dessin() {
        let s = papierPeint('#dff3f4', '#d2ecee', 1200, 58) + rr(0, 1140, 1050, 345, 0, '#e8c9a0') + rr(0, 1128, 1050, 16, 0, '#fff', '#b7c9cb', 2);
        // la guirlande de lettres, sur deux rangs
        const C = [cable(-10, 212, 1060, 212, 30), cable(-10, 372, 1060, 372, 34)], co = ['#ff8fa3', '#ffd34d', '#8fd9a8', '#8fc7ff', '#d3b0ff']; let k = 0;
        [6, 12].forEach((n, r) => { s += fil(C[r], '#8a5a2b', 4); for (let j = 0; j < n; j++) { const u = r ? (535 + (j - 5.5) * 84) / 1070 : .22 + j * .112, q = C[r].at(u), w = r ? 78 : 88; s += g(q.x, q.y, rr(-w / 2, 0, w, 96, 8, co[k % 5], ENC, 2.5) + ro(0, 5, 5, '#fff', ENC, 2) + t(0, 40, JOY[k], 50, ENC, 800) + rr(-19, 68, 38, 24, 6, '#fffdf6', ENC, 1.8) + t(0, 80.5, k + 1, 18, ENC, 800), 1, q.a * .5); k++; } });
        // les vingt ballons
        const r = hasard(5), B = [[60, 560], [128, 540], [196, 562], [92, 614], [162, 610], [232, 622], [60, 672], [128, 676], [198, 684], [104, 742], [850, 560], [918, 540], [986, 560], [884, 614], [954, 612], [1010, 634], [850, 676], [918, 682], [986, 700], [940, 748]];
        s += B.map(([x, y], i) => p(`M${x} ${y + 32}Q${x + (i < 10 ? 150 - x : 930 - x) * .4} ${y + 150} ${i < 10 ? 150 : 930} 900`, 'none', '#8a94a8', 1.6)).join('') + B.map(([x, y], i) => ov(x, y, 28, 33, co[i % 5], ENC, 2.5) + poly([[x - 5, y + 38], [x + 5, y + 38], [x, y + 31]], co[i % 5], ENC, 2) + p(`M${x - 14} ${y - 6}q2 -14 12 -16`, 'none', '#fff', 3.5)).join('');
        // la table et le gâteau à seize bougies
        s += p('M150 1006H900L960 1130H90Z', '#fff', ENC, 3) + suite(9, i => p(`M${96 + i * 96} 1130q48 36 96 0`, '#ffd1e6', '#c2257a', 2.5)).join('');
        s += ov(525, 1030, 236, 34, '#dfe4ec', ENC, 2.5) + rr(325, 890, 400, 134, 14, '#f7c9d9', ENC, 3) + p('M325 920q25 34 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0V892H325Z', '#fff', ENC, 2.5) + rr(385, 780, 280, 112, 14, '#ffe9b8', ENC, 3) + p('M385 806q23 30 46.700 0t46.700 0 46.700 0 46.700 0 46.700 0 46.700 0V782H385Z', '#ff8fa3', ENC, 2.5);
        const bougie = (x, y) => rr(x - 5, y - 40, 10, 40, 2, '#8fc7ff', ENC, 2) + p(`M${x} ${y - 62}q9 12 0 20q-9 -8 0 -20z`, '#ffb02e', ENC, 1.8); s += suite(9, i => bougie(409 + i * 29, 782)).join('') + [345, 367, 682, 706].map(x => bougie(x, 892)).join('') + rr(455, 846, 140, 34, 8, '#fffdf6', '#c2257a', 2) + t(525, 863, '11 ans', 22, '#c2257a', 800); s += [[430, 1012], [525, 1016], [620, 1012]].map(([x, y]) => bougie(x, y)).join('');
        s += [[210, 1050], [270, 1072], [790, 1056], [850, 1078], [730, 1080]].map(([x, y]) => ico('cup-with-straw', x, y - 20, 54)).join('') + ico('wrapped-gift', 330, 1066, 70);
        // les quinze chapeaux
        s += rr(290, 582, 470, 136, 10, '#fff7e6', '#8a5a2b', 3) + suite(2, j => li(300, 646 + j * 62, 750, 646 + j * 62, '#d9b98a', 3)).join('') + suite(15, i => chapeau(332 + (i % 8) * 55 + (i > 7 ? 27 : 0), i > 7 ? 688 : 626, .82, co[i % 5], co[(i + 2) % 5])).join('');
        // les huit cartes
        s += CLES.map(([a, b, n, dit, v, ic], i) => { const x = 36 + (i % 4) * 246, y = 1160 + Math.floor(i / 4) * 100; return rr(x + 3, y + 4, 236, 88, 12, '#000', '', 0, 'opacity=".2"') + rr(x, y, 236, 88, 12, '#fffdf6', '#c2257a', 2.5) + ro(x + 20, y + 20, 14, '#c2257a') + t(x + 20, y + 20, i + 1, 18, '#fff', 800) + frac(x + 56, y + 45, a, b, 25, ENC, 800) + (() => { const q = para(x + 78, y + 45 - 24, 92, dit, 19, { gras: ENC }); return q.n > 1 ? q.s : para(x + 78, y + 45 - 10, 92, dit, 19, { gras: ENC }).s; })() + vide(x + 201, y + 45, 56, 46, v, 25); }).join('');
        s += plaque(this, { y: 22, zt: 38, z: 20 }) + note(1, 294, 508, 462, '*Compte* les bougies, les ballons et les chapeaux.', '#c2257a', { z: 20 }) + note(2, 24, 800, 262, 'Calcule les huit *fractions* des cartes, en bas.', '#c2257a', { z: 20 }) + note(3, 764, 800, 262, 'Chaque résultat est la *place* d\'une lettre dans la guirlande.', '#c2257a', { z: 20 });
        return s + cadenas(this, { lib: 340, h: 88, cote: 62 });
    },
    verifier() { return CLES.map(([a, b, n, , v]) => { if (n * a / b !== v) throw Error('clé'); return JOY[v - 1]; }).join(''); },
    solution: ['Il y a 16 bougies (9 en haut, 4 au milieu, 3 en bas), 20 ballons et 15 chapeaux.', '14, 2, 5, 11, 12, 9, 10, 13.', 'Dans la guirlande : S, O, U, V, E, N, I, R.']
};

// ─── 17. LES GUIRLANDES D'ALLUMETTES ────────────────────────────────────────
const G17 = [['triangles', 2, 1, 101, 3], ['carrés', 3, 1, 100, 4], ['maisons', 5, 1, 101, 6]];
const allu = (x, y, X, Y) => { const a = Math.atan2(Y - y, X - x), L = Math.hypot(X - x, Y - y), q = 5; return g(x, y, rr(q, -3.6, L - 2 * q, 7.2, 2, '#e8c58a', '#8a5a2b', 1.6) + ov(L - q - 5, 0, 9, 6.4, '#c9302c', '#6d1414', 1.6), 1, a * 180 / Math.PI); };
const P17 = {
    n: 17, titre: 'Les guirlandes d\'allumettes', type: 'guirlande', niveau: 4, maths: ['écrire une formule', 'résoudre une équation'], teinte: '#a33b1e', reponse: '50 33 20', libelle: 'Le code de la boîte',
    histoire: 'Sur l\'établi de l\'artiste, trois guirlandes d\'allumettes commencent. Pour l\'exposition, il veut les continuer le plus loin possible. Le nombre de motifs de chacune donne le code de sa boîte à trésors.',
    dessin() {
        let s = rr(0, 0, 1050, 1485, 0, '#b98552') + suite(12, i => rr(0, i * 124, 1050, 122, 0, ['#bd8a57', '#b5804c', '#c2905d'][i % 3]) + li(0, i * 124, 1050, i * 124, '#8f6236', 3) + p(`M0 ${i * 124 + 40}q260 -18 520 4t530 -6`, 'none', '#a87642', 2.5) + p(`M0 ${i * 124 + 84}q300 14 560 -6t490 8`, 'none', '#a87642', 2.5)).join('');
        const Y = [330, 600, 880], a = 92;
        // triangles
        G17.forEach(([nom, k, c, tot, un], i) => { const y = Y[i]; s += rr(30, y - 64, 990, 250, 18, '#f7ead2', '#8a5a2b', 3) + ro(66, y - 30, 21, '#a33b1e') + t(66, y - 30, 'ABC'[i], 25, '#fff', 800) + t(98, y - 30, 'Guirlande de ' + nom, 24, ENC, 800, 'start'); });
        { const y = Y[0] + 92, h = a * .866, x = 60; for (let i = 0; i < 4; i++) { const X = x + i * a / 1, up = i % 2 === 0; } let X = x; const P = suite(6, i => [x + i * a / 2, i % 2 ? y - h : y]); s += suite(5, i => allu(...P[i], ...P[i + 1])).join('') + suite(4, i => allu(...P[i], ...P[i + 2])).join(''); s += t(x + 3.4 * a, y - 24, '…', 40, ENC, 800); }
        { const y = Y[1] + 92, x = 60, b = 80; s += suite(4, i => allu(x + i * b, y, x + (i + 1) * b, y) + allu(x + i * b, y - b, x + (i + 1) * b, y - b)).join('') + suite(5, i => allu(x + i * b, y, x + i * b, y - b)).join('') + t(x + 4.4 * b, y - 34, '…', 40, ENC, 800); }
        { const y = Y[2] + 118, x = 60, b = 70; s += suite(4, i => allu(x + i * b, y, x + (i + 1) * b, y) + allu(x + i * b, y - b, x + (i + 1) * b, y - b) + allu(x + i * b, y - b, x + (i + .5) * b, y - b - 44) + allu(x + (i + 1) * b, y - b, x + (i + .5) * b, y - b - 44)).join('') + suite(5, i => allu(x + i * b, y, x + i * b, y - b)).join('') + t(x + 4.5 * b, y - 34, '…', 40, ENC, 800); }
        // les tableaux
        G17.forEach(([nom, k, c, tot], i) => { const y = Y[i] + 14, x = 452; s += rr(x, y - 26, 544, 82, 8, '#fff', ENC, 2) + li(x, y + 15, x + 544, y + 15, ENC, 2) + li(x + 164, y - 26, x + 164, y + 56, ENC, 2) + t(x + 12, y - 5, 'motifs', 21, ENC, 700, 'start') + t(x + 12, y + 36, 'allumettes', 21, ENC, 700, 'start') + [1, 2, 3, 4, 10].map((n, j) => t(x + 204 + j * 76, y - 5, n, 23, ENC, 800) + vide(x + 204 + j * 76, y + 36, 58, 32, k * n + c, 21)).join('');
            s += t(x, y + 94, 'Pour n motifs :', 22, ENC, 700, 'start') + vide(x + 200, y + 94, 48, 40, k, 24) + t(x + 262, y + 94, '× n  +', 24, ENC, 800) + vide(x + 324, y + 94, 48, 40, c, 24); s += t(x, y + 142, `Avec ${tot} allumettes, on fait`, 22, ENC, 700, 'start') + vide(x + 362, y + 142, 72, 42, (tot - c) / k, 25) + t(x + 408, y + 142, 'motifs.', 22, ENC, 700, 'start'); });
        // la boîte, le reste de l'établi
        s += g(150, 1258, rr(-104, -50, 208, 100, 6, '#e4572e', ENC, 3) + rr(-86, -34, 172, 68, 4, '#ffd34d', ENC, 2) + t(0, -10, 'ALLUMETTES', 22, ENC, 800) + t(0, 16, 'de l\'artiste', 18, ENC, 700) + rr(104, -42, 30, 84, 3, '#f7ead2', ENC, 2.5), 1, -4) + ico('locked', 930, 1272, 84) + ico('hammer-and-wrench', 830, 1278, 80) + allu(300, 1300, 380, 1280) + allu(330, 1318, 400, 1322) + allu(296, 1262, 366, 1302);
        s += plaque(this) + note(1, 30, 1088, 322, 'Compte les allumettes et remplis les trois *tableaux*.', '#a33b1e') + note(2, 366, 1088, 322, 'De combien augmente-t-on à chaque motif ? Complète les *formules*.', '#a33b1e') + note(3, 702, 1088, 318, 'Trouve le nombre de *motifs* possible avec la réserve de chaque guirlande.', '#a33b1e');
        s += rr(430, 1236, 330, 78, 12, '#fffdf6', '#a33b1e', 2.5) + para(446, 1248, 300, 'Le code : le nombre de motifs de A, puis de B, puis de C.', 21, { a: 'middle' }).s;
        return s + cadenas(this, { lib: 330 });
    },
    verifier() { // on compte vraiment les allumettes des dessins, puis on essaie tous les nombres
        const compte = [n => 3 + 2 * (n - 1), n => 4 + 3 * (n - 1), n => 6 + 5 * (n - 1)]; return G17.map(([, k, c, tot, un], i) => { if (compte[i](1) !== un || compte[i](7) !== 7 * k + c) throw Error('formule'); for (let n = 1; n < 200; n++) if (compte[i](n) === tot) return String(n); throw Error('reste'); }).join(' '); },
    solution: ['Triangles : 3, 5, 7, 9 et 21. Carrés : 4, 7, 10, 13 et 31. Maisons : 6, 11, 16, 21 et 51.', 'Formules : 2 × n + 1 ; 3 × n + 1 ; 5 × n + 1.', '2n + 1 = 101 donne 50 ; 3n + 1 = 100 donne 33 ; 5n + 1 = 101 donne 20.']
};
export default [P15, P16, P17];

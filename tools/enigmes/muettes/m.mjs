import { ENC, ciel, etoile, fleche, g, halo, hasard, ico, li, n1, ov, p, phrase, poli, poly, rad, rangee, ro, rogne, rouge, rr, serrure, soleil, suite, t, ROUGE } from '../outils.mjs';

// ─── M31. LA PIERRE GRAVÉE — cinq images, cinq mots, un alphabet à retrouver ──
const SIGNES = { L: 'M5 14V0M0 5L5 0L10 5', I: 'M5 0V14M1 4H9M1 10H9', O: 'M5 0L10 7L5 14L0 7Z', N: 'M0 1L10 4.5L0 9L10 13', V: 'M5 1L10 13H0ZM5 7V10', A: 'M5 7A3.5 3.5 0 1 0 4.9 7ZM5 7V14', C: 'M1 14V5L5 0L9 5V14', H: 'M5 0V14M0 3L10 11M10 3L0 11', E: 'M5 0V14M0 0V4Q0 8 5 8Q10 8 10 4V0', U: 'M0 5Q2.5 0 5 5T10 5M0 11Q2.5 6 5 11T10 11', S: 'M8 1A6.4 6.4 0 1 0 8 13A9 9 0 0 1 8 1Z', R: 'M0 2H10V12H0ZM0 12L10 2', P: 'M0 7L5 1L10 7M0 13L5 7L10 13', T: 'M0 1H10L0 13H10Z' };
const TABLEAUX = [['snake', 'SERPENT'], ['crescent-moon', 'LUNE'], ['cow', 'VACHE'], ['fish', 'POISSON'], ['lion', 'LION']], LIGNES31 = ['LION', 'POISSON', 'VACHE', 'LUNE', 'SERPENT'];
const rune = (L, x, y, h, c = '#3a2f26', e = 1.5) => `<g transform="translate(${n1(x - h * .36)} ${n1(y - h / 2)}) scale(${(h / 14).toFixed(3)})"><path d="${SIGNES[L]}" fill="none" stroke="${c}" stroke-width="${e}" stroke-linejoin="round" stroke-linecap="round"/></g>`;
const M31 = {
    n: 31, nom: 'La pierre gravée', niveau: 6, dur: 3, maths: ['déduction', 'déchiffrer comme Champollion'], teinte: '#5b4a2f', reponse: 'VOLCAN',
    phrase: 'Un peuple disparu a gravé cinq images, cinq mots et, tout en bas, ce qui l\'a emporté.',
    dessin() {
        let s = ciel([[0, '#f3b98a'], [.4, '#fbe3c4'], [1, '#d9c39a']]) + rr(0, 326, 1050, 1159, 0, '#7f9a5a') + suite(30, i => p(`M${(i * 173) % 1050} ${360 + (i * 211) % 1090}q-8 -26 -20 -32m20 32q2 -30 0 -40m0 40q8 -24 20 -30`, 'none', '#5f7d42', 4)).join('');
        // la stèle : les images en haut, les mots dessous, dans un autre ordre
        s += p('M74 1040V250Q74 150 190 142H860Q976 150 976 250V1040Z', '#b9aa92', '#5b4a3a', 8) + p('M96 1030V256Q96 172 196 164H854Q954 172 954 256V1030Z', '#cfc2ab', '#9a8b74', 4) + suite(26, i => ro(110 + (i * 199) % 830, 180 + (i * 137) % 840, 3 + i % 3, '#b3a58d')).join('');
        s += TABLEAUX.map(([i, m], k) => { const x = 188 + k * 168.5; return rr(x - 72, 186, 144, 148, 8, '#e4dac6', '#7a6a54', 5) + ico(i, x, 260, 108) + rouge(t(x, 352, m, 21, ROUGE, 800)); }).join('');
        s += LIGNES31.map((m, j) => { const y = 440 + j * 122; return rr(126, y - 50, 798, 100, 8, '#c2b49b', '#9a8b74', 3) + [...m].map((L, i) => rune(L, 525 + (i - (m.length - 1) / 2) * 104, y, 62) + rouge(t(525 + (i - (m.length - 1) / 2) * 104 + 40, y + 30, L, 24, ROUGE, 800))).join(''); }).join('');
        // la dalle du bas, fendue : le dernier mot, sans son image
        s += p('M50 1070H1000V1252H560L540 1226L516 1252H50Z', '#a8987f', '#5b4a3a', 7) + p('M524 1070L540 1100L520 1130', 'none', '#5b4a3a', 5) + [...this.reponse].map((L, i) => rune(L, 180 + i * 138, 1158, 92, '#2b2119', 1.6) + rouge(t(180 + i * 138 + 56, 1204, L, 32, ROUGE, 800))).join('');
        return s + phrase(this) + serrure(this, { cote: 86 });
    },
    verifier() { // on associe les images aux mots par la longueur et les lettres qui se répètent, puis on lit la dalle
        const M = TABLEAUX.map(q => q[1]), dessin = new Map(Object.entries(SIGNES).map(([L, d]) => [d, L])); if (dessin.size !== 14) throw Error('deux signes pareils'); const G = LIGNES31.map(m => [...m].map(L => SIGNES[L])), sol = []; const go = (i, pris, cle) => { if (i === G.length) { sol.push(cle); return; } M.forEach((m, k) => { if (pris.includes(k) || m.length !== G[i].length) return; const c = new Map(cle), inv = new Map([...c].map(([a, b]) => [b, a])); for (let q = 0; q < m.length; q++) { const s = G[i][q]; if (c.has(s) ? c.get(s) !== m[q] : inv.has(m[q])) return; c.set(s, m[q]); inv.set(m[q], s); } go(i + 1, [...pris, k], c); }); }; go(0, [], new Map()); if (sol.length !== 1) throw Error(sol.length + ' lectures'); return [...this.reponse].map(L => sol[0].get(SIGNES[L])).join(''); },
    voir: ['Les cinq mots gravés sont les noms des cinq images, mais dans un autre ordre.', 'On les reconnaît à leur longueur et aux signes qui se répètent : un seul mot a un signe doublé au milieu, POISSON ; SERPENT a deux fois le même, en deuxième et en cinquième place.', 'Chaque nom trouvé donne des lettres. Avec elles, on lit le mot de la dalle du bas, qui n\'a pas d\'image.'],
    solution: 'De haut en bas : LION, POISSON, VACHE, LUNE, SERPENT. La dalle dit VOLCAN : V, A et C viennent de VACHE, O et N de LION. On comprend pourquoi la ville est vide.',
    pouces: ['Compte les lettres de chaque image, puis les signes de chaque ligne.', 'Quelle image a un nom avec deux lettres pareilles côte à côte ?', 'LION et LUNE ont quatre lettres, et commencent pareil. Où est le N de LION ?']
};

// ─── M32. LE BÂTON DE SPARTE — enrouler le ruban : une lettre toutes les cinq ──
const TEXTE32 = 'VICTOIREENMERENVOYEZDUPAINETDUVINAUXAMIS', FACES = 5, TOURS = TEXTE32.length / FACES, RUBAN = suite(TEXTE32.length, k => TEXTE32[(k % FACES) * TOURS + Math.floor(k / FACES)]).join('');
const prisme = (x, y, l, r, n, a0, c = '#c98d4f') => { const P = poli(0, 0, r, n, a0).map(([a, b]) => [a * .84, b]); const H = Math.min(...P.map(q => q[1])), B = Math.max(...P.map(q => q[1])); return poly([[x, y + H], [x + l, y + H], [x + l, y + B], [x, y + B]], c, ENC, 4) + P.filter(q => q[0] < 1 && q[1] > H + 2 && q[1] < B - 2).map(q => li(x, y + q[1], x + l + q[0], y + q[1], ENC, 3)).join('') + poly(P.map(([a, b]) => [x + l + a, y + b]), '#eac48c', ENC, 4) + ro(x + l, y, 5, '#8a5a2b'); };
const M32 = {
    n: 32, nom: 'Le bâton de Sparte', niveau: 5, dur: 3, maths: ['diviseurs', 'suite régulière'], teinte: '#8a2f2f', reponse: 'VICTOIRE',
    phrase: 'Le messager de Sparte a un ruban illisible et trois bâtons, mais un seul lui rend la parole.',
    dessin() {
        let s = ciel([[0, '#f7d9a8'], [.4, '#fdf0d8'], [1, '#ead2a4']]) + soleil(935, 210, 40, '#ffc04d') + rr(0, 372, 1050, 1113, 0, '#e6cd9c') + [[30, 372], [960, 372]].map(([x, y]) => rr(x, y - 200, 60, 200, 0, '#f4ead6', '#b9a77f', 4) + suite(3, i => li(x + 15 + i * 15, y - 196, x + 15 + i * 15, y - 4, '#cfc0a0', 3)).join('') + rr(x - 12, y - 222, 84, 24, 3, '#f4ead6', '#b9a77f', 4)).join('');
        // l'exemple : un ruban de neuf lettres et un bâton à trois faces
        const case1 = (L, x, y, u, f = '#fff1cf', c = ENC) => rr(x, y, u, u, 0, f, '#8a5a2b', 2.5) + t(x + u / 2, y + u / 2 + 1, L, u * .62, c, 800); s += rr(116, 142, 826, 246, 18, '#fffaf0', ENC, 4) + [...'SAROUBSET'].map((L, i) => case1(L, 142 + i * 42, 240, 42)).join('') + p('M536 262H578M560 242L582 262L560 282', 'none', ENC, 7);
        const X = 624, Y = 262; s += prisme(X - 16, Y, 282, 54, 3, 0) + [...'SOS'].map((L, i) => { const x = X + 8 + i * 84; return poly([[x, Y - 60], [x + 48, Y - 60], [x + 74, Y + 60], [x + 26, Y + 60]], '#fff1cf', '#8a5a2b', 3) + t(x + 37, Y, L, 38, ENC, 800); }).join('');
        // le ruban du messager : quarante lettres d'affilée
        const u = 65; s += rr(36, 420, 978, 388, 18, '#fffaf0', '', 0, 'opacity=".55"') + suite(3, r => { const N = [14, 13, 13][r], k0 = [0, 14, 27][r], y = 446 + r * 120, x0 = 70; return (r < 2 ? p(`M${x0 + N * u} ${y + 32}Q${x0 + N * u + 46} ${y + 46} ${x0 + N * u + 6} ${y + 74}Q525 ${y + 96} ${x0 - 14} ${y + 102}Q${x0 - 44} ${y + 116} ${x0} ${y + 152}`, 'none', '#d9b46a', 12) : '') + suite(N, i => case1(RUBAN[k0 + i], x0 + i * u, y, u)).join('') + rouge(suite(N, i => ((k0 + i) % FACES === 0 ? rr(x0 + i * u, y, u, u, 0, 'none', ROUGE, 6) : '')).join('')); }).join('');
        // trois bâtons : quatre, cinq, six faces
        s += [[4, 45], [5, -90], [6, 0]].map(([n, a], i) => { const y = 890 + i * 134; return ov(560, y + 62, 420, 9, '#000', '', 0, 'opacity=".14"') + prisme(120, y, 700, 56, n, a, ['#c98d4f', '#bd8246', '#d39a5c'][i]) + rouge(n === FACES ? ro(930, y, 28, '#fff', ROUGE, 5) + p(`M916 ${y}l10 11l18 -22`, 'none', ROUGE, 6) : ''); }).join('');
        return s + phrase(this) + serrure(this, { cote: 78, gap: 16 });
    },
    verifier() { const lire = (n, T) => suite(Math.ceil(T.length / n), i => T[i * n]).join(''); if (lire(3, 'SAROUBSET') !== 'SOS') throw Error('exemple'); if (RUBAN.length % 4 === 0 && lire(4, RUBAN).startsWith('VI')) throw Error('le bâton carré marche aussi'); if (RUBAN.length !== 40 || TEXTE32.slice(0, 8).length !== TOURS) throw Error('longueur'); const L = suite(FACES, f => suite(TOURS, i => RUBAN[f + i * FACES]).join('')); if (L.join('') !== TEXTE32) throw Error('ruban'); return L[0]; },
    voir: ['L\'exemple : neuf lettres, un bâton à trois faces. Une fois enroulé, une même face porte la première, la quatrième et la septième lettre : SOS.', 'Un bâton à cinq faces : on lit une lettre toutes les cinq. Avec quatre ou six faces, rien n\'a de sens.', 'Le ruban a quarante lettres : cinq faces, huit tours. Le cadenas a huit cases.'],
    solution: 'Bâton à cinq faces. Première face : VICTOIRE. Les autres continuent : EN MER, ENVOYEZ DU PAIN ET DU VIN AUX AMIS. D\'après Plutarque, les Spartiates s\'en servaient vraiment.',
    pouces: ['Sur le ruban de l\'exemple, entoure les lettres S, O, S. Combien de cases entre elles ?', 'Combien de faces a chaque bâton ? Regarde le bout.', 'Essaie une lettre toutes les quatre, puis toutes les cinq, puis toutes les six.']
};

// ─── M33. LA PLANCHE À CLOUS — l'aire, en carreaux ───────────────────────────
const METRE = 'SONILTACRMDEPUBV', EX33 = [[[[1, 1], [2, 1], [2, 2], [1, 2]], 1], [[[0, 1], [3, 1], [3, 3], [0, 3]], 6], [[[0, 0], [0, 4], [2, 4]], 4]]; // la lettre de 1, de 2, de 3…
const ELAST = [[[0, 5], [5, 5], [1, 1]], [[0, 4], [5, 4], [3, 2], [1, 2]], [[0, 4], [3, 4], [5, 1], [2, 1]], [[0, 5], [4, 5], [5, 2]], [[1, 0], [4, 1], [3, 5], [0, 3]], [[0, 0], [4, 2], [1, 4]], [[0, 0], [4, 0], [4, 4], [2, 4], [0, 2]]];
const aire = (P) => Math.abs(P.reduce((a, [x, y], i) => { const [X, Y] = P[(i + 1) % P.length]; return a + x * Y - X * y; }, 0)) / 2;
const planche = (P, x, y, u, n, c) => rr(x - 24 + 4, y - 24 + 6, n * u + 48, n * u + 48, 10, '#000', '', 0, 'opacity=".22"') + rr(x - 24, y - 24, n * u + 48, n * u + 48, 10, '#e2bd86', ENC, 4) + suite(n + 1, i => li(x + i * u, y, x + i * u, y + n * u, '#cda468', 2) + li(x, y + i * u, x + n * u, y + i * u, '#cda468', 2)).join('') + poly(P.map(([a, b]) => [x + a * u, y + b * u]), c, ENC, 7, 'fill-opacity=".38"') + poly(P.map(([a, b]) => [x + a * u, y + b * u]), 'none', c, 3.5) + suite((n + 1) ** 2, i => ro(x + (i % (n + 1)) * u, y + Math.floor(i / (n + 1)) * u, 4.6, '#5b6579', ENC, 1.6)).join('');
const M33 = {
    n: 33, nom: 'La planche à clous', niveau: 6, dur: 3, maths: ['aires', 'découper, compléter'], teinte: '#7a4a1d', reponse: 'MARTEAU',
    phrase: 'Grand-père tend ses élastiques entre les clous, puis il interroge son vieux mètre pliant.',
    dessin() {
        let s = rr(0, 0, 1050, 1485, 0, '#b9835a') + suite(9, i => rr(0, i * 166, 1050, 163, 0, ['#c08a60', '#b57e55', '#bb865c'][i % 3], '#9a6740', 2)).join('');
        // trois élastiques déjà comptés
        s += EX33.map(([P, a], i) => { const x = 78 + i * 328, y = 164, u = 41; return planche(P, x, y, u, 4, '#2f6fd0') + rr(x + 4 * u + 34, y + 44, 74, 74, 12, '#fffdf6', ENC, 4) + t(x + 4 * u + 71, y + 82, a, 48, ENC, 800); }).join('');
        // le mètre pliant : seize nombres, seize lettres
        s += [...METRE].map((L, i) => { const x = 36 + i * 61, y = 386 + (Math.floor(i / 4) % 2) * 16; return rr(x, y, 61, 88, 0, '#f4c430', ENC, 3) + li(x, y, x, y + 16, ENC, 3) + li(x + 30, y, x + 30, y + 10, ENC, 2) + t(x + 30.5, y + 28, i + 1, 24, ENC, 800) + t(x + 30.5, y + 62, L, 34, '#8a2f1d', 800) + (i % 4 === 0 && i ? ro(x, y + 40, 8, '#9aa3b5', ENC, 3) : ''); }).join('');
        // sept planches à compter
        s += ELAST.map((P, i) => { const x = i < 4 ? 62 + i * 246 : 62 + (i - 4) * 246, y = i < 4 ? 546 : 838, u = 37.6; return planche(P, x, y, u, 5, '#c0392b') + rouge(ro(x + 5 * u + 14, y - 10, 25, '#fff', ROUGE, 4) + t(x + 5 * u + 14, y - 9, METRE[aire(P) - 1], 30, ROUGE, 800) + t(x + 40, y + 5 * u + 4, aire(P), 26, ROUGE, 800)); }).join('');
        s += ico('nut-and-bolt', 860, 900, 92) + ico('screwdriver', 950, 960, 110) + rangee(5, 880, 1010, 34, (a, b) => li(a, b, a + 8, b + 26, '#5b6579', 5) + ro(a, b - 2, 6, '#8a93a5', ENC, 2)) + rr(0, 1106, 1050, 60, 0, '#7a4b28', ENC, 5) + rr(0, 1166, 1050, 319, 0, '#8f5c35') + ico('carpentry-saw', 160, 1230, 130) + ico('straight-ruler', 890, 1240, 120, false, 12);
        return s + phrase(this) + serrure(this, { cote: 86, gap: 18 });
    },
    verifier() { for (const [P, a] of EX33) if (aire(P) !== a) throw Error('exemple ' + a); return ELAST.map(P => { const a = aire(P); if (a % 1 || !METRE[a - 1]) throw Error('aire ' + a); // la formule de Pick, pour recompter autrement
        const pg = (a1, b1) => (b1 ? pg(b1, a1 % b1) : a1), B = P.reduce((k, [x, y], i) => { const [X, Y] = P[(i + 1) % P.length]; return k + pg(Math.abs(X - x), Math.abs(Y - y)); }, 0); let I = 0; for (let x = 0; x <= 5; x++) for (let y = 0; y <= 5; y++) { let q = false, bord = false; P.forEach(([x1, y1], i) => { const [x2, y2] = P[(i + 1) % P.length]; if ((x2 - x1) * (y - y1) === (y2 - y1) * (x - x1) && x >= Math.min(x1, x2) && x <= Math.max(x1, x2) && y >= Math.min(y1, y2) && y <= Math.max(y1, y2)) bord = true; if ((y1 > y) !== (y2 > y) && x < (x2 - x1) * (y - y1) / (y2 - y1) + x1) q = !q; }); if (q && !bord) I++; } if (I + B / 2 - 1 !== a) throw Error('Pick'); return METRE[a - 1]; }).join(''); },
    voir: ['Les trois élastiques bleus sont déjà comptés : 1, 6 et 4. C\'est leur aire, en carreaux.', 'Pour les formes penchées, on enferme la figure dans un rectangle et l\'on retire les triangles rectangles qui dépassent : chacun est la moitié d\'un rectangle.', 'Le mètre pliant donne la lettre de chaque nombre. Deux formes différentes ont la même aire.'],
    solution: 'Les aires sont 10, 7, 9, 6, 12, 7 et 14 : M, A, R, T, E, A, U. C\'est l\'outil qui manque sur l\'établi.',
    pouces: ['Pourquoi « 6 » à côté du rectangle bleu ? Et « 4 » à côté du triangle ?', 'Le triangle bleu est la moitié d\'un rectangle de deux carreaux sur quatre.', 'Dessine le plus petit rectangle qui contient la forme, puis enlève les coins.']
};

// ─── M34. L'ESCARGOT — 1, 1, 2, 3, 5, 8… et la suite ─────────────────────────
const SALADES = (() => { const r = hasard(34), L = suite(36, () => 'AESRTNLMDPBGFHUIOC'[Math.floor(r() * 18)]); let a = 1, b = 2; for (const c of 'PATIENCE') { L[a - 1] = c; [a, b] = [b, a + b]; } return L; })();
const M34 = {
    n: 34, nom: 'L\'escargot', niveau: 4, dur: 3, maths: ['suite de Fibonacci', 'prolonger une régularité'], teinte: '#4b7a35', reponse: 'PATIENCE',
    phrase: 'L\'escargot bâtit sa maison pièce après pièce, et il croque ses salades au même rythme.',
    dessin() {
        let s = ciel([[0, '#bfe3f2'], [.32, '#eef8ee'], [1, '#eef8ee']]) + soleil(945, 206, 40) + rr(0, 560, 1050, 925, 0, '#8a5f3c') + suite(9, i => p(`M0 ${600 + i * 80}Q260 ${586 + i * 80} 525 ${602 + i * 80}T1050 ${598 + i * 80}`, 'none', '#77502f', 7)).join('') + p('M0 566Q260 520 525 548T1050 540V590H0Z', '#8cc06a', '#5f8f45', 5);
        // la coquille : des carrés, chacun posé contre les précédents
        const u = 37, X = 300, Y = 178, K = [[0, 0, 8, '#f6d9a8'], [8, 0, 5, '#efc381'], [10, 5, 3, '#e9b066'], [8, 6, 2, '#f3cd90'], [8, 5, 1, '#d99a4e'], [9, 5, 1, '#e3a85c']]; s += ov(X + 6.5 * u, 552, 360, 16, '#000', '', 0, 'opacity=".16"') + p(`M${X - 66} 546Q${X - 150} 540 ${X - 176} 470Q${X - 190} 420 ${X - 158} 396Q${X - 120} 380 ${X - 100} 420Q${X - 70} 470 ${X} 474H${X + 13 * u}Q${X + 13 * u + 100} 500 ${X + 13 * u + 130} 548Z`, '#e8cf9a', ENC, 5) + [[-172, 398, -204, 330], [-140, 390, -128, 318]].map(([a, b, c, d]) => li(X + a, b, X + c, d, ENC, 9) + li(X + a, b, X + c, d, '#e8cf9a', 4) + ro(X + c, d, 10, '#fff', ENC, 4) + ro(X + c, d, 4, ENC)).join('') + p(`M${X - 168} 456q16 14 34 4`, 'none', ENC, 4);
        s += K.map(([a, b, n, c]) => rr(X + a * u, Y + b * u, n * u, n * u, 0, c, ENC, 5) + suite(n - 1, i => li(X + (a + i + 1) * u, Y + b * u, X + (a + i + 1) * u, Y + (b + n) * u, '#a8763a', 1.8) + li(X + a * u, Y + (b + i + 1) * u, X + (a + n) * u, Y + (b + i + 1) * u, '#a8763a', 1.8)).join('') + rr(X + a * u, Y + b * u, n * u, n * u, 0, 'none', ENC, 5)).join('');
        const Q = (a, b) => `${n1(X + a * u)} ${n1(Y + b * u)}`; s += p(`M${Q(0, 8)}A${8 * u} ${8 * u} 0 0 1 ${Q(8, 0)}A${5 * u} ${5 * u} 0 0 1 ${Q(13, 5)}A${3 * u} ${3 * u} 0 0 1 ${Q(10, 8)}A${2 * u} ${2 * u} 0 0 1 ${Q(8, 6)}A${u} ${u} 0 0 1 ${Q(9, 5)}A${u} ${u} 0 0 1 ${Q(10, 6)}`, 'none', '#7a3b1d', 7);
        // le potager : trente-six salades, quatre déjà croquées
        const croquees = [1, 2, 3, 5]; s += SALADES.map((L, i) => { const x = 86 + (i % 9) * 110, y = 664 + Math.floor(i / 9) * 160, k = i + 1, c = ['#7cc46a', '#69b45e', '#8bcf74'][(i * 7) % 3]; return ov(x, y + 48, 44, 9, '#5b3a1f', '', 0, 'opacity=".5"') + suite(9, q => ov(x + 26 * Math.cos(rad(q * 40)), y + 26 * Math.sin(rad(q * 40)), 25, 21, c, '#3f7a35', 3, `transform="rotate(${q * 40} ${n1(x + 26 * Math.cos(rad(q * 40)))} ${n1(y + 26 * Math.sin(rad(q * 40)))})"`)).join('') + ro(x, y, 27, '#d8f0b4', '#3f7a35', 3) + (croquees.includes(k) ? [[-38, -26, 19], [-19, -46, 17], [40, -22, 16]].map(([a, b, r]) => ro(x + a, y + b, r, '#8a5f3c')).join('') + p(`M${x - 48} ${y - 10}A16 16 0 0 0 ${x - 24} ${y - 26}A14 14 0 0 0 ${x - 7} ${y - 42}`, 'none', '#3f7a35', 3) : '') + t(x, y + 1, L, 36, '#173a22', 800) + ([1, 10, 20, 30].includes(k) ? li(x, y + 40, x, y + 84, '#5b3a1a', 6) + rr(x - 24, y + 42, 48, 33, 5, '#fff6da', ENC, 3) + t(x, y + 59, k, 23, ENC, 800) : '') + rouge([8, 13, 21, 34].includes(k) ? ro(x, y, 47, 'none', ROUGE, 7) : ''); }).join('');
        return s + phrase(this) + serrure(this, { cote: 78, gap: 16 });
    },
    verifier() { let m = '', a = 1, b = 2; while (a <= SALADES.length) { m += SALADES[a - 1]; [a, b] = [b, a + b]; } return m; },
    voir: ['La coquille est faite de carrés. En comptant les carreaux de leurs côtés : 1, 1, 2, 3, 5, 8.', 'Chaque côté est la somme des deux précédents. La suite continue donc avec 13, 21, 34.', 'Dans le potager, les salades 1, 2, 3 et 5 sont déjà croquées : ce sont les mêmes nombres. On lit la lettre des suivantes.'],
    solution: 'Salades 1, 2, 3, 5, 8, 13, 21, 34 : P, A, T, I, E, N, C, E. C\'est la suite de Fibonacci, que l\'on retrouve dans les pommes de pin.',
    pouces: ['Quels numéros portent les salades croquées ?', 'Compte les carreaux du côté de chaque pièce de sa maison, de la plus petite à la plus grande.', '5 = 2 + 3, et 8 = 3 + 5. Et ensuite ?']
};
export default [M31, M32, M33, M34];

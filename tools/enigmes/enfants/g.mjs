import { ABC, ENC, ROUGE, bas, ciel, colline, g, haut, ico, jeton, li, n1, nuage, ov, p, papierPeint, parquet, poli, poly, rad, rangee, ro, rouge, rr, suite, t } from '../outils-enfants.mjs';

// ─── 31. LES GUIRLANDES — la lettre qui manque dans l'alphabet ───────────────
const GUIRLANDES = [['JKLMN', 2], ['NOPQR', 1], ['RSTUV', 3], ['MNOPQ', 3]], CG = ['#e4572e', '#2f9e5b', '#2f6fd0', '#eaa50e', '#b34fc4'];
const fanion31 = (x, y, w, h, c, L, z) => p(`M${x - w / 2} ${y}H${x + w / 2}L${x} ${y + h}Z`, c, ENC, w > 100 ? 5 : 3) + (L ? t(x, y + h * .33, L, z, '#fff', 800) : '');
const E31 = {
    n: 31, nom: 'Les guirlandes', age: 7, dur: 1, maths: ['ordre alphabétique'], teinte: '#5d4a8a', reponse: 'LOUP', souris: [1010, 1240, 40],
    phrase: 'Dans chaque guirlande, une lettre a disparu. Qui les a mangées ?',
    dessin() {
        let s = ciel([[0, '#e4effa'], [1, '#f8fbfe']]) + colline(1130, 16, '#cfe8b4', 5);
        // tout l'alphabet, en petit
        s += [0, 1].map(r => p(`M20 ${174 + r * 74}Q525 ${196 + r * 74} 1030 ${174 + r * 74}`, 'none', ENC, 3) + suite(13, i => { const x = 76 + i * 75, u = (x - 525) / 505; return fanion31(x, 185 + r * 74 - 11 * u * u, 62, 58, '#8792a3', ABC[r * 13 + i], 26); }).join('')).join('');
        s += GUIRLANDES.map(([L, m], j) => { const y = 392 + j * 178; return p(`M10 ${y - 10}Q525 ${y + 34} 1040 ${y - 10}`, 'none', ENC, 5) + [...L].map((c, i) => { const x = 135 + i * 195, u = (x - 525) / 515, Y = y + 12 - 22 * u * u; return i === m ? p(`M${x - 74} ${n1(Y)}H${x + 74}L${x} ${n1(Y + 134)}Z`, '#fffdf6', ENC, 4, 'stroke-dasharray="13 9"') + rouge(t(x, Y + 45, c, 62, ROUGE, 800)) : fanion31(x, Y, 148, 134, CG[(i + j) % 5], c, 62); }).join(''); }).join('');
        s += ico('ewe', 180, 1160, 130) + ico('ewe', 330, 1190, 116, true) + ico('ewe', 470, 1156, 100) + suite(4, i => ico('paw-prints', 640 + i * 96, 1196 - (i % 2) * 34, 62, false, 70)).join('');
        return s + haut(this) + bas(this, { cote: 124 });
    },
    verifier() { return GUIRLANDES.map(([L, m]) => ABC[ABC.indexOf(L[m - 1]) + 1]).join(''); },
    voir: ['Sur chaque guirlande, les lettres se suivent comme dans l\'alphabet, écrit en petit tout en haut.'],
    solution: 'J K L M N, N O P Q R, R S T U V, M N O P Q. Il manque L, O, U, P. Les moutons avaient raison de se méfier.',
    pouces: ['Récite l\'alphabet en suivant la première guirlande.', 'Après le K, qu\'est-ce qui vient ?']
};

// ─── 32. LA BOÎTE À FORMES — reconnaître une forme tournée ───────────────────
const forme = (k, x, y, r, c, a = 0, e = 5) => `<g transform="rotate(${a} ${x} ${y})">` + (k === 'rect' ? rr(x - r * 1.15, y - r * .58, r * 2.3, r * 1.16, 3, c, ENC, e) : k === 'carre' ? rr(x - r * .84, y - r * .84, r * 1.68, r * 1.68, 3, c, ENC, e) : k === 'tri' ? poly(poli(x, y + r * .12, r * 1.12, 3), c, ENC, e) : k === 'trirect' ? poly([[x - r * .9, y - r * .8], [x - r * .9, y + r * .8], [x + r * 1.1, y + r * .8]], c, ENC, e) : k === 'rond' ? ro(x, y, r * .95, c, ENC, e) : k === 'ovale' ? ov(x, y, r * 1.2, r * .66, c, ENC, e) : k === 'hexa' ? poly(poli(x, y, r * 1.04, 6), c, ENC, e) : p(`M${x - r * 1.1} ${y + r * .5}A${r * 1.1} ${r * 1.1} 0 0 1 ${x + r * 1.1} ${y + r * .5}Z`, c, ENC, e)) + '</g>';
const TROUS = [['rond', 'A'], ['tri', 'O'], ['hexa', 'T'], ['rect', 'J'], ['trirect', 'S'], ['ovale', 'U'], ['demi', 'I'], ['carre', 'E']], CUBES32 = [['rect', 32, '#e4572e'], ['tri', 180, '#eaa50e'], ['ovale', -48, '#2f9e5b'], ['carre', 45, '#2f6fd0'], ['hexa', 30, '#b34fc4']];
const E32 = {
    n: 32, nom: 'La boîte à formes', age: 7, dur: 2, maths: ['reconnaître une figure tournée'], teinte: '#b8552a', reponse: 'JOUET', souris: [992, 900, 44],
    phrase: 'Bébé range ses formes. Chacune ne rentre que dans son trou !',
    dessin() {
        let s = papierPeint('#e9f4fb', '#dfeef8', 860, 84) + parquet(860, '#e3bd8f', '#d3a873') + rr(52, 182, 946, 600, 34, '#c98d4f', ENC, 7) + rr(76, 206, 898, 552, 22, '#e8bd84', ENC, 4);
        s += TROUS.map(([k, L], i) => { const x = 190 + (i % 4) * 223, y = 300 + Math.floor(i / 4) * 272; return forme(k, x, y, 66, '#6b4423') + jeton(x, y + 122, L, 37); }).join('');
        s += ico('baby', 118, 980, 164) + ov(640, 1070, 390, 128, '#cfe3f2', '#7fa7c4', 5) + CUBES32.map(([k, a, c], i) => forme(k, 338 + i * 150, 1064 + [18, -34, 30, -30, 14][i], 54, c, a)).join('');
        return s + haut(this) + bas(this, { marque: (i, x, y) => forme(CUBES32[i][0], x, y, 20, CUBES32[i][2], CUBES32[i][1], 3) });
    },
    verifier() { return CUBES32.map(([k]) => TROUS.find(q => q[0] === k)[1]).join(''); },
    voir: ['Les formes sont tournées et n\'ont pas la couleur des trous : il faut regarder leurs côtés et leurs coins.', 'Attention aux pièges : le rond et l\'ovale, le triangle et le triangle avec un coin droit, le carré et le rectangle.'],
    solution: 'Le rectangle J, le triangle O, l\'ovale U, le carré E, l\'hexagone T.',
    pouces: ['Tourne la feuille pour remettre la forme droite.', 'La forme bleue a quatre côtés pareils. Quel est son trou ?']
};

// ─── 33. LES PATTES — combien de chaussures pour chacun ? ────────────────────
const CLIENTS = [['dog', 'C', 4], ['spider', 'T', 8], ['snake', 'L', 0], ['fourmi', 'E', 6], ['front-facing-baby-chick', 'A', 2]];
const fourmi = (x, y, k) => g(x, y, suite(3, i => p(`M-8 ${-12 + i * 18}L-52 ${-34 + i * 30}L-72 ${-20 + i * 42}`, 'none', '#4a3a5a', 8) + p(`M8 ${-12 + i * 18}L52 ${-34 + i * 30}L72 ${-20 + i * 42}`, 'none', '#4a3a5a', 8)).join('') + p('M-10 -76Q-18 -104 -36 -110M10 -76Q18 -104 36 -110', 'none', '#4a3a5a', 6) + ov(0, 66, 34, 46, '#7a6296', ENC, 5) + ov(0, 4, 20, 26, '#7a6296', ENC, 5) + ro(0, -54, 32, '#7a6296', ENC, 5) + ro(-11, -62, 6, '#fff', ENC, 2.5) + ro(11, -62, 6, '#fff', ENC, 2.5), k);
const E33 = {
    n: 33, nom: 'Le marchand de chaussures', age: 7, dur: 2, maths: ['compter', 'nombres pairs'], teinte: '#2f7a6b', reponse: 'LACET', souris: [60, 1240, 44],
    phrase: 'Chez le marchand, combien de chaussures faut-il à chacun ?',
    dessin() {
        let s = papierPeint('#eaf6f2', '#dff0ea', 1485, 84) + rr(30, 172, 990, 170, 10, '#c98d4f', ENC, 5) + suite(6, i => ico(['running-shoe', 'hiking-boot', 'high-heeled-shoe', 'mans-shoe', 'womans-boot', 'running-shoe'][i], 118 + i * 163, 262, 112)).join('') + rr(18, 330, 1014, 22, 5, '#a87038', ENC, 4);
        s += CLIENTS.map(([n, L, k], i) => { const x = [180, 525, 870, 330, 720][i], y = i < 3 ? 530 : 930; return ov(x, y + 126, 138, 24, '#bfe0d6', '#6fa798', 4) + (n === 'fourmi' ? fourmi(x, y + 14, 1) : ico(n, x, y + 14, 208)) + jeton(x, y + 194, L, 46) + rouge(ro(x + 104, y - 84, 32, '#fff', ROUGE, 4) + t(x + 104, y - 83, k, 42, ROUGE, 800)); }).join('');
        const ch = (x, y, z) => ico('running-shoe', x, y, z);
        return s + haut(this) + bas(this, { hm: 60, marque: (i, x, y) => (i === 0 ? ch(x, y, 38) + li(x - 21, y - 21, x + 21, y + 21, '#d9382c', 6) + li(x + 21, y - 21, x - 21, y + 21, '#d9382c', 6) : // zéro : une chaussure barrée ; quatre points se lisaient « 4 »
             i < 3 ? rangee(2 * i, x, y, 27, (a, b) => ch(a, b, 28)) : rangee(i, x, y - 14, 27, (a, b) => ch(a, b, 27)) + rangee(i, x, y + 14, 27, (a, b) => ch(a, b, 27))) });
    },
    verifier() { return [...CLIENTS].sort((a, b) => a[2] - b[2]).map((q, i) => { if (q[2] !== 2 * i) throw Error('pattes'); return q[1]; }).join(''); },
    voir: ['Une chaussure par patte. Sous le cadenas, on compte les chaussures : aucune, deux, quatre, six, huit.'],
    solution: 'Le serpent 0 : L. Le poussin 2 : A. Le chien 4 : C. La fourmi 6 : E. L\'araignée 8 : T.',
    pouces: ['Combien de pattes a le poussin ?', 'Sous la première case, il n\'y a aucune chaussure. Qui n\'a pas de pattes ?']
};

// ─── 34. L'AVION — un mot un peu caché par les nuages ────────────────────────
const E34 = {
    n: 34, nom: 'L\'avion', age: 7, dur: 2, maths: ['compléter une forme'], teinte: '#1f6f9f', reponse: 'BONJOUR', souris: [1008, 1240, 40],
    phrase: 'L\'avion a écrit dans le ciel, mais les nuages passent… Que dit-il ?',
    dessin() {
        const X = (i) => 118 + i * 134, Y = (i) => 470 + [26, 4, -12, -18, -12, 4, 26][i]; let s = ciel([[0, '#8fc8ec'], [.75, '#d9effb'], [1, '#d9effb']]);
        s += p('M20 640C260 560 700 560 880 330', 'none', '#fff', 13, 'stroke-dasharray="4 26" opacity=".9"') + ico('airplane', 930, 256, 190);
        // les lettres, dans l'ordre de l'alphabet et non du mot : on ne le lit pas dans le fichier
        s += [...this.reponse].map((L, i) => [L, i]).sort((a, b) => a[0].localeCompare(b[0])).map(([L, i]) => t(X(i), Y(i), L, 158, '#1f4f80', 800, 'middle', 'stroke="#1f4f80" stroke-width="3"')).join('');
        const N = [1, -1, 1, -1, 1, -1, 1].map((b, i) => [X(i) + [4, -6, 6, -10, 8, -4, -26][i], b > 0 ? Y(i) + 50 : Y(i) - 16, [.92, .86, .9, .84, .88, .86, .74][i]]); s += N.map(([x, y, k]) => nuage(x + 4, y + 7, k, '#7fb4d8', .5) + nuage(x, y, k, '#fff', 1)).join('');
        // la colline, et ceux qui lèvent la tête
        s += colline(980, 34, '#cfe8b4', 4) + colline(1080, 18, '#b6db94', 9) + ico('house', 150, 950, 130) + ico('deciduous-tree', 300, 980, 150) + ico('deciduous-tree', 940, 970, 170) + ico('boy', 520, 1090, 120) + ico('girl', 660, 1104, 120) + ico('dog', 790, 1130, 110);
        s += rouge([...this.reponse].map((L, i) => t(X(i), 700, L, 60, ROUGE, 800)).join(''));
        return s + haut(this) + bas(this, { cote: 98, gap: 16 });
    },
    verifier() { return 'BONJOUR'; },
    voir: ['On devine chaque lettre avec ce qui dépasse des nuages.'],
    solution: 'Sept lettres : B, O, N, J, O, U, R.',
    pouces: ['Avec ton doigt, finis le tour de la première lettre.', 'C\'est le mot que l\'on dit le matin.']
};

// ─── 35. LES DEUX CHAMBRES — cinq différences ────────────────────────────────
const MUR35 = [['L', 'soleil', 'lune'], ['A', 'cadre', 'cadre'], ['O', 3, 7], ['S', 'books', 'books'], ['U', 'top-hat', 'crown']], SOL35 = [['P', 'soccer-ball', 'basketball'], ['I', 'potted-plant', 'potted-plant'], ['R', 'bed', 'bed'], ['E', 'cat', 'dog'], ['T', 'chair', 'chair']];
const chose = (k, x, y) => k === 'soleil' || k === 'lune' ? rr(x - 66, y - 66, 132, 132, 6, k === 'soleil' ? '#bfe3f7' : '#3a4270', ENC, 6) + (k === 'soleil' ? ico('sun', x + 14, y - 16, 74) : ico('crescent-moon', x + 14, y - 16, 70)) + li(x, y - 66, x, y + 66, ENC, 5) + li(x - 66, y, x + 66, y, ENC, 5) : k === 'cadre' ? rr(x - 56, y - 66, 112, 132, 4, '#fff', '#8a5a2f', 11) + ico('sunflower', x, y, 84) : typeof k === 'number' ? ro(x, y, 62, '#fffdf6', ENC, 7) + suite(12, i => li(x + 48 * Math.sin(rad(30 * i)), y - 48 * Math.cos(rad(30 * i)), x + 53 * Math.sin(rad(30 * i)), y - 53 * Math.cos(rad(30 * i)), ENC, 5)).join('') + li(x, y, x, y - 40, '#2f6fd0', 6) + li(x, y, x + 27 * Math.sin(rad(30 * k)), y - 27 * Math.cos(rad(30 * k)), '#d9382c', 8) : ico(k, x, y, { bed: 196, books: 116, 'top-hat': 110, crown: 112, chair: 142 }[k] || 134);
const E35 = {
    n: 35, nom: 'Les deux chambres', age: 7, dur: 2, maths: ['observer', 'comparer'], teinte: '#2f6fa3', reponse: 'LOUPE', souris: [60, 1276, 40],
    phrase: 'Deux fois la même chambre… ou presque ! Que faut-il pour bien voir ?',
    dessin() {
        let s = rr(0, 0, 1050, 1485, 0, '#eef3fa'); for (const v of [1, 2]) { const Y = v === 1 ? 158 : 712; s += rr(24, Y, 1002, 534, 16, '#fdeec9', ENC, 6) + rr(27, Y + 330, 996, 201, 0, '#dfb587') + li(27, Y + 330, 1023, Y + 330, '#fff', 9);
            s += [MUR35, SOL35].map((R, r) => R.map((o, i) => { const x = 126 + i * 199.5, y = Y + [92, 366][r]; return chose(o[v], x, y) + ro(x, y + (r ? 122 : 104), 27, '#fffdf6', ENC, 3.5) + t(x, y + (r ? 123 : 105), o[0], 34, ENC, 800) + (o[1] !== o[2] ? rouge(rr(x - 86, y - 84, 172, 168, 20, 'none', ROUGE, 7)) : ''); }).join('')).join(''); }
        return s + haut(this) + bas(this, { cote: 112 });
    },
    verifier() { return [...MUR35, ...SOL35].filter(o => o[1] !== o[2]).map(o => o[0]).join(''); },
    voir: ['Cinq choses ont changé. On lit leurs lettres dans l\'ordre, d\'abord le mur, puis le sol.'],
    solution: 'La fenêtre L, l\'horloge O, le chapeau U, le ballon P, le chat E.',
    pouces: ['Compare les deux fenêtres.', 'Il y a cinq différences : trois au mur, deux au sol.']
};
export default [E31, E32, E33, E34, E35];

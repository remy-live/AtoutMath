import { ENC, ciel, colline, etoiles, g, halo, ico, li, lune, n1, nuage, ov, p, papierPeint, parquet, phrase, poly, rangee, ro, rouge, rr, sapin, serrure, soleil, suite, t, ROUGE } from '../outils.mjs';

// ─── M19. LA BOÎTE À ŒUFS — le braille, le vrai : K à T, c'est A à J plus un œuf ──
export const BRAILLE = { A: '1', B: '12', C: '14', D: '145', E: '15', F: '124', G: '1245', H: '125', I: '24', J: '245' }; suite(10, i => { const a = 'ABCDEFGHIJ'[i], k = 'KLMNOPQRST'[i]; BRAILLE[k] = [...BRAILLE[a], '3'].sort().join(''); return ''; });
export const boite = (L, x, y, w) => { const u = w / 2.5, h = u * 3 + w * .24; return rr(x - w / 2 + 3, y + 5, w, h, w * .12, '#000', '', 0, 'opacity=".2"') + rr(x - w / 2, y, w, h, w * .12, '#b9a78c', ENC, Math.max(2.5, w * .03)) + suite(6, i => { const c = Math.floor(i / 3), r = i % 3, X = x + (c ? 1 : -1) * u * .54, Y = y + w * .12 + u * (r + .5), plein = BRAILLE[L].includes(String(i + 1)); return ro(X, Y, u * .43, '#7d6c53', '#5e4f3a', 2) + (plein ? ov(X, Y - u * .02, u * .33, u * .39, '#fff4e0', ENC, Math.max(2, w * .022)) + ov(X - u * .1, Y - u * .15, u * .07, u * .1, '#fff') : ''); }).join(''); };
const M19 = {
    n: 19, nom: 'La boîte à œufs', niveau: 6, dur: 2, maths: ['trouver une régularité', 'un vrai code : le braille'], teinte: '#8a5a1d', reponse: 'OMELETTE',
    phrase: 'La vieille fermière n\'y voit plus, mais elle lit ses boîtes d\'œufs du bout des doigts.',
    dessin() {
        let s = rr(0, 0, 1050, 1485, 0, '#c98f55') + suite(11, i => rr(i * 97, 0, 95, 1485, 0, ['#cf9760', '#c48a50', '#ca9159'][i % 3], '#a8713a', 2)).join('') + p('M0 1260Q260 1216 525 1244T1050 1230V1485H0Z', '#e8c25e', '#b98f2c', 5) + suite(60, i => li((i * 173) % 1050, 1270 + (i * 61) % 190, (i * 173) % 1050 + 34, 1262 + (i * 61) % 190, '#cda33a', 4)).join('');
        // l'étagère : dix boîtes et leur lettre
        s += rr(28, 330, 994, 20, 4, '#8a5a2b', ENC, 3.5) + [...'ABCDEFGHIJ'].map((L, i) => boite(L, 82 + i * 98.5, 212, 76) + rr(60 + i * 98.5, 142, 44, 48, 8, '#fffdf6', ENC, 2.5) + t(82 + i * 98.5, 167, L, 32, ENC, 800)).join('');
        // l'écriteau du miel : un mot écrit deux fois
        s += rr(222, 394, 606, 200, 14, '#f6d487', '#8a5a2b', 6) + li(300, 350, 300, 394, '#5b3a1a', 5) + li(750, 350, 750, 394, '#5b3a1a', 5) + ico('honey-pot', 308, 492, 126) + [...'MIEL'].map((L, i) => boite(L, 452 + i * 98, 412, 70) + t(452 + i * 98, 562, L, 42, ENC, 800)).join('');
        // la table : huit boîtes à lire
        s += rr(56, 640, 938, 580, 18, '#8a5a2b', ENC, 5) + rr(74, 658, 902, 544, 10, '#a9713c', '#6b4423', 3) + [...this.reponse].map((L, i) => { const x = 190 + (i % 4) * 223, y = 676 + Math.floor(i / 4) * 268; return boite(L, x, y, 142) + rouge(ro(x + 78, y + 22, 25, '#fff', ROUGE, 4) + t(x + 78, y + 22, L, 32, ROUGE, 800)); }).join('');
        s += ico('chicken', 74, 1290, 104) + ico('baby-chick', 158, 1310, 54) + ico('cooking', 975, 1288, 96, false, 8);
        return s + phrase(this) + serrure(this, { cote: 78, gap: 16 });
    },
    verifier() { const inv = {}; for (const [L, k] of Object.entries(BRAILLE)) { if (inv[k]) throw Error('deux boîtes pareilles'); inv[k] = L; } return [...this.reponse].map(L => { const k = BRAILLE[L]; if ('ABCDEFGHIJ'.includes(inv[k]) || 'MIEL'.includes(inv[k])) return inv[k]; const base = inv[[...k].filter(c => c !== '3').join('')]; return 'KLMNOPQRST'['ABCDEFGHIJ'.indexOf(base)]; }).join(''); },
    voir: ['L\'étagère donne dix lettres, de A à J. L\'écriteau du miel en donne d\'autres : MIEL est écrit en lettres et en œufs.', 'Le L, c\'est le B avec un œuf de plus, en bas à gauche. Le M, c\'est le C avec ce même œuf. La règle se devine : après J, on recommence, avec un œuf en plus.', 'Avec cet œuf, A, B, C, D, E… deviennent K, L, M, N, O… et J devient T.'],
    solution: 'OMELETTE, en deux lignes de quatre boîtes. Le O est le E plus un œuf, le T est le J plus un œuf. C\'est le vrai alphabet braille.',
    pouces: ['Sur l\'écriteau, compare la boîte du L et celle du B.', 'Quel œuf a-t-on ajouté pour passer de B à L ? Et de C à M ?', 'E est la cinquième boîte. Compte cinq lettres à partir de K.']
};

// ─── M20. LA CHAUVE-SOURIS — une calculatrice lue la tête en bas ─────────────
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abfgcd' }, ENVERS = { 0: 'O', 1: 'I', 3: 'E', 4: 'H', 5: 'S', 6: 'G', 7: 'L', 8: 'B' };
const chiffre7 = (d, x, y, h, on, off, e = h * .15) => { const w = h * .52, q = { a: [0, 0, w, 0], b: [w, 0, w, h / 2], c: [w, h / 2, w, h], d: [0, h, w, h], e: [0, h / 2, 0, h], f: [0, 0, 0, h / 2], g: [0, h / 2, w, h / 2] }, k = h * .018; return Object.entries(q).map(([c, [a, b, A, B]]) => { const v = a === A, allume = d !== null && SEG[d].includes(c); if (!allume && !off) return ''; const P = v ? [[a, b + k], [a + e / 2, b + k + e / 2], [a + e / 2, B - k - e / 2], [a, B - k], [a - e / 2, B - k - e / 2], [a - e / 2, b + k + e / 2]] : [[a + k, b], [a + k + e / 2, b - e / 2], [A - k - e / 2, b - e / 2], [A - k, b], [A - k - e / 2, b + e / 2], [a + k + e / 2, b + e / 2]]; return poly(P.map(([X, Y]) => [x + X, y + Y]), allume ? on : off, allume ? on : '#8fa883', 1.6); }).join(''); };
// pendue par les pattes, les ailes repliées, la tête en bas
const chauveSouris = (x, y) => g(x, y, li(-16, -4, -16, 44, ENC, 9) + li(16, -4, 16, 44, ENC, 9) + p('M-16 0q-11 5 -14 -5M16 0q11 5 14 -5', 'none', ENC, 6) + ov(0, 118, 50, 86, '#6d4c86', ENC, 5) + p('M-14 38Q-96 78 -84 168Q-76 226 -34 246Q-8 170 -14 38Z', '#8c67a8', ENC, 5) + p('M14 38Q96 78 84 168Q76 226 34 246Q8 170 14 38Z', '#8c67a8', ENC, 5) + p('M-30 90Q-62 130 -56 196M30 90Q62 130 56 196', 'none', '#5d3f75', 4) + poly([[-38, 262], [-44, 322], [-8, 288]], '#6d4c86', ENC, 5) + poly([[38, 262], [44, 322], [8, 288]], '#6d4c86', ENC, 5) + ro(0, 244, 46, '#6d4c86', ENC, 5) + ro(-17, 254, 11, '#fff', ENC, 3.5) + ro(17, 254, 11, '#fff', ENC, 3.5) + ro(-17, 258, 4.6, ENC) + ro(17, 258, 4.6, ENC) + p('M-13 222Q0 212 13 222', 'none', ENC, 4.5) + poly([[-9, 219], [-3, 219], [-6, 208]], '#fff', ENC, 1.8) + poly([[9, 219], [3, 219], [6, 208]], '#fff', ENC, 1.8)), bol = p('M-52 -14H52Q50 34 14 42V50H-14V42Q-50 34 -52 -14Z', '#fff', ENC, 4) + p('M-50 2Q0 12 50 2', 'none', '#2f6fd0', 9) + ov(0, -14, 52, 9, '#c98d4f', ENC, 4) + p('M-20 -32q-8 -9 0 -18t0 -18M4 -32q-8 -9 0 -18t0 -18M28 -32q-8 -9 0 -18t0 -18', 'none', '#8a93a5', 4);
const T20 = [456789, 256916];
const M20 = {
    n: 20, nom: 'La chauve-souris', niveau: 6, dur: 2, maths: ['addition posée', 'retournement d\'un demi-tour'], teinte: '#3b2f63', reponse: 'SOLEIL',
    phrase: 'La chauve-souris lit le résultat de l\'addition, pousse un cri, et file se cacher.',
    dessin() {
        let s = papierPeint('#4a3f73', '#443a6b', 1080, 96) + parquet(1080, '#5b4030', '#4a3324') + rr(690, 150, 300, 330, 10, '#16224a', '#2b2246', 10) + etoiles(22, 706, 166, 974, 460, 3) + lune(890, 250, 42) + rr(836, 150, 9, 330, 0, '#2b2246') + rr(690, 310, 300, 9, 0, '#2b2246');
        // la poutre et la chauve-souris, la tête en bas
        s += rr(0, 112, 1050, 26, 0, '#2f2140', ENC, 3) + chauveSouris(352, 138) + p('M322 446L280 612M384 446L520 612', 'none', '#fff', 4, 'stroke-dasharray="3 15" opacity=".5"');
        // le dessin de la chauve-souris : un bol et 708… à l'envers
        s += rr(716, 540, 250, 218, 8, '#fffdf6', ENC, 4, 'transform="rotate(4 840 650)"') + g(840, 650, `<g transform="translate(0 -44) rotate(180)">${bol}</g>` + rr(-84, 24, 168, 74, 10, '#c6dcb2', ENC, 3) + [7, 0, 8].map((d, i) => chiffre7(d, -54 + i * 44, 37, 48, '#22331a', '')).join(''), 1, 4) + ro(848, 536, 9, '#c0392b', ENC, 2.5);
        // la calculatrice : l'addition, et un écran éteint à colorier
        s += rr(66, 604, 580, 640, 40, '#000', '', 0, 'opacity=".28"') + rr(56, 592, 580, 640, 40, '#dfe3ec', ENC, 6) + rr(86, 622, 520, 336, 18, '#c6dcb2', ENC, 5);
        const ligne7 = (v, y, h) => [...String(v)].map((d, i) => chiffre7(+d, 184 + i * 66, y, h, '#22331a', '')).join(''); s += ligne7(T20[0], 642, 70) + ligne7(T20[1], 738, 70) + p('M116 773H150M133 756V790', 'none', '#22331a', 8) + li(108, 832, 588, 832, '#22331a', 6) + suite(6, i => chiffre7(null, 184 + i * 66, 856, 78, '', '#b7cfa3')).join('') + rouge([...String(T20[0] + T20[1])].map((d, i) => chiffre7(+d, 184 + i * 66, 856, 78, ROUGE, '')).join(''));
        s += suite(16, i => { const c = '789÷456×123−0,=+'[i], X = 98 + (i % 4) * 126, Y = 982 + Math.floor(i / 4) * 60; return rr(X, Y, 112, 50, 12, i % 4 === 3 ? '#f2a03d' : c === '=' ? '#6a9bd8' : '#fff', ENC, 3) + t(X + 56, Y + 26, c, 30, ENC, 800); }).join('');
        s += ico('pencil', 800, 1130, 120, false, -20) + ico('books', 930, 1180, 130);
        return s + phrase(this) + serrure(this, { cote: 92 });
    },
    verifier() { const f = (n) => [...String(n)].reverse().map(d => ENVERS[d]).join(''); if (f(708) !== 'BOL') throw Error('exemple'); return f(T20[0] + T20[1]); },
    voir: ['La chauve-souris est pendue par les pattes : elle voit tout la tête en bas.', 'Son dessin, à droite, montre un bol à l\'envers et le nombre 708. En tournant la feuille d\'un demi-tour, le bol se remet droit, et 708 se lit BOL.', 'Le résultat s\'écrit sur l\'écran éteint, en coloriant les barres. Puis on tourne la feuille.'],
    solution: '456 789 + 256 916 = 713 705. Feuille retournée, on lit SOLEIL : de quoi faire fuir une chauve-souris.',
    pouces: ['Fais l\'addition et colorie les barres du résultat sur l\'écran.', 'Dans quel sens la chauve-souris regarde-t-elle l\'écran ?', 'Tourne la feuille et regarde le petit dessin : 708, c\'est un…']
};

// ─── M21. LES OISEAUX — cinq fils, onze hauteurs, onze lames ─────────────────
const LAMES = ['R', 'owl', 'L', 'I', 'M', 'O', 'A', 'E', 'parrot', 'D', 'N'], AIR = [4, 7, 2, 5, 9, 3, 7]; // de la plus longue à la plus courte ; la hauteur de chaque oiseau
const M21 = {
    n: 21, nom: 'Les oiseaux', niveau: 6, dur: 2, maths: ['repérage sur un axe gradué', 'ranger des longueurs'], teinte: '#2a6f97', reponse: 'MELODIE',
    phrase: 'Sept petits oiseaux se posent sur les fils, et le vieux xylophone connaît la chanson.',
    dessin() {
        const Y = (h) => 640 - (h - 1) * 41, X = (i) => 330 + i * 101; let s = ciel([[0, '#9bd6ee'], [.55, '#e4f5f7'], [1, '#e4f5f7']]) + soleil(930, 205, 44) + nuage(520, 170, .8) + nuage(170, 190, .6) + colline(800, 26, '#a9d089', 4) + colline(850, 20, '#8cc06a', 9);
        s += [44, 1006].map(x => rr(x - 12, 208, 24, 640, 4, '#8a5a2b', ENC, 4) + rr(x - 34, 232, 68, 14, 4, '#6b4423', ENC, 3)).join('') + suite(5, i => p(`M44 ${Y(2 * i + 1)}H1006`, 'none', '#2b3345', 5)).join('');
        // la chouette et le perroquet : deux repères, sur les fils et sur les lames
        s += [[1, 'owl', 118], [8, 'parrot', 214]].map(([h, n, x]) => ro(x, Y(h), 39, '#fff6da', ENC, 4) + ico(n, x, Y(h), 58)).join('');
        s += AIR.map((h, i) => { const x = X(i), y = Y(h), c = '#e4572e'; return ov(x - 34, y + 1, 15, 8, c, ENC, 3, `transform="rotate(${-16} ${x - 34} ${y + 1})"`) + ro(x, y, 31, c, ENC, 4) + ov(x - 6, y + 9, 15, 11, '#fff', '', 0, 'opacity=".55"') + ro(x + 12, y - 8, 6.5, '#fff', ENC, 2.5) + ro(x + 13.5, y - 8, 2.6, ENC) + poly([[x + 28, y - 9], [x + 47, y - 3], [x + 28, y + 5]], '#f6b93b', ENC, 2.5) + rouge(ro(x, y - 58, 20, '#fff', ROUGE, 4) + t(x, y - 58, LAMES[h], 26, ROUGE, 800)); }).join('');
        // le xylophone : onze lames, de la plus longue à la plus courte
        const L = (i) => 366 - i * 21; s += poly([[58, 868], [992, 940], [992, 962], [58, 890]], '#7a4b28', ENC, 4) + poly([[58, 1206], [992, 1086], [992, 1064], [58, 1184]], '#7a4b28', ENC, 4) + LAMES.map((c, i) => { const x = 98 + i * 85.5, h = L(i), y = 1036 - h / 2; return rr(x - 34 + 4, y + 6, 68, h, 10, '#000', '', 0, 'opacity=".2"') + rr(x - 34, y, 68, h, 10, ['#d9a05a', '#cf9450'][i % 2], ENC, 4) + ro(x, y + 18, 6, '#5b3a1a') + ro(x, y + h - 18, 6, '#5b3a1a') + (c.length > 1 ? ro(x, 1036, 33, '#fff6da', ENC, 3) + ico(c, x, 1036, 50) : t(x, 1038, c, 46, ENC, 800)); }).join('');
        s += g(880, 1210, li(-150, 24, 20, -10, '#8a5a2b', 11) + ro(34, -13, 22, '#e4572e', ENC, 4));
        return s + phrase(this) + serrure(this, { cote: 86, gap: 18 });
    },
    verifier() { const a = LAMES.indexOf('owl'), b = LAMES.indexOf('parrot'); if (b - a !== 8 - 1) throw Error('repères'); return AIR.map(h => LAMES[a + (h - 1)]).join(''); },
    voir: ['Les oiseaux sont sur un fil ou juste entre deux fils : avec le dessus et le dessous, cela fait onze hauteurs. Le xylophone a onze lames.', 'La chouette et le perroquet sont à la fois sur les fils et sur les lames : ils disent quelle hauteur va avec quelle lame.', 'Plus l\'oiseau est haut, plus la lame est courte. Comme en musique : une lame courte sonne plus aigu.'],
    solution: 'En comptant de la chouette (1) : hauteurs 4, 7, 2, 5, 9, 3, 7. On lit M, E, L, O, D, I, E.',
    pouces: ['Où retrouves-tu la chouette et le perroquet ?', 'De la chouette au perroquet, compte les hauteurs : fil, entre deux, fil… Puis compte les lames.', 'L\'oiseau juste au-dessus de la chouette, entre deux fils, c\'est la lame juste à droite de la chouette.']
};

// ─── M22. LES CERCEAUX — trois propriétés, sept régions ──────────────────────
const CERCLES = [[388, 470], [662, 470], [525, 706]], RAYON = 226; // ailes, rayures, eau
const REGIONS = { A: [1, 0, 0], R: [0, 1, 0], E: [0, 0, 1], Z: [1, 1, 0], P: [1, 0, 1], T: [0, 1, 1], O: [1, 1, 1], M: [0, 0, 0] }, OU = { A: [276, 398], R: [774, 398], E: [525, 846], Z: [525, 372], P: [386, 622], T: [664, 622], O: [525, 552], M: [96, 700] };
const TROUPE = [['clown-fish', [0, 1, 1]], ['zebra', [0, 1, 0]], ['eagle', [1, 0, 0]], ['duck', [1, 0, 1]], ['dolphin', [0, 0, 1]], ['honeybee', [1, 1, 0]], ['spouting-whale', [0, 0, 1]]];
const poissonClown = (x, y, z) => g(x, y, poly([[-38, 0], [-62, -22], [-62, 22]], '#f07a2a', ENC, 3) + ov(0, 0, 44, 28, '#f07a2a', ENC, 3) + p('M-16 -26Q-8 0 -16 26L-2 28Q6 0 -2 -28Z', '#fff', ENC, 2.5) + p('M16 -24Q24 0 16 24L27 20Q34 0 27 -20Z', '#fff', ENC, 2.5) + p('M-32 -16Q-28 0 -32 16L-24 21Q-19 0 -24 -21Z', '#fff', ENC, 2.5) + ro(35, -6, 4.5, ENC), z / 110);
const bete = (n, x, y, z) => (n === 'clown-fish' ? poissonClown(x, y, z) : ico(n, x, y, z));
const badge = (k, x, y) => ro(x, y, 50, '#fffdf6', ENC, 5) + (k === 0 ? [1, -1].map(q => g(x, y + 2, `<g transform="scale(${q} 1)">` + p('M5 16Q2 -14 22 -24Q40 -28 42 -16Q42 -8 36 -6Q38 2 28 4Q28 12 18 12Q14 18 5 16Z', '#dfe9f5', ENC, 3) + p('M12 6Q18 -6 32 -12', 'none', ENC, 2.5) + '</g>')).join('') : k === 1 ? ro(x, y, 33, '#fff', ENC, 3.5) + p(`M${x - 28} ${y - 8}Q${x - 14} ${y - 20} ${x - 14} ${y - 29}M${x - 31} ${y + 12}Q${x - 6} ${y - 2} ${x + 4} ${y - 32}M${x - 18} ${y + 27}Q${x + 6} ${y + 10} ${x + 21} ${y - 25}M${x + 4} ${y + 32}Q${x + 22} ${y + 14} ${x + 32} ${y - 6}`, 'none', ENC, 7.5) : p(`M${x - 34} ${y - 12}q8.5 -11 17 0t17 0t17 0t17 0M${x - 34} ${y + 4}q8.5 -11 17 0t17 0t17 0t17 0M${x - 34} ${y + 20}q8.5 -11 17 0t17 0t17 0t17 0`, 'none', '#2f6fd0', 5.5));
const M22 = {
    n: 22, nom: 'Les cerceaux', niveau: 6, dur: 2, maths: ['classer', 'et, ou, non'], teinte: '#a62a3a', reponse: 'TRAPEZE',
    phrase: 'Au cirque, chaque animal entre dans tous les cerceaux qui lui ressemblent, et dans aucun autre.',
    dessin() {
        let s = rr(0, 0, 1050, 1485, 0, '#f7ead0') + suite(15, i => poly([[525, -260], [i * 100 - 230, 1000], [i * 100 - 180, 1000]], '#d9485a', '')).join('') + rr(0, 0, 1050, 1000, 0, '#fff7e6', '', 0, 'opacity=".62"') + p('M0 960Q525 900 1050 960V1485H0Z', '#e3b873', '#b98a44', 5) + suite(40, i => ro((i * 263) % 1050, 990 + (i * 97) % 480, 4, '#cf9f58')).join('');
        // les trois cerceaux
        s += CERCLES.map(([x, y], i) => ro(x, y, RAYON, ['#f2c230', '#8a93a5', '#4fb3cf'][i], '', 0, 'opacity=".2"')).join('') + CERCLES.map(([x, y], i) => ro(x, y, RAYON, 'none', ENC, 19) + ro(x, y, RAYON, 'none', ['#f2c230', '#c9ced8', '#4fb3cf'][i], 12) + ro(x, y, RAYON, 'none', ENC, 12, `stroke-dasharray="${['4 40', '20 20', '0 24'][i]}" stroke-linecap="round" opacity=".55"`)).join('');
        s += badge(0, 232, 300) + badge(1, 818, 300) + badge(2, 700, 852);
        s += Object.entries(OU).map(([L, [x, y]]) => ro(x, y, 33, '#fffdf6', ENC, 4) + t(x, y + 1, L, 42, ENC, 800)).join('');
        // déjà entrés : la chouette, le tigre, le poisson ; et l'éléphant, dehors
        s += ico('owl', 262, 510, 92) + ico('tiger', 792, 510, 104) + ico('fish', 452, 826, 82) + ico('elephant', 112, 826, 142);
        // ceux qui attendent, avec leurs balles
        s += TROUPE.map(([n], i) => { const x = 84 + i * 147, y = 1090; return ov(x, y + 62, 58, 11, '#000', '', 0, 'opacity=".16"') + bete(n, x, y, 114) + (i < 4 ? rangee(i + 1, x, y + 96, 27, (a, b) => ro(a, b, 11, '#e4572e', ENC, 2.5)) : rangee(4, x, y + 90, 27, (a, b) => ro(a, b, 11, '#e4572e', ENC, 2.5)) + rangee(i - 3, x, y + 117, 27, (a, b) => ro(a, b, 11, '#e4572e', ENC, 2.5))) + rouge(ro(x + 44, y - 58, 21, '#fff', ROUGE, 4) + t(x + 44, y - 58, this.reponse[i], 27, ROUGE, 800)); }).join('');
        return s + phrase(this) + serrure(this, { cote: 84, gap: 20, hm: 46, marque: (i, x, y) => (i < 4 ? rangee(i + 1, x, y, 19, (a, b) => ro(a, b, 7.6, '#e4572e', ENC, 2)) : rangee(4, x, y - 9.5, 19, (a, b) => ro(a, b, 7.6, '#e4572e', ENC, 2)) + rangee(i - 3, x, y + 9.5, 19, (a, b) => ro(a, b, 7.6, '#e4572e', ENC, 2))), bande: '#fffdf6' });
    },
    verifier() { for (const [L, [x, y]] of Object.entries(OU)) CERCLES.forEach(([a, b], i) => { const d = Math.hypot(x - a, y - b); if ((d < RAYON) !== !!REGIONS[L][i] || Math.abs(d - RAYON) < 42) throw Error('lettre ' + L + ' mal placée'); }); return TROUPE.map(([, q]) => Object.keys(REGIONS).find(L => REGIONS[L].every((v, i) => v === q[i]))).join(''); },
    voir: ['Chaque cerceau a son signe : des ailes, des rayures, de l\'eau. Quatre animaux sont déjà à leur place et le confirment.', 'Le canard a des ailes et vit sur l\'eau : il va dans les deux cerceaux à la fois, donc dans leur partie commune.', 'Les balles donnent l\'ordre de passage, de une à sept. Deux animaux vont au même endroit.'],
    solution: 'Poisson-clown (rayures et eau) T, zèbre (rayures) R, aigle (ailes) A, canard (ailes et eau) P, dauphin (eau) E, abeille (ailes et rayures) Z, baleine (eau) E : TRAPEZE.',
    pouces: ['Pourquoi le tigre est-il dans le cerceau de droite, et l\'éléphant dehors ?', 'Un animal peut entrer dans deux cerceaux à la fois.', 'L\'abeille a des ailes et des rayures : cherche la région qui est dans ces deux cerceaux, mais pas dans l\'eau.']
};
export default [M19, M20, M21, M22];

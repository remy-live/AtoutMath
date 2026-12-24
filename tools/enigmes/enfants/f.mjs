import { ENC, ROUGE, bas, g, haut, ico, jeton, li, n1, ov, p, papierPeint, parquet, poly, rad, ro, rouge, rr, signe, suite, t } from '../outils-enfants.mjs';

// ─── 26. LES SIROPS — du presque vide au plein ───────────────────────────────
const VERRES = [['T', 4, 'cat-face'], ['M', 1, 'dog-face'], ['H', 5, 'pig-face'], ['N', 3, 'frog'], ['E', 6, 'bear'], ['E', 2, 'rabbit-face']], NIVEAUX = [0, .1, .28, .46, .62, .78, .96];
const verre = (x, y, w, h, q, c = '#6bbf59') => { const b = w * .36, L = (v) => b + (w / 2 - b) * v; return poly([[x - L(q), y - h * q], [x + L(q), y - h * q], [x + b, y], [x - b, y]], c, '') + (q > .2 ? li(x - L(q) + 3, y - h * q, x + L(q) - 3, y - h * q, '#3f8a34', Math.max(2, w * .035)) : '') + p(`M${n1(x - w / 2)} ${n1(y - h)}L${n1(x - b)} ${n1(y)}H${n1(x + b)}L${n1(x + w / 2)} ${n1(y - h)}`, 'none', ENC, Math.max(2.5, w * .04)); };
const E26 = {
    n: 26, nom: 'Les sirops', age: 7, dur: 1, maths: ['ranger par hauteur'], teinte: '#2f7a4d', reponse: 'MENTHE', souris: [40, 1236, 42],
    phrase: 'Qui a presque fini son sirop ? Qui n\'y a pas encore touché ?',
    dessin() {
        let s = papierPeint('#fff7e3', '#fdf0cf', 1485, 84) + suite(2, r => rr(0, 656 + r * 520, 1050, 30, 4, '#c98d4f', ENC, 5)).join('');
        s += VERRES.map(([L, k, a], i) => { const x = 184 + (i % 3) * 341, y = 654 + Math.floor(i / 3) * 520; return ico(a, x - 82, y - 372, 128) + li(x + 6, y - 40, x + 74, y - 360, '#d9382c', 13) + verre(x + 28, y - 4, 196, 262, NIVEAUX[k]) + jeton(x - 104, y - 62, L, 44); }).join('');
        return s + haut(this) + bas(this, { cote: 108, gap: 22, marque: (i, x, y) => verre(x, y + 21, 44, 42, NIVEAUX[i + 1]) });
    },
    verifier() { return [...VERRES].sort((a, b) => a[1] - b[1]).map(q => q[0]).join(''); },
    voir: ['On range les verres du moins rempli au plus rempli, comme sous le cadenas.'],
    solution: 'Du presque vide au plein : M, E, N, T, H, E. C\'est du sirop de menthe.',
    pouces: ['Quel animal a presque tout bu ?', 'Regarde les petits verres sous les cases : ils se remplissent peu à peu.']
};

// ─── 27. LES CRAYONS — la longueur se compte en carreaux ─────────────────────
const CRAYONS = [['S', 7, 1, '#4aa3df'], ['N', 10, 7, '#e4572e'], ['D', 5, 3, '#6bbf59'], ['I', 9, 9, '#f2b134'], ['E', 6, 1, '#b06bc9'], ['S', 8, 6, '#e06a9a']]; // lettre, longueur, premier carreau, couleur
const E27 = {
    n: 27, nom: 'Les crayons', age: 7, dur: 1, maths: ['comparer des longueurs', 'compter des carreaux'], teinte: '#2f5fa8', reponse: 'DESSIN', souris: [1012, 1240, 40],
    phrase: 'Le plus petit crayon est celui qui a le plus travaillé. Qu\'ont-ils fait ?',
    dessin() {
        const u = 50, X = 50, Y = 180; let s = rr(0, 0, 1050, 1485, 0, '#eef3fa') + rr(X, Y, 19 * u, 21 * u, 0, '#fff') + suite(20, i => li(X + i * u, Y, X + i * u, Y + 21 * u, '#b9cde6', 2.4)).join('') + suite(22, i => li(X, Y + i * u, X + 19 * u, Y + i * u, '#b9cde6', 2.4)).join('');
        s += CRAYONS.map(([L, n, c0, c], i) => { const x = X + c0 * u, y = Y + (2 + i * 3.5) * u, w = n * u, h = 34; return poly([[x, y], [x + u, y - h], [x + u, y + h]], '#f6dcb2', ENC, 5) + poly([[x, y], [x + u * .34, y - h * .34], [x + u * .34, y + h * .34]], c, ENC, 3) + rr(x + u, y - h, w - 2 * u, 2 * h, 0, c, ENC, 5) + li(x + u, y - h * .34, x + w - u, y - h * .34, '#00000022', 4) + li(x + u, y + h * .34, x + w - u, y + h * .34, '#00000022', 4) + rr(x + w - u, y - h, u * .46, 2 * h, 0, '#c9d1da', ENC, 5) + p(`M${x + w - u * .54} ${y - h}H${x + w - 12}Q${x + w} ${y - h} ${x + w} ${y - h + 12}V${y + h - 12}Q${x + w} ${y + h} ${x + w - 12} ${y + h}H${x + w - u * .54}Z`, '#f4a6b8', ENC, 5) + jeton(x + u + (w - 2 * u) / 2, y, L, 30) + rouge(t(x + w + 30, y, n, 40, ROUGE, 800)); }).join('');
        return s + haut(this) + bas(this, { cote: 110, gap: 22, marque: (i, x, y) => { const w = 34 + i * 12, a = x - w / 2; return poly([[a, y], [a + 12, y - 9], [a + 12, y + 9]], '#f6dcb2', ENC, 2.5) + rr(a + 12, y - 9, w - 12, 18, 2, '#8792a3', ENC, 2.5); } });
    },
    verifier() { for (const [, n, c0] of CRAYONS) if (c0 + n > 19) throw Error('crayon trop long'); return [...CRAYONS].sort((a, b) => a[1] - b[1]).map(q => q[0]).join(''); },
    voir: ['Les crayons ne commencent pas au même endroit : on compte leurs carreaux.', 'Sous le cadenas, les crayons grandissent.'],
    solution: '5 carreaux D, 6 E, 7 S, 8 S, 9 I, 10 N.',
    pouces: ['Combien de carreaux mesure le crayon vert ?', 'Écris la longueur à côté de chaque crayon, puis range-les.']
};

// ─── 28. LES COLLIERS — continuer un rythme ──────────────────────────────────
const COLLIERS = [[[0, 2, 0, 2, 0, 2, 0, 2], 7], [[1, 1, 0, 1, 1, 0, 1, 1, 0], 8], [[3, 4, 2, 3, 4, 2, 3, 4], 6], [[1, 4, 1, 4, 1, 4, 1, 4], 3], [[0, 3, 1, 0, 3, 1, 0, 3], 5]], PERLES = [[4, 'O'], [2, 'B'], [5, 'E'], [0, 'I'], [6, 'R'], [1, 'U'], [3, 'J']]; // les perles, et la place de celle qui manque
const E28 = {
    n: 28, nom: 'Les colliers', age: 7, dur: 2, maths: ['continuer une suite'], teinte: '#8a3f86', reponse: 'BIJOU', souris: [1010, 1014, 42],
    phrase: 'Chaque collier a perdu une perle. Laquelle ?',
    dessin() {
        let s = papierPeint('#f8effa', '#f3e5f6', 1485, 84);
        s += COLLIERS.map(([L, m], j) => { const y = 214 + j * 158, n = L.length, e = Math.min(112, 900 / n), X = (i) => 525 + (i - (n - 1) / 2) * e, Y = (i) => y + 34 - 34 * ((i - (n - 1) / 2) / (n / 2)) ** 2; return p(`M${n1(X(-.62))} ${n1(Y(-.62) - 30)}Q525 ${n1(y + 74)} ${n1(X(n - .38))} ${n1(Y(n - .38) - 30)}`, 'none', '#8a5a2f', 5) + L.map((k, i) => (i === m ? ro(X(i), Y(i), 42, '#fffdf6', ENC, 4, 'stroke-dasharray="11 8"') + rouge(signe(k, X(i), Y(i), 25, ROUGE)) : signe(k, X(i), Y(i), 32))).join(''); }).join('');
        s += rr(26, 1030, 998, 208, 24, '#c98d4f', ENC, 6) + PERLES.map(([k, L], i) => { const x = 100 + i * 141.6; return rr(x - 62, 1048, 124, 172, 14, '#fbeed5', ENC, 4) + signe(k, x, 1100, 32) + t(x, 1180, L, 52, ENC, 800); }).join('');
        return s + haut(this) + bas(this);
    },
    verifier() { return COLLIERS.map(([L, m]) => { const per = [2, 3].find(q => L.every((k, i) => i === m || i + q === m || i + q >= L.length || L[i + q] === k)); const v = m >= per ? L[m - per] : L[m + per]; if (v !== L[m]) throw Error('rythme'); return PERLES.find(q => q[0] === v)[1]; }).join(''); },
    voir: ['Sur chaque collier, le même groupe de perles se répète.', 'La perle qui manque est dans la boîte, avec sa lettre.'],
    solution: 'Le carré B, le rond I, l\'étoile J, le cœur O, le triangle U.',
    pouces: ['Lis le premier collier à voix haute : rond, carré, rond, carré…', 'Quelle forme vient dans le trou ? Cherche-la dans la boîte.']
};

// ─── 29. LA PENDULE — quatre heures à lire ───────────────────────────────────
const TOUR29 = ['N', 'S', 'I', 'A', 'M', 'R', 'O', 'D', 'T', 'I', 'L', 'E'], HEURES = [4, 9, 7, 2];
const cadran = (x, y, r, h, o = {}) => ro(x + 4, y + 8, r, '#000', '', 0, 'opacity=".16"') + ro(x, y, r, '#fffdf6', o.c || ENC, r * .07) + suite(12, i => t(x + r * .76 * Math.sin(rad(30 * i)), y - r * .76 * Math.cos(rad(30 * i)), i || 12, r * .21, ENC, 800)).join('') + (h ? li(x, y, x, y - r * .56, '#2f6fd0', r * .055) + li(x, y, x + r * .36 * Math.sin(rad(30 * h)), y - r * .36 * Math.cos(rad(30 * h)), '#d9382c', r * .1) + ro(x, y, r * .07, ENC) : '');
const E29 = {
    n: 29, nom: 'La pendule', age: 7, dur: 2, maths: ['lire l\'heure'], teinte: '#8a4b12', reponse: 'MIDI', souris: [60, 1000, 46],
    phrase: 'À chaque heure, sa lettre. Et quand passe-t-on à table ?',
    dessin() {
        let s = papierPeint('#fdf3e3', '#f9ead2', 1485, 84) + cadran(525, 576, 292, 0, { c: '#8a4b12' }) + TOUR29.map((L, i) => jeton(525 + 366 * Math.sin(rad(30 * i)), 576 - 366 * Math.cos(rad(30 * i)), L, 40, '#ffe9b0')).join('') + ico('cat-face', 525, 576, 190);
        s += rr(24, 1010, 1002, 258, 26, '#e2ad72', ENC, 5) + HEURES.map((h, i) => { const x = 150 + i * 250; return cadran(x, 1139, 104, h) + rouge(ro(x + 86, 1050, 28, '#fff', ROUGE, 4) + t(x + 86, 1051, TOUR29[h], 36, ROUGE, 800)); }).join('');
        return s + haut(this) + bas(this, { cote: 118 });
    },
    verifier() { return HEURES.map(h => TOUR29[h]).join(''); },
    voir: ['Quatre petites pendules, quatre heures. La grande pendule donne la lettre de chaque heure.', 'La petite aiguille, en rouge, montre l\'heure.'],
    solution: '4 heures M, 9 heures I, 7 heures D, 2 heures I.',
    pouces: ['Quelle heure est-il sur la première petite pendule ?', 'Il est 4 heures : quelle lettre est à côté du 4 ?']
};

// ─── 30. LE MIROIR — un mot à l'envers ───────────────────────────────────────
const E30 = {
    n: 30, nom: 'Le miroir', age: 7, dur: 2, maths: ['symétrie', 'gauche et droite'], teinte: '#5b3f94', reponse: 'PRINCE', souris: [1004, 1240, 42],
    phrase: 'Devant son miroir, la grenouille se voit autrement…',
    dessin() {
        let s = papierPeint('#f1ecfa', '#e9e1f6', 1130, 84) + parquet(1130, '#c9a06c', '#b98a55');
        // le grand miroir
        s += ov(525, 1150, 400, 26, '#000', '', 0, 'opacity=".16"') + p('M130 1140V560C130 300 300 176 525 176S920 300 920 560V1140Z', '#e8bd4f', ENC, 7) + p('M176 1096V566C176 336 324 222 525 222S874 336 874 566V1096Z', '#dff1fa', ENC, 6) + p('M230 700L430 330M300 800L470 480M640 1040L790 760', 'none', '#fff', 20, 'opacity=".75"') + suite(9, i => ro(150 + (i % 2) * 750, 640 + Math.floor(i / 2) * 110, 11, '#b8860b', ENC, 3)).join('') + ico('sparkles', 330, 400, 90) + ico('sparkles', 742, 420, 70);
        // le mot, retourné lettre par lettre
        const R = [...this.reponse].reverse(); s += R.map((L, i) => `<g transform="translate(${n1(525 + (i - 2.5) * 104)} 650) scale(-1 1)">` + t(0, 0, L, 142, '#5b3f94', 800) + '</g>').join('');
        // la grenouille, et son reflet à la couronne
        s += `<g transform="translate(1050 0) scale(-1 1)" opacity=".5">${ico('frog', 560, 930, 210)}</g>` + g(490, 818, p('M-64 34L-74 -28L-36 2L0 -48L36 2L74 -28L64 34Z', '#ffd34d', ENC, 5) + ro(0, -54, 8, '#d9382c', ENC, 3) + ro(-74, -32, 7, '#d9382c', ENC, 3) + ro(74, -32, 7, '#d9382c', ENC, 3), 1.1) + ico('frog', 232, 1116, 236) + ico('rose', 372, 1160, 110);
        return s + haut(this) + bas(this, { cote: 110, gap: 22 });
    },
    verifier() { return 'PRINCE'; },
    voir: ['Dans un miroir, tout est à l\'envers : le mot se lit de droite à gauche. On peut poser un petit miroir à côté de la feuille.'],
    solution: 'À l\'endroit, on lit PRINCE : comme dans le conte.',
    pouces: ['Regarde bien le R : il est retourné.', 'Commence à lire par la droite.']
};
export default [E26, E27, E28, E29, E30];

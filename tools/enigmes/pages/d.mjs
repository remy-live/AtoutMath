import { ABC, ENC, alphabet, cable, cadenas, ciel, colline, degrade, etoile, etoiles, fil, flocons, flou, frac, g, halo, ico, large, li, ligne, lune, maison, n1, nb, note, nuage, ov, p, papierPeint, para, parquet, pince, plaque, poli, poly, rad, rang, ro, rogne, rouge, rr, sapin, signe, soleil, suite, t, vide } from '../outils.mjs';

// ─── 9. LES FLOCONS À LA FENÊTRE ────────────────────────────────────────────
const AXES = [6, 4, 5, 3, 8, 2, 0];
const flocon = (k, x, y, r) => { const n = AXES[k], b = '#ffffff', c = '#6ea8d8'; let s = '';
    if (n === 0) s = suite(6, i => g(0, 0, p(`M0 0Q${n1(r * .55)} ${n1(-r * .25)} ${n1(r * .35)} ${n1(-r)}Q${n1(-r * .05)} ${n1(-r * .55)} 0 0Z`, b, c, 3.5), 1, i * 60)).join('') + ro(0, 0, r * .13, c);
    else if (n === 2) s = p(`M0 ${-r}Q${n1(r * .62)} 0 0 ${r}Q${n1(-r * .62)} 0 0 ${-r}Z`, b, c, 3.5) + p(`M${n1(-r * .78)} 0L0 ${n1(-r * .2)}L${n1(r * .78)} 0L0 ${n1(r * .2)}Z`, '#d9ecfb', c, 3.5) + ro(0, -r * .58, r * .1, c) + ro(0, r * .58, r * .1, c);
    else { s = suite(n, i => g(0, 0, li(0, 0, 0, -r, c, 9) + li(0, 0, 0, -r, b, 4) + p(`M${n1(-r * .24)} ${n1(-r * .92)}L0 ${n1(-r * .66)}L${n1(r * .24)} ${n1(-r * .92)}`, 'none', c, 8) + p(`M${n1(-r * .24)} ${n1(-r * .92)}L0 ${n1(-r * .66)}L${n1(r * .24)} ${n1(-r * .92)}`, 'none', b, 3.5), 1, i * 360 / n)).join('') + p('M' + poli(0, 0, r * .42, n, -90 + 180 / n).map(q => q.map(n1).join(' ')).join('L') + 'Z', b, c, 3.5) + p('M' + poli(0, 0, r * .22, n).map(q => q.map(n1).join(' ')).join('L') + 'Z', '#d9ecfb', c, 3); }
    return g(x, y, s); };
const BUEE = [[0, '×', 3, 18], [2, '+', 6, 5], [0, '+', 4, 14], [2, '−', 1, 1], [4, '+', 2, '×', 5, 18], [4, '÷', 5, 4]];
const P9 = {
    n: 9, titre: 'Les flocons à la fenêtre', type: 'guirlande', niveau: 6, maths: ['axes de symétrie', 'priorité de la multiplication'], teinte: '#2b6ca3', reponse: 'RENARD', libelle: 'Qui est passé cette nuit ?',
    histoire: 'Ce matin, il y a des traces dans la neige, sous la fenêtre. Lina, qui a tout vu, ne veut rien dire : elle a écrit six calculs dans la buée. Chaque signe y remplace un flocon de la guirlande… ou plutôt son nombre d\'axes de symétrie.',
    dessin() {
        let s = papierPeint('#c98f6b', '#c0845f', 1485, 70);
        // la fenêtre
        const F = degrade([[0, '#1f3f73'], [.62, '#5d8bc0'], [1, '#b9d2ea']]); s += F.d + rr(80, 236, 890, 836, 6, '#f7f3ea', ENC, 4) + rr(110, 262, 830, 784, 2, F.u, ENC, 3);
        s += rogne('M110 262H940V1046H110Z', colline(890, 26, '#dfe9f5', 21, 5, 1100) + sapin(200, 930, 200, { c: ['#34705a', '#3d7f66'], n: 4 }) + sapin(330, 910, 120, { c: ['#34705a', '#3d7f66'], n: 4 }) + sapin(870, 920, 170, { c: ['#34705a', '#3d7f66'], n: 4 }) + colline(950, 14, '#f4f8fd', 8, 5, 1100) + suite(9, i => ico('paw-prints', 420 + i * 60, 1010 - i * 11 + (i % 2) * 14, 34, false, 70)).join('') + flocons(70, 110, 262, 940, 1040, 5));
        // la guirlande de flocons
        const c = cable(92, 268, 958, 268, 26); s += fil(c, '#8a5a2b', 4);
        [[.1, 0], [.37, 1], [.63, 2], [.9, 3]].forEach(([u, k]) => { const q = c.at(u); s += li(q.x, q.y, q.x, 352, '#8a5a2b', 2.5) + flocon(k, q.x, 414, 64); });
        [[.235, 4], [.5, 5], [.765, 6]].forEach(([u, k]) => { const q = c.at(u); s += li(q.x, q.y, q.x, 546, '#8a5a2b', 2.5) + flocon(k, q.x, 604, 60); });
        const etiq = (x, y, k) => rr(x - 52, y - 21, 104, 42, 9, '#fffdf6', ENC, 2.5) + signe(k, x - 28, y, 13) + vide(x + 20, y, 48, 32, AXES[k], 22);
        [[.1, 0], [.37, 1], [.63, 2], [.9, 3]].forEach(([u, k]) => { s += etiq(c.at(u).x, 508, k); }); [[.235, 4], [.5, 5], [.765, 6]].forEach(([u, k]) => { s += etiq(c.at(u).x, 696, k); });
        // la buée et ses six calculs
        s += rr(122, 742, 806, 170, 26, '#ffffff', '#dfeaf5', 3, 'opacity=".9"');
        BUEE.forEach((L, i) => { const x = 142 + (i % 3) * 262 + (i === 5 ? 14 : 0), y = 786 + Math.floor(i / 3) * 80, op = L.slice(0, -1); let X = x + (op.length > 3 ? 27 : 34); s += ro(x + 4, y, 14, '#2b6ca3') + t(x + 4, y, i + 1, 18, '#fff', 800); if (op.length <= 3) X -= 4; for (const k of op) { if (typeof k === 'number') { s += signe(k, X + 14, y, 14); X += 33; } else { s += t(X + 11, y, k, 26, ENC, 800); X += 26; } } s += t(X + 9, y, '=', 26, ENC, 800) + vide(X + 45, y, 50, 42, L.at(-1), 24); });
        // croisées, rideaux, appui
        s += rr(110, 262, 830, 784, 2, 'none', '#f7f3ea', 12) + rr(60, 1062, 930, 34, 6, '#f7f3ea', ENC, 3) + p('M40 222H1010V248H40Z', '#8a5a2b', ENC, 2.5) + p('M46 240Q100 620 40 1060H-20V240Z', '#c9444f', '#8d2630', 3) + p('M1004 240Q950 620 1010 1060H1070V240Z', '#c9444f', '#8d2630', 3) + suite(3, i => p(`M${14 + i * 14} 248Q${44 + i * 8} 640 ${8 + i * 12} 1050`, 'none', '#8d2630', 2.5) + p(`M${1036 - i * 14} 248Q${1006 - i * 8} 640 ${1042 - i * 12} 1050`, 'none', '#8d2630', 2.5)).join('');
        s += ico('cat', 890, 1030, 86) + ico('hot-beverage', 150, 1036, 64) + ico('books', 780, 1038, 56);
        s += plaque(this) + note(1, 36, 1112, 308, 'Compte les *axes de symétrie* de chaque flocon.', '#2b6ca3', { z: 20 }) + note(2, 356, 1112, 330, 'Dans la buée, remplace chaque signe par ce nombre et *calcule*.', '#2b6ca3', { z: 20 }) + note(3, 698, 1112, 316, 'Chaque résultat est le *rang* d\'une lettre.', '#2b6ca3', { z: 20 }) + alphabet(36, 1222, 978, { h: 52, z: 22 });
        return s + cadenas(this, { lib: 330 });
    },
    verifier() { const op = (l) => eval(l.map(k => (typeof k === 'number' ? AXES[k] : { '×': '*', '÷': '/', '−': '-', '+': '+' }[k])).join(' ')); return BUEE.map(L => { const v = op(L.slice(0, -1)); if (v !== L.at(-1)) throw Error(L.join()); return ABC[v - 1]; }).join(''); },
    solution: ['Axes de symétrie : rond 6, triangle 4, carré 5, étoile 3, cœur 8, losange 2, croix 0 (ce flocon tourne, il ne se plie pas).', '6 × 3 = 18 ; 5 + 0 = 5 ; 6 + 8 = 14 ; 5 − 4 = 1 ; 8 + 5 × 2 = 18 ; 8 ÷ 2 = 4.', '18, 5, 14, 1, 18, 4 : R, E, N, A, R, D.']
};

// ─── 10. LES OISEAUX SUR LES FILS ───────────────────────────────────────────
const OIS = [['hibou', 'owl', 'O', 8, '1', '2'], ['colombe', 'dove', 'C', 4, '1', '4'], ['merle', 'blackbird', 'U', 2, '1', '8'], ['cardinal', 'bird', 'N', 1, '1', '16']];
const PLEINS = [[0, 0], [1, 0, 1], [2, 0, 2, 1], [0, 3, 1, 3, 2]], TROUS = [[2, 0, 2], [3, 1, 3, 2], [0, 3, 1, 3], [1, 1, 1], [2, 1, 2], [2, 1, 2, 1, 2]];
const P10 = {
    n: 10, titre: 'Les oiseaux sur les fils', type: 'guirlande', niveau: 5, maths: ['additionner des fractions', 'complément à 1'], teinte: '#a24a12', reponse: 'COUCOU', libelle: 'Quel oiseau les a chassés ?',
    histoire: 'Entre deux poteaux, le fil est toujours plein : chaque espèce y prend toujours la même place. Mais ce soir, sur les six fils du bas, un oiseau s\'est envolé. Un oiseau de chaque fil a été chassé par un voleur de nids !',
    dessin() {
        let s = ciel([[0, '#f7b267'], [.35, '#f79d65'], [.7, '#f4845f'], [1, '#c8553d']]) + soleil(525, 1050, 90, '#ffe08a') + nuage(170, 250, .8, '#ffe3cf', .8) + nuage(820, 236, 1, '#ffe3cf', .8) + colline(1060, 26, '#8d3a2c', 13) + colline(1120, 18, '#6d2a24', 6) + suite(7, i => p(`M${40 + i * 160} ${1090 + (i % 3) * 14}q20 -60 40 0z`, '#5a211d', '')).join('');
        const pot = (x, y, h) => rr(x - 7, y - 22, 14, h, 3, '#4a2a1c', '#2b1610', 2) + rr(x - 26, y - 14, 52, 10, 3, '#4a2a1c', '#2b1610', 2) + ro(x - 20, y - 18, 5, '#dfe4ec', '#2b1610', 1.5) + ro(x + 20, y - 18, 5, '#dfe4ec', '#2b1610', 1.5);
        const fils = (L, x0, w, y, z, f) => { const n = L.length, W = w / n; let u = ''; for (let i = 0; i <= n; i++) u += pot(x0 + i * W, y, 150); L.forEach((q, i) => { const c = cable(x0 + i * W + 8, y - 10, x0 + (i + 1) * W - 8, y - 10, 9); u += fil(c, '#2b1610', 4); q.forEach((k, j) => { const a = c.at((j + 1) / (q.length + 1)), tz = [1.12, .94, .84, .66][k] * z; u += ico(OIS[k][1], a.x, a.y - tz * .42, tz, j % 2 === 1); }); u += f(x0 + (i + .5) * W, y, i); }); return u; };
        s += fils(PLEINS, 34, 982, 392, 66, (x, y, i) => rr(x - 58, y + 24, 116, 34, 8, '#fffdf6', '#a24a12', 2) + t(x, y + 41, 'fil plein', 19, '#a24a12', 700));
        s += fils(TROUS.slice(0, 3), 34, 982, 790, 76, (x, y, i) => rr(x - 126, y + 4, 224, 90, 12, '#fffdf6', '#a24a12', 2.5) + ro(x - 100, y + 49, 19, '#a24a12') + t(x - 100, y + 49, i + 1, 22, '#fff', 800) + t(x - 74, y + 49, 'il manque', 20, ENC, 700, 'start') + vide(x + 58, y + 28, 50, 34, '1', 22) + li(x + 30, y + 49, x + 86, y + 49, ENC, 3) + vide(x + 58, y + 70, 50, 34, [4, 2, 8][i], 22));
        s += fils(TROUS.slice(3), 34, 982, 1010, 76, (x, y, i) => rr(x - 126, y + 4, 224, 90, 12, '#fffdf6', '#a24a12', 2.5) + ro(x - 100, y + 49, 19, '#a24a12') + t(x - 100, y + 49, i + 4, 22, '#fff', 800) + t(x - 74, y + 49, 'il manque', 20, ENC, 700, 'start') + vide(x + 58, y + 28, 50, 34, '1', 22) + li(x + 30, y + 49, x + 86, y + 49, ENC, 3) + vide(x + 58, y + 70, 50, 34, [4, 2, 8][i], 22));
        // le carnet de l'ornithologue
        s += rr(400, 498, 614, 190, 12, '#fffdf6', '#a24a12', 3.5) + suite(4, i => { const [nom, ic, L, , a, b] = OIS[i], x = 476 + i * 153; return (i ? li(x - 76, 512, x - 76, 674, '#e3cdb4', 2.5) : '') + ico(ic, x - 24, 548, 66) + ro(x + 40, 540, 18, ENC) + t(x + 40, 540, L, 22, '#fff', 800) + t(x, 600, nom, 21, ENC, 700) + vide(x, 628, 52, 30, a, 20) + li(x - 30, 647, x + 30, 647, ENC, 2.5) + vide(x, 667, 52, 30, b, 20); }).join('');
        s += plaque(this) + note(1, 34, 498, 350, 'Un fil plein vaut *1*. Les quatre premiers sont complets : trouve la *fraction* de fil que prend chaque espèce.', '#a24a12') + note(2, 34, 1170, 480, 'Fils 1 à 6 : additionne les places prises et trouve la fraction qui *manque*.', '#a24a12') + note(3, 534, 1170, 480, 'Quelle espèce prend cette place ? Lis sa *lettre*, du fil 1 au fil 6.', '#a24a12');
        return s + ico('evergreen-tree', 90, 1300, 90) + ico('nest-with-eggs', 960, 1300, 80) + rr(190, 1268, 670, 54, 10, '#fffdf6', '#a24a12', 2) + t(525, 1295, 'Astuce : mets toutes les fractions sur 16.', 22, '#7a3408', 700) + cadenas(this, { lib: 330 });
    },
    verifier() { // les quatre fils pleins donnent les valeurs, en seizièmes
        const v = {}; for (let o = 1; o <= 16; o++) for (let c = 1; c <= 16; c++) for (let m = 1; m <= 16; m++) for (let w = 1; w <= 16; w++) { const V = [o, c, m, w]; if (PLEINS.every(L => L.reduce((a, k) => a + V[k], 0) === 16)) { if (v.o) throw Error('deux solutions'); Object.assign(v, { o, V }); } }
        return TROUS.map(L => { const r = 16 - L.reduce((a, k) => a + v.V[k], 0), k = v.V.indexOf(r); if (k < 0) throw Error('fil'); return OIS[k][2]; }).join(''); },
    solution: ['Hibou : un demi. Colombe : un quart. Merle : un huitième. Cardinal : un seizième.', 'Il manque, du fil 1 au fil 6 : un quart, un demi, un huitième, un quart, un demi, un huitième.', 'Colombe C, hibou O, merle U, puis encore C, O, U : le coucou, qui pond dans le nid des autres.']
};
export default [P9, P10];

import { ABC, ENC, alphabet, cadenas, cadreD, cadreOr, cartel, ciel, colline, degrade, etoile, etoiles, fleche, frac, g, halo, hasard, ico, large, li, ligne, lune, maison, melange, n1, nb, note, ov, p, papierPeint, para, parquet, plaque, poli, poly, rad, rang, ro, rogne, rouge, rr, secteur, signe, suite, t, vide } from '../outils.mjs';
export const salle = (c, c2, sol = 1200) => rr(0, 0, 1050, 1485, 0, c) + suite(8, i => rr(i * 140, 0, 70, sol, 0, c2, '', 0, 'opacity=".35"')).join('') + parquet(sol, '#a9784a', '#96673b') + rr(0, sol - 30, 1050, 18, 0, '#fff', '', 0, 'opacity=".5"');
/** Une cote : une flèche double et sa valeur (ou une case). */
const cote = (x, y, X, Y, v, trou) => { const h = Math.abs(Y - y) < 1, mx = (x + X) / 2, my = (y + Y) / 2, a = h ? 4 : 0, b = h ? 0 : 4; return fleche(mx, my, x + a, y + b, ENC, 2.6, 3.2) + fleche(mx, my, X - a, Y - b, ENC, 2.6, 3.2) + (trou ? vide(mx, my, 46, 30, v, 20) : rr(mx - 17, my - 14, 34, 28, 6, '#fffdf6') + t(mx, my, v, 22, ENC, 800)); };

// ─── 18. ROUGE, JAUNE, BLEU ─────────────────────────────────────────────────
const MON = [[0, 0, 5, 8, 'b', 'O'], [5, 0, 9, 5, 'w', 'T'], [14, 0, 6, 2, 'j', 'R'], [14, 2, 6, 8, 'w', 'D'], [5, 5, 9, 10, 'r', 'E'], [0, 8, 5, 7, 'w', 'I'], [14, 10, 6, 5, 'b', 'N'], [0, 15, 4, 9, 'j', 'A'], [4, 15, 7, 3, 'n', 'S'], [4, 18, 7, 6, 'w', 'L'], [11, 15, 9, 7, 'w', 'U'], [11, 22, 9, 2, 'r', 'M']];
const SIGNATURE = [18, 40, 30, 48, 12, 35, 36, 30], COUL = { b: '#2456a6', j: '#f7d038', r: '#d62f2a', w: '#f8f5ec', n: '#3a3e49' };
const P18 = {
    n: 18, titre: 'Rouge, jaune, bleu', type: 'tableau', niveau: 6, maths: ['aire d\'un rectangle', 'longueurs manquantes'], teinte: '#b8271f', reponse: 'MONDRIAN', libelle: 'Le nom du peintre',
    histoire: 'Le musée a reçu une grande toile, sans signature. Au dos, une étiquette ne porte que huit aires. Le nom du peintre est caché dans ses rectangles !',
    dessin() {
        const k = 30, x0 = 225, y0 = 262, W = 20 * k, H = 24 * k; let s = salle('#dfe3e6', '#cfd5da') + rr(x0 - 26, y0 - 22, W + 52, H + 46, 3, '#000', '', 0, 'opacity=".22"') + rr(x0 - 14, y0 - 14, W + 28, H + 28, 2, '#f1ece0', ENC, 2.5);
        MON.forEach(([x, y, w, h, c, L]) => { const X = x0 + x * k, Y = y0 + y * k, mx = X + w * k / 2, my = Y + h * k / 2, plat = h <= 3; s += rr(X, Y, w * k, h * k, 0, COUL[c], '#14161c', 9) + ro(plat ? mx - 54 : mx, plat ? my : my - 26, 20, '#fff', ENC, 2.5) + t(plat ? mx - 54 : mx, plat ? my : my - 26, L, 24, ENC, 800) + vide(plat ? mx + 24 : mx, plat ? my : my + 22, 82, 38, w * h, 23); });
        const T = y0 - 34 + 6, G = x0 - 44, D = x0 + W + 46, B = y0 + H + 36, X = (v) => x0 + v * k, Y = (v) => y0 + v * k;
        s += cote(X(0), T, X(5), T, 5) + cote(X(5), T, X(14), T, 9) + cote(X(14), T, X(20), T, 6, 1) + cote(G, Y(0), G, Y(8), 8) + cote(G, Y(8), G, Y(15), 7) + cote(G, Y(15), G, Y(24), 9, 1) + cote(X(0), B, X(4), B, 4) + cote(X(4), B, X(11), B, 7) + cote(X(11), B, X(20), B, 9, 1);
        s += cote(D, Y(0), D, Y(2), 2) + cote(D, Y(2), D, Y(10), 8) + cote(D, Y(10), D, Y(15), 5, 1) + cote(D, Y(15), D, Y(22), 7) + cote(D, Y(22), D, Y(24), 2, 1) + cote(X(5.7), Y(.2), X(5.7), Y(4.8), 5) + cote(X(6), Y(5.2), X(6), Y(14.8), 10, 1) + cote(X(10.2), Y(15.2), X(10.2), Y(17.8), 3) + cote(X(10.1), Y(18.2), X(10.1), Y(23.8), 6, 1);
        s += rr(28, 262, 118, 64, 8, '#fffdf6', '#b8271f', 2.5) + t(87, 282, 'toile entière', 16, ENC, 700) + t(87, 306, '20 × 24 dm', 19, '#b8271f', 800);
        s += ico('framed-picture', 90, 1290, 96);
        s += rr(196, 1246, 818, 104, 10, '#fdfbf4', '#a99c7c', 3) + t(212, 1267, 'Au dos de la toile, en dm² :', 19, ENC, 700, 'start') + SIGNATURE.map((v, i) => rr(214 + i * 99, 1286, 90, 50, 8, '#fff', ENC, 2.5) + t(259 + i * 99, 1311, v, 27, '#b8271f', 800)).join('');
        s += plaque(this) + note(1, 36, 1070, 316, 'Trouve les *longueurs* qui manquent autour de la toile.', '#b8271f', { z: 20 }) + note(2, 366, 1070, 330, 'Calcule l\'*aire* de chaque rectangle, en dm².', '#b8271f', { z: 20 }) + note(3, 710, 1070, 304, 'L\'étiquette du dos donne les aires *dans l\'ordre* du nom.', '#b8271f', { z: 20 });
        return s + cadenas(this, { lib: 300, h: 92 });
    },
    verifier() { // la toile est bien pavée, et chaque aire n'a qu'une lettre
        const G = suite(24, () => Array(20).fill('')); for (const [x, y, w, h, , L] of MON) for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { if (G[j][i]) throw Error('recouvre'); G[j][i] = L; } if (G.flat().some(v => !v)) throw Error('trou'); return SIGNATURE.map(v => { const q = MON.filter(m => m[2] * m[3] === v); if (q.length !== 1) throw Error('aire ' + v); return q[0][5]; }).join(''); },
    solution: ['Longueurs manquantes : 20 − 5 − 9 = 6 ; 24 − 8 − 7 = 9 ; 20 − 4 − 7 = 9 ; à droite 15 − 2 − 8 = 5 et 9 − 7 = 2 ; au milieu 15 − 5 = 10 et 9 − 3 = 6 dm.', 'Aires en dm² : O 40, T 45, R 12, D 48, E 90, I 35, N 30, A 36, S 21, L 42, U 63, M 18.', '18, 40, 30, 48, 12, 35, 36, 30 : Mondrian, qui peignait ainsi il y a cent ans.']
};

// ─── 19. DES CERCLES DANS DES CARRÉS ────────────────────────────────────────
const KAN = [['D', 3, 1], ['K', 5, 3], ['A', 3, 2], ['N', 4, 2], ['Y', 5, 2], ['K', 2, 1], ['S', 4, 1], ['I', 3, 0], ['N', 4, 3]];
const TK = [['#f3b63f', '#c8372d', '#2f6f8f'], ['#5b8f6a', '#f2e2b8', '#d9562b'], ['#d9562b', '#2b3f73', '#f3c95a'], ['#2f6f8f', '#f3c95a', '#c8372d'], ['#e8d9b0', '#7a3f8f', '#5b8f6a'], ['#c8372d', '#f2e2b8', '#2b3f73'], ['#7a3f8f', '#f3b63f', '#f2e2b8'], ['#f2d06b', '#2f8f7f', '#c8372d'], ['#2b3f73', '#e87f5b', '#f3c95a']];
const P19 = {
    n: 19, titre: 'Des cercles dans des carrés', type: 'tableau', niveau: 4, maths: ['aire d\'un disque', 'valeur exacte avec π'], teinte: '#7a3f8f', reponse: 'KANDINSKY', libelle: 'Le nom du peintre',
    histoire: 'Neuf carrés, neuf couronnes de couleur, et pas de signature. L\'élève du peintre se souvient d\'une chose : « Il signait toujours de la plus petite couronne à la plus grande. »',
    dessin() {
        const c = 240, x0 = 165, y0 = 262, u = 21.5; let s = salle('#c9d6cf', '#bccbc3') + cadreOr(x0, y0, 3 * c, 3 * c, 30);
        KAN.forEach(([L, R, r], i) => { const X = x0 + (i % 3) * c, Y = y0 + Math.floor(i / 3) * c, mx = X + c / 2, my = Y + c / 2 - 6, [f, k, z] = TK[i]; s += rr(X, Y, c, c, 0, f, '#2b2b2b', 2);
            s += ro(mx, my, R * u, k, ENC, 3) + rogne(`M${mx - R * u} ${my}a${R * u} ${R * u} 0 1 0 ${2 * R * u} 0a${R * u} ${R * u} 0 1 0 ${-2 * R * u} 0Z`, suite(13, a => suite(13, b => ro(mx - 114 + a * 19 + (b % 2) * 9.5, my - 114 + b * 19, 2.6, '#fff', ENC, .8)).join('')).join('')) + ro(mx, my, R * u, 'none', ENC, 3); if (r) s += ro(mx, my, r * u, z, ENC, 3);
            // les rayons, cotés
            s += li(mx, my, mx + R * u * .866, my - R * u * .5, ENC, 3) + ro(mx, my, 4, ENC) + (r ? li(mx, my, mx - r * u * .866, my - r * u * .5, ENC, 3) : '');
            s += rr(X + c - 76, Y + 8, 68, 30, 7, '#fffdf6', ENC, 2) + t(X + c - 42, Y + 23, R + ' cm', 19, ENC, 800) + (r ? rr(X + 48, Y + 8, 68, 30, 7, '#fffdf6', ENC, 2) + t(X + 82, Y + 23, r + ' cm', 19, ENC, 800) : '') + ro(X + 26, Y + 25, 18, ENC) + t(X + 26, Y + 25, L, 22, '#fff', 800) + rr(X + c / 2 - 62, Y + c - 42, 124, 38, 8, '#fffdf6', ENC, 2) + vide(X + c / 2 - 24, Y + c - 23, 58, 28, R * R - r * r, 21) + t(X + c / 2 + 32, Y + c - 23, '× π', 21, ENC, 800); });
        s += ico('artist-palette', 66, 640, 100) + ico('paintbrush', 984, 640, 90);
        s += note(1, 36, 1070, 330, 'Une couronne, c\'est un grand *disque* moins un petit. Calcule son aire en cm² : garde π, écris le nombre devant.', '#7a3f8f', { z: 19 }) + note(2, 382, 1070, 316, 'Range les neuf aires, de la plus *petite* à la plus *grande*.', '#7a3f8f', { z: 19 }) + note(3, 714, 1070, 300, 'Lis les lettres dans cet ordre. Une couronne sans petit disque est un disque entier.', '#7a3f8f', { z: 19 });
        s += rr(36, 1246, 978, 96, 12, '#fffdf6', '#7a3f8f', 3) + suite(9, i => { const v = KAN.map(q => q[1] ** 2 - q[2] ** 2).sort((a, b) => a - b)[i]; return vide(92 + i * 108, 1294, 66, 46, v, 24) + (i < 8 ? t(146 + i * 108, 1294, '<', 26, '#7a3f8f', 800) : ''); }).join('');
        return s + plaque(this) + cadenas(this, { lib: 280, h: 92, cote: 64 });
    },
    verifier() { const q = KAN.map(([L, R, r]) => [Math.PI * R * R - Math.PI * r * r, L]).sort((a, b) => a[0] - b[0]); for (let i = 1; i < 9; i++) if (q[i][0] - q[i - 1][0] < 1) throw Error('trop proches'); return q.map(x => x[1]).join(''); },
    solution: ['Aire = (R² − r²) × π. Ligne du haut : 8π, 16π, 5π. Au milieu : 12π, 21π, 3π. En bas : 15π, 9π, 7π.', 'Dans l\'ordre : 3, 5, 7, 8, 9, 12, 15, 16, 21.', 'K, A, N, D, I, N, S, K, Y : il a peint de tels cercles en 1913.']
};

// ─── 20. LA NUIT ÉTOILÉE ────────────────────────────────────────────────────
const CONST = [['4', [[-4, -1], 'D', 'A', [-3, 1]]], ['7', ['E', 'B', [0, -1]]], ['2', ['F', [5, 5], [7, 4], [7, 2], 'C', [7, -1]]]], NOMS = { A: [-7, 1], B: [2, 4], C: [4, -1], D: [-4, 5], E: [-1, 4], F: [4, 3] };
const LEURRES = [[-6, 4], [-8, -2], [-6, -2], [-2, 2], [-2, -2], [1, 0], [3, 1], [2, -2], [6, 0], [8, 5], [-8, 6], [0, 6], [3, 6], [8, 0], [5, 1], [-5, 0], [1, 3], [-1, 1], [6, 3], [-3, 3]];
const pt = (q) => (typeof q === 'string' ? NOMS[q] : q), co = ([x, y]) => `(${nb(x)} ; ${nb(y)})`;
const P20 = {
    n: 20, titre: 'La nuit étoilée', type: 'tableau', niveau: 5, maths: ['repérage dans le plan'], teinte: '#1d3f7a', reponse: '472', libelle: 'Le code de la réserve',
    histoire: 'Le gardien de nuit a oublié le code de la réserve. Le peintre, lui, l\'a caché dans son ciel : trois constellations, trois chiffres. Mais trois étoiles se sont effacées avec le temps.',
    dessin() {
        const k = 54, W = 17 * k, H = 9.4 * k, x0 = 525 - W / 2, y0 = 268, X = (v) => 525 + v * k, Y = (v) => y0 + (6.6 - v) * k; let s = salle('#b9c3d6', '#aab6cc') + cadreOr(x0, y0, W, H + 86, 30), c = '';
        const F = degrade([[0, '#14275c'], [.6, '#2a52a0'], [1, '#4f7fc4']]); c += F.d + rr(x0, y0, W, H + 86, 0, F.u);
        [[-3, 3.2, 120], [3.4, 1.6, 100], [-6.4, .4, 70], [6.6, 3.2, 80]].forEach(([a, b, r], i) => { c += suite(5, j => p(`M${n1(X(a) - r + j * r * .2)} ${n1(Y(b))}a${n1(r - j * r * .2)} ${n1((r - j * r * .2) * .8)} 0 1 1 ${n1((r - j * r * .2) * .5)} ${n1((r - j * r * .2) * .7)}`, 'none', ['#5f8fd6', '#89b4ea', '#3f6fbf'][j % 3], 7, 'opacity=".34"')).join(''); });
        c += suite(7, i => p(`M${x0 - 20} ${y0 + 60 + i * 66}q160 ${i % 2 ? -60 : 60} 330 0t330 0 330 0`, 'none', '#7fa9e6', 6, 'opacity=".2"')).join('');
        // le village et le cyprès
        c += p(`M${x0} ${Y(-3.1) + 40}Q${x0 + 260} ${Y(-3.1) - 6} ${x0 + 520} ${Y(-3.1) + 36}T${x0 + W} ${Y(-3.1) + 20}V${y0 + H + 90}H${x0}Z`, '#16284f', '#0c1836', 3) + suite(9, i => { const a = x0 + 210 + i * 62, b = y0 + H + 80 - (i % 3) * 8; return poly([[a, b], [a, b - 26], [a + 20, b - 42], [a + 40, b - 26], [a + 40, b]], ['#3f5f9e', '#34508a', '#4a6cae'][i % 3], '#0c1836', 2) + rr(a + 14, b - 18, 11, 12, 1, '#ffd34d'); }).join('') + poly([[x0 + 460, y0 + H + 76], [x0 + 460, y0 + H + 10], [x0 + 472, y0 + H - 34], [x0 + 484, y0 + H + 10], [x0 + 484, y0 + H + 76]], '#2d4a86', '#0c1836', 2);
        // le repère
        c += suite(17, i => li(X(i - 8), Y(6.4), X(i - 8), Y(-2.6), '#fff', 1.2, 'opacity=".38"')).join('') + suite(9, i => li(X(-8.3), Y(i - 2), X(8.3), Y(i - 2), '#fff', 1.2, 'opacity=".38"')).join('');
        s += rogne(cadreD(x0, y0, W, H + 86), c) + fleche(X(-8.4), Y(0), X(8.42), Y(0), '#fff', 3.2) + fleche(X(0), Y(-2.7), X(0), Y(6.5), '#fff', 3.2);
        s += suite(17, i => i - 8).filter(v => v && v % 2 === 0).map(v => t(X(v), Y(0) + 15, nb(v), 17, '#fff', 700)).join('') + [-2, 1, 2, 3, 4, 5, 6].map(v => t(X(0) - 15, Y(v), nb(v), 17, '#fff', 700)).join('') + t(X(0) - 13, Y(0) + 15, '0', 17, '#fff', 700);
        const star = ([x, y], r = 13) => p(etoile(X(x), Y(y), r, r * .45), '#ffe27a', '#8a5a12', 1.5); s += LEURRES.map(q => star(q, 11)).join('') + CONST.flatMap(([, l]) => l).filter(q => !['A', 'B', 'C'].includes(q)).map(q => star(pt(q)) + (typeof q === 'string' ? ro(X(pt(q)[0]) - 20, Y(pt(q)[1]) - 18, 14, '#fff', ENC, 2) + t(X(pt(q)[0]) - 20, Y(pt(q)[1]) - 18, q, 18, ENC, 800) : '')).join('');
        s += rouge(CONST.map(([, l]) => p('M' + l.map(q => n1(X(pt(q)[0])) + ' ' + n1(Y(pt(q)[1]))).join('L'), 'none', '#ff4f4f', 6)).join('') + ['A', 'B', 'C'].map(q => star(NOMS[q]) + t(X(NOMS[q][0]) - 18, Y(NOMS[q][1]) - 16, q, 20, '#ff4f4f', 800)).join(''));
        // le cartel des constellations
        s += rr(36, 918, 978, 152, 12, '#fdfbf4', '#a99c7c', 3) + CONST.map(([, l], i) => { let z = 52, y = 948 + i * 47, u = ro(z + 10, y, 16, '#1d3f7a') + t(z + 10, y, i + 1, 19, '#fff', 800); z += 40; l.forEach((q, j) => { const nom = typeof q === 'string', d = nom ? q : co(q), w = large(d, 22, 800); u += nom ? ro(z + 15, y, 17, '#ffe27a', ENC, 2) + t(z + 15, y, q, 21, ENC, 800) : t(z, y, d, 22, ENC, 800, 'start'); z += (nom ? 32 : w) + 10; if (j < l.length - 1) { u += t(z + 11, y, '→', 22, '#1d3f7a', 800); z += 34; } }); return u; }).join('');
        s += note(1, 36, 1088, 318, 'Trois étoiles manquent. Place-les : A (−7 ; 1), B (2 ; 4) et C (4 ; −1).', '#1d3f7a', { z: 20 }) + note(2, 366, 1088, 318, 'Lis les *coordonnées* de D, E et F.', '#1d3f7a', { z: 20 }) + rr(366, 1168, 318, 46, 10, '#fffdf6', '#1d3f7a', 2.5) + ['D', 'E', 'F'].map((q, i) => t(376 + i * 104, 1191, q, 20, ENC, 800, 'start') + vide(432 + i * 104, 1191, 78, 32, co(NOMS[q]), 17)).join('') + ico('man-guard', 160, 1290, 110) + ico('flashlight', 232, 1310, 56, true) + ico('locked', 880, 1296, 84) + rr(400, 1286, 330, 20, 6, '#6b4423', ENC, 2.5) + rr(424, 1306, 16, 44, 3, '#3a3e49') + rr(690, 1306, 16, 44, 3, '#3a3e49');
        s += note(3, 696, 1088, 318, 'À la règle, *relie* les étoiles de chaque constellation, dans l\'ordre de l\'étiquette. Un chiffre apparaît.', '#1d3f7a', { z: 20 });
        return s + plaque(this) + cadenas(this, { lib: 330, h: 92 });
    },
    verifier() { // aucune étoile en trop sur un trait, et chaque tracé ressemble à un seul chiffre (relu à l'œil)
        for (const [, l] of CONST) for (let i = 1; i < l.length; i++) { const [a, b] = pt(l[i - 1]), [c, d] = pt(l[i]); for (const [x, y] of LEURRES) { const u = ((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2); if (u > 0 && u < 1 && Math.hypot(x - a - u * (c - a), y - b - u * (d - b)) < .35) throw Error('leurre sur le trait ' + x + ',' + y); } } return CONST.map(c => c[0]).join(''); },
    solution: ['A, B et C se placent en (−7 ; 1), (2 ; 4) et (4 ; −1).', 'D (−4 ; 5), E (−1 ; 4), F (4 ; 3).', 'Les trois tracés forment 4, 7 et 2 : le code est 472.']
};
export default [P18, P19, P20];

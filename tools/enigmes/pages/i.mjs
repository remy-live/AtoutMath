import { ABC, ENC, alphabet, cadenas, cadreD, cadreOr, cartel, ciel, colline, degrade, etat, etoile, etoiles, fleche, frac, g, halo, hasard, ico, large, li, ligne, lune, maison, melange, n1, nb, note, ov, p, papierPeint, para, parquet, plaque, poli, poly, rad, rang, ro, rogne, rouge, rr, secteur, signe, suite, t, vide } from '../outils.mjs';
import { salle } from './h.mjs';

// ─── 21. LE TABLEAU EN POINTILLÉS ───────────────────────────────────────────
const CH = { 3: ['XXXX.', '....X', '....X', '.XXX.', '....X', '....X', 'XXXX.'], 1: ['..X..', '.XX..', '..X..', '..X..', '..X..', '..X..', '.XXX.'], 5: ['XXXXX', 'X....', 'XXXX.', '....X', '....X', 'X...X', '.XXX.'] };
const ZONES = [[5, '3', 'par 5'], [3, '1', 'par 3'], [9, '5', 'par 9']];
const POINTS = (() => { const r = hasard(2024), G = suite(11, () => Array(21).fill(0)); const tirer = (ok) => { for (; ;) { const v = r() < .55 ? 11 + Math.floor(r() * 88) : 101 + Math.floor(r() * 398); if (ok(v)) return v; } };
    ZONES.forEach(([d, c], z) => { for (let j = 0; j < 11; j++) for (let i = 0; i < 7; i++) { const dans = j > 1 && j < 9 && i > 0 && i < 6 && CH[c][j - 2][i - 1] === 'X', leurre = r() < .5; G[j][z * 7 + i] = tirer(v => dans ? v % d === 0 : v % d !== 0 && (!leurre || (d === 5 ? /5/.test(String(v).slice(0, -1)) : d === 3 ? /[369]$/.test(v) : v % 3 === 0))); } }); return G; })();
const P21 = {
    n: 21, titre: 'Le tableau en pointillés', type: 'tableau', niveau: 6, maths: ['critères de divisibilité'], teinte: '#0a6c74', reponse: '315', libelle: 'Le code du coffre',
    histoire: 'De près, ce bord de mer n\'est fait que de points numérotés. De loin, si l\'on noircit les bons, trois chiffres apparaissent : c\'est là que le peintre a noté le code de son coffre.',
    dessin() {
        const k = 42, W = 21 * k + 20, H = 11 * k + 20, x0 = 525 - W / 2, y0 = 334; let s = salle('#e6ddcf', '#dbcfbd') + cadreOr(x0, y0, W, H, 32) + rr(x0, y0, W, H, 0, '#fbf7ee');
        const r = hasard(8), pal = (j, i) => (Math.hypot(i - 17, (j - 1.6) * 1.1) < 2.2 ? ['#ffe08a', '#ffd15c', '#ffe9ad'] : j < 5 ? ['#bfe0f5', '#cfe8f7', '#a9d3ee', '#dff0fa'] : j < 8 ? ['#8cc7d8', '#a5d6e2', '#79b9d0', '#bde3ea'] : ['#f3ddb0', '#f8e7c6', '#ecd09a', '#f6d9b8']);
        POINTS.forEach((L, j) => L.forEach((v, i) => { const X = x0 + 10 + (i + .5) * k, Y = y0 + 10 + (j + .5) * k, q = pal(j, i), z = Math.floor(i / 7), bon = v % ZONES[z][0] === 0; s += ro(X, Y, 20, etat.corrige && bon ? '#f2a0a0' : q[Math.floor(r() * q.length)]) + t(X, Y, v, v > 99 ? 17.5 : 19.5, ENC, 700); }));
        s += [1, 2].map(z => li(x0 + 10 + z * 7 * k, y0 + 4, x0 + 10 + z * 7 * k, y0 + H - 4, '#0a6c74', 3.5, 'stroke-dasharray="2 9"')).join('');
        ZONES.forEach(([d, , dit], z) => { const X = x0 + 10 + (z + .5) * 7 * k; s += rr(X - 112, 262, 224, 40, 10, '#fffdf6', '#0a6c74', 2.5) + t(X, 282, 'divisible ' + dit, 23, '#0a6c74', 800); });
        // les règles, sur trois cartels
        s += [['par 5', 'Le nombre finit par *0* ou *5*.'], ['par 3', 'La somme de ses chiffres est dans la table de *3*.'], ['par 9', 'La somme de ses chiffres est dans la table de *9*.']].map(([a, b], i) => { const x = 36 + i * 330; return rr(x + 3, 890 + 4, 318, 92, 6, '#000', '', 0, 'opacity=".22"') + rr(x, 890, 318, 92, 6, '#fdfbf4', '#a99c7c', 2) + t(x + 16, 912, 'Divisible ' + a, 21, '#0a6c74', 800, 'start') + para(x + 16, 930, 290, b, 19, { gras: '#0a6c74' }).s; }).join('');
        s += note(1, 36, 1012, 318, 'À gauche, *noircis* au crayon les points divisibles par 5. Quel chiffre vois-tu ?', '#0a6c74', { z: 20 }) + note(2, 366, 1012, 318, 'Au milieu, noircis les points divisibles par *3*.', '#0a6c74', { z: 20 }) + note(3, 696, 1012, 318, 'À droite, noircis les points divisibles par *9*. Attention aux pièges de la table de 3 !', '#0a6c74', { z: 20 });
        s += ico('artist', 120, 1246, 140) + ico('artist-palette', 230, 1290, 70) + ico('ladder', 950, 1262, 140) + rr(320, 1252, 520, 72, 12, '#fffdf6', '#0a6c74', 2.5) + para(336, 1264, 488, 'Pour vérifier : le code est lui-même divisible par *5*, par *3* et par *9*.', 21, { a: 'middle', gras: '#0a6c74' }).s;
        return s + plaque(this) + cadenas(this, { lib: 330 });
    },
    verifier() { const lu = ZONES.map(([d], z) => suite(7, j => suite(5, i => (POINTS[j + 2][z * 7 + i + 1] % d === 0 ? 'X' : '.')).join('')).join('|')); POINTS.forEach((L, j) => L.forEach((v, i) => { const z = Math.floor(i / 7), c = i % 7; if ((j < 2 || j > 8 || c < 1 || c > 5) && v % ZONES[z][0] === 0) throw Error('point en trop'); })); const n = lu.map(q => Object.keys(CH).find(c => CH[c].join('|') === q)).join(''); if (n % 5 || n % 9) throw Error('vérification'); return n; },
    solution: ['Divisible par 5 : le nombre finit par 0 ou 5. On voit un 3.', 'Divisible par 3 : la somme des chiffres est un multiple de 3. On voit un 1.', 'Divisible par 9 : la somme des chiffres est un multiple de 9. On voit un 5. Le code 315 finit par 5, et 3 + 1 + 5 = 9.']
};

// ─── 22. LE VITRAIL ─────────────────────────────────────────────────────────
// [angles en bas à gauche, en bas à droite, en haut ; indice de l'inconnue ; ce qui est écrit ; lettre ; côtés égaux]
const VIT = [[[65, 70, 45], 2, 'L'], [[90, 35, 55], 2, 'U'], [[70, 70, 40], 0, 'M', 1], [[110, 28, 42], 2, 'I'], [[52, 52, 76], 2, 'E', 1], [[61, 90, 29], 2, 'R'], [[64, 40, 76], 2, 'E']];
const VERRES = [['R', 29], ['T', 35], ['A', 38], ['I', 42], ['L', 45], ['U', 55], ['N', 61], ['M', 70], ['E', 76], ['S', 104]];
const P22 = {
    n: 22, titre: 'Le vitrail', type: 'tableau', niveau: 5, maths: ['somme des angles d\'un triangle', 'triangle isocèle'], teinte: '#3b3a8c', reponse: 'LUMIERE', libelle: 'Ce que laisse entrer le vitrail',
    histoire: 'Le maître verrier a taillé sept triangles de verre. Il a noté leurs angles, mais il en manque un dans chacun. Retrouve-les : chaque angle est une lettre de l\'inscription.',
    dessin() {
        let s = rr(0, 0, 1050, 1485, 0, '#6f6a78') + suite(19, j => suite(9, i => rr(i * 130 - (j % 2 ? 65 : 0), j * 80, 126, 76, 3, ['#7a7584', '#716c7b', '#837e8d'][(i * 5 + j * 3) % 3])).join('')).join('');
        // trois lancettes
        const L = [[52, 420, 292, 620], [378, 300, 292, 740], [704, 420, 292, 620]], arc = (x, y, w, h) => `M${x} ${y + h}V${y + w * .55}Q${x + w * .06} ${y + w * .16} ${x + w / 2} ${y}Q${x + w * .94} ${y + w * .16} ${x + w} ${y + w * .55}V${y + h}Z`, tons = [['#cfe0f7', '#b9d0f0'], ['#f6e6b8', '#efd896'], ['#d4ecd6', '#bcdfc1']];
        L.forEach(([x, y, w, h], i) => { s += p(arc(x - 14, y - 18, w + 28, h + 30), '#d9d2c0', '#4a4552', 4) + rogne(arc(x, y, w, h), rr(x, y, w, h, 0, tons[i][0]) + suite(14, a => suite(7, b => { const X = x + b * 52 + (a % 2 ? 26 : 0), Y = y + a * 56; return poly([[X, Y - 56], [X + 26, Y], [X, Y + 56], [X - 26, Y]], (a + b) % 3 ? tons[i][0] : tons[i][1], '#8a94a8', 1.6); }).join('')).join('')) + p(arc(x, y, w, h), 'none', '#1b1a26', 7); });
        // les sept triangles, à leurs vrais angles
        const place = [[198, 640, 196], [524, 512, 196], [850, 640, 176], [198, 868, 186], [524, 712, 236], [850, 918, 118], [524, 916, 236]], verre = ['#4f7fd6', '#c9433f', '#3f9d63', '#d98a2b', '#7a4fc4', '#2a8f97', '#c0367c'];
        VIT.forEach(([A, inc, Lt, iso], i) => { const [cx, cy, w] = place[i], ct = (a) => 1 / Math.tan(rad(a)), h = w / (ct(A[0]) + ct(A[1])), P = [[0, 0], [w, 0], [h * ct(A[0]), -h]], mx = (Math.min(...P.map(q => q[0])) + Math.max(...P.map(q => q[0]))) / 2, Q = P.map(([a, b]) => [cx + a - mx, cy + b + h / 2]);
            s += poly(Q, verre[i], '#1b1a26', 7) + poly(Q, 'none', '#fff', 1.6, 'opacity=".5"'); const G = [(Q[0][0] + Q[1][0] + Q[2][0]) / 3, (Q[0][1] + Q[1][1] + Q[2][1]) / 3];
            Q.forEach(([x, y], j) => { const u = Q[(j + 1) % 3], v = Q[(j + 2) % 3], a1 = Math.atan2(u[1] - y, u[0] - x), a2 = Math.atan2(v[1] - y, v[0] - x), n = [(Math.cos(a1) + Math.cos(a2)), (Math.sin(a1) + Math.sin(a2))], m = Math.hypot(...n), d = Math.min(74, 21 / Math.sin(rad(A[j] / 2)) + 9), X = x + n[0] / m * d, Y = y + n[1] / m * d; const droit = A[j] === 90;
                if (droit) { s += poly([[x, y], [x + 20 * Math.cos(a1), y + 20 * Math.sin(a1)], [x + 20 * Math.cos(a1) + 20 * Math.cos(a2), y + 20 * Math.sin(a1) + 20 * Math.sin(a2)], [x + 20 * Math.cos(a2), y + 20 * Math.sin(a2)]], 'none', '#fff', 3.5); return; }
                if (j === inc) s += rr(X - 23, Y - 15, 46, 30, 7, '#fff', '#1b1a26', 2.5) + (etat.corrige ? t(X, Y, A[j] + '°', 18, '#c62828', 800) : t(X, Y, '?', 20, '#1b1a26', 800)); else if (!iso || (i === 2 ? j === 2 : j === 0)) s += t(X, Y, A[j] + '°', 20, '#fff', 800); });
            if (iso) [[0, 2], [1, 2]].forEach(([a, b]) => { const X = (Q[a][0] + Q[b][0]) / 2, Y = (Q[a][1] + Q[b][1]) / 2, z = Math.atan2(Q[b][1] - Q[a][1], Q[b][0] - Q[a][0]) + Math.PI / 2; [-4, 4].forEach(o => { const ox = o * Math.cos(z - Math.PI / 2), oy = o * Math.sin(z - Math.PI / 2); s += li(X + ox - 12 * Math.cos(z), Y + oy - 12 * Math.sin(z), X + ox + 12 * Math.cos(z), Y + oy + 12 * Math.sin(z), '#fff', 3.6); }); });
            const dx = i === 3 ? 26 : 0, dy = i === 3 ? 8 : 0; s += ro(G[0] + dx, G[1] + dy, 15, '#1b1a26', '#fff', 2) + t(G[0] + dx, G[1] + dy, i + 1, 18, '#fff', 800); });
        // les verres de couleur : la table
        s += rr(36, 1202, 978, 134, 14, '#fffdf6', '#3b3a8c', 3) + VERRES.map(([Lt, a], i) => { const x = 90 + i * 97; return poly([[x, 1214], [x + 41, 1240], [x + 41, 1298], [x, 1324], [x - 41, 1298], [x - 41, 1240]], ['#cfe0f7', '#f6e6b8', '#d4ecd6', '#f7d3d0', '#e5d9f7'][i % 5], '#1b1a26', 3.5) + t(x, 1250, a + '°', 24, ENC, 800) + t(x, 1291, Lt, 34, '#3b3a8c', 800); }).join('');
        s += note(1, 36, 1086, 318, 'Dans un triangle, les trois angles font *180°*. Trouve celui qui manque.', '#3b3a8c', { z: 20 }) + note(2, 366, 1086, 318, 'Deux côtés marqués pareil : le triangle est *isocèle*, il a deux angles égaux.', '#3b3a8c', { z: 20 }) + note(3, 696, 1086, 318, 'Cherche le *verre* qui porte chaque angle. Lis de 1 à 7.', '#3b3a8c', { z: 20 });
        return s + plaque(this) + cadenas(this, { lib: 320 });
    },
    verifier() { return VIT.map(([A, inc, , iso], i) => { if (A[0] + A[1] + A[2] !== 180) throw Error('somme ' + i); let v; if (!iso) v = 180 - A.filter((_, j) => j !== inc).reduce((a, b) => a + b, 0); else v = i === 2 ? (180 - 40) / 2 : 180 - 2 * 52; const q = VERRES.filter(x => x[1] === v); if (q.length !== 1) throw Error('verre ' + v); return q[0][0]; }).join(''); },
    solution: ['1 : 180 − 65 − 70 = 45°. 2 : 180 − 90 − 35 = 55°. 3 : (180 − 40) ÷ 2 = 70°. 4 : 180 − 110 − 28 = 42°.', '5 : 180 − 52 − 52 = 76°. 6 : 180 − 61 − 90 = 29°. 7 : 180 − 64 − 40 = 76°.', '45 L, 55 U, 70 M, 42 I, 76 E, 29 R, 76 E : lumière.']
};
export default [P21, P22];

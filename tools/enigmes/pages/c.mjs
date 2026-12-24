import { ABC, ENC, alphabet, cable, cadenas, cadreOr, ciel, colline, degrade, etoile, etoiles, fil, flou, frac, g, halo, ico, large, li, ligne, lune, n1, nb, note, ov, p, papierPeint, para, parquet, pince, plaque, poli, poly, rad, rang, ro, rogne, rouge, rr, suite, t, vide } from '../outils.mjs';

// ─── 6. LES CHAUSSETTES DE LA CHEMINÉE ──────────────────────────────────────
const SACS = [['60 bonbons', 'Zoé', 'Ali', 2, 3, 60, 'candy'], ['56 noix', 'Tom', 'Inès', 5, 3, 56, 'chestnut'], ['44 oranges', 'Lou', 'Max', 5, 6, 44, 'tangerine']];
const CHAUSS = [['H', 28], ['S', 24], ['R', 21], ['C', 30], ['O', 36], ['A', 22], ['U', 35], ['T', 40], ['I', 20]];
const chaussette = (x, y, c, L, v) => g(x, y, p('M-30 0H30V74Q30 88 42 96L58 108Q70 122 56 136 42 146 26 136L-18 108Q-30 100 -30 84Z', c, ENC, 3) + rr(-36, -8, 72, 30, 9, '#fff', ENC, 3) + rr(-23, 32, 46, 32, 6, '#fffdf6', ENC, 2) + t(0, 48, v, 23, ENC, 800) + ro(22, 112, 17, '#fffdf6', ENC, 2) + t(22, 112, L, 21, ENC, 800));
const P6 = {
    n: 6, titre: 'Les chaussettes de la cheminée', type: 'guirlande', niveau: 5, maths: ['partager selon un ratio'], teinte: '#a4343a', reponse: 'SOURIS', libelle: 'Qui a grignoté les bonbons ?',
    histoire: 'Il manque des bonbons dans les chaussettes… Le Père Noël avait pourtant tout partagé au plus juste : trois sacs, chacun pour deux enfants, selon le ratio écrit sur l\'étiquette. Retrouve les parts, et tu trouveras le voleur.',
    dessin() {
        let s = papierPeint('#f0d9b8', '#ead0aa', 1100, 84) + parquet(1010);
        // la cheminée
        s += rr(150, 356, 750, 660, 4, '#b5533c', ENC, 3) + suite(13, j => suite(9, i => rr(150 + i * 88 - (j % 2 ? 44 : 0), 360 + j * 51, 84, 47, 2, ['#bf5f46', '#a94a35', '#b85640'][(i * 7 + j * 5) % 3])).join('')).join('') + rr(150, 356, 750, 660, 4, 'none', ENC, 3) + rr(60, 330, 45, 700, 0, '#f0d9b8') + rr(0, 330, 150, 680, 0, '#f0d9b8') + rr(900, 330, 150, 680, 0, '#f0d9b8') + suite(2, i => rr(14 + i * 84, 330, 42, 680, 0, '#ead0aa')).join('') + suite(2, i => rr(924 + i * 84, 330, 42, 680, 0, '#ead0aa')).join('');
        s += p('M360 1016V760Q525 640 690 760V1016Z', '#2a1a18', ENC, 4) + halo(525, 930, 190, '#ff9d3a', .8) + ico('fire', 525, 920, 170) + rr(430, 985, 190, 22, 11, '#6b4423', ENC, 2.5) + rr(446, 968, 160, 20, 10, '#7d5230', ENC, 2.5);
        s += rr(112, 318, 826, 40, 6, '#8a5a34', ENC, 3) + rr(126, 356, 798, 14, 3, '#6b4423') + ico('mantelpiece-clock', 525, 278, 84) + ico('candle', 210, 282, 70) + ico('candle', 268, 288, 58) + ico('potted-plant', 850, 278, 80) + ico('teddy-bear', 762, 284, 66);
        // les chaussettes
        const c = cable(130, 372, 920, 372, 46); s += p(c.d, 'none', '#1f6b45', 13) + p(c.d, 'none', '#2f9e5b', 6, 'stroke-dasharray="3 12"');
        CHAUSS.forEach(([L, v], i) => { const q = c.at((i + .5) / 9); s += chaussette(q.x, q.y + 6, ['#d8434b', '#3b78d0', '#3f9d63', '#d8434b', '#8a56c2', '#3b78d0', '#d98a2b', '#3f9d63', '#d8434b'][i], L, v); });
        // les trois sacs
        SACS.forEach(([dit, a, b, m, n, T, ic], i) => { const x = 36 + i * 330, y = 1066; s += p(`M${x + 122} ${y + 26}q-22 -26 -40 -34q82 -20 158 0q-20 10 -40 34q92 34 92 128q0 62 -40 74h-184q-40 -12 -40 -74q0 -94 94 -128z`, '#d9b27a', '#7a4b22', 3.5) + p(`M${x + 118} ${y + 28}q44 14 88 0`, 'none', '#a4343a', 9) + ico(ic, x + 278, y + 38, 54);
            s += t(x + 160, y + 66, dit, 27, ENC, 800) + rr(x + 78, y + 88, 164, 40, 8, '#fffdf6', ENC, 2) + t(x + 160, y + 108, `ratio ${m} : ${n}`, 24, '#a4343a', 800) + t(x + 106, y + 148, a, 21, ENC, 700) + t(x + 214, y + 148, b, 21, ENC, 700) + vide(x + 106, y + 184, 78, 42, T * m / (m + n), 26) + vide(x + 214, y + 184, 78, 42, T * n / (m + n), 26); });
        // la souris, et deux innocents
        s += ico('cat', 88, 958, 130) + ico('dog', 968, 958, 130, true) + ico('mouse', 742, 1004, 50) + ico('candy', 772, 1016, 24);
        s += plaque(this, { y: 24 }) + note(1, 156, 588, 232, 'Partage chaque sac entre les deux enfants, dans le *ratio* de l\'étiquette.', '#a4343a', { z: 20 }) + note(2, 402, 588, 246, 'Chaque part est brodée sur une *chaussette* : trouve-la.', '#a4343a', { z: 20 }) + note(3, 664, 588, 232, 'Lis les six lettres, dans l\'ordre des enfants : de Zoé à Max.', '#a4343a', { z: 20 });
        return s + cadenas(this, { lib: 330 });
    },
    verifier() { return SACS.map(([, , , m, n, T]) => [m, n].map(k => { const q = CHAUSS.filter(c => c[1] === T / (m + n) * k); if (q.length !== 1) throw Error('chaussette'); return q[0][0]; }).join('')).join(''); },
    solution: ['Bonbons : 2 + 3 = 5 parts de 12, donc 24 et 36. Noix : 5 + 3 = 8 parts de 7, donc 35 et 21. Oranges : 5 + 6 = 11 parts de 4, donc 20 et 24.', 'Chaussettes : 24 S, 36 O, 35 U, 21 R, 20 I, 24 S.', 'La souris : elle est cachée à droite du feu, avec son bonbon.']
};

// ─── 7. LA GUIRLANDE DE PHOTOS ──────────────────────────────────────────────
const PHOTOS = [['Mamie', 'old-woman', 'R', 71, 'Le triple de mon âge, moins 13, cela fait 200.'], ['Léa', 'girl', 'U', 15, 'J\'ai 3 ans de plus que Tom.'], ['Maman', 'woman-curly-hair', 'R', 40, 'C\'est ma fête : j\'ai 40 ans aujourd\'hui !'], ['Nino', 'child', 'S', 5, 'Dans 10 ans, j\'aurai le triple de mon âge.'], ['Papi', 'old-man', 'E', 74, 'Mon âge plus sa moitié, cela fait 111.'], ['Tom', 'boy', 'O', 12, 'Léa et moi, nous avons 27 ans à nous deux.'], ['Papa', 'man-beard', 'I', 44, 'Enlève 4 à mon âge : c\'est celui de Maman.']];
const P7 = {
    n: 7, titre: 'La guirlande de photos', type: 'guirlande', niveau: 4, maths: ['mettre un problème en équation', 'résoudre une équation'], teinte: '#7a3e9d', reponse: 'SOURIRE', libelle: 'Le mot du livre d\'or',
    histoire: 'Pour l\'anniversaire de Maman, on a accroché sept photos. Quelqu\'un a mélangé la guirlande ! Au dos de chaque photo, une phrase permet de retrouver l\'âge. Remets la famille dans l\'ordre et lis le mot du livre d\'or.',
    dessin() {
        let s = papierPeint('#dbe7ea', '#d0dfe3', 1250, 60) + parquet(1180, '#c59a6a', '#b2824f') + rr(0, 1150, 1050, 18, 0, '#fff', '#a8b7bb', 2);
        const C = [cable(-10, 300, 1060, 300, 44), cable(-10, 716, 1060, 716, 40)], R = [[0, 1, 2, 3], [4, 5, 6]];
        C.forEach((c, i) => { s += fil(c, '#8a5a2b', 5); R[i].forEach((k, j) => { const [nom, ic, L, age, dit] = PHOTOS[k], q = c.at(i ? .306 + j * .194 : .13 + j * .247), a = [-2.5, 1.8, -1.2, 2.4, 1.2, -1.2, 1][k], w = i ? 200 : 226, h = 322;
            s += g(q.x, q.y, rr(-w / 2 + 5, 8, w, h, 4, '#000', '', 0, 'opacity=".2"') + rr(-w / 2, 0, w, h, 4, '#fff', '#b9c2cc', 2) + rr(-w / 2 + 14, 16, w - 28, 132, 2, ['#ffe3c9', '#d5ecff', '#ffe0ea', '#e2f5d6', '#e9e0fb', '#fff3c4', '#d8f3ef'][k]) + ico(ic, 0, 84, 116) + ro(-w / 2 + 34, 36, 19, '#7a3e9d', '#fff', 2.5) + t(-w / 2 + 34, 36, L, 23, '#fff', 800) + t(0, 168, nom, 25, '#7a3e9d', 800) + (() => { const e = para(-w / 2 + 12, 190, w - 24, dit, 18.5, { a: 'middle' }); return e.s; })() + vide(-22, 288, 74, 44, age, 26) + t(42, 288, 'ans', 21, ENC, 700, 'middle') + pince(0, -2), 1, a); }); });
        // le buffet
        s += rr(250, 1190, 550, 22, 5, '#7a4b2a', ENC, 3) + rr(270, 1212, 510, 128, 4, '#94603a', ENC, 3) + rr(290, 1230, 225, 92, 4, '#a9713b', ENC, 2.5) + rr(535, 1230, 225, 92, 4, '#a9713b', ENC, 2.5) + ro(500, 1276, 7, '#e8bd4f', ENC, 2) + ro(550, 1276, 7, '#e8bd4f', ENC, 2) + ico('birthday-cake', 525, 1138, 118) + ico('bouquet', 340, 1140, 100) + ico('open-book', 700, 1160, 84) + ico('wrapped-gift', 98, 1262, 120) + ico('balloon', 960, 1180, 110) + ico('balloon', 905, 1230, 90);
        s += plaque(this) + note(1, 22, 800, 182, 'Trouve l\'*âge* de chacun. Une équation peut aider.', '#7a3e9d', { z: 20 }) + note(2, 848, 800, 182, 'Range les photos du plus *jeune* au plus *âgé*.', '#7a3e9d', { z: 20 }) + note(3, 848, 980, 182, 'Lis les lettres dans cet ordre.', '#7a3e9d', { z: 20 });
        return s + cadenas(this, { lib: 330 });
    },
    verifier() {
        const A = {}; for (let x = 1; x < 120; x++) { if (3 * x - 13 === 200) A.Mamie = x; if (x + 10 === 3 * x) A.Nino = x; if (x * 1.5 === 111) A.Papi = x; if (x + x + 3 === 27) { A.Tom = x; A['Léa'] = x + 3; } } A.Maman = 40; A.Papa = 44;
        for (const q of PHOTOS) if (A[q[0]] !== q[3]) throw Error(q[0]); return [...PHOTOS].sort((a, b) => A[a[0]] - A[b[0]]).map(q => q[2]).join('');
    },
    solution: ['Nino : x + 10 = 3x, donc 5 ans. Tom et Léa : x + x + 3 = 27, donc 12 et 15 ans. Maman 40, Papa 44. Mamie : 3x − 13 = 200, donc 71 ans. Papi : 1,5x = 111, donc 74 ans.', 'Ordre : Nino, Tom, Léa, Maman, Papa, Mamie, Papi.', 'S, O, U, R, I, R, E : sourire.']
};

// ─── 8. LA FÊTE DES LANTERNES ───────────────────────────────────────────────
const e = (p1, e1) => ({ p: String(p1), e: String(e1) });
const LANT = [['T', [e(2, 3), '+', e(2, 2)], 12], ['O', [e(2, 2), '×', e(2, 3)], 32], ['R', ['8', '÷', '2'], 4], ['I', [e(6, 2)], 36], ['D', [e(2, 5), '÷', e(2, 4)], 2], ['G', ['4', '×', '4'], 16], ['E', [e(3, 2), '×', '2'], 18], ['N', [e(2, 5), '+', e(2, 5)], 64], ['A', [e(2, 6), '÷', e(2, 3)], 8], ['S', [e(5, 2), '−', '1'], 24]];
const lanterne = (x, y, c, L, f) => g(x, y, li(0, -26, 0, 0, '#ffd34d', 3) + rr(-26, -4, 52, 14, 4, '#eaa50e', ENC, 2) + ov(0, 62, 74, 58, c, ENC, 3) + p('M-38 14Q-64 62 -38 110M38 14Q64 62 38 110', 'none', '#7f1220', 2.5, 'opacity=".55"') + rr(-26, 112, 52, 13, 4, '#eaa50e', ENC, 2) + suite(5, i => li(-16 + i * 8, 126, -16 + i * 8, 152, '#ffd34d', 3)).join('') + rr(-64, 38, 128, 46, 9, '#fffdf6', ENC, 2.5) + f + ro(0, 20, 16, '#fffdf6', ENC, 2) + t(0, 20, L, 20, ENC, 800));
const P8 = {
    n: 8, titre: 'La fête des lanternes', type: 'guirlande', niveau: 4, maths: ['puissances de 2', 'produits et quotients de puissances'], teinte: '#b4232a', reponse: 'DRAGON', libelle: 'Qui ouvre le défilé ?',
    histoire: 'Ce soir, le défilé passe sur le pont. Dix lanternes sont allumées, mais quatre d\'entre elles sont des imposteurs : leur nombre n\'est pas une puissance de 2. Les six autres disent qui marche en tête.',
    dessin() {
        let s = ciel([[0, '#0d1433'], [.6, '#2c2455'], [1, '#5a2f5e']]) + etoiles(120, 0, 200, 1050, 760, 9) + lune(920, 396, 38) + colline(950, 40, '#1a1a3d', 11) + rr(0, 1010, 1050, 475, 0, '#14284a') + suite(30, i => li((i * 211) % 1020, 1030 + (i * 47) % 300, (i * 211) % 1020 + 50, 1030 + (i * 47) % 300, '#3e6a95', 3, 'opacity=".6"')).join('');
        // le pont rouge
        s += p('M-20 1010Q525 800 1070 1010V1046Q525 846 -20 1046Z', '#a3202c', ENC, 3) + suite(12, i => { const x = 40 + i * 88, y = 1010 - 101 * (1 - ((x - 525) / 545) ** 2); return rr(x - 7, y - 58, 14, 66, 3, '#c9302c', ENC, 2.5) + ro(x, y - 62, 9, '#eaa50e', ENC, 2); }).join('') + p('M-20 962Q525 752 1070 962', 'none', '#c9302c', 10);
        const F = [cable(-10, 296, 780, 262, 34), cable(130, 512, 1060, 480, 34), cable(60, 712, 990, 712, 20)], N = [3, 4, 3]; let k = 0;
        F.forEach((c, i) => { s += fil(c, '#d9a94a', 4); for (let j = 0; j < N[i]; j++) { const q = c.at((j + [.62, .5, .5][i]) / N[i]), [L, f] = LANT[k++]; s += halo(q.x, q.y + 90, 120, '#ff6a3d', .35) + lanterne(q.x, q.y + 26, '#d8363c', L, ligne(0, 61, f, 29, ENC, 800)); } });
        // la rive : les six étiquettes à remplir
        s += rr(40, 1210, 970, 112, 16, '#fffdf6', '#b4232a', 3.5) + suite(6, i => { const x = 126 + i * 160, q = 'DRAGON'[i]; return t(x - 26, 1282, '2', 40, ENC, 800) + vide(x + 14, 1262, 44, 40, i + 1, 24) + rouge(t(x + 50, 1282, q, 26, '#c62828', 800)) + (i < 5 ? t(x + 82, 1282, '<', 30, '#b4232a', 800) : ''); }).join('');
        s += ico('sailboat', 525, 1040, 110) + ico('lotus', 100, 1088, 60) + ico('lotus', 940, 1086, 66) + ico('lotus', 300, 1076, 42);
        s += plaque(this) + note(1, 752, 192, 276, 'Calcule chaque lanterne. *Barre* les quatre qui ne sont pas des puissances de 2.', '#b4232a', { z: 20 }) + note(2, 40, 1122, 440, 'Écris les six autres sous la forme d\'une *puissance de 2*.', '#b4232a', { z: 20 });
        return s + note(3, 520, 1122, 490, 'Range-les de la plus petite à la plus grande et lis leurs lettres.', '#b4232a', { z: 20 }) + cadenas(this, { lib: 330 });
    },
    verifier() { const v = (f) => eval(f.map(k => (typeof k === 'object' ? `(${k.p}**${k.e})` : k.replace('×', '*').replace('÷', '/').replace('−', '-'))).join(' ')); for (const [, f, w] of LANT) if (v(f) !== w) throw Error(JSON.stringify(f)); return LANT.filter(q => Number.isInteger(Math.log2(v(q[1])))).sort((a, b) => a[2] - b[2]).map(q => q[0]).join(''); },
    solution: ['Les imposteurs : 8 + 4 = 12, 6 × 6 = 36, 9 × 2 = 18, 25 − 1 = 24.', 'Les autres : 2 puissance 1 (D), puissance 2 (R), puissance 3 (A), puissance 4 (G), puissance 5 (O), puissance 6 (N, car 32 + 32 = 64).', 'De 2 à 64 : D, R, A, G, O, N.']
};
export default [P6, P7, P8];

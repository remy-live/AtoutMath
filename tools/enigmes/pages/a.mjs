import { ABC, ENC, ampoule, alphabet, cable, cadeau, cadenas, ciel, colline, ecriteau, etoile, etoiles, fil, flocons, fleche, frac, g, halo, ico, large, li, ligne, lune, maison, n1, nb, note, nuage, ov, p, para, plaque, poly, rang, ro, rouge, rr, sapin, suite, t, vide } from '../outils.mjs';

// ─── 1. LA GUIRLANDE DU SAPIN ───────────────────────────────────────────────
const MOTIF = 'NARUIET', GRILLEES = [['100 − 44', 56], ['9 × 5', 45], ['8 × 9', 72], ['12 × 8', 96], ['4 × 30', 120], ['11 × 12', 132], ['4 × 25', 100], ['8 × 25', 200]];
const TONS = { N: '#e4483a', A: '#f4c430', R: '#3f7fe0', U: '#2fa866', I: '#e87fb0', E: '#f28a2e', T: '#9a63d8' };
const P1 = {
    n: 1, titre: 'La guirlande du sapin', type: 'guirlande', niveau: 6, maths: ['division euclidienne', 'tables'], teinte: '#b3261e', reponse: 'TRAINEAU', libelle: 'Qu\'est-ce que le lutin a oublié dehors ?',
    histoire: 'La grande guirlande compte 200 ampoules, et le même motif recommence jusqu\'au bout. Cette nuit, huit ampoules ont grillé. Leurs lettres, dans l\'ordre des cadeaux, disent ce que le lutin a oublié dehors.',
    dessin() {
        let s = ciel([[0, '#0f1f45'], [.55, '#27457f'], [1, '#6f8fc4']]) + etoiles(90, 0, 190, 1050, 800, 1) + lune(925, 330, 52) + colline(1010, 30, '#dfe9f7', 2) + colline(1090, 22, '#f4f8fd', 5);
        s += maison(70, 1035, 120, 90, { c: '#7a4f3a', t: '#f4f8fd', n: 2, m: 1 }) + sapin(955, 1060, 170, { c: ['#1c5540', '#236a4d'], n: 4 }) + sapin(238, 1040, 120, { c: ['#1c5540', '#236a4d'], n: 4 });
        s += sapin(560, 1165, 900, { W: 700, n: 5 }) + p(etoile(560, 268, 44, 19), '#ffd34d', '#8a5a12', 3) + halo(560, 268, 110, '#ffe79a', .6);
        // la guirlande : trois passages devant l'arbre, vingt et une ampoules, puis des points
        const F = [cable(470, 432, 655, 470, 26), cable(402, 610, 742, 662, 40), cable(338, 822, 812, 878, 44)], N = [4, 6, 9]; let k = 0;
        F.forEach((c, i) => { s += fil(c, '#152a1f', 4.5) + (i < 2 ? p(`M${n1(c.at(1).x)} ${n1(c.at(1).y)}q34 14 24 42`, 'none', '#152a1f', 4.5, 'opacity=".55"') : ''); });
        F.forEach((c, i) => { for (let j = 0; j < N[i]; j++) { const q = c.at((j + .5) / N[i]), L = MOTIF[k % 7]; s += ampoule(q.x, q.y, q.a, TONS[L], { r: 21, l: L, z: 23, halo: 0 }) + ro(q.x + 20, q.y + 8, 12.5, '#fff', ENC, 1.6) + t(q.x + 20, q.y + 8, k + 1, 14, ENC, 800); k++; } });
        s += rr(834, 800, 178, 66, 12, '#fffdf6', '#b3261e', 2.5) + t(923, 821, '… et ainsi', 20, ENC, 700) + t(923, 845, 'jusqu\'à 200', 20, ENC, 700);
        // les cadeaux
        const co = [['#c9302c', '#ffe08a'], ['#2f6fd0', '#fff'], ['#2f9e5b', '#ffd9d9'], ['#8a4bc0', '#ffe08a']], w = 112;
        GRILLEES.forEach(([c, v], i) => { const x = 40 + i * 122.5, h = 96, y = 1240 - h; s += cadeau(x, y, w, h, ...co[i % 4]) + rr(x + 6, y + 14, w - 12, 34, 5, '#fff', ENC, 1.5) + t(x + w / 2, y + 31, c, 21, ENC, 800) + vide(x + w / 2, y + 72, 74, 34, v, 23); });
        s += rr(40, 1249, 968, 78, 12, '#fff', '#b3261e', 3) + GRILLEES.map(([, v], i) => t(96 + i * 122.5, 1266, 'reste', 15, '#5b6579', 700) + vide(96 + i * 122.5, 1299, 66, 38, v % 7 === 0 ? '0' : v % 7, 23)).join('');
        s += flocons(60, 0, 200, 1050, 1000, 3);
        s += plaque(this) + note(1, 30, 262, 306, 'Le motif de la guirlande se répète. *Combien* d\'ampoules compte-t-il ?', '#b3261e', { cases: [{ v: 7, w: 74, u: 'ampoules' }] })
            + note(2, 726, 420, 296, 'Chaque cadeau cache le *numéro* d\'une ampoule grillée. Calcule-le.', '#b3261e')
            + note(3, 30, 640, 268, 'Divise ce numéro par la longueur du motif : le *reste* donne la place de l\'ampoule dans le motif. Reste~0 : c\'est la dernière.', '#b3261e') + cadenas(this, { lib: 330 });
        return s;
    },
    verifier() { return GRILLEES.map(([c, v]) => { const x = eval(c.replace('×', '*').replace('−', '-')); if (x !== v) throw Error(c); return MOTIF[(v - 1) % 7]; }).join(''); },
    solution: ['Le motif compte 7 ampoules : N, A, R, U, I, E, T.', 'Les ampoules grillées : 56, 45, 72, 96, 120, 132, 100, 200.', 'Restes dans la division par 7 : 0, 3, 2, 5, 1, 6, 2, 4, donc T, R, A, I, N, E, A, U.']
};

// ─── 2. LA GUINGUETTE ───────────────────────────────────────────────────────
const LUC = 'LUCIOLE', bits = (v) => suite(5, i => (v >> (4 - i)) & 1);
const P2 = {
    n: 2, titre: 'La guinguette', type: 'guirlande', niveau: 6, maths: ['doubles', 'additions', 'écriture binaire'], teinte: '#1f5f8b', reponse: LUC, libelle: 'Le mot des ampoules',
    histoire: 'Ce soir, le patron de la guinguette a dévissé des ampoules exprès : il a caché le nom de sa barque dans ses sept guirlandes. Une ampoule allumée compte, une ampoule éteinte ne compte pas.',
    dessin() {
        let s = ciel([[0, '#141b3d'], [.6, '#3c3a78'], [1, '#c96b5b']]) + etoiles(110, 0, 200, 1050, 900, 4) + lune(120, 330, 46) + colline(1085, 18, '#23294f', 3) + rr(0, 1115, 1050, 370, 0, '#1b3f63') + suite(26, i => li((i * 173) % 1000, 1135 + (i * 37) % 190, (i * 173) % 1000 + 46, 1135 + (i * 37) % 190, '#5d8fb5', 3, 'opacity=".55"')).join('');
        // le ponton et les deux mâts
        s += rr(0, 1080, 1050, 46, 0, '#7a5233', ENC, 2.5) + suite(22, i => li(i * 50, 1080, i * 50, 1126, '#5b3a1f', 2.5)).join('') + suite(6, i => rr(60 + i * 180, 1126, 18, 54, 0, '#5b3a1f')).join('');
        s += rr(296, 262, 20, 822, 6, '#5b3a1f', ENC, 2.5) + rr(1002, 262, 20, 822, 6, '#5b3a1f', ENC, 2.5) + ro(306, 258, 13, '#ffd34d', ENC, 2.5) + ro(1012, 258, 13, '#ffd34d', ENC, 2.5);
        [...LUC].forEach((L, i) => { const y = 300 + i * 106, c = cable(306, y, 1012, y, 17), b = bits(rang(L)); s += fil(c, '#0c1022', 4.5); b.forEach((on, j) => { const q = c.at((j + .7) / 6.4); s += ampoule(q.x, q.y, q.a, on ? '#ffd34d' : '#4a5270', { r: 22, on: !!on, s: on ? '#8a5a12' : '#161b30' }) + (on ? suite(7, k => { const a = (-20 + k * 36.7) * Math.PI / 180, X = q.x, Y = q.y + 30; return li(X + 33 * Math.cos(a), Y + 33 * Math.sin(a), X + 43 * Math.cos(a), Y + 43 * Math.sin(a), '#ffe79a', 3.5); }).join('') : ''); });
            const f = c.at(5.75 / 6.4); s += rr(f.x - 36, f.y - 2, 66, 44, 8, '#fffdf6', ENC, 2.5) + vide(f.x - 3, f.y + 20, 56, 34, rang(L), 23) + ro(277, y + 6, 17, '#1f5f8b', '#fff', 2) + t(277, y + 6, i + 1, 20, '#fff', 800); });
        // l'ardoise : la valeur des places
        s += rr(318, 1030, 640, 74, 10, '#23302b', '#a9713b', 7) + suite(5, j => { const x = 306 + 706 * (j + .7) / 6.4; return vide(x, 1067, 78, 46, [16, 8, 4, 2, 1][j], 26, { f: j === 4 ? '#ffe79a' : '#fff' }) + (j === 4 ? t(x, 1067, '1', 27, ENC, 800) : '') + (j < 4 ? t(x + 58, 1067, '←', 24, '#fff', 700) : ''); }).join('');
        s += ico('person-beard', 74, 1012, 118) + ico('wine-glass', 150, 1040, 60) + ico('accordion', 208, 1034, 92) + ico('sailboat', 905, 1200, 120, true) + ico('duck', 140, 1200, 60) + ico('duck', 215, 1216, 44);
        s += plaque(this) + note(1, 24, 420, 226, 'Une ampoule vaut le *double* de sa voisine de droite. La dernière vaut 1. Remplis l\'ardoise, en bas.', '#1f5f8b') + note(2, 24, 640, 226, 'Sur chaque guirlande, *additionne* les ampoules allumées. Écris le total au bout du fil.', '#1f5f8b') + note(3, 262, 1146, 524, 'Chaque total est le rang d\'une lettre. Lis le mot, de la guirlande 1 à la 7.', '#1f5f8b');
        s += alphabet(262, 1232, 748, { h: 48, z: 21 }) + cadenas(this, { lib: 300 });
        return s;
    },
    verifier() { return [...LUC].map(L => ABC[bits(rang(L)).reduce((a, b, j) => a + b * [16, 8, 4, 2, 1][j], 0) - 1]).join(''); },
    solution: ['De droite à gauche : 1, 2, 4, 8, 16.', 'Totaux : 8 + 4 = 12 ; 16 + 4 + 1 = 21 ; 2 + 1 = 3 ; 8 + 1 = 9 ; 8 + 4 + 2 + 1 = 15 ; 8 + 4 = 12 ; 4 + 1 = 5.', '12, 21, 3, 9, 15, 12, 5 : L, U, C, I, O, L, E.']
};
export default [P1, P2];

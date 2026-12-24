import { ABC, ENC, alphabet, cable, cadenas, ciel, colline, degrade, etoile, etoiles, fil, flocons, flou, frac, g, halo, ico, large, li, ligne, lune, maison, n1, nb, note, nuage, ov, p, papierPeint, para, parquet, pince, plaque, poli, poly, rad, rang, ro, rogne, rouge, rr, sapin, signe, soleil, suite, t, vide } from '../outils.mjs';

// ─── 11. LE GRAND PAVOIS ────────────────────────────────────────────────────
const PAV = [['M', 4, 3, 3, 25], ['E', 5, 2, 4, 40], ['T', 5, 4, 2, 10], ['E', 4, 3, 9, 75], ['P', 5, 4, 6, 30], ['T', 5, 3, 9, 60], ['E', 5, 3, 3, 20]];
const P11 = {
    n: 11, titre: 'Le grand pavois', type: 'guirlande', niveau: 5, maths: ['fraction d\'une surface', 'fraction et pourcentage'], teinte: '#14507a', reponse: 'TEMPETE', libelle: 'Qu\'annonce le capitaine ?',
    histoire: 'Les jours de fête, un navire hisse tous ses pavillons : c\'est le grand pavois. Aujourd\'hui, le capitaine a mélangé les siens pour prévenir le port en secret. Range-les, et tu liras son message.',
    dessin() {
        let s = ciel([[0, '#7fb2d6'], [.5, '#cfe4f0'], [1, '#e9f1f2']]) + nuage(860, 300, 1.7, '#6b7688', .95) + nuage(700, 268, 1.2, '#808b9c', .95) + nuage(985, 356, 1.2, '#59647a', .95) + ico('high-voltage', 900, 392, 64) + ico('high-voltage', 760, 340, 44) + nuage(150, 280, .9);
        // la mer et le navire
        s += rr(0, 1010, 1050, 475, 0, '#2a6f97') + suite(4, i => p('M-20 ' + (1030 + i * 74) + suite(12, () => 'q22 -20 46 0t46 0').join(''), 'none', '#5fa3c6', 4, 'opacity=".6"')).join('');
        s += p('M120 948H930Q905 1010 850 1064H236Q160 1020 120 948Z', '#7a4326', ENC, 4) + p('M142 980H912', 'none', '#e8bd4f', 7) + suite(9, i => ro(262 + i * 66, 1020, 11, '#f7e3b5', ENC, 2.5)).join('') + p('M930 948L1032 900', 'none', '#7a4326', 12);
        const mat = (x, y) => rr(x - 9, y, 18, 950 - y, 4, '#8a5a34', ENC, 2.5); s += mat(300, 300) + mat(560, 226) + mat(800, 330);
        const A = [[26, 960], [300, 306], [560, 232], [800, 336], [1026, 898]]; for (let i = 0; i < 4; i++) s += li(...A[i], ...A[i + 1], '#5b4a35', 4);
        // les sept pavillons, sur deux drisses
        const K = [cable(-6, 470, 1056, 452, 28), cable(60, 712, 1000, 712, 24)], N = [4, 3], T = ['#e4572e', '#2f6fd0', '#2f9e5b', '#8a4bc0', '#eaa50e', '#c0367c', '#0f8a8a']; let k = 0;
        K.forEach((c, r) => { s += fil(c, '#3a2c1c', 4.5); for (let j = 0; j < N[r]; j++) { const [L, m, n, q, v] = PAV[k], a = c.at((j + .5) / N[r]), W = 150, H = 104, cw = W / m, ch = H / n, x = a.x - W / 2, y = a.y + 6, ord = suite(m * n).sort((u, w) => ((u * 7 + k * 3) % (m * n)) - ((w * 7 + k * 3) % (m * n))).slice(0, q);
            s += rr(x - 6, a.y - 6, 10, 132, 3, '#5b4a35', ENC, 1.5) + suite(m * n, i => rr(x + 4 + (i % m) * cw, y + Math.floor(i / m) * ch, cw, ch, 0, ord.includes(i) ? T[k] : '#fff', ENC, 2)).join('') + rr(x + 4, y, W, H, 0, 'none', ENC, 3.5) + ro(x + W + 4, y + 4, 19, ENC, '#fff', 2) + t(x + W + 4, y + 4, L, 23, '#fff', 800);
            const Y = y + 150, g2 = (q0, m0) => { const f = (u, w) => (w ? f(w, u % w) : u); return f(q0, m0); }, d = g2(q, m * n); s += rr(x - 14, Y - 40, 188, 80, 10, '#fffdf6', '#14507a', 2.5) + vide(x + 20, Y - 19, 46, 30, q, 20) + li(x - 6, Y, x + 46, Y, ENC, 3) + vide(x + 20, Y + 19, 46, 30, m * n, 20) + t(x + 62, Y, '=', 24) + vide(x + 108, Y, 58, 44, v, 24) + t(x + 154, Y, '%', 24); k++; } });
        s += ico('man-pilot', 380, 918, 62) + ico('parrot', 690, 926, 50) + ico('anchor', 180, 1000, 56);
        s += plaque(this) + note(1, 36, 1096, 300, 'Quelle *fraction* de chaque pavillon est coloriée ? Compte les cases.', '#14507a') + note(2, 350, 1096, 310, 'Transforme-la en *pourcentage*. Pense à 10 %, 25 %, 50 %…', '#14507a') + note(3, 674, 1096, 340, 'Hisse les pavillons du plus *petit* pourcentage au plus *grand* : lis les lettres.', '#14507a');
        s += rr(36, 1232, 978, 84, 14, '#fffdf6', '#14507a', 3) + suite(7, i => { const v = [...PAV].sort((a, b) => a[4] - b[4])[i][4]; return vide(112 + i * 134, 1274, 74, 46, v, 24) + t(i < 6 ? 171 + i * 134 : 160 + i * 134, 1274, i < 6 ? '% <' : '%', 21, '#14507a', 800); }).join('');
        return s + cadenas(this, { lib: 330 });
    },
    verifier() { const q = PAV.map(([L, m, n, k, v]) => { if (k / m / n * 100 !== v) throw Error(L); return [k / m / n, L]; }); if (new Set(q.map(x => x[0])).size !== 7) throw Error('égaux'); return q.sort((a, b) => a[0] - b[0]).map(x => x[1]).join(''); },
    solution: ['Première drisse : M 3 cases sur 12, E 4 sur 10, T 2 sur 20, E 9 sur 12. Seconde drisse : P 6 sur 20, T 9 sur 15, E 3 sur 15.', 'M 25 %, E 40 %, T 10 %, E 75 %, P 30 %, T 60 %, E 20 %.', '10 % T, 20 % E, 25 % M, 30 % P, 40 % E, 60 % T, 75 % E : tempête. Les nuages arrivent.']
};

// ─── 12. L'ARBRE À VŒUX ─────────────────────────────────────────────────────
const x2 = { p: 'x', e: '2' }, xx = (n) => ({ p: n + 'x', e: '2' });
const PIERRES = [[['(x + 3)(x + 2)'], [1, 5, 6]], [['(x − 4)(x + 4)'], [1, 0, -16]], [[{ p: '(x + 5)', e: '2' }], [1, 10, 25]], [['(2x + 1)(x − 3)'], [2, -5, -3]], [['(x − 6)(x − 1)'], [1, -7, 6]], [['(x + 6)(x + 1) − 2x'], [1, 5, 6]]];
const VOEUX = [['A', [1, 0, 25]], ['O', [1, 10, 25]], ['S', [1, 6, 5]], ['T', [1, 0, -16]], ['U', [1, 7, 6]], ['E', [1, 5, 6]], ['N', [2, -7, -3]], ['L', [1, -7, 6]], ['R', [1, 0, 16]], ['I', [2, -5, -3]], ['V', [1, -8, 16]]];
const poly2 = ([a, b, c]) => [a === 1 ? x2 : xx(a), ...(b ? [b > 0 ? '+' : '−', Math.abs(b) + 'x'] : []), ...(c ? [c > 0 ? '+' : '−', String(Math.abs(c))] : [])];
const P12 = {
    n: 12, titre: 'L\'arbre à vœux', type: 'guirlande', niveau: 3, maths: ['double distributivité', 'réduire une expression'], teinte: '#8a2f63', reponse: 'ETOILE', libelle: 'Que veut voir filer le jardinier ?',
    histoire: 'Au Japon, chaque été, on accroche des vœux de papier aux branches. Le jardinier a gravé le sien sur les six pierres du chemin. Chaque pierre a son jumeau dans l\'arbre : la même expression, écrite autrement.',
    dessin() {
        let s = ciel([[0, '#2a1f4e'], [.55, '#6b3f7c'], [1, '#e08a7a']]) + etoiles(100, 0, 180, 1050, 620, 15) + lune(130, 300, 46) + ico('mount-fuji', 850, 830, 250) + colline(925, 16, '#4b6b4a', 4) + colline(985, 14, '#5d8257', 9);
        // l'arbre
        s += p('M470 1010Q500 860 440 760Q330 700 180 690Q330 660 460 700Q470 560 380 470Q500 540 524 640Q590 520 720 470Q610 580 586 690Q730 640 880 680Q730 700 610 770Q560 860 600 1010Z', '#5b3a2a', '#2f1c14', 4);
        const f = [[120, 480, 130], [940, 470, 130], [180, 640, 130], [330, 500, 130], [540, 420, 150], [740, 470, 130], [890, 630, 120], [430, 610, 90], [660, 600, 100]]; f.forEach(([x, y, r], i) => { s += ro(x, y, r, ['#e58fb0', '#eba6c1', '#d9769d'][i % 3], '', 0, 'opacity=".96"') + ro(x + r * .5, y + r * .3, r * .6, '#eba6c1') + ro(x - r * .5, y + r * .35, r * .55, '#e58fb0'); }); s += suite(16, i => ico('cherry-blossom', 120 + (i * 137) % 820, 400 + (i * 89) % 300, 34)).join('');
        // les papiers
        const pos = [[150, 420], [390, 330], [650, 318], [880, 404], [130, 604], [372, 512], [628, 500], [892, 588], [250, 790], [522, 676], [790, 790]], co = ['#fff3b8', '#d3f0e2', '#ffd9d2', '#d6e6ff'];
        VOEUX.forEach(([L, e], i) => { const [x, y] = pos[i]; s += li(x, y - 34, x, y, '#fff', 2.5) + rr(x - 112 + 3, y + 4, 224, 66, 6, '#000', '', 0, 'opacity=".25"') + rr(x - 112, y, 224, 66, 6, co[i % 4], ENC, 2.5) + ro(x - 84, y + 33, 19, '#8a2f63') + t(x - 84, y + 33, L, 23, '#fff', 800) + ligne(x + 24, y + 34, poly2(e), 24, ENC, 700); });
        // les pierres
        PIERRES.forEach(([e, r], i) => { const x = 192 + (i % 3) * 333, y = 1118 + Math.floor(i / 3) * 116; s += p(`M${x - 152} ${y + 34}Q${x - 164} ${y - 46} ${x - 60} ${y - 50}T${x + 90} ${y - 50}Q${x + 166} ${y - 42} ${x + 154} ${y + 30}Q${x + 128} ${y + 54} ${x} ${y + 52}T${x - 152} ${y + 34}Z`, '#b9bec6', '#5b6270', 3.5) + ro(x - 126, y - 22, 17, '#8a2f63', '#fff', 2) + t(x - 126, y - 22, i + 1, 20, '#fff', 800) + ligne(x + 12, y - 22, e, 25, ENC, 800) + rr(x - 118, y + 4, 242, 40, 7, '#fff', '#5b6270', 2) + rouge(ligne(x + 3, y + 25, poly2(r), 22, '#c62828', 800)); });
        s += plaque(this) + note(1, 28, 928, 322, '*Développe* et *réduis* l\'expression gravée sur chaque pierre.', '#8a2f63') + note(2, 364, 928, 322, 'Retrouve dans l\'arbre le papier qui dit *la même chose*.', '#8a2f63') + note(3, 700, 928, 322, 'Lis les lettres dans l\'ordre des pierres. Une lettre peut servir deux fois.', '#8a2f63');
        return s + cadenas(this, { lib: 360 });
    },
    verifier() { const F = [x => (x + 3) * (x + 2), x => (x - 4) * (x + 4), x => (x + 5) ** 2, x => (2 * x + 1) * (x - 3), x => (x - 6) * (x - 1), x => (x + 6) * (x + 1) - 2 * x]; return F.map(f => { const q = VOEUX.filter(([, [a, b, c]]) => [-3, -1, 0, 2, 5, 7].every(x => a * x * x + b * x + c === f(x))); if (q.length !== 1) throw Error('vœu'); return q[0][0]; }).join(''); },
    solution: ['Pierre 1 : x² + 5x + 6. Pierre 2 : x² − 16. Pierre 3 : x² + 10x + 25.', 'Pierre 4 : 2x² − 5x − 3. Pierre 5 : x² − 7x + 6. Pierre 6 : x² + 7x + 6 − 2x = x² + 5x + 6, comme la première.', 'E, T, O, I, L, E : une étoile filante.']
};
export default [P11, P12];

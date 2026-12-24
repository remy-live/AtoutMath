import { ABC, ENC, cable, ciel, colline, degrade, etat, etoile, etoiles, fil, fleche, flocons, g, halo, hasard, ico, li, lune, maison, melange, n1, nuage, ov, p, papierPeint, parquet, phrase, pince, poli, poly, rad, rangee, ro, rogne, rouge, rr, sapin, secteur, serrure, signe, soleil, suite, t, ROUGE } from '../outils.mjs';

// ─── M4. LES FLOCONS PLIÉS ──────────────────────────────────────────────────
// La feuille est pliée en quatre. Dans le quart plié, (0,0) est le CENTRE de la feuille ; les plis sont x = 0 et y = 0.
const TRI = (x, y, X, Y, a, b) => [[x, y], [X, Y], [a, b]];
const COUPES = {
    R: [TRI(0, .3, 0, .7, .42, .5), TRI(.3, 1, .7, 1, .5, .72)],
    I: [TRI(.3, 0, .7, 0, .5, .42), TRI(.3, 1, .7, 1, .5, .72)],
    D: [TRI(0, 0, .5, 0, 0, .5), TRI(1, 1, .55, 1, 1, .55)],
    E: [TRI(.55, .55, .92, .55, .55, .92), TRI(0, .15, 0, .5, .3, .32)],
    A: [TRI(.3, 0, .7, 0, .5, .42), TRI(1, .3, 1, .7, .72, .5)],
    U: [TRI(1, .25, 1, .75, .55, .5), TRI(0, 0, .34, 0, 0, .34)]
};
const PLIES = [...'RIDEAU'];
const LEURRES4 = { O: [TRI(0, 0, .5, 0, 0, .5), TRI(1, 0, .55, 0, 1, .45)], N: [TRI(0, .3, 0, .7, .42, .5), TRI(1, .3, 1, .7, .72, .5)], T: [TRI(.55, .55, .92, .55, .55, .92), TRI(.15, 0, .5, 0, .32, .3)], S: [TRI(.25, 1, .75, 1, .5, .55), TRI(0, 0, .34, 0, 0, .34)] };
/** Le quart plié, centre de la feuille en bas à gauche ; plis marqués par un double trait. */
const quart = (T, x, y, a, f = '#eaf4ff', trou = '#8a5a34') => g(x, y, rr(0, -a, a, a, 0, f, ENC, 3) + p(`M0 ${-a}V0H${a}V${-a * .085}H${a * .085}V${-a}Z`, '#6aa8ff', ENC, 2.2) + T.map(q => poly(q.map(([u, v]) => [u * a, -v * a]), trou, ENC, 2.5)).join('') + T.map(q => { const V = q.filter(k => k[0] === 0), H = q.filter(k => k[1] === 0); return (V.length === 2 ? li(0, -V[0][1] * a, 0, -V[1][1] * a, trou, 5) : '') + (H.length === 2 ? li(H[0][0] * a, 0, H[1][0] * a, 0, trou, 5) : ''); }).join(''));
const ouvert = (T, x, y, a, trou, f = '#ffffff') => g(x, y, rr(-a, -a, 2 * a, 2 * a, 0, f, ENC, 2.5) + T.map(q => [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([sx, sy]) => poly(q.map(([u, v]) => [sx * u * a, sy * v * a]), trou, trou, 1.5)).join('')).join('') + li(0, -a, 0, a, '#9cc3ee', 2, 'stroke-dasharray="5 6"') + li(-a, 0, a, 0, '#9cc3ee', 2, 'stroke-dasharray="5 6"'));
const bouton = (x, y) => ro(x, y, 7.5, '#e4483a', ENC, 1.8) + ro(x - 2, y - 2, 1.4, '#fff') + ro(x + 2.4, y + 1.6, 1.4, '#fff');
const M4 = {
    n: 4, nom: 'Les flocons pliés', niveau: 6, dur: 2, maths: ['symétrie axiale', 'plier, découper'], teinte: '#1f5f8b', reponse: 'RIDEAU',
    phrase: 'Six papiers pliés, quelques coups de ciseaux, et la fenêtre de grand-mère s\'est décorée toute seule.',
    dessin() {
        let s = papierPeint('#e9d3b4', '#e3caa7', 1000, 76) + rr(0, 960, 1050, 525, 0, '#9c6a3c');
        const F = degrade([[0, '#15305e'], [.7, '#4f7db5'], [1, '#9dbede']]); s += F.d + rr(70, 138, 910, 640, 8, '#f7f3ea', ENC, 4) + rr(98, 164, 854, 588, 2, F.u, ENC, 3) + rogne('M98 164h854v588h-854Z', etoiles(60, 98, 164, 950, 500, 6) + colline(700, 18, '#e9f1fa', 5, 5, 800) + sapin(180, 720, 130, { c: ['#2a6650', '#32745c'], n: 4 }) + sapin(880, 724, 150, { c: ['#2a6650', '#32745c'], n: 4 }) + flocons(60, 98, 164, 950, 750, 11));
        // les flocons ouverts, suspendus sur deux rangs
        const H = [['N', 0], ['D', 0], ['T', 0], ['I', 0], ['S', 0], ['E', 1], ['O', 1], ['R', 1], ['A', 1], ['U', 1]], fond = '#2f568f';
        s += li(92, 178, 958, 178, '#c9a227', 4); H.forEach(([L, r], i) => { const x = 184 + (i % 5) * 170, y = r ? 606 : 316, T = COUPES[L] || LEURRES4[L]; s += li(x, r ? 424 : 178, x, y - 62, '#e9d7a8', 2.4) + ouvert(T, x, y, 62, r ? '#5a86bd' : fond) + ro(x, y + 86, 21, '#fffdf6', ENC, 2.5) + t(x, y + 86, L, 26, ENC, 800); });
        s += p('M30 128H1020V152H30Z', '#8a5a2b', ENC, 2.5) + p('M40 146Q96 460 36 790H-20V146Z', '#b8434e', '#7f2630', 3) + p('M1010 146Q954 460 1014 790H1070V146Z', '#b8434e', '#7f2630', 3) + rr(46, 772, 958, 28, 6, '#f7f3ea', ENC, 3);
        // la table : la leçon de pliage, puis les six papiers pliés
        s += rr(20, 846, 1010, 448, 18, '#8a5a34', '#4a2d16', 5) + suite(7, i => p(`M30 ${884 + i * 60}q260 -14 520 4t470 -4`, 'none', '#7b4e2b', 3)).join('');
        const y0 = 940; s += rr(46, 872, 958, 140, 12, '#f4e3c3', '#4a2d16', 3); const fl = (x) => fleche(x - 17, y0, x + 17, y0, '#4a2d16', 5);
        s += rr(84, y0 - 52, 104, 104, 0, '#eaf4ff', ENC, 3) + li(136, y0 - 52, 136, y0 + 52, '#3f7fe0', 3, 'stroke-dasharray="7 6"') + poly([[136, y0 - 52], [136, y0 + 52], [104, y0 + 30], [104, y0 - 66]], '#bcd9f7', ENC, 3) + p(`M98 ${y0 - 34}q34 -52 74 -12`, 'none', '#c62828', 5) + p(`M156 ${y0 - 50}l17 5 2 -18`, 'none', '#c62828', 5) + fl(224);
        s += rr(262, y0 - 52, 52, 104, 0, '#eaf4ff', ENC, 3) + li(262, y0, 314, y0, '#3f7fe0', 3, 'stroke-dasharray="7 6"') + poly([[262, y0], [314, y0], [328, y0 + 32], [276, y0 + 32]], '#bcd9f7', ENC, 3) + li(262, y0 - 52, 262, y0 + 52, ENC, 13) + li(262, y0 - 52, 262, y0 + 52, '#8fc0ff', 7.5) + p(`M334 ${y0 + 34}q30 -34 -6 -62`, 'none', '#c62828', 5) + p(`M345 ${y0 - 18}l-18 -12 -3 18`, 'none', '#c62828', 5) + fl(392);
        s += quart([], 430, y0 + 32, 64) + fl(530) + quart([TRI(0, .3, 0, .75, .5, .52)], 574, y0 + 32, 64) + ico('scissors', 672, y0 - 4, 64, true, 0) + fl(746) + ouvert([TRI(0, .3, 0, .75, .5, .52)], 868, y0, 60, '#8a5a34');
        PLIES.forEach((L, i) => { const x = 58 + i * 161, y = 1220; s += rr(x - 3, y - 122, 132, 132, 4, '#000', '', 0, 'opacity=".18"') + quart(COUPES[L], x, y, 124, '#eaf4ff', '#8a5a34') + rangee(i + 1, x + 62, 1262, 21, (a, b) => g(a, b, bouton(0, 0), 1.2)); });
        s += rouge(PLIES.map((L, i) => ro(58 + i * 161 + 104, 1112, 21, '#fff', ROUGE, 4) + t(58 + i * 161 + 104, 1112, L, 26, ROUGE, 800)).join(''));
        return s + phrase(this) + serrure(this, { cote: 88, hm: 30, gap: 18, bande: '#fffdf6', marque: (i, x, y) => rangee(i + 1, x, y, 15.5, (a, b) => g(a, b, bouton(0, 0), .95)) });
    },
    verifier() { // on ouvre chaque papier plié, point par point, et on cherche le flocon qui a les mêmes trous
        const dans = (q, x, y) => { const s = (a, b) => (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]), k = [s(q[0], q[1]), s(q[1], q[2]), s(q[2], q[0])]; return k.every(v => v >= -1e-9) || k.every(v => v <= 1e-9); };
        const image = (T) => suite(400, i => { const x = Math.abs((i % 20 - 9.5) / 10), y = Math.abs((Math.floor(i / 20) - 9.5) / 10); return T.some(q => dans(q, x, y)) ? 1 : 0; }).join(''), tous = { ...COUPES, ...LEURRES4 }, V = Object.fromEntries(Object.entries(tous).map(([L, T]) => [L, image(T)])); const vals = Object.values(V); for (let i = 0; i < vals.length; i++) for (let j = i + 1; j < vals.length; j++) { let d = 0; for (let k = 0; k < 400; k++) d += vals[i][k] !== vals[j][k]; if (d < 24) throw Error('flocons trop semblables ' + d); }
        return PLIES.map(L => Object.keys(V).filter(k => V[k] === image(COUPES[L])).join('')).join(''); },
    voir: ['La leçon est en haut de la table : une feuille, pliée en deux, puis encore en deux, un coup de ciseaux, et l\'on rouvre. Les bords bleus épais sont les plis.', 'Un trou fait sur un pli s\'ouvre en deux ; au coin des deux plis, il fait un seul trou au centre ; loin des plis, il y en a quatre.', 'Dix flocons à la fenêtre pour six papiers : les autres sont ce qu\'on obtient en se trompant de pli. Les boutons rouges donnent l\'ordre.'],
    solution: 'Papiers 1 à 6 : R, I, D, E, A, U. Les flocons de papier font le rideau de la fenêtre.',
    pouces: ['Regarde la leçon, en haut de la table. Que montrent les bords bleus ?', 'Le coin où les deux bords bleus se touchent, c\'est où, sur la feuille ouverte ?', 'Un trou au bord de la feuille reste au bord quand on rouvre.']
};

// ─── M5. LE CHÂTEAU AUX BOUGIES ─────────────────────────────────────────────
export const GRILLE = ['ABCDE', 'FGHIJ', 'KLMNO', 'PQRST', 'UVXYZ']; // vingt-cinq cases : sans le W
const DON = 'FESTIN', ou = (L) => { const j = GRILLE.findIndex(q => q.includes(L)); return [GRILLE[j].indexOf(L) + 1, j + 1]; };
export const bougie = (x, y, k = 1) => g(x, y, halo(0, -26, 26, '#ffd34d', .8) + rr(-6, -16, 12, 34, 2, '#fff7e0', ENC, 2) + p('M0 -40q9 12 0 20q-9 -8 0 -20z', '#ffb02e', ENC, 1.8), k), torche = (x, y, k = 1) => g(x, y, halo(0, -22, 30, '#ff8a3d', .8) + p('M-5 20L-9 -8H9L5 20Z', '#7a4b22', ENC, 2) + p('M0 -44q17 16 10 32q-10 8 -20 0q-7 -16 10 -32z', '#ff6a2c', ENC, 1.8) + p('M0 -28q7 8 3 16h-7q-3 -8 4 -16z', '#ffd34d', ''), k);
const bouclier = (x, y, k = 1) => g(x, y, p('M-9 -10H9V1Q9 9 0 13Q-9 9 -9 1Z', '#3f7fe0', ENC, 2) + li(0, -9, 0, 11, '#fff', 2.5) + li(-8, -1, 8, -1, '#fff', 2.5), k);
const M5 = {
    n: 5, nom: 'Le château aux bougies', niveau: 6, dur: 1, maths: ['repérage dans un tableau'], teinte: '#6a2436', reponse: DON,
    phrase: 'Au château, une bonne nouvelle passe de fenêtre en fenêtre : on allume des bougies et des torches.',
    dessin() {
        let s = rr(0, 0, 1050, 1485, 0, '#565066') + suite(20, j => suite(9, i => rr(i * 132 - (j % 2 ? 66 : 0), j * 76, 128, 72, 4, ['#5d576e', '#524c61', '#665f78'][(i * 5 + j * 3) % 3])).join('')).join('');
        // les six fenêtres, trois de chaque côté : la voûte porte les bougies, le bas les torches
        const V = [[0, 0, 3], [0, 1, 5], [0, 2, 1], [1, 0, 6], [1, 1, 2], [1, 2, 4]]; // [côté, rang, boucliers]
        V.forEach(([c, r, n]) => { const x = c ? 894 : 156, y = 170 + r * 370, w = 262, h = 300, [col, lig] = ou(DON[n - 1]); s += p(`M${x - w / 2} ${y + h}V${y + 104}Q${x - w / 2 + 6} ${y + 24} ${x} ${y}Q${x + w / 2 - 6} ${y + 24} ${x + w / 2} ${y + 104}V${y + h}Z`, '#2a2438', '#1a1624', 6) + p(`M${x - w / 2 + 16} ${y + h - 10}V${y + 110}Q${x - w / 2 + 22} ${y + 40} ${x} ${y + 18}Q${x + w / 2 - 22} ${y + 40} ${x + w / 2 - 16} ${y + 110}V${y + h - 10}Z`, '#141b3a', '') + etoiles(12, x - 110, y + 60, x + 110, y + 240, n) + rr(x - w / 2 + 14, y + 156, w - 28, 13, 3, '#8a8398', ENC, 2.5) + rr(x - w / 2 - 12, y + h - 12, w + 24, 22, 4, '#8a8398', ENC, 3);
            s += rangee(col, x, y + 137, 43, (a, b) => bougie(a, b, 1.12)) + rangee(lig, x, y + h - 36, 46, (a, b) => torche(a, b, 1.12)) + rangee(n, x, y + h + 27, 30, (a, b) => bouclier(a, b, 1.15)); });
        // la grande tapisserie
        s += rr(294, 206, 462, 20, 8, '#c9a227', ENC, 3) + ro(292, 216, 15, '#c9a227', ENC, 3) + ro(758, 216, 15, '#c9a227', ENC, 3) + rr(306, 224, 438, 700, 0, '#8f1d3f', ENC, 4) + rr(317, 235, 416, 678, 0, 'none', '#e8bd4f', 4) + suite(14, i => p(`M${306 + i * 31.28} 924v26l15.64 14 15.64 -14v-26z`, '#c9a227', ENC, 2)).join('');
        const G = 57, gx = 440, gy = 412; s += suite(5, i => { const n = i + 1, x = gx + (i + .5) * G; return suite(n, q => { const rg = Math.floor(q / 2), seul = q === n - 1 && n % 2; return bougie(x + (seul ? 0 : q % 2 ? 12 : -12), gy - 30 - rg * 47, .8); }).join(''); }).join('') + suite(5, j => suite(j + 1, q => torche(gx - 16 - q * 21, gy + (j + .5) * G + 5, .72)).join('')).join('');
        s += GRILLE.map((L, j) => [...L].map((c, i) => rr(gx + i * G, gy + j * G, G, G, 0, (i + j) % 2 ? '#f4e3c3' : '#e8cf9c', ENC, 2.5) + t(gx + (i + .5) * G, gy + (j + .5) * G + 1, c, 32, '#5e1029', 800)).join('')).join('');
        s += ico('person-with-crown', 525, 822, 130) + p('M400 734h250', 'none', '#e8bd4f', 4);
        s += rr(0, 1284, 1050, 201, 0, '#3d374b') + suite(9, i => rr(i * 120 - 20, 1284, 116, 40, 3, '#48415a')).join('') + ico('dog', 470, 1212, 104) + ico('crossed-swords', 525, 1050, 124);
        s += rouge(V.map(([c, r, n]) => ro((c ? 894 : 156) + 100, 170 + r * 370 + 40, 24, '#fff', ROUGE, 4) + t((c ? 894 : 156) + 100, 170 + r * 370 + 40, DON[n - 1], 30, ROUGE, 800)).join(''));
        return s + phrase(this) + serrure(this, { cote: 90, gap: 20, bande: '#fffdf6', marque: (i, x, y) => rangee(i + 1, x, y, 16, (a, b) => bouclier(a, b, .74)) });
    },
    verifier() { return [...DON].map(L => { const [c, l] = ou(L); return GRILLE[l - 1][c - 1]; }).join(''); },
    voir: ['Chaque fenêtre a deux étages : des bougies en haut, des torches en bas. On les compte.', 'La grande tapisserie porte les mêmes signes : de une à cinq bougies au-dessus des colonnes, de une à cinq torches devant les lignes. On croise.', 'Les écus bleus sous les fenêtres donnent l\'ordre, comme sous le cadenas.'],
    solution: 'Dans l\'ordre des écus : F (1 bougie, 2 torches), E (5, 1), S (4, 4), T (5, 4), I (4, 2), N (4, 3) : FESTIN. C\'est le carré de Polybe, un vrai code de l\'Antiquité.',
    pouces: ['Compte les flammes d\'une seule fenêtre, en haut puis en bas.', 'Où retrouves-tu des bougies et des torches, ailleurs qu\'aux fenêtres ?', 'Les bougies choisissent une colonne, les torches une ligne.']
};
export default [M4, M5];

import { ENC, ROUGE, bas, fleche, g, haut, ico, jeton, li, p, papierPeint, ro, rouge, rr, suite, t } from '../outils-enfants.mjs';

// ─── 36. LES DOMINOS — les mêmes points se touchent ──────────────────────────
const DEPART36 = [0, 3], TAS = [['I', 2, 6, 14], ['E', 1, 4, -10], ['S', 5, 3, 8], ['T', 6, 4, -14], ['U', 5, 2, 10]]; // lettre, haut, bas, inclinaison
const PIPS = { 0: [], 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
const domino = (x, y, u, a, b, inc = 0, c = '#fffdf6') => g(x, y, rr(-u / 2 + 4, -u + 6, u, 2 * u, u * .14, '#000', '', 0, 'opacity=".2"') + rr(-u / 2, -u, u, 2 * u, u * .14, c, ENC, u * .045) + li(-u * .36, 0, u * .36, 0, ENC, u * .035) + [[a, -u / 2], [b, u / 2]].map(([n, d]) => PIPS[n].map(([i, j]) => ro(i * u * .25, d + j * u * .25, u * .085, ENC)).join('')).join(''), 1, inc);
const E36 = {
    n: 36, nom: 'Les dominos', age: 8, dur: 2, maths: ['reconnaître un nombre', 'enchaîner'], teinte: '#33407a', reponse: 'SUITE', souris: [1008, 1196, 42],
    phrase: 'Deux dominos se touchent toujours par le même nombre de points.',
    dessin() {
        let s = rr(0, 0, 1050, 1485, 0, '#e3efe6') + rr(24, 168, 1002, 236, 26, '#8fcaa0', '#4c8a63', 6);
        // la file : le premier est posé, les cinq autres attendent
        s += domino(122, 262, 78, ...DEPART36, -90, '#ffd34d') + suite(5, i => { const x = 122 + (i + 1) * 161; return rr(x - 78, 223, 156, 78, 11, '#cfe8d6', '#4c8a63', 3.5, 'stroke-dasharray="11 8"') + li(x, 232, x, 292, '#4c8a63', 3) + rr(x - 28, 322, 56, 56, 8, '#fffdf6', '#4c8a63', 3.5, 'stroke-dasharray="9 7"') + rouge(t(x, 351, this.reponse[i], 40, ROUGE, 800)); }).join('');
        s += TAS.map(([L, a, b, inc], i) => { const x = [180, 500, 830, 330, 680][i], y = i < 3 ? 610 : 996; return domino(x, y, 150, a, b, inc) + jeton(x + 118, y + 18, L, 44); }).join('');
        return s + haut(this) + bas(this);
    },
    verifier() { let q = DEPART36[1], m = ''; const R = [...TAS]; while (R.length) { const k = R.filter(d => d[1] === q || d[2] === q); if (k.length !== 1) throw Error('dominos : ' + k.length + ' choix'); m += k[0][0]; q = k[0][1] === q ? k[0][2] : k[0][1]; R.splice(R.indexOf(k[0]), 1); } return m; },
    voir: ['Le domino jaune commence la file et finit par 3. Le suivant doit avoir un côté 3.', 'On peut retourner un domino : 5 et 3, ou 3 et 5.'],
    solution: '3 et 5 : S. 5 et 2 : U. 2 et 6 : I. 6 et 4 : T. 4 et 1 : E.',
    pouces: ['Le domino jaune finit par 3. Quel domino a aussi un côté 3 ?', 'Dessine-le dans la file, puis cherche le suivant.']
};

// ─── 37. LES FEUILLES TOMBÉES — laquelle est dessus ? ────────────────────────
// du bas du tas vers le haut : lettre, centre, inclinaison, place de la lettre, couleur
const FEUILLES = [['S', 276, 402, -6, -64, -40, '#cfe3f2'], ['U', 560, 366, 5, 20, -52, '#fbe7a1'], ['S', 800, 548, -4, 62, -10, '#d8ecc4'], ['S', 716, 812, 7, 66, 40, '#f6cfd9'], ['E', 432, 930, -5, 10, 60, '#e3d6f5'], ['D', 270, 684, 4, 0, 0, '#ffd9b0']];
const coins = ([, x, y, a], w = 164, h = 150) => { const r = a * Math.PI / 180; return [[-w, -h], [w, -h], [w, h], [-w, h]].map(([u, v]) => [x + u * Math.cos(r) - v * Math.sin(r), y + u * Math.sin(r) + v * Math.cos(r)]); };
const dansF = ([x, y], P) => { let r = false; for (let i = 0, j = 3; i < 4; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) r = !r; return r; };
const seCroisent = (A, B) => { for (let i = 0; i <= 20; i++) for (let j = 0; j <= 20; j++) { const u = i / 20, v = j / 20, q = [0, 1].map(k => (1 - u) * (1 - v) * A[0][k] + u * (1 - v) * A[1][k] + u * v * A[2][k] + (1 - u) * v * A[3][k]); if (dansF(q, B)) return true; } return false; };
const E37 = {
    n: 37, nom: 'Les feuilles tombées', age: 8, dur: 2, maths: ['dessus, dessous'], teinte: '#8a4b12', reponse: 'DESSUS', souris: [546, 640, 46],
    phrase: 'Le vent a fait tomber six feuilles. Laquelle est arrivée la dernière ? Et avant ?',
    dessin() {
        let s = rr(0, 0, 1050, 1485, 0, '#f4ead8') + suite(9, i => li(0, 160 + i * 130, 1050, 160 + i * 130, '#e6d7bd', 5)).join('') + suite(22, i => li((i * 211) % 1050, 160 + (i % 9) * 130, (i * 211) % 1050, 290 + (i % 9) * 130, '#e6d7bd', 5)).join('');
        s += FEUILLES.map(([L, x, y, a, u, v, c], k) => g(x, y, rr(-164 + 6, -150 + 10, 328, 300, 6, '#000', '', 0, 'opacity=".2"') + rr(-164, -150, 328, 300, 6, c, ENC, 6) + suite(5, i => li(-140, -106 + i * 52, 140, -106 + i * 52, '#00000018', 4)).join('') + ro(u, v, 46, c) + t(u, v + 2, L, 92, ENC, 800) + rouge(ro(u + 62, v - 40, 24, '#fff', ROUGE, 4) + t(u + 62, v - 39, 6 - k, 30, ROUGE, 800)), 1, a)).join('');
        // le vent, en traits : des feuilles d'arbre en décor se comptaient avec les six autres
        s += [[880, 250, 1], [90, 1120, .9], [880, 1090, 1.1]].map(([x, y, k]) => g(x, y, p('M-70 0H34Q62 0 62 -22T34 -42Q14 -42 16 -24M-44 22H70M-20 44H30Q48 44 46 60', 'none', '#b9a98a', 7), k)).join('');
        return s + haut(this) + bas(this, { cote: 110, gap: 22, hm: 60, marque: (i, x, y) => suite(6, j => rr(x - (j === i ? 40 : 30), y - 25 + j * 8.6, j === i ? 80 : 60, 6.4, 2, j === i ? ENC : '#c9bfa6')).join('') });
    },
    verifier() { // une feuille est dessus si rien ne la recouvre ; on l'enlève, et l'on recommence
        const C = FEUILLES.map(f => coins(f)), sur = (i, j) => j > i && seCroisent(C[i], C[j]); let R = FEUILLES.map((_, i) => i), m = ''; while (R.length) { const l = R.filter(i => !R.some(j => sur(i, j))); if (l.length !== 1) throw Error('deux feuilles libres'); m += FEUILLES[l[0]][0]; R = R.filter(i => i !== l[0]); } return m; },
    voir: ['Une seule feuille se voit en entier : c\'est la dernière tombée. On l\'enlève en pensée, et l\'on recommence.', 'Sous le cadenas, un petit tas : on part de celle du dessus.'],
    solution: 'Du dessus vers le dessous : D, E, S, S, U, S.',
    pouces: ['Quelle feuille n\'est recouverte par aucune autre ?', 'Imagine que tu l\'enlèves : laquelle se voit en entier, maintenant ?']
};

// ─── 38. LE ROBOT — suivre des flèches sur un quadrillage ────────────────────
const PAS = { d: [1, 0], g: [-1, 0], h: [0, -1], b: [0, 1] }, ORDRES = ['dbb', 'ddd', 'dhh', 'bbb', 'ggb', 'ggb'];
const G38 = ['.MA.TU', 'P.S.E.', '.B..OR', 'T..A.L', '.E.O.I', 'SN..P.'];
const E38 = {
    n: 38, nom: 'Le robot', age: 8, dur: 2, maths: ['se déplacer sur un quadrillage', 'programmer'], teinte: '#3b4a78', reponse: 'BOULON', souris: [1012, 1146, 38],
    phrase: 'Le robot suit ses flèches, et s\'arrête six fois. Qu\'a-t-il perdu ?',
    dessin() {
        const u = 158, X = 51, Y = 162; let s = rr(0, 0, 1050, 1485, 0, '#e8edf6') + rr(X - 10, Y - 10, 6 * u + 20, 6 * u + 20, 12, '#8792a3', ENC, 5);
        s += G38.map((l, r) => [...l].map((L, c) => rr(X + c * u + 4, Y + r * u + 4, u - 8, u - 8, 10, (r + c) % 2 ? '#f6f8fc' : '#e3eaf5') + (L === '.' ? '' : t(X + (c + .5) * u, Y + (r + .5) * u + 2, L, 88, ENC, 800))).join('')).join('') + ico('robot', X + u / 2, Y + u / 2, 128);
        let x = 0, y = 0; ORDRES.forEach((o, i) => { let d = `M${X + (x + .5) * u} ${Y + (y + .5) * u}`; for (const k of o) { x += PAS[k][0]; y += PAS[k][1]; d += `L${X + (x + .5) * u} ${Y + (y + .5) * u}`; } s += rouge(p(d, 'none', ROUGE, 7, 'opacity=".55"') + ro(X + (x + .5) * u, Y + (y + .5) * u, 58, 'none', ROUGE, 7) + t(X + (x + .9) * u, Y + (y + .16) * u, i + 1, 34, ROUGE, 800)); });
        const f = (k, a, b) => { const [i, j] = PAS[k], l = 17; return fleche(a - i * l, b - j * l, a + i * l, b + j * l, ENC, 7, 2.1); };
        return s + haut(this) + bas(this, { cote: 110, gap: 22, hm: 156, marque: (i, a, b) => [...ORDRES[i]].map((k, j) => f(k, a, b + (j - 1) * 49)).join('') });
    },
    verifier() { let x = 0, y = 0, m = ''; for (const o of ORDRES) { for (const k of o) { x += PAS[k][0]; y += PAS[k][1]; } m += G38[y][x]; } return m; },
    voir: ['Sous chaque case, trois flèches : trois pas. Le robot repart toujours de l\'endroit où il s\'est arrêté.'],
    solution: 'Un à droite, deux en bas : B. Trois à droite : O. Un à droite, deux en haut : U. Trois en bas : L. Deux à gauche, un en bas : O. Encore deux à gauche, un en bas : N.',
    pouces: ['Pose ton doigt sur le robot, et suis les trois premières flèches.', 'Repars de la lettre B avec les trois flèches suivantes.']
};

// ─── 39. LE JEU DE L'OIE — les dés font avancer ──────────────────────────────
const DES = [3, 5, 2, 6, 1, 4], PISTE = [...'LSGTOIPAUGMDRBCNEVSTRIAO'];
const de = (x, y, z, n) => rr(x - z / 2, y - z / 2, z, z, z * .2, '#fffdf6', ENC, z * .07) + ({ 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] })[n].map(([a, b]) => ro(x + a * z * .25, y + b * z * .25, z * .092, ENC)).join('');
const P39 = suite(24, i => { const r = Math.floor(i / 6), c = r % 2 ? 5 - i % 6 : i % 6; return [175 + c * 140, 400 + r * 206]; });
const E39 = {
    n: 39, nom: 'Le jeu de l\'oie', age: 8, dur: 2, maths: ['avancer d\'un nombre', 'ajouter'], teinte: '#2f7a4d', reponse: 'GAGNER', souris: [60, 1172, 42],
    phrase: 'Les six dés ont roulé : avance ton pion, et découvre ce que tu vas faire !',
    dessin() {
        let s = rr(0, 0, 1050, 1485, 0, '#e4f2dc') + rr(24, 158, 1002, 996, 40, '#cfe8b4', '#4c8a63', 6);
        const d = `M175 250V400H875Q955 400 955 503T875 606H175Q95 606 95 709T175 812H875Q955 812 955 915T875 1018H175`; s += p(d, 'none', ENC, 146) + p(d, 'none', '#f3dfb6', 134);
        s += P39.map(([x, y], i) => ro(x, y, 53, ['#ffd9b0', '#cfe3f2', '#f6cfd9', '#e3d6f5'][i % 4], ENC, 5) + t(x, y + 2, PISTE[i], 66, ENC, 800)).join('');
        s += ico('goose', 175, 252, 138) + fleche(268, 262, 360, 262, '#4c8a63', 9) + suite(3, r => { const [x, y] = [[958, 503], [92, 709], [958, 915]][r]; return p(`M${x - 13} ${y - 8}l13 16l13 -16`, 'none', '#a87038', 8); }).join('');
        let q = -1; s += rouge(DES.map((n, i) => { q += n; const [x, y] = P39[q]; return ro(x, y, 60, 'none', ROUGE, 8) + ro(x + 48, y - 46, 20, '#fff', ROUGE, 4) + t(x + 48, y - 45, i + 1, 26, ROUGE, 800); }).join(''));
        return s + haut(this) + bas(this, { cote: 110, gap: 22, hm: 70, marque: (i, x, y) => de(x, y, 60, DES[i]) });
    },
    verifier() { let q = 0, m = ''; for (const n of DES) { q += n; m += PISTE[q - 1]; } return m; },
    voir: ['Le premier dé fait avancer de 3 cases, le deuxième de 5 cases de plus, et ainsi de suite.', 'La piste tourne au bout de chaque ligne : on suit le chemin.'],
    solution: 'Trois cases : G. Cinq de plus : A. Deux : G. Six : N. Une : E. Quatre : R.',
    pouces: ['Regarde le premier dé : avance de trois cases depuis l\'oie.', 'Repars de la case où tu es, avec le dé suivant.']
};

// ─── 40. ÇA RIME — écouter la fin des mots ───────────────────────────────────
const RIMES = [['rabbit', 'evergreen-tree'], ['sailboat', 'top-hat'], ['blossom', 'red-heart'], ['fox', 'duck'], ['mouse', 'ant']], DROITE40 = [['duck', 'E'], ['top-hat', 'I'], ['ant', 'S'], ['evergreen-tree', 'R'], ['red-heart', 'M']];
const E40 = {
    n: 40, nom: 'Deux par deux', age: 8, dur: 2, maths: ['écouter', 'associer'], teinte: '#a62a5b', reponse: 'RIMES', souris: [58, 1240, 44],
    phrase: 'Dis leurs noms tout haut, et écoute la fin : ils vont deux par deux.',
    dessin() {
        let s = papierPeint('#fdeef4', '#fbe3ec', 1485, 84);
        // l'exemple : maison, poisson
        s += rr(205, 160, 640, 158, 30, '#fffdf6', ENC, 5) + ico('house', 320, 238, 118) + ico('fish', 730, 240, 112) + li(400, 240, 650, 240, '#d9572e', 7, 'stroke-dasharray="3 15"') + ico('musical-notes', 525, 226, 62);
        s += RIMES.map(([a], i) => { const y = 420 + i * 166; return rr(40, y - 76, 236, 152, 24, '#fff', '#d66a8c', 6) + ico(a, 158, y, 122) + ro(300, y, 11, ENC); }).join('') + DROITE40.map(([b, L], i) => { const y = 420 + i * 166; return rr(688, y - 76, 322, 152, 24, '#fff', '#d66a8c', 6) + ico(b, 790, y, 118) + jeton(928, y, L, 48) + ro(664, y, 11, ENC); }).join('');
        s += rouge(RIMES.map(([, b], i) => li(300, 420 + i * 166, 664, 420 + DROITE40.findIndex(q => q[0] === b) * 166, ROUGE, 6)).join(''));
        return s + haut(this) + bas(this, { marque: (i, x, y) => ico(RIMES[i][0], x, y, 54) });
    },
    verifier() { return RIMES.map(([, b]) => DROITE40.find(q => q[0] === b)[1]).join(''); },
    voir: ['L\'exemple relie la maison et le poisson : ils finissent par le même son.'],
    solution: 'Lapin et sapin R, bateau et chapeau I, fleur et cœur M, renard et canard E, souris et fourmi S.',
    pouces: ['Mai-son, pois-son : écoute la fin.', 'Lapin… qu\'est-ce qui finit aussi par « pin » ?']
};
export default [E36, E37, E38, E39, E40];

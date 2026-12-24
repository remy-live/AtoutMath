import { ENC, ROUGE, bas, ciel, colline, g, haut, ico, jeton, li, nuage, ov, p, papierPeint, parquet, ro, rouge, rr, soleil, suite, t } from '../outils-enfants.mjs';

// ─── 1. LES POUPÉES RUSSES — de la plus petite à la plus grande ──────────────
const POUPEES = [['M', 3, 205, 560], ['M', 1, 500, 560], ['A', 4, 812, 560], ['N', 5, 300, 1112], ['A', 2, 730, 1112]], TAILLE = [0, 150, 212, 285, 365, 455]; // lettre, rang, x, bas
const E1 = {
    n: 1, nom: 'Les poupées russes', age: 6, dur: 1, maths: ['ranger par taille'], teinte: '#b02a5b', reponse: 'MAMAN', souris: [560, 1090, 50],
    phrase: 'De la plus petite à la plus grande : qui les poupées appellent-elles ?',
    dessin() {
        let s = papierPeint('#fdeef2', '#fbe3ea', 1485, 84) + rr(34, 560, 982, 26, 6, '#c98d4f', ENC, 4) + rr(34, 1112, 982, 26, 6, '#c98d4f', ENC, 4);
        s += POUPEES.map(([L, k, x, y]) => { const h = TAILLE[k]; return ico('nesting-dolls', x, y - h * .485, h) + jeton(x, y - h * .27, L, 18 + k * 6); }).join('') + ico('potted-plant', 946, 1052, 120);
        return s + haut(this) + bas(this, { marque: (i, x, y) => ico('nesting-dolls', x, y, 22 + i * 7.5) });
    },
    verifier() { return [...POUPEES].sort((a, b) => TAILLE[a[1]] - TAILLE[b[1]]).map(q => q[0]).join(''); },
    voir: ['Chaque poupée a une lettre sur le ventre. Sous le cadenas, les poupées grandissent.'],
    solution: 'De la plus petite à la plus grande : M, A, M, A, N.',
    pouces: ['Montre-moi la plus petite poupée.', 'Et maintenant, une un peu plus grande.']
};

// ─── 2. LE PETIT TRAIN — il se lit depuis la locomotive, donc de droite à gauche ─
const WAGONS = ['E', 'G', 'A', 'L', 'P'], CW = ['#f2b134', '#6bbf59', '#4aa3df', '#e8743b', '#b06bc9'];
const E2 = {
    n: 2, nom: 'Le petit train', age: 6, dur: 1, maths: ['sens de lecture', 'premier, dernier'], teinte: '#1f6f9f', reponse: 'PLAGE', souris: [86, 1190, 50],
    phrase: 'Où va le petit train ? Demande d\'abord à la locomotive !',
    dessin() {
        let s = ciel([[0, '#cfeafc'], [.6, '#eef9ff'], [1, '#eef9ff']]) + soleil(160, 300, 62) + nuage(470, 290, 1.2) + nuage(820, 350, .95) + colline(560, 40, '#cfe8b4', 4) + colline(660, 26, '#b6db94', 9) + ico('deciduous-tree', 120, 610, 150) + ico('deciduous-tree', 930, 620, 130) + ico('house', 520, 600, 110);
        // les rails, le train qui part vers la droite
        s += rr(0, 922, 1050, 26, 0, '#b99a76') + suite(18, i => rr(i * 62 - 8, 918, 26, 40, 3, '#8a5a2b', ENC, 2.5)).join('') + rr(0, 908, 1050, 11, 0, '#8792a3', ENC, 2.5);
        s += WAGONS.map((L, i) => { const x = 22 + i * 158; return rr(x + 140, 852, 26, 10, 3, '#5b6579', ENC, 2.5) + rr(x, 760, 144, 114, 16, CW[i], ENC, 5) + rr(x - 4, 748, 152, 22, 8, '#fffdf6', ENC, 4) + ro(x + 34, 884, 24, '#5b6579', ENC, 5) + ro(x + 110, 884, 24, '#5b6579', ENC, 5) + ro(x + 34, 884, 7, '#fff') + ro(x + 110, 884, 7, '#fff') + jeton(x + 72, 818, L, 38); }).join('');
        s += ico('locomotive', 926, 806, 224, true) + suite(4, i => nuage(960 - i * 78, 640 - i * 22, .42 + i * .12, '#fff', .95)).join('');
        s += rr(0, 958, 1050, 527, 0, '#d9ecc0') + suite(14, i => ico(['tulip', 'blossom', 'sunflower'][i % 3], 60 + (i * 173) % 950, 1010 + (i * 97) % 190, 62)).join('');
        return s + haut(this) + bas(this, { marque: (i, x, y) => (i ? '' : ico('locomotive', x - 104, y + 2, 60)) + rr(x - 32, y - 19, 64, 30, 6, CW[4 - i], ENC, 2.5) + ro(x - 17, y + 13, 7.5, '#5b6579', ENC, 2) + ro(x + 17, y + 13, 7.5, '#5b6579', ENC, 2) }); // une case par wagon ; la locomotive est devant, elle n'a pas de lettre
    },
    verifier() { return [...WAGONS].reverse().join(''); },
    voir: ['La locomotive est à droite : le premier wagon est celui qui la touche.', 'Sous le cadenas, le même petit train, dans l\'autre sens : la locomotive d\'abord, puis un wagon par case.'],
    solution: 'En partant de la locomotive : P, L, A, G, E.',
    pouces: ['Où est la locomotive ?', 'Le premier wagon est juste derrière elle.']
};

// ─── 3. LES BALLONS — chaque ficelle mène à un ballon ────────────────────────
const AMIS3 = [['dog-face', 3], ['cat-face', 0], ['rabbit-face', 4], ['pig-face', 1], ['frog', 2]], MOT3 = 'YOUPI', CB = ['#e4572e', '#2f9e5b', '#2f6fd0', '#eaa50e', '#b34fc4']; // l'ami, et la place de son ballon
const X3 = (i) => 130 + i * 197.5;
const ficelle = (i) => { const a = X3(i), b = X3(AMIS3[i][1]), [u, v] = [[700, 760], [820, 600], [640, 780], [780, 660], [720, 700]][i]; return `M${a} 1010C${a} ${u} ${b} ${v} ${b} 456`; };
const E3 = {
    n: 3, nom: 'Les ballons', age: 6, dur: 1, maths: ['suivre une ligne'], teinte: '#c2452d', reponse: 'YOUPI', souris: [1002, 1190, 46],
    phrase: 'Les ficelles sont tout emmêlées. À qui est chaque ballon ?',
    dessin() {
        let s = ciel([[0, '#d6eefc'], [.7, '#f3fbff'], [1, '#f3fbff']]) + nuage(210, 600, 1) + nuage(860, 640, .9) + colline(1060, 14, '#c8e6a8', 3);
        const o = [1, 3, 0, 4, 2]; s += o.map(i => p(ficelle(i), 'none', '#fff', 19) + p(ficelle(i), 'none', CB[AMIS3[i][1]], 8)).join('');
        s += [0, 1, 2, 3, 4].map(k => { const i = AMIS3.findIndex(q => q[1] === k), x = X3(k); return p(`M${x - 13} 452L${x} 428L${x + 13} 452Z`, CB[k], ENC, 4) + ov(x, 318, 86, 112, CB[k], ENC, 5) + p(`M${x - 52} 292Q${x - 50} 240 ${x - 18} 228`, 'none', '#fff', 10, 'opacity=".7"') + jeton(x, 322, MOT3[i], 46); }).join('');
        s += AMIS3.map(([n], i) => ico(n, X3(i), 1084, 158)).join('');
        return s + haut(this) + bas(this, { marque: (i, x, y) => ico(AMIS3[i][0], x, y, 54) });
    },
    verifier() { const place = {}; AMIS3.forEach(([, k], i) => { place[k] = MOT3[i]; }); if (Object.keys(place).length !== 5) throw Error('deux ficelles au même ballon'); return AMIS3.map(([, k]) => place[k]).join(''); },
    voir: ['On suit chaque ficelle du doigt ou au crayon, de l\'animal à son ballon.', 'Sous le cadenas, les animaux donnent l\'ordre.'],
    solution: 'Le chien tient Y, le chat O, le lapin U, le cochon P, la grenouille I.',
    pouces: ['Suis la ficelle du chien avec ton doigt.', 'Écris sa lettre au-dessus du chien, sur le cadenas.']
};

// ─── 4. L'IMAGIER — la première lettre du nom ────────────────────────────────
const IMAGES4 = [['balloon', 'BALLON'], ['bear', 'OURS'], ['cloud', 'NUAGE'], ['nose', 'NEZ'], ['snail', 'ESCARGOT'], ['turtle', 'TORTUE']], EX4 = [['strawberry', 'F'], ['crescent-moon', 'L'], ['robot', 'R']]; // pas de H : un enfant ne l'entend pas
const E4 = {
    n: 4, nom: 'La pelote de laine', age: 6, dur: 1, maths: ['première lettre d\'un mot'], teinte: '#6a4bb0', reponse: 'BONNET', souris: [82, 1206, 46],
    phrase: 'Que va devenir la pelote de laine ? Les six images le disent.',
    dessin() {
        let s = papierPeint('#f3effb', '#ece6f8', 1050, 84) + parquet(1050, '#e3bd8f', '#d3a873');
        // au mur : trois images qui ont déjà leur lettre
        s += rr(170, 164, 710, 226, 20, '#4b7a5a', '#8a5a2b', 12) + EX4.map(([i, L], k) => { const x = 294 + k * 231; return rr(x - 98, 184, 196, 186, 14, '#fffdf6', ENC, 4) + ico(i, x, 250, 108) + t(x, 338, L, 58, ENC, 800); }).join('');
        // les six images à lire
        s += IMAGES4.map(([i, m], k) => { const x = 189 + (k % 3) * 336, y = 424 + Math.floor(k / 3) * 304; return rr(x - 146 + 4, y + 7, 292, 280, 16, '#000', '', 0, 'opacity=".14"') + rr(x - 146, y, 292, 280, 16, '#fff', ['#e4572e', '#2f9e5b', '#2f6fd0', '#eaa50e', '#b34fc4', '#0f8a8a'][k], 9) + (i === 'cloud' ? rr(x - 134, y + 42, 168, 196, 12, '#bfe0f5') : '') + ico(i, x - 50, y + 140, 158) + rr(x + 42, y + 95, 90, 90, 12, '#f7f3ff', '#8b7bb8', 4, 'stroke-dasharray="12 9"') + rouge(t(x + 87, y + 141, m[0], 62, ROUGE, 800)); }).join('');
        // la pelote et son fil
        const f = 'M660 1190C520 1250 430 1120 300 1160S150 1250 240 1224S430 1160 360 1106S170 1090 60 1130'; s += p(f, 'none', ENC, 13) + p(f, 'none', '#e0507a', 7) + g(24, 50, ro(730, 1096, 112, '#e0507a', ENC, 5) + suite(5, i => p(`M${640 + i * 22} ${1160 - i * 44}Q${730 + i * 8} ${1010 + i * 22} ${822 - i * 6} ${1042 + i * 34}`, 'none', '#b02a5b', 6)).join('') + suite(3, i => p(`M${664 + i * 50} ${1012 + i * 8}Q${700 + i * 40} ${1100} ${690 + i * 46} ${1184 - i * 6}`, 'none', '#f7a3bd', 6)).join(''));
        return s + haut(this) + bas(this, { cote: 110, gap: 22 });
    },
    verifier() { return IMAGES4.map(([, m]) => m[0]).join(''); },
    voir: ['Au tableau, trois images ont déjà leur lettre : fraise F, lune L, robot R. C\'est la première lettre du nom.'],
    solution: 'Ballon B, ours O, nuage N, nez N, escargot E, tortue T.',
    pouces: ['Fraise… F. Lune… L. Et robot ?', 'Dis le nom de l\'image, et écoute comment il commence.']
};

// ─── 5. LES LETTRES DÉGUISÉES — trois objets en forme de lettres ─────────────
const E5 = {
    n: 5, nom: 'Les objets déguisés', age: 6, dur: 1, maths: ['reconnaître une forme'], teinte: '#b8552a', reponse: 'COQ', souris: [150, 1218, 50],
    phrase: 'Trois objets se sont déguisés en lettres. Qui a réveillé toute la ferme ?',
    dessin() {
        let s = ciel([[0, '#ffd9b0'], [.45, '#fff1dc'], [1, '#fff7ea']]) + ro(525, 940, 170, '#ffd06a') + suite(9, i => { const a = Math.PI * (1 + i / 8); return li(525 + 200 * Math.cos(a), 940 + 200 * Math.sin(a), 525 + 262 * Math.cos(a), 940 + 262 * Math.sin(a), '#ffc04a', 14); }).join('') + colline(950, 18, '#bfe09a', 6);
        // le fil à linge et les trois objets
        s += p('M0 236Q525 330 1050 236', 'none', '#8a5a2b', 7) + [[190, 272], [525, 284], [860, 272]].map(([x, y]) => li(x, y, x, 392, '#8a5a2b', 5) + rr(x - 9, y - 12, 18, 44, 5, '#e8bd7a', ENC, 3)).join('');
        s += g(200, 540, p('M88 -103A136 136 0 1 0 88 103A104 104 0 1 1 88 -103Z', '#ffd34d', ENC, 6) + ro(-82, -34, 8, ENC) + p('M-100 34q18 20 38 4', 'none', ENC, 6), 1.12);
        s += ico('doughnut', 525, 540, 312) + ico('magnifying-glass-tilted-left', 866, 552, 322);
        // la ferme
        s += rr(70, 846, 190, 150, 4, '#d9573f', ENC, 5) + p('M52 850L110 770H220L278 850Z', '#8a3b2b', ENC, 5) + rr(132, 896, 66, 100, 3, '#fff', ENC, 4) + li(132, 896, 198, 996, ENC, 4) + li(198, 896, 132, 996, ENC, 4) + ico('cow', 820, 986, 150) + ico('pig', 640, 1050, 124) + ico('ewe', 420, 1070, 124) + suite(9, i => rr(i * 122 + 14, 1130, 20, 96, 4, '#e8c99a', ENC, 3)).join('') + rr(0, 1150, 1050, 16, 4, '#e8c99a', ENC, 3) + rr(0, 1190, 1050, 16, 4, '#e8c99a', ENC, 3);
        s += rouge(['C', 'O', 'Q'].map((L, k) => t([204, 525, 860][k], 734, L, 62, ROUGE, 800)).join(''));
        return s + haut(this) + bas(this, { cote: 124 });
    },
    verifier() { return 'COQ'; },
    voir: ['La lune a la forme d\'un C, le beignet d\'un O, la loupe d\'un Q avec son manche.'],
    solution: 'La lune, le beignet, la loupe : C, O, Q.',
    pouces: ['Suis le bord du beignet avec ton doigt : quelle lettre écris-tu ?', 'La loupe ressemble au beignet, avec une petite queue.']
};
export default [E1, E2, E3, E4, E5];

import { ENC, ROUGE, bas, g, halo, haut, ico, jeton, li, n1, ombre, ov, p, papierPeint, parquet, poly, rangee, ro, rouge, rr, suite, t } from '../outils-enfants.mjs';

// ─── 6. À TABLE — à chacun son plat ──────────────────────────────────────────
const INVITES = [['monkey-face', 'banana'], ['rabbit-face', 'carrot'], ['dog-face', 'bone'], ['mouse-face', 'cheese-wedge']], PLATS = [['cheese-wedge', 'M'], ['bone', 'A'], ['banana', 'M'], ['carrot', 'I']];
const E6 = {
    n: 6, nom: 'À table !', age: 6, dur: 1, maths: ['associer deux par deux'], teinte: '#c2452d', reponse: 'MIAM', souris: [992, 1196, 46],
    phrase: 'À table ! Chacun cherche son plat préféré.',
    dessin() {
        let s = papierPeint('#fff6e0', '#fdeecb', 640, 84) + parquet(640, '#e3bd8f', '#d3a873');
        s += suite(4, i => { const x = 150 + i * 250; return rr(x - 74, 300, 148, 250, 24, '#c98d4f', ENC, 5) + rr(x - 50, 326, 100, 70, 14, '#e2ad72', ENC, 3); }).join('');
        s += rr(24, 500, 1002, 62, 16, '#fffdf6', ENC, 5) + suite(20, i => p(`M${34 + i * 49.5} 562q24 34 49 0`, '#fffdf6', ENC, 4)).join('') + suite(20, i => rr(40 + i * 49.5, 508, 24, 46, 3, '#f1a9a0')).join('');
        s += INVITES.map(([n], i) => ico(n, 150 + i * 250, 396, 200)).join('');
        // les quatre plats, sous leurs lettres
        s += PLATS.map(([n, L], i) => { const x = 150 + i * 250; return ov(x + 3, 908, 114, 84, '#000', '', 0, 'opacity=".16"') + ov(x, 896, 114, 84, '#fff', ENC, 5) + ov(x, 896, 84, 58, '#eef3f8', '#b9c4d2', 3) + ico(n, x, 878, 130) + jeton(x, 1050, L, 48); }).join('');
        s += rouge(INVITES.map(([, f], i) => li(150 + i * 250, 600, 150 + PLATS.findIndex(q => q[0] === f) * 250, 800, ROUGE, 6)).join(''));
        return s + haut(this) + bas(this, { cote: 124, marque: (i, x, y) => ico(INVITES[i][0], x, y, 56) });
    },
    verifier() { return INVITES.map(([, f]) => PLATS.find(q => q[0] === f)[1]).join(''); },
    voir: ['Chaque animal a un plat qu\'il aime : on les relie au crayon.', 'Sous le cadenas, les animaux donnent l\'ordre.'],
    solution: 'Le singe et la banane M, le lapin et la carotte I, le chien et l\'os A, la souris et le fromage M.',
    pouces: ['Que mange le singe ?', 'Trace un trait du singe à la banane. Quelle est la lettre ?']
};

// ─── 7. LES COCCINELLES — un point, deux points, trois points… ───────────────
const BETES7 = [['E', 3, 276, 380, -18], ['F', 1, 774, 350, 16], ['R', 5, 520, 660, 4], ['L', 2, 276, 950, 14], ['U', 4, 778, 960, -14]];
const POINTS7 = { 1: [[-34, 4]], 2: [[-36, 0], [36, 0]], 3: [[-36, -22], [36, 4], [-30, 44]], 4: [[-36, -22], [36, -22], [-32, 40], [32, 40]], 5: [[-40, -30], [40, -30], [-46, 22], [46, 22], [-20, 58]] };
const cocci = (x, y, n, k = 1, a = 0) => g(x, y, suite(3, i => li(-84, -34 + i * 36, -112, -46 + i * 48, ENC, 7) + li(84, -34 + i * 36, 112, -46 + i * 48, ENC, 7)).join('') + p('M-22 -108q-8 -30 -30 -34M22 -108q8 -30 30 -34', 'none', ENC, 6) + ro(0, -78, 46, ENC) + ro(-16, -92, 8, '#fff') + ro(16, -92, 8, '#fff') + ov(0, 4, 92, 94, '#e23b2e', ENC, 6) + li(0, -88, 0, 98, ENC, 6) + POINTS7[n].map(([u, v]) => ro(u, v, 17, ENC)).join(''), k, a);
const feuille7 = (x, y, w, h, a, c) => g(x, y, p(`M${-w} 0Q0 ${-h} ${w} 0Q0 ${h} ${-w} 0Z`, c, '#4c8a3a', 5) + li(-w * .92, 0, w * .92, 0, '#4c8a3a', 4) + suite(5, i => li((i - 2) * w * .3, 0, (i - 2) * w * .3 + 34, -h * .28, '#4c8a3a', 3) + li((i - 2) * w * .3, 0, (i - 2) * w * .3 + 34, h * .28, '#4c8a3a', 3)).join(''), 1, a);
const E7 = {
    n: 7, nom: 'Les coccinelles', age: 6, dur: 1, maths: ['compter jusqu\'à 5', 'ranger'], teinte: '#b5322a', reponse: 'FLEUR', souris: [512, 1206, 46],
    phrase: 'Où dorment les coccinelles ? Compte bien leurs points !',
    dessin() {
        let s = rr(0, 0, 1050, 1485, 0, '#eef8df') + p('M525 1260C500 1000 560 760 520 500S540 300 525 200', 'none', '#6aa84f', 16) + BETES7.map(([, , x, y], i) => feuille7(x, y + 6, 262, 178, [12, -14, 3, -10, 12][i], ['#a9d98a', '#b8e29a', '#9fd27f', '#b8e29a', '#a9d98a'][i])).join('');
        s += BETES7.map(([L, n, x, y, a]) => cocci(x - 44, y, n, .95, a) + jeton(x + 112, y + 8, L, 42)).join('');
        return s + haut(this) + bas(this, { marque: (i, x, y) => rangee(i + 1, x, y, 20, (a, b) => ro(a, b, 8, ENC)) });
    },
    verifier() { for (const [, n] of BETES7) if (POINTS7[n].length !== n) throw Error('points'); return [...BETES7].sort((a, b) => a[1] - b[1]).map(q => q[0]).join(''); },
    voir: ['Une coccinelle a un point, une autre deux, jusqu\'à cinq.', 'Les mêmes points sont sous les cases du cadenas.'],
    solution: 'Un point F, deux points L, trois E, quatre U, cinq R.',
    pouces: ['Cherche la coccinelle qui n\'a qu\'un point.', 'Maintenant celle qui en a deux.']
};

// ─── 8. LA LAMPE — chacun son ombre ──────────────────────────────────────────
const PEAUX = ['cat', 'elephant', 'duck', 'giraffe'], OMBRES = [['giraffe', 'T'], ['duck', 'I'], ['cat', 'N'], ['elephant', 'U']];
const E8 = {
    n: 8, nom: 'La lampe', age: 6, dur: 1, maths: ['reconnaître une silhouette'], teinte: '#33407a', reponse: 'NUIT', souris: [80, 1212, 46],
    phrase: 'La lampe s\'allume, et chacun cherche son ombre. Dehors, il fait…',
    dessin() {
        let s = rr(0, 0, 1050, 1485, 0, '#f6d998') + halo(525, 300, 660, '#fffbe6', .95) + parquet(842, '#c99b66', '#b98a55');
        // sur le mur : des ombres, un peu plus grandes, et leur lettre
        s += OMBRES.map(([n, L], i) => { const x = 146 + i * 253; return ombre(n, x, 480, 228, i % 2 === 1, '#54506b') + jeton(x, 672, L, 46); }).join('');
        s += PEAUX.map((n, i) => { const x = 146 + i * 253; return ov(x, 1096, 92, 16, '#000', '', 0, 'opacity=".2"') + ico(n, x, 1000, 196); }).join(''); s += li(525, 0, 525, 190, ENC, 6) + ro(525, 252, 30, '#fff6c9', ENC, 4) + p('M440 246Q450 176 525 176T610 246Z', '#d9572e', ENC, 5);
        s += rouge(PEAUX.map((n, i) => li(146 + i * 253, 890, 146 + OMBRES.findIndex(q => q[0] === n) * 253, 730, ROUGE, 6)).join(''));
        return s + haut(this) + bas(this, { cote: 124, marque: (i, x, y) => ico(PEAUX[i], x, y, 54) });
    },
    verifier() { return PEAUX.map(n => OMBRES.find(q => q[0] === n)[1]).join(''); },
    voir: ['Sur le mur, les ombres ne sont pas dans le même ordre que les animaux. Certaines regardent de l\'autre côté.'],
    solution: 'Le chat N, l\'éléphant U, le canard I, la girafe T.',
    pouces: ['Qui a une trompe ? Trouve son ombre.', 'Relie chaque animal à son ombre, puis lis la lettre.']
};

// ─── 9. LE LAPIN — un caillou sur deux ───────────────────────────────────────
const CAILLOUX = [...'LCMASRPOUTBTIE'], P9 = [[300, 330], [470, 300], [640, 330], [810, 372], [930, 500], [830, 632], [660, 660], [490, 640], [320, 660], [170, 760], [240, 910], [410, 960], [580, 930], [750, 960]];
const E9 = {
    n: 9, nom: 'Un caillou sur deux', age: 6, dur: 1, maths: ['compter de deux en deux'], teinte: '#2b7a8c', reponse: 'CAROTTE', souris: [70, 1218, 46],
    phrase: 'Hop ! Le lapin saute toujours par-dessus un caillou. Que va-t-il chercher ?',
    dessin() {
        let s = rr(0, 0, 1050, 1485, 0, '#bfe6f3') + suite(40, i => p(`M${(i * 217) % 1000} ${200 + (i * 173) % 1010}q14 -8 28 0t28 0`, 'none', '#8ccbe0', 4)).join('') + p('M0 0H1050V210Q640 178 330 226T0 420Z', '#bfe09a', '#6aa84f', 5) + p('M1050 1010Q900 1040 880 1130T600 1210T0 1226V1485H1050Z', '#bfe09a', '#6aa84f', 5) + ico('evergreen-tree', 985, 1062, 130) + ico('evergreen-tree', 905, 1130, 100) + ico('tulip', 800, 1236, 62) + ico('blossom', 730, 1256, 54) + ico('tulip', 300, 1262, 56) + suite(5, i => p(`M${24 + i * 17} ${1236 - (i % 2) * 6}Q${20 + i * 18} ${1190} ${14 + i * 22} ${1150 - (i % 3) * 18}`, 'none', '#5f9f3e', 6)).join('') + suite(3, i => g([700, 150, 960][i], [820, 590, 700][i], p('M0 0L34 -9A36 24 0 1 0 34 9Z', '#8fcf7c', '#5a9c4a', 3) + (i ? '' : ico('blossom', -10, -6, 34)))).join('');
        s += P9.map(([x, y], i) => ov(x + 4, y + 14, 74, 50, '#000', '', 0, 'opacity=".16"') + ov(x, y, 74, 52, ['#d9d3c7', '#cdc7bb', '#e3ddd2'][i % 3], ENC, 5) + t(x, y + 2, CAILLOUX[i], 62, ENC, 800)).join('');
        // les deux premiers sauts sont dessinés
        const arc = (a, b, c = '#d9572e') => { const [x, y] = a, [X, Y] = b; return p(`M${x} ${y - 58}Q${n1((x + X) / 2)} ${n1(Math.min(y, Y) - 150)} ${X} ${Y - 58}`, 'none', c, 7, 'stroke-dasharray="4 15"') + poly([[X - 15, Y - 78], [X + 15, Y - 78], [X, Y - 54]], c, ''); };
        s += ico('rabbit', 112, 300, 178, true) + arc([176, 296], P9[1]) + arc(P9[1], P9[3]) + rouge(suite(5, i => arc(P9[3 + 2 * i], P9[5 + 2 * i], ROUGE)).join(''));
        return s + haut(this) + bas(this, { cote: 98, gap: 16 });
    },
    verifier() { return CAILLOUX.filter((_, i) => i % 2).join(''); },
    voir: ['Les deux premiers sauts sont dessinés : le lapin passe par-dessus le L, se pose sur le C, passe par-dessus le M, se pose sur le A.'],
    solution: 'Un caillou sur deux, en suivant le chemin : C, A, R, O, T, T, E.',
    pouces: ['Suis les pointillés : sur quelles lettres s\'est-il posé ?', 'Continue : saute un caillou, pose-toi sur le suivant.']
};

// ─── 10. LES CARTES — quatre n'ont pas de jumelle ────────────────────────────
const JEU10 = [['sun', 'R'], ['fish', 'A'], ['umbrella', 'S'], ['red-apple', 'T'], ['key', 'E'], ['red-apple', 'O'], ['star', 'N'], ['sun', 'I'], ['fish', 'M'], ['automobile', 'P'], ['mushroom', 'U'], ['cat-face', 'C'], ['star', 'B'], ['cat-face', 'D'], ['automobile', 'V'], ['teacup-without-handle', 'L']];
const E10 = {
    n: 10, nom: 'Les cartes', age: 6, dur: 1, maths: ['faire des paires'], teinte: '#2f7a4d', reponse: 'SEUL', souris: [1006, 1252, 40],
    phrase: 'Toutes les cartes vont par deux… ou presque !',
    dessin() {
        let s = rr(0, 0, 1050, 1485, 0, '#dcefe0') + rr(24, 160, 1002, 1070, 34, '#8fcaa0', '#4c8a63', 6);
        const lue = {}; JEU10.forEach(([n]) => { lue[n] = (lue[n] || 0) + 1; });
        s += JEU10.map(([n, L], i) => { const x = 154 + (i % 4) * 247, y = 294 + Math.floor(i / 4) * 262; return rr(x - 108 + 4, y - 120 + 6, 216, 240, 20, '#000', '', 0, 'opacity=".18"') + rr(x - 108, y - 120, 216, 240, 20, '#fffdf8', ENC, 4) + ico(n, x, y - 32, 136) + t(x, y + 80, L, 50, ENC, 800) + (lue[n] === 1 ? rouge(rr(x - 108, y - 120, 216, 240, 20, 'none', ROUGE, 9)) : ''); }).join('');
        return s + haut(this) + bas(this, { cote: 124 });
    },
    verifier() { const k = {}; JEU10.forEach(([n]) => { k[n] = (k[n] || 0) + 1; }); if (Object.values(k).some(v => v > 2)) throw Error('trois cartes pareilles'); return JEU10.filter(([n]) => k[n] === 1).map(q => q[1]).join(''); },
    voir: ['On barre les cartes qui ont une jumelle. Il en reste quatre, toutes seules.', 'On les lit comme un texte, de gauche à droite et de haut en bas.'],
    solution: 'Le parapluie S, la clé E, le champignon U, la tasse L.',
    pouces: ['Barre les deux soleils.', 'Continue avec les poissons, les pommes… Quelles cartes restent sans jumelle ?']
};
export default [E6, E7, E8, E9, E10];

import { ENC, ROUGE, bas, ciel, colline, etoiles, g, haut, ico, jeton, li, nuage, ov, p, papierPeint, ro, rouge, rr, soleil, suite, t } from '../outils-enfants.mjs';

// ─── 11. LA FUSÉE — le compte à rebours ──────────────────────────────────────
const PLANETES = [['E', 6, 196, 372, 92, '#f7b267'], ['P', 4, 520, 330, 78, '#8fd3c7'], ['C', 2, 846, 392, 96, '#f4a6b8'], ['E', 1, 236, 700, 84, '#b9a3e3'], ['S', 5, 820, 734, 90, '#ffe08a'], ['A', 3, 170, 1010, 88, '#9ccbf0']];
const E11 = {
    n: 11, nom: 'La fusée', age: 6, dur: 1, maths: ['compter à l\'envers'], teinte: '#4b3f94', reponse: 'ESPACE', souris: [936, 1180, 46],
    phrase: '6, 5, 4, 3, 2, 1… Où s\'en va la fusée ?',
    dessin() {
        let s = ciel([[0, '#cfc6f2'], [.6, '#e6e0fb'], [1, '#f6f2ff']]) + suite(46, i => p(`M0 -9L2.6 -2.6L9 0L2.6 2.6L0 9L-2.6 2.6L-9 0L-2.6 -2.6Z`, '#fff', '', 0, `transform="translate(${(i * 397) % 1050} ${170 + (i * 233) % 860}) scale(${(1 + (i % 3) * .5).toFixed(1)})"`)).join('') + colline(1130, 22, '#d9d3c3', 5) + ov(320, 1196, 60, 14, '#bfb8a6') + ov(760, 1160, 44, 10, '#bfb8a6');
        s += PLANETES.map(([L, n, x, y, r, c], i) => (i % 2 ? '' : ov(x, y, r * 1.55, r * .36, 'none', '#8b7bb8', 9, `transform="rotate(-14 ${x} ${y})"`)) + ro(x, y, r, c, ENC, 5) + ov(x - r * .34, y + r * .44, r * .2, r * .13, '#ffffff', '', 0, 'opacity=".5"') + (i % 2 ? '' : p(`M${x - r * 1.5} ${y + 12}A${r * 1.55} ${r * .36} 0 0 0 ${x + r * 1.5} ${y + 12}`, 'none', '#8b7bb8', 9, `transform="rotate(-14 ${x} ${y})"`)) + t(x, y - 4, L, r * 1.02, ENC, 800) + ro(x + r * .84, y - r * .82, 32, '#fffdf6', ENC, 4) + t(x + r * .84, y - r * .82 + 1, n, 36, ENC, 800)).join('');
        s += rr(420, 1168, 210, 26, 6, '#8792a3', ENC, 4) + `<g transform="rotate(-45 525 930)">${ico('rocket', 525, 930, 330)}</g>` + suite(5, i => nuage(405 + i * 60, 1150 + (i % 2) * 12, .5, '#fff', 1)).join('');
        return s + haut(this) + bas(this, { cote: 110, gap: 22 });
    },
    verifier() { return [...PLANETES].sort((a, b) => b[1] - a[1]).map(q => q[0]).join(''); },
    voir: ['Chaque planète porte un numéro. Avant le départ d\'une fusée, on compte à l\'envers : on commence par 6.'],
    solution: '6 E, 5 S, 4 P, 3 A, 2 C, 1 E.',
    pouces: ['Compte comme pour lancer une fusée : par où commence-t-on ?', 'Trouve la planète 6, puis la 5.']
};

// ─── 12. LA COURSE DES ESCARGOTS — le premier est le plus près de l'arrivée ──
const COULOIRS = [['A', 4], ['S', 1], ['E', 6], ['L', 3], ['D', 5], ['A', 2]], X12 = (r) => 808 - (r - 1) * 122;
const E12 = {
    n: 12, nom: 'La course', age: 6, dur: 1, maths: ['premier, deuxième, troisième…'], teinte: '#8a5a1f', reponse: 'SALADE', souris: [40, 1236, 42],
    phrase: 'La course est presque finie. Au bout, un bon goûter attend les escargots !',
    dessin() {
        let s = rr(0, 0, 1050, 1485, 0, '#e6f4d3') + rr(0, 176, 1050, 1040, 0, '#e9cfa4') + suite(7, i => li(0, 176 + i * 173.3, 1050, 176 + i * 173.3, '#fffdf6', 7, i % 6 ? 'stroke-dasharray="26 18"' : '')).join('');
        s += suite(4, i => suite(26, j => ((i + j) % 2 ? rr(908 + i * 22, 176 + j * 40, 22, 40, 0, ENC) : rr(908 + i * 22, 176 + j * 40, 22, 40, 0, '#fff'))).join('')).join('') + rr(908, 176, 88, 1040, 0, 'none', ENC, 5);
        s += COULOIRS.map(([L, r], i) => { const x = X12(r), y = 262 + i * 173.3; return li(20, y + 58, x - 80, y + 58, '#fffdf6', 8, 'stroke-dasharray="2 20"') + ico('snail', x, y, 158, true) + jeton(x - 24, y + 12, L, 36); }).join('');
        s += rouge(COULOIRS.map(([, r], i) => ro(X12(r) - 104, 262 + i * 173.3 - 34, 24, '#fff', ROUGE, 4) + t(X12(r) - 104, 262 + i * 173.3 - 33, r, 29, ROUGE, 800)).join(''));
        return s + haut(this) + bas(this, { cote: 108, gap: 22, marque: (i, x, y) => ro(x, y, 23, ['#f2c230', '#c9d1da', '#d9985a', '#fff', '#fff', '#fff'][i], ENC, 3) + t(x, y + 1, i + 1, 28, ENC, 800) });
    },
    verifier() { return [...COULOIRS].sort((a, b) => X12(b[1]) - X12(a[1])).map(q => q[0]).join(''); },
    voir: ['L\'arrivée est à droite : le premier est l\'escargot le plus près du damier.', 'Sous le cadenas : premier, deuxième, troisième…'],
    solution: 'Du premier au sixième : S, A, L, A, D, E.',
    pouces: ['Où est la ligne d\'arrivée ?', 'Quel escargot va gagner ? Et qui est juste derrière lui ?']
};

// ─── 13. LES FENÊTRES — les lumières dessinent des lettres ───────────────────
const LET13 = { L: ['X...', 'X...', 'X...', 'X...', 'XXXX'], U: ['X..X', 'X..X', 'X..X', 'X..X', 'XXXX'], N: ['X..X', 'XX.X', 'X.XX', 'X..X', 'X..X'], E: ['XXXX', 'X...', 'XXX.', 'X...', 'XXXX'] }, TOURS = [['L', 1, 2, '#6d7fb0'], ['U', 2, 1, '#8a6ea8'], ['N', 1, 3, '#5d8ca3'], ['E', 2, 2, '#a5738a']]; // lettre, rangées éteintes au-dessus, au-dessous
const E13 = {
    n: 13, nom: 'Les fenêtres allumées', age: 6, dur: 1, maths: ['lire une grille'], teinte: '#33407a', reponse: 'LUNE', souris: [640, 1206, 46],
    phrase: 'La nuit, les fenêtres allumées écrivent un mot. Qui veille sur la ville ?',
    dessin() {
        let s = ciel([[0, '#4a5590'], [.7, '#8590c4'], [1, '#aab3da']]) + etoiles(70, 0, 160, 1050, 560, 12) + rr(0, 1180, 1050, 305, 0, '#59638f') + rr(0, 1180, 1050, 12, 0, '#3a4270');
        s += TOURS.map(([L, a, b, c], i) => { const x = 28 + i * 252, n = 5 + a + b, h = n * 84 + 96, y = 1180 - h; return rr(x, y, 238, h, 6, c, ENC, 5) + rr(x - 8, y - 14, 254, 22, 5, '#e6e9f5', ENC, 4) + suite(n, r => suite(4, k => { const on = LET13[L][r - a]?.[k] === 'X'; return rr(x + 19 + k * 52, y + 26 + r * 84, 44, 62, 5, on ? '#ffe45e' : '#39406b', ENC, 3.5) + (on ? '' : li(x + 41 + k * 52, y + 28 + r * 84, x + 41 + k * 52, y + 86 + r * 84, '#59638f', 3)); }).join('')).join('') + rr(x + 92, 1130, 54, 50, 4, '#5b3318', ENC, 3.5); }).join('');
        return s + haut(this) + bas(this, { cote: 124 });
    },
    verifier() { return TOURS.map(([L]) => L).join(''); },
    voir: ['On regarde seulement les fenêtres allumées de chaque immeuble : elles dessinent une grande lettre.'],
    solution: 'Quatre immeubles, quatre lettres : L, U, N, E. La lune n\'est pas dans le ciel de la page : c\'est elle que l\'on cherchait.',
    pouces: ['Éloigne la feuille et regarde le premier immeuble.', 'Relie les fenêtres allumées avec ton crayon.']
};

// ─── 14. LE SERPENT — de la tête à la queue ──────────────────────────────────
const E14 = {
    n: 14, nom: 'Le serpent', age: 6, dur: 1, maths: ['suivre un chemin'], teinte: '#2f7a3f', reponse: 'SIESTE', souris: [930, 1186, 46],
    phrase: 'Chut ! De la tête à la queue, le serpent dit ce qu\'il fait.',
    dessin() {
        let s = ciel([[0, '#fff0cf'], [1, '#fdf7e6']]) + soleil(880, 262, 56) + colline(420, 30, '#f7dfae', 2) + rr(0, 430, 1050, 1055, 0, '#f3d79c') + suite(30, i => ov((i * 311) % 1050, 480 + (i * 127) % 740, 18, 5, '#e2bf7a')).join('') + ico('cactus', 116, 350, 190) + ico('cactus', 980, 1050, 120);
        const d = 'M246 1090H760C980 1090 980 820 760 820H330C110 820 110 550 330 550H764';
        s += p('M246 1106H760C996 1106 996 836 760 836H330C94 836 94 566 330 566H780', 'none', '#b98d4a', 112, 'opacity=".35"') + p(d, 'none', '#2f6b38', 118) + p(d, 'none', '#58ad4c', 104) + p(d, 'none', '#6bbf59', 78) + p(d, 'none', '#8fd97e', 60, 'stroke-dasharray="30 96" stroke-linecap="butt"') + p('M758 494.5C850 490 912 462 966 408C946 520 870 605.5 758 605.5', '#62b653', '#2f6b38', 7);
        // la tête, les yeux fermés
        s += p('M150 1090q-46 0 -62 -14m16 14q-30 4 -44 20', 'none', '#d9382c', 8) + ov(226, 1090, 104, 76, '#6bbf59', ENC, 7) + p('M176 1068q18 18 38 2', 'none', ENC, 7) + p('M150 1112q34 26 70 10', 'none', ENC, 6);
        const Q = [[440, 1090], [720, 1090], [720, 820], [440, 820], [420, 550], [680, 550]]; s += [2, 0, 3, 5, 1, 4].map(i => jeton(...Q[i], this.reponse[i], 44)).join('');
        return s + haut(this) + bas(this, { cote: 110, gap: 22 });
    },
    verifier() { return 'SIESTE'; },
    voir: ['La tête est en bas à gauche. En suivant le corps du doigt, on lit les lettres dans l\'ordre.'],
    solution: 'De la tête à la queue : S, I, E, S, T, E.',
    pouces: ['Où est la tête du serpent ?', 'Pose ton doigt sur la tête et suis tout son corps.']
};

// ─── 15. L'INTRUS — un par étagère ───────────────────────────────────────────
const RANGS = [[['red-apple', 'T'], ['banana', 'A'], ['running-shoe', 'O'], ['pear', 'M'], ['strawberry', 'E']], [['duck', 'U'], ['automobile', 'R'], ['bicycle', 'S'], ['fire-engine', 'I'], ['kick-scooter', 'L']], [['cow', 'C'], ['pig', 'O'], ['rooster', 'R'], ['ewe', 'T'], ['chair', 'P']], [['tulip', 'I'], ['fish', 'S'], ['sunflower', 'N'], ['rose', 'A'], ['hibiscus', 'D']]], INTRUS = [2, 0, 4, 1];
const E15 = {
    n: 15, nom: 'Les étagères', age: 6, dur: 1, maths: ['trier', 'trouver l\'intrus'], teinte: '#8a4b12', reponse: 'OUPS', souris: [1000, 1262, 42],
    phrase: 'Sur chaque étagère, quelqu\'un s\'est trompé de place !',
    dessin() {
        let s = papierPeint('#fdf3e3', '#f9ead2', 1485, 84) + rr(22, 156, 1006, 1078, 14, '#d9a86c', ENC, 6);
        s += RANGS.map((R, j) => { const y = 176 + j * 264; return rr(44, y, 962, 246, 8, ['#e3f2fb', '#fdeee0', '#e6f4e1', '#fce6ed'][j], ENC, 4) + R.map(([n, L], i) => { const x = 140 + i * 192.5; return ico(n, x, y + 92, 144) + jeton(x, y + 202, L, 34) + (i === INTRUS[j] ? rouge(rr(x - 88, y + 10, 176, 228, 16, 'none', ROUGE, 8)) : ''); }).join(''); }).join('');
        return s + haut(this) + bas(this, { cote: 124 });
    },
    verifier() { return RANGS.map((R, j) => R[INTRUS[j]][1]).join(''); },
    voir: ['Des fruits, des véhicules, des animaux de la ferme, des fleurs : sur chaque étagère, une seule chose n\'a rien à faire là.'],
    solution: 'La chaussure O, le canard U, la chaise P, le poisson S.',
    pouces: ['Une pomme, une banane, une poire, une fraise… et quoi d\'autre ?', 'Entoure l\'intrus de chaque étagère, puis lis les quatre lettres.']
};
export default [E11, E12, E13, E14, E15];

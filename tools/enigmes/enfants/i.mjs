import { ENC, ROUGE, bas, ciel, colline, g, haut, ico, jeton, li, ov, p, papierPeint, poly, rad, rangee, ro, rouge, rr, suite, t } from '../outils-enfants.mjs';

// ─── 41. LE BAL DES MONSTRES — un tableau à deux entrées ─────────────────────
const TABLE41 = ['SOH', 'ATB', 'ULE'], MONSTRES = [[2, 3], [1, 2], [3, 1], [1, 3]], C41 = ['#6bbf59', '#4aa3df', '#e8743b', '#b06bc9']; // rangée : yeux ; colonne : cornes
const oeil = (x, y, r) => ro(x, y, r, '#fff', ENC, r * .17) + ro(x, y + r * .1, r * .45, ENC) + ro(x - r * .15, y - r * .08, r * .14, '#fff');
const corne = (x, y, k, a = 0) => g(x, y, p('M-16 6Q-14 -34 6 -58Q22 -30 16 6Z', '#fbe7a1', ENC, 4.5), k, a);
const monstre = (x, y, [yeux, cornes], c, i) => g(x, y, suite(cornes, k => { const u = k - (cornes - 1) / 2; return corne(u * 58, -112 + Math.abs(u) * 14, .92, u * 20); }).join('') + [p('M-100 110C-120 -40 -86 -120 0 -120S120 -40 100 110Q66 82 34 110Q0 82 -34 110Q-66 82 -100 110Z', c, ENC, 6), p('M-106 104C-128 0 -96 -118 0 -118S128 0 106 104C60 126 -60 126 -106 104Z', c, ENC, 6)][i % 2] + suite(yeux, k => oeil((k - (yeux - 1) / 2) * 60, -44, yeux === 1 ? 38 : 28)).join('') + p('M-46 28Q0 70 46 28Q0 44 -46 28Z', '#7a1f2f', ENC, 4) + poly([[-22, 36], [-10, 38], [-15, 50]], '#fff', '') + poly([[12, 38], [24, 35], [18, 49]], '#fff', ''));
const E41 = {
    n: 41, nom: 'Le bal des monstres', age: 8, dur: 2, maths: ['tableau à deux entrées'], teinte: '#4b3f94', reponse: 'BOUH', souris: [1004, 700, 42],
    phrase: 'Au bal des monstres, on compte les yeux et les cornes. Que crient-ils ?',
    dessin() {
        const X = 330, Y = 292, w = 190, h = 122; let s = rr(0, 0, 1050, 1485, 0, '#ece7f8') + rr(0, 1120, 1050, 365, 0, '#d9d0f0') + rr(104, 164, 832, 516, 24, '#fffdf6', ENC, 6);
        s += suite(3, c => suite(c + 1, k => corne(X + (c + .5) * w + (k - c / 2) * 42, 266, .95)).join('')).join('') + suite(3, r => suite(r + 1, k => oeil(218 + (k - r / 2) * 50, Y + (r + .5) * h, 23)).join('')).join('');
        s += TABLE41.map((l, r) => [...l].map((L, c) => rr(X + c * w, Y + r * h, w, h, 0, (r + c) % 2 ? '#f1ecfb' : '#fff', ENC, 4.5) + t(X + (c + .5) * w, Y + (r + .5) * h + 2, L, 76, ENC, 800)).join('')).join('');
        s += MONSTRES.map((m, i) => ov(148 + i * 251, 1118, 112, 18, '#000', '', 0, 'opacity=".16"') + monstre(148 + i * 251, 1000, m, C41[i], i) + rouge(t(148 + i * 251, 770, TABLE41[m[0] - 1][m[1] - 1], 60, ROUGE, 800))).join('');
        return s + haut(this) + bas(this, { cote: 124, marque: (i, x, y) => monstre(x, y + 6, MONSTRES[i], C41[i], i).replace(/^<g transform="([^"]+)">/, '<g transform="$1 scale(.2)">') });
    },
    verifier() { return MONSTRES.map(([y, c]) => TABLE41[y - 1][c - 1]).join(''); },
    voir: ['Dans le tableau, la ligne dit combien d\'yeux, la colonne combien de cornes.'],
    solution: '2 yeux et 3 cornes B, 1 œil et 2 cornes O, 3 yeux et 1 corne U, 1 œil et 3 cornes H.',
    pouces: ['Combien d\'yeux a le monstre vert ? Mets ton doigt sur cette ligne.', 'Combien de cornes ? Va jusqu\'à cette colonne.']
};

// ─── 42. LES PORTE-MONNAIE — faire l'appoint ─────────────────────────────────
const VITRINE = [['teddy-bear', 7, 'A'], ['kite', 4, 'C'], ['robot', 9, 'S'], ['soccer-ball', 6, 'E'], ['drum', 3, 'A'], ['guitar', 5, 'R'], ['yo-yo', 8, 'U'], ['kick-scooter', 10, 'D']], BOURSES = [['bear', [2, 2]], ['cat-face', [5, 2]], ['frog', [5, 5]], ['pig-face', [5, 1]], ['rabbit-face', [2, 1]], ['dog-face', [5, 2, 1]]];
const euro = (x, y, v) => v === 5 ? rr(x - 47, y - 27, 94, 54, 5, '#bcd9c4', ENC, 4) + rr(x - 39, y - 19, 78, 38, 3, 'none', '#6f9c7d', 2.5) + t(x, y + 1, '5 €', 31, ENC, 800) : ro(x, y, v === 2 ? 33 : 28, v === 2 ? '#d3dae2' : '#e8bd4f', ENC, 4) + ro(x, y, v === 2 ? 23 : 19, v === 2 ? '#f0cc66' : '#dfe5ec', '#8792a3', 2) + t(x, y + 1, v + ' €', v === 2 ? 23 : 20, ENC, 800);
const E42 = {
    n: 42, nom: 'Les porte-monnaie', age: 8, dur: 3, maths: ['monnaie', 'additions jusqu\'à 10'], teinte: '#8a4b12', reponse: 'CADEAU', souris: [1010, 1236, 38],
    phrase: 'Chacun s\'achète un jouet, et dépense tout son argent, jusqu\'au dernier sou.',
    dessin() {
        let s = papierPeint('#fff3dc', '#fdeac6', 1485, 84) + rr(24, 160, 1002, 556, 18, '#d9a86c', ENC, 6);
        s += VITRINE.map(([n, v, L], i) => { const x = 153 + (i % 4) * 248, y = 180 + Math.floor(i / 4) * 264; return rr(x - 114, y, 228, 252, 8, '#fffaf0', ENC, 4) + ico(n, x, y + 78, 134) + p(`M${x - 96} ${y + 200}l22 -30h92v60h-92z`, '#ffd34d', ENC, 4) + ro(x - 70, y + 200, 5, ENC) + t(x - 24, y + 201, v + ' €', 34, ENC, 800) + jeton(x + 70, y + 200, L, 36); }).join('');
        s += BOURSES.map(([a, M], i) => { const x = 188 + (i % 3) * 337, y = 850 + Math.floor(i / 3) * 226, P = M.length === 3 ? [[6, -26], [96, -26], [52, 48]] : [[-4, 6], [100, 6]]; return rr(x - 156, y - 96, 312, 196, 28, ['#e8a0b4', '#9cc3e6', '#a9d98a', '#f2c879', '#c7b0e8', '#f3b08a'][i], ENC, 5) + rr(x - 60, y - 106, 216, 22, 9, '#fffdf6', ENC, 4) + ico(a, x - 104, y + 2, 92) + M.map((v, k) => euro(x + P[k][0], y + P[k][1], v)).join('') + rouge(t(x + 116, y + 70, M.reduce((u, v) => u + v, 0) + ' €', 32, ROUGE, 800)); }).join('');
        return s + haut(this) + bas(this, { cote: 104, gap: 22, marque: (i, x, y) => ico(BOURSES[i][0], x, y, 54) });
    },
    verifier() { return BOURSES.map(([, M]) => { const v = M.reduce((a, b) => a + b, 0), k = VITRINE.filter(q => q[1] === v); if (k.length !== 1) throw Error('prix'); return k[0][2]; }).join(''); },
    voir: ['On ajoute l\'argent de chaque porte-monnaie : c\'est exactement le prix d\'un jouet.'],
    solution: 'L\'ours 4 € C, le chat 7 € A, la grenouille 10 € D, le cochon 6 € E, le lapin 3 € A, le chien 8 € U.',
    pouces: ['Combien d\'argent a l\'ours ? Ajoute ses deux pièces.', 'Cherche le jouet qui coûte exactement 4 €.']
};

// ─── 43. LES BALANÇOIRES — du plus lourd au plus léger ───────────────────────
const PAQUETS = { P: [70, 62, '#e4572e'], L: [92, 74, '#2f9e5b'], U: [78, 128, '#2f6fd0'], M: [128, 112, '#eaa50e'], E: [156, 142, '#b34fc4'] }, PESEES = [['M', 'U', 1], ['P', 'L', 0], ['U', 'L', 1], ['M', 'E', 0]]; // gauche, droite, et le côté qui descend
const paquet = (L, x, y, a) => { const [w, h, c] = PAQUETS[L]; return g(x, y, rr(-w / 2, -h, w, h, 6, c, ENC, 5) + rr(-7, -h, 14, h, 0, '#fffdf6') + p(`M0 ${-h}q-34 -34 -40 -10T0 ${-h}q34 -34 40 -10T0 ${-h}`, '#fffdf6', ENC, 4) + ro(0, -h / 2, Math.min(w, h) * .39, '#fffdf6', ENC, 4) + t(0, -h / 2 + 1, L, Math.min(w, h) * .54, ENC, 800), 1, a); };
const E43 = {
    n: 43, nom: 'Les balançoires', age: 8, dur: 3, maths: ['comparer des masses', 'ranger'], teinte: '#2b6f7a', reponse: 'PLUME', souris: [525, 1216, 42],
    phrase: 'Le plus gros paquet n\'est pas toujours le plus lourd !',
    dessin() {
        let s = ciel([[0, '#d6eefc'], [.5, '#f3fbff'], [1, '#f3fbff']]) + colline(560, 20, '#d9edc2', 4) + rr(0, 640, 1050, 845, 0, '#cfe8b4');
        s += PESEES.map(([a, b, d], i) => { const x = 270 + (i % 2) * 510, y = 560 + Math.floor(i / 2) * 520, inc = d ? 11 : -11, S = Math.sin(rad(inc)) * 180, C = Math.cos(rad(inc)) * 180; return ov(x, y + 8, 200, 24, '#b6db94') + poly([[x - 46, y], [x + 46, y], [x, y - 92]], '#d9572e', ENC, 5) + `<g transform="rotate(${inc} ${x} ${y - 100})">` + rr(x - 226, y - 110, 452, 20, 8, '#c98d4f', ENC, 5) + '</g>' + paquet(a, x - C * .92, y - 111 - S * .92, inc) + paquet(b, x + C * .92, y - 111 + S * .92, inc); }).join('');
        const poids = (x, y, k) => g(x, y, ro(0, -24, 13, 'none', ENC, 6) + poly([[-22, -14], [22, -14], [32, 26], [-32, 26]], '#5b6579', ENC, 4), k);
        return s + haut(this) + bas(this, { hm: 66, marque: (i, x, y) => poids(x, y + 3, .92 - i * .15) });
    },
    verifier() { const plus = PESEES.map(([a, b, d]) => (d ? [b, a] : [a, b])); let R = Object.keys(PAQUETS), m = ''; while (R.length) { const k = R.filter(L => !plus.some(([u, v]) => v === L && R.includes(u))); if (k.length !== 1) throw Error('ordre ambigu'); m += k[0]; R = R.filter(L => L !== k[0]); } return m; },
    voir: ['Du côté le plus lourd, la balançoire descend.', 'Sous le cadenas, les poids diminuent : on commence par le paquet le plus lourd.'],
    solution: 'P est plus lourd que L, L plus lourd que U, U plus lourd que M, M plus lourd que E.',
    pouces: ['Sur la balançoire de P et L, qui descend ?', 'Quel paquet n\'est jamais en haut ? C\'est le plus lourd.']
};

// ─── 44. LES GLACES — par élimination ────────────────────────────────────────
const GLACES = [['pot', 'E'], ['cornet', 'V'], ['baton', 'R'], ['deux', 'G'], ['cone', 'I']], AMIS44 = [['cat-face', ['pot', 'baton', 'cone']], ['dog-face', ['cornet', 'deux']], ['rabbit-face', ['pot', 'baton', 'deux', 'cone']], ['bear', ['cone']], ['frog', ['baton', 'cone']]];
const glace = (k, x, y, z) => k === 'pot' ? ico('ice-cream', x, y, z) : k === 'cornet' ? ico('soft-ice-cream', x, y, z) : k === 'cone' ? ico('shaved-ice', x, y, z) : g(x, y, k === 'baton' ? rr(-5, 8, 10, 26, 4, '#e8bd84', ENC, 2.4) + rr(-15, -32, 30, 46, 14, '#8a4b2a', ENC, 2.6) + p('M-15 -4q7 8 15 0t15 0V0a14 14 0 0 1 -14 14h-2a14 14 0 0 1 -14 -14Z', '#f7e6cf', ENC, 2.2) : poly([[-15, 0], [15, 0], [0, 34]], '#d99a4e', ENC, 2.6) + li(-8, 8, 5, 22, '#a8672c', 2) + li(8, 8, -5, 22, '#a8672c', 2) + ro(-10, -9, 12.5, '#f4a6b8', ENC, 2.6) + ro(10, -9, 12.5, '#9ed8c0', ENC, 2.6), z / 68);
const E44 = {
    n: 44, nom: 'Les glaces', age: 8, dur: 3, maths: ['raisonner par élimination'], teinte: '#2b6f9e', reponse: 'GIVRE', souris: [1010, 1218, 40],
    phrase: 'Cinq amis, cinq glaces : chacun la sienne !',
    dessin() {
        let s = rr(0, 0, 1050, 1485, 0, '#eaf5fb') + suite(9, i => p(`M${i * 118} 158h118v26q0 38 -59 38t-59 -38Z`, i % 2 ? '#fff' : '#f4a6b8', ENC, 4)).join('') + rr(14, 238, 1022, 200, 16, '#fffdf6', ENC, 5) + GLACES.map(([k, L], i) => { const x = 118 + i * 203; return glace(k, x - 30, 338, 142) + jeton(x + 56, 392, L, 34); }).join('');
        s += AMIS44.map(([a, N], i) => { const y = 528 + i * 143; return ico(a, 92, y, 116) + p(`M186 ${y - 58}H806q22 0 22 22v72q0 22 -22 22H186q-22 0 -22 -22v-22l-20 -14 20 -14v-22q0 -22 22 -22Z`, '#fff', ENC, 4.5) + N.map((k, j) => { const x = 252 + j * 152; return glace(k, x, y, 88) + li(x - 42, y - 40, x + 42, y + 40, '#d9382c', 9) + li(x + 42, y - 40, x - 42, y + 40, '#d9382c', 9); }).join('') + rr(866, y - 58, 146, 116, 18, '#fffdf6', '#5b6579', 4, 'stroke-dasharray="12 9"') + rouge(glace(this.choix()[i], 916, y, 78) + t(976, y, GLACES.find(q => q[0] === this.choix()[i])[1], 44, ROUGE, 800)); }).join('');
        return s + haut(this) + bas(this, { marque: (i, x, y) => ico(AMIS44[i][0], x, y, 54) });
    },
    choix() { const S = [], K = GLACES.map(q => q[0]), go = (i, l) => { if (i === 5) { S.push(l); return; } for (const k of K) if (!l.includes(k) && !AMIS44[i][1].includes(k)) go(i + 1, [...l, k]); }; go(0, []); if (S.length !== 1) throw Error('glaces : ' + S.length + ' façons'); return S[0]; },
    verifier() { return this.choix().map(k => GLACES.find(q => q[0] === k)[1]).join(''); },
    voir: ['Chacun barre les glaces qu\'il n\'aime pas. Le lapin en barre quatre : il ne lui en reste qu\'une.', 'Une glace prise n\'est plus pour les autres.'],
    solution: 'Le lapin prend V. Le chat, qui n\'a plus que deux choix, prend G. Puis la grenouille E, l\'ours R, et le chien I.',
    pouces: ['Commence par celui qui a barré le plus de glaces.', 'La glace du lapin est prise : que reste-t-il pour le chat ?']
};

// ─── 45. LE JARDIN CARRÉ — un petit sudoku ───────────────────────────────────
const S45 = ['CONT', 'NTCO', 'OCTN', 'TNOC'], VIDES = { '0,1': 2, '1,0': 5, '1,3': 4, '2,1': 1, '3,1': 0, '3,3': 3 }, BETES45 = { C: 'lady-beetle', O: 'honeybee', N: 'butterfly', T: 'snail' }; // rangée,colonne → nombre de fleurs
const E45 = {
    n: 45, nom: 'Le jardin carré', age: 8, dur: 3, maths: ['logique', 'lignes et colonnes'], teinte: '#3f7a2c', reponse: 'COCON', souris: [58, 1000, 42],
    phrase: 'Sur une ligne ou sur une colonne, jamais deux bêtes pareilles.',
    dessin() {
        const u = 192, X = 141, Y = 164; let s = rr(0, 0, 1050, 1485, 0, '#e8f4d9') + rr(X - 12, Y - 12, 4 * u + 24, 4 * u + 24, 14, '#7ea860', ENC, 6);
        s += S45.map((l, r) => [...l].map((L, c) => { const x = X + c * u, y = Y + r * u, n = VIDES[r + ',' + c]; return rr(x + 4, y + 4, u - 8, u - 8, 12, n === undefined ? '#f7fbef' : '#fffdf6', ENC, 4) + (n === undefined ? ico(BETES45[L], x + u / 2, y + u / 2, 128) : rangee(n, x + u / 2, y + u - 32, 32, (a, b) => ico('sunflower', a, b, 34)) + rouge(t(x + u / 2, y + u * .4, L, 84, ROUGE, 800))); }).join('')).join('');
        s += rr(141, 984, 768, 190, 24, '#c98d4f', ENC, 5) + Object.entries(BETES45).map(([L, n], i) => { const x = 237 + i * 192; return rr(x - 84, 1000, 168, 158, 14, '#fffdf6', ENC, 4) + ico(n, x - 34, 1078, 92) + t(x + 46, 1080, L, 62, ENC, 800); }).join('');
        return s + haut(this) + bas(this, { marque: (i, x, y) => rangee(i + 1, x, y, 21, (a, b) => ico('sunflower', a, b, 25)) });
    },
    verifier() { // on remplit les cases vides de toutes les façons permises : il n'y en a qu'une
        const G = S45.map((l, r) => [...l].map((L, c) => (VIDES[r + ',' + c] === undefined ? L : ''))), V = Object.keys(VIDES).map(k => k.split(',').map(Number)), S = []; const go = (i) => { if (i === V.length) { S.push(G.map(l => l.join(''))); return; } const [r, c] = V[i]; for (const L of 'CONT') if (!G[r].includes(L) && !G.some(l => l[c] === L)) { G[r][c] = L; go(i + 1); G[r][c] = ''; } }; go(0); if (S.length !== 1) throw Error('sudoku : ' + S.length); return suite(5, i => { const [k] = Object.entries(VIDES).find(q => q[1] === i + 1), [r, c] = k.split(',').map(Number); return S[0][r][c]; }).join(''); },
    voir: ['Dans chaque ligne et chaque colonne, les quatre bêtes, une fois chacune.', 'Les tournesols donnent l\'ordre des cases ; la boîte du bas donne la lettre de chaque bête.'],
    solution: '1 tournesol : la coccinelle C. 2 : l\'abeille O. 3 : la coccinelle C. 4 : l\'abeille O. 5 : le papillon N.',
    pouces: ['Regarde la première ligne : quelle bête manque ?', 'Dessine les bêtes qui manquent, puis lis leurs lettres dans l\'ordre des fleurs.']
};
export default [E41, E42, E43, E44, E45];

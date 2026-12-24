import { ABC, ENC, alphabet, cable, cadenas, ciel, colline, cable as _c, degrade, ecriteau, etoile, etoiles, fanion, fil, fleche, frac, g, halo, ico, large, li, ligne, lune, maison, n1, nb, note, nuage, ov, p, papierPeint, para, parquet, pince, plaque, poly, rang, ro, rouge, rr, secteur, soleil, suite, t, vide } from '../outils.mjs';

// ─── 3. LES FANIONS DE LA KERMESSE ──────────────────────────────────────────
const FAN = [['S', 3, 6], ['L', 6, 8], ['B', 4, 6], ['T', 2, 5], ['O', 5, 10], ['A', 6, 9], ['M', 5, 6], ['U', 4, 8], ['R', 1, 3], ['N', 8, 12], ['E', 9, 12], ['I', 3, 5], ['P', 7, 10], ['C', 10, 15], ['S', 6, 12], ['D', 3, 8], ['G', 4, 5]];
const STANDS = [['A', 8, 4, 1, 2], ['B', 8, 6, 3, 4], ['C', 6, 4, 2, 3]];
const P3 = {
    n: 3, titre: 'Les fanions de la kermesse', type: 'guirlande', niveau: 6, maths: ['fraction d\'un disque', 'fractions égales'], teinte: '#0f766e', reponse: 'SOUS LE BANC', libelle: 'Où est l\'ours ?',
    histoire: 'L\'ours de la tombola a disparu ! Les élèves l\'ont caché dans la cour, et ils ont écrit la cachette sur les fanions, un mot par stand.',
    dessin() {
        let s = ciel([[0, '#8fd0f5'], [.6, '#d8f0fb'], [1, '#e9f7e2']]) + soleil(955, 250, 40) + nuage(120, 262, .9) + nuage(700, 240, .7) + colline(905, 14, '#9ccf7c', 4) + colline(960, 10, '#86c066', 7);
        // l'école, l'arbre et son banc, le toboggan
        s += rr(360, 850, 330, 120, 0, '#f0d9b5', ENC, 2.5) + poly([[345, 850], [525, 792], [705, 850]], '#b7553f', ENC, 2.5) + suite(5, i => (i === 2 ? '' : rr(380 + i * 62, 886, 40, 46, 3, '#bfe3f5', ENC, 2))).join('') + rr(500, 906, 50, 64, 3, '#6b3f24', ENC, 2) + rr(484, 862, 82, 28, 4, '#fff', ENC, 2) + t(525, 876, 'ÉCOLE', 18, ENC, 800);
        s += ico('deciduous-tree', 96, 850, 190) + ico('playground-slide', 800, 885, 120) + ico('fountain', 950, 900, 110);
        s += rr(196, 902, 130, 12, 4, '#a9713b', ENC, 2.5) + rr(196, 876, 130, 12, 4, '#a9713b', ENC, 2.5) + li(212, 880, 212, 940, ENC, 6) + li(310, 880, 310, 940, ENC, 6);
        // trois guirlandes de fanions
        const C = [cable(-10, 330, 1060, 318, 40), cable(-10, 500, 1060, 488, 40), cable(150, 668, 900, 668, 34)], N = [6, 6, 5], co = ['#ffd9d2', '#fff0b8', '#cfe8ff', '#d9f2d0', '#ecdcff']; let k = 0;
        s += rr(142, 640, 12, 230, 4, '#8a5a2b', ENC, 2) + rr(896, 640, 12, 230, 4, '#8a5a2b', ENC, 2);
        C.forEach((c, i) => { s += fil(c, '#7a4b2a', 4); for (let j = 0; j < N[i]; j++) { const q = c.at((j + .6) / (N[i] + .2)), [L, a, b] = FAN[k]; s += fanion(q.x, q.y, 0, co[k % 5], { w: 118, h: 142 }) + frac(q.x, q.y + 40, a, b, 28) + ro(q.x, q.y + 100, 16, '#fff', ENC, 2) + t(q.x, q.y + 100, L, 21, ENC, 800); k++; } });
        // les stands
        STANDS.forEach(([nom, n, m, a, b], i) => { const x = 60 + i * 322, y = 1010, w = 286; s += rr(x + 10, y + 40, w - 20, 190, 0, '#fff7e6', ENC, 2.5) + suite(8, j => { const X = x + j * w / 8; return p(`M${X} ${y}h${w / 8}l0 52a${w / 16} ${w / 16} 0 0 1 ${-w / 8} 0z`, j % 2 ? '#fff' : ['#e4572e', '#2f6fd0', '#2f9e5b'][i], ENC, 2); }).join('') + rr(x, y + 196, w, 44, 6, '#c98d4f', ENC, 2.5);
            s += ro(x + 40, y + 218, 18, ENC) + t(x + 40, y + 218, nom, 23, '#fff', 800) + t(x + w / 2 + 16, y + 218, ['Pêche à la ligne', 'Chamboule-tout', 'Tir à l\'arc'][i], 20, '#fff', 800);
            s += suite(n, j => p(secteur(x + 86, y + 128, 56, -90 + 360 * j / n, -90 + 360 * (j + 1) / n), j < m ? '#5b6fd0' : '#fff', ENC, 2.5)).join('');
            s += t(x + 162, y + 128, '=', 30, ENC, 800) + vide(x + 218, y + 102, 60, 42, a, 26) + li(x + 186, y + 128, x + 250, y + 128, ENC, 3) + vide(x + 218, y + 154, 60, 42, b, 26); });
        s += plaque(this) + note(1, 28, 1262, 330, 'Quelle *fraction* du disque est coloriée à chaque stand ? Simplifie-la.', '#0f766e', { z: 20 }) + note(2, 374, 1262, 362, 'Garde les fanions *égaux* à la fraction A. De gauche à droite, ligne par ligne : un mot.', '#0f766e', { z: 20 }) + note(3, 752, 1262, 270, 'Fais de même pour B, puis pour C. *Entoure* la cachette.', '#0f766e', { z: 20 });
        return s + cadenas(this, { lib: 236, h: 92, cote: 62 });
    },
    verifier() { return STANDS.map(([, n, m]) => FAN.filter(([, a, b]) => a * n === b * m).map(f => f[0]).join('')).join(' '); },
    solution: ['Stand A : 4 parts sur 8, soit un demi. Stand B : 6 sur 8, soit trois quarts. Stand C : 4 sur 6, soit deux tiers.', 'Fanions égaux à un demi : 3 sur 6, 5 sur 10, 4 sur 8, 6 sur 12, donc SOUS.', 'Trois quarts : 6 sur 8, 9 sur 12, donc LE. Deux tiers : 4 sur 6, 6 sur 9, 8 sur 12, 10 sur 15, donc BANC.']
};

// ─── 4. LE FIL À LINGE ──────────────────────────────────────────────────────
const LINGE = [['M', -8, 'scarf'], ['C', -7, 't-shirt'], ['R', -5, 'jeans'], ['T', -4, 'gloves'], ['E', -3, 'dress'], ['O', -1, 'coat'], ['U', 1, 'running-shirt'], ['N', 2, 'kimono'], ['S', 3, 'shorts'], ['H', 5, 'lab-coat'], ['I', 6, 'necktie'], ['V', 8, 'womans-clothes']];
const PANIERS = [['(−3) + (−4)', -7], ['(−2) − (−7)', 5], ['(+4) + (−7)', -3], ['(+3) − (−5)', 8], ['(−9) + (+4)', -5], ['(−8) − (−5)', -3]];
const P4 = {
    n: 4, titre: 'Le fil à linge', type: 'guirlande', niveau: 5, maths: ['abscisse sur une droite graduée', 'additions et soustractions de relatifs'], teinte: '#1d6fa5', reponse: 'CHEVRE', libelle: 'Qui a mangé la chaussette ?',
    histoire: 'Une chaussette a disparu du fil ! Le coupable est encore dans le jardin. Avant de partir, la fermière a laissé six paniers : chacun désigne un vêtement, et chaque vêtement porte une lettre.',
    dessin() {
        let s = ciel([[0, '#79c4ee'], [.7, '#d5f0fb'], [1, '#eaf6dd']]) + soleil(930, 268, 42) + nuage(180, 290, 1) + nuage(560, 262, .8) + nuage(770, 330, .6) + colline(770, 26, '#a9d78a', 3) + colline(850, 16, '#8ecb6c', 9);
        s += maison(76, 850, 190, 130, { c: '#f3dfc1', t: '#b7553f', n: 2, m: 1 }) + ico('deciduous-tree', 330, 770, 150) + ico('deciduous-tree', 1000, 780, 130) + ico('rooster', 402, 862, 66) + ico('duck', 470, 880, 54);
        s += suite(14, i => rr(560 + i * 34, 800, 12, 74, 3, '#fff', '#8a94a8', 2)).join('') + rr(552, 818, 470, 10, 2, '#fff', '#8a94a8', 2) + rr(552, 846, 470, 10, 2, '#fff', '#8a94a8', 2);
        // le fil, gradué de −8 à 8
        const X = (v) => 525 + v * 58, y = 452; s += rr(30, 420, 12, 420, 4, '#8a5a2b', ENC, 2) + rr(1008, 420, 12, 420, 4, '#8a5a2b', ENC, 2) + li(24, y, 1026, y, ENC, 5) + p(`M1012 ${y - 13}L1034 ${y}L1012 ${y + 13}`, 'none', ENC, 5);
        s += suite(17, i => li(X(i - 8), y - 13, X(i - 8), y + 13, ENC, 3.5)).join('') + [[-5, '−5'], [0, '0'], [5, '5']].map(([v, l]) => t(X(v), y - 34, l, 28, '#1d6fa5', 800)).join('');
        LINGE.forEach(([L, v, i]) => { s += pince(X(v), y + 4) + ico(i, X(v), y + 52, 62) + ro(X(v), y + 104, 17, '#fff', ENC, 2.5) + t(X(v), y + 104, L, 22, ENC, 800) + vide(X(v), y + 146, 50, 38, nb(v), 22); });
        // les paniers
        PANIERS.forEach(([c, v], i) => { const x = 40 + (i % 3) * 226, yy = 986 + Math.floor(i / 3) * 142; s += p(`M${x + 14} ${yy + 22}q92 -74 184 0`, 'none', '#8a5a2b', 9) + p(`M${x} ${yy + 20}h212l-20 92h-172z`, '#d9a35b', '#7a4b22', 3) + suite(4, j => li(x + 8 + j * 3, yy + 42 + j * 18, x + 204 - j * 3, yy + 42 + j * 18, '#b97f3a', 2.5)).join('') + ro(x + 14, yy + 14, 17, '#1d6fa5', '#fff', 2) + t(x + 14, yy + 14, i + 1, 20, '#fff', 800) + rr(x + 26, yy + 26, 160, 36, 6, '#fffdf6', ENC, 2) + t(x + 106, yy + 44, c, 23, ENC, 800) + vide(x + 106, yy + 86, 76, 36, nb(v), 23); });
        // le jardin : la coupable et les innocents
        s += ico('cow', 770, 1180, 128) + ico('dog', 880, 1228, 92, true) + ico('goat', 958, 1130, 128, true) + ico('socks', 1012, 1098, 40, false, 30) + ico('cat', 742, 1262, 62) + ico('pig', 1000, 1250, 76, true) + suite(12, i => ico(['blossom', 'tulip', 'sunflower'][i % 3], 40 + i * 58, 1282 + (i % 2) * 14, 32)).join('');
        s += plaque(this) + note(1, 236, 640, 560, 'Le fil est une droite graduée. Écris l\'*abscisse* de chaque vêtement.', '#1d6fa5') + note(2, 28, 902, 640, 'Calcule le nombre de chaque panier.', '#1d6fa5') + note(3, 716, 902, 306, 'Panier par panier, le résultat est l\'*abscisse* d\'un vêtement : lis sa lettre.', '#1d6fa5');
        return s + cadenas(this, { lib: 330 });
    },
    verifier() { return PANIERS.map(([c, v]) => { const m = c.replace(/−/g, '-').replace(/\+(\d)/g, '$1'); if (eval(m) !== v) throw Error(c); return LINGE.find(q => q[1] === v)[0]; }).join(''); },
    solution: ['Une graduation vaut 1 : M −8, C −7, R −5, T −4, E −3, O −1, U 1, N 2, S 3, H 5, I 6, V 8.', 'Paniers : −7, 5, −3, 8, −5, −3.', 'C, H, E, V, R, E : la chèvre. Regarde bien ce qu\'elle a au coin de la bouche.']
};

// ─── 5. LES COLLIERS DE LA BIJOUTIÈRE ───────────────────────────────────────
const PERLE = { 2: ['●', '#e4572e'], 3: ['▲', '#2f9e5b'], 5: ['■', '#2f6fd0'], 7: ['★', '#eaa50e'], 11: ['♥', '#c0367c'] };
const perle = (n, x, y, r = 20) => { const c = PERLE[n][1]; return n === 2 ? ro(x, y, r, c, ENC, 2.5) : n === 3 ? poly([[x, y - r * 1.1], [x + r * 1.1, y + r * .85], [x - r * 1.1, y + r * .85]], c, ENC, 2.5) : n === 5 ? rr(x - r * .92, y - r * .92, r * 1.84, r * 1.84, 3, c, ENC, 2.5) : n === 7 ? p(etoile(x, y + 1, r * 1.25, r * .56), c, ENC, 2.5) : p(`M${x} ${y + r}C${x - r * 2} ${y - r * .3} ${x - r * .8} ${y - r * 1.5} ${x} ${y - r * .35}C${x + r * .8} ${y - r * 1.5} ${x + r * 2} ${y - r * .3} ${x} ${y + r}Z`, c, ENC, 2.5); };
const BRAC = [[12, [2, 2, 3]], [15, [3, 5]], [14, [7, 2]], [33, [11, 3]]], COLL = [[1260, [2, 2, 3, 3, 5, 7]], [1512, [2, 2, 2, 3, 3, 3, 7]]];
const P5 = {
    n: 5, titre: 'Les colliers de la bijoutière', type: 'guirlande', niveau: 3, maths: ['décomposition en facteurs premiers', 'diviseurs communs'], teinte: '#6d3fa0', reponse: '252', libelle: 'Le code du coffre',
    histoire: 'La bijoutière note chaque bijou par un seul nombre : le *produit* de ses perles. Chaque forme de perle vaut un nombre premier. Elle a enfermé la clé de la vitrine dans son coffre, dont le code est caché dans ses deux plus beaux colliers.',
    dessin() {
        const m = degrade([[0, '#3b2352'], [1, '#1d1230']]); let s = m.d + rr(0, 0, 1050, 1485, 0, m.u) + suite(14, i => p(`M${i * 82 - 20} 250q41 60 82 0v-60h-82z`, '#8f1d3f', '#5e1029', 3)).join('') + rr(0, 176, 1050, 40, 0, '#5e1029');
        s += halo(300, 760, 330, '#b48be0', .35) + halo(760, 760, 330, '#b48be0', .35);
        // les bracelets, sur leurs coussins
        BRAC.forEach(([v, q], i) => { const x = 52 + i * 243, y = 346; s += p(`M${x} ${y + 24}q100 -34 214 0q14 54 0 108q-114 26 -214 0q-14 -54 0 -108z`, '#efe3f7', '#a588c4', 3) + p(`M${x + 24} ${y + 66}q83 40 166 0`, 'none', '#7a6a8a', 4) + q.map((n, j) => perle(n, x + 107 + (j - (q.length - 1) / 2) * 52, y + 82 - Math.abs(j - (q.length - 1) / 2) * 6, 19)).join('') + rr(x + 60, y + 106, 94, 38, 6, '#fffdf6', ENC, 2.5) + t(x + 107, y + 125, v, 26, ENC, 800); });
        // la valeur de chaque perle
        s += rr(140, 522, 770, 70, 14, '#fffdf6', '#6d3fa0', 3) + [2, 3, 5, 7, 11].map((n, i) => perle(n, 184 + i * 152, 557, 19) + t(222 + i * 152, 557, '=', 24) + vide(264 + i * 152, 557, 54, 42, n, 24)).join('');
        // les deux bustes et leurs fils
        COLL.forEach(([v, q], i) => { const x = i ? 752 : 298, y = 790; s += p(`M${x - 44} ${y - 60}q0 60 -40 78q-104 34 -118 130q-6 70 40 134h324q46 -64 40 -134q-14 -96 -118 -130q-40 -18 -40 -78q-44 -26 -88 0z`, '#4b3166', '#8d6fb3', 3) + rr(x - 120, y + 282, 240, 26, 8, '#8a5a2b', ENC, 2.5);
            const n = q.length; s += p(`M${x - 150} ${y + 70}Q${x} ${y + 340} ${x + 150} ${y + 70}`, 'none', '#e8d9f5', 5); q.forEach((k, j) => { const u = .14 + .72 * j / (n - 1), X = (1 - u) ** 2 * (x - 150) + 2 * u * (1 - u) * x + u * u * (x + 150), Y = (1 - u) ** 2 * (y + 70) + 2 * u * (1 - u) * (y + 340) + u * u * (y + 70); s += ro(X, Y, 25, '#fffdf6', '#6d3fa0', 2.5) + rouge(perle(k, X, Y, 14)); });
            s += rr(x - 80, y + 40, 160, 52, 10, '#fffdf6', '#eaa50e', 4) + t(x, y + 66, nb(v), 34, ENC, 800); });
        // le coffre
        s += rr(748, 1162, 262, 180, 12, '#7d8799', ENC, 3.5) + rr(766, 1180, 226, 144, 8, '#a9b3c4', ENC, 3) + ro(840, 1252, 42, '#5b6579', ENC, 3) + ro(840, 1252, 12, '#dfe4ec', ENC, 2.5) + suite(12, i => li(840 + 31 * Math.cos(i * Math.PI / 6), 1252 + 31 * Math.sin(i * Math.PI / 6), 840 + 38 * Math.cos(i * Math.PI / 6), 1252 + 38 * Math.sin(i * Math.PI / 6), '#fff', 2.5)).join('') + rr(912, 1200, 62, 104, 6, '#dfe4ec', ENC, 2.5) + ico('key', 943, 1252, 46);
        s += plaque(this) + note(1, 36, 262, 978, 'Quatre bracelets et leur nombre : trouve la *valeur* de chaque forme de perle.', '#6d3fa0') + note(2, 170, 618, 710, '*Décompose* les deux nombres et dessine les perles sur les fils.', '#6d3fa0') + note(3, 36, 1162, 680, 'Le code du coffre est le *produit* de toutes les perles que les deux colliers ont *en commun*. Attention : si une forme est présente deux fois dans les deux, elle compte deux fois.', '#6d3fa0') + rr(36, 1292, 680, 44, 10, '#efe3f7', '#a588c4', 2) + t(376, 1314, 'Pour vérifier : la somme des trois chiffres du code vaut 9.', 21, '#4b2d6b', 700);
        return s + cadenas(this, { lib: 420 });
    },
    verifier() {
        const F = (n) => { const l = []; for (let d = 2; n > 1; d++) while (n % d === 0) { l.push(d); n /= d; } return l; }; const val = {}; for (const [v, q] of BRAC) if (F(v).join() !== [...q].sort((a, b) => a - b).join()) throw Error('bracelet');
        const [a, b] = COLL.map(([v]) => F(v)); COLL.forEach(([v, q]) => { if (F(v).join() !== q.join()) throw Error('collier'); }); let k = 1; const r = [...b]; for (const x of a) { const i = r.indexOf(x); if (i >= 0) { k *= x; r.splice(i, 1); } } if ([...String(k)].reduce((s, c) => s + +c, 0) !== 9) throw Error('somme'); return String(k);
    },
    solution: ['12 = 2 × 2 × 3, donc le rond vaut 2 et le triangle 3. Puis 15 = 3 × 5 : carré 5 ; 14 = 7 × 2 : étoile 7 ; 33 = 11 × 3 : cœur 11.', '1 260 = 2 × 2 × 3 × 3 × 5 × 7 et 1 512 = 2 × 2 × 2 × 3 × 3 × 3 × 7.', 'En commun : 2 × 2 × 3 × 3 × 7 = 252, leur plus grand diviseur commun.']
};
export default [P3, P4, P5];

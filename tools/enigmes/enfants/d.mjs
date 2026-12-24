import { ENC, ROUGE, bas, ciel, colline, etoile, g, hasard, haut, ico, jeton, li, n1, nuage, ov, p, parquet, poly, ro, rogne, rouge, rr, signe, suite, t } from '../outils-enfants.mjs';

// ─── 16. DANS LE PRÉ — compter ───────────────────────────────────────────────
const PRE = { ewe: [[118, 650], [316, 560], [500, 690], [250, 830], [716, 590], [120, 1010], [420, 1130]], duck: [[650, 930], [812, 890], [730, 1020], [896, 985]], 'deciduous-tree': [[130, 380], [560, 330], [900, 370]], butterfly: [[434, 490], [900, 545], [985, 700], [70, 830], [470, 900], [270, 1010]] }, TAILLE16 = { ewe: 140, duck: 112, 'deciduous-tree': 230, butterfly: 74 };
const E16 = {
    n: 16, nom: 'Dans le pré', age: 6, dur: 1, maths: ['compter jusqu\'à 7'], teinte: '#3f7a2c', reponse: '7436', souris: [996, 1186, 46],
    phrase: 'Combien sont-ils dans le pré ?',
    dessin() {
        let s = ciel([[0, '#d6eefc'], [.3, '#f1faff'], [1, '#f1faff']]) + colline(400, 26, '#cfe8b4', 4) + rr(0, 420, 1050, 1065, 0, '#cfe8b4') + ov(770, 965, 252, 142, '#a9dcee', '#5aa3bd', 6) + suite(5, i => p(`M${600 + i * 70} ${900 + (i % 3) * 66}q12 -7 24 0t24 0`, 'none', '#7cc0d8', 4)).join('') + suite(16, i => ico(['blossom', 'tulip'][i % 2], [60, 190, 400, 600, 640, 980, 330, 540, 200, 560, 60, 340, 880, 600, 960, 760][i], [740, 730, 640, 800, 700, 800, 700, 1010, 930, 1200, 1140, 930, 720, 1130, 1130, 760][i], 44)).join('');
        s += Object.entries(PRE).map(([n, P]) => P.map(([x, y], i) => ico(n, x, y, TAILLE16[n], n === 'ewe' && i % 2 === 1) + rouge(ro(x + TAILLE16[n] * .36, y - TAILLE16[n] * .36, 17, '#fff', ROUGE, 3.5) + t(x + TAILLE16[n] * .36, y - TAILLE16[n] * .36 + 1, i + 1, 21, ROUGE, 800))).join('')).join('');
        return s + haut(this) + bas(this, { cote: 118, marque: (i, x, y) => ico(Object.keys(PRE)[i], x, y, 58) });
    },
    verifier() { return Object.values(PRE).map(P => P.length).join(''); },
    voir: ['Sous chaque case, une image : ce qu\'il faut compter dans le pré. Les fleurs ne servent à rien.'],
    solution: '7 moutons, 4 canards, 3 arbres, 6 papillons.',
    pouces: ['Regarde sous la première case : qui faut-il compter ?', 'Fais un petit trait sur chaque mouton que tu comptes.']
};

// ─── 17. CACHE-CACHE — six lettres ton sur ton ───────────────────────────────
const CACHES = [['O', 'cloud', 262, 286, '#ffffff', '#b9cfe0', -8], ['I', 'deciduous-tree', 842, 520, '', '#2c6d2a', 14], ['S', 'house', 258, 806, '', '#c99a5e', -6], ['E', 'fish', 742, 1040, '', '#5fb0cd', 10], ['A', 'kite', 560, 356, '', '#c9871a', 8], ['U', 'potted-plant', 480, 1112, '', '#96512a', -5]];
const E17 = {
    n: 17, nom: 'Cache-cache', age: 6, dur: 1, maths: ['observer'], teinte: '#1f6f8b', reponse: 'OISEAU', souris: [78, 1226, 46],
    phrase: 'Des lettres jouent à cache-cache dans le jardin. Qui chante dans l\'arbre ?',
    dessin() {
        let s = ciel([[0, '#cdeafb'], [.5, '#eef9ff'], [1, '#eef9ff']]) + colline(690, 26, '#cbe7ad', 7) + nuage(268, 310, 2.5, '#fff', 1);
        // le grand arbre
        s += p('M800 960Q826 800 806 660H884Q862 800 900 960Z', '#8a5a2f', ENC, 5) + p('M842 330C930 300 1000 370 982 440C1050 490 1020 610 940 620C900 690 790 690 752 624C660 620 640 500 706 446C690 370 760 310 842 330Z', '#58a84a', ENC, 6);
        // la maison
        s += rr(112, 700, 292, 236, 0, '#eac48c', ENC, 5) + poly([[86, 706], [258, 566], [430, 706]], '#c2543d', ENC, 5) + rr(330, 840, 56, 96, 4, '#8a5a2f', ENC, 4) + rr(130, 836, 60, 54, 4, '#cdeafb', ENC, 4) + li(160, 836, 160, 890, ENC, 3) + li(130, 863, 190, 863, ENC, 3);
        // la mare, le cerf-volant, le pot
        s += ov(748, 1044, 250, 112, '#8fd0e6', '#5aa3bd', 6) + ico('fish', 910, 1064, 74) + ico('fish', 590, 1024, 66, true);
        s += p('M560 520Q600 600 530 660T500 780', 'none', ENC, 3.5) + poly([[560, 206], [668, 356], [560, 520], [452, 356]], '#f2b134', ENC, 5);
        s += poly([[398, 1024], [562, 1024], [536, 1190], [424, 1190]], '#c97a4a', ENC, 5) + rr(384, 1000, 192, 36, 8, '#d98d5e', ENC, 5) + suite(3, i => ico('tulip', 426 + i * 54, 946 - (i % 2) * 14, 92)).join('');
        // les lettres : la couleur de leur cachette, en un peu plus foncé — dessinées dans l'ordre de l'alphabet
        s += [...CACHES].sort((a, b) => a[0].localeCompare(b[0])).map(([L, , x, y, , c, a]) => `<g transform="rotate(${a} ${x} ${y})">` + t(x, y, L, 150, c, 800) + '</g>' + rouge(ro(x, y, 82, 'none', ROUGE, 6))).join('');
        return s + haut(this) + bas(this, { cote: 108, gap: 22, marque: (i, x, y) => [() => nuage(x - 2, y + 9, .36, '#fff', 1) + p(`M${x - 28} ${y + 17}a9 9 0 0 1 2 -17a13 13 0 0 1 23 -5a10 10 0 0 1 18 4a9 9 0 0 1 7 18z`, '#fff', '#8fb0c8', 3), () => ico('deciduous-tree', x, y, 54), () => ico('house', x, y, 52), () => ov(x, y, 38, 19, '#8fd0e6', '#5aa3bd', 3.5) + ico('fish', x, y, 27), () => poly([[x, y - 27], [x + 20, y], [x, y + 27], [x - 20, y]], '#f2b134', ENC, 3), () => ico('tulip', x, y - 12, 32) + poly([[x - 17, y + 4], [x + 17, y + 4], [x + 12, y + 27], [x - 12, y + 27]], '#c97a4a', ENC, 3)][i]() });
    },
    verifier() { return CACHES.map(q => q[0]).join(''); },
    voir: ['Chaque lettre a pris la couleur de sa cachette.', 'Sous le cadenas, les petites images disent où chercher : le nuage, l\'arbre, la maison, la mare, le cerf-volant, le pot de fleurs.'],
    solution: 'Nuage O, arbre I, maison S, mare E, cerf-volant A, pot U.',
    pouces: ['Regarde bien le nuage : il y a quelque chose dedans.', 'Sous les cases, les petites images disent où se cachent les lettres.']
};

// ─── 18. LE FACTEUR — un numéro, une maison ──────────────────────────────────
const RUE = ['T', 'O', 'I', 'A', 'S', 'C', 'L', 'E'], LETTRES18 = [6, 2, 7, 3, 5];
const enveloppe = (x, y, w, n, z = 1) => rr(x - w / 2 + 3, y - w * .32 + 5, w, w * .64, 8 * z, '#000', '', 0, 'opacity=".18"') + rr(x - w / 2, y - w * .32, w, w * .64, 8 * z, '#fffdf6', ENC, 4 * z) + p(`M${n1(x - w / 2)} ${n1(y - w * .32)}L${n1(x)} ${n1(y - w * .02)}L${n1(x + w / 2)} ${n1(y - w * .32)}`, 'none', ENC, 3 * z) + (n ? t(x, y + w * .15, n, w * .34, ENC, 800) : '');
const E18 = {
    n: 18, nom: 'Le facteur', age: 6, dur: 1, maths: ['lire les nombres jusqu\'à 8'], teinte: '#a3471f', reponse: 'COLIS', souris: [1012, 1170, 42],
    phrase: 'Le facteur a cinq lettres à donner, dans l\'ordre. Qu\'a-t-il encore dans son sac ?',
    dessin() {
        let s = ciel([[0, '#d6eefc'], [.6, '#f3fbff'], [1, '#f3fbff']]) + rr(0, 500, 1050, 46, 0, '#cfe8b4') + rr(0, 546, 1050, 46, 0, '#d5d9e0') + rr(0, 886, 1050, 46, 0, '#cfe8b4') + rr(0, 932, 1050, 60, 0, '#d5d9e0') + rr(0, 992, 1050, 493, 0, '#e9f3dc');
        s += RUE.map((L, i) => { const x = 40 + (i % 4) * 252, y = 520 + Math.floor(i / 4) * 386, c = ['#f7d9a8', '#f3bfb0', '#cfe3f2', '#d8ecc4', '#f3e2f5', '#fbe7a1', '#d3e8e4', '#f6cfd9'][i], T = ['#b8503c', '#5d6fa8', '#4f8a5b', '#8a5a9c'][(i * 3 + 1) % 4]; return rr(x, y - 200, 214, 200, 4, c, ENC, 5) + poly([[x - 14, y - 196], [x + 107, y - 304], [x + 228, y - 196]], T, ENC, 5) + rr(x + 22, y - 96, 58, 96, 4, '#8a5a2f', ENC, 4) + ro(x + 70, y - 46, 5, '#ffd34d') + rr(x + 78, y - 184, 58, 52, 8, '#1f3f7a', ENC, 3) + t(x + 107, y - 157, i + 1, 42, '#fff', 800) + jeton(x + 148, y - 62, L, 42); }).join('');
        s += ico('bicycle', 112, 1084, 170) + p('M470 1016C500 950 746 950 776 1016', 'none', ENC, 22) + p('M470 1016C500 950 746 950 776 1016', 'none', '#a87038', 12) + rr(238, 1012, 770, 150, 20, '#c98d4f', ENC, 5) + LETTRES18.map((n, i) => enveloppe(322 + i * 150, 1087, 134, n)).join('');
        return s + haut(this) + bas(this, { marque: (i, x, y) => enveloppe(x, y, 72, '', .7) + t(x, y + 12, LETTRES18[i], 25, ENC, 800) });
    },
    verifier() { return LETTRES18.map(n => RUE[n - 1]).join(''); },
    voir: ['Chaque enveloppe porte un numéro : c\'est celui de la maison. La lettre est sur la maison.'],
    solution: 'Maison 6 C, maison 2 O, maison 7 L, maison 3 I, maison 5 S.',
    pouces: ['Quel numéro y a-t-il sur la première enveloppe ?', 'Va à la maison 6 et prends sa lettre.']
};

// ─── 19. LES CHAUSSETTES — trouver la jumelle ────────────────────────────────
const CHAUSSETTE = 'M-46 -120H46V28Q46 44 60 58L104 100Q132 128 106 156Q82 180 50 158L-22 104Q-46 86 -46 52Z';
const MOTIF = { rayures: () => suite(8, i => rr(-60, -86 + i * 34, 220, 16, 0, '#d9382c')).join(''), points: () => suite(40, i => ro(-40 + (i % 5) * 38 + (Math.floor(i / 5) % 2) * 19, -78 + Math.floor(i / 5) * 32, 8.5, '#2f6fd0')).join(''), etoiles: () => suite(14, i => p(etoile(-26 + (i % 3) * 46 + (Math.floor(i / 3) % 2) * 22, -64 + Math.floor(i / 3) * 52, 19, 8), '#eaa50e', ENC, 2)).join(''), coeurs: () => suite(14, i => signe(4, -24 + (i % 3) * 48 + (Math.floor(i / 3) % 2) * 24, -62 + Math.floor(i / 3) * 52, 13)).join(''), carreaux: () => suite(10, i => rr(-60 + i * 26, -130, 11, 330, 0, '#2f9e5b')).join('') + suite(12, i => rr(-60, -82 + i * 26, 260, 11, 0, '#2f9e5b')).join(''), zigzag: () => suite(6, i => p('M-60 ' + (-60 + i * 42) + suite(12, k => `l20 ${k % 2 ? 22 : -22}`).join(''), 'none', '#7a4fc4', 9)).join('') };
const chaussette = (m, x, y, k = 1, mir = false, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${mir ? -k : k} ${k})">` + p(CHAUSSETTE, '#fffdf6', '') + rogne(CHAUSSETTE, MOTIF[m]()) + p(CHAUSSETTE, 'none', ENC, 6) + rr(-50, -124, 100, 34, 8, '#fffdf6', ENC, 5) + '</g>';
const FIL19 = ['etoiles', 'rayures', 'zigzag', 'points', 'coeurs'], PANIER = [['points', 'D'], ['etoiles', 'P'], ['carreaux', 'A'], ['coeurs', 'S'], ['zigzag', 'E'], ['rayures', 'I']];
const E19 = {
    n: 19, nom: 'Les chaussettes', age: 6, dur: 1, maths: ['reconnaître un motif'], teinte: '#2f6fa3', reponse: 'PIEDS', souris: [60, 1218, 46],
    phrase: 'Chaque chaussette du fil cherche sa jumelle. Et après, où les met-on ?',
    dessin() {
        let s = ciel([[0, '#d6eefc'], [.7, '#f3fbff'], [1, '#f3fbff']]) + nuage(860, 640, 1) + nuage(160, 660, .8) + colline(690, 20, '#d9edc2', 4);
        s += rr(8, 196, 18, 520, 5, '#8a5a2f', ENC, 4) + rr(1024, 196, 18, 520, 5, '#8a5a2f', ENC, 4) + p('M17 226Q525 292 1033 226', 'none', ENC, 5) + FIL19.map((m, i) => { const x = 112 + i * 191, y = 250 + [0, 8, 11, 8, 0][i]; return chaussette(m, x, y + 132, .98) + rr(x - 9, y - 16, 18, 46, 5, '#e8bd7a', ENC, 3); }).join('');
        // le panier : les jumelles, tournées de l'autre côté
        s += ov(525, 1216, 470, 26, '#000', '', 0, 'opacity=".12"') + rr(40, 700, 970, 510, 40, '#e2ad72', ENC, 6) + suite(9, i => li(60, 752 + i * 50, 990, 752 + i * 50, '#c98d4f', 5)).join('') + rr(64, 724, 922, 462, 28, '#fbeed5', ENC, 5);
        s += PANIER.map(([m, L], i) => { const x = 226 + (i % 3) * 306, y = 846 + Math.floor(i / 3) * 226; return chaussette(m, x + 10, y - 6, .74, true, [6, -5, 4, -6, 5, -4][i]) + jeton(x + 104, y - 34, L, 40); }).join('');
        return s + haut(this) + bas(this, { marque: (i, x, y) => rogne(`M${x - 24} ${y - 24}h48v48h-48Z`, g(x, y, rr(-60, -120, 220, 240, 0, '#fffdf6') + `<g transform="translate(-10 0)">${MOTIF[FIL19[i]]()}</g>`, .55)) + rr(x - 24, y - 24, 48, 48, 6, 'none', ENC, 3) });
    },
    verifier() { return FIL19.map(m => PANIER.find(q => q[0] === m)[1]).join(''); },
    voir: ['La jumelle a le même dessin ; dans le panier, elle est tournée de l\'autre côté. Une chaussette du panier n\'a personne sur le fil.'],
    solution: 'Étoiles P, rayures I, zigzags E, pois D, cœurs S.',
    pouces: ['Quel dessin y a-t-il sur la première chaussette ?', 'Cherche les mêmes étoiles dans le panier.']
};

// ─── 20. LE COLORIAGE MAGIQUE — colorier les étoiles ─────────────────────────
const LET20 = { T: ['XXX', '.X.', '.X.', '.X.', '.X.'], I: ['XXX', '.X.', '.X.', '.X.', 'XXX'], G: ['XXX', 'X..', 'X.X', 'X.X', 'XXX'], R: ['XXX', 'X.X', 'XX.', 'X.X', 'X.X'], E: ['XXX', 'X..', 'XX.', 'X..', 'XXX'] }, MOT20 = 'TIGRE';
const caseX = (c, r) => { const k = Math.floor((c - 0) / 4), q = c - k * 4; return r >= 1 && r <= 5 && q < 3 && LET20[MOT20[k]]?.[r - 1][q] === 'X'; };
const petitSigne = (k, x, y) => k === 9 ? p(etoile(x, y + 1, 17, 7.4), '#fff', ENC, 2.6) : k === 0 ? ro(x, y, 11.5, '#fff', ENC, 2.6) : k === 1 ? poly([[x, y - 13], [x + 13, y + 10], [x - 13, y + 10]], '#fff', ENC, 2.6) : k === 2 ? rr(x - 11, y - 11, 22, 22, 2, '#fff', ENC, 2.6) : k === 3 ? signe(4, x, y, 11, '#fff') : k === 4 ? signe(5, x, y, 12, '#fff') : p(`M${x + 5} ${y - 13}A13 13 0 1 0 ${x + 5} ${y + 13}A10 13 0 0 1 ${x + 5} ${y - 13}Z`, '#fff', ENC, 2.6);
const E20 = {
    n: 20, nom: 'Le coloriage magique', age: 6, dur: 1, maths: ['reconnaître une forme', 'quadrillage'], teinte: '#c25a12', reponse: 'TIGRE', souris: [60, 1244, 44],
    phrase: 'Le crayon magique ne colorie que les étoiles. Qui va-t-il dessiner ?',
    dessin() {
        const w = 51, h = 66, X = 525 - 9.5 * w, Y = 520, r = hasard(29); let s = rr(0, 0, 1050, 1485, 0, '#fff4e2') + parquet(1050, '#e3bd8f', '#d3a873');
        // l'exemple : une étoile coloriée, un cœur laissé blanc
        s += rr(238, 186, 574, 250, 24, '#fffdf6', ENC, 5) + [9, 3, 9, 1].map((k, i) => { const x = 300 + i * 92; return rr(x - 40, 262, 80, 98, 4, k === 9 ? '#f79a3e' : '#fff', ENC, 4) + g(x, 311, petitSigne(k, 0, 0), 1.35); }).join('') + g(712, 306, rr(-46, -22, 100, 44, 7, '#f79a3e', ENC, 5) + li(-30, -22, -30, 22, ENC, 4) + poly([[-46, -17], [-84, 0], [-46, 17]], '#f79a3e', ENC, 5), 1.05, -38);
        // la grille
        s += rr(X - 22, Y - 22, 19 * w + 44, 7 * h + 44, 10, '#8a5a2f', ENC, 5) + suite(7, j => suite(19, i => { const x = X + i * w, y = Y + j * h, on = caseX(i, j); return rr(x, y, w, h, 0, '#fff', '#5b6579', 2) + rouge(on ? rr(x, y, w, h, 0, '#f3a9a9', '#5b6579', 2) : '') + petitSigne(on ? 9 : Math.floor(r() * 6), x + w / 2, y + h / 2); }).join('')).join('');
        s += poly([[150, 1006], [190, 1006], [110, 1200], [72, 1200]], '#8a5a2f', ENC, 5) + poly([[860, 1006], [900, 1006], [978, 1200], [940, 1200]], '#8a5a2f', ENC, 5) + [['#e4572e', 330], ['#2f6fd0', 440], ['#2f9e5b', 560], ['#eaa50e', 680]].map(([c, x], i) => g(x, 1130 + (i % 2) * 26, rr(-52, -14, 92, 28, 5, c, ENC, 4) + poly([[40, -11], [64, 0], [40, 11]], c, ENC, 4), 1, [14, -10, 22, -16][i])).join('');
        s += rouge([...MOT20].map((L, k) => t(X + (k * 4 + 1.5) * w, 1040, L, 50, ROUGE, 800)).join(''));
        return s + haut(this) + bas(this);
    },
    verifier() { return [0, 1, 2, 3, 4].map(k => Object.keys(LET20).find(L => LET20[L].every((l, j) => [...l].every((c, i) => (c === 'X') === caseX(k * 4 + i, j + 1))))).join(''); },
    voir: ['L\'exemple, en haut : les étoiles sont coloriées, le cœur et le triangle restent blancs.', 'Quand toutes les étoiles sont coloriées, de grandes lettres apparaissent.'],
    solution: 'Les cases coloriées dessinent T, I, G, R, E.',
    pouces: ['Regarde les quatre cases du haut : lesquelles sont coloriées ?', 'Colorie toute la case, pas seulement l\'étoile.']
};
export default [E16, E17, E18, E19, E20];

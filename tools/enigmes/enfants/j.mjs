import C from './c.mjs'; import D from './d.mjs'; import F from './f.mjs'; import I from './i.mjs';
import { ABC, ENC, ROUGE, bas, cadreD, ciel, colline, fleche, g, hasard, haut, ico, jeton, li, n1, nuage, ov, p, papierPeint, poli, poly, rad, ro, rogne, rouge, rr, signe, suite, t } from '../outils-enfants.mjs';

// ─── 46. VU D'EN HAUT — la même chose, d'au-dessus ───────────────────────────
const OBJETS46 = [['umbrella', 'D'], ['house', 'O'], ['deciduous-tree', 'A'], ['automobile', 'E'], ['top-hat', 'N'], ['tasse', 'R'], ['chair', 'S']], PHOTOS46 = ['umbrella', 'tasse', 'house', 'top-hat', 'automobile'];
const tasse = (x, y, k) => g(x, y, ov(0, 52, 84, 15, '#c9d1da', ENC, 5) + ro(58, -4, 27, 'none', ENC, 19) + ro(58, -4, 27, 'none', '#fffdf6', 9) + p('M-56 -44H56C56 16 38 50 0 50S-56 16 -56 -44Z', '#fffdf6', ENC, 5) + rr(-56, -22, 112, 13, 0, '#d9382c'), k);
const dessus = (k, x, y, s) => g(x, y, k === 'umbrella' ? poly(poli(0, 0, 62, 8, 22.5), '#8d65c5', ENC, 5) + suite(8, i => li(0, 0, 62 * Math.cos(rad(22.5 + 45 * i)), 62 * Math.sin(rad(22.5 + 45 * i)), ENC, 3)).join('') + ro(0, 0, 7, '#433b6b', ENC, 3) : k === 'tasse' ? ro(0, 0, 62, '#c9d1da', ENC, 5) + rr(34, -9, 42, 18, 8, '#fffdf6', ENC, 5) + ro(0, 0, 41, '#fffdf6', ENC, 5) + ro(0, 0, 31, '#7d4533', ENC, 3.5) : k === 'house' ? rr(-62, -48, 124, 96, 2, '#f9423a', ENC, 5) + li(-62, 0, 62, 0, ENC, 5) + rr(-44, -36, 22, 20, 2, '#f3c07b', ENC, 4) : k === 'top-hat' ? ro(0, 0, 65, '#533566', ENC, 5) + ro(0, 0, 42, '#f0483c', ENC, 4) + ro(0, 0, 31, '#7d5a94', ENC, 4) : rr(-68, -42, 12, 9, 3, ENC) + suite(4, i => rr([-46, 30][i % 2], [-43, 33][i >> 1], 22, 10, 3, ENC)).join('') + rr(-70, -36, 140, 72, 20, '#f9312e', ENC, 5) + p('M-30 -26Q-40 0 -30 26L-10 21V-21Z', '#26c9fc', ENC, 4) + p('M44 -25Q50 0 44 25L30 20V-20Z', '#26c9fc', ENC, 4) + rr(-10, -23, 40, 46, 4, '#f9312e', ENC, 3), s);
const E46 = {
    n: 46, nom: 'Vu d\'en haut', age: 8, dur: 3, maths: ['changer de point de vue'], teinte: '#1f6f9f', reponse: 'DRONE', souris: [60, 1222, 44],
    phrase: 'L\'oiseau a pris cinq photos, juste au-dessus des objets.',
    dessin() {
        let s = ciel([[0, '#cdeafb'], [.4, '#eef9ff'], [1, '#eef9ff']]) + nuage(140, 236, .8) + nuage(900, 220, .9) + colline(690, 20, '#d9edc2', 4) + ico('eagle', 525, 232, 150) + suite(3, i => li(470 + i * 55, 300, 420 + i * 105, 336, '#8792a3', 4, 'stroke-dasharray="4 13"')).join('');
        s += PHOTOS46.map((k, i) => { const x = 122 + i * 201.5, y = 452; return g(x, y, rr(-90 + 4, -96 + 7, 180, 206, 6, '#000', '', 0, 'opacity=".18"') + rr(-90, -96, 180, 206, 6, '#fff', ENC, 4) + rr(-78, -84, 156, 156, 3, '#cfe8b4', ENC, 3) + dessus(k, 0, -6, .94), 1, [-3, 2, -1.5, 3, -2][i]); }).join('');
        s += rr(24, 632, 1002, 596, 24, '#fffdf6', ENC, 6) + li(24, 930, 1026, 930, '#c9bfa6', 4) + OBJETS46.map(([k, L], i) => { const x = i < 4 ? 146 + i * 253 : 210 + (i - 4) * 315, y = i < 4 ? 748 : 1046; return (k === 'tasse' ? tasse(x, y, 1.05) : ico(k, x, y, 166)) + jeton(x, y + 130, L, 38); }).join('');
        return s + haut(this) + bas(this, { marque: (i, x, y) => dessus(PHOTOS46[i], x, y, .38) });
    },
    verifier() { return PHOTOS46.map(k => OBJETS46.find(q => q[0] === k)[1]).join(''); },
    voir: ['Chaque photo montre un objet du bas, vu du dessus. L\'arbre et la chaise ne servent pas.'],
    solution: 'Le parapluie D, la tasse R, la maison O, le chapeau N, la voiture E.',
    pouces: ['Imagine que tu regardes le chapeau en te penchant au-dessus.', 'Sur la photo de la tasse, on voit son anse sur le côté.']
};

// ─── 47. L'ESPION — tout est décalé d'une lettre ─────────────────────────────
const plus1 = (L) => ABC[(ABC.indexOf(L) + 1) % 26];
const E47 = {
    n: 47, nom: 'L\'espion', age: 8, dur: 3, maths: ['décaler d\'un rang', 'coder'], teinte: '#3b4a78', reponse: 'SECRET', souris: [1004, 1226, 42],
    phrase: 'L\'espion a tout décalé d\'une lettre. Que cache son enveloppe ?',
    dessin() {
        let s = rr(0, 0, 1050, 1485, 0, '#e9edf6') + suite(26, i => { const x = 57 + (i % 13) * 72, y = 172 + Math.floor(i / 13) * 88; return rr(x, y, 72, 78, 0, '#fffdf6', ENC, 4) + t(x + 36, y + 40, ABC[i], 46, ENC, 800); }).join('');
        // l'exemple : un mot déjà décodé, sous son image
        s += rr(110, 382, 830, 318, 26, '#fff', ENC, 5) + ico('cat', 244, 540, 190) + [...'CHAT'].map((L, i) => { const x = 470 + i * 122; return rr(x - 47, 410, 94, 94, 10, '#3b4a78', ENC, 4) + t(x, 459, plus1(L), 62, '#fff', 800) + p(`M${x} 514V562M${x - 15} 547L${x} 564L${x + 15} 547`, 'none', '#d9572e', 7) + rr(x - 47, 576, 94, 94, 10, '#fffdf6', ENC, 4) + t(x, 625, L, 62, ENC, 800); }).join('');
        // le message
        s += p('M70 770H980V1120H70Z', '#fff', ENC, 6) + p('M70 770L525 930L980 770', '#f3eee0', ENC, 6) + [...this.reponse].map((L, i) => { const x = 525 + (i - 2.5) * 146; return rr(x - 60, 964, 120, 120, 12, '#3b4a78', ENC, 5) + t(x, 1026, plus1(L), 80, '#fff', 800); }).join('') + ico('detective', 525, 838, 172);
        return s + haut(this) + bas(this, { cote: 118, gap: 24 });
    },
    verifier() { return [...this.reponse].map(plus1).map(L => ABC[ABC.indexOf(L) - 1]).join(''); },
    voir: ['L\'exemple : sous l\'image du chat, D I B U est devenu C H A T. On recule d\'une lettre dans l\'alphabet.'],
    solution: 'T F D S F U : on recule d\'un cran à chaque fois, S, E, C, R, E, T.',
    pouces: ['D est devenu C, I est devenu H… Où sont ces lettres dans l\'alphabet ?', 'Cherche le T dans l\'alphabet, et prends la lettre juste avant.']
};

// ─── 48. LE RÉBUS — et celle qui se cache sur toutes les pages ───────────────
// des sous (une seule pièce percée se lisait « anneau » ou « roue »), et un bol de riz avec ses grains et ses baguettes
const piece = (x, y, r, v) => ro(x + r * .06, y + r * .1, r, '#000', '', 0, 'opacity=".18"') + ro(x, y, r, '#e8a93a', ENC, Math.max(2.5, r * .08)) + ro(x, y, r * .76, '#f6cd62', '#b97f1c', r * .06) + t(x, y + r * .04, v, r * .8, '#7a4f0a', 800);
const sous = (x, y, k) => g(x, y, piece(-52, 34, 62, '1 €') + piece(56, 44, 54, '2 €') + piece(6, -50, 60, '2 €'), k);
const GRAINS = (() => { const r = hasard(5), P = []; for (let e = 0; e < 900 && P.length < 26; e++) { const x = -86 + r() * 172, y = -80 + r() * 66; if ((x / 90) ** 2 + (y / 82) ** 2 < 1 && P.every(q => Math.hypot(q[0] - x, q[1] - y) > 21)) P.push([x, y, r() * 180]); } return P; })();
const riz = (x, y, k) => g(x, y, li(58, -128, 4, 6, '#8a4b2a', 11) + li(92, -112, 30, 6, '#8a4b2a', 11) + p('M-104 4C-96 -70 -44 -92 0 -92S96 -70 104 4Z', '#fff', ENC, 6) + GRAINS.map(([u, v, a]) => ov(u, v, 11, 4.6, '#f4f6fa', '#8792a3', 2.4, `transform="rotate(${n1(a)} ${n1(u)} ${n1(v)})"`)).join('') + p('M-122 0H122C118 66 76 100 0 100S-118 66 -122 0Z', '#d9382c', ENC, 6) + p('M-108 24Q0 44 108 24', 'none', '#fff', 7) + rr(-44, 96, 88, 18, 5, '#d9382c', ENC, 5), k);
const E48 = {
    n: 48, nom: 'Le rébus', age: 8, dur: 3, maths: ['écouter les sons'], teinte: '#8a3f86', reponse: 'SOURIS', souris: [970, 1216, 56],
    phrase: 'Lis le rébus tout haut… Elle se cache sur toutes les pages !',
    dessin() {
        const plus = (x, y, k = 1) => li(x - 24 * k, y, x + 24 * k, y, ENC, 13 * k) + li(x, y - 24 * k, x, y + 24 * k, ENC, 13 * k), egal = (x, y, k = 1) => li(x - 24 * k, y - 12 * k, x + 24 * k, y - 12 * k, ENC, 13 * k) + li(x - 24 * k, y + 12 * k, x + 24 * k, y + 12 * k, ENC, 13 * k), carte = (x, y, w, c) => rr(x - w / 2 + 4, y - w / 2 + 7, w, w, 26, '#000', '', 0, 'opacity=".15"') + rr(x - w / 2, y - w / 2, w, w, 26, '#fff', c, 9);
        const pot = (x, y, k) => g(x, y, poly([[-58, -34], [58, -34], [42, 74], [-42, 74]], '#c97a4a', ENC, 6) + rr(-70, -64, 140, 36, 8, '#d98d5e', ENC, 6), k);
        let s = papierPeint('#f8effa', '#f3e5f6', 1485, 84);
        s += rr(60, 172, 930, 306, 34, '#fffdf6', ENC, 5) + carte(200, 325, 214, '#d9572e') + ico('cat', 200, 325, 158) + plus(354, 325) + carte(508, 325, 214, '#d9572e') + pot(508, 322, 1.02) + egal(664, 325) + carte(828, 325, 214, '#2f9e5b') + ico('top-hat', 828, 325, 158);
        s += carte(250, 790, 384, '#8a3f86') + sous(250, 790, 1.28) + plus(525, 790, 1.4) + carte(800, 790, 384, '#8a3f86') + riz(800, 800, 1.24) + egal(525, 1100, 1.4);
        return s + haut(this) + bas(this, { cote: 118, gap: 24 });
    },
    verifier() { return 'SOURIS'; },
    voir: ['L\'exemple : chat et pot, dits tout haut, font chapeau.', 'Oui, il y a une petite souris cachée sur chacune des cinquante pages.'],
    solution: 'Des sous, du riz : souris.',
    pouces: ['Chat, pot : dis-le vite. Cha-peau !', 'Dans ta tirelire, ce sont des… Et dans le bol, ce sont de petits grains blancs.']
};

// ─── 49. LE PONT CASSÉ — plier la rivière ────────────────────────────────────
const RIVE = { y1: 610, y2: 830 };
const E49 = {
    n: 49, nom: 'Le pont cassé', age: 8, dur: 3, maths: ['plier', 'compléter une forme'], teinte: '#1f6f8b', reponse: 'BARQUE', souris: [60, 1230, 44],
    phrase: 'Le pont est cassé ! Plie la rivière : les deux rives doivent se toucher.',
    dessin() {
        const { y1, y2 } = RIVE, m = (y1 + y2) / 2, X = (i) => 525 + (i - 2.5) * 156, z = 196, L = [...this.reponse].map((c, i) => [c, i]).sort((a, b) => a[0].localeCompare(b[0]) || a[1] - b[1]);
        let s = ciel([[0, '#d6eefc'], [.2, '#f3fbff'], [1, '#f3fbff']]) + colline(300, 26, '#cfe8b4', 4) + rr(0, 330, 1050, y1 - 330, 0, '#cfe8b4') + rr(0, y1, 1050, y2 - y1, 0, '#8fd0e6') + rr(0, y2, 1050, 1485 - y2, 0, '#cfe8b4');
        s += suite(16, i => p(`M${20 + (i * 137) % 980} ${y1 + 34 + (i % 4) * 48}q13 -8 26 0t26 0`, 'none', '#5fb0cd', 4)).join('') + ico('evergreen-tree', 90, 400, 130) + ico('evergreen-tree', 960, 400, 130) + ico('ewe', 860, 420, 76) + ico('deciduous-tree', 110, 1110, 150) + ico('rabbit', 330, 1130, 96) + ico('deciduous-tree', 940, 1120, 150);
        // le haut des lettres sur une rive, le bas sur l'autre
        s += rogne(cadreD(0, 330, 1050, y1 - 330), L.map(([c, i]) => t(X(i), y1, c, z, '#5b3318', 800)).join('')) + rogne(cadreD(0, y2, 1050, 300), L.map(([c, i]) => t(X(i), y2, c, z, '#5b3318', 800)).join(''));
        s += [y1, y2].map(y => li(0, y, 1050, y, ENC, 3.5, 'stroke-dasharray="20 15"')).join('') + li(0, m, 1050, m, '#fff', 5, 'stroke-dasharray="20 15"');
        // comment on plie, en trois petites feuilles : un cœur coupé par la rivière, la rivière qui se creuse, le cœur entier
        const mini = (x, b) => { const w = 128, H = 62, a = 260 - b / 2, z = 260 + b / 2; return rr(x - w / 2, a - H, w, H, 0, '#cfe8b4', ENC, 4) + rr(x - w / 2, z, w, H, 0, '#cfe8b4', ENC, 4) + (b === 40 ? rr(x - w / 2, a, w, b, 0, '#8fd0e6', ENC, 4) + li(x - w / 2 + 8, 260, x + w / 2 - 8, 260, '#fff', 3, 'stroke-dasharray="9 7"') : b ? poly([[x - w / 2, a], [x + w / 2, a], [x + w / 2 - 20, 260], [x + w / 2, z], [x - w / 2, z], [x - w / 2 + 20, 260]], '#5fb0cd', ENC, 4) + li(x - w / 2 + 20, 260, x + w / 2 - 20, 260, ENC, 3) : '') + rogne(cadreD(x - w / 2, a - H, w, H), signe(4, x, a, 32, '#d9382c')) + rogne(cadreD(x - w / 2, z, w, H), signe(4, x, z, 32, '#d9382c')); };
        s += rr(205, 164, 640, 192, 26, '#fffdf6', ENC, 5) + mini(300, 40) + fleche(388, 260, 432, 260, ENC, 7) + mini(525, 22) + fleche(613, 260, 657, 260, ENC, 7) + mini(750, 0);
        // les deux rives se rapprochent
        s += [66, 984].map(x => [[y1 + 18, m - 14, 1], [y2 - 18, m + 14, -1]].map(([a, b, d]) => p(`M${x} ${a}V${b}M${x - 17} ${b - 20 * d}L${x} ${b}L${x + 17} ${b - 20 * d}`, 'none', '#d9572e', 9)).join('')).join('');
        s += rouge([...this.reponse].map((c, i) => t(X(i), 1010, c, 90, ROUGE, 800)).join(''));
        return s + haut(this) + bas(this, { cote: 110, gap: 22 });
    },
    verifier() { return 'BARQUE'; },
    voir: ['En haut de la rivière, le haut des lettres ; en bas, le bas des mêmes lettres.', 'Le petit dessin du haut montre comment plier : trois plis, sur les pointillés, et la rivière disparaît derrière la feuille.'],
    solution: 'Quand les deux rives se touchent, les lettres se complètent : BARQUE.',
    pouces: ['Pince la rivière entre tes doigts, derrière la feuille.', 'Le premier morceau du haut et le premier du bas font un B.']
};

// ─── 50. LA FÊTE — cinq réponses déjà trouvées ───────────────────────────────
const AVANT = [...C, ...D, ...F, ...I, E48], SOUVENIRS = [[28, 1], [48, 4], [12, 2], [44, 3], [18, 2]]; // page, et la case dorée
const image50 = (n, x, y) => n === 28 ? p(`M${x - 92} ${y - 24}Q${x} ${y + 40} ${x + 92} ${y - 24}`, 'none', '#8a5a2f', 4) + [[0, -60, 0], [2, -20, 12], [3, 22, 12], [1, 62, -2]].map(([k, u, v]) => signe(k, x + u, y + v, 20)).join('') : n === 48 ? sous(x - 52, y, .42) + riz(x + 54, y + 4, .4) : n === 12 ? ico('snail', x, y, 116, true) : n === 44 ? ico('soft-ice-cream', x - 34, y, 96) + ico('shaved-ice', x + 42, y, 92) : ico('house', x - 40, y - 4, 94) + ico('envelope', x + 48, y + 14, 76);
const E50 = {
    n: 50, nom: 'La fête', age: 8, dur: 3, maths: ['retrouver', 'rang d\'une lettre'], teinte: '#b02a5b', reponse: 'BRAVO', souris: [60, 1208, 46],
    phrase: 'C\'est la fête ! Retrouve tes réponses : les cases dorées ont un mot pour toi.',
    dessin() {
        let s = rr(0, 0, 1050, 1485, 0, '#fff1f5') + suite(80, i => { const x = (i * 397) % 1050, y = 160 + (i * 233) % 1080; return g(x, y, rr(-8, -4, 16, 8, 3, ['#f2b134', '#4aa3df', '#6bbf59', '#e06a9a', '#b06bc9'][i % 5]), 1, (i * 67) % 180); }).join('');
        s += suite(9, i => p(`M${i * 118 - 6} 158H${i * 118 + 112}L${i * 118 + 53} 226Z`, ['#e4572e', '#2f9e5b', '#eaa50e', '#2f6fd0', '#b34fc4'][i % 5], ENC, 4)).join('');
        s += SOUVENIRS.map(([n, k], i) => { const P = AVANT.find(q => q.n === n), x = [190, 525, 860, 340, 710][i], y = i < 3 ? 420 : 780, N = P.reponse.length, u = Math.min(46, 260 / N); return rr(x - 156 + 5, y - 156 + 8, 312, 320, 24, '#000', '', 0, 'opacity=".14"') + rr(x - 156, y - 156, 312, 320, 24, '#fff', P.teinte, 8) + ro(x - 112, y - 112, 34, P.teinte) + t(x - 112, y - 111, n, 31, '#fff', 800) + image50(n, x + 14, y - 26) + suite(N, j => rr(x + (j - N / 2) * u + 2, y + 88, u - 4, 54, 7, j === k - 1 ? '#ffd34d' : '#f4f6fa', ENC, j === k - 1 ? 5.5 : 3) + rouge(t(x + (j - N / 2 + .5) * u, y + 116, P.reponse[j], 31, ROUGE, 800))).join(''); }).join('');
        s += ico('birthday-cake', 525, 1112, 196) + ico('balloon', 150, 1080, 170) + ico('party-popper', 320, 1140, 130) + ico('party-popper', 730, 1140, 130, true) + ico('balloon', 900, 1070, 170, true);
        return s + haut(this) + bas(this, { marque: (i, x, y) => ro(x, y, 25, AVANT.find(q => q.n === SOUVENIRS[i][0]).teinte) + t(x, y + 1, SOUVENIRS[i][0], 26, '#fff', 800) });
    },
    verifier() { return SOUVENIRS.map(([n, k]) => AVANT.find(q => q.n === n).reponse[k - 1]).join(''); },
    voir: ['Chaque cadre montre une page déjà faite : son numéro, un bout de son dessin, et les cases de son cadenas.', 'La case dorée dit quelle lettre prendre.'],
    solution: 'Page 28, BIJOU, 1re lettre : B. Page 48, SOURIS, 4e : R. Page 12, SALADE, 2e : A. Page 44, GIVRE, 3e : V. Page 18, COLIS, 2e : O.',
    pouces: ['Reprends la page 28 : quelle était la réponse ?', 'La première case est dorée : prends la première lettre.']
};
export default [E46, E47, E48, E49, E50];

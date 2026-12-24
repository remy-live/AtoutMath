import { ENC, cadreD, ciel, colline, ecriteau, g, halo, hasard, ico, li, n1, nuage, ov, p, papierPeint, parquet, phrase, poly, rad, rangee, ro, rogne, rouge, rr, sapin, serrure, soleil, suite, t, ROUGE } from '../outils.mjs';

// ─── M11. L'IMAGIER — tant de gommettes, tant de lettres à compter dans le nom ──
const IMAGES = [['fox', 'RENARD', 6], ['airplane', 'AVION', 4], ['crescent-moon', 'LUNE', 2], ['duck', 'CANARD', 6], ['lion', 'LION', 3], ['mouse-face', 'SOURIS', 3]], EXEMPLES11 = [['sun', 'SOLEIL', 3], ['red-apple', 'POMME', 2], ['cat', 'CHAT', 1]];
const gommette = (x, y, r = 14) => ro(x, y, r, '#f2a81d', ENC, 2.8) + ro(x - r * .3, y - r * .3, r * .22, '#fff3cf');
const M11 = {
    n: 11, nom: 'L\'imagier', niveau: 6, dur: 1, maths: ['rang d\'un élément', 'trouver une règle sur des exemples'], teinte: '#b8386f', reponse: 'DOUDOU',
    phrase: 'Dans son imagier, Zoé a collé des gommettes pour retrouver ce qu\'elle cherche partout, le soir.',
    dessin() {
        let s = papierPeint('#fbe6ee', '#f7dbe6', 860, 84) + parquet(860, '#d9a873', '#c8935c') + rr(0, 846, 1050, 18, 0, '#fff');
        IMAGES.forEach(([i, , n], k) => { const x = 62 + (k % 3) * 318, y = 146 + Math.floor(k / 3) * 346, c = ['#5aa9d6', '#e58a4e', '#7a69b8', '#e0b13a', '#68a860', '#d66a8c'][k]; s += rr(x + 5, y + 8, 290, 322, 18, '#000', '', 0, 'opacity=".18"') + rr(x, y, 290, 322, 18, '#fff', c, 9) + rr(x + 20, y + 20, 250, 214, 10, ['#e3f2fb', '#fdeee0', '#ebe7f7', '#fdf5da', '#e6f4e1', '#fce6ed'][k]) + ico(i, x + 145, y + 127, 172) + rangee(n, x + 145, y + 277, 40, (a, b) => gommette(a, b, 16)) + ro(x + 145, y - 2, 7, '#8a5a2b', ENC, 2); });
        // le tapis, le lit, et le livre ouvert : trois images déjà lues
        s += ov(525, 1080, 480, 178, '#8ec6c0', '#5a9a94', 5) + ov(525, 1080, 440, 150, 'none', '#fff', 5, 'stroke-dasharray="4 16"');
        s += ico('teddy-bear', 948, 905, 150, false, 14) + p('M842 962Q950 916 1062 940V1062Q950 1034 842 1062Z', '#b8386f', ENC, 3) + suite(4, i => ro(875 + i * 50, 1006 - i * 6, 9, '#f7c7d9')).join('');
        s += p('M112 926Q318 868 525 926Q732 868 938 926V1216Q732 1158 525 1216Q318 1158 112 1216Z', '#b8386f', ENC, 4) + p('M128 914Q322 860 525 914V1196Q322 1144 128 1196Z', '#fffdf6', ENC, 3) + p('M922 914Q728 860 525 914V1196Q728 1144 922 1196Z', '#fffdf6', ENC, 3) + li(525, 914, 525, 1196, '#c9bfa6', 4);
        EXEMPLES11.forEach(([i, m, n], k) => { const x = [234, 416, 726][k], y = 1000; s += ico(i, x, y, 106) + rangee(n, x, y + 82, 32, (a, b) => gommette(a, b, 12)) + rr(x - 34, y + 106, 68, 62, 10, '#fdeef4', ENC, 3) + t(x, y + 137, m[n - 1], 44, ENC, 800); });
        s += ico('pencil', 868, 1210, 74, false, 40) + ico('crayon', 172, 1246, 70, false, -30);
        s += rouge(IMAGES.map(([, m, n], k) => t(207 + (k % 3) * 318, 184 + Math.floor(k / 3) * 346, [...m].map((c, i) => (i === n - 1 ? c : '·')).join(' '), 26, ROUGE, 800)).join(''));
        return s + phrase(this) + serrure(this, { cote: 92 });
    },
    verifier() { for (const [, m, n] of [...IMAGES, ...EXEMPLES11]) if (n > m.length) throw Error(m); return IMAGES.map(([, m, n]) => m[n - 1]).join(''); },
    voir: ['Le livre ouvert donne trois exemples : le soleil et trois gommettes font L, la pomme et deux gommettes font O, le chat et une gommette font C.', 'Il faut nommer l\'image, puis compter : trois gommettes, troisième lettre du mot. SOLEIL, POMME, CHAT.', 'Les six cadres se lisent comme un texte, de gauche à droite.'],
    solution: 'RENARD, 6e lettre : D. AVION, 4e : O. LUNE, 2e : U. CANARD, 6e : D. LION, 3e : O. SOURIS, 3e : U. On lit DOUDOU ; son ours dépasse de la couverture.',
    pouces: ['Dans le livre, trois images ont déjà donné leur lettre. Où est cette lettre dans leur nom ?', 'Dis le nom de l\'image à voix haute, et écris-le.', 'S, O, L : la troisième gommette tombe sur la troisième lettre.']
};

// ─── M12. AU BORD DU LAC — des lettres coupées par l'eau : le reflet les finit ──
const DEMI = { // la moitié du haut, en unités ; `axe` : la barre posée sur l'eau
    B: { d: [['M', 0, 0], ['L', 0, 2], ['L', 1, 2], ['C', 2.05, 2, 2.05, 0, 1, 0]], axe: [0, 1.05] }, I: { d: [['M', 1, 0], ['L', 1, 2]] }, C: { d: [['M', 1.9, 1.25], ['C', 1.75, 1.75, 1.45, 2, 1, 2], ['C', .3, 2, 0, 1.15, 0, 0]] },
    H: { d: [['M', 0, 0], ['L', 0, 2], ['M', 2, 0], ['L', 2, 2]], axe: [0, 2] }, E: { d: [['M', 0, 0], ['L', 0, 2], ['L', 1.85, 2]], axe: [0, 1.45] }
}, RIVES = [['H', 4], ['B', 1], ['E', 5], ['I', 2], ['C', 3]];
const demi = (L, x, y, u, sens, c, e) => { const f = (a, i) => (i % 2 ? y - sens * a * u : x + a * u); return p(DEMI[L].d.map(([o, ...q]) => o + q.map((v, i) => n1(f(v, i))).join(' ')).join(''), 'none', c, e, 'style="stroke-linecap:butt;stroke-linejoin:miter"') + (DEMI[L].axe ? rr(x + DEMI[L].axe[0] * u, sens > 0 ? y - e / 2 : y, (DEMI[L].axe[1] - DEMI[L].axe[0]) * u, e / 2, 0, c) : ''); };
const poisson12 = (x, y, z) => g(x, y, poly([[10, 0], [24, -11], [24, 11]], '#e0701c', ENC, 2.4) + ov(-2, 0, 16, 10, '#f79a3e', ENC, 2.4) + ro(-10, -2, 2.4, ENC), z / 44);
const M12 = {
    n: 12, nom: 'Au bord du lac', niveau: 6, dur: 1, maths: ['symétrie axiale', 'compléter une figure'], teinte: '#1f6f8b', reponse: 'BICHE',
    phrase: 'Le lac est si calme qu\'il double tout ce qu\'il touche… mais qui est venue boire, ce matin ?',
    dessin() {
        const Y0 = 520, rive = (k) => g(0, 0, [[70, 300, '#7f95a8'], [330, 380, '#93a7b8'], [640, 330, '#7f95a8'], [880, 260, '#93a7b8']].map(([x, h, c]) => poly([[x - 190, 0], [x, -h], [x + 200, 0]], c, '') + poly([[x - 32, -h + 50], [x, -h], [x + 34, -h + 50], [x + 12, -h + 40], [x - 8, -h + 56]], '#fff', '')).join('') + sapin(120, 0, 150) + sapin(205, 0, 110) + sapin(830, 0, 165) + sapin(925, 0, 120) + rr(430, -96, 150, 96, 0, '#a86a3c', ENC, 3) + poly([[414, -94], [505, -160], [596, -94]], '#7a3b2b', ENC, 3) + rr(488, -58, 36, 58, 3, '#5b3318', ENC, 2.5) + rr(444, -74, 30, 28, 2, '#ffe28a', ENC, 2.5) + rr(538, -74, 30, 28, 2, '#ffe28a', ENC, 2.5), 1, 0);
        let s = ciel([[0, '#f9c9a0'], [.25, '#fde7cf'], [.36, '#fff6ea'], [1, '#fff6ea']]) + soleil(690, 205, 44, '#ffd98a') + rr(0, Y0, 1050, 965, 0, '#5fb0cf') + g(0, Y0, rive());
        s += `<g transform="translate(0 ${Y0}) scale(1 -1)" opacity=".42">${rive()}</g>` + rr(0, Y0 - 3, 1050, 6, 0, '#fff', '', 0, 'opacity=".7"') + ico('duck', 300, Y0 + 128, 74) + `<g transform="translate(300 ${Y0 + 190}) scale(1 -1)" opacity=".4">${ico('duck', 0, 0, 74)}</g>`;
        // la berge devant, et les traces de sabots jusqu'à l'eau
        s += p(`M0 1262Q260 1222 525 1240T1050 1220V1485H0Z`, '#8fbf6a', '#5f8f45', 4) + suite(6, i => g(1002 - i * 17, 1452 - i * 37 + (i % 2) * 8, ov(-5, 0, 4.6, 10, '#4a3b26', '', 0, 'transform="rotate(8)"') + ov(6, 0, 4.6, 10, '#4a3b26', '', 0, 'transform="rotate(-8)"'), 1.35, i % 2 ? -38 : -14)).join('');
        // cinq lettres à moitié : au-dessus le bois, au-dessous l'eau quadrillée
        const u = 58, pas = 29, YE = 1000; RIVES.forEach(([L, n], i) => { const x = 66 + i * 196, w = 7 * pas - 29, h = 5 * pas; s += rr(x, YE - h, w, h, 0, '#fff8e6') + rr(x, YE, w, h, 0, '#a9dcee') + suite(w / pas + 1, k => li(x + k * pas, YE - h, x + k * pas, YE + h, '#4f93ac', 1.6)).join('') + suite(11, k => li(x, YE - h + k * pas, x + w, YE - h + k * pas, '#4f93ac', 1.6)).join('') + rr(x, YE - h, w, 2 * h, 0, 'none', '#2b5f74', 4); s += rogne(cadreD(x, YE - h, w, h), demi(L, x + pas, YE, u, 1, '#5b3318', 19)) + rouge(rogne(cadreD(x, YE, w, h), demi(L, x + pas, YE, u, -1, ROUGE, 19))) + li(x - 11, YE, x + w + 11, YE, '#0f5f86', 7) + rr(x + 2, YE + h + 14, w - 4, 42, 21, '#e9f8fd', '#2b5f74', 2.5) + rangee(n, x + w / 2, YE + h + 35, 31, (a, b) => poisson12(a, b, 30)); });
        return s + phrase(this) + serrure(this, { cote: 92, marque: (i, x, y) => rangee(i + 1, x, y, 18, (a, b) => poisson12(a, b, 17.5)), bande: '#e9f8fd' });
    },
    verifier() { const D = JSON.stringify; if (new Set(Object.values(DEMI).map(D)).size !== 5) throw Error('deux moitiés pareilles'); return [...RIVES].sort((a, b) => a[1] - b[1]).map(([L]) => L).join(''); },
    voir: ['Dans le lac, tout a son reflet : les montagnes, la cabane, le canard. Les cinq lettres, non : il manque la leur.', 'La ligne de l\'eau est un axe de symétrie. On compte les carreaux au-dessus, on trace les mêmes au-dessous.', 'Les poissons donnent l\'ordre, de un à cinq, comme sous le cadenas.'],
    solution: 'De gauche à droite : H (4 poissons), B (1), E (5), I (2), C (3). Dans l\'ordre : BICHE. Ses sabots ont marqué l\'herbe, en bas à droite.',
    pouces: ['La cabane se voit deux fois. Et les morceaux de bois ?', 'Reproduis chaque dessin sous la ligne bleue, en comptant les carreaux.', 'Compte les poissons sous les lettres, puis sous les cases.']
};

// ─── M13. LES NÉNUPHARS — toujours le même bond : les multiples de 7 ─────────
const BOND = 7, DINER = 'LIBELLULE', LEURRES13 = [[16, 'A'], [20, 'S'], [22, 'O'], [27, 'R'], [29, 'T'], [32, 'I'], [34, 'N'], [36, 'E'], [40, 'U'], [43, 'P'], [47, 'A'], [48, 'S'], [51, 'O'], [54, 'L'], [57, 'R'], [61, 'T'], [64, 'E'], [12, 'M'], [45, 'I'], [26, 'C']];
const ETANG = (() => { // un chemin dont chaque bond a la même longueur, puis des feuilles autour
    const L = 236, dans = ([x, y]) => x > 95 && x < 955 && y > 205 && y < 1170; for (let gr = 1; gr < 4000; gr++) { const r = hasard(gr), P = [[118, 236]]; let ok = true; while (P.length < 10 && ok) { let q = null; for (let e = 0; e < 40 && !q; e++) { const a = (P.length === 1 ? 20 : 0) + r() * 360, k = [P.at(-1)[0] + L * Math.cos(rad(a)), P.at(-1)[1] + L * Math.sin(rad(a))]; if (dans(k) && P.every(v => Math.hypot(v[0] - k[0], v[1] - k[1]) > 170)) q = k; } if (q) P.push(q); else ok = false; } if (!ok || P[1][0] < 300 || P[9][1] < 900) continue;
        const F = []; for (let e = 0; e < 4000 && F.length < LEURRES13.length; e++) { const k = [95 + r() * 860, 200 + r() * 970]; if ([...P, ...F].every(v => Math.hypot(v[0] - k[0], v[1] - k[1]) > 122) && [[P[0], P[1]], [P[1], P[2]]].every(([a, b]) => [.25, .5, .75].every(q => Math.hypot(a[0] + (b[0] - a[0]) * q - k[0], a[1] + (b[1] - a[1]) * q - k[1]) > 165))) F.push(k); } if (F.length === LEURRES13.length) return { P, F }; } throw Error('étang'); })();
const feuilleEau = (x, y, r, a, c) => g(x, y, p(`M0 0L${n1(r * Math.cos(rad(-14)))} ${n1(r * Math.sin(rad(-14)))}A${r} ${r} 0 1 0 ${n1(r * Math.cos(rad(14)))} ${n1(r * Math.sin(rad(14)))}Z`, c, '#2f6b35', 4) + suite(6, i => li(0, 0, r * .8 * Math.cos(rad(50 + i * 52)), r * .8 * Math.sin(rad(50 + i * 52)), '#4f9a4a', 2.5)).join(''), 1, a);
const M13 = {
    n: 13, nom: 'Les nénuphars', niveau: 6, dur: 1, maths: ['multiples de 7', 'table de multiplication'], teinte: '#2c6e49', reponse: 'LIBELLULE',
    phrase: 'De nénuphar en nénuphar, la grenouille compte toujours le même bond, jusqu\'à son dîner.',
    dessin() {
        let s = rr(0, 0, 1050, 1485, 0, '#3f8fa8') + suite(34, i => p(`M${(i * 217) % 1000} ${140 + (i * 173) % 1120}q16 -9 32 0t32 0`, 'none', '#7cc0d1', 3.5)).join('') + p('M0 0H1050V122Q700 150 470 132T0 196Z', '#8cc06a', '#5f8f45', 4) + p('M0 1290Q300 1240 560 1268T1050 1236V1485H0Z', '#8cc06a', '#5f8f45', 4) + suite(9, i => { const x = 20 + i * 126 + (i % 2) * 20; return li(x, 1300, x - 6, 1206 - (i % 3) * 16, '#4b7a35', 5) + rr(x - 14, 1172 - (i % 3) * 16, 15, 44, 7, '#7a4b28', ENC, 2); }).join('');
        const { P, F } = ETANG, pad = ([x, y], n, L, i) => feuilleEau(x, y, 55, (i * 67) % 360, ['#7cc46a', '#69b45e', '#8bcf74'][i % 3]) + rr(x - 25, y - 46, 50, 32, 16, '#fffdf6', ENC, 2.5) + t(x, y - 30, n, 24, ENC, 800) + t(x, y + 14, L, 42, '#173a22', 800);
        s += F.map((k, i) => pad(k, ...LEURRES13[i], i)).join('') + [...DINER].map((L, i) => pad(P[i + 1], (i + 1) * BOND, L, i + 5)).join('') + ico('frog', P[0][0], P[0][1] - 8, 112);
        const arc = (a, b, c = '#fffdf6') => { const [x, y] = a, [X, Y] = b, d = Math.hypot(X - x, Y - y), ux = (X - x) / d, uy = (Y - y) / d, nx = uy, ny = -ux, h = ny > 0 ? -1 : 1, A = [x + ux * 46 + nx * h * 40, y + uy * 46 + ny * h * 40], B = [X - ux * 34 + nx * h * 46, Y - uy * 34 + ny * h * 46]; return p(`M${A.map(n1).join(' ')}Q${n1((x + X) / 2 + nx * h * 108)} ${n1((y + Y) / 2 + ny * h * 108)} ${B.map(n1).join(' ')}`, 'none', c, 6, 'stroke-dasharray="3 13"'); };
        s += arc(P[0], P[1]) + arc(P[1], P[2]) + rouge(suite(7, i => li(...P[i + 2], ...P[i + 3], ROUGE, 5, 'opacity=".75"')).join(''));
        return s + phrase(this) + serrure(this, { cote: 72, gap: 14 });
    },
    verifier() { const T = new Map([...LEURRES13, ...[...DINER].map((L, i) => [(i + 1) * BOND, L])]); if (T.size !== LEURRES13.length + DINER.length) throw Error('nombre en double'); let m = '', n = 14 - 7; while (T.has(n)) { m += T.get(n); n += 7; } return m; },
    voir: ['La grenouille part du bord. Ses deux premiers bonds sont dessinés : elle touche 7, puis 14.', 'Toujours le même bond : on ajoute 7 à chaque fois, 21, 28, 35… Les autres nénuphars sont des pièges, souvent à un près.', 'Les bonds ont aussi la même longueur sur la feuille : on peut vérifier à la règle.'],
    solution: '7 L, 14 I, 21 B, 28 E, 35 L, 42 L, 49 U, 56 L, 63 E : LIBELLULE.',
    pouces: ['Suis les pointillés : sur quels nombres s\'est-elle posée ?', 'De 0 à 7, puis de 7 à 14 : et ensuite ?', 'Récite la table de 7.']
};

// ─── M14. LE VIEUX TÉLÉPHONE — quelle touche, et combien d'appuis ────────────
export const TOUCHES = ['', 'ABC', 'DEF', 'GHI', 'JKL', 'MNO', 'PQRS', 'TUV', 'WXYZ', '', '', ''], APPUIS = 'MAMIE', codeTel = (L) => { const k = TOUCHES.findIndex(q => q.includes(L)); return [k, TOUCHES[k].indexOf(L) + 1]; };
export const petitClavier = (x, y, u, [k, n], e = 2.5) => rr(x - 1.5 * u - 9, y - 9, 3 * u + 18, 4 * u + 18, 12, '#33415c', ENC, 3) + suite(12, i => { const X = x - 1.5 * u + (i % 3) * u, Y = y + Math.floor(i / 3) * u; return rr(X + 3, Y + 3, u - 6, u - 6, 7, i === k ? '#ffd34d' : '#dfe6f2', ENC, e) + (i === k ? (n === 1 ? [[0, 0]] : n === 2 ? [[-.19, 0], [.19, 0]] : n === 3 ? [[0, -.19], [-.2, .17], [.2, .17]] : [[-.19, -.19], [.19, -.19], [-.19, .19], [.19, .19]]).map(([a, b]) => ro(X + u / 2 + a * u, Y + u / 2 + b * u, u * .125, ENC)).join('') : ''); }).join('');
const M14 = {
    n: 14, nom: 'Le vieux téléphone', niveau: 6, dur: 1, maths: ['se repérer dans un tableau', 'rang'], teinte: '#2d4d8f', reponse: 'MAMIE',
    phrase: 'Sur ce vieux téléphone, on tapait les mots du bout du doigt ; elle attend toujours qu\'on la rappelle.',
    dessin() {
        let s = papierPeint('#e9efe0', '#e1e9d5', 1130, 96) + parquet(1130, '#a9703f', '#935d30') + halo(870, 190, 260, '#ffe9a8', .8);
        // le téléphone, posé debout
        const x = 292, k = 118; s += rr(56, 146, 480, 1090, 78, '#000', '', 0, 'opacity=".2"') + rr(46, 134, 480, 1090, 78, '#2d4d8f', ENC, 5) + rr(62, 150, 448, 1058, 64, 'none', '#5c7cc0', 5) + rr(x - 80, 172, 160, 14, 7, '#16264a') + rr(86, 206, 412, 316, 24, '#16264a', ENC, 4) + rr(104, 224, 376, 280, 12, '#bcd9a2', '#5c7a45', 3);
        s += petitClavier(210, 246, 40, codeTel('O'), 2) + petitClavier(374, 246, 40, codeTel('K'), 2) + t(210, 462, 'O', 54, '#22331a', 800) + t(374, 462, 'K', 54, '#22331a', 800);
        suite(12, i => { const X = x - 1.5 * 134 + (i % 3) * 134, Y = 566 + Math.floor(i / 3) * 150; s += rr(X + 6, Y + 6, 122, 128, 30, '#dfe6f2', ENC, 4) + t(X + 67, Y + 48, i < 9 ? i + 1 : ['∗', '0', '#'][i - 9], 48, ENC, 800) + t(X + 67, Y + 100, TOUCHES[i], 28, '#3b5a9c', 800); return ''; });
        // cinq messages épinglés, à lire de haut en bas
        [...APPUIS].forEach((L, i) => { const X = i % 2 ? 888 : 690, Y = 166 + i * 194; s += g(X, Y, rr(-92, -14, 184, 232, 8, '#000', '', 0, 'opacity=".16"') + rr(-96, -20, 184, 232, 8, ['#fff3b8', '#ffdfe6', '#dcf1ff', '#e4f7d4', '#ffe8cc'][i], '#8a7a4a', 2.5) + petitClavier(-4, 8, 47, codeTel(L)) + ro(-4, -14, 8, '#c0392b', ENC, 2) + rouge(ro(72, 188, 24, '#fff', ROUGE, 4) + t(72, 188, L, 30, ROUGE, 800)), 1, [-3, 2.5, -2, 3, -2.5][i]); });
        s += p(['M690 146', ...suite(4, i => `Q${i % 2 ? 690 : 888} ${n1(166 + i * 194 + 40)} ${(i + 1) % 2 ? 888 : 690} ${n1(146 + (i + 1) * 194)}`)].join(''), 'none', '#8a5a2b', 3, 'stroke-dasharray="2 10" opacity=".0"');
        s += ico('house', 942, 1204, 92) + ico('potted-plant', 610, 1200, 110);
        return s + phrase(this) + serrure(this, { cote: 96 });
    },
    verifier() { return [...APPUIS].map(codeTel).map(([k, n]) => TOUCHES[k][n - 1]).join(''); },
    voir: ['Chaque petit papier montre un clavier vu de loin : une seule touche est allumée, avec un, deux ou trois points.', 'L\'écran donne l\'exemple : trois appuis sur la touche 6 font O, deux appuis sur la touche 5 font K.', 'La place de la touche allumée dit laquelle regarder sur le grand clavier ; les points disent quelle lettre prendre.'],
    solution: 'De haut en bas : touche 6 une fois, M ; touche 2 une fois, A ; touche 6 une fois, M ; touche 4 trois fois, I ; touche 3 deux fois, E. Il faut rappeler MAMIE.',
    pouces: ['Regarde l\'écran : que montrent les deux petits claviers au-dessus de OK ?', 'La touche allumée est à la même place sur le grand téléphone.', 'Trois points sur la touche MNO : M, N, O.']
};
export default [M11, M12, M13, M14];

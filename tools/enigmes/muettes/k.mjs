import { ENC, ciel, colline, etoiles, fleche, flocons, g, halo, hasard, ico, li, lune, melange, n1, ov, p, phrase, poly, rangee, ro, rouge, rr, sapin, serrure, suite, t, ROUGE } from '../outils.mjs';

// ─── M23. L'ASCENSEUR — des montées, des descentes, et des sous-sols ─────────
const ETAGES = { 8: 'S', 7: 'C', 6: 'L', 5: 'N', 4: 'T', 3: 'V', 2: 'R', 1: 'O', '-1': 'I', '-2': 'A', '-3': 'U', '-4': 'E' }, CARNET = [[7, -4], [-6, 1], [10, -2], [-9, 2], [4, 5], [-7, -5]];
const M23 = {
    n: 23, nom: 'L\'ascenseur', niveau: 5, dur: 2, maths: ['nombres relatifs', 'enchaîner des déplacements'], teinte: '#7a2f3f', reponse: 'VALISE',
    phrase: 'Le garçon d\'ascenseur a tout noté : à chaque coup de sonnette, un bout de ce qu\'il a perdu.',
    dessin() {
        const H = 80, Y = (e) => 150 + (8 - e) * H; let s = ciel([[0, '#7fb6d9'], [.45, '#d8ecf6'], [1, '#d8ecf6']]) + sapin(600, 870, 150) + rr(0, Y(-1), 1050, 1485, 0, '#7a5a3f') + rr(0, Y(-1) - 12, 1050, 18, 0, '#fff') + suite(40, i => ov((i * 277) % 1050, Y(-1) + 40 + (i * 139) % 560, 14 + i % 3 * 6, 8, ['#6b4d34', '#8a694c'][i % 2])).join('') + flocons(40, 0, 130, 1050, 840, 5);
        // l'immeuble en coupe : la cage à gauche, une porte par étage
        s += rr(44, Y(8) - 8, 500, 13 * H + 16, 6, '#5b3a2e', ENC, 5) + suite(13, i => { const e = 8 - i, y = Y(e), L = ETAGES[e]; return rr(166, y + 4, 370, H - 8, 0, e < 0 ? '#cbb79f' : ['#f7e6c8', '#f2dcb6'][i % 2], ENC, 2.5) + rr(52, y + 4, 108, H - 8, 0, '#3b3f4d', ENC, 2.5) + (e === 0 ? rr(420, y + 12, 74, H - 16, 4, '#7a2f3f', ENC, 3) + li(457, y + 12, 457, y + H - 4, ENC, 2.5) + ico('bellhop-bell', 250, y + 46, 50) + rr(206, y + 64, 90, 12, 2, '#8a5a2b', ENC, 2.5) + ro(350, y + 40, 25, '#fff', ENC, 3) + t(350, y + 41, '0', 32, ENC, 800) : rr(300, y + 10, 62, H - 14, 4, '#fffdf6', ENC, 3) + t(331, y + 42, L, 42, ENC, 800) + (e < 0 ? ov(232, y + 62, 28, 9, '#8a694c', ENC, 2.5) : rr(204, y + 16, 52, 38, 3, '#9bd0e8', ENC, 2.5) + li(230, y + 16, 230, y + 54, ENC, 2)) + (e < 0 ? '' : rr(420, y + 16, 52, 38, 3, '#9bd0e8', ENC, 2.5) + li(446, y + 16, 446, y + 54, ENC, 2))); }).join('');
        s += li(106, Y(8) + 4, 106, Y(0) + 8, '#c9ced8', 4) + rr(62, Y(0) + 8, 88, H - 12, 6, '#f2c230', ENC, 4) + ico('person', 106, Y(0) + 42, 54) + poly([[30, Y(8) - 8], [294, Y(8) - 8], [558, Y(8) - 8], [530, Y(8) - 26], [58, Y(8) - 26]], '#7a2f3f', ENC, 4);
        // le carnet : un seul voyage, coupé par des coups de sonnette
        const X = 600, L = 408; s += rr(X + 6, 186, L, 1000, 14, '#000', '', 0, 'opacity=".22"') + rr(X, 176, L, 1000, 14, '#fffaf0', ENC, 4) + suite(13, i => li(X + 24, 196 + i * 78, X - 14, 200 + i * 78, '#5b6579', 5)).join('');
        const bloc = (v, x, y) => rr(x, y - 40, 112, 80, 14, v > 0 ? '#dff0d8' : '#f7dcd8', ENC, 3.5) + p(v > 0 ? `M${x + 32} ${y + 22}V${y - 20}M${x + 16} ${y - 5}L${x + 32} ${y - 22}L${x + 48} ${y - 5}` : `M${x + 32} ${y - 22}V${y + 20}M${x + 16} ${y + 5}L${x + 32} ${y + 22}L${x + 48} ${y + 5}`, 'none', ENC, 7) + t(x + 80, y + 1, Math.abs(v), 38, ENC, 800);
        s += CARNET.map((q, i) => { const y = 262 + i * 164; return (i ? p(`M${X + 342} ${y - 164 + 46}V${y - 82}H${X + 88}V${y - 50}`, 'none', '#8a93a5', 5, 'stroke-dasharray="3 12"') : '') + bloc(q[0], X + 34, y) + li(X + 150, y, X + 168, y, '#8a93a5', 5) + bloc(q[1], X + 172, y) + li(X + 288, y, X + 306, y, '#8a93a5', 5) + ico('bellhop-bell', X + 344, y, 66) + rouge(ro(X + 384, y - 34, 21, '#fff', ROUGE, 4) + t(X + 384, y - 34, this.reponse[i], 27, ROUGE, 800)); }).join('');
        return s + phrase(this) + serrure(this, { cote: 88 });
    },
    verifier() { let e = 0; return CARNET.map(q => { for (const v of q) { e += v; if (e > 8 || e < -4) throw Error('hors de l\'immeuble'); } if (!ETAGES[e]) throw Error('sonnette au rez-de-chaussée'); return ETAGES[e]; }).join(''); },
    voir: ['La cabine est au rez-de-chaussée, à l\'étage 0. Il y a huit étages au-dessus et quatre sous-sols.', 'Le carnet raconte un seul voyage : le pointillé relie chaque sonnette au départ suivant. On ne repart donc pas de 0.', 'Si l\'on repart de 0 à chaque fois, la deuxième ligne mène sous la terre : c\'est le signe qu\'on se trompe.'],
    solution: '0 + 7 − 4 = 3 (V) ; 3 − 6 + 1 = −2 (A) ; −2 + 10 − 2 = 6 (L) ; 6 − 9 + 2 = −1 (I) ; −1 + 4 + 5 = 8 (S) ; 8 − 7 − 5 = −4 (E). On lit VALISE.',
    pouces: ['Où est la cabine au départ ?', 'Monte de 7, descends de 4 : la sonnette retentit. Quelle porte as-tu devant toi ?', 'Suis le pointillé : le voyage continue de là où il s\'est arrêté.']
};

// ─── M24. LES ROBINETS — la poignée le long du tuyau, l'eau passe ; en travers, non ──
const POTS = 'PAIVROISNTEU', HAUTS = 'oxxooxxooxxo'.replace(/./g, (c, i) => ({ 8: 'x', 10: 'o' }[i] || c)), BASSES = 'oxooxooxooox'.replace(/./g, (c, i) => ({ 11: 'o' }[i] || c)), LIENS = ['o', 'o', '-', 'x', 'o', 'o', 'x', 'o', 'x', '-', 'x'], RAIL = { 2: 'o', 6: 'o', 10: 'x' }; // o ouvert, x fermé, - pas de tuyau
const M24 = {
    n: 24, nom: 'Les robinets', niveau: 6, dur: 2, maths: ['parallèle et perpendiculaire', 'suivre un réseau'], teinte: '#2f6f4f', reponse: 'PIVOINE',
    phrase: 'Au jardin, quelqu\'un a tourné tous les robinets : une seule fleur aura assez à boire.',
    dessin() {
        const X = (i) => 78 + i * 81.5, YR = 420, YM = 690, YP = 1000; let s = ciel([[0, '#bfe3f2'], [.7, '#eef7e6'], [1, '#eef7e6']]) + rr(0, 330, 1050, 800, 0, '#e2b9a0') + suite(20, j => suite(13, i => rr(i * 84 - (j % 2) * 42 - 40, 330 + j * 40, 82, 38, 3, ['#dcae93', '#e7c2ab', '#e0b59b'][(i + j * 2) % 3], '#c99c80', 1.5)).join('')).join('') + rr(0, 1120, 1050, 365, 0, '#8cc06a') + rr(0, 1106, 1050, 26, 0, '#c9b28e', ENC, 3);
        // la citerne, et la leçon : deux petits robinets
        s += li(66, 330, 66, YR, '#33415c', 34) + li(66, 330, 66, YR, '#7fa3bd', 24) + rr(24, 142, 150, 196, 20, '#8a5a2b', ENC, 5) + suite(3, i => rr(22, 170 + i * 58, 154, 12, 3, '#5b6579', ENC, 2.5)).join('') + ico('droplet', 99, 236, 66);
        const tuyau = (x, y, a, b, e = 24) => li(x, y, a, b, '#33415c', e, 'style="stroke-linecap:butt"') + li(x, y, a, b, '#7fa3bd', e - 9, 'style="stroke-linecap:butt"'), vanne = (x, y, vertical, ouvert) => { const v = vertical === ouvert; return ro(x, y, 21, '#e9edf3', ENC, 4) + (v ? rr(x - 8, y - 34, 16, 68, 8, '#d9382c', ENC, 3.5) : rr(x - 34, y - 8, 68, 16, 8, '#d9382c', ENC, 3.5)) + ro(x, y, 6, '#fff', ENC, 2.5); };
        s += rr(420, 140, 560, 150, 18, '#fff6da', ENC, 4) + [[448, true], [716, false]].map(([x, o]) => tuyau(x, 196, x + 176, 196, 30) + tuyau(x + 176 - 13, 184, x + 176 - 13, 236, 30) + vanne(x + 78, 196, false, o) + (o ? rangee(3, x + 163, 262, 0, () => '') + ico('droplet', x + 163, 262, 34) + ico('droplet', x + 200, 240, 0) : p(`M${x + 143} 246l40 32m0 -32l-40 32`, 'none', '#d9382c', 7)) + (o ? p(`M${x + 6} 196h40M${x + 112} 196h34`, 'none', '#dff3fb', 6, 'stroke-dasharray="9 9"') : p(`M${x + 6} 196h40`, 'none', '#dff3fb', 6, 'stroke-dasharray="9 9"'))).join('');
        // le réseau
        s += tuyau(54, YR, X(11) + 12, YR, 28) + suite(12, i => tuyau(X(i), YR, X(i), YP)).join('') + LIENS.map((c, i) => (c === '-' ? '' : tuyau(X(i), YM, X(i + 1), YM))).join('') + suite(12, i => ro(X(i), YR, 15, '#7fa3bd', ENC, 3) + ro(X(i), YM, 14, '#7fa3bd', ENC, 3)).join('');
        s += Object.entries(RAIL).map(([i, c]) => vanne((X(+i) + X(+i + 1)) / 2, YR, false, c === 'o')).join('') + suite(12, i => vanne(X(i), 556 + (i % 2) * 0, true, HAUTS[i] === 'o') + vanne(X(i), 858, true, BASSES[i] === 'o')).join('') + LIENS.map((c, i) => (c === '-' ? '' : `<g transform="translate(${(X(i) + X(i + 1)) / 2} ${YM}) scale(.74)">${vanne(0, 0, false, c === 'o')}</g>`)).join('');
        // les pots
        s += [...POTS].map((L, i) => { const x = X(i), eau = this.eau()[i]; return rr(x - 15, YP - 6, 30, 20, 4, '#5b6579', ENC, 3) + p(`M${x} 1066Q${x - 4} 1044 ${x} 1030M${x} 1052Q${x - 18} 1050 ${x - 20} 1034Q${x - 4} 1034 ${x} 1052M${x} 1046Q${x + 18} 1044 ${x + 20} 1028Q${x + 4} 1028 ${x} 1046`, '#4f9a4a', '#2f6b35', 3) + poly([[x - 35, 1066], [x + 35, 1066], [x + 26, 1144], [x - 26, 1144]], '#c96f3f', ENC, 3.5) + rr(x - 39, 1058, 78, 17, 4, '#d9835a', ENC, 3.5) + t(x, 1110, L, 38, '#fff', 800) + rouge(eau ? ro(x, 1174, 21, '#fff', ROUGE, 4) + t(x, 1174, L, 27, ROUGE, 800) : p(`M${x - 13} 1161l26 26m0 -26l-26 26`, 'none', ROUGE, 5)); }).join('');
        s += ico('butterfly', 930, 1236, 60, false, 15) + ico('snail', 130, 1256, 62);
        return s + phrase(this) + serrure(this, { cote: 84, gap: 18 });
    },
    /** L'eau part de la citerne et passe partout où la poignée est le long du tuyau. */
    eau() { const vu = new Set(['r0']), pile = ['r0'], va = (k) => { if (!vu.has(k)) { vu.add(k); pile.push(k); } }; while (pile.length) { const k = pile.pop(), i = +k.slice(1); if (k[0] === 'r') { for (const j of [i, i - 1]) if (j >= 0 && j < 11 && (RAIL[j] ?? 'o') === 'o') va('r' + (j === i ? i + 1 : i - 1)); if (HAUTS[i] === 'o') va('m' + i); } else if (k[0] === 'm') { if (HAUTS[i] === 'o') va('r' + i); if (BASSES[i] === 'o') va('p' + i); if (LIENS[i] === 'o') va('m' + (i + 1)); if (i && LIENS[i - 1] === 'o') va('m' + (i - 1)); } } return suite(12, i => vu.has('p' + i)); },
    verifier() { return [...POTS].filter((_, i) => this.eau()[i]).join(''); },
    voir: ['La leçon, en haut : quand la poignée est le long du tuyau, l\'eau coule ; quand elle est en travers, rien ne passe. C\'est vrai sur presque tous les robinets.', 'L\'eau peut faire un détour : par le tuyau du milieu, elle passe d\'une colonne à l\'autre.', 'Un robinet ouvert juste au-dessus d\'un pot ne suffit pas, si l\'eau n\'arrive pas jusqu\'à lui.'],
    solution: 'Les pots arrosés, de gauche à droite : P, I, V, O, I, N, E. Le premier I est arrosé par les deux colonnes de gauche, le second par le détour du R et du O.',
    pouces: ['Compare les deux robinets de la leçon : qu\'est-ce qui change ?', 'Pars de la citerne et colorie l\'eau en bleu, tuyau après tuyau.', 'La poignée du A, en bas, est en travers : il ne boit pas. Mais l\'eau continue vers le pot d\'à côté.']
};

// ─── M25. LES MIROIRS — un rayon rebondit à angle droit ──────────────────────
const NC = 8, NL = 7, MIROIRS = (() => { // trouvés par essais : six rayons qui rebondissent jusqu'à six fois, un exemple plus simple
    const M = String.raw`\../.\..|.../../.|.../\...|...\....|...\///.|\.//.../|\..../..`.split('|').map(l => [...l].map(c => (c === '.' ? '' : c)));
    const R = suite(NL, l => { let x = 0, y = l, dx = 1, dy = 0; const P = [[-1, l], [0, l]]; for (;;) { const m = M[y][x]; if (m) [dx, dy] = m === '/' ? [-dy, -dx] : [dy, dx]; x += dx; y += dy; P.push([x, y]); if (x < 0 || y < 0 || x >= NC || y >= NL) return { P, fin: [x, y] }; if (P.length > 99) throw Error('rayon sans fin'); } }); return { M, R }; })();
const RANGS25 = [0, 3, 5, 1, 6, 2, 4]; // la ligne 0 est l'exemple ; ensuite, le nombre d'étoiles de chaque ligne
const SORTIES = (() => { const S = [...suite(NC, x => [x, -1]), ...suite(NL, y => [NC, y]), ...suite(NC, x => [x, NL])], mot = 'REFLET', m = new Map(); RANGS25.forEach((k, l) => m.set(String(MIROIRS.R[l].fin), k ? mot[k - 1] : '★')); const reste = melange(hasard(12), [...'AIONSUMCDGPBAIOSU']); let i = 0; return S.map(q => [q, m.get(String(q)) || reste[i++]]); })();
const M25 = {
    n: 25, nom: 'Les miroirs', niveau: 5, dur: 2, maths: ['réflexion à angle droit', 'tracer à la règle'], teinte: '#4a3f8c', reponse: 'REFLET',
    phrase: 'Dans le grenier du magicien, la lumière entre par la gauche et ressort où elle peut.',
    dessin() {
        const u = 94, X0 = 178, Y0 = 336, C = (x, y) => [X0 + (x + .5) * u, Y0 + (y + .5) * u]; let s = rr(0, 0, 1050, 1485, 0, '#3a2f4f') + suite(12, i => rr(i * 90, 0, 88, 1180, 0, ['#41355a', '#3c3153'][i % 2])).join('') + poly([[0, 0], [1050, 0], [1050, 330], [525, 96], [0, 330]], '#2b2240', '#1d1730', 6) + rr(0, 1180, 1050, 305, 0, '#6b4a34') + suite(5, i => li(0, 1190 + i * 62, 1050, 1190 + i * 62, '#573a28', 4)).join('');
        s += rr(X0 - 12, Y0 - 12, NC * u + 24, NL * u + 24, 10, '#1d1730', '#8a7ab8', 5) + suite(NC + 1, i => li(X0 + i * u, Y0, X0 + i * u, Y0 + NL * u, '#5c4f86', 2)).join('') + suite(NL + 1, i => li(X0, Y0 + i * u, X0 + NC * u, Y0 + i * u, '#5c4f86', 2)).join('');
        // l'exemple : un rayon déjà tracé
        const trait = (P, c, e) => p('M' + P.map(([x, y], i) => { const [a, b] = C(x, y), q = i === 0 ? [a + u * .1, b] : i === P.length - 1 ? [a + (x < 0 ? .3 : x >= NC ? -.36 : 0) * u, b + (y < 0 ? .36 : y >= NL ? -.36 : 0) * u] : [a, b]; return q.map(n1).join(' '); }).join('L'), 'none', c, e);
        s += trait(MIROIRS.R[0].P, '#ffe28a', 8) + trait(MIROIRS.R[0].P, '#fffbe6', 3) + rouge(MIROIRS.R.slice(1).map(q => trait(q.P, ROUGE, 3.5)).join(''));
        s += MIROIRS.M.map((L, y) => L.map((m, x) => { if (!m) return ''; const [a, b] = C(x, y), d = u * .36, q = m === '/' ? [a - d, b + d, a + d, b - d] : [a - d, b - d, a + d, b + d]; return li(...q, ENC, 17) + li(...q, '#cfeaf8', 11) + li(...q, '#fff', 3.5); }).join('')).join('');
        // les entrées, avec leurs étoiles, et les sorties, avec leur lettre
        const et = (x, y, r = 12) => poly(suite(10, i => { const A = Math.PI * i / 5 - Math.PI / 2, R = i % 2 ? r * .46 : r; return [x + R * Math.cos(A), y + R * Math.sin(A)]; }), '#ffd34d', ENC, 2); s += RANGS25.map((k, l) => { const y = C(0, l)[1]; return poly([[X0 - 46, y - 17], [X0 - 14, y], [X0 - 46, y + 17]], '#ffe28a', ENC, 3) + (k ? (k < 4 ? rangee(k, 78, y, 29, (a, b) => et(a, b, 14)) : rangee(3, 78, y - 14, 29, (a, b) => et(a, b, 14)) + rangee(k - 3, 78, y + 15, 29, (a, b) => et(a, b, 14))) : ico('flashlight', 84, y, 76, false, 45)); }).join('');
        s += SORTIES.map(([[x, y], L]) => { const [a, b] = C(x, y), X = a + (x >= NC ? -14 : 0), Y = b + (y < 0 ? 14 : y >= NL ? -14 : 0); return ro(X, Y, 29, L === '★' ? '#ffd34d' : '#fffdf6', ENC, 4) + (L === '★' ? ico('butterfly', X, Y, 40) : t(X, Y + 1, L, 34, ENC, 800)); }).join('');
        s += ico('rabbit', 116, 1192, 110) + ico('top-hat', 250, 1232, 104) + ico('crystal-ball', 930, 1212, 112) + ico('spider-web', 960, 200, 0);
        return s + phrase(this) + serrure(this, { cote: 90, hm: 44, bande: '#2b2240', marque: (i, x, y) => (i < 3 ? rangee(i + 1, x, y, 25, (a, b) => et(a, b, 11)) : rangee(3, x, y - 10, 23, (a, b) => et(a, b, 9.5)) + rangee(i - 2, x, y + 10, 23, (a, b) => et(a, b, 9.5))) });
    },
    verifier() { const S = new Map(SORTIES.map(([q, L]) => [String(q), L])); if (S.get(String(MIROIRS.R[0].fin)) !== '★') throw Error('exemple'); return suite(6, i => { const l = RANGS25.indexOf(i + 1); let x = -1, y = l, d = [1, 0]; for (;;) { x += d[0]; y += d[1]; if (x < 0 || y < 0 || x >= NC || y >= NL) return S.get(String([x, y])); const m = MIROIRS.M[y][x]; if (m === '/') d = [-d[1], -d[0]]; if (m === '\\') d = [d[1], d[0]]; } }).join(''); },
    voir: ['La lampe de poche donne l\'exemple : son rayon est déjà tracé. À chaque miroir, il tourne à angle droit.', 'On trace les six autres à la règle, depuis les flèches jaunes de gauche. Les rayons se croisent sans se gêner.', 'Les étoiles, à gauche, donnent l\'ordre des lettres, comme sous le cadenas.'],
    solution: 'Dans l\'ordre des étoiles, les rayons ressortent en R, E, F, L, E, T : REFLET.',
    pouces: ['Suis le rayon de la lampe avec ton doigt : que fait-il sur un miroir ?', 'Un miroir penché comme / renvoie vers le haut un rayon qui va vers la droite.', 'Utilise une couleur par rayon : ils se croisent beaucoup.']
};

// ─── M26. LES VOLETS — chaque moitié est retournée quand le volet est ouvert ──
const PIX = { V: ['100001', '100001', '100001', '010010', '010010', '001100', '001100'], O: ['011110', '100001', '100001', '100001', '100001', '100001', '011110'], L: ['100000', '100000', '100000', '100000', '100000', '100000', '111111'], E: ['111111', '100000', '100000', '111110', '100000', '100000', '111111'], U: ['100001', '100001', '100001', '100001', '100001', '100001', '011110'], R: ['111110', '100001', '100001', '111110', '100100', '100010', '100001'], coeur: ['110011', '111111', '111111', '111111', '011110', '001100', '000000'] };
const M26 = {
    n: 26, nom: 'Les volets', niveau: 6, dur: 2, maths: ['symétrie axiale', 'deux demi-figures'], teinte: '#24407a', reponse: 'VOLEUR',
    phrase: 'Quand la lune se lève, grand-mère ferme ses volets, et la maison dit qui rôde dehors.',
    dessin() {
        const u = 23; let s = ciel([[0, '#0f1c44'], [.6, '#2b4582'], [1, '#2b4582']]) + etoiles(60, 0, 130, 1050, 420, 26) + lune(905, 226, 56) + rr(0, 1230, 1050, 255, 0, '#24452f') + sapin(1004, 1240, 190);
        s += poly([[6, 400], [140, 196], [830, 196], [964, 400]], '#7a3b2b', ENC, 6) + suite(4, j => li(20 + j * 34, 380 - j * 50, 950 - j * 34, 380 - j * 50, '#5f2c20', 4)).join('') + rr(690, 150, 60, 110, 3, '#9a5a45', ENC, 5) + rr(34, 398, 902, 846, 0, '#e9d3ae', ENC, 6);
        // une fenêtre : deux volets ouverts, percés, et la vitre quadrillée
        const volet = (x, y, k, cote, u1, c) => { const w = 3 * u1; return rr(x, y, w, 7 * u1, 3, c, ENC, 3.5) + suite(7, j => suite(3, i => { const col = cote < 0 ? 2 - i : 5 - i; return PIX[k][j][col] === '1' ? rr(x + i * u1 + 1.6, y + j * u1 + 1.6, u1 - 3.2, u1 - 3.2, 2, '#12204a') : ''; }).join('')).join(''); };
        const fenetre = (k, x, y, u1, c, plein) => { const w = 6 * u1, h = 7 * u1; return volet(x - w / 2 - 3 * u1 - 5, y, k, -1, u1, c) + volet(x + w / 2 + 5, y, k, 1, u1, c) + rr(x - w / 2, y, w, h, 2, '#dfe9f7', ENC, 4) + suite(5, i => li(x - w / 2 + (i + 1) * u1, y, x - w / 2 + (i + 1) * u1, y + h, '#8fa6cc', i === 2 ? 4 : 1.8)).join('') + suite(6, j => li(x - w / 2, y + (j + 1) * u1, x + w / 2, y + (j + 1) * u1, '#8fa6cc', 1.8)).join('') + (plein ? suite(7, j => suite(6, i => (PIX[k][j][i] === '1' ? rr(x - w / 2 + i * u1 + 1, y + j * u1 + 1, u1 - 2, u1 - 2, 1, plein) : '')).join('')).join('') : ''); };
        s += [...this.reponse].map((L, i) => { const x = 186 + (i % 3) * 299, y = 446 + Math.floor(i / 3) * 244; return fenetre(L, x, y, u, '#4f8f7a', etatRouge()) + rr(x - 80, y + 7 * u + 6, 160, 14, 3, '#b98d5f', ENC, 3); }).join('');
        // la leçon : la petite fenêtre au cœur, ouverte puis fermée
        const y = 962, v = 19; s += rr(58, 926, 610, 206, 14, '#fff6da', ENC, 4) + fenetre('coeur', 196, y, v, '#4f8f7a', '') + p('M118 952Q148 926 178 948M178 930V950H158', 'none', '#c0392b', 5) + p('M274 952Q244 926 214 948M214 930V950H234', 'none', '#c0392b', 5) + fleche(334, y + 66, 400, y + 66, ENC, 7);
        s += rr(446, y, 6 * v, 7 * v, 2, '#4f8f7a', ENC, 4) + li(446 + 3 * v, y, 446 + 3 * v, y + 7 * v, ENC, 3.5) + suite(7, j => suite(6, i => (PIX.coeur[j][i] === '1' ? rr(446 + i * v + 1.4, y + j * v + 1.4, v - 2.8, v - 2.8, 2, '#ffe28a') : '')).join('')).join('') + ro(612, y + 66, 27, '#fff4c9', ENC, 3) + ro(603, y + 58, 5, '#e9dca6') + ro(620, y + 72, 7, '#e9dca6');
        s += rr(744, 986, 128, 256, 8, '#7a3b2b', ENC, 5) + rr(762, 1006, 92, 76, 6, '#ffe9a3', ENC, 4) + ro(852, 1128, 7, '#ffd34d', ENC, 2.5) + ico('black-cat', 900, 1258, 0) + ico('potted-plant', 130, 1220, 86) + suite(5, i => g(300 + i * 74, 1262 + (i % 2) * 22, ov(0, 0, 15, 8, '#12301d') + ov(-17, 0, 6, 7, '#12301d'))).join('');
        return s + phrase(this) + serrure(this, { cote: 90 });
    },
    verifier() { // on ferme les volets : chaque moitié se retourne autour de son bord
        const ferme = (k) => { const G = PIX[k].map(r => [r[2], r[1], r[0]]), D = PIX[k].map(r => [r[5], r[4], r[3]]); return G.map((q, j) => [...q].reverse().join('') + [...D[j]].reverse().join('')).join('/'); }; return [...'VOLEUR'].map(L => Object.keys(PIX).find(k => k.length === 1 && PIX[k].join('/') === ferme(L))).join(''); },
    voir: ['La leçon est en bas : deux demi-cœurs tournés vers l\'extérieur. Volets fermés, chaque moitié se retourne, et la lune dessine un cœur entier.', 'Le bord de la vitre est l\'axe de symétrie : le trou le plus près de la vitre reste le plus près du bord.', 'Chaque fenêtre a un quadrillage de six colonnes et sept rangées : on y colorie les carreaux éclairés.'],
    solution: 'Les six fenêtres donnent V, O, L, E, U, R : VOLEUR. Le L, le E et le R sont ceux que le retournement change vraiment.',
    pouces: ['Regarde la petite fenêtre au cœur, ouverte puis fermée.', 'Quand un volet se ferme, il tourne autour du bord de la fenêtre, comme une page.', 'Colorie d\'abord la colonne du bord, puis la suivante, en t\'éloignant.']
};
function etatRouge() { return rouge('x') ? ROUGE : ''; }
export default [M23, M24, M25, M26];

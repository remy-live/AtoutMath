import { ENC, ciel, etoile, g, halo, ico, li, n1, nuage, ov, p, papierPeint, parquet, phrase, poly, rangee, ro, rouge, rr, sapin, serrure, soleil, suite, t, ROUGE } from '../outils.mjs';

// ─── M15. LA TABLE DE VERRE — la face du dessous : l'opposée, lue sur le patron ──
const AXES = { 1: [0, 0, 1], 2: [0, -1, 0], 3: [1, 0, 0], 4: [-1, 0, 0], 5: [0, 1, 0], 6: [0, 0, -1] }, vect = ([a, b, c], [d, e, f]) => [b * f - c * e, c * d - a * f, a * e - b * d], face = (v) => +Object.keys(AXES).find(k => AXES[k].every((q, i) => q === v[i]));
const DES = [[5, 1, 3], [1, 3, 2], [3, 2, 1], [2, 6, 5], [6, 5, 4]]; // dessus, face gauche, morceaux de fromage (de gauche à droite)
const pip = { 1: [[.5, .5]], 2: [[.25, .25], [.75, .75]], 3: [[.25, .25], [.5, .5], [.75, .75]], 4: [[.25, .25], [.75, .25], [.25, .75], [.75, .75]], 5: [[.25, .25], [.75, .25], [.5, .5], [.25, .75], [.75, .75]], 6: [[.25, .22], [.25, .5], [.25, .78], [.75, .22], [.75, .5], [.75, .78]] };
const PATRON = [[1, 0, 1], [2, 1, 1], [6, 2, 1], [5, 3, 1], [3, 1, 0], [4, 1, 2]]; // face, colonne, ligne : quatre à la file, deux rabats
const de3d = (x, y, u, T, L) => { const R = face(vect(AXES[T], AXES[L])), c = Math.cos(Math.PI / 6), A = [x, y - u], B = [x + u * c, y - u / 2], C = [x, y], D = [x - u * c, y - u / 2], dn = ([a, b]) => [a, b + u]; const f = (o, i, j, n, col) => poly([o, i, [i[0] + j[0] - o[0], i[1] + j[1] - o[1]], j], col, ENC, 3.5) + pip[n].map(([a, b]) => { const X = o[0] + (i[0] - o[0]) * a + (j[0] - o[0]) * b, Y = o[1] + (i[1] - o[1]) * a + (j[1] - o[1]) * b, m = [i[0] - o[0], i[1] - o[1], j[0] - o[0], j[1] - o[1]].map(v => v / u); return `<circle r="${n1(u * .095)}" fill="${ENC}" transform="matrix(${m.map(v => v.toFixed(3)).join(' ')} ${n1(X)} ${n1(Y)})"/>`; }).join(''); return f(A, D, B, T, '#fff') + f(D, C, dn(D), L, '#e8ebf2') + f(C, B, dn(C), R, '#cfd5e1'); };
const M15 = {
    n: 15, nom: 'La table de verre', niveau: 6, dur: 1, maths: ['patron du cube', 'faces opposées'], teinte: '#7a4a1d', reponse: '46215',
    phrase: 'Sous la table de verre, la souris lit cinq nombres que personne d\'autre ne voit.',
    dessin() {
        let s = papierPeint('#f3e3c3', '#ecd8b1', 1010, 90) + parquet(1010, '#9a6236', '#82502a') + halo(180, 260, 210, '#ffe9a8', .8);
        // au mur, le patron du dé dans son cadre
        const u = 108, X = 330, Y = 176; s += rr(X - 32, Y - 22, 4 * u + 64, 3 * u + 44, 8, '#8a5a2b', ENC, 4) + rr(X - 18, Y - 8, 4 * u + 36, 3 * u + 16, 4, '#fdf7e6', ENC, 2.5) + PATRON.map(([n, i, j]) => rr(X + i * u, Y + j * u, u, u, 4, '#fff', ENC, 4) + pip[n].map(([a, b]) => ro(X + (i + a) * u, Y + (j + b) * u, 10, ENC)).join('')).join('') + suite(3, i => li(X + (i + 1) * u, Y + u, X + (i + 1) * u, Y + 2 * u, '#9aa3b5', 3, 'stroke-dasharray="7 7"')).join('') + li(X + u, Y + u, X + 2 * u, Y + u, '#9aa3b5', 3, 'stroke-dasharray="7 7"') + li(X + u, Y + 2 * u, X + 2 * u, Y + 2 * u, '#9aa3b5', 3, 'stroke-dasharray="7 7"');
        s += li(132, 1040, 132, 300, '#5b3a1a', 10) + poly([[62, 300], [202, 300], [172, 206], [92, 206]], '#e4572e', ENC, 4) + ov(132, 1050, 70, 14, '#5b3a1a', ENC, 3);
        // la table : un plateau de verre, on voit les pieds au travers
        const H = 760; s += [[150, 800], [900, 800], [260, 690], [790, 690]].map(([a, b], i) => rr(a - 11, b - 20, 22, i < 2 ? 420 : 370, 6, '#6b4423', ENC, 3)).join('') + poly([[60, 872], [990, 872], [850, 612], [200, 612]], '#bfe6ee', '#3f7f8f', 6).replace('/>', ' fill-opacity=".62"/>') + poly([[60, 872], [990, 872], [990, 890], [60, 890]], '#8fcbd8', '#3f7f8f', 5) + li(240, 640, 330, 640, '#fff', 6, 'opacity=".8"') + li(222, 666, 280, 666, '#fff', 6, 'opacity=".8"');
        DES.forEach(([T, L, n], i) => { const x = 158 + i * 184, y = 758; s += ov(x + 6, y + 72, 74, 16, '#2b5f74', '', 0, 'opacity=".22"') + de3d(x, y, 74, T, L) + rangee(n, x, y + 98, n > 4 ? 30 : 33, (a, b) => ico('cheese-wedge', a, b, 33)) + rouge(ro(x, 966, 25, '#fff', ROUGE, 4) + t(x, 966, 7 - T, 32, ROUGE, 800)); });
        s += ov(525, 1236, 100, 16, '#000', '', 0, 'opacity=".2"') + ico('mouse', 520, 1174, 156) + rangee(3, 525, 1050, 62, (a, b) => li(a, b, a + (a - 525) * .25, b - 58, '#fff', 4, 'stroke-dasharray="4 10" opacity=".85"'));
        return s + phrase(this) + serrure(this, { cote: 94, marque: (i, x, y) => rangee(i + 1, x, y, 18.5, (a, b) => ico('cheese-wedge', a, b, 23)), bande: '#fdf7e6' });
    },
    verifier() { // on replie le patron : dans la file de quatre, deux faces à deux pas l'une de l'autre se font face ; les rabats aussi
        const F = PATRON.filter(q => q[2] === 1).sort((a, b) => a[1] - b[1]).map(q => q[0]), O = {}; [[F[0], F[2]], [F[1], F[3]], PATRON.filter(q => q[2] !== 1).map(q => q[0])].forEach(([a, b]) => { O[a] = b; O[b] = a; }); for (let n = 1; n < 7; n++) if (AXES[n].some((v, i) => v !== -AXES[O[n]][i])) throw Error('patron faux'); for (const [T, L] of DES) if (L === T || L === O[T]) throw Error('dé impossible'); if (face(vect(AXES[2], AXES[1])) !== 3 && face(vect(AXES[2], AXES[1])) !== 4) throw Error('sens');
        return [...DES].sort((a, b) => a[2] - b[2]).map(([T]) => O[T]).join(''); },
    voir: ['Le cadre au mur montre un dé déplié. En le repliant, on trouve les faces opposées : 1 et 6, 2 et 5, 3 et 4.', 'La souris est sous la table : elle voit la face du dessous de chaque dé, celle qui est à l\'opposé du dessus.', 'Les morceaux de fromage donnent l\'ordre, de un à cinq.'],
    solution: 'Dans l\'ordre du fromage, les dessus sont 3, 1, 5, 6, 2. Les dessous sont donc 4, 6, 2, 1, 5.',
    pouces: ['La souris regarde les dés d\'en bas : quelle face voit-elle ?', 'Découpe ou imagine le patron du mur, et replie-le. Quelle face se retrouve en face du 6 ?', 'Ajoute le dessus et le dessous d\'un dé : la somme est toujours la même.']
};

const fleche2 = (x, y) => p(`M${x} ${y}h34m-15 -13l15 13l-15 13`, 'none', ENC, 6);
// ─── M16. LA TORTUE DE MER — un programme de flèches par lettre ──────────────
const FL = { H: [0, -1], B: [0, 1], G: [-1, 0], D: [1, 0], K: [1, 1] }; // haut, bas, gauche, droite, en biais (descend à droite)
const TRACES = [['S', [2, 0], 'GGBDDBGG'], ['I', [1, 2], 'HH'], ['L', [0, 0], 'BBDD'], ['L', [2, 2], 'GGHH'], ['O', [1, 0], 'DBBGGHHD'], ['N', [0, 2], 'HHKKHH']], TUILE = 31;
export const tuile = (c, x, y, u = TUILE, f = '#fffdf6') => { const [a, b] = FL[c], A = Math.atan2(b, a) * 180 / Math.PI; return rr(x, y, u - 3, u - 3, 6, f, ENC, 2) + g(x + (u - 3) / 2, y + (u - 3) / 2, p(`M${n1(-u * .28)} 0H${n1(u * .2)}M${n1(u * .02)} ${n1(-u * .2)}L${n1(u * .24)} 0L${n1(u * .02)} ${n1(u * .2)}`, 'none', ENC, 3.6), 1, A); };
const chemin = ([x, y], prog) => { const P = [[x, y]]; for (const c of prog) { x += FL[c][0]; y += FL[c][1]; P.push([x, y]); } return P; };
const sillon = (P, X, Y, u, c = '#a9793b', e = 15) => p('M' + P.map(([a, b]) => n1(X + a * u) + ' ' + n1(Y + b * u)).join('L'), 'none', c, e) + p('M' + P.map(([a, b]) => n1(X + a * u) + ' ' + n1(Y + b * u)).join('L'), 'none', '#fff', 2.5, 'stroke-dasharray="2 9" opacity=".55"');
const M16 = {
    n: 16, nom: 'La tortue de mer', niveau: 6, dur: 1, maths: ['programmer un déplacement', 'se repérer sur un quadrillage'], teinte: '#1c7c74', reponse: 'SILLON',
    phrase: 'Sur la plage, la tortue suit les flèches à la lettre, et le sable garde tout ce qu\'elle écrit.',
    dessin() {
        let s = rr(0, 0, 1050, 1485, 0, '#f3dca4') + suite(150, i => ro((i * 379) % 1050, 330 + (i * 233) % 1150, 2 + i % 3, ['#e2c27c', '#fbeec5'][i % 2])).join('') + rr(0, 0, 1050, 150, 0, '#4fb3cf') + p('M0 140Q130 206 262 150T525 158T790 150T1050 162V0H0Z', '#4fb3cf', '') + p('M0 158Q130 224 262 168T525 176T790 168T1050 180', 'none', '#fff', 12, 'opacity=".9"') + p('M0 186Q130 250 262 196T525 204T790 196T1050 208', 'none', '#fff', 5, 'opacity=".6"');
        // l'exemple : le programme, la trace, et la tortue au bout
        const ex = 'BBDDHH', XE = 420, YE = 250, uE = 64; s += rr(196, 226, 660, 198, 26, '#fff6da', '#b98d3e', 5) + suite(3, j => suite(3, i => ro(XE + 170 + i * uE, YE + 12 + j * uE, 5, '#b98d3e')).join('')).join('') + [...ex].map((c, i) => tuile(c, 232 + (i % 3) * 56, 262 + Math.floor(i / 3) * 62, 54)).join('') + p('M448 325H512M490 303L514 325L490 347', 'none', '#b98d3e', 9) + sillon(chemin([0, 0], ex), XE + 170, YE + 12, uE) + p(etoile(XE + 170, YE + 12, 17, 8), '#e4572e', ENC, 3) + ico('turtle', XE + 170 + 2 * uE + 72, YE + 22, 100);
        // six carrés de sable à parcourir
        const u = 84; TRACES.forEach(([, d, prog], i) => { const X = 42 + (i % 3) * 328, Y = 470 + Math.floor(i / 3) * 400, L = prog.length * TUILE; s += rr(X + 4, Y + 7, 310, 362, 22, '#000', '', 0, 'opacity=".12"') + rr(X, Y, 310, 362, 22, '#fff6da', '#b98d3e', 4) + rr(X + 155 - L / 2 - 8, Y + 14, L + 13, 45, 12, '#d9b46a', '#8a6424', 2.5) + [...prog].map((c, k) => tuile(c, X + 155 - L / 2 + k * TUILE, Y + 22)).join(''); const gx = X + 155 - u, gy = Y + 150 - 4; s += suite(5, j => suite(5, k => ro(gx + (k - 1) * u, gy + (j - .5) * u, 0, '#b98d3e')).join('')).join('') + suite(3, j => suite(3, k => ro(gx + k * u, gy + j * u, 6, '#b98d3e')).join('')).join('') + rouge(sillon(chemin(d, prog), gx, gy, u, ROUGE)) + p(etoile(gx + d[0] * u, gy + d[1] * u, 21, 10), '#e4572e', ENC, 3); });
        s += ico('spiral-shell', 90, 300, 84) + ico('crab', 954, 330, 100) + ico('beach-with-umbrella', 940, 1370, 0);
        return s + phrase(this) + serrure(this, { cote: 92 });
    },
    verifier() { const FORMES = { S: 'S', I: 'I', L: 'L', O: 'O', N: 'N' }, trace = (P) => [...new Set(P.slice(1).map((q, i) => [P[i], q].map(String).sort().join('-')))].sort().join('|'), M = { S: trace(chemin([2, 0], 'GGBDDBGG')), I: trace(chemin([1, 0], 'BB')), L: trace(chemin([0, 0], 'BBDD')), O: trace(chemin([0, 0], 'BBDDHHGG')), N: trace(chemin([0, 2], 'HHKKHH')) }; return TRACES.map(([, d, prog]) => { const P = chemin(d, prog); if (P.some(q => q.some(v => v < 0 || v > 2))) throw Error('sort du sable'); return FORMES[Object.keys(M).find(k => M[k] === trace(P))]; }).join(''); },
    voir: ['En haut, la tortue montre comment faire : elle part de l\'étoile et suit ses six flèches. Sa trace dessine un U.', 'Une flèche, un pas d\'un point au suivant. La flèche en biais traverse un carreau par sa diagonale.', 'Chaque carré de sable donne une lettre ; on lit de gauche à droite, puis la ligne du dessous.'],
    solution: 'Les six traces dessinent S, I, L, L, O, N : un SILLON, comme celui que la tortue laisse dans le sable. Les deux L ne partent pas du même bout.',
    pouces: ['Pose ton crayon sur l\'étoile de l\'exemple et suis les flèches.', 'Une flèche, un point. L\'étoile est le départ.', 'Trace au crayon sans lever la main, puis recule un peu la feuille.']
};

// ─── M17. LA GUEULE DU RENARD — plier la feuille : deux mots en font un troisième ──
// Un alphabet de barres, coupé exactement à mi-hauteur : le haut de B est celui de P, le bas de F aussi.
const BARRES = { B: 'fbagecd', F: 'fage', P: 'fbage', O: 'fbaecd', U: 'fbecd', L: 'fed', E: 'fagLed' }, HAUT17 = 'BOULE', BAS17 = 'FOULE', YH = 610, YB = 900; // le mot du haut, le mot du bas, et les deux lignes de pli
const bloc17 = (L, x, y, w, h, e, c) => { const S = BARRES[L], q = (a, b, d, f) => rr(x + a - e / 2, y + b - e / 2, d - a + e, f - b + e, 0, c), m = S.includes('L') ? w * .78 : w; return (S.includes('f') ? q(0, -h, 0, 0) : '') + (S.includes('b') ? q(w, -h, w, 0) : '') + (S.includes('a') ? q(0, -h, w, -h) : '') + (S.includes('g') ? q(0, 0, m, 0) : '') + (S.includes('e') ? q(0, 0, 0, h) : '') + (S.includes('c') ? q(w, 0, w, h) : '') + (S.includes('d') ? q(0, h, w, h) : ''); };
const mot17 = (M, y, c) => [...M].map((L, i) => bloc17(L, 436 + i * 108, y, 66, 62, 23, c)).join('');
const M17 = {
    n: 17, nom: 'La gueule du renard', niveau: 6, dur: 1, maths: ['pliage', 'moitiés qui se complètent'], teinte: '#b5521b', reponse: 'POULE',
    phrase: 'La gueule grande ouverte, le renard jure qu\'il n\'a rien volé… fermez-la-lui, pour voir.',
    dessin() {
        let s = ciel([[0, '#bfe3f2'], [.6, '#eaf6ea'], [1, '#eaf6ea']]) + soleil(905, 226, 50) + nuage(660, 210, .9) + rr(0, 1180, 1050, 305, 0, '#8cc06a') + p('M0 1190Q260 1130 525 1168T1050 1140V1220H0Z', '#8cc06a', '') + sapin(1000, 1172, 190) + sapin(900, 1176, 130);
        // la tête : le haut finit au premier trait, le bas commence au second
        s += p(`M-20 ${YB}H-20V1300H250Q330 1150 470 1062Q700 1072 890 1000Q965 966 940 ${YB}Z`, '#e8762b', ENC, 6) + p(`M360 ${YB}H940Q965 966 890 1000Q700 1072 470 1062Q400 1000 360 ${YB}Z`, '#fffdf6', ENC, 5) + p('M-20 1300V1180Q120 1090 250 1300Z', '#fffdf6', ENC, 5);
        s += rr(-20, YH, 400, YB - YH, 0, '#e8762b') + p(`M382 ${YH}H1050V${YB}H382Q340 ${(YH + YB) / 2} 382 ${YH}Z`, '#e39aa0', '') + p(`M640 ${YH + 118}Q800 ${YH + 100} 960 ${YH + 142}Q800 ${YH + 190} 640 ${YH + 170}Q600 ${YH + 145} 640 ${YH + 118}Z`, '#f6c9c9', '') + p(`M382 ${YH}Q340 ${(YH + YB) / 2} 382 ${YB}`, 'none', ENC, 6);
        s += p(`M-20 ${YH}V430Q40 352 118 330L82 150Q240 196 296 322Q440 316 560 400Q800 430 956 470Q1034 494 1022 560L1008 ${YH}Z`, '#e8762b', ENC, 6) + p('M122 300L110 196Q200 226 240 312Q180 312 122 300Z', '#5b2a10', '') + p(`M330 ${YH}Q400 486 600 500Q820 512 1022 556L1008 ${YH}Z`, '#fffdf6', ENC, 5) + ov(1000, 500, 46, 36, ENC) + ov(988, 488, 13, 8, '#fff', '', 0, 'opacity=".6"') + ov(420, 410, 24, 30, '#fff', ENC, 5) + ro(427, 414, 14, ENC) + ro(432, 408, 4.5, '#fff') + p('M382 372Q420 350 458 372', 'none', ENC, 7);
        // les deux mots, à cheval sur les deux traits
        s += mot17(HAUT17, YH, '#5b2a10') + mot17(BAS17, YB, '#5b2a10');
        s += li(0, YH, 374, YH, '#e8762b', 9) + li(0, YB, 356, YB, '#e8762b', 9) + [YH, YB].map(y => poly([[0, y - 22], [36, y], [0, y + 22]], '#1d2430', '#fff', 3) + poly([[1050, y - 22], [1014, y], [1050, y + 22]], '#1d2430', '#fff', 3)).join('') + li(40, YH, 376, YH, ENC, 3.5, 'stroke-dasharray="12 9"') + li(40, YB, 376, YB, ENC, 3.5, 'stroke-dasharray="12 9"');
        s += ico('feather', 640, 330, 62, false, 30) + ico('feather', 760, 268, 50, false, -40) + ico('feather', 330, 1240, 58, false, 80) + ico('feather', 470, 1190, 46, true, 20);
        // la leçon : la feuille à plat, le pli en accordéon, la feuille fermée
        const X = 604, Y = 1100, coin = (x, y) => poly([[x - 3, y - 7], [x + 10, y], [x - 3, y + 7]], ENC, '') + poly([[x + 87, y - 7], [x + 74, y], [x + 87, y + 7]], ENC, '');
        s += rr(X - 24, Y - 20, 434, 180, 18, '#fff6da', ENC, 4) + rr(X, Y, 84, 140, 3, '#fffdf6', ENC, 3.5) + rr(X, Y + 46, 84, 46, 0, '#f0b4b0', ENC, 2.5) + coin(X, Y + 46) + coin(X, Y + 92);
        s += fleche2(X + 98, Y + 70) + poly([[X + 150, Y + 4], [X + 234, Y + 4], [X + 234, Y + 50], [X + 150, Y + 50]], '#fffdf6', ENC, 3.5) + poly([[X + 150, Y + 50], [X + 234, Y + 50], [X + 246, Y + 72], [X + 162, Y + 72]], '#d98f8a', ENC, 2.5) + poly([[X + 162, Y + 72], [X + 246, Y + 72], [X + 234, Y + 92], [X + 150, Y + 92]], '#f0b4b0', ENC, 2.5) + poly([[X + 150, Y + 92], [X + 234, Y + 92], [X + 234, Y + 138], [X + 150, Y + 138]], '#fffdf6', ENC, 3.5);
        s += fleche2(X + 258, Y + 70) + rr(X + 306, Y + 24, 84, 94, 3, '#fffdf6', ENC, 3.5) + li(X + 298, Y + 71, X + 398, Y + 71, ENC, 3.5);
        s += rouge(rr(420, 701, 520, 108, 14, '#fff', ROUGE, 5) + t(680, 755, 'P  O  U  L  E', 66, ROUGE, 800));
        return s + phrase(this) + serrure(this, { cote: 92 });
    },
    verifier() { // une fois plié : le haut de chaque lettre vient du premier mot, le bas du second ; la barre du milieu, moitié-moitié
        const h = (L) => [...BARRES[L]].filter(c => 'fba'.includes(c)).join(''), b = (L) => [...BARRES[L]].filter(c => 'ecd'.includes(c)).join(''), m = (L) => +BARRES[L].includes('g') + +BARRES[L].includes('L'); return suite(5, i => { const A = HAUT17[i], B = BAS17[i], k = Object.keys(BARRES).filter(L => h(L) === h(A) && b(L) === b(B) && m(L) === m(A) && m(L) === m(B)); if (k.length !== 1) throw Error('lettre ' + i + ' : ' + k); return k[0]; }).join(''); },
    voir: ['Deux mots se lisent gueule ouverte : BOULE en haut, FOULE en bas. Aucun des deux n\'est le bon.', 'Les triangles noirs, au bord de la feuille, disent où plier ; le petit dessin, en bas, montre le geste : un pli en accordéon, et tout l\'intérieur de la gueule disparaît.', 'La gueule fermée, le haut de BOULE se pose sur le bas de FOULE. Une seule lettre change, la première.'],
    solution: 'Le haut du B et le bas du F font un P : POULE. Les plumes l\'avaient trahi.',
    pouces: ['La phrase dit quoi faire : fermer la gueule du renard. Comment ferme-t-on un dessin ?', 'Les triangles noirs du haut doivent toucher ceux du bas.', 'Plie vers l\'arrière sur le trait du haut, puis glisse ce pli jusqu\'au trait du bas et écrase.']
};

// ─── M18. LE CARREFOUR — des lettres étirées, comme sur une vraie route ──────
const VOITURES = [['AUTO', 'S'], ['ROUTE', 'O']]; // celle qui monte du bas de la page, puis celle qui vient de la gauche
const etire = (L, W, H, rang, large1, dir) => { const sx = W / 88, sy = H / 90; return dir === 'S' ? `<g transform="translate(${n1(rang)} ${large1}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})">${t(0, -45, L, 128, '#fff', 800, 'middle', 'data-ok="1"')}</g>` : `<g transform="translate(${large1} ${n1(rang)}) rotate(90) scale(${sx.toFixed(3)} ${sy.toFixed(3)})">${t(0, -45, L, 128, '#fff', 800, 'middle', 'data-ok="1"')}</g>`; };
const auto = (x, y, a, c, camion) => g(x, y, camion ? rr(-34, -20, 68, 108, 8, '#e9edf3', ENC, 4) + rr(-30, -66, 60, 48, 12, c, ENC, 4) + rr(-23, -56, 46, 17, 5, '#bfe6ee', ENC, 2.5) + suite(3, i => li(-22, 6 + i * 28, 22, 6 + i * 28, '#aab3c2', 3)).join('') : rr(-31, -58, 62, 116, 22, c, ENC, 4) + p('M-23 -22Q0 -36 23 -22L19 -4H-19Z', '#bfe6ee', ENC, 2.5) + p('M-20 32H20L23 44Q0 52 -23 44Z', '#bfe6ee', ENC, 2.5) + rr(-20, 0, 40, 28, 6, '#fff', '', 0, 'opacity=".25"') + ov(-18, -54, 7, 4, '#ffe28a') + ov(18, -54, 7, 4, '#ffe28a'), 1, a);
const M18 = {
    n: 18, nom: 'Le carrefour', niveau: 6, dur: 1, maths: ['agrandir dans une seule direction', 'point de vue'], teinte: '#3f4756', reponse: 'AUTOROUTE',
    phrase: 'Sur la route, les lettres ne sont pas peintes pour les oiseaux, mais pour ceux qui arrivent.',
    dessin() {
        let s = rr(0, 0, 1050, 1485, 0, '#8cc06a') + suite(46, i => ov((i * 311) % 1050, 130 + (i * 197) % 1200, 34 + i % 4 * 9, 14 + i % 3 * 5, ['#99cc78', '#7fb55e'][i % 2])).join('');
        // les deux routes, vues du ciel
        const X0 = 322, X1 = 728, Y0 = 506, Y1 = 954, gris = '#59616f'; s += rr(X0 - 14, 0, X1 - X0 + 28, 1485, 0, '#d8dbe0') + rr(0, Y0 - 14, 1050, Y1 - Y0 + 28, 0, '#d8dbe0') + rr(X0, 0, X1 - X0, 1485, 0, gris) + rr(0, Y0, 1050, Y1 - Y0, 0, gris);
        const lettres = [...[...VOITURES[0][0]].map((L, i) => [L, etire(L, 84, 990, 374 + i * 101, 1150, 'S')]), ...[...VOITURES[1][0]].map((L, i) => [L, etire(L, 74, 826, 556 + i * 87, 200, 'O')])]; s += lettres.sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(q => q[1]).join(''); // dans l'ordre de l'alphabet : le PDF ne souffle rien
        s += auto(525, 1222, 0, '#2f6fd0', false) + auto(100, 730, 90, '#e4572e', true);
        // autour : des arbres et des toits vus d'en haut
        const arbre = (x, y, r) => ro(x + 6, y + 9, r, '#000', '', 0, 'opacity=".18"') + suite(7, i => ro(x + r * .5 * Math.cos(i * .9), y + r * .5 * Math.sin(i * .9), r * .62, ['#3f8a48', '#357a3e'][i % 2])).join('') + ro(x - r * .15, y - r * .2, r * .45, '#55a55c'), toit = (x, y, w, h, c) => rr(x + 7, y + 10, w, h, 3, '#000', '', 0, 'opacity=".2"') + rr(x, y, w, h, 3, c, ENC, 3.5) + li(x, y + h / 2, x + w, y + h / 2, ENC, 3) + rr(x + w * .7, y + h * .16, 18, 18, 2, '#8a8f9a', ENC, 2.5);
        s += toit(60, 190, 180, 120, '#c4553b') + toit(820, 210, 160, 130, '#7a69b8') + toit(810, 1060, 180, 120, '#d99a3b') + toit(56, 1070, 170, 126, '#4f8fb0') + [[120, 400, 44], [236, 430, 34], [262, 160, 30], [800, 420, 42], [930, 410, 36], [784, 160, 28], [90, 1010, 30], [262, 1050, 36], [780, 1220, 40], [960, 1010, 34], [250, 1240, 30]].map(q => arbre(...q)).join('');
        s += rouge([...'AUTO'].map((L, i) => ro(374 + i * 101, 150, 20, '#fff', ROUGE, 4) + t(374 + i * 101, 150, L, 25, ROUGE, 800)).join('') + [...'ROUTE'].map((L, i) => ro(1020, 556 + i * 87, 20, '#fff', ROUGE, 4) + t(1020, 556 + i * 87, L, 25, ROUGE, 800)).join(''));
        return s + phrase(this) + serrure(this, { cote: 76, gap: 14, hm: 50, marque: (i, x, y) => g(x, y + 1, i < 4 ? auto(0, 0, 90, '#2f6fd0', false) : auto(0, 0, 90, '#e4572e', true), .37) , bande: '#e9edf3' });
    },
    verifier() { return VOITURES.map(v => v[0]).join(''); },
    voir: ['Les grandes barres blanches sont des lettres très étirées, comme sur les vraies routes : le conducteur les voit de biais, presque à plat.', 'Il faut regarder la feuille à ras, depuis la voiture bleue (le bas de la page), puis depuis le camion (le bord gauche). Fermer un œil aide.', 'Sous le cadenas : quatre lettres pour la voiture, cinq pour le camion.'],
    solution: 'La voiture lit AUTO, le camion lit ROUTE : AUTOROUTE.',
    pouces: ['Qui lit ce qui est peint sur une route, et d\'où ?', 'Mets la feuille à plat à hauteur de tes yeux, et regarde depuis la voiture.', 'Tourne la feuille d\'un quart de tour et recommence depuis le camion.']
};
export default [M15, M16, M17, M18];

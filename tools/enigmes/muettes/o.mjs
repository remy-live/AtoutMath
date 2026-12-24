import { ENC, ciel, degrade, g, halo, ico, li, n1, nuage, ov, p, papierPeint, parquet, phrase, poly, rangee, ro, rogne, rouge, rr, serrure, soleil, suite, t, ROUGE } from '../outils.mjs';

// ─── M39. LES VASES — la hauteur de l'eau en fonction du temps ───────────────
const PROFIL = { cylindre: () => .62, etroit: () => .4, large: () => .92, evase: h => .16 + .8 * h, cone: h => .96 - .8 * h, boule: h => .2 + .74 * Math.sqrt(Math.max(0, 1 - (2 * h - 1) ** 2)), sablier: h => .26 + .68 * Math.abs(2 * h - 1), bouteille: h => (h < .5 ? .92 : .34), pied: h => (h < .5 ? .34 : .92) };
const VASES = [['boule', 6], ['bouteille', 1], ['sablier', 5], ['evase', 4], ['cone', 3], ['etroit', 2]], MURS = [['S', 'pied'], ['E', 'evase'], ['V', 'cone'], ['O', 'large'], ['N', 'bouteille'], ['U', 'boule'], ['I', 'etroit'], ['L', 'cylindre2'], ['A', 'sablier']];
PROFIL.cylindre2 = h => (h < .34 ? .3 : h < .67 ? .9 : .3);
const courbe = (k, N = 80) => { const P = [[0, 0]]; let v = 0; for (let i = 0; i < N; i++) { v += PROFIL[k]((i + .5) / N) ** 2 / N; P.push([v, (i + 1) / N]); } return P; };
const vase = (k, x, y, w, h, eau = 0) => { const R = (q) => PROFIL[k](q) * w / 2, N = 40, G = [], D = []; for (let i = 0; i <= N; i++) { const q = i / N, e = k === 'bouteille' || k === 'pied' ? 1e-6 : 0; G.push([x - R(q), y - q * h]); D.push([x + R(q), y - q * h]); if (e && i === N / 2 - 1) { G.push([x - R(.499), y - .5 * h]); D.push([x + R(.499), y - .5 * h]); } } const eauP = eau ? [...G.filter(q => q[1] >= y - eau * h), ...D.filter(q => q[1] >= y - eau * h).reverse()] : null; const o = (P) => 'M' + P.map(q => q.map(n1).join(' ')).join('L'); return p(o(G) + 'L' + [...D].reverse().map(q => q.map(n1).join(' ')).join('L') + 'Z', '#eaf6fb', '', 0, 'fill-opacity=".85"') + (eauP ? poly(eauP, '#5fb0e0', '') : '') + p(o([...G].reverse()) + 'L' + D.map(q => q.map(n1).join(' ')).join('L'), 'none', ENC, 6) + li(x - R(1) - 7, y - h, x - R(1), y - h, ENC, 6) + li(x + R(1), y - h, x + R(1) + 7, y - h, ENC, 6); };
const graphe = (k, x, y, w, h, c = '#2f6fd0') => { const ech = w / .98; return rr(x - 14, y - h - 16, w + 32, h + 34, 8, '#fffdf6', ENC, 3.5) + suite(4, i => li(x, y - (i + 1) * h / 4.4, x + w, y - (i + 1) * h / 4.4, '#dbe3ee', 2) + li(x + (i + 1) * w / 4.4, y, x + (i + 1) * w / 4.4, y - h, '#dbe3ee', 2)).join('') + p('M' + courbe(k).map(([a, b]) => `${n1(x + a * ech)} ${n1(y - b * h * .9)}`).join('L'), 'none', c, 7) + p(`M${x} ${y - h - 4}V${y}H${x + w + 6}`, 'none', ENC, 4.5) + poly([[x - 7, y - h + 2], [x + 7, y - h + 2], [x, y - h - 11]], ENC, '') + poly([[x + w, y - 7], [x + w, y + 7], [x + w + 13, y]], ENC, ''); };
const M39 = {
    n: 39, nom: 'Les vases', niveau: 3, dur: 4, maths: ['lire un graphique', 'vitesse de remplissage'], teinte: '#276a8f', reponse: 'NIVEAU',
    phrase: 'Six vases sous le même robinet : l\'eau y monte, mais pas toujours du même pas.',
    dessin() {
        let s = rr(0, 0, 1050, 1485, 0, '#f3ecdd') + suite(8, j => suite(11, i => rr(i * 100 - (j % 2) * 50, j * 100, 97, 97, 4, '#f8f3e8', '#e6dcc6', 2)).join('')).join('');
        // l'exemple : un verre droit, l'eau à trois instants, et sa courbe
        s += rr(170, 132, 710, 300, 16, '#fffaf0', ENC, 4) + p('M172 150H296Q330 150 330 176V182H300V180Q300 178 292 178H172Z', '#c9d3dc', ENC, 4) + ro(252, 146, 13, '#d9382c', ENC, 4) + li(315, 192, 315, 300, '#5fb0e0', 9, 'stroke-dasharray="12 7"') + vase('cylindre', 315, 412, 138, 226, .5) + graphe('cylindre', 582, 412, 196, 251) + li(364, 299, 616, 299, '#d9382c', 6, 'stroke-dasharray="4 14"') + ro(620.4, 299, 11, '#d9382c', ENC, 3.5) + ico('stopwatch', 826, 400, 46);
        // l'étagère : six vases, et leurs fleurs
        s += rr(24, 692, 1002, 18, 4, '#8a5a2b', ENC, 4) + VASES.map(([k], i) => { const x = 104 + i * 168.5; return vase(k, x, 690, 138, 226) + rr(x - 72, 716, 144, 42, 21, '#fffdf6', ENC, 3) + rangee(VASES[i][1], x, 737, 22, (a, b) => ico('sunflower', a, b, 25)) + rouge(ro(x + 58, 456, 23, '#fff', ROUGE, 4) + t(x + 58, 457, MURS.find(q => q[1] === k)[0], 29, ROUGE, 800)); }).join('');
        // neuf courbes au mur, sur la même graduation
        s += MURS.map(([L, k], i) => { const r = i < 5 ? 0 : 1, x = r ? 78 + (i - 5) * 206 + 104 : 46 + i * 205, y = 962 + r * 214; return graphe(k, x, y, 140, 164) + ro(x + 124, y - 14, 25, '#fffdf6', ENC, 3.5) + t(x + 124, y - 13, L, 32, ENC, 800); }).join('');
        return s + phrase(this) + serrure(this, { cote: 84, hm: 34, marque: (i, x, y) => (i < 4 ? rangee(i + 1, x, y - 1, 20, (a, b) => ico('sunflower', a, b, 22)) : rangee(i + 1, x, y - 1, 15.5, (a, b) => ico('sunflower', a, b, 18))), bande: '#fffdf6' });
    },
    verifier() { // deux courbes se ressemblent si elles passent aux mêmes hauteurs aux mêmes instants
        const ecart = (a, b) => { const A = courbe(a), B = courbe(b), T = (P, v) => { for (let i = 1; i < P.length; i++) if (P[i][0] >= v) return P[i][1]; return 1; }; let m = 0; for (let v = 0; v <= .95; v += .05) m = Math.max(m, Math.abs(T(A, v) - T(B, v))); return m; }; MURS.forEach(([, a], i) => MURS.forEach(([, b], j) => { if (j > i && ecart(a, b) < .11) throw Error('courbes trop proches : ' + a + ' ' + b); })); return [...VASES].sort((a, b) => a[1] - b[1]).map(([k]) => MURS.map(([L, q]) => [ecart(k, q), L]).sort((a, b) => a[0] - b[0])[0][1]).join(''); },
    voir: ['L\'exemple : dans un verre droit, l\'eau monte toujours à la même vitesse, et la courbe est une droite. En bas le temps ; en montant la hauteur de l\'eau, reportée depuis le verre en pointillés rouges.', 'Là où le vase est étroit, l\'eau monte vite : la courbe est raide. Là où il est large, elle est presque plate.', 'Toutes les courbes ont la même échelle, celle de l\'exemple aussi. Trois ne servent pas. Les fleurs donnent l\'ordre.'],
    solution: 'Dans l\'ordre des fleurs : la bouteille (lent puis rapide) N, le tube (droite raide) I, le cône (lent puis de plus en plus rapide) V, l\'évasé (rapide puis lent) E, le sablier (lent, rapide, lent) A, la boule (rapide, lent, rapide) U.',
    pouces: ['Regarde l\'exemple : que se passe-t-il si le verre est deux fois plus étroit ?', 'Dans la boule, l\'eau monte-t-elle vite au début ? Au milieu ? À la fin ?', 'Un angle dans la courbe, c\'est un vase qui change de largeur d\'un coup.']
};

// ─── M40. LE MAÇON DE SAMOS — sans équerre : les carrés des côtés ────────────
const PIERRES = [['T', 6, 8, 10, 1], ['A', 8, 9, 12, 2], ['M', 9, 12, 15, 3], ['P', 10, 10, 14, 4], ['M', 4, 6, 7, 3], ['L', 7, 24, 25, 5], ['R', 5, 6, 8, 1], ['E', 20, 21, 29, 6], ['P', 8, 15, 17, 4], ['E', 7, 9, 11, 5], ['E', 5, 12, 13, 2], ['S', 9, 13, 16, 6]];
const M40 = {
    n: 40, nom: 'Le maçon de Samos', niveau: 4, dur: 4, maths: ['réciproque de Pythagore', 'carrés'], teinte: '#9a4f1f', reponse: 'TEMPLE',
    phrase: 'Le maçon de Samos a perdu son équerre : pour bâtir droit, il compte ses carreaux.',
    dessin() {
        let s = ciel([[0, '#9fd3ee'], [.4, '#e6f4f4'], [1, '#e6d3ac']]) + soleil(944, 214, 44) + nuage(150, 190, .8) + rr(0, 470, 1050, 1015, 0, '#e6d3ac') + p('M0 480Q300 440 620 470T1050 452V500H0Z', '#5fb0cf', '');
        // le carrelage : un triangle droit et un carré sur chaque côté
        const u = 30, X = 470, Y = 408, A = [X, Y], B = [X + 4 * u, Y], C = [X, Y - 3 * u], car = (o, v, n, c) => { const [dx, dy] = v, q = (i, j) => [o[0] + dx * i - dy * j, o[1] + dy * i + dx * j]; return suite(n, i => suite(n, j => poly([q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1)], (i + j) % 2 ? c[0] : c[1], ENC, 2.4)).join('')).join(''); };
        s += rr(276, 132, 498, 432, 14, '#fffaf0', ENC, 4) + car(A, [u, 0], 4, ['#f4c430', '#fbe08a']) + car(C, [0, u], 3, ['#6b9df0', '#b9d0f8']) + car(B, [-4 * u / 5, -3 * u / 5], 5, ['#e58a6a', '#f7c4b2']) + poly([A, B, C], '#fff', ENC, 6) + p(`M${X} ${Y - 20}H${X + 20}V${Y}`, 'none', ENC, 4.5);
        // douze pierres : un croquis, trois longueurs, une lettre, un rang
        s += PIERRES.map(([L, a, b, c, n], i) => { const x = 40 + (i % 4) * 246, y = 584 + Math.floor(i / 4) * 236, P = [[x + 34, y + 142], [x + 216, y + 160], [x + 74, y + 24]]; return p(`M${x + 6} ${y}h222l6 214h-232Z`, ['#d9cbb0', '#d0c0a2', '#ddd0b8'][i % 3], '#7a6a54', 5) + poly(P, '#fffaf0', ENC, 4.5) + t(x + 107, y + 112, L, 48, ENC, 800) + t(x + (a > 9 ? 27 : 33), y + 78, a, 27, '#9a4f1f', 800) + t(x + 118, y + 172, b, 28, '#9a4f1f', 800) + t(x + 168, y + 76, c, 28, '#9a4f1f', 800) + rangee(n, x + 117, y + 197, 24, (q, w) => ro(q, w, 7.5, '#5b4a3a')) + rouge(a * a + b * b === c * c ? rr(x - 2, y - 6, 238, 226, 10, 'none', ROUGE, 7) : ''); }).join('');
        s += ico('hammer', 176, 420, 92) + ico('classical-building', 902, 420, 0) + rr(806, 300, 14, 0, 0, '#fff');
        return s + phrase(this) + serrure(this, { cote: 84, hm: 32, marque: (i, x, y) => rangee(i + 1, x, y - 1, 15.5, (a, b) => ro(a, b, 5.6, '#5b4a3a')), bande: '#fffaf0', y: 1312 });
    },
    verifier() { const droit = PIERRES.filter(([, a, b, c]) => a * a + b * b === c * c), R = droit.map(q => q[4]).sort().join(''); if (R !== '123456') throw Error('rangs ' + R); if (PIERRES.some(([, a, b, c]) => c <= Math.max(a, b) || c >= a + b)) throw Error('triangle impossible'); return droit.sort((a, b) => a[4] - b[4]).map(q => q[0]).join(''); },
    voir: ['Le carrelage montre un triangle qui a un angle droit : 9 carreaux et 16 carreaux font les 25 carreaux du grand côté.', 'Chaque pierre porte un croquis, pas un vrai dessin : seules les longueurs comptent. On vérifie si les deux petits carrés font le grand.', 'Pour chaque rang, il y a deux pierres : une droite, et une fausse qui en est souvent tout près. 8, 9, 12 : 145 au lieu de 144 ! En choisissant au hasard, on peut aussi lire RAMPES ou TEMPES.'],
    solution: 'Les pierres droites : 6-8-10 T, 5-12-13 E, 9-12-15 M, 8-15-17 P, 7-24-25 L, 20-21-29 E. On bâtit un TEMPLE.',
    pouces: ['Compte les carreaux des trois carrés du carrelage.', '9 + 16 = 25 : que vaut 3 × 3 + 4 × 4 ? Et 5 × 5 ?', 'Pierre T : 6 × 6 + 8 × 8 = 100, et 10 × 10 = 100. Elle est droite.']
};

// ─── M41. LA VITRINE AUX PAPILLONS — tous pareils, ou tous différents ────────
// un papillon : forme des ailes, nombre de points, remplissage — trois valeurs chacun
const troisieme = (a, b) => a.map((v, i) => (6 - v - b[i]) % 3), COMPLETS = [[[0, 0, 0], [0, 1, 1], [0, 2, 2]], [[0, 2, 1], [1, 2, 1], [2, 2, 1]], [[1, 0, 2], [2, 1, 0], [0, 2, 1]]];
const PAIRES = [[[0, 0, 1], [1, 0, 1]], [[1, 0, 0], [1, 2, 1]], [[2, 1, 0], [2, 0, 1]], [[0, 1, 0], [0, 2, 1]], [[2, 2, 2], [0, 2, 0]], [[0, 1, 2], [2, 0, 1]], [[0, 0, 2], [0, 2, 2]]], PLATEAU41 = (() => { const S = PAIRES.map(([a, b], i) => ['EPINGLE'[i], troisieme(a, b)]), F = [['O', [2, 1, 1]], ['A', [1, 0, 2]], ['S', [0, 2, 1]]]; const T = [S[3], F[0], S[0], S[5], S[2], F[1], S[6], S[1], F[2], S[4]]; return T; })();
const papillon = ([f, n, r], x, y, z) => { const c = '#1f6f6b', id = `r${f}${n}${r}`, motif = r === 0 ? '#fff' : r === 2 ? c : null, AH = ['M4 -4C10 -44 52 -52 54 -26C56 -4 24 2 4 2Z', 'M4 -4L22 -46L62 -44L46 -10L4 2Z', 'M4 -4Q8 -40 26 -44Q38 -46 38 -34Q58 -40 58 -22Q56 -2 4 2Z'][f], AB = ['M4 2C28 4 46 14 40 32C34 46 12 36 4 10Z', 'M4 2L44 10L36 44L18 34L4 10Z', 'M4 2Q34 2 40 14Q42 24 32 24Q36 42 22 40Q8 34 4 10Z'][f]; const aile = (d) => (motif ? p(d, motif, ENC, 3.4) : p(d, '#fff', '') + rogne(d, suite(12, i => li(-10 + i * 8, -60, -40 + i * 8, 60, c, 3.4)).join('')) + p(d, 'none', ENC, 3.4)); const pts = [[[31, -25]], [[23, -25], [41, -26]], [[18, -16], [27, -31], [45, -23]]][n].map(([a, b]) => ro(a, b, 6, r === 2 ? '#fff' : ENC, r === 2 ? ENC : '#fff', 2.4)).join(''); const cote = aile(AB) + aile(AH) + pts; return g(x, y, cote + `<g transform="scale(-1 1)">${cote}</g>` + ov(0, 2, 5.5, 26, '#3a2f26', ENC, 2) + p('M-2 -22Q-8 -40 -18 -44M2 -22Q8 -40 18 -44', 'none', ENC, 2.8), z); };
const M41 = {
    n: 41, nom: 'La vitrine aux papillons', niveau: 5, dur: 4, maths: ['logique', 'trouver une règle sur des exemples'], teinte: '#1f5f5b', reponse: 'EPINGLE',
    phrase: 'Chez le collectionneur, les papillons vont toujours par trois, et jamais n\'importe comment.',
    dessin() {
        let s = papierPeint('#e9e2d2', '#e2d9c5', 1485, 80);
        const cadre = (x, y, w, h, L, c = '#8a5a2b') => rr(x + 5, y + 7, w, h, 8, '#000', '', 0, 'opacity=".2"') + rr(x, y, w, h, 8, c, ENC, 4) + rr(x + 10, y + 10, w - 20, h - 20, 4, '#fffaf0', ENC, 2.5) + L;
        // trois trios complets
        s += COMPLETS.map((T, i) => cadre(24 + i * 338, 136, 326, 150, T.map((q, k) => papillon(q, 24 + i * 338 + 63 + k * 100, 212, .78)).join(''), '#c98d22')).join('');
        // sept trios où il manque le troisième
        s += PAIRES.map(([a, b], i) => { const x = i < 4 ? 40 : 556, y = 312 + (i < 4 ? i : i - 4 + .5) * 152; return cadre(x, y, 454, 138, papillon(a, x + 82, y + 71, .92) + papillon(b, x + 222, y + 71, .92) + rr(x + 296, y + 20, 138, 98, 6, '#efe6d2', '#8a7a5a', 3, 'stroke-dasharray="9 7"') + rangee(i + 1, x + 227, y + 5, 17, (q, w) => ro(q, w, 5.6, '#ffd34d', ENC, 2)) + rouge(papillon(troisieme(a, b), x + 352, y + 70, .7) + t(x + 415, y + 96, this.reponse[i], 34, ROUGE, 800))); }).join('');
        // le plateau : dix papillons à placer
        s += rr(24, 932, 1002, 344, 14, '#7a4b28', ENC, 5) + rr(42, 948, 966, 312, 8, '#a9713c', '#5b3318', 3) + PLATEAU41.map(([L, q], i) => { const x = 138 + (i % 5) * 194, y = 1014 + Math.floor(i / 5) * 152; return rr(x - 88, y - 58, 176, 140, 8, '#fffaf0', ENC, 3) + papillon(q, x, y + 1, .92) + rr(x - 19, y + 47, 38, 32, 5, '#7a4b28', ENC, 2.5) + t(x, y + 64, L, 28, '#fff', 800); }).join('');
        return s + phrase(this) + serrure(this, { cote: 84, gap: 18, hm: 32, bande: '#fffaf0', marque: (i, x, y) => rangee(i + 1, x, y - 1, 12.4, (a, b) => ro(a, b, 4.8, '#ffd34d', ENC, 1.8)) });
    },
    verifier() { const bon = (T) => [0, 1, 2].every(i => new Set(T.map(q => q[i])).size !== 2); if (!COMPLETS.every(bon)) throw Error('exemple'); if (new Set(PLATEAU41.map(q => q[1].join())).size !== 10) throw Error('deux papillons pareils'); return PAIRES.map(([a, b]) => { const ok = PLATEAU41.filter(([, q]) => bon([a, b, q])); if (ok.length !== 1) throw Error(ok.length + ' papillons possibles'); return ok[0][0]; }).join(''); },
    voir: ['Les trois cadres dorés sont complets. On regarde trois choses : la forme des ailes, le nombre de points, le remplissage (blanc, rayé, foncé).', 'La règle : pour chaque chose, les trois papillons sont tous pareils, ou tous différents. Jamais deux pareils et un autre.', 'Quand on en a deux, le troisième est forcé. Trois papillons du plateau ne servent pas. Les clous dorés, sur les cadres, donnent l\'ordre.'],
    solution: 'Dans l\'ordre des clous dorés : E, P, I, N, G, L, E. Il manquait une ÉPINGLE.',
    pouces: ['Dans le premier cadre doré, qu\'est-ce qui est pareil ? Qu\'est-ce qui change ?', 'Compare les points : un, deux, trois ; ou bien trois fois le même nombre. Jamais autrement.', 'Trouve d\'abord la forme du papillon qui manque, puis ses points, puis son remplissage.']
};

// ─── M42. LE GÂTEAU AU CHOCOLAT — le cube peint, puis découpé ────────────────
const CO = Math.cos(Math.PI / 6), cube = (x, y, u, c, n = 1, e = 3) => { const P = (a, b, z) => [x + (a - b) * u * CO, y + (a + b) * u / 2 - z * u], F = (o, i, j, col) => suite(n, a => suite(n, b => { const q = (r, w) => o.map((v, k) => v + i[k] * r + j[k] * w); return poly([P(...q(a, b)), P(...q(a + 1, b)), P(...q(a + 1, b + 1)), P(...q(a, b + 1))], col, ENC, e); }).join('')).join(''); return F([0, 0, n], [1, 0, 0], [0, 1, 0], c[0]) + F([0, n, 0], [1, 0, 0], [0, 0, 1], c[1]) + F([n, 0, 0], [0, 1, 0], [0, 0, 1], c[2]); };
const CHOC = ['#7a4526', '#6b3a1f', '#5b3018'], MIE = ['#fbe6b0', '#f2d592', '#e8c67c'], part = (k) => [k > 0 ? CHOC[0] : MIE[0], k > 1 ? CHOC[1] : MIE[1], k > 2 ? CHOC[2] : MIE[2]]; // k faces au chocolat
const compte = (n) => { const N = [0, 0, 0, 0]; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) for (let c = 0; c < n; c++) N[[a, b, c].reduce((q, v) => q + (v === 0) + (v === n - 1), 0)]++; return N; };
const M42 = {
    n: 42, nom: 'Le gâteau au chocolat', niveau: 5, dur: 4, maths: ['cube', 'dénombrer avec méthode'], teinte: '#6b3a1f', reponse: '824248',
    phrase: 'Le pâtissier trempe le gâteau dans le chocolat, puis le découpe : tout le monde n\'aura pas la même part.',
    dessin() {
        let s = rr(0, 0, 1050, 1485, 0, '#fbeee0') + suite(15, i => suite(11, j => ((i + j) % 2 ? rr(j * 96, i * 100, 96, 100, 0, '#f7e3cd') : '')).join('')).join('');
        // l'exemple : un gâteau de trois sur trois sur trois, et ses quatre assiettes
        s += rr(24, 138, 1002, 470, 18, '#fffaf0', ENC, 4) + ov(196, 508, 158, 30, '#e8eef4', ENC, 4) + cube(196, 372, 48, CHOC, 3, 3.5) + p('M372 366H432M408 342L434 366L408 390', 'none', ENC, 9) + ico('kitchen-knife', 402, 270, 104, false, 0);
        const E = compte(3), assiette = (x, y, w, L) => ov(x, y + 8, w, w * .27, '#e8eef4', ENC, 4) + ov(x, y + 4, w * .78, w * .18, '#fff', '#c3cedb', 2.5) + L; const pose = (k, n, x, y, u, par) => { let q = ''; const R = Math.ceil(n / par); for (let r = R - 1; r >= 0; r--) { const m = Math.min(par, n - r * par); q = q; for (let i = 0; i < m; i++) q += ''; } for (let r = 0; r < R; r++) { const m = Math.min(par, n - r * par); for (let i = 0; i < m; i++) q += cube(x + (i - (m - 1) / 2) * u * 2.06, y - (R - 1 - r) * u * 2.3, u, part(k), 1, 2.6); } return q; };
        s += [[3, 566, 300], [2, 846, 300], [1, 566, 524], [0, 846, 524]].map(([k, x, y]) => assiette(x, y, 128, pose(k, E[k], x, y - 24, 21, k === 2 ? 4 : k === 3 ? 4 : 3))).join('');
        // le vrai gâteau : quatre sur quatre sur quatre
        s += ov(330, 1206, 262, 46, '#e8eef4', ENC, 5) + ov(330, 1200, 220, 34, '#fff', '#c3cedb', 3) + cube(330, 1016, 62, CHOC, 4, 4) + ico('chocolate-bar', 90, 720, 110, false, -12) + ico('cook', 936, 720, 0) + ico('kitchen-knife', 556, 780, 120);
        s += [[3, 0], [2, 1], [1, 2], [0, 3]].map(([k, i]) => { const x = 690 + (i % 2) * 226, y = 860 + Math.floor(i / 2) * 250; return assiette(x, y + 60, 104, cube(x, y - 10, 38, part(k), 1, 3.5)) + rouge(ro(x + 72, y - 40, 32, '#fff', ROUGE, 4) + t(x + 72, y - 39, compte(4)[k], 32, ROUGE, 800)); }).join('');
        const GR = [3, 2, 2, 1, 1, 0];
        return s + phrase(this) + serrure(this, { cote: 84, hm: 46, bande: '#fffaf0', marque: (i, x, y) => cube(x, y, 17, part(GR[i]), 1, 2.2) });
    },
    verifier() { const E = compte(3); if ([E[3], E[2], E[1], E[0]].join() !== '8,12,6,1') throw Error('exemple'); const N = compte(4); if (N.reduce((a, b) => a + b) !== 64) throw Error('64 parts'); return [N[3], N[2], N[1], N[0]].join(''); },
    voir: ['Le petit gâteau est coupé en 27 : 8 parts ont trois faces au chocolat, 12 en ont deux, 6 en ont une, et une seule n\'en a pas du tout, celle du milieu.', 'Trois faces : les coins. Deux faces : les arêtes, sans les coins. Une face : le milieu de chaque côté du cube. Aucune : l\'intérieur, qu\'on ne voit pas.', 'Sous le cadenas, une petite part dit ce qu\'il faut compter dans le grand gâteau. Quand il y a deux cases, le nombre a deux chiffres.'],
    solution: 'Gâteau de 4 × 4 × 4, soit 64 parts : 8 coins ; 12 arêtes de 2 parts, 24 ; 6 faces de 4 parts, 24 ; et un cube de 2 × 2 × 2 à l\'intérieur, 8. Le code est 8 24 24 8.',
    pouces: ['Où étaient, dans le petit gâteau, les parts qui ont trois faces au chocolat ?', 'Un cube a toujours 8 coins et 12 arêtes. Combien de parts sur une arête, sans les coins ?', 'Vérifie : tes quatre nombres doivent faire 64.']
};
export default [M39, M40, M41, M42];

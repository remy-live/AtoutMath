import { ENC, ampoule, etoile, etoiles, g, halo, hasard, ico, li, melange, n1, ov, p, papierPeint, parquet, phrase, poly, rad, rangee, ro, rouge, rr, serrure, soleil, suite, t, ROUGE } from '../outils.mjs';

// ─── M35. LA PARTITION TROUÉE — des durées qui font toujours une ronde ───────
const D35 = { T: 16, C: 12, E: 8, S: 6, I: 4, A: 3, L: 2, N: 1 }, MESURES = [[[4, 2, 0, 4], 'S'], [[8, 0, 2, 2], 'I'], [[4, 6, 0, 4], 'L'], [[0, 2, 4, 2], 'E'], [[3, 0, 4, 8], 'N'], [[2, 0, 2], 'C'], [[6, 2, 0], 'E']]; // en seizièmes ; 0 : le trou
const notem = (v, x, y, z = 1) => { const vide1 = v >= 8, queue = v < 16, cr = { 3: 1, 2: 1, 1: 2 }[v] || 0, pt = [12, 6, 3].includes(v); return g(x, y, (v === 16 ? ov(0, 0, 16, 10.5, '#fff', ENC, 5.5) : `<g transform="rotate(-20)">${ov(0, 0, 13, 9.5, vide1 ? '#fff' : ENC, ENC, vide1 ? 5 : 1)}</g>`) + (queue ? li(11.5, -4, 11.5, -58, ENC, 4.4) : '') + suite(cr, i => p(`M11.5 ${-58 + i * 15}q3 14 14 20q7 8 1 20`, 'none', ENC, 4.6)).join('') + (pt ? ro(24, -1, 4.6, ENC) : ''), z); };
const M35 = {
    n: 35, nom: 'La partition trouée', niveau: 4, dur: 4, maths: ['fractions', 'compléter à l\'unité'], teinte: '#5a2f63', reponse: 'SILENCE',
    phrase: 'Dans la partition du vieil orgue, la souris a grignoté une note par mesure.',
    dessin() {
        let s = rr(0, 0, 1050, 1485, 0, '#e9dcc6') + suite(12, i => rr(i * 90, 0, 45, 1160, 0, '#e2d3ba')).join('') + rr(0, 1150, 1050, 335, 0, '#8a5a3a') + suite(5, i => li(0, 1160 + i * 66, 1050, 1160 + i * 66, '#74492d', 4)).join('');
        // les tuyaux de l'orgue : une note, une lettre
        s += rr(24, 420, 1002, 60, 8, '#7a4b28', ENC, 4) + Object.entries({ T: 16, C: 12, E: 8, S: 6, I: 4, A: 3, L: 2, N: 1 }).map(([L, v], i) => { const x = 88 + i * 125, h = 268 - i * 13; return rr(x - 44, 424 - h, 88, h, 40, '#d9b45a', ENC, 4) + rr(x - 44, 424 - h + 60, 88, h - 60, 0, '#d9b45a', ENC, 4) + rr(x - 41, 424 - h + 50, 82, 30, 0, '#d9b45a') + rr(x - 32, 424 - h + 20, 12, h - 40, 6, '#f2dc9a') + ro(x + 2, 424 - 118, 35, '#fffdf6', ENC, 3) + notem(v, x - 5 - (v % 3 ? 0 : 4) - (v < 4 ? 4 : 0), 424 - 98, .74) + ro(x + 2, 424 - 40, 29, '#7a4b28', ENC, 3) + t(x + 2, 424 - 39, L, 36, '#fff', 800); }).join('');
        // la leçon : huit façons de remplir la même mesure
        const X = 118, W = 814, R = [[16], [8, 8], [4, 4, 4, 4], [2, 2, 2, 2, 2, 2, 2, 2], [12, 4], [6, 2, 6, 2], [3, 1, 3, 1, 3, 1, 3, 1]]; s += rr(X - 24, 500, W + 48, 7 * 46 + 30, 12, '#fffaf0', ENC, 4) + R.map((L, j) => { const y = 515 + j * 46; let x = X, q = ''; for (const v of L) { const w = W * v / 16; q += rr(x + 1.5, y, w - 3, 43, 5, ['#f6e3b4', '#dfeaf6', '#e4f1da', '#f8dede', '#e9def4', '#dff1f0', '#fbe6cc'][j], ENC, 2) + notem(v, x + w / 2 - 6, y + 35, .56); x += w; } return q; }).join('');
        // les sept mesures : cinq lignes, des notes, un trou grignoté
        s += [0, 1].map(r => { const y = 890 + r * 146, n = r ? 3 : 4, w = 246, x0 = 33; return rr(x0 - 13, y - 26, n * w + 26, 128, 8, '#fffaf0', ENC, 3.5) + suite(5, i => li(x0, y + i * 19, x0 + n * w, y + i * 19, '#8a93a5', 2.4)).join('') + suite(n + 1, i => li(x0 + i * w, y, x0 + i * w, y + 76, ENC, i % n ? 4 : 7)).join('') + MESURES.slice(r * 4, r * 4 + n).map(([N, L], k) => N.map((v, i) => { const x = x0 + k * w + (i + .5) * w / N.length + (v ? 0 : i === 0 ? 9 : i === N.length - 1 ? -9 : 0), yy = y + [57, 47, 66, 57][i]; return v ? notem(v, x - 6, yy, .92) : p(`M${x - 24} ${y + 2}q8 -14 18 -8q12 -8 20 2q14 2 10 16q8 10 0 20q6 14 -8 20q-6 14 -20 8q-14 6 -20 -8q-12 -6 -6 -20q-8 -16 6 -30Z`, '#e2d3ba', ENC, 3) + rouge(t(x, y + 30, L, 38, ROUGE, 800)); }).join('')).join(''); }).join('');
        s += ico('mouse', 902, 1066, 116) + ico('candle', 76, 1238, 0);
        return s + phrase(this) + serrure(this, { cote: 86, gap: 18 });
    },
    verifier() { const lettre = (v) => { const L = Object.keys(D35).filter(k => D35[k] === v); if (L.length !== 1) throw Error('durée ' + v); return L[0]; }; return MESURES.map(([N]) => { if (N.filter(v => !v).length !== 1) throw Error('un trou par mesure'); return lettre(16 - N.reduce((a, b) => a + b)); }).join(''); },
    voir: ['Sous l\'orgue, chaque ligne remplit la même mesure : une ronde vaut deux blanches, quatre noires ou huit croches.', 'Un point ajoute la moitié : une noire pointée est aussi longue qu\'une noire et une croche.', 'La note mangée, c\'est ce qui manque pour faire une ronde. Les tuyaux de l\'orgue disent sa lettre.'],
    solution: 'Il manque une noire pointée (S), une noire (I), une croche (L), une blanche (E), une double croche (N), une blanche pointée (C), une blanche (E). Une partition trouée, cela fait du SILENCE.',
    pouces: ['Dans le tableau du milieu, toutes les lignes ont la même longueur. Pourquoi ?', 'Compte tout en croches : une noire en vaut deux, une blanche quatre, la mesure huit.', 'Première mesure : 2 croches, 1 croche, 2 croches. Que manque-t-il pour aller à 8 ?']
};

// ─── M36. LES POIDS DE L'APOTHICAIRE — 1, 3, 9, 27, des deux côtés ───────────
const PESEES = [['T', [3, 1], [27]], ['I', [9, 3, 1], [27]], ['S', [3], [27, 9]], ['A', [3], [9, 1]], ['N', [9, 1], [27, 3]], ['E', [1], [27, 9]]], TIROIRS = (() => { const r = hasard(361), L = suite(40, () => 'MOURLCPDGBVF'[Math.floor(r() * 12)]); PESEES.forEach(([c, a, b]) => { L[b.reduce((x, y) => x + y) - a.reduce((x, y) => x + y) - 1] = c; }); return L; })();
const poids = (v, x, y, k = 1) => { const w = { 1: 30, 3: 36, 9: 44, 27: 54 }[v] * k, h = { 1: 30, 3: 36, 9: 44, 27: 56 }[v] * k; return rr(x - w * .2, y - h - 12 * k, w * .4, 14 * k, 4, '#e8bd4f', ENC, 2.5) + poly([[x - w * .4, y - h], [x + w * .4, y - h], [x + w / 2, y], [x - w / 2, y]], '#e8bd4f', ENC, 3) + t(x, y - h * .46, v, (v > 9 ? 25 : 24) * k * (v < 3 ? .9 : 1), ENC, 800); };
const M36 = {
    n: 36, nom: 'Les poids de l\'apothicaire', niveau: 4, dur: 4, maths: ['équations', 'additions et soustractions'], teinte: '#2f6b57', reponse: 'TISANE',
    phrase: 'L\'apothicaire n\'a que quatre poids, et pourtant il sait peser tous ses sachets.',
    dessin() {
        let s = rr(0, 0, 1050, 1485, 0, '#dfe8d6') + suite(12, i => rr(i * 90, 0, 45, 1485, 0, '#d6e1cb')).join('');
        // le meuble : quarante tiroirs numérotés
        s += rr(36, 138, 978, 452, 14, '#6b4423', ENC, 5) + TIROIRS.map((L, i) => { const x = 54 + (i % 8) * 118.2, y = 154 + Math.floor(i / 8) * 84; return rr(x, y, 112, 78, 6, '#c08a55', ENC, 3) + rr(x + 6, y + 6, 100, 66, 4, 'none', '#8a5a2f', 2) + rr(x + 10, y + 13, 42, 32, 4, '#fffdf6', ENC, 2) + t(x + 31, y + 29.5, i + 1, 22, ENC, 800) + t(x + 80, y + 32, L, 34, '#fff', 800) + ro(x + 56, y + 60, 5.5, '#f2d27a', ENC, 2); }).join('');
        // les quatre poids, au milieu
        s += rr(300, 604, 450, 100, 12, '#fffaf0', ENC, 4) + [1, 3, 9, 27].map((v, i) => poids(v, 368 + i * 104, 690, 1.05)).join('');
        // six balances en équilibre
        s += PESEES.map(([L, G, D], i) => { const x = 180 + (i % 3) * 345, y = 762 + Math.floor(i / 3) * 268, B = 82, pl = (c, ch) => { const X = x + c * B; return li(X, y + 6, X - 56, y + 120, ENC, 2.5) + li(X, y + 6, X + 56, y + 120, ENC, 2.5) + p(`M${X - 66} ${y + 120}H${X + 66}Q${X + 48} ${y + 146} ${X} ${y + 146}T${X - 66} ${y + 120}Z`, '#e8bd4f', ENC, 3.5) + ch(X, y + 119); }; const sac = (X, Y) => p(`M${X - 20} ${Y}Q${X - 32} ${Y - 28} ${X - 12} ${Y - 42}L${X - 18} ${Y - 56}H${X + 18}L${X + 12} ${Y - 42}Q${X + 32} ${Y - 28} ${X + 20} ${Y}Z`, '#f3e3c3', ENC, 3.2) + li(X - 12, Y - 42, X + 12, Y - 42, '#c0392b', 5) + ico('herb', X, Y - 18, 25); const poser = (X, Y, l, avecSac) => { const e = avecSac && l.length > 2 ? .64 : .82, lg = l.map(v => ({ 1: 30, 3: 36, 9: 44, 27: 54 }[v] * e)), tot = lg.reduce((a, b) => a + b, 0) + (avecSac ? 48 : 0) + 3 * (l.length - (avecSac ? 0 : 1)); let q = X - tot / 2, o = ''; if (avecSac) { o += sac(q + 24, Y); q += 51; } l.forEach((v, k) => { o += poids(v, q + lg[k] / 2, Y, e); q += lg[k] + 3; }); return o; };
            return rr(x - 7, y - 16, 14, 206, 4, '#8a5a2b', ENC, 3.5) + rr(x - 60, y + 188, 120, 18, 8, '#8a5a2b', ENC, 3.5) + rr(x - B - 10, y - 4, 2 * B + 20, 12, 6, '#e8bd4f', ENC, 3.5) + ro(x, y + 2, 11, '#fff', ENC, 3.5) + poly([[x - 7, y - 20], [x + 7, y - 20], [x, y - 40]], '#c0392b', ENC, 2.5) + pl(-1, (X, Y) => poser(X, Y, G, true)) + pl(1, (X, Y) => poser(X, Y, D, false)) + rouge(ro(x + 130, y - 18, 24, '#fff', ROUGE, 4) + t(x + 130, y - 17, L, 30, ROUGE, 800)); }).join('');
        return s + phrase(this) + serrure(this, { cote: 84, y: 1322 });
    },
    verifier() { return PESEES.map(([, G, D]) => { if (new Set([...G, ...D]).size !== G.length + D.length) throw Error('un seul exemplaire de chaque poids'); const vus = []; for (let m = 1; m <= 40; m++) if (m + G.reduce((a, b) => a + b, 0) === D.reduce((a, b) => a + b, 0)) vus.push(m); if (vus.length !== 1) throw Error('pesée'); return TIROIRS[vus[0] - 1]; }).join(''); },
    voir: ['Les balances sont en équilibre : ce qu\'il y a à gauche pèse autant que ce qu\'il y a à droite.', 'À gauche, le sachet a de la compagnie. On retire donc les poids de gauche de ceux de droite.', 'La masse du sachet est le numéro d\'un tiroir. Avec 1, 3, 9 et 27, on peut peser tous les nombres de 1 à 40 : essayez !'],
    solution: '27 − 4 = 23, T ; 27 − 13 = 14, I ; 36 − 3 = 33, S ; 10 − 3 = 7, A ; 30 − 10 = 20, N ; 36 − 1 = 35, E. Dans les sachets, il y a de la TISANE.',
    pouces: ['La balance est droite : qu\'est-ce que cela veut dire ?', 'Première balance : le sachet, 3 et 1 pèsent ensemble 27.', 'Si tu enlèves le même poids des deux côtés, la balance reste droite.']
};

// ─── M37. LE LABORATOIRE — compter les électrons, lire le tableau ────────────
export const ELEMENTS = ['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar'], ATOMES = [6, 14, 10, 3, 8], FLAMMES = [3, 1, 5, 2, 4]; // les atomes de gauche à droite, et les flammes sous leur fiole
const placeEl = (z) => (z === 1 ? [0, 0] : z === 2 ? [7, 0] : z < 11 ? [z - 3, 1] : [z - 11, 2]);
export const atome = (z, x, y, r, c = '#e4572e') => { const N = [Math.min(z, 2), Math.min(Math.max(z - 2, 0), 8), Math.max(z - 10, 0)].filter(Boolean); return N.map((k, i) => { const R = r * (.42 + i * .29); return ro(x, y, R, 'none', '#7f8aa3', 3) + suite(k, j => { const a = rad(-90 + 360 * j / k + i * 24); return ro(x + R * Math.cos(a), y + R * Math.sin(a), Math.max(5.5, r * .07), '#2f6fd0', ENC, 2.2); }).join(''); }).join('') + ro(x, y, r * .19, c, ENC, 3); };
const flamme = (x, y, k = 1) => g(x, y, p('M0 -15Q13 -2 9 7Q6 14 0 14T-9 7Q-12 0 -4 -6Q-3 -2 0 -3Q2 -8 0 -15Z', '#f28a2e', ENC, 2.4) + p('M0 1Q5 6 3 10T-3 10Q-5 6 0 1Z', '#ffe28a', ''), k);
const M37 = {
    n: 37, nom: 'Le laboratoire', niveau: 4, dur: 4, maths: ['compter, lire un tableau', 'numéro atomique'], teinte: '#1f5f7a', reponse: 'SILICONE',
    phrase: 'Au laboratoire, cinq atomes ont perdu leur étiquette, mais pas leurs électrons.',
    dessin() {
        let s = rr(0, 0, 1050, 1485, 0, '#e6eef2') + suite(9, j => suite(11, i => rr(i * 100, j * 100, 96, 96, 3, '#eef4f7', '#d3dfe6', 2)).join('')).join('');
        // le tableau du mur
        s += rr(78, 140, 894, 344, 10, '#33415c', ENC, 5) + ELEMENTS.map((e, i) => { const [c, l] = placeEl(i + 1), x = 96 + c * 107.5, y = 156 + l * 106; return rr(x, y, 103, 100, 6, ['#f8dede', '#fff', '#e4f1da', '#fdf0cf', '#dfeaf6', '#e9def4', '#dff1f0', '#fbe6cc'][c], ENC, 3) + t(x + 20, y + 20, i + 1, 21, ENC, 800) + t(x + 51, y + 60, e, 46, ENC, 800); }).join('');
        // deux atomes encore étiquetés
        s += [[1, 344], [5, 706]].map(([z, x]) => rr(x - 118, 508, 236, 180, 14, '#fffdf6', ENC, 4) + atome(z, x - 44, 598, z === 1 ? 120 : 84) + rr(x + 40, 570, 62, 56, 8, '#fdf0cf', ENC, 3) + t(x + 71, 599, ELEMENTS[z - 1], 38, ENC, 800)).join('');
        // la paillasse et les cinq fioles
        s += rr(0, 1150, 1050, 26, 0, '#c9d3dc', ENC, 4) + rr(0, 1176, 1050, 309, 0, '#8fa3b3') + suite(4, i => rr(30 + i * 256, 1200, 222, 300, 8, '#a3b5c3', '#7f94a5', 4)).join('');
        s += ATOMES.map((z, i) => { const x = 112 + i * 206.5, y = 880, r = 96; return rr(x - 26, y - 168, 52, 84, 6, '#dff1f7', ENC, 4) + rr(x - 34, y - 180, 68, 20, 6, '#c08a55', ENC, 4) + ro(x, y, r + 5, '#f2fafd', ENC, 4.5) + rr(x - 22, y - 116, 44, 40, 0, '#f2fafd') + atome(z, x, y, r * .92) + p(`M${x - 40} ${y + 156}V${y + 98}M${x + 40} ${y + 156}V${y + 98}`, 'none', ENC, 6) + rr(x - 76, y + 110, 152, 36, 18, '#f2fafd', ENC, 3) + rangee(FLAMMES[i], x, y + 128, 28, (a, b) => flamme(a, b)) + rr(x - 60, y + 156, 120, 114, 8, '#8a5a2b', ENC, 4) + rr(x - 34, y + 184, 68, 56, 6, '#fff', '#5b6579', 3, 'stroke-dasharray="7 6"') + rouge(t(x, y + 213, ELEMENTS[z - 1], 38, ROUGE, 800)); }).join('');
        const GR = [1, 1, 2, 2, 3, 4, 5, 5];
        return s + phrase(this) + serrure(this, { cote: 80, gap: 16, bande: '#f2fafd', marque: (i, x, y) => rangee(GR[i], x, y, 17, (a, b) => flamme(a, b, .82)) });
    },
    verifier() { const L = ATOMES.map((z, i) => [FLAMMES[i], ELEMENTS[z - 1]]).sort((a, b) => a[0] - b[0]).map(q => q[1].toUpperCase()); if (L.map(e => e.length).join('') !== '22112') throw Error('groupes du cadenas'); return L.join(''); },
    voir: ['Les deux atomes étiquetés donnent la règle : un électron pour H, cinq pour B. Au mur, H porte le numéro 1 et B le numéro 5.', 'On compte donc les points bleus sur tous les cercles, puis on lit la case qui porte ce numéro.', 'Les flammes donnent l\'ordre. Sous le cadenas, deux cases ont les mêmes flammes quand le symbole a deux lettres.'],
    solution: 'Dans l\'ordre des flammes : 14 électrons, Si ; 3, Li ; 6, C ; 8, O ; 10, Ne. SILICONE.',
    pouces: ['Compte les points de l\'atome B, puis cherche B au mur.', 'Un point bleu, un électron : compte-les tous, du petit cercle au grand.', 'Le numéro de la case, c\'est le nombre d\'électrons.']
};

// ─── M38. LE PERROQUET — il dit ce qu'il voit ────────────────────────────────
const dire = (s) => s.replace(/(.)\1*/g, (m, c) => m.length + c), DITS = (() => { const L = ['1']; while (L.length < 5) L.push(dire(L.at(-1))); return L; })();
const M38 = {
    n: 38, nom: 'Le perroquet', niveau: 4, dur: 4, maths: ['trouver une règle', 'suite de Conway'], teinte: '#a62a5b', reponse: '312211',
    phrase: 'Le perroquet ne sait dire qu\'une chose : ce qu\'il voit juste au-dessus.',
    dessin() {
        let s = rr(0, 0, 1050, 1485, 0, '#2f6b4f') + suite(40, i => g((i * 277) % 1050, 120 + (i * 193) % 1300, p('M0 0Q60 -70 150 -60Q90 10 0 0Z', ['#3a7d5c', '#286046', '#43896a'][i % 3], ''), 1, (i * 67) % 360)).join('');
        // l'exemple : trois bananes et une noix de coco, dites par le perroquet
        const fruit = (k, x, y, z) => ico(k ? 'coconut' : 'banana', x, y, z); s += rr(40, 146, 462, 118, 18, '#fffaf0', ENC, 4) + [0, 0, 0, 1].map((k, i) => fruit(k, 104 + i * 110, 205, 84)).join('') + p('M590 172H996Q1014 172 1014 190V282Q1014 300 996 300H650L596 336L612 300H590Q572 300 572 282V190Q572 172 590 172Z', '#fffaf0', ENC, 4) + t(632, 238, 3, 64, ENC, 800) + fruit(0, 712, 236, 84) + li(784, 196, 784, 276, '#c9bfa6', 4) + t(842, 238, 1, 64, ENC, 800) + fruit(1, 922, 236, 84) + ico('parrot', 540, 372, 190, true);
        // le tronc et ses planches
        s += p('M420 460Q450 900 396 1320H654Q600 900 630 460Z', '#6b4423', ENC, 6) + suite(6, i => p(`M${440 + (i % 2) * 90} ${540 + i * 120}q18 24 0 52`, 'none', '#54351a', 6)).join('') + [...DITS.slice(0, 4), null, null].map((d, j) => { const y = 522 + j * 126, w = Math.max(d ? d.length : 6, 2) * 92 + 60; return rr(525 - w / 2 + 4, y - 46, w, 100, 12, '#000', '', 0, 'opacity=".25"') + rr(525 - w / 2, y - 52, w, 100, 12, j === 5 ? this.teinte : '#d9a05a', ENC, 5) + (j === 5 ? ico('key', 525 + w / 2 + 44, y, 78) : '') + ro(525 - w / 2 + 16, y - 2, 6, '#5b6579', ENC, 2) + ro(525 + w / 2 - 16, y - 2, 6, '#5b6579', ENC, 2) + (d ? [...d].map((c, i) => t(525 + (i - (d.length - 1) / 2) * 88, y, c, 72, '#3a2310', 800)).join('') : suite(6, i => rr(525 + (i - 2.5) * 88 - 36, y - 38, 72, 74, 8, '#fff6da', '#8a5a2b', 3, 'stroke-dasharray="9 7"') + rouge(t(525 + (i - 2.5) * 88, y, (j === 4 ? DITS[4] : this.reponse)[i], 58, ROUGE, 800))).join('')); }).join('');
        s += ico('hibiscus', 120, 640, 120) + ico('hibiscus', 946, 1010, 104) + ico('lizard', 930, 700, 110) + ico('butterfly', 130, 1010, 92, false, 20) + ico('sloth', 140, 420, 0);
        return s + phrase(this) + serrure(this, { cote: 88 });
    },
    verifier() { if (DITS.join() !== '1,11,21,1211,111221') throw Error('suite'); return dire(DITS.at(-1)); },
    voir: ['L\'exemple : devant trois bananes et une noix de coco, le perroquet dit « 3 bananes, 1 noix de coco ».', 'Chaque planche décrit celle du dessus. Sous « 1 », on lit « 11 » : un 1. Sous « 11 », on lit « 21 » : deux 1. Sous « 21 » : un 2, un 1.', 'On regroupe les chiffres pareils qui se suivent, on les compte, et on écrit : combien, puis quoi.'],
    solution: 'Sous 1211 : un 1, un 2, deux 1, donc 111221. Sous 111221 : trois 1, deux 2, un 1. La dernière planche a la couleur du cadenas, et la clé à côté : 312211.',
    pouces: ['Que dit le perroquet devant les fruits ? D\'abord combien, puis quoi.', 'Lis « 21 » à voix haute, chiffre par chiffre, en disant combien il y en a.', 'Sous 1211, on écrit : un 1, un 2, deux 1. Il reste une planche.']
};
export default [M35, M36, M37, M38];

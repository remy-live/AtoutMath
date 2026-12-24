import { ABC, ENC, cable, ciel, colline, degrade, etat, etoile, etoiles, fil, fleche, flocons, frac, g, halo, hasard, ico, li, lune, maison, melange, n1, nb, nuage, ov, p, papierPeint, parquet, phrase, pince, poli, poly, rad, rangee, ro, rogne, rouge, rr, sapin, secteur, serrure, signe, soleil, suite, t, ROUGE } from '../outils.mjs';

// ─── M8. LES CORDES DES INCAS — la numération de position, en nœuds ─────────
export const PIERRES8 = [['A', 231], ['O', 40], ['T', 103], ['N', 104], ['C', 213], ['E', 4], ['L', 140], ['D', 31], ['S', 13], ['R', 130], ['I', 14], ['U', 312]], COND = 'CONDOR', val8 = (L) => PIERRES8.find(q => q[0] === L)[1];
const chiffres = (n) => [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10];
/** Une corde : trois étages de nœuds, à la même hauteur pour toutes ; le bas compte les unités. */
export const corde = (n, x, y, H, c, k = 1, etages = 3) => { const C = chiffres(n).slice(3 - etages), h = H / etages; return p(`M${x} ${y}q5 ${n1(H / 3)} -2 ${n1(H / 2)}t2 ${n1(H / 2 + 14)}`, 'none', ENC, 9 * k) + p(`M${x} ${y}q5 ${n1(H / 3)} -2 ${n1(H / 2)}t2 ${n1(H / 2 + 14)}`, 'none', c, 5.5 * k) + suite(3, i => li(x - 6 + i * 6, y + H + 12, x - 10 + i * 10, y + H + 28, c, 3)).join('') + C.map((v, j) => suite(v, i => { const Y = y + h * (j + .5) + (i - (v - 1) / 2) * 19 * k + 6; return ov(x, Y, 13 * k, 8.5 * k, c, ENC, 2.4) + li(x - 7 * k, Y - 3 * k, x + 7 * k, Y + 3 * k, ENC, 2); }).join('')).join(''); };
const M8 = {
    n: 8, nom: 'Les cordes des Incas', niveau: 6, dur: 2, maths: ['numération de position', 'le rôle du zéro'], teinte: '#8a4b12', reponse: COND,
    phrase: 'Les Incas n\'écrivaient pas leurs nombres : ils les nouaient.',
    dessin() {
        let s = ciel([[0, '#7cc3ea'], [.35, '#d3edf8'], [.5, '#e8f3e0'], [1, '#c9b48a']]) + soleil(930, 190, 40) + nuage(150, 176, .7);
        s += poly([[0, 430], [120, 200], [220, 320], [340, 150], [520, 400], [640, 230], [780, 400], [900, 260], [1050, 420], [1050, 560], [0, 560]], '#8aa27e', '#5d7355', 3) + poly([[120, 200], [160, 262], [128, 274], [92, 254]], '#fff') + poly([[340, 150], [392, 222], [350, 236], [318, 216], [300, 206]], '#fff') + colline(440, 14, '#7fae5a', 3, 5, 620) + suite(4, i => rr(690 + i * 26, 396 - i * 16, 230 - i * 52, 18, 0, '#b9a37c', ENC, 2)).join('');
        // trois exemples : on compte, et une corde dit la même chose
        const ex = [[134, 3], [395, 12], [656, 20], [916, 100]]; s += ex.map(([x, n], i) => rr(x - 126, 366, 252, 186, 14, '#f2e2bd', '#8a4b12', 3.5) + suite(3, j => rr(x + 54, 388 + j * 49, 66, 47, 5, ['#e0bf7e', '#fff4d6', '#e0bf7e'][j])).join('') + li(x + 58, 382, x + 116, 382, '#8a5a2b', 9) + corde(n, x + 87, 384, 146, ['#c9302c', '#2f7d4a', '#2f6fd0', '#7a3f8f'][i], .82) + (i === 0 ? suite(3, j => ico('llama', x - 90 + (j % 2) * 74 + (j === 2 ? 37 : 0), j === 2 ? 496 : 422, 76)).join('') : i === 1 ? suite(12, j => ico('ear-of-corn', x - 96 + (j % 3) * 50, 394 + Math.floor(j / 3) * 43, 42)).join('') : i === 2 ? suite(20, j => ico('potato', x - 98 + (j % 4) * 38, 390 + Math.floor(j / 4) * 34, 34)).join('') : suite(100, j => ov(x - 106 + (j % 10) * 16.4, 386 + Math.floor(j / 10) * 16.4, 6, 4.6, '#8f1d3f', ENC, 1.3)).join(''))).join('');
        // le grand quipu
        const co = ['#c9302c', '#2f7d4a', '#2f6fd0', '#b9801c', '#7a3f8f', '#0f8a8a']; s += rr(0, 560, 1050, 380, 0, '#c9a56a') + suite(4, j => suite(10, i => rr(i * 116 - (j % 2 ? 58 : 0), 562 + j * 94, 112, 90, 8, ['#cfae76', '#c39c5e', '#d6b783'][(i * 5 + j) % 3])).join('')).join('');
        s += suite(3, j => rr(60, 614 + j * 98, 930, 96, 6, ['#e0bf7e', '#fff4d6', '#e0bf7e'][j], '#b98a4a', 2)).join('') + rr(40, 588, 970, 22, 10, '#7a4b22', ENC, 3) + ro(40, 599, 17, '#e8bd4f', ENC, 3) + ro(1010, 599, 17, '#e8bd4f', ENC, 3) + [...COND].map((L, i) => corde(val8(L), 140 + i * 154, 610, 294, co[i], 1.12)).join('');
        // le mur du temple : douze pierres
        s += rr(0, 948, 1050, 340, 0, '#7d6a4c') + PIERRES8.map(([L, v], i) => { const x = 28 + (i % 4) * 250, y = 962 + Math.floor(i / 4) * 107; return rr(x, y, 244, 101, 16, ['#cdb98f', '#c2ab7c', '#d8c7a1'][(i * 5) % 3], ENC, 3) + rr(x + 10, y + 8, 224, 85, 12, 'none', '#fff', 2, 'opacity=".35"') + t(x + 86, y + 52, v, 44, ENC, 800) + ro(x + 190, y + 50, 30, '#8a4b12', ENC, 2.5) + t(x + 190, y + 51, L, 36, '#fff', 800); }).join('');
        s += rr(0, 1288, 1050, 197, 0, '#5b4a30');
        s += [[470, 250, 1], [560, 214, .7]].map(([x, y, k]) => g(x, y, p('M-26 0Q-14 -14 0 0Q14 -14 26 0', 'none', '#2b2b33', 4.5), k)).join('');
        s += rouge([...COND].map((L, i) => rr(140 + i * 154 + 20, 640, 66, 64, 8, '#fff', ROUGE, 3) + t(140 + i * 154 + 53, 658, val8(L), 24, ROUGE, 800) + t(140 + i * 154 + 53, 687, L, 26, ROUGE, 800)).join(''));
        return s + phrase(this) + serrure(this, { cote: 88, marque: (i, x, y) => p(`M${x - 26} ${y}q26 8 52 0`, 'none', ENC, 9) + p(`M${x - 26} ${y}q26 8 52 0`, 'none', co[i], 5.5) });
    },
    verifier() { return [...COND].map(L => { const C = chiffres(val8(L)), n = C[0] * 100 + C[1] * 10 + C[2], q = PIERRES8.filter(z => z[1] === n); if (q.length !== 1) throw Error('pierre'); return q[0][0]; }).join(''); },
    voir: ['Quatre panneaux montrent des lamas, du maïs, des pommes de terre, des haricots… et une corde. En comptant, on comprend : l\'étage du bas compte les unités, celui du milieu les dizaines, celui du haut les centaines.', 'La corde des 20 pommes de terre n\'a aucun nœud en bas : un étage vide veut dire zéro.', 'Le grand quipu se lit de la même façon. Le mur du temple donne une lettre par nombre.'],
    solution: '213 C, 40 O, 104 N, 31 D, 40 O, 130 R : le condor, l\'oiseau qui plane tout là-haut.',
    pouces: ['Compte les lamas, puis les nœuds de la corde d\'à côté. Même chose avec le maïs.', 'Pourquoi la corde des pommes de terre n\'a-t-elle rien en bas ?', 'Combien de haricots ? Et combien de nœuds, à quel étage ?']
};

// ─── M9. LE MOBILE ──────────────────────────────────────────────────────────
const VAL9 = { soleil: 6, lune: 8, etoile: 4, nuage: 2, coeur: 5 }, TOTAL9 = 48;
const MOB = [[['soleil', 'etoile', 'nuage'], [['nuage', 'nuage', 'nuage'], ['etoile', 'nuage']]], [['lune', 'etoile'], ['coeur', 'nuage', 'coeur']]];
const jouet = (n, x, y, r = 30) => ({ soleil: () => suite(8, i => poly([[x + (r + 12) * Math.cos(i * Math.PI / 4), y + (r + 12) * Math.sin(i * Math.PI / 4)], [x + r * .95 * Math.cos(i * Math.PI / 4 + .28), y + r * .95 * Math.sin(i * Math.PI / 4 + .28)], [x + r * .95 * Math.cos(i * Math.PI / 4 - .28), y + r * .95 * Math.sin(i * Math.PI / 4 - .28)]], '#f28a2e', ENC, 2)).join('') + ro(x, y, r * .86, '#ffd34d', ENC, 2.8), lune: () => p(`M${n1(x + r * .3)} ${n1(y - r)}A${r} ${r} 0 1 0 ${n1(x + r)} ${n1(y + r * .42)}A${n1(r * .82)} ${n1(r * .82)} 0 0 1 ${n1(x + r * .3)} ${n1(y - r)}Z`, '#cfe0ff', ENC, 2.8), etoile: () => p(etoile(x, y + 2, r * 1.12, r * .5), '#ff8fa3', ENC, 2.8), nuage: () => p(`M${n1(x - r * 1.05)} ${n1(y + r * .55)}a${n1(r * .5)} ${n1(r * .5)} 0 0 1 ${n1(r * .1)} ${n1(-r * .98)}a${n1(r * .72)} ${n1(r * .72)} 0 0 1 ${n1(r * 1.3)} ${n1(-r * .16)}a${n1(r * .55)} ${n1(r * .55)} 0 0 1 ${n1(r * .62)} ${n1(r * 1.14)}Z`, '#ffffff', ENC, 2.8), coeur: () => p(`M${x} ${n1(y + r * .95)}C${n1(x - r * 2)} ${n1(y - r * .3)} ${n1(x - r * .8)} ${n1(y - r * 1.5)} ${x} ${n1(y - r * .35)}C${n1(x + r * .8)} ${n1(y - r * 1.5)} ${n1(x + r * 2)} ${n1(y - r * .3)} ${x} ${n1(y + r * .95)}Z`, '#e4483a', ENC, 2.8) })[n]();
const ORDRE9 = ['lune', 'nuage', 'soleil', 'etoile', 'coeur'];
const M9 = {
    n: 9, nom: 'Le mobile du bébé', niveau: 4, dur: 3, maths: ['équations', 'partager une masse en deux'], teinte: '#2f5f8f', reponse: ORDRE9.map(q => VAL9[q]).join(''),
    phrase: 'Dans la chambre du bébé, rien ne penche : chaque barre du mobile est en parfait équilibre.',
    dessin() {
        let s = papierPeint('#e6eefb', '#dbe6f8', 1130, 70) + suite(40, i => p(etoile((i * 137) % 1050, 140 + (i * 211) % 960, 8, 3.4), '#c4d6f2', '')).join('') + rr(0, 1110, 1050, 375, 0, '#d9b98a') + rr(0, 1098, 1050, 18, 0, '#fff', '#b7c4d9', 2);
        // le peson accroché au plafond : la seule mesure de l'image
        const cx = 525, cy = 238, R = 102, A = (v) => rad(-210 + v * 4); s += rr(0, 112, 1050, 16, 0, '#cbd8ee') + li(cx, 120, cx, cy - R, ENC, 6) + ro(cx, cy, R, '#fffdf6', ENC, 5) + suite(16, i => { const v = i * 4, gr = v % 12 === 0; return li(cx + (R - 5) * Math.cos(A(v)), cy + (R - 5) * Math.sin(A(v)), cx + (R - (gr ? 20 : 13)) * Math.cos(A(v)), cy + (R - (gr ? 20 : 13)) * Math.sin(A(v)), ENC, gr ? 4.5 : 2.4) + (gr ? t(cx + (R - 35) * Math.cos(A(v)), cy + (R - 35) * Math.sin(A(v)), v, 21, ENC, 800) : ''); }).join('') + li(cx, cy, cx + (R - 50) * Math.cos(A(TOTAL9)), cy + (R - 50) * Math.sin(A(TOTAL9)), '#c62828', 8) + ro(cx, cy, 9, '#c62828', ENC, 2);
        // le mobile
        const pend = (x, y, L) => { let Y = y, u = ''; L.forEach((n, i) => { u += li(x, Y, x, Y + 44, '#7a8296', 3) + jouet(n, x, Y + 76, 30); Y += 106; }); return u; }, barre = (x, y, d) => li(x - d, y, x + d, y, ENC, 12) + li(x - d, y, x + d, y, '#e8bd4f', 7) + ro(x, y, 9, '#c62828', ENC, 2.5) + ro(x - d, y, 7, '#fff', ENC, 2.5) + ro(x + d, y, 7, '#fff', ENC, 2.5);
        s += li(cx, cy + R, cx, 384, '#7a8296', 4) + barre(cx, 384, 262); const g1 = cx - 262, d1 = cx + 262;
        s += li(g1, 384, g1, 452, '#7a8296', 3.5) + barre(g1, 452, 142) + pend(g1 - 142, 452, MOB[0][0]) + li(g1 + 142, 452, g1 + 142, 540, '#7a8296', 3.5) + barre(g1 + 142, 540, 72) + pend(g1 + 70, 540, MOB[0][1][0]) + pend(g1 + 214, 540, MOB[0][1][1]);
        s += li(d1, 384, d1, 452, '#7a8296', 3.5) + barre(d1, 452, 112) + pend(d1 - 112, 452, MOB[1][0]) + pend(d1 + 112, 452, MOB[1][1]);
        // le berceau et les jouets
        s += p('M300 1180Q300 1000 366 984H690Q752 1000 752 1180Z', '#fff', ENC, 4) + suite(8, i => li(340 + i * 53, 1010, 334 + i * 54, 1176, '#c9b48a', 9)).join('') + rr(286, 972, 482, 22, 11, '#d9a35b', ENC, 3.5) + p('M286 1178H768L748 1240H306Z', '#d9a35b', ENC, 3.5) + p('M262 1254Q527 1296 792 1254', 'none', ENC, 16) + p('M262 1254Q527 1296 792 1254', 'none', '#b97f3a', 10) + ico('baby', 460, 1060, 96) + ico('teddy-bear', 610, 1062, 88);
        s += ico('puzzle-piece', 120, 1210, 80) + ico('yo-yo', 210, 1246, 60) + ico('rocket', 890, 1190, 100) + ico('duck', 962, 1246, 70);
        s += rouge(rr(622, 196, 130, 44, 8, '#fff', ROUGE, 3) + t(687, 219, TOTAL9, 30, ROUGE, 800) + [[g1, 430, '24'], [d1, 430, '24'], [g1 + 142, 518, '12']].map(([x, y, v]) => t(x + 32, y, v, 26, ROUGE, 800)).join(''));
        return s + phrase(this) + serrure(this, { cote: 82, hm: 54, marque: (i, x, y) => jouet(ORDRE9[i], x, y + 2, 17) });
    },
    verifier() { // une seule façon de donner des masses entières de 1 à 30
        const P = (L) => L.reduce((a, q) => a + (Array.isArray(q) ? P(q) : 0), 0); const N = ['soleil', 'lune', 'etoile', 'nuage', 'coeur'], ok = []; for (let n = 1; n <= 24; n++) for (let e = 1; e <= 24; e++) { if (3 * n !== e + n) continue; const c = 3 * n + e + n; const so = c - e - n, demi = so + e + n + c; if (so < 1 || demi * 2 !== TOTAL9) continue; const quart = demi / 2, lu = quart - e, co = (quart - n) / 2; if (lu < 1 || co < 1) continue; ok.push({ soleil: so, lune: lu, etoile: e, nuage: n, coeur: co }); } if (ok.length !== 1) throw Error('solutions ' + ok.length); return ORDRE9.map(q => ok[0][q]).join(''); },
    voir: ['Le cadran, au plafond, donne la masse de tout le mobile : 48.', 'Une barre en équilibre partage toujours la masse en deux : 24 de chaque côté, puis 12, puis 6.', 'Les dessins sous le cadenas disent quel jouet donne quel chiffre.'],
    solution: 'À gauche, tout en bas : trois nuages pèsent 6, donc un nuage 2 ; étoile + nuage = 6, donc l\'étoile 4. Plus haut : soleil + étoile + nuage = 12, donc le soleil 6. À droite : lune + étoile = 12, donc la lune 8 ; deux cœurs + un nuage = 12, donc le cœur 5. Code : 8, 2, 6, 4, 5.',
    pouces: ['Combien pèse tout le mobile ? Et chaque moitié ?', 'Cherche le bout de barre qui ne porte qu\'une sorte de jouet.', 'Un nuage pèse 2. Que deviennent les autres ?']
};
export default [M8, M9];

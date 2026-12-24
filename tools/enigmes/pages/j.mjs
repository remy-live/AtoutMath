import { ABC, ENC, alphabet, cadenas, cadreD, cadreOr, cartel, ciel, colline, degrade, etat, etoile, etoiles, fleche, frac, g, halo, hasard, ico, large, li, ligne, lune, maison, melange, n1, nb, note, nuage, ov, p, papierPeint, para, parquet, plaque, poli, poly, rad, rang, ro, rogne, rouge, rr, secteur, signe, soleil, suite, t, vide } from '../outils.mjs';
import { salle } from './h.mjs';

// ─── 23. LA MOSAÏQUE DE POMPÉI ──────────────────────────────────────────────
// La moitié gauche, cinq colonnes, la dernière touche l'axe.
const DEMI = ['XX...', 'XX...', '.XX..', '.XX..', '..XX.', '...XX', '.....', '..XXX', '...XX', '...XX', '...XX', '...XX', '..XXX', '.....', 'XXXXX', 'XXXXX', '...XX', '...XX', '...XX', '...XX', '.....', '...XX', '..XX.', '..XX.', '.XXXX', 'XX...', 'XX...'];
const LEXIQUE = [[58, 'mer'], [96, 'roi'], [106, 'eau'], [116, 'vie'], [126, 'loi'], [154, 'feu']];
const P23 = {
    n: 23, titre: 'La mosaïque de Pompéi', type: 'tableau', niveau: 6, maths: ['symétrie axiale', 'doubler, compter'], teinte: '#8a3b20', reponse: 'VIE', libelle: 'Que veut dire le mot latin ?',
    histoire: 'À Pompéi, le volcan a recouvert la moitié d\'une mosaïque. Les archéologues savent deux choses : elle est parfaitement symétrique, et elle porte un mot latin, écrit de haut en bas.',
    dessin() {
        const k = 27, x0 = 525 - 5 * k, y0 = 268; let s = rr(0, 0, 1050, 1485, 0, '#c9b28f') + suite(20, j => suite(9, i => rr(i * 128 - (j % 2 ? 64 : 0), j * 76, 124, 72, 6, ['#cdb795', '#c3ab86', '#d3bf9f'][(i * 5 + j * 7) % 3])).join('')).join('');
        const r = hasard(79), H = 27 * k; s += rr(x0 - 96, y0 - 30, 10 * k + 192, H + 60, 4, '#7a5a3a', ENC, 3) + rr(x0 - 88, y0 - 22, 10 * k + 176, H + 44, 2, '#e9dcc0');
        // la frise grecque, à gauche et à droite
        const gre = (x, sens) => suite(12, i => p(`M${x} ${y0 - 8 + i * 61.5}h${sens * 44}v44h${-sens * 30}v-22h${sens * 14}`, 'none', '#8a3b20', 6)).join(''); s += gre(x0 - 74, 1) + gre(x0 + 10 * k + 74, -1);
        // les tesselles : la moitié gauche, et l'autre ensevelie
        DEMI.forEach((L, j) => [...L].forEach((c, i) => { const n = c === 'X'; s += rr(x0 + i * k + 1.4, y0 + j * k + 1.4, k - 2.8, k - 2.8, 3, n ? ['#26303f', '#2f3a4b', '#1d2633'][Math.floor(r() * 3)] : ['#f4ead2', '#efe2c4', '#f8f0dd'][Math.floor(r() * 3)], n ? '' : '#cdbb97', 1); const X = x0 + (9 - i) * k; s += rr(X + 1.4, y0 + j * k + 1.4, k - 2.8, k - 2.8, 2, etat.corrige && n ? '#e08a8a' : '#fffdf6', '#b9a37c', 1.2); }));
        s += li(525, y0 - 26, 525, y0 + H + 26, '#d8262c', 5);
        // le volcan et les outils
        s += ico('volcano', 128, 420, 190) + ico('amphora', 905, 400, 130) + ico('amphora', 960, 470, 90) + ico('woman-construction-worker', 910, 900, 150) + ico('pick', 838, 960, 70) + ico('paintbrush', 990, 980, 60) + ico('classical-building', 130, 900, 170);
        s += note(1, 36, 548, 296, 'Complète la mosaïque par *symétrie* : noircis les cases de droite. L\'axe est le trait rouge.', '#8a3b20') + note(2, 720, 548, 296, 'Lis le mot latin de haut en bas. *Combien* de tesselles noires compte-t-il en tout ? Compte un côté, puis double.', '#8a3b20', { cases: [{ v: 116, w: 90, u: 'tesselles' }] }) + note(3, 36, 1082, 420, 'Ce nombre désigne une ligne du *lexique* des archéologues : tu y liras ce que le mot veut dire.', '#8a3b20');
        // le lexique
        s += rr(486, 1074, 528, 256, 6, '#fbf3df', '#8a5a2b', 3.5) + t(750, 1100, 'LEXIQUE LATIN', 23, '#8a3b20', 800) + LEXIQUE.map(([n, m], i) => { const x = 510 + (i % 2) * 250, y = 1146 + Math.floor(i / 2) * 64; return rr(x, y - 22, 232, 48, 8, '#fff', '#cdbb97', 2) + rr(x, y - 22, 76, 48, 8, '#8a3b20') + t(x + 38, y + 2, n, 25, '#fff', 800) + t(x + 154, y + 2, '« ' + m + ' »', 25, ENC, 800); }).join('');
        s += rr(36, 1204, 420, 120, 8, '#fbf3df', '#8a5a2b', 2.5) + para(54, 1218, 386, 'Pour vérifier : le mot latin a quatre lettres, et chacune se plie en deux. Il a donné « *vital* » et « *vitamine* ».', 21, { gras: '#8a3b20' }).s;
        return s + plaque(this) + cadenas(this, { lib: 380 });
    },
    verifier() { const n = DEMI.join('').split('X').length - 1; const q = LEXIQUE.filter(x => x[0] === 2 * n); if (q.length !== 1) throw Error('lexique ' + 2 * n); return q[0][1].toUpperCase(); },
    solution: ['Chaque case noire de gauche a son image à la même distance de l\'axe. On lit VITA.', 'Un côté compte 58 tesselles noires, donc 116 en tout.', 'Ligne 116 : « vie ». Ligne 58, on a oublié de doubler ; ligne 154, on a compté les blanches.']
};

// ─── 24. LA FRESQUE DU SCRIBE ───────────────────────────────────────────────
const GL = {
    1: (x, y, c = '#7a2a18') => rr(x - 5, y - 24, 10, 48, 4, c, '#3a140a', 2), 10: (x, y, c = '#1f5f7a') => p(`M${x - 17} ${y + 24}V${y - 4}a17 19 0 0 1 34 0V${y + 24}h-11V${y - 3}a6 8 0 0 0 -12 0V${y + 24}Z`, c, '#0d2c39', 2),
    100: (x, y, c = '#b9801c') => p(`M${x + 2} ${y + 2}a5 5 0 1 0 -7 -5a11 11 0 1 0 19 -5a17 17 0 1 0 -9 25c10 4 17 7 19 6`, 'none', '#3a2606', 10) + p(`M${x + 2} ${y + 2}a5 5 0 1 0 -7 -5a11 11 0 1 0 19 -5a17 17 0 1 0 -9 25c10 4 17 7 19 6`, 'none', c, 6),
    1000: (x, y, c = '#2f7d4a') => p(`M${x} ${y + 26}V${y + 2}`, 'none', '#123d22', 8) + p(`M${x} ${y + 26}V${y + 2}`, 'none', c, 4.5) + p(`M${x} ${y + 4}Q${x - 26} ${y - 2} ${x - 22} ${y - 24}Q${x - 10} ${y - 16} ${x - 9} ${y - 10}Q${x - 8} ${y - 20} ${x} ${y - 28}Q${x + 8} ${y - 20} ${x + 9} ${y - 10}Q${x + 10} ${y - 16} ${x + 22} ${y - 24}Q${x + 26} ${y - 2} ${x} ${y + 4}Z`, c, '#123d22', 2)
};
const LG = { 1: 15, 10: 41, 100: 45, 1000: 52 }, signes = (n) => [1000, 100, 10, 1].flatMap(v => suite(Math.floor(n / v) % 10, () => v));
const ecrire = (n, x, y, large2 = 1e9) => { const L = signes(n), l = [[]]; let w = 0; for (const v of L) { if (w + LG[v] > large2) { l.push([]); w = 0; } l.at(-1).push(v); w += LG[v]; } return l.map((q, j) => { let X = x - q.reduce((a, v) => a + LG[v], 0) / 2; return q.map(v => { const s = GL[v](X + LG[v] / 2, y + (j - (l.length - 1) / 2) * 62); X += LG[v]; return s; }).join(''); }).join(''); };
const CLEFS = [23, 210, 1101], FRESQUE = [1203, 130, 2014, 321, 1030, 412], PAPYRUS = [['A', 1230], ['H', 2014], ['R', 103], ['P', 130], ['O', 2104], ['S', 1203], ['X', 412], ['E', 231], ['N', 1030], ['T', 421], ['I', 321], ['M', 1300]];
const P24 = {
    n: 24, titre: 'La fresque du scribe', type: 'tableau', niveau: 6, maths: ['numération', 'unités, dizaines, centaines'], teinte: '#9a5a12', reponse: 'SPHINX', libelle: 'Qui garde l\'entrée ?',
    histoire: 'Au fond du tombeau, la lampe éclaire une fresque. Le scribe y a écrit six nombres, avec les vrais chiffres des Égyptiens : on répète chaque signe autant de fois qu\'il le faut, puis on ajoute tout.',
    dessin() {
        const F = degrade([[0, '#3a2414'], [.35, '#6b4424'], [1, '#2a180c']]); let s = F.d + rr(0, 0, 1050, 1485, 0, F.u) + halo(525, 700, 620, '#f0b45a', .55);
        // la fresque
        s += rr(40, 250, 970, 650, 6, '#e9cf96', '#5b3a14', 5) + suite(40, i => rr(46 + i * 24, 256, 12, 22, 0, ['#1f5f7a', '#b5432a', '#d9a02e', '#2f7d4a'][i % 4])).join('') + suite(40, i => rr(46 + i * 24, 872, 12, 22, 0, ['#1f5f7a', '#b5432a', '#d9a02e', '#2f7d4a'][i % 4])).join('') + p('M40 282H1010M40 868H1010', 'none', '#5b3a14', 3.5);
        // les trois clefs
        CLEFS.forEach((n, i) => { const x = 190 + i * 322; s += rr(x - 148, 300, 296, 92, 8, '#f8ecc9', '#5b3a14', 2.5) + ecrire(n, x - 62, 346) + t(x + 34, 346, '=', 30, ENC, 800) + t(x + 92, 346, nb(n), 28, ENC, 800); });
        s += rr(176, 412, 698, 78, 10, '#fffdf6', '#9a5a12', 3) + [1, 10, 100, 1000].map((v, i) => GL[v](222 + i * 172, 451) + t(260 + i * 172, 451, '=', 26, ENC, 800) + vide(312 + i * 172, 451, 72, 44, nb(v), 23)).join('');
        // les six cartouches
        FRESQUE.forEach((n, i) => { const x = 206 + (i % 3) * 318, y = 592 + Math.floor(i / 3) * 186; s += rr(x - 140, y - 80, 280, 164, 40, '#f3dfae', '#9a5a12', 6) + rr(x - 132, y - 72, 264, 148, 34, 'none', '#9a5a12', 2) + ecrire(n, x, y - 24, 258) + ro(x - 118, y - 62, 18, '#9a5a12', '#fff', 2) + t(x - 118, y - 62, i + 1, 22, '#fff', 800) + vide(x, y + 48, 100, 38, nb(n), 23); });
        // le papyrus
        s += rr(196, 1050, 818, 264, 10, '#f2dca6', '#8a5a2b', 3.5) + p('M196 1050q-26 14 0 30v204q-26 14 0 30', 'none', '#8a5a2b', 3) + t(605, 1080, 'Le papyrus du scribe', 23, '#7a4410', 800) + PAPYRUS.map(([L, n], i) => { const x = 224 + (i % 4) * 194, y = 1106 + Math.floor(i / 4) * 66; return rr(x, y, 182, 54, 8, '#fffaf0', '#c79a55', 2) + t(x + 72, y + 27, nb(n), 26, ENC, 800) + ro(x + 154, y + 27, 20, '#9a5a12') + t(x + 154, y + 27, L, 24, '#fff', 800); }).join('');
        s += ico('diya-lamp', 100, 1080, 110) + ico('scroll', 100, 1210, 100) + note(1, 40, 920, 316, 'Trois nombres sont déjà traduits. Trouve la *valeur* de chaque signe.', '#9a5a12') + note(2, 370, 920, 310, 'Traduis les six *cartouches* en nombres d\'aujourd\'hui.', '#9a5a12') + note(3, 694, 920, 316, 'Cherche chaque nombre sur le *papyrus* et lis sa lettre, de 1 à 6.', '#9a5a12');
        return s + plaque(this) + cadenas(this, { lib: 340 });
    },
    verifier() { // trois égalités, quatre signes : une seule façon de donner des valeurs parmi 1, 10, 100, 1000
        const V = [1, 10, 100, 1000], P = (l) => (l.length < 2 ? [l] : l.flatMap((x, i) => P([...l.slice(0, i), ...l.slice(i + 1)]).map(q => [x, ...q]))), ok = P(V).filter(q => CLEFS.every(n => signes(n).reduce((a, v) => a + q[V.indexOf(v)], 0) === n)); if (ok.length !== 1 || ok[0].join() !== V.join()) throw Error('clefs');
        return FRESQUE.map(n => PAPYRUS.find(q => q[1] === signes(n).reduce((a, b) => a + b, 0))[0]).join(''); },
    solution: ['Le trait vaut 1, l\'anse 10, la corde enroulée 100, la fleur de lotus 1 000.', 'Cartouches : 1 203, 130, 2 014, 321, 1 030, 412.', 'S, P, H, I, N, X : le sphinx.']
};
export default [P23, P24];

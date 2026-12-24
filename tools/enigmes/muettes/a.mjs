import { ABC, ENC, cable, ciel, colline, degrade, etat, etoile, etoiles, fil, fleche, g, halo, hasard, ico, li, lune, maison, melange, n1, nuage, ov, p, phrase, poli, poly, rad, rangee, ro, rogne, rouge, rr, sapin, secteur, serrure, signe, soleil, suite, t, ROUGE } from '../outils.mjs';

// ─── M1. LE VIEUX CHÊNE — le morse, et son arbre pour clé ───────────────────
export const MORSE = { E: '.', T: '-', I: '..', A: '.-', N: '-.', M: '--', S: '...', U: '..-', R: '.-.', W: '.--', D: '-..', K: '-.-', G: '--.', O: '---' };
const MAIS = [['A', 3], ['N', 1], ['E', 5], ['U', 2], ['G', 4]]; // de gauche à droite : la lettre, et les fleurs devant la porte
const fleur = (x, y, z = 24) => ico('tulip', x, y, z);
const M1 = {
    n: 1, nom: 'Le vieux chêne', niveau: 6, dur: 1, maths: ['arbre', 'code à deux signes'], teinte: '#2d4a7a', reponse: 'NUAGE',
    phrase: 'Ce soir, les cinq maisons du village bavardent par leurs fenêtres, et seul le vieux chêne les comprend.',
    dessin() {
        let s = ciel([[0, '#0c1636'], [.6, '#23386b'], [1, '#3d5a8f']]) + etoiles(90, 0, 130, 1050, 700, 31) + halo(150, 250, 190, '#fff4c9', .75) + ro(150, 250, 62, '#fff4c9') + nuage(140, 268, 1.75, '#5a6a8c', 1) + nuage(230, 300, 1.2, '#4a5a7c', 1) + nuage(60, 306, 1.1, '#516184', 1) + colline(985, 16, '#1c3a34', 3) + colline(1050, 10, '#244a3f', 8);
        // l'arbre : à chaque fourche, un lampion rond d'un côté, un lampion long de l'autre
        const N = { '': [540, 905], '.': [330, 740], '-': [750, 740], '..': [196, 580], '.-': [452, 590], '-.': [634, 590], '--': [896, 580], '...': [96, 410], '..-': [262, 390], '.-.': [388, 412], '.--': [500, 380], '-..': [590, 396], '-.-': [704, 412], '--.': [828, 390], '---': [972, 410] };
        s += [[200, 480, 190], [430, 400, 180], [660, 400, 180], [880, 480, 180], [540, 560, 200], [320, 620, 150], [780, 620, 150], [120, 420, 110], [970, 420, 110], [320, 330, 110], [760, 330, 110], [540, 320, 110]].map(([x, y, r], i) => ro(x, y, r, ['#1f5a3a', '#22633f', '#1a4f34'][i % 3], '', 0, 'opacity=".96"')).join('') + suite(46, i => { const a = i * 2.4, r = 60 + (i * 53) % 330; return ro(540 + r * 1.25 * Math.cos(a), 480 + r * .55 * Math.sin(a), 14 + (i % 4) * 7, ['#2a7148', '#256842'][i % 2], '', 0, 'opacity=".6"'); }).join('');
        s += p('M488 1090Q520 1000 508 905L572 905Q566 1000 604 1090Q546 1070 488 1090Z', '#6b4423', '#2b1a0c', 4);
        const br = (a, b, e) => { const [x, y] = N[a], [X, Y] = N[b], mx = (x + X) / 2 + (X - x) * .12, my = (y + Y) / 2 + 26; return p(`M${x} ${y}Q${n1(mx)} ${n1(my)} ${X} ${Y}`, 'none', '#2b1a0c', e + 6) + p(`M${x} ${y}Q${n1(mx)} ${n1(my)} ${X} ${Y}`, 'none', '#6b4423', e); };
        const L = Object.keys(N).filter(k => k); s += L.sort((a, b) => b.length - a.length).map(k => br(k.slice(0, -1), k, [0, 32, 21, 13][k.length])).join('');
        const rond = (x, y) => halo(x, y, 34, '#ffd34d', .7) + ro(x, y, 13, '#ffd34d', '#5a3a08', 3), long = (x, y) => halo(x, y, 40, '#ffd34d', .7) + rr(x - 23, y - 11, 46, 22, 11, '#ffd34d', '#5a3a08', 3);
        s += L.map(k => { const [x, y] = N[k.slice(0, -1)], [X, Y] = N[k], u = k.length === 1 ? .5 : .47, cx = x + (X - x) * u + (X - x) * .06, cy = y + (Y - y) * u + 13; return li(cx, cy, cx, cy + 30, '#e9d7a8', 2) + (k.at(-1) === '.' ? rond(cx, cy + 40) : long(cx, cy + 40)); }).join('');
        s += L.map(k => { const [x, y] = N[k], c = Object.keys(MORSE).find(q => MORSE[q] === k); return ro(x, y, 29, '#8a5a2f', '#2b1a0c', 4) + ro(x, y, 22, '#f6e3b8', '#5a3a1c', 2.5) + t(x, y, c, 29, ENC, 800); }).join('') + ico('owl', 540, 880, 74);
        // les cinq maisons
        const T = ['#a8402f', '#5c4a72', '#3f6f8f', '#8a5a2f', '#4a6b4a'], C = ['#e9c9a0', '#d9b0a0', '#cfc7b4', '#e8d9a8', '#c9d3d9'];
        MAIS.forEach(([c, n], i) => { const w = 188, x = 14 + i * 209, y = 1278, h = 172; s += rr(x + w * .7, y - h - 78, 26, 60, 2, '#7a4b3a', ENC, 2.5) + rr(x, y - h, w, h, 0, C[i], ENC, 3) + poly([[x - 12, y - h], [x + w / 2, y - h - 78], [x + w + 12, y - h]], T[i], ENC, 3) + rr(x + w - 60, y - 78, 46, 78, 4, '#6b3f24', ENC, 2.5) + ro(x + w - 24, y - 38, 4, '#ffd34d');
            const m = [...MORSE[c]], W = m.reduce((a, q) => a + (q === '.' ? 26 : 46), 0) + (m.length - 1) * 13; let X = x + w / 2 - W / 2; s += rr(x + 8, y - h + 14, w - 16, 58, 6, '#00000014', '', 0); for (const q of m) { const e = q === '.' ? 26 : 46; s += q === '.' ? rond(X + 13, y - h + 43) : long(X + 23, y - h + 43); X += e + 13; }
            s += rr(x, y - 6, w, 8, 0, '#3f6b3f') + suite(n, j => fleur(x + 18 + j * 24, y - 17, 42)).join(''); });
        s += rr(0, 1278, 1050, 207, 0, '#1d3a30') + phrase(this);
        return s + serrure(this, { cote: 92, bande: '#fffdf6', marque: (i, x, y) => rangee(i + 1, x, y, 17.5, (a, b) => fleur(a, b, 30)) }) + rouge(MAIS.map(([c, n], i) => ro(108 + i * 209, 1066, 22, '#fff', ROUGE, 4) + t(108 + i * 209, 1066, c, 28, ROUGE, 800)).join(''));
    },
    verifier() { return [...MAIS].sort((a, b) => a[1] - b[1]).map(([c]) => { let k = ''; for (const q of MORSE[c]) k += q; return Object.keys(MORSE).find(q => MORSE[q] === k); }).join(''); },
    voir: ['Les fenêtres allumées n\'ont que deux formes : ronde ou longue. Ce sont celles des lampions de l\'arbre.', 'On part du hibou, au pied des branches. Fenêtre ronde : on monte du côté du lampion rond, à gauche. Fenêtre longue : du côté du lampion long, à droite. La dernière fenêtre donne la lettre.', 'Les tulipes devant les portes donnent l\'ordre, de 1 à 5. Elles sont aussi sous les cases du cadenas.'],
    solution: 'De gauche à droite : A (3 tulipes), N (1), E (5), U (2), G (4). Dans l\'ordre des tulipes : NUAGE. C\'est lui qui cache la lune. Le code est du morse : ronde = court, longue = long.',
    pouces: ['Regarde bien la forme des fenêtres allumées. Où as-tu déjà vu ces deux formes ?', 'Pars du hibou. Chaque fenêtre te dit de quel côté monter.', 'Compte les fleurs devant les portes, puis sous le cadenas.']
};
export default [M1];

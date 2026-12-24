import { ABC, ENC, alphabet, ampoule, cable, cadeau, cadenas, ciel, colline, degrade, etoile, etoiles, fil, fleche, flocons, flou, frac, g, halo, hasard, ico, large, li, ligne, lune, maison, melange, n1, nb, note, nuage, ov, p, papierPeint, para, parquet, pince, plaque, poli, poly, rad, rang, ro, rogne, rouge, rr, sapin, signe, soleil, suite, t, vide } from '../outils.mjs';

// ─── 13. LE SAPIN QUI ADDITIONNE ────────────────────────────────────────────
// Du bas vers le haut : chaque boule est la somme des deux boules du dessous.
const BASE = [-3, 8, -10, 4, -5]; const ETAGES = [BASE]; while (ETAGES.at(-1).length > 1) ETAGES.push(ETAGES.at(-1).slice(1).map((v, i) => v + ETAGES.at(-1)[i])); // [0] = le bas
const DONNES = ['0,0', '0,1', '0,2', '1,2', '1,3'], CHERCHE = { '1,1': 1, '0,4': 2, '2,0': 3, '3,1': 4, '4,0': 5 };
const CAD13 = [['A', 2], ['L', ETAGES[1][1]], ['S', 13], ['N', ETAGES[4][0]], ['T', ETAGES[2][0]], ['O', -8], ['U', ETAGES[0][4]], ['E', 7], ['I', ETAGES[3][1]], ['R', -11]];
const P13 = {
    n: 13, titre: 'Le sapin qui additionne', type: 'guirlande', niveau: 5, maths: ['additions de relatifs', 'soustractions de relatifs'], teinte: '#1f6b45', reponse: 'LUTIN', libelle: 'Qui a mangé les chocolats ?',
    histoire: 'Sur ce sapin, chaque boule vaut la *somme* des deux boules placées juste en dessous. Quelqu\'un a mangé les chocolats du calendrier et a effacé dix boules avant de se cacher. Retrouve-les !',
    dessin() {
        const F = degrade([[0, '#7b1f2b'], [1, '#a8323f']]); let s = F.d + rr(0, 0, 1050, 1485, 0, F.u) + suite(70, i => { const x = (i % 10) * 116 + (Math.floor(i / 10) % 2 ? 58 : 0), y = 220 + Math.floor(i / 10) * 130; return p(etoile(x, y, 13, 5.5), '#c65a64', ''); }).join('') + parquet(1120, '#8a5a34', '#774a28');
        // le sapin et ses quinze boules
        s += rr(480, 1066, 90, 92, 6, '#5b3a22', ENC, 3) + poly([[525, 214], [972, 1080], [78, 1080]], '#1f6b45', '#0f3f28', 5) + suite(5, k => { const y = 400 + k * 170, w = (y - 214) * .516; return p(`M${525 - w} ${y}Q${525 - w / 2} ${y + 34} 525 ${y + 8}T${525 + w} ${y}`, 'none', '#2f8a5b', 9, 'opacity=".8"'); }).join('');
        const X = (e, i) => 525 + (i - (4 - e) / 2) * 172, Y = (e) => 990 - e * 158, tt = ['#e4572e', '#eaa50e', '#3f7fe0', '#c0367c', '#8a56c2'];
        for (let e = 0; e < 4; e++) for (let i = 0; i < 4 - e; i++) s += li(X(e, i), Y(e), X(e + 1, i), Y(e + 1), '#ffd34d', 4, 'stroke-dasharray="3 11"') + li(X(e, i + 1), Y(e), X(e + 1, i), Y(e + 1), '#ffd34d', 4, 'stroke-dasharray="3 11"');
        ETAGES.forEach((L, e) => L.forEach((v, i) => { const k = `${e},${i}`, x = X(e, i), y = Y(e); s += rr(x - 9, y - 61, 18, 14, 3, '#d9b45a', ENC, 2) + ro(x, y, 49, tt[e], ENC, 3) + p(`M${x - 33} ${y - 14}Q${x - 28} ${y - 36} ${x - 8} ${y - 39}`, 'none', '#fff', 5, 'opacity=".6"') + (DONNES.includes(k) ? ov(x, y + 4, 34, 24, '#fffdf6', ENC, 2) + t(x, y + 4, nb(v), 29, ENC, 800) : vide(x, y + 4, 66, 44, nb(v), 27)); if (CHERCHE[k]) s += ro(x + 42, y - 36, 18, '#fffdf6', ENC, 2.5) + t(x + 42, y - 36, CHERCHE[k], 22, ENC, 800); }));
        s += p(etoile(525, 236, 50, 21), '#ffd34d', '#8a5a12', 3.5) + halo(525, 236, 110, '#ffe79a', .5);
        // la règle
        s += rr(36, 372, 206, 170, 14, '#fffdf6', '#1f6b45', 3) + li(139, 420, 91, 484, '#b98a12', 3) + li(139, 420, 187, 484, '#b98a12', 3) + ro(139, 416, 27, '#eaa50e', ENC, 2.5) + ro(91, 486, 27, '#e4572e', ENC, 2.5) + ro(187, 486, 27, '#e4572e', ENC, 2.5) + t(139, 416, '5', 26, '#fff', 800) + t(91, 486, '7', 26, '#fff', 800) + t(187, 486, '−2', 26, '#fff', 800) + t(139, 530, '7 + (−2) = 5', 19, ENC, 700);
        // les cadeaux
        CAD13.forEach(([L, v], i) => { const x = 40 + i * 98, co = [['#2f6fd0', '#fff'], ['#eaa50e', '#a4343a'], ['#2f9e5b', '#fff'], ['#8a56c2', '#ffe08a']][i % 4]; s += cadeau(x, 1216, 90, 100, ...co) + rr(x + 10, 1228, 70, 38, 6, '#fffdf6', ENC, 2) + t(x + 45, 1247, nb(v), 25, ENC, 800) + ro(x + 45, 1291, 18, '#fffdf6', ENC, 2) + t(x + 45, 1291, L, 22, ENC, 800); });
        s += ico('person-elf', 930, 1100, 92) + ico('chocolate-bar', 986, 1148, 46) + ico('cat', 110, 1120, 90);
        s += plaque(this) + note(1, 700, 262, 316, 'Remplis les dix boules vides. Une boule du bas se trouve avec une *soustraction*.', '#1f6b45', { z: 20 }) + note(2, 800, 400, 222, 'Cherche le cadeau qui porte le nombre de chaque boule *numérotée*.', '#1f6b45', { z: 20 }) + note(3, 220, 1140, 560, 'Lis les lettres des cadeaux, de la boule 1 à la boule 5.', '#1f6b45', { z: 20 });
        return s + cadenas(this, { lib: 380 });
    },
    verifier() { // on ne propage que par triangles, comme l'élève
        const V = {}; for (const k of DONNES) { const [e, i] = k.split(',').map(Number); V[k] = ETAGES[e][i]; } for (let tour = 0; tour < 30; tour++) for (let e = 0; e < 4; e++) for (let i = 0; i < 4 - e; i++) { const a = `${e},${i}`, b = `${e},${i + 1}`, c = `${e + 1},${i}`; if (a in V && b in V) V[c] ??= V[a] + V[b]; if (a in V && c in V) V[b] ??= V[c] - V[a]; if (b in V && c in V) V[a] ??= V[c] - V[b]; }
        if (Object.keys(V).length !== 15) throw Error('incomplet ' + Object.keys(V).length); if (new Set(CAD13.map(c => c[1])).size !== 10) throw Error('cadeaux doubles'); return Object.entries(CHERCHE).sort((a, b) => a[1] - b[1]).map(([k]) => CAD13.find(c => c[1] === V[k])[0]).join('');
    },
    solution: [`Rangée du bas : ${ETAGES[0].map(nb).join(' ; ')}. Au-dessus : ${ETAGES[1].map(nb).join(' ; ')}, puis ${ETAGES[2].map(nb).join(' ; ')}, puis ${ETAGES[3].map(nb).join(' ; ')}, et ${nb(ETAGES[4][0])} tout en haut.`, `Boules 1 à 5 : ${Object.keys(CHERCHE).map(k => nb(ETAGES[+k[0]][+k[2]])).join(' ; ')}.`, 'L, U, T, I, N : le lutin, à côté du sapin, avec sa tablette.']
};

// ─── 14. LES CERFS-VOLANTS ──────────────────────────────────────────────────
const CV = [[4, 1, 2], [5, 1, 3], [6, 1, 2], [4, 2, 4], [2, 3, 4]], QUEUE = ['SOLEIPMAREDUNT', 'BATONSMERHILUE', 'VENTDUSOAMIRLE', 'PLONGESABLURET', 'CIMENTEROCHADU'];
const P14 = {
    n: 14, titre: 'Les cerfs-volants', type: 'guirlande', niveau: 5, maths: ['aire d\'un triangle', 'aire par découpage'], teinte: '#0b6e8f', reponse: 'PHARE', libelle: 'Où s\'est accroché le sixième ?',
    histoire: 'Six cerfs-volants ont décollé de la plage, mais le vent en a emporté un. Les cinq autres savent où il s\'est accroché : la réponse est dans leurs queues, un nœud par cerf-volant.',
    dessin() {
        let s = ciel([[0, '#58b4e5'], [.75, '#cdeefb'], [1, '#fdf3d6']]) + soleil(80, 300, 44) + nuage(940, 250, .8) + nuage(560, 236, .6);
        s += rr(0, 1130, 1050, 130, 0, '#2f8fb8') + suite(3, i => p('M-20 ' + (1150 + i * 34) + suite(12, () => 'q22 -16 46 0t46 0').join(''), 'none', '#8fd0e6', 4, 'opacity=".7"')).join('') + p('M0 1248Q300 1210 620 1240T1050 1226V1485H0Z', '#f2d9a0', '#d9b36a', 3);
        const co = [['#e4572e', '#ffd34d'], ['#8a56c2', '#8fe0c8'], ['#2f9e5b', '#ffe08a'], ['#c0367c', '#bfe3ff'], ['#eaa50e', '#e4572e']];
        CV.forEach(([w, a, b], i) => { const x = 122 + i * 202, y = 330 + (i % 2) * 40, u = 27, W = w * u / 2, H1 = a * u, H2 = b * u, xc = x, yc = y + 60;
            // la queue
            let d = `M${xc} ${yc + H2}`; const Q = QUEUE[i], y0 = yc + H2 + 24, pas = (1024 - y0) / 13.4, P = suite(14, k => [xc + 50 * Math.sin(k * .82 + i), y0 + k * pas]); d += P.map(([a1, b1], k) => { const [pa, pb] = k ? P[k - 1] : [xc, yc + H2]; return `Q${n1(pa)} ${n1((pb + b1) / 2)} ${n1((pa + a1) / 2)} ${n1((pb + b1) / 2)}T${n1(a1)} ${n1(b1)}`; }).join('');
            s += p(d, 'none', '#3a4a5c', 3);
            P.forEach(([a1, b1], k) => { const cinq = (k + 1) % 5 === 0; s += p(`M${n1(a1)} ${n1(b1)}l-31 -15v30zM${n1(a1)} ${n1(b1)}l31 -15v30z`, cinq ? '#fff' : co[i][k % 2], ENC, 2) + ro(a1, b1, 14.5, '#fffdf6', ENC, 2) + t(a1, b1, Q[k], 19, ENC, 800) + (cinq ? t(a1 + 46, b1, k + 1, 19, '#0b4a62', 800) : ''); });
            // la voile
            s += poly([[xc, yc - H1], [xc + W, yc], [xc, yc + H2], [xc - W, yc]], co[i][0], ENC, 3.5) + poly([[xc, yc - H1], [xc + W, yc], [xc - W, yc]], co[i][1], ENC, 3.5) + li(xc, yc - H1, xc, yc + H2, ENC, 2.5, 'stroke-dasharray="7 6"') + rr(xc, yc - 9, 9, 9, 0, 'none', ENC, 2) + ro(xc - 78, y - 32, 19, '#0b6e8f', '#fff', 2.5) + t(xc - 78, y - 32, i + 1, 23, '#fff', 800);
            const et = (X, Y, v) => rr(X - 26, Y - 15, 52, 30, 7, '#fffdf6', ENC, 1.8) + t(X, Y, v + ' dm', 17, ENC, 800); s += et(xc + W + 32, yc - 18, w) + et(xc + 30, yc - H1 - 6, a) + et(xc + 34, yc + H2 * .62 + 8, b); });
        // la plage et le phare
        s += g(-50, 34, poly([[884, 1236], [896, 1080], [944, 1080], [956, 1236]], '#fff', ENC, 3) + poly([[889, 1180], [893, 1130], [947, 1130], [951, 1180]], '#c9302c', ENC, 2.5) + rr(894, 1046, 52, 36, 3, '#ffe08a', ENC, 3) + poly([[886, 1048], [920, 1018], [954, 1048]], '#c9302c', ENC, 3) + poly([[962, 1018], [990, 1044], [966, 1084], [940, 1048]], '#e87fb0', ENC, 2.5) + p('M966 1084q14 20 0 34t4 30', 'none', ENC, 2.5)) + ico('beach-with-umbrella', 120, 1246, 96) + ico('sailboat', 520, 1150, 70) + ico('rock', 740, 1240, 60) + ico('castle', 300, 1254, 66) + ico('crab', 640, 1262, 46);
        s += plaque(this) + note(1, 36, 1280, 360, 'La baguette coupe chaque voile en *deux triangles*. Calcule son *aire* en dm².', '#0b6e8f', { z: 19 }) + note(2, 408, 1280, 300, 'Cette aire est le *numéro* d\'un nœud, compté depuis la voile.', '#0b6e8f', { z: 19 }) + note(3, 720, 1280, 294, 'Lis la lettre de ce nœud, cerf-volant par cerf-volant.', '#0b6e8f', { z: 19 });
        return s + cadenas(this, { lib: 360, h: 82, cote: 58 });
    },
    verifier() { return CV.map(([w, a, b], i) => QUEUE[i][w * a / 2 + w * b / 2 - 1]).join(''); },
    solution: ['Aires : 2 + 4 = 6 dm² ; 2,5 + 7,5 = 10 dm² ; 3 + 6 = 9 dm² ; 4 + 8 = 12 dm² ; 3 + 4 = 7 dm².', 'Nœuds à lire : le 6e, le 10e, le 9e, le 12e et le 7e.', 'P, H, A, R, E : le sixième cerf-volant est accroché au phare.']
};
export default [P13, P14];

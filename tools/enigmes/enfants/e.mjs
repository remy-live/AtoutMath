import { ENC, ROUGE, bas, ciel, colline, g, hasard, haut, ico, jeton, melange, n1, nuage, ov, p, poly, ro, rouge, rr, soleil, suite, t } from '../outils-enfants.mjs';

// ─── 21. LE LABYRINTHE — les bonnes lettres sont sur le bon chemin ───────────
const MOT21 = 'TERRIER', NC = 9, LAB = (() => {
    for (let gr = 1; gr < 3000; gr++) { const r = hasard(gr), V = suite(NC, () => Array(NC).fill(false)), O = new Set(), k = (a, b) => [a, b].map(q => q.join()).sort().join('|'), P = [[0, 0]]; V[0][0] = true; const pere = { '0,0': null };
        while (P.length) { const c = P.at(-1), N = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [c[0] + a, c[1] + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < NC && b < NC && !V[b][a]); if (!N.length) { P.pop(); continue; } const q = N[Math.floor(r() * N.length)]; V[q[1]][q[0]] = true; O.add(k(c, q)); pere[q.join()] = c; P.push(q); }
        const ch = []; let c = [NC - 1, NC - 1]; while (c) { ch.unshift(c); c = pere[c.join()]; } if (ch.length < 27 || ch.length > 33) continue;
        const sur = new Set(ch.map(q => q.join())), deg = (a, b) => [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([u, v]) => O.has(k([a, b], [a + u, b + v]))).length, fonds = suite(NC * NC, i => [i % NC, Math.floor(i / NC)]).filter(q => !sur.has(q.join()) && deg(...q) === 1); if (fonds.length < 8) continue;
        const bons = [...MOT21].map((L, i) => [L, ch[Math.round(2 + i * (ch.length - 4) / 6)]]), faux = melange(r, fonds).slice(0, 8).map((q, i) => ['ALOSUNPG'[i], q]); return { O, k, ch, bons, faux }; } throw Error('labyrinthe'); })();
const E21 = {
    n: 21, nom: 'Le labyrinthe', age: 7, dur: 2, maths: ['trouver un chemin'], teinte: '#2f6b3a', reponse: 'TERRIER', souris: [1008, 1236, 42],
    phrase: 'Vite, le renard arrive ! Par quel chemin le lapin rentre-t-il chez lui ?',
    dessin() {
        const c = 98, X = 84, Y = 206, P = ([a, b]) => [X + (a + .5) * c, Y + (b + .5) * c], { O, k, ch, bons, faux } = LAB; let s = rr(0, 0, 1050, 1485, 0, '#e6f3d6') + rr(X - 10, Y - 10, NC * c + 20, NC * c + 20, 10, '#fbf6e6'), d = `M${X + c} ${Y}H${X + NC * c}V${Y + (NC - 1) * c}M${X + (NC - 1) * c} ${Y + NC * c}H${X}V${Y + c}`; // l'entrée en haut à gauche, la sortie en bas à droite
        for (let b = 0; b < NC; b++) for (let a = 0; a < NC; a++) { if (a < NC - 1 && !O.has(k([a, b], [a + 1, b]))) d += `M${X + (a + 1) * c} ${Y + b * c}v${c}`; if (b < NC - 1 && !O.has(k([a, b], [a, b + 1]))) d += `M${X + a * c} ${Y + (b + 1) * c}h${c}`; }
        s += rouge(p('M' + ch.map(q => P(q).join(' ')).join('L'), 'none', '#f3a9a9', 22)) + p(d, 'none', '#2f6b3a', 22) + p(d, 'none', '#6bbf59', 12) + [...faux, ...bons].sort((a, b) => a[0].localeCompare(b[0])).map(([L, q]) => t(...P(q), L, 56, ENC, 800)).join('');
        s += ico('fox', 44, 190, 74) + ico('rabbit', X + 40, Y + 34, 88, true) + p(`M${X + NC * c - 96} ${Y + NC * c + 62}Q${X + NC * c - 78} ${Y + NC * c - 62} ${X + NC * c - 6} ${Y + NC * c - 62}T${X + NC * c + 78} ${Y + NC * c + 62}Z`, '#a8703f', ENC, 5) + ov(X + NC * c - 14, Y + NC * c + 26, 36, 34, '#3a2210', ENC, 4) + ico('tulip', X + NC * c + 52, Y + NC * c - 48, 50);
        return s + haut(this) + bas(this, { cote: 98, gap: 16 });
    },
    verifier() { const { O, k, ch, bons } = LAB; for (let i = 1; i < ch.length; i++) if (!O.has(k(ch[i - 1], ch[i]))) throw Error('mur'); const m = new Map(bons.map(([L, q]) => [q.join(), L])); return ch.map(q => m.get(q.join()) || '').join(''); },
    voir: ['Un seul chemin va du lapin jusqu\'au terrier. Les lettres des culs-de-sac sont des pièges.'],
    solution: 'Sur le bon chemin, on ramasse T, E, R, R, I, E, R.',
    pouces: ['Trace le chemin au crayon, tout doucement.', 'Pars de l\'arrivée et remonte vers le lapin : c\'est souvent plus facile.']
};

// ─── 22. LA BALEINE — des points à relier, et ce qui se trouve dedans ────────
const DOS = [[104, 806], [122, 690], [196, 600], [306, 542], [432, 522], [556, 538], [666, 588], [752, 664], [826, 634], [858, 556], [822, 480], [738, 420], [858, 402], [918, 462], [944, 372], [1000, 300], [996, 440], [978, 560], [950, 684], [896, 804], [808, 902], [682, 972], [520, 1002], [350, 982], [200, 914]];
// dehors, les lettres suivent les mêmes lignes et le même pas : sans relier les points, on ne sait pas où le mot commence
const VENTRE = [['P', 222, 700], ['I', 337, 700], ['N', 452, 700], ['O', 567, 700], ['C', 682, 700], ['C', 280, 850], ['H', 395, 850], ['I', 510, 850], ['O', 625, 850]], DEHORS = [['S', 46, 706], ['R', 1012, 700], ['A', 56, 880], ['L', 958, 850], ['T', 72, 440], ['E', 190, 440], ['M', 308, 440], ['A', 426, 440], ['D', 544, 440], ['U', 662, 440], ['G', 56, 1090], ['O', 174, 1090], ['B', 292, 1090], ['E', 410, 1090], ['N', 528, 1090], ['I', 646, 1090], ['R', 764, 1090], ['S', 882, 1090]];
const dedans = ([x, y], P) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) r = !r; return r; };
const E22 = {
    n: 22, nom: 'Les points à relier', age: 7, dur: 2, maths: ['compter jusqu\'à 25', 'dedans, dehors'], teinte: '#1f5f94', reponse: 'PINOCCHIO', souris: [80, 1222, 46],
    phrase: 'Relie les points, de 1 à 25. Qui est dans le ventre de la baleine ?',
    dessin() {
        let s = ciel([[0, '#e2f3fd'], [1, '#e2f3fd']]) + colline(330, 12, '#c4e6f5', 5) + suite(5, i => poly([[90 + i * 210, 350], [170 + i * 210, 350], [60 + i * 190 - 60, 1290], [-120 + i * 190, 1290]], '#ffffff', '', 0, 'opacity=".13"')).join('') + suite(30, i => p(`M${(i * 217) % 1000} ${390 + (i * 131) % 830}q14 -8 28 0t28 0`, 'none', '#a3d3e8', 4)).join('') + ico('sailboat', 250, 258, 140);
        s += rouge(poly(DOS, '#ffffff66', ROUGE, 6)) + [...VENTRE, ...DEHORS].sort((a, b) => a[0].localeCompare(b[0]) || a[1] - b[1]).map(([L, x, y]) => t(x, y, L, 74, ENC, 800)).join('');
        s += DOS.map(([x, y], i) => { const [mx, my] = [560, 760], d = Math.hypot(x - mx, y - my), [dx, dy] = { 1: [8, -28], 7: [-8, -30], 8: [-26, -16], 9: [-32, 4], 10: [-32, 8], 11: [-6, 32], 12: [-4, -28], 13: [-4, 34], 14: [-28, -10], 15: [-30, -4], 16: [-32, 6], 17: [32, 4], 18: [0, -32] }[i] || [(x - mx) / d * 32, (y - my) / d * 32]; return ro(x, y, 9, ENC) + t(x + dx, y + dy, i + 1, 26, '#1f5f94', 800); }).join('');
        return s + haut(this) + bas(this, { cote: 78, gap: 12 });
    },
    verifier() { const D = [...VENTRE, ...DEHORS].filter(([, x, y]) => dedans([x, y], DOS)).sort((a, b) => a[2] - b[2] || a[1] - b[1]); return D.map(q => q[0]).join(''); },
    voir: ['Les points forment une baleine. Les lettres restées dehors ne comptent pas.'],
    solution: 'Dans la baleine, de gauche à droite et de haut en bas : P, I, N, O, C, puis C, H, I, O.',
    pouces: ['Pars du 1 et va jusqu\'au 25, puis reviens au 1.', 'Ne lis que les lettres qui sont à l\'intérieur.']
};

// ─── 23. CEUX QUI VOLENT — trier ─────────────────────────────────────────────
const TOUS23 = [['turtle', 'O', 0], ['airplane', 'A', 1], ['chair', 'R', 0], ['snail', 'T', 0], ['butterfly', 'I', 1], ['automobile', 'E', 0], ['honeybee', 'L', 1], ['fish', 'U', 0], ['cow', 'N', 0], ['bicycle', 'S', 0], ['crab', 'P', 0], ['helicopter', 'E', 1]];
const E23 = {
    n: 23, nom: 'Ceux qui volent', age: 7, dur: 1, maths: ['trier', 'ordre de lecture'], teinte: '#2b6f9e', reponse: 'AILE', souris: [1008, 1252, 40],
    phrase: 'Seuls ceux qui volent ont quelque chose à dire !',
    dessin() {
        let s = ciel([[0, '#d9effc'], [1, '#f6fcff']]) + nuage(120, 700, .8) + nuage(930, 420, .8) + colline(1180, 14, '#d9edc2', 4);
        s += TOUS23.map(([n, L, v], i) => { const x = 186 + (i % 3) * 330, y = 296 + Math.floor(i / 3) * 256; return p(`M${x + 28} ${y - 108}h96q22 0 22 22v56q0 22 -22 22h-54l-34 30 8 -30h-16q-22 0 -22 -22v-56q0 -22 22 -22Z`, '#fffdf6', ENC, 4.5) + t(x + 76, y - 56, L, 58, ENC, 800) + ico(n, x - 48, y + 46, 156) + (v ? rouge(ro(x + 76, y - 58, 54, 'none', ROUGE, 7)) : ''); }).join('');
        return s + haut(this) + bas(this, { cote: 124 });
    },
    verifier() { return TOUS23.filter(q => q[2]).map(q => q[1]).join(''); },
    voir: ['On barre tout ce qui ne vole pas. Il reste quatre bulles, à lire comme un texte.'],
    solution: 'L\'avion A, le papillon I, l\'abeille L, l\'hélicoptère E.',
    pouces: ['Est-ce qu\'une tortue vole ?', 'Entoure ceux qui volent, puis lis leurs bulles de gauche à droite.']
};

// ─── 24. LE CROCODILE — où y en a-t-il le plus ? ─────────────────────────────
const ASSIETTES = [['D', 5, 'A', 3], ['T', 4, 'E', 6], ['N', 8, 'I', 7], ['O', 6, 'T', 9], ['S', 9, 'L', 8]]; // lettre et biscuits à gauche, à droite
const croco = (x, y, versGauche, k = 1) => g(x, y, `<g transform="scale(${versGauche ? -1 : 1} 1)">` + p('M-58 -8C-58 -44 -30 -56 -4 -50L78 -62L70 -44L20 -6L72 34L78 54L-6 44C-36 48 -58 24 -58 -8Z', '#6bbf59', ENC, 5) + suite(4, i => poly([[20 + i * 14, -20 - i * 9.5], [31 + i * 13, -27.5 - i * 9.5], [31 + i * 12, -8 - i * 9]], '#fff', ENC, 2) + poly([[20 + i * 14, 7 + i * 9.5], [31 + i * 13, 15 + i * 9.5], [31 + i * 12, -5 + i * 9]], '#fff', ENC, 2)).join('') + ro(-10, -46, 15, '#fffdf6', ENC, 4) + ro(-6, -46, 6, ENC) + '</g>', k);
const PLACES24 = [[0, 0], [-46, -26], [46, -26], [-46, 26], [46, 26], [0, -52], [0, 52], [-88, 0], [88, 0]];
const assiette = (x, y, n) => ov(x + 3, y + 8, 146, 74, '#000', '', 0, 'opacity=".14"') + ov(x, y, 146, 74, '#fff', ENC, 5) + PLACES24.slice(0, n).map(([u, v]) => ico('cookie', x + u * 1.08, y + v * .82, 44)).join('');
const E24 = {
    n: 24, nom: 'Le crocodile', age: 7, dur: 2, maths: ['comparer', 'signes < et >'], teinte: '#2f7a3f', reponse: 'DENTS', souris: [40, 1246, 40],
    phrase: 'Le crocodile gourmand choisit toujours l\'assiette la plus remplie.',
    dessin() {
        let s = rr(0, 0, 1050, 1485, 0, '#eef7e4') + rr(24, 156, 1002, 178, 26, '#cfe8b4', '#4c8a3a', 5) + assiette(250, 244, 2) + croco(525, 246, false, 1.15) + assiette(800, 244, 4);
        s += ASSIETTES.map(([a, m, b, n], i) => { const y = 432 + i * 178; return (i % 2 ? '' : rr(0, y - 88, 1050, 176, 0, '#e2f0d2')) + jeton(66, y, a, 40) + assiette(276, y, m) + ro(525, y, 58, '#fffdf6', '#7c9a66', 4.5, 'stroke-dasharray="12 10"') + assiette(774, y, n) + jeton(984, y, b, 40) + rouge(croco(530, y, m > n, .72)); }).join('');
        return s + haut(this) + bas(this, { cote: 112 });
    },
    verifier() { return ASSIETTES.map(([a, m, b, n]) => { if (m === n || m > 9 || n > 9) throw Error('assiettes'); return m > n ? a : b; }).join(''); },
    voir: ['En haut, l\'exemple : entre 2 et 4 biscuits, le crocodile ouvre la bouche vers les 4.', 'Dans chaque rond, on peut dessiner sa bouche : c\'est le signe plus grand, plus petit.'],
    solution: '5 et 3 : D. 4 et 6 : E. 8 et 7 : N. 6 et 9 : T. 9 et 8 : S.',
    pouces: ['Compte les biscuits de chaque côté.', 'Entoure la lettre du côté où il y en a le plus.']
};

// ─── 25. LE BONHOMME DE NEIGE — dans quel ordre a-t-il fondu ? ───────────────
const PHOTOS25 = [['L', 1], ['U', 4], ['F', 0], ['E', 5], ['A', 2], ['Q', 3]];
const neige = (x, y, e, k = 1) => { const f = 1 - e * .17, r1 = 78 * f, r2 = 54 * f, h = e < 5; let s = ov(0, 0, 78 + e * 9, 14 + e * 3.4, e ? '#8fd0e6' : '#e3edf5', e ? '#5aa3bd' : '#c3d3e0', 4); if (h) { const yb = -r1 * .82, yt = yb - r1 * .78 - r2 * .72; s += ro(0, yb, r1, '#fff', ENC, 5) + ro(0, yb - r1 * .34, 5 * f + 1, ENC) + ro(0, yb + r1 * .06, 5 * f + 1, ENC) + ro(0, yb + r1 * .46, 5 * f + 1, ENC) + ro(0, yt, r2, '#fff', ENC, 5) + p(`M${n1(-r2 * .86)} ${n1(yt + r2 * .66)}Q0 ${n1(yt + r2 * 1.2)} ${n1(r2 * .86)} ${n1(yt + r2 * .66)}`, 'none', '#d9382c', 15 * f + 3) + ro(-r2 * .34, yt - r2 * .16, 5, ENC) + ro(r2 * .34, yt - r2 * .16, 5, ENC) + poly([[0, yt + 2], [0, yt + 15], [r2 * .9, yt + 12]], '#f58a2c', ENC, 3) + g(e * 5, yt - r2 * .84 + e, rr(-46, -8, 92, 14, 5, '#3a3f58', ENC, 3) + rr(-29, -52, 58, 46, 5, '#3a3f58', ENC, 3) + rr(-29, -22, 58, 11, 0, '#d9382c'), .62 + f * .42, e * 4); } else s += g(-30, -10, rr(-46, -8, 92, 14, 5, '#3a3f58', ENC, 3) + rr(-29, -52, 58, 46, 5, '#3a3f58', ENC, 3) + rr(-29, -22, 58, 11, 0, '#d9382c'), .8, -8) + poly([[42, -8], [44, 6], [86, 2]], '#f58a2c', ENC, 3) + p('M-20 14Q16 26 52 16', 'none', '#d9382c', 11); return g(x, y, s, k); };
const E25 = {
    n: 25, nom: 'Le bonhomme de neige', age: 7, dur: 2, maths: ['ordonner dans le temps'], teinte: '#2b6f9e', reponse: 'FLAQUE', souris: [1008, 1254, 40],
    phrase: 'Il fait trop chaud pour le bonhomme de neige… Que reste-t-il, à la fin ?',
    dessin() {
        let s = ciel([[0, '#dceffa'], [1, '#f4fafd']]) + rr(0, 1140, 1050, 345, 0, '#e9f2f8');
        s += PHOTOS25.map(([L, e], i) => { const x = 188 + (i % 3) * 337, y = 420 + Math.floor(i / 3) * 520; return g(x, y, rr(-148 + 5, -216 + 8, 296, 476, 12, '#000', '', 0, 'opacity=".16"') + rr(-148, -216, 296, 476, 12, '#fffdf8', ENC, 4) + rr(-126, -194, 252, 318, 6, '#cfe6f5', ENC, 3) + rr(-126, 62, 252, 62, 0, e < 2 ? '#fff' : '#cfe3b8') + ro(84, -152, 18 + e * 4, '#ffd34d') + neige(0, 78, e, 1.02) + rr(-126, -194, 252, 318, 6, 'none', ENC, 3) + jeton(0, 194, L, 46) + rouge(ro(116, 230, 24, '#fff', ROUGE, 4) + t(116, 231, e + 1, 30, ROUGE, 800)), 1, [-2, 1.5, -1, 2, -1.5, 1][i]); }).join('');
        return s + haut(this) + bas(this, { cote: 110, gap: 22 });
    },
    verifier() { return [...PHOTOS25].sort((a, b) => a[1] - b[1]).map(q => q[0]).join(''); },
    voir: ['Six photos, dans le désordre. Le bonhomme rapetisse et la flaque grandit.'],
    solution: 'Du plus grand au tout fondu : F, L, A, Q, U, E.',
    pouces: ['Quelle photo a été prise en premier ?', 'Écris un 1 sur la première, un 2 sur la suivante…']
};
export default [E21, E22, E23, E24, E25];

import { ABC, ENC, ciel, etoile, etoiles, g, halo, hasard, ico, li, n1, ov, p, parquet, phrase, poly, rad, rangee, ro, rouge, rr, serrure, suite, t, ROUGE } from '../outils.mjs';
import { MORSE } from './a.mjs'; import { GRILLE, bougie, torche } from './d.mjs'; import { forge } from './e.mjs'; import { PIERRES8, corde } from './f.mjs'; import { TOUCHES, codeTel, petitClavier } from './h.mjs'; import { tuile } from './i.mjs'; import { BRAILLE, boite } from './j.mjs'; import { ELEMENTS, atome } from './n.mjs';

// ─── M47. LES CHATS JALOUX — huit dames qui ne se voient pas ─────────────────
const CHATS = [2, 4, 1, 7, 5, 3, 6, 0], DEJA = [1, 6], MOT47 = 'JALOUSIE', COUSSINS = (() => { const r = hasard(470), A = 'AEIOUSRTNLJBMDPC'; return suite(8, l => suite(8, c => (c === CHATS[l] ? MOT47[l] : A[Math.floor(r() * 16)]))); })();
const M47 = {
    n: 47, nom: 'Les chats jaloux', niveau: 5, dur: 5, maths: ['logique', 'lignes, colonnes, diagonales'], teinte: '#7a2f63', reponse: MOT47,
    phrase: 'Au palais, huit chats, soixante-quatre coussins, et aucun n\'en supporte un autre en face, ni de côté, ni en biais.',
    dessin() {
        let s = rr(0, 0, 1050, 1485, 0, '#e7c9a4') + suite(16, j => suite(12, i => poly([[i * 90 + (j % 2) * 45, j * 95], [i * 90 + 45 + (j % 2) * 45, j * 95 + 47], [i * 90 + (j % 2) * 45, j * 95 + 95], [i * 90 - 45 + (j % 2) * 45, j * 95 + 47]], ['#dfbd94', '#e3c49d'][i % 2], '#d3ad80', 2)).join('')).join('');
        // la leçon : un chat, les huit directions où il regarde, et un ami bien placé
        const u0 = 47, x0 = 104, y0 = 146, C = (c, r) => [x0 + (c + .5) * u0, y0 + (r + .5) * u0]; s += rr(x0 - 62, y0 - 12, 5 * u0 + 124, 5 * u0 + 24, 14, '#fffaf0', ENC, 4) + suite(25, k => rr(x0 + (k % 5) * u0 + 2, y0 + Math.floor(k / 5) * u0 + 2, u0 - 4, u0 - 4, 9, k % 2 ? '#f3dce9' : '#e6c3da', '#7a2f63', 1.8)).join('') + [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]].map(([a, b]) => li(...C(2 + a * .55, 2 + b * .55), ...C(2 + a * 2.3, 2 + b * 2.3), '#d9382c', 6, 'stroke-dasharray="11 8"')).join('') + ico('pouting-cat', ...C(2, 2), 48) + ico('grinning-cat-with-smiling-eyes', ...C(3, 0), 43) + ico('grinning-cat-with-smiling-eyes', ...C(4, 3), 43);
        s += rr(560, 146, 420, 210, 16, '#fffaf0', ENC, 4) + ico('crown', 640, 218, 92) + suite(8, i => (i === 1 || i === 6 ? '' : ico('cat-face', 742 + (i % 4) * 62, 208 + Math.floor(i / 4) * 78, 0))).join('') + suite(6, i => ico('cat-face', 738 + (i % 3) * 78, 208 + Math.floor(i / 3) * 84, 66)).join('');
        // la salle du trône : soixante-quatre coussins, deux chats déjà installés
        const u = 104, X = 109, Y = 440; s += rr(X - 18, Y - 18, 8 * u + 36, 8 * u + 36, 14, '#7a2f63', ENC, 5) + COUSSINS.map((l, r) => l.map((c, k) => { const x = X + k * u, y = Y + r * u, la = DEJA.includes(r) && k === CHATS[r]; return p(`M${x + 8} ${y + 8}Q${x + u / 2} ${y + 18} ${x + u - 8} ${y + 8}Q${x + u - 18} ${y + u / 2} ${x + u - 8} ${y + u - 8}Q${x + u / 2} ${y + u - 18} ${x + 8} ${y + u - 8}Q${x + 18} ${y + u / 2} ${x + 8} ${y + 8}Z`, (r + k) % 2 ? '#f3dce9' : '#dcaed0', ENC, 3) + (la ? ico('pouting-cat', x + 42, y + 46, 66) + ro(x + 77, y + 77, 18, '#fffaf0', ENC, 2.5) + t(x + 77, y + 78, c, 24, ENC, 800) : t(x + u / 2, y + u / 2 + 1, c, 42, ENC, 800)) + rouge(!la && k === CHATS[r] ? ro(x + u / 2, y + u / 2, 38, 'none', ROUGE, 7) : ''); }).join('')).join('');
        return s + phrase(this) + serrure(this, { cote: 72, gap: 14, y: 1352 });
    },
    verifier() { const S = []; (function go(q) { if (q.length === 8) { if (DEJA.every(r => q[r] === CHATS[r])) S.push(q); return; } for (let c = 0; c < 8; c++) if (q.every((v, i) => v !== c && Math.abs(v - c) !== q.length - i)) go([...q, c]); })([]); if (S.length !== 1) throw Error(S.length + ' placements'); return S[0].map((c, r) => COUSSINS[r][c]).join(''); },
    voir: ['La leçon : le chat fâché surveille sa ligne, sa colonne et ses deux diagonales. Les deux chats contents sont là où il ne les voit pas, et ils ne se voient pas non plus.', 'Huit chats pour huit lignes : il y en a donc exactement un par ligne, et un par colonne.', 'Deux chats sont déjà installés. On barre tout ce qu\'ils voient, puis on place les six autres. Il n\'y a qu\'une façon.'],
    solution: 'De haut en bas, les chats sont dans les colonnes 3, 5, 2, 8, 6, 4, 7, 1. On lit JALOUSIE. C\'est le problème des huit dames, posé en 1848.',
    pouces: ['Barre au crayon toutes les cases que voient les deux chats déjà là.', 'Il faut un chat dans chaque ligne : commence par celle où il reste le moins de coussins libres.', 'Dans la dernière ligne, le chat est tout à gauche.']
};

// ─── M48. LA DOUBLE HÉLICE — le vrai code génétique ──────────────────────────
const BASES = 'TCAG', COMPL = { A: 'T', T: 'A', C: 'G', G: 'C' }, CODE = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG', acide = (c) => CODE[BASES.indexOf(c[0]) * 16 + BASES.indexOf(c[1]) * 4 + BASES.indexOf(c[2])]; // la table standard, ordre T C A G
const CODONS = ['TTC', 'GCA', 'ATG', 'ATT', 'CTG', 'TTA', 'GAA'], TEINT = { A: '#f6c85a', T: '#8fb8f5', C: '#f0a188', G: '#a5d98f' };
const baseADN = (b, x, y, haut, w = 40, h = 60) => { const s = haut ? 1 : -1, Y = (v) => y - s * v, tenon = 'AC'.includes(b), rond = 'CG'.includes(b), k = tenon ? -1 : 1, d = rond ? `L${x + 9} ${Y(0)}A9 9 0 0 ${(tenon ? 0 : 1) ^ (haut ? 0 : 1)} ${x - 9} ${Y(0)}` : `L${x + 10} ${Y(0)}L${x} ${Y(k * 11)}L${x - 10} ${Y(0)}`; return p(`M${x - w / 2} ${Y(h)}H${x + w / 2}V${Y(0)}${d}H${x - w / 2}Z`, TEINT[b], ENC, 3) + t(x, Y(h * .58), b, 27, ENC, 800); };
const M48 = {
    n: 48, nom: 'La double hélice', niveau: 3, dur: 5, maths: ['lire un arbre en roue', 'le code génétique'], teinte: '#1f5f7a', reponse: 'FAMILLE',
    phrase: 'Au cœur de chaque cellule, une échelle raconte d\'où l\'on vient ; ici, il n\'en reste que la moitié.',
    dessin() {
        let s = rr(0, 0, 1050, 1485, 0, '#e3eef4') + suite(26, i => ro((i * 271) % 1050, 140 + (i * 193) % 1300, 30 + i % 4 * 18, 'none', '#d2e2eb', 5)).join('');
        // un morceau entier : les quatre barreaux possibles ; et une lecture faite
        s += rr(36, 142, 380, 170, 16, '#fffaf0', ENC, 4) + ['AT', 'CG', 'TA', 'GC'].map(([a, b], i) => baseADN(a, 116 + i * 74, 226, true, 52, 62) + baseADN(b, 116 + i * 74, 226, false, 52, 62)).join('') + p('M62 160H390M62 292H390', 'none', '#5b6579', 8);
        s += rr(440, 142, 574, 170, 16, '#fffaf0', ENC, 4) + ['T', 'G', 'G'].map((b, i) => rr(470 + i * 74, 194, 62, 66, 8, TEINT[b], ENC, 3.5) + t(501 + i * 74, 228, b, 36, ENC, 800)).join('') + p('M706 227H746M728 208L748 227L728 246', 'none', ENC, 8) + ro(820, 227, 52, 'none', '#8a93a5', 3) + ro(820, 227, 34, 'none', '#8a93a5', 3) + ro(820, 227, 16, 'none', '#8a93a5', 3) + li(820, 227, 866, 191, '#ef8a17', 7) + p('M850 190L869 189L866 208', 'none', '#ef8a17', 7) + p('M894 227H922M908 210L926 227L908 244', 'none', ENC, 7) + ro(968, 227, 31, '#fff', ENC, 4) + t(968, 229, 'W', 36, ENC, 800);
        // l'échelle cassée : vingt et un barreaux, un seul montant
        const w = 44.4, X = 59, Y = 424, adn = CODONS.join(''); s += p(`M${X - 20} ${Y + 66}H${X + 21 * w + 20}`, 'none', '#5b6579', 10) + [...adn].map((b, i) => { const x = X + (i + .5) * w; return rr(x - 19, Y - 62, 38, 50, 5, '#fff', '#8a93a5', 2.6, 'stroke-dasharray="6 5"') + rouge(t(x, Y - 36, b, 28, ROUGE, 800)) + baseADN(COMPL[b], x, Y, false, 40, 60); }).join('') + suite(7, i => { const x = X + i * 3 * w; return p(`M${x + 5} ${Y - 72}V${Y - 82}H${x + 3 * w - 5}V${Y - 72}`, 'none', '#1f5f7a', 5) + rouge(ro(x + 1.5 * w, Y - 84, 18, '#fff', ROUGE, 4) + t(x + 1.5 * w, Y - 83, this.reponse[i], 24, ROUGE, 800)); }).join('');
        // la roue : du centre vers le bord, trois lettres, puis une seule
        const cx = 525, cy = 902, R = [100, 186, 264, 334], sec = (a, b, r0, r1, f, e = 2.4) => { const P = (r, d) => `${n1(cx + r * Math.sin(rad(d)))} ${n1(cy - r * Math.cos(rad(d)))}`, gr = b - a > 180 ? 1 : 0; return p(r0 ? `M${P(r0, a)}L${P(r1, a)}A${r1} ${r1} 0 ${gr} 1 ${P(r1, b)}L${P(r0, b)}A${r0} ${r0} 0 ${gr} 0 ${P(r0, a)}Z` : `M${cx} ${cy}L${P(r1, a)}A${r1} ${r1} 0 ${gr} 1 ${P(r1, b)}Z`, f, ENC, e); }, mot = (a, r, c, z) => t(cx + r * Math.sin(rad(a)), cy - r * Math.cos(rad(a)), c, z, ENC, 800);
        s += ro(cx, cy, R[3] + 12, '#fffaf0', ENC, 5); const vus = suite(64, i => CODE[i]); let i = 0; while (i < 64) { let j = i; while (j < 64 && vus[j] === vus[i] && Math.floor(j / 16) === Math.floor(i / 16)) j++; const a = i * 5.625, b = j * 5.625; s += sec(a, b, R[2], R[3], vus[i] === '*' ? '#33415c' : ['#fff', '#e9eef6'][(Math.floor(i / 4)) % 2]) + (vus[i] === '*' ? '' : mot((a + b) / 2, 299, vus[i], j - i > 1 ? 34 : 27)); i = j; }
        s += suite(64, k => sec(k * 5.625, (k + 1) * 5.625, R[1], R[2], TEINT[BASES[k % 4]], 1.8) + mot((k + .5) * 5.625, 228, BASES[k % 4], 18)).join('') + suite(16, k => sec(k * 22.5, (k + 1) * 22.5, R[0], R[1], TEINT[BASES[k % 4]]) + mot((k + .5) * 22.5, 146, BASES[k % 4], 32)).join('') + suite(4, k => sec(k * 90, (k + 1) * 90, 0, R[0], TEINT[BASES[k]]) + mot((k + .5) * 90, 58, BASES[k], 46)).join('');
        // l'exemple, T puis G puis G : ses quatre cases cernées d'orange
        s += [[0, 90, 0, R[0]], [67.5, 90, R[0], R[1]], [84.375, 90, R[1], R[2]], [84.375, 90, R[2], R[3]]].map(([a, b, r0, r1]) => sec(a, b, r0, r1, 'none', 0).replace('fill="none"', 'fill="none" stroke="#ef7a0c" stroke-width="7"')).join('');
        s += ico('dna', 96, 640, 118) + ico('microscope', 952, 650, 120) + ico('petri-dish', 958, 1170, 110) + ico('test-tube', 96, 1160, 110);
        return s + phrase(this) + serrure(this, { cote: 84, gap: 20 });
    },
    verifier() { if (acide('TGG') !== 'W' || acide('ATG') !== 'M' || [...CODE].filter(c => c === '*').length !== 3) throw Error('table'); const brin = CODONS.join('').replace(/./g, b => COMPL[b]); return brin.replace(/./g, b => COMPL[b]).match(/.../g).map(acide).join(''); },
    voir: ['Le petit morceau entier montre les barreaux : A va toujours avec T, et C avec G. On complète donc le montant qui manque.', 'On lit ce montant par groupes de trois lettres, sous les accolades.', 'Pour chaque groupe, on part du centre de la roue : première lettre, puis deuxième, puis troisième, et l\'on arrive au bord. L\'exemple T, G, G mène à W : ses cases sont cernées d\'orange.'],
    solution: 'TTC F, GCA A, ATG M, ATT I, CTG L, TTA L, GAA E : FAMILLE. C\'est le vrai code génétique, celui de presque tous les êtres vivants.',
    pouces: ['Regarde les quatre barreaux entiers : avec qui va le A ?', 'Écris au-dessus de chaque lettre celle qui s\'emboîte avec elle.', 'Dans la roue, suis les cases cernées d\'orange : T au centre, puis G, puis G.']
};

// ─── M49. LE CAVALIER — un tour complet de l'échiquier ───────────────────────
const TOUR49 = [[0, 0], [2, 1], [4, 0], [3, 2], [4, 4], [2, 3], [0, 4], [1, 2], [2, 0], [4, 1], [3, 3], [1, 4], [0, 2], [1, 0], [3, 1], [4, 3], [2, 4], [0, 3], [1, 1], [3, 0], [4, 2], [3, 4], [2, 2], [0, 1], [1, 3]], TEXTE49 = 'LEMOTDEPASSEESTFORTERESSE', SAUTS = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
const ECHIQUIER = (() => { const G = suite(5, () => Array(5)); TOUR49.forEach(([x, y], i) => { G[y][x] = TEXTE49[i]; }); return G; })();
const M49 = {
    n: 49, nom: 'Le cavalier', niveau: 4, dur: 5, maths: ['déplacements', 'chercher avec méthode'], teinte: '#3b3a5a', reponse: 'FORTERESSE',
    phrase: 'Le cavalier du roi est passé une seule fois sur chaque case, et il en a profité pour écrire.',
    dessin() {
        let s = rr(0, 0, 1050, 1485, 0, '#5a4a63') + suite(12, i => rr(i * 90, 0, 45, 1485, 0, '#534459')).join('');
        // la leçon : un cavalier au milieu, et ses huit sauts
        const u0 = 42, x0 = 62, y0 = 150, C = (c, r) => [x0 + (c + .5) * u0, y0 + (r + .5) * u0]; s += rr(x0 - 16, y0 - 14, 5 * u0 + 32, 5 * u0 + 28, 10, '#fffaf0', ENC, 4) + suite(25, k => rr(x0 + (k % 5) * u0, y0 + Math.floor(k / 5) * u0, u0, u0, 0, k % 2 ? '#c9a26b' : '#f3e3c3', ENC, 1.6)).join('') + SAUTS.map(([a, b]) => ro(...C(2 + a, 2 + b), 9.5, '#d9382c', ENC, 2.2)).join('') + [[2, -1], [-1, 2]].map(([a, b]) => { const [x, y] = C(2, 2), [X, Y] = C(2 + a, 2 + b), m = Math.abs(a) > Math.abs(b) ? [X, y] : [x, Y]; return p(`M${x} ${y}L${m.join(' ')}L${X} ${Y}`, 'none', '#d9382c', 5, 'stroke-dasharray="7 6"'); }).join('') + ico('horse-face', ...C(2, 2), 42);
        // le parchemin : quinze cases avant celles du cadenas
        s += p('M330 146H1000Q1020 200 1000 372H330Q312 260 330 146Z', '#f6e6bd', '#8a6a35', 5) + suite(15, i => { const x = 364 + (i % 8) * 77, y = 176 + Math.floor(i / 8) * 92; return rr(x, y, 66, 70, 6, '#fffaf0', '#8a6a35', 3) + rouge(t(x + 33, y + 36, TEXTE49[i], 40, ROUGE, 800)); }).join('') + p('M912 304H966M948 284L970 304L948 324', 'none', '#8a6a35', 8) ;
        // l'échiquier
        const u = 172, X = 95, Y = 416, E = (c, r) => [X + (c + .5) * u, Y + (r + .5) * u]; s += rr(X - 22, Y - 22, 5 * u + 44, 5 * u + 44, 12, '#6b4423', ENC, 6) + ECHIQUIER.map((l, r) => l.map((c, k) => { const [x, y] = E(k, r), i = TOUR49.findIndex(q => q[0] === k && q[1] === r); return rr(x - u / 2, y - u / 2, u, u, 0, (r + k) % 2 ? '#c9a26b' : '#f3e3c3', ENC, 2.5) + (i === 0 ? ico('horse-face', x - 24, y - 16, 108) + ro(x + 48, y + 44, 30, '#fffaf0', ENC, 3) + t(x + 48, y + 45, c, 40, ENC, 800) : t(x, y + 2, c, 82, ENC, 800)) + rouge(t(x - 62, y - 62, i + 1, 27, ROUGE, 800)); }).join('')).join('');
        s += rouge(suite(24, i => li(...E(...TOUR49[i]), ...E(...TOUR49[i + 1]), ROUGE, 3, 'opacity=".55"')).join(''));
        return s + phrase(this) + serrure(this, { cote: 66, gap: 13, y: 1336 });
    },
    verifier() { const F = new Set(), vu = Array(25).fill(false); const lit = (x, y, i, m) => { if (i === 24) { F.add(m); return; } for (const [a, b] of SAUTS) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < 5 && Y < 5 && !vu[Y * 5 + X] && ECHIQUIER[Y][X] === TEXTE49[i + 1]) { vu[Y * 5 + X] = true; lit(X, Y, i + 1, m + ECHIQUIER[Y][X]); vu[Y * 5 + X] = false; } } }; vu[0] = true; lit(0, 0, 0, ECHIQUIER[0][0]); if (F.size !== 1 || new Set(TOUR49.map(String)).size !== 25) throw Error('chemin'); return [...F][0].slice(15); },
    voir: ['La leçon montre les huit sauts du cavalier : deux cases tout droit, puis une sur le côté.', 'Il part du coin en haut à gauche, sur le L. À chaque saut, on lit la lettre d\'arrivée : les mots guident le chemin.', 'Les quinze premières lettres vont sur le parchemin, les dix dernières dans le cadenas. Chaque case sert une seule fois.'],
    solution: 'LE MOT DE PASSE EST FORTERESSE. Un seul chemin écrit cette phrase ; il est numéroté sur la page.',
    pouces: ['Depuis le L, où le cavalier peut-il sauter ? Il n\'a que deux cases possibles.', 'Les premiers mots sont LE MOT DE…', 'Barre chaque case dès qu\'elle a servi : à la fin, il ne doit en rester aucune.']
};

// ─── M50. LA DERNIÈRE PORTE — huit clés déjà rencontrées ─────────────────────
const CLES50 = ['cordes', 'bougies', 'fenêtre', 'œufs', 'barreaux', 'téléphone', 'atome', 'flèches'], CHAMP = 'CHAMPION', PROG_N = 'HHKKHH';
const M50 = {
    n: 50, nom: 'La dernière porte', niveau: 5, dur: 5, maths: ['réinvestir', 'choisir la bonne clé'], teinte: '#8a5a12', reponse: CHAMP,
    phrase: 'La dernière porte ne s\'ouvre que pour ceux qui ont gardé toutes leurs clés.',
    dessin() {
        let s = rr(0, 0, 1050, 1485, 0, '#2b2a3f') + suite(17, j => suite(9, i => rr(i * 130 - (j % 2) * 65, j * 88, 127, 85, 6, ['#34334c', '#302f46', '#383752'][(i + j * 2) % 3], '#232236', 2)).join('')).join('') + halo(525, 700, 560, '#ffd34d', .28);
        // la porte : une arche, deux battants, huit panneaux
        s += p('M58 1290V520Q58 150 525 142Q992 150 992 520V1290Z', '#c98d22', ENC, 7) + p('M88 1290V528Q88 180 525 172Q962 180 962 528V1290Z', '#7a4b28', ENC, 5) + suite(8, i => li(142 + i * 109, 330 - Math.sin((i + .5) / 8 * Math.PI) * 130, 142 + i * 109, 1286, '#6b3f20', 4)).join('') + rr(518, 174, 14, 1116, 0, '#ffe28a', ENC, 3) + halo(525, 900, 120, '#ffe28a', .7);
        s += p(etoile(525, 268, 58, 25), '#ffd34d', ENC, 5) + [[-128, 306, 34], [128, 306, 34], [-226, 372, 24], [226, 372, 24]].map(([a, y, r]) => p(etoile(525 + a, y, r, r * .43), '#ffd34d', ENC, 4)).join('');
        const W = 196, H = 356, px = (i) => 112 + (i % 4) * 210 + (i % 4 > 1 ? 1 : 0), py = (i) => 446 + Math.floor(i / 4) * 398, TT = ['#8a4b12', '#6a2436', '#2d4a7a', '#8a5a1d', '#4b2a63', '#2d4d8f', '#1f5f7a', '#1c7c74'];
        const objet = [ // chaque dessin est celui de sa page, à l'identique
            (x, y) => rr(x - 76, y - 128, 152, 14, 7, '#8a5a2b', ENC, 3.5) + corde(PIERRES8.find(q => q[0] === 'C')[1], x, y - 118, 214, '#c0392b', 1.15),
            (x, y) => { const L = 'H', j = GRILLE.findIndex(q => q.includes(L)); return rr(x - 72, y - 8, 144, 12, 3, '#6b6478', ENC, 3) + rr(x - 72, y + 116, 144, 12, 3, '#6b6478', ENC, 3) + rangee(GRILLE[j].indexOf(L) + 1, x, y - 28, 40, (a, b) => bougie(a, b, 1.15)) + rangee(j + 1, x, y + 92, 48, (a, b) => torche(a, b, 1.15)); },
            (x, y) => { const m = [...MORSE.A], l = m.map(q => (q === '.' ? 40 : 74)), tot = l.reduce((a, b) => a + b) + 16; let X = x - tot / 2; return poly([[x - 84, y - 40], [x, y - 112], [x + 84, y - 40]], '#a8402f', ENC, 4) + rr(x - 74, y - 40, 148, 150, 3, '#e9c9a0', ENC, 4) + rr(x - tot / 2 - 8, y - 8, tot + 16, 62, 8, '#00000022') + m.map((q, i) => { const a = X; X += l[i] + 16; return halo(a + l[i] / 2, y + 23, 44, '#ffd34d', .7) + (q === '.' ? ro(a + 20, y + 23, 19, '#ffd34d', ENC, 3.5) : rr(a, y + 6, 74, 34, 17, '#ffd34d', ENC, 3.5)); }).join(''); },
            (x, y) => boite('M', x, y - 108, 146),
            (x, y) => rr(x - 82, y - 82, 164, 164, 6, '#d8d3e6', ENC, 4) + forge('P', x, y, 46, 14),
            (x, y) => petitClavier(x, y - 104, 50, codeTel('I'), 2.5),
            (x, y) => ro(x, y, 88, '#f2fafd', ENC, 4) + atome(ELEMENTS.indexOf('O') + 1, x, y, 98),
            (x, y) => rr(x - 82, y - 98, 164, 196, 12, '#fff6da', '#b98d3e', 4) + [...PROG_N].map((c, i) => tuile(c, x - 72 + (i % 3) * 49, y - 82 + Math.floor(i / 3) * 49, 47)).join('') + suite(9, i => ro(x - 38 + (i % 3) * 38, y + 28 + Math.floor(i / 3) * 27, 4.5, '#b98d3e')).join('') + p(etoile(x - 38, y + 82, 13, 6), '#e4572e', ENC, 2.5)
        ];
        s += objet.map((o, i) => { const x = px(i), y = py(i); return rr(x + 5, y + 7, W, H, 14, '#000', '', 0, 'opacity=".3"') + rr(x, y, W, H, 14, '#fffaf0', TT[i], 8) + [[14, 14], [W - 14, 14], [14, H - 14], [W - 14, H - 14]].map(([a, b]) => ro(x + a, y + b, 5, '#e8bd4f', ENC, 1.8)).join('') + o(x + W / 2, y + 152) + rr(x + W / 2 - 31, y + H - 68, 62, 54, 8, '#fff', ENC, 3) + rouge(t(x + W / 2, y + H - 40, CHAMP[i], 40, ROUGE, 800)); }).join('');
        s += ro(525, 818, 34, '#e8bd4f', ENC, 5) + ro(525, 810, 10, ENC) + poly([[518, 812], [532, 812], [537, 840], [513, 840]], ENC, '');
        return s + phrase(this) + serrure(this, { cote: 78, gap: 14, y: 1330 });
    },
    verifier() { const lu = [PIERRES8.find(q => q[1] === 213)[0], GRILLE[2 - 1][3 - 1], Object.keys(MORSE).find(k => MORSE[k] === '.-'), Object.keys(BRAILLE).find(k => BRAILLE[k] === '134'), 'JKLMNOPQR'[6], TOUCHES[3][3 - 1], ELEMENTS[8 - 1], 'N']; if (codeTel('I').join() !== '3,3' || BRAILLE.M !== '134') throw Error('clé'); return lu.join(''); },
    voir: ['Aucune clé n\'est sur cette page : elles sont toutes sur des pages déjà résolues. Il faut les avoir gardées.', 'En haut : la corde à nœuds (page 8), les bougies et les torches (page 5), les fenêtres du vieux chêne (page 1), la boîte à œufs (page 19).', 'En bas : les barreaux du forgeron (page 6), le vieux téléphone (page 14), l\'atome (page 37), les flèches de la tortue (page 16).'],
    solution: '213 sur la corde, C ; trois bougies et deux torches, H ; rond et long, A ; la boîte du M ; le barreau du P, avec son clou ; trois appuis sur la touche 4, I ; huit électrons, O ; la trace d\'un N. Bravo : CHAMPION.',
    pouces: ['Tu as déjà vu tous ces dessins. Sur quelles pages ?', 'Reprends les pages 1, 5, 6, 8, 14, 16, 19 et 37.', 'Commence par l\'atome : compte ses électrons, puis retourne au tableau du laboratoire.']
};
export default [M47, M48, M49, M50];

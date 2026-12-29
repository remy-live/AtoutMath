// LA JALOUSIE — la multiplication « par jalousies » : un petit exemple fini (23 × 14 = 322), une grande fenêtre à remplir (492 × 37). Dans chaque case, un produit de deux chiffres, coupé en diagonale : dizaines en haut, unités en bas ; puis on additionne le long des bandes, de droite à gauche. Le code est le résultat.
// Les pièges : 2 × 3 = 6 se pose 0 | 6 ; les retenues (10, puis 22) passent à la bande d'à côté. La somme des chiffres, donnée sur l'écriteau, contrôle le code.
// Unicité : verifier() refait la jalousie bande par bande, à partir des chiffres DESSINÉS, exige le même nombre que le produit, et la somme de l'écriteau.
import { casesA, crayon, etoile, oval, RIEN, suite } from '../outils-6-05.mjs';
const PETITE = ['23', '14'], GRANDE = ['492', '37'], SOMME = 15;
/** Les bandes d'une jalousie, de droite à gauche : le chiffre écrit et la retenue qui part. */
const bandes = ([A, B]) => { const n = A.length + B.length, S = Array(n).fill(0); [...B].forEach((b, j) => [...A].forEach((a, i) => { const p = a * b, k = (A.length - 1 - i) + (B.length - 1 - j); S[k] += p % 10; S[k + 1] += Math.floor(p / 10); })); let r = 0; return S.map(v => { const t = v + r; r = Math.floor(t / 10); return { c: t % 10, r }; }); };
const lu = (F) => bandes(F).reverse().map(b => b.c).join('');
export default { nom: 'La jalousie', reponse: '18204', dur: 2, maths: ['multiplier par jalousies', 'gérer les retenues'], mecanisme: 'une fenêtre à treillis qui calcule', monde: 'un palais indien rose, ses fenêtres ajourées et ses singes gris', source: '6e, chapitre 5',
  police: 'poppins', polices: ['elsie-swash-caps'], C: { encre: '#3a1226', gres: '#ee9a86', gres2: '#d9705f', clair: '#ffd9c4', creme: '#fff4e4', eau: '#1f7d7b', safran: '#f7b23c', ciel: '#a9dfe0', corr: '#1757c2' },
  NB: { gres: '#ffffff', gres2: '#e6e6e6', clair: '#ffffff', creme: '#ffffff', eau: '#ffffff', safran: '#ffffff', ciel: '#ffffff' },
  consigne: 'Remplis la grande fenêtre comme la petite : un produit par case, une somme par bande, de droite à gauche. Lis le code.', pouce: 'Commence en bas à droite : 2 × 7 = 14, le 1 en haut, le 4 en bas. Et 2 × 3 ?',
  verifier: () => { const c = lu(GRANDE); if (+c !== GRANDE[0] * GRANDE[1]) throw new Error('la jalousie se trompe'); if (+lu(PETITE) !== PETITE[0] * PETITE[1]) throw new Error('l\'exemple se trompe'); if ([...c].reduce((a, b) => a + +b, 0) !== SOMME) throw new Error('la somme des chiffres'); return c; },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, EL = 'elsie-swash-caps', { A, F, Fr, Fq, T, D, C } = crayon(K, 4), n1 = K.n1;
    // Une fenêtre : ses bandes, ses cases, ses diagonales ; plein : les produits écrits (true), ou à la solution seulement ('corr').
    const fenetre = (x, y, k, [H, V], plein) => { const w = H.length * k, h = V.length * k, X = x + w, Y = y + h, N = H.length + V.length, f = nb ? '#e4e4e4' : '#ffe1a8'; let t = K.r(x, y, w, h, '#ffffff', 0, RIEN);
      t += K.dans('fen' + x, `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`, suite(N, i => i % 2 ? K.p(`M${X - i * k} ${Y}L${X} ${Y - i * k}V${Y - (i + 1) * k}L${X - (i + 1) * k} ${Y}Z`, f, RIEN) : '').join('') + suite(N, i => K.p(`M${X - i * k} ${Y}l${N * k} ${-N * k}`, 'none', K.o(3.4))).join('')) + suite(H.length - 1, i => K.li(x + (i + 1) * k, y, x + (i + 1) * k, Y, 4)).join('') + suite(V.length - 1, i => K.li(x, y + (i + 1) * k, X, y + (i + 1) * k, 4)).join('') + K.r(x, y, w, h, 'none', 0, K.o(6));
      const z = k * .37; t += [...V].map((b, j) => [...H].map((a, i) => { const p = String(a * b).padStart(2, '0'), o = plein === 'corr' ? { w: 600, f: K.ROUGE } : { w: 500 }, q = K.t(x + (i + .29) * k, y + (j + .29) * k, p[0], z, o) + K.t(x + (i + .72) * k, y + (j + .74) * k, p[1], z, o); return plein === 'corr' ? K.corr(q) : q; }).join('')).join('');
      return t; };
    // ── Le ciel, les coupoles, la façade de grès rose et son dallage. ──
    let s = K.fond(nb ? '#fff' : c('ciel')) + C(K.ro(200, 60, 120, '#fff4d8', 'stroke="none" opacity=".75"'));
    const dome = (x, y, k, f) => K.g(x, y, F('M-74 0C-104 -46 -70 -86 -26 -104Q-6 -114 0 -140Q6 -114 26 -104C70 -86 104 -46 74 0Z', f) + D('M0 -140V-164', 5) + Fr(0, -170, 7, c('safran')) + Fq(-84, -2, 168, 16, c('creme'), 4) + D('M-40 0C-52 -40 -36 -74 -10 -96M40 0C52 -40 36 -74 10 -96', 3), k);
    s += dome(746, 178, .84, c('eau')) + dome(966, 178, .66, c('safran'));
    s += Fq(-40, 184, 1130, 1500, c('gres'), 0) + Fq(-40, 176, 1130, 22, c('creme'), 0) + C(suite(24, i => K.p(`M${-30 + i * 48} 198v22a19 19 0 0 0 38 0v-22`, c('gres2'), K.o(3))).join(''));
    // Les murs : un treillis d'étoiles, de chaque côté de la grande fenêtre.
    const TR = nb ? '#ffffff' : K.motif('jali', 58, 58, `<rect width="58" height="58" fill="#f3ab97"/><path d="M29 6L36 22L52 29L36 36L29 52L22 36L6 29L22 22Z" fill="#c95d52"/><path d="M0 0L8 0L0 8ZM58 0L50 0L58 8ZM0 58L8 58L0 50ZM58 58L50 58L58 50Z" fill="#c95d52"/>`);
    s += C(K.r(-30, 740, 1110, 720, TR, 0, RIEN));
    // ── L'exemple : une petite fenêtre dans sa niche, trois pas expliqués sur une toile. ──
    s += Fq(52, 392, 946, 330, c('creme'), 14) + C(K.r(62, 402, 926, 310, 'none', 9, K.o(3, '', c('gres2'))));
    const ex = 142, ey = 454, ek = 102, eb = bandes(PETITE);
    s += fenetre(ex, ey, ek, PETITE, true) + [...PETITE[0]].map((d, i) => K.t(ex + (i + .5) * ek, ey - 28, d, 46, { w: 700 })).join('') + [...PETITE[1]].map((d, j) => K.t(ex + 2 * ek + 30, ey + (j + .5) * ek, d, 46, { w: 700 })).join('');
    s += [[ex + 1.5 * ek, ey + 2 * ek + 28], [ex + .5 * ek, ey + 2 * ek + 28], [ex - 32, ey + 1.5 * ek], [ex - 32, ey + .5 * ek]].map(([x, y], k) => K.t(x, y + 1, eb[k].c, 48, { w: 700, f: nb ? '#111' : '#b03a2a' })).join('') + D(`M${ex} ${ey + ek}l-14 14M${ex} ${ey + 2 * ek}l-14 14M${ex + ek} ${ey + 2 * ek}l-14 14`, 3.4) + K.t(ex + 2 * ek + 30, ey - 26, '×', 38, { w: 500 });
    const pas = (y, n, t) => K.ro(444, y, 22, nb ? '#111' : c('eau'), K.o(3)) + K.t(444, y + 1, n, 36, { w: 700, f: '#ffffff' }) + K.txt(480, y - 26, 500, 100, t, { z: 36, w: 500, lh: 1.18 });
    s += pas(436, 1, '3 × 4 = 12 : le 1 en haut,<br>le 2 en bas de la case.') + pas(531, 2, '1 + 8 + 3 = 12 : j’écris 2,<br>je retiens 1.') + pas(626, 3, '1 + 0 + 2 + 0 = 3. On lit 0322,<br>donc 23 × 14 = 322.');
    // ── La grande fenêtre, sous son arc. ──
    const gx = 322, gy = 872, gk = 174, W = 3 * gk, H = 2 * gk;
    s += F(`M140 1392V850C140 800 190 790 236 778C300 764 330 744 372 748C420 730 480 744 525 716C570 744 630 730 678 748C720 744 750 764 814 778C860 790 934 800 934 850V1392Z`, c('creme'), '#ffffff', 5) + C(K.p('M156 1380V856C160 812 204 804 244 793C304 779 334 759 374 763C424 746 482 759 525 734C568 759 626 746 676 763C716 759 746 779 806 793C850 804 914 812 918 856V1380Z', 'none', K.o(3.4, '', c('gres2'))));
    s += fenetre(gx, gy, gk, GRANDE, 'corr') + [...GRANDE[0]].map((d, i) => K.t(gx + (i + .5) * gk, gy - 42, d, 72, { w: 700 })).join('') + [...GRANDE[1]].map((d, j) => K.t(gx + W + 44, gy + (j + .5) * gk, d, 72, { w: 700 })).join('') + K.t(gx + W + 42, gy - 30, '×', 48, { w: 500 });
    // Cinq carreaux d'émail au bout des bandes : le code. Le petit trait prolonge chaque diagonale.
    s += suite(2, j => D(`M${gx} ${gy + (j + 1) * gk}l-22 22`, 3.4)).join('') + suite(2, i => D(`M${gx + (i + 1) * gk} ${gy + H}l-22 22`, 3.4)).join('');
    const P = [[gx - 142, gy + (gk - 112) / 2 - 2], [gx - 142, gy + gk + (gk - 112) / 2 - 2], ...suite(3, i => [gx + i * gk + (gk - 112) / 2, gy + H + 28])];
    s += casesA(K, P, { cote: 112, z: 82, dessin: (x, y, k) => K.r(x - 8, y - 8, k + 16, k + 16, c('eau'), 16, K.o(4)) + K.r(x, y, k, k, '#ffffff', 10, K.o(4)) });
    const B = bandes(GRANDE); s += K.corr(K.t(gx + .42 * gk, gy + 1.87 * gk, '+' + B[1].r, 36, { w: 600, f: K.ROUGE }) + K.t(gx + .15 * gk, gy + 1.62 * gk, '+' + B[2].r, 36, { w: 600, f: K.ROUGE }));
    // ── Les singes : l'un pend de la frise, l'autre tient l'écriteau, le troisième regarde. ──
    s += T('M946 744H1090', 11, c('safran')) + Fr(944, 744, 11, c('safran')) + K.g(1002, 744, pendu(K), 1) + K.r(1008, 738.5, 90, 11, nb ? '#fff' : c('safran'), 0, RIEN) + D('M1008 736.5H1090M1008 751.5H1090', 4) + K.g(66, 1396, assis(K));
    s += Fq(-40, 1392, 1130, 300, c('safran'), 0) + C(suite(20, i => K.p(`M${-30 + i * 60} 1500l30 -44l30 44Z`, '#ee8f2e', RIEN)).join('')) + D('M-40 1500H1090', 4);
    s += Fq(238, 1408, 640, 74, c('creme'), 14) + K.t(558, 1447, 'Somme des 5 chiffres du code : ' + SOMME, 36, { w: 600 });
    // ── Le titre, la consigne, le numéro. ──
    s += K.t(66, 112, 'La jalousie', 116, { F: EL, w: 900, a: 'start', f: nb ? '#111' : '#a92f3a', halo: '#fff', he: 14 });
    s += Fq(44, 226, 962, 154, c('clair'), 14) + K.consigne(66, 228, 920, 150, { z: 42, w: 500, lh: 1.12, v: 'center' });
    s += K.t(746, 142, K.n, 48, { w: 700, f: nb ? '#111' : '#ffffff' }) + '';
    s += K.points(836, 58, { pas: 44, signe: (x, y, p) => K.p(etoile(x, y, 17, 8, .55), p ? (nb ? '#111' : c('safran')) : '#ffffff', K.o(3.2)) });
    s += C(K.grain(.07, '#3a1226'));
    return s + K.pied({ z: 19, w: 600 }); },
  etapes: ['Les cases : 4 × 3 = 12, 9 × 3 = 27, 2 × 3 = 6 (0 en haut, 6 en bas) ; 4 × 7 = 28, 9 × 7 = 63, 2 × 7 = 14.', 'Les bandes, de droite à gauche. Bande 1 : 4. Bande 2 : 1 + 3 + 6 = 10, j’écris 0, je retiens 1. Bande 3 : 1 + 6 + 8 + 0 + 7 = 22, j’écris 2, je retiens 2. Bande 4 : 2 + 2 + 2 + 2 = 8. Bande 5 : 1.', '492 × 37 = 18 204, et 1 + 8 + 2 + 0 + 4 = 15. Ordre de grandeur : 500 × 40 = 20 000.'] };
const G = (K) => ({ f: (h, g = '#ffffff') => K.nb ? g : h, o: (e = 4) => K.o(e) });
/** Un singe gris au visage noir, la tête centrée en (0, 0). */
function tete(K) { const { f, o } = G(K), P = f('#d8cfd6', '#ffffff'), N = f('#5a4456', '#cccccc'); return suite(11, i => K.g(0, 0, K.p('M-9 -30L0 -52L9 -30Z', P, o(3.2)), 1, -100 + i * 20)).join('') + [-1, 1].map(g => K.ro(g * 42, 4, 13, N, o(3.4))).join('') + K.ro(0, 0, 40, P, o()) + K.p('M0 -16C-14 -30 -34 -22 -32 0C-32 26 -16 34 0 34S32 26 32 0C34 -22 14 -30 0 -16Z', N, o(3.4)) + [-1, 1].map(g => K.ro(g * 13, -1, 9, '#ffffff', o(2.6)) + K.ro(g * 13 + 2, 1, 4.6, K.encre, RIEN)).join('') + K.p('M-4 13h1M4 13h1', 'none', o(4)) + K.p('M-13 21Q0 31 13 21', 'none', o(3.4)); }
/** Celui qui est assis au bord, la queue dans le vide, une mangue à la main ; les fesses en (0, 0). */
function assis(K) { const { f, o } = G(K), P = f('#d8cfd6', '#ffffff'), N = f('#5a4456', '#cccccc'), tube = (d, e, h) => K.p(d, 'none', o(e + 8)) + K.p(d, 'none', K.o(e, '', h)); return tube('M-30 -14C-70 -20 -60 40 -30 40', 9, P) + K.p('M-40 0C-52 -40 -40 -96 0 -100C40 -96 52 -40 40 0Z', P, o()) + [-1, 1].map(g => K.p(`M${g * 8} 2C${g * 4} -18 ${g * 12} -42 ${g * 30} -42C${g * 50} -40 ${g * 52} -10 ${g * 40} 2Z`, P, o(3.6))).join('') + K.ov(-8, 0, 15, 8, N, o(3)) + K.ov(20, 0, 15, 8, N, o(3)) + K.g(0, -128, tete(K)) + tube('M34 -78Q66 -70 56 -108', 12, P) + K.p('M42 -112C36 -136 62 -146 74 -130C80 -112 62 -100 50 -104Z', f('#f7b23c'), o(3.4)) + K.ro(52, -108, 8, N, o(3)); }
/** Celui qui pend par la queue ; la queue accrochée en (0, 0). */
function pendu(K) { const { f, o } = G(K), P = f('#d8cfd6', '#ffffff'), N = f('#5a4456', '#cccccc'), tube = (d, e, h) => K.p(d, 'none', o(e + 8)) + K.p(d, 'none', K.o(e, '', h)); return tube('M4 22C-22 14 -20 -14 2 -14C26 -14 22 18 2 40C-12 56 -16 76 -14 98', 9, P) + K.p('M-52 100C-46 84 14 84 20 100C30 150 22 196 -14 200C-50 196 -60 150 -52 100Z', P, o()) + tube('M-44 104Q-66 78 -40 70', 12, P) + tube('M12 104Q34 78 8 70', 12, P) + tube('M-46 176Q-72 220 -56 262', 12, P) + tube('M18 176Q42 220 26 262', 12, P) + K.ro(-56, 268, 9, N, o(3)) + K.ro(26, 268, 9, N, o(3)) + K.g(-14, 226, tete(K), 1, 180); }

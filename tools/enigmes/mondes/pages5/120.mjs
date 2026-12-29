// LES LÉZARDS — un mur de lézards tous pareils, emboîtés sans trou. Un demi-tour autour d'un signe envoie chaque lézard exactement sur un autre : on suit trois trajets, et l'on écrit la lettre à chaque arrivée.
// Les pièges : plier au lieu de tourner (on tombe sur un autre lézard), ou repartir chaque fois du lézard de départ au lieu du dernier atteint.
// Unicité : la pièce est un rectangle dont chaque bord est son propre symétrique par rapport à son milieu ; les signes sont posés sur des milieux de bords, donc le mur entier est conservé. verifier() le contrôle sur le bord TRACÉ, puis passe le centre de chaque pastille par les demi-tours et exige une seule pastille à l'arrivée.
import { RIEN, crayon, demi, dist, etoile, coeur, signes } from '../outils-5-12.mjs';
const w = 130, h = 196, k = 1.1, X0 = 96, Y0 = 386, NC = 6, NR = 4, PASTILLE = [64, 110];
// Une moitié de chaque bord (l'autre s'en déduit par demi-tour) : la tête, le bras droit, la queue, le bras et la patte gauches.
const MOITIES = { haut: [[[0, 0], [10, -7], [15, -22], [17, -42], [33, -58], [49, -42], [49, -22], [55, -8]], [w / 2, 0]], droite: [[[w, 0], [139, 14], [141, 36], [136, 56], [121, 68], [107, 78], [105, 90], [116, 97]], [w, h / 2]], bas: [[[0, h], [14, 193], [28, 191], [37, 200], [40, 220], [33, 244], [42, 262], [51, 242], [54, 216], [58, 200]], [w / 2, h]], gauche: [[[0, 0], [-10, 10], [-25, 15], [-31, 30], [-18, 41], [4, 46], [20, 56], [28, 72], [25, 88], [13, 96]], [0, h / 2]] };
const BORDS = Object.fromEntries(Object.entries(MOITIES).map(([n, [H, M]]) => [n, [...H, M, ...H.slice().reverse().map(p => demi(p, M))]]));
const courbe = (P) => P.slice(1).map((c, i) => { const a = P[Math.max(0, i - 1)], b = P[i], e = P[Math.min(P.length - 1, i + 2)], f = (v) => Math.round(v * 100) / 100; return `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${c[0]} ${c[1]}`; }).join('');
const LEZARD = 'M0 0' + courbe(BORDS.haut) + courbe(BORDS.droite) + courbe([...BORDS.bas].reverse()) + courbe([...BORDS.gauche].reverse()) + 'Z';
// Le mur : une lettre par lézard, ou le numéro d'un départ. Les signes : en rangs et colonnes, sur les milieux des bords.
const MUR = ['SATU2N', 'LMOCES', 'D3UARN', '1IGLOT'], SIGNES = { etoile: [2.5, 3], coeur: [1, 2.5], lune: [2.5, 1], carre: [4, 1.5], triangle: [4, 2.5] }, TRAJETS = [['coeur', 'lune', 'carre'], ['carre', 'etoile', 'coeur'], ['etoile', 'triangle']];
const signe = (n) => [X0 + SIGNES[n][0] * w * k, Y0 + SIGNES[n][1] * h * k], tourneC = (i, j) => (i + j) % 2 !== 0, pastille = (i, j) => { const [x, y] = tourneC(i, j) ? [w - PASTILLE[0], h - PASTILLE[1]] : PASTILLE; return [X0 + (i * w + x) * k, Y0 + (j * h + y) * k]; };
const CELLULES = MUR.flatMap((L, j) => [...L].map((l, i) => ({ l, i, j, p: pastille(i, j) })));
const trajet = (t) => { let P = CELLULES.find(c => c.l === String(t + 1)); return TRAJETS[t].map(n => { const Q = demi(P.p, signe(n)), L = CELLULES.filter(c => dist(c.p, Q) < .01); if (L.length !== 1 || /\d/.test(L[0].l) || tourneC(L[0].i, L[0].j) === tourneC(P.i, P.j)) throw new Error('arrivée'); return P = L[0]; }); };
export default { nom: 'Les lézards', reponse: 'MURAILLE', dur: 3, maths: ['enchaîner des demi-tours ; pavage du plan'], mecanisme: 'de lézard en lézard, demi-tour par demi-tour', monde: 'un mur de céramique au soleil, pavé de lézards emboîtés', source: '5e, chapitre 12',
  police: 'zen-maru-gothic', polices: ['londrina-solid'], C: { encre: '#33221c', sable: '#fbe6b4', sarcelle: '#2fa39a', orange: '#ec7a3c', or: '#ffd24a', corr: '#c2185b' }, NB: { sable: '#ffffff', or: '#ffffff' },
  consigne: 'Le lézard 1 fait un demi-tour autour du cœur : relie sa pastille au cœur, puis prolonge d’autant. Écris la lettre où tu arrives. Repars de là avec le signe suivant (au-dessus des cases). Les lézards 2 et 3 suivent leurs propres signes.', pouce: 'Relie la pastille au signe, puis prolonge d’autant : tu arrives au milieu d’une autre pastille.',
  verifier: () => { for (const B of Object.values(BORDS)) { const M = B[(B.length - 1) / 2]; B.forEach((p, i) => { if (dist(demi(p, M), B[B.length - 1 - i]) > .01) throw new Error('bord non symétrique'); }); } const T = TRAJETS.map((_, t) => trajet(t)), F = T.flat().map(c => c.i + ',' + c.j); if (new Set(F).size !== F.length) throw new Error('un lézard sert deux fois'); return T.flat().map(c => c.l).join(''); },
  marque: (K, i) => K.g(GROUPE[i], 0, medaillon(K, TRAJETS.flat()[i])),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, P = crayon(K, 4), T = 'londrina-solid', n1 = K.n1;
    let s = K.fond(nb ? '#fff' : c('sable'));
    // Le mur : tous les lézards, même ceux qui dépassent, coupés par le cadre.
    const HB = 332, BB = 1310, TONS = [['#2fa39a', '#8cc152'], ['#ec7a3c', '#f6b63f']]; let m = '';
    for (let j = -1; j <= NR; j++) for (let i = -2; i <= NC + 1; i++) { const o = tourneC(i, j) ? 1 : 0, f = TONS[o][((Math.floor((i + j) / 2) % 2) + 2) % 2]; m += `<g transform="translate(${n1(X0 + i * w * k)} ${n1(Y0 + j * h * k)}) scale(${k})${o ? ` rotate(180 ${w / 2} ${h / 2})` : ''}">${lezard(K, nb ? o ? '#dedede' : '#ffffff' : f)}</g>`; }
    s += K.dans('mur', `<path d="M-40 ${HB}Q525 ${HB - 22} 1090 ${HB}V${BB}Q525 ${BB + 18} -40 ${BB}Z"/>`, m) + K.p(`M-40 ${HB}Q525 ${HB - 22} 1090 ${HB}M1090 ${BB}Q525 ${BB + 18} -40 ${BB}`, 'none', K.o(6));
    // Les pastilles, les départs, les signes.
    s += CELLULES.map(({ l, p: [x, y] }) => /\d/.test(l) ? K.p(etoile(38, 30, 12), nb ? '#111' : c('or'), K.o(4)).replace('<path', `<path transform="translate(${n1(x)} ${n1(y)})"`) + K.t(x, y - 1, l, 42, { w: 900, f: nb ? '#fff' : E }) : K.ro(x, y, 25, '#ffffff', K.o(3.6)) + K.t(x, y - 1, l, 36, { w: 900 })).join('');
    s += K.corr(TRAJETS.map((_, t) => { let A = CELLULES.find(q => q.l === String(t + 1)).p; const d = ['', '18 10', '4 12'][t]; return trajet(t).map(q => { const l = K.p(`M${A.map(n1).join(' ')}L${q.p.map(n1).join(' ')}`, 'none', K.o(6, d ? `stroke-dasharray="${d}"` : '', K.ROUGE)) + K.ro(...q.p, 31, 'none', K.o(6, '', K.ROUGE)); A = q.p; return l; }).join(''); }).join(''));
    s += Object.keys(SIGNES).map(n => K.g(...signe(n), medaillon(K, n))).join('');
    // Le titre, un évadé qui porte le numéro, trois mouches.
    s += K.t(68, 92, 'Les lézards', 82, { F: T, w: 900, a: 'start', f: nb ? '#fff' : c('sarcelle'), halo: E, he: nb ? 8 : 12 });
    s += `<g transform="translate(952 52) rotate(94) scale(.6)">${lezard(K, nb ? '#ffffff' : '#ec7a3c')}</g>` + K.ro(884, 86, 33, '#ffffff', K.o(4)) + K.t(884, 85, K.n, 35, { w: 900, ls: -1 });
    s += signes(K, 574, 92, 62, p => K.g(0, 0, P.Fv(-9, -9, 13, 7, '#d9eef2', '#ffffff', 3).replace('/>', ' transform="rotate(38 -9 -9)"/>') + P.Fv(9, -9, 13, 7, '#d9eef2', '#ffffff', 3).replace('/>', ' transform="rotate(-38 9 -9)"/>') + K.ov(0, 6, 10, 14, p ? E : 'none', K.o(3.4)) + K.p('M-9 2L-17 -2M-10 8H-19M-8 14L-15 20M9 2L17 -2M10 8H19M8 14L15 20', 'none', K.o(2.6)) + K.ro(-5, -9, 4, nb ? '#fff' : '#d0342c', K.o(2)) + K.ro(5, -9, 4, nb ? '#fff' : '#d0342c', K.o(2)), 1, 14));
    s += K.consigne(66, 142, 918, 172, { z: 34, w: 700, lh: 1.22, v: 'center', ls: -.5 });
    // Les trois trajets : le départ, les signes dans l'ordre, une case par arrivée.
    s += [0, 3, 6].map((i, t) => { const x = 163 + i * 92 + GROUPE[i] - 34; return K.p(etoile(30, 24, 12), nb ? '#111' : c('or'), K.o(3.6)).replace('<path', `<path transform="translate(${x} 1424)"`) + K.t(x, 1423, t + 1, 36, { w: 900, f: nb ? '#fff' : E }); }).join('');
    let rang = 0; const serre = (g) => g.replace(/<text x="(\d{2,}(?:\.\d+)?)"/g, (_, x) => `<text x="${+x + GROUPE[rang++]}"`);
    return s + serre(K.cases(1384, { cote: 80, jeu: 12, z: 58, marque: 34, dessin: (x, y, q, i) => K.r(x + GROUPE[i], y, q, q, '#ffffff', 12, K.o(4.6)) })) + K.pied({ z: 20, w: 700 }); },
  etapes: ['Après un demi-tour, le signe est le milieu entre l’ancienne pastille et la nouvelle, et le lézard a la tête de l’autre côté. On repart toujours du dernier lézard atteint.', 'Lézard 1 : M, U, R. Lézard 2 : A, I, L. Lézard 3 : L, E. Tous sur la même MURAILLE.', 'Chaque signe est au milieu d’un bord : c’est pour cela que le mur entier retombe sur lui-même.'] };
/** Les cases vont par trajet : de combien chacune se décale. */
const GROUPE = [-39, -39, -39, 19, 19, 19, 77, 77];
/** Un signe sur son rond blanc. */
function medaillon(K, n) { const f = K.nb ? '#111' : '#c0282d', D = { etoile: etoile(15, 6.6), coeur, lune: 'M5 -14A14.5 14.5 0 1 0 5 14A17 17 0 0 1 5 -14Z', carre: 'M-10.5 -10.5H10.5V10.5H-10.5Z', triangle: 'M0 -13.5L13.5 10.5H-13.5Z' }[n]; return K.ro(0, 0, 22, '#ffffff', K.o(4)) + (n === 'coeur' ? K.g(0, 1, K.p(D, f, RIEN), .3) : K.p(D, f, K.o(2, '', f))); }
/** Un lézard : sa peau, son dos, ses doigts, ses yeux. */
function lezard(K, f) { const nb = K.nb, clair = nb ? '#ffffff' : K.mele(f, '#ffffff', .55), fonce = nb ? '#9a9a9a' : K.mele(f, '#33221c', .4); return K.p(LEZARD, f, K.o(4))
  + K.p('M34 -12C38 10 52 34 62 56C66 66 66 74 66 80M64 140C60 160 52 178 47 198C44 214 42 230 42 244', 'none', K.o(8, 'stroke-dasharray="1 13"', clair === '#ffffff' ? '#9a9a9a' : clair)) + [[-10, 28, 4], [24, 34, 4], [0, 126, 5], [20, 120, 4], [108, 112, 4.5], [128, 108, 4], [126, 34, 4], [88, 82, 4], [40, 160, 4]].map(([x, y, r]) => K.ro(x, y, r, fonce, RIEN)).join('')
  + K.p('M-30 25L-20 27M-30 33L-21 33M-26 118L-16 120M-28 126L-18 126M152 105L143 107M152 113L143 113', 'none', K.o(3))
  + [24, 42].map(x => K.ro(x, -31, 6.6, '#ffffff', K.o(2.6)) + K.ro(x, -33, 3, K.encre, RIEN)).join('') + K.ro(30, -50, 1.7, K.encre, RIEN) + K.ro(36, -50, 1.7, K.encre, RIEN); }

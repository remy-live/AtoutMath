// TROIS À LA SUITE — un mur de temple : seize pierres, un signe gravé et une lettre sur chacune. Une seule fois, trois soleils se suivent ; on écrit leurs trois lettres.
// Le piège : des soleils qui vont par deux, et trois soleils en biais avec un trou au milieu. La bonne suite est en biais aussi : les trois petits schémas du linteau montrent qu'on a le droit.
// L'unicité : verifier() essaie toutes les suites de trois pierres du mur DESSINÉ (couchées, debout, dans les deux biais), lues de gauche à droite : une seule n'a que des soleils ; et aucun autre signe n'en a trois.
import { etoile, feuille, oeil, tache, tube } from '../outils-3F.mjs';
const MUR = ['lune N|soleil I|main S|soleil A', 'soleil V|main O|feuille P|soleil L', 'lune A|soleil E|main T|feuille M', 'soleil U|lune C|soleil R|lune D'].map(l => l.split('|').map(x => x.split(' ')));
const suites = (signe) => { const S = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) for (const [u, v] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const P = [0, 1, 2].map(k => [i + u * k, j + v * k]); if (P.every(([a, b]) => MUR[b]?.[a]?.[0] === signe)) S.push(P); } return S; };
export default { nom: 'Trois à la suite', reponse: 'VER', dur: 3, maths: ['alignement'], mecanisme: 'trouver trois soleils alignés', monde: 'un mur de temple perdu dans la jungle', source: 'petits 57', quoi: ['bicycle', 'worm', 'key'], quoiBon: 'worm',
  police: 'jost', polices: ['texturina'], C: { encre: '#1f2f2a', nuit: '#0f3b35', jungle: '#1c5b48', jungle2: '#2f7d55', clair: '#64a85c', tendre: '#a7cf6a', pierre: '#c9c7a8', pierre2: '#b2b394', pierre3: '#8d9379', mousse: '#7da04e', soleil: '#ffc83d', lune: '#dfe9e4', main: '#e98a5b', creme: '#fbf7e4', rouge: '#d9482f', corr: '#c9143a' },
  NB: { nuit: '#ffffff', jungle: '#f2f2f2', jungle2: '#e2e2e2', clair: '#ededed', tendre: '#ffffff', pierre: '#ffffff', pierre2: '#f4f4f4', pierre3: '#d9d9d9', mousse: '#d6d6d6', soleil: '#ffffff', lune: '#dadada', main: '#ffffff', creme: '#ffffff', rouge: '#c4c4c4' },
  consigne: 'Trouve trois soleils à la suite. Écris leurs lettres.', pouce: 'Deux soleils, cela ne suffit pas. Regarde aussi les lignes en biais !',
  verifier: () => { const S = suites('soleil'); if (S.length !== 1) throw new Error(S.length + ' suites de soleils'); for (const x of ['lune', 'main', 'feuille']) if (suites(x).length) throw new Error('trois « ' + x + ' » à la suite'); return S[0].map(([i, j]) => MUR[j][i][1]).join(''); },
  soleil: (K, f, e = 5) => K.p(etoile(78, 12, .7), f, K.o(e)) + K.ro(0, 0, 47, K.c('creme'), K.o(e)),
  marque: (K, i) => K.g(0, 0, K.P.soleil(K, K.c('soleil'), 8), .5),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, S = K.suite, n1 = K.n1, q = K.alea(57), T = 'texturina', O = (e = 5) => K.o(e), o = (e = 4) => nb ? K.o(e) : '';
    // ── La jungle : du plus sombre au plus clair, des palmes et des feuilles percées.
    const palme = (x, y, k, a, f, n = 9) => K.g(x, y, K.p('M0 0Q-10 -110 34 -220', 'none', K.o(nb ? 4 : 8, '', nb ? '#777' : K.mele(c(f), '#0b2a25', .35))) + S(n, i => { const t = (i + 1) / (n + .4), X = -14 * 4 * t * (1 - t) * .5 + 34 * t * t, Y = -220 * t, l = 105 * (1 - t * .55); return [-1, 1].map(m => K.g(X, Y, K.p(feuille(l, 12), c(f), nb ? K.o(2.6) : ''), 1, m * (72 - 34 * t) + 10)).join(''); }).join(''), k, a);
    const percee = (x, y, k, a, f) => K.g(x, y, K.p('M0 0C-30 -30 -86 -34 -96 -88C-80 -84 -66 -82 -54 -84C-72 -96 -88 -104 -96 -126C-78 -124 -62 -122 -48 -122C-64 -136 -74 -146 -78 -166C-40 -180 -12 -196 0 -222C12 -196 40 -180 78 -166C74 -146 64 -136 48 -122C62 -122 78 -124 96 -126C88 -104 72 -96 54 -84C66 -82 80 -84 96 -88C86 -34 30 -30 0 0Z', c(f), nb ? K.o(3) : '') + K.p('M0 0V-200M0 -40L-60 -70M0 -40L60 -70M0 -84L-66 -112M0 -84L66 -112M0 -124L-50 -152M0 -124L50 -152', 'none', K.o(4, 'opacity=".55"', nb ? '#777' : c('nuit'))), k, a);
    let s = K.fond(nb ? '#fff' : K.degrade('nuit', [[0, '#1f6a55'], [.4, '#124a40'], [1, '#0b302b']]));
    if (!nb) s += K.p('M-30 -30L300 -30L60 900L-30 900ZM420 -30L620 -30L1080 700L1080 420Z', '#cfe58a', 'opacity=".12"');
    for (const m of [0, 1]) { const X = (x) => m ? 1050 - x : x, A = (a) => m ? -a : a; s += palme(X(10), 520, 1.3, A(28), 'jungle') + palme(X(-6), 900, 1.4, A(40), 'jungle') + palme(X(0), 1190, 1.3, A(30), 'jungle') + percee(X(36), 680, .8, A(24), 'jungle2') + percee(X(20), 1000, .86, A(30), 'jungle2') + percee(X(60), 420, .7, A(6), 'jungle2') + palme(X(30), 330, 1, A(18), 'jungle2') + palme(X(10), 780, .9, A(56), 'clair'); }
    // ── Les pierres. bloc : une pierre taillée, sa lumière en haut à gauche, son ombre en bas à droite.
    const bloc = (x, y, w, h, f, r = 9) => K.r(x, y, w, h, c(f), r, O(5)) + (nb ? '' : K.p(`M${x + 6} ${y + h - 10}V${y + 6}H${x + w - 10}`, 'none', K.o(6, 'opacity=".5"', '#f6f3d6')) + K.p(`M${x + 12} ${y + h - 6}H${x + w - 6}V${y + 12}`, 'none', K.o(6, 'opacity=".4"', '#565f49')));
    const GX = 140, GY = 398, P = 186, J = 8, CX = (i) => GX + i * (P + J) + P / 2, CY = (j) => GY + j * (P + J) + P / 2, W = 4 * P + 3 * J;
    s += K.r(GX - 40, 220, W + 80, 1000, c('pierre3'), 0, O(5));
    s += S(5, k => bloc(GX - 38, 392 + k * 158, 26, 150, k % 2 ? 'pierre2' : 'pierre') + bloc(GX + W + 12, 392 + k * 158, 26, 150, k % 2 ? 'pierre' : 'pierre2')).join('');
    // Le linteau, et le toit à gradins.
    s += bloc(22, 38, 1006, 206, 'pierre', 14) + bloc(80, 250, 890, 138, 'pierre2', 8);
    // ── Les signes : la lettre est dans le ventre de chacun.
    const SIGNE = {
      soleil: K.P.soleil(K, c('soleil')),
      lune: K.p('M16 -76A78 78 0 1 0 72 34A56 56 0 1 1 16 -76Z', c('lune'), O(5)) + K.ro(14, -4, 47, c('creme'), O(5)),
      main: K.p('M-40 -6V-54C-40 -72 -18 -72 -18 -54V-68C-18 -88 6 -88 6 -68V-58C8 -78 30 -76 30 -56V-34C34 -48 52 -44 50 -28C48 20 46 52 26 72C10 86 -22 86 -36 70C-54 52 -76 26 -80 8C-82 -8 -64 -14 -54 0L-40 18Z', c('main'), O(5)) + K.ro(0, 20, 42, c('creme'), O(5)),
      feuille: K.p('M0 -88C46 -64 74 -22 62 26C54 62 26 80 0 84C-26 80 -54 62 -62 26C-74 -22 -46 -64 0 -88Z', c('clair'), O(5)) + K.p('M0 -86V-42M0 -62L-20 -44M0 -62L20 -44M-60 0L-44 10M60 0L44 10M-54 44L-36 40M54 44L36 40', 'none', O(4)) + K.ro(0, 8, 45, c('creme'), O(5)) };
    const LX = { soleil: [0, 0], lune: [14, -4], main: [0, 20], feuille: [0, 8] };
    s += MUR.map((L, j) => L.map(([g, l], i) => { const [u, v] = LX[g]; return bloc(CX(i) - P / 2, CY(j) - P / 2, P, P, (i * 7 + j * 5) % 3 ? 'pierre' : 'pierre2', 12) + K.g(CX(i), CY(j), (nb ? '' : K.ro(3, 5, 84, '#7f8568', 'opacity=".28"')) + SIGNE[g] + K.t(u, v + 2, l, 68, { w: 700 }), 1, 0); }).join('')).join('');
    // Des fissures, de la mousse dans les joints.
    s += K.p('M146 470l16 10l-4 14l14 8M904 760l-18 6l2 14l-14 6M540 1160l6 -16l14 -2M340 398l4 16l12 4M700 38l8 22l-10 14l12 16', 'none', K.o(3.6, '', nb ? '#999' : '#6c745c'));
    s += [[330, 398, 26, 1], [526, 786, 18, 2], [146, 980, 26, 3], [908, 594, 24, 4], [720, 1170, 34, 5], [904, 1120, 26, 6], [150, 590, 16, 7], [60, 240, 40, 8], [980, 238, 52, 9], [420, 1172, 24, 10]].map(([x, y, r, g]) => K.p(tache(x, y, r, g, { s: r * .5, v: .2, n: 8 }), c('mousse'), nb ? K.o(2.4, '', '#888') : K.o(3.4, '', '#55763a')) + (nb ? '' : K.p(tache(x - r * .2, y - r * .14, r * .5, g + 3, { s: r * .2 }), c('tendre'), 'opacity=".7"'))).join('');
    // ── La solution : les trois soleils, reliés.
    { const [a, , z] = suites('soleil')[0]; s += K.corr(K.p(`M${CX(a[0]) - 30} ${CY(a[1]) - 30}L${CX(z[0]) + 30} ${CY(z[1]) + 30}`, 'none', K.o(118, 'opacity=".3"', K.ROUGE))); }
    // ── Les lianes, un singe pendu par la queue, un toucan.
    const liane = (d) => tube(K, d, 9, c('jungle2'), 4) + '', fe = (x, y, a, k = 1) => K.g(x, y, K.p(feuille(48, 15), c('clair'), O(4)), k, a);
    s += liane('M50 246C86 330 34 440 58 540S72 620 92 660') + fe(66, 300, 70) + fe(56, 392, -66) + fe(50, 486, 66) + liane('M1000 246C966 340 1016 430 988 540') + fe(986, 306, -70, .9) + fe(1000, 420, 64) + fe(988, 540, 170);
    const poil = nb ? '#fff' : '#9a5b34', peau = nb ? '#fff' : '#f3cfa2';
    s += K.g(84, 700, K.p('M8 -48C-26 -20 -20 34 4 56', 'none', K.o(17)) + K.p('M8 -48C-26 -20 -20 34 4 56', 'none', K.o(9, '', poil)) + K.p('M-18 110C-58 150 -54 190 -34 214M22 110C62 140 66 176 52 208', 'none', K.o(23)) + K.p('M-18 110C-58 150 -54 190 -34 214M22 110C62 140 66 176 52 208', 'none', K.o(14, '', poil)) + K.ov(2, 92, 33, 44, poil, O()) + K.ov(2, 96, 19, 30, peau, '') + K.g(2, 160, K.ro(-39, 0, 15, peau, O(4)) + K.ro(39, 0, 15, peau, O(4)) + K.ro(0, 0, 38, poil, O()) + K.p('M-26 -14C-26 10 -30 26 0 28S26 10 26 -14C16 -26 6 -16 0 -16S-16 -26 -26 -14Z', peau, O(4)) + oeil(K, -11, 6, 8, .5, -.3, 3) + oeil(K, 11, 6, 8, .5, -.3, 3) + K.p('M-13 -14Q0 -26 13 -14', 'none', O(4))));
    s += K.g(974, 1172, K.p('M20 26L44 96L18 92L-2 40Z', nb ? '#777' : '#22322d', O()) + K.p('M-34 -40C-36 -78 24 -84 34 -40C46 4 40 48 8 56C-22 50 -40 8 -34 -40Z', nb ? '#777' : '#22322d', O()) + K.p('M-34 -44C-34 -20 -20 4 6 0C10 -30 0 -60 -14 -70C-28 -66 -34 -56 -34 -44Z', c('creme'), O(4)) + K.p('M-24 -62C-60 -84 -112 -66 -118 -26C-92 -40 -58 -38 -30 -34Z', c('soleil'), O()) + K.p('M-118 -26C-118 -44 -108 -58 -94 -66C-88 -54 -92 -42 -98 -36Z', nb ? '#777' : c('rouge'), O(4)) + oeil(K, -10, -50, 11, -.6, .2, 3.6) + K.p('M-6 54v18M12 54v18', 'none', O(7)), .92);
    // ── Les marches, où l'on écrit.
    s += bloc(-40, 1242, 1130, 252, 'pierre', 6) + K.p('M-30 1222H1080V1246H-30Z', c('pierre2'), O(5)) + K.r(-30, 1494, 1110, 120, c('creme'), 0, O(5));
    s += K.r(70, 1258, 460, 222, c('creme'), 18, O(5)) + K.cases(1352, { x: 300, cote: 112, jeu: 30, rx: 12, z: 88, marque: 44 }) + K.p('M205 1308H254M240 1296L256 1308L240 1320M347 1308H396M382 1296L398 1308L382 1320', 'none', O(6.5));
    s += K.p('M548 1370H592M572 1348L596 1370L572 1392', 'none', O(9)) + K.quoi(674, 1370, { r: 59, pas: 124, fond: '#fffdf2' });
    // ── Le titre gravé, la consigne, et ce que veut dire « à la suite ».
    s += (nb ? '' : K.t(77, 130, 'Trois à la suite', 109, { F: T, w: 900, a: 'start', f: '#f7f4d8', q: 'class="decor"' })) + K.t(74, 126, 'Trois à la suite', 109, { F: T, w: 900, a: 'start', f: nb ? '#111' : c('nuit') });
    s += K.ro(934, 104, 52, c('creme'), O(5)) + K.t(934, 108, K.n, 62, { F: T, w: 800 }) + K.consigne(76, 178, 820, 56, { z: 36, w: 600, v: 'center' }) + K.points(0, 0, { pas: 1, signe: (i, _, p) => { const a = (165 + i * 35) * Math.PI / 180; return K.g(934 + 62 * Math.cos(a), 104 - 62 * Math.sin(a), K.p(feuille(40, 15), p ? (nb ? '#111' : c('clair')) : '#fff', K.o(4)) + K.p('M0 0V-26', 'none', K.o(2.6)), 1, 90 - (165 + i * 35)); } });
    const D = [[-1, 0], [0, -1], [-1, -1], [1, -1]]; s += D.map(([u, v], k) => { const x = 210 + k * 210, y = 319, p = 36; return K.r(x - 62, y - 62, 124, 124, c('creme'), 10, O(4)) + S(9, i => { const a = i % 3 - 1, b = Math.floor(i / 3) - 1, dans = u * b === v * a && (u || !a) && (v || !b); return dans ? K.g(x + a * p, y + b * p, K.p(etoile(78, 12, .64), c('soleil'), K.o(13)), .23) : K.ro(x + a * p, y + b * p, 6, nb ? '#ccc' : '#c9c7a8', ''); }).join(''); }).join('');
    if (!nb) s += K.grain(.16, '#3f4a35', { b: [22, 38, 1006, 206] });
    return s + K.pied({ z: 22, w: 500 }); },
  etapes: ['Les trois soleils se suivent en biais : V, puis E, puis R.', 'Il habitait là, bien au frais entre deux pierres : un VER !'] };

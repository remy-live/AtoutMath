// LES TROIS PHOTOGRAPHES — trois décors de cubes, dont on n'a que les photos : de face, de côté (à droite), du dessus. On retrouve la hauteur de chaque tour sur un plan de 3 × 3, puis on lit les lettres des tours de 3, et celles des tours de 2.
// Les pièges : de côté, le devant est à GAUCHE (trait rouge) ; à l'envers, le décor A donne un autre empilement, donc d'autres lettres (E, T, L), et le décor C n'en donne aucun. Une case vide sur la photo du dessus n'a pas de tour.
// Unicité : parVues() essaie tous les plans de 0 à 3 cubes par case ; chaque trio de photos n'en laisse qu'un seul.
import { RIEN, crayon, cubesV, doux, enCubes, exige, parVues, photos, signes } from '../outils-6-18.mjs';
const DECORS = [{ H: [[3, 2, 1], [2, 0, 1], [1, 1, 0]], L: ['OSA', 'TNR', 'ELM'] }, { H: [[1, 0, 1], [2, 3, 0], [0, 1, 0]], L: ['RME', 'IUN', 'ASL'] }, { H: [[0, 1, 2], [2, 0, 3], [0, 1, 0]], L: ['NRT', 'IOI', 'SLE'] }];
const EXEMPLE = [[2, 1], [1, 0]], plan = (d) => { const S = parVues(photos(d.H)); exige(S.length === 1, S.length + ' empilements possibles'); return S[0]; }, lettres = (d, v) => plan(d).flatMap((l, r) => l.flatMap((h, x) => h === v ? [d.L[r][x]] : []));
export default { nom: 'Les trois photographes', reponse: 'OUISTITI', dur: 3, maths: ['reconstituer un assemblage de cubes à partir de trois vues'], mecanisme: 'trois photos, un plan de hauteurs', monde: 'un plateau de cinéma jaune, un grand clap et trois singes photographes', source: '6e, chapitre 18',
  police: 'overpass', polices: ['alfa-slab-one'], C: { encre: '#231f2b', jaune: '#f9c94a', jaune2: '#f3b62e', noir: '#2b2735', corail: '#e8503f', creme: '#fff8e4', teal: '#2f9c93', poil: '#c9803f', corr: '#0f5bb5' }, NB: { jaune: '#ffffff', jaune2: '#ffffff', noir: '#ffffff', corail: '#111111', creme: '#ffffff', teal: '#ffffff', poil: '#ffffff' },
  consigne: 'Chaque décor a trois photos. Écris sur son plan la hauteur de chaque tour, en cubes ; commence par la tour de 3. Puis écris les lettres des tours de 3 cubes (plans A, B, C), et celles des tours de 2 cubes, dans l’ordre où on lit un texte.', pouce: 'Où la photo de face et la photo de côté montrent-elles, toutes les deux, 3 cubes ?',
  verifier: () => { exige(parVues(photos(EXEMPLE), 2).length === 1, 'exemple'); return [3, 2].flatMap(v => DECORS.flatMap(d => lettres(d, v))).join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, n1 = K.n1, G = 'alfa-slab-one', { A, F, Fr, Fv, Fq, T, D, O, C, oeil } = crayon(K, 4), RD = c('corail');
    // Le studio jaune, ses faisceaux ; le grand clap et son titre.
    let s = K.fond(c('jaune')) + C(K.p('M-40 200L300 -40H520L-40 900ZM1090 260L820 -40H640L1090 980Z', '#ffe08a', 'opacity=".55"'));
    s += A('M-40 -40H1090V186H-40Z', c('noir')) + D('M-40 186H1090', 5) + K.r(-40, -40, 1130, 82, '#ffffff', 0, RIEN) + K.suite(11, i => K.p(`M${-60 + i * 110} 42L${-6 + i * 110} -40H${52 + i * 110}L${-2 + i * 110} 42Z`, nb ? '#555555' : E, RIEN)).join('') + D('M-40 42H1090', 5);
    s += K.t(66, 118, 'Les trois photographes', 63, { F: G, a: 'start', f: nb ? '#111' : c('creme') });
    s += K.ro(934, 98, 40, c('jaune'), K.o(4)) + K.t(934, 101, K.n, 38, { w: 800 }) + signes(K, 902, 160, 32, (p) => Fq(-11, -11, 22, 22, p ? c('jaune') : c('noir'), 3, p ? '#111111' : '#ffffff', 3).replace(E, nb ? '#111' : '#f9c94a'));
    s += K.consigne(66, 190, 918, 196, { z: 33, w: 700, lh: 1.15, v: 'center' });
    s += exemple(66, 386);
    // ── Trois décors : leurs photos, leur plan. ──
    s += DECORS.map((d, i) => decor(d, 66 + i * 311, 758, i)).join('');
    // ── Les cases : les tours de 3, puis les tours de 2. ──
    const L3 = DECORS.map(d => lettres(d, 3).length), L2 = DECORS.map(d => lettres(d, 2).length), qui = [...L3.flatMap((n, i) => Array(n).fill(i)), ...L2.flatMap((n, i) => Array(n).fill(i))], n3 = L3.reduce((a, b) => a + b, 0), cx = (i) => 128 + i * 104 + (i >= n3 ? 66 : 0);
    s += A('M-40 1236H1090V1640H-40Z', c('noir')) + D('M-40 1236H1090', 5);
    const f = nb ? '#111' : c('creme'), groupe = (a, b, v, t) => K.p(`M${cx(a) - 48} 1306V1292H${cx(b) + 48}V1306`, 'none', K.o(4, '', nb ? '#111' : '#f9c94a')) + K.t((cx(a) + cx(b)) / 2, 1266, t, 32, { w: 700, f });
    s += groupe(0, n3 - 1, 3, 'tours de 3 cubes') + groupe(n3, qui.length - 1, 2, 'tours de 2 cubes') + qui.map((q, i) => K.t(cx(i), 1328, 'ABC'[q], 34, { w: 800, f })).join('');
    s += `<g class="cases">${qui.map((q, i) => K.r(cx(i) - 46, 1350, 92, 92, '#fff', 8, K.o(4)) + K.corr(K.t(cx(i), 1399, this.reponse[i], 70, { w: 800, f: K.ROUGE }))).join('')}</g>`;
    return s + K.pied({ z: 20, w: 600, f });
    /** Une photo : les carreaux qu'on voit, et le trait rouge du côté du devant. ou : 'face', 'cote', 'dessus' ; (x, y) : son coin ; k : le carreau ; n : sa taille en carreaux. */
    function photo(H, ou, x, y, k, n) { const P = photos(H), W = n * k; let g = F(`M${x - 5} ${y - 5}H${x + W + 5}V${y + W + 5}H${x - 5}Z`, '#ffffff', '#ffffff', 3.4) + O(`M${x} ${y}H${x + W}V${y + W}H${x}Z`, '#dff0ee'); const bl = (X, Y) => Fq(X, Y, k, k, c('teal'), 0, '#dcdcdc', 3);
      g += ou === 'dessus' ? P.dessus.flatMap((l, r) => l.map((v, i) => v ? bl(x + i * k, y + r * k) : '')).join('') : P[ou].map((h, i) => K.suite(h, j => bl(x + i * k, y + W - (j + 1) * k)).join('')).join('');
      return g + (ou === 'cote' ? K.p(`M${x - 5} ${y - 3}V${y + W + 3}`, 'none', K.o(8, '', RD)) : ou === 'dessus' ? K.p(`M${x - 3} ${y + W + 5}H${x + W + 3}`, 'none', K.o(8, '', RD)) : ''); }
    /** Un plan : ses cases, une lettre dans un coin, le trait rouge devant. */
    function lePlan(H, L, x, y, k, rempli) { const n = H.length; return H.map((l, r) => l.map((h, i) => K.r(x + i * k, y + r * k, k, k, '#fff', 0, K.o(3.6)) + (L ? K.t(x + i * k + 17, y + r * k + 21, L[r][i], 30, { w: 800, f: nb ? '#111' : '#8a3a22' }) : '') + (rempli ? K.t(x + (i + .5) * k, y + (r + .5) * k + 3, h, 40, { w: 700 }) : K.corr(K.t(x + (i + .62) * k, y + (r + .62) * k + 2, h, 46, { w: 800, f: K.ROUGE }) + (h > 1 ? K.ro(x + i * k + 17, y + r * k + 18, 17, 'none', K.o(4, '', K.ROUGE)) : '')))).join('')).join('') + K.p(`M${x} ${y + n * k + 7}H${x + n * k}`, 'none', K.o(9, '', RD)); }
    function decor(d, x, y, i) { const w = 296, k = 24, X = [20, 112, 204]; let g = F(doux([[x, y - 14], [x + w, y - 14], [x + w, y + 452], [x, y + 452]], 14), c('creme'), '#ffffff', 4.4) + K.ro(x + w / 2, y - 14, 31, c('jaune'), K.o(4.4)) + K.t(x + w / 2, y - 10, 'ABC'[i], 44, { w: 800 });
      g += ['face', 'cote', 'dessus'].map((o, j) => photo(d.H, o, x + X[j], y + 34, k, 3) + K.t(x + X[j] + 36, y + 132, { cote: 'côté' }[o] || o, 28, { w: 600 })).join('');
      return g + lePlan(d.H, d.L, x + 22, y + 162, 84); }
    /** L'exemple : un petit décor, trois singes et leur appareil ; à droite, les trois photos et le plan rempli. */
    function exemple(x, y) { const w = 918, h = 326, X = x + 236, Y = y + 236, k = 52, fl = (d) => K.p(d, 'none', K.o(6, '', nb ? '#111' : '#8a3a22')), t = (u, v, m) => K.t(x + u, y + v, m, 30, { w: 700 }); let g = F(doux([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], 16), c('creme'), '#ffffff', 4.4) + O(`M${x + 3} ${y + 262}L${x + 90} ${y + 176}H${x + 520}V${y + h - 3}H${x + 16}Q${x + 3} ${y + h - 3} ${x + 3} ${y + h - 16}Z`, '#fbe6ae');
      g += cubesV(K, X, Y, k, enCubes(EXEMPLE), { f: nb ? '#fff' : '#4fb5ab', d: nb ? '#fff' : '#9fe0d6', c: nb ? '#dcdcdc' : '#217a73', e: 4 }) + K.p(`M${X} ${Y + 8}H${X + 2 * k}`, 'none', K.o(9, '', RD)) + K.t(X + k + 6, Y + 40, 'le devant', 30, { w: 700, f: nb ? '#111' : '#b8301f' });
      g += singe(x + 92, y + h - 14, .86) + fl(`M${x + 158} ${y + 288}L${x + 206} ${y + 246}M${x + 188} ${y + 246}H${x + 208}V${y + 266}`) + t(92, 158, 'face');
      g += singe(x + 478, y + 246, .8, true) + fl(`M${x + 424} ${y + 206}H${x + 386}M${x + 400} ${y + 192}L${x + 384} ${y + 206}L${x + 400} ${y + 220}`) + t(480, 98, 'côté');
      g += K.g(x + 372, y + 5, singe(0, 0, .62), 1, 180) + fl(`M${x + 372} ${y + 104}V${y + 138}M${x + 358} ${y + 124}L${x + 372} ${y + 140}L${x + 386} ${y + 124}`) + K.t(x + 418, y + 30, 'dessus', 30, { w: 700, a: 'start' });
      g += ['face', 'cote', 'dessus'].map((o, j) => photo(EXEMPLE, o, x + 574 + j * 112, y + 26, 38, 2) + K.t(x + 612 + j * 112, y + 128, { cote: 'côté' }[o] || o, 28, { w: 600 })).join('') + lePlan(EXEMPLE, null, x + 664, y + 166, 60, true) + K.t(x + 640, y + 228, 'plan', 30, { w: 700, a: 'end' });
      return g; }
    /** Un singe et son appareil photo. (x, y) : ses pieds ; m : tourné vers la gauche. */
    function singe(x, y, k, m) { const P = c('poil'), V = '#fbe0bd'; let g = T('M34 -22C66 -18 74 -46 60 -60C50 -68 42 -58 50 -52', 8, P, '#ffffff', 3.4);
      g += F('M-36 0C-40 -34 -24 -56 0 -56C24 -56 40 -34 36 0Z', P, '#ffffff', 4.2) + Fr(-44, -98, 16, P, '#ffffff', 4) + Fr(44, -98, 16, P, '#ffffff', 4) + O('M-50 -98a7 8 0 1 0 14 0a7 8 0 1 0 -14 0M36 -98a7 8 0 1 0 14 0a7 8 0 1 0 -14 0', V);
      g += F('M0 -146C28 -146 46 -126 44 -100C42 -72 22 -58 0 -58C-22 -58 -42 -72 -44 -100C-46 -126 -28 -146 0 -146Z', P, '#ffffff', 4.2) + F('M0 -122C10 -134 32 -130 33 -112C34 -102 28 -96 28 -88C26 -72 12 -66 0 -66C-12 -66 -26 -72 -28 -88C-28 -96 -34 -102 -33 -112C-32 -130 -10 -134 0 -122Z', V, '#ffffff', 3.2) + D('M-8 -146q4 -14 12 -12M4 -147q8 -8 14 -2', 4);
      g += oeil(-14, -106, 9.5, .3, .1) + oeil(14, -106, 9.5, .3, .1) + D('M-4 -92h1M4 -92h1', 4.4) + D('M-12 -82Q0 -72 12 -82', 3.6);
      g += F(doux([[-34, -52], [34, -52], [34, -12], [-34, -12]], 7), nb ? '#fff' : '#3c3647', '#ffffff', 4) + F('M-22 -52V-60H-4V-52Z', nb ? '#fff' : '#3c3647', '#ffffff', 3.4) + Fr(6, -32, 15, '#cfe9ee', '#dcdcdc', 4) + Fr(6, -32, 7, '#4f8f9f', '#ffffff', 3) + Fr(26, -44, 3.6, RD, '#ffffff', 2) + Fr(-36, -30, 10, V, '#ffffff', 3.6) + Fr(38, -30, 10, V, '#ffffff', 3.6);
      return K.g(x, y, g, k, 0, m ? -k : k); }
  },
  etapes: ['Une rangée qui ne monte qu’à 1 ne porte que des tours de 1. Là où la photo de face et celle de côté montrent 3 cubes, il y a une tour de 3 : O en A, U en B, I en C.', 'Le reste vient tout seul. En A : 3, 2, 1, puis 2, 0, 1, puis 1, 1, 0. En B : 1, 0, 1, puis 2, 3, 0, puis 0, 1, 0. En C : 0, 1, 2, puis 2, 0, 3, puis 0, 1, 0.', 'Tours de 2 : S, T, puis I, puis T, I. Pour la photo, les singes ne disent pas « cheese », mais OUISTITI !'] };

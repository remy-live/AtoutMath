// LES PLACES — soixante sièges, quatre par rang, numérotés seulement au début : on compte de 4 en 4 plutôt que de 1 en 1.
import * as K from '../kit.mjs'; import * as D from './decor.mjs'; const { t, li, rr, ro, ov, p, g, suite, hasard, melange, rouge, lin, n1, sombre, clair, mele, dist } = K;
const PLACES = [[14, 'L'], [23, 'A'], [32, 'L'], [37, 'E'], [45, 'T'], [50, 'T'], [59, 'R'], [28, 'E']], N = 60, VUS = 8;
const COL = [336, 432, 618, 714], Y = r => 236 + r * 67.5, pos = (n) => [COL[(n - 1) % 4], Y(Math.floor((n - 1) / 4))];
// les autres lettres : jamais celle que l'on cherche juste à côté (une place ou un rang d'écart), sinon l'erreur ne se verrait pas
const LET = (() => { for (let s = 1; s < 5000; s++) { const m = suite(4, i => melange(hasard(s * 7 + i), [...'ABCDEGILMNOPRSTUV'])).flat(), L = {}; let i = 0; PLACES.forEach(([n, l]) => L[n] = l); for (let n = 1; n <= N; n++) L[n] ??= m[i++]; if (PLACES.every(([n, l]) => [1, -1, 4, -4, 8, -8].every(d => L[n + d] !== l)) && suite(56, n => n + 1).every(n => L[n] !== L[n + 4])) return L; } throw Error('pas de voiture'); })();
export default { n: 7, cle: 'p07', nom: 'Les places', reponse: 'LA LETTRE', teinte: '#7a2f4a', dur: 2, niveau: '6', geste: 'compter', materiel: 'un crayon',
  maths: ['multiples de 4', 'division avec un reste'],
  phrase: 'Les numéros des places continuent jusqu\'au bout du wagon. Trouve la place de chaque billet : elle donne la lettre.',
  verifier() { // on numérote les sièges tels qu'ils sont dessinés : de haut en bas, puis de gauche à droite
    const S = suite(N, i => ({ q: pos(i + 1), l: LET[i + 1] })).sort((a, b) => a.q[1] - b.q[1] || a.q[0] - b.q[0]); const m = PLACES.map(([n]) => S[n - 1].l).join(''); return m.slice(0, 2) + ' ' + m.slice(2); },
  dessin() { const B = K.billet(this), P = K.planche(this, { hm: 60, cote: 84, marque: (i, x, y) => ({ fond: D.carton(x, y, 74, 50, '#f6e3b0'), trait: t(x, y, PLACES[i][0], 31, '#7a2f4a', 800) }) }), r = hasard(29); let T = '';
    // la neige, la nuit
    let F = (() => { const [d, u] = lin([[0, '#c9d8f2'], [.5, '#b7c9ea'], [1, '#9fb5de']]); return d + rr(0, 0, 1050, 1485, 0, u); })() + K.texture(K.TOUT, 'tachesclaires', .5) + K.texture(K.TOUT, 'grainclair', .5) + K.f('flou30', suite(14, () => ov(r() * 1050, r() * 1485, 90 + r() * 80, 40 + r() * 40, '#6f8cc4', '', 0, 'opacity=".5"')).join(''));
    // la seconde voie, à moitié sous la neige
    const V = D.voieHaut(D.lelong([[[942, -20], [942, 400], [900, 900], [942, 1500]]], 6), 40, { pas: 22, b: '#b9c9e6', c: '#5b4a4a' }); F += K.f('main', V.ballast) + V.traverses + V.rails;
    // la lumière des fenêtres, posée sur la neige
    F += K.f('flou14', suite(15, i => p(`M262 ${Y(i) - 20}L84 ${Y(i) - 32}V${Y(i) + 32}L262 ${Y(i) + 20}ZM788 ${Y(i) - 20}L966 ${Y(i) - 32}V${Y(i) + 32}L788 ${Y(i) + 20}Z`, '#ffe39a', '', 0, 'opacity=".62"')).join(''));
    // la forêt, une cabane, des traces de renard
    const toit = (x, y, a) => K.f('ombre', g(x, y, rr(-64, -46, 128, 92, 3, '#6b4524', '#3f2410', 2) + rr(-59, -41, 118, 41, 6, '#ffffff', '#c3d3ef', 1.6) + rr(-59, 0, 118, 41, 6, '#dfe9fb', '#b7c9ea', 1.6) + li(-58, 0, 58, 0, '#ffffff', 4) + rr(22, -30, 18, 18, 2, '#8a5a48', '#3f2410', 2) + rr(26, -26, 10, 10, 1, '#23262e'), 1, a)); F += toit(104, 700, -12) + D.vapeur(132, 676, 60, 560, 8, 26, 8, 5, { o: .75, b: '#8fa3c4' });
    F += suite(16, i => { const a = i / 15, x = 60 + a * 130 + Math.sin(a * 6) * 18, y = 1180 - a * 330; return ov(x + (i % 2 ? 6 : -6), y, 4, 6, '#4b659c', '', 0, 'opacity=".75"'); }).join('') + K.ico('rabbit', 196, 828, 52);
    const pris = [[104, 700, 74], [70, 600, 40], [196, 832, 36], [120, 1010, 30], [90, 1100, 30], [150, 920, 26]]; let n = 0; for (let k = 0; k < 9000 && n < 58; k++) { const g1 = r() < .62, x = g1 ? 4 + r() * 216 : 826 + r() * 230, y = 130 + r() * 1360, R = 26 + r() * 26; if (!g1 && Math.abs(x - (936 - 30 * Math.sin(Math.PI * y / 1485))) < R + 42) continue; if (g1 && x + R > 236) continue; if (pris.every(q => dist(q, [x, y]) > q[2] + R * .8)) { pris.push([x, y, R]); F += D.sapinHaut(x, y, R, k % 91 + 1, { neige: r() < .8, c: '#2a5f63' }); n++; } }
    // la voiture : ses murs, son plancher, ses fenêtres
    const X0 = 262, W = 526, y0 = 128, y1 = 1262; F += K.f('flou14', rr(X0 - 6, y0, W + 30, y1 - y0 + 30, 20, '#1b2b4d', '', 0, 'opacity=".6"')) + D.fut(525, 1240, 40, 90, '#4a525f') + (() => { const [d, u] = lin([[0, '#4f1c30'], [.04, '#a3465f'], [.5, '#7a2f4a'], [.96, '#a3465f'], [1, '#4f1c30']], 0, 0, 1, 0); return d + rr(X0, y0 - 30, W, y1 - y0 + 30, 22, u, '#2f0f1c', 3); })() + rr(X0 + 8, y0 - 24, W - 16, y1 - y0 + 16, 16, 'none', D.LAITON, 2.6) + rr(X0 + 17, y0 - 14, W - 34, y1 - y0 - 4, 10, '#8a5a2f', '#3f2410', 2);
    F += suite(23, i => rr(X0 + 18, y0 - 12 + i * 48.6, W - 36, 47.6, 0, mele('#a87040', '#8a5a2f', r()), '#6b4524', 1)).join('') + K.texture(K.boite(X0 + 18, y0 - 12, W - 36, y1 - y0 - 8), 'bois', .5);
    F += suite(15, i => [X0 + 1, X0 + W - 17].map(x => { const [d, u] = lin([[0, '#fff3c4'], [.5, '#ffd675'], [1, '#fff3c4']]); return d + rr(x, Y(i) - 22, 16, 44, 4, u, '#4f1c30', 2); }).join('')).join('');
    // le tapis de l'allée
    F += K.f('ombreP', rr(486, y0 - 8, 78, y1 - y0 - 14, 4, '#7a2f4a', '#4f1c30', 2)) + rr(493, y0 - 2, 64, y1 - y0 - 26, 2, 'none', D.LAITON, 2) + suite(28, i => p(`M525 ${y0 + 12 + i * 40}l13 15l-13 15l-13 -15z`, i % 2 ? '#a3465f' : '#c98a4a', D.LAITON, 1.2)).join('');
    // les sièges : le dossier vers le bas, l'assise vers l'avant du train, la têtière de dentelle qui porte la lettre
    for (let k = 1; k <= N; k++) { const [x, y] = pos(k), [d, u] = lin([[0, '#4f9a86'], [.6, '#2f7565'], [1, '#1d5247']]), [e, v] = lin([[0, '#3c8a76'], [1, '#164238']]); F += K.f('ombreP', d + rr(x - 41, y - 28, 82, 48, 9, u, '#0f3a30', 2) + e + rr(x - 43, y + 14, 86, 14, 7, v, '#0f3a30', 2) + rr(x - 46, y - 18, 9, 38, 4, '#8a5a2f', '#3f2410', 1.4) + rr(x + 37, y - 18, 9, 38, 4, '#8a5a2f', '#3f2410', 1.4)) + rr(x - 19, y - 24, 38, 40, 7, '#fffdf4', '#cdb98a', 1.6); T += t(x, y - 4, LET[k], 27, K.ENC, 800); }
    // les numéros des deux premiers rangs, sur des plaques de laiton
    for (let k = 1; k <= VUS; k++) { const [x, y] = pos(k), a = x - 32; F += K.f('ombreP', ro(a, y - 20, 14.5, '#ffe7a0', '#7d5314', 2)); T += t(a, y - 20, k, 20, '#4a2e14', 800); }
    // la vie dans l'allée
    F += K.ico('cat', 525, 420, 56) + D.valise(525, 640, 44, 30, '#d3a24a') + K.ico('teddy-bear', 525, 850, 46) + K.ico('tangerine', 516, 1040, 24) + K.ico('tangerine', 536, 1058, 24);
    F += K.f('flou1', K.etoiles(110, 0, 130, 250, 1485, 8) + K.etoiles(110, 800, 130, 1050, 1485, 9));
    PLACES.forEach(([n], i) => { const [x, y] = pos(n); T += rouge(rr(x - 46, y - 31, 92, 62, 11, 'none', '#ff3b2e', 6) + ro(x + 31, y - 14, 15, K.ROUGE, '#fff', 2) + t(x + 31, y - 14, i + 1, 19, '#fff', 800)); });
    return { fond: F + B.fond + P.fond, trait: T + B.trait + P.trait }; },
  voir: ['Seules les places 1 à 8 ont leur numéro. Au-dessus des cases, le numéro de chaque billet.', 'Quatre places par rang : chaque rang finit par un multiple de 4.', 'Sur la solution, les ronds rouges donnent l\'ordre des lettres.'],
  solution: 'Le dernier siège d\'un rang porte un multiple de 4. ' + PLACES.map(([n, l]) => `${n} : rang ${Math.ceil(n / 4)}, siège ${(n - 1) % 4 + 1}, ${l}`).join('. ') + '.',
  pouces: ['Écris les numéros du troisième rang : 9, 10, 11 et 12.', 'Regarde le dernier siège de chaque rang : 4, 8, 12, 16… Continue.', 'Place 14 : le rang qui finit par 12 est plein, puis encore 2 sièges.'] };

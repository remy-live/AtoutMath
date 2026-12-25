// LE CALQUE DE MAMIE JO — « pose la baleine sur le phare » : une translation, au calque ou en comptant les carreaux.
//
// RÉMY, 25 décembre : « je préfère qu'on ne plie pas ». La page se pliait en accordéon ; la même phrase dit maintenant où poser le
// calque dessiné en bas : on compte les carreaux de la baleine à chaque point de la ligne, et on refait le même chemin depuis le phare.
import * as K from '../kit.mjs'; const { t, li, rr, ro, ov, p, g, suite, hasard, melange, rouge, n1, dist } = K;
const C = 46, MX = 65, MY = 150, MW = 20, MH = 13, QX = 60, QY = 852, QW = 13, QH = 8; // la carte et le calque, en carreaux de même taille
const REPERES = { phare: [14, 7], hut: [3, 2], volcano: [11, 3], 'palm-tree': [17, 2], 'moai': [5, 10], skull: [18, 11] }, BETES = { 'spouting-whale': [9, 4], crab: [2, 4], turtle: [6, 1], dolphin: [11, 7] };
const V = [REPERES.phare[0] - BETES['spouting-whale'][0], REPERES.phare[1] - BETES['spouting-whale'][1]]; // (5 ; 3)
// trois lignes de neuf points : chacune part de son dessin
const LIGNES = [['sun', 'PYRAMIDES', [[1, 1], [2, 2], [4, 1], [5, 2], [7, 2], [8, 1], [9, 1], [10, 2], [12, 2]], '#e08a1e', '2 8'], ['crescent-moon', 'CLAIRIERE', [[1, 6], [2, 5], [3, 6], [4, 5], [5, 3], [7, 4], [8, 6], [10, 5], [12, 4]], '#5a4fc4'], ['star', 'CHAPITEAU', [[2, 7], [3, 7], [4, 7], [5, 6], [6, 7], [7, 6], [8, 7], [9, 7], [10, 7]], '#c0367c', '13 8']];
const cle = (q) => q.join(','), SUR = new Map(); for (const [, m, P] of LIGNES) P.forEach((q, i) => SUR.set(cle([q[0] + V[0], q[1] + V[1]]), m[i]));
const pris = new Set(Object.values(REPERES).map(cle)); for (const k of SUR.keys()) if (pris.has(k)) throw Error('une lettre sous un repère : ' + k);
// des lettres ailleurs aussi, pour qu'une autre bête posée sur un autre repère ne donne rien de lisible
{ const r = hasard(41), libres = []; for (let x = 1; x < MW; x++) for (let y = 1; y < MH; y++) { const k = cle([x, y]); if (!SUR.has(k) && !Object.values(REPERES).some(([a, b]) => Math.abs(a - x) <= 1 && b - y <= 2 && b - y >= 0)) libres.push(k); } melange(r, libres).slice(0, 62).forEach((k, i) => SUR.set(k, 'ETSOANURLMCDPGBVFH'[Math.floor(r() * 18)])); }
const m = ([x, y]) => [MX + x * C, MY + y * C], c = ([x, y]) => [QX + x * C, QY + y * C];
const dessinR = (n, x, y, s) => n === 'phare' ? K.f(s > 50 ? 'ombre' : 'ombreP', K.phare(x, y, s * 1.15)) : K.ico(n, x, y - s * .44, s);
export default { n: 10, cle: 'p10', nom: 'Le calque de Mamie Jo', reponse: 'CLAIRIERE', teinte: '#8a5a22', dur: 4, niveau: '5', geste: 'glisser', materiel: 'du papier calque, ou un crayon pour compter',
  maths: ['translation', 'repérage sur un quadrillage'],
  cadre: [45, 130, 960, 640], finale: 'Le calque et la carte ont des carreaux de la même taille. On le glisse jusqu\'à ce que la *baleine* soit sur le *phare*, et l\'on lit les lettres sous la ligne de la *lune*. Sans papier calque, on compte les carreaux de la baleine à chaque point, et l\'on refait le même chemin depuis le phare : c\'est une *translation*.',
  phrase: 'Tes neuf morceaux disent quoi faire du calque de Mamie Jo : décalque-le, ou compte les carreaux.',
  verifier() { const b = BETES['spouting-whale'], f = REPERES.phare, L = LIGNES.find(l => l[0] === 'crescent-moon'); return L[2].map(([x, y]) => SUR.get(cle([x - b[0] + f[0], y - b[1] + f[1]])) || '?').join(''); },
  dessin() { const B = K.billet(this), P = K.planche(this, { cote: 70, gap: 12 }), r = hasard(8); let T = '', F = '';
    for (let i = 0; i < 9; i++) F += K.bois(-10, i * 168 - 10, 1070, 166, { c: K.mele('#7a4c28', '#94632f', r()), clous: false, ombre: 'ombreP' });
    // la carte : la mer, l'île, le quadrillage
    const W = MW * C, H = MH * C, cad = K.boite(MX, MY, W, H); F += K.f('ombre', K.f('dechire', rr(MX - 20, MY - 20, W + 40, H + 40, 6, '#f6e8c2', '#a5834a', 3))) + K.texture(K.boite(MX - 16, MY - 16, W + 32, H + 32), 'vieux', .3); let I = K.mer(cad, { c: [[0, '#2a9bb8'], [1, '#49bfc6']], k: .3, k2: .1 });
    const cote = K.courbe([[150, 250], [300, 190], [480, 215], [640, 180], [820, 200], [925, 290], [940, 440], [900, 560], [935, 660], [820, 715], [640, 690], [500, 722], [330, 700], [190, 712], [120, 610], [165, 480], [110, 360]]); const pre = K.courbe([[210, 300], [330, 250], [480, 270], [640, 238], [790, 258], [868, 330], [880, 440], [842, 550], [860, 630], [770, 660], [640, 636], [500, 664], [340, 646], [240, 650], [190, 580], [225, 480], [178, 380]]);
    I += K.f('flou14', p(cote, '#a6f3e0', '#a6f3e0', 46, 'opacity=".65"')) + p(cote, '#fff', '#fff', 9, 'opacity=".9"') + K.plage(cote, { r: .2, g: .15 }) + p(pre, '#a9d46d', '#7fb04c', 3) + K.texture(pre, 'taches', .18, 'multiply') + K.f('main', p('M560 262C520 340 610 400 580 470S470 560 520 660', 'none', '#46b7cf', 14)) + ov(430, 560, 50, 26, '#46b7cf', '#7fb04c', 3);
    F += K.rogne(cad, I + K.reflets(18, 70, 160, 980, 740, 4, .4)) + suite(MW + 1, i => li(MX + i * C, MY, MX + i * C, MY + H, '#173a52', 1.5, 'opacity=".5"')).join('') + suite(MH + 1, i => li(MX, MY + i * C, MX + W, MY + i * C, '#173a52', 1.5, 'opacity=".5"')).join('') + p(cad, 'none', '#5b3a1b', 4);
    for (const [k, L] of SUR) { const [x, y] = m(k.split(',').map(Number)); F += ro(x, y, 15, '#fffdf4', '#6b5a3a', 1.4, 'fill-opacity=".94"'); T += t(x, y, L, 20, K.ENC, 800); }
    for (const [n, q] of Object.entries(REPERES)) { const [x, y] = m(q); F += dessinR(n, x, y - 3, 74); T += K.pt(x, y, 5.5); }
    // le calque : une feuille presque transparente, le même quadrillage, des bêtes et trois lignes
    const w = QW * C, h = QH * C, cq = K.boite(QX - 12, QY - 12, w + 24, h + 24); F += K.f('ombre', p(cq, '#eef6fa', '#b9ccd6', 1.6, 'fill-opacity=".93"')) + K.texture(cq, 'grainclair', .3) + p(`M${QX + w - 26} ${QY - 12}h38v38Z`, '#cfdde5', '#b9ccd6', 1.4) + suite(QW + 1, i => li(QX + i * C, QY, QX + i * C, QY + h, '#7d9bab', 1.4, 'opacity=".75"')).join('') + suite(QH + 1, i => li(QX, QY + i * C, QX + w, QY + i * C, '#7d9bab', 1.4, 'opacity=".75"')).join('');
    F += K.f('ombreP', p(`M${QX + 210} ${QY - 34}h120l-8 40h-106z`, '#f4d67a', '#c9a640', 1, 'opacity=".85"'));
    for (const [n, , Pz, col, trait] of LIGNES) { const Q = Pz.map(c); F += Q.slice(1).map((q, i) => li(...Q[i], ...q, col, 3.4, trait ? `stroke-dasharray="${trait}"` : '')).join('') + K.ico(n, Q[0][0] - C * .94, Q[0][1], 40, { ombre: false }); T += Q.map(q => ro(...q, 8.5, '#fff', col, 4)).join(''); }
    for (const [n, q] of Object.entries(BETES)) { const [x, y] = c(q); F += K.ico(n, x, y - 27, 60); T += K.pt(x, y, 5.5); }
    // le bureau de la cartographe
    F += K.ico('compass', 758, 900, 104, { a: 12 }) + K.ico('pencil', 905, 930, 118, { a: 8 }) + K.ico('magnifying-glass-tilted-left', 775, 1075, 126) + K.ico('triangular-ruler', 935, 1100, 128, { a: 10 }) + K.ico('teacup-without-handle', 960, 1235, 74) + K.ico('old-key', 745, 1210, 78, { a: -20 });
    const but = LIGNES[1][2].map(([x, y]) => m([x + V[0], y + V[1]])); T += rouge(but.slice(1).map((q, i) => li(...but[i], ...q, K.ROUGE, 3.5, 'opacity=".8"')).join('') + but.map(q => ro(...q, 18, 'none', K.ROUGE, 4.5)).join('') + p(K.boite(MX + V[0] * C, MY + V[1] * C, w, h), 'none', K.ROUGE, 4, 'stroke-dasharray="12 9"'));
    return { fond: F + B.fond + P.fond, trait: T + B.trait + P.trait }; },
  voir: ['Le calque et la carte ont des carreaux de la même taille.', 'Trois lignes sur le calque : seule celle de la lune donne la clé. Les deux autres donnent PYRAMIDES et CHAPITEAU.', 'Avec une autre bête ou un autre repère, on ne lit rien.'],
  solution: `La phrase : « Prends la carte, pose la baleine sur le phare et lis la ligne de la lune. » On glisse le calque pour que les deux points rouges se touchent, ou l'on compte les carreaux : chaque point avance de ${V[0]} vers la droite et de ${V[1]} vers le bas. La ligne de la lune donne CLAIRIÈRE : c'est la clé du lieu suivant, la forêt.`,
  pouces: ['Relis ta phrase, puis cherche la baleine et le phare sur la page.', 'Décalque la baleine et la ligne de la lune, et glisse ta feuille jusqu\'au phare.', 'Sans calque : compte les carreaux de la baleine au premier point de la lune, et refais le même chemin depuis le phare.'] };

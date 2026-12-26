// LA PHRASE QUI COMPTE — les mots d'une phrase commencent comme un, deux, trois, quatre… À chaque sillon, un seul des trois mots continue. Le piège : s'arrêter à la première lettre (sentiers, silos
// et sapins commencent tous par S : il faut « si », comme six), ou prendre le nombre d'à côté. L'unicité : le mot de rang k a les deux premières lettres du nombre k ; verifier() n'en trouve qu'un par sillon.
const NOMBRES = ['un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze'], EXEMPLE = 'Une demoiselle trouve quelques cigales', DEBUT = 'Un dernier troupeau quitte';
const RANGS = [[['carottes', 'L'], ['citrouilles', 'P'], ['cochons', 'M']], [['silos', 'I'], ['sentiers', 'U'], ['sapins', 'O']], [['sillons', 'R'], ['souches', 'S'], ['semis', 'N']], [['haies', 'C'], ['huttes', 'T'], ['herbes', 'G']],
  [['neveux', 'A'], ['navets', 'I'], ['noyers', 'O']], [['douves', 'L'], ['dalles', 'S'], ['dindons', 'D']], [['oies', 'R'], ['oncles', 'E'], ['ormes', 'T']]];
const SIGNES = ['noir:carrot', 'noir:honeybee', 'noir:pear', 'noir:tulip', 'noir:snail', 'noir:cherries', 'noir:sunflower'], suit = (mot, k) => mot.toLowerCase().slice(0, 2) === NOMBRES[k].slice(0, 2);
const gouges = (K, x, y, w, h, n, g, f, e = 3, l = 34) => { const q = K.alea(g); return K.p(K.suite(n, () => { const X = x + q() * w, Y = y + q() * h, L = l * (.4 + q()), p = (X - 525) / 900 * 10; return `M${K.n1(X)} ${K.n1(Y)}q${K.n1(L / 2)} ${K.n1(-3 + q() * 6)} ${K.n1(L)} ${K.n1(p * (q() - .3))}`; }).join(''), 'none', K.o(e, '', f)); };
export default { nom: 'La phrase qui compte', reponse: 'PINTADE', dur: 3, maths: ['suite', 'nombres en lettres'], mecanisme: 'des mots qui commencent comme les nombres', monde: 'une affiche de comice agricole, gravée au lino', source: 'idée 31',
  police: 'londrina-solid', polices: ['ultra', 'rye'], C: { encre: '#1e3327', papier: '#f4e8c9', soleil: '#cc3f1b', rayon: '#f0b13c', creme: '#fff8e4', corr: '#1f4fc4' }, NB: { papier: '#ffffff', soleil: '#ffffff', rayon: '#e4e4e4', creme: '#ffffff' },
  consigne: '« Une demoiselle trouve quelques cigales. » Ces mots ne sont pas dans cet ordre par hasard ! Ceux de l’affiche non plus. À chaque sillon, un seul mot continue la phrase : garde sa lettre.', pouce: 'Récite la comptine des nombres, et regarde bien le début de chaque mot.',
  verifier: () => { for (const s of [EXEMPLE, DEBUT]) if (!s.split(' ').every(suit)) throw new Error('la phrase donnée ne compte pas : ' + s); const n0 = DEBUT.split(' ').length; return RANGS.map((R, i) => { const B = R.filter(([m]) => suit(m, n0 + i)); if (B.length !== 1) throw new Error('sillon ' + (i + 1) + ' : ' + B.length + ' mots'); return B[0][1]; }).join(''); },
  marque: (K, i) => K.ico(SIGNES[i], 0, 0, 50),
  feuille(K) { const E = K.encre, P = K.c('papier'), S = K.c('soleil'), R = K.c('rayon'), B = K.c('creme'), rug = K.fx.rugueux(5, .05), cx = 525, cy = 640;
    let s = K.fond(P);
    // Les rayons, taillés à la gouge, et le soleil.
    s += K.avec(rug, K.p(K.suite(22, i => { const a = Math.PI * (1 + (i + .22) / 22), b = Math.PI * (1 + (i + .78) / 22), L = 1100; return `M${cx} ${cy}L${K.n1(cx + L * Math.cos(a))} ${K.n1(cy + L * Math.sin(a))}L${K.n1(cx + L * Math.cos(b))} ${K.n1(cy + L * Math.sin(b))}Z`; }).join(''), R, 'stroke="none"'));
    s += K.avec(rug, K.ro(cx, cy, 370, P, 'stroke="none"') + K.ro(cx, cy, 352, S, K.nb ? K.o(4) : 'stroke="none"'));
    // Le titre, en bois gras, sur le ciel.
    s += K.t(80, 82, 'Énigme ' + K.n, 34, { F: 'rye', a: 'start', halo: P, he: 12 }) + K.points(842, 82, { pas: 32, signe: (x, y, p) => K.g(x, y, K.p('M0 -15C9 -8 9 6 0 15C-9 6 -9 -8 0 -15Z', p ? E : P, K.o(3))) });
    s += K.avec(rug, K.t(525, 172, 'LA PHRASE', 118, { F: 'ultra', halo: P, he: 22 }) + K.t(525, 282, 'QUI COMPTE', 108, { F: 'ultra', halo: P, he: 22 }));
    s += K.consigne(275, 352, 500, 190, { z: 31, lh: 1.17, a: 'center', v: 'center', f: K.nb ? E : B });
    // Le champ : sept sillons qui grandissent en s'approchant.
    const y0 = 640, hs = K.suite(7, i => 70 + i * 6), ys = hs.map((h, i) => y0 + hs.slice(0, i).reduce((a, b) => a + b, 0)), bas = y0 + hs.reduce((a, b) => a + b, 0), ter = K.nb ? '#ffffff' : E, cop = K.nb ? '#777777' : R;
    s += K.avec(rug, K.p(`M-40 ${y0 - 24}Q525 ${y0 - 34} 1090 ${y0 - 24}V1620H-40Z`, ter, K.o(5)));
    s += K.decor(RANGS.map((_, i) => gouges(K, -30, ys[i] + 2, 1090, 11 + i, 40 + i * 5, 31 + i, cop, 2.6 + i * .2, 30 + i * 5)).join(''));
    // Le début de la phrase, sur une planche plantée dans l'horizon.
    s += K.avec(K.fx.rugueux(3, .05), K.p('M118 556L930 548L944 622L108 630Z', B, K.o(6))) + K.t(525, 590, DEBUT + '…', 53, { w: 900 });
    RANGS.forEach((Rg, i) => { const y = ys[i], h = hs[i], k = .92 + .08 * i / 6, z = 38 + i * 1.6, yc = y + 15 + (h - 15) / 2, W2 = 408 * k; s += K.avec(K.fx.rugueux(4, .04, i + 2), K.p(`M${525 - W2} ${y + 17}L${525 + W2} ${y + 14}L${525 + W2 + 8} ${y + h - 3}L${525 - W2 - 8} ${y + h}Z`, P, K.nb ? K.o(2.4) : 'stroke="none"')) + K.ico(SIGNES[i], 525 - W2 + 38, yc, 46 + i * 1.5);
      Rg.forEach(([m, l], j) => { const x = 525 + [-290, -50, 200][j] * k, bon = suit(m, 4 + i); s += K.ro(x, yc, 21 + i * .4, S, K.o(3)) + K.t(x, yc + 1, l, 31, { w: 900, f: K.nb ? E : B }) + K.t(x + 32, yc, m, z, { w: 900, a: 'start' }) + (bon ? K.corr(K.r(x - 30, yc - 29, 226 * k, 58, 'none', 26, K.o(6, '', K.ROUGE))) : ''); }); });
    // Deux pieds de maïs, un de chaque côté : l'épi dans le ciel, les feuilles sur la terre.
    const feuille = (Y, c, L, H) => K.p(`M0 ${Y}C${c * L * .25} ${Y - H} ${c * L * .75} ${Y - H * 1.25} ${c * L} ${Y - H * .3}C${c * L * .66} ${Y - H * .72} ${c * L * .33} ${Y - H * .4} 0 ${Y + 34}Z`, E, K.o(3.4, '', P)) + K.p(`M${c * 7} ${Y + 4}C${c * L * .3} ${Y - H * .8} ${c * L * .65} ${Y - H} ${c * L * .86} ${Y - H * .6}`, 'none', K.o(2.6, '', P));
    const mais = (x, y, a, m) => K.g(x, y, K.avec(rug, K.p('M-40 800C-46 500 6 260 0 40', 'none', K.o(20)) + K.p('M-40 800C-46 500 6 260 0 40', 'none', K.o(3, '', P)) + K.g(-38, 0, feuille(720, 1, 44, 120) + feuille(560, -1, 60, 110)) + K.g(-28, 0, feuille(420, 1, 66, 150)) + K.g(-8, 0, feuille(260, -1, 66, 120) + feuille(150, 1, 46, 60))
      + K.p('M0 -190C52 -150 60 -20 30 70H-30C-60 -20 -52 -150 0 -190Z', R, K.o(7)) + K.suite(11, r => K.suite(4, c => { const w = [16, 34, 48, 57, 62, 64, 64, 62, 58, 54, 50][r]; return K.ov((c - 1.5) * w / 2.1 + (r % 2 ? 1 : -1), -164 + r * 20, w / 4.7, 8.6, B, K.o(3)); }).join('')).join('')
      + K.p('M-26 92C-92 26 -84 -70 -50 -128C-48 -50 -24 0 0 84C24 0 48 -50 50 -128C84 -70 92 26 26 92C12 108 -12 108 -26 92Z', E, K.o(3.4, '', P)) + K.p('M-58 -70C-60 -10 -46 40 -20 76M58 -70C60 -10 46 40 20 76', 'none', K.o(3, '', P))), 1, a);
    s += K.decor(mais(76, 500, -3) + `<g transform="translate(1050 0) scale(-1 1)">${mais(76, 488, -3)}</g>`);
    // La terre retournée, et les sept mottes où l'on écrit.
    s += K.decor(gouges(K, -30, bas + 12, 1100, 40, 60, 77, cop, 3.6, 60) + gouges(K, -30, 1440, 1100, 44, 40, 79, cop, 3.6, 60)) + K.avec(rug, K.p('M62 1290L988 1284L994 1466L56 1470Z', P, K.nb ? K.o(3) : 'stroke="none"') + K.p('M-40 1500L1090 1496V1620H-40Z', P, 'stroke="none"'));
    return s + K.cases(1360, { cote: 92, jeu: 24, rx: 4, fond: B, F: 'ultra', marque: 36, z: 56 }) + K.pied({ z: 21, w: 400 }); },
  etapes: ['Un, deux, trois, quatre… Une DEmoiselle TRouve QUelques CIgales : chaque mot commence comme un nombre, dans l’ordre.', 'Après « Un dernier troupeau quitte », il faut donc cinq, six, sept, huit, neuf, dix, onze : CItrouilles, SIlos, SEmis, HUttes, NEveux, DIndons, ONcles.', 'La première lettre ne suffit pas : « sapins » ne va ni avec six, ni avec sept.'] };

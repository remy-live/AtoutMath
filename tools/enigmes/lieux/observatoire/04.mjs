// LE CHIFFRE DE L'ASTRONOME — le rang x de chaque lettre est devenu 3x + 2 : on remonte la machine, on ôte 2 et l'on partage en 3.
import * as K from '../kit.mjs'; import * as D from './decor.mjs'; const { t, li, rr, ro, ov, p, g, suite, hasard, rouge, ABC, rang } = K;
const CODE = [20, 47, 44, 11, 62, 29, 47, 44];
export default { n: 4, cle: 'p04', nom: 'La machine à chiffrer', reponse: 'FONCTION', teinte: '#8a4a1e', dur: 3, niveau: '3', geste: 'décrypter', materiel: 'un crayon',
  maths: ['fonction affine', 'antécédent', 'équation'],
  phrase: 'La machine change le rang x d\'une lettre en 3x + 2. Huit nombres en sont sortis : retrouve les lettres de départ.',
  verifier() { return CODE.map(c => { const l = [...ABC].filter(L => 3 * rang(L) + 2 === c); if (l.length !== 1) throw Error('nombre sans lettre : ' + c); return l[0]; }).join(''); },
  dessin() { const B = K.billet(this, { z: 25 }), P = K.planche(this, { hm: 56, cote: 82, gap: 18, marque: (i, x, y) => ({ fond: K.f('ombrePC', rr(x - 38, y - 25, 76, 50, 4, '#fffdf4', '#c9a968', 1.6)) + suite(5, j => ro(x - 28 + j * 14, y - 19, 2.2, '#c9a968')).join('') + suite(5, j => ro(x - 28 + j * 14, y + 19, 2.2, '#c9a968')).join(''), trait: t(x, y + 1, CODE[i], 31, this.teinte, 800) }) }), r = hasard(4); let T = '';
    // l'atelier en plein jour : la grande verrière, l'établi
    let F = D.DEFS + K.cielD(760, [[0, '#a9dcf2'], [.6, '#dff2f4'], [1, '#fbf3dc']]) + K.nuage(200, 250, .8) + K.nuage(850, 220, .9) + K.nuage(560, 330, .5, { o: .8 });
    F += D.chaine(560, 170, 6, '#8fb2c9', 5, { neige: .4, w: 2.2 }) + K.f('flou1', p('M-10 540Q200 470 420 520T800 510T1060 540V800H-10Z', '#8fbf86', '')) + D.foret(-20, 1070, 590, 80, 30, '#5f9a74', 8) + D.coupole(880, 500, 46, { phi: 20, lunette: false, lum: false });
    const bat = '#3f6b60', [Dv, uv] = K.lin([[0, K.clair(bat, .35)], [1, K.mele(bat, '#12302a', .3)]], 0, 0, 1, 0); F += Dv + K.f('ombreC', suite(6, i => rr(i * 208 - 6, 0, 14, 640, 0, uv)).join('') + suite(4, i => rr(0, 120 + i * 150, 1050, 10, 0, uv)).join('')) + D.jour([[0, 130], [420, 130], [760, 1200], [200, 1200]], .3) + D.jour([[620, 130], [800, 130], [1050, 700], [1050, 1000]], .25);
    F += K.f('ombreC', rr(-10, 612, 1070, 26, 0, '#c79a63', '#8a6232', 2));
    { const [E, v] = K.lin([[0, '#f3e2bf'], [1, '#e3cb9a']]); F += E + rr(0, 638, 1050, 860, 0, v) + D.carreaux(0, 640, 1050, 340, '#efdfbd', 86, { gr: 8 }); } F += '';
    // l'établi, vu de trois quarts : il reçoit la machine et les outils
    F += suite(4, i => K.bois(-12, 1098 + i * 98, 1074, 97, { c: K.mele('#b9824c', '#a06c3a', r()), clous: false, ombre: 'ombrePC', nu: true })).join('') + K.texture(K.boite(0, 1098, 1050, 390), 'bois', .6) + K.f('flou7', rr(0, 1098, 1050, 26, 0, '#4a2a10', '', 0, 'opacity=".4"'));
    // la machine : un grand meuble de laiton, ses engrenages qui tournent dehors
    F += D.engrenage(70, 560, 92, 22, D.CUIVRE, 8) + D.engrenage(985, 520, 108, 26, D.LAITON, 3, { trous: 6 }) + D.engrenage(1000, 700, 72, 18, D.CUIVRE, 5) + D.engrenage(50, 712, 66, 16, D.LAITON, 2) + D.engrenage(330, 206, 66, 18, D.LAITON, 6) + D.engrenage(448, 190, 50, 14, D.CUIVRE, 9) + D.engrenage(742, 198, 58, 16, D.LAITON, 4);
    F += D.feuille(88, 232, 874, 578, { r: 28 }) + suite(15, i => D.rivet(148 + i * 53.9, 249, 4.8) + D.rivet(148 + i * 53.9, 793, 4.8)).join('') + rr(116, 270, 818, 502, 16, 'none', D.ombre(D.LAITON, .5), 2.4) + rr(119, 273, 812, 496, 14, 'none', K.clair(D.LAITON, .6), 1.6);
    // la règle, en haut : 3x + 2 ; dessous, un exemple, de la lettre A au nombre 5
    F += D.plaque(525, 344, 470, 108, { e: 8 }); T += K.ligne(525, 346, ['x', 'devient', '3x + 2'], 51, this.teinte, 800);
    const Xs = [202, 363.5, 525, 686.5, 848], ym = 532;
    const fl = (a, b) => [['#5a3413', 13], ['#fff3cf', 7]].map(([c, e]) => p(`M${a} ${ym}H${b - 6}M${b - 19} ${ym - 14}L${b - 4} ${ym}L${b - 19} ${ym + 14}`, 'none', c, e)).join(''); F += fl(268, 300) + fl(431, 461) + fl(591, 623) + fl(753, 784);
    const fen = (x, s, c, z) => { F += K.f('ombrePC', ro(x, ym, 62, D.ombre(D.LAITON, .3))) + ro(x, ym, 51, '#fffdf4') + D.anneau(x, ym, 63, 50); T += t(x, ym + 1, s, z || 58, c, 800); }, roue = (x, s, a) => { F += D.engrenage(x, ym, 67, 16, '#e7bd62', a, { trous: 0 }) + ro(x, ym, 45, '#fff8e2', D.ombre(D.LAITON, .5), 2); T += t(x, ym + 1, s, 40, '#a4452a', 800); };
    fen(Xs[0], 'A', this.teinte); fen(Xs[2], '3', K.ENC); fen(Xs[4], '5', K.ENC); roue(Xs[1], '× 3', 0); roue(Xs[3], '+ 2', 6);
    F += [Xs[0], Xs[4]].map(x => D.plaque(x, 640, 156, 50, { e: 4, vis: false, r: 9 })).join(''); T += t(Xs[0], 641, 'rang x = 1', 24, K.ENC, 700) + t(Xs[4], 641, 'il sort 5', 25, K.ENC, 700);
    F += suite(3, i => D.cadran(425 + i * 100, 694, 34, [.3, .62, .8][i], { n: 20 })).join('') + [[202, 720], [848, 720]].map(([x, y], i) => K.f('ombreC', rr(x - 40, y - 8, 80, 16, 8, '#5a3413', '#2b1206', 1.6) + li(x, y, x + (i ? 24 : -22), y - 34, '#8f98a8', 8) + ro(x + (i ? 24 : -22), y - 38, 11, '#c0392b', '#7a1f16', 1.6))).join('');
    // l'alphabet et ses rangs, sur une casse d'imprimeur
    F += D.panneau(34, 842, 982, 252, { c: '#7a4426', r: 16 }); [...ABC].forEach((L, i) => { const w = 70.6, x = 66 + (i % 13) * w + w / 2, y = 868 + Math.floor(i / 13) * 102; F += K.f('ombrePC', rr(x - 32, y, 64, 94, 7, '#fffaf0', '#8a6232', 2)) + rr(x - 32, y + 53, 64, 1.8, 0, '#d8bf8c'); T += t(x, y + 28, L, 37, this.teinte, 800) + t(x, y + 73, i + 1, 28, K.ENC, 700) + (CODE.includes(3 * i + 5) ? rouge(rr(x - 32, y, 64, 94, 7, 'none', K.ROUGE, 5)) : ''); });
    // sur l'établi : ce qu'il faut pour régler une machine
    F += D.engrenage(118, 1192, 60, 16, D.LAITON, 7) + D.engrenage(222, 1226, 40, 12, D.CUIVRE, 3) + K.ico('wrench', 352, 1200, 104, { a: 20 }) + K.ico('screwdriver', 482, 1202, 100, { a: -12 }) + D.vis(560, 1160, 13, 20) + D.vis(588, 1232, 13, 80) + D.vis(612, 1176, 13, 130) + K.ico('magnifying-glass-tilted-left', 716, 1200, 116) + K.ico('hammer', 838, 1204, 104, { a: 14 }) + D.longueVue(950, 1218, .52, -52);
    return { fond: F + B.fond + P.fond, trait: T + B.trait + P.trait }; },
  voir: ['L\'exemple de la machine : A a le rang 1, il en sort 5.', 'Les huit nombres sont au-dessus des cases. Le même nombre revient quand la même lettre revient.'],
  solution: 'On fait le chemin à l\'envers : on enlève 2, puis on divise par 3. 20 donne 6, F ; 47 donne 15, O ; 44 donne 14, N ; 11 donne 3, C ; 62 donne 20, T ; 29 donne 9, I ; 47, O ; 44, N.',
  pouces: ['A est la lettre 1 : 3 × 1 + 2 = 5. Quel nombre sortirait pour B ?', 'Pour revenir en arrière, défais d\'abord la dernière chose que la machine a faite.', 'Enlève 2, puis divise par 3 : 20 devient 18, puis 6. Quelle lettre a le rang 6 ?'] };

// L'OUVERTURE — la futaie au petit matin : le soleil passe entre les troncs, un ruisseau descend vers nous, une biche s'est arrêtée.
import * as K from '../kit.mjs'; import * as D from './decor.mjs'; import { lieu } from '../lieux.mjs'; const { p, li, rr, ro, ov, g, suite, hasard, mele, n1 } = K;
const LX = 640, LY = 452; // là où le soleil arrive au bout du sous-bois
const paysage = () => { const r = hasard(8); let F = K.cielD(900, [[0, '#1c4229'], [.3, '#4b8442'], [.55, '#c8dc86'], [.66, '#f3f0b6'], [1, '#6f9c48']]) + K.halo(LX, LY, 520, '#fffbd6', 1) + K.halo(LX, LY, 240, '#ffffff', .9);
    // les feuillages lointains, puis trois rangs de troncs : chacun plus foncé et plus large que celui de derrière
    F += K.f('flou7', D.feuillage(300, 60, 460, 150, 420, 3, ['#2c5a30', '#3b7439', '#5a9a44', '#86bd52'], 34) + D.feuillage(900, 90, 300, 190, 300, 5, ['#3b7439', '#5a9a44', '#8fc55a', '#c4e07a'], 34));
    const rang = (n, y0, w0, c, o, gr) => { const q = hasard(gr); return `<g opacity="${o}">` + suite(n, i => { const x = 1100 * (i + .5) / n - 25 + (q() - .5) * 700 / n; return Math.abs(x - LX) < 46 ? '' : D.troncLoin(x, y0 + (q() - .5) * 14, w0 * (.75 + q() * .5), y0 + 20, c, i + gr); }).join('') + '</g>'; };
    F += K.f('flou3', rang(24, 520, 13, '#b5c987', .8, 4)) + K.f('flou1', rang(15, 548, 21, '#8ea766', .85, 9)) + K.halo(LX, LY + 20, 330, '#fffbe0', .75);
    // le sol, de la lumière vers l'ombre
    const sol = 'M0 560Q160 520 330 536T640 520T900 538T1050 520V1485H0Z', [G1, u1] = K.lin([[0, '#c9dc7c'], [.1, '#8db850'], [.24, '#4d7f36'], [.4, '#2f5a2a'], [1, '#1f3f1f']]); F += G1 + p(sol, u1, '') + K.textureM(sol, 'solF', .55, 'soft-light') + D.herbes(170, 0, 560, 1050, 640, 3, ['#7fae48', '#a9cf62', '#6a9a3e'], 15);
    F += rang(8, 580, 36, '#5f6f45', 1, 21);
    // le ruisseau : du fond lumineux jusqu'au premier plan
    const eau = 'M640 536C632 556 604 566 600 586S566 616 548 640S560 690 566 716S520 780 500 812S470 860 462 900H912C900 860 868 824 830 794S748 730 716 700S664 650 668 622S690 588 682 566S660 548 660 536Z', [G2, u2] = K.lin([[0, '#fdfbdc'], [.2, '#bfe0c0'], [.55, '#5fa9a0'], [1, '#2f7a80']]);
    F += K.f('main', p(eau, '#46652f', '#46652f', 11, 'opacity=".7"')) + K.f('main', G2 + p(eau, u2, '#e9f6d8', 2.5)) + K.texture(eau, 'caustique', .5) + K.rogne(eau, K.reflets(44, 540, 580, 860, 870, 6, .7, '#fffde0'));
    F += [[598, 604, 20, 11], [700, 640, 24, 13], [560, 668, 26, 15], [676, 690, 22, 13], [610, 738, 34, 19], [742, 742, 36, 20], [560, 790, 40, 23], [700, 800, 44, 25], [822, 812, 46, 26]].map(([x, y, a, b], i) => D.pierre(x, y, a, b, i + 3, ['#a3a89a', '#8f968c', '#b4b3a2'][i % 3]).s).join('');
    F += D.herbes(260, 0, 640, 540, 850, 7, ['#3f7f35', '#5a9e3f', '#8cc152', '#2f6a30'], 24) + D.herbes(170, 770, 620, 1050, 850, 8, ['#3f7f35', '#5a9e3f', '#8cc152', '#2f6a30'], 24, (x, y) => x > 700 + (y - 620) * .55);
    // la biche, dans la clarté, et son faon
    F += D.auSol(500, 612, 44, 7, .35) + K.ico('deer', 502, 566, 108, { ombre: false, m: 1 }) + K.ico('deer', 424, 602, 56, { ombre: false, m: 1 });
    // les rais, entre les troncs
    F += [[430, 560, 150], [560, 800, 60], [650, 840, 330], [820, 700, 640], [930, 600, 860], [300, 640, -40]].map(([X, Y, x], i) => D.rai([LX + 210 - (i % 3) * 30, -60], [x + 30, 800], 16, 46 + (i % 2) * 22, .5, '#fff6c2')).join('');
    // le premier plan : un grand tronc de chaque côté, la mousse, les fougères
    F += D.tronc(964, 838, 150, 900, { gr: 4, l: -1, c: '#7d5c3f' }) + D.branche(905, 330, 770, 262, 26, '#6b4d35', .12) + D.feuillage(790, 232, 86, 50, 150, 12, ['#23562a', '#347436', '#52953f', '#9ccc56'], 19) + K.ico('owl', 838, 244, 78);
    F += D.tronc(20, 850, 92, 420, { gr: 9, l: 1, c: '#6d523a' }).replace(/^/, '<g>') + '</g>';
    F += D.feuillage(40, 420, 130, 60, 230, 21, ['#143a1e', '#1f5128', '#2f7034', '#4c9040'], 24) + D.feuillage(1010, 60, 170, 120, 330, 14, ['#143a1e', '#1f5128', '#347436', '#6cab45', '#a9d25e'], 26);
    F += D.rondin(196, 792, 250, 56, '#7a5a3e') + K.ico('chipmunk', 372, 730, 76) + K.ico('hedgehog', 236, 712, 62);
    F += D.fougere(96, 838, 1.05, 3) + D.fougere(1010, 852, .95, 6, -1) + D.fougere(478, 858, .62, 8) + D.fougere(800, 858, .6, 12) + D.petitChampi(238, 852, 1.3, 0) + D.petitChampi(284, 858, .95, 0) + D.petitChampi(900, 806, 1.1, 1) + D.petitChampi(858, 822, .8, 1) + D.fleurettes(60, 100, 640, 540, 850, 5, (x, y) => (y < 740 || y > 838) && Math.hypot(x - 236, y - 712) > 52 && Math.hypot(x - 372, y - 730) > 56 && Math.hypot(x - 260, y - 830) > 76 && (x < 440 || y > 640));
    return { fond: D.foret(F + D.poussiere(90, 300, 180, 930, 760, 4) + K.ico('butterfly', 700, 372, 34, { a: 18 })) }; };
export default { ...K.pageOuverture(lieu('foret'), paysage, { f: '#ffffff', fh: '#ffffff', halo: '#0f2b17' }), conseils: ['*Matériel de tout le lieu* : une règle, une équerre et un compas ; le compas ne sert qu\'à la page 5, et l\'on peut s\'en passer.', '*Trois pages se tracent* (5, 7 et 10) : un trait fin au crayon suffit, les points rouges disent où poser la règle.'] };

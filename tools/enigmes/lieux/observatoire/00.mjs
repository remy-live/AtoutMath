// L'OUVERTURE — le soir tombe sur la montagne : la coupole s'ouvre, la voie lactée se lève. Au loin, le château d'où l'on vient.
import * as K from '../kit.mjs'; import { lieu } from '../lieux.mjs'; import * as D from './decor.mjs'; const { p, li, rr, ro, ov, g, suite, hasard } = K;
const paysage = () => { const r = hasard(12); let F = D.DEFS + K.cielD(760, [[0, '#23276a'], [.3, '#4a3f95'], [.55, '#9a5ca6'], [.76, '#ee8f86'], [.92, '#ffcf92'], [1, '#ffe7b4']]);
    F += D.voie('M330 520C520 380 700 240 830 120S1010 -40 1080 -110', 170, { o: .6, s: .5 }) + D.semis(150, 0, 0, 1050, 470, 4, { libre: (x, y) => !(y < 185 && x < 925) && !(y < 330 && x < 650) });
    F += D.comete(935, 330, 190, -32, .8) + K.halo(180, 690, 460, '#ffe2a0', .75);
    F += K.nuage(120, 560, .8, { c: '#ffd0b4', b: '#d6869c', o: .75 }) + K.nuage(420, 610, .6, { c: '#ffdcb8', b: '#e39a98', o: .75 }) + K.nuage(985, 560, .7, { c: '#f7b7b0', b: '#b06a9c', o: .7 });
    F += D.chaine(740, 250, 6, '#a27cb4', 6, { neige: .36, cn: '#ffe6d8', cno: '#c79ac4', m: -1, w: 2 }) + K.f('flou1', p('M-10 742Q150 640 300 690T620 700T1060 660V900H-10Z', '#8a6aa8', ''));
    // le château, tout petit : l'histoire dit que l'on vient de son donjon
    F += K.f('ombreP', g(176, 684, [[-56, 40, 22], [-26, 62, 26], [6, 104, 34], [42, 52, 24]].map(([x, h, w]) => rr(x, -h, w, h + 10, 0, '#5d4a80', '#473768', 1) + suite(4, i => rr(x + i * w * .27, -h - 7, w * .16, 8, 0, '#5d4a80')).join('') + rr(x + w / 2 - 2.5, -h * .62, 5, 9, 2, '#ffd98a')).join('') + rr(-62, -24, 134, 34, 0, '#5d4a80') + li(23, -110, 23, -134, '#473768', 2) + p('M24 -134l17 5l-17 6Z', '#c0476a', '')));
    F += D.foret(-20, 330, 772, 84, 16, '#5b5a8e', 3, { y: u => 14 * u }) + D.foret(880, 1070, 760, 90, 9, '#5b5a8e', 5);
    // la colline, l'observatoire et le chemin
    const col = 'M-10 880V812Q180 760 380 764Q520 700 720 700Q930 704 1060 760V1500H-10Z', [Dc, uc] = K.lin([[0, '#5c6f7c'], [.16, '#44596f'], [.3, '#7f86ad'], [1, '#c9c4e0']]); F += Dc + p(col, uc, '') + K.texture(col, 'taches', .4);
    F += p('M700 716Q660 742 560 766T330 880H470Q560 810 650 780T742 716Z', '#d9b48f', '#a98468', 2) + suite(9, i => ov(690 - i * 36, 728 + i * 13.5, 9 + i, 3 + i * .5, '#b98f70')).join('');
    F += D.coupole(735, 580, 196, { phi: -32, a: -108, h: .7, c: '#e3e6f2', m: '#f0ddc6' });
    F += K.f('ombreP', [[520, 790], [612, 762], [428, 838]].map(([x, y], i) => K.halo(x, y - 40, 46, '#ffe08a', .9) + li(x, y, x, y - 34, '#3a2f4a', 4) + rr(x - 7, y - 50, 14, 17, 3, '#ffe9a0', '#3a2f4a', 2)).join(''));
    F += D.sapin(985, 850, 230, '#2f4f5e', 8) + D.sapin(1040, 872, 170, '#2a4656', 11) + D.sapin(900, 860, 130, '#35566a', 4) + D.sapin(38, 880, 190, '#2f4f5e', 6) + D.sapin(118, 884, 120, '#35566a', 9);
    F += D.lunette(254, 772, .3, -52, { pied: 210 }) + K.ico('owl', 1000, 616, 54) + K.ico('cat', 340, 826, 46);
    return { fond: F }; };
export default { ...K.pageOuverture(lieu('observatoire'), paysage, { f: '#ffffff', fh: '#ffffff', halo: '#1f2160' }), conseils: ['*Matériel* : une règle, un crayon, et une calculatrice pour la page 5 (mode degré).', '*De vraies distances* : celles de la page 2 sont mesurées au plus près de la Terre (en moyenne pour la Lune), et la vitesse de la lumière de la page 9 est arrondie.'] };

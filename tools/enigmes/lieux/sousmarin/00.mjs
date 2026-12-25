// L'OUVERTURE — le Nautilus de Mamie Jo passe au-dessus du récif, en pleine eau claire.
import * as K from '../kit.mjs'; import { lieu } from '../lieux.mjs'; import * as D from './decor.mjs'; const { p, li, ro, suite, hasard } = K;
const paysage = () => { const r = hasard(8); let F = D.DEFS + D.eau(K.boite(0, 0, 1050, 1485), { c: [[0, '#d9fbf1'], [.14, '#9ceae2'], [.36, '#4fc4cd'], [.6, '#2795b0'], [1, '#1f7f9c']], t: .22, lx: 760, o: .5, n: 13 });
    // la surface, vue d'en dessous
    F += K.texture(K.boite(0, 0, 1050, 90), 'caustique', .8) + K.halo(800, -20, 330, '#ffffff', .95) + suite(9, i => p(`M${i * 130 - 40} ${10 + (i % 3) * 9}q40 -10 80 0t80 0`, 'none', '#ffffff', 4, 'opacity=".6"')).join('');
    // les lointains : une ville de roches, une épave, un banc qui file
    F += K.f('flou1', D.crete(690, 60, '#63c9cd', 4) + `<g opacity=".55">${D.epave(905, 700, 250, '#4f8f98', { a: 9 })}</g>` + D.crete(728, 46, '#46b2bd', 9)) + D.banc(34, 210, 440, 120, 44, 20, '#2f8fa6', 1, 5, { s: 'none' }) + D.banc(22, 905, 380, 90, 40, 22, '#f2b23c', -1, 11);
    F += D.meduse(985, 505, 34, '#ffb0cf', 4) + D.meduse(70, 560, 26, '#d9b8ff', 9) + D.meduse(925, 590, 20, '#fff0b8', 6);
    F += D.nautilus(548, 548, .84, { a: -5, oeil: K.ico('cat', 742, 246, 72, { ombre: false }) }) + D.bulles(26, 40, 420, 150, 620, 6, { r: 12 }) + D.bulles(24, 150, 330, 1000, 760, 3);
    // le récif : trois plans, du sable, un scaphandrier qui salue
    F += D.crete(790, 34, '#2f9aa8', 14) + D.algue(330, 850, 150, '#2f9a8a', 3) + D.algue(760, 850, 170, '#2f9a8a', 8) + D.corail(610, 850, 110, '#e98fb4', 7) + D.sable(806, 12, 4, { bas: 1500 });
    F += K.rocher(1010, 880, 260, 190, 5, '#5f97a0') + K.rocher(10, 890, 200, 120, 8, '#5f97a0') + D.corail(905, 850, 150, '#ef6a52', 3) + D.boule(800, 852, 42, '#e6a0c0', 4) + D.corail(700, 856, 84, '#f3a83e', 5) + D.varech(985, 770, 210, '#8fae3e', 6) + D.varech(1025, 800, 150, '#6f9a3a', 9) + D.boule(268, 850, 30, '#f0b35c', 2) + D.corail(58, 800, 120, '#f0803c', 11) + K.ico('spiral-shell', 480, 838, 34, { a: 20 }) + K.etoileMer(560, 850, 20, 12, '#ef7f4a') + K.ico('crab', 398, 838, 46);
    F += D.scaphandrier(180, 862, .92, { bg: 28, bd: 128, pli: 24, tuyau: 'M14 -200C50 -250 30 -300 70 -340S150 -360 230 -330' }) + D.bulles(9, 178, 560, 214, 650, 12, { r: 9 });
    return { fond: F }; };
export default { ...K.pageOuverture(lieu('sousmarin'), paysage, { fh: '#063a4c', wh: 600 }), conseils: ['*Matériel* : un crayon et une gomme suffisent. Aucune page ne demande de calculatrice.', '*À la page 10*, il faut la phrase : sans elle, on ne sait pas par quoi remplacer x.'] };

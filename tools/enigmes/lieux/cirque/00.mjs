// L'OUVERTURE — le cirque au crépuscule, juste avant la parade.
import * as K from '../kit.mjs'; import { lieu } from '../lieux.mjs'; import * as D from './decor.mjs'; const { p, li, ro, ov, rr, f, suite, hasard } = K;
const paysage = () => { const r = hasard(5); let F = K.cielD(760, [[0, '#1d1850'], [.32, '#4b2c78'], [.6, '#a8487f'], [.82, '#f0835f'], [1, '#ffcf8a']]) + K.etoiles(34, 20, 8, 830, 60, 4, '#fff3cf') + K.etoiles(16, 20, 330, 560, 420, 8, '#fff3cf') + K.etoiles(26, 650, 150, 1035, 330, 6, '#fff3cf') + K.halo(925, 120, 150, '#ffeeb8', .5);
    F += (() => { const [d, u] = K.rdl([[0, '#fffbe6'], [.7, '#ffeeb8'], [1, '#f0cf86']], .4, .35, .7); return d + p('M925 66a54 54 0 1 0 50 74a44 44 0 0 1 -50 -74Z', u, ''); })() + f('flou7', [[330, 452, 170, 15, '#e88a8a', .5], [400, 470, 120, 10, '#f3a48a', .5], [905, 402, 190, 14, '#d9748a', .5], [820, 420, 110, 9, '#f0958a', .45], [60, 372, 150, 13, '#b45a92', .55], [980, 560, 160, 10, '#ffc59a', .5]].map(([a, b, c, d, e, o]) => ov(a, b, c, d, e, '', 0, `opacity="${o}"`)).join(''));
    // au loin : les collines, les toits du village, une grande roue
    F += K.colline(640, 26, '#5b3568', 4, 5, 760) + K.colline(676, 18, '#41295a', 9, 6, 780) + K.halo(165, 545, 210, '#ffb87a', .4) + D.grandeRoue(165, 545, 118);
    F += K.f('flou1', suite(26, i => { const x = 330 + i * 30 + r() * 12, h = 26 + r() * 36; return p(`M${K.n1(x - 13)} 702L${K.n1(x)} ${K.n1(702 - h)}L${K.n1(x + 13)} 702Z`, '#2f2050', ''); }).join(''));
    // le pré, l'allée de terre battue
    const [E, v] = K.lin([[0, '#4b6a4a'], [.35, '#33523f'], [1, '#1f3632']]); F += E + p('M0 700Q260 682 520 690T1050 696V1485H0Z', v, '') + K.textureM('M0 700Q260 682 520 690T1050 696V1485H0Z', 'sable', .5, 'soft-light');
    F += (() => { const [d, u] = K.lin([[0, '#f0c07a'], [.5, '#c48f56'], [1, '#8a5c3e']]); return d + f('main', p('M596 760H702Q716 810 860 900H330Q560 820 596 760Z', u, '')) + K.texture('M596 760H702Q716 810 860 900H330Q560 820 596 760Z', 'grain', .5); })();
    // le chapiteau, une petite tente à côté, les guirlandes
    F += f('flou7', ov(650, 772, 350, 26, '#120c26', '', 0, 'opacity=".6"')) + D.chapiteau(650, 768, 640, 400, { nuit: true, n: 18 });
    F += D.guirlande(650, 372, 1066, 470, 34, 15, 5) + D.guirlande(650, 372, 250, 560, 40, 15, 5);
    // le fil, et celui qui rentre du train
    F += D.guirlande(-10, 640, 250, 560, 14, 9, 5) + rr(245, 548, 9, 232, 3, '#6b4524', '#2f1c10', 1.4);
    F += li(650, 366, 1060, 318, '#1a1030', 3.4) + li(650, 365, 1060, 317, '#e6bd7c', 1.4) + D.funambule(842, 343, .74, { a: -3 });
    F += D.roulotte(150, 808, .92, '#1f7f78', { nuit: true }) + D.roulotte(925, 812, .86, '#6a4a9a', { nuit: true, m: true, toit: '#d08a1e' });
    // devant la porte : ceux qui arrivent
    F += K.halo(650, 800, 190, '#ffd98a', .5) + D.loyal(690, 838, .62) + D.ballon(782, 838, 25, '#c0392b') + D.tabouret(465, 846, 92, 50, '#c0392b') + K.ico('poodle', 465, 752, 82, { m: 1 }) + K.herbe(290, 860, 1.1, '#2f5a42') + K.herbe(1010, 852, 1.2, '#2f5a42', 3) + K.herbe(20, 850, 1.2, '#2f5a42', 5);
    return { fond: F }; };
export default { ...K.pageOuverture(lieu('cirque'), paysage, { f: '#fff6e0', fh: '#ffeccb', halo: '#1a1244', haloHistoire: false }), conseils: ['*Un compas* sert aux pages 1, 2 et 8, *une calculatrice* aide à la page 9.', '*Du papier calque* rend la page 10 facile : on calque les huit numéros du disque, et l\'on tourne.'] };

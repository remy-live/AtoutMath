// LES CADRANS — le tableau de bord en gros plan : chaque cadran parle en écriture scientifique, chaque étiquette en nombre décimal.
import * as K from '../kit.mjs'; import * as D from './decor.mjs'; const { t, li, rr, ro, p, g, suite, hasard, rouge, rad } = K;
const CAD = [['3,2', 3], ['3,2', -3], ['4,05', 2], ['4,05', 4], ['7', -2], ['7', 5], ['1,8', -1], ['1,8', 4]];
// à côté de chaque bonne valeur, celle qu'on trouve en se trompant d'une puissance (ou en ajoutant des zéros derrière la virgule)
const ETIQ = [['40 500', 'P'], ['0,032', 'S'], ['18 000', 'E'], ['32 000', 'T'], ['0,07', 'L'], ['700 000', 'A'], ['4 050', 'O'], ['0,18', 'C'], ['405', 'M'], ['0,007', 'N'], ['3 200', 'R'], ['180 000', 'I'], ['0,018', 'B'], ['405 000', 'U'], ['0,0032', 'E'], ['70 000', 'D']];
const lire = (s) => +s.replace(/\s/g, '').replace(',', '.'), signe = (e) => String(e).replace('-', '−');
const X = i => 153 + (i % 4) * 248, Y = i => 486 + Math.floor(i / 4) * 246, R = 99, EX = j => 158 + (j % 4) * 245, EY = j => 935 + Math.floor(j / 4) * 93.5;
export default { n: 1, cle: 'p01', nom: 'Les cadrans', reponse: 'REMPLACE', teinte: '#a4552a', dur: 2, niveau: '4', geste: 'associer', materiel: 'un crayon',
  maths: ['écriture scientifique', 'puissances de 10'],
  phrase: 'Chaque cadran affiche un nombre en écriture scientifique. L\'étiquette qui porte le même nombre te donne sa lettre.',
  verifier() { return CAD.map(([a, e]) => { const v = lire(a) * 10 ** e, k = ETIQ.filter(q => Math.abs(lire(q[0]) / v - 1) < 1e-9); if (k.length !== 1) throw Error('cadran sans étiquette unique : ' + a + ' ' + e); return k[0][1]; }).join(''); },
  dessin() { const B = K.billet(this), P = K.planche(this, { hm: 46, cote: 78, marque: (i, x, y) => D.pastille(x, y, i + 1, 19, this.teinte) }); let T = '';
    // la grande vitre du poste de pilotage, et ce qui passe devant
    let F = D.DEFS + rr(0, 0, 1050, 1485, 0, '#e9d7ad') + D.tole(-20, -20, 1090, 420, D.CUIVRE, { r: 0, t: .25, verdet: .3, riv: false }) + D.rivets(20, 128, 1030, 128, 46, 4.5); const vit = 'M96 150H954Q990 150 990 186V318Q990 354 954 354H96Q60 354 60 318V186Q60 150 96 150Z';
    F += K.f('ombreC', p(vit, D.LAITON, D.LAITON, 34)) + D.eau(vit, { c: 'claire', lx: 300, o: .5, t: .15 }) + K.rogne(vit, D.crete(330, 22, '#58c3c9', 3, { bas: 400 }) + D.banc(20, 250, 220, 120, 34, 24, '#f2a93b', 1, 4) + K.ico('whale', 520, 238, 150) + K.ico('turtle', 800, 210, 62, { m: 1 }) + D.meduse(900, 268, 24, '#ffb0cf', 3) + D.algue(120, 365, 130, '#2f9a8a', 4) + D.corail(700, 366, 76, '#ef6a52', 6) + D.corail(330, 366, 60, '#f3a83e', 9) + D.bulles(26, 60, 160, 990, 350, 7, { r: 7 })) + p('M70 330V190Q70 160 100 160H420L250 344H96Q70 344 70 330Z', '#ffffff', '', 0, 'opacity=".16"') + p(vit, 'none', D.ombre(D.LAITON, .55), 20) + p(vit, 'none', D.LAITON, 15) + p(vit, 'none', K.clair(D.LAITON, .6), 4, 'transform="translate(-3 -3)"');
    F += [336, 714].map(x => D.fut(x, 142, 18, 220, D.LAITON, { r: 4 })).join('');
    // le tableau d'acajou et ses huit cadrans
    F += D.acajou(18, 362, 1014, 494) + [277, 525, 773].map((x, i) => D.temoin(x, 398, 8, ['#6be08a', '#ffd65c', '#ff8a6b'][i]) + D.vis(x, 824, 9, 25 + i * 40)).join('') + suite(3, i => D.volant(277 + i * 248, 609, 30, ['#c8402f', '#2f8f8a', '#d99a24'][i], 10 + i * 20)).join('');
    CAD.forEach(([a, e], i) => { const x = X(i), y = Y(i), w = rad(-145 + ((i * 7) % 11) * 11); F += D.cadran(x, y, R, .5, { aiguille: false, n: 50, g1: .83, g2: .88, verre: false }) + K.f('ombrePC', p(`M${K.n1(x + R * .98 * Math.cos(w))} ${K.n1(y + R * .98 * Math.sin(w))}L${K.n1(x + R * .76 * Math.cos(w + .1))} ${K.n1(y + R * .76 * Math.sin(w + .1))}L${K.n1(x + R * .76 * Math.cos(w - .1))} ${K.n1(y + R * .76 * Math.sin(w - .1))}Z`, '#c0392b', '#7a1f16', 1)) + p(`M${x - 38} ${y + 42}q19 -9 38 0t38 0M${x - 26} ${y + 54}q13 -6 26 0t26 0`, 'none', '#7cc4c8', 3) + D.reflet(x, y, R * .97, .4);
      T += K.ligne(x, y + 1, [a + ' ×', { p: '10', e: signe(e) }], 34, K.ENC, 800); const q = D.pastille(x, y + R + 6, i + 1, 20, this.teinte); F += q.fond; T += q.trait; });
    // le pupitre de laiton et ses étiquettes d'émail
    F += D.tole(18, 872, 1014, 406, D.LAITON, { v: 0, t: .35, r: 12, m: 11, pas: 46 }) + rr(30, 890, 990, 372, 8, 'none', D.ombre(D.LAITON, .4), 1.6, 'opacity=".6"');
    ETIQ.forEach(([v, L], j) => { const x = EX(j), y = EY(j); F += D.plaque(x, y, 226, 72, { e: 5, vis: false }) + ro(x + 79, y, 23, '#fff', D.ombre(D.LAITON, .5), 2.2); T += t(x - 24, y, v, 31, K.ENC, 800) + t(x + 79, y, L, 29, '#a4552a', 800); });
    const bon = CAD.map(([a, e]) => ETIQ.findIndex(q => Math.abs(lire(q[0]) / (lire(a) * 10 ** e) - 1) < 1e-9)); T += rouge(bon.map((j, i) => rr(EX(j) - 113, EY(j) - 36, 226, 72, 12, 'none', K.ROUGE, 5) + ro(EX(j) - 104, EY(j) - 26, 17, K.ROUGE, '#fff', 2.5) + t(EX(j) - 104, EY(j) - 26, i + 1, 20, '#fff', 800)).join(''));
    // sous le pupitre : la cloison, deux manettes
    F += D.tole(-20, 1286, 1090, 230, D.CUIVRE, { r: 0, t: .25, verdet: .3, riv: false }) + D.manette(42, 1455, 104, -8, '#2f8f8a') + D.manette(1006, 1455, 104, 9, '#c8402f');
    return { fond: F + B.fond + P.fond, trait: T + B.trait + P.trait }; },
  voir: ['Huit cadrans numérotés, seize étiquettes : huit ne servent à rien.', 'Les fausses étiquettes portent les erreurs d\'une puissance : 32 000 au lieu de 3 200, 0,032 au lieu de 0,0032.'],
  solution: CAD.map(([a, e], i) => { const v = lire(a) * 10 ** e, k = ETIQ.find(q => Math.abs(lire(q[0]) / v - 1) < 1e-9); return `${i + 1} : ${k[0]}, ${k[1]}`; }).join(' ; ') + '.',
  pouces: ['Un exposant négatif donne un nombre plus petit que 1.', 'Multiplier par 10³, c\'est décaler les chiffres de trois rangs, pas écrire trois zéros derrière.', '3,2 × 10³ = 3 200. Et 3,2 × 10⁻³ = 0,0032 : trois rangs dans l\'autre sens.'] };

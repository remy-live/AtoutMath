// LES BALANCES — lire cinq cadrans gradués au dixième de kilogramme.
import * as K from '../kit.mjs'; import * as D from './decor.mjs'; const { t, li, rr, ro, p, suite, rouge, nb, n1 } = K;
const MAX = 5, B5 = [['tomato', 1.3, 190, 372], ['carrot', 2.4, 525, 372], ['grapes', 3.7, 860, 372], ['potato', .6, 336, 808], ['lemon', 4.2, 714, 808]], R = 102;
// les pièges : le centième pris pour un dixième (1,03), les chiffres échangés (3,1), le compte à reculons (2,6 et 4,3), la virgule oubliée (6)
const ETIQ = [[2.6, 'I'], [1.3, 'P'], [4.02, 'N'], [.6, 'S'], [3.1, 'T'], [4.3, 'R'], [2.04, 'M'], [3.7, 'S'], [6, 'L'], [2.4, 'A'], [1.03, 'O'], [.06, 'U'], [4.2, 'E'], [3.07, 'C']];
const place = i => [98 + (i % 7) * 142.4, i < 7 ? 1090 : 1218];
export default { n: 1, cle: 'p01', nom: 'Les balances', reponse: 'PASSE', teinte: '#b5382a', dur: 1, niveau: '6', geste: 'mesurer', materiel: 'un crayon',
  maths: ['lire une graduation', 'nombres décimaux'],
  phrase: 'Lis la masse sur chaque balance : l\'étiquette qui porte la même masse te donne la lettre.',
  verifier() { if (new Set(ETIQ.map(e => e[0])).size !== ETIQ.length) throw Error('deux étiquettes pareilles'); return B5.map(([, v]) => { const k = Math.round(v * 10); if (Math.abs(v * 10 - k) > 1e-9) throw Error('aiguille entre deux traits'); const q = ETIQ.filter(e => Math.abs(e[0] - k / 10) < 1e-9); if (q.length !== 1) throw Error('étiquette ?'); return q[0][1]; }).join(''); },
  dessin() { const B = K.billet(this), P = K.planche(this, { hm: 62, marque: (i, x, y) => ({ fond: K.f('ombreP', ro(x, y, 31, '#fff8e2', '#a5834a', 2)) + K.ico(B5[i][0], x, y, 45, { ombre: false }) }) }); let T = '';
    let F = D.placeFloue(1010, { yf: 640 });
    // le fond de l'étal : deux montants, une poutre pour les balances qui pendent, le comptoir, l'auvent
    const poutre = K.bois(-12, 196, 1074, 34, { c: '#a9713c', clous: false }); F += K.f('ombre', rr(8, 190, 26, 830, 2, '#8a5a2c', '#4a2c12', 2) + rr(1016, 190, 26, 830, 2, '#8a5a2c', '#4a2c12', 2));
    F += K.bois(-12, 966, 1074, 40, { c: '#c0854a', clous: false }); const pan = suite(8, i => K.bois(-12 + i * 134, 1002, 134, 500, { v: 1, c: K.mele('#8a5a2c', '#a06a36', (i * 5 % 7) / 7), clous: false, ombre: 'ombreP', nu: true })).join(''); F += pan + K.texture(K.boite(0, 1004, 1050, 481), 'boisV', .7) + K.f('flou14', rr(-20, 1002, 1090, 26, 0, '#1a0c04', '', 0, 'opacity=".6"'));
    F += K.f('ombre', K.g(98, 966, D.cageot(-88, 0, 160, 58, 'red-apple', { gr: 3, s: 42 }))) + D.panier(525, 968, 130, 'brown-mushroom', { gr: 5, anse: false, s: 34 }) + K.f('ombre', D.cageot(884, 966, 160, 58, 'leafy-green', { gr: 6, s: 44 }));
    B5.forEach(([n, , x, y], i) => { F += D.balanceCadran(x, y, R, n, { debout: i > 2, gr: i + 2, c: [D.ROUGE, D.VERT, D.BLEU, D.OR, D.PRUNE][i], s: n === 'grapes' ? 62 : 50 }); });
    F += poutre + D.auvent(-20, 104, 1090, 74, D.ROUGE, { n: 15, hv: 34, e: 10 }); B5.slice(0, 3).forEach(([, , x]) => { F += p(`M${x} ${196}v26`, 'none', '#4b5563', 8) + p(`M${x} ${196}v26`, 'none', '#c9d1da', 4); });
    B5.forEach(([, v, x, y]) => { T += D.graduations(x, y, R, MAX) + t(x, y + R * (v > 2 && v < 3 ? -.32 : .32), 'kg', 21, '#5b6472', 800) + D.aiguille(x, y, R, MAX, v) + rouge(rr(x + 42, y - R - 26, 100, 40, 9, '#fffdf4', K.ROUGE, 2.5) + t(x + 92, y - R - 6, nb(v) + ' kg', 25, K.ROUGE, 800)); });
    // les étiquettes, pendues à deux ficelles
    for (const y of [1030, 1158]) F += K.corde(`M-10 ${y}Q525 ${y + 14} 1060 ${y}`, 5);
    ETIQ.forEach(([v, L], i) => { const [x, y] = place(i), a = [-3, 2, -1.5, 3, -2, 1.5, 0][i % 7], yf = (i < 7 ? 1030 : 1158) + 14 * (1 - ((x - 525) / 535) ** 2) * .9; F += D.kraft(x, y, 126, 92, { a, fil: `M${n1(x - 9)} ${n1(yf - 2)}L${x} ${y - 36}L${n1(x + 9)} ${n1(yf - 2)}` }); T += t(x, y - 7, L, 37, K.ENC, 800) + t(x, y + 28, nb(v) + ' kg', 22, '#7a2a1c', 800) + (B5.some(b => b[1] === v) ? rouge(ro(x, y - 7, 25, 'none', K.ROUGE, 5)) : ''); });
    return { fond: F + B.fond + P.fond, trait: T + B.trait + P.trait }; },
  voir: ['Un tour de cadran fait 5 kg ; entre deux nombres, dix intervalles : chaque petit trait vaut 0,1 kg.', 'Le dessin au-dessus de chaque case dit quelle balance lire.', 'Les fausses étiquettes sont des erreurs de lecture : 1,03 pour 1,3 ; 2,6 pour 2,4.'],
  solution: 'Tomates 1,3 kg : P. Carottes 2,4 kg : A. Raisin 3,7 kg : S. Pommes de terre 0,6 kg : S. Citrons 4,2 kg : E.',
  pouces: ['Combien y a-t-il de petits intervalles entre 1 et 2 ?', 'Dix intervalles pour 1 kg : un petit trait vaut 0,1 kg.', 'L\'aiguille des tomates est trois petits traits après le 1 : 1,3 kg.'] };

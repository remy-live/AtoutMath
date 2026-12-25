// LES BOUTEILLES D'AIR — une fraction d'une fraction, puis la bouteille dessinée qui montre la même part.
//
// Le plan demandait de ranger six bouteilles : avec six lettres pour six cases, CHAQUE se devinait sans rien calculer. Huit plongeurs pour
// six bouteilles : deux ne servent à rien, et la bouteille se reconnaît à son dessin (gradué autrement : il faut deux fractions égales).
import * as K from '../kit.mjs'; import * as D from './decor.mjs'; const { t, li, rr, ro, ov, p, suite, rouge } = K;
const PLO = [['Q', [2, 5], [1, 2]], ['S', [1, 2], [1, 2]], ['C', [2, 3], [3, 4]], ['E', [5, 6], [9, 10]], ['A', [3, 4], [4, 5]], ['H', [1, 2], [2, 3]], ['R', [2, 3], [3, 5]], ['U', [3, 4], [8, 9]]];
const BOU = [[4, 2], [6, 2], [5, 3], [10, 2], [9, 6], [8, 6]]; // [parts, parts pleines] : 1/2, 1/3, 3/5, 1/5, 2/3, 3/4
const PX = i => 64 + (i % 4) * 262, BX = i => 113 + i * 164.8, SY = 1240;
export default { n: 6, cle: 'p06', nom: 'Les bouteilles d\'air', reponse: 'CHAQUE', teinte: '#1f7f9e', dur: 3, niveau: '4', geste: 'calculer', materiel: 'un crayon',
  maths: ['fraction d\'une fraction', 'fractions égales'],
  phrase: 'Chaque pancarte dit la part d\'air qui reste dans une bouteille (en foncé). À qui est chaque bouteille ? Deux plongeurs sont de trop.',
  verifier() { return BOU.map(([n, a]) => { const k = PLO.filter(([, [b, c], [d, e]]) => b * d * n === a * c * e); if (k.length !== 1) throw Error('bouteille douteuse : ' + a + '/' + n); return k[0][0]; }).join(''); },
  dessin() { const B = K.billet(this), P = K.planche(this, { hm: 48, cote: 82, gap: 18, marque: (i, x, y) => D.pastille(x, y, i + 1, 20, this.teinte, { ombre: 'ombreP' }) }); let T = '';
    // le lagon à midi : du sable blanc, presque pas d'ombre
    let F = D.DEFS + D.eau(K.TOUT, { c: [[0, '#eafff6'], [.12, '#b6f1e6'], [.34, '#7fdcd8'], [1, '#5cc6cc']], t: .2, lx: 520, o: .6, n: 15, a0: 30, a1: 150 }) + K.texture(K.boite(0, 0, 1050, 160), 'caustique', .5);
    F += K.f('flou1', D.crete(330, 34, '#8adcd8', 6) + D.crete(362, 26, '#6fcdcf', 3)) + `<g opacity=".85">${D.nautilus(610, 205, .3, { feu: false, eteint: 1 })}</g>` + D.banc(22, 190, 210, 110, 30, 18, '#3aa0b4', 1, 3, { s: 'none' }) + D.banc(16, 930, 190, 90, 34, 20, '#f2a93b', -1, 8) + D.meduse(395, 190, 24, '#ffb3d2', 5);
    F += D.algue(250, 400, 120, '#43b394', 3) + D.corail(1020, 400, 90, '#ef8a72', 4) + D.corail(790, 392, 60, '#f3b34e', 6);
    const sab = (y, gr, c) => D.sable(y, 10, gr, { c, k: .55, bas: 1500 }); F += sab(386, 3, [[0, '#fffbe2'], [.15, '#fae9b8'], [1, '#efd394']]) + D.varech(14, 640, 230, '#8fae3e', 5) + D.corail(522, 512, 62, '#e98fb4', 9) + D.boule(256, 512, 24, '#e9a3b8', 5) + K.etoileMer(792, 502, 15, 20, '#ef7f4a') + sab(700, 7, [[0, '#fff6d2'], [.2, '#f6dfa4'], [1, '#dcba75']]) + D.algue(1034, 822, 190, '#3aa88a', 8) + D.corail(6, 800, 120, '#ef6a52', 12);
    // les plongeurs, deux rangs ; à côté de chacun, sa pancarte et sa lettre
    const POSE = [{ bg: 12, bd: 24 }, { bg: 158, bd: 20, pli: 8 }, { bg: 14, bd: 24 }, { bg: 10, bd: 20 }, { bg: 12, bd: 148, pli: 14 }, { bg: 12, bd: 24 }, { bg: 150, bd: 22, pli: 14 }, { bg: 10, bd: 24 }], CHEV = ['#7a4a28', '#2b2320', '#d99a3a', '#a4452a', '#4a3526', '#d9b25c', '#33272a', '#8a5a34'];
    PLO.forEach(([L, a, b], i) => { const av = i > 3, x = PX(i), y = av ? 742 : 424, k = av ? .98 : .86, X = x + 120, Y = av ? 668 : 356; F += K.f('flou3', ov(x, y - 2, 60 * k, 9, '#7a5a2a', '', 0, 'opacity=".4"')) + D.scaphandrier(x, y, k, { ...POSE[i], tuyau: false, cheveux: CHEV[i], dos: true, c: i % 3 === 1 ? '#d9a878' : i % 3 === 2 ? '#e8cfa0' : '#e2bd84' }) + D.bulles(4, x - 14, y - 330 * k, x + 20, y - 240 * k, i + 3, { r: 7 });
      F += K.f('ombreC', rr(X - 5, Y + 40, 10, y - Y - 34, 2, '#a86a34', '#5b3413', 1.4)) + D.plaque(X, Y, 146, 98, { e: 5, vis: false }) + K.f('ombrePC', ro(X, Y - 72, 25, D.LAITON, D.ombre(D.LAITON, .6), 1.6)) + ro(X, Y - 72, 20, '#fffdf4', D.ombre(D.LAITON, .5), 1.4); T += K.fraction(X - 43, Y, a[0], a[1], 31) + t(X, Y - 1, 'de', 25, K.ENC, 700) + K.fraction(X + 43, Y, b[0], b[1], 31) + t(X, Y - 72, L, 26, this.teinte, 800); });
    // le râtelier et ses six bouteilles
    F += D.acajou(20, 806, 1010, 470, { r: 16, c: '#9c5631' }) + rr(44, 830, 962, 420, 8, '#6b3a20', '', 0, 'opacity=".55"') + D.fut(36, SY - 4, 978, 24, D.LAITON, { couche: 1, r: 6 }) + D.fut(36, 960, 978, 20, D.LAITON, { couche: 1, r: 6 });
    BOU.forEach(([n, a], i) => { const x = BX(i), y = SY; F += D.bouteille(x, y, 400, n, a, { w: 122, v: ['#c8402f', '#2f7fb0', '#d99a24', '#2f8f6a', '#8a4fa0', '#d9663a'][i], c: i % 2 ? D.CUIVRE : D.ACIER }); const q = D.pastille(x - 60, 868, i + 1, 24, this.teinte); F += q.fond; T += q.trait; });
    T += rouge(PLO.map(([, a, b], i) => { const j = BOU.findIndex(([n, c]) => a[0] * b[0] * n === c * a[1] * b[1]), X = PX(i) + 120, Y = i > 3 ? 668 : 356; return j < 0 ? li(X - 60, Y - 40, X + 60, Y + 40, K.ROUGE, 5) + li(X + 60, Y - 40, X - 60, Y + 40, K.ROUGE, 5) : ro(X - 60, Y - 52, 20, K.ROUGE, '#fff', 2.6) + t(X - 60, Y - 52, j + 1, 23, '#fff', 800); }).join(''));
    F += K.ico('crab', 960, 1410, 74) + K.ico('spiral-shell', 86, 1420, 58, { a: 18 });
    return { fond: F + B.fond + P.fond, trait: T + B.trait + P.trait }; },
  voir: ['Huit plongeurs pour six bouteilles : deux ne servent à rien (un quart, deux cinquièmes).', 'Les bouteilles ne sont pas partagées comme les fractions calculées : six douzièmes, c\'est ici deux parts sur quatre.'],
  solution: 'C : la moitié, bouteille 1. H : un tiers, bouteille 2. A : trois cinquièmes, bouteille 3. Q : un cinquième, bouteille 4. U : deux tiers, bouteille 5. E : trois quarts, bouteille 6. S (un quart) et R (deux cinquièmes) n\'ont pas de bouteille.',
  pouces: ['« De » se traduit par une multiplication.', 'Multiplie les numérateurs entre eux, les dénominateurs entre eux, puis simplifie.', 'Plongeur C : six douzièmes, c\'est la moitié. Quelle bouteille est à moitié pleine ?'] };

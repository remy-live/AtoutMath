// AU MÊME PRIX — huit ardoises de proportionnalité ; les pièces changent un prix en lettre.
import * as K from '../kit.mjs'; import * as D from './decor.mjs'; const { t, li, rr, ro, ov, p, suite, rouge, nb } = K;
// dans l'ordre du mot : [produit, masse, prix, masse cherchée]
const Q = [['strawberry', 3, 6, 5], ['lemon', 2, 7, 6], ['carrot', 4, 10, 2], ['grapes', 5, 15, 4], ['potato', 2, 3, 10], ['pear', 6, 9, 4], ['eggplant', 3, 12, 2], ['bell-pepper', 5, 20, 4]];
const ETAL = [2, 5, 0, 7, 4, 1, 6, 3], X = i => 140 + (i % 4) * 257, Y = i => i < 4 ? 520 : 872;
// 7, 11, 14 et 19 : ce qu'on trouve en ajoutant l'écart des masses au prix au lieu de garder le prix du kilo
const PIECES = { 4: 'O', 5: 'T', 6: 'J', 7: 'S', 8: 'E', 9: 'N', 10: 'L', 11: 'U', 12: 'R', 13: 'I', 14: 'M', 15: 'A', 16: 'T', 18: 'P', 19: 'C', 21: 'E' };
export default { n: 7, cle: 'p07', nom: 'Au même prix', reponse: 'LE TRAJET', teinte: '#2f7d3b', dur: 3, niveau: '6', geste: 'calculer', materiel: 'un brouillon',
  maths: ['proportionnalité', 'prix d\'un kilogramme'],
  phrase: 'Le prix du kilo ne change pas. Trouve le prix qui manque sur chaque ardoise : la pièce du même prix donne la lettre.',
  verifier() { const l = Q.map(([, m, e, n]) => { const v = e * n / m; if (!PIECES[v]) throw Error('pas de pièce de ' + v); if (PIECES[e + n - m] && e + n - m === v) throw Error('l\'erreur donne la bonne pièce'); return PIECES[v]; }).join(''); return l.slice(0, 2) + ' ' + l.slice(2); },
  dessin() { const B = K.billet(this), P = K.planche(this, { cote: 78, hm: 60, marque: (i, x, y) => ({ fond: K.f('ombreP', ro(x, y, 31, '#fff8e2', '#a5834a', 2)) + K.ico(Q[i][0], x, y, 45, { ombre: false }) }) }); let T = '';
    // le fond de l'étal, à l'ombre de l'auvent : des planches, des tresses d'ail et d'oignons entre les ardoises
    const [M, m] = K.lin([[0, '#3a2414'], [.5, '#6b4526'], [1, '#7d5530']]); let F = M + rr(0, 0, 1050, 900, 0, m) + suite(9, i => li(0, 210 + i * 78, 1050, 210 + i * 78, '#2a170b', 3, 'opacity=".6"')).join('') + K.texture(K.boite(0, 0, 1050, 900), 'bois', .6) + K.halo(525, 420, 620, '#ffdf9a', .28);
    F += [[11, 'garlic', 6], [268.5, 'onion', 5], [525.5, 'garlic', 5], [782.5, 'onion', 5], [1039, 'garlic', 6]].map(([x, n, k]) => D.tresse(x, 206, k, n, 42)).join('');
    const gradin = (y, h) => K.f('flou14', rr(-20, y + h - 6, 1090, 40, 0, '#120a05', '', 0, 'opacity=".6"')) + K.bois(-14, y - 12, 1078, h, { c: '#a9713c', clous: false }) + rr(-14, y - 12, 1078, 14, 0, '#4f9a4a', '#2c5f2c', 1.4) + suite(150, i => li(-6 + i * 7.1, y + 1, -8 + i * 7.1 + (i * 7 % 5), y + 6 + (i * 5 % 5), i % 2 ? '#4f9a4a' : '#69b35a', 3)).join('');
    const lot = i => { const k = ETAL[i], [n, m1, e, m2] = Q[k], x = X(i), y = Y(i), ya = y - 226; let s = D.cageot(x - 116, y, 232, 62, n, { s: 58, gr: k + 3, prof: 62, tas: { bombe: .45, ...(n === 'lemon' ? { tourne: 24, droit: true, pas: .74 } : {}) } }); s += rr(x - 5, ya + 40, 10, 84, 2, '#c89455', '#5b3a1b', 1.4) + D.ardoise(x, ya + 2, 216, 116, { traces: 2, e: 9 });
      T += t(x - 6, ya - 21, m1 + ' kg', 29, D.CRAIE, 800, 'end') + t(x + 12, ya - 21, ':', 29, D.CRAIE, 800) + t(x + 30, ya - 21, e + ' €', 29, D.CRAIE, 800, 'start') + t(x - 6, ya + 25, m2 + ' kg', 29, '#ffd97a', 800, 'end') + t(x + 12, ya + 25, ':', 29, '#ffd97a', 800) + rr(x + 32, ya + 4, 52, 42, 6, '#fffdf4', '#ffd97a', 2.4) + rouge(t(x + 58, ya + 25, nb(e * m2 / m1), 28, K.ROUGE, 800)) + (K.etat.corrige ? '' : t(x + 58, ya + 25, '?', 28, '#a4452a', 800)); return s; };
    F += suite(4, lot).join('') + gradin(522, 40) + suite(4, i => lot(i + 4)).join('') + gradin(874, 60);
    F += D.auvent(-20, 98, 1090, 74, D.VERT, { n: 15, hv: 34, e: 10 });
    // le devant, le pavé, et le plateau de la caisse avec ses seize creux
    F += suite(9, i => rr(-10 + i * 120, 920, 118, 250, 1, ['#7d4f28', '#875630', '#744a25'][i % 3], '#2a170b', 1.6)).join('') + K.texture(K.boite(0, 922, 1050, 250), 'boisV', .7) + rr(0, 922, 1050, 30, 0, '#120a05', '', 0, 'opacity=".35"') + D.paves(1166, 1485, { hz: 760, gr: 3, c: ['#cdbda3', '#bdad95', '#d8cab1', '#ada08b'] }) + K.f('flou14', rr(-20, 1150, 1090, 34, 0, '#120a05', '', 0, 'opacity=".55"'));
    F += K.f('ombre', rr(28, 950, 994, 234, 16, '#c98f50', '#4a2c12', 3)) + K.texture(K.boite(34, 956, 982, 222), 'bois', .6) + rr(40, 962, 970, 210, 10, '#5b3819', '#3a2110', 2) + K.f('flou7', rr(44, 962, 962, 16, 6, '#120a05', '', 0, 'opacity=".6"'));
    Object.entries(PIECES).forEach(([v, L], i) => { const x = 101 + (i % 8) * 121, y = 1016 + Math.floor(i / 8) * 102, bon = Q.some(q => q[2] * q[3] / q[1] === +v); F += ro(x, y, 48, '#3a2110', '#2a170b', 1.6) + D.piece(x, y - 2, 45); T += t(x, y - 13, L, 32, K.ENC, 800) + t(x, y + 20, v + ' €', 22, '#6b3a08', 800) + (bon ? rouge(ro(x, y - 2, 46, 'none', '#ff3b2e', 6)) : ''); });
    F += D.panier(92, 1286, 128, 'red-apple', { gr: 4, anse: false }) + D.sac(974, 1282, 112, 88, 'onion', { gr: 5 }) + K.ico('dove', 240, 1240, 50) + K.ico('red-apple', 184, 1268, 40, { a: 24 }) + K.ico('leafy-green', 880, 1262, 50, { a: -20 });
    return { fond: F + B.fond + P.fond, trait: T + B.trait + P.trait }; },
  voir: ['Chaque ardoise donne un prix, et demande celui d\'une autre quantité.', 'On peut chercher le prix d\'un kilogramme, ou voir un double, une moitié, un triple.', 'Ajouter la même chose à la masse et au prix donne une autre pièce, donc une fausse lettre.'],
  solution: Q.map(([, m, e, n], i) => `${n} kg : ${nb(e * n / m)} € (${'LETRAJET'[i]})`).join(' ; ') + '. Fraises : 6 € pour 3 kg, donc 2 € le kilogramme, et 10 € pour 5 kg.',
  pouces: ['Les fraises : 3 kg coûtent 6 €. Combien coûte 1 kg ?', 'Quand on connaît le prix d\'un kilogramme, on multiplie.', 'Les citrons : 6 kg, c\'est trois fois 2 kg. Le prix aussi est multiplié par trois.'] };

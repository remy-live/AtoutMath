// LES ASTRES EN VITRINE — des distances vraies, en écriture scientifique : on compare d'abord les exposants, ensuite les nombres.
//
// Les distances sont celles du passage au plus près de la Terre, arrondies : la Lune à sa distance moyenne (celle de la page 9 : un lecteur d'essai a buté sur deux nombres différents), Vénus, Mars et Mercure avant le
// Soleil. L'ordre n'est donc pas celui des planètes autour du Soleil. Douze astres pour dix cases : l'anagramme ne suffit pas.
import * as K from '../kit.mjs'; import * as D from './decor.mjs'; const { t, li, rr, ro, ov, p, suite, hasard, rouge } = K;
const A = [['jupiter', 'Jupiter', 5.9, 8, 'O'], ['venus', 'Vénus', 3.8, 7, 'E'], ['sirius', 'Sirius', 8.1, 13, 'N'], ['lune', 'la Lune', 3.8, 5, 'L'], ['soleil', 'le Soleil', 1.5, 8, 'T'], ['neptune', 'Neptune', 4.3, 9, 'E'], ['mars', 'Mars', 5.5, 7, 'S'], ['saturne', 'Saturne', 1.2, 9, 'I'], ['proxima', 'Proxima', 4, 13, 'S'], ['mercure', 'Mercure', 7.7, 7, 'E'], ['andromede', 'Andromède', 2.4, 19, 'A'], ['uranus', 'Uranus', 2.6, 9, 'L']];
const X = i => 157 + (i % 4) * 245.4, R0 = [150, 528, 906], H = 366, dec = v => String(v).replace('.', ',');
const ORDRE = () => A.map((a, i) => [a[2] * 10 ** a[3], a[4], i]).sort((a, b) => a[0] - b[0]);
export default { n: 2, cle: 'p02', nom: 'Les astres en vitrine', reponse: 'LES ETOILES', teinte: '#2f6f8f', dur: 2, niveau: '3', geste: 'ranger', materiel: 'un crayon',
  maths: ['écriture scientifique', 'comparer des puissances de 10'],
  phrase: 'Range ces astres du plus proche au plus lointain de la Terre, puis écris les lettres des dix premiers.',
  verifier() { const o = ORDRE(); if (o.some((a, i) => i && a[0] < o[i - 1][0] * 1.05)) throw Error('deux distances trop proches'); const m = o.slice(0, 10).map(a => a[1]).join(''); return m.slice(0, 3) + ' ' + m.slice(3); },
  dessin() { const B = K.billet(this), P = K.planche(this, { cote: 70, gap: 10, hm: 50, marque: (i, x, y) => D.pastille(x, y, i + 1, 19, this.teinte) }), r = hasard(9); let T = '';
    // le mur clair, la vitrine peinte en blanc, son fond bleu d'œuf
    let F = D.DEFS + (() => { const [E, v] = K.lin([[0, '#f7ead0'], [1, '#ecd7b0']]); return E + rr(0, 0, 1050, 1485, 0, v); })() + suite(15, i => suite(20, j => p(K.etoile(35 + i * 70 + (j % 2 ? 35 : 0), 30 + j * 78, 9, 3.4, 4), '#dcc08c', '', 0, 'opacity=".6"')).join('')).join('');
    F += D.plancher(1360, '#c08f5e', 4);
    const [Db, ub] = K.lin([[0, '#ffffff'], [.5, '#f4f1ea'], [1, '#d9d3c6']], 0, 0, 1, .4); F += K.f('ombreC', Db + rr(22, 128, 1006, 1176, 10, ub, '#a99c86', 2)) + rr(30, 136, 990, 1160, 7, 'none', '#d9a441', 2.4);
    R0.forEach((y, j) => { const [E, v] = K.lin([[0, '#a9cfd6'], [.25, '#c4e2e6'], [1, '#dff1f1']]); F += E + rr(42, y, 966, H - 92, 3, v, '#8fa9ad', 2) + K.f('flou7', p(`M42 ${y}H1008V${y + 16}H60V${y + H - 92}H42Z`, '#3f6470', '', 0, 'opacity=".38"')) + suite(3, i => rr(X(i) + 120, y, 6, H - 92, 0, '#f4f1ea', '#c4bba8', 1)).join('') + K.f('ombreC', rr(34, y + H - 94, 982, 92, 3, '#f8f5ee', '#a99c86', 1.6)) + rr(38, y + H - 90, 974, 3, 0, '#ffffff'); });
    // un grand rayon de soleil traverse la vitrine
    F += D.jour([[700, 128], [900, 128], [430, 1296], [150, 1296]], .42, '#fffbe2') + D.jour([[950, 128], [1008, 200], [640, 1296], [500, 1296]], .3, '#fffbe2');
    A.forEach(([n, nom, m, e, L], i) => { const x = X(i), y0 = R0[Math.floor(i / 4)], sol = y0 + H - 94, verre = e > 12, R = verre ? 66 : { jupiter: 74, saturne: 70, soleil: 62, uranus: 56, neptune: 58, lune: 46, mercure: 44, venus: 58, mars: 50 }[n], cy = y0 + 118, [Dm, um] = D.metal(D.LAITON, false);
      // le pied de laiton, puis l'astre ; les trois astres au-delà du système solaire sont pris dans une boule de verre bleu nuit
      // le support touche le globe : l'anneau de Saturne et les rayons du Soleil ne comptent pas
      const Q = n === 'saturne' ? R * .78 : n === 'soleil' ? 50 : R;
      F += K.f('flou3', ov(x + 8, sol - 3, 52, 7, '#3f6470', '', 0, 'opacity=".45"')) + K.f('ombrePC', Dm + rr(x - 4.5, cy + Q * .8, 9, sol - cy - Q * .8 - 10, 2, um, D.ombre(D.LAITON, .6), 1.2) + p(`M${x - 40} ${sol}Q${x - 34} ${sol - 13} ${x - 6} ${sol - 18}H${x + 6}Q${x + 34} ${sol - 13} ${x + 40} ${sol}Z`, um, D.ombre(D.LAITON, .6), 1.4) + p(`M${x - 20} ${cy + Q * .84}Q${x} ${cy + Q * 1.2} ${x + 20} ${cy + Q * .84}L${x + 12} ${cy + Q * .84 + 16}H${x - 12}Z`, um, D.ombre(D.LAITON, .6), 1.3));
      if (verre) { const [Dv, uv] = K.rdl([[0, '#4c58b4'], [.6, '#2b317e'], [1, '#171a4c']], .4, .35, .75); F += K.f('ombreC', Dv + ro(x, cy, R, uv, '#e6edff', 2)) + D.semis(16, x - 42, cy - 42, x + 42, cy + 42, i + 3) + D.astre(n, x, cy, n === 'andromede' ? 38 : 34) + p(`M${x - R * .78} ${cy - R * .3}A${R * .86} ${R * .86} 0 0 1 ${x - R * .1} ${cy - R * .84}`, 'none', '#fff', 5, 'opacity=".6"'); } else F += n === 'soleil' ? D.astre(n, x, cy, 50) : K.f('ombrePC', D.astre(n, x, cy, R));
      // l'étiquette : le nom, la distance ; la lettre au bout
      const py = sol + 46; F += D.plaque(x, py, 226, 78, { e: 4, vis: false, r: 10 }); const G = K.galet(x + 86, py - 0, L, 23, '#fff3d6', { z: 26 }); F += G.fond; T += G.trait + t(x - 26, py - 18, nom, 22, this.teinte, 800) + K.ligne(x - 26, py + 14, [dec(m), '×', { p: '10', e: String(e) }, 'km'], 26, K.ENC, 800); });
    T += rouge(ORDRE().slice(0, 10).map(([, , i], k) => { const x = X(i) - 84, y = R0[Math.floor(i / 4)] + 40; return ro(x, y, 23, K.ROUGE, '#fff', 3) + t(x, y, k + 1, 25, '#fff', 800); }).join(''));
    F += K.ico('cat', X(1) - 78, R0[2] + H - 94 - 27, 60);
    return { fond: F + B.fond + P.fond, trait: T + B.trait + P.trait }; },
  voir: ['Chaque plaque donne la distance à la Terre, quand l\'astre est au plus près (pour la Lune, la distance moyenne, comme à la page 9).', 'Douze astres, dix cases : les deux plus lointains (Sirius et Andromède) ne servent pas.', 'Au plus près, Vénus, Mars et Mercure sont plus proches de nous que le Soleil.'],
  solution: 'On compare d\'abord les exposants, puis les nombres devant. La Lune (5), Vénus, Mars et Mercure (7), le Soleil et Jupiter (8), Saturne, Uranus et Neptune (9), Proxima (13).',
  pouces: ['Lequel est le plus proche : 3,8 × 10 puissance 5, ou 3,8 × 10 puissance 7 ?', 'Regarde d\'abord le petit nombre en haut : plus il est grand, plus l\'astre est loin.', 'Si les deux petits nombres sont égaux, compare les nombres de devant : 3,8 puis 5,5 puis 7,7.'] };

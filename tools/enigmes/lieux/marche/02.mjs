// LES POTS DE MIEL — remplir chaque pot jusqu'à sa fraction, puis ranger les pots.
import * as K from '../kit.mjs'; import * as D from './decor.mjs'; const { t, li, rr, ro, ov, p, g, suite, hasard, rouge, n1 } = K;
// [lettre, numérateur, dénominateur] : les graduations dessinées suivent le dénominateur ; 3/8, 3/5 et 3/4 ont le même haut, exprès
const POTS = [['E', 3, 4], ['U', 3, 8], ['L', 9, 10], ['I', 3, 5], ['D', 1, 4], ['M', 5, 10]], X = i => 190 + (i % 3) * 335, Y = i => i < 3 ? 600 : 1104, H = 250, W = 224;
export default { n: 2, cle: 'p02', nom: 'Les pots de miel', reponse: 'DU MIEL', teinte: '#b8720f', dur: 1, niveau: '6', geste: 'colorier', materiel: 'un crayon jaune',
  maths: ['comparer des fractions', 'fraction d\'une grandeur'],
  phrase: 'Colorie le miel de chaque pot jusqu\'à sa fraction, puis range les pots du moins plein au plus plein.',
  verifier() { const l = [...POTS].sort((a, b) => a[1] * b[2] - b[1] * a[2]); l.slice(1).forEach((q, i) => { if ((q[1] / q[2] - l[i][1] / l[i][2]) * H < 22) throw Error('deux niveaux trop proches'); }); const m = l.map(q => q[0]).join(''); return m.slice(0, 2) + ' ' + m.slice(2); },
  dessin() { const B = K.billet(this), P = K.planche(this, { hm: 62, marque: (i, x, y) => { const h = 6 + i * 6; return { fond: rr(x - 20, y - 23, 40, 50, 8, '#ffffff', '#6b8c96', 2.4) + K.rogne(K.boite(x - 18, y - 21, 36, 46), rr(x - 18, y + 25 - h, 36, h, 5, D.MIEL)) + rr(x - 21, y - 31, 42, 10, 3, '#b5382a', '#6b1f16', 1.6) }; } }), r = hasard(6); let T = '';
    // le mur : un grand rayon de cire, plus sombre sur les bords
    let F = D.alveoles(-20, -20, 1070, 1500, 46, 3) + K.texture(K.TOUT, 'grain', .3) + K.halo(525, 560, 620, '#fff3c4', .55); const [V, v] = K.rdl([[0, '#5b2c06', 0], [.62, '#5b2c06', 0], [1, '#4a2204', .62]], .5, .45, .75); F += V + rr(0, 0, 1050, 1485, 0, v);
    // le miel qui coule d'en haut
    { const L = [[0, 120], [70, 205], [118, 150], [190, 178], [262, 140], [330, 158], [400, 145], [470, 172], [545, 142], [620, 160], [690, 148], [760, 190], [842, 144], [905, 165], [968, 236], [1050, 130]]; let d = 'M-10 -10V120'; L.forEach(([x, y], i) => { const X = L[i + 1]?.[0] ?? 1060; d += `Q${x} ${y} ${n1(x + 14)} ${y}Q${n1(x + 28)} ${y} ${n1((x + 28 + X) / 2)} 124`; }); const [E, e] = K.lin([[0, '#f4b22e'], [.7, '#e2911a'], [1, '#c8730c']]); F += K.f('ombre', E + p(d + 'V-10Z', e, '#a85a08', 2)) + L.map(([x, y]) => y > 155 ? p(`M${x + 9} ${y - 34}q-3 14 1 24`, 'none', '#fff3c4', 5, 'opacity=".85"') : '').join(''); }
    // deux étagères, les pots, leurs étiquettes sur le chant
    for (const y of [600, 1104]) F += K.f('flou14', rr(-10, y + 90, 1070, 60, 0, '#3a1a04', '', 0, 'opacity=".6"')) + K.bois(-14, y + 16, 1078, 104, { c: '#a9713c', clous: false }) + rr(-14, y + 16, 1078, 12, 0, '#ffe2a8', '', 0, 'opacity=".45"') + rr(-14, y + 28, 1078, 5, 0, '#3a1a04', '', 0, 'opacity=".35"');
    POTS.forEach(([L, a, b], i) => { const x = X(i), y = Y(i); F += D.bocal(x, y, W, H, { c: [D.ROUGE, D.BLEU, D.VERT][i % 3] }) + K.f('ombreP', ro(x, y - H - 58, 27, '#fffdf4', '#6b4310', 2.4)); T += t(x, y - H - 58, L, 33, K.ENC, 800);
      T += rouge(rr(x - W / 2 + 4, y - H * a / b, W - 8, H * a / b + 10, 4, D.MIEL, '', 0, 'opacity=".55"') + li(x - W / 2 + 2, y - H * a / b, x + W / 2 - 2, y - H * a / b, K.ROUGE, 6));
      T += suite(b + 1, k => li(x - W / 2 + 3, y - H * k / b, x + W / 2 - 3, y - H * k / b, '#3b5560', k % b ? 2 : 3.2)).join('');
      F += D.kraft(x, y + 74, 88, 84, { trou: false, c: '#f0d9a8', a: [-2, 1.5, -1][i % 3] }); T += K.fraction(x, y + 74, a, b, 32); });
    // les abeilles, et ce qui traîne sur un étal de miel
    const vol = (x, y, s, m, d) => { F += p(d, 'none', '#5b2c06', 2.6, 'stroke-dasharray="2 9" opacity=".65"') + K.ico('honeybee', x, y, s, { m, a: m ? 10 : -10 }); }; vol(358, 236, 54, 0, 'M318 246Q250 262 268 214T214 200'); vol(700, 250, 46, 1, 'M738 258Q790 262 782 214T846 206'); vol(357, 880, 44, 0, 'M344 912Q330 950 366 960T350 1010'); vol(1012, 330, 42, 1, 'M1022 360Q1040 410 1004 422'); F += K.ico('honey-pot', 357, 572, 88) + K.ico('sunflower', 694, 560, 82) + K.ico('sunflower', 660, 588, 54, { a: -16 }) + D.tonneau(694, 1120, 74, 84) + K.ico('blossom', 694, 1008, 60);
    F += D.ruche(74, 1462, 134) + K.ico('honeybee', 120, 1336, 34, { a: -12 }) + K.ico('honey-pot', 978, 1404, 118);
    return { fond: F + B.fond + P.fond, trait: T + B.trait + P.trait }; },
  voir: ['Les pots ont la même hauteur ; chacun est partagé en autant de parts que le dit le nombre du bas.', 'Trois pots ont un 3 en haut de leur fraction, et ne montent pas au même niveau.', 'Les petits pots au-dessus des cases se remplissent : c\'est l\'ordre.'],
  solution: 'Du moins plein au plus plein : 1 part sur 4 (D), 3 parts sur 8 (U), 5 parts sur 10 (M), 3 parts sur 5 (I), 3 parts sur 4 (E), 9 parts sur 10 (L).',
  pouces: ['Compte les parts du premier pot : combien y en a-t-il ?', 'Il y a quatre parts, et l\'étiquette dit 3 sur 4 : colorie trois parts en partant du bas.', 'Quand tout est colorié, compare les hauteurs : le pot le moins rempli n\'a qu\'une part sur quatre.'] };

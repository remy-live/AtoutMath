// MÊME RATIO ? — huit écrans, un par patte d'araignée : largeur × hauteur. Trois sont au format 16 : 9, trois au format 4 : 3, deux à aucun des deux. On barre ceux-là, puis l'on range chaque format par largeur.
// Les pièges : 26 × 19 (on a AJOUTÉ 10 aux deux nombres de 16 : 9) et 18 × 32 (le 16 : 9 debout, celui des téléphones : le ratio largeur : hauteur y est 9 : 16).
// Unicité : verifier() classe chaque écran par un produit en croix sur les nombres dessinés, exige trois écrans par format et des largeurs toutes différentes. Toutes les façons de choisir trois écrans et trois autres ont été passées au dictionnaire.
import { RIEN, casesA, cerne, crayon, exige, pastille, signes, suite, titre } from '../outils-7-10.mjs';
const ECRANS = [[48, 27, 'R'], [20, 15, 'G'], [26, 19, 'S'], [80, 45, 'A'], [12, 9, 'N'], [18, 32, 'I'], [40, 30, 'E'], [32, 18, 'O']], FORMATS = [[16, 9], [4, 3]], OU = [[180, 494], [525, 470], [870, 494], [180, 756], [870, 756], [180, 1018], [525, 1040], [870, 1018]];
const format = ([l, h]) => FORMATS.findIndex(([a, b]) => l * b === h * a), salle = (f) => ECRANS.filter(e => format(e) === f).sort((a, b) => a[0] - b[0]);
export default { nom: 'Même ratio ?', reponse: 'ORANGE', dur: 2, maths: ['reconnaître des rectangles de même ratio (16 : 9, 4 : 3)'], mecanisme: 'huit écrans, deux formats, deux intrus', monde: 'la régie d’un cinéma la nuit, une araignée projectionniste qui tient un écran par patte', source: '4e, chapitre 10',
  police: 'barlow-condensed', polices: ['limelight'], C: { encre: '#170d33', nuit: '#33206b', nuit2: '#432b86', rose: '#ff5aa5', cyan: '#5fe0e4', jaune: '#ffd84d', corps: '#a3da45', corps2: '#c9f07c', ecran: '#fdfbff', tele: '#5a63c9', corr: '#d3104e' },
  NB: { nuit: '#ffffff', nuit2: '#ffffff', rose: '#cccccc', cyan: '#ffffff', jaune: '#ffffff', corps: '#e2e2e2', corps2: '#ffffff', ecran: '#ffffff', tele: '#dddddd' },
  consigne: 'Barre les deux écrans dont le ratio largeur : hauteur n’est ni 16 : 9, ni 4 : 3. Range les autres dans leur salle, du moins large au plus large : écris leurs lettres.',
  pouce: 'Par combien multiplier 16 pour avoir la largeur ? Et 9 pour avoir la hauteur ?',
  verifier: () => { exige(salle(0).length === 3 && salle(1).length === 3 && new Set(ECRANS.map(e => e[0])).size === 8, 'deux salles de trois écrans'); return [...salle(0), ...salle(1)].map(e => e[2]).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, cr = crayon(K, 4.6), { F, Fr, Fv, Fq, D, C } = cr, CL = nb ? '#111' : '#ffffff', TI = 'limelight';
    // ── La salle obscure, le faisceau, les perforations d'une pellicule. ──
    let s = K.fond(c('nuit')) + C(K.p('M525 756L-60 330V1210ZM525 756L1110 330V1210Z', c('nuit2'), RIEN) + suite(12, i => K.r(-22 + i * 96, 10, 54, 26, '#ffffff', 6, `${RIEN} opacity=".16"`)).join('')) + (nb ? D('M-40 1204H1090', 4) : K.p('M-40 1204H1090V1640H-40Z', '#22134f', RIEN));
    // ── Le titre en enseigne, le numéro sur un ticket, trois bobines. ──
    s += titre(K, 66, 112, 'Même ratio ?', 84, { F: TI, a: 'start', f: c('jaune'), bord: '#170d33', be: 14, ombre: c('rose'), dx: 5, dy: 6 });
    s += K.g(908, 110, F('M-76 -44H76V-14A14 14 0 0 0 76 14V44H-76V14A14 14 0 0 0 -76 -14Z', c('rose'), '#ffffff', 5) + D('M44 -36V36', 3.4).replace('fill="none"', 'fill="none" stroke-dasharray="6 9"') + K.t(-14, 4, K.n, 60, { F: TI, f: nb ? '#111' : '#170d33' }));
    s += signes(K, 696, 112, 49, (p) => Fr(0, 0, 21, p ? c('cyan') : nb ? '#ffffff' : c('nuit'), p ? '#555555' : '#ffffff', 4).replace(`stroke="${E}"`, `stroke="${nb ? '#111' : c('cyan')}"`) + suite(3, k => { const a = k * 2.094 - 1.57; return K.ro(10 * Math.cos(a), 10 * Math.sin(a), 4.2, p ? (nb ? '#ffffff' : c('nuit')) : (nb ? '#111' : c('cyan')), RIEN); }).join(''));
    s += K.consigne(66, 178, 918, 200, { z: 44, w: 500, lh: 1.12, f: CL, css: 'letter-spacing:.2px' });
    // ── Les pattes, derrière ; les écrans ; l'araignée, devant. ──
    const pattes = [[[430, 712], [372, 640], [330, 610], [262, 566]], [[500, 680], [470, 640], [500, 590], [520, 536]], [[620, 712], [678, 640], [720, 610], [788, 566]], [[424, 756], [372, 720], [332, 738], [286, 752]], [[626, 756], [678, 720], [718, 738], [764, 752]], [[430, 800], [372, 880], [326, 900], [262, 950]], [[540, 850], [582, 890], [556, 930], [530, 974]], [[620, 800], [678, 880], [724, 900], [788, 950]]];
    s += pattes.map(([a, b, d, e]) => { const t = `M${a.join(' ')}C${b.join(' ')} ${d.join(' ')} ${e.join(' ')}`; return D(t, 25) + D(t, 16, c('corps'), '#e2e2e2') + (nb ? '' : K.p(t, 'none', K.o(16, 'stroke-dasharray="2 26"', c('corps2')))); }).join('');
    s += ECRANS.map((e, i) => ecran(e, ...OU[i])).join('') + K.g(525, 752, araignee(K, cr));
    s += K.t(525, 1160, 'largeur × hauteur, en cm (les dessins ne sont pas à l’échelle)', 40, { w: 500, i: true, f: CL });
    // ── Les deux salles. ──
    s += [[66, '16 : 9'], [562, '4 : 3']].map(([x, t]) => Fq(x, 1262, 422, 226, c('ecran'), 16, '#ffffff', 5) + Fq(x + 66, 1232, 290, 64, c('jaune'), 12, '#ffffff', 5) + K.t(x + 211, 1266, 'salle ' + t, 48, { w: 700 }) + K.t(x + 24, 1338, 'moins large', 36, { w: 600, a: 'start' }) + K.t(x + 398, 1338, 'plus large', 36, { w: 600, a: 'end' }) + D(`M${x + 188} 1340H${x + 248}m-12 -10l12 10l-12 10`, 4)).join('');
    s += casesA(K, [...[0, 1, 2].map(i => [88 + i * 137, 1366]), ...[0, 1, 2].map(i => [584 + i * 137, 1366])], { cote: 104, rx: 10, z: 80 });
    return s + K.pied({ w: 600, z: 21, f: CL });
    /** Un écran : toujours le même poste, ses dimensions, sa lettre. */
    function ecran([l, h, L], x, y) { const f = format([l, h]); return Fq(x - 112, y - 68, 224, 136, c('tele'), 18, '#dddddd', 5) + Fq(x - 96, y - 54, 192, 108, c('ecran'), 10, '#ffffff', 4) + (f < 0 ? cerne(K, `M${x - 106} ${y + 64}L${x + 106} ${y - 64}M${x - 106} ${y - 64}L${x + 106} ${y + 64}`, 9) : '') + K.t(x, y + 12, `${l} × ${h}`, 58, { w: 600, halo: K.sol && f < 0 ? '#ffffff' : undefined, he: 10 }) + pastille(K, x - 96, y - 58, L, 31, { f: c('jaune'), z: 46, w: 700, dy: 1 }) + (f < 0 ? '' : K.corr(Fq(x + 32, y + 40, 86, 44, '#ffffff', 8, '#ffffff', 4) + K.t(x + 75, y + 63, FORMATS[f].join(' : '), 36, { w: 700, f: K.ROUGE }))); } },
  etapes: ['On cherche le nombre qui multiplie à la fois 16 et 9 (ou 4 et 3). Le ratio 16 : 9 donne 32 × 18 (× 2), 48 × 27 (× 3) et 80 × 45 (× 5), d’où O, R, A. Le ratio 4 : 3 donne 12 × 9 (× 3), 20 × 15 (× 5) et 40 × 30 (× 10), d’où N, G, E.', '26 × 19 : on a ajouté 10 à 16 et à 9, ce n’est pas multiplier. 18 × 32 : largeur et hauteur échangées, c’est un téléphone debout. Le mot est ORANGE.'] };
/** L'araignée projectionniste : le corps velu, les lunettes en relief, le nœud papillon ; 240 de large autour de (0, 0). */
function araignee(K, { F, Fr, Fv, Fq, D, C }) { const c = K.c, nb = K.nb, E = K.encre, O = c('corps'), O2 = c('corps2'); let s = '';
  const poils = (a, b, n, k) => 'M' + suite(n * 2, i => { const t = i * Math.PI / n, r = i % 2 ? 1 : k; return `${(a * r * Math.cos(t)).toFixed(1)} ${(b * r * Math.sin(t)).toFixed(1)}`; }).join('L') + 'Z';
  s += F(poils(114, 106, 46, 1.075), O, '#e2e2e2', 5) + C([[-74, 52, 14], [-46, 78, 9], [78, 48, 12], [52, 76, 8], [88, 14, 7]].map(([x, y, r]) => K.ro(x, y, r, O2, RIEN)).join(''));
  // Quatre petits yeux au-dessus des lunettes.
  s += [[-48, -70, 11], [-18, -82, 12], [18, -82, 12], [48, -70, 11]].map(([x, y, r]) => Fr(x, y, r, '#ffffff', '#ffffff', 3.6) + K.ro(x * .94, y + 3, r * .46, E, RIEN)).join('');
  // Les lunettes de cinéma en relief : un verre rouge, un verre bleu ; hachures sur la photocopie.
  s += F('M-104 -44H104L98 16C94 30 30 32 18 4Q0 -10 -18 4C-30 32 -94 30 -98 16Z', '#ffffff', '#ffffff', 5) + F('M-84 -30H-18L-24 2C-34 16 -76 16 -80 6Z', nb ? K.hachures('verre', '#777', { pas: 9, e: 2 }) : '#ff4f6d', nb ? K.hachures('verre', '#777', { pas: 9, e: 2 }) : '', 4) + F('M84 -30H18L24 2C34 16 76 16 80 6Z', c('cyan'), '#ffffff', 4) + [-1, 1].map(q => K.ro(q * 46, -10, 9, E, RIEN)).join('') + D('M-104 -40L-122 -52M104 -40L122 -52', 7);
  s += D('M-34 40Q0 66 34 40', 5) + F('M-22 47L-15 64L-8 53ZM22 47L15 64L8 53Z', '#ffffff', '#ffffff', 3.4);
  s += F('M0 88L-36 70V108ZM0 88L36 70V108Z', c('rose'), '#cccccc') + Fr(0, 88, 10, c('jaune'));
  return s; }

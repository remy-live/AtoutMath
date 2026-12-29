// PLUS GRAND OU PLUS PETIT ? — douze ampoules autour d'un miroir de loge, douze produits. Sans rien calculer : le premier nombre ressort-il plus grand ? On colorie ces ampoules-là ; leurs lettres, dans l'ordre de lecture, font le mot.
// Les pièges : « multiplier agrandit toujours » (25 × 0,98) ; croire que tout se joue sur le premier nombre (0,9 × 1,1 grandit et reste sous 1 ; 1,9 × 0,7 rapetisse et reste au-dessus). Trop ou trop peu d'ampoules : aucun autre mot à une ampoule près (toutes les parties essayées au dictionnaire).
// Unicité : verifier() compare à 1 le second facteur DESSINÉ, puis compare le produit exact au premier nombre, et exige que les deux disent la même chose.
import { compare, crayon, etoile, fois, oval, RIEN, semis, suite } from '../outils-6-05.mjs';
const AMPOULES = [['35', '1,1', 'V'], ['35', '0,9', 'R'], ['0,6', '1,5', 'E'], ['8', '1,02', 'D'], ['4', '0,99', 'A'], ['12', '1,01', 'E'], ['0,3', '2', 'T'], ['25', '0,98', 'U'], ['0,9', '1,1', 'T'], ['6', '0,25', 'S'], ['47', '1,08', 'E'], ['1,9', '0,7', 'L']];
const grandit = ([a, b]) => { const p = compare(fois(a, b), a), q = compare(b, '1'); if (!p || !q || p > 0 !== q > 0) throw new Error(a + ' × ' + b); return p > 0; };
export default { nom: 'Plus grand ou plus petit ?', reponse: 'VEDETTE', dur: 2, maths: ['multiplier par un nombre plus grand ou plus petit que 1'], mecanisme: 'allumer ce qui grandit', monde: 'la loge d’une souris de music-hall, son miroir déformant et ses ampoules', source: '6e, chapitre 5',
  police: 'josefin-sans', polices: ['limelight', 'jost'], C: { encre: '#260b2b', nuit: '#4a1650', velours: '#7c1f56', or: '#f7c351', rose: '#ffb0c6', creme: '#fff5e4', gris: '#cfc3dc', eau: '#7fd8cf', corr: '#0c9a88' },
  NB: { nuit: '#ffffff', velours: '#ffffff', or: '#ffffff', rose: '#ffffff', creme: '#ffffff', gris: '#dddddd', eau: '#ffffff' },
  consigne: 'Sans calculer : le premier nombre <span style="white-space:nowrap">va-t-il</span> grandir ? Si oui, colorie l’ampoule. Écris ces lettres : la colonne de gauche, puis celle de droite.', pouce: 'Multiplier par 1 ne change rien. Et par un peu plus que 1 ? Et par un peu moins ?',
  verifier: () => AMPOULES.filter(grandit).map(a => a[2]).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, LM = 'limelight', { A, Ar, F, Fr, Fv, Fq, T, D, O, C } = crayon(K, 4), n1 = K.n1, OR = nb ? '#ffffff' : c('or'), CL = nb ? '#111' : c('creme');
    let s = K.fond(nb ? '#fff' : c('nuit'));
    // ── Le velours : des plis, une frange d'or, une lueur derrière le miroir. ──
    s += C(suite(15, i => K.p(`M${i * 76 - 40} -30C${i * 76 - 10} 500 ${i * 76 - 50} 1000 ${i * 76 - 30} 1330H${i * 76 + 8}C${i * 76 - 6} 1000 ${i * 76 + 30} 500 ${i * 76 + 4} -30Z`, c('velours'), 'stroke="none" opacity=".55"')).join('')) + C(K.ro(525, 860, 560, K.degrade('halo', [[0, '#ff9fb8', .5], [1, '#ff9fb8', 0]], 'rond'), RIEN));
    // ── La tablette de la coiffeuse. ──
    s += Fq(-40, 1262, 1130, 400, nb ? '#fff' : '#8c2b62', 0) + Fq(-40, 1246, 1130, 26, OR, 0);
    // ── Le miroir et son reflet immense. ──
    const cadre = (d) => `M${352 - d} ${1246 + d}V${668}C${352 - d} ${540 - d} ${430 - d} ${470 - d} 525 ${470 - d}S${698 + d} ${540 - d} ${698 + d} 668V${1246 + d}Z`;
    s += K.p(cadre(0), OR, K.o(5)) + K.p('M376 1232V672C376 556 446 494 525 494S674 556 674 672V1232Z', nb ? '#fff' : '#d9f3f1', K.o(4));
    s += K.dans('glace', '<path d="M378 1230V672C378 558 448 496 525 496S672 558 672 672V1230Z"/>', C(K.p('M360 900L640 480H700L360 1010ZM380 1240L700 760V830L430 1240Z', '#ffffff', 'stroke="none" opacity=".55"')) + K.g(525, 1000, souris(K), 1.22) + K.r(360, 1152, 330, 100, nb ? '#fff' : '#8c2b62', 0, K.o(4)) + K.r(360, 1152, 330, 14, OR, 0, K.o(4)));
    s += K.p('M376 1232V672C376 556 446 494 525 494S674 556 674 672V1232Z', 'none', K.o(4));
    // ── La vraie souris, de dos, toute petite sur son tabouret ; ses pots de crème. ──
    s += K.g(525, 1262, dos(K), .84) + K.g(446, 1262, Fq(-26, -34, 52, 34, nb ? '#fff' : c('eau'), 8) + Fq(-30, -48, 60, 18, OR, 6) + Fr(0, -56, 7, OR)) + K.g(610, 1262, Fq(-13, -40, 26, 40, OR, 3) + F('M-10 -40V-62L10 -72V-40Z', '#e0245e', '#bbbbbb'));
    // ── Douze ampoules, six de chaque côté, et leur produit. ──
    s += AMPOULES.map((a, i) => { const g = i < 6 ? -1 : 1, y = 516 + (i % 6) * 126, x = 525 + g * 222, X0 = 525 + g * 366, bon = grandit(a);
      return C(bon ? '' : '') + C(K.ro(x, y, 66, K.degrade('amp', [[.5, '#fff0c0', .75], [1, '#fff0c0', 0]], 'rond'), RIEN)) + K.p(`M${x - g * 30} ${y - 17}H${525 + g * 172}V${y + 17}H${x - g * 30}Z`, OR, K.o(4)) + K.p(doux4(X0 - 98, y - 37, 196, 74), nb ? '#fff' : c('creme'), K.o(4)) + K.ro(x, y, 41, '#ffffff', K.o(4.5)) + K.corr(K.ro(x, y, 37, bon ? '#ffd75e' : '#ffffff', RIEN)) + K.t(x, y + 5, a[2], 50, { w: 700 }) + (bon ? K.corr(K.ro(x, y, 45, 'none', K.o(9, '', K.ROUGE))) : '')
        + K.t(X0, y + 1, a[0] + ' × ' + a[1], 38, { w: 600, F: 'jost' }); }).join('');
    // ── L'enseigne : le grand mot en grand, le petit en petit. ──
    s += K.t(525, 126, 'Plus grand', 130, { F: LM, f: nb ? '#111' : OR }) + K.t(525, 218, 'ou plus petit ?', 54, { F: LM, f: CL });
    s += K.consigne(74, 256, 902, 190, { z: 42, w: 600, lh: 1.08, v: 'center', a: 'center', f: CL });
    // Le numéro sur l'étoile de la porte, la difficulté en trois petites ampoules.
    s += K.p(etoile(918, 220, 54, 5, .58), OR, K.o(4)) + K.t(918, 226, K.n, 38, { w: 700, f: E }) + K.points(104, 214, { pas: 42, signe: (x, y, p) => K.ro(x, y, 14, p ? (nb ? '#111' : '#fff0a8') : nb ? '#fff' : c('nuit'), K.o(3.6, '', nb ? '#111' : c('or'))) });
    s += C(K.grain(.06, '#260b2b'));
    return s + K.cases(1338, { cote: 110, jeu: 22, z: 84, dessin: (x, y, k) => K.r(x - 7, y - 7, k + 14, k + 14, OR, 14, K.o(4)) + K.r(x, y, k, k, '#fff', 8, K.o(4)) }) + K.pied({ z: 20, w: 500, F: 'jost', f: CL }); },
  etapes: ['Je compare à 1 le nombre par lequel on multiplie. Plus que 1 : le résultat est plus grand que le nombre de départ. Moins que 1 : il est plus petit.', 'Grandissent : × 1,1 (V), × 1,5 (E), × 1,02 (D), × 1,01 (E), × 2 (T), × 1,1 (T), × 1,08 (E).', 'Rapetissent : × 0,9 ; × 0,99 ; × 0,98 ; × 0,25 ; × 0,7.', 'Attention à 0,9 × 1,1 : c’est moins que 1, mais c’est plus que 0,9 !', 'Dans son miroir, elle est la VEDETTE.'] };
const doux4 = (x, y, w, h) => `M${x + 12} ${y}H${x + w - 12}Q${x + w - 12} ${y + 12} ${x + w} ${y + 12}V${y + h - 12}Q${x + w - 12} ${y + h - 12} ${x + w - 12} ${y + h}H${x + 12}Q${x + 12} ${y + h - 12} ${x} ${y + h - 12}V${y + 12}Q${x + 12} ${y + 12} ${x + 12} ${y}Z`;
/** Une plume d'autruche, plantée en (0, 0), de h de haut. */
const plume = (K, h, a, f) => K.g(0, 0, K.p(`M0 0C-30 ${-h * .2} -40 ${-h * .7} -18 ${-h * .92}C-10 ${-h * 1.04} 22 ${-h * 1.02} 26 ${-h * .84}C40 ${-h * .6} 26 ${-h * .2} 0 0Z`, f, K.o(3.6)) + K.p(`M0 0C-4 ${-h * .3} -6 ${-h * .6} 4 ${-h * .86}M-3 ${-h * .3}l-17 -14M-2 ${-h * .3}l16 -16M-3 ${-h * .5}l-20 -15M-2 ${-h * .5}l22 -18M0 ${-h * .68}l-17 -13M0 ${-h * .68}l19 -15`, 'none', K.o(2.8)), 1, a);
/** Le reflet : la souris en grande tenue, le menton en (0, 0). */
function souris(K) { const nb = K.nb, f = (h, g = '#ffffff') => nb ? g : h, o = (e = 3.6) => K.o(e), G = f('#cfc3dc', '#dddddd'), G2 = f('#b6a6c8', '#c4c4c4'), R = f('#ffb0c6'), S = RIEN, boa = f('#ff6f9c', '#ffffff');
  let s = [[-48, 26, 170], [48, -26, 170], [-24, 13, 210], [24, -13, 210], [0, 0, 232]].map(([x, a, h], i) => K.g(x * .6, -150, plume(K, h, -a, i > 3 ? f('#ffffff') : i > 1 ? f('#7fd8cf', '#eeeeee') : f('#ffb0c6')))).join('');
  // Le buste, la robe à sequins, le boa sur les épaules, le collier. Les coudes sont posés sur la tablette, comme elle : pas de ventre, donc rien qui ressemble à une porte.
  s += K.p('M-66 134C-76 60 -40 6 0 6S76 60 66 134Z', G, o()) + K.p('M-64 134L-60 74Q0 60 60 74L64 134Z', f('#7fd8cf', '#ffffff'), o()) + (nb ? '' : [[-40, 92], [-14, 84], [14, 98], [40, 88], [-28, 116], [2, 116], [32, 118]].map(([x, y]) => K.p(etoile(x, y, 8, 4, .35), '#ffffff', S)).join(''));
  s += [[-112, 92], [-106, 66], [-92, 44], [-72, 30], [-48, 24], [112, 92], [106, 66], [92, 44], [72, 30], [48, 24], [-24, 24], [24, 24], [0, 26]].map(([x, y]) => K.p(etoile(x, y, 24, 9, .74, x), boa, o(3.2))).join('');
  // Les oreilles, la tête.
  s += [-1, 1].map(g => K.ro(g * 78, -138, 50, G2, o()) + K.ro(g * 78, -134, 33, R, o(3))).join('') + K.p('M-84 -86C-84 -140 -44 -162 0 -162S84 -140 84 -86C84 -40 36 0 0 0S-84 -40 -84 -86Z', G, o()) + K.p('M-46 -44C-44 -62 -20 -66 0 -66S44 -62 46 -44C44 -18 20 -4 0 -4S-44 -18 -46 -44Z', f('#fff5ee'), S);
  s += [-1, 1].map(g => K.ov(g * 36, -88, 17, 21, '#ffffff', o(3.4)) + K.ro(g * 36 + 3, -84, 10, K.encre, S) + K.ro(g * 36 + 7, -89, 3.6, '#ffffff', S) + K.p(`M${g * 36 - 18} -94Q${g * 36} -118 ${g * 36 + 18} -94Q${g * 36} -106 ${g * 36 - 18} -94Z`, f('#7fd8cf', '#777777'), o(2.8)) + K.p(`M${g * 50} -104l${g * 12} -10M${g * 54} -96l${g * 14} -4`, 'none', o(3.6))).join('') + (nb ? '' : K.ro(-60, -56, 12, '#ff8fb0', 'stroke="none" opacity=".6"') + K.ro(60, -56, 12, '#ff8fb0', 'stroke="none" opacity=".6"'));
  s += K.ov(0, -56, 12, 9, f('#ff6f9c', '#111111'), o(3)) + K.p('M0 -47V-38', 'none', o(3)) + K.p('M-20 -38Q-8 -44 0 -38Q8 -44 20 -38Q8 -18 0 -18T-20 -38Z', f('#e0245e', '#888888'), o(3)) + K.p('M-20 -38Q0 -28 20 -38', 'none', o(2.6)) + K.p('M-54 -46l-40 -8M-54 -36l-40 4M54 -46l40 -8M54 -36l40 4', 'none', o(2.6)) + K.ro(38, -30, 3.4, K.encre, S);
  // Les bras gantés, coudes sur la tablette, le menton dans les mains.
  s += [-1, 1].map(g => K.g(0, 0, K.p('M100 136Q98 62 62 8', 'none', K.o(31)) + K.p('M100 136Q98 62 62 8', 'none', K.o(24, '', f('#e0245e', '#cccccc'))) + K.p('M46 -10C40 -26 56 -34 62 -22C68 -36 84 -30 80 -14C90 -16 92 0 82 8C72 18 52 14 46 -10Z', f('#e0245e', '#cccccc'), o(3.4)) + K.p('M60 -20l2 12M76 -12l-4 10', 'none', o(2.8)), 1, 0, g)).join('');
  // Le diadème.
  return s + K.p('M-52 -146Q0 -176 52 -146L46 -130Q0 -156 -46 -130Z', f('#f7c351'), o(3.4)) + K.p('M0 -190L13 -170L0 -148L-13 -170Z', f('#e0245e', '#ffffff'), o(3.4)); }
/** La vraie souris, de dos, haute de 130, plumes comprises ; le tabouret posé en (0, 0). */
function dos(K) { const nb = K.nb, f = (h, g = '#ffffff') => nb ? g : h, o = (e = 3.4) => K.o(e), G = f('#cfc3dc', '#dddddd'); return K.p('M-22 -26L-28 0M22 -26L28 0', 'none', o(5)) + K.p('M14 -44C48 -40 34 -10 56 -12', 'none', o(9)) + K.p('M14 -44C48 -40 34 -10 56 -12', 'none', K.o(3.4, '', f('#ffb0c6'))) + K.r(-34, -38, 68, 14, f('#f7c351'), 7, o()) + K.g(0, -96, plume(K, 58, -16, f('#ffb0c6')) + plume(K, 58, 16, f('#ffb0c6')) + plume(K, 66, 0, '#ffffff'), .8) + K.p('M-24 -38C-32 -66 -14 -76 0 -76S32 -66 24 -38Z', f('#7fd8cf'), o()) + K.ro(-22, -108, 15, G, o()) + K.ro(22, -108, 15, G, o()) + K.ro(0, -92, 23, G, o()) + [-20, -7, 7, 20].map(x => K.p(etoile(x, -68, 10, 8, .72), f('#ff6f9c'), o(2.4))).join(''); }

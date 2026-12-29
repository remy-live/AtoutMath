// NUIT LASER — dix lasers, deux par numéro. On prolonge à la règle les deux lasers d'un même numéro : ils se croisent sur une lettre, ou bien ils sont parallèles, et l'on écrit A.
// Les parallèles (2 et 5) ne se devinent pas à l'œil : les deux lasers sont perpendiculaires à la même barre, et le codage le dit. Les pièges : les lettres T, L, O, U sont là où se croisent deux lasers de numéros DIFFÉRENTS.
// Unicité : verifier() prolonge les droites DESSINÉES ; un croisement doit tomber au centre d'une lettre (à une unité près), les deux lasers doivent se couper sous 50° au moins, et aucune droite d'un autre numéro ne passe à moins de 80 de la bonne lettre (positions trouvées par une recherche au hasard, notées en dur).
import { RIEN, angle, auSegment, crayon, croise, dist, ecart, jeton, mesure, n1, signes, suite, tourne } from '../outils-6-14.mjs';
const LETTRES = [['S', 306, 699], ['M', 830, 674], ['B', 510, 832], ['T', 399, 791], ['L', 721, 891], ['R', 690, 770], ['O', 590, 737], ['U', 411, 951]], A = (l) => LETTRES.find(x => x[0] === l).slice(1);
/** Deux lasers posés sur une barre de centre (x, y), d'inclinaison a, écartés de d : perpendiculaires à la barre, donc parallèles. */
const barre = (x, y, a, d, q = 170) => { const C = [x, y], bout = (k, v) => tourne([x + k * d / 2, y + v], a, C); return { C, a, L: [-1, 1].map(k => [bout(k, 0), bout(k, q)]), B: [bout(-1.62, 0), bout(1.62, 0)] }; };
/** Deux lasers qui visent le même point : on n'en dessine que le début. */
const vise = (l, P, k) => ({ L: P.map(p => { const S = A(l); return [p, [p[0] + (S[0] - p[0]) * k, p[1] + (S[1] - p[1]) * k]]; }) });
const DUOS = [vise('S', [[100, 497], [104, 850]], .46), barre(474, 466, -4, 194), vise('M', [[936, 462], [648, 462]], .5), vise('B', [[281, 1104], [726, 1104]], .38), barre(946, 945, 79, 191, 138)];
const lit = ({ L: [[a, b], [p, q]] }) => { const u = [b[0] - a[0], b[1] - a[1]], v = [q[0] - p[0], q[1] - p[1]]; if (Math.abs(u[0] * v[1] - u[1] * v[0]) < 1e-3 * Math.hypot(...u) * Math.hypot(...v)) return 'A'; const c = croise(a, b, p, q), T = LETTRES.filter(l => dist(l.slice(1), c) < 1); if (T.length !== 1) throw new Error('pas de lettre au croisement'); const m = mesure(a, c, p); if (m < 50 || m > 130) throw new Error('croisement trop rasant : ' + n1(m)); return T[0][0]; };
export default { nom: 'Nuit laser', reponse: 'SAMBA', dur: 2, maths: ['droites sécantes, droites parallèles ; perpendiculaires à une même droite'], mecanisme: 'prolonger des droites à la règle', monde: 'un concert électro, ses lasers dans la fumée et un paresseux aux platines', source: '6e, chapitre 14',
  police: 'rubik', polices: ['monoton'], C: { encre: '#1f1040', nuit: '#2b1260', nuit2: '#170838', rose: '#ff3f98', cyan: '#19b8cf', jaune: '#ffd93b', fumee: '#f3ecff', poil: '#b98d68', masque: '#f7e6cd', corr: '#e0115f' },
  NB: { nuit: '#ffffff', nuit2: '#ffffff', rose: '#cfcfcf', cyan: '#e2e2e2', jaune: '#ffffff', fumee: '#ffffff', poil: '#dddddd', masque: '#ffffff' },
  consigne: 'Prolonge à la règle les deux lasers de chaque numéro. Écris la lettre où ils se croisent. S’ils sont parallèles, écris A.', pouce: 'Deux lasers perpendiculaires à la même barre peuvent-ils se rencontrer ?',
  verifier: () => DUOS.map((d, i) => { const l = lit(d); if (l !== 'A') DUOS.forEach((e, j) => { const m = lit(e); if (j !== i) for (const [a, b] of e.L) if ((m === 'A' ? ecart(A(l), a, b) : auSegment(A(l), a, A(m))) < 80) throw new Error('un laser ' + (j + 1) + ' frôle ' + l); }); return l; }).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, P = crayon(K, 3.8), T = 'monoton', blanc = nb ? '#111' : '#ffffff', fer = nb ? '#111' : '#8d7bc7', R = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
    let s = K.fond(nb ? '#fff' : K.degrade('nuit', [[0, '#170838'], [.45, '#3a1780'], [1, '#1b0a45']]));
    s += nb ? '' : [[120, '#ff3f98'], [525, '#19b8cf'], [930, '#ff3f98']].map(([x, f]) => K.p(`M${x} -40L${x - 210} 420H${x + 210}Z`, f, `${RIEN} opacity=".16"`)).join('');
    // Le titre au néon.
    s += K.t(66, 122, 'NUIT LASER', 104, { F: T, a: 'start', f: nb ? '#111' : '#ff7ab8', q: nb ? '' : K.fx.lueur(7, '#ff2e8e') });
    s += K.g(918, 104, K.ro(0, 0, 54, nb ? '#fff' : '#170838', K.o(5, '', nb ? '#111' : '#25d6ee')) + K.ro(0, 0, 44, 'none', K.o(2.4, '', nb ? '#111' : '#25d6ee')) + K.t(0, 1, K.n, 42, { w: 700, f: blanc }));
    s += signes(K, 872, 186, 46, p => K.p('M-14 12L-4 -14H4L14 12Z', p ? nb ? '#111' : c('jaune') : nb ? '#fff' : '#3a1780', K.o(3.4, '', nb ? '#111' : c('jaune'))));
    s += K.consigne(66, 190, 780, 196, { z: 42, w: 500, lh: 1.14, a: 'left', v: 'center', f: blanc });
    // La fumée, où l'on trace, et la structure de métal.
    const treillis = (x, y, w, h) => { const v = h > w, n = Math.round((v ? h : w) / 46), p = (v ? h : w) / n; return K.r(x, y, w, h, nb ? '#fff' : '#241052', 0, K.o(4, '', fer)) + K.p(suite(n, i => v ? `M${x} ${n1(y + i * p)}L${x + w} ${n1(y + (i + .5) * p)}L${x} ${n1(y + (i + 1) * p)}` : `M${n1(x + i * p)} ${y}L${n1(x + (i + .5) * p)} ${y + h}L${n1(x + (i + 1) * p)} ${y}`).join(''), 'none', K.o(3, '', fer)); };
    s += treillis(-30, 392, 1110, 32) + treillis(18, 424, 34, 800) + treillis(998, 424, 34, 800);
    s += K.r(52, 424, 946, 770, c('fumee'), 0, nb ? K.o(4) : RIEN) + (nb ? '' : K.p('M52 1194V1030C130 990 190 1050 270 1030S400 1080 520 1050S700 1010 780 1050S920 1010 998 1040V1194Z', '#dccdf7', RIEN) + K.p('M52 560C150 520 260 600 380 560S640 600 760 556S920 590 998 560V640C900 670 800 630 690 660S420 640 300 668S130 640 52 660Z', '#eadffb', RIEN));
    // La solution, sous les lettres : les droites prolongées.
    s += K.corr(DUOS.map((d, i) => { const l = lit(d), f = K.ROUGE; return d.L.map(([a, b]) => { const u = [(b[0] - a[0]) / dist(a, b), (b[1] - a[1]) / dist(a, b)], q = l === 'A' ? i === 1 ? 640 : 800 : dist(a, A(l)) + 34; return K.p(`M${n1(b[0])} ${n1(b[1])}L${n1(a[0] + u[0] * q)} ${n1(a[1] + u[1] * q)}`, 'none', K.o(6, l === 'A' ? 'stroke-dasharray="16 13"' : '', f)); }).join(''); }).join(''));
    // Les lettres, des boules de lumière.
    s += LETTRES.map(([l, x, y]) => jeton(K, x, y, l, 31, { z: 46, e: 4 })).join('') + K.corr(DUOS.filter(d => lit(d) !== 'A').map(d => K.ro(...A(lit(d)), 38, 'none', K.o(8, '', K.ROUGE))).join(''));
    // Les lasers : un halo de couleur, une ligne franche.
    const COUL = ['rose', 'cyan', 'rose', 'cyan', 'rose'];
    s += DUOS.map((d, i) => d.L.map(([a, b]) => (nb ? '' : K.p(`M${n1(a[0])} ${n1(a[1])}L${n1(b[0])} ${n1(b[1])}`, 'none', K.o(17, 'opacity=".55"', c(COUL[i])))) + K.p(`M${n1(a[0])} ${n1(a[1])}L${n1(b[0])} ${n1(b[1])}`, 'none', K.o(5))).join('')).join('');
    s += DUOS.map((d, i) => { const f = c(COUL[i]); let r = '';
      if (d.B) r += K.p(`M${d.B.map(p => p.map(n1).join(' ')).join('L')}`, 'none', K.o(13)) + K.p(`M${d.B.map(p => p.map(n1).join(' ')).join('L')}`, 'none', K.o(5.4, '', nb ? '#fff' : '#cbb8f5')) + d.L.map(([a, b], j) => angle(K, d.C, a, b, { droit: true, r: 50, e: 4.6 })).join('');
      r += d.L.map(([a, b]) => K.g(a[0], a[1], (d.B ? '' : P.Fr(0, 0, 8, '#ffffff')) + P.F(d.B ? 'M-8 -15H-44V15H-8Z' : 'M-2 -17L-16 -15H-48V15H-16L-2 17Z', nb ? '#ddd' : '#3a1780') + K.p('M-26 -15V15M-35 -15V15', 'none', K.o(3)), 1, R(a, b))).join('');
      return r; }).join('');
    // Les numéros : un par barre, sinon un par laser.
    const num = (x, y, n) => K.ro(x, y, 25, nb ? '#111' : c('jaune'), K.o(4)) + K.t(x, y + 1, n, 38, { w: 700, f: nb ? '#fff' : E });
    s += num(98, 566, 1) + num(98, 922, 1) + num(...DUOS[1].C, 2) + num(954, 528, 3) + num(712, 460, 3) + num(226, 1094, 4) + num(782, 1094, 4) + num(...DUOS[4].C, 5);
    // La scène, les enceintes, la cabine et son paresseux.
    s += K.r(-40, 1194, 1130, 460, nb ? '#fff' : '#1b0a45', 0, K.o(4)) + (nb ? '' : K.r(-40, 1194, 1130, 10, '#ff3f98', 0, RIEN));
    s += [[72, 1], [862, -1]].map(([x]) => P.Fq(x, 1226, 116, 250, '#3a1780', 10) + [[1282, 38], [1396, 48]].map(([y, r]) => P.Fr(x + 58, y, r, '#170838', '#dddddd') + P.Fr(x + 58, y, r * .5, '#ff3f98', '#ffffff') + K.ro(x + 58, y, r * .16, E, RIEN)).join('')).join('');
    s += K.g(503, 1190, paresseux(K, P));
    s += P.F('M248 1212H758L738 1322H268Z', '#19b8cf', '#ffffff', 4.4) + K.p('M248 1212H758V1230H248Z', nb ? '#fff' : '#7fe6f2', K.o(4));
    s += suite(15, i => { const h = [2, 4, 3, 5, 4, 2, 3, 5, 3, 2, 4, 5, 3, 4, 2][i]; return suite(h, j => K.r(293 + i * 28.6, 1303 - j * 13.5, 20, 9, nb ? (i % 2 ? '#fff' : '#bbb') : ['#170838', '#2b1260', '#5a2bb0', '#ff3f98', '#ffd93b'][j], 2, nb ? K.o(1.6) : RIEN)).join(''); }).join('');
    return s + K.cases(1366, { cote: 104, jeu: 22, z: 78, dessin: (x, y, k, i) => (nb ? '' : K.r(x - 7, y - 7, k + 14, k + 14, 'none', 16, K.o(5, '', '#ff3f98'))) + K.r(x, y, k, k, '#ffffff', 10, K.o(4.4)) + num(x + k / 2, y - 16, i + 1) }) + K.pied({ z: 20, w: 400, f: blanc }); },
  etapes: ['1 : S. 3 : M. 4 : B. Il suffit de prolonger les deux lasers jusqu’à leur croisement.', '2 et 5 : les deux lasers sont perpendiculaires à la même barre, ils sont donc parallèles ; ils ne se croiseront jamais, même hors de la feuille : A.', 'T, L, O et U attendent là où se croisent des lasers de numéros différents. Avec un paresseux aux platines, on danse une SAMBA très lente.'] };
/** Le paresseux DJ, de face, un casque sur les oreilles ; (0, 0) derrière la cabine, à hauteur de la table. */
function paresseux(K, P) { const nb = K.nb, E = K.encre, po = '#b98d68', fo = '#6b4a38', ma = '#f7e6cd';
  let s = P.T('M-62 -20C-116 -14 -150 -6 -172 14', 30, po, '#dddddd') + P.T('M62 -20C116 -14 150 -30 156 -72', 30, po, '#dddddd') + [[-184, 6], [-190, 14], [-186, 23]].map(([x, y]) => K.p(`M${x + 12} ${y}L${x - 10} ${y + 6}`, 'none', K.o(6, '', nb ? '#111' : ma))).join('') + [[146, -96], [156, -99], [166, -96]].map(([x, y]) => K.p(`M${x} ${y + 14}L${x} ${y - 8}`, 'none', K.o(6, '', nb ? '#111' : fo))).join('') + P.F('M-78 40C-86 -30 -50 -66 0 -66C50 -66 86 -30 78 40Z', po, '#dddddd');
  s += P.F('M0 -148C44 -148 68 -120 66 -84C64 -48 36 -30 0 -30C-36 -30 -64 -48 -66 -84C-68 -120 -44 -148 0 -148Z', po, '#dddddd') + P.F('M0 -126C32 -128 50 -108 48 -82C46 -56 26 -44 0 -44C-26 -44 -46 -56 -48 -82C-50 -108 -32 -128 0 -126Z', ma, '#ffffff', 3);
  s += P.O('M-10 -92C-22 -104 -46 -92 -52 -70C-40 -64 -16 -72 -10 -92ZM10 -92C22 -104 46 -92 52 -70C40 -64 16 -72 10 -92Z', fo) + (nb ? K.p('M-10 -92C-22 -104 -46 -92 -52 -70C-40 -64 -16 -72 -10 -92ZM10 -92C22 -104 46 -92 52 -70C40 -64 16 -72 10 -92Z', '#888', RIEN) : '');
  s += K.p('M-34 -82Q-26 -90 -18 -84M18 -84Q26 -90 34 -82', 'none', K.o(4.6, '', nb ? '#111' : '#fff6e6')) + P.F('M-11 -82Q0 -88 11 -82Q8 -70 0 -70Q-8 -70 -11 -82Z', E, '#111', 2) + K.p('M-20 -62Q0 -48 20 -62', 'none', K.o(4));
  s += K.p('M-66 -86C-70 -174 70 -174 66 -86', 'none', K.o(16)) + K.p('M-66 -86C-70 -174 70 -174 66 -86', 'none', K.o(8.6, '', nb ? '#fff' : '#ffd93b')) + [-1, 1].map(k => P.Fq(k * 70 - 14, -106, 28, 48, '#ff3f98', 13, '#cfcfcf')).join('');
  // Les deux platines, vues un peu de haut.
  return s + [-172, 172].map(x => P.Fv(x, 17, 70, 15, '#5a2bb0', '#dddddd') + K.ov(x, 16, 24, 5, nb ? '#fff' : '#ffd93b', K.o(2))).join(''); }

// REMPLIR LA BOÎTE — cinq boîtes de verre où l'on n'a posé qu'une guimauve sur chaque longueur : une rangée devant, une sur le côté, une colonne. Combien à l'étage du bas, combien d'étages, combien en tout ?
// Les pièges : s'arrêter à l'étage du bas (10, 12, 20 sont sur des sachets), ajouter les trois nombres (9, 10). Et deux boîtes de formes différentes ont le même volume, 24 : la même lettre deux fois, c'est voulu.
// Unicité : les trois nombres se relisent sur les cubes DESSINÉS ; chacun se voit ; un seul sachet par total ; les mauvais calculs donnent IAAAD, ou IIGI et rien : aucun mot (et SOTTE, HUTTE, LOTTE ne sont plus à une erreur près).
import { RIEN, boucle, cav, crayon, cubesV, doux, exige, pave, seul, signes, solide, unique, vus } from '../outils-6-18.mjs';
const FUITE = .55, BOITES = [[5, 2, 3], [4, 3, 3], [4, 3, 2], [6, 2, 2], [5, 4, 2]], SACHETS = [[9, 'G'], [10, 'I'], [12, 'A'], [20, 'D'], [24, 'T'], [30, 'H'], [36, 'O'], [40, 'E'], [48, 'R']];
/** Les guimauves déjà posées : la rangée de devant, celle du côté droit, la colonne du coin gauche. */
const posees = ([l, p, h]) => { const S = new Map(); for (let x = 0; x < l; x++) S.set([x, 0, 0] + '', [x, 0, 0]); for (let z = 0; z < p; z++) S.set([l - 1, 0, z] + '', [l - 1, 0, z]); for (let y = 0; y < h; y++) S.set([0, y, 0] + '', [0, y, 0]); return [...S.values()]; };
const lit = (b) => { const V = posees(b); exige(vus(V, FUITE) === V.length, 'une guimauve cachée'); return [V.filter(v => !v[1] && !v[2]).length, V.filter(v => !v[1] && v[0] === b[0] - 1).length, V.filter(v => !v[0] && !v[2]).length]; }, sachet = (n) => seul(SACHETS, s => s[0] === n, 'sachet ' + n);
export default { nom: 'Remplir la boîte', reponse: 'HOTTE', dur: 2, maths: ['volume d’un pavé droit : dénombrer par couches'], mecanisme: 'l’étage du bas, les étages, le total', monde: 'une confiserie de Noël, des boîtes de verre et un renne plein de sucre', source: '6e, chapitre 18',
  police: 'baloo-2', polices: ['sniglet', 'rubik', 'barlow-condensed'], C: { encre: '#3a1226', rose: '#ffd9dc', rose2: '#ffc7cd', rouge: '#c62b45', sapin: '#1f6a58', creme: '#fffaf0', or: '#f0b647', verre: '#eaf6f3', corr: '#1455a8' }, NB: { rose: '#ffffff', rose2: '#ffffff', rouge: '#ffffff', sapin: '#ffffff', creme: '#ffffff', or: '#ffffff', verre: '#ffffff' },
  consigne: 'On remplit chaque boîte de guimauves de 1 cm³. Combien dans l’étage du bas ? Combien d’étages ? Cherche le total, et écris sa lettre.', pouce: 'En bas, combien de rangées ? Et combien de guimauves dans chaque rangée ?',
  verifier: () => { const N = BOITES.map(b => { const [l, p, h] = lit(b); exige([l, p, h].join() === b.join(), 'boîte ' + b); sachet(l * p); return l * p * h; }); unique(SACHETS.map(s => s[0]), 'sachet'); return N.map(n => sachet(n)[1]).join(''); },
  marque: (K, i) => numero(K, i + 1),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, n1 = K.n1, G = 'sniglet', { A, F, Fr, Fv, Fq, T, D, O, C, oeil } = crayon(K, 4);
    // Le mur en sucre d'orge, une guirlande de sapin sous le titre.
    let s = K.fond(c('rose')) + C(K.r(-30, -30, 1110, 1200, K.motif('orge', 90, 90, '<rect width="45" height="90" fill="#ffc7cd"/>', 24), 0, 'opacity=".6"'));
    s += K.t(66, 108, 'Remplir la boîte', 80, { F: G, w: 800, a: 'start', f: nb ? '#111' : c('rouge'), halo: nb ? '#fff' : '#fffaf0', he: 14 });
    s += K.g(922, 108, F('M-58 -40H58V46H-58Z', c('sapin'), '#ffffff', 4.4) + O('M-10 -40H10V46H-10Z', '#f0b647') + F('M0 -40C-16 -74 -52 -68 -44 -48C-40 -38 -16 -38 0 -40C16 -38 40 -38 44 -48C52 -68 16 -74 0 -40Z', c('or'), '#ffffff', 4) + Fr(0, 6, 42, c('creme'), '#ffffff', 4) + K.t(0, 10, K.n, 42, { w: 800 }));
    s += F(doux([[66, 172], [984, 172], [984, 380], [66, 380]], 20), c('creme'), '#ffffff', 4.4) + K.consigne(92, 164, 690, 226, { z: 43, w: 600, lh: 1.13, v: 'center' });
    s += cubesV(K, 864, 284, 37.3, [[0, 0, 0]], tons()) + K.t(892, 326, '1 cm³', 42, { w: 700 });
    // ── Trois étagères, cinq boîtes, et le renne. ──
    const Y = [614, 854, 1094]; s += Y.map(y => F(`M-40 ${y}H1090V${y + 22}H-40Z`, c('sapin'), '#ffffff', 4) + C(K.p(`M-40 ${y + 6}H1090`, 'none', K.o(3, 'opacity=".45"', '#ffffff')))).join('') + renne(778, 1094);
    s += BOITES.map((b, i) => etal(b, 66 + (i % 2) * 470, Y[Math.floor(i / 2)], i)).join('');
    // ── Le comptoir : neuf sachets, puis les cases. ──
    s += A('M-40 1114H1090V1640H-40Z', c('rouge')) + D('M-40 1114H1090', 4) + C(K.p('M-40 1494H1090', 'none', K.o(4, 'opacity=".5"', '#ffd9dc')));
    const justes = BOITES.map(([l, p, h]) => l * p * h); s += SACHETS.map(([n, l], i) => { const x = 119 + i * 101.5, y = 1126, k = justes.includes(n); return F(`M${x - 42} ${y + 22}Q${x - 50} ${y + 80} ${x - 44} ${y + 128}H${x + 44}Q${x + 50} ${y + 80} ${x + 42} ${y + 22}Z`, c('creme'), '#ffffff', 4) + F(`M${x - 44} ${y + 24}L${x - 38} ${y}L${x - 19} ${y + 10}L${x} ${y}L${x + 19} ${y + 10}L${x + 38} ${y}L${x + 44} ${y + 24}Z`, c('or'), '#e4e4e4', 4) + K.t(x, y + 49, n, 44, { w: 600, F: 'rubik' }) + K.ro(x, y + 97, 27, '#fff', K.o(4)) + K.t(x, y + 98, l, 42, { w: 700, F: 'rubik' }) + (k ? K.corr(K.ro(x, y + 97, 31, 'none', K.o(7, '', K.ROUGE))) : ''); }).join('');
    s += K.g(118, 1396, signes(K, 0, -40, 40, (p) => Fq(-14, -14, 28, 28, p ? c('or') : c('rouge'), 6, p ? '#111111' : '#ffffff', 3.4), true));
    return s + K.cases(1340, { cote: 112, jeu: 34, marque: 36, z: 88, dessin: (x, y, k) => K.r(x, y, k, k, '#fff', 14, K.o(5)) }) + K.pied({ z: 21, w: 600, f: nb ? '#111' : '#fffaf0' });
    function tons() { return { k: FUITE, f: '#ffffff', d: nb ? '#ffffff' : '#fff0f1', c: nb ? '#dcdcdc' : '#f4b3bd', e: 3.6, deco: nb ? null : (f, k) => f.t === 'face' ? K.p(`M${n1(f.Q[3][0] + k * .22)} ${n1(f.Q[3][1] + k * .5)}q0 ${n1(-k * .28)} ${n1(k * .28)} ${n1(-k * .28)}`, 'none', K.o(3.4, '', '#ffd3d8')) : '' }; }
    /** Une boîte de verre sur son étagère, ses guimauves, et les trois lignes à remplir. (x, y) : le bord gauche, l'étagère. */
    function etal([l, p, h], x, y, i) { const k = 37.3, P = cav(x + 2, y - 4, k, { k: FUITE * Math.SQRT2 }), S = pave(l, h, p), Q = (X, Yy, Z) => P([X, Yy, Z]).map(n1).join(' '), tr = (d, e, q = '') => K.p(d, 'none', K.o(e, q)), v = [[l * p, 'en bas'], [h, 'étages'], [l * p * h, 'total']];
      let g = K.p(`M${Q(0, 0, 0)}L${Q(l, 0, 0)}L${Q(l, 0, p)}L${Q(l, h, p)}L${Q(0, h, p)}L${Q(0, h, 0)}Z`, nb ? '#fff' : '#eaf6f3', 'opacity=".92"') + K.p(`M${Q(0, 0, 0)}L${Q(l, 0, 0)}L${Q(l, 0, p)}L${Q(0, 0, p)}Z`, nb ? '#fff' : '#cfe6df', RIEN) + tr(`M${Q(0, 0, 0)}L${Q(0, 0, p)}L${Q(l, 0, p)}M${Q(0, 0, p)}L${Q(0, h, p)}`, 2.8, 'stroke-dasharray="3 8"');
      g += cubesV(K, x + 2, y - 4, k, posees([l, p, h]), tons()) + tr(`M${Q(0, 0, 0)}L${Q(l, 0, 0)}L${Q(l, h, 0)}L${Q(0, h, 0)}ZM${Q(l, 0, 0)}L${Q(l, 0, p)}L${Q(l, h, p)}L${Q(l, h, 0)}M${Q(l, h, p)}L${Q(0, h, p)}L${Q(0, h, 0)}`, 4.6);
      g += v.map(([n, t], j) => { const yy = y - 184 + j * 72, X = x + 376; return K.t(X - 7, yy, t, 38, { a: 'end', w: 600, F: 'barlow-condensed' }) + K.r(X, yy - 32, 75, 64, '#fff', 8, K.o(j > 1 ? 5 : 3)) + K.corr(K.t(X + 37.5, yy + 1, n, 50, { w: 600, F: 'rubik', f: K.ROUGE })); }).join('');
      return g + K.g(x + 28, y - 194, numero(K, i + 1)); }
    /** Le renne confiseur : une guimauve dans chaque joue, d'autres au bout des bois. (x, y) : l'étagère. */
    function renne(x, y) { const P = '#bd7a4e', B = '#7a4a2c', gu = (u, v, a = 0) => K.g(u, v, F(doux([[-15, -15], [15, -15], [15, 15], [-15, 15]], 6), '#ffffff', '#ffffff', 3.4) + C(K.p('M-8 -2q0 -7 7 -7', 'none', K.o(3, '', '#ffd3d8'))), 1, a); let g = '';
      g += F('M-96 4C-98 -40 -58 -58 0 -58C58 -58 98 -40 96 4Z', P, '#ffffff', 4.4) + F('M-52 4V-34Q0 -18 52 -34V4Z', c('creme'), '#ffffff', 4) + D('M-52 -34L-34 -54M52 -34L34 -54', 4);
      g += [-1, 1].map(m => K.g(0, 0, T('M34 -168C48 -204 92 -190 104 -226M62 -194C64 -214 58 -222 62 -230M92 -200Q120 -196 132 -208', 11, B, '#ffffff', 3.4), 1, 0, m)).join('') + gu(108, -226, 12) + gu(-108, -226, -12) + gu(62, -226, 0) + gu(-62, -226, 5);
      g += [-1, 1].map(m => K.g(0, 0, F('M44 -146C70 -170 104 -168 112 -154C104 -132 72 -124 48 -128Z', P, '#ffffff', 4) + O('M58 -144C74 -156 92 -156 100 -150C92 -138 72 -134 58 -136Z', '#f0a9a0'), 1, 0, m)).join('');
      g += F('M0 -182C36 -182 52 -158 52 -132C54 -116 66 -102 64 -80C62 -58 34 -46 0 -46C-34 -46 -62 -58 -64 -80C-66 -102 -54 -116 -52 -132C-52 -158 -36 -182 0 -182Z', P, '#ffffff', 4.4) + F('M0 -108C30 -108 46 -96 46 -78C46 -60 26 -52 0 -52C-26 -52 -46 -60 -46 -78C-46 -96 -30 -108 0 -108Z', '#f3dcc4', '#ffffff', 3.4);
      g += oeil(-22, -136, 15, .3, .4) + oeil(22, -136, 15, -.3, .4) + F('M-17 -104C-17 -116 17 -116 17 -104C17 -94 8 -88 0 -88C-8 -88 -17 -94 -17 -104Z', c('rouge'), '#cccccc', 3.6) + D('M0 -88V-80M-16 -74Q0 -64 16 -74', 3.6) + D('M-58 -92q-8 8 -4 20M58 -92q8 8 4 20', 3.2);
      g += F('M-52 -50Q0 -28 52 -50L58 -34Q0 -10 -58 -34Z', c('sapin'), '#dddddd', 4);
      g += F('M122 -4L132 -72H206L216 -4Z', c('verre'), '#ffffff', 4) + gu(150, -26, 8) + gu(184, -22, -10) + gu(168, -54, 20) + F('M126 -82H212V-68H126Z', c('or'), '#e4e4e4', 4);
      return K.g(x, y, g, .88); }
  },
  etapes: ['L’étage du bas d’abord, puis le nombre d’étages. 1 : 5 × 2 = 10 en bas, 3 étages, 30 en tout, H. 2 : 4 × 3 = 12, 3 étages, 36, O.', '3 : 4 × 3 = 12, 2 étages, 24, T. 4 : 6 × 2 = 12, 2 étages, 24, T : une autre forme, le même volume ! 5 : 5 × 4 = 20, 2 étages, 40, E.', 'Tout cela part dans la HOTTE.'] };
/** Un numéro de boîte. */
function numero(K, n) { return K.ro(0, 0, 28, K.c('or'), K.o(4)) + K.t(0, 1, n, 38, { w: 600, F: 'rubik' }); }

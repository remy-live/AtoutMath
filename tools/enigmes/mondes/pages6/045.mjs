// LES CHEMINS MALINS — six jardins en triangle, un nombre dans chaque bassin. Quels deux nombres font un compte rond (1, 10 ou 100) ? La vanne entre eux porte la lettre ; le produit des trois dit dans quelle case l'écrire.
// Les pièges : multiplier dans l'ordre où l'on lit ; croire que 5 × 0,2 fait 10 (on tomberait sur la case 70, déjà prise). Les nombres seuls sont tous des 7 et des 3 : c'est bien le compte rond qui désigne la case.
// Unicité : verifier() exige une seule paire à 1, 10 ou 100 dans chaque triangle DESSINÉ, calcule le produit exact des trois, et exige une case, et une seule, à ce nombre. Avec de fausses vannes, aucun autre mot (essayé au dictionnaire).
import { crayon, dit, egal, etoile, fois, oval, RIEN, semis, seul, suite, vers } from '../outils-6-05.mjs';
const CASES = ['70', '7', '700', '30', '300', '3'];
// [les trois bassins : gauche, droite, le troisième (en bas ou en haut) ; les lettres des vannes : gauche-droite, droite-troisième, troisième-gauche ; la pointe en bas ?]
const JARDINS = [[['8', '3', '1,25'], ['D', 'P', 'R'], 1], [['2,5', '4', '7'], ['S', 'A', 'N'], 0], [['3', '50', '2'], ['O', 'C', 'P'], 1], [['5', '7', '0,2'], ['I', 'D', 'O'], 0], [['3', '0,5', '2'], ['N', 'E', 'B'], 1], [['25', '4', '7'], ['U', 'I', 'L'], 0]];
const PAIRES = [[0, 1], [1, 2], [2, 0]], rond = ([a, b]) => ['1', '10', '100'].some(v => egal(v, fois(a, b)));
const vanne = ([N, , ]) => seul([0, 1, 2], k => rond(PAIRES[k].map(i => N[i])), N.join(' × ')), place = ([N]) => seul([0, 1, 2, 3, 4, 5], i => egal(CASES[i], fois(...N)), 'la case de ' + N.join(' × '));
const pose = (i, bas) => { const x = 205 + (i % 3) * 320, y = 508 + Math.floor(i / 3) * 352; return bas ? [[x - 104, y + 48], [x + 104, y + 48], [x, y + 236]] : [[x - 104, y + 236], [x + 104, y + 236], [x, y + 48]]; };
export default { nom: 'Les chemins malins', reponse: 'SOURCE', dur: 2, maths: ['regrouper les facteurs pour calculer vite'], mecanisme: 'la vanne entre deux bons facteurs', monde: 'une oasis vue du ciel, ses jardins en triangle et sa grenouille gardienne des vannes', source: '6e, chapitre 5',
  police: 'quicksand', polices: ['spicy-rice'], C: { encre: '#2b2118', sable: '#f8dc9c', dune: '#eec67a', eau: '#4cc3cf', eau2: '#8fe0e2', vert: '#6fb04f', vert2: '#2f7a45', corail: '#ee6a43', bois: '#b9783f', corr: '#c9176b' },
  NB: { sable: '#ffffff', dune: '#eeeeee', eau: '#ffffff', eau2: '#ffffff', vert: '#ffffff', vert2: '#cfcfcf', corail: '#ffffff', bois: '#dddddd' },
  consigne: 'Dans chaque triangle, quels deux bassins, multipliés, font 1, 10 ou 100 ? Écris la lettre entre eux sous le produit des trois nombres.', pouce: 'On multiplie dans l’ordre qu’on veut : 2,5 × 4 d’abord, et le reste vient tout seul.',
  verifier: () => { const R = []; JARDINS.forEach(j => { const k = place(j); if (R[k]) throw new Error('deux jardins pour une case'); R[k] = j[1][vanne(j)]; }); return R.join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, SR = 'spicy-rice', { A, F, Fr, Fv, Fq, T, D, O, C } = crayon(K, 4), n1 = K.n1, EAU = c('eau');
    let s = K.fond(nb ? '#fff' : c('sable'));
    // ── Les dunes, en grandes rides. ──
    s += C(suite(17, i => K.p(`M-40 ${60 + i * 78}C160 ${20 + i * 80} 300 ${120 + i * 74} 520 ${66 + i * 79}S880 ${20 + i * 78} 1090 ${84 + i * 76}`, 'none', K.o(i % 3 ? 5 : 11, 'opacity=".55"', c('dune')))).join(''));
    // ── Le grand canal descend de la vanne et longe les jardins. ──
    s += T('M842 420C842 470 1010 452 1026 540V1210', 24, EAU) + T('M365 842H1026', 14, EAU) + T('M1026 1190H-40', 14, EAU);
    // ── Six jardins : la terre au milieu, les palmiers, les rigoles, les vannes, les bassins. ──
    s += JARDINS.map((j, i) => { const [N, L, bas] = j, B = pose(i, bas), G = [(B[0][0] + B[1][0] + B[2][0]) / 3, (B[0][1] + B[1][1] + B[2][1]) / 3], v = vanne(j);
      let t = C(K.p(`M${B.map(p => `${n1(G[0] + (p[0] - G[0]) * 1.36)} ${n1(G[1] + (p[1] - G[1]) * 1.36)}`).join('L')}Z`, c('vert'), K.o(46, '', c('vert')))) + (nb ? '' : semis(9, G[0] - 140, G[1] - 120, 280, 250, 34, i + 3).filter(p => B.every(b => Math.hypot(b[0] - p[0], b[1] - p[1]) > 66)).map(([x, y]) => K.p(`M${n1(x - 6)} ${n1(y)}q3 -8 0 -13M${n1(x)} ${n1(y)}v-16M${n1(x + 6)} ${n1(y)}q-3 -8 0 -13`, 'none', K.o(3, '', c('vert2')))).join(''));
      t += T(`M${B.map(p => p.map(n1).join(' ')).join('L')}Z`, 20, EAU) + C(K.p(`M${B.map(p => p.map(n1).join(' ')).join('L')}Z`, 'none', K.o(4, 'stroke-dasharray="14 22"', '#d7f6f4')));
      t += K.corr(K.p(`M${B[PAIRES[v][0]].map(n1).join(' ')}L${B[PAIRES[v][1]].map(n1).join(' ')}`, 'none', K.o(16, '', K.ROUGE)));
      t += palmier(K, G[0], G[1] + (bas ? -8 : 10), 27, i * 17);
      t += PAIRES.map(([a, b], k) => { const x = (B[a][0] + B[b][0]) / 2, y = (B[a][1] + B[b][1]) / 2; return K.g(x, y, Fq(-34, -30, 68, 60, c('bois'), 8) + K.r(-25, -23, 50, 46, '#ffffff', 5, K.o(3)) + K.t(0, 1, L[k], 42, { w: 700 }) + (k === v ? K.corr(K.r(-37, -33, 74, 66, 'none', 10, K.o(8, '', K.ROUGE))) : '')); }).join('');
      t += B.map((p, k) => K.ro(p[0], p[1], 51, nb ? '#fff' : '#fff6df', K.o(4)) + K.ro(p[0], p[1], 41, nb ? '#fff' : '#d3f4f2', K.o(3)) + K.t(p[0], p[1] + 1, N[k], String(N[k]).length > 3 ? 40 : 44, { w: 700 })).join('');
      return t; }).join('');
    // ── La grenouille, sa grande vanne. ──
    s += K.g(842, 430, grenouille(K));
    // ── Le titre, la consigne, le numéro sur une borne. ──
    s += [['Les chemins', 110, 96], ['malins', 210, 112]].map(([t, y, z]) => K.decor(K.t(70, y + 5, t, z, { F: SR, a: 'start', f: nb ? '#bbb' : '#c98f3a' })) + K.t(66, y, t, z, { F: SR, a: 'start', f: nb ? '#111' : c('vert2') })).join('');
    s += K.consigne(66, 262, 600, 232, { z: 42, w: 700, lh: 1.08, v: 'center' });
    s += Fr(500, 214, 38, c('corail')) + K.t(500, 216, K.n, 40, { w: 700, f: nb ? '#111' : E }) + K.points(562, 214, { pas: 38, signe: (x, y, p) => K.p(`M${x} ${y - 18}C${x + 14} ${y - 2} ${x + 14} ${y + 14} ${x} ${y + 14}S${x - 14} ${y - 2} ${x} ${y - 18}Z`, p ? (nb ? '#111' : c('eau')) : '#ffffff', K.o(3.4)) });
    // ── L'eau arrive : six cases carrelées, chacune sous son nombre. ──
    s += Fq(-40, 1228, 1130, 420, EAU, 0) + C(suite(6, i => K.p(`M${-40 + (i % 2) * 60} ${1250 + i * 42}q22 -10 44 0t44 0M${860 - i * 20} ${1262 + i * 40}q22 -10 44 0t44 0`, 'none', K.o(4, '', '#a5ebe9'))).join('')) + C(suite(16, i => K.r(-30 + i * 70, 1228, 66, 14, i % 2 ? '#fff6df' : c('corail'), 3, RIEN)).join('') + K.p('M-40 1244H1090', 'none', K.o(4)));
    s += K.cases(1356, { cote: 112, jeu: 46, z: 84, marque: 48, dessin: (x, y, k) => K.r(x - 9, y - 9, k + 18, k + 18, nb ? '#fff' : '#fff6df', 14, K.o(4)) + K.r(x, y, k, k, '#fff', 8, K.o(4)) });
    s += C(K.grain(.07, '#7a4a10'));
    return s + K.pied({ z: 20, w: 700 }); },
  marque: (K, i) => K.r(-50, -31, 100, 60, K.nb ? '#fff' : K.c('sable'), 10, K.o(4)) + K.t(0, 1, CASES[i], 44, { w: 700 }),
  etapes: ['Je cherche d’abord le compte rond, puis je multiplie par le troisième nombre.', '2,5 × 4 = 10, puis 10 × 7 = 70 : S. 5 × 0,2 = 1, puis 1 × 7 = 7 : O. 25 × 4 = 100, puis 100 × 7 = 700 : U.', '8 × 1,25 = 10, puis 10 × 3 = 30 : R. 50 × 2 = 100, puis 100 × 3 = 300 : C. 0,5 × 2 = 1, puis 1 × 3 = 3 : E.', 'Toute cette eau vient d’une SOURCE.'] };
/** Un palmier vu d'en haut. */
const palmier = (K, x, y, r, a = 0) => suite(8, i => K.g(x, y, K.p(`M0 0C${r * .3} ${-r * .34} ${r * .8} ${-r * .3} ${r} 0C${r * .8} ${r * .2} ${r * .3} ${r * .24} 0 0Z`, K.nb ? '#e2e2e2' : i % 2 ? '#2f7a45' : '#3f9a55', K.o(2.4)), 1, a + i * 45)).join('') + K.ro(x, y, 5, K.nb ? '#fff' : '#b9783f', K.o(2.4));
/** La grenouille au chapeau de paille, les deux mains sur le volant de la vanne ; le bas de la vanne en (0, 0), 370 de haut. */
function grenouille(K) { const nb = K.nb, f = (h, g = '#ffffff') => nb ? g : h, o = (e = 4) => K.o(e), V = f('#7cc65a'), V2 = f('#57a441', '#dddddd'), B = f('#b9783f', '#dddddd'), S = RIEN;
  // Le corps, derrière la vanne.
  let s = K.p('M-70 -60C-104 -100 -98 -170 -60 -190H60C98 -170 104 -100 70 -60Z', V, o()) + K.p('M-46 -60C-64 -104 -54 -150 0 -154S64 -104 46 -60Z', f('#eef7c9'), o(3.4));
  // La vanne : deux montants, une traverse, la porte de bois et l'eau qui passe.
  s += K.p('M-66 0V-24H66V0Z', f('#8fe0e2'), o()) + K.r(-62, -84, 124, 62, B, 4, o()) + K.p('M-31 -84V-22M0 -84V-22M31 -84V-22', 'none', o(3)) + K.r(-94, -96, 30, 100, f('#d9a066', '#eeeeee'), 5, o()) + K.r(64, -96, 30, 100, f('#d9a066', '#eeeeee'), 5, o()) + K.r(-104, -110, 208, 24, f('#d9a066', '#eeeeee'), 7, o());
  // Le volant, vu de face.
  s += K.p('M0 -100V-134', 'none', o(14)) + K.ro(0, -138, 47, 'none', K.o(19)) + K.ro(0, -138, 47, 'none', K.o(11, '', f('#ee6a43'))) + suite(6, i => { const [x, y] = vers([0, -138], i * 60 + 12, 42); return K.p(`M0 -138L${n(x)} ${n(y)}`, 'none', K.o(6)); }).join('') + K.ro(0, -138, 11, f('#f5c04a'), o(3.4));
  // Les bras et les doigts à boules.
  s += [-1, 1].map(g => K.p(`M${g * 78} -176Q${g * 118} -150 ${g * 56} -140`, 'none', K.o(28)) + K.p(`M${g * 78} -176Q${g * 118} -150 ${g * 56} -140`, 'none', K.o(20, '', V)) + [-16, 0, 15].map(d => K.ro(g * 44, -140 + d, 8, V, o(3))).join('')).join('');
  // La tête : large, les yeux au-dessus, le grand sourire.
  s += [-1, 1].map(g => K.ro(g * 46, -290, 30, V, o())).join('') + K.p('M-92 -232C-92 -276 -50 -292 0 -292S92 -276 92 -232C92 -196 50 -178 0 -178S-92 -196 -92 -232Z', V, o()) + [-1, 1].map(g => K.ro(g * 46, -290, 20, '#ffffff', o(3.4)) + K.ov(g * 46 - 4, -285, 11, 9, K.encre, S) + K.ro(g * 46 + 1, -290, 3.6, '#ffffff', S)).join('');
  s += K.p('M-70 -226Q0 -184 70 -226', 'none', o(4.4)) + K.p('M-76 -234q2 8 10 9M76 -234q-2 8 -10 9', 'none', o(4)) + K.ro(-8, -250, 3, K.encre, S) + K.ro(8, -250, 3, K.encre, S) + (nb ? '' : K.ro(-64, -240, 11, '#ff9a6e', 'stroke="none" opacity=".6"') + K.ro(64, -240, 11, '#ff9a6e', 'stroke="none" opacity=".6"'));
  // Le chapeau de paille.
  return s + K.p('M-104 -306C-70 -330 70 -330 104 -306C70 -290 -70 -290 -104 -306Z', f('#f3cf6d'), o()) + K.p('M-46 -314C-44 -356 -24 -372 0 -372S44 -356 46 -314C24 -306 -24 -306 -46 -314Z', f('#f9df92'), o()) + K.p('M-47 -318C-24 -308 24 -308 47 -318L46 -334C24 -324 -24 -324 -46 -334Z', f('#ee6a43', '#bbbbbb'), o(3.4)); }
const n = (v) => Math.round(v * 10) / 10;

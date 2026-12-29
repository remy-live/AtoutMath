// LE SAC DE BILLES — neuf sacs, neuf étiquettes qui annoncent la probabilité de tirer une bille rayée. Trois mentent ; les lettres des six autres, dans l'ordre, font le mot.
// Les trois mensonges sont les trois erreurs de la classe : les rayées sur les AUTRES (2 et 3 donnent deux tiers), les SORTES de billes (il y en a trois, donc un tiers), et le contraire (celles qui ne sont PAS rayées).
// Deux étiquettes justes sont simplifiées (4 sur 8, 2 sur 6). Unicité : verifier() compte les billes dessinées ; parmi les 84 façons de garder six lettres sur neuf, une seule écrit un mot.
import { frac } from '../maths.mjs';
import { crayon, doux, egale, etoile, P, RIEN, semis } from '../outils-5-16.mjs';
// Chaque sac : ses billes (R rayée, U unie, P à pois), l'étiquette, la lettre.
const SACS = [['URPURUPR', [3, 8], 'C'], ['RUURU', [2, 3], 'S'], ['RPRUURPR', [1, 2], 'L'], ['UURUURU', [2, 7], 'O'], ['PRUURU', [1, 3], 'C'], ['UPRUPUPRU', [1, 3], 'A'], ['RUPRUUR', [4, 7], 'U'], ['RRURRR', [5, 6], 'H'], ['RUURURUUR', [4, 9], 'E']];
const vrai = ([B, [a, b]]) => egale(P([...B].filter(c => c === 'R').length, B.length), P(a, b));
export default { nom: 'Le sac de billes', reponse: 'CLOCHE', dur: 1, maths: ['probabilité : cas favorables sur cas possibles'], mecanisme: 'barrer les étiquettes qui mentent', monde: 'une cour de récréation au ras du sol, baskets géantes et billes', source: '5e, chapitre 16',
  police: 'fredoka', polices: ['love-ya-like-a-sister'], C: { encre: '#2b2352', sol: '#c3b8ea', ombre: '#a497da', mur: '#ffe3b0', corail: '#ff6a55', jaune: '#ffcb3d', menthe: '#2bb7a3', papier: '#fff8e8', corr: '#c81e4a' }, NB: { sol: '#ffffff', ombre: '#ffffff', mur: '#ffffff', corail: '#ffffff', jaune: '#ffffff', menthe: '#ffffff', papier: '#ffffff' },
  consigne: 'Dans chaque sac, on tire une bille au hasard. L’étiquette dit la probabilité qu’elle soit rayée. Trois mentent : barre-les. Écris les autres lettres, ligne par ligne.', pouce: 'Combien de rayées ? Combien de billes en tout, avec les rayées ? L’une sur l’autre.',
  verifier: () => { const L = SACS.filter(vrai); if (L.length !== 6) throw new Error(L.length + ' étiquettes justes'); for (const s of SACS) if (s[1][0] >= s[1][1]) throw new Error('étiquette'); return L.map(s => s[2]).join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { A, F, Fr, Fv, Fq, T, D, O, C } = crayon(K, 4), n1 = K.n1, G = 'love-ya-like-a-sister', q = K.alea(153);
    // Au loin : le mur du préau. Tout le reste est du bitume.
    let s = K.fond(nb ? '#fff' : c('mur')) + C(K.suite(7, i => K.li(-30, 20 + i * 38, 1080, 20 + i * 38, 3, '').replace(E, '#f4cd8c')).join('') + K.suite(56, i => { const r = i % 7, x = (i / 7 | 0) * 140 + (r % 2) * 70 - 20; return K.li(x, 20 + r * 38, x, 58 + r * 38, 3).replace(E, '#f4cd8c'); }).join(''));
    s += K.p('M-40 268Q500 246 1090 266V1640H-40Z', nb ? '#fff' : c('sol'), K.o(4));
    s += C(semis(150, 0, 300, 1050, 1270, 34, 3).map(([x, y, z]) => K.ro(x, y, 2 + z * 3, z > .5 ? '#d6cdf4' : '#ab9fde', RIEN)).join(''));
    // ── Les baskets, énormes. ──
    s += [1, -1].map(g => K.g(g > 0 ? -104 : 1154, 330, O('M-20 4H400Q420 14 380 22H-20Z', '#2b2352', 'opacity=".22"') + basket(K, g > 0 ? '#ff6a55' : '#2bb7a3', g > 0 ? '#ffcb3d' : '#ff6a55'), 1.14, 0, g * 1.14)).join('');
    // ── Le titre entre les deux ; le numéro et la difficulté sont des billes. ──
    const tit = (y, t, z) => (nb ? '' : K.decor(K.t(530, y + 6, t, z, { F: G, f: '#ffcb3d', halo: '#ffcb3d', he: 9 }))) + K.t(525, y, t, z, { F: G, f: nb ? '#111' : c('encre') });
    s += tit(103, 'Le sac', 96) + tit(194, 'de billes', 96);
    s += K.ro(452, 292, 45, nb ? '#fff' : '#e2452f', K.o(4)) + C(K.ro(436, 270, 8, '#ffd0c4', RIEN)) + K.t(452, 294, K.n, 44, { w: 700, f: nb ? '#111' : '#fff' });
    s += K.points(538, 296, { pas: 58, signe: (x, y, p) => p ? bille(K, 'R', x, y, 24, 0) : K.ro(x, y, 24, nb ? '#fff' : '#fff8e8', K.o(4)) });
    // ── La consigne, sur une feuille de classeur qui traîne. ──
    s += K.g(525, 428, (nb ? '' : K.r(-452, -68, 918, 196, '#2b2352', 6, 'stroke="none" opacity=".22"')) + K.r(-459, -78, 918, 196, nb ? '#fff' : c('papier'), 6, K.o(4)) + C(K.suite(4, i => K.li(-440, -30 + i * 46, 440, -32 + i * 46, 2).replace(E, '#c9d6f5')).join('')));
    s += K.consigne(80, 351, 890, 194, { z: 43, lh: 1.08, w: 500, a: 'center', v: 'center' });
    // ── Les neuf sacs. ──
    const craie = nb ? '#cfcfcf' : '#f3efff';
    s += SACS.map(([B, [a, b], l], i) => { const x = 168 + (i % 3) * 312, y = 684 + Math.floor(i / 3) * 246, n = B.length, L = rangs(n), h = 26;
      let g = O('M-96 96Q0 124 128 104Q142 92 100 78Z', '#2b2352', 'opacity=".25"');
      // La ficelle, l'étiquette ; puis le sac, ses billes, le nœud qui porte la lettre.
      g += D('M10 -86C50 -108 88 -104 122 -76', 9, E, '#111') + D('M10 -86C50 -108 88 -104 122 -76', 3.4, '#ffcb3d', '#fff');
      const S = 'M-24 -80C-54 -76 -110 -66 -110 6C-110 78 -88 99 0 100C88 99 110 78 110 6C110 -66 54 -76 24 -80Z';
      g += K.p(S, nb ? '#fff' : '#fff8e8', K.o(4)) + C(K.dans('sac' + i, `<path d="${S}"/>`, K.p('M-120 100V40Q0 110 120 40V110Z', '#e6dcf8', RIEN))) + D('', 3, '#a497da', '#999');
      g += L.flatMap((m, r) => K.suite(m, k => [(k - (m - 1) / 2) * 60, 70 - (L.length - 1 - r) * 54])).map(([X, Y], k) => bille(K, B[k], X, Y, h, i * 9 + k)).join('');
      g += Fq(-34, -92, 68, 20, c('jaune'), 10) + K.ro(0, -104, 29, '#fff', K.o(4)) + K.t(0, -103, l, 46, { w: 700 });
      g += K.g(162, -2, F(doux([[-20, -84], [20, -84], [46, -56], [46, 72], [-46, 72], [-46, -56]], 7), c('jaune')) + K.ro(0, -66, 7, nb ? '#fff' : c('sol'), K.o(3.4)) + frac(K, 0, 8, a, b, 52, { w: 700 }), 1, [4, -3, 3, -4, 2, 4, -2, 3, -3][i]);
      if (!vrai([B, [a, b]])) g += K.corr(K.p('M-112 -96L202 96M202 -96L-112 96', 'none', K.o(9, 'opacity=".9"', nb ? '#777' : K.ROUGE)));
      return K.g(x, y, g, .92); }).join('');
    // ── En bas : la marelle de craie, et deux fourmis qui rapportent une feuille. ──
    s += K.avec(nb ? '' : K.fx.craie(.8), K.p('M40 1326Q300 1314 525 1322T1012 1318', 'none', K.o(6, 'stroke-dasharray="60 16"', craie)));
    s += fourmi(K, 92, 1444, 1) + fourmi(K, 962, 1450, -1);
    return s + K.cases(1362, { cote: 106, jeu: 16, z: 82, dessin: (x, y, k) => K.r(x - 5, y - 5, k + 10, k + 10, nb ? '#fff' : '#fff8e8', 6, K.o(4)) + K.r(x + 2, y + 2, k - 4, k - 4, '#fff', 4, K.o(2.4, '', nb ? '#999' : '#a497da')) }) + K.pied({ z: 20, w: 500 }); },
  etapes: ['Rayées sur toutes les billes : C, 3 sur 8, juste. S, 2 rayées sur 5 billes : l’étiquette les a comparées aux 3 autres, menteuse. L, 4 sur 8, c’est une sur deux, juste.', 'O, 2 sur 7, juste. C, 2 sur 6, c’est une sur trois, juste. A, 2 sur 9 : elle a compté les trois sortes, menteuse.', 'U, 3 sur 7 : elle a compté les autres, menteuse. H, 5 sur 6 et E, 4 sur 9, justes. CLOCHE : fin de la récré !'] };
/** n billes en rangs, le plus large en bas. */
const rangs = (n) => ({ 5: [2, 3], 6: [3, 3], 7: [1, 3, 3], 8: [2, 3, 3], 9: [3, 3, 3] })[n];
/** Une bille : rayée (R), unie (U) ou à pois (P). k : sa couleur, qui ne dit rien. */
function bille(K, t, x, y, r, k) { const nb = K.nb, f = nb ? '#ffffff' : ['#ff6a55', '#2bb7a3', '#5b7cf0', '#ffcb3d', '#e76bb0'][(k * 7 + 2) % 5], E = K.encre; let s = K.ro(x, y, r, t === 'R' ? '#ffffff' : f, K.o(3.6)); const id = `b${n(x)}_${n(y)}_${k}`;
  if (t === 'R') s += K.dans(id, `<circle cx="${x}" cy="${y}" r="${r - 1.6}"/>`, K.g(x, y, [-17, 0, 17].map(d => K.r(-r * 1.2, d * r / 26 - 4.6 * r / 26, r * 2.4, 9.2 * r / 26, nb ? '#111111' : E, 0, RIEN)).join(''), 1, -35 + (k % 3) * 35));
  if (t === 'P') s += [[-10, -8], [9, -12], [-4, 11], [13, 7]].map(([a, b]) => K.ro(x + a * r / 26, y + b * r / 26, 4.6 * r / 26, nb ? '#fff' : '#ffffff', K.o(2.6))).join('');
  return s + (t === 'U' ? K.p(`M${n(x - r * .58)} ${n(y - r * .1)}A${n(r * .6)} ${n(r * .6)} 0 0 1 ${n(x - r * .1)} ${n(y - r * .58)}`, 'none', K.o(4, '', nb ? '#bbb' : '#ffffff')) : ''); }
const n = (v) => Math.round(v * 10) / 10;
/** Une basket montante, la pointe vers la droite, son talon en (0, 0) ; la chaussette monte hors de la page. */
function basket(K, f, f2) { const nb = K.nb, { F, D, Fr, O, C } = crayon(K, 4.4); let s = F('M16 -190H124V-420H16Z', '#fff8e8') + [-228, -262, -296].map(y => F(`M16 ${y}H124V${y - 17}H16Z`, f2, '#dddddd', 3.6)).join('') + O('M92 -190H124V-420H92Z', '#2b2352', 'opacity=".12"');
  s += F('M4 -40C0 -92 -8 -140 2 -196Q64 -212 134 -196C138 -158 158 -132 196 -114C246 -92 306 -92 316 -40Z', f) + O('M4 -40C0 -92 -8 -140 2 -196L26 -202C22 -140 26 -92 34 -40Z', '#2b2352', 'opacity=".16"') + F('M226 -40C222 -82 254 -96 284 -88C306 -80 318 -62 316 -40Z', '#ffffff') + F('M112 -199L134 -196C138 -158 158 -132 206 -110L186 -86C140 -106 112 -140 112 -199Z', '#fff8e8');
  s += [[116, -180, 150, -168], [122, -156, 158, -142], [134, -134, 170, -118], [152, -114, 186, -98]].map(([x, y, X, Y]) => D(`M${x} ${y}L${X} ${Y}`, 13, K.encre, '#111') + D(`M${x} ${y}L${X} ${Y}`, 6, '#ffffff', '#fff')).join('') + D('M150 -176C176 -206 204 -186 176 -172C206 -180 212 -146 178 -160', 11, K.encre, '#111') + D('M150 -176C176 -206 204 -186 176 -172C206 -180 212 -146 178 -160', 4.6, '#ffffff', '#fff');
  s += Fr(56, -138, 27, '#ffffff') + K.p(etoile(56, -138, 18), nb ? '#fff' : f2, K.o(3)) + F('M-6 -42H318Q338 -40 338 -20Q336 2 312 2H8Q-12 0 -6 -42Z', '#ffffff') + D('M-6 -22H336', 5, f2, '#777') + K.suite(6, i => D(`M${246 + i * 15} -40v14`, 3, K.encre)).join(''); return s; }
/** Une fourmi à casquette, qui regarde vers g. */
function fourmi(K, x, y, g) { const nb = K.nb, { F, Fr, Fv, D, oeil } = crayon(K, 3.4), f = '#6b3a5c'; return K.g(x, y, D('M-14 0L-28 26M-2 2L-2 28M10 0L22 26M22 -26C24 -44 34 -50 42 -46M16 -28C14 -46 22 -56 30 -56', 4) + Fv(-28, -8, 20, 14, f, '#dddddd') + Fv(-2, -6, 13, 10, f, '#dddddd') + Fr(22, -14, 17, f, '#dddddd') + oeil(28, -16, 7, .6, .2) + F('M6 -22Q8 -38 26 -36Q38 -32 39 -22L52 -20Q50 -14 38 -16Z', '#ffcb3d') + D('M24 -5q6 3 10 -2', 3), .95, 0, g * .95); }

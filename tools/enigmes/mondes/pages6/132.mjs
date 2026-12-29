// LE VRAI MILIEU — six balançoires de parc ; sur chacune, deux points A et B, et I. I est-il le milieu de [AB] ? Il faut les deux choses : I sur le segment ET à égale distance. Chaque réponse, oui ou non, porte sa lettre.
// Les pièges : la planche cassée (2 : mêmes longueurs, mais pas alignés) ; AB pris pour IB (3) ; I au bout de la planche, le codage est bon mais le milieu est B (5) ; 2,5 et 2,50 (6).
// Toutes les planches droites sont dessinées pareil, exprès : les longueurs ne se voient pas à l'œil, seuls comptent les codes et les mesures, et la page le dit. L'alignement, lui, se voit : la planche est droite, ou elle est cassée.
// Unicité : verifier() ne lit que ce qui est écrit (alignement, ordre des points, codage, longueurs). Sur les 64 suites possibles, une seule est un mot (cherché au dictionnaire).
import { nb as ecrire } from '../maths.mjs'; import { RIEN, boules, crayon, egal, n1, signes, suite, vers } from '../outils-6-14.mjs';
// ordre : les points de gauche à droite ; casse : la planche est pliée en I ; code : les deux moitiés portent le même code ; sinon les longueurs données, en mètres.
const PLANCHES = [{ ordre: 'AIB', code: true, oui: 'G', non: 'T' }, { ordre: 'AIB', casse: true, code: true, oui: 'R', non: 'A' }, { ordre: 'AIB', AB: 7, AI: 3, oui: 'L', non: 'D' }, { ordre: 'AIB', AB: 9, AI: 4.5, oui: 'O', non: 'S' }, { ordre: 'ABI', code: true, oui: 'N', non: 'U' }, { ordre: 'AIB', AI: 2.5, IB: 2.5, dit: { IB: '2,50' }, oui: 'E', non: 'R' }];
const milieuVrai = (p) => { if (p.casse || p.ordre[1] !== 'I') return false; if (p.code) return true; const AI = p.AI, IB = p.IB ?? p.AB - p.AI; if (!(AI > 0 && IB > 0)) throw new Error('longueur impossible'); return Math.abs(AI - IB) < 1e-9; };
export default { nom: 'Le vrai milieu', reponse: 'GADOUE', dur: 1, maths: ['milieu d’un segment : aligné et à égale distance'], mecanisme: 'six fois oui ou non', monde: 'les balançoires d’un parc, et des éléphanteaux un peu lourds', source: '6e, chapitre 14',
  police: 'fredoka', polices: ['bagel-fat-one'], C: { encre: '#22324a', pre: '#cfe596', pre2: '#b4d673', ciel: '#fff6cf', bois: '#f39a45', bois2: '#c96a22', ele: '#93abc9', ele2: '#6f8ab0', rose: '#f4a3a8', sapin: '#3b8062', corr: '#c2185b' },
  NB: { pre: '#ffffff', pre2: '#ffffff', ciel: '#ffffff', bois: '#ffffff', bois2: '#cccccc', ele: '#e2e2e2', ele2: '#cfcfcf', rose: '#ffffff', sapin: '#ffffff' },
  consigne: 'I est-il le milieu de [AB] ?<br>Il doit être sur [AB], à égale distance de A et de B. Ne te fie pas aux longueurs du dessin. Écris la bonne lettre.', pouce: 'Deux questions pour un milieu : I est-il sur le segment ? Est-il aussi loin de A que de B ?',
  verifier: () => PLANCHES.map(p => milieuVrai(p) ? p.oui : p.non).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, P = crayon(K, 3.8), T = 'bagel-fat-one';
    // Le ciel citron, les arbres ronds, la pelouse tondue en bandes.
    let s = K.fond(c('ciel'));
    const arbre = (x, y, r, f, g) => P.F(`M${x - r * .13} ${y + r * .5}V${y + r * 1.9}H${x + r * .13}V${y + r * .5}Z`, '#a9683a', '#ffffff') + P.F(boules([[x, y - r * .3, r * .74], [x - r * .5, y + r * .2, r * .62], [x + r * .5, y + r * .2, r * .62]]), f, '#ffffff') + P.Ar(x, y + r * .05, r * .72, f, '#ffffff', '') + (nb ? K.ro(x, y + r * .05, r * .74, '#fff', RIEN) : '') + K.p(`M${x - r * .5} ${y - r * .1}q${r * .16} ${-r * .24} ${r * .36} ${-r * .3}M${x + r * .1} ${y + r * .32}q${r * .24} 0 ${r * .36} ${-r * .2}`, 'none', K.o(4, '', nb ? '#999' : g));
    s += arbre(-12, 384, 62, '#79b56a', '#a9d694') + arbre(1016, 366, 84, '#5fa066', '#94c98a');
    s += P.A('M-40 452Q240 414 560 440T1090 430V1640H-40Z', '#cfe596') + (nb ? '' : [560, 860, 1160].map(y => K.p(`M-40 ${y + 40}Q260 ${y} 560 ${y + 30}T1090 ${y + 20}V${y + 178}Q800 ${y + 200} 540 ${y + 176}T-40 ${y + 186}Z`, '#bfdb80', RIEN)).join(''));
    // Le titre, posé sur une planche qui bascule, et l'arpenteur.
    s += K.t(66, 122, 'Le vrai milieu', 108, { F: T, a: 'start', f: nb ? '#fff' : '#f39a45', q: `stroke="${E}" stroke-width="${nb ? 7 : 13}" stroke-linejoin="round" paint-order="stroke"` });
    s += K.g(886, 170, arpenteur(K, P));
    s += signes(K, 86, 210, 44, p => K.p('M-17 8L0 -14L17 8Z', p ? nb ? '#111' : c('bois') : '#ffffff', K.o(3.6)) + K.p('M-20 -14H20', 'none', K.o(5)));
    s += K.consigne(66, 234, 734, 202, { z: 42, w: 600, lh: 1.14, a: 'left', v: 'center', ls: -.4 });
    // Les six balançoires.
    s += PLANCHES.map((p, i) => K.g(i % 2 ? 545 : 65, 464 + (i >> 1) * 292, balancoire(K, P, p, i))).join('');
    return s + K.cases(1366, { cote: 104, jeu: 40, z: 82, dessin: (x, y, k, i) => (nb ? '' : K.r(x + 5, y + 8, k, k, '#8fb552', 20, RIEN)) + K.r(x, y, k, k, '#ffffff', 20, K.o(4.8)) + K.ro(x + k / 2, y - 16, 25, nb ? '#111' : E, RIEN) + K.t(x + k / 2, y - 14, i + 1, 38, { w: 800, f: '#ffffff' }) }) + K.pied({ z: 19, w: 600 }); },
  etapes: ['Un milieu demande deux choses : I est sur le segment [AB], et IA = IB.', '1 : même code, oui. 2 : la planche est pliée, I n’est pas sur [AB], donc non. 3 : IB = 7 − 3 = 4 m, mais AI = 3 m, donc non. 4 : IB = 9 − 4,5 = 4,5 m, comme AI, donc oui. 5 : le code dit AB = BI, le milieu est B, donc non. 6 : 2,50 = 2,5, donc oui.', 'Le seul milieu qui compte pour un éléphanteau, c’est celui de la GADOUE.'] };
/** Une balançoire dans sa case de 440 × 280. La planche est à y = 118 ; les points, aux abscisses 48, 220 et 392. */
function balancoire(K, P, p, i) { const nb = K.nb, E = K.encre, c = K.c, X = [48, 220, 392], y = p.casse ? 88 : 124, bas = p.casse ? 36 : 0, Y = [y + bas, y, y + bas], pts = X.map((x, j) => [x, Y[j]]), CH = [['', 'bob'], ['noeud', ''], ['bob', 'noeud'], ['', 'fete'], ['fete', ''], ['noeud', 'bob']][i];
  let s = nb ? '' : K.ov(220, 204, 214, 15, '#93bb57', `${RIEN} opacity=".6"`);
  // Le pivot, puis la planche.
  s += P.F(`M220 ${y + 4}L262 202H178Z`, '#c96a22', '#cccccc') ;
  const d = p.casse ? `M20 ${y + 40}L220 ${y}L420 ${y + 40}` : `M20 ${y}H420`;
  s += K.p(d, 'none', K.o(22).replace(/stroke-linecap="round"/, 'stroke-linecap="butt"')) + K.p(p.casse ? `M24 ${y + 39.2}L220 ${y}L416 ${y + 39.2}` : `M24 ${y}H416`, 'none', K.o(14.6, '', c('bois')).replace(/stroke-linecap="round"/, 'stroke-linecap="butt"')) + (p.casse ? K.p(`M206 ${y - 14}L216 ${y - 4}L212 ${y + 2}L222 ${y + 12}M200 ${y - 22}l-8 -12M220 ${y - 24}v-14M240 ${y - 22}l8 -12`, 'none', K.o(3.4)) : '');
  s += [0, 2].map(j => K.g(X[j] + (j ? 4 : -4), Y[j] - 8, elephant(K, P, (i * 2 + j) % 3, CH[j / 2], j ? -1 : 1), .92, p.casse ? (j ? 11 : -11) : 0, j ? -.92 : .92)).join('');
  s += pts.map((q, j) => K.p(`M${q[0]} ${q[1] - 13}V${q[1] + 13}`, 'none', K.o(6)) + (j === 1 ? K.ro(220, y + 47, 26, '#ffffff', K.o(3.6)) + K.t(220, y + 48, p.ordre[j], 38, { w: 700 }) : K.t(q[0] + (j ? 6 : -6), q[1] + 43, p.ordre[j], 42, { w: 700 }))).join('');
  if (p.code) s += [[0, 1], [1, 2]].map(([a, b]) => egal(K, [pts[a][0] + (a ? 0 : 40), pts[a][1] - (a ? 0 : p.casse ? 8 : 0)], [pts[b][0] - (b === 2 ? 40 : 0), pts[b][1] - (b === 2 && p.casse ? 8 : 0)], 2, { h: 17, e: 5, pas: 12 })).join('');
  else s += ['AB', 'AI', 'IB'].filter(k => p[k]).map((k, j) => K.t(220, 32 + j * 46, `${k} = ${p.dit?.[k] || ecrire(p[k])} m`, 41, { w: 700 })).join('');
  // Le oui et le non, chacun sa lettre.
  const v = milieuVrai(p), boite = (x, m, l, bon) => K.r(x, 200, 176, 62, '#ffffff', 31, K.o(4)) + K.t(x + 56, 232, m, 42, { w: 600 }) + K.p(`M${x + 104} 202V260`, 'none', K.o(3)) + K.t(x + 138, 233, l, 50, { w: 800 }) + (bon ? K.corr(K.r(x - 6, 194, 188, 74, 'none', 37, K.o(8, '', K.ROUGE))) : '');
  return s + boite(30, 'oui', p.oui, v) + boite(234, 'non', p.non, !v) + numero(K, i); }
/** Le numéro de la balançoire, sur une rondelle. */
function numero(K, i) { return K.ro(12, 206, 25, K.nb ? '#111' : K.encre, K.o(3, '', '#fff')) + K.t(12, 208, i + 1, 38, { w: 800, f: '#ffffff' }); }
/** Un éléphanteau assis, de face, la trompe vers le milieu de la planche ; (0, 0) sous ses fesses. */
function elephant(K, P, t, ch, g) { const nb = K.nb, E = K.encre, f = ['#93abc9', '#a8b6d9', '#86a3b8'][t], o = ['#6f8ab0', '#8896c2', '#66869d'][t], r = '#f4a3a8';
  let s = P.F('M-26 0C-32 -22 -24 -44 0 -44C24 -44 32 -22 26 0Z', f, '#e2e2e2') + (nb ? '' : K.ov(0, -14, 14, 13, '#c5d3e6', RIEN)) + [-15, 15].map(x => P.Fv(x, 3, 11, 9, o, '#cfcfcf') + K.p(`M${x - 5} 7v-3M${x} 8v-3M${x + 5} 7v-3`, 'none', K.o(2))).join('');
  s += P.F('M-20 -74C-42 -96 -54 -74 -49 -54C-45 -40 -30 -40 -20 -50Z', o, '#cfcfcf') + P.F('M20 -74C42 -96 54 -74 49 -54C45 -40 30 -40 20 -50Z', o, '#cfcfcf') + P.O('M-24 -70C-38 -82 -46 -70 -42 -56C-38 -48 -30 -50 -24 -56ZM24 -70C38 -82 46 -70 42 -56C38 -48 30 -50 24 -56Z', r);
  s += P.F('M0 -98C22 -98 30 -80 28 -62C26 -44 14 -38 0 -38C-14 -38 -26 -44 -28 -62C-30 -80 -22 -98 0 -98Z', f, '#e2e2e2');
  s += P.T('M0 -60C-1 -44 2 -26 16 -25C25 -24 29 -32 25 -38', 11, f, '#e2e2e2', 3.2) + [-12, 14].map(x => K.ro(x, -70, 4.6, E, RIEN) + K.ro(x + 1.4, -71.6, 1.5, '#fff', RIEN)).join('') + (nb ? '' : [-20, 21].map(x => K.ro(x, -59, 4.6, r, RIEN)).join('')) + K.p('M-17 -54Q-13 -47 -7 -50', 'none', K.o(2.8));
  if (ch === 'bob') s += P.F('M-24 -84Q-22 -112 0 -112Q22 -112 24 -84Q34 -82 36 -76Q0 -90 -36 -76Q-34 -82 -24 -84Z', '#e8574a', '#bbbbbb', 3.2);
  if (ch === 'noeud') s += P.F('M0 -96C-8 -112 -26 -112 -24 -98C-22 -86 -8 -88 0 -96C8 -112 26 -112 24 -98C22 -86 8 -88 0 -96Z', '#f7c93e', '#ffffff', 3.2) + P.Fr(0, -97, 5, '#e8574a', '#fff', 3);
  if (ch === 'fete') s += P.F('M-15 -92L4 -126L18 -92Q2 -99 -15 -92Z', '#49a37c', '#ffffff', 3.2) + P.Fr(4, -126, 6, '#f7c93e', '#fff', 3);
  return s; }
/** L'arpenteur : un éléphanteau casqué qui déroule un mètre avec sa trompe. */
function arpenteur(K, P) { const nb = K.nb, E = K.encre, f = '#93abc9', o = '#6f8ab0', r = '#f4a3a8';
  let s = nb ? '' : K.ov(0, 262, 104, 14, '#93bb57', `${RIEN} opacity=".6"`);
  s += P.F('M-60 166C-72 100 -54 66 0 66C54 66 72 100 60 166L56 258H16V222H-16V258H-56Z', f, '#e2e2e2') + (nb ? '' : K.ov(0, 150, 34, 46, '#c5d3e6', RIEN)) + [-36, 36].map(x => K.p(`M${x - 11} 254v-8M${x} 254v-9M${x + 11} 254v-8`, 'none', K.o(3))).join('');
  s += P.F('M-44 -28C-92 -70 -112 -24 -102 14C-94 46 -60 46 -40 26Z', o, '#cfcfcf') + P.F('M44 -28C92 -70 112 -24 102 14C94 46 60 46 40 26Z', o, '#cfcfcf') + P.O('M-50 -18C-80 -44 -92 -16 -86 10C-80 28 -60 28 -48 14ZM50 -18C80 -44 92 -16 86 10C80 28 60 28 48 14Z', r);
  s += P.F('M0 -62C46 -62 60 -30 56 6C52 44 28 58 0 58C-28 58 -52 44 -56 6C-60 -30 -46 -62 0 -62Z', f, '#e2e2e2');
  s += P.F('M-58 -34C-56 -84 -30 -104 0 -104C30 -104 56 -84 58 -34Q72 -32 76 -22Q0 -44 -76 -22Q-72 -32 -58 -34Z', '#f7c93e', '#ffffff', 4) + P.F('M-14 -102Q0 -110 14 -102L12 -42Q0 -44 -12 -42Z', '#ffe08a', '#ffffff', 3.4);
  s += [-24, 24].map(x => P.oeil(x, -8, 12, -.5, .7)).join('') + (nb ? '' : [-40, 40].map(x => K.ro(x, 14, 9, r, RIEN)).join('')) + K.p('M-30 34Q-16 46 -4 36', 'none', K.o(4));
  // La trompe et le mètre qu'elle déroule.
  s += K.p('M-66 92L-196 60', 'none', K.o(23)) + K.p('M-66 92L-194 60.500', 'none', K.o(15, '', nb ? '#fff' : '#ffe08a')) + suite(8, i => { const q = [-84 - i * 14, 87.500 - i * 3.45]; return K.p(`M${n1(q[0] + 1.6)} ${n1(q[1] - 7)}L${n1(q[0] + (i % 2 ? 0 : -1.6))} ${n1(q[1] + (i % 2 ? 0 : 7))}`, 'none', K.o(2.6)); }).join('');
  s += P.T('M4 14C6 54 -6 78 -30 82C-46 84 -58 84 -64 92', 21, f, '#e2e2e2') + K.p('M-5 32q9 5 19 1M-8 50q9 7 18 4', 'none', K.o(3)) + P.Fr(-62, 96, 21, '#e8574a', '#dddddd', 4) + K.ro(-62, 96, 8, '#fff', K.o(3));
  return s + K.g(0, 158, K.ro(0, 0, 37, '#ffffff', K.o(4)) + K.t(0, 2, K.n, 38, { w: 800 })); }

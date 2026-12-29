// LA MACHINE À DEUX BOUTONS — trois machines à berlingots, deux opérations chacune, toujours de gauche à droite. Pour chacune, une fois on cherche la sortie, une fois on remonte à l'entrée.
// Les pièges, dans les bocaux : échanger les deux boutons (18 pour 14, et l'inverse : les machines 1 et 2 ne diffèrent que par l'ordre), s'arrêter au premier (12, 15, 9, 40), défaire à l'envers sans changer l'opération (11 pour 7).
// Unicité : verifier() fait passer les nombres DESSINÉS dans les boutons, et pour chaque sortie connue essaie toutes les entrées de 0 à 200 : une seule convient.
import { RIEN, crayon, n1, pastille, seul, signes, suite } from '../outils-6-20.mjs';
const MACHINES = [{ b: [['×', 3], ['+', 2]], entre: 4, sort: 20 }, { b: [['+', 2], ['×', 3]], entre: 4, sort: 27 }, { b: [['×', 5], ['−', 4]], entre: 3, sort: 36 }];
const BOCAUX = { 6: 'A', 7: 'I', 8: 'E', 9: 'T', 11: 'C', 12: 'O', 14: 'M', 15: 'R', 18: 'L', 40: 'U' };
const bouton = (x, [s, n]) => s === '×' ? x * n : s === '+' ? x + n : x - n, passe = (m, x) => m.b.reduce(bouton, x), NOMBRES = MACHINES.flatMap(m => [passe(m, m.entre), seul(suite(201, i => i), x => passe(m, x) === m.sort, 'entrée')]);
export default { nom: 'La machine à deux boutons', reponse: 'MALICE', dur: 2, maths: ['programme de calcul : trouver la sortie, retrouver l’entrée'], mecanisme: 'remonter la machine à l’envers', monde: 'une usine de berlingots vert menthe, ses gros tuyaux et ses singes mécaniciens', source: '6e, chapitre 20',
  police: 'rubik', polices: ['shrikhand'], C: { encre: '#26203f', menthe: '#c3efe2', menthe2: '#aee5d5', corail: '#ff7f6e', soleil: '#ffcb47', ciel: '#7cc0ee', creme: '#fffaf0', rose: '#ff9fc0', poil: '#c98a56', face: '#ffe0bd', metal: '#d3dbe6', corr: '#b80f5e' }, NB: { menthe: '#ffffff', menthe2: '#ffffff', corail: '#ffffff', soleil: '#ffffff', ciel: '#ffffff', creme: '#ffffff', rose: '#ffffff', poil: '#dddddd', face: '#ffffff', metal: '#ffffff' },
  consigne: 'Chaque nombre entre à gauche et sort à droite, après les deux boutons. Trouve les six qui manquent et écris leurs lettres.', pouce: 'Pour retrouver une entrée, pars de la sortie. Quel bouton défais-tu d’abord ?',
  verifier: () => NOMBRES.map(v => { if (!BOCAUX[v]) throw new Error('pas de bocal ' + v); return BOCAUX[v]; }).join(''),
  marque: (K, i) => pastille(K, 0, 0, i + 1, 25, 36, { f: K.encre, ft: '#ffffff', w: 700 }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, P = crayon(K, 4), T = 'shrikhand', TON = ['corail', 'soleil', 'ciel'];
    let s = K.fond(c('menthe')) + (nb ? '' : K.fond(K.motif('raies', 120, 120, '<rect width="60" height="120" fill="#aee5d5"/>', 32)));
    s += K.t(70, 104, 'La machine', 82, { F: T, a: 'start', f: nb ? '#fff' : c('corail'), halo: E, he: nb ? 8 : 15 }) + K.t(70, 190, 'à deux boutons', 82, { F: T, a: 'start', f: nb ? '#fff' : c('corail'), halo: E, he: nb ? 8 : 15 });
    // ── Les trois machines. ──
    const Y = (i) => 574 + i * 214, BX = 296, BW = 458;
    const etq = (x, t) => K.r(x - 80, 418, 160, 46, E, 23, RIEN) + K.t(x, 442, t, 36, { w: 600, f: '#ffffff' });
    s += MACHINES.map((m, i) => { const y = Y(i), f = c(TON[i]), v = NOMBRES.slice(2 * i, 2 * i + 2); let g = '';
      // Les tuyaux, avec leur flèche.
      g += [-48, 48].map(d => P.T(`M200 ${y + d}H${BX + 10}`, 34, c('metal'), '#fff', 4) + P.T(`M${BX + BW - 10} ${y + d}H850`, 34, c('metal'), '#fff', 4) + [262, 794].map(X => K.p(`M${X - 13} ${y + d}H${X + 13}M${X + 3} ${y + d - 10}L${X + 14} ${y + d}L${X + 3} ${y + d + 10}`, 'none', K.o(5))).join('')).join('');
      g += [[BX + 70, 1], [BX + BW - 70, 0]].map(([X, q]) => P.F(`M${X - 22} ${y - 92}V${y - 112}H${X + 22}V${y - 92}Z`, c('metal'), '#fff', 4)).join('') + K.avec(K.fx.ombre(4, 7, 4, .25), K.r(BX, y - 94, BW, 188, f, 34, K.o(5))) + (nb ? '' : K.r(BX + 14, y - 82, BW - 28, 14, '#ffffff', 7, 'stroke="none" opacity=".45"'));
      g += [BX + 122, BX + BW - 122].map((X, j) => K.ro(X, y, 76, c('metal'), K.o(4.4)) + K.ro(X, y, 62, '#ffffff', K.o(4.4)) + K.t(X, y + 2, m.b[j].join(' '), 56, { w: 700 })).join('') + K.p(`M${BX + BW / 2 - 17} ${y}H${BX + BW / 2 + 17}M${BX + BW / 2 + 4} ${y - 13}L${BX + BW / 2 + 18} ${y}L${BX + BW / 2 + 4} ${y + 13}`, 'none', K.o(6)) + [[BX + 22, y - 72], [BX + BW - 22, y - 72], [BX + 22, y + 72], [BX + BW - 22, y + 72]].map(([a, b]) => P.Fr(a, b, 6, c('metal'), '#fff', 3)).join('');
      // En haut, on connaît l'entrée ; en bas, la sortie.
      g += berlingot(K, P, 142, y - 48, m.entre, 0) + berlingot(K, P, 908, y - 48, null, 2 * i + 1, v[0]) + berlingot(K, P, 142, y + 48, null, 2 * i + 2, v[1]) + berlingot(K, P, 908, y + 48, m.sort, 0); return g; }).join('') + etq(146, 'entrée') + etq(904, 'sortie');
    s += K.r(66, 242, 918, 168, nb ? '#fff' : c('creme'), 24, K.o(4.4)) + K.consigne(88, 246, 880, 160, { z: 42, w: 500, lh: 1.2, v: 'center' });
    s += singe(K, P, 858, 242);
    // ── Le sol et l'étagère des bocaux. ──
    s += nb ? K.li(-40, 1250, 1090, 1250, 4) : K.p('M-40 1250H1090V1640H-40Z', c('rose'), K.o(4.4)) + K.p('M-40 1300H1090V1640H-40Z', '#ff8ab2', RIEN);
    s += Object.entries(BOCAUX).sort((a, b) => a[0] - b[0]).map(([v, l], i) => { const x = 109 + i * 92.4, y = 1250, bon = NOMBRES.includes(+v); return P.F(`M${n1(x - 40)} ${y - 96}Q${n1(x - 40)} ${y - 110} ${n1(x - 28)} ${y - 110}H${n1(x + 28)}Q${n1(x + 40)} ${y - 110} ${n1(x + 40)} ${y - 96}V${y - 12}Q${n1(x + 40)} ${y} ${n1(x + 28)} ${y}H${n1(x - 28)}Q${n1(x - 40)} ${y} ${n1(x - 40)} ${y - 12}Z`, c('creme'), '#fff', 4) + K.r(x - 34, y - 126, 68, 18, c(TON[i % 3]), 6, K.o(4)) + K.t(x, y - 82, v, 44, { w: 700 }) + pastille(K, x, y - 34, l, 27, 40) + (bon ? K.corr(K.ro(x, y - 34, 31, 'none', K.o(6, '', K.ROUGE))) : ''); }).join('');
    s += K.r(52, 1250, 946, 20, nb ? '#fff' : '#a9683f', 6, K.o(4));
    // ── Les cases ; le numéro et la difficulté sur deux berlingots. ──
    s += K.cases(1370, { x: 540, cote: 104, jeu: 18, z: 80, marque: 28, dessin: (x, y, k) => K.r(x, y, k, k, '#ffffff', 16, K.o(5)) });
    s += K.g(114, 1422, papillote(K, P, c('soleil')) + K.t(0, 2, K.n, 40, { w: 700 }), .9, -6);
    s += suite(3, i => K.g(952, 1378 + i * 44, papillote(K, P, i < K.dur ? c('corail') : '#ffffff', i < K.dur ? '#111111' : '#ffffff'), .42)).join('');
    return s + (nb ? '' : K.p('M-40 1502H1090V1640H-40Z', '#fff0f5', RIEN)) + K.pied({ z: 20, w: 500 }); },
  etapes: ['On suit les boutons dans l’ordre. Pour remonter, on défait le dernier bouton d’abord.', 'Machine 1 : 4 × 3 = 12, puis 12 + 2 = 14, M. À l’envers, 20 − 2 = 18, puis 18 : 3 = 6, A.', 'Machine 2 : 4 + 2 = 6, puis 6 × 3 = 18, L : l’ordre compte ! À l’envers, 27 : 3 = 9, puis 9 − 2 = 7, I.', 'Machine 3 : 3 × 5 − 4 = 11, C ; (36 + 4) : 5 = 8, E.', 'Un des berlingots est au poivre : pure MALICE de singe.'] };
/** Un berlingot : un petit coussin rayé, une étiquette blanche ; v : son nombre, ou une place vide qui porte le numéro r. */
function berlingot(K, P, x, y, v, r, sol) { const c = K.c, d = 'M-74 -36Q0 -52 74 -36Q62 0 74 36Q0 52 -74 36Q-62 0 -74 -36Z'; let s = r ? K.p(d, '#ffffff', K.o(5)) : K.p(d, c('rose'), K.o(4.6)) + (K.nb ? '' : K.dans('bl', `<path d="${d}"/>`, [-62, 62].map(a => K.p(`M${a} -60L${a + 10} 60`, 'none', K.o(9, '', '#ffffff'))).join(''))) + K.p(d, 'none', K.o(4.6)) + K.r(-42, -31, 84, 62, '#ffffff', 14, K.o(3)) + K.t(0, 2, v, 50, { w: 700 });
  return K.g(x, y, s + (r ? K.corr(K.t(8, 2, sol, 54, { w: 700, f: K.ROUGE })) + pastille(K, -56, -30, r, 24, 36, { f: K.encre, ft: '#ffffff', w: 700 }) : '')); }
/** Un bonbon en papillote. */
function papillote(K, P, f, g = '#ffffff') { return P.F('M-40 -10L-66 -26L-60 0L-66 26L-40 10ZM40 -10L66 -26L60 0L66 26L40 10Z', K.c('creme'), g, 4.4) + P.F('M-46 0C-46 -26 -24 -34 0 -34C24 -34 46 -26 46 0C46 26 24 34 0 34C-24 34 -46 26 -46 0Z', f, g, 4.4); }
/** Le singe mécanicien, accoudé au panneau, sa clé à molette à la main. (x, y) : le bord où il s'appuie. */
function singe(K, P, x, y) { const c = K.c, nb = K.nb, E = K.encre, F = c('poil'), V = c('face'); let s = '';
  s += P.T('M72 0C120 -8 128 -56 104 -74C90 -84 76 -70 86 -58', 11, F, '#fff', 4);
  s += P.F('M-62 0C-66 -44 -40 -70 0 -70C40 -70 66 -44 62 0Z', c('ciel'), '#fff', 4.6) + P.F('M-30 -66L-26 0H-12L-16 -68ZM30 -66L26 0H12L16 -68Z', c('soleil'), '#ddd', 3.6);
  s += [-1, 1].map(m => P.Fr(m * 60, -112, 22, F, '#fff', 4.4) + P.Fr(m * 60, -112, 11, V, '#eee', 3)).join('') + P.F('M0 -172C36 -172 58 -148 56 -116C54 -82 34 -60 0 -60C-34 -60 -54 -82 -56 -116C-58 -148 -36 -172 0 -172Z', F, '#fff', 4.6);
  s += P.F('M0 -132C8 -144 44 -146 44 -118C44 -108 40 -104 38 -98C44 -78 26 -66 0 -66C-26 -66 -44 -78 -38 -98C-40 -104 -44 -108 -44 -118C-44 -146 -8 -144 0 -132Z', V, '#fff', 4) + [-1, 1].map(m => K.ro(m * 18, -118, 7, E, RIEN) + K.ro(m * 18 + 2.500, -121, 2.4, '#ffffff', RIEN) + K.p(`M${m * 10} -136Q${m * 20} -142 ${m * 30} -134`, 'none', K.o(3.4))).join('') + K.p('M-5 -99L-2 -96M5 -99L2 -96', 'none', K.o(4)) + K.p('M-20 -86Q0 -70 20 -86', 'none', K.o(4.4));
  // La casquette de l'usine, un berlingot brodé dessus.
  s += P.F('M-52 -146C-50 -186 50 -186 52 -146Q0 -160 -52 -146Z', c('corail'), '#fff', 4.6) + P.F('M-54 -148Q0 -164 54 -148Q66 -140 58 -134Q0 -152 -58 -134Q-66 -140 -54 -148Z', '#e05c4c', '#ddd', 4) + K.p('M-12 -172Q0 -176 12 -172Q10 -166 12 -160Q0 -164 -12 -160Q-10 -166 -12 -172Z', '#ffffff', K.o(3));
  // Le bras levé, la clé à molette dans la main ; l'autre main est posée sur le panneau.
  s += K.g(-104, -112, P.F('M-9 62V-20C-24 -28 -26 -48 -12 -58V-36H12V-58C26 -48 24 -28 9 -20V62Q0 72 -9 62Z', c('metal'), '#fff', 4.4), .86, -10) + P.T('M-52 -40C-72 -22 -92 -30 -95 -56', 20, F, '#fff', 4) + P.F('M-112 -66C-114 -80 -102 -84 -94 -82C-82 -82 -78 -74 -80 -64C-82 -54 -90 -50 -98 -51C-106 -52 -110 -58 -112 -66Z', V, '#fff', 4) + K.p('M-110 -70H-94M-109 -61H-95', 'none', K.o(2.8));
  s += P.F('M34 6C34 -10 68 -12 72 4Q72 12 62 12H44Q34 12 34 6Z', V, '#fff', 4);
  return K.g(x, y, s); }

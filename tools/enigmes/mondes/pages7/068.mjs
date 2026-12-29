// LES CHAUSSETTES ORPHELINES — pair, c'est 2 × un entier (que des paires) ; impair, il reste une chaussette. Cinq preuves commencées, une machine chacune ; l'étiquette qui termine porte la bonne écriture ET la bonne conclusion.
// Les pièges : 2(n + m + 1) finit par « + 1 » et pourtant c'est un nombre pair ; 2(n + m) + 1, lui, est impair ; n + 3n = 3n². Neuf étiquettes seulement (il y en avait douze) : la page se fait en cinq minutes.
// Unicité : verifier() exige, pour chaque machine, une seule étiquette égale au calcul pour tous les n et m et dont la conclusion est vraie ; la parité se lit sur les coefficients. Les suites d'erreurs ont été passées au dictionnaire : aucun mot.
import { RIEN, cerne, crayon, ex, exige, pareil, pench, poly, seul, signes, suite, titre } from '../outils-7-07.mjs';
const MACHINES = [['impair + impair', '(2n + 1) + (2m + 1)'], ['pair + impair', '2n + (2m + 1)'], ['pair + pair', '2n + 2m'], ['deux entiers qui se suivent', 'n + (n + 1)'], ['un entier et son triple', 'n + 3n']];
const ETIQUETTES = [['2(n + m)', 'pair', 'R'], ['2(n + m) + 1', 'pair', 'D'], ['2n + 1', 'pair', 'O'], ['2(n + m + 1)', 'pair', 'S'], ['3n²', 'impair', 'F'], ['2n + 1', 'impair', 'U'], ['2(n + m) + 1', 'impair', 'E'], ['2(n + m + 1)', 'impair', 'A'], ['2 × 2n', 'pair', 'M']];
/** Pair pour tous les entiers : tous les coefficients sont pairs. Impair : tous pairs, sauf le nombre seul. */
const parite = (e) => { const p = poly(e), L = Object.entries(p).filter(([c]) => c); exige(L.every(([, v]) => v % 2 === 0), 'la parité de ' + e + ' dépend de n'); return (p[''] || 0) % 2 ? 'impair' : 'pair'; };
const fin = ([, e]) => seul(ETIQUETTES, ([f, c]) => pareil(e, f) && c === parite(e), 'la fin de ' + e);
export default { nom: 'Les chaussettes orphelines', reponse: 'SERUM', dur: 2, maths: ['démontrer avec 2n et 2n + 1 : pair, impair'], mecanisme: 'une preuve et l’étiquette qui la termine', monde: 'une laverie automatique rose et menthe, et un flamant qui n’a besoin que d’une chaussette', source: '4e, chapitre 7',
  police: 'barlow-condensed', polices: ['chewy'], C: { encre: '#26304f', menthe: '#bdeadd', menthe2: '#8fd6c4', rose: '#ff7f9f', rose2: '#ffc2cf', creme: '#fffaf0', jaune: '#ffd45c', bleu: '#5b86d6', corr: '#c8003c' },
  NB: { menthe: '#ffffff', menthe2: '#ffffff', rose: '#ffffff', rose2: '#ffffff', creme: '#ffffff', jaune: '#ffffff', bleu: '#dddddd' },
  consigne: '<i>n</i> et <i>m</i> sont des entiers. Chaque machine commence une preuve : quelle étiquette la termine, calcul ET conclusion ? Écris sa lettre dans le hublot.',
  pouce: '2 × un entier, c’est pair. Et 2(n + m + 1), est-ce 2 × un entier ?',
  verifier: () => MACHINES.map(x => fin(x)[2]).join(''),
  feuille(K) { const nb = K.nb, c = K.c, cr = crayon(K, 4), { F, Fq, Fr, D, C } = cr;
    // ── Le mur carrelé, le sol. ──
    let s = K.fond(nb ? '#fff' : c('menthe')) + C(K.r(-30, -30, 1110, 990, K.motif('carreaux', 62, 62, '<path d="M0 0H62M0 0V62" stroke="#ffffff" stroke-width="5"/>'), 0, RIEN));
    s += titre(K, 64, 92, 'Les chaussettes orphelines', 62, { F: 'chewy', a: 'start', f: c('rose'), bord: '#26304f', be: 14, ombre: '#26304f', dx: 4, dy: 5 });
    s += Fq(50, 154, 730, 190, c('creme'), 14, '#ffffff', 4.4) + K.consigne(68, 158, 700, 182, { z: 43, w: 600, lh: 1.02, v: 'center' });
    s += K.g(884, 346, flamant(K, cr)) + Fr(946, 92, 39, c('jaune'), '#ffffff', 4.4) + K.t(946, 94, K.n, 50, { w: 800 }) + signes(K, 642, 312, 46, (p) => K.ro(0, 0, 16, p ? (nb ? '#111' : c('rose')) : '#ffffff', K.o(3.6)) + K.p('M-8 -5Q-6 -9 -1 -9', 'none', K.o(3, '', '#ffffff')));
    // ── Cinq machines, le hublot est la case. ──
    const P = suite(6, i => [50 + (i % 2) * 484, 358 + (i >> 1) * 200]), W = 466, H = 190;
    s += MACHINES.map(([dit, e], i) => { const [x, y] = P[i]; return Fq(x, y, W, H, c('creme'), 12, '#ffffff', 4.6) + F(`M${x} ${y + 58}V${y + 12}Q${x} ${y} ${x + 12} ${y}H${x + W - 12}Q${x + W} ${y} ${x + W} ${y + 12}V${y + 58}Z`, c('rose2'), '#ffffff', 4.6) + Fr(x + 34, y + 29, 23, c('jaune'), '#ffffff', 3.6) + K.t(x + 34, y + 30, i + 1, 38, { w: 800 }) + K.t(x + 72, y + 31, dit, dit.length > 20 ? 37 : 41, { w: 700, a: 'start' }) + ex(K, x + 306, y + 124, e + ' =', e.length > 15 ? 39 : 46, { w: 600, a: 'end' }) + Fr(x + 386, y + 124, 70, c('menthe2'), '#ffffff', 4.6); }).join('');
    s += '<g class="cases">' + MACHINES.map((q, i) => { const [x, y] = [P[i][0] + 386, P[i][1] + 124]; return K.ro(x, y, 56, '#ffffff', K.o(4.4)) + K.corr(K.t(x, y + 2, fin(q)[2], 82, { w: 800, f: K.ROUGE })); }).join('') + '</g>';
    // ── La sixième place : les paires et l'orpheline. ──
    { const [x, y] = P[5]; s += Fq(x, y, W, H, nb ? '#ffffff' : c('jaune'), 12, '#ffffff', 4.6) + [0, 1].map(j => { const v = y + 48 + j * 92, ch = (u, f) => K.g(x + u, v, chaussette(cr, f), .68); return suite(3, k => ch(30 + k * 74, [c('rose'), c('bleu'), c('creme')][k]) + ch(56 + k * 74, [c('rose'), c('bleu'), c('creme')][k])).join('') + (j ? ch(252, nb ? '#ffffff' : '#ff9d5c') : '') + ex(K, x + 380, v - 18, j ? '2n + 1' : '2n', 42, { w: 700 }) + K.t(x + 380, v + 22, j ? 'impair' : 'pair', 40, { w: 700 }); }).join(''); }
    // ── Les étiquettes sur trois fils à linge. ──
    s += C(K.r(-30, 966, 1110, 660, '#e9f7ee', 0, RIEN)) + D('M-40 966H1090', 5);
    s += [0, 1, 2].map(j => D(`M-40 ${992 + j * 168}Q525 ${1004 + j * 168} 1090 ${992 + j * 168}`, 4.4, '#7a86a8', '#555555')).join('');
    s += ETIQUETTES.map(([e, q, l], i) => { const x = 52 + (i % 3) * 322, y = 1002 + Math.floor(i / 3) * 168, w = 302, h = 134, k = MACHINES.findIndex(a => fin(a)[2] === l), d = `M${x} ${y}H${x + w}V${y + h - 12}Q${x + w} ${y + h} ${x + w - 12} ${y + h}H${x + 12}Q${x} ${y + h} ${x} ${y + h - 12}Z`; return F(d, '#ffffff', '#ffffff', 4.4) + C(K.r(x + 3, y + 3, w - 6, 12, '#8fd6c4', 0, RIEN)) + [76, w - 42].map(u => Fq(x + u - 6, y - 22, 12, 36, c('jaune'), 3, '#ffffff', 3.2)).join('') + ex(K, x + 118, y + 48, e, 48, { w: 700 }) + K.t(x + 118, y + 99, q, 46, { w: 600 }) + Fr(x + w - 40, y + 76, 30, c('jaune'), '#ffffff', 3.8) + K.t(x + w - 40, y + 77, l, 48, { w: 800 }) + (k < 0 ? '' : cerne(K, d, 7) + K.corr(K.ro(x + 22, y + 8, 24, '#ffffff', K.o(5, '', K.ROUGE)) + K.t(x + 22, y + 9, k + 1, 38, { w: 800, f: K.ROUGE }))); }).join('');
    return s + (nb ? '' : K.r(-30, 1500, 1110, 110, '#e9f7ee', 0, RIEN)) + K.pied({ w: 600, z: 22 });},
  etapes: ['Machine 1 : 2n + 2m + 2 = 2(n + m + 1), donc pair (S). Machine 2 : 2n + 2m + 1 = 2(n + m) + 1, donc impair (E). Machine 3 : 2(n + m), donc pair (R).', 'Machine 4 : n + n + 1 = 2n + 1, donc impair (U). Machine 5 : n + 3n = 4n = 2 × 2n, donc pair (M).', 'Le « + 1 » de 2(n + m + 1) est dans la parenthèse : tout est multiplié par 2, il n’y a pas d’orpheline. Le mot est SERUM.'].map(pench) };
/** Une chaussette rayée, la pointe à droite, haute de 70, centrée. */
function chaussette({ F, D }, f) { return F('M-20 -34H8V0C8 8 14 10 24 14C36 20 32 36 20 36H-4C-16 36 -20 26 -20 14Z', f, '#ffffff', 5) + D('M-20 -20H8M4 34C0 24 6 14 18 13', 4.4); }
/** Le flamant sur une patte, une seule chaussette, et il en est très content. Le pied en (0, 0), haut de 300. */
function flamant(K, { F, Fr, D }) { const nb = K.nb, c = K.c, r = c('rose'), f = '#ff5f86';
  let s = D('M8 -112V-10', 15) + D('M8 -112V-10', 7, r, '#ffffff') + F('M-6 -74H22V-24C34 -20 46 -14 44 -2H-6Z', c('jaune'), '#dddddd') + D('M-6 -60H22M-6 -46H22M-6 -32H22', 4.4, '#5b86d6', '#555555');
  s += D('M24 -116L58 -92L22 -84', 15) + D('M24 -116L58 -92L22 -84', 7, r, '#ffffff');
  s += F('M-58 -150C-62 -196 -10 -210 34 -200C70 -192 98 -176 104 -152C84 -152 76 -146 66 -134C40 -100 -48 -98 -58 -150Z', r) + F('M-20 -166C10 -190 60 -180 92 -152C62 -152 48 -124 14 -124C-10 -126 -28 -144 -20 -166Z', c('rose2'), '#eeeeee', 3.4) + D('M10 -152C26 -152 40 -148 52 -142M6 -138C18 -136 28 -136 36 -134', 3.4, f, '#777777');
  s += D('M-44 -160C-92 -178 -84 -220 -52 -232C-22 -244 -24 -272 -48 -276', 25) + D('M-44 -160C-92 -178 -84 -220 -52 -232C-22 -244 -24 -272 -48 -276', 17, r, '#ffffff') + Fr(-50, -276, 24, r) + F('M-70 -288C-94 -286 -106 -266 -96 -246C-90 -240 -84 -244 -84 -252C-84 -262 -74 -264 -66 -264Z', '#fff0e0') + F('M-98 -262C-102 -252 -98 -244 -92 -243C-86 -244 -84 -252 -84 -256Z', K.encre, '#111111', 3) + D('M-60 -282Q-52 -290 -43 -282', 5);
  return s; }

// LE PROGRAMME EN PANNE — un sous-marin de poche télécommandé, une carte, quatre portes. Chaque programme part du sous-marin et doit finir à SA porte : une instruction est de trop. On la barre, on écrit sa lettre.
// Les pièges : deux virages de suite, dont un seul est de trop (lequel ?), un « avance » de trop avant ou après le bon ; retirer le mauvais envoie dans un rocher ou devant une autre case. Les programmes ont 4, 5, puis 6 instructions.
// Unicité : verifier() fait marcher les programmes DESSINÉS sur la carte DESSINÉE : entier, aucun n'arrive ; en retirant une instruction, une seule fait arriver pile à la porte, sans toucher un rocher.
import { RIEN, boucle, crayon, instruction, marche, n1, pas, pastille, seul, signes, suite } from '../outils-6-20.mjs';
const CARTE = ['.#.......', 'S........', '..#....##', '.#...#.##', '........#'], S = { x: 0, y: 1, d: 1 }, PORTES = [[5, 2], [2, 4], [3, 0], [7, 4]];
const PROG = [['A5 G D A1', 'OVKD'], ['D A3 D G A2', 'GVAFD'], ['A2 A5 G A1 G A2', 'SOUBVG'], ['A4 D A3 A1 G A3', 'VCNEGM']];
const libre = (x, y, X, Y) => !!CARTE[Y]?.[X] && CARTE[Y][X] !== '#', bon = (P, i) => { const m = marche(P, S, libre); return !m.bute && m.x === PORTES[i][0] && m.y === PORTES[i][1]; };
const intrus = (i) => { const P = pas(PROG[i][0]); if (bon(P, i)) throw new Error(`le programme ${i + 1} marche déjà`); return seul(P.map((_, k) => k), k => bon(P.filter((_, j) => j !== k), i), 'programme ' + (i + 1)); };
export default { nom: 'Le programme en panne', reponse: 'VASE', dur: 2, maths: ['corriger une séquence d’instructions : trouver celle qui est de trop'], mecanisme: 'une instruction à barrer', monde: 'une carte marine, un sous-marin de poche et le crabe qui tient la télécommande', source: '6e, chapitre 20',
  police: 'zen-maru-gothic', polices: ['righteous', 'nunito'], chiffre: 'nunito', C: { encre: '#0d2b3e', nuit: '#0e4f6b', nuit2: '#0b4059', eau: '#d9f3f2', corail: '#ff7a59', soleil: '#ffd25e', roche: '#7d93a6', creme: '#fffaf0', algue: '#3fa58c', corr: '#d01257' }, NB: { nuit: '#ffffff', nuit2: '#ffffff', eau: '#ffffff', corail: '#ffffff', soleil: '#ffffff', roche: '#c9c9c9', creme: '#ffffff', algue: '#ffffff' },
  consigne: 'Chaque programme part du sous-marin et doit mener à sa porte, sans toucher de rocher. Barre l’instruction de trop et écris sa lettre.', pouce: 'Joue le programme jusqu’à ce qu’il se trompe. L’erreur est là, ou un peu avant.',
  verifier: () => PROG.map(([, l], i) => l[intrus(i)]).join(''),
  marque: (K, i) => porte(K, crayon(K, 4), 0, 0, i + 1, .8),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, P = crayon(K, 4), T = 'righteous', U = 80, X0 = 78, Y0 = 434, M = (x, y) => [X0 + (x + .5) * U, Y0 + (y + .5) * U];
    // La mer, ses courants.
    let s = K.fond(nb ? '#fff' : K.degrade('mer', [[0, '#1c7f98'], [.35, '#0e4f6b'], [1, '#0a3247']])) + (nb ? '' : suite(9, i => K.p(`M${-60 + (i * 137) % 160} ${70 + i * 172}q70 -26 140 0t140 0t140 0t140 0t140 0t140 0t140 0t140 0`, 'none', K.o(4, 'opacity=".22"', '#7fd0d8'))).join(''));
    s += K.t(66, 92, 'Le programme en panne', 76, { F: T, a: 'start', f: nb ? '#fff' : c('soleil'), halo: nb ? '#111' : '#082a3b', he: nb ? 8 : 13 });
    s += K.consigne(66, 142, 918, 206, { z: 42, w: 700, lh: 1.18, v: 'center', f: nb ? E : '#fffaf0' });
    s += K.r(66, 354, 918, 56, nb ? '#fff' : c('creme'), 28, K.o(4)) + K.g(108, 382, instruction(K, 'A3', 56)) + K.t(142, 383, 'avance de 3 cases', 36, { w: 700, a: 'start' }) + K.g(490, 382, instruction(K, 'G', 46)) + K.g(544, 382, instruction(K, 'D', 46)) + K.t(582, 383, 'quart de tour sur place', 36, { w: 700, a: 'start' });
    // ── La carte : neuf cases sur cinq, les rochers, les cinq portes. ──
    s += K.r(66, 422, 744, 424, nb ? '#fff' : c('soleil'), 14, K.o(5)) + K.r(X0, Y0, 9 * U, 5 * U, c('eau'), 0, K.o(4)) + suite(8, i => K.li(X0 + (i + 1) * U, Y0, X0 + (i + 1) * U, Y0 + 5 * U, 2.4)).join('') + suite(4, i => K.li(X0, Y0 + (i + 1) * U, X0 + 9 * U, Y0 + (i + 1) * U, 2.4)).join('');
    s += CARTE.flatMap((l, y) => [...l].map((q, x) => q === '#' ? K.g(...M(x, y), rocher(K, P, x * 3 + y * 5)) : '')).join('');
    s += PORTES.map((p, i) => porte(K, P, ...M(...p), i + 1, 1)).join('');
    if (K.sol) s += PROG.map(([p], i) => { const L = pas(p), k = intrus(i), d = (i - 1.5) * 7, m = marche(L.filter((_, j) => j !== k), S, libre), Q = m.cases.map(q => M(...q)); return K.p('M' + Q.map((q, j) => `${n1(q[0] + d)} ${n1(q[1] + d)}`).join('L'), 'none', K.o(4.4, '', K.ROUGE)); }).join('');
    s += K.g(...M(0, 1), sousmarin(K, P));
    s += crabe(K, P, 902, 684);
    // ── Les cinq programmes : une instruction, sa lettre dessous. ──
    s += PROG.map(([p, l], i) => { const y = 862 + i * 98, k = intrus(i); return K.r(66, y, 918, 82, nb ? '#fff' : c('creme'), 18, K.o(4)) + porte(K, P, 112, y + 41, i + 1, .92) + pas(p).map((q, j) => { const x = 172 + j * 136; return K.r(x, y + 9, 64, 64, '#ffffff', 12, K.o(3.6)) + K.g(x + 32, y + 41, instruction(K, q, 58)) + pastille(K, x + 95, y + 41, l[j], 25, 36, { w: 900, e: 3.4 }) + (j === k ? K.corr(K.p(`M${x - 4} ${y + 74}L${x + 68} ${y + 8}`, 'none', K.o(8, '', K.ROUGE)) + K.ro(x + 95, y + 41, 29, 'none', K.o(6, '', K.ROUGE))) : ''); }).join(''); }).join('');
    // ── Le fond de sable, les cases, le numéro sur une bouée. ──
    s += nb ? K.p('M-40 1392C200 1372 420 1402 640 1386S980 1376 1090 1392', 'none', K.o(4)) : K.p('M-40 1400C200 1376 420 1412 640 1394S980 1380 1090 1400V1640H-40Z', '#e9c98a', K.o(4)) ;
    s += K.cases(1362, { x: 540, cote: 106, jeu: 46, z: 80, marque: 40, dessin: (x, y, k) => K.r(x, y, k, k, '#ffffff', 16, K.o(5)) });
    s += K.g(122, 1424, K.ro(0, 0, 54, nb ? '#fff' : c('corail'), K.o(4.4)) + suite(4, i => K.g(0, 0, K.p('M-12 -53Q0 -56 12 -53L8 -35Q0 -37 -8 -35Z', '#ffffff', K.o(3)), 1, 45 + i * 90)).join('') + K.ro(0, 0, 39, '#ffffff', K.o(4)) + K.t(0, 1, K.n, 36, { w: 900, F: 'nunito' }));
    s += signes(K, 896, 1424, 38, p => K.p('M-16 6C-16 -12 -7 -20 0 -20C7 -20 16 -12 16 6Q8 14 0 14Q-8 14 -16 6ZM-8 10L-5 -14M8 10L5 -14M0 14V-19', p ? nb ? '#888' : c('corail') : '#ffffff', K.o(3)));
    return s + (nb ? '' : K.p('M-40 1502H1090V1640H-40Z', '#f6dfae', RIEN)) + K.pied({ z: 21, w: 700 }); },
  etapes: ['1 : il avance de 5, puis descend d’une case. Tourner à gauche est de trop, V. 2 : il descend de 3, puis repart vers la droite de la carte ; il lui faut le virage à gauche, on barre l’autre, A.', '3 : 5 cases, une vers le haut, 2 de retour. Le premier « avance de 2 » est de trop, S. 4 : descendre de 3 suffit, on barre « avance de 1 », E.', 'Le crabe jure qu’il a tapé juste. Son sous-marin est dans la VASE.'] };
/** Une porte de sas : une roue, son numéro. */
function porte(K, P, x, y, n, k) { return K.g(x, y, K.r(-32, -34, 64, 68, K.nb ? '#fff' : K.c('soleil'), 18, K.o(4)) + suite(4, i => K.ro((i % 2 ? 1 : -1) * 23, (i > 1 ? 1 : -1) * 25, 2.6, K.encre, RIEN)).join('') + K.ro(0, 0, 22, '#ffffff', K.o(3.6)) + K.t(0, 1, n, 37 / Math.min(1, k), { w: 900, F: 'nunito' }), k); }
/** Un rocher vu du dessus, une algue ou une étoile. */
function rocher(K, P, g) { const d = [[-32, 8], [-28, -20], [-6, -32], [20, -26], [34, -4], [26, 22], [2, 32], [-22, 26]].map(([a, b], i) => [a + ((g * 7 + i * 5) % 7) - 3, b + ((g * 5 + i * 3) % 7) - 3]); return P.F(boucle(d), K.c('roche'), '#c9c9c9', 4) + P.O(boucle(d.map(([a, b]) => [a * .55 - 6, b * .5 - 8])), '#a9bccb') + K.p('M-14 14L-4 6L4 18M10 -12L18 -4', 'none', K.o(3)); }
/** Le sous-marin de poche vu du dessus, tourné vers la droite : son phare est à l'avant. */
function sousmarin(K, P) { const nb = K.nb, c = K.c; return P.F('M-30 -5L-39 -17M-30 5L-39 17', 'none', 'none', 5) + P.F('M-39 -20H-31V20H-39Z', '#93a6b5', '#ddd', 3.4) + K.p('M-31 0C-31 -19 -14 -23 4 -23C22 -23 33 -11 33 0C33 11 22 23 4 23C-14 23 -31 19 -31 0Z', nb ? '#fff' : c('corail'), K.o(4)) + K.ro(-6, 0, 11, '#ffffff', K.o(3.6)) + K.ro(-6, 0, 4, K.encre, RIEN) + K.p('M14 -10L31 0L14 10Z', nb ? '#111' : c('soleil'), K.o(3.4)); }
/** Le crabe, sa télécommande entre les pinces. */
function crabe(K, P, x, y) { const c = K.c, nb = K.nb, R = c('corail'), E = K.encre; let s = '';
  s += [-1, 1].map(m => [[52, 22, 86, 34, 92, 66], [46, 36, 74, 54, 74, 84], [36, 48, 54, 68, 48, 94]].map(q => P.T(`M${m * q[0]} ${q[1]}Q${m * q[2]} ${q[3]} ${m * q[4]} ${q[5]}`, 9, '#e85f3f', '#ffffff', 3.6)).join('')).join('');
  s += [-1, 1].map(m => K.li(m * 20, -34, m * 26, -68, 6) + P.oeil(m * 26, -80, 18, -.7 * 1, .5)).join('');
  s += P.F('M0 -42C44 -42 70 -18 68 14C64 44 34 58 0 58C-34 58 -64 44 -68 14C-70 -18 -44 -42 0 -42Z', R, '#ffffff', 5) + P.O('M-46 -14C-34 -30 -14 -34 4 -32C-16 -26 -32 -18 -40 -4Z', '#ffb29a') + K.p('M-46 -100L-14 -96M46 -104L16 -94', 'none', K.o(6)) + K.p('M-15 14Q0 2 15 14', 'none', K.o(5)) + [[-40, 18], [40, 18], [-44, 2], [44, 2]].map(([a, b]) => K.ro(a, b, 3, E, RIEN)).join('');
  // La télécommande, son antenne, puis les pinces par-dessus.
  s += K.li(20, 30, 34, -26, 5) + P.Fr(34, -30, 6, c('soleil'), '#fff', 3.4) + K.r(-36, 30, 72, 46, nb ? '#fff' : '#44586a', 10, K.o(4.4)) + K.p('M-22 53H-6M-14 45V61', 'none', K.o(5, '', nb ? E : '#ffffff')) + P.Fr(10, 46, 6, c('soleil'), '#ddd', 3) + P.Fr(22, 60, 6, c('algue'), '#999', 3);
  s += [-1, 1].map(m => P.T(`M${m * 60} 4C${m * 82} 14 ${m * 80} 40 ${m * 60} 52`, 12, R, '#ffffff', 3.8) + K.g(m * 50, 56, P.F('M10 -20C-6 -26 -26 -16 -26 0L-10 -3L-24 10C-16 22 4 22 12 12C20 2 20 -14 10 -20Z', R, '#ffffff', 4.2), 1, 0, m)).join('');
  s += [[-60, -140, 9], [-44, -166, 6], [64, -150, 7]].map(([a, b, r]) => K.ro(a, b, r, 'none', K.o(3.4, '', nb ? E : '#bfeef0'))).join('');
  return K.g(x, y, s, .95); }

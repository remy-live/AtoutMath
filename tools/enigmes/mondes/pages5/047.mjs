// ENTIER ET DES POUSSIÈRES — au bureau de change des fées, six pièces (dix-sept cinquièmes…) pèsent autant que six bourses (3 et deux cinquièmes) ; on tire un fil à la règle, d'un point à l'autre, et il traverse une lettre.
// Les pièges : couper « 17 » en 1 et 7 (la bourse « 1 + sept cinquièmes » est là, sans jumelle) ; confondre onze quarts et neuf quarts. Les fils de ces erreurs passent chacun sur une fausse lettre.
// Unicité : verifier() cherche pour chaque pièce la seule bourse de même valeur, refait la droite sur les points DESSINÉS, et exige qu'elle traverse une lettre et une seule, toutes les autres à 55 au moins (5 mm sur la carte).
import { FR, frac } from '../maths.mjs';
import { RIEN, aplats, calcul, etoile, pareil, plus, suite } from '../outils-5-05.mjs';
const PIECES = [[17, 5], [7, 2], [11, 4], [13, 6], [9, 4], [14, 3]], BOURSES = [[2, [1, 6]], [3, [2, 5]], [2, [1, 4]], [1, [7, 5]], [3, [1, 2]], [4, [2, 3]], [2, [3, 4]]];
const XG = 240, XD = 706, YG = (i) => 486 + i * 134, YD = (j) => 478 + j * 115;
// Les lettres, posées là où le bon fil passe loin de tous les autres (places cherchées à part, en essayant les 5 040 ordres des bourses) ; puis les fausses, sur les fils des erreurs.
const LETTRES = [[398, 522, 'P'], [315, 671, 'O'], [501, 986, 'U'], [501, 658, 'D'], [315, 972, 'R'], [398, 1121, 'E'], [417, 614, 'T'], [566, 722, 'A'], [343, 1054, 'S'], [333, 592, 'I'], [566, 923, 'N']];
const jumelle = (p) => { const L = BOURSES.map((b, j) => j).filter(j => pareil(p, plus([BOURSES[j][0], 1], BOURSES[j][1]))); if (L.length !== 1) throw new Error(p + ' : ' + L.length + ' bourses'); return L[0]; };
const surLeFil = (i) => { const A = [XG, YG(i)], B = [XD, YD(jumelle(PIECES[i]))], l = Math.hypot(B[0] - A[0], B[1] - A[1]), D = LETTRES.map(([x, y, c]) => [Math.abs((B[0] - A[0]) * (y - A[1]) - (B[1] - A[1]) * (x - A[0])) / l, c]).sort((a, b) => a[0] - b[0]); if (D[0][0] > 8 || D[1][0] < 55) throw new Error(`le fil ${i + 1} passe entre deux lettres : ${D[0]} ; ${D[1]}`); return D[0][1]; };
export default { nom: 'Entier et des poussières', reponse: 'POUDRE', dur: 2, maths: ['entier + fraction', 'fractions plus grandes que 1'], mecanisme: 'des traits tirés à la règle', monde: 'un bureau de change de fées, une balance d’or et ses porte-monnaie à fermoir', source: '5e, chapitre 5',
  police: 'fredoka', polices: ['elsie-swash-caps'], C: { encre: '#351a55', mur: '#e6dbf6', mur2: '#d3c2ee', or: '#f6bd3c', or2: '#c98a17', menthe: '#a8e6d2', violet: '#7b4bb3', rose: '#f39ac0', creme: '#fffaf0', corr: '#d3144a' },
  NB: { mur: '#ffffff', mur2: '#ffffff', or: '#ffffff', or2: '#cccccc', menthe: '#ffffff', violet: '#d6d6d6', rose: '#eeeeee', creme: '#ffffff' },
  consigne: 'À la règle, relie chaque pièce à la bourse qui vaut autant, de point à point. Écris la lettre que ton trait traverse.',
  pouce: 'Combien de cinquièmes faut-il pour faire 1 ? Et pour faire 3 ?',
  verifier: () => PIECES.map((_, i) => surLeFil(i)).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, EL = 'elsie-swash-caps', { F, R: O, V, Q, T, L, D } = aplats(K, { trait: 3.6 }), q = K.alea(47);
    let s = K.fond(nb ? '#fff' : K.degrade('mur', [[0, '#d9c8f3'], [.35, '#eee5fb'], [1, '#e2d4f6']]));
    // ── Le papier peint et la poussière d'or qui flotte. ──
    s += D(K.r(-30, -30, 1110, 1330, K.motif('papier', 74, 74, `<path d="${etoile(18, 18, 7, 4, .35)}" fill="#cbb7ea"/><path d="${etoile(55, 55, 7, 4, .35)}" fill="#cbb7ea"/>`), 0, RIEN)) + D(suite(60, () => { const x = q(0, 1050), y = q(30, 1240); return x > 230 && x < 720 && y > 430 ? '' : K.p(etoile(x, y, q(4, 12), 4, .3), '#f6bd3c', 'stroke="none" opacity=".8"'); }).join(''));
    // ── La balance géante : l'anneau, le fléau bien droit, les deux chaînes où pendent pièces et bourses. ──
    s += D(K.r(222, 420, 502, 806, '#fffaf0', 26, 'stroke="none" opacity=".92"')) + K.r(222, 420, 502, 806, 'none', 26, K.o(3, 'stroke-dasharray="2 11"', nb ? '#aaa' : '#7b4bb3'));
    s += [[150, 1216], [852, 1216]].map(([x, y]) => K.p(`M${x} 392V${y}`, 'none', K.o(9, 'stroke-dasharray="1 15"', nb ? '#777' : '#c98a17'))).join('');
    s += K.p('M96 392C96 372 116 362 138 368L501 382L804 368C880 362 912 372 906 392C912 412 880 414 804 406L501 402L138 406C116 414 96 412 96 392Z', c('or'), K.o(4)) + D(K.p('M124 384L501 392L870 384', 'none', K.o(4, 'opacity=".8"', '#fff0b8'))) + [[150, 387], [852, 387]].map(([x, y]) => K.ro(x, y, 12, c('or2'), K.o(3.4))).join('') + K.p(etoile(501, 392, 60, 10, .8), c('or'), K.o(4)) + K.ro(501, 392, 41, c('creme'), K.o(3)) + K.t(501, 394, K.n, 50, { w: 700 });
    // ── Les pièces : la fraction gravée, le numéro, le point d'où part le fil. ──
    s += PIECES.map(([a, b], i) => { const y = YG(i); return D(K.ro(154, y + 6, 62, '#8a5f12', 'stroke="none" opacity=".35"')) + K.ro(150, y, 62, c('or'), K.o(4)) + suite(28, k => { const t = k * Math.PI / 14; return K.li(150 + 55 * Math.cos(t), y + 55 * Math.sin(t), 150 + 61 * Math.cos(t), y + 61 * Math.sin(t), 2.4); }).join('') + K.ro(150, y, 52, nb ? '#fff' : '#ffe39a', K.o(3)) + frac(K, 150, y, a, b, 41, { w: 600 }) + K.ro(98, y - 44, 25, nb ? '#111' : E, K.o(3, '', '#ffffff')) + K.t(98, y - 43, i + 1, 36, { w: 700, f: '#ffffff' }); }).join('');
    // ── Les bourses de velours : l'entier, et sa poussière. ──
    s += BOURSES.map(([n, f], j) => { const y = YD(j), velours = nb ? '#fff' : j % 2 ? '#b98be0' : '#f39ac0'; const pli = (g) => `M${g * 98} -36Q${g * 100} -14 ${g * 96} 4M${g * 108} -34Q${g * 116} -10 ${g * 112} 14`; return K.g(851, y, D(K.p('M-112 46Q0 66 112 46L118 40Q60 74 -112 46Z', '#351a55', 'stroke="none" opacity=".3"')) + K.p('M-104 -40C-130 -18 -134 32 -108 44Q-86 51 0 51Q86 51 108 44C134 32 130 -18 104 -40Z', velours, K.o(4)) + K.p(pli(1) + pli(-1), 'none', K.o(3)) + K.r(-88, -40, 176, 84, c('creme'), 16, K.o(3.4)) + calcul(K, 0, 2, [n, '+', f], 37, { w: 600, e: .28 }) + K.r(-110, -51, 220, 13, c('or'), 6, K.o(3.6)) + [-1, 1].map(g => K.ro(g * 9, -53, 8, c('or'), K.o(3.4))).join('')); }).join('');
    // Les fils de la solution, puis les points et les lettres dans leur bulle.
    s += K.corr(PIECES.map((p, i) => K.p(`M${XG} ${YG(i)}L${XD} ${YD(jumelle(p))}`, 'none', K.o(6, '', K.ROUGE))).join(''));
    s += PIECES.map((_, i) => K.ro(XG, YG(i), 11, E, RIEN)).join('') + BOURSES.map((_, j) => K.ro(XD, YD(j), 11, E, RIEN)).join('');
    s += LETTRES.map(([x, y, l], i) => K.ro(x, y, 30, nb ? '#fff' : i % 2 ? '#d6f5ea' : '#fff0c2', K.o(3.2)) + K.t(x, y + 1, l, 42, { w: 600 }) + (i < 6 ? K.corr(K.ro(x, y, 36, 'none', K.o(7, '', K.ROUGE))) : '')).join('');
    // ── Le titre, la consigne, et les deux guichetières assises sur le fléau. ──
    const ti = (x, y, t, z) => K.decor(K.t(x + 5, y + 6, t, z, { F: EL, w: 900, f: nb ? '#ccc' : '#f6bd3c', a: 'start' })) + K.t(x, y, t, z, { F: EL, w: 900, a: 'start', f: nb ? '#111' : '#5b2c94' });
    s += ti(66, 102, 'Entier et des poussières', 77);
    s += K.points(880, 178, { pas: 42, signe: (x, y, p) => K.p(etoile(x, y, 21, 4, .36), p ? (nb ? '#111' : c('violet')) : nb ? '#fff' : c('creme'), K.o(3)) });
    s += K.consigne(70, 156, 590, 194, { z: 42, w: 500, lh: 1.14, v: 'center' });
    s += K.g(842, 367, fee(K), .94);
    // ── Le comptoir : six tiroirs à bouton doré. ──
    s += Q(-40, 1254, 1130, 400, c('violet'), 0, '#ffffff', 4) + Q(-40, 1240, 1130, 24, nb ? '#fff' : '#9a6bd0', 0, '#ffffff', 4) + D(Q(-40, 1500, 1130, 140, '#fffaf0', 0, '#fff', 4));
    s += nb ? '' : K.grain(.07, '#351a55');
    return s + K.cases(1348, { cote: 112, jeu: 36, z: 84, dessin: (x, y, k, i) => K.r(x - 13, y - 60, k + 26, k + 74, nb ? '#fff' : '#a679d8', 10, K.o(4)) + K.r(x, y, k, k, '#fff', 5, K.o(4)) + K.ro(x + k / 2, y - 29, 25, nb ? '#111' : E, K.o(3, '', nb ? '#fff' : '#f6bd3c')) + K.t(x + k / 2, y - 28, i + 1, 36, { w: 700, f: '#ffffff' }) + [-1, 1].map(g => K.ro(x + k / 2 + g * 43, y - 29, 6, c('or'), K.o(2.6))).join('') }) + K.pied({ z: 21, w: 500 }); },
  etapes: [`On fait des paquets de 1. ${FR(5, 5)} = 1, donc ${FR(17, 5)} = ${FR(15, 5)} + ${FR(2, 5)} = 3 + ${FR(2, 5)}.`, `De même ${FR(7, 2)} = 3 + ${FR(1, 2)} ; ${FR(11, 4)} = 2 + ${FR(3, 4)} ; ${FR(13, 6)} = 2 + ${FR(1, 6)} ; ${FR(9, 4)} = 2 + ${FR(1, 4)} ; ${FR(14, 3)} = 4 + ${FR(2, 3)}.`, `La bourse 1 + ${FR(7, 5)} vaut ${FR(12, 5)} : personne ne la demande.`, 'Et que vendent les fées, au gramme ? De la POUDRE de perlimpinpin.'] };
/** Une fée comptable, assise sur le fléau, un sac de poussière à la main ; assise en (0, 0). */
function fee(K) { const nb = K.nb, E = K.encre, o = (e = 3.6) => K.o(e), f = (h, g = '#ffffff') => nb ? g : h, rien = 'stroke="none"', P = f('#f8cfa8'), P2 = f('#a06a44', '#ffffff'), tube = (d, e, h) => K.p(d, 'none', o(e + 7)) + K.p(d, 'none', K.o(e, '', h));
  const une = (peau, robe, cheveux, g, i) => { let s = [[-64, -132, 46, 24, 28], [66, -132, 46, 24, -28], [-52, -84, 32, 17, -24], [54, -84, 32, 17, 24]].map(([x, y, a, b, r]) => K.g(x, y, K.ov(0, 0, a, b, f('#c9f2e4'), K.o(3.4)) + K.p(`M${-a * .6} 0H${a * .6}M${-a * .1} ${-b * .1}L${a * .4 * Math.sign(-x)} ${-b * .6}`, 'none', K.o(2, '', nb ? '#999' : '#63b99e')), 1, r)).join('');
    s += tube('M-14 -14Q-22 14 -20 42', 11, peau) + tube('M16 -14Q12 16 18 40', 11, peau) + K.p('M-32 48Q-30 34 -16 38L-14 48Q-24 54 -32 48ZM12 44Q12 34 24 36Q36 40 34 48Q22 52 12 44Z', robe, o(3));
    s += K.p('M-17 -84L-46 0Q-24 12 0 4Q24 12 46 0L17 -84Q0 -92 -17 -84Z', robe, o()) + K.p('M-40 -14Q-20 -4 0 -12Q20 -4 40 -14', 'none', K.o(3, 'stroke-dasharray="1 7"', nb ? '#777' : '#ffffff'));
    s += i ? tube('M-14 -74Q-40 -58 -52 -78', 9, peau) + tube('M15 -74Q34 -52 26 -34', 9, peau) + K.p('M-52 -84L-78 -132', 'none', o(5)) + K.p(etoile(-80, -138, 16, 5, .45), f('#f6bd3c'), o(3)) : tube('M-14 -74Q-34 -50 -14 -40', 9, peau) + tube('M15 -74Q40 -54 20 -38', 9, peau) + K.r(-24, -50, 50, 36, f('#fffaf0'), 4, o(3)) + K.p('M-15 -40H16M-15 -31H8M-15 -23H14', 'none', K.o(3, '', nb ? '#777' : '#7b4bb3'));
    s += i ? K.p('M-38 -128C-50 -176 50 -176 38 -128C46 -112 44 -92 34 -88L-34 -88C-44 -92 -46 -112 -38 -128Z', cheveux, o()) : K.ro(0, -174, 19, cheveux, o()) + K.p('M-34 -120C-40 -170 40 -170 34 -120Z', cheveux, o());
    s += K.p('M0 -156C24 -156 33 -140 32 -124C31 -100 16 -90 0 -90C-16 -90 -31 -100 -32 -124C-33 -140 -24 -156 0 -156Z', peau, o()) + K.p('M-33 -126C-34 -160 34 -160 33 -126Q22 -134 18 -144Q0 -132 -20 -140Q-24 -132 -33 -126Z', cheveux, o(3));
    s += i ? [-12, 12].map(x => K.p(`M${x - 6} -119q6 -8 12 0`, 'none', o(3.4))).join('') : [-13, 13].map(x => K.ro(x, -118, 10, '#ffffff', K.o(3, '', nb ? '#111' : '#c98a17')) + K.ro(x + 1, -115, 3.6, E, rien)).join('') + K.li(-3, -119, 3, -119, 3);
    return s + (nb ? '' : K.ro(-22, -106, 5, '#f2788f', 'stroke="none" opacity=".6"') + K.ro(22, -106, 5, '#f2788f', 'stroke="none" opacity=".6"')) + K.p('M-7 -103q7 7 14 0', 'none', o(3)); };
  return K.g(-74, 8, une(P2, f('#7b4bb3', '#d0d0d0'), f('#351a55', '#555'), 1, 0)) + K.g(72, 8, une(P, f('#f39ac0'), f('#e0702e', '#aaaaaa'), 1, 1)); }

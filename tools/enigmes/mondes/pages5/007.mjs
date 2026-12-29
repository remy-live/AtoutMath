// LES QUATRE 4 — cinq lignes de quatre 4, des signes effacés. On les retrouve ; le signe de la case au soleil désigne l'un des quatre pharaons, et ce pharaon porte la lettre de la ligne.
// Les pièges : calculer de gauche à droite (4 + 4 × 4 × 4 ne fait pas 128), oublier que 4 : 4 vaut 1 (15 = 16 − 1, 2 = 1 + 1).
// Unicité : verifier() essaie les 64 façons de remplir trois cases (16 quand un signe est gravé), avec les priorités, et exige UNE solution par ligne : 4 × 4 − 4 + 4, 4 × 4 + 4 × 4, 4 × 4 − 4 : 4, 4 × 4 × 4 − 4, 4 : 4 + 4 : 4. Un seul des 1 024 mélanges de lettres est un mot.
import { RIEN, calcule, etoile, pinceau, signe } from '../outils-5-01.mjs';
const SIGNE = ['+', '−', '×', ':'];
// Une ligne : ce qui est gravé dans ses trois cases (null : effacé), la case au soleil, le résultat, la lettre que porte chaque pharaon (+ − × :).
const LIGNES = [[[null, '−', null], 0, 16, 'GFOE'], [[null, null, null], 1, 32, 'MVPS'], [[null, null, null], 2, 15, 'DPFB'], [[null, null, null], 2, 60, 'ERCD'], [[null, null, null], 0, 2, 'IFDE']];
const resout = ([G, k, v]) => { const S = []; for (const a of SIGNE) for (const b of SIGNE) for (const c of SIGNE) { const t = [a, b, c]; if (t.every((s, i) => !G[i] || G[i] === s) && calcule(`4 ${a} 4 ${b} 4 ${c} 4`) === v) S.push(t); } if (S.length !== 1) throw new Error(`${v} : ${S.length} solutions`); return S[0]; };
const juste = (l) => SIGNE.indexOf(resout(l)[l[1]]);
export default { nom: 'Les quatre 4', reponse: 'OMBRE', dur: 2, maths: ['priorités opératoires : retrouver les signes d’une égalité'], mecanisme: 'le signe choisit un pharaon', monde: 'quatre pharaons jumeaux sous un soleil blanc', source: '5e, chapitre 1',
  police: 'dm-sans', polices: ['caesar-dressing'], C: { encre: '#2c1a12', ciel: '#8fd2cf', sable: '#f3cf8f', ocre: '#d98c3f', lapis: '#1c4f8c', or: '#ecb53d', pierre: '#fdf1d6', terre: '#b4472f', corr: '#c4152f' }, NB: { ciel: '#ffffff', sable: '#ffffff', ocre: '#dddddd', lapis: '#bbbbbb', or: '#ffffff', pierre: '#ffffff', terre: '#cccccc' },
  consigne: 'Retrouve les signes effacés, sans parenthèses.<br>Celui de la case au soleil désigne un pharaon : écris sa lettre, sur la même ligne.',
  pouce: 'Combien font 4 × 4 ? Et 4 : 4 ? Avec 16 et 1, tu y es presque toujours.',
  verifier: () => LIGNES.map(l => l[3][juste(l)]).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, n1 = K.n1, T = 'caesar-dressing', P = pinceau(K, 4), q = K.alea(77), pierre = c('pierre');
    // Le ciel blanchi de midi, le soleil énorme, les pyramides, le sable.
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#4fb0b4'], [.22, '#bfe6d8'], [.3, '#fdf0cc'], [1, '#fdf0cc']]));
    const SX = 772, SY = 122; if (!nb) s += K.ro(SX, SY, 330, K.degrade('halo', [[0, '#ffffff', 1], [.35, '#fffbe6', .75], [1, '#fffbe6', 0]], 'rond'), RIEN);
    s += K.suite(24, i => { const a = i * Math.PI / 12, r = i % 2 ? 136 : 120; return K.li(SX + 102 * Math.cos(a), SY + 102 * Math.sin(a), SX + r * Math.cos(a), SY + r * Math.sin(a), 6).replace(E, nb ? '#c4c4c4' : '#ffffff'); }).join('') + K.ro(SX, SY, 86, '#ffffff', K.o(5));
    s += P.F('M160 540L300 408L440 540Z', '#eec27c', '#ffffff') + (nb ? '' : K.p('M300 408L440 540H356Z', '#d99b55', RIEN)) + P.D('M300 408L356 540', 3, E) + P.F('M-70 540L120 376L310 540Z', '#f0c884', '#ffffff') + (nb ? '' : K.p('M120 376L310 540H196Z', '#d99b55', RIEN)) + P.D('M120 376L196 540', 3, E);
    s += K.p('M-40 532Q240 500 520 526T1090 516V1640H-40Z', nb ? '#fff' : K.degrade('sable', [[0, '#f6d79b'], [1, '#e5a95c']]), K.o(4)) + (nb ? '' : K.suite(26, i => { const x = q(-30, 1000), y = 566 + i * 38, w = q(60, 140); return K.p(`M${n1(x)} ${y}q${n1(w / 4)} -8 ${n1(w / 2)} 0t${n1(w / 2)} 0`, 'none', K.o(3.4, 'opacity=".6"', '#d08e46')); }).join(''));
    // Les quatre pharaons : des piliers, tous pareils, chacun son signe.
    s += K.g(488, 556, dromadaire(K, P));
    const Y = (i) => 638 + i * 141, PX = (k) => 658 + k * 94, sol = LIGNES.map(juste);
    s += SIGNE.map((o, k) => K.g(PX(k), 34, pharaon(K, P, k, o))).join('');
    // Les lignes gravées dans la pierre ; la flèche mène aux lettres.
    s += LIGNES.map(([G, w, v, L], i) => { const y = Y(i), R = resout(LIGNES[i]); let x = 72, r = P.F(`M58 ${y - 58}L70 ${y - 64}H584L590 ${y - 56}V${y - 22}L612 ${y}L590 ${y + 22}V${y + 56}L580 ${y + 62}H66L56 ${y + 52}Z`, '#fdf1d6', '#ffffff', 4.4) + (nb ? '' : K.p(`M66 ${y + 54}H578`, 'none', K.o(5, '', '#dcb67c')));
      for (let k = 0; k < 4; k++) { r += K.t(x + 17, y + 3, '4', 58, { w: 800 }); x += 38; if (k < 3) { const X = x + 39, S = k === w; if (S) r += [-1, 1].map(d => [-34, -17, 0, 17, 34].map(u => K.li(X + u, y + d * 45, X + u * 1.32, y + d * 56, 5.4)).join('')).join('');
        r += K.r(X - 34, y - 39, 68, 78, '#ffffff', S ? 14 : 5, K.o(S ? 7 : 3.4)) + (G[k] ? signe(K, X, y, G[k], 21) : K.corr(signe(K, X, y, R[k], 21, K.ROUGE))); x += 80; } }
      return r + K.p(`M${x + 13} ${y - 8}h24M${x + 13} ${y + 8}h24`, 'none', K.o(6)) + K.t(x + 52, y + 3, v, 50, { w: 800, a: 'start', ls: -1 }) + SIGNE.map((_, k) => K.r(PX(k) - 37, y - 37, 74, 74, '#ffffff', 26, K.o(4)) + K.t(PX(k), y + 3, L[k], 52, { w: 800 }) + (k === sol[i] ? K.corr(K.r(PX(k) - 42, y - 42, 84, 84, 'none', 30, K.o(9, '', K.ROUGE))) : '')).join(''); }).join('');
    // Le titre : le dernier 4 est dans le soleil.
    s += (nb ? '' : K.decor(K.t(171, 126, 'LES QUATRE', 108, { F: T, a: 'start', f: '#fff6dc' }))) + K.t(166, 121, 'LES QUATRE', 108, { F: T, a: 'start', f: nb ? '#111' : c('terre') }) + K.t(SX, SY + 5, '4', 138, { F: T, f: nb ? '#111' : c('terre') });
    s += K.r(66, 62, 82, 112, L2(K), 40, K.o(5)) + K.r(76, 72, 62, 92, '#ffffff', 31, K.o(3)) + K.p('M62 180H152', 'none', K.o(7)) + K.t(107, 121, K.n, 62, { F: T });
    s += K.points(892, 78, { pas: 40, signe: (x, y, p) => K.g(x, y, ankh(K, 0, 0, p), .84) });
    // La consigne, sur un papyrus.
    s += (nb ? '' : K.p('M68 222H996V370H68Z', '#b87a3a', 'stroke="none" opacity=".4"')) + P.F('M58 212H990Q984 250 992 288T988 360H60Q66 322 56 286T58 212Z', '#fbe6b4', '#ffffff', 4.4) + K.consigne(70, 213, 910, 146, { z: 42, w: 600, lh: 1.12, v: 'center', a: 'center', ls: -1.1 });
    // Les cases : cinq blocs, dans l'ordre des lignes.
    return s + K.cases(1382, { cote: 104, jeu: 62, z: 78, F: 'dm-sans', dessin: (x, y, w, i) => P.F(`M${x - 18} ${y - 52}H${x + w + 18}L${x + w + 24} ${y + w + 12}H${x - 24}Z`, '#d98c3f', '#ffffff', 4.4) + K.t(x + w / 2, y - 24, i ? `${i + 1}e ligne` : '1re ligne', 36, { w: 700, ls: -2, f: nb ? '#111' : '#2c1a12' }) + K.r(x, y, w, w, '#ffffff', 6, K.o(4)) }) + K.pied({ z: 20, w: 600 }); },
  etapes: ['Presque partout, on combine 16 (4 × 4) et 1 (4 : 4). 4 × 4 − 4 + 4 = 16, le signe ×, O. 4 × 4 + 4 × 4 = 32, le signe +, M.', '4 × 4 − 4 : 4 = 16 − 1 = 15, le signe « : », B. 4 × 4 × 4 − 4 = 64 − 4 = 60, le signe −, R. 4 : 4 + 4 : 4 = 1 + 1 = 2, le signe « : », E.', 'Sous un soleil pareil, quatre pharaons ne veulent qu’une chose : de l’OMBRE.'] };
const L2 = (K) => K.nb ? '#ffffff' : '#ecb53d';
const ankh = (K, x, y, p) => K.p(`M${x - 5} ${y + 4}V${y + 30}H${x + 5}V${y + 4}H${x + 20}V${y - 6}H${x + 6}C${x + 18} ${y - 18} ${x + 14} ${y - 34} ${x} ${y - 34}C${x - 14} ${y - 34} ${x - 18} ${y - 18} ${x - 6} ${y - 6}H${x - 20}V${y + 4}ZM${x} ${y - 9}C${x - 12} ${y - 20} ${x - 8} ${y - 26} ${x} ${y - 26}C${x + 8} ${y - 26} ${x + 12} ${y - 20} ${x} ${y - 9}Z`, p ? (K.nb ? '#111' : '#b4472f') : '#ffffff', K.o(3, 'fill-rule="evenodd"'));
/** Un dromadaire à lunettes, couché, qui n'attend plus rien ; le sol en (0, 0). */
function dromadaire(K, P) { const E = K.encre, F = '#c98953', F2 = '#a96a3a'; return (K.nb ? '' : K.ov(-6, 2, 116, 10, '#b87a3a', 'stroke="none" opacity=".55"')) + P.F('M-92 0C-112 -34 -92 -62 -58 -66C-46 -110 -8 -112 8 -66C28 -62 40 -54 46 -40C58 -54 54 -84 60 -104C66 -124 100 -128 108 -112C116 -104 112 -90 98 -90C86 -88 84 -78 84 -60C84 -30 66 -8 40 0Z', F, '#ffffff') + P.F('M-86 0Q-88 -20 -62 -22Q-34 -22 -36 0ZM6 0Q4 -18 30 -20Q58 -20 58 0Z', F2, '#dddddd') + P.F('M-70 -62Q-28 -48 18 -62L12 -36Q-28 -24 -64 -36Z', '#b4472f', '#eeeeee') + P.D('M-60 -46Q-28 -36 8 -46', 4, '#ecb53d', '#777') + P.F('M62 -116l-6 -14l14 6Z', F) + K.p('M74 -114h13v10h-13ZM92 -113h12v10h-12ZM87 -110h5', '#111111', K.o(3)) + P.D('M92 -92q8 3 14 -2', 3, E) + P.F('M96 -91q2 14 10 10q2 -6 -1 -12Z', '#e8788d', '#ddd', 2.6) + P.D('M-94 -36q-12 6 -10 22', 5, E); }
/** Un pharaon-pilier : la coiffe à rayures, la barbe, le signe sur la poitrine, et la gaine où se posent les lettres. Il descend jusqu'au sable. */
function pharaon(K, P, k, o) { const nb = K.nb, E = K.encre, L = '#1c4f8c', O = '#ecb53d', F = '#c98953';
  let s = P.F('M-45 520H45V1248Q45 1272 30 1276H-30Q-45 1272 -45 1248Z', O, '#eeeeee', 4.4) + K.suite(6, i => P.F(`M-45 ${i ? 522 + i * 141 : 520}H45V${545 + i * 141}H-45Z`, i % 2 ? '#b4472f' : L, '#c4c4c4', 3.4)).join('');
  // La coiffe et ses pans.
  s += P.F('M-46 520V430C-46 384 -34 344 0 344C34 344 46 384 46 430V520Z', L, '#ffffff', 4.4) + K.suite(6, i => P.D(`M-45 ${418 + i * 19}L-28 ${412 + i * 19}M45 ${418 + i * 19}L28 ${412 + i * 19}`, 7, O, '#999')).join('') + P.D('M-30 380Q0 356 30 380M-20 362Q0 348 20 362', 6, O, '#999');
  // Le visage.
  s += P.F('M-28 398Q0 378 28 398V424C28 452 14 470 0 470C-14 470 -28 452 -28 424Z', F, '#ffffff', 3.8) + P.F('M-30 400Q0 380 30 400L29 388Q0 366 -29 388Z', O, '#ffffff', 3.4) + P.F('M-5 376V360Q-9 344 0 338Q9 344 5 360V376Z', O, '#ffffff', 3) + P.F('M-7 468H7L5 496Q0 502 -5 496Z', L, '#888888', 3.2);
  s += [-12, 12].map(x => k === 2 ? K.p(`M${x - 8} 420q8 6 16 0`, 'none', K.o(3.6)) : P.F(`M${x - 9} 420Q${x} 409 ${x + 9} 420Q${x} 428 ${x - 9} 420Z`, '#ffffff', '#ffffff', 3) + K.ro(x + [2, -2, 0, 0][k], 419, 3.8, E, RIEN)).join('') + P.D('M-22 409Q-12 401 -3 408M22 409Q12 401 3 408M-21 420L-27 424M21 420L27 424', 3.2, E) + (k === 1 ? K.p('M-20 413h16v13h-16ZM4 413h16v13h-16ZM-4 418h8', '#111111', K.o(3)) : '') + [P.D('M-8 448H8', 3.6, E), P.D('M-9 446Q0 453 9 446', 3.6, E), P.F('M-6 444Q0 440 6 444Q6 456 0 456Q-6 456 -6 444Z', '#7c2a1c', '#888', 3), P.D('M-9 450Q0 443 9 450', 3.6, E)][k];
  if (k === 0 || k === 3) s += P.F(k ? 'M34 404q-7 11 0 16q7 -5 0 -16Z' : 'M-36 414q-7 11 0 16q7 -5 0 -16Z', '#d7f3f5', '#ffffff', 2.6);
  // Le signe, sur le pectoral.
  return s + K.ro(0, 520, 34, '#ffffff', K.o(5)) + signe(K, 0, 520, o, 18); }

// LA PART QUI RESTE — cinq tartes coupées en parts égales ; des blaireaux en ont mangé un quart, puis un tiers… On raye les parts mangées, et la fraction qui reste a sa lettre sur une fleur de la nappe.
// Les pièges : répondre la fraction MANGÉE (sept douzièmes, sept huitièmes, deux tiers, trois quarts ont leur fleur) ; ajouter hauts et bas (un moins deux septièmes « fait » cinq septièmes). La consigne dit « de la tarte entière » : jamais une fraction du reste.
// Unicité : verifier() calcule 1 moins la somme, exige que chaque fraction mangée tombe sur un nombre entier de parts, relit le compte des parts, et veut une seule fleur par reste.
import { FR, frac } from '../maths.mjs';
import { RIEN, aplats, cherche, moins, pareil, plus, suite } from '../outils-5-05.mjs';
// Une tarte : [ses parts, les fractions mangées, sa garniture].
const TARTES = [[12, [[1, 4], [1, 3]], 'cerise'], [8, [[1, 2], [3, 8]], 'mure'], [6, [[1, 2], [1, 6]], 'abricot'], [10, [[2, 5], [3, 10]], 'mure'], [12, [[1, 3], [1, 4], [1, 6]], 'cerise']];
const FLEURS = [[[5, 7], 'T'], [[1, 8], 'U'], [[7, 12], 'R'], [[1, 3], 'E'], [[3, 4], 'O'], [[2, 3], 'S'], [[5, 12], 'G'], [[1, 4], 'E'], [[7, 8], 'A'], [[3, 10], 'P']];
const reste = ([n, L]) => { for (const [a, b] of L) if ((a * n) % b) throw new Error(`${a} sur ${b} de ${n} parts : pas un nombre entier`); const r = moins([1, 1], plus(...L)), parts = n - L.reduce((s, [a, b]) => s + a * n / b, 0); if (!pareil(r, [parts, n]) || parts < 1) throw new Error('le compte des parts est faux'); return r; };
export default { nom: 'La part qui reste', reponse: 'GUEPE', dur: 2, maths: ['ajouter des fractions', 'compléter à 1'], mecanisme: 'des tartes entamées', monde: 'un pique-nique de blaireaux gourmets sur une nappe à fleurs', source: '5e, chapitre 5',
  police: 'nunito', polices: ['lobster'], C: { encre: '#2b1a24', nappe: '#cf2f45', creme: '#fff7e8', herbe: '#8fbf5a', herbe2: '#5f9440', croute: '#e9a54b', croute2: '#c67c2b', garni: '#ffe9b8', cerise: '#c4193c', mure: '#5a3b8c', abricot: '#f28a2a', poil: '#4d4752', corr: '#1b57b8' },
  NB: { nappe: '#ffffff', creme: '#ffffff', herbe: '#ffffff', herbe2: '#dddddd', croute: '#e6e6e6', croute2: '#bbbbbb', garni: '#ffffff', cerise: '#bbbbbb', mure: '#888888', abricot: '#dddddd', poil: '#666666' },
  consigne: 'Chaque blaireau a mangé la fraction de la tarte entière écrite à côté de lui. Raye ces parts. Quelle fraction reste-t-il ? Écris sa lettre.',
  pouce: 'Un quart de 12 parts, cela fait combien de parts ? Et un tiers de 12 parts ?',
  verifier: () => TARTES.map(t => cherche(FLEURS, reste(t))).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, LO = 'lobster', { F, R: O, V, Q, T, L, D } = aplats(K, { trait: 3.6 }), q = K.alea(46);
    let s = K.fond(nb ? '#fff' : '#9fcb63');
    // ── L'herbe, tondue par bandes, et ses brins. ──
    s += D(suite(8, i => K.p(`M${-60 + i * 160} -40h80L${120 + i * 160} 1640h-80Z`, '#8dbd54', RIEN)).join('')) + suite(26, () => { const x = q(-10, 1050), y = q(20, 320); return y > 60 && x > 50 && x < 1000 ? '' : K.p(`M${K.n1(x)} ${K.n1(y)}q-2 -12 -8 -17M${K.n1(x)} ${K.n1(y)}q0 -14 2 -22M${K.n1(x)} ${K.n1(y)}q3 -11 10 -15`, 'none', K.o(3, '', nb ? '#d5d5d5' : '#6da03f')); }).join('');
    // ── La nappe : un grand drap posé de travers, sa bordure et ses petites fleurs. ──
    const nap = 'M-60 360L330 348L700 352L1110 334V1700H-60Z';
    s += D(K.g(0, 10, K.p(nap, '#5f9440', 'stroke="none" opacity=".7"'))) + K.p(nap, c('nappe'), K.o(4)) + K.p('M-60 379L330 367L700 371L1110 353', 'none', K.o(nb ? 2.4 : 6, nb ? '' : 'stroke-dasharray="2 14"', nb ? '#999' : '#fff7e8'));
    const fleurette = (x, y, k, a) => K.g(x, y, suite(5, i => { const t = i * 72 * Math.PI / 180; return K.ro(13 * Math.cos(t), 13 * Math.sin(t), 9, nb ? '#fff' : '#f0818d', nb ? K.o(2, '', '#ccc') : RIEN); }).join('') + K.ro(0, 0, 7, nb ? '#fff' : '#ffd15c', nb ? K.o(2, '', '#ccc') : RIEN), k, a);
    s += [[36, 420], [340, 380], [700, 392], [1016, 420], [362, 600], [690, 640], [24, 700], [1030, 690], [354, 850], [40, 960], [356, 962], [28, 1100], [1026, 1110], [1024, 1000], [30, 1270], [1020, 1268], [120, 1268], [930, 1272]].map(([x, y], i) => fleurette(x, y, .8 + (i % 3) * .2, i * 25)).join('');
    // ── Le titre et la consigne, sur l'herbe. ──
    const ti = (x, y, f, o) => K.t(x, y, 'La part qui reste', 92, { F: LO, a: 'start', f, q: o || '' });
    s += K.decor(ti(76, 105, nb ? '#bbb' : '#4d7d31')) + ti(70, 99, nb ? '#fff' : '#fff7e8', `stroke="${E}" stroke-width="${nb ? 7 : 10}" stroke-linejoin="round" paint-order="stroke"`);
    s += K.ro(926, 88, 46, c('croute'), K.o(4)) + suite(12, i => K.ro(926 + 46 * Math.cos(i * Math.PI / 6), 88 + 46 * Math.sin(i * Math.PI / 6), 9, c('croute'), K.o(3))).join('') + K.ro(926, 88, 40, c('garni'), K.o(3)) + K.t(926, 91, K.n, 48, { w: 900 });
    s += K.points(884, 176, { pas: 42, signe: (x, y, p) => K.p(`M${x} ${y - 14}Q${x + 2} ${y - 24} ${x + 12} ${y - 26}`, 'none', K.o(3)) + K.ro(x, y, 14, p ? (nb ? '#111' : c('cerise')) : nb ? '#fff' : c('creme'), K.o(3)) });
    s += K.consigne(70, 156, 800, 194, { z: 42, w: 800, lh: 1.12, v: 'center' });
    // ── Les tartes, leurs parts, et les blaireaux qui s'en sont régalés. ──
    const C5 = [[193, 482], [525, 482], [857, 482], [193, 806], [525, 806]], PR = 96;
    const museau = (x, y, k) => K.g(x, y, [-1, 1].map(g => K.ro(g * 21, -20, 9, '#ffffff', K.o(3.4))).join('') + K.p('M-28 -4C-28 -30 28 -30 28 -4C28 14 12 28 0 30C-12 28 -28 14 -28 -4Z', '#ffffff', K.o(3.4)) + [-1, 1].map(g => K.p(`M${g * 8} -23Q${g * 24} -22 ${g * 26} -4Q${g * 22} 10 ${g * 12} 14Q${g * 6} -4 ${g * 8} -23Z`, c('poil'), K.o(2.4)) + K.ro(g * 14, -3, 3.4, '#ffffff', RIEN)).join('') + K.ov(0, 24, 7, 5, E, RIEN), k);
    s += TARTES.map(([n, L3, g], i) => { const [x, y] = C5[i], r = reste([n, L3]), mange = n - r[0] * n / r[1];
      let t = D(K.ov(6, 12, 124, 120, '#8d1c30', 'stroke="none" opacity=".6"')) + K.ro(0, 0, 122, '#ffffff', K.o(4)) + K.ro(0, 0, 112, 'none', K.o(2.4, '', nb ? '#aaa' : '#7fa8d8'));
      t += suite(24, j => K.ro((PR + 2) * Math.cos(j * Math.PI / 12), (PR + 2) * Math.sin(j * Math.PI / 12), 12, c('croute'), K.o(3.2))).join('') + K.ro(0, 0, PR, c('garni'), K.o(3.6));
      t += suite(n, j => { const a = (j + .5) * 2 * Math.PI / n - Math.PI / 2, X = 76 * Math.cos(a), Y = 76 * Math.sin(a); return K.ro(X, Y, 10, c(g), K.o(2.6)) + D(K.ro(X - 3, Y - 3, 3, '#ffffff', 'stroke="none" opacity=".7"')); }).join('');
      t += K.corr(K.p(`M0 0${suite(mange * 4 + 1, j => { const a = j * 2 * Math.PI / n / 4 - Math.PI / 2; return `L${K.n1(PR * Math.cos(a))} ${K.n1(PR * Math.sin(a))}`; }).join('')}Z`, K.hachures('mange', K.ROUGE, { pas: 13, e: 5 }), 'stroke="none" opacity=".75"'));
      t += suite(n, j => { const a = j * 2 * Math.PI / n - Math.PI / 2; return K.li(0, 0, PR * Math.cos(a), PR * Math.sin(a), 4.4); }).join('');
      // L'étiquette : un museau, sa fraction ; et le numéro de la tarte.
      const w = L3.length * 118 + 10; t += K.r(-w / 2, 104, w, 100, c('creme'), 18, K.o(3.8)) + L3.map(([a, b], j) => { const X = (j - (L3.length - 1) / 2) * 118; return museau(X - 34, 155, .8) + frac(K, X + 29, 154, a, b, 38, { w: 900 }); }).join('');
      t += K.ro(-98, -92, 29, nb ? '#111' : E, K.o(3, '', '#ffffff')) + K.t(-98, -90, i + 1, 40, { w: 900, f: '#ffffff' });
      return K.g(x, y, t); }).join('');
    // ── Le plus gourmand des blaireaux. ──
    s += K.g(862, 1010, blaireau(K), .97);
    // ── Les dix fleurs brodées : une fraction au cœur, une lettre sur la feuille. ──
    s += FLEURS.map(([[a, b], l], i) => { const x = 142 + (i % 5) * 184, y = 1086 + (i / 5 | 0) * 139, bon = TARTES.some(t => pareil(reste(t), [a, b])); let t = suite(9, j => { const k = j * 40 * Math.PI / 180; return K.ro(47 * Math.cos(k), 47 * Math.sin(k), 19, nb ? '#fff' : i % 2 ? '#ffd15c' : '#ffffff', K.o(3)); }).join('') + K.ro(0, 0, 49, c('creme'), K.o(3.4)) + frac(K, 0, 0, a, b, 37, { w: 900 });
      return K.g(x - 14, y, t) + K.p(`M${x + 24} ${y + 44}C${x + 24} ${y + 2} ${x + 58} ${y - 14} ${x + 86} ${y - 12}C${x + 90} ${y + 24} ${x + 72} ${y + 52} ${x + 24} ${y + 44}Z`, nb ? '#fff' : '#b9dc8a', K.o(3.6)) + K.t(x + 57, y + 20, l, 44, { w: 900 }) + (bon ? K.corr(K.ro(x + 57, y + 18, 38, 'none', K.o(8, '', K.ROUGE))) : ''); }).join('');
    s += D(Q(-40, 1500, 1130, 140, '#fff7e8', 0, '#fff', 4));
    s += nb ? '' : K.grain(.1, '#2b1a24');
    // Les cases : cinq serviettes blanches.
    return s + K.cases(1352, { cote: 112, jeu: 66, z: 88, dessin: (x, y, k, i) => K.p(`M${x - 15} ${y - 15}h${k + 30}v${k + 30}h${-k - 30}Z`, nb ? '#fff' : '#7fa8d8', K.o(4)) + D(K.p(`M${x - 8} ${y - 8}h${k + 16}v${k + 16}h${-k - 16}Z`, 'none', K.o(3, 'stroke-dasharray="6 7"', '#ffffff'))) + K.r(x, y, k, k, '#fff', 3, K.o(4)) + K.ro(x + k / 2, y - 24, 29, nb ? '#111' : E, K.o(3, '', '#ffffff')) + K.t(x + k / 2, y - 22, i + 1, 40, { w: 900, f: '#ffffff' }) }) + K.pied({ z: 20, w: 800 }); },
  etapes: [`Tarte 1 : ${FR(1, 4)} de 12 parts, c’est 3 parts ; ${FR(1, 3)}, c’est 4. Il en reste 5 sur 12, soit ${FR(5, 12)}.`, `2 : ${FR(4, 8)} + ${FR(3, 8)} = ${FR(7, 8)}, reste ${FR(1, 8)}. 3 : ${FR(3, 6)} + ${FR(1, 6)} = ${FR(4, 6)}, reste ${FR(2, 6)} = ${FR(1, 3)}.`, `4 : ${FR(4, 10)} + ${FR(3, 10)} = ${FR(7, 10)}, reste ${FR(3, 10)}. 5 : 4 + 3 + 2 = 9 parts sur 12, reste ${FR(3, 12)} = ${FR(1, 4)}.`, 'Et qui vient finir la confiture ? La GUÊPE.'] };
/** Un blaireau attablé, de face, sa serviette au cou ; le bas en (0, 0), haut de 330. */
function blaireau(K) { const nb = K.nb, E = K.encre, o = (e = 4) => K.o(e), f = (h, g = '#ffffff') => nb ? g : h, G = f('#4d4752', '#8a8a8a'), G2 = f('#8d8794', '#d0d0d0'), rien = 'stroke="none"', bras = (d) => K.p(d, 'none', o(40)) + K.p(d, 'none', K.o(32, '', G));
  let s = (nb ? '' : K.ov(6, 2, 128, 18, '#8d1c30', 'stroke="none" opacity=".6"')) + K.p('M-112 0C-130 -90 -88 -176 0 -176C88 -176 130 -90 112 0Z', G2, o()) + K.p('M-62 0C-72 -70 -44 -130 0 -130C44 -130 72 -70 62 0Z', '#ffffff', o(3));
  // Le couteau et la fourchette, bien droits.
  s += K.p('M-122 -46V-176', 'none', o(13)) + K.p('M-122 -46V-176', 'none', K.o(6, '', f('#dfe5ea'))) + K.p('M-136 -224V-190Q-136 -174 -122 -174Q-108 -174 -108 -190V-224M-122 -222V-180', 'none', o(5)) + K.p('M122 -46V-150', 'none', o(13)) + K.p('M122 -46V-150', 'none', K.o(6, '', f('#dfe5ea'))) + K.p('M115 -150V-222Q136 -206 133 -150Z', f('#eef2f5'), o());
  s += bras('M-82 -120Q-132 -104 -122 -74') + bras('M82 -120Q132 -104 122 -74') + [-1, 1].map(g => K.ro(g * 122, -78, 20, G, o()) + K.p(`M${g * 122 - 10} -88v9M${g * 122} -92v10M${g * 122 + 10} -88v9`, 'none', o(3))).join('');
  // La serviette.
  s += K.p('M-58 -156Q0 -128 58 -156L46 -66Q24 -78 0 -58Q-24 -78 -46 -66Z', f('#fff7e8'), o()) + (nb ? '' : K.dans('serv', '<path d="M-58 -156Q0 -128 58 -156L46 -66Q24 -78 0 -58Q-24 -78 -46 -66Z"/>', K.suite(5, i => K.r(-60 + i * 27, -170, 12, 120, '#cf2f45', 0, 'stroke="none" opacity=".75"')).join(''))) + K.p('M-58 -156Q0 -128 58 -156L46 -66Q24 -78 0 -58Q-24 -78 -46 -66Z', 'none', o());
  // La tête : blanche, deux longues raies sombres sur les yeux.
  s += [-1, 1].map(g => K.ro(g * 66, -278, 24, G, o()) + K.ro(g * 66, -278, 12, '#ffffff', o(3))).join('') + K.p('M-86 -226C-86 -300 -44 -318 0 -318C44 -318 86 -300 86 -226C86 -190 44 -142 0 -138C-44 -142 -86 -190 -86 -226Z', '#ffffff', o());
  s += [-1, 1].map(g => K.p(`M${g * 22} -314Q${g * 74} -302 ${g * 80} -236Q${g * 70} -196 ${g * 38} -170Q${g * 20} -216 ${g * 22} -314Z`, G, o(3.4)) + K.p(`M${g * 50 - 15} -232q15 -18 30 0`, 'none', K.o(6, '', '#ffffff'))).join('');
  s += K.p('M-22 -164Q0 -180 22 -164Q18 -144 0 -142Q-18 -144 -22 -164Z', E, o(2)) + (nb ? '' : K.ov(-6, -163, 7, 4, '#ffffff', 'stroke="none" opacity=".7"')) + K.p('M-26 -138Q-12 -122 0 -136Q12 -122 26 -138', 'none', o(4)) + K.p('M4 -128Q12 -112 22 -127', f('#e86a78', '#ddd'), o(3));
  // Des miettes sur les joues.
  return s + [[-34, -146], [36, -150], [-20, -96], [14, -104]].map(([x, y]) => K.p(`M${x} ${y}l6 -3l4 5l-6 5z`, f('#e9a54b'), o(2.2))).join(''); }

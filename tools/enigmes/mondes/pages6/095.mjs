// LA RECETTE DU CROCODILE — un restaurant au bord du Nil. La recette est écrite pour 4 ; le marmiton l'a recopiée pour 6, puis pour 10. Il y a une colonne vide, « pour 2 » : c'est le pont entre 4, 6 et 10. On barre les quantités fausses, et les lettres des bonnes se lisent ligne par ligne.
// Les erreurs sont celles des élèves : + 2 (il y a 2 convives de plus), + 6, ou le double (« 10, c'est à peu près le double de 4 »). Une ligne peut avoir une bonne quantité, deux, ou aucune.
// Unicité : verifier() recalcule les douze quantités depuis la colonne « pour 4 ». Lire les lettres fausses donne ACERTO, qui n'est pas un mot.
import { crayon, donne, exige, lire, n1, pareil, pastille, RIEN, signes, suite, titre } from '../outils-6-10.mjs';
// ingrédient, unité, dessin, pour 4, [pour 6, lettre], [pour 10, lettre]
const LIGNES = [['dattes', '', 'dattes', '12', ['18', 'S'], ['24', 'A']], ['œufs', '', 'oeuf', '8', ['10', 'C'], ['20', 'P']], ['farine', '(g)', 'farine', '400', ['600', 'H'], ['1 000', 'I']], ['lait', '(dL)', 'lait', '6', ['8', 'E'], ['12', 'R']], ['citrons', '', 'citron', '2', ['4', 'T'], ['5', 'N']], ['figues', '', 'figue', '10', ['15', 'X'], ['16', 'O']]];
const bon = (l, j) => pareil(l[4 + j][0], donne(['4', l[3]], ['6', '10'][j]));
const X = [66, 330, 452, 574, 780, 984], Y = (i) => 560 + i * 112;
export default { nom: 'La recette du crocodile', reponse: 'SPHINX', dur: 2, maths: ['proportionnalité : passer par la moitié ou par 1'], mecanisme: 'barrer les erreurs du marmiton', monde: 'un restaurant au bord du Nil, un crocodile en toque, des palmiers et une voile au couchant', source: '6e, chapitre 10',
  police: 'nunito', polices: ['macondo-swash-caps'], C: { encre: '#2a1a1f', ciel: '#ffb765', ciel2: '#ff8a5c', nil: '#1f8d8f', nil2: '#36aca6', papyrus: '#fbe9bd', papyrus2: '#eccf8e', croco: '#5fa04e', rouge: '#c93f34', corr: '#1257b8' },
  NB: { ciel: '#ffffff', ciel2: '#ffffff', nil: '#ffffff', nil2: '#eeeeee', papyrus: '#ffffff', papyrus2: '#eeeeee', croco: '#ffffff', rouge: '#ffffff' },
  consigne: 'Seule la recette pour 4 est sûre. Complète pour 2, puis barre les erreurs pour 6 et 10. Écris les lettres qui restent, ligne par ligne.', pouce: 'Pour 4, il faut 12 dattes. Et pour 2 ? Combien de fois 2 dans 6 ? Dans 10 ?',
  verifier: () => { const L = LIGNES.flatMap(l => [0, 1].map(j => [bon(l, j), l[4 + j][1]])); exige(L.filter(x => x[0]).length === 6, 'six bonnes quantités'); exige(L.filter(x => !x[0]).map(x => x[1]).join('') === 'ACERTO', 'les lettres fausses'); return L.filter(x => x[0]).map(x => x[1]).join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { A, F, Fr, Fv, Fq, T, D, C } = crayon(K, 4), T1 = 'macondo-swash-caps';
    // ── Le couchant, les palmiers, une felouque, le Nil. ──
    let s = K.fond(nb ? '#fff' : K.degrade('soir', [[0, '#ff7f5c'], [.22, '#ffb765'], [.36, '#ffe09a']])) + C(K.ro(640, 330, 120, '#fff0bd', 'stroke="none" opacity=".85"'));
    s += K.g(604, 466, palmier(K, 300)) + K.g(1044, 466, palmier(K, 396)) + K.g(706, 464, F('M4 -150C44 -110 46 -60 34 -20H4Z', '#fff6dc') + D('M4 -154V-16', 5) + F('M-44 -16H50L36 8H-30Z', '#8f2c26', '#dddddd'), .44);
    s += F('M-40 462H1090V1700H-40Z', c('nil')) + C(suite(26, i => { const q = K.alea(i + 5), x = q() * 1000, y = 480 + q() * 1000; return D(`M${n1(x)} ${n1(y)}q14 -9 28 0t28 0`, 4, '#4dbdb3'); }).join(''));
    // ── Le chef. ──
    s += titre(K, 64, 106, 'La recette', 94, { F: T1, a: 'start', f: '#fff6dc', bord: '#8f2c26', be: 14, ombre: '#8f2c26', dx: 4, dy: 7 }) + titre(K, 64, 190, 'du crocodile', 88, { F: T1, a: 'start', f: '#fff6dc', bord: '#8f2c26', be: 14, ombre: '#8f2c26', dx: 4, dy: 7 });
    s += Fq(52, 238, 606, 240, c('papyrus'), 12) + K.consigne(74, 236, 566, 244, { z: 42, w: 700, lh: 1.09, v: 'center' }) + K.g(856, 500, chef(K));
    // ── Le papyrus : le tableau. ──
    const yT = 494, yB = Y(6);
    s += C(K.p(`M38 ${yT + 8}H1012V${yB + 30}H38Z`, '#0c5558', 'stroke="none" opacity=".45"')) + F(`M44 ${yT - 6}C60 ${yT + 4} 990 ${yT - 14} 1006 ${yT - 4}V${yB + 10}C980 ${yB + 20} 70 ${yB} 44 ${yB + 12}Z`, c('papyrus')) + C(suite(14, i => K.p(`M50 ${yT + 20 + i * 54}H1000`, 'none', K.o(2.4, 'opacity=".5"', '#e6c987'))).join(''));
    s += [['pour 4', 1], ['pour 2', 2], ['pour 6', 3], ['pour 10', 4]].map(([t, j]) => K.t((X[j] + X[j + 1]) / 2, yT + 34, t, 36, { w: 800 })).join('');
    s += LIGNES.map(([n, u, d, q, a, b], i) => { const y = Y(i), m = y + 56, U = ''; let r = D(`M62 ${y}H988`, 3.4, '#a97f3f', '#777777') + K.g(104, m, ingredient(K, d)) + K.t(144, m + 2, n + (u ? '\u00a0' + u : ''), 38, { w: 700, a: 'start' }) + K.t((X[1] + X[2]) / 2, m + 2, q + U, 42, { w: 700 });
      r += K.r(X[2] + 8, y + 14, X[3] - X[2] - 16, 84, '#ffffff', 10, K.o(3, 'stroke-dasharray="7 8"')) + K.corr(K.t((X[2] + X[3]) / 2, m + 2, donne(['4', q], '2') + U, 40, { w: 800, f: K.ROUGE }));
      return r + [a, b].map(([v, l], j) => { const x = X[3 + j], ok = bon(LIGNES[i], j); return K.r(x + 6, y + 12, 192, 88, '#ffffff', 14, K.o(3.6)) + K.t(x + 72, m + 2, v + U, v.length > 4 ? 40 : 42, { w: 700 }) + pastille(K, x + 164, m, l, 28, { fond: nb ? '#fff' : '#ffd77a', z: 40, w: 800, e: 3.4 }) + K.corr(ok ? K.ro(x + 164, m, 32, 'none', K.o(7, '', K.ROUGE)) : D(`M${x + 14} ${y + 90}L${x + 190} ${y + 22}`, 7, K.ROUGE, '#555')); }).join(''); }).join('');
    s += K.r(X[1] - 2, yT + 6, X[2] - X[1] + 2, yB - yT - 8, 'none', 12, K.o(5, '', nb ? '#111' : c('rouge')));
    // ── La berge, les cases. ──
    s += F('M-40 1290C200 1262 420 1284 560 1278S900 1256 1090 1286V1700H-40Z', '#e2a45c', '#ffffff') + C(suite(40, i => { const q = K.alea(i + 77); return K.ov(q() * 1050, 1310 + q() * 220, 2 + q() * 5, 2, '#c9853f', RIEN); }).join(''));
    s += pastille(K, 108, 1398, K.n, 42, { fond: nb ? '#fff' : '#ffd77a', z: 46 }) + signes(K, 946, 1346, 52, p => K.p('M-15 22V6C-27 5 -28 -14 -14 -14C-12 -27 12 -27 14 -14C28 -14 27 5 15 6V22ZM-15 13H15', p ? (nb ? '#555' : '#c93f34') : '#ffffff', K.o(3.6)), 1);
    return s + K.cases(1346, { cote: 104, jeu: 18, x: 530, z: 80, dessin: (x, y, k) => K.r(x, y, k, k, '#fff', 12, K.o(5)) }) + K.pied({ z: 21, w: 600 }); },
  etapes: ['Pour 2, je prends la moitié de « pour 4 ». Pour 6, je le compte 3 fois ; pour 10, 5 fois.', 'Dattes : 6 pour 2, donc 18 pour 6 (S), et 30 pour 10, pas 24. Œufs : 4, donc 12, pas 10, et 20 (P). Farine : 200 g, donc 600 g (H) et 1 000 g (I).', 'Lait : 3 dL, donc 9 et 15 ; le 8 et le 12 de la page sont faux. Citrons : 1, donc 3, pas 4, et 5 (N). Figues : 5, donc 15 (X), et 25, pas 16.', 'À table arrive le SPHINX.'] };
/** Les six ingrédients, dans une boîte de 74. */
function ingredient(K, q) { const { F, Fr, Fv, D, C } = crayon(K, 3.6);
  // Trois dattes sur leur tige, et une feuille : on les reconnaît à leurs plis.
  return { dattes: () => D('M2 -36C-4 -24 -16 -16 -21 -8M2 -36C3 -22 1 -14 0 -2M2 -36C10 -24 20 -18 23 -8', 4, '#7d9a3c', '#111') + F('M2 -36C12 -44 26 -42 34 -32C22 -28 10 -28 2 -36Z', '#8fbf4d', '#dddddd', 3) + [[-22, 8, 14, '#9a5530'], [23, 8, -14, '#9a5530'], [0, 18, 0, '#b56a3c']].map(([x, y, a, f]) => K.g(x, y, F('M0 -18C10 -18 12 -8 11 2C10 14 6 19 0 19S-10 14 -11 2C-12 -8 -10 -18 0 -18Z', f) + D('M-4 -8Q-1 0 -4 9M4 -8Q7 1 3 10', 2.4, '#e0a878', '#888888'), 1, a)).join(''),
    oeuf: () => F('M0 -34C18 -34 28 -4 28 10C28 26 14 34 0 34S-28 26 -28 10C-28 -4 -18 -34 0 -34Z', '#fff7e4') + C(D('M14 -14Q20 0 18 12', 4, '#e8d3a8')),
    farine: () => F('M-26 -26C-34 0 -34 22 -28 34H28C34 22 34 0 26 -26Z', '#f4e2bf') + F('M-22 -26C-34 -40 -14 -34 0 -36S34 -40 22 -26Z', '#e2c48e', '#dddddd') + D('M0 24V-8M0 6L-11 -2M0 6L11 -2M0 18L-11 10M0 18L11 10', 3.4),
    lait: () => F('M-20 -14V28Q-20 34 -14 34H14Q20 34 20 28V-14L11 -26H-11Z', '#ffffff') + F('M-12 -38H12V-26H-12Z', '#36aca6', '#dddddd') + C(K.p('M-18 2H18V32H-18Z', '#e3f3f7', RIEN)) + D('M-20 2H20', 3.4),
    citron: () => K.g(0, 0, F('M-36 0C-30 -6 -28 -24 0 -24S30 -6 36 0C30 6 28 24 0 24S-30 6 -36 0Z', '#ffd94a') + D('M-14 -12Q-4 -16 6 -14', 3.4, '#fff6b8', '#999'), 1, -18),
    figue: () => F('M0 -34C6 -20 28 -10 28 10C28 28 14 34 0 34S-28 28 -28 10C-28 -10 -6 -20 0 -34Z', '#7a4a86') + D('M-10 -4Q-16 10 -10 24M10 -4Q16 10 10 24M0 -14V26', 3, '#a878b4', '#999') }[q](); }
/** Le chef : un crocodile de face trois quarts, toque, gueule ouverte sur le côté, cuillère de bois. */
function chef(K) { const nb = K.nb, E = K.encre, { F, Fr, Fv, D, T, C } = crayon(K, 4), G = '#6cb157', G2 = '#4f8f42', V = '#e9efb4';
  let s = F('M-92 20C-100 -70 -70 -130 0 -130S100 -70 92 20Z', '#ffffff') + D('M-22 -92V20M22 -92V20', 3) + Fr(-6, -60, 5, '#c93f34', '#111', 3) + Fr(-6, -28, 5, '#c93f34', '#111', 3) + F('M-46 -118Q0 -86 46 -118L30 -140H-30Z', '#c93f34', '#dddddd');
  // Le bras et la cuillère.
  s += D('M118 -30L150 -196', 18) + D('M118 -30L150 -196', 10, '#c98a4c', '#ffffff') + Fv(154, -218, 22, 32, '#c98a4c') + F('M70 -96C104 -90 134 -70 138 -44C136 -24 108 -20 96 -32C88 -50 78 -58 64 -62Z', '#ffffff') + F('M108 -60C122 -72 146 -66 146 -48S122 -26 110 -36Z', G);
  // La tête : le long museau vers la gauche, les yeux sur leurs bosses.
  s += F('M-60 -150C-110 -146 -170 -150 -206 -168C-214 -152 -204 -134 -184 -130C-140 -120 -70 -110 -16 -122C30 -126 58 -140 64 -168Z', V, '#ffffff') + suite(7, i => K.p(`M${-190 + i * 22} ${-160 + i * 2}l8 -14l8 14Z`, '#ffffff', K.o(3))).join('');
  s += F('M60 -128C84 -160 76 -224 32 -240C0 -250 -40 -246 -64 -222C-104 -218 -166 -214 -204 -202C-228 -194 -226 -166 -204 -162C-150 -156 -90 -166 -46 -160C-20 -156 0 -146 14 -132C28 -120 48 -118 60 -128Z', G) + suite(6, i => K.p(`M${-186 + i * 24} ${n1(-162 + [0, 1, 0, -1, -2, -2][i])}l7 13l7 -13Z`, '#ffffff', K.o(3))).join('');
  s += D('M-204 -162C-150 -156 -90 -166 -46 -160C-20 -156 0 -146 14 -132', 4) + K.ov(-198, -190, 6, 4, E, RIEN) + C(K.ov(-20, -186, 6, 5, G2, RIEN) + K.ov(10, -176, 7, 5, G2, RIEN) + K.ov(-90, -192, 6, 4, G2, RIEN) + K.ov(30, -200, 6, 5, G2, RIEN));
  s += [[-46, -238], [4, -246]].map(([x, y]) => Fr(x, y, 25, G) + K.ro(x - 3, y - 1, 16, '#ffffff', K.o(3)) + K.ro(x - 7, y, 7, E, RIEN) + K.ro(x - 9, y - 3, 2.4, '#fff', RIEN)).join('');
  // La toque.
  s += K.g(22, -262, F('M-40 0C-44 -26 -76 -30 -72 -62C-68 -88 -40 -88 -32 -80C-28 -106 28 -108 34 -82C52 -92 76 -76 70 -52C66 -32 46 -26 44 2Q0 14 -40 0Z', '#ffffff') + D('M-38 -10Q2 4 44 -8M-14 -22V-46M16 -24V-48', 3), .95, 12);
  return s; }
/** Un palmier de h de haut, le pied en (0, 0). */
function palmier(K, h) { const { F, D } = crayon(K, 3.6); return F(`M-9 0C-2 ${-h * .4} -10 ${-h * .7} -5 ${-h}H7C4 ${-h * .7} 12 ${-h * .4} 11 0Z`, '#a5683a') + [[-1, .9], [1, .9], [-1, .35], [1, .35], [-1, 1.5], [1, 1.5]].map(([g, k]) => F(`M0 ${-h}C${g * 26} ${n1(-h - 44 * k)} ${g * 66} ${n1(-h - 40 * k)} ${g * 86} ${n1(-h + 34 - 44 * k)}C${g * 58} ${n1(-h + 6 - 30 * k)} ${g * 30} ${n1(-h + 14 - 20 * k)} 0 ${-h}Z`, k > 1 ? '#4f8f42' : '#5fa04e')).join(''); }

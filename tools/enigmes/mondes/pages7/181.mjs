// AGENT DOUBLE, HABIT TRIPLE — une même dépendance a trois tenues : la formule (le chapeau), le tableau (la veste), le graphique (la valise). On réunit trois tenues ; une veste et une valise sont de trop.
// Le piège : les quatre tableaux et les quatre graphiques passent TOUS par x = 2, y = 6. Une seule colonne, un seul point ne suffisent pas. Unicité : verifier() lit chaque formule du dessin, la calcule sur chaque colonne et sur chaque point.
// Essayé : toute veste et toute valise à la place d'une autre (4 096 suites) ; aucune n'est un mot.
import { brisee, crayon, exige, formule, m, mh, pastille, repere, RIEN, seul, signes, suite, titre } from '../outils-7-19.mjs';
const FORMULES = ['3x', 'x + 4', '8 − x'], X = [0, 2, 4];
const TABLEAUX = [[[4, 6, 8], 'N'], [[2, 6, 10], 'I'], [[0, 6, 12], 'S'], [[8, 6, 4], 'E']], GRAPHES = [[[8, 6, 4], 'T'], [[0, 6, 12], 'O'], [[2, 6, 10], 'V'], [[4, 6, 8], 'N']];
const CX = [174, 408, 642, 876], HX = [202, 525, 848];
export default { nom: 'Agent double, habit triple', reponse: 'SONNET', dur: 1, maths: ['une grandeur en fonction d’une autre : passer de la formule au tableau et au graphique'], mecanisme: 'réunir formule, tableau et graphique', monde: 'la penderie d’un agent très secret, un kangourou en imperméable et son petit en mission', source: '4e, chapitre 19',
  police: 'jost', polices: ['abril-fatface'], C: { encre: '#15231f', mur: '#1d5a4b', mur2: '#236757', creme: '#fbf1d9', fond: '#efdcb2', bois: '#a5683a', bois2: '#7d4a27', or: '#f0b63f', rouge: '#d9432f', cuir: '#c97f45', poil: '#c98b5e', poil2: '#f3dcc0', imper: '#e3c08a', imper2: '#c69a5d', nuit: '#2b4270', gris: '#8fa3a0', corr: '#d3123f' }, NB: { mur: '#ffffff', mur2: '#ffffff', creme: '#ffffff', fond: '#ffffff', bois: '#dddddd', bois2: '#cccccc', or: '#ffffff', rouge: '#cccccc', cuir: '#dddddd', poil: '#dddddd', poil2: '#ffffff', imper: '#ffffff', imper2: '#dddddd', nuit: '#cccccc', gris: '#dddddd' },
  consigne: 'Quelle veste et quelle valise vont avec la formule de chaque chapeau ? Écris la lettre de la veste, puis celle de la valise.', pouce: 'Avec 3x, que vaut y quand x = 0 ? Et quand x = 4 ? Un seul point ne suffit pas…',
  verifier: () => { exige([...TABLEAUX, ...GRAPHES].every(([Y]) => Y[1] === 6), 'le point commun'); return FORMULES.map(f => { const F = formule(f), ok = ([Y]) => X.every((x, i) => F(x) === Y[i]); return seul(TABLEAUX, ok, 'veste pour ' + f)[1] + seul(GRAPHES, ok, 'valise pour ' + f)[1]; }).join(''); },
  feuille(K) { const c = K.c, nb = K.nb, E = K.encre, AF = 'abril-fatface', { F, Fr, Fv, Fq, Aq, D, C, O } = crayon(K, 4.4); let s = K.fond(c('mur')) + C(suite(12, i => K.r(-20 + i * 96, -30, 48, 1700, c('mur2'), 0, RIEN)).join(''));
    // ── L'agent et son petit, derrière l'armoire. ──
    s += K.g(838, 0, agent());
    s += titre(K, 70, 90, 'Agent double,', 74, { F: AF, a: 'start', f: c('or'), bord: E, be: 12, ombre: '#0d2f27' }) + titre(K, 70, 168, 'habit triple', 74, { F: AF, a: 'start', f: c('creme'), bord: E, be: 12, ombre: '#0d2f27' });
    s += K.g(584, 164, F('M-62 -34H62V34H-62Z', c('creme'), '#ffffff', 4.4) + K.t(0, 2, K.n, 46, { w: 700 })) + signes(K, 566, 88, 40, p => Fr(0, 0, 14, p ? c('or') : c('mur'), p ? '#111' : '#fff', 4));
    s += K.consigne(66, 222, 612, 222, { z: 42, w: 600, lh: 1.1, f: nb ? '#111' : c('creme') });
    // ── L'armoire : l'étagère aux chapeaux, la tringle, le bas. ──
    s += Fq(34, 456, 982, 806, c('bois'), 10, '#ffffff', 5) + Fq(20, 446, 1010, 26, c('bois2'), 8, '#cccccc', 5) + Fq(52, 472, 946, 776, c('fond'), 0, '#ffffff', 4) + Fq(52, 622, 946, 18, c('bois'), 0, '#cccccc', 4) + Fq(52, 944, 946, 14, c('bois'), 0, '#cccccc', 4) + D('M52 668H998', 13) + D('M56 668H994', 5, c('or'), '#ffffff');
    s += FORMULES.map((f, i) => K.g(HX[i], 0, chapeau(f, i + 1))).join('') + TABLEAUX.map((t, i) => K.g(CX[i], 0, veste(t, i))).join('') + GRAPHES.map((g, i) => K.g(CX[i], 0, valise(g))).join('');
    // ── Les trois tenues : deux cases chacune. ──
    const x0 = (k) => 122 + k * 306, bx = suite(6, i => x0(i >> 1) + (i % 2) * 118);
    s += FORMULES.map((f, i) => pastille(K, x0(i) - 30, 1404, i + 1, 27, { f: c('or') }) + K.g(x0(i) + 54, 1316, petiteVeste()) + K.g(x0(i) + 172, 1316, petiteValise())).join('');
    s += `<g class="cases">${bx.map((x, i) => K.r(x, 1350, 108, 108, '#ffffff', 10, K.o(5)) + K.corr(K.t(x + 54, 1406, K.P.reponse[i], 80, { w: 700, f: K.ROUGE }))).join('')}</g>`;
    return s + K.pied({ w: 500, z: 20, f: nb ? '#111' : c('creme') });
    /** Un feutre : la formule est écrite sur le ruban. */
    function chapeau(f, n) { return F('M-104 586C-110 520 -84 484 -52 484C-30 484 -20 498 0 498S30 484 52 484C84 484 110 520 104 586Z', c('nuit'), '#dddddd', 4.6) + F('M-108 526Q0 540 108 526V597H-108Z', c('creme'), '#ffffff', 4.6) + F('M-146 596C-130 584 -112 586 -100 590Q0 604 100 590C112 586 130 584 146 596C130 620 60 622 0 622S-130 620 -146 596Z', c('nuit'), '#dddddd', 4.6) + K.t(0, 563, m('y = ' + f), 42, { w: 600 }) + pastille(K, -112, 510, n, 27, { f: c('or') }); }
    /** La solution : le numéro de la tenue, sur la veste et la valise qui vont avec. */
    function tenue(Y) { const i = FORMULES.findIndex(f => X.every((x, j) => formule(f)(x) === Y[j])); return i < 0 ? '' : i + 1; }
    /** Une veste sur son cintre : le tableau est cousu dessus. */
    function veste([Y, l], i) { const f = ['imper', 'nuit', 'rouge', 'gris'][i], w = 52, x0 = -104; let g = D('M0 668V690', 5) + D('M-10 668A12 12 0 1 1 0 680', 5);
      g += F('M-38 696L-100 720Q-110 726 -110 740V932H110V740Q110 726 100 720L38 696Z', c(f), '#dddddd', 4.6) + F('M-38 696H38L0 794Z', c('creme'), '#ffffff', 4) + F('M-38 696L-70 736L-46 746L0 796ZM38 696L70 736L46 746L0 796Z', c(f), '#dddddd', 4);
      g += pastille(K, 0, 744, l, 28, { z: 42 }) + K.r(x0, 796, 208, 112, '#ffffff', 4, K.o(4)) + K.r(x0 + 2, 798, 50, 108, c('or'), 0, RIEN) + D(`M${x0} 852H${-x0}M${x0 + 52} 796V908`, 3.4) + D(`M${x0 + 104} 796V908M${x0 + 156} 796V908`, 2.6) + K.r(x0, 796, 208, 112, 'none', 4, K.o(4)) + K.t(x0 + 26, 824, m('x'), 42, { w: 600 }) + K.t(x0 + 26, 879, m('y'), 42, { w: 600 }) + X.map((x, j) => K.t(x0 + 78 + j * w, 825, x, 38, { w: 600 }) + K.t(x0 + 78 + j * w, 881, Y[j], 38, { w: 600 })).join('');
      const t = tenue(Y); return g + (t ? K.corr(K.ro(84, 756, 25, '#ffffff', K.o(5, '', K.ROUGE)) + K.t(84, 757, t, 36, { w: 700, f: K.ROUGE })) : ''); }
    /** Une valise ouverte : le graphique est dans le couvercle. */
    function valise([Y, l]) { let g = F('M-58 992V976Q-58 962 -44 962H44Q58 962 58 976V992H42V978H-42V992Z', c('bois2'), '#ffffff', 4) + Fq(-110, 988, 220, 252, c('cuir'), 16, '#dddddd', 4.6) + K.r(-104, 998, 208, 232, '#ffffff', 6, K.o(3.4));
      const R = repere(K, { x: -37, y: 1174, cx: 53, cy: 22.5, X: [0, 4, 2, 1], Y: [0, 12, 2, 2], z: 36, w: 600, q: nb ? '#b5b5b5' : '#c9b48a', qg: nb ? '#8a8a8a' : '#a88f5e', fl: 20, e: 4.4, ditY: v => v ? v : '' }), B = brisee(X.map((x, i) => [x, Y[i]]), R.p); g += R.svg + K.t(R.X1 + 19, 1144, m('x'), 36, { w: 600 }) + K.t(-14, 1018, m('y'), 36, { w: 600 });
      g += K.p(B.d, 'none', K.o(8.5, '', nb ? '#111' : c('rouge'))) + X.map((x, i) => K.ro(...R.p(x, Y[i]), 7.5, '#ffffff', K.o(4))).join('') + pastille(K, 0, 975, l, 27, { z: 41 });
      const t = tenue(Y); return g + (t ? K.corr(K.ro(84, 988, 25, '#ffffff', K.o(5, '', K.ROUGE)) + K.t(84, 989, t, 36, { w: 700, f: K.ROUGE })) : ''); }
    function petiteVeste() { return F('M-11 -26L-30 -18V24H30V-18L11 -26L0 -4Z', c('creme'), '#ffffff', 4); }
    function petiteValise() { return F('M-12 -20V-28H12V-20', 'none', 'none', 5) + Fq(-32, -20, 64, 44, c('creme'), 7, '#ffffff', 4) + D('M-18 -20V24M18 -20V24', 3.4); }
    /** Le kangourou : lunettes noires, col relevé. Dans la poche de l'imperméable, le même en petit. */
    function agent() { const P = c('poil'), P2 = c('poil2'), I = c('imper'), I2 = c('imper2'), N = '#111111';
      let g = F('M-158 460C-160 352 -128 310 -58 290H58C128 310 160 352 158 460Z', I, '#ffffff', 5) + D('M-104 460V392M104 460V392', 4);
      g += tete(0, 214, 1) + F('M-64 296L-88 246L-30 292L0 330L30 292L88 246L64 296L18 372L0 352L-18 372Z', I2, '#dddddd', 5) + D('M0 352V460', 4);
      g += K.g(74, 404, tete(0, 0, .46)) + F('M22 414H132V462H22Z', I2, '#dddddd', 4.6) + D('M22 428H132', 3);
      return g + [368, 414].map(y => Fr(-34, y, 8, c('bois2'), '#ffffff', 3.4)).join('');
      function tete(x, y, k) { let t = [-1, 1].map(q => `<g transform="rotate(${q * 26} ${q * 44} -50)">` + Fv(q * 44, -104, 24, 66, P, '#dddddd', 4.6 / k ** .4) + Fv(q * 44, -98, 11, 46, P2, '#ffffff', 3) + '</g>').join('');
        t += F('M-62 -52C-62 -84 62 -84 62 -52C62 -14 46 14 40 40C34 70 -34 70 -40 40C-46 14 -62 -14 -62 -52Z', P, '#dddddd', 4.6 / k ** .4) + F('M-33 28C-34 4 34 4 33 28C32 62 -32 62 -33 28Z', P2, '#ffffff', 3.4) + F('M-17 14Q0 6 17 14Q12 32 0 33Q-12 32 -17 14Z', N, N, 3) + D('M0 33V43M-13 47Q0 53 13 47', 4);
        t += F('M-60 -40H-6Q-8 -8 -32 -8T-60 -40ZM60 -40H6Q8 -8 32 -8T60 -40Z', N, N, 4) + D('M-8 -36Q0 -42 8 -36', 5) + C(D('M-48 -32L-38 -20M20 -32L30 -20', 4, '#ffffff'));
        t += F('M-54 -72C-58 -130 -36 -148 -24 -148C-12 -148 -8 -140 0 -140S12 -148 24 -148C36 -148 58 -130 54 -72Z', c('nuit'), '#cccccc', 4.6 / k ** .4) + F('M-55 -92Q0 -84 55 -92L56 -70H-56Z', N, N, 3) + F('M-88 -72C-60 -78 -50 -74 0 -70C50 -74 60 -78 88 -72C70 -54 40 -52 0 -52S-70 -54 -88 -72Z', c('nuit'), '#cccccc', 4.6 / k ** .4); return K.g(x, y, t, k); } } },
  etapes: ['On calcule y pour x = 0, 2 et 4. Attention : tout le monde passe par x = 2, y = 6 ; il faut un autre point. 1 : 3x donne 0, 6, 12 : veste S, valise O.', '2 : x + 4 donne 4, 6, 8 : veste N, valise N. 3 : 8 − x donne 8, 6, 4 : la droite descend, veste E, valise T. La veste I et la valise V (y = 2x + 2) restent au placard. Le mot est SONNET.'].map(mh) };

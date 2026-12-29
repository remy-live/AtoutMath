// QUI PASSE EN PREMIER ? — six convois de fourmis, trois signes par convoi, une lettre pendue sous chaque signe. On n'effectue rien : on choisit l'opération qui s'effectue en premier.
// Les pièges : le « + » avant le « − » (ligne 2), le « × » avant le « : » (ligne 4), les parenthèses d'un nombre négatif prises pour un calcul (ligne 5), les parenthèses où se cache encore une priorité (ligne 6).
// Unicité : l'expression dessinée est relue par lis() ; premiere() refuse une ligne où deux opérations pourraient commencer. Les 729 façons de se tromper ont été passées au dictionnaire : aucun autre mot, aucune suite malheureuse.
import { RIEN, boucle, casesA, crayon, doux, morceaux, operations, premiere, signe, signes } from '../outils-7-02.mjs';
const CONVOIS = [['−7 + 4 × (−2) − 5', 'IMR'], ['4 − 9 + 6 − 1', 'ETN'], ['5 − 2 × (4 − 7)', 'AGN'], ['20 : (−4) × 2 + 7', 'HCL'], ['8 − (−3) × 2 + 5', 'LIT'], ['9 − (5 + 3 × (−2))', 'OBR']];
export default { nom: 'Qui passe en premier ?', reponse: 'MENHIR', dur: 1, maths: ['priorités opératoires avec des nombres relatifs'], mecanisme: 'trois signes, un seul commence', monde: 'un rond-point vu du ciel, des fourmis routières et leur agente à quatre gants', source: '4e, chapitre 2',
  police: 'overpass', C: { encre: '#20242c', pre: '#c3dc5a', pre2: '#a9c840', route: '#6b7280', rive: '#dfe4ea', orange: '#ff9a3c', rouge: '#d9472b', brique: '#f08a4e', jaune: '#ffd23c', mandibule: '#b5562a', nuit: '#2b4a7f', creme: '#fffbe9', corr: '#c4123a' }, NB: { pre: '#ffffff', pre2: '#ffffff', route: '#e2e2e2', rive: '#ffffff', orange: '#ffffff', rouge: '#ffffff', brique: '#ffffff', nuit: '#cccccc', creme: '#ffffff', jaune: '#ffffff' },
  consigne: 'Dans chaque convoi, quelle opération s’effectue en premier ? À priorité égale, va de gauche à droite. Écris la lettre sous son signe.', pouce: 'Les parenthèses à calculer, puis × et :, puis + et −. À égalité, de gauche à droite.',
  verifier: () => CONVOIS.map(([s, l]) => { if (l.length !== operations(s).length) throw new Error('il manque une lettre : ' + s); return l[premiere(s)]; }).join(''),
  marque: (K, i) => K.ro(0, 0, 24, K.nb ? '#ffffff' : K.c('nuit'), K.o(3.6)) + K.t(0, 2, i + 1, 36, { w: 800, f: K.nb ? '#111' : '#ffffff' }),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { A, Av, F, Fr, Fv, Fq, T, D, O, C } = crayon(K, 3.6), CX = 1080, CY = 852, Y = (i) => 450 + i * 135;
    let s = K.fond(c('pre')) + C(K.suite(9, i => K.p(`M-40 ${120 + i * 190}C200 ${60 + i * 190} 420 ${190 + i * 190} 700 ${110 + i * 190}S1000 ${60 + i * 190} 1100 ${130 + i * 190}`, 'none', K.o(34, 'opacity=".35"', c('pre2')))).join(''));
    // ── Les six voies, l'anneau, l'îlot. ──
    const voies = K.suite(6, i => { const x = [1100, 835, 760, 760, 835, 1100][i]; return `M-40 ${Y(i)}H${x}V${Y(i) + 118}H-40Z`; }).join('');
    s += nb ? K.p(voies, 'none', K.o(7)) + K.ro(CX, CY, 400, 'none', K.o(7)) : K.p(voies, c('rive'), K.o(12, '', c('rive'))) + K.ro(CX, CY, 406, c('rive'), RIEN); s += K.p(voies, c('route'), RIEN) + K.ro(CX, CY, 400, c('route'), RIEN) + K.ro(CX, CY, 325, 'none', K.o(6, 'stroke-dasharray="34 30"', '#ffffff'));
    s += K.ro(CX, CY, 252, nb ? '#fff' : c('rive'), K.o(4)) + K.ro(CX, CY, 238, nb ? '#fff' : c('pre'), K.o(4));
    s += [[1030, 900], [1014, 980], [1026, 780]].map(([x, y], i) => fleur(x, y, i)).join('');
    // ── Le titre, le panneau, les cônes. ──
    s += K.t(66, 97, 'Qui passe', 86, { w: 900, a: 'start', ls: -1 }) + K.t(66, 182, 'en premier ?', 86, { w: 900, a: 'start', ls: -1 });
    s += F(doux([[800, 62], [984, 62], [892, 222]], 24), c('rouge'), '#ffffff', 5) + F(doux([[838, 86], [946, 86], [892, 180]], 12), '#ffffff', '#ffffff', 4) + K.t(892, 113, K.n, 42, { w: 900 });
    s += signes(K, 620, 78, 58, (p) => F('M-9 -26H9L20 22H-20Z', p ? c('orange') : '#ffffff', p ? '#111111' : '#ffffff', 3.4) + (p ? K.p('M-13 -8H13M-17 8H17', 'none', K.o(6, '', '#ffffff')) : '') + F('M-27 20H27V29H-27Z', p ? c('orange') : '#ffffff', p ? '#111111' : '#ffffff', 3.4));
    s += K.consigne(66, 246, 918, 190, { z: 42, w: 600, lh: 1.16 });
    s += agente();
    s += CONVOIS.map((L, i) => convoi(L, i)).join('');
    // ── Le bas : un talus, six bornes. ──
    s += A('M-40 1290C300 1272 700 1276 1090 1290V1640H-40Z', c('pre2')) + D('M-40 1290C300 1272 700 1276 1090 1290', 4);
    s += K.cases(1360, { cote: 106, jeu: 32, rx: 12, marque: 30, z: 72, fond: '#ffffff' });
    return s + K.pied({ w: 600, z: 19 });
    function fleur(x, y, i) { return K.suite(5, k => Fr(x + 9 * Math.cos(k * 1.257 + i), y + 9 * Math.sin(k * 1.257 + i), 7, '#ffffff', '#ffffff', 2.4)).join('') + Fr(x, y, 5, c('orange'), '#ffffff', 2.4); }
    /** Un convoi : chaque fourmi porte un nombre ; les signes sont les attelages, une lettre pend sous chacun. */
    function convoi([e, L], i) { const y = Y(i), P = morceaux(e), ok = premiere(e), W = (t) => Math.max(94, [...t].reduce((q, h) => q + ('()'.includes(h) ? 16 : 27), 0) + 30); let x = 136, g = K.g(78, y + 59, F('M-26 44V-22Q-26 -46 0 -46Q26 -46 26 -22V44Z', '#ffffff', '#ffffff', 4) + O('M-26 -14V-22Q-26 -46 0 -46Q26 -46 26 -22V-14Z', c('orange')) + K.p('M-26 44V-22Q-26 -46 0 -46Q26 -46 26 -22V44Z', 'none', K.o(4)) + K.t(0, 14, i + 1, 42, { w: 800 })), q = '';
      const fin = P.reduce((t, m, k) => t + (k % 2 ? 62 : W(m)), x); g += K.li(x + 20, y + 36, fin - 20, y + 36, 6);
      P.forEach((m, k) => { if (k % 2) { const X = x + 31, n = (k - 1) / 2; q += K.li(X, y + 58, X, y + 74, 4) + Fr(X, y + 35, 25, c('orange'), '#ffffff', 4) + signe(K, X, y + 35, m) + Fr(X, y + 88, 27, c('creme'), '#ffffff', 4) + K.t(X, y + 90, L[n], 38, { w: 900 }) + (n === ok ? K.corr(K.ro(X, y + 88, 27, 'none', K.o(8, '', K.ROUGE))) : ''); x += 62; } else { const w = W(m); g += K.g(x + w / 2 - 3, y + 114, fourmi(i + k)) + Fq(x, y + 8, w, 56, '#ffffff', 9, '#ffffff', 4) + K.t(x + w / 2, y + 38, m, 44, { w: 800 }); x += w; } });
      return g + q; }
    /** Une fourmi routière, qui va vers la droite, les pieds en y = 0. */
    function fourmi(k) { const R = c('brique'); return K.p('M-8 -18L-20 0M-2 -16L-6 0M4 -18L12 0M-4 -18L-12 -8L-14 0M6 -18L20 -8L22 0', 'none', K.o(3.4)) + K.p('M-4 -28L-8 -50M4 -28L10 -50', 'none', K.o(3.4)) + Fv(-22, -23, 18, 12, R, '#ffffff', 3) + Fv(2, -23, 10, 8, R, '#ffffff', 3) + Fr(22, -29, 12, R, '#ffffff', 3) + F('M10 -34Q12 -46 24 -43Q33 -41 33 -33Q40 -33 42 -29H12Z', ['#ffd23c', '#ffffff', '#8fd3f4'][k % 3], '#ffffff', 2.6) + K.ro(26, -25, 2.8, E, RIEN); }
    /** L'agente : de face, un képi, un sifflet, quatre gants blancs, et beaucoup de patience. */
    function agente() { const R = c('brique'), X = 928; let g = ''; const N = c('nuit');
      g += C(K.ov(X, 1052, 78, 14, '#7f9a2a', RIEN));
      g += T(`M${X - 20} 960C${X - 22} 1000 ${X - 24} 1020 ${X - 26} 1040M${X + 20} 960C${X + 22} 1000 ${X + 24} 1020 ${X + 26} 1040`, 12, R) + F(`M${X - 48} 1052Q${X - 46} 1030 ${X - 26} 1030Q${X - 12} 1032 ${X - 12} 1052ZM${X + 48} 1052Q${X + 46} 1030 ${X + 26} 1030Q${X + 12} 1032 ${X + 12} 1052Z`, E, '#111111', 3);
      g += Fv(X, 948, 54, 58, R) + D(`M${X - 46} 934Q${X} 956 ${X + 46} 934M${X - 50} 962Q${X} 984 ${X + 50} 962`, 3.4);
      // Les deux mains sur les hanches, puis la veste.
      g += T(`M${X - 30} 858C${X - 74} 866 ${X - 82} 900 ${X - 52} 914M${X + 30} 858C${X + 74} 866 ${X + 82} 900 ${X + 52} 914`, 12, N, '#cccccc') + Fr(X - 48, 914, 12, '#ffffff') + Fr(X + 48, 914, 12, '#ffffff');
      g += F(`M${X - 34} 818Q${X} 804 ${X + 34} 818L${X + 42} 906Q${X} 922 ${X - 42} 906Z`, N, '#cccccc') + K.p(`M${X - 34} 830L${X + 40} 894`, 'none', K.o(10, '', '#ffffff')) + Fr(X + 14, 842, 5, c('orange'), '#ffffff', 2.6);
      // Le bras au panneau levé, le bras au sifflet.
      g += T(`M${X + 26} 830C${X + 52} 818 ${X + 66} 790 ${X + 68} 752`, 12, N, '#cccccc') + K.li(X + 68, 756, X + 68, 700, 8) + Fr(X + 68, 740, 13, '#ffffff') + T(`M${X - 26} 832C${X - 62} 826 ${X - 66} 796 ${X - 40} 788`, 12, N, '#cccccc');
      // La tête.
      g += K.p(`M${X - 22} 668C${X - 40} 640 ${X - 66} 640 ${X - 74} 656M${X + 14} 662C${X + 18} 634 ${X + 34} 624 ${X + 44} 630`, 'none', K.o(5)) + Fr(X - 74, 657, 6, R) + Fr(X + 45, 631, 6, R);
      g += F(boucle([[X - 52, 726], [X - 36, 690], [X, 678], [X + 36, 690], [X + 52, 726], [X + 38, 780], [X, 804], [X - 38, 780]]), R) + K.g(0, 0, [-1, 1].map(d => K.ro(X + d * 22, 742, 17, '#ffffff', K.o(3.4)) + K.ro(X + d * 22 + 3, 745, 8, E, RIEN) + K.ro(X + d * 22 + 6, 741, 2.8, '#ffffff', RIEN)).join('')) + K.p(`M${X - 40} 718L${X - 10} 724M${X + 40} 718L${X + 10} 724`, 'none', K.o(5));
      g += F(`M${X + 12} 796C${X + 14} 812 ${X + 26} 818 ${X + 34} 808C${X + 26} 806 ${X + 24} 800 ${X + 26} 790ZM${X - 14} 796C${X - 14} 812 ${X - 26} 818 ${X - 34} 808C${X - 26} 806 ${X - 24} 800 ${X - 26} 790Z`, c('mandibule'), '#cccccc', 3.4) + Fv(X - 6, 782, 15, 10, c('jaune'), '#ffffff', 3.4) + K.p(`M${X + 8} 776H${X + 22}V785H${X + 8}`, nb ? '#fff' : c('jaune'), K.o(3.4)) + Fr(X - 24, 784, 12, '#ffffff');
      g += F(`M${X - 50} 706C${X - 52} 680 ${X - 50} 664 ${X - 42} 654Q${X} 638 ${X + 42} 654C${X + 50} 664 ${X + 52} 680 ${X + 50} 706Q${X} 690 ${X - 50} 706Z`, N, '#cccccc') + F(`M${X - 54} 712Q${X} 692 ${X + 54} 712Q${X} 732 ${X - 54} 712Z`, E, '#111111') + Fr(X, 672, 9, c('orange'), '#ffffff', 3);
      g += Fr(X + 68, 690, 32, c('rouge'), '#ffffff', 4) + Fq(X + 46, 682, 44, 15, '#ffffff', 3, '#ffffff', 3);
      return g; } },
  etapes: ['Convoi 1 : la multiplication, M. Convoi 2 : que des + et des −, donc de gauche à droite, E. Convoi 3 : la parenthèse (4 − 7), N. Convoi 4 : « : » et « × » ont la même priorité, donc la première à gauche, H.', 'Convoi 5 : (−3) n’est pas un calcul, c’est un nombre ; on commence par la multiplication, I. Convoi 6 : dans la parenthèse, la multiplication d’abord, R. Le mot : MENHIR.'] };

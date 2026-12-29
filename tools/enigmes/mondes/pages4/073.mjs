// LE SIGNE ENVOLÉ — six calculs ont perdu leur signe ; sur chaque fil, trois oiseaux en proposent un, + − ou ×, et tiennent une lettre dans leurs pattes. Un seul rend le calcul juste : sa lettre entre au nichoir.
// Le piège : multiplier quand il fallait ajouter (12 et 8 font 20, 8 et 2 font 16… mais pas avec le même signe). L'erreur donne G, R, V… : aucun autre vrai mot ne se lit dans les 729 choix (cherché dans les 323 000 mots).
// L'unicité : verifier() essaie les trois signes DESSINÉS sur chaque fil et exige qu'un seul tombe juste.
import { casesA, lettres, oeil, pinceau } from '../outils-4G.mjs';
// a, b, le résultat, puis les trois oiseaux du fil, de gauche à droite : le signe et la lettre.
const FILS = [[13, 8, 5, '+G', '−D', '×L'], [6, 4, 24, '×I', '+R', '−E'], [12, 8, 20, '−V', '×A', '+N'], [8, 2, 16, '+U', '×D', '−B'], [15, 6, 9, '×L', '+T', '−O'], [7, 7, 14, '+N', '−A', '×C']];
const CALC = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b }, bon = ([a, b, r, ...O]) => { const L = O.filter(o => CALC[o[0]](a, b) === r); if (L.length !== 1) throw new Error(`${a} ? ${b} = ${r} : ${L.length} signes`); return O.indexOf(L[0]); };
export default { nom: 'Le signe envolé', reponse: 'DINDON', dur: 2, maths: ['sens des opérations', 'calcul mental'], mecanisme: 'plus, moins ou fois ?', monde: 'un champ d’éoliennes dorées, des oiseaux bavards sur les fils', source: 'classe 73',
  police: 'rubik', polices: ['righteous'], C: { encre: '#1f2d57', ciel: '#ffcf3f', ble: '#ffe48f', corail: '#ff6f59', menthe: '#2fb8a4', bleu: '#5b78d6', blanc: '#ffffff', bois: '#b9733c', corr: '#c4004f' }, NB: { ciel: '#ffffff', ble: '#ffffff', corail: '#ffffff', menthe: '#ffffff', bleu: '#ffffff', bois: '#dddddd' },
  consigne: 'Un seul oiseau par fil a le bon signe. Écris les lettres de haut en bas.', pouce: 'Le résultat est plus petit que le premier nombre ? Alors on a enlevé quelque chose.',
  verifier: () => FILS.map(f => f[3 + bon(f)][1]).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, n1 = K.n1, { F, R, V, Q, L, D, S, SR, SV } = pinceau(K, { e: 3.6, enc: 4 }), CO = c('corail'), ME = c('menthe'), BL = c('bleu'), T = 'righteous', rien = 'stroke="none"';
    const Y = (i) => 494 + i * 176, XO = [498, 620, 742], XC = 866;
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#ffbf2e'], [.12, '#ffd34f'], [.23, '#ffecab'], [1, '#ffecab']]));
    // Le vent, à grands coups de pinceau.
    s += ['M-20 60C160 20 300 84 470 40C560 16 600 40 580 62C566 78 540 66 552 50', 'M1080 90C1010 70 980 110 930 96'].map(d => K.p(d, 'none', K.o(nb ? 3 : 7, nb ? '' : 'opacity=".75"', nb ? '#bbb' : '#fff6d6'))).join('');
    // Les collines, et leurs éoliennes qui s'éloignent.
    const pale = 'M-5 -8C-16 -40 -13 -110 0 -150C9 -112 12 -44 6 -8Z';
    const eolienne = (x, y, k, a, h, plein) => { const e = nb ? 3.4 / k : 4 / k; return K.g(x, y, K.p(`M-7 0L-13 ${h}H13L7 0Z`, '#fff', K.o(e)) + (nb ? '' : K.p(`M1 4L4 ${h - 2 / k}H12L6 4Z`, '#e9d9a6', rien)) + [0, 120, 240].map(t => `<g transform="rotate(${a + t})">${K.p(pale, '#fff', K.o(e))}${nb ? '' : K.p('M-3 -112C-1 -128 -2 -140 0 -147C5 -132 8 -122 8 -110Q3 -104 -3 -112Z', CO, rien)}</g>`).join('') + (plein || K.ro(0, 0, 11, nb ? '#fff' : CO, K.o(e))), k); };
    s += F('M-30 418C200 412 420 408 600 380C720 340 800 330 880 350C960 362 1030 336 1090 330V460H-30Z', nb ? '#fff' : '#f7c84d', '#ffffff');
    s += eolienne(986, 262, .34, 50, 260) + eolienne(716, 262, .3, 10, 300);
    s += F('M-30 420C160 412 420 418 620 394C800 376 960 392 1090 372V1600H-30Z', nb ? '#fff' : c('ble'));
    s += K.suite(nb ? 0 : 9, i => K.p(`M${-60 + i * 30} 1600C${120 + i * 60} ${1000} ${300 + i * 70} 600 ${470 + i * 34} 392`, 'none', K.o(6, 'opacity=".55"', '#f8cf62'))).join('') + K.suite(nb ? 0 : 7, i => K.p(`M${1110 - i * 20} ${1600}C${1080 - i * 30} ${1000 - i * 10} ${1010 - i * 40} 620 ${900 - i * 40} 372`, 'none', K.o(6, 'opacity=".55"', '#f8cf62'))).join('');
    // La grande éolienne : son numéro est au moyeu.
    s += eolienne(852, 192, 1.1, 22, 186, K.ro(0, 0, 43, nb ? '#fff' : CO, K.o(4.5)) + K.ro(0, 0, 33, '#fff', K.o(3.4)) + K.t(0, 1, K.n, 38, { F: T }));
    // Le titre : le dernier mot s'envole.
    s += K.g(8, 24, lettres(K, [['L', 70, 134, 0, 104], ['e', 126, 134, 0, 104], ['s', 210, 132, 0, 104], ['i', 262, 130, -2, 104], ['g', 294, 130, 2, 104], ['n', 358, 128, -2, 104], ['e', 420, 124, 2, 104]].concat([['e', 92, 246, -6, 122, CO], ['n', 170, 240, 2, 122, CO], ['v', 246, 230, -4, 122, CO], ['o', 320, 218, 4, 122, CO], ['l', 402, 200, 8, 122, CO], ['é', 446, 192, 12, 122, CO]]), { F: T, f: '#ffffff', halo: E, he: 20, ombre: '#e79a12' }), .87);
    s += K.points(560, 96, { pas: 46, signe: (x, y, p) => K.g(x, y, [0, 120, 240].map(t => `<g transform="rotate(${t})">${K.p('M-3 -2C-9 -10 -8 -18 0 -23C7 -18 6 -8 3 -2Z', p ? E : '#fff', K.o(2.8))}</g>`).join('') + K.ro(0, 0, 4, '#fff', K.o(2.6))) });
    s += K.consigne(66, 257, 596, 150, { z: 44, w: 600, lh: 1.14, v: 'top', ls: -.4 });
    // Les poteaux et les six fils.
    const fil = (y) => `M36 ${y - 14}Q525 ${y + 16} 1014 ${y - 14}`;
    s += [34, 1016].map(x => Q(x - 12, 416, 24, 1200, nb ? '#fff' : c('bois'), 4) + (nb ? '' : K.r(x - 8, 418, 6, 1200, '#d99a5e', 0, rien))).join('') + FILS.map((_, i) => K.p(fil(Y(i)), 'none', K.o(5)) + [34, 1016].map(x => K.r(x - 18, Y(i) - 26, 36, 20, nb ? '#ddd' : ME, 5, K.o(3.6))).join('')).join('');
    // Un oiseau tout rond, ses pattes sur le fil en (0, 0). Une espèce par signe ; le signe est peint sur son ventre, la lettre pend sous ses pattes.
    const SIG = { '+': 'M-22 0H22M0 -22V22', '−': 'M-22 0H22', '×': 'M-17 -17L17 17M17 -17L-17 17' };
    const ESP = { '+': [CO, '#d94c39', 1], '−': [ME, '#1f9180', -1], '×': [BL, '#3f58b0', 1] };
    const oiseau = (x, y, sg, l, g) => { const [f, f2, dir] = ESP[sg], q = K.alea(g), a = q(-4, 4), corps = 'M-46 -44C-46 -84 -22 -102 4 -102C34 -102 50 -80 48 -46C47 -18 28 0 0 0C-28 0 -46 -16 -46 -44Z';
      let o = L('M-12 -2V12M12 -2V12', 5, nb ? '#fff' : '#ffb02e');
      o += sg === '+' ? F('M-40 -30L-74 -46L-70 -30L-80 -20L-38 -12Z', f2, '#ddd') + F('M-4 -98C-10 -114 -4 -120 2 -122C2 -114 6 -112 14 -118C14 -108 12 -102 8 -98Z', f2, '#ddd') : sg === '−' ? F('M-40 -40L-84 -22L-62 -20L-70 -6L-34 -14Z', f2, '#ddd') + F('M-12 -96C-34 -108 -40 -122 -38 -126C-24 -122 -14 -122 -4 -112L6 -100Z', f2, '#ddd') : F('M-36 -84L-42 -120L-14 -102ZM40 -84L46 -120L16 -102Z', f2, '#ddd');
      o += K.dans(`c${g}`, `<path d="${corps}"/>`, K.p(corps, nb ? '#fff' : f, rien) + (nb ? '' : K.p('M-60 -30C-40 -4 20 6 50 -20V20H-60Z', f2, 'stroke="none" opacity=".45"')) + K.ro(4, -30, 33, nb ? '#fff' : '#fff6dc', nb ? K.o(3) : rien)) + K.p(corps, 'none', K.o(4));
      if (sg === '×') o += F('M-44 -56C-60 -44 -58 -20 -42 -10C-32 -24 -34 -42 -44 -56ZM48 -56C64 -44 62 -20 46 -10C36 -24 38 -42 48 -56Z', f2, '#ddd') + oeil(K, -15, -72, 16, .3, .2) + oeil(K, 19, -72, 16, .3, .2) + F('M-5 -64H9L2 -52Z', '#ffb02e');
      else o += F('M-46 -58C-62 -40 -56 -14 -34 -12C-26 -28 -30 -46 -46 -58Z', f2, '#ddd') + F(sg === '+' ? 'M42 -76L74 -66L44 -58Z' : 'M42 -74L70 -60L42 -54Z', '#ffb02e') + oeil(K, 24, -76, 13, sg === '+' ? .5 : .3, sg === '+' ? -.3 : .5);
      // Le signe garde toujours le même sens, même quand l'oiseau regarde de l'autre côté.
      return K.r(x - 30, y + 14, 60, 54, '#fff', 12, K.o(4)) + K.t(x, y + 42, l, 47, { w: 800 }) + K.g(x, y, K.g(0, 0, o, 1, dir * a, dir) + K.g(4 * dir, -31, K.p(SIG[sg], 'none', K.o(10.5))), .84); };
    s += FILS.map((f, i) => { const y = Y(i), [a, b, r, ...O] = f, m = bon(f);
      // Le calcul, sur une plaque accrochée au fil.
      const pl = (nb ? '' : K.r(73, y - 50, 350, 116, '#e9b440', 16, rien)) + K.r(66, y - 58, 350, 116, '#fff', 16, K.o(4.5)) + [98, 384].map(x => K.p(`M${x - 9} ${y - 50}V${y - 72}H${x + 9}V${y - 50}`, nb ? '#ddd' : ME, K.o(3.6))).join('') + K.t(114, y + 3, a, 66, { w: 700 }) + K.ro(192, y, 32, nb ? '#fff' : '#fff6dc', K.o(4, 'stroke-dasharray="7 9"')) + K.t(253, y + 3, b, 66, { w: 700 }) + K.t(298, y + 2, '=', 60, { w: 600 }) + K.t(361, y + 3, r, 66, { w: 700 }) + K.corr(K.g(192, y, K.p(SIG[O[m][0]], 'none', K.o(10, '', K.ROUGE))));
      return pl + O.map((o, k) => oiseau(XO[k], y + 6, o[0], o[1], i * 3 + k + 1)).join('') + K.corr(K.r(XO[m] - 38, y + 12, 76, 70, 'none', 16, K.o(7, '', K.ROUGE))); }).join('');
    // Les six nichoirs, une case dans chacun ; tous du même bois : peints comme les oiseaux, on y rangeait l'oiseau de la même couleur.
    s += casesA(K, FILS.map((_, i) => [XC, Y(i) - 42]), 108, { F: 'rubik', z: 78, dessin: (x, y, k, i) => K.r(x + 28, y + k + 2, 52, 14, nb ? '#ddd' : c('bois'), 4, K.o(3.6)) + F(`M${x - 6} ${y - 6}H${x + k + 6}V${y + k + 6}H${x - 6}Z`, nb ? '#fff' : '#f7dca4') + K.p(`M${x - 18} ${y - 2}L${x + k / 2} ${y - 42}L${x + k + 18} ${y - 2}Z`, nb ? '#ddd' : c('bois'), K.o(4)) + (nb ? '' : K.p(`M${x - 8} ${y - 7}L${x + k / 2} ${y - 35}L${x + k / 2 + 14} ${y - 28}L${x + 20} ${y - 7}Z`, '#d99a5e', rien)) + K.r(x, y, k, k, '#fff', 8, K.o(3.8)) });
    // L'herbe du bas, pour finir calme.
    s += F('M-30 1492C200 1478 420 1498 640 1486S960 1480 1090 1490V1620H-30Z', nb ? '#fff' : '#f7c84d');
    return s + K.pied({ z: 20, w: 500 }); },
  etapes: ['13 est devenu 5 : on a enlevé 8, donc moins. 6 est devenu 24 : c’est 6 fois 4. Et 12 plus 8 font 20.', 'Les six oiseaux ont retrouvé leur calcul. Et le mot ? Un DINDON : lui, on ne l’a pas vu s’envoler.'] };

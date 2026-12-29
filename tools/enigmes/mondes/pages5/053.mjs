// LE DÉTECTEUR — dix égalités branchées sur un seul câble ; l'ampoule s'allume quand l'égalité est vraie. On colorie celles-là, on lit de haut en bas.
// Les pièges sont les erreurs de tous les jours : 3² = 6 et 1³ = 3 (la base fois l'exposant), 4³ = 12, 7² = 7 + 7 (deux fois au lieu du carré), 5³ = 5 × 3.
// Unicité : verifier() calcule les deux membres de chaque phrase ÉCRITE. Hors du mot juste, aucun choix qui ne se trompe que d'une ou deux ampoules ne donne un mot (dictionnaire de 323 000 mots).
import { RIEN, boules, crayon, doux, ex, exH, n1, suite, vaut } from '../outils-5-06.mjs';
const PHRASES = [['11^2', '121', 'A'], ['3^2', '6', 'M'], ['2^3', '8', 'L'], ['4^3', '12', 'O'], ['6^3', '6 × 6 × 6', 'I'], ['7^2', '7 + 7', 'R'], ['1^3', '3', 'N'], ['10^3', '1\u202f000', 'B'], ['5^3', '5 × 3', 'E'], ['9^2', '81', 'I']];
const vraie = ([a, b]) => vaut(a) === vaut(b), Y = suite(10, i => 512 + i * 82);
export default { nom: 'Le détecteur', reponse: 'ALIBI', dur: 1, maths: ['notation des carrés et des cubes', 'tester une égalité'], mecanisme: 'l’ampoule s’allume si c’est vrai', monde: 'un détecteur de mensonges bricolé, et un raton laveur sous une passoire', source: '5e, chapitre 6',
  police: 'space-grotesk', polices: ['audiowide', 'patrick-hand'], C: { encre: '#1d1036', nuit: '#33205c', tole: '#6a49a8', tole2: '#543790', papier: '#fff4d8', jaune: '#ffd23f', turq: '#46cfc4', orange: '#ff8a4c', gris: '#a9a3b8', gris2: '#dcd8e4', gris3: '#5a5270', corr: '#d3175c' },
  NB: { nuit: '#ffffff', tole: '#ffffff', tole2: '#ececec', papier: '#ffffff', jaune: '#ffffff', turq: '#ffffff', orange: '#ffffff', gris: '#d6d6d6', gris2: '#ffffff', gris3: '#8a8a8a' },
  consigne: 'L’ampoule s’allume quand l’égalité est vraie. Colorie ces ampoules-là, puis écris leurs lettres, de haut en bas.', pouce: 'Le petit chiffre dit combien de fois on écrit le nombre. Et entre les deux, quel signe ?',
  verifier: () => { const V = PHRASES.filter(vraie); if (V.length !== 5) throw new Error(V.length + ' phrases vraies'); return V.map(p => p[2]).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, { A, F, Fr, Fv, Fq, T, D, O, oeil } = crayon(K, 4), G = 'audiowide', JN = nb ? '#111' : c('jaune'), CL = nb ? '#111' : '#fff4d8';
    let s = K.fond(nb ? '#fff' : K.degrade('nuit', [[0, '#3c2769'], [1, '#26164a']]));
    // La cave du bricoleur : des briques à peine visibles, et le rond d'une lampe.
    s += O(suite(14, r => suite(8, j => K.r(-60 + j * 156 - (r % 2) * 78, -20 + r * 58, 150, 52, '#ffffff', 5, 'stroke="none" opacity=".035"')).join('')).join('') + K.ro(840, 250, 330, K.degrade('halo', [[0, '#ffd23f', .5], [1, '#ffd23f', 0]], 'rond'), RIEN));
    // ── Le raton laveur, sous sa passoire. ──
    const fil = (d, f) => T(d, 8, c(f), '#fff', 3);
    s += fil('M742 172C716 124 664 190 670 300S664 420 640 452', 'orange') + fil('M800 118C770 30 690 40 690 140S700 380 682 452', 'turq') + fil('M934 146C1010 110 1040 220 1004 320S960 420 940 456', 'jaune');
    s += K.g(846, 300, F('M-128 200C-124 128 -76 98 0 98C76 98 124 128 128 200Z', c('gris')) + F('M-54 200C-52 140 -30 116 0 116C30 116 52 140 54 200Z', c('gris2'))
      + F('M-110 -34C-128 -92 -96 -112 -56 -84ZM110 -34C128 -92 96 -112 56 -84Z', c('gris')) + D('M-100 -52C-104 -78 -94 -88 -76 -80M100 -52C104 -78 94 -88 76 -80', 7, c('gris3'), '#777')
      + F('M-128 32C-116 -56 -72 -86 0 -86C72 -86 116 -56 128 32C104 52 96 62 84 80C62 112 30 122 0 122C-30 122 -62 112 -84 80C-96 62 -104 52 -128 32Z', c('gris'))
      + F('M-104 30C-104 -14 -60 -30 -30 -12C-14 0 -18 40 -36 52C-60 66 -90 60 -104 30ZM104 30C104 -14 60 -30 30 -12C14 0 18 40 36 52C60 66 90 60 104 30Z', c('gris3'), '#8a8a8a', 3.4)
      + F('M-26 32C-46 60 -42 104 0 108C42 104 46 60 26 32Q0 18 -26 32Z', c('gris2'), '#fff', 3.4) + oeil(-52, 18, 21, .5, -.6) + oeil(52, 18, 21, .5, -.6) + D('M-84 -26Q-62 -46 -34 -36M84 -32Q62 -48 34 -34', 7, c('gris2'), '#111')
      + F('M-17 48Q0 38 17 48Q14 66 0 68Q-14 66 -17 48Z', E, '#111', 3) + F('M-27 82Q0 74 27 82Q22 98 0 98Q-22 98 -27 82Z', '#ffffff', '#fff', 3.4) + D('M-13 80V96M0 79V98M13 80V96M-27 89H27', 2.6, E)
      // la passoire et ses trous
      + F('M-102 -40C-104 -140 -56 -176 0 -176C56 -176 104 -140 102 -40Q0 -72 -102 -40Z', c('turq')) + O(K.p('M-84 -62C-82 -130 -50 -156 -16 -160', 'none', K.o(9, 'opacity=".45"', '#ffffff'))) + suite(4, r => suite(6 - r, j => { const x = (j - (5 - r) / 2) * 29, y = -76 - r * 25 + Math.abs(x) * .1; return K.ro(x, y, 6, nb ? '#111' : '#1f6f70', RIEN); }).join('')).join('') + F('M-112 -30Q0 -76 112 -30L108 -52Q0 -94 -108 -52Z', c('turq'), '#ececec') + F('M-108 -48C-140 -56 -142 -24 -112 -28L-112 -36C-126 -36 -126 -44 -110 -42ZM108 -48C140 -56 142 -24 112 -28L112 -36C126 -36 126 -44 110 -42Z', c('turq'), '#fff', 3)
      // la sueur, et la patte qui jure
      + F('M96 -4C108 14 112 24 100 30C88 28 88 14 96 -4Z', '#bfe9ff', '#fff', 3) + F('M118 44C130 60 134 70 122 76C110 74 110 60 118 44Z', '#bfe9ff', '#fff', 3));
    s += T('M748 452C700 420 716 380 726 366', 40, c('gris'), '#d6d6d6', 4) + F('M704 366C694 340 694 322 704 320C712 320 714 334 716 340C712 318 716 304 726 304C736 304 736 320 736 338C738 318 746 308 754 312C762 318 756 336 754 346C762 336 772 334 774 342C774 356 760 372 750 380Q722 392 704 366Z', c('gris3'), '#8a8a8a');
    // Les pinces à linge, là où les fils mordent la passoire.
    s += [[744, 176, -40, 'orange'], [800, 122, -8, 'turq'], [932, 148, 34, 'jaune']].map(([x, y, a, f]) => K.g(x, y, F('M-9 -20h7l2 14l2 -14h7l-3 40h-12z', c(f === 'turq' ? 'orange' : f), '#fff', 3), 1, a)).join('');
    // ── La machine : une tôle rapiécée, quatre vis, du ruban, un cadran. ──
    s += K.avec(K.fx.ombre(0, 10, 10, .5), F(doux([[34, 456], [1016, 448], [1022, 1318], [28, 1322]], 26), c('tole'), '#fff', 5)) + O(K.p(doux([[52, 474], [998, 467], [1003, 1300], [47, 1304]], 18), 'none', K.o(3, 'opacity=".35"', '#ffffff')));
    s += [[58, 480], [992, 474], [996, 1294], [54, 1298]].map(([x, y], i) => Fr(x, y, 11, c('gris2'), '#fff', 3) + K.g(x, y, K.li(-6, 0, 6, 0, 3), 1, 30 + i * 50)).join('');
    // Le câble, du haut en bas, et l'éclair qui descend vers les cases.
    const cab = 'M525 430C525 470 ' + suite(10, i => `${n1(525 + (i % 2 ? 9 : -9))} ${n1(Y[i] - 24)} 525 ${n1(Y[i] + 10)}S`).join('') + '525 1290 525 1346'; s += T(cab, 16, c('orange'), '#fff', 4);
    // ── Les dix phrases : à gauche, à droite, à gauche… ──
    s += PHRASES.map((p, i) => { const g = i % 2 === 0, y = Y[i], S = g ? -1 : 1, bx = 525 + S * 92, lx = g ? 72 : 675, V = vraie(p), txt = `${p[0]} = ${p[1]}`, z = txt.length > 14 ? 46 : 56;
      const bul = `M${n1(bx - S * 48)} ${y - 15}C${n1(bx - S * 36)} ${y - 18} ${n1(bx - S * 34)} ${y - 42} ${bx} ${y - 45}A45 45 0 0 ${S > 0 ? 1 : 0} ${bx} ${y + 45}C${n1(bx - S * 34)} ${y + 42} ${n1(bx - S * 36)} ${y + 18} ${n1(bx - S * 48)} ${y + 15}Z`;
      return T(`M525 ${y}H${525 + S * 26}`, 12, c('orange'), '#fff', 3.4) + (V ? K.corr(suite(9, k => { const t = (S > 0 ? -105 : 75) * Math.PI / 180 + k * 26 * Math.PI / 180; return K.p(`M${n1(bx + 52 * Math.cos(t))} ${n1(y + 52 * Math.sin(t))}L${n1(bx + 66 * Math.cos(t))} ${n1(y + 66 * Math.sin(t))}`, 'none', K.o(7, '', nb ? '#555' : c('jaune'))); }).join('')) : '') + K.p(bul, '#ffffff', K.o(4)) + (V ? K.corr(K.p(bul, nb ? '#ddd' : c('jaune'), K.o(4))) : '') + Fq(g ? bx + 44 : bx - 72, y - 18, 28, 36, c('gris2'), 5, '#ddd', 3.4) + D(`M${g ? bx + 53 : bx - 63} ${y - 17}v34M${g ? bx + 63 : bx - 53} ${y - 17}v34`, 2.6, E)
        + D(`M${n1(bx + S * 20)} ${y - 32}q${S * 14} 6 ${S * 16} 20`, 4, '#cfc6e6', '#bbb') + K.t(bx - S * 2, y + 2, p[2], 52, { w: 700 })
        + K.g(lx + 150, y, F(`M-158 -52L156 -55L159 50L-155 54Z`, c('papier'), '#fff', 3.6) + O([[-150, -50, -34], [150, 48, -34]].map(([a, b, t]) => K.g(a, b, K.r(-26, -9, 52, 18, c(i % 3 ? 'turq' : 'orange'), 2, 'stroke="none" opacity=".85"'), 1, t)).join('')) + K.t(0, 2, ex(txt, z), z, { w: 700 }), 1, [-1.2, 1, .8, -1][i % 4]); }).join('');
    // ── Le titre, le numéro, la difficulté : trois petites ampoules. ──
    s += Fr(118, 108, 50, c('gris2')) + Fr(118, 108, 39, nb ? '#fff' : '#1d1036') + K.t(118, 110, K.n, 50, { w: 700, f: CL });
    s += K.avec(K.fx.lueur(9, '#ff9a3a'), K.t(190, 92, 'Le détecteur', 66, { F: G, a: 'start', f: JN, q: nb ? '' : 'stroke="#ffd23f" stroke-width="2"' }));
    s += K.points(212, 156, { pas: 48, signe: (x, y, p) => F(`M${x - 7} ${y + 10}C${x - 22} ${y} ${x - 16} ${y - 20} ${x} ${y - 20}C${x + 16} ${y - 20} ${x + 22} ${y} ${x + 7} ${y + 10}Z`, p ? c('jaune') : c('nuit'), p ? '#111' : '#fff', 0).replace(/stroke="[^"]*" stroke-width="0"/, `stroke="${CL}" stroke-width="3.2"`) + K.p(`M${x - 6} ${y + 15}h12M${x - 4} ${y + 21}h8`, 'none', K.o(3.2, '', CL)) });
    s += K.consigne(72, 196, 576, 238, { z: 42, lh: 1.14, w: 500, f: CL });
    // ── Les cases, au bout du câble. ──
    return s + K.cases(1352, { cote: 104, jeu: 34, z: 80, dessin: (x, y, k) => K.r(x - 9, y - 9, k + 18, k + 18, c('gris2'), 14, K.o(4)) + K.r(x, y, k, k, '#fff', 6, K.o(4)) }) + K.pied({ z: 18, w: 500, f: CL }); },
  etapes: [exH('Vrai : 11^2 = 121, 2^3 = 2 × 2 × 2 = 8, 6^3 = 6 × 6 × 6, 10^3 = 1\u202f000, 9^2 = 81. On lit A, L, I, B, I.'), exH('Les autres sont fausses. 3^2 vaut 9, pas 6 ; 4^3 vaut 64, pas 12 ; 7^2 vaut 7 × 7, pas 7 + 7 ; 1^3 vaut 1, pas 3 ; 5^3 vaut 125, pas 15.'), 'L’exposant ne multiplie pas : il compte les facteurs.', 'Le raton laveur a donc un ALIBI. À vérifier.'] };

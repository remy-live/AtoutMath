// LES POTIONS — cinq éprouvettes graduées, de 0 à 1, en sixièmes, douzièmes, huitièmes, dixièmes ; on y verse un demi et un tiers : jusqu'où monte le mélange ? La graduation atteinte porte la lettre. Au dernier, on en retire.
// Les pièges : prendre « un tiers » pour une graduation (il en faut quatre sur douze), compter le trait du zéro, oublier que les éprouvettes n'ont pas les mêmes graduations. Une graduation trop haut ou trop bas, et l'on n'écrit plus un mot (toutes les suites essayées au dictionnaire).
// Unicité : verifier() calcule la somme, exige qu'elle tombe sur un trait de l'éprouvette DESSINÉE, et lit sa lettre.
import { FR } from '../maths.mjs';
import { RIEN, aplats, boucle, calcul, doux, etoile, moins, n1, plus, suite } from '../outils-5-05.mjs';
// Un flacon : [ses graduations, la première dose, le signe, la seconde, les lettres du trait 1 à l'avant-dernier].
const FLACONS = [[6, [1, 2], '+', [1, 3], 'TARUL'], [12, [1, 3], '+', [1, 4], 'SEAUTPIMORB'], [8, [1, 4], '+', [3, 8], 'ROCUNTD'], [10, [1, 2], '+', [1, 5], 'BEMILUGTA'], [12, [3, 4], '\u2212', [1, 3], 'LBTREDISUPA']];
const niveau = ([n, a, s, b, L]) => { const [p, q] = s === '+' ? plus(a, b) : moins(a, b), k = p * n / q; if (!Number.isInteger(k) || k < 1 || k >= n || L.length !== n - 1) throw new Error(`le niveau ${p} sur ${q} ne tombe pas sur un trait`); return k; };
const X = (i) => 157 + i * 184, BAS = 1108, HAUT = 556, Y = (n, k) => BAS - (BAS - HAUT) * k / n;
export default { nom: 'Les potions', reponse: 'LINGE', dur: 2, maths: ['additionner des fractions', 'fractions et graduations'], mecanisme: 'des éprouvettes à remplir', monde: 'le laboratoire carrelé d’une sorcière très propre', source: '5e, chapitre 5',
  police: 'quicksand', polices: ['mystery-quest'], C: { encre: '#14231f', carreau: '#e9f6f0', joint: '#c3e2d6', vert: '#2c8a63', vert2: '#17523c', acide: '#c5ea4a', corail: '#ff7a66', creme: '#ffffff', peau: '#cfe6a0', verre: '#f8fdff', corr: '#d0168a' },
  NB: { carreau: '#ffffff', joint: '#dddddd', vert: '#ffffff', vert2: '#555555', acide: '#ffffff', corail: '#d9d9d9', peau: '#ffffff', verre: '#ffffff' },
  consigne: 'Dans chaque éprouvette, verse (+) ou retire (−). Colorie, puis écris la lettre du trait atteint.',
  pouce: 'Combien de traits monter pour un tiers d’éprouvette ? Et pour un quart ?',
  verifier: () => FLACONS.map(f => f[4][niveau(f) - 1]).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, MQ = 'mystery-quest', { F, R: O, V, Q, T, L, D } = aplats(K, { trait: 3.6 });
    let s = K.fond(nb ? '#fff' : '#eaf7f1');
    // ── Le carrelage : impeccable, un reflet dans chaque coin. ──
    s += nb ? suite(12, i => K.p(`M${-20 + i * 96} -30V1180`, 'none', K.o(2, '', '#e4e4e4'))).join('') + suite(13, i => K.p(`M-30 ${16 + i * 96}H1080`, 'none', K.o(2, '', '#e4e4e4'))).join('') : K.r(-30, -30, 1110, 1230, K.motif('car', 96, 96, '<rect width="96" height="96" fill="#c3e2d6"/><rect x="2" y="2" width="92" height="92" rx="7" fill="#eaf7f1"/><path d="M10 34V14Q10 9 15 9H36" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>'), 0, RIEN);
    s += D(K.r(-30, 452, 1110, 48, '#2c8a63', 0, RIEN) + suite(12, i => K.p(`M${-20 + i * 96} 454l44 22l-44 22zM${-20 + i * 96 + 92} 454l-44 22l44 22z`, '#c5ea4a', RIEN)).join('') + K.p('M-30 452H1080M-30 500H1080', 'none', K.o(4, '', '#17523c'))) + (nb ? K.p('M-30 452H1080M-30 500H1080', 'none', K.o(3)) + suite(12, i => K.p(`M${-20 + i * 96} 454l44 22l-44 22zM${-20 + i * 96 + 92} 454l-44 22l44 22z`, '#eeeeee', K.o(1.8, '', '#aaa'))).join('') : '');
    // ── La sorcière, et les étincelles du propre. ──
    s += K.g(838, 512, sorciere(K), 1);
    // ── La paillasse. ──
    s += Q(-40, 1146, 1130, 520, nb ? '#fff' : '#2c8a63', 0, '#ffffff', 4) + Q(-40, 1132, 1130, 34, nb ? '#fff' : '#f7fffb', 0, '#ffffff', 4) + D(suite(8, i => K.r(-20 + i * 140, 1174, 126, 320, '#247653', 8, RIEN)).join(''));
    // ── Les cinq flacons. ──
    s += FLACONS.map((f, i) => { const [n, , , , Ls] = f, x = X(i), g = x - 74, d = x + 16, k = niveau(f); let t = D(K.ov(x - 28, 1138, 66, 9, '#9cc9b8', RIEN));
      const pied = [`M${g - 14} 1140Q${g - 14} 1118 ${g + 8} ${BAS + 8}H${d - 8}Q${d + 14} 1118 ${d + 14} 1140Z`, `M${g - 8} 1140V1122H${d + 8}V1140Z`][i % 2];
      t += K.p(pied, nb ? '#e4e4e4' : i % 2 ? '#ff7a66' : '#c5ea4a', K.o(4));
      t += K.p(`M${g} ${HAUT - 30}V${BAS}Q${g} ${BAS + 9} ${g + 10} ${BAS + 9}H${d - 10}Q${d} ${BAS + 9} ${d} ${BAS}V${HAUT - 30}Z`, c('verre'), RIEN);
      t += K.corr(K.r(g + 3, Y(n, k), d - g - 6, BAS - Y(n, k) + 6, K.ROUGE, 4, 'stroke="none" opacity=".4"'));
      t += K.p(`M${g} ${BAS}H${d}`, 'none', K.o(4.5)) + D(K.p(`M${g + 13} ${HAUT + 10}V${BAS - 160}M${g + 13} ${BAS - 136}V${BAS - 110}`, 'none', K.o(6, '', '#d5eef0')));
      t += K.p(`M${g} ${HAUT - 30}V${BAS}Q${g} ${BAS + 9} ${g + 10} ${BAS + 9}H${d - 10}Q${d} ${BAS + 9} ${d} ${BAS}V${HAUT - 30}`, 'none', K.o(4.5)) + K.r(g - 9, HAUT - 42, d - g + 18, 15, nb ? '#fff' : '#d5eef0', 7, K.o(4));
      // Les graduations : le trait mord sur le verre et pointe vers sa lettre.
      t += K.r(d + 15, HAUT, 44, BAS - HAUT, '#ffffff', 9, K.o(2.6, '', nb ? '#999' : '#2c8a63'));
      t += suite(n + 1, j => { const y = Y(n, j), bout = j === 0 || j === n; return (j ? K.li(bout ? g : d - 34, y, d + 13, y, bout ? 5.5 : 4) : K.li(d, y, d + 13, y, 5.5)) + (bout ? K.r(d + 17, y - 21, 40, 42, nb ? '#111' : '#17523c', 9, RIEN) + K.t(d + 37, y + 1, j ? 1 : 0, 36, { w: 700, f: '#ffffff' }) : K.t(d + 38, y + 1, Ls[j - 1], 38, { w: 700 })) + (j === k ? K.corr(K.ro(d + 38, y, 26, 'none', K.o(7, '', K.ROUGE))) : ''); }).join('');
      // Des bulles s'échappent ; pas de la dernière : elles passaient devant la poche de la sorcière.
      return t + (i === 4 ? '' : D([[-44, -58, 9], [-22, -74, 6], [-56, -84, 5]].map(([a, b, r]) => K.ro(x + a, HAUT + b, r, '#ffffff', K.o(2.6, '', '#2c8a63'))).join(''))); }).join('');
    // ── Les recettes, sur la paillasse, juste au-dessus des cases. ──
    s += FLACONS.map(([, a, sg, b], i) => { const x = X(i); return K.p(doux([[x - 84, 1186], [x + 84, 1186], [x + 84, 1300], [x - 84, 1300]], 14), '#ffffff', K.o(4)) + D(K.p(`M${x - 73} 1197H${x + 73}V1289H${x - 73}Z`, 'none', K.o(2.4, '', '#9fd3b9'))) + calcul(K, x, 1243, [a, sg, b], 43, { w: 700, e: .24, k: 1.2 }); }).join('');
    // ── Le titre, la consigne, le numéro sur un savon. ──
    s += K.t(68, 137, 'Les potions', 130, { F: MQ, a: 'start', f: nb ? '#111' : '#17523c' });
    s += K.r(66, 212, 592, 220, nb ? '#fff' : '#ffffff', 20, K.o(4)) + D(K.r(76, 222, 572, 200, 'none', 14, K.o(3, 'stroke-dasharray="3 10"', '#2c8a63'))) + K.consigne(94, 218, 540, 208, { z: 42, w: 700, lh: 1.16, v: 'center' });
    s += K.ov(928, 88, 50, 36, nb ? '#fff' : '#ffb3a6', K.o(4)) + D(K.ov(928, 88, 41, 28, 'none', K.o(2.4, '', '#ff7a66'))) + K.t(928, 90, K.n, 42, { w: 700 });
    s += K.points(762, 88, { pas: 42, signe: (x, y, p) => K.ro(x, y, 15, p ? (nb ? '#111' : c('acide')) : nb ? '#fff' : '#ffffff', K.o(3.2)) + (p && nb ? '' : K.p(`M${x - 8} ${y - 2}q2 -7 8 -7`, 'none', K.o(2.6, '', nb ? '#111' : '#14231f'))) });
    s += D(Q(-40, 1500, 1130, 140, '#f7fffb', 0, '#fff', 4)) + (nb ? '' : K.grain(.05, '#17523c'));
    s += K.cases(1330, { cote: 116, jeu: 68, x: 525, z: 88, dessin: (x, y, k) => K.r(x - 10, y - 10, k + 20, k + 20, c('acide'), 14, K.o(4)) + K.r(x, y, k, k, '#fff', 7, K.o(4)) });
    return s + K.pied({ z: 21, w: 700 }); },
  etapes: [`On compte en traits. Éprouvette 1 : ${FR(1, 2)} = ${FR(3, 6)} et ${FR(1, 3)} = ${FR(2, 6)}, donc ${FR(5, 6)}.`, `2 : ${FR(4, 12)} + ${FR(3, 12)} = ${FR(7, 12)}. 3 : ${FR(2, 8)} + ${FR(3, 8)} = ${FR(5, 8)}. 4 : ${FR(5, 10)} + ${FR(2, 10)} = ${FR(7, 10)}.`, `5 : on en retire ! ${FR(9, 12)} − ${FR(4, 12)} = ${FR(5, 12)}.`, 'Une sorcière très propre, le samedi, étend son LINGE.'] };
/** La sorcière au vaporisateur ; le bas de la paillasse en (0, 0), haute de 400. */
function sorciere(K) { const nb = K.nb, E = K.encre, o = (e = 4) => K.o(e), f = (h, g = '#ffffff') => nb ? g : h, P = f('#cfe6a0'), N = f('#23362f', '#444'), rien = 'stroke="none"', tube = (d, e, h) => K.p(d, 'none', o(e + 8)) + K.p(d, 'none', K.o(e, '', h));
  // Les cheveux tirés, le buste, le tablier.
  let s = K.p('M-60 -196C-92 -150 -86 -96 -70 -70L70 -70C86 -96 92 -150 60 -196Z', f('#e0702e', '#bbb'), o()) + K.p('M-84 0C-88 -70 -60 -112 0 -112C60 -112 88 -70 84 0Z', N, o()) + K.p('M-46 0L-42 -76Q0 -62 42 -76L46 0Z', '#ffffff', o()) + K.p('M-42 -76L-34 -104M42 -76L34 -104', 'none', o(8)) + K.p('M-42 -76L-34 -104M42 -76L34 -104', 'none', K.o(3, '', '#ffffff')) + K.p('M-22 -40H22V-14Q0 -4 -22 -14Z', f('#c5ea4a', '#eee'), o(3));
  // Le bras au chiffon, le bras au vaporisateur, en gants de caoutchouc.
  s += tube('M-66 -72Q-112 -52 -120 -84', 25, N) + K.p('M-136 -84L-104 -80L-106 -102L-134 -106Z', f('#ff7a66', '#ddd'), o(3.4)) + K.p('M-138 -104C-146 -132 -132 -144 -120 -144C-106 -144 -98 -128 -102 -102Z', f('#ff7a66', '#ddd'), o());
  s += K.p('M-128 -138C-160 -132 -176 -158 -166 -178C-150 -172 -146 -186 -128 -182C-112 -190 -96 -178 -94 -160C-88 -146 -106 -136 -128 -138Z', f('#fff3b0'), o()) + K.p('M-150 -166q10 12 22 6M-112 -172q-4 10 6 14', 'none', o(2.6));
  s += tube('M66 -72Q108 -62 112 -100', 25, N) + K.p('M96 -96L128 -98L128 -118L96 -118Z', f('#ff7a66', '#ddd'), o(3.4));
  s += K.g(114, -138, K.p('M-20 26V-8Q-20 -22 -8 -26V-36H12V-26Q24 -22 24 -8V26Q24 34 16 34H-12Q-20 34 -20 26Z', f('#9fe0f0'), o()) + K.p('M-34 -52H18V-36H-10L-14 -28H-20L-18 -38L-34 -40Z', f('#ff7a66', '#ccc'), o(3.4)) + K.r(-13, -8, 30, 24, '#ffffff', 4, o(2.6)) + K.p('M2 -4l4 6l-4 6l-4 -6z', f('#c5ea4a', '#ddd'), o(2)), 1, 6) + K.p('M94 -114C90 -134 100 -140 116 -138C132 -138 136 -128 130 -112Z', f('#ff7a66', '#ddd'), o()) + K.p('M100 -127h26', 'none', o(2.6));
  s += K.p('M72 -196l-18 -8M72 -184l-20 0M76 -208l-14 -14', 'none', K.o(4, '', nb ? '#111' : '#2c8a63'));
  // La tête : le nez en croissant, le sourire satisfait.
  s += K.p('M-58 -168C-62 -226 62 -226 58 -168C56 -122 28 -96 0 -96C-28 -96 -56 -122 -58 -168Z', P, o()) + [-1, 1].map(g => K.ro(g * 24, -164, 13, '#ffffff', o(3)) + K.ro(g * 24 + 3, -162, 5.5, E, rien) + K.p(`M${g * 24 - 16} -180q16 -10 32 0`, 'none', o(4))).join('') + (nb ? '' : K.ro(-40, -140, 8, '#ff7a66', 'stroke="none" opacity=".5"') + K.ro(40, -140, 8, '#ff7a66', 'stroke="none" opacity=".5"')) + K.p('M-6 -160C-2 -150 -30 -142 -34 -130C-20 -124 -2 -128 6 -140', P, o(3.4)) + K.ro(-20, -136, 2.6, E, rien) + K.p('M-12 -114Q12 -100 32 -122', 'none', o(4)) + K.p('M28 -128l8 6', 'none', o(3.4));
  // Le chapeau, amidonné, son ruban et sa pince à linge.
  s += K.p('M-128 -196C-90 -218 90 -218 128 -196C96 -172 -96 -172 -128 -196Z', N, o()) + K.p('M-64 -204C-46 -260 -40 -310 14 -372C40 -384 60 -366 52 -350C36 -350 40 -330 44 -310C52 -272 58 -240 66 -204C30 -190 -30 -190 -64 -204Z', N, o()) + K.p('M-62 -210C-30 -196 32 -196 64 -210L58 -234C30 -222 -26 -222 -53 -234Z', f('#c5ea4a', '#fff'), o(3.4)) + K.r(-14, -236, 28, 30, f('#ffffff'), 4, o(3.4)) + (nb ? '' : K.p('M-20 -256Q-6 -306 16 -334', 'none', K.o(5, 'opacity=".5"', '#6f9a86')));
  // Le propre qui brille.
  return s + [[-112, -270, 20], [104, -290, 16], [-168, -218, 13], [150, -214, 14], [-84, -330, 12]].map(([x, y, r]) => K.p(etoile(x, y, r, 4, .3), f('#c5ea4a', '#ffffff'), o(3))).join(''); }

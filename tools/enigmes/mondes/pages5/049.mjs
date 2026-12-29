// L'ŒIL DU FAUCON — un œil peint en six morceaux qui valent un demi, un quart, un huitième, un seizième, un trente-deuxième, un soixante-quatrième. Trois petits yeux : quelle fraction est peinte ? Trois autres : combien manque-t-il pour faire 1 ?
// Les pièges : ajouter hauts et bas ; répondre ce qui est peint au lieu de ce qui manque ; additionner les morceaux effacés du cinquième œil (sept soixante-quatrièmes) alors que l'œil ENTIER ne fait pas 1 : il lui manque un soixante-quatrième, et c'est la dernière question.
// Unicité : verifier() additionne les morceaux peints DESSINÉS, prend le complément à 1 pour les trois derniers, et exige une seule case de la frise. Aucun fait d'histoire n'est affirmé : le découpage est une règle du jeu.
import { FR, frac } from '../maths.mjs';
import { RIEN, aplats, cherche, moins, n1, pareil, plus, suite } from '../outils-5-05.mjs';
const VALEUR = { blanc: [1, 2], iris: [1, 4], sourcil: [1, 8], coin: [1, 16], queue: [1, 32], larme: [1, 64] };
// Les six petits yeux : les morceaux peints, et si l'on cherche ce qui manque pour faire 1.
const YEUX = [[['blanc', 'sourcil'], false], [['iris', 'coin'], false], [['blanc', 'iris', 'queue'], false], [['iris', 'sourcil', 'coin'], true], [['blanc', 'iris', 'sourcil'], true], [Object.keys(VALEUR), true]];
const FRISE = [[[7, 8], 'N'], [[5, 16], 'C'], [[2, 10], 'P'], [[9, 16], 'I'], [[63, 64], 'A'], [[5, 8], 'S'], [[7, 64], 'L'], [[1, 8], 'B'], [[2, 20], 'O'], [[25, 32], 'R'], [[7, 16], 'U'], [[1, 64], 'E']];
const cherchee = ([L, manque]) => { const s = plus(...L.map(m => VALEUR[m])); return manque ? moins([1, 1], s) : s; };
// L'œil, en six tracés qui se touchent sans se mordre. Les deux paupières sont coupées en deux au ras de l'iris.
const TOP = [[-285, 10], [-180, -130], [150, -150], [275, -5]], BASP = [[275, -5], [170, 70], [-120, 110], [-285, 10]];
const coupe = ([a, b, c, d]) => { const m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], ab = m(a, b), bc = m(b, c), cd = m(c, d), x = m(ab, bc), y = m(bc, cd), z = m(x, y); return [[a, ab, x, z], [z, y, cd, d]]; }, P = (p) => p.map(n1).join(' ');
const [T1, T2] = coupe(TOP), [B1, B2] = coupe(BASP), cub = (L) => `C${P(L[1])} ${P(L[2])} ${P(L[3])}`;
const TRACES = { sourcil: 'M-292 -104C-200 -190 -60 -226 60 -216C160 -206 240 -172 306 -128L288 -88C226 -128 150 -160 55 -168C-60 -176 -180 -146 -270 -68Z', blanc: `M${P(T1[0])}${cub(T1)}A87 87 0 0 0 ${P(B2[0])}${cub(B2)}Z`, coin: `M${P(T2[0])}${cub(T2)}${cub(B1)}A87 87 0 0 0 ${P(T2[0])}Z`, iris: `M${P(T1[3])}A87 87 0 1 1 ${P(B2[0])}A87 87 0 1 1 ${P(T1[3])}Z`, larme: 'M-112 98Q-70 108 -34 104C-36 160 -46 210 -66 244Q-78 254 -86 240C-90 190 -100 140 -112 98Z', queue: 'M22 100Q50 100 74 94C92 156 150 200 214 200C216 158 258 132 290 150C332 174 322 246 262 252C146 262 48 200 22 100ZM250 186C240 196 250 214 264 208C282 198 270 170 250 186Z' };
// Un morceau effacé est en pointillés, et chaque bord commun n'est tracé qu'une fois : deux pointillés l'un sur l'autre faisaient un trait plein, et l'iris effacé avait l'air peint (un lecteur a trouvé sept huitièmes au premier œil).
const OUVERT = { blanc: `M${P(T1[0])}${cub(T1)}M${P(B2[0])}${cub(B2)}`, coin: `M${P(T2[0])}${cub(T2)}${cub(B1)}` }, VIDE = (L) => (L.includes('blanc') ? '' : `M${P(T1[3])}A87 87 0 0 0 ${P(B2[0])}`) + (L.includes('coin') ? '' : `M${P(T1[3])}A87 87 0 0 1 ${P(B2[0])}`);
export default { nom: 'L’œil du faucon', reponse: 'SCRIBE', dur: 3, maths: ['additionner des fractions', 'compléter à 1'], mecanisme: 'un œil en six morceaux', monde: 'un papyrus peint, bleu d’Égypte et or, gardé par deux faucons', source: '5e, chapitre 5',
  police: 'fraunces', polices: ['metamorphous'], C: { encre: '#2a1a0e', papyrus: '#f3e2b4', papyrus2: '#dfc17f', bleu: '#1f56ad', turquoise: '#2f9f9a', or: '#e5a823', brique: '#b8472a', creme: '#fffaea', corr: '#c2185b' },
  NB: { papyrus: '#ffffff', papyrus2: '#dddddd', bleu: '#8f8f8f', turquoise: '#8f8f8f', or: '#8f8f8f', brique: '#dddddd', creme: '#ffffff' },
  consigne: 'Le grand œil donne la valeur de ses six morceaux ; leur taille ne compte pas. Réponds pour chaque petit œil, trouve ta réponse dans la frise et écris sa lettre.',
  pouce: 'Avec quel dénominateur écrire à la fois un demi, un quart et un seizième ?',
  verifier: () => YEUX.map(y => cherche(FRISE, cherchee(y))).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, ME = 'metamorphous', { F, R: O, V, Q, T, L, D } = aplats(K, { trait: 3.6 });
    let s = K.fond(nb ? '#fff' : '#c98f45');
    // ── Le papyrus : ses fibres croisées, ses bords mangés, ses deux bordures peintes. ──
    const q = K.alea(49), bord = suite(33, i => `L${n1(24 + q(-6, 6))} ${20 + i * 48}`).join('') + suite(33, i => `L${n1(1026 + q(-6, 6))} ${1556 - i * 48}`).join('');
    s += nb ? '' : K.avec(K.fx.ombre(6, 10, 8, .45, '#3a1f08'), K.p('M24 16' + bord + 'Z', c('papyrus'), RIEN)); s += nb ? '' : K.dans('pap', `<path d="M24 16${bord}Z"/>`, K.r(0, 0, 1050, 1575, K.motif('fib1', 1050, 34, '<path d="M0 5H1050M0 19H1050" stroke="#d9b973" stroke-width="3" opacity=".45"/><path d="M0 12H1050M0 28H1050" stroke="#fff6da" stroke-width="3" opacity=".7"/>'), 0, RIEN) + K.r(0, 0, 1050, 1575, K.motif('fib2', 46, 1575, '<path d="M9 0V1575M31 0V1575" stroke="#c9a45c" stroke-width="2" opacity=".28"/>'), 0, RIEN));
    s += [40, 1010].map(x => K.p(`M${x} 26V1550`, 'none', K.o(nb ? 2.4 : 14, '', nb ? '#999' : '#1f56ad')) + D(suite(39, i => K.r(x - 7, 30 + i * 40, 14, 9, i % 2 ? '#e5a823' : '#b8472a', 0, RIEN)).join(''))).join('');
    // ── Le titre, entre deux ailes. ──
    s += K.t(525, 112, 'L’œil du faucon', 80, { F: ME, f: nb ? '#111' : '#1f56ad' });
    s += K.ro(114, 108, 42, nb ? '#fff' : c('or'), K.o(4)) + K.ro(114, 108, 34, 'none', K.o(2.4)) + K.t(114, 110, K.n, 42, { w: 800 });
    s += K.points(894, 108, { pas: 38, signe: (x, y, p) => K.p(`M${x} ${y + 26}V${y + 2}M${x - 11} ${y + 9}H${x + 11}`, 'none', K.o(7, '', nb ? '#111' : p ? '#b8472a' : '#2a1a0e')) + K.ov(x, y - 11, 9, 13, 'none', K.o(6, '', nb ? '#111' : p ? '#b8472a' : '#2a1a0e')) + (p ? K.ov(x, y - 11, 6, 10, nb ? '#111' : '#b8472a', RIEN) : '') });
    s += K.consigne(70, 156, 910, 140, { z: 34, w: 600, lh: 1.24, a: 'center', v: 'center' });
    // ── Le grand œil, ses six morceaux et leurs six fractions. ──
    // Les mêmes couleurs dans le modèle et dans les petits yeux : un lecteur cherchait la larme rouge dans un modèle où elle était jaune.
    const COUL = nb ? {} : { sourcil: '#1f56ad', blanc: '#e5a823', iris: '#1f56ad', coin: '#e5a823', queue: '#2f9f9a', larme: '#d0573a' }, GP = '#c2c2c2', OX = 520, OY = 512, KO = .88;
    s += K.g(OX, OY, ['sourcil', 'blanc', 'coin', 'iris', 'queue', 'larme'].map(m => K.p(TRACES[m], COUL[m] || GP, K.o(7, 'fill-rule="evenodd"'))).join('') + K.ro(0, -18, 58, nb ? '#fff' : '#fffaea', K.o(5)), KO);
    const val = (m, x, y, z = 44) => frac(K, x, y, ...VALEUR[m], z, { w: 800 }), bulle = (m, x, y, X, Y) => K.p(`M${x} ${y}L${X} ${Y}`, 'none', K.o(3.6)) + K.ro(X, Y, 6, E, RIEN) + K.r(x - 40, y - 54, 80, 108, nb ? '#fff' : '#fffaea', 26, K.o(4)) + val(m, x, y, 42);
    s += val('iris', OX, OY - 16, 40) + val('blanc', OX - 126, OY - 12, 42) + val('coin', OX + 124, OY - 16, 37);
    s += bulle('sourcil', OX - 330, OY - 142, OX - 170, OY - 142) + bulle('queue', OX + 336, OY + 104, OX + 262, OY + 150) + bulle('larme', OX - 162, OY + 148, OX - 75, OY + 152);
    // ── Les deux faucons, sur leur socle. ──
    s += K.g(142, 722, faucon(K), .84) + K.g(914, 534, faucon(K), .72, 0, -.72);
    // ── Les six petits yeux, une question par rang. ──
    const petit = (L3) => ['sourcil', 'blanc', 'coin', 'iris', 'queue', 'larme'].map(m => ({ m, on: L3.includes(m) })).sort((a, b) => a.on - b.on).map(({ m, on }) => on ? K.p(TRACES[m], COUL[m] || GP, K.o(9, 'fill-rule="evenodd"')) + (m === 'iris' ? K.ro(0, -18, 40, nb ? '#fff' : '#fffaea', K.o(8)) : '') : K.p(m === 'iris' ? VIDE(L3) : m === 'blanc' || m === 'coin' ? OUVERT[m] : TRACES[m], 'none', K.o(7, 'stroke-dasharray="3 17"', nb ? '#666' : '#7a5a2a'))).join('');
    const RY = [742, 958], QU = ['Combien vaut ce qui est peint ?', 'Combien manque-t-il pour faire 1 ?'];
    s += RY.map((y, r) => K.r(66, y, 918, 208, nb ? '#fff' : '#fffaea', 12, K.o(4)) + D(K.r(66, y, 918, 208, r ? '#cfe6de' : '#fbe9b4', 12, 'stroke="none" opacity=".55"') + K.r(66, y, 918, 208, 'none', 12, K.o(4))) + K.p(`M66 ${y + 46}H984M372 ${y + 46}V${y + 208}M678 ${y + 46}V${y + 208}`, 'none', K.o(3)) + K.t(525, y + 25, QU[r], 34, { w: 800 })).join('');
    s += YEUX.map(([L3], i) => { const x = 219 + (i % 3) * 306, y = RY[i / 3 | 0]; return K.g(x + 14, y + 122, petit(L3), .318) + K.ro(x - 122, y + 80, 25, nb ? '#111' : E, RIEN) + K.t(x - 122, y + 82, i + 1, 36, { w: 800, f: '#ffffff' }); }).join('');
    // ── La frise : douze cases, une fraction, une lettre. ──
    const FY = 1180, w = 918 / 12; s += K.r(66, FY, 918, 136, nb ? '#fff' : '#fffaea', 0, K.o(4)) + D(suite(12, i => i % 2 ? '' : K.r(66 + i * w, FY, w, 136, '#f7dc94', 0, RIEN)).join('')) + FRISE.map(([[a, b], l], i) => { const x = 66 + (i + .5) * w; return (i ? K.li(x - w / 2, FY, x - w / 2, FY + 136, 3) : '') + frac(K, x, FY + 40, a, b, 32, { w: 700 }) + K.p(`M${x - w / 2} ${FY + 84}H${x + w / 2}`, 'none', K.o(3)) + K.t(x, FY + 111, l, 42, { w: 900 }) + (YEUX.some(y => pareil(cherchee(y), [a, b])) ? K.corr(K.r(x - w / 2 + 3, FY + 3, w - 6, 130, 'none', 4, K.o(7, '', K.ROUGE))) : ''); }).join('') + K.r(66, FY, 918, 136, 'none', 0, K.o(4));
    // ── Le brouillon, à gauche ; les cases, à droite. ──
    s += K.r(66, 1332, 336, 162, '#ffffff', 8, K.o(3, 'stroke-dasharray="9 8"', nb ? '#888' : '#8a6a35')) + K.t(84, 1354, 'brouillon', 28, { a: 'start', i: 1, f: nb ? '#666' : '#7a5a2a' });
    s += nb ? '' : K.grain(.14, '#5a3510');
    return s + K.cases(1402, { cote: 80, jeu: 14, x: 709, z: 64, dessin: (x, y, k, i) => K.r(x, y, k, k, '#fff', 4, K.o(4)) + K.ro(x + k / 2, y - 32, 22, nb ? '#111' : E, RIEN) + K.t(x + k / 2, y - 31, i + 1, 30, { w: 800, f: '#ffffff' }) }) + K.pied({ z: 20, w: 600 }); },
  etapes: [`1 : ${FR(4, 8)} + ${FR(1, 8)} = ${FR(5, 8)}. 2 : ${FR(4, 16)} + ${FR(1, 16)} = ${FR(5, 16)}. 3 : ${FR(16, 32)} + ${FR(8, 32)} + ${FR(1, 32)} = ${FR(25, 32)}.`, `4 : le total peint est ${FR(7, 16)}, il manque ${FR(9, 16)}. 5 : ${FR(7, 8)}, il manque ${FR(1, 8)}.`, `6 : tout est peint, et pourtant ${FR(32, 64)} + ${FR(16, 64)} + ${FR(8, 64)} + ${FR(4, 64)} + ${FR(2, 64)} + ${FR(1, 64)} = ${FR(63, 64)} : il manque encore ${FR(1, 64)} !`, 'Qui savait compter ainsi ? Le SCRIBE.'] };
/** Un faucon de profil, tourné vers la droite, sur son socle ; le bas du socle en (0, 0), haut de 290. */
function faucon(K) { const nb = K.nb, E = K.encre, o = (e = 4.4) => K.o(e), f = (h, g = '#ffffff') => nb ? g : h, B = f('#1f56ad', '#dddddd'), G = f('#e5a823');
  return K.p('M-62 0V-26H62V0ZM-50 -26V-40H50V-26Z', f('#b8472a', '#eeeeee'), o()) + K.p('M-14 -72V-42M10 -78V-42', 'none', o(13)) + K.p('M-14 -72V-44M10 -78V-44', 'none', K.o(5, '', G)) + K.p('M-22 -42h22M2 -42h24', 'none', o(6))
    + K.p('M-48 -84L-74 -36H-40L-12 -78Z', B, o()) + K.p('M-50 -80C-78 -150 -50 -206 -16 -226C30 -238 52 -204 44 -160C38 -110 22 -80 -4 -66Q-30 -58 -50 -80Z', f('#fffaea'), o()) + K.p('M-54 -70C-92 -140 -64 -204 -26 -212C6 -200 6 -140 -24 -86L-62 -40Q-66 -56 -54 -70Z', B, o())
    + K.p('M-54 -168Q-30 -160 -8 -170M-64 -142Q-36 -132 -10 -142M-66 -116Q-40 -106 -18 -114M-60 -90Q-44 -82 -28 -88', 'none', K.o(4, '', f('#e5a823', '#111'))) + K.p('M20 -176l8 10M26 -150l8 8M14 -132l8 8M22 -112l6 6', 'none', o(3.4))
    + K.p('M-24 -222C-34 -270 -6 -292 22 -290C52 -288 62 -262 54 -238C48 -214 24 -206 4 -208Q-18 -210 -24 -222Z', B, o()) + K.p('M50 -268C80 -268 90 -244 78 -224C74 -236 64 -238 52 -238Z', G, o()) + K.p('M-2 -246C10 -262 34 -262 44 -248C32 -236 10 -236 -2 -246Z', f('#fffaea'), o(3)) + K.ro(22, -249, 6.5, E, 'stroke="none"') + K.p('M20 -238C18 -226 22 -218 28 -212M8 -240C2 -230 -6 -226 -14 -228', 'none', o(4))
    + K.p('M-18 -214Q12 -196 46 -212L42 -196Q12 -180 -20 -200Z', G, o(3.4)); }

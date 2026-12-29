// LA PART DU MENTEUR — cinq soirs, cinq pizzas entières ; chaque soir quatre ratons avouent leur part, et un seul ment : il a mangé le DOUBLE de ce qu'il avoue. La pizza a disparu tout entière, donc ce qui manque pour aller à 1, c'est juste sa part avouée, une seconde fois.
// Les pièges : ajouter les hauts et les bas ; chercher qui a dit la plus grande part, ou la plus petite ; oublier de simplifier ce qui manque (2/12 est le 1/6 du voleur R).
// Unicité : verifier() essaie chaque voleur comme menteur, chaque soir : un seul double fait le compte exact de 1. Avec les cinq lettres O, D, A, P, R, aucun autre mot de cinq lettres n'existe : RADAR est seul au dictionnaire.
import { FR, RIEN, alea, casesA, colonne, courbe, crayon, exige, irr, moins, n1, pareil, plus, seul, signee, suite } from '../outils-7-03.mjs';
const VOLEURS = [...'ODAPR'], SOIRS = [[[1, 4], [1, 12], [1, 3], null, [1, 6]], [[3, 10], null, [1, 5], [1, 20], [1, 4]], [[1, 3], [1, 8], [1, 4], [1, 6], null], [null, [2, 15], [1, 6], [1, 3], [1, 5]], [[1, 6], [1, 3], null, [1, 18], [2, 9]]];
const avoue = (S) => plus(...S.filter(Boolean)), menteur = (S) => { exige(S.filter(Boolean).length === 4, 'quatre voleurs par soir'); return seul(suite(5, i => i), i => S[i] && pareil(plus(avoue(S), S[i]), [1, 1]), 'menteur'); };
export default { nom: 'La part du menteur', reponse: 'RADAR', dur: 3, maths: ['additionner des fractions, complément à 1, raisonner'], mecanisme: 'un menteur par soir, sa part doublée', monde: 'une planque sous un pont, la nuit, une bande de ratons et leur pizza géante', source: '4e, chapitre 3',
  police: 'dm-sans', polices: ['chango'], C: { encre: '#1c1a24', nuit: '#1f3b46', brique: '#a5573f', lampe: '#ffd76e', creme: '#fff3dc', tomate: '#e4472e', fromage: '#ffc545', raton: '#9aa3ad', corr: '#c1003f' },
  NB: { nuit: '#ffffff', brique: '#ffffff', lampe: '#ffffff', creme: '#ffffff', tomate: '#ffffff', fromage: '#ffffff', raton: '#dddddd' },
  consigne: 'Chaque soir, une pizza entière disparaît. Quatre voleurs avouent leur part, mais un seul ment : il a mangé le double de ce qu’il avoue. Trouve le menteur de chaque soir et écris sa lettre.',
  pouce: 'Ajoute les parts avouées. Ce qui manque pour faire 1, qui l’a mangé en cachette ?',
  verifier: () => SOIRS.map(S => VOLEURS[menteur(S)]).join(''),
  feuille(K) { const nb = K.nb, c = K.c, T = 'chango', { F, Fr, Fq, C, D } = crayon(K, 4), CL = nb ? '#111' : c('creme'), E = K.encre;
    let s = K.fond(nb ? '#fff' : K.degrade('nuit', [[0, '#16303b'], [.3, '#2b5a63'], [.42, '#1f3b46'], [1, '#17262f']]));
    // Le pont : deux culées de brique et l'arche ; la nuit dessous.
    s += C(K.ro(700, 300, 330, K.degrade('halo', [[0, '#ffd76e', .5], [1, '#ffd76e', 0]], 'rond'), RIEN));
    const arche = 'M-40 -40H1090V470H1030C1030 190 820 30 525 30S20 190 20 470H-40Z';
    s += (nb ? K.p(arche, '#ffffff', K.o(4)) : K.p(arche, K.motif('briques', 72, 44, '<rect width="72" height="44" fill="#a5573f"/><path d="M0 0H72M0 22H72M18 0V22M54 22V44" stroke="#7d3d2c" stroke-width="3.5" fill="none"/>'), K.o(5)));
    const arc = (r, q) => `M${525 - 505 * r} 470C${525 - 505 * r} ${470 - 280 * r} ${525 - 295 * r} ${470 - 440 * r} 525 ${470 - 440 * r}S${525 + 505 * r} ${470 - 280 * r} ${525 + 505 * r} 470${q}`;
    s += D(arc(1.045, ''), 46, E, '#111111') + D(arc(1.045, ''), 38, '#d08a66', '#ffffff') + suite(23, i => { const u = (i + 1) / 24, k = u < .5 ? 0 : 1, t = k ? u * 2 - 1 : u * 2, P = (r) => { const p0 = k ? [0, -440] : [-505, 0], p1 = k ? [295, -440] : [-505, -280], p2 = k ? [505, -280] : [-295, -440], p3 = k ? [505, 0] : [0, -440], w = [(1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3]; return [0, 1].map(d => (d ? 470 : 525) + r * (w[0] * p0[d] + w[1] * p1[d] + w[2] * p2[d] + w[3] * p3[d])).map(n1).join(' '); }; return D(`M${P(1.005)}L${P(1.085)}`, 3.6); }).join('');
    s += K.t(124, 146, 'La part', 64, { F: T, a: 'start', f: nb ? '#fff' : c('lampe'), q: `stroke="${E}" stroke-width="${nb ? 6 : 10}" stroke-linejoin="round" paint-order="stroke"` }) + K.t(100, 222, 'du menteur', 64, { F: T, a: 'start', f: nb ? '#fff' : c('lampe'), q: `stroke="${E}" stroke-width="${nb ? 6 : 10}" stroke-linejoin="round" paint-order="stroke"` });
    s += K.g(812, 270, pizza(K), .93);
    s += K.consigne(66, 282, 540, 260, { z: 33, w: 600, lh: 1.2, v: 'top', f: CL });
    s += Fr(494, 140, 34, c('tomate')) + K.t(494, 142, K.n, 38, { w: 800, f: nb ? '#111' : c('creme') }) + suite(3, i => K.g(550 + i * 32, 142, part(K, i < K.dur))).join('');
    // ── Le carton de pizza : les aveux des cinq soirs. ──
    const X = 56, Y = 566, L = [92, 116, 116, 116, 116, 116, 133, 133], H = 98, x = (k) => X + L.slice(0, k).reduce((a, b) => a + b, 0);
    s += Fq(X - 14, Y - 14, 966, 640, nb ? '#fff' : '#d9a66b', 14) + Fq(X, Y, 938, 612, c('creme'), 8) + C(K.r(x(6), Y + 122, 266, 490, '#ffffff', 0, RIEN));
    VOLEURS.forEach((l, i) => { const m = x(i + 1) + 58; s += K.g(m - 12, Y + 58, raton(K, i), .72) + Fr(m + 32, Y + 92, 23, c('lampe')) + K.t(m + 32, Y + 94, l, 36, { w: 800 }); });
    s += K.txt(x(6) + 6, Y + 10, 118, 104, 'total avoué', { z: 30, w: 700, a: 'center', v: 'center', lh: 1.1 }) + K.txt(x(7) + 5, Y + 10, 120, 104, 'il manque', { z: 30, w: 700, a: 'center', v: 'center', lh: 1.1 });
    SOIRS.forEach((S, r) => { const y = Y + 122 + r * H; s += K.li(X, y, X + 938, y, r ? 2.6 : 4) + K.t(x(0) + 46, y + 30, 'soir', 30, { w: 600 }) + K.t(x(0) + 46, y + 67, r + 1, 42, { w: 800 }); const v = menteur(S);
      S.forEach((f, i) => { const m = x(i + 1) + 58; s += f ? signee(K, m, y + H / 2, f, 36, { w: 600, ec: .58 }) : K.t(m, y + H / 2, 'absent', 28, { w: 400, i: true, f: nb ? '#666' : '#8a7a63' }); if (i === v) s += K.corr(K.ro(m, y + H / 2, 45, 'none', K.o(6, '', K.ROUGE))); });
      s += K.corr(signee(K, x(6) + 66, y + H / 2, avoue(S), 36, { w: 700, ec: .58, f: K.ROUGE }) + signee(K, x(7) + 66, y + H / 2, moins([1, 1], avoue(S)), 36, { w: 700, ec: .58, f: K.ROUGE })); });
    s += suite(7, k => K.li(x(k + 1), Y, x(k + 1), Y + 612, k === 5 ? 4 : 2.6)).join('') + K.r(X, Y, 938, 612, 'none', 8, K.o(4));
    // ── Le brouillon, le coupable, les cases. ──
    s += Fq(56, 1214, 412, 264, nb ? '#fff' : '#fffaf0', 10) + K.t(76, 1238, 'brouillon', 28, { w: 500, a: 'start', f: nb ? '#777' : '#8a7a63' });
    s += K.g(734, 1338, coupable(K), .9);
    s += suite(5, i => K.t(533 + i * 98, 1364, i + 1, 34, { w: 800, f: CL })).join('') + casesA(K, suite(5, i => [490 + i * 101, 1388]), { cote: 88, rx: 8, z: 68, e: 4.5 });
    return s + K.pied({ z: 19.5, w: 500, f: CL }); },
  etapes: [`Le menteur a mangé deux fois sa part avouée : ce qui manque pour aller à 1 est donc égal à cette part.`, `1 : total ${FR(10, 12)} = ${FR(5, 6)}, il manque ${FR(1, 6)} (R). 2 : total ${FR(16, 20)} = ${FR(4, 5)}, il manque ${FR(1, 5)} (A). 3 : total ${FR(21, 24)} = ${FR(7, 8)}, il manque ${FR(1, 8)} (D). 4 : total ${FR(25, 30)} = ${FR(5, 6)}, il manque ${FR(1, 6)} (A). 5 : total ${FR(14, 18)} = ${FR(7, 9)}, il manque ${FR(2, 9)} (R).`, 'Le mot est RADAR. O et P sont honnêtes… à leur façon.'] };
/** Une petite part de pizza, pour la difficulté. */
function part(K, p) { return K.p('M0 18L-14 -10Q0 -20 14 -10Z', p ? (K.nb ? '#777' : K.c('fromage')) : K.nb ? '#fff' : '#1f3b46', K.o(3, '', K.nb ? '#111' : K.c('creme'))); }
/** La pizza géante, entière, vue de dessus ; de rayon 186. Trois pattes gantées de noir s'en approchent. */
function pizza(K) { const nb = K.nb, { F, Fr, Fv, D, C } = crayon(K, 4), q = alea(12), bord = (r, a, g, m = 40) => { const u = alea(g); return 'M' + suite(m, i => { const t = i / m * 2 * Math.PI, R = r + u(-a, a); return `${n1(R * Math.cos(t))} ${n1(R * Math.sin(t))}`; }).join('L') + 'Z'; }; let s = '';
  s += F(bord(188, 3, 3), '#d98d44') + C(suite(26, i => { const t = i / 26 * 6.283 + .1; return K.ro(179 * Math.cos(t), 179 * Math.sin(t), q(3, 7), '#b96b2c', 'stroke="none" opacity=".6"'); }).join('')) + F(bord(166, 4, 5), K.c('tomate')) + F(bord(155, 6, 8, 34), K.c('fromage'));
  const pep = [[-84, -78], [20, -112], [102, -44], [-20, -22], [-116, 24], [74, 62], [-46, 92], [26, 122], [118, 34]], P = [];
  s += pep.map(([x, y]) => Fr(x, y, 25, K.c('tomate'), '#e4e4e4', 3.6) + C(K.ro(x - 8, y - 7, 4, '#ff8f73', RIEN) + K.ro(x + 8, y + 5, 3.4, '#b92e1c', RIEN) + K.ro(x + 3, y - 11, 2.8, '#b92e1c', RIEN))).join('');
  s += [[-34, -84, 20], [56, -8, 80], [-72, -18, -30], [-86, 78, 40], [30, 44, -50], [66, -86, 10], [-10, 62, 100]].map(([x, y, a]) => K.g(x, y, F('M0 -17C11 -10 12 6 0 17C-12 6 -11 -10 0 -17Z', '#4f9a5b', '#ffffff', 3) + D('M0 -10V11', 2.2, '#2f6b3b', '#888888'), 1, a)).join('') + [[-104, -36], [44, 92], [-6, -62], [88, 6], [-60, 46], [6, 12]].map(([x, y]) => Fr(x, y, 9, '#3a3344', '#777777', 3) + K.ro(x, y, 3, K.c('fromage'), RIEN)).join('');
  // Les pattes : le bras gris sort du bord de la page.
  const patte = (x, y, a) => K.g(x, y, F('M-23 200V6C-23 -20 23 -20 23 6V200Z', K.c('raton')) + D('M-23 66H23M-23 106H23', 11, '#5d6671', '#888888') + F('M-25 16C-34 -8 -26 -26 -18 -26C-12 -42 -2 -44 2 -32C8 -44 18 -42 18 -28C28 -28 34 -8 25 16Q0 26 -25 16Z', '#2b2733', '#777777'), 1, a);
  return s + patte(170, 58, -62) + patte(-60, 190, 14); }
/** La tête d'un raton, de face, large de 120 : le masque est le sien ; seul le couvre-chef change. */
function raton(K, i) { const nb = K.nb, { F, Fr, Fv, D } = crayon(K, 4), P = K.c('raton'), M = '#3b3947', B = '#ffffff'; let s = '';
  s += [-1, 1].map(g => F(`M${g * 26} -34L${g * 50} -58Q${g * 58} -40 ${g * 50} -16Z`, P) + F(`M${g * 36} -34L${g * 48} -47L${g * 48} -26Z`, B, '#ffffff', 2.8)).join('');
  s += F('M0 -46C36 -46 52 -24 58 4C52 30 26 46 0 46S-52 30 -58 4C-52 -24 -36 -46 0 -46Z', P);
  s += F('M0 -22C22 -26 46 -16 52 6C44 22 22 22 8 12L0 -4L-8 12C-22 22 -44 22 -52 6C-46 -16 -22 -26 0 -22Z', M, '#bbbbbb', 3) + F('M0 0C14 8 24 20 20 32C14 42 -14 42 -20 32C-24 20 -14 8 0 0Z', B, '#ffffff', 3.2) + D('M-48 -14Q-30 -34 -8 -26M48 -14Q30 -34 8 -26', 5.5, B, '#ffffff');
  s += [-1, 1].map(g => Fr(g * 25, -1, 9.5, B, B, 2.6) + K.ro(g * 25 + 2, 0, 5, K.encre, RIEN)).join('') + F('M-8 17Q0 11 8 17Q6 26 0 26T-8 17Z', K.encre, '#111111', 2) + D('M0 27V32M-8 35Q0 38 8 32', 3);
  if (i === 0) s += F('M-40 -34C-38 -68 38 -68 40 -34Q0 -46 -40 -34Z', '#e4472e', '#ffffff') + F('M34 -42Q64 -46 70 -34Q54 -28 38 -32Z', '#e4472e', '#dddddd');
  if (i === 1) s += K.g(0, -48, F('M-4 0L-30 -16V16ZM4 0L30 -16V16Z', '#ffc545', '#ffffff') + Fr(0, 0, 8, '#ffc545', '#dddddd'));
  if (i === 2) s += [-1, 1].map(g => K.ro(g * 25, -1, 17, 'none', K.o(4.4, '', nb ? '#111' : '#ffc545'))).join('') + D('M-8 -3Q0 -8 8 -3', 4.4, '#ffc545');
  if (i === 3) s += F('M-42 -30C-44 -72 44 -72 42 -30Z', '#4fa39a', '#ffffff') + F('M-46 -40Q0 -54 46 -40V-26Q0 -40 -46 -26Z', '#ffffff') + Fr(0, -64, 8, '#ffffff');
  if (i === 4) s += F('M-32 -40C-34 -76 34 -76 32 -40Z', '#4a4458', '#bbbbbb') + F('M-52 -38Q0 -52 52 -38Q40 -26 0 -34T-52 -38Z', '#4a4458', '#bbbbbb');
  return s; }
/** Le coupable d'un autre soir : il sifflote, une part cachée derrière lui. Les pieds en (0, 0), haut de 140. */
function coupable(K) { const nb = K.nb, { F, Fr, Fv, D, C } = crayon(K, 4), P = K.c('raton'); let s = '';
  // La queue annelée, puis la part et son fromage qui file.
  s += D('M-34 -22C-84 -8 -112 -30 -122 -66', 34, K.encre) + D('M-34 -22C-84 -8 -112 -30 -122 -66', 26, P, '#ffffff') + D('M-62 -30l-4 26M-88 -36l-12 24M-108 -52l-20 14', 9, '#3b3947', '#888888');
  s += K.g(66, -50, F('M-8 -26L62 -8Q70 14 50 28L-14 10Z', K.c('fromage')) + F('M62 -8Q70 14 50 28L42 24Q60 10 52 -10Z', '#d98d44', '#dddddd') + Fr(24, 4, 8, K.c('tomate'), '#dddddd', 3) + D('M10 14V28M28 20V40', 4, '#ffc545', '#999999'), 1, 6);
  s += F('M-34 -60C-46 -20 -40 -4 -24 -2H24C40 -4 46 -20 34 -60Z', P) + F('M-18 -52C-26 -22 -18 -10 0 -10S26 -22 18 -52Z', '#ffffff') + D('M34 -56Q56 -50 62 -40', 12, K.encre) + D('M34 -56Q56 -50 62 -40', 6, P, '#ffffff') + [-1, 1].map(g => Fv(g * 20, -3, 17, 8, '#3b3947', '#bbbbbb')).join('');
  s += K.g(0, -92, raton(K, 9), .9);
  // Les notes qu'il siffle.
  return s + [[-86, -118, 1], [-122, -132, .8]].map(([x, y, k]) => K.g(x, y, K.p('M0 0V-26L18 -30V-4', 'none', K.o(4, '', nb ? '#111' : '#ffd76e')) + K.ov(-5, 1, 6, 4.6, nb ? '#111' : '#ffd76e', RIEN) + K.ov(13, -3, 6, 4.6, nb ? '#111' : '#ffd76e', RIEN), k)).join(''); }

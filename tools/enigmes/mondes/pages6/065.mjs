// LE MÈTRE DES LILLIPUTIENS — trois rubans, de 0 à 2, partagés en quarts, en cinquièmes, en sixièmes, SANS que ce soit écrit. Sept fractions : le dénominateur choisit le ruban, le numérateur compte les parts depuis 0.
// Le piège : compter les traits au lieu des parts. Entre 0 et 1, le ruban des sixièmes montre cinq petits traits ; l'élève qui y cherche sept cinquièmes lit N au lieu de M, et n'écrit plus un mot.
// Unicité : les sept fractions sont irréductibles, de dénominateurs 4, 5 ou 6 : chacune n'a sa place que sur un ruban (verifier() la cherche sur les trois, à partir des abscisses dessinées).
import { FR, crayon, doux, exige, frac, oval, RIEN, semis, seul, suite, titre } from '../outils-6-07.mjs'; import { grave } from '../outils-2F.mjs';
const X0 = 102, X1 = 948, RUBANS = [[6, 'TSAUR NECOD'], [4, 'SEO LAB'], [5, 'AEUS TMOI']], FR7 = [[7, 6], [3, 4], [7, 5], [7, 4], [5, 6], [9, 5], [5, 4]];
const px = (v) => X0 + (X1 - X0) * v / 2, points = RUBANS.flatMap(([n, L], r) => suite(2 * n - 1, i => ({ r, n, k: i + 1, l: L[i], x: px((i + 1) / n) }))).filter(p => p.l !== ' ');
const place = ([a, b]) => seul(points, p => Math.abs(p.x - px(a / b)) < 1, `la place de ${a} sur ${b}`), YR = (r) => 752 + r * 134;
export default { nom: 'Le mètre des Lilliputiens', reponse: 'NOMBRIL', dur: 2, maths: ['placer une fraction sur une demi-droite graduée'], mecanisme: 'choisir le ruban, compter les parts', monde: 'une gravure ancienne : un géant ronfle sur la plage, de minuscules arpenteurs', source: '6e, chapitre 7',
  police: 'im-fell-english', polices: ['playfair-display'], C: { encre: '#1f2b49', papier: '#f6ead0', bleu: '#7d9db8', corail: '#dd7257', peau: '#f3cfa8', sable: '#ecd7a6', corr: '#c4123f' }, NB: { papier: '#ffffff', bleu: '#dddddd', corail: '#ffffff', peau: '#ffffff', sable: '#ffffff' },
  consigne: 'Sur chaque ruban, les parts sont égales. Trouve la place de chaque fraction et écris sa lettre.', pouce: 'En combien de parts l’unité est-elle coupée ? Compte les parts, pas les traits.',
  verifier: () => { exige(RUBANS.every(([n, L]) => L.length === 2 * n - 1 && L[n - 1] === ' '), 'une lettre sur l’entier 1'); return FR7.map(f => place(f).l).join(''); },
  marque: (K, i) => K.g(0, 0, K.p('M-8 48V88H8V48', '#fff', K.o(3)) + K.r(-46, -56, 92, 112, '#ffffff', 8, K.o(3.6)) + frac(K, 0, 0, FR7[i][0], FR7[i][1], 46, { F: 'playfair-display', w: 800 })),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, PF = 'playfair-display', { A, F, Fr, Fv, Fq, T, D, C } = crayon(K, 3.4), n1 = K.n1, H = K.hachures('hac', nb ? '#9a9a9a' : '#1f2b49', { pas: 7, e: 1.3, a: 52 }), H2 = K.hachures('hac2', nb ? '#bbbbbb' : '#1f2b49', { pas: 9, e: 1, a: 90 });
    let s = K.fond(c('papier'));
    // ── La mer au loin, un navire, des nuages gravés. ──
    s += suite(4, i => D(`M-40 ${444 + i * 13}q26 -8 52 0${'t52 0'.repeat(20)}`, 2, '#1f2b49', '#999999')).join('');
    s += K.g(930, 442, F('M-46 -14H44L30 8H-32Z', c('sable')) + D('M-14 -14V-82M16 -14V-70', 3) + F('M-14 -78Q12 -64 -14 -46Q-30 -62 -14 -78ZM-14 -44Q16 -30 -14 -18Q-34 -30 -14 -44ZM16 -66Q38 -52 16 -38Q4 -52 16 -66Z', '#ffffff', '#ffffff', 2.6), .92);
    s += [[90, 250, 1], [806, 322, .8]].map(([x, y, k]) => K.g(x, y, D('M-90 0Q-80 -26 -54 -20Q-40 -48 -8 -36Q20 -54 40 -26Q70 -30 80 -4', 2.6) + D('M-70 8H70M-50 18H46', 2, '#1f2b49', '#888888'), k)).join('');
    s += F('M-40 498Q200 482 520 496T1090 490V1640H-40Z', c('sable')) + semis(150, 0, 515, 1050, 90, 14, 4).map(([x, y, q]) => K.ro(x, y, 1.4 + q, nb ? '#aaa' : '#a58a55', RIEN)).join('');
    // ── Le géant : la tête à gauche, le nez au ciel, les souliers à droite. ──
    s += K.g(26, 588, geant(K, H, H2), 1);
    s += titre(K, 525, 100, 'Le mètre des', 92, { f: E }) + titre(K, 525, 208, 'Lilliputiens', 122, { f: nb ? '#111' : c('corail'), bord: '#1f2b49', be: 5 });
    s += [[232, 372, 30], [264, 334, 40], [306, 286, 54]].map(([x, y, z], i) => K.g(x, y, K.decor(K.t(0, 0, 'z', z, { F: PF, w: 800, i: true })), 1, -12 + i * 6)).join('');
    // ── Le numéro au cachet de cire, la difficulté en boutons. ──
    s += F(oval(934, 108, 50, 48), c('corail')) + Fr(934, 108, 37, 'none', 'none', 2.6) + K.t(934, 107, K.n, 48, { F: PF, w: 800 }) + K.points(894, 178, { pas: 40, signe: (x, y, p) => K.ro(x, y, 13, p ? (nb ? '#111' : c('corail')) : '#fff', K.o(3)) + K.ro(x, y, 6.5, 'none', K.o(2, '', p ? '#ffffff' : E)) });
    s += K.consigne(72, 608, 906, 124, { z: 46, lh: 1.16, v: 'center', a: 'center' });
    // ── Les trois rubans d'arpenteur, un trait par graduation, la lettre dessous. ──
    s += RUBANS.map(([n, L], r) => { const y = YR(r); let g = F(`M66 ${y}H984V${y + 108}H66Z`, '#ffffff') + F(`M66 ${y}H984V${y + 13}H66Z`, [c('bleu'), c('corail'), c('bleu')][r], '#dddddd', 2.6);
      g += suite(2 * n + 1, k => { const x = px(k / n), gros = k % n === 0; return K.p(`M${n1(x)} ${y + 13}v${gros ? 40 : 28}`, 'none', K.o(gros ? 7 : 4.4)) + (gros ? K.t(x, y + 79, k / n, 52, { F: PF, w: 900 }) : K.t(x, y + 72, L[k - 1], 44, { F: PF, w: 700 })); }).join('');
      return g + points.filter(p => p.r === r && FR7.some(f => place(f) === p)).map(p => K.corr(K.ro(p.x, y + 71, 31, 'none', K.o(6, '', K.ROUGE)))).join(''); }).join('');
    s += C(K.grain(.1, '#7a5a20'));
    s += K.cases(1344, { cote: 104, jeu: 28, z: 78, F: PF, marque: 84, dessin: (x, y, k) => K.r(x - 7, y - 7, k + 14, k + 14, nb ? '#fff' : c('papier'), 4, K.o(3)) + K.r(x, y, k, k, '#fff', 2, K.o(4)) });
    return s + K.pied({ z: 22, Ff: PF }); },
  etapes: [`Le dénominateur choisit le ruban : quatre parts de 0 à 1, ce sont des quarts. Le numérateur compte les parts à partir de 0.`, `Ruban du haut, les sixièmes : ${FR(7, 6)} (N), ${FR(5, 6)} (R). Ruban du milieu, les quarts : ${FR(3, 4)} (O), ${FR(7, 4)} (B), ${FR(5, 4)} (L). Ruban du bas, les cinquièmes : ${FR(7, 5)} (M), ${FR(9, 5)} (I).`, `Pas de panique : les arpenteurs sont tombés dans le NOMBRIL du géant !`] };
/** Le géant endormi, couché sur le dos ; le sable en y = 0, la tête à gauche ; mille de long. */
function geant(K, H, H2) { const nb = K.nb, c = K.c, E = K.encre, { F, Fr, D, T } = crayon(K, 3.4), P = c('peau'), g = (n, d, f, o = {}) => grave(K, n, d, f, { h: H, dx: 10, dy: 12, e: 3.4, ...o });
  // Les cheveux étalés sur le sable, la tête.
  let s = g('che', 'M118 -128C70 -140 34 -110 26 -70C14 -52 4 -30 -14 -22C6 -14 -2 -2 -20 4C40 14 120 12 170 2L200 -60Z', nb ? '#e9e9e9' : '#a8643c') + D('M96 -118C62 -100 50 -60 24 -34M118 -104C84 -76 74 -36 40 -8M140 -84C110 -52 104 -24 84 0', 2.6);
  s += g('tet', 'M92 -118C100 -134 118 -140 134 -138C142 -156 150 -182 164 -186C178 -186 178 -164 174 -148C186 -156 194 -150 194 -140C204 -146 212 -138 208 -128C226 -138 242 -126 244 -108C246 -92 246 -74 262 -58L250 0H150C108 -14 84 -70 92 -118Z', P) + D('M136 -112Q146 -100 158 -110M140 -122Q150 -130 158 -126', 3.4) + D('M196 -130Q188 -116 200 -106', 3) + F('M150 -64C138 -78 156 -92 166 -80C174 -66 164 -46 154 -50Z', P) + D('M156 -72q6 4 2 12', 2.4) + (nb ? '' : K.ro(178, -96, 13, '#dd7257', 'stroke="none" opacity=".35"'));
  // Les jambes, la culotte, les bas rayés, les souliers à boucle.
  s += g('jam', 'M600 -136C680 -160 740 -150 800 -110L908 -96V0H590Z', nb ? '#ffffff' : '#fff9ea') + g('bas', 'M756 -136C800 -118 850 -104 908 -100V0H756Z', c('papier')) + [780, 806, 832, 858, 884].map(x => D(`M${x} ${-126 + (x - 780) * .24}V0`, 4, '#dd7257', '#999999')).join('') + T('M756 -138V-2', 9, c('corail'));
  s += g('sou', 'M900 -112C914 -118 912 -160 926 -176C946 -190 966 -178 966 -150L972 0H900C894 -40 894 -80 900 -112Z', nb ? '#d6d6d6' : '#3d4f77', { dx: 14 }) + D('M954 -172L960 0', 3) + K.r(906, -132, 28, 34, nb ? '#fff' : '#f0c65a', 4, K.o(3.4)) + K.r(914, -124, 12, 18, nb ? '#ddd' : '#3d4f77', 2, K.o(2.4));
  // Le ventre, colline du pays ; le gilet tire sur ses boutons.
  s += g('ven', 'M268 -96C330 -190 400 -232 470 -228C550 -222 604 -176 620 -128L610 0H262Z', c('corail'), { dx: 16, dy: 14 }) + [[352, -190], [402, -217], [456, -227], [512, -220], [562, -194]].map(([x, y]) => Fr(x, y + 5, 8, nb ? '#fff' : '#f0c65a', '#ffffff', 3)).join('') + D('M352 -170Q360 -120 344 -70M456 -206Q468 -130 456 -64M562 -174Q580 -120 574 -70', 2.4);
  // L'habit, la manche, la main posée ; le jabot.
  s += g('hab', 'M252 -84C300 -120 340 -96 366 -60C420 -34 520 -30 600 -34L606 0H240Z', c('bleu')) + g('man', 'M296 -84C330 -92 356 -76 372 -54C414 -46 452 -44 480 -44V-4C420 2 340 0 300 -18C278 -36 276 -72 296 -84Z', c('bleu')) + F('M474 -50H500V2H474Z', '#ffffff') + F('M500 -42C526 -50 552 -44 566 -32C580 -30 582 -20 570 -18C580 -14 576 -4 564 -6C548 2 520 2 500 -2Z', P) + D('M546 -26H568M544 -14H564', 2.4) + F('M240 -112C262 -120 280 -108 284 -92C296 -90 294 -72 282 -66C282 -50 264 -42 254 -50C240 -60 236 -96 240 -112Z', '#ffffff') + D('M256 -104Q266 -84 258 -60M272 -98Q276 -84 270 -66', 2.4);
  // Les arpenteurs : une échelle, une corde, un drapeau, un curieux sur le nez.
  s += D('M640 0L604 -150M664 0L622 -156', 3.6) + suite(8, i => D(`M${n(640 - i * 4.4)} ${-8 - i * 18}L${n(663 - i * 5)} ${-10 - i * 18}`, 3)).join('');
  const ruban = K.p('M447 -254Q484 -224 517 -240', 'none', K.o(11)) + K.p('M447 -254Q484 -224 517 -240', 'none', K.o(6, '', nb ? '#ffffff' : '#fff6d8')) + K.p('M447 -254Q484 -224 517 -240', 'none', `stroke="${E}" stroke-width="6" stroke-dasharray="2 7" fill="none"`);
  s += lilli(K, 426, -223, 0, '#3d4f77') + lilli(K, 538, -208, 1, '#f0c65a') + lilli(K, 634, -64, 2, '#dd7257') + lilli(K, 164, -188, 3, '#7d9db8') + ruban + lilli(K, 700, 0, 2, '#7d9db8') + lilli(K, 1000 - 20, 0, 0, '#dd7257');
  return s; }
const n = (v) => Math.round(v * 10) / 10;
/** Un arpenteur haut de 62, les pieds en (0, 0). q : 0 tend le bras à droite, 1 à gauche, 2 lève les bras, 3 dort debout, bras croisés. */
function lilli(K, x, y, q, f) { const nb = K.nb, { F, Fr, D } = crayon(K, 2.8), g = nb ? '#ffffff' : f;
  let s = D('M-5 -20L-7 0M5 -20L7 0', 4.6) + F('M-10 -42Q0 -48 10 -42L13 -16H-13Z', g) + D([['M-9 -36L-16 -24M9 -36L22 -32'], ['M9 -36L16 -24M-9 -36L-22 -32'], ['M-9 -36L-20 -50M9 -36L20 -50'], ['M-9 -36L4 -28M9 -36L-4 -28']][q][0], 4) + Fr(0, -50, 8, nb ? '#fff' : '#f3cfa8') + F('M-21 -66C-14 -58 14 -58 21 -66C15 -66 12 -78 0 -78C-12 -78 -15 -66 -21 -66Z', nb ? '#444' : '#1f2b49', '#444444', 2.4) + K.ro(0, -68, 4.4, nb ? '#ffffff' : '#dd7257', RIEN) + K.ro(0, -68, 1.8, '#ffffff', RIEN);
  return K.g(x, y, s); }

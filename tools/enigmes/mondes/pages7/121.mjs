// ANGLE DROIT, À DROITE ! — on descend une pyramide de blocs. Sur chaque bloc, trois longueurs : si le carré de la plus grande égale la somme des carrés des deux autres, le triangle est rectangle, et l'on prend à droite ; sinon, à gauche.
// Les pièges : 6 et 8 sont là deux fois, avec 10 puis avec 11 ; la plus grande longueur n'est jamais au même endroit ; ajouter les longueurs sans les carrés fait descendre tout à gauche.
// Unicité : verifier() refait la descente à partir des blocs DESSINÉS. Les seize descentes possibles ont été passées au dictionnaire : aucun autre mot, ni un mot plus court en route ; les bords, les rangées et les biais ont été lus à voix haute.
import { RIEN, boucle, carres, cerne, code, crayon, deTrois, droit, estDroit, exige, mil, ombre, pastille, rond, signes, suite, titre } from '../outils-7-13.mjs';
const BLOCS = [[['P', 10, 6, 8]], [['A', 9, 13, 10], ['L', 8, 11, 6]], [['E', 5, 6, 8], ['A', 5, 13, 12], ['T', 20, 12, 16]], [['L', 17, 15, 8], ['V', 6, 4, 5], ['I', 12, 9, 15], ['F', 7, 10, 8]], [['M'], ['B'], ['U'], ['D'], ['E']]];
/** La descente : à chaque bloc, [rangée, place]. */
const route = () => { const R = [[0, 0]]; for (let r = 0, i = 0; r < 4; r++) { i += estDroit(BLOCS[r][i].slice(1)) ? 1 : 0; R.push([r + 1, i]); } return R; };
export default { nom: 'Angle droit, à droite !', reponse: 'PLAID', dur: 1, maths: ['trois longueurs : ce triangle est-il rectangle ? (réciproque et contraposée)'], mecanisme: 'un oui à droite, un non à gauche', monde: 'une pyramide en chantier, un chat contremaître et sa corde à treize nœuds', source: '4e, chapitre 13',
  police: 'overpass', polices: ['bowlby-one', 'barlow-condensed'], C: { encre: '#2b1a3a', ciel: '#2fb0b4', ciel2: '#54c3c4', soleil: '#ffd23f', sable: '#f0a04b', sable2: '#d9803a', pierre: '#ffe9b8', pierre2: '#f7cd84', creme: '#fff8e6', chat: '#8f86a8', chat2: '#d8d2e4', gilet: '#ff6b35', corr: '#d3123f' },
  NB: { ciel: '#ffffff', ciel2: '#ffffff', soleil: '#ffffff', sable: '#ffffff', sable2: '#dddddd', pierre: '#ffffff', pierre2: '#ffffff', creme: '#ffffff', chat: '#cccccc', chat2: '#ffffff', gilet: '#dddddd' },
  consigne: 'Pars du sommet. Ces trois longueurs font-elles un triangle rectangle ? Oui : descends à droite. Non : à gauche. Écris les lettres de ta route.',
  pouce: 'Mets au carré la plus grande longueur : est-ce la somme des carrés des deux autres ?',
  verifier: () => { exige(BLOCS.every((L, r) => L.length === r + 1), 'une pyramide'); BLOCS.slice(0, 4).flat().forEach(b => estDroit(b.slice(1))); return route().map(([r, i]) => BLOCS[r][i][0]).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, BO = 'bowlby-one', cr = crayon(K, 4.6), { A, F, Fr, Fv, Fq, C, D, T, oeil } = cr, W = 184, H = 171, Y0 = 398, X = (r, i) => 525 - (r + 1) * W / 2 + i * W, Y = (r) => Y0 + r * H, haut = (r) => r === 4 ? 122 : H;
    let s = K.fond(c('ciel')) + C(K.ro(905, 150, 190, c('ciel2'), RIEN) + K.ro(905, 150, 128, '#8fd9cf', RIEN));
    // ── Le soleil porte le numéro. ──
    s += Fr(905, 128, 72, c('soleil'), '#ffffff', 5) + K.t(905, 133, K.n, 62, { w: 900 });
    s += titre(K, 70, 102, 'Angle droit,', 76, { F: BO, a: 'start', f: c('creme'), bord: E, be: 15, ombre: E, dx: 4, dy: 7 }) + titre(K, 70, 182, 'à droite !', 76, { F: BO, a: 'start', f: c('soleil'), bord: E, be: 15, ombre: E, dx: 4, dy: 7 });
    s += signes(K, 624, 184, 62, (p) => F('M0 -26L30 22H-30Z', p ? c('soleil') : nb ? '#ffffff' : c('ciel'), p ? '#555555' : '#ffffff', 4.4));
    s += K.consigne(66, 236, 918, 156, { z: 42, w: 700, lh: 1.17 });
    // ── Le désert. ──
    s += F('M-40 1120C120 1070 260 1100 420 1130S800 1070 1090 1110V1640H-40Z', c('sable')) + F('M-40 1290C200 1262 420 1300 640 1286S980 1262 1090 1290V1640H-40Z', c('sable2'));
    // ── Les blocs. ──
    const R = route(), sur = (r, i) => R.some(([a, b]) => a === r && b === i);
    s += ombre(K, `M${X(4, 0)} ${Y(4)}H${X(4, 4) + W}V${Y(4) + 122}H${X(4, 0)}Z`, 12, 12, .25);
    s += BLOCS.map((L, r) => L.map((b, i) => bloc(r, i, b)).join('')).join('');
    // ── Le chat, la corde, les deux panneaux. ──
    s += chat(283, Y(2) - 3) + corde(852, 526) + panneau(110, Y(4) - 2, -1) + panneau(940, Y(4) - 2, 1);
    // ── Le corrigé : la route, posée entre les blocs. ──
    s += K.corr(R.slice(1).map(([r, i], k) => { const [a, b] = R[k], x0 = X(a, b) + W / 2, x1 = X(r, i) + W / 2, m = (x0 + x1) / 2, y = Y(r), q = Math.sign(x1 - x0); return K.p(`M${m - q * 14} ${y - 14}L${m + q * 16} ${y + 24}M${m + q * 16} ${y + 2}V${y + 24}H${m - q * 6}`, 'none', K.o(19, '', '#ffffff')) + K.p(`M${m - q * 14} ${y - 14}L${m + q * 16} ${y + 24}M${m + q * 16} ${y + 2}V${y + 24}H${m - q * 6}`, 'none', K.o(10, '', nb ? '#555' : K.ROUGE)); }).join(''));
    s += K.cases(1336, { cote: 112, jeu: 34, rx: 8, z: 84, dessin: (x, y, q) => K.r(x - 11, y - 11, q + 22, q + 22, nb ? '#fff' : c('pierre2'), 10, K.o(4.6)) + K.r(x, y, q, q, '#fff', 6, K.o(4.6)) });
    return s + K.pied({ w: 700, z: 20, f: E });
    function bloc(r, i, [l, ...n]) { const x = X(r, i), y = Y(r), h = haut(r), f = (r + i) % 2 ? c('pierre') : c('pierre2'), m = x + W / 2, on = K.sol && sur(r, i); let g = Fq(x, y, W, h, f, 7, '#ffffff', 5) + C(K.p(`M${x + 12} ${y + 14}H${x + 60}M${x + 12} ${y + 14}V${y + 32}`, 'none', K.o(6, 'opacity=".8"', '#ffffff')) + K.p(`M${x + W - 14} ${y + h - 40}V${y + h - 14}H${x + W - 58}`, 'none', K.o(5, 'opacity=".35"', '#b9702c')));
      g += n.length ? pastille(K, m, y + 52, l, 33, { z: 47, w: 900, dy: 3 }) + K.t(m, y + 126, n.join(' ; '), n.join('').length > 5 ? 41 : 46, { w: 700, F: 'barlow-condensed' }) : pastille(K, m, y + 60, l, 36, { z: 52, w: 900, dy: 3 });
      return g + (on ? cerne(K, rond(m, y + (n.length ? 52 : 60), n.length ? 38 : 42), 8) : ''); }
    /** Un panneau de chantier planté sur sa marche : q = 1, oui, à droite ; −1, non, à gauche. */
    function panneau(x, y, q) { let g = D(`M${x} ${y - 170}V${y}`, 11); g += F(`M${x - q * 56} ${y - 250}H${x + q * 26}L${x + q * 62} ${y - 208}L${x + q * 26} ${y - 166}H${x - q * 56}Z`, c('creme'), '#ffffff', 5); return g + K.t(x - q * 6, y - 205, q > 0 ? 'oui' : 'non', 42, { w: 900 }); }
    /** La corde à treize nœuds : douze écarts égaux, tendus en 3, 4 et 5. L'exemple de la page. */
    function corde(x, y) { const P = deTrois([3, 4, 5], 44, 90, [x, y], -1), [S, a, b] = P; exige(droit(a, S, b), 'la corde'); const N = [[S, a, 3], [a, b, 5], [b, S, 4]]; let g = C(K.p(`M${P.map(p => p.join(' ')).join('L')}Z`, '#fff8e6', `${RIEN} opacity=".35"`)) + code(K, a, S, b, 26);
      g += K.p(`M${P.map(p => p.join(' ')).join('L')}Z`, 'none', K.o(14)) + K.p(`M${P.map(p => p.join(' ')).join('L')}Z`, 'none', K.o(6, '', nb ? '#fff' : c('creme')));
      g += N.flatMap(([p, q, n]) => suite(n, k => { const [u, v] = mil(p, q, k / n); return Fr(u, v, 9, c('gilet'), '#ffffff', 3.8); })).join('');
      const H = nb ? '#fff' : c('ciel2'), t = (u, v, n) => K.t(u, v, n, 44, { w: 900 }); g += t(S[0] + (S[0] < b[0] ? -30 : 30), (S[1] + a[1]) / 2, '3') + t((S[0] + b[0]) / 2, S[1] - 34, '4') + t((a[0] + b[0]) / 2 + (S[0] < b[0] ? 26 : -26), (a[1] + b[1]) / 2 + 26, '5');
      return g + K.t(x + 6, y + 126, carres('3² + 4² = 5²', 42), 42, { w: 900 }) + K.t(x + 6, y + 172, 'rectangle !', 42, { w: 900 }); }
    /** Le contremaître : casque, gilet, plan roulé, et l'air de celui qu'on a dérangé pendant sa sieste. Les pattes en (x, y). */
    function chat(x, y) { const P = c('chat'), P2 = c('chat2'), G = c('gilet'); let g = '';
      g += T('M-40 -34C-110 -30 -116 -92 -84 -112C-66 -122 -52 -108 -62 -96', 20, P, '#cccccc');
      g += F(boucle([[-46, -6], [-52, -70], [-42, -130], [0, -146], [42, -130], [52, -70], [46, -6], [0, 0]]), P, '#cccccc');
      g += F('M-44 -128C-54 -96 -54 -60 -50 -34L-8 -28V-142C-24 -142 -36 -138 -44 -128ZM44 -128C54 -96 54 -60 50 -34L8 -28V-142C24 -142 36 -138 44 -128Z', G, '#ffffff') + D('M-51 -84L-10 -80M51 -84L10 -80M-51 -62L-10 -57M51 -62L10 -57', 7, '#fff3a8', '#999999');
      g += [-1, 1].map(q => F(`M${q * 8} 0C${q * 6} -20 ${q * 52} -22 ${q * 54} 0Z`, P2) + D(`M${q * 24} -13V-3M${q * 38} -13V-3`, 3.4)).join('');
      // Un plan roulé sous le bras gauche, l'autre patte au casque.
      g += K.g(30, -96, Fq(-58, -15, 116, 30, c('creme'), 4) + Fv(58, 0, 8, 15, '#cfe6f2', '#ffffff') + D('M-36 -4H34M-36 6H16', 3, nb ? '#999' : '#6aa7c4'), 1, -72) + T('M38 -120C64 -112 66 -82 40 -72', 22, P, '#cccccc') + Fr(32, -74, 16, P2);
      // La tête.
      g += [-1, 1].map(q => F(`M${q * 20} -214L${q * 62} -246L${q * 66} -178Z`, P, '#cccccc') + C(K.p(`M${q * 40} -214L${q * 56} -228L${q * 57} -196Z`, '#ffb7b0', RIEN))).join('');
      g += F(boucle([[0, -234], [52, -216], [70, -180], [56, -144], [24, -128], [0, -126], [-24, -128], [-56, -144], [-70, -180], [-52, -216]]), P, '#cccccc') + F(boucle([[-26, -150], [-10, -160], [0, -156], [10, -160], [26, -150], [20, -134], [0, -130], [-20, -134]]), P2);
      g += [-1, 1].map(q => F(`M${q * 27 - 20} -184H${q * 27 + 20}C${q * 27 + 20} -162 ${q * 27 - 20} -162 ${q * 27 - 20} -184Z`, '#fff27a', '#ffffff', 4) + K.ov(q * 27 + 3, -177, 5, 7.5, E, RIEN)).join('') + D('M-50 -186H-6M6 -186H50', 6);
      g += F('M-9 -157H9L0 -147Z', '#ff9c94', '#777777', 3) + D('M0 -147V-142Q-9 -136 -16 -141M0 -142Q9 -136 16 -141', 3.4) + D('M-32 -150L-70 -157M-32 -144L-68 -138M32 -150L66 -157M32 -144L64 -138', 3);
      g += F('M-58 -208C-58 -262 58 -262 58 -208Z', c('soleil'), '#ffffff', 5) + F('M-76 -206C-40 -218 40 -218 76 -206C72 -194 -72 -194 -76 -206Z', c('soleil'), '#ffffff', 5) + F('M-11 -248H11V-212H-11Z', c('soleil'), '#ffffff', 4) + C(K.p('M-44 -222C-42 -236 -34 -242 -26 -244', 'none', K.o(6, 'opacity=".9"', '#ffffff')));
      return K.g(x, y, g, .87); } },
  etapes: ['On compare le carré de la plus grande longueur à la somme des carrés des deux autres.', '6² + 8² = 36 + 64 = 100, et 10² = 100 : c’est rectangle, à droite (L). 6² + 8² = 100, mais 11² = 121 : non, à gauche (A). 5² + 12² = 25 + 144 = 169, et 13² = 169 : oui, à droite (I). 9² + 12² = 81 + 144 = 225, et 15² = 225 : oui, à droite (D). La route s’écrit PLAID.'] };

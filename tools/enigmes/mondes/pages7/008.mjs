// LE MENTEUR DES PUISSANCES — cinq billets ; au milieu un calcul, aux quatre coins quatre valeurs, dont une seule est juste. (−5)² et −5² ne se lisent pas pareil : sans parenthèses, le carré ne porte que sur 5.
// Les fausses valeurs sont les vraies erreurs : l'opposé, l'exposant pris pour un facteur ((−2)³ = −6), et l'opposé de cette erreur.
// Unicité : verifier() recalcule le calcul ÉCRIT au milieu de chaque billet et exige que ce nombre soit à UN seul coin. Les 1 024 façons de choisir un coin par billet ne donnent aucun autre mot du dictionnaire.
import { RIEN, crayon, ecrit, ecritH, exige, lire, n1, nb as ecris, seul, suite } from '../outils-7-01.mjs';
const BILLETS = [['(−5)^2', [[-25, 'I'], [25, 'E'], [10, 'A'], [-10, 'O']]], ['−5^2', [[-10, 'N'], [25, 'R'], [-25, 'T'], [10, 'D']]], ['(−2)^3', [[-6, 'U'], [8, 'O'], [6, 'S'], [-8, 'A']]], ['(−1)^10', [[1, 'N'], [-10, 'V'], [10, 'P'], [-1, 'C']]], ['−2^4', [[16, 'F'], [8, 'C'], [-8, 'R'], [-16, 'G']]]];
export default { nom: 'Le menteur des puissances', reponse: 'ETANG', dur: 2, maths: ['puissance d’un nombre relatif', 'rôle des parenthèses'], mecanisme: 'une valeur vraie, trois menteuses', monde: 'un billet de banque géant et son inspectrice à la loupe', source: '4e, chapitre 1',
  police: 'fraunces', polices: ['gravitas-one'], C: { encre: '#17382c', papier: '#fbf5e3', vert: '#1f6b4f', vert2: '#cfe3cf', violet: '#6b4a9e', violet2: '#e6dcf3', or: '#e2ad3c', peau: '#f7cfae', corr: '#d3212d' },
  NB: { papier: '#ffffff', vert: '#555555', vert2: '#ffffff', violet: '#777777', violet2: '#ffffff', or: '#ffffff', peau: '#ffffff' },
  consigne: 'Sur chaque billet, un seul coin donne la valeur du calcul. Entoure ce coin, puis écris sa lettre.',
  pouce: 'Dans −5², le carré porte-t-il sur le signe moins ? Et dans (−5)² ?',
  verifier: () => BILLETS.map(([s, C]) => { const v = lire(s); exige(new Set(C.map(q => q[0])).size === 4 && new Set(C.map(q => q[1])).size === 4, 'deux coins pareils'); return seul(C, q => q[0] === v, s)[1]; }).join(''),
  marque: (K, i) => K.ro(0, 0, 25, K.nb ? '#fff' : K.c('violet'), K.o(3.4)) + K.t(0, 2, i + 1, 38, { w: 800, f: K.nb ? '#111' : '#fff' }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, G = 'gravitas-one', { F, Fr, Fq, C, D } = crayon(K, 4.5), V = nb ? '#c4c4c4' : c('vert');
    let s = K.fond(c('papier'));
    // ── Le papier-monnaie : ondes fines, rosaces, le cadre gravé. ──
    s += C(suite(46, i => K.p(ondes(-40, 1090, 20 + i * 34, 9, 170, i * .55), 'none', K.o(1.6, 'opacity=".5"', i % 3 ? '#cfe3cf' : '#dccff0'))).join(''));
    s += K.p('M22 36H1028V1488H22Z', 'none', K.o(nb ? 4 : 10, '', nb ? '#111' : c('vert'))) + K.p('M40 54H1010V1470H40Z', 'none', K.o(3, '', nb ? '#777' : c('vert')));
    // ── Le portrait en médaillon. ──
    s += C(K.dans('cadre', '<rect x="44" y="58" width="962" height="1408"/>', rosace(828, 262, 214, 24, .1, c('violet'), 1.5, .55))) + K.ov(828, 262, 158, 190, nb ? '#fff' : c('vert2'), K.o(5)) + K.dans('medaillon', '<ellipse cx="828" cy="262" rx="156" ry="188"/>', C(suite(26, i => K.p(`M660 ${74 + i * 15}H1000`, 'none', K.o(2, 'opacity=".28"', '#1f6b4f'))).join('')) + K.g(828, 456, inspectrice(K))) + K.ov(828, 262, 158, 190, 'none', K.o(5)) + K.ov(828, 262, 146, 178, 'none', K.o(2.4, '', nb ? '#777' : c('vert')));
    // ── Le titre, le numéro, la consigne. ──
    s += K.t(72, 116, 'Le menteur', 51, { F: G, a: 'start', f: nb ? '#111' : c('vert') }) + K.t(72, 188, 'des puissances', 51, { F: G, a: 'start', f: nb ? '#111' : c('vert') });
    s += K.consigne(72, 240, 570, 222, { z: 42, w: 600, lh: 1.2, v: 'center' });
    s += Fr(540, 114, 30, c('violet'), '#ffffff') + K.t(540, 117, K.n, 42, { w: 800, f: nb ? '#111' : '#fff' }) + K.points(596, 114, { pas: 34, signe: (x, y, p) => K.ro(x, y, 13, p ? (nb ? '#555' : c('or')) : '#fff', K.o(3)) + (p ? K.ro(x, y, 7, 'none', K.o(2, '', nb ? '#fff' : E)) : '') });
    // ── Les cinq billets, et la pince à poinçonner. ──
    s += BILLETS.map(([t, L], i) => billet(K, 66 + (i % 2) * 474, 482 + Math.floor(i / 2) * 230, i + 1, t, L)).join('') + K.g(768, 1052, pince(K));
    // ── Les cases : cinq valeurs faciales. ──
    s += K.cases(1246, { cote: 122, jeu: 44, z: 92, marque: 40, dessin: (x, y, k) => K.r(x - 12, y - 6, k + 24, k + 12, c('violet2'), 4, K.o(4)) + C(K.r(x - 7, y - 1, k + 14, k + 2, 'none', 2, K.o(2, '', '#6b4a9e'))) + K.r(x, y, k, k, '#ffffff', 4, K.o(3)) });
    s += C(suite(3, i => K.p(ondes(70, 980, 1410 + i * 13, 7, 91, i * 2.1), 'none', K.o(3, '', ['#1f6b4f', '#6b4a9e', '#e2ad3c'][i]))).join(''));
    return s + C(K.r(-30, 1493, 1110, 120, '#fbf5e3', 0, RIEN)) + K.pied({ z: 22, w: 600 }); },
  etapes: [ecritH('(−5)^2 = (−5) × (−5) = 25 (E). Mais −5^2 est l’opposé de 5^2, donc −25 (T).'), ecritH('(−2)^3 = (−2) × (−2) × (−2) = −8 (A). (−1)^10 : dix facteurs négatifs, nombre pair, donc 1 (N).'), ecritH('−2^4 est l’opposé de 2 × 2 × 2 × 2, donc −16 (G).'), 'Sans parenthèses, la puissance ignore le signe moins. Les faux billets finissent dans un ÉTANG.'] };
/** Une onde de papier-monnaie. */
function ondes(x0, x1, y, a, p, d) { return `M${x0} ${n1(y + a * Math.sin(d))}` + suite(Math.round((x1 - x0) / 13), i => { const x = x0 + (i + 1) * 13; return `L${x} ${n1(y + a * Math.sin(x / p * 2 * Math.PI + d))}`; }).join(''); }
/** Une rosace de graveur : trois courbes fermées décalées. */
function rosace(x, y, R, n, k, f, e = 1.4, q = 1, b = 1) { return suite(5, j => trace(suite(181, i => { const t = i / 180 * 2 * Math.PI, r = R * (1 - .13 * j) * (1 + k * Math.cos(n * t / 2 + j * Math.PI / 2.5)); return `${n1(x + r * Math.cos(t))} ${n1(y + b * r * Math.sin(t))}`; }).join('L'), f, e, q)).join(''); }
function trace(d, f, e, q) { return `<path d="M${d}Z" fill="none" stroke="${f}" stroke-width="${e}" opacity="${q}"/>`; }
/** Un billet : le cadre, la rosace, le calcul au milieu, une valeur et sa lettre à chaque coin. */
function billet(K, x, y, n, t, L) { const nb = K.nb, c = K.c, { Fq, Fr, C } = crayon(K, 4.5), w = 444, h = 214, v = lire(t), mx = x + w / 2, my = y + h / 2;
  let s = C(K.r(x + 7, y + 9, w, h, '#17382c', 6, 'stroke="none" opacity=".18"')) + Fq(x, y, w, h, c('vert2'), 6) + K.r(x + 9, y + 9, w - 18, h - 18, 'none', 3, K.o(2.4, '', nb ? '#999' : c('vert')));
  s += C(K.dans('b' + n, `<rect x="${x + 9}" y="${y + 9}" width="${w - 18}" height="${h - 18}"/>`, rosace(mx, my, 176, 30, .12, '#1f6b4f', 1.4, .5, .56))) + K.ov(mx, my, 100, 50, '#ffffff', K.o(3.4)) + ecrit(K, mx, my + 6, t, 58, { w: 800 });
  s += Fr(mx, y + 4, 23, c('violet'), '#ffffff', 3.4) + K.t(mx, y + 6, n, 36, { w: 800, f: nb ? '#111' : '#ffffff' });
  s += L.map(([q, l], i) => { const X = i % 2 ? x + w - 162 : x + 14, Y = i < 2 ? y + 14 : y + h - 68; return K.r(X, Y, 148, 54, '#ffffff', 8, K.o(3)) + K.t(X + 53, Y + 29, ecris(q), 42, { w: 700 }) + Fr(X + 121, Y + 27, 21, c('violet2'), '#ffffff', 3) + K.t(X + 121, Y + 29, l, 36, { w: 800 }) + (q === v ? K.corr(K.r(X - 5, Y - 5, 158, 64, 'none', 14, K.o(8, '', K.ROUGE))) : ''); }).join('');
  return s; }
/** La pince à poinçonner et ses confettis. Son centre en (0, 0). */
function pince(K) { const nb = K.nb, c = K.c, { F, Fr, Fq, D } = crayon(K, 4.5);
  let s = [[-176, 62, 0], [-140, 84, 1], [-98, 66, 2], [-190, 20, 1], [-60, 88, 0], [-150, 40, 2], [-120, 92, 0], [-20, 80, 1]].map(([x, y, k]) => Fr(x, y, 11, [c('vert2'), c('violet2'), c('or')][k], '#ffffff', 3)).join('');
  s += F('M-150 -28C-90 -46 -30 -40 14 -14L190 34C204 40 204 62 186 62L4 30C-50 26 -100 6 -150 6Z', nb ? '#dddddd' : '#8fa3a0', '#dddddd') + F('M-150 -70C-84 -84 -20 -74 22 -42L196 -84C212 -86 216 -62 202 -56L18 2C-40 -26 -100 -36 -150 -38Z', nb ? '#ffffff' : '#c6d3d0') + Fr(0, -14, 17, c('or')) + D('M-7 -21L7 -7', 4) + F('M-140 -38V-28H-118V-34Z', nb ? '#777' : '#17382c', '#777777') + D('M60 28C84 6 84 -20 60 -42', 5);
  return s; }
/** L'inspectrice : visière, chignon au crayon, et un œil énorme derrière la loupe. Le bas du buste en (0, 0), haut de 360. */
function inspectrice(K) { const nb = K.nb, c = K.c, { F, Fr, Fv, D } = crayon(K, 4.5), P = c('peau'), R = nb ? '#dddddd' : '#b5532b';
  let s = F('M-150 40C-150 -60 -110 -96 -40 -104H40C110 -96 150 -60 150 40Z', c('violet'), '#ffffff') + F('M-34 -110H34V-84L0 -40L-34 -84Z', P) + F('M-40 -106L0 -38L-34 -14L-74 -92Z', '#ffffff') + F('M40 -106L0 -38L34 -14L74 -92Z', '#ffffff') + F('M0 -40L-14 -24L0 -8L14 -24Z', c('or'));
  s += Fr(0, -330, 40, R, '#dddddd') + D('M-22 -346q22 -18 44 0M-28 -324q28 -14 56 2', 3, '#7e3416', '#777777') + D('M-62 -300L58 -356', 15) + D('M-62 -300L58 -356', 7, c('or'), '#ffffff');
  s += F('M-84 -196C-92 -290 -52 -316 0 -316S92 -290 84 -196C82 -170 72 -160 66 -166V-230H-66V-166C-72 -160 -82 -170 -84 -196Z', R, '#dddddd') + F('M-66 -236C-70 -150 -44 -96 0 -96S70 -150 66 -236C40 -262 -40 -262 -66 -236Z', P);
  s += F('M-78 -248C-40 -290 40 -290 78 -248L96 -222C40 -246 -40 -246 -96 -222Z', nb ? '#eeeeee' : '#3fa277', '#eeeeee') + D('M4 -186Q12 -166 2 -160H-6', 4) + D('M-22 -126Q0 -134 22 -124', 5, nb ? '#111' : '#a32638');
  // L'œil resté normal, puis la loupe et son œil géant.
  s += Fv(-32, -196, 13, 10, '#fff', '#ffffff', 3.4) + K.ro(-30, -196, 5.5, K.encre, RIEN) + D('M-50 -214q18 -12 36 -2', 5, nb ? '#111' : '#7e3416');
  s += D('M64 -150L112 -66', 20) + D('M64 -150L112 -66', 11, nb ? '#ffffff' : '#8a4b22', '#ffffff') + Fr(38, -192, 53, nb ? '#fff' : '#e8f7f2', '#ffffff', 10) + K.ro(38, -192, 53, 'none', K.o(4, '', nb ? '#ccc' : c('or'))) + F('M-8 -190C8 -228 68 -228 84 -190C68 -156 8 -156 -8 -190Z', '#ffffff') + Fr(36, -191, 25, nb ? '#cccccc' : '#3fa277', '#cccccc') + K.ro(36, -191, 13, K.encre, RIEN) + K.ro(44, -200, 6, '#fff', RIEN) + D('M12 -218l-5 -9M30 -224l-2 -10M50 -224l3 -10M66 -216l6 -8', 4);
  s += F('M150 20C140 -30 128 -60 108 -78C92 -84 82 -70 88 -58C70 -58 70 -38 84 -34C78 -20 88 -10 100 -12L110 30Z', P); return s; }

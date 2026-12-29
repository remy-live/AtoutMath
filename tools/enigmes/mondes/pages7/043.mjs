// PLIS DE GÉANTS — chaque pli double le nombre de couches : 1 pli, 2 couches ; 2 plis, 4 couches (dessinés). Ici on remonte : 256 couches, combien de plis ? 256 = 2⁸.
// Les pièges : prendre la moitié (32 couches, 16 plis), se tromper d'un pli en comptant la feuille ouverte. L'accordéon a dix lettres ; toutes les suites d'erreurs d'un pli ont été passées au dictionnaire : aucun autre mot.
// Unicité : verifier() plie vraiment, un pli après l'autre, jusqu'au nombre de couches écrit sous le paquet ; il exige de tomber dessus exactement. L'épaisseur dessinée est proportionnelle au nombre de couches (à 0,115 par couche).
import { RIEN, casesA, crayon, doux, exige, nb, signes, suite, titre, vaut } from '../outils-7-05.mjs';
const PAQUETS = [256, 128, 1024, 32, 64], FRISE = 'VOLMUEIDSG', EP = .115;
const plis = (couches) => { let n = 0, c = 1; while (c < couches) { c *= 2; n++; } exige(c === couches && BigInt(couches) === vaut('2^' + n), couches + ' couches : impossible en pliant en deux'); return n; }, lettre = (c) => { const n = plis(c); exige(n >= 1 && n <= FRISE.length, 'hors de l’accordéon'); return FRISE[n - 1]; };
export default { nom: 'Plis de géants', reponse: 'DIGUE', dur: 1, maths: ['les puissances de 2, à l’endroit et à rebours'], mecanisme: 'des couches qui doublent, on compte les plis', monde: 'un chantier d’origami pour géants : une grue de métal soulève une grue en papier', source: '4e, chapitre 5',
  police: 'jost', polices: ['unbounded'], C: { encre: '#12263f', ciel: '#7fd6d0', ciel2: '#b9ebe2', sol: '#f3c98b', sol2: '#e2ab63', jaune: '#ffc21a', rouge: '#f0503c', rouge2: '#c8362b', rose: '#ff8a72', papier: '#fff8ec', corr: '#c8102e' },
  NB: { ciel: '#ffffff', ciel2: '#ffffff', sol: '#ffffff', sol2: '#dddddd', jaune: '#dddddd', rouge: '#dddddd', rouge2: '#bbbbbb', rose: '#ffffff', papier: '#ffffff' },
  consigne: 'On plie une feuille géante en deux, puis encore en deux… Combien de plis pour chaque paquet ? Écris la lettre que donne l’accordéon.',
  pouce: '2 couches, 4 couches, 8 couches… Continue, et compte les plis sur tes doigts.',
  verifier: () => PAQUETS.map(lettre).join(''),
  feuille(K) { const N = K.nb, c = K.c, E = K.encre, cr = crayon(K, 4), { F, Fr, Fq, D, C, A } = cr;
    let s = K.fond(N ? '#fff' : K.degrade('ciel', [[0, '#5cc4c6'], [.45, '#c9f0e4']])) + C([[560, 400, .001], [600, 540, 1], [880, 470, .7]].map(([x, y, k]) => K.g(x, y, K.p('M-70 0L-38 -30L-10 -14L22 -44L70 0Z', '#e9fbf5', RIEN), k)).join(''));
    s += grue(K, cr) + K.g(712, 322, cocotte(K, cr), .78) + K.g(664, 598, souris(K, cr), 1.06);
    s += titre(K, 64, 94, 'Plis de', 70, { F: 'unbounded', a: 'start', w: 800, f: c('papier'), bord: E, be: 16, ombre: E, dx: 5, dy: 7 }) + titre(K, 64, 180, 'géants', 70, { F: 'unbounded', a: 'start', w: 800, f: c('papier'), bord: E, be: 16, ombre: E, dx: 5, dy: 7 });
    s += K.consigne(66, 250, 470, 340, { z: 42, w: 500, lh: 1.13 });
    // ── Le sol du chantier ; les deux premiers plis, vus par la tranche. ──
    s += A('M-40 618H1090V1640H-40Z', c('sol'), '#ffffff') + D('M-40 618H1090', 4) + C(suite(60, i => K.p(`M${(i * 211) % 1060} ${640 + (i * 149) % 880}l${10 + i % 9} 0`, 'none', K.o(4, 'opacity=".55"', c('sol2')))).join(''));
    s += Fq(56, 596, 938, 146, c('papier'), 14) + K.li(525, 610, 525, 728, 3, 'stroke-dasharray="4 11"');
    const tranche = (x, y, n) => { const P = n === 1 ? [[0, 20, 6]] : [[0, 30, 8], [30, 10, 6]]; return P.map(([d, h, e]) => K.p(`M${x + 130} ${y - h}H${x + d + h}A${h} ${h} 0 0 0 ${x + d + h} ${y + h}H${x + 130}`, 'none', K.o(e + 5)) + K.p(`M${x + 130} ${y - h}H${x + d + h}A${h} ${h} 0 0 0 ${x + d + h} ${y + h}H${x + 130}`, 'none', K.o(e, '', N ? '#ffffff' : c('rouge')))).join(''); };
    s += tranche(92, 669, 1) + K.t(258, 646, '1 pli', 42, { a: 'start', w: 700 }) + K.t(258, 694, '2 couches', 42, { a: 'start', w: 500 }) + tranche(562, 669, 2) + K.t(728, 646, '2 plis', 42, { a: 'start', w: 700 }) + K.t(728, 694, '4 couches', 42, { a: 'start', w: 500 });
    // ── Les cinq paquets, à la vraie épaisseur ; leur case. ──
    const X = (i) => 154 + i * 185.5, B = 936; s += K.li(56, B + 1, 994, B + 1, 7);
    s += PAQUETS.map((p, i) => { const h = p * EP, w = 116, k = 26, x = X(i) - w / 2 - k / 2, T = B - h; return K.p(`M${x + w} ${B}V${T}l${k} ${-k}V${B - k}Z`, c('rouge2'), K.o(4)) + K.r(x, T, w, h, c('rouge'), 0, K.o(4)) + (h > 12 ? suite(Math.floor(h / 7), j => K.p(`M${x + 2} ${B - 6 - j * 7}H${x + w}l${k} ${-k}`, 'none', K.o(2.2, '', N ? '#999' : '#9d241d'))).join('') : '') + K.p(`M${x} ${T}l${k} ${-k}h${w}l${-k} ${k}Z`, c('rose'), K.o(4)) + K.p(`M${x + w} ${B}V${T}`, 'none', K.o(4)) + K.t(X(i), B + 42, nb(p), 62, { w: 800 }) + K.t(X(i), B + 90, 'couches', 40, { w: 500 }); }).join('');
    s += casesA(K, PAQUETS.map((p, i) => [X(i) - 56, 1064]), { cote: 112, rx: 8, z: 86, e: 5 });
    // ── L'accordéon de papier : le nombre de plis, sa lettre. ──
    const w = 91.6; s += FRISE.split('').map((l, i) => { const x = 67 + i * w, a = i % 2 ? 26 : 0, b = 26 - a, bon = PAQUETS.findIndex(p => plis(p) === i + 1); return F(`M${x} ${1244 + a}L${x + w} ${1244 + b}V${1448 + b}L${x} ${1448 + a}Z`, i % 2 ? c('papier') : N ? '#ffffff' : '#ffe2c9') + K.t(x + w / 2, 1300, i + 1, 48, { w: 500 }) + K.t(x + w / 2, 1386, l, 66, { w: 800, f: N ? '#111' : c('rouge2') }) + (bon >= 0 ? K.corr(K.ro(x + w / 2, 1386, 40, 'none', K.o(7, '', K.ROUGE))) : ''); }).join('');
    s += K.t(66, 1218, 'nombre de plis', 38, { a: 'start', w: 700 }) + D('M344 1220C366 1220 376 1222 382 1236M382 1236l-14 -7M382 1236l5 -15', 4);
    s += Fr(934, 556, 0, 'none') + signes(K, 834, 1212, 54, (p) => F('M-20 16L-6 -16L20 16Z', p ? c('rouge') : c('papier'), p ? '#444444' : '#ffffff', 3.6) + D('M-6 -16L-2 16', 3));
    s += K.g(496, 88, F('M-44 -38H44V38H-44Z', c('jaune'), '#ffffff', 5) + K.t(0, 3, K.n, 52, { w: 800 }));
    return s + K.pied({ w: 600, z: 22 }); },
  etapes: ['On double à chaque pli : 2, 4, 8, 16, 32… et l’on compte les plis.', '32 = 2 × 2 × 2 × 2 × 2 : cinq plis (U). Un pli de plus pour 64 (E), encore un pour 128 (I), encore un pour 256 : huit plis (D).', '1 024 = 4 × 256 : deux plis de plus, donc dix (G). Dans l’ordre des paquets : DIGUE.'] };
/** La grue de chantier : son mât à droite, sa flèche en haut, ses câbles. */
function grue(K, { F, Fq, D, C }) { const c = K.c, J = (d, e = 7) => K.p(d, 'none', K.o(e + 6)) + K.p(d, 'none', K.o(e, '', K.nb ? '#dddddd' : c('jaune'))); let s = '';
  s += J('M952 640V60M1004 640V60', 9) + J(K.suite(9, i => `M952 ${628 - i * 62}L1004 ${566 - i * 62}`).join(''), 5) + J('M600 44H1090M600 74H1090', 7) + J(K.suite(12, i => `M${600 + i * 42} 74l21 -30l21 30`).join(''), 4);
  s += Fq(946, 84, 66, 62, K.nb ? '#fff' : c('jaune'), 6) + Fq(956, 94, 46, 32, K.nb ? '#eee' : '#d8f4f2', 4);
  return s + D('M634 76V164M785 76V197', 5) + Fq(620, 66, 28, 16, E(K), 3, '#444444') + Fq(771, 66, 28, 16, E(K), 3, '#444444'); }
const E = (K) => K.encre;
/** La grue en papier, à facettes ; ses deux ailes tendues vers les câbles : (−100, −205) et (94, −163). */
function cocotte(K, { F, D, C }) { const c = K.c, N = K.nb;
  let s = F('M20 -20L94 -163L74 22Z', c('rouge2'), '#cccccc', 5);
  s += F('M-196 -96L-48 26L-30 62Z', c('rose'), '#ffffff', 5) + F('M-196 -96L-48 26L-66 34Z', c('rouge'), '#dddddd', 5);
  s += F('M204 -84L44 30L30 66Z', c('rose'), '#ffffff', 5) + F('M204 -84L60 34L30 66Z', c('rouge'), '#dddddd', 5) + F('M204 -84L250 -26L186 -58Z', c('rouge2'), '#cccccc', 5);
  s += F('M-60 30L0 -10L64 30L4 136Z', c('rose'), '#ffffff', 5) + F('M4 24L64 30L4 136Z', c('rouge2'), '#cccccc', 5);
  s += F('M-100 -205L-60 30L4 60L64 30Z', c('rouge'), '#ffffff', 5) + F('M-100 -205L4 60L64 30Z', c('rose'), '#eeeeee', 5);
  void D; void C; void N; return s; }
/** Une souris de chantier, casque sur la tête ; ses pieds en (0, 0), haute de 120. */
function souris(K, { F, Fr, Fv, D, C }) { const g = '#a9b4c8'; return D('M26 -16C52 -8 58 -30 74 -26', 6, '#7c879e', '#111111') + F('M-26 0C-34 -44 -18 -62 0 -62S34 -44 26 0Z', g) + Fr(-28, -88, 15, '#ffc4bd') + Fr(28, -88, 15, '#ffc4bd') + Fr(0, -76, 28, g) + F('M-31 -80C-31 -112 31 -112 31 -80L40 -76H-40Z', '#ffffff') + D('M-8 -104V-82M8 -104V-82', 3) + K.ro(-10, -68, 4.5, K.encre, RIEN) + K.ro(10, -68, 4.5, K.encre, RIEN) + K.ro(0, -58, 4, K.nb ? '#111' : '#f0503c', RIEN) + D('M-22 -38C-36 -40 -40 -54 -44 -66M22 -38C34 -36 38 -26 40 -18', 7, '#7c879e', '#111111') + Fv(-12, 0, 13, 6, '#ffc4bd') + Fv(12, 0, 13, 6, '#ffc4bd'); }

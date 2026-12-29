// LE PRODUIT ET LA SOMME — cinq duos de patineurs, le premier déjà relié en exemple (sa lettre est offerte) ; les juges affichent le produit et la somme de leurs deux nombres. On les trouve, on relie les deux dossards à la règle, et le trait passe sur UNE lettre.
// Les pièges : prendre les opposés (2 et −6 pour −2 et 6) ; se fier au produit seul (−3 et 4 pour −12). Ces traits-là existent aussi, et passent sur des leurres.
// Unicité : verifier() essaie toutes les paires de dossards pour chaque duo (une seule convient) et mesure la distance de chaque lettre à chaque trait : une seule est dessous, les autres à plus de 80 unités (7 mm sur la carte).
// Les places ont été cherchées au hasard par un petit programme (tous les écarts au-dessus de 80). Les mélanges de lettres justes et fausses ne donnent aucun autre mot.
import { RIEN, casesA, crayon, exige, nb as ecris, pied, seul, suite, vers } from '../outils-7-01.mjs';
const DUOS = [[-12, 4], [12, -7], [-10, -3], [-15, 2], [12, 7]];
const DOSSARDS = { '-6': [572, 1218], '-5': [349, 1218], '-4': [478, 712], '-3': [792, 1194], '-2': [930, 1028], 2: [258, 736], 3: [120, 902], 4: [890, 816], 5: [701, 712], 6: [160, 1114] };
const LETTRES = [['B', 599, 1065], ['I', 627, 941], ['D', 306, 986], ['O', 747, 960], ['N', 462, 864], ['T', 426, 993], ['L', 863, 937], ['U', 187, 994], ['A', 376, 766]];
const NOMBRES = Object.keys(DOSSARDS).map(Number), PAIRES = NOMBRES.flatMap((a, i) => NOMBRES.slice(i + 1).map(b => [a, b])), duo = ([p, s]) => seul(PAIRES, ([a, b]) => a * b === p && a + b === s, `produit ${p}, somme ${s}`);
const sous = ([a, b]) => { const A = DOSSARDS[a], B = DOSSARDS[b], D = LETTRES.map(([l, x, y]) => ({ l, ...pied([x, y], A, B) })).filter(q => q.k > 0 && q.k < 1), T = D.filter(q => q.d < 6); exige(T.length === 1, 'une seule lettre sous le trait'); exige(D.every(q => q === T[0] || q.d > 80), 'une lettre trop près du trait'); return T[0].l; };
export default { nom: 'Le produit et la somme', reponse: 'BIDON', dur: 2, maths: ['produit et somme de deux relatifs'], mecanisme: 'deux nombres à relier à la règle', monde: 'une patinoire, un gala de danse sur glace et trois juges hérons', source: '4e, chapitre 1',
  police: 'quicksand', polices: ['lobster'], C: { encre: '#16284a', ciel: '#cfdcff', ciel2: '#eaf0ff', glace: '#f3fbff', glace2: '#d7eef9', cerise: '#d8264f', or: '#ffc94d', gris: '#a9bacb', bleu: '#3f62c4', corr: '#0a8a5f' },
  NB: { ciel: '#ffffff', ciel2: '#ffffff', glace: '#ffffff', glace2: '#ffffff', cerise: '#dddddd', or: '#ffffff', gris: '#dddddd', bleu: '#cccccc' },
  consigne: 'Trouve, autour de la piste, les deux nombres qui ont ce produit et cette somme. Relie-les à la règle et écris la lettre que le trait traverse. Le duo 1 est fait.',
  pouce: 'Le produit te dit si les deux signes sont les mêmes. Et la somme ?',
  verifier: () => DUOS.map(d => sous(duo(d))).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, L = 'lobster', { F, Fr, Fq, C, D } = crayon(K, 4.5), CE = nb ? '#111' : c('cerise');
    let s = K.fond(nb ? '#fff' : K.degrade('salle', [[0, '#b9caff'], [.4, '#dbe5ff'], [1, '#eef3ff']]));
    // ── Les projecteurs du gala. ──
    s += C([[210, -60, 24], [560, -60, -4], [900, -60, -26]].map(([x, y, a]) => K.g(x, y, K.p('M-26 0L-190 780H190L26 0Z', '#ffffff', 'stroke="none" opacity=".34"'), 1, a)).join(''));
    s += K.t(66, 98, 'Le produit et la somme', 82, { F: L, a: 'start', f: CE });
    s += Fr(836, 96, 34, c('cerise'), '#ffffff') + K.t(836, 98, K.n, 42, { w: 700, f: nb ? '#111' : '#fff' }) + K.points(894, 96, { pas: 37, signe: (x, y, p) => flocon(K, x, y, p) });
    s += K.consigne(66, 158, 578, 318, { z: 42, w: 700, lh: 1.2, v: 'center' });
    // ── Les trois juges, derrière leur table. ──
    s += [[732, 236, 0], [838, 322, 1], [940, 262, 2]].map(([x, h, i]) => K.g(x, 500, heron(K, h, i))).join('');
    s += Fq(56, 484, 938, 178, c('bleu'), 14) + ['duo', 'produit', 'somme'].map((t, j) => K.t(146, [512, 562, 622][j], t, 38, { w: 700, f: nb ? '#111' : '#ffffff' })).join('') + DUOS.map(([p, q], i) => { const x = 236 + i * 150; return Fr(x + 71, 511, 22, c('or'), '#ffffff', 3) + K.t(x + 71, 512, i + 1, 36, { w: 700 }) + [p, q].map((v, j) => K.r(x, 537 + j * 60, 142, 54, '#ffffff', 8, K.o(3)) + K.t(x + 71, 565 + j * 60, ecris(v), 46, { w: 700 })).join(''); }).join('');
    // ── La piste : la balustrade, la glace, les rayures des patins. ──
    const piste = (m) => { const x0 = 112 - m, x1 = 938 + m, y0 = 712 - m, y1 = 1218 + m, r = (y1 - y0) / 2; return `M${x0 + r} ${y0}H${x1 - r}A${r} ${r} 0 0 1 ${x1 - r} ${y1}H${x0 + r}A${r} ${r} 0 0 1 ${x0 + r} ${y0}Z`; };
    s += K.p(piste(15), c('cerise'), K.o(4.5)) + K.p(piste(4), '#ffffff', RIEN) + K.p(piste(-14), nb ? '#fff' : K.degrade('glace', [[0, '#e3f4fc'], [1, '#f8fdff']]), K.o(3.4));
    s += C([[250, 850, 60, 10], [520, 1100, 90, -14], [700, 830, 70, 22], [810, 1090, 60, -30], [330, 1130, 70, 12], [560, 800, 60, -8]].map(([x, y, l, a]) => K.g(x, y, K.p(`M${-l} 0Q0 -26 ${l} 0M${-l + 14} 12Q6 -12 ${l + 8} 14`, 'none', K.o(3, '', '#c3e3f2')), 1, a)).join(''));
    { const [a, b] = duo(DUOS[0]).map(n => DOSSARDS[n]); s += `<path d="M${a}L${b}" ${K.o(6)}/>`; }
    s += K.corr(DUOS.slice(1).map(d => { const [a, b] = duo(d).map(n => DOSSARDS[n]); return `<path d="M${a}L${b}" stroke="${K.ROUGE}" stroke-width="7"/>`; }).join(''));
    s += LETTRES.map(([l, x, y]) => Fr(x, y, 29, '#ffffff', '#ffffff', 3.4) + K.t(x, y + 1, l, 42, { w: 700 })).join('') + K.corr(DUOS.slice(1).map(d => { const q = LETTRES.find(z => z[0] === sous(duo(d))); return K.ro(q[1], q[2], 33, 'none', K.o(7, '', K.ROUGE)); }).join(''));
    s += NOMBRES.map(n => { const [x, y] = DOSSARDS[n]; return Fr(x, y, 37, c('or')) + K.t(x, y + 1, ecris(n), 46, { w: 700 }); }).join('');
    // ── Le duo en piste, de part et d'autre des cases. ──
    s += Fq(-40, 1268, 1130, 360, nb ? '#fff' : '#dfe9ff', 0) + C(K.ov(116, 1484, 74, 9, '#b4c6ec', RIEN) + K.ov(934, 1484, 74, 9, '#b4c6ec', RIEN)) + K.g(116, 1480, patineur(K, nb ? '#cccccc' : '#a8744a', c('cerise')), .92) + K.g(934, 1480, patineur(K, '#ffffff', c('bleu')), .92, 0, -.92);
    const Q = suite(5, i => [207 + i * 131, 1352]);
    s += Q.map(([x, y], i) => Fr(x + 56, y - 37, 24, c('or')) + K.t(x + 56, y - 36, i + 1, 38, { w: 700 })).join('') + casesA(K, Q, { cote: 112, rx: 10, z: 86 }) + (K.sol ? '' : K.t(Q[0][0] + 56, Q[0][1] + 57, sous(duo(DUOS[0])), 86, { w: 700 }));
    return s + K.pied({ z: 22, w: 700 }); },
  etapes: ['Duo 1 : produit −12, signes contraires ; somme 4, donc −2 et 6 (B). C’est l’exemple. Duo 2 : produit positif et somme négative, donc deux négatifs, −3 et −4 (I).', 'Duo 3 : 2 et −5 (D). Duo 4 : 5 et −3 (O). Duo 5 : produit et somme positifs, donc 3 et 4 (N).', 'Un produit seul ne suffit pas : (−3) × 4 fait aussi −12, mais la somme est 1. Un BIDON d’applaudissements !'] };
/** Un flocon à six branches : la difficulté. */
function flocon(K, x, y, p) { const d = suite(6, i => { const A = [x, y], a = i * 60, m = vers(A, a, 9), t = (q) => q.map(v => v.toFixed(1)); return `M${x} ${y}L${t(vers(A, a, 15))}M${t(vers(m, a - 50, 6))}L${t(m)}L${t(vers(m, a + 50, 6))}`; }).join(''), f = K.nb ? '#111' : K.c('bleu'); return p ? K.p(d, 'none', K.o(4.5, '', f)) : K.p(d, 'none', K.o(6.5, '', f)) + K.p(d, 'none', K.o(2.6, '', '#ffffff')); }
/** Un juge héron, de h de haut, bec à gauche. i : 0 des lunettes, 1 un chignon de plumes, 2 un nœud papillon. */
function heron(K, h, i) { const nb = K.nb, c = K.c, { F, Fr, Fq, D } = crayon(K, 4), G = c('gris'), Y = -h + 62;
  const cou = `M4 -60C-26 -100 30 -${h * .5 + 14} 2 ${Y + 14}`; let s = K.p(cou, 'none', K.o(39)) + K.p(cou, 'none', K.o(31, '', '#ffffff')) + D(`M-6 -118C-16 -136 8 -${h * .5 + 6} -6 ${Y + 32}`, 3, '#6f86a0', '#777777');
  s += F('M-46 0C-54 -60 -44 -92 -24 -104L-14 -88L-4 -102L6 -86L18 -102C44 -92 58 -56 52 0Z', G, '#dddddd') + D('M18 -78q18 24 14 78M34 -62q12 22 10 58', 3, '#6f86a0', '#777777');
  s += F(`M22 ${Y - 14}C52 ${Y - 26} 62 ${Y + 6} 58 ${Y + 30}C46 ${Y + 14} 34 ${Y + 6} 18 ${Y + 6}Z`, nb ? '#666' : '#2c3f66', '#777777') + F(`M-26 ${Y - 4}L-68 ${Y + 11}L-24 ${Y + 18}Z`, '#ffb33d') + D(`M-62 ${Y + 10}L-26 ${Y + 8}`, 2.6) + F(`M-30 ${Y + 6}C-32 ${Y - 30} 34 ${Y - 34} 34 ${Y + 4}C34 ${Y + 30} -28 ${Y + 32} -30 ${Y + 6}Z`, '#ffffff') + F(`M-26 ${Y - 9}C-10 ${Y - 36} 30 ${Y - 32} 34 ${Y + 2}C16 ${Y - 14} -6 ${Y - 14} -26 ${Y - 9}Z`, nb ? '#666' : '#2c3f66', '#777777');
  s += Fr(-4, Y + 2, 9, nb ? '#fff' : '#ffe07a', '#ffffff', 3) + K.ro(-6, Y + 2, 4, K.encre, RIEN);
  if (i === 0) s += K.ro(-6, Y + 2, 16, 'none', K.o(4, '', nb ? '#111' : c('cerise'))) + D(`M10 ${Y + 2}L28 ${Y - 2}`, 4, c('cerise'), '#111111');
  if (i === 1) s += F(`M10 ${Y - 26}C4 ${Y - 56} 44 ${Y - 58} 38 ${Y - 20}Z`, nb ? '#666' : '#2c3f66', '#777777') + D(`M4 ${Y - 40}L46 ${Y - 32}`, 5, c('or'), '#111111') + D(`M-14 ${Y - 12}L4 ${Y - 8}`, 4.5);
  if (i === 2) s += F(`M0 -96L-30 -114V-78ZM0 -96L30 -114V-78Z`, c('cerise')) + Fr(0, -96, 8, c('cerise'), '#ffffff', 3.4) + D(`M-14 ${Y - 10}L4 ${Y - 14}`, 4.5);
  return s; }
/** Un ours patineur, bras en couronne, une jambe croisée. Ses lames en (0, 0), haut de 214. */
function patineur(K, poil, habit) { const nb = K.nb, { F, Fr, Fv, D } = crayon(K, 4.5), CL = nb ? '#ffffff' : '#fff3e2';
  const membre = (d, z, f) => K.p(d, 'none', K.o(z + 9)) + K.p(d, 'none', K.o(z, '', f)), patin = (x, y, a) => K.g(x, y, F('M-15 -20H8Q24 -14 24 -4H-15Z', '#ffffff') + D('M-18 3H28M-8 -4V3M14 -4V3', 4, '#8494ad', '#111111'), 1, a);
  return membre('M-12 -70C-14 -50 -16 -38 -16 -22', 24, poil) + patin(-16, -6, 0) + membre('M14 -72C34 -56 26 -38 8 -26', 22, poil) + patin(8, -14, 34)
    + membre('M-34 -122C-66 -140 -66 -176 -24 -204', 19, poil) + membre('M34 -122C66 -140 66 -176 24 -204', 19, poil)
    + F('M-38 -126C-48 -86 -40 -58 0 -56S48 -86 38 -126Q0 -142 -38 -126Z', habit, '#eeeeee') + D('M-22 -128L0 -100L22 -128', 4) + [[-22, -92], [0, -84], [22, -92]].map(([x, y]) => K.ro(x, y, 3.4, nb ? '#111' : '#ffe58a', RIEN)).join('') + F('M-34 -76C-58 -72 -68 -58 -60 -46Q-46 -56 -32 -44Q-16 -54 0 -43Q16 -54 32 -44Q46 -56 60 -46C68 -58 58 -72 34 -76Q0 -66 -34 -76Z', CL)
    + Fr(-25, -190, 11, poil) + Fr(25, -190, 11, poil) + F('M-36 -164C-36 -196 36 -196 36 -164S20 -132 0 -132S-36 -134 -36 -164Z', poil) + Fv(0, -150, 17, 13, CL) + F('M-7 -158H7L0 -150Z', K.encre, '#111111', 2) + D('M-20 -168q6 -7 12 0M8 -168q6 -7 12 0M-7 -144q7 6 14 0', 4); }

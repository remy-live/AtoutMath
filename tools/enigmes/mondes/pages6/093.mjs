// AU KILO — un étal de champignons sous un grand chapeau rouge, tenu par trois lutins. Huit paniers : une masse, un prix. On calcule le prix d'un kilo (5 kg : je divise par 5 ; 100 g : je multiplie par 10), on écarte les deux paniers trop chers, puis on range les autres du moins cher au plus cher.
// Le piège : ranger ou écarter d'après les prix écrits. Le panier à 2 € est le plus cher de tous (20 € le kilo) ; celui à 24 € est au milieu. Deux paniers sont en trop : les lettres ne donnent pas le mot sans le calcul.
// Unicité : verifier() recalcule les huit prix au kilo depuis les ardoises dessinées, exige qu'ils soient tous différents, et loin de la limite de 15 €.
import { crayon, donne, exige, lire, n1, numero, pastille, RIEN, signes, suite, titre } from '../outils-6-10.mjs';
const PANIERS = [['3 kg', '24', 'E'], ['250 g', '3', 'R'], ['500 g', '9', 'N'], ['5 kg', '20', 'A'], ['100 g', '1', 'U'], ['100 g', '2', 'S'], ['2 kg', '6', 'R'], ['500 g', '3', 'L']], LIMITE = '15';
const grammes = (m) => { const [, n, u] = m.match(/^(\d+) (kg|g)$/); return u === 'kg' ? String(+n * 1000) : n; }, kilo = ([m, p]) => donne([grammes(m), p], '1000');
const cher = (p) => lire(kilo(p)) > lire(LIMITE), ORDRE = PANIERS.filter(p => !cher(p)).sort((a, b) => lire(kilo(a)) - lire(kilo(b)));
export default { nom: 'Au kilo', reponse: 'RALEUR', dur: 1, maths: ['prix au kilo : revenir à l’unité'], mecanisme: 'ranger des paniers au prix du kilo', monde: 'un étal de champignons sous un chapeau rouge géant, et trois lutins', source: '6e, chapitre 10',
  police: 'baloo-2', polices: ['spicy-rice'], C: { encre: '#1d2b1c', foret: '#35633f', mousse: '#4d8350', rouge: '#dd4430', creme: '#fff6e0', bois: '#b9793f', bois2: '#8f5626', or: '#f3bb3f', corr: '#0a5fb4' },
  NB: { foret: '#ffffff', mousse: '#eeeeee', rouge: '#ffffff', creme: '#ffffff', bois: '#eeeeee', bois2: '#dddddd', or: '#ffffff' },
  consigne: `Écarte les paniers à plus de ${LIMITE} € le kilo. Range les autres du moins cher au plus cher, au kilo, et écris leurs lettres.`, pouce: 'Combien de paquets de 100 g dans un kilo ? Et combien de fois 250 g ?',
  verifier: () => { exige(new Set(PANIERS.map(kilo)).size === 8 && ORDRE.length === 6, 'huit prix au kilo différents, deux de trop'); exige(PANIERS.every(p => Math.abs(lire(kilo(p)) - lire(LIMITE)) >= 3000), 'loin de la limite'); exige(PANIERS.filter(cher).every(p => +p[1] < 10), 'trop cher ne se voit pas sur le prix écrit'); return ORDRE.map(p => p[2]).join(''); },
  marque: (K, i) => K.t(0, 0, i ? i + 1 + 'e' : '1er', 40, { w: 700, f: K.nb ? '#111' : K.c('creme') }),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { A, F, Fr, Fv, Fq, D, C } = crayon(K, 4), cl = nb ? '#111' : c('creme');
    // ── La forêt : troncs et fougères, au fond. ──
    let s = K.fond(nb ? '#fff' : c('foret')) + C([[20, 60], [250, 46], [520, 70], [770, 50], [1000, 64]].map(([x, w], i) => K.p(`M${x - w} 1300C${x - w * .5} 900 ${x - w * .6} 500 ${x - w * .4} 100H${x + w * .4}C${x + w * .6} 500 ${x + w * .5} 900 ${x + w} 1300Z`, i % 2 ? '#2d5637' : '#3f7149', RIEN)).join('') + suite(60, i => { const q = K.alea(i + 9); return K.ro(q() * 1050, 240 + q() * 1000, 2 + q() * 3.4, '#a9cf7e', 'stroke="none" opacity=".6"'); }).join(''));
    // ── Les lutins, derrière les paniers du haut. ──
    s += K.g(296, 604, lutin(K, 0)) + K.g(525, 604, lutin(K, 1)) + K.g(754, 604, lutin(K, 2));
    // ── Le grand chapeau rouge, ses points, l'enseigne ; les lamelles. ──
    s += F('M-60 236C-60 40 200 -90 525 -90S1110 40 1110 236C900 286 150 286 -60 236Z', '#f2dcb4', '#ffffff') + C(suite(41, i => K.p(`M${-40 + i * 28.2} 232Q${n1(120 + i * 20.2)} 262 ${n1(200 + i * 16.2)} 274`, 'none', K.o(2.4, 'opacity=".45"', '#a67c45'))).join(''));
    s += F('M-60 226C-60 30 200 -100 525 -100S1110 30 1110 226C900 262 150 262 -60 226Z', c('rouge')) + [[40, 160, 44, 30], [182, 40, 40, 24], [905, 60, 50, 32], [1012, 170, 36, 28], [775, 192, 30, 18], [250, 200, 26, 15]].map(([x, y, a, b]) => Fv(x, y, a, b, '#fff6e0', '#ffffff', 3.4)).join('');
    s += titre(K, 525, 147, 'Au kilo', 152, { F: 'spicy-rice', f: '#fff6e0', ombre: '#8d1f17', bord: '#8d1f17', be: 16, dx: 0, dy: 9 });
    // ── La consigne, sur sa planche. ──
    s += Fq(58, 280, 934, 150, '#fff6e0', 14) + K.consigne(76, 270, 898, 170, { z: 42, w: 600, lh: 1.06, v: 'center', a: 'center' });
    // ── Les étagères et les six paniers. ──
    s += [[872, 0], [1206, 4]].map(([y, k]) => Fq(-40, y, 1130, 26, c('bois')) + C(D(`M-20 ${y + 10}H400M520 ${y + 16}H1000`, 2.4, '#8f5626')) + PANIERS.slice(k, k + 4).map((p, j) => { const x = 181 + j * 229.4; return K.g(x, y, panier(K, p, k + j)) + K.corr(K.t(x + 24, y - 36, kilo(p), 46, { w: 800, f: K.ROUGE }) + (cher(p) ? K.p(`M${n1(x - 84)} ${y - 240}L${n1(x + 84)} ${y - 134}`, 'none', K.o(9, '', K.ROUGE)) : '')); }).join('')).join('');
    // ── Le comptoir. ──
    s += Fq(-40, 1232, 1130, 500, c('bois2'), 0, '#ffffff') + C(suite(5, i => D(`M-20 ${1300 + i * 58}H1080`, 3, '#74431a', '#111', 'opacity=".6"')).join(''));
    s += K.t(66, 1266, 'le moins cher', 36, { w: 700, a: 'start', f: cl }) + K.t(984, 1266, 'le plus cher', 36, { w: 700, a: 'end', f: cl }) + D('M308 1267H760M742 1253L762 1267L742 1281', 5, c('or'), '#111');
    s += pastille(K, 112, 1408, K.n, 42, { fond: c('or'), z: 46 }) + signes(K, 916, 1350, 48, p => K.g(0, 0, cepe(K, p), .62), 1);
    return s + K.cases(1356, { cote: 104, jeu: 18, x: 520, z: 82, marque: 28, dessin: (x, y, k) => K.r(x, y, k, k, '#fff', 12, K.o(5)) }) + K.pied({ z: 21, w: 600, f: cl }); },
  etapes: ['Je reviens toujours à 1 kg. Pour 5 kg à 20 €, 20 : 5 = 4 € le kilo (A). Pour 3 kg à 24 €, 24 : 3 = 8 € (E). Pour 2 kg à 6 €, 6 : 2 = 3 € (R).', 'Dans 1 kg, il y a 10 fois 100 g, donc 10 € (U) et 20 € (S) ; 4 fois 250 g, donc 12 € (R) ; 2 fois 500 g, donc 6 € (L) et 18 € (N).', 'S et N sont trop chers. Pour les autres, dans l’ordre : 3, 4, 6, 8, 10 et 12 €.', 'Un client n’est jamais content : quel RÂLEUR !'] };
/** Le petit champignon des difficultés. */
function cepe(K, p) { const nb = K.nb, o = K.o(6); return K.p('M-12 0C-14 22 -18 34 -14 40H14C18 34 14 22 12 0Z', nb ? '#fff' : '#fff6e0', o) + K.p('M-36 4C-36 -26 -16 -38 0 -38S36 -26 36 4Q0 14 -36 4Z', p ? (nb ? '#555' : K.c('rouge')) : '#ffffff', o); }
/** Un panier, le même pour les huit ; plus il pèse, plus il est plein : 100 g, un seul champignon ; 5 kg, un tas. [x, y, inclinaison], du fond vers l'avant. */
const TAS = { '100 g': [[0, -232, 0]], '250 g': [[-38, -232, -10], [38, -232, 10]], '500 g': [[-68, -232, -14], [68, -232, 14], [0, -234, 0]], '2 kg': [[-50, -258, -10], [48, -260, 12], [-94, -232, -34], [94, -232, 34], [0, -232, 0]], '3 kg': [[0, -286, 4], [-50, -260, -10], [50, -262, 12], [-94, -232, -34], [94, -232, 34], [0, -234, 0]], '5 kg': [[0, -318, 0], [-46, -290, -12], [48, -292, 12], [-88, -260, -24], [88, -260, 24], [0, -264, 0], [-50, -232, -8], [50, -232, 8]] };
function panier(K, [m, p, l], i) { const nb = K.nb, { F, Fq, D, C } = crayon(K, 4), [cz, pd] = [['#c98a52', '#fff1d6'], ['#f2b23c', '#ffe3a0'], ['#a86a86', '#f6e3ec'], ['#e9dcc6', '#ffffff']][(i * 3 + (i >> 2)) % 4];
  const ch = (x, y, k, a) => K.g(x, y, K.p('M-10 0C-12 16 -15 26 -12 32H12C15 26 12 16 10 0Z', nb ? '#fff' : pd, K.o(4)) + K.p('M-34 4C-34 -22 -16 -34 0 -34S34 -22 34 4Q0 14 -34 4Z', nb ? '#fff' : cz, K.o(4)), k, a);
  const tas = TAS[m].map(([x, y, a]) => ch(x, y, .96, a)).join('');
  const corps = F('M-128 -208H128L108 -124H-108Z', '#dca763', '#ffffff', 5) + C(D('M-120 -182H120M-114 -154H114', 3.4, '#a8713a') + suite(9, k => D(`M${-104 + k * 26} -206L${-90 + k * 22.4} -126`, 3, '#a8713a')).join('')) + F('M-136 -218H136V-198H-136Z', '#c98a45', '#dddddd', 5);
  // L'ardoise claire : la masse et le prix, puis le kilo à remplir.
  return K.g(0, -23, tas + corps, .8) + pastille(K, 0, -158, l, 33, { z: 45, w: 800 }) + Fq(-108, -124, 216, 122, '#ffffff', 10) + D('M-96 -64H96', 2.6, '#b9793f', '#999999') + K.g(m.endsWith('kg') ? (p.length > 1 ? -17 : -4) : 7, 0, K.t(-9, -91, m, 37, { w: 700, a: 'end' }) + D('M3 -94H25M16 -103L26 -94L16 -85', 4) + K.t(36, -91, p + '\u00a0€', 37, { w: 700, a: 'start' })) + K.t(-98, -31, '1 kg', 40, { w: 600, a: 'start' }) + D('M-14 -14H64', 3.4, E_(K), '#111', 'stroke-dasharray="3 9"') + K.t(99, -31, '€', 40, { w: 600, a: 'end' }); }
const E_ = (K) => K.encre;
/** Un lutin, à mi-corps : bonnet pointu, oreilles en feuille ; une barbe blanche, deux tresses brunes, une barbe rousse. */
function lutin(K, i) { const nb = K.nb, E = K.encre, { F, Fr, Fv, D, C } = crayon(K, 4), P = ['#dba679', '#f4cda9', '#c98f63'][i], B = ['#f3bb3f', '#7fb0c9', '#a9cf7e'][i];
  let s = F('M-78 260C-80 60 -70 -18 0 -18S80 60 78 260Z', ['#8a5a86', '#c9603c', '#3f6f9c'][i], '#eeeeee') + [-1, 1].map(g => F(`M${g * 44} -66C${g * 62} -84 ${g * 80} -88 ${g * 90} -92C${g * 86} -70 ${g * 74} -50 ${g * 46} -48Z`, P)).join('');
  s += F('M-50 -72C-52 -110 -30 -122 0 -122S52 -110 50 -72C50 -38 28 -20 0 -20S-50 -38 -50 -72Z', P);
  if (i !== 1) s += F('M-50 -58C-38 -44 -20 -42 0 -46C20 -42 38 -44 50 -58C56 -16 32 16 0 26C-32 16 -56 -16 -50 -58Z', i ? '#b5562f' : '#f8f4e8', i ? '#dddddd' : '#ffffff');
  // Les tresses, entières : trois torsades et un ruban.
  else s += F('M-50 -84C-40 -110 40 -110 50 -84C30 -96 -30 -96 -50 -84Z', '#7a4a2c', '#dddddd') + [-1, 1].map(g => suite(4, k => Fv(g * (52 + k * 2), -66 + k * 23, 13, 15, '#7a4a2c', '#dddddd', 3.4)).join('') + F(`M${g * 60 - 10} 18H${g * 60 + 10}L${g * 60 + 13} 38H${g * 60 - 13}Z`, '#7a4a2c', '#dddddd', 3.4) + Fv(g * 60, 17, 12, 6, '#f3bb3f', '#ffffff', 3)).join('');
  // Les yeux, les sourcils, un nez ordinaire, la bouche : deux sourient, le troisième compte.
  s += [-1, 1].map(g => K.ro(g * 19, -82, 9, '#ffffff', K.o(3)) + K.ro(g * 19 + [3, 0, -3][i], -81, 4.8, E, RIEN) + D(i === 2 && g > 0 ? 'M10 -100Q20 -106 30 -101' : `M${g * 10} -98Q${g * 20} -102 ${g * 29} -96`, 4)).join('') + D('M-5 -64Q0 -59 5 -64', 4) + C(K.ov(-31, -62, 8, 5, '#e98a72', 'stroke="none" opacity=".6"') + K.ov(31, -62, 8, 5, '#e98a72', 'stroke="none" opacity=".6"')) + D(['M-15 -34Q0 -22 15 -34', 'M-15 -44Q0 -30 15 -44', 'M-10 -32H10'][i], 4.4);
  // Le bonnet.
  return s + F(['M-56 -100C-40 -140 -20 -168 34 -182C30 -154 44 -124 56 -100Z', 'M-56 -100C-42 -136 -14 -168 -2 -192C14 -168 42 -136 56 -100Z', 'M-56 -100C-44 -124 -30 -154 -34 -182C20 -168 40 -140 56 -100Z'][i], B) + F('M-62 -104C-30 -118 30 -118 62 -104L58 -86C30 -98 -30 -98 -58 -86Z', '#fff6e0', '#ffffff') + Fr([34, -2, -34][i], [-182, -192, -182][i], 10, '#fff6e0', '#ffffff', 3.4); }

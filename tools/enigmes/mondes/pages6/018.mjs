// LA RÈGLE CASSÉE — cinq morceaux de règle, régulièrement gradués, où deux nombres seulement se lisent encore. On cherche ce que vaut un intervalle (0,2 ; 0,1 ; 0,05 ; 0,02 ; 0,05), puis le nombre sous la flèche ; une plaque en face propose trois réponses.
// Les pièges : croire que chaque trait vaut 0,1 ou 0,01 ; compter les traits au lieu des intervalles ; la flèche avant le premier nombre écrit (règle 2) ou après le second (règle 3).
// Unicité : verifier() mesure les traits DESSINÉS, calcule le pas d'après les deux nombres écrits, exige une seule cheville juste. Sur les 243 suites de lettres, une seule est un mot (leurres tirés avec le dictionnaire).
import { RIEN, crayon, distincts, dm, doux, n1, suite } from '../outils-6-02.mjs';
// n : le nombre d'intervalles du morceau ; e : [trait, nombre écrit] ; f : le trait de la flèche ; o : les chevilles.
const REGLES = [{ n: 7, e: [[1, '3'], [6, '4']], f: 4, o: [['3,3', 'T'], ['3,6', 'C'], ['3,8', 'M']] }, { n: 9, e: [[3, '2'], [8, '2,5']], f: 1, o: [['1,98', 'S'], ['2,2', 'L'], ['1,8', 'O']] }, { n: 6, e: [[1, '7,1'], [3, '7,2']], f: 4, o: [['7,25', 'U'], ['7,3', 'N'], ['7,21', 'M']] }, { n: 7, e: [[1, '0,3'], [6, '0,4']], f: 5, o: [['0,7', 'E'], ['0,38', 'A'], ['0,34', 'S']] }, { n: 12, e: [[1, '1'], [11, '1,5']], f: 8, o: [['1,7', 'N'], ['1,07', 'P'], ['1,35', 'C']] }];
const G = 96, L = 520, X = (r, k) => G + k * L / r.n, Y = (i) => 441 + i * 184;
const lu = (r) => { const [[a, A], [b, B]] = r.e, pas = (dm(B) - dm(A)) / ((X(r, b) - X(r, a)) / (L / r.n)), v = dm(A) + pas * Math.round((X(r, r.f) - X(r, a)) / (L / r.n)); if (Math.abs(pas - Math.round(pas)) > 1e-6) throw new Error('pas laid : ' + pas); return Math.round(v); };
const juste = (r) => { distincts(r.o.map(o => dm(o[0])), 'chevilles'); const R = r.o.filter(o => dm(o[0]) === lu(r)); if (R.length !== 1) throw new Error(`${R.length} chevilles pour ${lu(r)}`); return R[0]; };
export default { nom: 'La règle cassée', reponse: 'COUAC', dur: 2, maths: ['trouver le pas d’une graduation, lire un décimal'], mecanisme: 'combien vaut un intervalle ?', monde: 'l’atelier d’un grillon luthier, ses violons et ses règles cassées', source: '6e, chapitre 2',
  police: 'zen-maru-gothic', polices: ['elsie-swash-caps'], C: { encre: '#2c1810', mur: '#24493d', mur2: '#1d3d33', miel: '#f0b355', clair: '#fbdfa9', acajou: '#8f3d22', creme: '#fff6e0', rouge: '#c43518', grillon: '#9ac45f', corr: '#c0156f' },
  NB: { mur: '#ffffff', mur2: '#ffffff', miel: '#ffffff', clair: '#ffffff', acajou: '#ffffff', creme: '#ffffff', rouge: '#ffffff', grillon: '#ffffff' },
  consigne: 'Ces règles sont graduées régulièrement. Que vaut un intervalle ? Lis le nombre sous la flèche et écris sa lettre.',
  pouce: 'De combien avance-t-on entre les deux nombres écrits ? En combien d’intervalles ?',
  verifier: () => REGLES.map(r => juste(r)[1]).join(''),
  marque: (K, i) => K.ro(0, 0, 29, K.nb ? '#fff' : '#c43518', K.o(3.8)) + K.t(0, -2, i + 1, 37, { w: 900, f: K.nb ? '#111' : '#fff' }),
  feuille(K) { const nb = K.nb, E = K.encre, c = K.c, P = crayon(K, 4), { A, F, Fr, Fv, Fq, T, D, O, C } = P, B = 'elsie-swash-caps', cr = nb ? '#111' : c('creme');
    // ── Le mur vert, ses lambris ; deux violons pendus. ──
    let s = K.fond(nb ? '#fff' : c('mur')) + C(suite(9, i => K.p(`M${40 + i * 124} -40V1290`, 'none', K.o(5, '', '#1d3d33'))).join(''));
    s += C(K.ro(860, 160, 260, K.degrade('lampe', [[0, '#ffdf8f', .55], [1, '#ffdf8f', 0]], 'rond'), RIEN));
    s += K.g(1004, 318, violon(K, P, '#a5472a'), .52, 5);
    // ── Le grillon, l'air coupable, un bout de règle dans chaque main. ──
    s += K.g(812, 344, grillon(K, P), .78);
    // ── Les cinq règles. ──
    s += REGLES.map((r, i) => { const y = Y(i), x0 = G - 30, x1 = G + L + 30, bon = juste(r), pas = lu(r); let t = O(`M${x0 + 6} ${y + 96}H${x1 + 4}V${y + 103}H${x0 + 10}Z`, '#15302a', 'opacity=".6"');
      const d = `M${x0 + 6} ${y}H${x1 - 4}L${x1 - 12} ${y + 22}L${x1 + 4} ${y + 40}L${x1 - 10} ${y + 58}L${x1 + 2} ${y + 74}L${x1 - 8} ${y + 96}H${x0 + 2}L${x0 + 12} ${y + 72}L${x0 - 4} ${y + 54}L${x0 + 10} ${y + 34}L${x0 - 2} ${y + 16}Z`;
      t += F(d, i % 2 ? '#f0b355' : '#fbdfa9');
      t += suite(r.n + 1, k => { const g = r.e.some(e => e[0] === k); return K.li(X(r, k), y, X(r, k), y + (g ? 42 : 30), g ? 6.5 : 4.6); }).join('') + r.e.map(([k, v]) => K.t(X(r, k), y + 65, v, 40, { w: 900 })).join('');
      // La flèche, son numéro.
      const x = X(r, r.f); t += K.p(`M${x - 7} ${y - 40}V${y - 26}H${x - 19}L${x} ${y - 4}L${x + 19} ${y - 26}H${x + 7}V${y - 40}Z`, nb ? '#333' : c('rouge'), K.o(3.4, '', nb ? '#111' : '#fff6e0')) + K.ro(x, y - 58, 27, nb ? '#fff' : c('rouge'), K.o(3.8, '', nb ? '#111' : '#fff6e0')) + K.t(x, y - 60, i + 1, 36, { w: 900, f: nb ? '#111' : '#fff' });
      t += K.corr(K.t(x + 40 * (r.f < 3 ? -1 : 1) + (r.f < 3 ? -16 : 28), y - 26, bon[0], 42, { w: 900, f: K.ROUGE, halo: '#ffffff', he: 10 }));
      // La plaque des trois réponses, en face de sa règle : le nombre, et sa lettre sur une tête de cheville.
      const xa = 700, ya = y - 47; t += O(`M${xa + 6} ${ya + 153}H990V${ya + 160}H${xa + 10}Z`, '#15302a', 'opacity=".6"') + K.r(xa, ya, 284, 153, nb ? '#fff' : c('creme'), 12, K.o(4)) + suite(2, k => K.li(xa + 34, ya + 4 + 49 * (k + 1), xa + 200, ya + 4 + 49 * (k + 1), 2.4, 'stroke-dasharray="2 9"')).join('');
      t += r.o.map(([v, l], k) => { const Yc = ya + 29 + k * 49; return K.t(xa + 118, Yc - 3, v, 38, { w: 900 }) + K.ov(xa + 236, Yc, 37, 22, nb ? '#fff' : i % 2 ? '#f6c777' : '#fbdfa9', K.o(3, '', nb ? '#999' : '#c98f45')) + K.t(xa + 236, Yc - 2, l, 39, { w: 900 }) + (l === bon[1] ? K.corr(K.ov(xa + 236, Yc, 39, 23, 'none', K.o(8, '', K.ROUGE))) : ''); }).join('');
      t += K.ro(xa, ya + 78, 27, nb ? '#fff' : c('rouge'), K.o(3.8, '', nb ? '#111' : '#fff6e0')) + K.t(xa, ya + 76, i + 1, 36, { w: 900, f: nb ? '#111' : '#fff' });
      return t; }).join('');
    // ── Le titre (sa règle de bois est cassée, elle aussi), le numéro, la consigne. ──
    s += K.t(66, 96, 'La règle', 84, { F: B, w: 900, a: 'start', f: nb ? '#111' : c('miel') }) + `<g transform="rotate(5 400 100)">${K.t(414, 94, 'cassée', 84, { F: B, w: 900, a: 'start', f: nb ? '#111' : c('miel') })}</g>`;
    s += K.points(748, 80, { pas: 44, signe: (x, y, p) => K.g(x, y, K.p('M0 26C-16 26 -18 12 -10 4C-15 -4 -11 -14 -3 -14V-30H3V-14C11 -14 15 -4 10 4C18 12 16 26 0 26Z', p ? nb ? '#111' : c('miel') : nb ? '#fff' : '#24493d', K.o(3.2, '', nb ? '#111' : c('miel')))) });
    s += Fr(902, 82, 38, '#fff6e0') + K.t(902, 82, K.n, 46, { w: 900 });
    s += K.consigne(66, 150, 620, 200, { z: 42, w: 700, lh: 1.14, f: cr });
    // ── L'établi et les copeaux. ──
    s += Fq(-40, 1291, 1130, 400, '#8f3d22', 0) + C(K.p('M-20 1340Q300 1320 620 1346T1080 1334M-20 1480Q260 1468 540 1486T1080 1476', 'none', K.o(4, '', '#7a301a')));
    s += [[64, 1304, 1], [612, 1304, -1]].map(([x, y, g]) => K.g(x, y, F('M-26 6C-34 -18 4 -30 14 -10C20 4 0 12 -4 0C-6 -8 4 -10 6 -4C2 -20 -20 -14 -14 4Z', '#fbdfa9', '#ffffff', 3), 1, 0, g)).join('');
    return s + K.cases(1376, { cote: 104, jeu: 66, z: 80, marque: 40, dessin: (x, y, k) => K.r(x - 9, y - 9, k + 18, k + 18, nb ? '#fff' : c('miel'), 14, K.o(4)) + K.r(x, y, k, k, '#ffffff', 8, K.o(4)) }) + O('M-40 1500H1090V1640H-40Z', '#5e2413') + K.pied({ z: 21, w: 700, f: cr }); },
  etapes: ['1 : de 3 à 4, cinq intervalles, 0,2 chacun ; trois intervalles après 3, c’est 3,6, C. 2 : de 2 à 2,5, cinq intervalles de 0,1 ; deux avant 2, c’est 1,8, O.', '3 : de 7,1 à 7,2, deux intervalles de 0,05 ; un après 7,2, c’est 7,25, U. 4 : cinq intervalles de 0,02 ; quatre après 0,3, c’est 0,38, A.', '5 : de 1 à 1,5, dix intervalles de 0,05 ; sept après 1, c’est 1,35, C.', 'Avec des règles pareilles, le violon fait un COUAC !'] };
/** Un violon pendu par sa volute ; (0, 0) : le bas de la caisse. t : la teinte. */
function violon(K, P, t) { const { F, Fr, D, Fq } = P; return F('M0 0C-60 0 -96 -30 -94 -84C-92 -118 -62 -124 -62 -146C-62 -168 -82 -170 -80 -204C-78 -240 -44 -256 0 -256C44 -256 78 -240 80 -204C82 -170 62 -168 62 -146C62 -124 92 -118 94 -84C96 -30 60 0 0 0Z', t) + Fq(-13, -440, 26, 250, '#2c1810', 4, '#cccccc') + F('M-16 -440C-22 -480 -24 -500 0 -506C22 -506 26 -486 14 -476C22 -466 18 -450 16 -440Z', t) + [-1, 1].map(g => Fr(g * 27, -458, 8, '#f0b355', '#ffffff', 3) + Fr(g * 27, -482, 8, '#f0b355', '#ffffff', 3) + D(`M${g * 34} -150c${g * 14} 10 ${g * -8} 30 ${g * 8} 46`, 5)).join('') + F('M-24 -100H24L18 -112H-18Z', '#fbdfa9', '#ffffff', 3) + F('M-16 -64H16L9 -8H-9Z', '#2c1810', '#cccccc', 3) + D('M-6 -430V-66M0 -430V-66M6 -430V-66', 1.6, '#fff6e0', '#111111'); }
/** Un grillon luthier en tablier ; (0, 0) : le bas du buste. */
function grillon(K, P) { const { F, Fr, Fv, D, T, oeil, C } = P, nb = K.nb, f = '#9ac45f', g = '#7ba545';
  let s = D('M-20 -232C-40 -290 -96 -300 -130 -276M20 -232C40 -292 90 -306 128 -286', 6, '#5e8336', '#111111');
  s += F('M-84 6C-88 -56 -56 -92 0 -92C56 -92 88 -56 84 6Z', '#fff6e0') + F('M-52 6L-46 -70Q0 -56 46 -70L52 6Z', '#c97a3a', '#e2e2e2') + D('M-46 -70L-32 -90M46 -70L32 -90', 7, '#c97a3a', '#777777') + F('M-22 -36H22V-12Q0 -2 -22 -12Z', '#a85f28', '#ffffff', 3);
  // Les bras écartés, et les deux moitiés de la règle.
  s += T('M-72 -58C-100 -50 -116 -66 -118 -92', 17, f, '#fff', 3.8) + T('M72 -58C100 -50 116 -66 118 -92', 17, f, '#fff', 3.8);
  s += F('M-168 -128L-92 -140L-98 -126L-86 -118L-96 -106L-162 -96Z', '#f0b355') + F('M168 -138L92 -136L100 -124L88 -114L98 -104L166 -106Z', '#f0b355') + Fv(-122, -98, 16, 12, f, '#fff', 3.6) + Fv(122, -98, 16, 12, f, '#fff', 3.6);
  // La tête, haute et ronde ; les lunettes ; la bouche en vague.
  s += F('M0 -244C44 -246 66 -210 62 -168C58 -122 34 -92 0 -92C-34 -92 -58 -122 -62 -168C-66 -210 -44 -246 0 -244Z', f) + C(K.p('M0 -236C-28 -234 -46 -220 -50 -196Q-26 -222 0 -222Q26 -222 50 -196C46 -220 28 -234 0 -236Z', '#b9dc80', RIEN));
  s += oeil(-30, -172, 24, .5, .5) + oeil(30, -172, 24, -.5, .5) + D('M-6 -174Q0 -180 6 -174', 4) + D('M-52 -212Q-36 -218 -20 -206M52 -212Q36 -218 20 -206', 5) + D('M-22 -120Q-14 -130 -6 -122T10 -122T24 -124', 4.4) + (nb ? '' : K.ro(-44, -136, 8, '#e98b6a', 'stroke="none" opacity=".6"') + K.ro(44, -136, 8, '#e98b6a', 'stroke="none" opacity=".6"'));
  return s + F('M-20 -86L0 -76L20 -86V-62L0 -72L-20 -62Z', '#c43518', '#dddddd', 3.4); }

// LE VOYAGE SCOLAIRE — cinq problèmes, cinq divisions, et chaque fois une autre façon de répondre : arrondir au-dessus (les cars, les dortoirs), garder le reste (la photo), arrondir au-dessous (les sacs pleins), continuer après la virgule (le prix d'un casque).
// Les pièges : oublier les adultes (93 élèves tiendraient dans 2 cars, pas 98 personnes) ; donner toujours le quotient ; répondre 11 pour la photo. Les nombres d'élèves et d'adultes sont écrits sur le car.
// Unicité : verifier() refait les cinq divisions, et la somme des chiffres, écrite sur l'étiquette du cadenas, permet à l'élève de se contrôler : une seule erreur la fausse toujours.
import { RIEN, casesA, crayon, enClair, euclide, quotient, suite } from '../outils-6-06.mjs';
const ELEVES = 93, ADULTES = 5, PLACES = 48, LITS = 12, RANG = 8, POMMES = [58, 6], CASQUES = [8, 50];
const plusHaut = (a, b) => { const { q, r } = euclide(a, b); return r ? q + 1 : q; };
const REPONSES = () => [String(plusHaut(ELEVES + ADULTES, PLACES)), String(plusHaut(ELEVES, LITS)), String(euclide(ELEVES, RANG).r), String(euclide(...POMMES).q), enClair(quotient(CASQUES[1], CASQUES[0]))];
/** Le chiffre que chaque réponse donne au cadenas : elle-même, ou les dixièmes du prix. */
const chiffres = () => { const R = REPONSES(), C = [...R.slice(0, 4), R[4].split(',')[1][0]]; if (C.some(c => !/^\d$/.test(c))) throw new Error('un chiffre par roue'); return C; };
const SOMME = chiffres().reduce((a, c) => a + +c, 0);
const ETAPES = [
  ['bus', `Un car a ${PLACES} places. Combien de cars pour emmener tout le monde ?`, ''],
  ['bed', `${ELEVES} élèves, des dortoirs de ${LITS} lits. Combien de dortoirs faut-il ?`, ''],
  ['camera', `Photo ! ${ELEVES} élèves en rangs de ${RANG}. Combien sont-ils au dernier rang ?`, ''],
  ['red-apple', `${POMMES[0]} pommes à ranger, ${POMMES[1]} par sac. Combien de sacs seront pleins ?`, ''],
  ['rescue-workers-helmet', `On loue ${CASQUES[0]} casques pour ${CASQUES[1]} € en tout. Quel est le prix d’un casque ?`, ' €']];
export default { nom: 'Le voyage scolaire', reponse: '38592', dur: 3, maths: ['interpréter quotient et reste', 'division décimale', 'problèmes'], mecanisme: 'cinq divisions, un cadenas', monde: 'un car orange plein de lamas au pied d’un volcan violet, un jour de sortie', source: '6e, chapitre 6',
  police: 'quicksand', polices: ['bowlby-one'], C: { encre: '#2b1a40', ciel: '#ffcdb8', volcan: '#7f5bab', volcan2: '#9c7bc4', sol: '#f7d08f', car: '#ff7d1f', car2: '#e55f0c', menthe: '#36b9a6', creme: '#fffaf0', route: '#574a70', corr: '#0b66cf' },
  NB: { ciel: '#ffffff', volcan: '#ffffff', volcan2: '#eeeeee', sol: '#ffffff', car: '#ffffff', car2: '#e2e2e2', menthe: '#dddddd', creme: '#ffffff', route: '#eeeeee' },
  consigne: 'Les goûters sont enfermés dans la soute ! Chaque réponse donne un chiffre du cadenas. Pour le prix, garde seulement le chiffre des dixièmes.',
  pouce: 'Combien de personnes dans ces cars ? Et que devient le reste, à chaque fois ?',
  verifier: () => { const C = chiffres().join(''); if ([...C].reduce((a, c) => a + +c, 0) !== SOMME) throw new Error('somme'); if (plusHaut(ELEVES, PLACES) === plusHaut(ELEVES + ADULTES, PLACES)) throw new Error('les adultes ne comptent pas'); return C; },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, BO = 'bowlby-one', { F, Fr, Fv, Fq, C, D } = crayon(K, 4), n1 = K.n1;
    // ── Le ciel du matin, le volcan qui fume, les crêtes. ──
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#ffb6a3'], [.3, '#ffe3c4'], [.45, '#ffeed6']]));
    s += [[826, 128, 34], [858, 90, 46], [912, 62, 58], [982, 34, 74], [1060, 20, 60]].map(([x, y, r]) => K.ro(x, y, r, nb ? '#fff' : '#fff4ea', K.o(4))).join('') + [[826, 128, 34], [858, 90, 46], [912, 62, 58], [982, 34, 74], [1060, 20, 60]].map(([x, y, r]) => K.ro(x, y, r - 2, nb ? '#fff' : '#fff4ea', RIEN)).join('');
    s += F('M-40 520L120 430L260 492L420 420L560 500V640H-40Z', nb ? '#fff' : '#c9a4d4', '#ffffff');
    s += F('M470 620C600 500 690 330 752 168Q796 190 838 164Q882 192 916 170C960 330 1010 440 1100 540V640Z', c('volcan'), '#ffffff') + F('M752 168Q796 190 838 164Q882 192 916 170L944 262L908 232L880 290L842 236L806 300L772 244L716 268Z', nb ? '#fff' : '#fff4ea', '#ffffff') + F('M764 158Q838 136 908 160Q920 180 838 184T764 158Z', nb ? '#999' : '#e2504a', '#bbbbbb') + C(K.p('M838 184C820 320 860 420 830 600H1100V540C1010 440 960 330 916 170Q880 190 838 184Z', '#6d4b99', 'stroke="none" opacity=".35"'));
    // ── Le sol, la route. ──
    s += F('M-40 592Q300 568 620 588T1090 574V1700H-40Z', c('sol'), '#ffffff') + Fq(-40, 640, 1130, 62, c('route'), 0) + suite(10, i => K.r(-10 + i * 116, 667, 62, 8, nb ? '#111' : '#ffe6b0', 0, RIEN)).join('');
    s += cactus(K, 986, 638, 1) + cactus(K, 34, 632, .7);
    s += K.g(70, 432, car(K)) + K.t(415, 590, `${ELEVES} élèves et ${ADULTES} adultes`, 41, { w: 700 });
    // ── Le titre, la consigne. ──
    const titre = (x, y, t, z) => K.t(x, y, t, z, { F: BO, a: 'start', f: nb ? '#111' : '#2b1a40', halo: nb ? '#fff' : '#fffaf0', he: 14 });
    s += titre(66, 98, 'Le voyage', 72) + titre(66, 174, 'scolaire', 72);
    s += K.ro(500, 172, 34, nb ? '#fff' : c('car'), K.o(4)) + K.t(500, 174, K.n, 38, { w: 700 }) + K.points(566, 172, { pas: 48, signe: (x, y, p) => K.p(`M${x - 22} ${y + 17}L${x - 7} ${y - 15}h14L${x + 22} ${y + 17}Z`, p ? (nb ? '#555' : c('volcan')) : '#fff', K.o(3.6)) + K.p(`M${x - 4} ${y - 21}q-4 -7 3 -11`, 'none', K.o(3)) });
    s += K.consigne(66, 207, 640, 158, { z: 32, w: 700, lh: 1.16, v: 'center' });
    // ── Les cinq problèmes, et le brouillon. ──
    const R = REPONSES();
    suite(6, i => { const x = 60 + (i % 2) * 470, y = 716 + (i >> 1) * 198, w = 460, h = 188; if (i === 5) { s += K.r(x, y, w, h, nb ? '#fff' : '#fffaf0', 14, K.o(4, 'stroke-dasharray="14 10"')) + K.t(x + 20, y + 26, 'brouillon', 30, { a: 'start', w: 600 }); return; }
      const [ic, t, u] = ETAPES[i];
      s += C(K.r(x + 5, y + 7, w, h, '#d9a45a', 16, 'stroke="none" opacity=".6"')) + Fq(x, y, w, h, c('creme'), 16) + K.g(x + 64, y + 62, K.ro(0, 0, 46, nb ? '#fff' : '#ffe0c4', K.o(3.6)) + K.ico(ic, 0, 0, 66, { cerne: E, ce: 2.6 }));
      s += K.r(x + 12, y + 118, 104, 58, '#ffffff', 10, K.o(3.6)) + (u ? K.t(x + 99, y + 149, '€', 30, { w: 700 }) : '') + K.corr(K.t(x + (u ? 51 : 64), y + 149, R[i], u ? 36 : 44, { w: 700, f: K.ROUGE }));
      s += K.txt(x + 132, y + 6, w - 144, h - 12, t, { z: 33, w: 700, lh: 1.17, v: 'center' }); });
    // ── Le cadenas de la soute, couché : cinq roues, cinq chiffres. ──
    s += K.p('M330 1352H190Q112 1352 112 1404T190 1456H330', 'none', K.o(38)) + K.p('M330 1352H190Q112 1352 112 1404T190 1456H330', 'none', K.o(29, '', nb ? '#dddddd' : '#c9cfdd'));
    s += Fq(276, 1314, 708, 182, c('menthe'), 26) + C(K.p('M298 1326H962', 'none', K.o(7, 'opacity=".5"', '#ffffff')));
    s += K.p('M60 1378L82 1354H266V1456H82L60 1432Z', '#ffffff', K.o(3.6)) + K.ro(76, 1405, 5, E, RIEN) + K.t(171, 1385, 'Somme des', 28, { w: 700 }) + K.t(171, 1427, `chiffres : ${SOMME}`, 28, { w: 700 });
    const L = suite(5, i => [298 + i * 138, 1382]);
    s += L.map(([x, y], i) => K.g(x + 53, 1350, K.ro(0, 0, 27, '#ffffff', K.o(3.4)) + K.ico(ETAPES[i][0], 0, 0, 38, { cerne: E, ce: 2.2 }))).join('') + casesA(K, L.map(([x, y]) => [x, y]), { cote: 104, z: 84, dessin: (x, y, k) => K.r(x, y, k, k, '#fff', 12, K.o(4.6)) });
    return s + K.pied({ z: 21, w: 600 }); },
  etapes: ['93 + 5 = 98 personnes, et 98 = 48 × 2 + 2, donc 3 cars. 93 = 12 × 7 + 9, donc 8 dortoirs.', '93 = 8 × 11 + 5, donc 5 élèves au dernier rang. 58 = 6 × 9 + 4, donc 9 sacs pleins.', '50 : 8 = 6,25. Un casque coûte 6,25 €, chiffre des dixièmes 2.', 'Le contrôle : 3 + 8 + 5 + 9 + 2 = 27. À l’attaque des goûters !'] };
/** Un cactus en candélabre. */
function cactus(K, x, y, k) { const f = K.nb ? '#ffffff' : '#36b9a6', d = 'M0 0V-120M0 -46H-34V-84M0 -62H32V-104'; return K.g(x, y, K.p(d, 'none', K.o(34)) + K.p(d, 'none', K.o(26, '', f)) + K.p('M0 -8V-116', 'none', K.o(2.6, 'stroke-dasharray="7 9"')), k); }
/** Le car orange, large de 720, haut de 250 (roues comprises), son coin haut gauche en (0, 0). */
function car(K) { const nb = K.nb, c = K.c, o = (e = 4) => K.o(e), O = c('car'), O2 = c('car2'), V = nb ? '#ffffff' : '#cdeef2';
  let s = K.p('M20 40Q20 8 56 8H640Q690 8 700 60L716 150V222H4V60Z', O, o(5)) + K.p('M4 184H716V222H4Z', O2, o()) + K.p('M60 8V-8H560V8', nb ? '#eee' : '#fff0d8', o());
  // Les bagages, sur le toit.
  s += [[84, 86, 46, '#36b9a6'], [178, 70, 34, '#7f5bab'], [256, 104, 52, '#e2504a'], [368, 80, 38, '#fff0d8'], [456, 88, 48, '#36b9a6']].map(([x, w, h, f], i) => K.r(x, -8 - h, w, h, nb ? (i % 2 ? '#fff' : '#ddd') : f, 8, o()) + K.p(`M${x + w * .3} ${-8 - h}q${w * .2} -14 ${w * .4} 0M${x + w * .25} ${-8 - h}V-8M${x + w * .75} ${-8 - h}V-8`, 'none', o(3))).join('');
  // Cinq fenêtres, cinq lamas ; à l'avant, le chauffeur.
  s += suite(5, i => { const x = 28 + i * 110; return K.r(x, 32, 98, 84, V, 12, o()); }).join('') + K.p('M586 32H636Q664 32 672 66L682 116H586Z', V, o());
  s += suite(5, i => K.g(77 + i * 110, 116, lama(K, i), .86)).join('') + K.g(626, 116, lama(K, 5), .82) + suite(5, i => K.p(`M${28 + i * 110} 116h98`, 'none', o(5))).join('') + K.p('M586 116H682', 'none', o(5));
  // La soute et son cadenas, la bande, les phares, les roues.
  s += K.r(58, 128, 576, 60, nb ? '#fff' : '#fffaf0', 10, o()) + K.g(602, 156, K.p('M-9 0V-9Q-9 -20 0 -20T9 -9V0', 'none', o(5)) + K.r(-15, 0, 30, 24, nb ? '#ddd' : '#36b9a6', 5, o(3.4)) + K.ro(0, 11, 3.6, K.encre, RIEN)) + K.r(690, 160, 22, 26, nb ? '#fff' : '#ffe27a', 6, o(3.4)) + K.r(-4, 190, 14, 24, nb ? '#ccc' : '#e2504a', 4, o(3.4));
  return s + [150, 560].map(x => K.ro(x, 222, 42, nb ? '#777777' : '#33264a', o()) + K.ro(x, 222, 20, '#ffffff', o()) + K.ro(x, 222, 6, K.encre, RIEN)).join(''); }
/** Un lama qui sort la tête : le bas du cou en (0, 0). q : 0 à 4, un élève ; 5, le chauffeur. */
function lama(K, q) { const nb = K.nb, o = (e = 4) => K.o(e), P = nb ? ['#fff', '#ddd', '#fff', '#eee', '#ccc', '#fff'][q] : ['#fff6e6', '#c98d5f', '#f0d3a8', '#fff6e6', '#8d6248', '#f0d3a8'][q], H = nb ? '#ffffff' : '#fff6e6';
  let s = K.p('M-26 4C-22 -30 -26 -48 -28 -62H28C26 -48 22 -30 26 4Z', P, o()) + [-1, 1].map(g => K.p(`M${g * 14} -108C${g * 12} -136 ${g * 26} -148 ${g * 32} -142C${g * 38} -132 ${g * 34} -114 ${g * 28} -102Z`, P, o())).join('');
  s += K.p('M-34 -78C-40 -112 -20 -120 0 -120S40 -112 34 -78C30 -46 16 -36 0 -36S-30 -46 -34 -78Z', P, o()) + K.p('M-18 -56C-20 -74 20 -74 18 -56C16 -40 8 -36 0 -36S-16 -40 -18 -56Z', H, o(3.4)) + K.p('M-6 -60L0 -54L6 -60M0 -54V-48' + ['M-8 -46Q0 -40 8 -46', 'M-7 -45H7', 'M-8 -47Q0 -36 8 -47Z', 'M-8 -46Q0 -40 8 -46', 'M-8 -43Q0 -49 8 -43', 'M-8 -46Q0 -40 8 -46'][q], 'none', o(3));
  if (q === 2) s += K.p('M-34 -90H34L30 -72Q18 -66 4 -78H-4Q-18 -66 -30 -72Z', nb ? '#444' : '#2b1a40', o(3)); else s += [-1, 1].map(g => K.ro(g * 18, -84, 5.6, K.encre, RIEN) + (nb ? '' : K.ro(g * 18 + 1.6, -86, 1.9, '#ffffff', RIEN))).join('') + (q === 1 ? K.p('M-26 -92l-7 -4M26 -92l7 -4', 'none', o(2.8)) : '');
  s += q === 0 || q === 5 ? K.p('M-32 -104C-32 -138 32 -138 32 -104Z', nb ? '#ddd' : ['#e2504a', '', '', '', '', '#33406f'][q], o()) + K.p('M-34 -104Q0 -116 34 -104L40 -98Q0 -108 -34 -98Z', nb ? '#bbb' : ['#c23b36', '', '', '', '', '#232c52'][q], o(3)) : q === 3 ? K.p('M-32 -104C-34 -136 34 -136 32 -104Q0 -114 -32 -104Z', nb ? '#eee' : '#36b9a6', o()) + K.ro(0, -134, 10, '#ffffff', o(3)) : K.p('M-22 -110C-30 -130 -8 -134 -4 -124C-2 -138 20 -136 16 -122C28 -124 28 -108 18 -106Q0 -100 -22 -110Z', P, o(3.4));
  return s; }

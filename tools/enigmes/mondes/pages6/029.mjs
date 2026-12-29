// LE NOMBRE MYSTÈRE DU PHARE — trois bateaux, trois rayons gradués en centièmes de kilomètre. Trois indices par bateau (arrondi, comparaison, chiffre des centièmes) ; on barre au crayon les graduations interdites, il n'en reste qu'une.
// Les pièges : une distance arrondie à 4,3 peut être plus petite que 4,3 ; « 7,0 » n'est pas 7 tout rond ; 1,07 est plus près de 1,1 que de 1.
// Unicité : verifier() passe les graduations DESSINÉES de chaque rayon au crible des trois indices, en centièmes entiers : une seule survit, avec ou sans la convention du 5 qui s'arrondit vers le haut ; et chaque indice sert (sans lui, il en resterait plusieurs).
import { RIEN, crayon, etoile, n1, suite, vers } from '../outils-6-03.mjs';
const rond = (v, haut) => { const q = v % 10; return v - q + (q > 5 || (haut && q === 5) ? 10 : 0); }, cent = (v) => v % 10;
// Un bateau : sa première et sa dernière graduation (en centièmes de km), puis ses indices, le texte et ce qu'il veut dire.
const BATEAUX = [
  { l: 'A', de: 410, a: 440, I: [['Ma distance arrondie au dixième : 4,3 km.', (v, h) => rond(v, h) === 430], ['Elle est plus petite que 4,3 km.', v => v < 430], ['Chiffre des centièmes : un multiple de 4.', v => cent(v) % 4 === 0]] },
  { l: 'B', de: 680, a: 710, I: [['Ma distance arrondie au dixième : 7,0 km.', (v, h) => rond(v, h) === 700], ['Elle est plus grande que 7 km.', v => v > 700], ['Chiffre des centièmes : un multiple de 3.', v => cent(v) % 3 === 0]] },
  { l: 'C', de: 90, a: 120, I: [['Ma distance est entre 1 km et 1,1 km.', v => v > 100 && v < 110], ['Elle est plus près de 1,1 km que de 1 km.', v => Math.abs(v - 110) < Math.abs(v - 100)], ['Chiffre des centièmes : impair, pas 9.', v => cent(v) % 2 === 1 && cent(v) !== 9]] }];
const restent = (B, h = true, sauf = -1) => suite(B.a - B.de + 1, i => B.de + i).filter(v => B.I.every((t, j) => j === sauf || t[1](v, h)));
const seule = (B) => { const R = restent(B); if (R.length !== 1 || restent(B, false).join() !== R.join()) throw new Error(`bateau ${B.l} : ${R}`); B.I.forEach((_, j) => { if (restent(B, true, j).length < 2) throw new Error(`bateau ${B.l} : l’indice ${j + 1} ne sert à rien`); }); return R[0]; };
const ecrit = (v) => `${Math.floor(v / 100)},${String(v % 100).padStart(2, '0')}`.replace(/0$/, '');
export default { nom: 'Le nombre mystère du phare', reponse: '837', dur: 3, maths: ['encadrer et arrondir pour retrouver un nombre décimal'], mecanisme: 'des indices qui barrent des graduations', monde: 'un phare rouge et blanc au soleil couchant, un perroquet statisticien et trois bateaux', source: '6e, chapitre 3',
  police: 'overpass', polices: ['alfa-slab-one'], C: { encre: '#17263a', ciel: '#ffd3a1', ciel2: '#ff9a76', mer: '#1f7a86', mer2: '#186471', mer3: '#114f5d', rayon: '#fff4b8', rouge: '#e13c3a', creme: '#fffaf0', vert: '#35a853', sable: '#f3d9a4', corr: '#d3185a' },
  NB: { ciel: '#ffffff', ciel2: '#ffffff', mer: '#ffffff', mer2: '#ffffff', mer3: '#ffffff', rayon: '#ffffff', rouge: '#d0d0d0', creme: '#ffffff', vert: '#ffffff', sable: '#ffffff' },
  consigne: 'La distance du phare à chaque bateau est une graduation du rayon. Barre celles que les indices interdisent. Le code : le chiffre des centièmes de A, de B et de C.',
  pouce: 'Quels nombres s’arrondissent à 4,3 ? Cherche aussi avant 4,3.',
  verifier: () => BATEAUX.map(b => cent(seule(b))).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { F, Fr, Fv, Fq, A, Ar, T, D, O, C } = crayon(K, 4), S = 'alfa-slab-one';
    let s = K.fond(nb ? '#fff' : K.degrade('soir', [[0, '#ff9a76'], [.16, '#ffc591'], [.27, '#ffe3b8']]));
    s += C(K.ro(870, 330, 150, '#fff0c4', 'stroke="none" opacity=".8"')) + O('M-40 210Q60 180 150 206T330 200Q200 232 -40 230Z', '#ffb48c');
    // ── La mer, en trois bandes de vagues : une par bateau. ──
    const Y = (i) => 428 + i * 276, vague = (y, f, g) => K.p(`M-40 ${y}${suite(19, k => `q15 -17 30 0t30 0`).join('')}V1640H-40Z`, nb ? '#fff' : f, nb ? K.o(3, '', g) : RIEN);
    s += BATEAUX.map((_, i) => vague(Y(i) - 14, [c('mer'), c('mer2'), c('mer3')][i], '#999')).join('');
    // Le rocher, sous le phare, et la plage où l'on pose le code.
    s += F('M-40 1300C120 1262 260 1270 420 1284S820 1262 1090 1290V1640H-40Z', c('sable'));
    // ── Les trois rayons, gradués ; ils sortent des trois fenêtres du phare. ──
    const X0 = 292, PAS = 21.4, xv = (B, v) => X0 + (v - B.de) * PAS;
    s += BATEAUX.map((B, i) => { const y = Y(i) + 190, bon = seule(B), ay = y + 6; let g = K.p(`M190 ${y - 16}L268 ${y - 56}H1100V${y + 56}H268L190 ${y + 16}Z`, c('rayon'), K.o(4));
      g += D(`M${X0 - 18} ${ay}H978M966 ${ay - 9}L978 ${ay}L966 ${ay + 9}`, 4) + suite(B.a - B.de + 1, k => { const v = B.de + k, h = v % 10 ? v % 5 ? 20 : 29 : 38; return D(`M${n1(xv(B, v))} ${ay}V${ay - h}${v % 10 ? '' : `M${n1(xv(B, v))} ${ay}V${ay + 8}`}`, v % 10 ? 3.2 : 5); }).join('') + suite(4, k => K.t(xv(B, B.de + k * 10), ay + 30, ecrit(B.de + k * 10).replace(/,$/, ''), 34, { w: 800 })).join('') + K.t(962, ay - 26, 'km', 28, { w: 700 });
      g += K.corr(suite(B.a - B.de + 1, k => B.de + k).filter(v => v !== bon).map(v => K.p(`M${n1(xv(B, v) - 8)} ${ay - 2}L${n1(xv(B, v) + 8)} ${ay - 18}`, 'none', K.o(4, '', K.ROUGE))).join('') + K.p(`M${n1(xv(B, bon))} ${ay}V${ay - 34}`, 'none', K.o(8, '', K.ROUGE)) + K.t(xv(B, bon), ay - 48, ecrit(bon), 34, { w: 900, f: K.ROUGE, halo: '#ffffff' }));
      // Les indices, et le bateau à qui ils sont.
      g += B.I.map(([t], k) => K.ro(X0 - 4, Y(i) + 26 + k * 38, 6, nb ? '#111' : '#fff4b8', RIEN) + K.t(X0 + 14, Y(i) + 28 + k * 38, t, 28.6, { w: 600, a: 'start', f: nb ? '#111' : '#ffffff' })).join('');
      return g; }).join('');
    // ── Le phare, du rocher à la lanterne. ──
    s += phare(K, BATEAUX.map((_, i) => Y(i) + 190));
    s += K.g(918, Y(0) + 62, bateau(K, 0, 'A')) + K.g(918, Y(1) + 56, bateau(K, 1, 'B')) + K.g(924, Y(2) + 58, bateau(K, 2, 'C'), .92);
    // ── Le titre, le perroquet et sa bulle. ──
    s += K.t(284, 92, 'Le nombre mystère', 67, { F: S, a: 'start', f: nb ? '#111' : '#a81f33' }) + K.t(284, 164, 'du phare', 67, { F: S, a: 'start', f: nb ? '#111' : '#a81f33' });
    s += F('M414 214H966a18 18 0 0 1 18 18V384a18 18 0 0 1 -18 18H414a18 18 0 0 1 -18 -18V326L366 318L396 296V232a18 18 0 0 1 18 -18Z', '#ffffff') + K.consigne(412, 220, 562, 178, { z: 32, w: 600, lh: 1.07, v: 'center' }) + perroquet(K, 298, 344);
    // ── Le code et son contrôle. ──
    s += K.cases(1372, { cote: 104, jeu: 34, x: 468, z: 80, dessin: (x, y, k, i) => K.r(x - 8, y - 8, k + 16, k + 16, nb ? '#fff' : c('mer'), 10, K.o(4)) + K.r(x, y, k, k, '#fff', 6, K.o(4)) + K.ro(x + k / 2, y - 22, 27, '#ffffff', K.o(3.6)) + K.t(x + k / 2, y - 19, BATEAUX[i].l, 36, { w: 800 }) });
    s += K.g(834, 1400, F('M-150 -66H150V66H-150Z', '#fffaf0') + F('M-60 66V104H-40V66ZM40 66V104H60V66Z', '#b9824d', '#ddd') + K.txt(-142, -62, 284, 124, 'La somme<br>des trois chiffres<br>du code est 18.', { z: 30, w: 700, a: 'center', v: 'center', lh: 1.18 }), .96, 1.4);
    return s + K.pied({ z: 20, w: 600 }); },
  etapes: ['A : 4,25 à 4,34 s’arrondissent à 4,3. Sous 4,3, il reste 4,25 à 4,29 ; 8 est le seul multiple de 4, donc 4,28.', 'B : de 6,95 à 7,04, l’arrondi est 7,0. Au-dessus de 7, il reste 7,01 à 7,04 ; 3 est le seul multiple de 3, donc 7,03.', 'C : entre 1 et 1,1, plus près de 1,1, cela laisse 1,06 à 1,09. Impair, pas 9 : c’est 7, donc 1,07.', 'Les centièmes donnent 8, 3, 7, et 8 + 3 + 7 = 18.'] };
/** Le phare, au milieu de x = 150 ; YF : la hauteur de ses trois fenêtres, d'où partent les rayons. */
function phare(K, YF) { const nb = K.nb, E = K.encre, { F, Fr, Fq, D, O, C } = crayon(K, 4.4), hx = (y) => 58 + (y - 352) * .042, R = nb ? '#cfcfcf' : '#e13c3a';
  const tour = `M${n1(150 - hx(352))} 352H${n1(150 + hx(352))}L${n1(150 + hx(1330))} 1330H${n1(150 - hx(1330))}Z`;
  let s = F('M-40 1450C-40 1310 50 1296 96 1312C150 1286 214 1300 240 1326C264 1350 262 1396 236 1424C170 1462 40 1470 -40 1450Z', '#6b5a58', '#e4e4e4') + K.p(tour, '#ffffff', K.o(4.4)) + K.dans('tour', `<path d="${tour}"/>`, K.suite(5, i => K.r(0, 424 + i * 196, 300, 98, R, 0, K.o(3.4))).join('') + C(K.r(150 + 26, 340, 100, 1000, '#17263a', 0, 'stroke="none" opacity=".12"'))) + K.p(tour, 'none', K.o(4.4));
  s += YF.map(y => K.p(`M126 ${y + 30}V${y - 12}A24 24 0 0 1 174 ${y - 12}V${y + 30}Z`, nb ? '#fff' : '#fff4b8', K.o(4)) + D(`M150 ${y - 36}V${y + 30}M126 ${y}H174`, 3)).join('');
  // La galerie, la lanterne, le dôme et sa girouette.
  s += F('M74 330H226L214 356H86Z', '#17263a', '#dddddd') + K.r(104, 252, 92, 78, nb ? '#fff' : '#fff4b8', 0, K.o(4.4)) + D('M127 252V330M150 252V330M173 252V330', 3.4) + F('M92 252C96 206 128 190 150 188C172 190 204 206 208 252Z', '#e13c3a', '#cfcfcf') + D('M150 188V156', 5) + Fr(150, 152, 8, '#ffcf4a') + D('M66 330V300H234V330M94 300V330M206 300V330', 4);
  // La bouée, pendue au mur, porte le numéro.
  s += Fr(150, 1034, 54, '#ffffff') + K.suite(4, i => K.g(150, 1034, F('M-12 -53Q0 -56 12 -53L8 -34Q0 -36 -8 -34Z', '#e13c3a', '#cfcfcf', 3.4), 1, 45 + i * 90)).join('') + Fr(150, 1034, 35, '#ffffff') + K.t(150, 1038, K.n, 42, { w: 800 });
  return s + K.points(114, 1262, { pas: 36, signe: (x, y, p) => K.p(etoile(x, y, 15), p ? nb ? '#111' : '#ffcf4a' : '#fff', K.o(3)) }); }
/** Trois bateaux, la lettre sur la voile, la cabine ou la cheminée ; (0, 0) : le milieu, l'eau à 44. */
function bateau(K, n, l) { const nb = K.nb, { F, Fr, Fq, D } = crayon(K, 4), coque = (f) => F('M-60 22H60L44 52H-44Z', f, '#dddddd'), w = K.p('M-70 50q12 -12 24 0t24 0t24 0t24 0t24 0t20 0', 'none', K.o(4, '', nb ? '#999' : '#d8f2f0'));
  if (!n) return D('M-4 22V-64', 5) + F('M-10 -60V14H-52Q-46 -30 -10 -60Z', '#ffb84a') + F('M4 -58C44 -40 56 -14 56 14H4Z', '#ffffff') + coque('#e13c3a') + K.t(25, -8, l, 40, { w: 800 }) + w;
  if (n === 1) return F('M-30 22V-26H26V22Z', '#ffffff') + F('M-38 -26H34V-38H-38Z', '#e13c3a', '#cfcfcf') + D('M42 22V-52M42 -46L14 -38', 4.4) + F('M42 -52l22 8l-22 8z', '#ffb84a') + coque('#ffb84a') + K.t(-2, 0, l, 40, { w: 800 }) + w;
  return F('M-44 22V0H44V22Z', '#ffffff') + F('M-28 0V-54H28V0Z', '#ffffff') + F('M-28 -54H28V-66H-28Z', '#e13c3a', '#cfcfcf') + coque('#5b86c9') + K.t(0, -25, l, 36, { w: 800 }) + w; }
/** Le perroquet statisticien, des lunettes rondes sur le bec, tourné vers la droite ; (0, 0) : ses pattes. */
function perroquet(K, x, y) { const nb = K.nb, E = K.encre, { F, Fr, D, Ar } = crayon(K, 4);
  let s = F('M-34 -10L-58 66L-34 58L-26 74L-6 0Z', '#2f74d0', '#dddddd') + D('M-36 58L-22 6', 3);
  s += F('M-44 -60C-46 -112 -8 -132 22 -120C52 -108 56 -74 46 -42C38 -14 14 4 -12 2C-34 0 -44 -28 -44 -60Z', '#35a853') + F('M-44 -66C-30 -54 -8 -42 0 -20C0 -6 -14 4 -26 -4C-42 -20 -46 -44 -44 -66Z', '#ffcf4a', '#eeeeee') + D('M-34 -40Q-18 -30 -14 -14', 3.4, '#c98a00', '#999');
  s += F('M-6 -128C-18 -146 -32 -148 -40 -142C-34 -132 -24 -122 -14 -118Z', '#e13c3a', '#cfcfcf') + F('M40 -104C66 -106 74 -84 62 -62C58 -74 48 -78 38 -78Z', '#ffb84a') + D('M42 -90Q52 -90 60 -84', 3) + K.ro(18, -92, 17, '#ffffff', K.o(5)) + K.ro(21, -91, 7, E, RIEN) + K.ro(23.5, -93.5, 2.4, '#fff', RIEN) + D('M1 -94L-16 -100M35 -94H42', 4.4);
  return K.g(x, y, s + D('M-8 2V12M10 0V12M-16 12H-2M2 12H16', 5, '#c98a00', '#111')); }

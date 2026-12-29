// BONBONS EN VRAC — cinq bocaux ; sur l'étiquette, un nombre en morceaux et dans le désordre (« 5 dixièmes, 3 dizaines, 2 centièmes »). On le recompose, puis on cherche la pelle qui le porte : sa lettre est au bout du manche.
// Les pièges : oublier le zéro du rang vide (3,52 pour 30,52 ; 23,1 pour 23,01) ; coller les chiffres au lieu d'échanger (4 unités et 25 dixièmes ne font pas 4,25).
// Unicité : verifier() additionne les morceaux en dix-millièmes et exige une seule pelle par bocal. Les pelles en trop ne donnent aucun mot.
import { RIEN, alea, crayon, distincts, dm, doux, n1, part, semis, suite, unique } from '../outils-6-02.mjs';
const VAUT = { dizaine: 100000, 'unité': 10000, 'dixième': 1000, 'centième': 100 };
const BOCAUX = [[[5, 'dixième'], [3, 'dizaine'], [2, 'centième']], [[6, 'centième'], [14, 'dixième']], [[12, 'centième'], [7, 'unité']], [[4, 'unité'], [25, 'dixième']], [[1, 'centième'], [3, 'unité'], [2, 'dizaine']]];
const PELLES = [['S', '4,25'], ['R', '7,12'], ['C', '30,52'], ['N', '23,1'], ['E', '23,01'], ['O', '3,52'], ['A', '1,46'], ['I', '6,5']];
const somme = (B) => B.reduce((t, [n, u]) => t + n * VAUT[u], 0);
export default { nom: 'Bonbons en vrac', reponse: 'CARIE', dur: 2, maths: ['unités, dixièmes, centièmes : les échanges'], mecanisme: 'recomposer un nombre en morceaux', monde: 'une boutique de bonbons au poids, un hippopotame confiseur et ses cuillères', source: '6e, chapitre 2',
  police: 'baloo-2', polices: ['emilys-candy'], C: { encre: '#4b1f33', rose: '#ffd3e0', rose2: '#ffe6ee', framb: '#e23a72', menthe: '#9fe3d0', miel: '#ffd76a', choco: '#8a4b3a', creme: '#fffaf3', gris: '#b9a9c9', corr: '#0a7f8f' },
  NB: { rose: '#ffffff', rose2: '#ffffff', framb: '#ffffff', menthe: '#ffffff', miel: '#ffffff', choco: '#ffffff', creme: '#ffffff', gris: '#ffffff' },
  consigne: 'Recompose le nombre de chaque bocal (10 dixièmes font 1 unité). Retrouve-le sur le comptoir et écris la lettre du manche.',
  pouce: 'Avec 25 dixièmes, combien d’unités peut-on fabriquer ? Que reste-t-il ?',
  verifier: () => { distincts(PELLES.map(p => dm(p[1])), 'pelles'); return BOCAUX.map(b => unique(PELLES, p => dm(p[1]), somme(b), 'bocal')[0]).join(''); },
  marque: (K, i) => K.ro(0, 0, 29, K.nb ? '#fff' : '#ffd76a', K.o(3.6)) + K.t(0, 3, i + 1, 36, { w: 700 }),
  feuille(K) { const nb = K.nb, E = K.encre, c = K.c, P = crayon(K, 4), { A, F, Fr, Fv, Fq, T, D, O, C } = P, G = 'emilys-candy';
    // ── La tapisserie à rayures. ──
    let s = K.fond(nb ? '#fff' : c('rose2')) + C(suite(12, i => K.p(`M${-20 + i * 96} -40V1000`, 'none', `stroke="#ffc6d7" stroke-width="40"`)).join(''));
    // ── Les deux étagères. ──
    const Y1 = 656, Y2 = 966, bo = (y) => Fq(-40, y, 1130, 20, '#8a4b3a', 0) + O(`M-40 ${y + 22}H1090V${y + 34}H-40Z`, '#e7a3b8', 'opacity=".5"');
    s += bo(Y1);
    s += K.g(836, Y2 + 2, hippo(K, P), 1);
    // ── Le comptoir de marbre où sont posées les pelles. ──
    s += Fq(-40, Y2, 1130, 680, '#fffaf3', 0) + C(K.p('M-20 1040C80 1010 120 1070 240 1050S420 1120 560 1100M640 1010C760 1050 820 1000 1080 1040M-20 1210C140 1180 200 1240 380 1220M560 1230C700 1200 860 1260 1080 1220', 'none', K.o(4, 'opacity=".5"', '#ecd9e2'))) + Fq(-40, Y2, 1130, 22, '#9fe3d0', 0);
    // ── Les bocaux. ──
    s += BOCAUX.map((B, i) => { const x = [212, 525, 838, 212, 525][i], y = i < 3 ? Y1 : Y2, h = 240, w = 138, corps = `M${x - w + 16} ${y - h}H${x + w - 16}Q${x + w} ${y - h + 6} ${x + w} ${y - h + 34}V${y - 22}Q${x + w} ${y} ${x + w - 24} ${y}H${x - w + 24}Q${x - w} ${y} ${x - w} ${y - 22}V${y - h + 34}Q${x - w} ${y - h + 6} ${x - w + 16} ${y - h}Z`;
      let t = K.p(corps, nb ? '#fff' : '#ffffff', RIEN);
      const q = alea(70 + i), pts = []; for (let u = 0; u < 7; u++) for (let v = 0; v < 6; v++) pts.push([x - 126 + u * 42 + (v % 2) * 20 + q(-4, 4), y - 14 - v * 38 + q(-4, 4), q()]);
      t += K.dans('boc' + i, `<path d="${corps}"/>`, pts.map(([a, b, z], m) => bonbon(K, P, a, b, 23, (i * 2 + (m % 2) * 3 + (i > 2)) % 5, z * 360)).join(''));
      // L'étiquette, à bord de dentelle.
      const eh = B.length === 3 ? 148 : 112, ey = y - 28 - eh / 2 - (B.length === 3 ? 0 : 16);
      t += suite(12, k => [-1, 1].map(g => K.ro(x - 110 + k * 20, ey + g * eh / 2, 11, nb ? '#fff' : '#ffffff', K.o(3))).join('')).join('') + suite(Math.round(eh / 20) - 1, k => [-1, 1].map(g => K.ro(x + g * 118, ey - eh / 2 + 18 + k * (eh - 36) / (Math.round(eh / 20) - 2), 11, '#ffffff', K.o(3))).join('')).join('') + K.r(x - 117, ey - eh / 2, 234, eh, '#ffffff', 6, RIEN);
      t += B.map(([n, u], k) => K.t(x, ey + (k - (B.length - 1) / 2) * 45 + 3, `${n} ${u}${n > 1 ? 's' : ''}`, 36, { w: 700 })).join('');
      t += K.p(corps, 'none', K.o(4.6)) + C(K.p(`M${x - w + 13} ${y - h + 44}V${y - 60}`, 'none', K.o(8, 'opacity=".75"', '#ffffff')));
      // Le couvercle, et le numéro du bocal.
      t += Fq(x - w + 4, y - h - 24, 2 * w - 8, 28, ['#e23a72', '#9fe3d0', '#ffd76a', '#9fe3d0', '#e23a72'][i], 9);
      return t + K.ro(x, y - h - 12, 33, nb ? '#fff' : '#fffaf3', K.o(4)) + K.t(x, y - h - 9, i + 1, 37, { w: 700 }); }).join('');
    // ── Les huit pelles. ──
    s += PELLES.map(([l, n], i) => { const x = 178 + (i % 4) * 232, y = 1063 + Math.floor(i / 4) * 125, k = BOCAUX.findIndex(b => somme(b) === dm(n)); let t = O(`M${x - 100} ${y + 50}Q${x} ${y + 62} ${x + 104} ${y + 44}V${y + 54}Q${x} ${y + 72} ${x - 100} ${y + 58}Z`, '#e9d3dd');
      t += [[-74, -40, 0], [-36, -47, 1], [4, -42, 2]].map(([a, b, m]) => bonbon(K, P, x + a, y + b, 19, (i + m * 2) % 5, i * 70 + m * 40)).join('');
      t += F(`M${x + 26} ${y - 12}H${x + 66}V${y + 12}H${x + 26}Z`, '#b9a9c9') + F(`M${x - 106} ${y - 34}Q${x - 40} ${y - 42} ${x + 26} ${y - 36}Q${x + 40} ${y} ${x + 26} ${y + 38}Q${x - 40} ${y + 48} ${x - 92} ${y + 38}Q${x - 112} ${y + 6} ${x - 106} ${y - 34}Z`, '#e6dff0');
      t += K.t(x - 38, y + 4, n, 46, { w: 800 }) + K.ro(x + 82, y, 29, nb ? '#fff' : c('miel'), K.o(4)) + K.t(x + 82, y + 3, l, 42, { w: 800 });
      return t + (k < 0 ? '' : K.corr(K.ro(x + 82, y, 35, 'none', K.o(8, '', K.ROUGE)) + K.ro(x + 34, y - 36, 22, '#fff', K.o(3.4, '', K.ROUGE)) + K.t(x + 34, y - 34, k + 1, 36, { w: 700, f: K.ROUGE }))); }).join('');
    // ── Le titre, la sucette du numéro, la consigne. ──
    s += K.t(72, 108, 'Bonbons en vrac', 95, { F: G, a: 'start', f: nb ? '#111' : c('framb'), halo: nb ? '#fff' : '#ffffff', he: 16 });
    s += K.li(924, 130, 940, 196, 11) + K.p('M924 130L940 196', 'none', K.o(4, '', '#ffffff')) + K.ro(912, 94, 56, nb ? '#fff' : '#ffffff', K.o(4)) + C(suite(6, i => K.p(part(912, 94, 54, i * 60, i * 60 + 30, 34), '#e23a72', RIEN)).join('')) + K.ro(912, 94, 36, '#ffffff', K.o(3.4)) + K.t(912, 97, K.n, 48, { w: 800 });
    s += `<g>${K.r(52, 178, 946, 162, nb ? '#fff' : '#fffaf3', 20, K.o(4))}</g>`;
    s += K.consigne(72, 180, 906, 158, { z: 42, w: 600, lh: 1.08, v: 'center' });
    s += K.points(0, 0, { pas: 1, signe: (u, v, p) => K.g(812, 60 + u * 38, F('M-17 0L-36 -13V13ZM17 0L36 -13V13Z', p ? '#e23a72' : '#ffffff', p ? '#555555' : '#ffffff', 3) + Fv(0, 0, 19, 14, p ? '#e23a72' : '#ffffff', p ? '#555555' : '#ffffff', 3.2), .92) });
    s += K.p('M-40 1262H1090V1640H-40Z', nb ? '#fff' : c('rose'), K.o(4)) + suite(14, i => K.p(`M${-34 + i * 80} 1262h80v14q-10 26 -40 26t-40 -26Z`, nb ? '#fff' : i % 2 ? '#ffffff' : c('framb'), K.o(3.4))).join('');
    return s + K.cases(1380, { cote: 106, jeu: 70, z: 82, marque: 39, dessin: (x, y, k) => K.r(x - 7, y - 7, k + 14, k + 14, nb ? '#fff' : c('menthe'), 16, K.o(4)) + K.r(x, y, k, k, '#ffffff', 10, K.o(4)) }) + K.pied({ z: 21, w: 700 }); },
  etapes: ['1 : 3 dizaines, aucune unité, 5 dixièmes, 2 centièmes, c’est 30,52, C. 2 : 14 dixièmes, c’est 1 unité et 4 dixièmes ; avec 6 centièmes, 1,46, A.', '3 : 12 centièmes, c’est 1 dixième et 2 centièmes ; 7,12, R. 4 : 25 dixièmes, c’est 2 unités et 5 dixièmes ; 4 + 2,5 = 6,5, I.', '5 : 2 dizaines, 3 unités, aucun dixième, 1 centième, 23,01, E.', 'Trop de bonbons, et voilà la CARIE !'] };
/** Un bonbon de rayon r ; k : sa sorte ; a : sa rotation. */
function bonbon(K, P, x, y, r, k, a) { const { F, Fr, D, C } = P, q = r / 20; return K.g(x, y, [
  () => Fr(0, 0, 19, '#ffffff', '#ffffff', 3) + C(suite(4, i => K.p(part(0, 0, 17.5, i * 90, i * 90 + 45), '#e23a72', RIEN)).join('')) + (K.nb ? D('M-13 -13L13 13M13 -13L-13 13', 2.4) : ''),
  () => F('M-19 12Q-19 -18 0 -18Q19 -18 19 12Q19 17 13 17H-13Q-19 17 -19 12Z', '#9fe3d0', '#ffffff', 3) + C(D('M-9 -4Q-8 -10 -2 -11', 3.4, '#ffffff')),
  () => F('M-10 0L-24 -10V10ZM10 0L24 -10V10Z', '#ffd76a', '#dddddd', 2.6) + K.ov(0, 0, 14, 11, K.nb ? '#fff' : '#ffd76a', K.o(3)) + C(D('M-4 -9L-2 9M5 -9L7 8', 3, '#ffffff')),
  () => F('M-18 -12L16 -16L20 14L-14 17Z', '#c58be0', '#e6e6e6', 3) + C(D('M-8 -12L-4 14M4 -13L8 13', 3.4, '#ffffff')),
  () => F('M-20 2C-22 -14 -6 -18 2 -10C10 -2 20 -8 20 4C20 16 6 18 -4 14C-12 10 -19 12 -20 2Z', '#ff9a56', '#ffffff', 3) + C(D('M-13 -4Q-10 -9 -5 -8', 3, '#ffffff'))][k](), q, a); }
/** Un hippopotame confiseur, en buste ; (0, 0) : le bord de l'étagère. */
function hippo(K, P) { const { F, Fr, Fv, D, T, oeil, C } = P, nb = K.nb, f = '#c3a3d6', g = '#a884c0', E = K.encre;
  let s = F('M-118 4C-124 -52 -92 -86 -52 -90H52C92 -86 124 -52 118 4Z', '#ffffff') + F('M-60 4L-54 -84H54L60 4Z', '#e23a72', '#e6e6e6') + C(D('M-30 0L-27 -80M0 0V-80M30 0L27 -80', 9, '#ffffff'));
  // La sucette en main.
  s += K.p('M108 -70L120 -150', 'none', K.o(10)) + K.p('M108 -70L120 -150', 'none', K.o(3.6, '', '#ffffff')) + Fr(123, -176, 32, '#ffffff') + D('M123 -176c6 -8 16 2 8 12c-10 10 -28 -2 -20 -18c8 -16 34 -10 34 10', 5, '#e23a72', '#777777') + F('M88 -62C84 -84 100 -92 116 -88C132 -84 132 -62 120 -54C106 -48 92 -50 88 -62Z', f);
  // La tête : des oreilles en feuille, un front étroit, un museau énorme.
  s += [-1, 1].map(k => K.g(0, 0, F('M-50 -224C-74 -240 -82 -214 -66 -202C-58 -198 -48 -204 -46 -212Z', f) + F('M-60 -222q-10 0 -6 10q8 2 10 -4Z', '#f7b3c8', '#dddddd', 2.4), 1, 0, k)).join('') + F('M0 -244C44 -246 60 -216 58 -186C82 -176 88 -146 80 -122C70 -92 40 -80 0 -80C-40 -80 -70 -92 -80 -122C-88 -146 -82 -176 -58 -186C-60 -216 -44 -246 0 -244Z', f);
  s += F('M-78 -130C-74 -100 -40 -92 0 -92C40 -92 74 -100 78 -130C50 -118 -50 -118 -78 -130Z', '#8c2a48', '#555555', 3.6) + [-1, 1].map(k => K.p(`M${k * 34 - 12} -121h24v18q-12 10 -24 0Z`, '#ffffff', K.o(3.2))).join('');
  s += [-1, 1].map(k => Fv(k * 26, -158, 8, 10, g, '#777777', 3)).join('') + oeil(-26, -206, 13, .3, .2) + oeil(26, -206, 13, .3, .2) + (nb ? '' : K.ro(-62, -146, 9, '#f7a3bd', 'stroke="none" opacity=".7"') + K.ro(62, -146, 9, '#f7a3bd', 'stroke="none" opacity=".7"'));
  // Le calot rayé.
  s += F('M-44 -232L-36 -276Q0 -290 36 -276L44 -232Q0 -248 -44 -232Z', '#ffffff') + C(D('M-22 -238L-18 -278M0 -242V-282M22 -238L18 -278', 8, '#9fe3d0')) + D('M-44 -232Q0 -248 44 -232', 5);
  return s; }

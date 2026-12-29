// LA GRANDE ROUE — douze places marquées d'une lettre SUR la jante, une théière pendue sous chacune, sept passagers numérotés. Après un demi-tour, chacun arrive à la place diamétralement opposée : on écrit sa lettre.
// Les pièges : lire sa propre lettre, traverser à la même hauteur (pli vertical) ou garder le même côté (pli horizontal) ; ces trois lectures donnent d'autres lettres, et aucun mot.
// Les lettres sont sur les attaches, et non sur les théières : celles-ci pendent, leurs ventres ne sont pas symétriques par rapport au moyeu, et la règle du cours (par le centre, même distance) tombait à côté.
// Unicité : verifier() prend le rond DESSINÉ de chaque passager, son symétrique par rapport au moyeu, exige une seule lettre à cet endroit exact et aucune autre à moins de 180.
import { RIEN, crayon, demi, dist, signes, vers } from '../outils-5-12.mjs';
const O = [520, 754], R = 362, LETTRES = [...'UASIMRNOTLTE'], PASSAGERS = [2, 7, 11, 4, 9, 0, 5], ATTACHES = LETTRES.map((_, k) => vers(O, -90 + 30 * k, R));
const oppose = (k) => { const P = demi(ATTACHES[k], O), L = LETTRES.filter((_, i) => dist(ATTACHES[i], P) < 180); if (!ATTACHES.some(A => dist(A, P) < .01)) throw new Error('pas de place en face'); if (L.length !== 1) throw new Error(L.length + ' théières en face de ' + k); return L[0]; };
export default { nom: 'La grande roue', reponse: 'TARTINE', dur: 1, maths: ['le demi-tour : un point, le centre, son image alignés'], mecanisme: 'qui prend la place de qui', monde: 'une grande roue de théières dans la brume d’un petit matin', source: '5e, chapitre 12',
  police: 'quicksand', polices: ['oleo-script'], C: { encre: '#3a3152', brume: '#ece6f0', peche: '#f8d3b8', rose: '#ef9f9f', or: '#f2c766', sauge: '#8fbfae', bleu: '#8fb0dc', lilas: '#b9a5dc', creme: '#fffaf2', corr: '#c2255c' }, NB: { brume: '#ffffff', peche: '#ffffff', rose: '#ffffff', or: '#ffffff', sauge: '#ffffff', bleu: '#ffffff', lilas: '#ffffff', creme: '#ffffff' },
  consigne: 'Chaque théière pend sous la lettre de sa place. À quelle place arrive chaque passager après un demi-tour ? Écris les lettres.', pouce: 'Combien de théières voit-on passer en un tour complet ? Et en un demi-tour ?',
  verifier: () => PASSAGERS.map(oppose).join(''),
  marque: (K, i) => K.p('M-27 -24H27L16 -2L27 20H-27Z', K.c('creme'), K.o(3.4)) + K.t(-5, -1, i + 1, 36, { w: 700 }),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, P = crayon(K, 4), n1 = K.n1, T = 'oleo-script', q = K.alea(113);
    // La brume : un ciel lilas et pêche, un soleil pâle, des peupliers qui s'effacent, un étang.
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#cfc6e4'], [.32, '#e8dcea'], [.6, '#fadfca'], [.78, '#fbeadb']]));
    s += nb ? '' : K.ro(800, 560, 210, '#fff3dc', `${RIEN} opacity=".45"`) + K.ro(800, 560, 128, '#fff8ea', `${RIEN} opacity=".85"`);
    const arbre = (x, y, h, f, o) => K.p(`M${x} ${y}C${x - h * .2} ${y - h * .2} ${x - h * .17} ${y - h * .8} ${x} ${y - h}C${x + h * .17} ${y - h * .8} ${x + h * .2} ${y - h * .2} ${x} ${y}Z`, nb ? '#fff' : f, nb ? K.o(2.4, '', '#bbb') : `${RIEN} opacity="${o}"`);
    s += [[30, 250], [78, 300], [124, 220], [170, 270], [900, 240], [944, 310], [992, 260], [1036, 300]].map(([x, h]) => arbre(x, 1236, h, '#a9a3c9', .55)).join('');
    s += P.O('M-40 1190Q250 1150 520 1190T1090 1176V1300H-40Z', '#b9c7cf', 'opacity=".55"') + P.A('M-40 1262Q260 1240 560 1256T1090 1250V1640H-40Z', '#8fb3a4') + P.O('M-40 1300Q300 1280 640 1304T1090 1290V1640H-40Z', '#7aa393');
    // La roue : ses jambes, ses deux cercles, ses douze rayons.
    const jambe = (x) => K.p(`M${O[0]} ${O[1]}L${x} 1284`, 'none', K.o(30)) + K.p(`M${O[0]} ${O[1]}L${x} 1284`, 'none', K.o(21, '', nb ? '#e6e6e6' : '#9a8fc0'));
    s += jambe(352) + jambe(698) + P.Fq(286, 1262, 478, 32, '#9a8fc0', 8, '#e6e6e6');
    s += ATTACHES.map(A => K.p(`M${O[0]} ${O[1]}L${n1(A[0])} ${n1(A[1])}`, 'none', K.o(4.6, '', nb ? '#888' : '#7a6fa3'))).join('') + [R, R - 38].map(r => K.ro(...O, r, 'none', K.o(14)) + K.ro(...O, r, 'none', K.o(7, '', nb ? '#fff' : '#fffaf2'))).join('') + K.suite(24, i => { const a = -90 + 15 * i, A = vers(O, a, R - 6), B = vers(O, a + 7.5, R - 32), D = vers(O, a + 15, R - 6); return K.p(`M${A.map(n1).join(' ')}L${B.map(n1).join(' ')}L${D.map(n1).join(' ')}`, 'none', K.o(3, '', nb ? '#888' : '#7a6fa3')); }).join('');
    s += K.ro(...O, 92, nb ? '#fff' : c('rose'), K.o(5)) + K.suite(12, i => K.ro(...vers(O, i * 30 + 15, 79), 6, nb ? '#fff' : '#fff6e2', K.o(2.4))).join('') + K.ro(...O, 66, nb ? '#fff' : c('creme'), K.o(4)) + K.t(O[0], O[1] + 2, K.n, 62, { F: T, w: 700 });
    // La brume passe devant la roue, jamais devant les lettres.
    s += P.O('M-40 1250C120 1216 240 1250 400 1238S700 1208 860 1240S1040 1236 1090 1226V1286C900 1310 700 1276 520 1296S160 1316 -40 1288Z', '#ffffff', 'opacity=".62"') + P.O('M-40 700C80 670 200 712 330 700S430 742 300 748S40 760 -40 744Z', '#ffffff', 'opacity=".28"') + P.O('M1090 980C960 950 860 996 740 984S640 1030 770 1034S1000 1040 1090 1024Z', '#ffffff', 'opacity=".3"');
    // Les théières.
    const F = ['#ef9f9f', '#8fbfae', '#f2c766', '#b9a5dc', '#8fb0dc'], SOMB = ['#d97e80', '#6fa592', '#d9a840', '#9a84c4', '#6f93c4'];
    s += ATTACHES.map((A, k) => { const f = F[(k * 2) % 5], g = SOMB[(k * 2) % 5], n = PASSAGERS.indexOf(k); return K.g(A[0], A[1], theiere(K, P, f, g, k, n, tete, A[0] < O[0] - 5 ? -1 : 1), .92) + (n < 0 ? '' : ''); }).join('');
    s += ATTACHES.map((A, k) => K.ro(...A, 29, '#ffffff', K.o(5)) + K.t(A[0], A[1] + 2, LETTRES[k], 44, { w: 700 })).join('');
    s += K.corr(PASSAGERS.map((k, i) => { const B = ATTACHES[(k + 6) % 12]; return K.ro(B[0], B[1], 36, 'none', K.o(8, '', K.ROUGE)) + K.ro(B[0] - 44, B[1] - 28, 21, '#fff', K.o(3.4, '', K.ROUGE)) + K.t(B[0] - 44, B[1] - 27, i + 1, 36, { w: 700, f: K.ROUGE }); }).join(''));
    // Le titre et la consigne, posés dans le ciel.
    s += K.t(70, 114, 'La grande roue', 104, { F: T, w: 700, a: 'start', f: nb ? '#fff' : E, halo: nb ? '#111' : '#fffaf2', he: nb ? 8 : 12 });
    s += signes(K, 812, 108, 68, p => K.p('M-24 -14H18V-2Q18 18 -3 18Q-24 18 -24 -2ZM18 -10Q33 -10 30 0Q27 9 16 7M-28 24H22', p ? nb ? '#111' : c('rose') : nb ? '#fff' : c('creme'), K.o(4)));
    s += K.consigne(66, 178, 918, 160, { z: 42, w: 700, lh: 1.16, a: 'left', v: 'center', ls: -.6 });
    return s + K.cases(1362, { cote: 102, jeu: 28, z: 76, marque: 24, dessin: (x, y, k) => K.r(x, y, k, k, '#ffffff', 18, K.o(4.6)) }) + K.pied({ z: 20, w: 600 }); },
  etapes: ['Le moyeu est le centre du demi-tour : la place d’arrivée est juste en face, sur la même barre, de l’autre côté du centre.', 'Avec douze théières, un demi-tour en fait passer six. Le passager 1 arrive ainsi à la place de T, le 2 à celle de A, le 3 à celle de R…', 'Il ne manquait que ça avec le thé : une TARTINE.'] };
/** Sept têtes qui dépassent d'une théière : souris, lapin, grenouille, ours, poussin, cochon, panda. (0, 0) au milieu du visage. */
function tete(K, P, i) { const E = K.encre, oeil = (x = 9, y = -3) => K.ro(-x, y, 3.6, E, RIEN) + K.ro(x, y, 3.6, E, RIEN), nb = K.nb; return [
  () => P.Fr(-20, -18, 13, '#cbbfd9', '#fff', 3.4) + P.Fr(20, -18, 13, '#cbbfd9', '#fff', 3.4) + P.Fr(0, 0, 24, '#e2dae9', '#fff', 3.6) + oeil() + K.ov(0, 7, 5, 4, nb ? '#111' : '#e0708a', RIEN),
  () => P.F('M-14 -18C-40 -30 -46 -8 -36 14C-28 12 -24 0 -20 -8ZM14 -18C40 -30 46 -8 36 14C28 12 24 0 20 -8Z', '#fffaf2', '#fff', 3.4) + P.Fr(0, 0, 24, '#fffaf2', '#fff', 3.6) + oeil() + K.p('M-5 6H5L0 11Z', nb ? '#111' : '#e0708a', RIEN),
  () => P.Fr(-14, -20, 11, '#9ccf8d', '#fff', 3.4) + P.Fr(14, -20, 11, '#9ccf8d', '#fff', 3.4) + P.Fv(0, 0, 27, 22, '#9ccf8d', '#fff', 3.6) + K.ro(-14, -21, 4.6, E, RIEN) + K.ro(14, -21, 4.6, E, RIEN) + K.p('M-12 4Q0 14 12 4', 'none', K.o(3)),
  () => P.Fr(-19, -18, 10, '#a9785a', '#ccc', 3.4) + P.Fr(19, -18, 10, '#a9785a', '#ccc', 3.4) + P.Fr(0, 0, 24, '#c29271', '#fff', 3.6) + P.Fv(0, 8, 11, 8, '#f3dcc4', '#fff', 2.4) + oeil(10, -5) + K.ov(0, 5, 4.4, 3.4, E, RIEN),
  () => K.p('M0 -22Q-4 -30 -9 -28M0 -22Q2 -31 8 -30', 'none', K.o(3.4)) + P.Fr(0, 0, 24, '#ffd768', '#fff', 3.6) + oeil(11, -4) + P.F('M-9 4L0 -1L9 4L0 13Z', '#f08a3c', '#ccc', 3),
  () => P.F('M-24 -8L-22 -32L-4 -22ZM24 -8L22 -32L4 -22Z', '#ee9aa8', '#ccc', 3.4) + P.Fr(0, 0, 24, '#f8bcc4', '#fff', 3.6) + oeil(12, -5) + P.Fv(0, 6, 11, 8, '#ee9aa8', '#fff', 3) + K.ro(-4, 6, 2.2, E, RIEN) + K.ro(4, 6, 2.2, E, RIEN),
  () => K.ro(-19, -18, 11, nb ? '#111' : E, K.o(3)) + K.ro(19, -18, 11, nb ? '#111' : E, K.o(3)) + P.Fr(0, 0, 24, '#fffaf2', '#fff', 3.6) + K.ov(-10, -3, 7, 8.5, E, 'stroke="none" transform="rotate(20 -10 -3)"') + K.ov(10, -3, 7, 8.5, E, 'stroke="none" transform="rotate(-20 10 -3)"') + K.ro(-9, -4, 2.6, '#fff', RIEN) + K.ro(9, -4, 2.6, '#fff', RIEN) + K.ov(0, 8, 5, 3.6, E, RIEN)][i](); }
/** Une théière pendue à son attache (0, 0) ; n : le rang du passager, ou −1 ; k : son décor ; d : le côté du fanion, toujours vers le dehors de la roue. */
function theiere(K, P, f, g, k, n, tete, d) { const nb = K.nb, y = 112; let s = K.p(`M0 0C-44 6 -58 40 -52 ${y - 18}M0 0C44 6 58 40 52 ${y - 18}`, 'none', K.o(4.6));
  s += P.T(`M-46 ${y - 10}C-84 ${y - 26} -88 ${y + 26} -44 ${y + 22}`, 10, g, '#fff', 3.4) + P.F(`M44 ${y + 16}C66 ${y + 16} 62 ${y - 14} 84 ${y - 26}L96 ${y - 18}C84 ${y - 2} 84 ${y + 34} 38 ${y + 34}Z`, g, '#fff', 3.8);
  if (n >= 0) s += K.g(0, y - 47, tete(K, P, n), .94);
  s += P.F(`M-40 ${y - 32}H40C64 ${y - 14} 62 ${y + 34} 32 ${y + 44}H-32C-62 ${y + 34} -64 ${y - 14} -40 ${y - 32}Z`, f) + (k % 3 === 0 ? P.O(`M-55 ${y + 6}q9 -11 18 0t18 0t18 0t18 0t18 0t18 0V${y + 20}q-9 -11 -18 0t-18 0t-18 0t-18 0t-18 0t-18 0Z`, g) : k % 3 === 1 ? (nb ? '' : [[-46, -8], [46, -8], [-48, 18], [48, 18], [-34, -22], [34, -22], [-32, 34], [32, 34]].map(([a, b]) => K.ro(a, y + b, 4.4, '#fffaf2', RIEN)).join('')) : P.O(`M-54 ${y - 6}H54V${y + 2}H-54ZM-54 ${y + 12}H54V${y + 20}H-54Z`, '#fffaf2', 'opacity=".8"'));
  if (n < 0) s += P.F(`M-38 ${y - 32}Q0 ${y - 60} 38 ${y - 32}Z`, g) + P.Fr(0, y - 52, 8, g);
  else s += P.F(`M-44 ${y - 34}H44V${y - 26}H-44Z`, g, '#fff', 3.4) + K.li(d * 50, y - 30, d * 50, y - 96, 5) + P.F(`M${d * 50} ${y - 98}H${d * 108}L${d * 96} ${y - 70}L${d * 108} ${y - 42}H${d * 50}Z`, '#fffaf2', '#fff', 3.6) + K.t(d * 73, y - 69, n + 1, 42, { w: 700 });
  return s; }

// LE RUBAN À COUPER — cinq rubans, dessinés à la même échelle et coupés aux pointillés en morceaux égaux. La longueur totale est sur le tambour ; le nombre de morceaux se compte. Un décimal divisé par un entier donne la longueur d'un morceau, donc une bobine, donc une lettre.
// Les pièges : compter les coups de ciseaux au lieu des morceaux (7,2 : 5 = 1,44 ; 9 : 3 = 3) ; s'arrêter au reste (9 : 4 = « 2,1 ») ; perdre la virgule (12) ; oublier le zéro (6,3 : 6 = « 1,5 »).
// Unicité : verifier() compte les morceaux DESSINÉS, divise en nombres entiers de dix-millièmes, et exige une seule bobine de cette longueur. Aucune des fausses bobines ne fait un autre mot (dictionnaire).
import { RIEN, casesA, crayon, enClair, etoile, milli, quotient, seul, suite, yeux } from '../outils-6-06.mjs';
const RUBANS = [['7,2', 6], ['9', 4], ['2,4', 8], ['6,3', 6], ['7,5', 5]], BOBINES = [['0,3', 'T'], ['1,05', 'O'], ['1,2', 'B'], ['1,44', 'L'], ['1,5', 'N'], ['2,1', 'U'], ['2,25', 'A'], ['3', 'S'], ['12', 'I']];
const X0 = 190, M = 87, Y = (i) => 528 + i * 132;
/** Les coups de ciseaux d'un ruban : les abscisses des pointillés. */
const coupes = ([L, n]) => suite(n - 1, k => X0 + (k + 1) * milli(L) / 10000 * M / n);
const morceau = (r) => { const n = coupes(r).length + 1, q = quotient(r[0], n); return seul(BOBINES, b => milli(b[0]) === q, enClair(q)); };
export default { nom: 'Le ruban à couper', reponse: 'BATON', dur: 2, maths: ['division décimale par un entier inférieur à 10'], mecanisme: 'la longueur d’un morceau', monde: 'la salle de répétition d’une troupe de poules majorettes, shakos, tambours et rubans', source: '6e, chapitre 6',
  police: 'nunito', polices: ['pacifico'], C: { encre: '#111b4d', fond: '#2f55c9', fond2: '#2a4cb8', rouge: '#e8353f', or: '#ffc83d', blanc: '#ffffff', rose: '#ffc2cf', ciel: '#bfe3ff', corr: '#e0218a' },
  NB: { fond: '#ffffff', fond2: '#ffffff', rouge: '#d4d4d4', or: '#ffffff', rose: '#ffffff', ciel: '#ffffff' },
  consigne: 'On coupe aux pointillés, en morceaux égaux. Combien mesure un morceau ? Écris la lettre de sa bobine.',
  pouce: 'Quand il reste 1 unité, change-la en 10 dixièmes, et continue à partager.',
  verifier: () => RUBANS.map(r => morceau(r)[1]).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, PA = 'pacifico', { F, Fr, Fv, Fq, C, D } = crayon(K, 4), n1 = K.n1, CL = nb ? '#111' : '#ffffff';
    let s = K.fond(nb ? '#fff' : c('fond')) + C(suite(9, i => K.r(-30 + i * 128, -40, 64, 1700, '#2a4cb8', 0, RIEN)).join('') + suite(26, i => { const q = K.alea(i + 5); return K.p(etoile(i % 2 ? q(20, 640) : q(660, 1030), i % 2 ? q(16, 60) : q(20, 420), q(5, 10), 4, .35), '#6f91ee', RIEN); }).join(''));
    // ── La cheffe, ses ciseaux, un ruban qui s'envole derrière elle. ──
    const vol = 'M1090 90C1000 60 960 130 890 96S780 40 740 90S690 150 650 130';
    s += K.p(vol, 'none', K.o(34)) + K.p(vol, 'none', K.o(26, '', c('or'))) + K.g(862, 418, cheffe(K));
    s += K.t(70, 108, 'Le ruban', 76, { F: PA, a: 'start', f: nb ? '#111' : '#ffffff', halo: nb ? '#fff' : '#111b4d', he: 14 }) + K.t(70, 191, 'à couper', 76, { F: PA, a: 'start', f: nb ? '#111' : c('or'), halo: nb ? '#fff' : '#111b4d', he: 14 });
    s += K.ro(448, 190, 40, nb ? '#fff' : c('rouge'), K.o(4)) + K.t(448, 193, K.n, 42, { w: 800, f: CL }) + K.points(518, 190, { pas: 46, signe: (x, y, p) => K.g(x, y, noeud(K, p ? (nb ? '#555' : c('rouge')) : '#ffffff'), .8) });
    s += K.consigne(66, 250, 640, 194, { z: 42, w: 700, lh: 1.12, v: 'center', f: CL });
    // ── Les cinq rubans, à la même échelle : 87 unités pour 1 m. ──
    const CO = [c('rouge'), c('or'), c('ciel'), c('rose'), nb ? '#ffffff' : '#8fe0b0'];
    RUBANS.forEach((r, i) => { const [L, n] = r, y = Y(i), w = milli(L) / 10000 * M, h = 58;
      s += K.g(118, y, poule(K, i)) + K.t(118, y + 36, `${L} m`, 38, { w: 800, f: nb ? '#111' : '#111b4d' });
      s += K.r(X0, y - h / 2 + 8, w, h, CO[i], 0, K.o(4)) + C(K.p(`M${X0 + 4} ${y - 8}h${n1(w - 8)}`, 'none', K.o(5, 'opacity=".45"', '#ffffff')));
      s += coupes(r).map((x, k) => K.p(`M${n1(x)} ${y - 38}V${y + 54}`, 'none', K.o(4.4, 'stroke-dasharray="7 9"', nb ? '#111' : '#111b4d')) + (nb ? '' : K.p(`M${n1(x)} ${y - 38}V${y - 26}M${n1(x)} ${y + 42}V${y + 54}`, 'none', K.o(4.4, 'stroke-dasharray="7 9"', '#ffffff')))).join('') + K.g(coupes(r).at(-1), y - 48, ciseaux(K), .42);
      s += K.corr(K.p(`M${X0 + 3} ${y + 64}h${n1(w / n - 6)}`, 'none', K.o(8, '', nb ? '#555' : '#ff8fd0'))); if (K.sol) s += K.t(X0 + w / n + 14, y + 66, `${morceau(r)[0]} m`, 36, { w: 800, a: 'start', f: nb ? '#111' : '#ffd0ec' }); });
    // ── Les neuf bobines. ──
    s += Fq(-40, 1146, 1130, 190, nb ? '#fff' : '#f2ede0', 0) + K.t(525, 1169, 'Longueur d’un morceau, en mètres', 36, { w: 800, f: nb ? '#111' : '#111b4d' });
    BOBINES.forEach(([v, l], i) => { const x = 66 + 102 * (i + .5); s += K.r(x - 36, 1204, 72, 68, nb ? '#fff' : '#c3cbe6', 0, K.o(3.6)) + C(K.p(`M${x - 34} 1212h68M${x - 34} 1262h68`, 'none', K.o(2.4, 'opacity=".5"'))) + [1192, 1268].map(y => Fq(x - 47, y, 94, 14, c('or'), 7, '#ffffff', 3.6)).join('') + K.ro(x, 1237, 31, '#ffffff', K.o(3.6)) + K.t(x, 1240, l, 42, { w: 800 }) + K.t(x, 1307, v, 38, { w: 800, f: nb ? '#111' : '#111b4d' }); });
    // ── Les réponses. ──
    s += Fq(-40, 1338, 1130, 300, nb ? '#fff' : c('rouge'), 0);
    const XL = suite(5, i => [106 + i * 174, 1390]);
    s += XL.map(([x], i) => K.t(x + 71, 1364, `${RUBANS[i][0]} m`, 40, { w: 800, f: CL })).join('') + casesA(K, XL.map(([x, y]) => [x + 20, y]), { cote: 102, z: 80, dessin: (x, y, k) => K.r(x, y, k, k, '#fff', 14, K.o(4)) });
    return s + K.pied({ z: 21, w: 700, f: CL }); },
  etapes: ['Cinq coups de ciseaux font six morceaux ! 7,2 : 6 = 1,2 (B).', '9 : 4 = 2,25 (A). L’unité qui reste devient 10 dixièmes, puis les 2 dixièmes qui restent deviennent 20 centièmes.', '2,4 : 8 = 0,3 (T). 7,5 : 5 = 1,5 (N).', '6,3 : 6 = 1,05 (O). Dans 3 dixièmes, il y a 0 fois 6 : on écrit le zéro.', 'La cheffe peut enfin lancer son BATON.'] };
/** Des ciseaux ouverts, pointe en bas, l'axe en (0, 0) ; 150 de haut. */
function ciseaux(K) { const g = K.nb ? '#fff' : '#dfe8f5', R = K.nb ? '#ccc' : K.c('rouge'), o = K.o(6); return K.p('M-6 0L-26 74L10 6Z', g, o) + K.p('M6 0L26 74L-10 6Z', g, o) + K.p('M-4 6L26 -34M4 6L-26 -34', 'none', K.o(20)) + K.p('M-4 6L26 -34M4 6L-26 -34', 'none', K.o(9, '', R)) + [-1, 1].map(s => K.ov(s * 34, -54, 22, 27, 'none', K.o(22)) + K.ov(s * 34, -54, 22, 27, 'none', K.o(11, '', R))).join('') + K.ro(0, 2, 5, K.encre, RIEN); }
/** Un petit nœud, large de 50. */
function noeud(K, f) { return K.p('M0 0L-26 -17V17ZM0 0L26 -17V17Z', f, K.o(4)) + K.ro(0, 0, 8, f, K.o(4)); }
/** Une tête de poule en shako ; le bas du cou en (0, 0), haute de 150 avec le plumet. */
function tete(K, plumet, u = 0, v = 0, pompon = false) { const nb = K.nb, c = K.c, R = c('rouge'), O = c('or'), o = (e = 4) => K.o(e);
  return K.p('M-26 6C-34 -10 -46 -18 -46 -44C-46 -78 46 -78 46 -44C46 -18 34 -10 26 6Z', '#ffffff', o()) + K.p('M-9 -22C-20 -8 -16 8 -7 8C0 8 0 -6 0 -14C0 -6 0 8 7 8C16 8 20 -8 9 -22Z', nb ? '#ccc' : R, o(3)) + yeux(K, 0, -44, 21, 9, u, v, { e: 2.8 }) + K.p('M0 -46C9 -40 16 -34 18 -28Q0 -14 -18 -28C-16 -34 -9 -40 0 -46Z', nb ? '#fff' : '#ff9d2e', o(3)) + K.p('M-17 -28Q0 -20 17 -28', 'none', o(2.4))
    + (pompon ? K.ro(0, -120, 13, plumet, o()) : K.p('M-7 -112C-26 -128 -18 -158 0 -168C18 -158 26 -128 7 -112Z', plumet, o(3.4))) + K.p('M-40 -62L-34 -112Q0 -122 34 -112L40 -62Q0 -76 -40 -62Z', nb ? '#fff' : R, o()) + K.p('M-39 -70Q0 -84 39 -70L40 -62Q0 -76 -40 -62Z', O, o(3)) + K.p('M-35 -106Q0 -116 35 -106', 'none', K.o(5, '', nb ? '#777' : O)) + K.p('M-42 -61Q0 -80 42 -61Q30 -48 0 -56Q-30 -48 -42 -61Z', nb ? '#777' : '#111b4d', o(3)) + K.p(etoile(0, -92, 12), O, o(2.6)); }
/** Une poule de la troupe et son tambour (110 de large) ; le tambour porte la longueur, son milieu en (0, 38). Tous les pompons sont blancs : de couleur, ils semblaient désigner un ruban. */
function poule(K, i) { const nb = K.nb, c = K.c, P = '#ffffff', o = K.o(4), W = nb ? '#ffffff' : '#f0f4ff';
  return K.p('M-54 34C-66 0 -46 -16 -26 -18H26C46 -16 66 0 54 34Z', nb ? '#dddddd' : c('rouge'), o) + K.g(0, 4, tete(K, P, [.6, .8, -.2, .9, .4][i], [.4, 0, .7, .2, .8][i], true), .6) + K.p('M-56 12Q0 20 56 12V60Q0 70 -56 60Z', '#ffffff', o) + K.p('M-56 13Q0 21 56 13V6Q0 14 -56 6Z', c('or'), K.o(3.4)) + K.p('M-56 58Q0 68 56 58V65Q0 75 -56 65Z', c('or'), K.o(3.4)) + [-1, 1].map(g => K.p(`M${g * 50} -10C${g * 68} -4 ${g * 68} 16 ${g * 56} 22C${g * 44} 16 ${g * 42} 2 ${g * 50} -10Z`, W, K.o(3.4))).join(''); }
/** La cheffe de la troupe, en jupe plissée, ses grands ciseaux à la main ; le bas de la jupe en (0, 0). */
function cheffe(K) { const nb = K.nb, c = K.c, o = (e = 4) => K.o(e), R = nb ? '#dddddd' : c('rouge'), O = c('or');
  let s = K.p('M70 -80C120 -130 150 -110 138 -84C164 -86 164 -58 142 -52C156 -36 138 -20 110 -30C90 -34 76 -50 70 -80Z', '#ffffff', o()) + K.p('M-62 -70L-104 14H104L62 -70Z', '#ffffff', o()) + suite(6, i => K.p(`M${-44 + i * 17.6} -66L${-74 + i * 29.6} 12`, 'none', o(2.8))).join('') + K.p('M-97 0H97L104 14H-104Z', nb ? '#ccc' : O, o(3.4));
  s += K.p('M-64 -62C-84 -120 -70 -168 -34 -178H34C70 -168 84 -120 64 -62Q0 -48 -64 -62Z', R, o()) + suite(4, i => K.p(`M${-40 + i * 2} ${-152 + i * 23}Q0 ${-142 + i * 23} ${40 - i * 2} ${-152 + i * 23}`, 'none', K.o(6, '', nb ? '#777' : O)) + [-1, 1].map(g => K.ro(g * (42 - i * 2), -153 + i * 23, 5, O, o(2.4))).join('')).join('');
  // L'aile sur la hanche, l'aile qui lève les ciseaux.
  s += K.p('M62 -158C104 -152 122 -116 98 -86C84 -70 70 -72 64 -84C78 -100 74 -118 56 -126Z', nb ? '#fff' : '#f0f4ff', o()) + K.g(-134, -238, ciseaux(K), 1.05, 200) + K.p('M-58 -158C-100 -150 -130 -168 -138 -200C-144 -214 -124 -222 -114 -208C-104 -190 -84 -184 -52 -190Z', nb ? '#fff' : '#f0f4ff', o()) + [-1, 1].map(g => K.p(`M${g * 28} -182h${g * 34}l${g * 10} 18h${g * -40}Z`, O, o(3.4)) + suite(4, i => K.p(`M${g * (36 + i * 10)} -163v11`, 'none', K.o(4, '', nb ? '#111' : O))).join('')).join('');
  return s + K.g(0, -186, tete(K, O, -.7, .3), 1.12); }

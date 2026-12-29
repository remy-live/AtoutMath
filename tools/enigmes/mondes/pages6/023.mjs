// TROUVE TA PLACE — trois fils de chauves-souris au cinéma, la tête en bas, rangées du plus petit nombre au plus grand ; entre deux voisines, un cintre vide porte une lettre. Chaque retardataire se glisse à sa place.
// Les pièges : 2,07 n'est pas 2,7 (il irait en I) ; 4,6 vient après 4,12 ; 4,11 tient bien entre 4,1 et 4,12.
// Unicité : verifier() exige que les quinze nombres DESSINÉS soient rangés, puis que chaque retardataire n'ait qu'une seule place, entre deux voisines d'un même fil.
import { RIEN, alea, crayon, entre, etoile, mil, n1, range, seul, suite, vers } from '../outils-6-03.mjs';
const FILS = [[['2', '2,1', '2,3', '2,4', '2,9'], 'EOSI'], [['3,05', '3,2', '3,25', '3,3', '3,8'], 'CTLA'], [['4,1', '4,12', '4,5', '4,75', '4,8'], 'EUNR']];
const TARD = ['2,35', '2,07', '3,4', '4,6', '3,1', '4,11'];
const PLACES = FILS.flatMap(([N, L], f) => [...L].map((l, i) => ({ a: N[i], b: N[i + 1], l, f, i })));
export default { nom: 'Trouve ta place', reponse: 'SEANCE', dur: 1, maths: ['intercaler un nombre décimal entre deux autres'], mecanisme: 'glisser les retardataires sur les fils', monde: 'un cinéma en plein air au crépuscule, des chauves-souris pendues à leurs fils', source: '6e, chapitre 3',
  police: 'quicksand', polices: ['limelight'], C: { encre: '#1c1440', nuit: '#2c2464', prune: '#6a3b8c', feu: '#ff8f6b', ecran: '#fff9ea', or: '#ffd34d', menthe: '#7fe0cf', corr: '#d4145a' },
  NB: { nuit: '#ffffff', prune: '#ffffff', feu: '#ffffff', ecran: '#ffffff', or: '#ffffff', menthe: '#ffffff' },
  consigne: 'Les nombres sont rangés du plus petit au plus grand. Entre quels voisins va chaque retardataire ? Écris la lettre.',
  pouce: '2,07, c’est 2 unités et 7 centièmes. Est-ce plus ou moins que 2,1 ?',
  verifier: () => { const N = FILS.flatMap(f => f[0]); if (range(N).join() !== N.join()) throw new Error('les fils ne sont pas rangés'); return TARD.map(t => seul(PLACES, p => entre(p.a, t, p.b), t).l).join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { F, Fr, Fv, Fq, A, Ar, T, D, O, C } = crayon(K, 4), L = 'limelight';
    let s = K.fond(nb ? '#fff' : K.degrade('soir', [[0, '#1f1a52'], [.34, '#463087'], [.62, '#9a4a94'], [.8, '#f07f72'], [.94, '#ffc07a']]));
    const q = alea(11);
    s += C(suite(70, () => K.ro(q(-20, 1070), q(-20, 900), q(1.4, 3.4), '#fff3cf', `stroke="none" opacity="${n1(q(.3, .9))}"`)).join(''));
    // Les collines, tout au fond.
    s += A('M-40 1190C120 1120 260 1150 400 1180S700 1120 860 1160S1010 1180 1090 1140V1640H-40Z', '#7a3f86', '#ffffff') + A('M-40 1290C160 1240 330 1300 520 1280S880 1230 1090 1290V1640H-40Z', '#4a2a70', '#ffffff');
    // ── L'écran : le titre, la consigne, et l'amorce du film qui compte… jusqu'au numéro. ──
    s += C(K.ro(525, 210, 560, K.degrade('halo', [[0, '#c9a8ff', .6], [1, '#c9a8ff', 0]], 'rond'), RIEN));
    s += K.r(52, 42, 946, 348, nb ? '#fff' : '#1c1440', 14, K.o(4)) + K.r(66, 56, 918, 320, c('ecran'), 6, K.o(4)) + F('M190 390L170 440H200L214 390ZM860 390L880 440H850L836 390Z', '#1c1440', '#dddddd');
    s += K.ro(906, 130, 60, nb ? '#fff' : '#ffe9b0', K.o(4)) + O('M906 130V70A60 60 0 0 1 958 160Z', '#ffd34d') + D('M906 70V190M846 130H966', 2.6, '#c79a2e', '#aaa') + K.ro(906, 130, 60, 'none', K.o(4)) + K.ro(906, 130, 43, nb ? '#fff' : '#ffe9b0', K.o(3)) + K.t(906, 133, K.n, 54, { F: L });
    s += K.points(0, 0, { pas: 1, signe: (i, _, p) => { const x = 806, y = 92 + i * 38; return K.ro(x, y, 15, p ? (nb ? '#111' : E) : '#fff', K.o(3)) + suite(3, k => { const [a, b] = vers([x, y], -90 + k * 120, 7.6); return K.ro(a, b, 3.2, p ? '#fff' : E, RIEN); }).join(''); } });
    s += K.t(84, 128, 'Trouve ta place', 84, { F: L, a: 'start', f: nb ? '#111' : '#b5246a' });
    s += K.consigne(86, 192, 890, 176, { z: 43, w: 700, lh: 1.26, v: 'center' });
    // ── Les trois fils, leurs spectatrices pendues, et les cintres vides avec leur lettre. ──
    const X = (i) => 145 + i * 190, Y = [446, 674, 902], flech = (x) => 10 * (1 - ((x - 525) / 560) ** 2);
    s += FILS.map(([N, l], f) => { const y = Y[f]; let g = K.p(`M-20 ${y - 4}Q525 ${y + 24} 1070 ${y - 4}`, 'none', K.o(6, '', nb ? '#111' : '#f8d9a8'));
      g += N.map((t, i) => K.g(X(i), y + flech(X(i)), pendue(K, f * 5 + i, t))).join('');
      g += [...l].map((x, i) => { const a = X(i) + 95, b = y + flech(a); return D(`M${a} ${b + 48}V${b + 16}q0 -12 -9 -12`, 4, nb ? '#111' : '#fff3cf') + K.ro(a, b + 82, 34, '#ffffff', K.o(4)) + K.t(a, b + 85, x, 48, { w: 700 }) + K.corr(TARD.map((t, k) => entre(N[i], t, N[i + 1]) ? K.ro(a, b + 82, 39, 'none', K.o(8, '', nb ? '#555' : K.ROUGE)) + K.t(a, b + 146, t, 38, { w: 700, f: K.ROUGE, halo: '#ffffff' }) : '').join('')); }).join('');
      return g; }).join('');
    // ── Les six retardataires, essoufflées, chacune au-dessus de sa case. ──
    const XT = (i) => 142.5 + i * 153;
    s += TARD.map((t, i) => K.g(XT(i), 1231 + (i % 2 ? 9 : -5), volante(K, i, t))).join('');
    s += C(K.r(-40, 1499, 1130, 120, '#2c1a52', 0, RIEN));
    s += K.cases(1358, { cote: 106, jeu: 47, z: 82, dessin: (x, y, k) => K.p(`M${x - 8} ${y + 40}V${y + 6}a16 16 0 0 1 16 -16h${k - 16}a16 16 0 0 1 16 16V${y + 40}Z`, nb ? '#fff' : '#d8345f', K.o(4)) + [x - 20, x + k].map(X => K.r(X, y + 34, 20, k - 16, nb ? '#fff' : '#a81f49', 9, K.o(4))).join('') + K.r(x - 2, y + k - 4, k + 4, 20, nb ? '#fff' : '#d8345f', 8, K.o(4)) + K.r(x, y, k, k, '#fff', 8, K.o(4)) });
    return s + K.pied({ z: 20, w: 700, f: nb ? '#111' : '#fff3dc' }); },
  etapes: ['2,3 < 2,35 < 2,4, donc S. 2 < 2,07 < 2,1, donc E : 7 centièmes, c’est moins qu’un dixième.', '3,3 < 3,4 < 3,8, donc A. 4,5 < 4,6 < 4,75, donc N.', '3,05 < 3,1 < 3,2, donc C. 4,1 = 4,10, et 4,10 < 4,11 < 4,12, donc E.', 'Chut ! La SÉANCE commence.'] };
const POIL = ['#8d6bb8', '#a4707e', '#5f79b8', '#b0805a', '#6c8f8a'];
/** Une spectatrice pendue par les pieds, haute de 196 ; (0, 0) : ses griffes sur le fil. Son nombre, lui, est à l'endroit. */
function pendue(K, n, t) { const nb = K.nb, E = K.encre, { F, Fr, D } = crayon(K, 4), v = POIL[n % 5], som = K.mele(v, '#1c1440', .42), lun = [1, 7, 13].includes(n), pop = [4, 8, 10].includes(n);
  let s = D('M-14 16V-2q-1 -7 6 -6M-22 -4q3 -6 8 -3M14 16V-2q1 -7 -6 -6M22 -4q-3 -6 -8 -3', 5);
  // Les ailes repliées comme un manteau, la tête dessous, les oreilles tout en bas.
  s += F('M-30 154L-38 196Q-14 194 -4 170ZM30 154L38 196Q14 194 4 170Z', v) + F('M-28 164L-31 186Q-20 184 -14 172ZM28 164L31 186Q20 184 14 172Z', '#f3b6b0', '#ddd', 2.6);
  s += Fr(0, 142, 35, v) + F('M-16 12C-58 20 -66 92 -38 124Q-20 114 0 122Q20 114 38 124C66 92 58 20 16 12Q0 20 -16 12Z', som, '#e0e0e0') + D('M0 22V118M-34 34Q-46 80 -34 112M34 34Q46 80 34 112', 3, nb ? '#999' : K.mele(som, '#1c1440', .4));
  // Le visage, à l'envers lui aussi : les yeux sous la bouche.
  s += lun ? K.r(-29, 141, 26, 20, nb ? '#ddd' : '#ff5a5f', 5, K.o(4)) + K.r(3, 141, 26, 20, nb ? '#fff' : '#53c5ea', 5, K.o(4)) + D('M-3 149H3', 4) : [-1, 1].map(g => K.ro(g * 13, 150, 11, '#fff', K.o(3)) + K.ro(g * 13 + (n % 2 ? 3 : -3), 152, 5.4, E, RIEN)).join('');
  s += D('M-10 133Q0 125 10 133', 3.6) + F('M-7 131l3 -8l3 6zM7 131l-3 -8l-3 6z', '#ffffff', '#fff', 1.6);
  if (pop) s += K.g(50, 134, F('M-13 -12H13L9 18H-9Z', '#ffffff', '#fff', 3) + (nb ? '' : K.p('M-5 -10L-3 17M5 -10L3 17', 'none', K.o(4, '', '#e2384f'))) + [[-9, -15], [0, -19], [9, -15]].map(([a, b]) => Fr(a, b, 6.4, '#fff0b8', '#fff', 2.4)).join(''), .9);
  return s + K.r(-54, 36, 108, 58, nb ? '#fff' : '#fff9ea', 8, K.o(4)) + K.t(0, 67, t, 43, { w: 700 }) + Fr(-52, 65, 6, v, '#fff', 3) + Fr(52, 65, 6, v, '#fff', 3); }
/** Une retardataire qui bat des ailes, à l'endroit, son nombre dessous. */
function volante(K, n, t) { const nb = K.nb, E = K.encre, { F, Fr, D } = crayon(K, 4), v = POIL[(n + 2) % 5], som = K.mele(v, '#1c1440', .42);
  const aile = 'M8 -14C24 -44 50 -62 72 -56C66 -38 76 -22 70 2Q58 -8 48 6Q38 -4 28 12Q18 4 6 14Z'; let s = [-1, 1].map(g => K.g(0, 0, F(aile, som, '#e0e0e0') + D('M24 -30Q40 -26 48 4M40 -46Q62 -38 69 0', 2.8, nb ? '#999' : K.mele(som, '#1c1440', .4)), 1, 0, g)).join('');
  s += [-1, 1].map(g => K.g(0, -42, F('M8 -26L22 -62Q36 -44 30 -12Z', v) + F('M15 -28L22 -48Q28 -36 26 -18Z', '#f3b6b0', '#ddd', 2.4), 1, 0, g)).join('') + F('M-26 0C-28 34 -14 46 0 46C14 46 28 34 26 0Z', v) + Fr(0, -30, 36, v);
  s += [-1, 1].map(g => K.ro(g * 14, -34, 12, '#fff', K.o(3)) + K.ro(g * 14, -31, 5.6, E, RIEN)).join('') + K.ov(0, -10, 8, 7, nb ? '#777' : '#7c1d3c', K.o(3)) + F('M-7 -15l3 7l3 -6zM7 -15l-3 7l-3 -6z', '#ffffff', '#fff', 1.4);
  s += F(n % 2 ? 'M50 -78c-8 12 -9 20 0 21s8 -9 0 -21Z' : 'M-50 -78c-8 12 -9 20 0 21s8 -9 0 -21Z', '#8fe3f5', '#fff', 2.8);
  return s + K.r(-56, 24, 112, 60, nb ? '#fff' : '#ffd34d', 8, K.o(4)) + K.t(0, 56, t, 45, { w: 700 }); }

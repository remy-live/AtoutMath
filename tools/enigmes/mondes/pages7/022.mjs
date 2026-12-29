// L'INTRUS AU BAL — cinq rangées de quatre agents secrets : trois écritures d'un même nombre rationnel, et un intrus. L'intrus est toujours une vraie erreur : « moins sur moins » pris pour un négatif, deux cinquièmes lu 2,5, une valeur approchée, l'inverse.
// Rien dans le dessin ne le trahit : les quatre agents d'une rangée sont le même animal, et les quatre déguisements reviennent à chaque rangée, dans un ordre qui tourne ; les cinq intrus n'ont pas le même.
// Unicité : verifier() calcule les vingt écritures DESSINÉES ; dans chaque rangée, trois valent la même chose et une seule autre chose. Les 1 024 suites de lettres possibles ont été passées au dictionnaire : aucun autre mot.
import { FR, FRS, RIEN, casesA, crayon, exige, ligne, pareil, seul, suite, vaut } from '../outils-7-03.mjs';
const RANGS = [
  [['G', ['−', ['3', '4']]], ['L', [['3', '−4']]], ['T', [['−3', '−4']]], ['E', [['−6', '8']]]],
  [['A', ['2,5']], ['B', [['−2', '−5']]], ['N', ['0,4']], ['I', [['4', '10']]]],
  [['S', [['5', '−10']]], ['P', ['−0,5']], ['H', ['−', ['3', '6']]], ['L', ['−', ['−1', '2']]]],
  [['V', [['10', '6']]], ['U', ['1,67']], ['N', [['−5', '−3']]], ['R', ['−', ['5', '−3']]]],
  [['V', ['−', ['12', '4']]], ['P', [['6', '−2']]], ['S', [['3', '−9']]], ['N', [['−9', '3']]]]];
const intrus = (R) => { const V = R.map(([, c]) => vaut(c)), i = seul(suite(4, k => k), k => V.filter(v => pareil(v, V[k])).length === 1, 'intrus'); exige(V.filter((v, k) => k !== i).every((v, k, L) => pareil(v, L[0])), 'les trois autres ne sont pas égaux'); return i; };
export default { nom: 'L’intrus au bal', reponse: 'TALUS', dur: 1, maths: ['reconnaître les écritures d’un même nombre rationnel : signes, fractions égales, écriture décimale'], mecanisme: 'trois écritures égales et un intrus', monde: 'le générique d’un vieux film d’espions, papiers découpés et moustaches postiches', source: '4e, chapitre 3',
  police: 'jost', polices: ['londrina-solid'], C: { encre: '#17120f', tomate: '#e8502f', creme: '#fbeed3', sarcelle: '#1c7c78', moutarde: '#f0ac2b', corr: '#c2134f' },
  NB: { tomate: '#ffffff', creme: '#ffffff', sarcelle: '#ffffff', moutarde: '#ffffff' },
  consigne: 'Dans chaque rangée, trois agents portent le même nombre. Démasque l’intrus et écris sa lettre.',
  pouce: 'Range d’abord les signes : combien y a-t-il de « moins » dans chaque écriture ?',
  verifier: () => RANGS.map(R => R[intrus(R)][0]).join(''),
  feuille(K) { const nb = K.nb, c = K.c, T = 'londrina-solid', { F, Fr, Fq, C } = crayon(K, 4.5);
    let s = K.fond(nb ? '#fff' : c('tomate'));
    // Le générique : des bandes de papier découpé, de travers.
    s += C(K.p('M-30 -30H862L812 392H-30Z', '#17120f', RIEN) + K.p('M862 -30H1090V300L828 330Z', c('moutarde'), RIEN) + K.p('M-30 700L1090 560V860L-30 1010Z', c('sarcelle'), RIEN) + K.p('M-30 1220L1090 1120V1620H-30Z', c('moutarde'), RIEN));
    const CL = nb ? '#111' : c('creme');
    s += K.t(64, 122, 'L’intrus', 138, { F: T, w: 900, a: 'start', f: CL }) + K.t(484, 122, 'au bal', 138, { F: T, w: 900, a: 'start', f: nb ? '#111' : c('tomate') });
    s += K.g(926, 104, K.p('M-52 -48L48 -56L56 46L-46 54Z', nb ? '#fff' : '#17120f', K.o(4)) + K.t(0, 2, K.n, 74, { F: T, w: 900, f: CL }));
    s += K.consigne(66, 198, 750, 158, { z: 42, w: 600, lh: 1.2, v: 'center', f: CL });
    s += suite(3, i => K.g(916, 212 + i * 46, moustache(K, 0, i < K.dur), .62)).join('');
    // ── Cinq rangées de quatre cartes : le portrait, la lettre sur le plastron, le nombre. ──
    RANGS.forEach((R, r) => { const y = 372 + r * 190; s += Fr(98, y + 88, 31, c('creme')) + K.t(98, y + 91, r + 1, 44, { w: 800, f: '#17120f' });
      R.forEach(([l, n], k) => { const x = 146 + k * 211, a = [-.8, .7, -.5, .9][(r + k) % 4]; s += K.g(x + 102, y + 88, F('M-101 -87L99 -89L102 87L-99 89Z', c('creme')) + K.dans(`carte${r}${k}`, '<path d="M-101 -87L99 -89L102 87L-99 89Z"/>', K.g(-56, 6, agent(K, r, (k * 3 + [2, 3, 0, 3, 3][r]) % 4), .92)) + K.p('M-101 -87L99 -89L102 87L-99 89Z', 'none', K.o(4.5)) + K.t(-56, 64, l, 46, { w: 800 }) + ligne(K, String(n[0]).length > 3 && !Array.isArray(n[0]) ? 47 : n[0] === '−' ? 48 : 52, 0, n, n.length > 1 || String(n[0]).length > 3 ? 39 : 42, { w: 600, k: .9, em: .42 }).svg, 1, a); if (k === intrus(R)) s += K.corr(K.g(x + 102, y + 88, K.p('M-101 -87L99 -89L102 87L-99 89Z', 'none', K.o(13, '', '#ffffff')) + K.p('M-101 -87L99 -89L102 87L-99 89Z', 'none', K.o(8, '', K.ROUGE)), 1, a)); }); });
    // ── Les cases. ──
    s += suite(5, i => Fr(98 + i * 186, 1420, 27, c('creme')) + K.t(98 + i * 186, 1422, i + 1, 40, { w: 800, f: '#17120f' })).join('') + casesA(K, suite(5, i => [134 + i * 186, 1368]), { cote: 104, rx: 3, z: 84, e: 5 });
    return s + K.pied({ z: 20, w: 600 }); },
  etapes: [`1 : trois fois ${FRS(-3, 4)} ; mais ${FR('−3', '−4')} est positif (T). 2 : trois fois 0,4 ; 2,5 n’est pas ${FR(2, 5)} (A). 3 : trois fois −0,5 ; moins devant ${FR('−1', 2)}, cela donne 0,5 (L).`, `4 : trois fois ${FR(5, 3)} ; 1,67 n’en est qu’une valeur approchée (U). 5 : trois fois −3 ; mais ${FR(3, '−9')} = ${FRS(-1, 3)} (S).`, 'Le mot est TALUS.'] };
/** Une moustache postiche, centrée, large de 90. */
function moustache(K, n, plein = true, f) { const d = ['M0 -8C-10 -22 -30 -20 -44 -6C-50 0 -56 -2 -54 -12C-64 4 -48 18 -30 14C-16 12 -6 8 0 0C6 8 16 12 30 14C48 18 64 4 54 -12C56 -2 50 0 44 -6C30 -20 10 -22 0 -8Z', 'M0 -10C-16 -18 -38 -12 -44 14C-28 6 -12 8 0 4C12 8 28 6 44 14C38 -12 16 -18 0 -10Z', 'M0 -5C-16 -13 -34 6 -49 -14C-52 -26 -64 -23 -60 -11C-51 11 -20 12 0 5C20 12 51 11 60 -11C64 -23 52 -26 49 -14C34 6 16 -13 0 -5Z', 'M0 -6C-14 -14 -34 -4 -60 -20C-54 2 -22 14 0 2C22 14 54 2 60 -20C34 -4 14 -14 0 -6Z'][n]; return K.p(d, plein ? f || K.encre : 'none', K.o(3.6)); }
/** Un agent en smoking, le plastron libre pour sa lettre. r : l'animal de la rangée ; d : le déguisement (0 à 3). Le visage est centré en (0, −26). */
function agent(K, r, d) { const nb = K.nb, { F, Fr, Fv, D } = crayon(K, 3.6), N = nb ? '#ffffff' : K.encre, [p, p2] = [['#f08a35', '#fff3dc'], ['#8fb0b5', '#e8f1ee'], ['#fffdf6', '#ffd6d6'], ['#c58a4a', '#f2d9ae'], ['#ffd34a', '#fff0b0']][r]; let s = '';
  // Le smoking et le plastron.
  s += F('M-54 96C-54 40 -34 22 0 22S54 40 54 96Z', N, '#d9d9d9') + F('M-26 24H26L31 96H-31Z', '#ffffff') + F('M0 26L-22 16V36ZM0 26L22 16V36Z', nb ? '#ffffff' : '#e8502f');
  // Les oreilles.
  if (r === 0) s += F('M-34 -30L-40 -66L-12 -52ZM34 -30L40 -66L12 -52Z', p, '#dddddd'); if (r === 1) s += F('M-34 -28L-34 -60L-12 -50ZM34 -28L34 -60L12 -50Z', p, '#dddddd');
  if (r === 2) s += [-1, 1].map(g => K.g(g * 40, -26, F('M-8 4C-22 -4 -20 38 -6 40C6 40 8 12 8 2Z', p) + D('M-6 10Q-10 24 -5 32', 4, p2, '#bbbbbb'), 1, 0, g)).join('');
  if (r === 3) s += [-1, 1].map(g => Fr(g * 32, -48, 13, p, '#dddddd') + Fr(g * 32, -48, 5, p2, '#ffffff', 2.6)).join('');
  s += Fv(0, -26, 38, 36, p);
  if (r === 0) s += K.p('M-37 -22Q-20 -20 0 -8Q20 -20 37 -22C36 0 18 10 0 10S-36 0 -37 -22Z', nb ? '#fff' : p2, K.o(3)); if (r === 3) s += Fv(0, -10, 20, 16, p2, '#ffffff', 3); if (r === 1) s += D('M-50 -14l14 3M-50 -3l14 -2M50 -14l-14 3M50 -3l-14 -2', 3, K.encre);
  // Les yeux et ce qui les cache.
  const yeux = [-1, 1].map(g => K.ro(g * 14, -31, 8.5, '#ffffff', K.o(2.6)) + K.ro(g * 14 + 2, -30, 4, K.encre, RIEN)).join('');
  s += d === 0 ? yeux + Fr(14, -31, 13, 'none', 'none', 3.4) + D('M27 -28Q36 -8 30 12', 2.6, K.encre) : d === 1 ? K.p('M-32 -40H32L28 -22Q15 -16 4 -30H-4Q-15 -16 -28 -22Z', '#17120f', K.o(3)) + D('M-24 -34l8 0M10 -34l8 0', 3, '#ffffff', '#ffffff') : d === 2 ? F('M-38 -40Q-20 -48 0 -40Q20 -48 38 -40Q36 -16 14 -18Q4 -20 0 -28Q-4 -20 -14 -18Q-36 -16 -38 -40Z', '#1c7c78', '#dddddd') + yeux : yeux.replace(/r="8.5"/g, 'r="9.5"') + D('M-24 -31H-40M24 -31H40M-4 -31H4', 3, K.encre) + [-1, 1].map(g => K.ro(g * 14, -31, 12, 'none', K.o(4))).join('');
  // Le nez, le bec, puis la moustache postiche.
  if (r === 4) s += F('M-24 -8Q0 -24 24 -8Q20 8 0 8T-24 -8Z', '#f08a35') + K.g(0, -14, moustache(K, d), .62); else s += K.g(0, 0, moustache(K, d), .66) + K.p('M-7 -15Q0 -20 7 -15Q5 -7 0 -6Q-5 -7 -7 -15Z', K.encre, RIEN);
  // Le chapeau.
  s += [F('M-25 -56V-88H25V-56Z', N, '#ffffff') + F('M-25 -66H25V-56H-25Z', '#e8502f', '#dddddd') + F('M-42 -57Q0 -66 42 -57L40 -49Q0 -58 -40 -49Z', N, '#ffffff'), F('M-29 -54C-32 -86 32 -86 29 -54Z', '#7a4a2a', '#ffffff') + F('M-42 -58Q0 -48 42 -58L38 -48Q0 -40 -38 -48Z', '#7a4a2a', '#ffffff'), F('M-28 -52C-26 -82 -18 -84 0 -76C18 -84 26 -82 28 -52Z', '#f0ac2b', '#ffffff') + F('M-28 -62H28L29 -52H-29Z', N, '#dddddd') + F('M-46 -52Q0 -62 46 -52Q30 -42 0 -46T-46 -52Z', '#f0ac2b', '#ffffff'), F('M-32 -50Q-34 -72 0 -78Q34 -72 32 -50Q0 -62 -32 -50Z', '#e8502f', '#ffffff') + Fr(0, -80, 5, '#e8502f', '#dddddd', 3)][d];
  return s; }

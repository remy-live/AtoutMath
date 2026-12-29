// L'ÉCHELLE DES DIX — chaque livre porte un produit de puissances de 10, chaque échelon une seule puissance : 10² × 10⁴ = 10⁶. Multiplier par 10⁴, c'est monter de quatre échelons.
// Les pièges : multiplier les exposants (2 × 4 = 8), oublier que 10 tout seul compte pour un échelon (10 × 10⁴), ne pas voir la puissance cachée dans « un million » ou « 100 ». Trois erreurs sur six tombent hors de l'échelle ; les autres suites ont été passées au dictionnaire.
// Unicité : verifier() calcule chaque livre en entiers exacts et cherche le seul échelon qui ait la même valeur.
import { RIEN, crayon, ecrit, ecritH, seul, signes, suite, titre, vaut } from '../outils-7-05.mjs';
const LIVRES = [['10^2 × 10^4'], ['10 × 10^4'], ['un million', '× 10^3', '1 000 000 × 10^3'], ['100 × 10^5'], ['10^3 × 10^5'], ['10^6 × 10^6']], ECHELONS = [...'TIUMYCREPBVS'].map((l, i) => ['10^' + (i + 1), l]);
const echelon = (L) => seul(ECHELONS, ([v]) => vaut(v) === vaut(L.at(-1)), 'échelon de ' + L[0]);
export default { nom: 'L’échelle des dix', reponse: 'CYPRES', dur: 2, maths: ['multiplier des puissances de 10 : on ajoute les exposants'], mecanisme: 'un livre à poser sur le bon échelon', monde: 'une bibliothèque en orbite, une échelle sans fin et un rat de bibliothèque en apesanteur', source: '4e, chapitre 5',
  police: 'dm-sans', polices: ['righteous'], C: { encre: '#0d1033', nuit: '#1c1f5e', bois: '#f0a04b', bois2: '#c8762c', corail: '#ff6b5e', menthe: '#54d6b4', or: '#ffd25a', lilas: '#b79bff', creme: '#fff8ea', rat: '#b9aaa6', corr: '#d0103a' },
  NB: { nuit: '#ffffff', bois: '#ffffff', bois2: '#dddddd', corail: '#ffffff', menthe: '#ffffff', or: '#ffffff', lilas: '#ffffff', creme: '#ffffff', rat: '#cccccc' },
  consigne: 'Pour chaque livre, trouve l’échelon qui a la même valeur, et écris la lettre de cet échelon.',
  pouce: 'Combien de facteurs 10 en tout ? Et 100, combien en cache-t-il ? Et un million ?',
  verifier: () => LIVRES.map(L => echelon(L)[1]).join(''),
  marque: (K, i) => K.ro(0, 0, 27, K.nb ? '#fff' : K.c('or'), K.o(3.8)) + K.t(0, 1, i + 1, 40, { w: 800, f: K.nb ? '#111' : '#0d1033' }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, cr = crayon(K, 4), { F, Fr, Fq, D, C } = cr, CL = nb ? '#111' : c('creme');
    let s = K.fond(nb ? '#fff' : K.degrade('nuit', [[0, '#0f1140'], [.5, '#2b2478'], [1, '#141549']]));
    s += C(K.ro(120, 760, 420, K.degrade('neb', [[0, '#8a3fb5', .75], [1, '#8a3fb5', 0]], 'rond'), RIEN) + K.ro(560, 330, 330, K.degrade('neb2', [[0, '#2f7fc4', .55], [1, '#2f7fc4', 0]], 'rond'), RIEN) + suite(90, i => [(i * 283) % 1050, (i * 617) % 1575, i]).filter(([x, y]) => !(x < 612 && y < 460) && y < 1500).map(([x, y, i]) => K.ro(x, y, 1.4 + (i % 4) * .7, '#fff6dd', RIEN)).join(''));
    // ── L'échelle, sans haut ni bas. ──
    const y = (i) => 1240 - i * 99, X0 = 640, X1 = 984;
    s += [X0, X1 - 30].map(x => Fq(x, -40, 30, 1340, c('bois2'), 0, '#dddddd')).join('');
    s += ECHELONS.map(([v, l], i) => { const bon = LIVRES.findIndex(L => echelon(L)[1] === l); return C(K.r(X0 + 12, y(i) + 32, X1 - X0 - 24, 12, '#0d1033', 4, `${RIEN} opacity=".35"`)) + Fq(X0 - 8, y(i) - 34, X1 - X0 + 16 - 8, 68, c('bois'), 10) + ecrit(K, X0 + 110, y(i) + 5, v, 50, { w: 700, f: nb ? '#111' : '#0d1033' }) + K.ro(X1 - 72, y(i), 28, '#ffffff', K.o(3.6)) + K.t(X1 - 72, y(i) + 1, l, 42, { w: 800, f: '#0d1033' }) + (bon >= 0 ? K.corr(K.ro(X1 - 72, y(i), 33, 'none', K.o(8, '', K.ROUGE)) + K.ro(X0 + 14, y(i), 24, '#ffffff', K.o(5, '', K.ROUGE)) + K.t(X0 + 14, y(i) + 1, bon + 1, 36, { w: 800, f: K.ROUGE })) : ''); }).join('');
    // ── Le titre, la consigne. ──
    s += titre(K, 64, 100, 'L’échelle', 96, { F: 'righteous', a: 'start', f: c('or'), bord: '#0d1033', be: 16 }) + titre(K, 64, 198, 'des dix', 96, { F: 'righteous', a: 'start', f: c('or'), bord: '#0d1033', be: 16 });
    s += K.g(530, 192, Fr(0, 0, 40, c('lilas')) + K.p('M-39 10C-70 26 -62 36 -20 26C30 14 78 -14 62 -22Q54 -26 38 -14', 'none', K.o(5, '', nb ? '#111' : c('or'))) + K.t(0, 0, K.n, 40, { w: 800 }));
    s += K.consigne(66, 250, 556, 200, { z: 42, w: 500, lh: 1.14, f: CL });
    // ── Six livres en apesanteur. ──
    LIVRES.forEach((L, i) => { const x = 206 + (i % 2) * 264, Y = 550 + Math.floor(i / 2) * 200, a = [-5, 4, 3, -4, -3, 5][i], f = [c('corail'), c('menthe'), c('lilas'), c('or'), c('corail'), c('menthe')][(i * 5 + (i > 1 ? 1 : 0)) % 6];
      s += K.g(x, Y, Fq(-112, -74, 232, 160, c('creme'), 8) + D('M-100 78H114M-100 70H114', 2.4, '#b9a98e', '#999999') + Fq(-120, -82, 236, 146, f, 10) + D('M-92 -82V64', 4) + (L.length > 1 ? Fq(-82, -64, 190, 112, '#ffffff', 8, '#ffffff', 3.4) : Fq(-82, -50, 190, 88, '#ffffff', 8, '#ffffff', 3.4)) + (L.length > 1 ? K.t(12, -37, L[0], 36, { w: 600, f: '#0d1033' }) + ecrit(K, 12, 19, L[1], 40, { w: 700, f: '#0d1033' }) : ecrit(K, 13, -2, L[0], 40, { w: 700, f: '#0d1033' })), 1, a) + K.ro(x - 110, Y - 74, 27, nb ? '#fff' : c('or'), K.o(3.8)) + K.t(x - 110, Y - 73, i + 1, 40, { w: 800, f: '#0d1033' }); });
    s += K.g(336, 1160, rat(K, cr), .84, -6);
    // ── Les cases ; trois planètes pour la difficulté. ──
    s += K.cases(1380, { cote: 104, jeu: 52, x: 525, rx: 12, marque: 32, z: 80, dessin: (x, y, k) => K.r(x, y, k, k, '#ffffff', 12, K.o(4)) });
    s += signes(K, 484, 96, 50, (p) => K.ro(0, 0, 14, p ? (nb ? '#444' : c('corail')) : nb ? '#fff' : '#2b2478', K.o(3.2, '', CL)) + K.p('M-21 5Q0 15 21 -5', 'none', K.o(3.2, '', CL)));
    return s + K.pied({ w: 600, z: 19, f: CL }); },
  etapes: ['On compte les facteurs 10 : quand on multiplie, les exposants s’ajoutent.', ecritH('10^2 × 10^4 = 10^6 (C). 10 × 10^4 = 10^5 (Y), car 10 tout seul compte pour un facteur. Un million, c’est 10^6, donc 10^9 (P).'), ecritH('100 = 10^2, donc 10^7 (R). 10^3 × 10^5 = 10^8 (E). 10^6 × 10^6 = 10^12 (S). Le mot est CYPRES.')] };
/** Un rat de bibliothèque en scaphandre, plongé dans un livre ; flotte autour de (0, 0), 460 de large. */
function rat(K, { F, Fr, Fv, Fq, D, C, T }) { const nb = K.nb, c = K.c, B = '#f4f1ff', R = c('rat');
  let s = D('M150 30C200 40 210 80 236 60S262 6 240 -6', 8, '#e79aa0', '#111111');
  s += F('M96 6L176 -14Q196 -18 200 0Q202 18 182 22L108 50ZM84 40L150 74Q166 84 158 98Q146 110 130 100L62 74Z', B) + F('M176 -14Q196 -18 200 0Q202 18 182 22L170 24L166 -12ZM150 74Q166 84 158 98Q146 110 130 100L122 94L136 68Z', c('corail'));
  s += F('M-52 -34C-10 -58 92 -40 110 8C116 50 60 86 4 78C-40 70 -72 40 -70 6Z', B) + Fq(6, -78, 78, 40, c('lilas'), 12, '#dddddd') + D('M-20 -36L6 74', 3, '#a49fd0', '#999999');
  // La tête, sous sa bulle de verre.
  s += Fr(-112, -34, 22, '#ffc1bd', '#ffffff').replace('<circle', '<circle opacity="0"') + Fr(-66, -92, 27, R, '#cccccc') + Fr(-66, -92, 14, '#ffc1bd') + F('M-190 4C-176 -30 -146 -84 -96 -88C-54 -88 -36 -52 -46 -16C-56 22 -96 34 -134 26C-160 22 -184 20 -190 4Z', R, '#dddddd') + K.ro(-190, 4, 9, nb ? '#111' : '#e4606a', K.o(3)) + Fr(-122, -84, 24, R, '#cccccc') + Fr(-122, -84, 12, '#ffc1bd');
  s += D('M-168 12l-26 14M-160 16l-20 22M-150 18l-8 24', 3) + Fr(-138, -34, 21, '#ffffff', '#ffffff', 4) + Fr(-92, -36, 21, '#ffffff', '#ffffff', 4) + D('M-117 -35h5', 4) + K.ro(-142, -28, 8, K.encre, RIEN) + K.ro(-96, -30, 8, K.encre, RIEN) + D('M-150 14q14 8 30 2', 3.4);
  s += K.ro(-112, -30, 104, nb ? 'none' : '#cfe6ff', K.o(5)).replace('fill="#cfe6ff"', 'fill="#cfe6ff" fill-opacity=".22"') + C(K.p('M-188 -72Q-168 -108 -132 -118', 'none', K.o(9, 'opacity=".85"', '#ffffff')));
  // Le livre qu'il tient, les bras.
  return s + K.g(-150, 118, F('M-76 -34Q-38 -50 0 -30Q38 -50 76 -34V34Q38 18 0 38Q-38 18 -76 34Z', '#ffffff') + D('M0 -30V38M-60 -20q24 -8 44 0M-60 -4q24 -8 44 0M16 -20q20 -8 44 0M16 -4q20 -8 44 0', 3) + F('M-76 34Q-38 18 0 38Q38 18 76 34V44Q38 30 0 50Q-38 30 -76 44Z', c('corail')), 1, 6) + T('M-34 48Q-60 96 -88 108', 26, B, '#ffffff', 4) + Fr(-92, 110, 17, c('corail')); }

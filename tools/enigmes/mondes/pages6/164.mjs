// L'AXE PENCHÉ — la piste de danse vue d'en haut : l'axe est une diagonale des carreaux. Sept jetons numérotés ; chacun a son symétrique de l'autre côté, sur une lettre : on traverse l'axe tout droit, en suivant les diagonales.
// Les pièges : traverser à l'horizontale (la lettre qui attend à la même hauteur, à la même distance « à plat »), se tromper d'un carreau en diagonale. Aucun mélange des lettres fausses ne fait un mot (dictionnaire de 323 000 mots).
// Unicité : verifier() plie chaque jeton DESSINÉ le long de l'axe dessiné ; une seule lettre doit se trouver exactement là.
import { RIEN, crayon, dist, n1, pli, signes } from '../outils-6-17.mjs';
const C = 67, X0 = 123, Y0 = 1246, NB = 12, N = ([x, y]) => [X0 + x * C, Y0 - y * C];
const POINTS = [[2, 10], [5, 8], [6, 2], [2, 4], [2, 8], [5, 10], [10, 7]];
const LETTRES = [['S', 10, 2], ['D', 9, 3], ['F', 11, 1], ['O', 8, 5], ['A', 11, 8], ['I', 7, 6], ['U', 2, 6], ['M', 1, 7], ['O', 3, 5], ['L', 4, 2], ['Y', 6, 4], ['O', 5, 1], ['I', 8, 2], ['E', 9, 1], ['U', 7, 3], ['E', 10, 5], ['O', 11, 4], ['I', 9, 6], ['R', 7, 10], ['C', 4, 7], ['F', 6, 11]];
const AXE = [N([0, 0]), N([NB, NB])], image = (p) => pli(N(p), ...AXE);
export default { nom: 'L’axe penché', reponse: 'SOULIER', dur: 2, maths: ['symétrique d’un point, axe oblique sur quadrillage'], mecanisme: 'traverser la piste en diagonale', monde: 'la piste marquetée d’un bal, ses jetons numérotés et un basset-accordéon', source: '6e, chapitre 17',
  police: 'josefin-sans', polices: ['limelight'], C: { encre: '#2a1512', bordeaux: '#7a1f2f', miel: '#f0cf98', chene: '#e2b673', creme: '#fff4dc', laiton: '#f2b93c', noyer: '#6b3a22', corr: '#00687a' }, NB: { bordeaux: '#ffffff', miel: '#ffffff', chene: '#ffffff', creme: '#ffffff', laiton: '#ffffff', noyer: '#ffffff' },
  consigne: 'L’axe est penché : traverse-le en diagonale ! Sur quelle lettre tombe le symétrique de chaque numéro ? Écris-la.', pouce: 'Tourne la feuille pour mettre l’axe bien droit, puis compte les diagonales jusqu’à lui.',
  verifier: () => POINTS.map(p => { const I = image(p), L = LETTRES.filter(([, ...q]) => dist(N(q), I) < .01); if (L.length !== 1) throw new Error(`${L.length} lettres au symétrique de ${p}`); return L[0][0]; }).join(''),
  marque: (K, i) => jeton(K, i, .88),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, P = crayon(K, 4), T = 'limelight', w = NB * C, y0 = Y0 - w;
    let s = K.fond(c('bordeaux')) + (nb ? '' : K.fond(K.motif('lambris', 70, 70, '<path d="M0 0V70" stroke="#6a1928" stroke-width="5"/><path d="M5 0V70" stroke="#8c2a3b" stroke-width="3"/>')) + K.grain(.14, '#2a0a10'));
    // La piste : une frise de dents de loup, puis les carreaux de deux bois, tous coupés dans le sens de l'axe.
    s += K.r(X0 - 42, y0 - 42, w + 84, w + 84, nb ? '#fff' : c('noyer'), 6, K.o(5)) + K.r(X0 - 9, y0 - 9, w + 18, w + 18, nb ? '#fff' : c('laiton'), 0, K.o(3));
    const dents = K.suite(NB * 2, i => { const u = X0 + i * C / 2, v = u + C / 4, z = u + C / 2; return `M${u} ${y0 - 13}L${n1(v)} ${y0 - 37}L${z} ${y0 - 13}ZM${u} ${Y0 + 13}L${n1(v)} ${Y0 + 37}L${z} ${Y0 + 13}Z`; }).join('') + K.suite(NB * 2, i => { const u = y0 + i * C / 2, v = u + C / 4, z = u + C / 2; return `M${X0 - 13} ${u}L${X0 - 37} ${n1(v)}L${X0 - 13} ${z}ZM${X0 + w + 13} ${u}L${X0 + w + 37} ${n1(v)}L${X0 + w + 13} ${z}Z`; }).join('');
    s += K.p(dents, nb ? '#fff' : c('chene'), nb ? K.o(2) : RIEN) + K.r(X0, y0, w, w, c('miel'), 0, RIEN);
    if (!nb) s += K.suite(NB * NB, k => { const i = k % NB, j = Math.floor(k / NB), x = X0 + i * C, y = Y0 - (j + 1) * C; return (i + j) % 2 ? K.r(x, y, C, C, '#e7bf80', 0, RIEN) + K.p(`M${x} ${y}h${C}v${C}Z`, '#ecc88e', RIEN) : K.p(`M${x} ${y}h${C}v${C}Z`, '#f4d8a8', RIEN); }).join('') + K.grain(.1, '#7a4a1c', { b: [X0, y0, w, w], fin: .35 });
    s += K.suite(NB - 1, i => K.li(X0 + (i + 1) * C, y0, X0 + (i + 1) * C, Y0, 2, `opacity="${nb ? .5 : .5}"`) + K.li(X0, y0 + (i + 1) * C, X0 + w, y0 + (i + 1) * C, 2, 'opacity=".5"')).join('') + K.r(X0, y0, w, w, 'none', 0, K.o(4));
    // L'axe : un filet d'ébène et de laiton, en diagonale.
    const [A, B] = AXE; s += K.p(`M${A}L${B}`, 'none', K.o(13)) + (nb ? K.p(`M${A}L${B}`, 'none', K.o(6, '', '#fff')) : K.p(`M${A}L${B}`, 'none', K.o(6, '', c('laiton')))) + K.g(...N([10.3, 10.3]), K.r(-48, -27, 96, 54, '#ffffff', 12, K.o(4)) + K.t(0, 1, 'axe', 42, { w: 700 }), 1, -45);
    s += K.corr(POINTS.map(p => { const a = N(p), b = image(p); return `<path d="M${a.map(n1).join(' ')}L${b.map(n1).join(' ')}" stroke="${K.ROUGE}" stroke-width="6" stroke-dasharray="15 9"/>`; }).join(''));
    s += LETTRES.map(([l, ...p]) => K.ro(...N(p), 25, '#ffffff', K.o(3.6)) + K.t(N(p)[0], N(p)[1] + 3, l, 42, { w: 700 })).join('') + POINTS.map((p, i) => K.g(...N(p), jeton(K, i))).join('') + K.corr(POINTS.map(p => K.ro(...image(p), 31, 'none', K.o(7, '', K.ROUGE))).join(''));
    // L'orchestre, à lui tout seul ; les lampions ; le titre, penché comme l'axe.
    s += lampions(K, P) + basset(K, P);
    s += `<g transform="rotate(-4 74 160)">${K.t(74, 158, 'L’axe penché', 86, { F: T, a: 'start', f: nb ? '#fff' : c('laiton'), halo: nb ? '#111' : '#3d0d16', he: nb ? 8 : 12 })}</g>`;
    s += K.consigne(66, 192, 606, 200, { z: 42, w: 700, lh: 1.14, v: 'center', f: nb ? E : c('creme') });
    return s + K.cases(1376, { cote: 100, jeu: 20, x: 482, z: 74, marque: 30, dessin: (x, y, k) => K.r(x - 6, y - 6, k + 12, k + 12, c('laiton'), 8, K.o(4)) + K.r(x, y, k, k, '#ffffff', 4, K.o(3)) }) + K.t(944, 1396, K.n, 44, { F: T, f: nb ? E : c('laiton') }) + signes(K, 913, 1446, 32, p => K.p('M-9 14H3M3 14V-14L14 -10', 'none', K.o(4, '', nb ? E : c('creme'))) + K.ov(-3, 13, 7.5, 5.6, p ? nb ? '#111' : c('laiton') : nb ? '#fff' : c('bordeaux'), K.o(3, '', nb ? E : c('creme')))) + K.pied({ f: nb ? E : c('creme'), z: 20, w: 600 }); },
  etapes: ['Pour plier autour d’un axe penché, on le traverse à angle droit : ici, en suivant les diagonales des carreaux, autant de diagonales d’un côté que de l’autre.', 'Le numéro 4 est à une diagonale de l’axe, son symétrique aussi : c’est L. Traverser à l’horizontale mène à Y : l’angle avec l’axe n’est pas droit. De 1 à 7, on arrive sur S, O, U, L, I, E, R.', 'Une seule danseuse est restée au bord : elle a perdu un SOULIER.'] };
/** Un jeton de bal : un double cercle, le numéro au milieu. */
function jeton(K, i, k = 1) { const nb = K.nb; return K.g(0, 0, K.ro(0, 0, 32, nb ? '#fff' : '#f7dfa0', K.o(3.6)) + (nb ? '' : K.ro(0, 0, 28.5, 'none', `stroke="#d9b45e" stroke-width="1.6"`)) + K.ro(0, 0, 23.5, nb ? '#111' : '#8f1d30', RIEN) + K.ro(0, 0, 20, '#ffffff', RIEN) + K.t(0, 2, i + 1, 37 / k, { w: 700 }), k); }
function lampions(K, P) { const F = ['#f2b93c', '#ef7d57', '#7fc1a9', '#f3a3b0'], Q = [[40, 40], [160, 58], [280, 66], [400, 66], [520, 58], [640, 46], [760, 32], [880, 24], [1000, 26]]; return K.p('M-30 -8Q340 70 700 12T1090 8', 'none', K.o(3, '', K.nb ? '#111' : '#f5d9a0')) + Q.map(([x, y], i) => K.g(x, y - 6, P.Fv(0, 0, 21, 17, F[i % 4], '#fff', 3.4) + K.p('M-9 -14Q-14 0 -9 14M9 -14Q14 0 9 14', 'none', K.o(2)) + P.Fq(-8, -21, 16, 6, '#2a1512', 1, '#111', 2))).join(''); }
/** Le basset-accordéon : l'avant porte le clavier, l'arrière les boutons, et tout le ventre est un soufflet. */
function basset(K, P) { const nb = K.nb, E = K.encre, poil = '#b5662f', clair = '#e3a66a'; let s = '';
  // La queue, les pattes, l'arrière-train.
  s += P.T('M716 250C690 240 676 214 684 190', 11, poil, '#fff', 4) + P.F('M722 322V364H752V322ZM768 322V364H798V322Z', '#94501f') + P.F('M700 292C692 244 730 226 770 230C792 232 800 244 800 262V322C800 338 790 344 774 344H738C714 344 704 326 700 292Z', poil);
  s += K.suite(2, i => K.suite(3, j => K.ro(738 + i * 24, 262 + j * 25, 7, '#fff7e2', K.o(3))).join('')).join('');
  // Le soufflet : sept plis en éventail.
  const n = 7, haut = K.suite(n * 2 + 1, i => [798 + i * 6.2, (i % 2 ? 224 : 240) - 16 * Math.sin(i / (2 * n) * Math.PI)]), bas = K.suite(n * 2 + 1, i => [798 + i * 6.2, (i % 2 ? 344 : 330) - 10 * Math.sin(i / (2 * n) * Math.PI)]);
  s += K.p('M' + [...haut, ...bas.toReversed()].map(q => q.map(n1).join(' ')).join('L') + 'Z', nb ? '#fff' : '#c4334a', K.o(4)) + haut.map((h, i) => i % 2 || i === 0 || i === 2 * n ? '' : K.p(`M${n1(h[0])} ${n1(h[1])}L${n1(bas[i][0])} ${n1(bas[i][1])}`, 'none', K.o(3))).join('') + (nb ? '' : haut.map((h, i) => i % 2 ? K.p(`M${n1(h[0])} ${n1(h[1] + 8)}L${n1(bas[i][0])} ${n1(bas[i][1] - 8)}`, 'none', `stroke="#f7a8b0" stroke-width="3"`) : '').join(''));
  // L'avant : le poitrail, son clavier, les pattes.
  s += P.F('M892 322V364H920V322ZM934 322V364H964V322Z', '#94501f') + P.F('M884 244C886 226 900 216 922 214C958 212 976 240 974 282C972 322 962 344 936 344H902C890 344 884 336 884 322Z', poil);
  s += K.r(894, 246, 34, 88, '#ffffff', 4, K.o(3.4)) + K.suite(5, i => K.li(894, 246 + (i + 1) * 14.7, 928, 246 + (i + 1) * 14.7, 2.4)).join('') + [0, 1, 3, 4].map(i => K.r(894, 255.6 + i * 14.7, 18, 9, E, 1, RIEN)).join('');
  // La tête, qui chante, sous son béret.
  s += P.F('M912 206C898 164 916 136 946 134C970 132 984 146 990 160C1004 162 1018 170 1018 182C1018 196 1000 200 984 198C978 218 960 226 942 224C926 222 916 216 912 206Z', poil) + P.O('M958 184C972 178 1004 176 1014 184C1010 194 994 196 984 195C976 200 962 196 958 184Z', clair) + K.ov(1013, 170, 10, 8, E, RIEN) + P.F('M966 202C976 208 986 206 992 200C992 216 976 224 966 216Z', '#7a1f2f', '#fff', 3.4) + K.p('M962 166q8 -11 17 -2', 'none', K.o(4.4)) + P.F('M930 160C900 154 884 178 886 208C888 232 908 240 922 226C934 214 940 182 930 160Z', '#94501f', '#e2e2e2');
  s += P.F('M908 144C900 112 942 96 972 112C990 122 990 138 980 144C958 134 930 134 908 144Z', '#2a1512', '#ddd') + K.p('M944 106q2 -10 8 -13', 'none', K.o(5));
  // La musique.
  const note = (x, y, k, a) => K.g(x, y, K.p('M-9 14H3M3 14V-22L18 -16V-6', 'none', K.o(5, '', nb ? E : '#f2b93c')) + K.ov(-4, 14, 9, 7, nb ? E : '#f2b93c', RIEN), k, a);
  return s + note(836, 172, 1, -8) + note(772, 186, .8, 10) + note(862, 128, .8, 8); }

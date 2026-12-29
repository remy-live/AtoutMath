// LE BILLARD DU RENARD — six tirs « une bande avant » : la boule blanche doit rebondir sur la bande puis toucher sa cible. On trace le symétrique de la cible par rapport à la bande (les carreaux continuent au-delà du tapis), on tire droit dessus : le trait coupe la bande sur une lettre.
// Les pièges : viser le milieu des deux boules (bon seulement au tir 1, où elles sont à la même distance), viser au-dessus de la boule ou de la cible, échanger les deux distances.
// Unicité : verifier() plie chaque cible DESSINÉE autour de sa bande, coupe la bande avec la droite qui part de la boule, exige une lettre exactement là, et contrôle que l'angle d'arrivée et l'angle de départ sont égaux.
import { mesure } from '../maths.mjs'; import { RIEN, crayon, croise, dist, n1, pli, signes } from '../outils-6-17.mjs';
const C = 50, X0 = 75, Y0 = 654, L = 18, H = 8, HORS = 4.3, N = ([x, y]) => [X0 + x * C, Y0 + y * C];
// Six tirs : la boule, la cible, la bande (0 : en haut, 8 : en bas).
const TIRS = [[[9, 2], [1, 2], 0], [[5, 2], [14, 4], 0], [[17, 4], [12, 1], 0], [[7, 4], [12, 7], 8], [[8, 7], [3, 4], 8], [[17, 6], [11, 4], 8]];
const BANDES = [[0, [...'LRINAMUSOEIPTCNBR']], [8, [...'TOLANICRISUMODEVP']]].flatMap(([y, l]) => l.map((c, i) => [c, i + 1, y]));
const tir = ([b, c, y]) => { const A = N([0, y]), Z = N([L, y]), B = N(b), T = N(c), R = pli(T, A, Z), I = croise(B, R, A, Z); return { A, Z, B, T, R, I }; };
export default { nom: 'Le billard du renard', reponse: 'ASTUCE', dur: 3, maths: ['utiliser un symétrique pour trouver un trajet'], mecanisme: 'viser l’image de la cible', monde: 'un salon de velours vert, un renard en gilet et son billard français', source: '6e, chapitre 17',
  police: 'dm-sans', polices: ['yeseva-one'], C: { encre: '#1b2a24', velours: '#14523c', tapis: '#cfe9c9', papier: '#fbf6e6', bois: '#a5642f', or: '#efbd4f', roux: '#ea7a35', prune: '#7d2447', corr: '#c4124e' }, NB: { velours: '#ffffff', tapis: '#ffffff', papier: '#ffffff', bois: '#d0d0d0', or: '#ffffff', roux: '#ffffff', prune: '#ffffff' },
  consigne: 'Chaque boule rebondit sur une bande, puis touche la cible de même numéro. À la règle, vise le symétrique de la cible, comme sur le modèle. Quelle lettre le tir touche-t-il ? Écris-la.', pouce: 'Place d’abord le symétrique : autant de carreaux derrière la bande que devant.',
  verifier: () => TIRS.map((t, i) => { const { A, Z, B, T, I } = tir(t), S = BANDES.filter(([, ...p]) => dist(N(p), I) < .01); if (S.length !== 1) throw new Error(`tir ${i + 1} : ${S.length} lettres`); if (I[0] < A[0] || I[0] > Z[0]) throw new Error('hors de la bande'); const a = mesure(B, I, B[0] < I[0] ? A : Z), b = mesure(T, I, T[0] < I[0] ? A : Z); if (Math.abs(a - b) > .01 || (B[0] < I[0]) === (T[0] < I[0])) throw new Error('le rebond est faux'); return S[0][0]; }).join(''),
  marque: (K, i) => boule(K, 0, 0, i + 1, 1.12),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, P = crayon(K, 4), T = 'yeseva-one', w = L * C, h = H * C, d = HORS * C;
    let s = K.fond(c('velours')) + (nb ? '' : K.fond(K.motif('capiton', 90, 90, '<path d="M0 45L45 0L90 45L45 90Z" fill="none" stroke="#0e4230" stroke-width="5"/><circle cx="45" cy="0" r="6" fill="#2f7355"/><circle cx="0" cy="45" r="6" fill="#2f7355"/><circle cx="90" cy="45" r="6" fill="#2f7355"/><circle cx="45" cy="90" r="6" fill="#2f7355"/>')) + K.r(-30, -30, 1110, 460, '#14523c', 0, `${RIEN} opacity=".7"`) + K.r(-30, 1500, 1110, 110, '#0e3f2d', 0, RIEN));
    // Le parquet clair autour du billard, quadrillé lui aussi ; puis le tapis, puis les bandes.
    s += K.r(X0 - 14, Y0 - d, w + 28, h + 2 * d, c('papier'), 10, K.o(5)) + K.r(X0, Y0, w, h, c('tapis'), 0, RIEN);
    s += K.dans('dehors', K.r(X0, Y0 - d, w, h + 2 * d, '#000', 0, ''), K.suite(L + 1, i => K.li(X0 + i * C, Y0 - d, X0 + i * C, Y0 + h + d, 1.8, `opacity="${nb ? .5 : .34}"`)).join('') + K.suite(17, i => K.li(X0, Y0 + (i - 4) * C, X0 + w, Y0 + (i - 4) * C, 1.8, `opacity="${nb ? .5 : .34}"`)).join(''));
    for (const [y, g] of [[Y0, -1], [Y0 + h, 1]]) s += K.r(X0 - 14, g < 0 ? y - 20 : y, w + 28, 20, c('bois'), 4, K.o(3.6)) + K.li(X0 - 14, y, X0 + w + 14, y, 6);
    s += K.r(X0 - 18, Y0 - 20, 18, h + 40, c('bois'), 4, K.o(3.6)) + K.r(X0 + w, Y0 - 20, 18, h + 40, c('bois'), 4, K.o(3.6));
    // Quels tirs, quelle bande : deux plaques, chacune avec sa flèche.
    const plaque = (x, y, t, g) => K.r(x - 104, y - 25, 208, 50, nb ? '#fff' : c('or'), 12, K.o(4)) + K.t(x, y + 1, t, 34, { w: 700 }) + K.p(`M${x - 13} ${y - g * 26}h26l-13 ${-g * 22}Z`, nb ? '#fff' : c('or'), K.o(4)) + K.li(x - 10, y - g * 25, x + 10, y - g * 25, 6).replace(new RegExp(`stroke="${E}"`), `stroke="${nb ? '#fff' : c('or')}"`);
    s += plaque(...N([9, -3.62]), 'tirs 1, 2, 3', -1) + plaque(...N([6.3, 11.62]), 'tirs 4, 5, 6', 1);
    // La solution : le reflet de chaque cible, la visée, le rebond.
    if (K.sol) s += TIRS.map((t, i) => { const { B, T: M, R, I } = tir(t); return `<path d="M${B.map(n1)}L${I.map(n1)}L${M.map(n1)}" stroke="${K.ROUGE}" stroke-width="6" fill="none" stroke-linejoin="round"/><path d="M${I.map(n1)}L${R.map(n1)}" stroke="${K.ROUGE}" stroke-width="4.5" stroke-dasharray="11 8"/>` + K.ro(...R, 19, '#ffffff', K.o(4, 'stroke-dasharray="7 6"', K.ROUGE)) + K.t(R[0], R[1] + 1, i + 1, 28, { w: 700, f: K.ROUGE }); }).join('');
    s += BANDES.map(([l, ...p]) => K.ro(...N(p), 21, '#ffffff', K.o(3)) + K.t(N(p)[0], N(p)[1] + 1, l, 30, { w: 700 })).join('') + K.corr(TIRS.map(t => K.ro(...tir(t).I, 25, 'none', K.o(6, '', K.ROUGE))).join(''));
    s += TIRS.map((t, i) => boule(K, ...N(t[0]), i + 1) + cible(K, ...N(t[1]), i + 1)).join('');
    // Le titre, la consigne, le modèle, le renard.
    s += K.t(66, 104, 'Le billard du renard', 65, { F: T, a: 'start', f: nb ? '#fff' : c('or'), halo: nb ? '#111' : '#0b3325', he: nb ? 8 : 10 });
    s += K.consigne(66, 146, 440, 282, { z: 32, w: 600, lh: 1.2, v: 'center', f: nb ? E : '#fdf6e0' });
    s += K.g(518, 172, modele(K, P, 0, 0), .93) + renard(K, P);
    s += K.g(118, 1424, K.ro(0, 0, 46, nb ? '#fff' : c('prune'), K.o(4.5)) + K.ro(0, 0, 33, '#ffffff', K.o(3)) + K.t(0, 1, K.n, 34, { F: T })) + signes(K, 890, 1424, 42, p => K.ro(0, 0, 16, p ? nb ? '#111' : c('or') : nb ? '#fff' : c('velours'), K.o(3.6, '', nb ? E : '#fdf6e0')));
    return s + K.cases(1384, { cote: 88, jeu: 24, z: 66, marque: 32, dessin: (x, y, k) => K.r(x, y, k, k, '#ffffff', 10, K.o(4.6, '', nb ? E : c('or'))) }) + K.pied({ f: nb ? E : '#fdf6e0', z: 20, w: 500 }); },
  etapes: ['On place le symétrique de la cible, de l’autre côté de la bande et à la même distance. Le tir droit vers ce point coupe la bande à l’endroit du rebond.', 'Tir 2 : la cible est à 4 carreaux de la bande, son symétrique aussi, au-delà. La droite partie de la boule passe sur S. Viser au milieu ne marche qu’au tir 1, où boule et cible sont à la même distance.', 'Le renard ne triche pas : il a une ASTUCE.'] };
/** La boule d'ivoire et la cible : on les reconnaît sans la couleur (un chiffre dans du blanc ; un chiffre dans une boule foncée à double cercle). */
function boule(K, x, y, n, k = 1) { return K.g(x, y, K.ro(0, 0, 21, '#ffffff', K.o(4.4)) + K.t(0, 1, n, 30, { w: 700 }), k); }
function cible(K, x, y, n, k = 1) { const f = K.nb ? '#4a4a4a' : '#b3243f'; return K.g(x, y, K.ro(0, 0, 23, '#ffffff', K.o(3.4)) + K.ro(0, 0, 18.5, f, RIEN) + (n ? K.t(0, 1, n, 29, { w: 700, f: '#ffffff' }) : ''), k); }
/** Le modèle : une boule, une bande, une cible et son symétrique ; aucun nombre, aucune lettre. */
function modele(K, P, x, y) { const nb = K.nb, E = K.encre, B = [50, 184], T = [186, 174], a = 110, R = [T[0], 2 * a - T[1]], I = croise(B, R, [0, a], [1, a]);
  return K.g(x, y, K.r(0, 0, 232, 254, nb ? '#fff' : '#fbf6e6', 10, K.o(4)) + K.r(6, a, 220, 138, nb ? '#fff' : '#cfe9c9', 4, RIEN) + K.t(70, 30, 'modèle', 31, { w: 700 }) + K.t(62, a - 33, 'bande', 31, { w: 700 }) + K.t(56, 226, 'boule', 31, { w: 700 }) + K.t(184, 220, 'cible', 31, { w: 700 }) + K.r(6, a - 13, 220, 13, K.c('bois'), 0, K.o(2.6)) + K.li(6, a, 226, a, 5) + `<path d="M${T}V${R[1]}" stroke="${E}" stroke-width="2.6" stroke-dasharray="4 6"/><path d="M${I.map(n1)}L${R}" stroke="${E}" stroke-width="4" stroke-dasharray="9 7"/><path d="M${B}L${I.map(n1)}L${T}" fill="none" stroke="${nb ? E : '#b3243f'}" stroke-width="5" stroke-linejoin="round"/>` + [(a + T[1]) / 2 - 8, (a + R[1]) / 2 - 4].map(v => K.p(`M${T[0] - 9} ${n1(v + 4)}l18 -7M${T[0] - 9} ${n1(v + 11)}l18 -7`, 'none', K.o(3))).join('') + K.ro(I[0], I[1], 8, nb ? '#111' : '#efbd4f', K.o(3)) + K.ro(...B, 17, '#ffffff', K.o(4)) + cible(K, ...T, '', .8) + K.ro(...R, 17, '#ffffff', K.o(3.6, 'stroke-dasharray="6 5"'))); }
/** Le renard en gilet, sa queue de billard à la main, sûr de lui. */
function renard(K, P) { const nb = K.nb, E = K.encre, R = '#ea7a35', S = '#c55c22', B = '#fdf3e2'; let s = '';
  // La queue touffue, derrière ; le corps, la chemise, le gilet.
  s += P.F('M66 176C118 160 132 100 112 52C104 36 92 30 88 46C84 78 60 92 44 128Z', R, '#fff', 5) + P.F('M112 52C104 36 92 30 88 46C86 60 82 70 76 80C92 84 110 78 116 72C115 64 114 58 112 52Z', B, '#fff', 4);
  s += P.F('M-74 196C-76 120 -56 72 0 70C56 72 76 120 74 196Z', '#ffffff', '#fff', 5) + P.F('M-52 196C-56 140 -46 92 -30 80L0 134L30 80C46 92 56 140 52 196Z', '#7d2447', '#ddd', 5) + K.li(0, 134, 0, 196, 4) + [152, 176].map(v => K.ro(9, v, 4.5, nb ? '#fff' : '#efbd4f', K.o(2))).join('') + (nb ? '' : K.p('M-40 150l22 6M40 150l-22 6', 'none', 'stroke="#efbd4f" stroke-width="4" stroke-linecap="round"'));
  s += P.F('M0 84L-30 70V102ZM0 84L30 70V102Z', '#efbd4f', '#fff', 4) + P.Fr(0, 85, 8, '#efbd4f', '#fff', 4);
  // Les oreilles, la tête, les joues.
  s += P.F('M-66 -34L-74 -112L-20 -70ZM66 -34L74 -112L20 -70Z', R, '#fff', 5) + P.F('M-60 -56L-64 -92L-38 -70ZM60 -56L64 -92L38 -70Z', '#1b2a24', '#444', 3);
  s += P.F('M0 -74C46 -76 78 -46 84 2C62 10 44 28 30 46C20 58 10 64 0 64C-10 64 -20 58 -30 46C-44 28 -62 10 -84 2C-78 -46 -46 -76 0 -74Z', R, '#fff', 5);
  s += P.F('M-84 2C-62 -12 -34 -10 -18 16L0 34L18 16C34 -10 62 -12 84 2C62 10 44 28 30 46C20 58 10 64 0 64C-10 64 -20 58 -30 46C-44 28 -62 10 -84 2Z', B, '#fff', 4);
  s += K.p('M-13 40C-13 32 13 32 13 40C13 48 4 52 0 54C-4 52 -13 48 -13 40Z', nb ? '#111' : E, K.o(3)) + K.p('M0 54V58M0 58Q12 64 24 52', 'none', K.o(4));
  s += K.p('M-50 -12C-44 -26 -28 -26 -22 -10Z', '#ffffff', K.o(4)) + K.p('M50 -12C44 -26 28 -26 22 -10Z', '#ffffff', K.o(4)) + K.ro(-32, -15, 5.6, E, RIEN) + K.ro(40, -15, 5.6, E, RIEN) + K.p('M-54 -30L-22 -24M22 -34Q38 -46 54 -36', 'none', K.o(5));
  // La queue de billard, tenue bien droite, la patte par-dessus.
  s += K.g(-104, 40, K.p('M-5 -176H5L9 160H-9Z', nb ? '#fff' : '#d9a25a', K.o(4)) + K.p('M-7 40H7L9 160H-9Z', nb ? '#ccc' : '#7d2447', K.o(4)) + K.r(-5, -186, 10, 14, nb ? '#fff' : '#5b8fd0', 2, K.o(3)), 1, 4);
  s += P.T('M-64 118C-84 128 -94 122 -102 104', 30, '#ffffff', '#fff', 5) + P.Fv(-104, 96, 21, 18, S, '#fff', 5) + K.p('M-116 90q10 5 24 1M-117 99q10 5 24 1', 'none', K.o(3));
  return K.g(882, 214, K.dans('renard', '<rect x="-150" y="-200" width="300" height="394"/>', s), 1.08); }

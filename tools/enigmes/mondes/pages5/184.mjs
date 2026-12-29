// DEMANDE ET RÉPONDS — un programme demande un nombre et dit une expression en blocs emboîtés : (réponse + 2) × 3. Trois visites se lisent à l'endroit (on tape, que dit-il ?), trois à l'envers (il a dit, qu'avait-on tapé ?).
// Les pièges sont dans les casiers : oublier que le bloc du dedans se calcule d'abord (4 + 2 × 3 = 10), diviser par 3 sans enlever 2 (15 : 3 = 5), ou ajouter 2 au lieu de l'enlever (7).
// Unicité : verifier() exécute le programme dessiné ; à l'envers, il essaie tous les nombres de 0 à 200. Chaque résultat est dans un casier et un seul, et aucune suite d'erreurs ne forme un mot.
import { RIEN, REP, aplats, demander, dire, doux, etoileFois, joue, op, programme, quand, suite, oeil } from '../outils-5-19.mjs';
const PROG = [quand(), demander('Un nombre ?'), dire(op(op(REP, '+', 2), '*', 3))], dit = (n) => joue(PROG, { rep: n }).dits[0].v;
// Les six visites : [ce qu'on tape, ce qu'il dit] ; null : à trouver.
const VISITES = [[4, null], [8, null], [null, 15], [1, null], [null, 39], [null, 24]];
const CASIERS = [[13, 'L'], [3, 'U'], [18, 'S'], [8, 'N'], [10, 'A'], [9, 'P'], [30, 'O'], [5, 'B'], [6, 'R'], [14, 'E'], [11, 'I'], [7, 'T']];
const cherche = ([a, b]) => { if (b === null) return dit(a); const L = suite(201, n => n).filter(n => dit(n) === b); if (L.length !== 1) throw new Error('deux nombres possibles pour ' + b); return L[0]; };
const casier = (n) => { const L = CASIERS.filter(c => c[0] === n); if (L.length !== 1) throw new Error(`${L.length} casiers pour ${n}`); return L[0][1]; };
export default { nom: 'Demande et réponds', reponse: 'SOUPIR', dur: 2, maths: ['prévoir la valeur d’une expression en blocs', 'remonter un calcul'], mecanisme: 'à l’endroit, puis à l’envers', monde: 'un guichet des années soixante-dix, tenu par un droïde très grognon', source: '5e, chapitre 19',
  police: 'dm-sans', polices: ['unbounded', 'overpass'], C: { encre: '#2b1a3a', menthe: '#bfe5d3', menthe2: '#a6d7c2', prune: '#5a3672', prune2: '#472a5c', moutarde: '#e9ac2c', creme: '#fff7e2', lilas: '#b79bd6', lilas2: '#9a7bc0', brique: '#d85a3f', corr: '#c4123f' }, NB: { menthe: '#ffffff', menthe2: '#ffffff', prune: '#ffffff', prune2: '#dddddd', moutarde: '#ffffff', creme: '#ffffff', lilas: '#ffffff', lilas2: '#dddddd', brique: '#d0d0d0' },
  consigne: 'Le droïde exécute ce programme : complète son carnet. Trouve tes nombres dans les casiers et écris leurs lettres.', pouce: 'Le bloc du dedans d’abord. À l’envers, défais en premier le dernier calcul.',
  verifier: () => VISITES.map(v => casier(cherche(v))).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, n1 = K.n1, { F, R, V, Q, T, L, D } = aplats(K, { trait: 4 }), UN = 'unbounded', CR = c('creme');
    // ── Le hall : papier peint à ronds, plinthe. ──
    let s = K.fond(c('menthe')) + D(K.r(-30, -30, 1110, 900, K.motif('ronds', 120, 120, '<g fill="none" stroke="#a6d7c2" stroke-width="13"><circle cx="60" cy="60" r="42"/><circle cx="60" cy="60" r="18"/><circle cx="0" cy="0" r="18"/></g>'), 0, RIEN));
    // ── L'enseigne. ──
    s += K.avec(K.fx.ombre(5, 7, 4, .3), Q(56, 44, 938, 104, c('prune'), 20, '#fff', 5)) + D(K.r(66, 54, 918, 84, 'none', 13, K.o(3, '', c('moutarde')))) + K.t(446, 98, 'Demande et réponds', 52, { F: UN, w: 800, f: nb ? '#111' : c('creme') });
    s += Q(830, 58, 144, 76, c('moutarde'), 12, '#fff', 4) + K.t(902, 98, K.n, 50, { F: UN, w: 800 });
    // ── La consigne. ──
    s += Q(56, 160, 938, 164, CR, 14, '#fff', 4) + K.consigne(78, 162, 900, 160, { z: 42, lh: 1.16, w: 600, v: 'center' });
    // ── Le guichet : l'arche vitrée, et lui dedans. ──
    const gy = 640; s += F(`M236 ${gy}V438C236 372 288 340 356 340H694C762 340 814 372 814 438V${gy}Z`, c('prune'), '#fff', 5) + F(`M262 ${gy}V446C262 392 304 364 362 364H688C746 364 788 392 788 446V${gy}Z`, '#f7dfae', '#fff', 4) + D(K.p(`M290 ${gy}L420 368H470L330 ${gy}Z`, '#ffffff', 'stroke="none" opacity=".45"') + K.p(`M360 ${gy}L490 368H506L382 ${gy}Z`, '#ffffff', 'stroke="none" opacity=".45"'));
    s += K.g(525, gy, droide(K, { F, R, V, Q, T, L, D }));
    // À gauche l'horloge arrêtée et le distributeur de tickets ; à droite une plante qui a trop attendu.
    s += K.ro(142, 420, 58, nb ? '#fff' : c('moutarde'), K.o(5)) + K.ro(142, 420, 44, CR, K.o(4)) + suite(12, i => { const a = i * Math.PI / 6; return K.li(142 + 34 * Math.cos(a), 420 + 34 * Math.sin(a), 142 + 39 * Math.cos(a), 420 + 39 * Math.sin(a), i % 3 ? 3 : 5); }).join('') + K.p('M142 420V390M142 420L160 432', 'none', K.o(5)) + R(142, 420, 5, c('brique'), '#111', 0);
    s += Q(92, 552, 100, 92, c('brique'), 12, '#dddddd', 4) + F('M124 582V540C140 532 150 548 160 540V582Z', CR, '#fff', 3.4) + Q(114, 576, 56, 12, E, 5, '#111', 0) + Q(100, 598, 84, 36, CR, 8, '#fff', 3.4) + K.points(118, 616, { pas: 24, signe: (x, y, p) => K.ro(x, y, 8.5, p ? (nb ? '#111' : c('prune')) : '#fff', K.o(3)) });
    s += K.g(908, 640, L('M0 -64C-4 -110 -10 -130 -40 -128M2 -64C8 -130 20 -150 46 -138M0 -64C2 -120 -2 -170 -14 -190', 6, '#4f8b68') + [[-40, -128, 150], [46, -138, 60], [-14, -190, -20], [-20, -118, 110], [30, -148, 20]].map(([x, y, a]) => K.g(x, y, F('M0 0C-18 -12 -16 -40 0 -54C16 -40 18 -12 0 0Z', '#74b58c', '#fff', 3.4) + L('M0 -4V-42', 2.6), 1, a)).join('') + F('M-46 -68H46L36 0H-36Z', c('brique'), '#fff', 4) + Q(-52, -84, 104, 22, c('brique'), 6, '#dddddd', 4));
    // ── Le comptoir, et le programme affiché dessus. ──
    s += Q(-30, 638, 1110, 26, c('moutarde'), 0, '#fff', 5) + Q(-30, 664, 1110, 960, c('prune'), 0, '#fff', 5) + D(suite(9, i => K.p(`M${12 + i * 128} 670V1600`, 'none', K.o(5, 'opacity=".5"', c('prune2')))).join(''));
    s += K.avec(K.fx.ombre(5, 7, 4, .4), Q(56, 682, 938, 238, CR, 10, '#fff', 4)) + programme(K, PROG, 76, 690, 36).svg;
    // Le mémo : l'étoile de Scratch est notre signe ×.
    s += K.g(850, 862, K.avec(K.fx.ombre(3, 5, 3, .3), K.r(-132, -40, 264, 80, nb ? '#fff' : '#ffe27a', 4, K.o(3.4))) + K.t(-2, 1, 'veut dire', 36, { w: 700 }) + etoileFois(K, -106, 0, 44) + K.p('M94 -10l20 20M114 -10l-20 20', 'none', K.o(5)), 1, -2);
    // ── Le carnet des visites. ──
    const X = 66, Y = 940, l = 432, hr = 60, col = [84, 258], w = 158; s += K.avec(K.fx.ombre(5, 7, 4, .4), Q(X, Y, l, 60 + 6 * hr + 8, '#ffffff', 8, '#fff', 4)) + D(K.p(`M${X} ${Y + 8}q0 -8 8 -8h${l - 16}q8 0 8 8v48h${-l}z`, c('menthe'), RIEN) + K.r(X, Y, l, 60 + 6 * hr + 8, 'none', 8, K.o(4)));
    s += K.t(X + col[0] + w / 2, Y + 30, 'On tape', 38, { w: 800 }) + K.t(X + col[1] + w / 2, Y + 30, 'Il dit', 38, { w: 800 }) + K.li(X, Y + 56, X + l, Y + 56, 3.4);
    s += VISITES.map((v, i) => { const y = Y + 62 + i * hr; return K.ro(X + 44, y + hr / 2, 28, nb ? '#111' : c('prune'), RIEN) + K.t(X + 44, y + hr / 2 + 2, i + 1, 38, { w: 800, f: '#ffffff' }) + [0, 1].map(j => { const x = X + col[j]; return v[j] === null ? K.r(x + 14, y + 4, w - 28, hr - 8, '#fff', 6, K.o(4)) + K.corr(K.t(x + w / 2, y + hr / 2 + 2, cherche(v), 42, { w: 800, f: K.ROUGE })) : K.t(x + w / 2, y + hr / 2 + 2, v[j], 44, { w: 700 }); }).join('') + K.p(`M${X + col[1] - 20} ${y + hr / 2}h26m-10 -9l10 9l-10 9`, 'none', K.o(4)); }).join('');
    // ── Les casiers de bois. ──
    const cx = 520, cy = 940, cw = 155, ch = 107; s += K.avec(K.fx.ombre(5, 7, 4, .4), Q(cx, cy, 3 * cw, 4 * ch, '#c98a4b', 8, '#fff', 4)) + CASIERS.map(([n, le], i) => { const x = cx + (i % 3) * cw, y = cy + (i / 3 | 0) * ch, ok = VISITES.some(v => cherche(v) === n); return Q(x + 8, y + 8, cw - 16, ch - 16, CR, 6, '#fff', 3.6) + D(K.p(`M${x + 11} ${y + ch - 11}h${cw - 22}v-12h${-(cw - 22)}z`, '#efdfb8', RIEN)) + K.t(x + 45, y + ch / 2 + 1, n, 42, { w: 800 }) + K.ro(x + 113, y + ch / 2, 25, nb ? '#fff' : c('moutarde'), K.o(3.4)) + K.t(x + 113, y + ch / 2 + 2, le, 38, { w: 800 }) + (ok ? K.corr(K.r(x + 8, y + 8, cw - 16, ch - 16, 'none', 6, K.o(8, '', K.ROUGE))) : ''); }).join('');
    s += K.cases(1384, { x: 549, cote: 100, jeu: 56, z: 82, dessin: (x, y, k, i) => K.t(x - 27, y + k / 2 + 2, i + 1, 42, { w: 800, f: nb ? '#111' : '#fff7e2' }) + K.r(x, y, k, k, '#fff', 10, K.o(4)) });
    return s + K.pied({ z: 20, w: 600, f: nb ? '#111' : '#fff7e2' }); },
  etapes: ['Le bloc réponse + 2 est emboîté dans l’autre : on l’effectue d’abord. 1 : (4 + 2) × 3 = 18, S. 2 : (8 + 2) × 3 = 30, O.', '3 : à l’envers, on défait le × 3, puis le + 2. On fait 15 : 3 = 5 et 5 − 2 = 3, U. 4 : (1 + 2) × 3 = 9, P.', '5 : 39 : 3 = 13 et 13 − 2 = 11, I. 6 : 24 : 3 = 8 et 8 − 2 = 6, R.', 'Le droïde pousse un long SOUPIR. Au suivant !'] };
/** Le droïde du guichet, accoudé, le menton dans la main : (0, 0) est le bord du comptoir ; haut de 270. */
function droide(K, { F, R, V, Q, T, L, D }) { const nb = K.nb, c = K.c, E = K.encre, A = c('lilas'), B = c('lilas2'), M = c('moutarde');
  let s = L('M-34 -252C-40 -276 -62 -280 -72 -266', 5) + R(-74, -262, 9, c('brique'), '#dddddd', 4);
  s += F('M-128 6C-128 -52 -96 -82 -50 -86H50C96 -82 128 -52 128 6Z', B, '#fff', 5) + F('M-22 -88L0 -66L22 -88L14 -96H-14Z', c('creme'), '#fff', 4) + F('M-9 -68H9L14 -10L0 6L-14 -10Z', c('brique'), '#dddddd', 4) + Q(46, -46, 48, 34, c('creme'), 5, '#fff', 3.6) + L('M54 -36H86M54 -24H76', 4);
  // La tête : une grosse ampoule penchée, des paupières lourdes.
  s += K.g(0, -166, F('M-98 34C-112 -40 -76 -92 0 -92C76 -92 112 -40 98 34C94 66 60 78 0 78C-60 78 -94 66 -98 34Z', A, '#fff', 5) + D(K.p('M66 -66C98 -38 104 6 96 36C92 58 74 68 50 73C82 40 84 -20 66 -66Z', B, RIEN) + K.p('M-72 -34C-64 -56 -46 -70 -26 -76', 'none', K.o(8, '', '#e2d2f3'))) + Q(-112, -18, 20, 48, M, 8, '#dddddd', 4) + Q(92, -18, 20, 48, M, 8, '#dddddd', 4)
    + oeil(K, -40, -8, 30, -.2, .5, { k: .5, p: B, e: 4.6, q: .42 }) + oeil(K, 40, -8, 30, -.2, .5, { k: .5, p: B, e: 4.6, q: .42 }) + F('M-80 -46L-10 -28L-12 -16L-82 -32ZM80 -46L10 -28L12 -16L82 -32Z', E, '#111', 2)
    + F('M-46 58C-40 36 40 36 46 58L38 62C30 50 -30 50 -38 62Z', E, '#111', 3) + L('M-24 45v8M-8 42v7M8 42v7M24 45v8', 2.6, '#fff7e2', '#fff') + L('M-62 30q-6 12 2 20M62 30q6 12 -2 20', 3), 1, 5);
  // La main qui tient le menton, l'autre et son tampon.
  s += T('M-120 6C-150 -40 -130 -88 -100 -104', 26, A) + F('M-120 -112C-122 -136 -100 -148 -84 -138C-70 -132 -66 -116 -72 -104C-80 -92 -108 -88 -120 -112Z', M, '#dddddd', 4) + L('M-84 -136q-10 10 -4 22M-98 -140q-10 10 -4 22', 3);
  s += T('M112 -30C150 -30 162 -18 166 -4', 24, A) + F('M178 0V-16H226V0ZM194 -16V-34C184 -44 188 -62 202 -62C216 -62 220 -44 210 -34V-16Z', c('brique'), '#dddddd', 4) + F('M150 -2C146 -26 164 -40 182 -36C196 -34 204 -24 200 -10L190 -2Z', M, '#dddddd', 4) + L('M176 -34q-6 10 2 18', 3);
  return s; }

// PAS À PAS — un programme place un renard, puis deux boucles « ajouter à x, ajouter à y ». On remplit le tableau des positions, tour après tour, et l'on retrouve chaque point sur l'écran quadrillé : une lettre par tour.
// Les pièges portent des lettres : abscisse et ordonnée échangées (1 ; 2), la position au milieu d'un tour (après « ajouter à x » seulement), « ajouter −2 » compté dans le mauvais sens.
// Unicité : verifier() exécute le programme dessiné et relève la position à la fin de chaque tour ; aucune n'est sur un axe, aucune, retournée, ne tombe sur une bonne lettre, et chaque point a une lettre et une seule.
import { nb as dit, repere } from '../maths.mjs'; import { RIEN, ajX, ajY, aller, aplats, etoile, joue, oeil, programme, repeter, suite } from '../outils-5-19.mjs';
const PROG = [aller(1, 3), repeter(3, ajX(1), ajY(-2)), repeter(3, ajX(-3), ajY(2))];
const ECRAN = { 'N': [2, 1], 'I': [3, -1], 'V': [4, -3], 'E': [1, -1], 'A': [-2, 1], 'U': [-5, 3], 'R': [1, 2], 'S': [-1, 3], 'O': [-1, 1], 'T': [1, -2], 'L': [3, 1], 'C': [4, -1], 'M': [-2, -1], 'F': [-5, 1], 'G': [2, 3], 'B': [-4, -2] };
const TOURS = (() => { const P = joue(PROG).pas; return P.filter(p => p.k === 'ajy').map(p => [p.x, p.y]); })();
const lettre = ([x, y]) => { const L = Object.entries(ECRAN).filter(([, p]) => p[0] === x && p[1] === y); if (L.length !== 1) throw new Error(`${L.length} lettres en (${x} ; ${y})`); return L[0][0]; };
export default { nom: 'Pas à pas', reponse: 'NIVEAU', dur: 2, maths: ['ajouter à x, ajouter à y : suivre des coordonnées'], mecanisme: 'le tableau des positions', monde: 'une salle d’arcade la nuit, une borne géante et des renards qui jouent', source: '5e, chapitre 19',
  police: 'rubik', polices: ['bungee', 'overpass'], C: { encre: '#1b1140', nuit: '#2b1a63', nuit2: '#3a2480', cyan: '#4fe3e0', rose: '#ff4f9a', orange: '#ff8a34', creme: '#fff6df', ecran: '#eefcf4', jaune: '#ffd23f', corr: '#d3124f' }, NB: { nuit: '#ffffff', nuit2: '#ffffff', cyan: '#ffffff', rose: '#ffffff', orange: '#ffffff', creme: '#ffffff', ecran: '#ffffff', jaune: '#ffffff' },
  consigne: 'Exécute le programme. À la fin de chaque tour de boucle, note la position du renard, puis écris la lettre de ce point.', pouce: 'La deuxième boucle repart d’où la première s’arrête. Et −2 à y, on descend.',
  verifier: () => { const bons = new Set(TOURS.map(String)); TOURS.forEach(([x, y]) => { if (!x || !y) throw new Error('un point sur un axe'); if (bons.has(String([y, x]))) throw new Error('un point retourné tombe sur une bonne lettre'); }); if (new Set(TOURS.map(String)).size !== 6) throw new Error('deux tours au même point'); return TOURS.map(lettre).join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, n1 = K.n1, { F, R, V, Q, T, L, D } = aplats(K, { trait: 4 }), BU = 'bungee', CR = c('creme');
    // ── La salle : la nuit, un tapis d'étoiles et de zigzags. ──
    let s = K.fond(c('nuit')) + D(K.r(-30, -30, 1110, 1640, K.motif('tapis', 210, 210, `<g fill="none" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity=".5"><path d="M20 40l22 -18l18 24l22 -18" stroke="#ff4f9a"/><circle cx="150" cy="50" r="20" stroke="#4fe3e0"/><path d="M40 150l26 -34l22 40z" stroke="#ffd23f"/><path d="M140 160q14 -22 28 0t28 0" stroke="#ff8a34"/></g>`), 0, RIEN));
    // ── Le fronton de la borne. ──
    s += K.avec(nb ? '' : K.fx.lueur(9, '#ff4f9a'), F('M70 40H980L1004 160H46Z', '#40106a', '#fff', 5)) + D(K.p('M84 52H966L985 148H65Z', 'none', K.o(4, '', c('cyan'))));
    s += nb ? '' : K.decor(K.t(534, 107, 'Pas à pas', 80, { F: BU, f: c('rose') }) + K.t(529, 102, 'Pas à pas', 80, { F: BU, f: c('orange') }));
    s += K.t(524, 97, 'Pas à pas', 80, { F: BU, f: nb ? '#111' : '#fff2b8' });
    s += K.ro(144, 100, 42, nb ? '#fff' : c('jaune'), K.o(4)) + K.t(144, 102, K.n, 42, { w: 800 });
    s += K.points(858, 101, { pas: 46, signe: (x, y, p) => suite(1, () => { const u = 5.4, H = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'], C = H.flatMap((l, b) => [...l].flatMap((ch, a) => ch === 'X' ? [[a, b]] : [])), X = x - 3.5 * u, Y = y - 3 * u, d = C.map(([a, b]) => `M${n1(X + a * u)} ${n1(Y + b * u)}h${u}v${u}h${-u}z`).join(''); return K.p(d, 'none', K.o(nb ? 6 : 9)) + K.p(d, p ? (nb ? '#111' : c('rose')) : nb ? '#fff' : CR, `stroke="${p ? (nb ? '#111' : c('rose')) : nb ? '#fff' : CR}" stroke-width=".8"`); }).join('') });
    s += Q(56, 172, 938, 158, CR, 12, '#fff', 4) + K.consigne(80, 174, 896, 154, { z: 43, lh: 1.16, w: 600, v: 'center' });
    // ── Le programme, le joueur, le tableau. ──
    const y0 = 344; s += Q(56, y0, 420, 470, nb ? '#fff' : '#f3eaff', 12, '#fff', 4) + programme(K, PROG, 74, y0 + 15, 36).svg;
    s += K.g(588, 816, renard(K, { F, R, V, Q, T, L, D }));
    const X = 692, l = 302, hh = 58.6, col = [76, 113, 113]; s += Q(X, y0, l, 470, '#ffffff', 12, '#fff', 4);
    const xc = [X + 38, X + 76 + 56, X + 76 + 113 + 56]; s += D(K.p(`M${X + 2} ${y0 + 14}q0 -12 12 -12h${l - 28}q12 0 12 12v${hh * 2 - 14}h${-(l - 4)}z`, '#d9f7f1', RIEN)) + K.r(X, y0, l, 470, 'none', 12, K.o(4));
    s += K.t(xc[1], y0 + 32, 'x', 44, { w: 700, i: 1 }) + K.t(xc[2], y0 + 32, 'y', 44, { w: 700, i: 1 }) + K.p(`M${X + 76} ${y0}v470M${X + 189} ${y0}v470` + suite(7, i => `M${X} ${n1(y0 + (i + 1) * hh)}h${l}`).join(''), 'none', K.o(3)) + K.li(X, y0 + 5 * hh, X + l, y0 + 5 * hh, 7);
    s += renardeau(K, xc[0], y0 + 1.5 * hh + 2, .62) + K.t(xc[1], y0 + 1.5 * hh + 2, dit(1), 42, { w: 700 }) + K.t(xc[2], y0 + 1.5 * hh + 2, dit(3), 42, { w: 700 });
    s += TOURS.map(([x, y], i) => { const Y = y0 + (i + 2.5) * hh; return K.ro(xc[0], Y, 26, nb ? '#111' : c('nuit'), RIEN) + K.t(xc[0], Y + 2, i + 1, 38, { w: 800, f: '#ffffff' }) + K.corr(K.t(xc[1], Y + 2, dit(x), 42, { w: 700, f: K.ROUGE }) + K.t(xc[2], Y + 2, dit(y), 42, { w: 700, f: K.ROUGE })); }).join('');
    // ── L'écran : un repère de −6 à 6, de −3 à 3. ──
    const u = 67, OX = 519, OY = 1081; s += K.avec(nb ? '' : K.fx.lueur(8, '#4fe3e0'), Q(56, 828, 938, 506, nb ? '#fff' : E, 26, '#fff', 5)) + Q(68, 840, 914, 482, c('ecran'), 16, '#fff', 4);
    const G = repere(K, OX, OY, u, [-6, 6], [-3, 3], { z: 36, dit: [1, 1], F: 'rubik', q: nb ? '#aaaaaa' : '#8fd6cc', eq: 2.4, e: 4.4 }); s += G.svg.replace(/<text[^>]*>0<\/text>/, '') + K.t(OX + 20, OY + 27, '0', 36) + K.t(OX + 6 * u + 18, OY - 30, 'x', 40, { w: 700, i: 1 }) + K.t(OX + 25, OY - 2.5 * u, 'y', 40, { w: 700, i: 1 });
    s += K.corr(`<path d="M${[[1, 3], ...TOURS].map(p => G.p(...p)).join('L')}" fill="none" stroke="${K.ROUGE}" stroke-width="7" stroke-linejoin="round" stroke-dasharray="4 13" stroke-linecap="round"/>`);
    s += Object.entries(ECRAN).map(([lt, p]) => { const [x, y] = G.p(...p), ok = TOURS.some(t => t[0] === p[0] && t[1] === p[1]); return K.ro(x, y, 25, '#ffffff', K.o(4)) + K.t(x, y + 2, lt, 40, { w: 700 }) + (ok ? K.corr(K.ro(x, y, 30, 'none', K.o(8, '', K.ROUGE))) : ''); }).join('') + K.ro(...G.p(1, 3), 29, nb ? '#fff' : c('jaune'), K.o(3.4)) + renardeau(K, ...G.p(1, 3), .62);
    // ── Le pupitre : une manette, les six cases. ──
    s += F('M30 1348H1020L1056 1496H-6Z', c('nuit2'), '#fff', 5) + D(K.p('M40 1356H1010', 'none', K.o(4, '', c('rose'))));
    s += K.cases(1376, { x: 548, cote: 102, jeu: 54, z: 84, dessin: (x, y, k, i) => K.ro(x - 27, y + k / 2, 24, nb ? '#111' : c('jaune'), nb ? RIEN : K.o(3.4)) + K.t(x - 27, y + k / 2 + 2, i + 1, 36, { w: 800, f: nb ? '#ffffff' : E }) + K.r(x, y, k, k, '#fff', 16, K.o(4.4)) });
    s += K.p('M-40 1496H1090V1640H-40Z', nb ? '#fff' : '#1f1249', RIEN) + K.li(-40, 1496, 1090, 1496, 4);
    return s + K.pied({ z: 20, w: 500, f: nb ? '#111' : '#fff6df' }); },
  etapes: ['Départ (1 ; 3). À chaque tour de la première boucle, x gagne 1 et y perd 2 : (2 ; 1) N, (3 ; −1) I, (4 ; −3) V.', 'La deuxième boucle repart de (4 ; −3) : x perd 3 et y gagne 2 : (1 ; −1) E, (−2 ; 1) A, (−5 ; 3) U.', 'On lit la position à la fin du tour, quand x ET y ont changé. NIVEAU suivant !'] };
/** Une tête de renard, de face, 80 de large à l'échelle 1. */
function renardeau(K, x, y, k) { const nb = K.nb, E = K.encre, O = nb ? '#ffffff' : '#ff8a34'; return K.g(x, y, K.p('M-36 -34L-14 -20H14L36 -34L34 2C28 18 10 30 0 32C-10 30 -28 18 -34 2Z', O, K.o(5)) + K.p('M-34 2C-24 2 -10 8 0 24C10 8 24 2 34 2C28 18 10 30 0 32C-10 30 -28 18 -34 2Z', '#ffffff', K.o(3.6)) + K.ro(-14, -3, 4.6, E, RIEN) + K.ro(14, -3, 4.6, E, RIEN) + K.ro(0, 27, 5.4, E, RIEN), k); }
/** Le renard joueur, debout, casque sur les oreilles et manette aux pattes ; ses pieds en (0, 0), haut de 440, large de 200. */
function renard(K, { F, R, V, Q, T, L, D }) { const nb = K.nb, c = K.c, E = K.encre, O = c('orange'), O2 = '#e06a1a', B = '#fffaf0', P = '#5b2b1a', RO = c('rose'), CY = c('cyan');
  let s = F('M34 -70C96 -60 108 -120 84 -176C80 -196 66 -204 60 -190C70 -150 60 -116 22 -110Z', O, '#fff', 4) + F('M84 -176C80 -196 66 -204 60 -190C64 -176 66 -162 64 -150C74 -148 84 -154 88 -160Z', B, '#fff', 3.6);
  // Les jambes, le sweat.
  s += [-26, 26].map(x => F(`M${x - 18} -92h36l-3 76h-30z`, nb ? '#dddddd' : '#3a2f7a', '#dddddd', 4) + F(`M${x - 22} 0v-12q2 -14 22 -14t22 14v12z`, B, '#fff', 4) + L(`M${x - 22} -7h44`, 3)).join('');
  s += F('M-54 -84C-62 -130 -56 -190 -34 -208H34C56 -190 62 -130 54 -84Q0 -72 -54 -84Z', CY, '#fff', 4) + L('M-50 -98Q0 -86 50 -98', 3) + L('M-10 -196v26M10 -196v22', 3.4);
  s += K.p('M-8 -164L4 -164L-2 -146H12L-12 -118L-4 -138H-16Z', nb ? '#dddddd' : c('jaune'), K.o(3.4));
  // La tête.
  let h = F('M-72 -330L-66 -412L-22 -366H22L66 -412L72 -330C72 -276 36 -232 0 -224C-36 -232 -72 -276 -72 -330Z', O, '#fff', 5) + F('M-60 -392L-56 -356L-36 -368ZM60 -392L56 -356L36 -368Z', P, '#888888', 3.4) + F('M-72 -326C-50 -330 -20 -312 0 -272C20 -312 50 -330 72 -326C70 -274 36 -232 0 -224C-36 -232 -70 -274 -72 -326Z', B, '#fff', 4);
  h += oeil(K, -28, -326, 15, .3, .6, { e: 4, q: .56 }) + oeil(K, 28, -326, 15, -.3, .6, { e: 4, q: .56 }) + L('M-46 -350q14 -10 30 -2M46 -350q-14 -10 -30 -2', 5) + F('M-11 -276H11Q8 -262 0 -260Q-8 -262 -11 -276Z', E, '#111', 3) + L('M0 -260v8M-14 -246q14 10 28 0', 3.6) + F('M4 -243q12 0 10 12q-8 4 -11 -11z', RO, '#ddd', 3);
  // Le casque.
  h += L('M-74 -322C-90 -420 90 -420 74 -322', 14) + D(L('M-74 -322C-90 -420 90 -420 74 -322', 6, RO)) + Q(-94, -346, 26, 50, RO, 10, '#dddddd', 4) + Q(68, -346, 26, 50, RO, 10, '#dddddd', 4);
  s += K.g(0, 24, h);
  // La manette et les pattes.
  s += T('M-48 -182C-76 -160 -72 -132 -46 -122', 20, CY) + T('M48 -182C76 -160 72 -132 46 -122', 20, CY) + F('M-48 -138H48C66 -138 70 -92 56 -86C44 -82 38 -100 28 -102H-28C-38 -100 -44 -82 -56 -86C-70 -92 -66 -138 -48 -138Z', nb ? '#e8e8e8' : '#f7f2ff', '#e8e8e8', 4) + L('M-34 -128v16M-42 -120h16', 6) + R(30, -126, 5, RO, '#111', 2) + R(40, -116, 5, c('jaune'), '#111', 2) + R(-54, -110, 14, O, '#fff', 4) + R(54, -110, 14, O, '#fff', 4);
  return s; }

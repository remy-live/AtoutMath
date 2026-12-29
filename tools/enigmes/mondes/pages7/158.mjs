// LA GRÈVE DES GIROUETTES — cinq clochers de Bourgogne à recouvrir. On connaît le volume de chaque toit et une mesure ; on remonte à celle qui manque : aire de la base × hauteur = 3 × volume.
// Les pièges : oublier de multiplier le volume par 3 (3, 12, 2 : trois lettres de la banderole) ; s'arrêter à l'aire de la base quand on demande le côté (25 au lieu de 5) ; oublier de mettre le côté ou le rayon au carré (24). Toutes les suites formées avec ces erreurs ont été passées au dictionnaire : aucun mot ; « sans le 3 » partout donne UIGPF.
// Unicité : verifier() relit ce qui est écrit sur chaque clocher, essaie toutes les valeurs entières de 1 à 60 pour la mesure qui manque : une seule redonne le volume. Les cinq toits sont dessinés à la même échelle, à leurs vraies mesures.
import { M, RIEN, casesA, cav, cerne, cone, crayon, pi, exige, n1, pastille, pyramide, rond, seul, signes, solide, suite, titre } from '../outils-7-16.mjs';
/** V : le volume (en π pour le cône) ; B : l'aire de la base ; c : le côté du carré ; r : le rayon ; h : la hauteur. null : la mesure à trouver. y : le haut du mur. */
const TOITS = [{ V: 36, B: 12, h: null, y: 612 }, { V: 60, B: null, h: 5, y: 520 }, { V: 32, c: 4, h: null, y: 664 }, { V: 50, c: null, h: 6, y: 560 }, { V: 24, r: 3, h: null, y: 640 }];
const BANDE = [[2, 'G'], [3, 'U'], [5, 'S'], [6, 'R'], [8, 'E'], [9, 'M'], [12, 'I'], [24, 'F'], [25, 'P'], [36, 'O']], U = 19;
const inconnue = (t) => seul(Object.keys(t), k => t[k] === null, 'inconnue'), base3 = (t) => t.B ?? (t.c ?? t.r) ** 2;
const manque = (t) => { const k = inconnue(t); return seul(suite(60, i => i + 1), v => { const q = { ...t, [k]: v }; return base3(q) * q.h === 3 * q.V; }, 'mesure'); }, plein = (t) => ({ ...t, [inconnue(t)]: manque(t) });
export default { nom: 'La grève des girouettes', reponse: 'MORSE', dur: 2, maths: ['du volume à la hauteur, à l’aire de la base, au côté ou au rayon'], mecanisme: 'remonter du volume à la mesure', monde: 'un village de Bourgogne aux toits de tuiles vernissées, et cinq coqs de girouette en grève', source: '4e, chapitre 16',
  police: 'barlow-condensed', polices: ['londrina-solid'], C: { encre: '#2b2033', ciel: '#bfe2ea', pierre: '#f7e8c9', pierre2: '#e5cd9d', ocre: '#eaae33', vert: '#4d9163', brique: '#c24a35', creme: '#fffaf0', or: '#f7c23c', pave: '#d8c7b4', pave2: '#c2ae98', corr: '#c00f45' },
  NB: { ciel: '#ffffff', pierre: '#ffffff', pierre2: '#eeeeee', ocre: '#ffffff', vert: '#ffffff', brique: '#ffffff', creme: '#ffffff', or: '#ffffff', pave: '#ffffff', pave2: '#dddddd' },
  consigne: 'V est le volume du toit. Les toits 3 et 4 ont une base carrée. Retrouve la mesure qui manque, cherche-la sur la banderole et écris sa lettre.', pouce: 'Trois fois le volume, c’est l’aire de la base fois… quoi ?',
  verifier: () => TOITS.map(t => { exige([5, 6, 8, 9, 36].includes(manque(t)), 'une valeur prévue'); return seul(BANDE, b => b[0] === manque(t), 'nombre')[1]; }).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { A, F, Fr, Fv, Fq, D, C, T } = crayon(K, 4), X = suite(5, i => 146 + i * 182);
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#a9d8e4'], [.45, '#e9f3ea'], [1, '#e9f3ea']], 90));
    s += A('M-40 640C120 560 260 600 420 570S760 540 1090 620V900H-40Z', nb ? '#ffffff' : '#b9d6a0') + C(K.p('M-40 700C200 650 500 690 1090 660V900H-40Z', '#a3c88b', RIEN));
    s += titre(K, 66, 92, 'La grève des girouettes', 88, { F: 'londrina-solid', w: 900, a: 'start', f: c('brique'), bord: c('creme'), be: 14 });
    s += Fr(934, 92, 46, c('or')) + K.t(934, 95, K.n, 50, { w: 700 }) + signes(K, 888, 172, 46, (p) => F('M0 -20L17 16H-17Z', p ? c('brique') : c('creme'), p ? '#111111' : '#ffffff', 3.4));
    s += K.consigne(66, 144, 790, 166, { z: 45, w: 600, lh: 1.14 });
    // ── Les tuiles vernissées : un motif en losanges, sur les faces des toits. ──
    const tuile = (nom, a, b, d) => nb ? '#ffffff' : K.motif(nom, 40, 48, `<rect width="40" height="48" fill="${a}"/><path d="M20 0L40 24L20 48L0 24Z" fill="${b}"/><path d="M20 12L30 24L20 36L10 24Z" fill="${d}"/>`), O = c('ocre'), Ve = c('vert'), Br = c('brique'), MO = [tuile('ta', O, Ve, O), tuile('tb', Br, O, Br), tuile('tc', Ve, O, Br), tuile('td', O, Br, O), tuile('te', Br, Ve, O)];
    s += TOITS.map((t0, i) => { const t = plein(t0), k = inconnue(t0), x = X[i], y = t.y, h = t.h * U; let g = Fq(x - 87, y, 174, 846 - y, c('pierre'), 0) + C(suite(5, j => K.p(`M${x - 78 + (j * 53) % 100} ${y + 128 + j * 34}h30v14h-30Z`, c('pierre2'), RIEN)).filter((_, j) => y + 150 + j * 34 < 840).join('')), X0, som, bas;
      if (t.r) { const q = cone(K, [x - 16, y - 12], t.r * U, 14, h, { f: MO[i], e: 4, ec: 3, tirets: '2 8' }); g += q.svg + K.p(`M${x - 16} ${y - 12}h${t.r * U - 4}m-9 -6l9 6l-9 6`, 'none', K.o(3.6, '', nb ? E : '#fffaf0')); g += K.p(`M${x - 16} ${y - 12}h${t.r * U - 4}m-9 -6l9 6l-9 6`, 'none', K.o(3.6)) + K.ro(x - 16, y - 12, 5, E, RIEN); som = q.S; bas = y - 12; X0 = x - 16 + t.r * U + 12; }
      else { const a = t.B ? Math.sqrt(t.B) : t.c, P = cav(x - [30, 14, 25, 16][i] - a * U / 2 - a * .15 * U, y - 4, U, { k: .35, a: 30 }), S = pyramide([[0, 0], [a, 0], [a, a], [0, a]], t.h); g += solide(K, S, P, { f: () => MO[i], e: 4, ec: 3, tirets: '2 8' }) + (nb ? '' : K.p(`M${M(P([a, 0, 0]))}L${M(P([a, 0, a]))}L${M(P([a / 2, t.h, a / 2]))}Z`, E, `${RIEN} opacity=".22"`)); g += [[[0, 0, 0], [a, 0, 0]], [[a, 0, 0], [a, 0, a]], [[0, 0, 0], [a / 2, t.h, a / 2]], [[a, 0, 0], [a / 2, t.h, a / 2]], [[a, 0, a], [a / 2, t.h, a / 2]]].map(([p, q]) => K.p(`M${M(P(p))}L${M(P(q))}`, 'none', K.o(4))).join(''); som = P([a / 2, t.h, a / 2]); bas = P([a / 2, 0, a / 2])[1]; X0 = P([a, 0, a])[0] + 12; }
      // La tige vide de la girouette, la cote de la hauteur.
      g = D(`M${n1(som[0])} ${n1(som[1])}v-34M${n1(som[0] - 24)} ${n1(som[1] - 26)}h46m-10 -8l10 8l-10 8m-36 -8l-9 -8m9 8l-9 8`, 4) + g + K.p(`M${n1(X0)} ${n1(som[1])}V${n1(bas)}M${n1(X0 - 6)} ${n1(som[1] + 10)}L${n1(X0)} ${n1(som[1])}L${n1(X0 + 6)} ${n1(som[1] + 10)}M${n1(X0 - 6)} ${n1(bas - 10)}L${n1(X0)} ${n1(bas)}L${n1(X0 + 6)} ${n1(bas - 10)}`, 'none', K.o(4)) + K.p(`M${n1(som[0] + 10)} ${n1(som[1])}H${n1(X0 - 10)}`, 'none', K.o(2.4, 'stroke-dasharray="2 8"'));
      const ym = som[1] + (bas - som[1]) * (i ? .5 : .42), txt = (X1, Y1, v, o = {}) => K.t(X1, Y1, v, 37, { w: 600, ...o });
      g += k === 'h' ? trou(X0 + 29, ym, t.h) : txt(X0 + 10, ym + 1, t.h + ' m', { a: 'start' });
      // Le mur : le volume, puis ce qu'on sait de la base.
      g += t.r ? txt(x + 3, y + 42, 'V = ' + t.V, { a: 'end' }) + pi(K, x + 19, y + 43, 34) + txt(x + 38, y + 42, 'm³', { a: 'start' }) : txt(x, y + 42, `V = ${t.V} m³`);
      const mot = t.r ? 'rayon' : t.B ? 'base' : 'côté', un = t.B ? 'm²' : 'm', v = t.B ?? t.c ?? t.r; g += k === 'h' ? txt(x, y + 92, `${mot} ${v} ${un}`) : txt(x - 13, y + 98, mot, { a: 'end' }) + trou(x + 14, y + 97, v) + txt(x + 41, y + 98, un, { a: 'start' });
      return g + clocher(x, 816, i + 1); }).join('');
    // ── La place : les coqs, leurs pancartes, la banderole. ──
    s += F('M-40 846H1090V1640H-40Z', c('pave')) + C(suite(9, j => suite(13, i => K.p(`M${-30 + i * 90 + (j % 2) * 45} ${880 + j * 84}h62`, 'none', K.o(4, '', c('pave2')))).join('')).join(''));
    s += [112, 304, 496, 752, 944].map((x, i) => K.g(x, 1258, coq(i), i > 2 ? 1 : 1, 0, i > 2 ? -1 : 1)).join('');
    s += D('M626 1080V900', 9, '#8a5a44') + F('M486 866L764 860L768 922L490 926Z', c('creme'), '#ffffff', 4.4) + K.t(627, 895, 'On a le vertige !', 44, { w: 700, i: true });
    const bw = 180, BX = 75, BY = 1056; s += F(`M${BX - 22} ${BY - 10}Q525 ${BY + 14} ${BX + 922} ${BY - 10}L${BX + 916} ${BY + 188}Q525 ${BY + 208} ${BX - 16} ${BY + 188}Z`, c('creme'), '#ffffff', 5) + BANDE.map(([v, l], i) => { const x = BX + (i % 5) * bw + 90, y = BY + 48 + Math.floor(i / 5) * 92, bon = TOITS.some(t => manque(t) === v); return K.t(x - 34, y + 2, v, 58, { w: 600 }) + pastille(K, x + 32, y, l, 32, { f: c('or'), z: 50, e: 4 }) + (bon ? cerne(K, rond(x + 32, y, 35), 6) : ''); }).join('') + D(`M${BX + 20} ${BY + 98}Q525 ${BY + 104} ${BX + 880} ${BY + 98}`, 2.6, c('pave2'), '#999999');
    // ── Les cases. ──
    const xs = suite(5, i => 86 + i * 181); s += xs.map((x, i) => clocher(x + 22, 1402, i + 1)).join('') + casesA(K, xs.map(x => [x + 60, 1346]), { cote: 112, rx: 4, z: 90, e: 5 });
    return s + K.pied({ w: 600, z: 20 });
    function clocher(x, y, n) { return Fr(x, y, 26, E, '#ffffff', 3.6) + K.t(x, y + 2, n, 42, { w: 700, f: nb ? '#111111' : '#fffaf0' }); }
    /** La mesure qui manque : une petite case à points d'interrogation ; le corrigé y écrit la valeur. */
    function trou(x, y, v) { return K.r(x - 21, y - 25, 42, 50, '#ffffff', 6, K.o(3.6)) + (K.sol ? K.corr(K.t(x, y + 2, v, 40, { w: 700, f: K.ROUGE })) : K.t(x, y + 2, '?', 40, { w: 700 })); }
    /** Un coq de girouette, tout en tôle dorée, de profil ; (0, 0) : sous ses pattes. */
    function coq(i) { const O2 = c('or'); let g = D('M-10 -30L-14 0H-30M-14 0H4M20 -30L18 0H2M18 0H36', 6);
      g += F('M-46 -150C-84 -196 -92 -262 -56 -296C-60 -262 -46 -250 -34 -240C-50 -276 -34 -306 -8 -318C-22 -280 -8 -240 0 -200Z', O2) + D('M-56 -270Q-58 -210 -30 -172M-26 -290Q-36 -230 -12 -190', 3.4);
      g += F('M-58 -120C-56 -170 -10 -176 14 -190C26 -214 22 -240 32 -262C44 -284 76 -286 88 -264L110 -252L88 -240C90 -190 88 -130 60 -84C36 -44 -20 -40 -42 -66C-54 -80 -60 -96 -58 -120Z', O2);
      g += F('M34 -266C26 -286 38 -298 46 -286C46 -308 62 -310 64 -290C72 -308 88 -300 82 -282C94 -284 96 -270 88 -264C76 -284 48 -284 34 -266Z', c('brique'), '#cccccc') + F('M84 -240C96 -232 96 -212 86 -204C76 -212 74 -228 78 -240Z', c('brique'), '#cccccc') + K.ro(68, -258, 6, E, RIEN) + D(i % 2 ? 'M56 -270L76 -264' : 'M56 -266L76 -270', 4);
      return g; } },
  etapes: ['Aire de la base × hauteur = 3 × V. Toit 1 : 3 × 36 = 108, puis 108 : 12 = 9 m, M. Toit 2 : 3 × 60 = 180, puis 180 : 5 = 36 m², O.', 'Toit 3 : 3 × 32 = 96, la base fait 4 × 4 = 16 m², puis 96 : 16 = 6 m, R. Toit 4 : 3 × 50 = 150, puis 150 : 6 = 25 m² ; le côté du carré est 5 m, S.', 'Toit 5 : 3 × 24π = 72π, la base fait 9π m², donc 8 m, E. Le mot est MORSE.'] };

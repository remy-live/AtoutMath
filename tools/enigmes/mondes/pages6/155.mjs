// TAILLÉ AU COMPAS — un jardin à la française vu du ciel. L'allée [BC] fait dix pas ; chaque triangle BCT se construit au compas, l'ouverture prise sur l'allée (la feuille est réduite et photocopiée : jamais de centimètres). T tombe sur un buisson.
// (B, C et T ne sont sur aucun buisson : une base [AB] se confondait avec le buisson « A ». Le triangle 1 est donné : trois constructions, pas quatre, pour tenir en cinq minutes. Et le mot n'a rien à voir avec un jardin : le décor le soufflait.)
// Les pièges : le jardin est symétrique. Qui échange BT et CT tombe sur le buisson d'en face, qui porte une autre lettre.
// Unicité : verifier() construit chaque troisième sommet depuis les pas DESSINÉS : un buisson à moins de 1 unité, tous les autres à plus de 95 (un petit centimètre sur la carte).
import { M, RIEN, alea, arc, auCompas, boules, crayon, dist, doux, ecart, etoile, signes } from '../outils-6-16.mjs';
const c0 = 72, A0 = [165, 1094], B0 = [885, 1094], N = 10;
// [BT, CT] en pas, puis la lettre du buisson ; les six derniers sont des leurres (les trois premiers d'entre eux, les reflets des bons).
const TRIS = [[10, 10], [7, 8], [7, 5], [10, 7]], PLANTES = [[10, 10, 'J'], [7, 8, 'U'], [7, 5, 'D'], [10, 7, 'O'], [8, 7, 'E'], [5, 7, 'I'], [7, 10, 'A'], [5, 10, 'N'], [10, 5, 'S'], [6.6, 6.6, 'L']];
const ou = ([r, s]) => auCompas(A0, B0, r * c0, s * c0), BUIS = PLANTES.map(([r, s, l]) => [l, ...ou([r, s])]);
const tombe = (t) => { const C = ou(t), L = BUIS.map(b => [b[0], dist(C, [b[1], b[2]])]).sort((a, b) => a[1] - b[1]); if (L[0][1] > 1 || L[1][1] < 95) throw new Error(`triangle ${t} : ${L.slice(0, 2).join(' ; ')}`); return L[0][0]; };
export default { nom: 'Taillé au compas', reponse: 'JUDO', dur: 2, maths: ['construire un triangle au compas, trois côtés connus'], mecanisme: 'croiser deux arcs sur un buisson', monde: 'un jardin à la française vu du ciel, et son jardinier, un héron', source: '6e, chapitre 16',
  police: 'dm-sans', polices: ['yeseva-one'], C: { encre: '#17352a', haie: '#2f6b46', haie2: '#27593a', buis: '#7fb35f', clair: '#a9cf83', gravier: '#f8efd8', rose: '#ef7f63', bleu: '#9db8c9', creme: '#fffbef', corr: '#d3143f' }, NB: { haie: '#ffffff', haie2: '#cccccc', buis: '#ffffff', clair: '#ffffff', gravier: '#ffffff', rose: '#ffffff', bleu: '#ffffff', creme: '#ffffff' },
  consigne: 'Le triangle 1 est fait. Construis les autres au compas, sur [BC] : compte les pas sur l’allée. Écris la lettre où tombe T.', pouce: 'Du centre B, un arc de rayon BT. Du centre C, un arc de rayon CT. Où se croisent-ils ?',
  verifier: () => { if (Math.abs(dist(A0, B0) - N * c0) > .01) throw new Error('l’allée ne fait pas dix pas'); for (const [r, s] of TRIS.slice(1)) if (tombe([s, r]) === tombe([r, s])) throw new Error('le piège manque'); const J = ou(TRIS[0]); for (const [l, x, y] of BUIS.slice(1)) for (const S of [A0, B0]) if (ecart([x, y], S, J) < 60) throw new Error('les pointillés frôlent ' + l); return TRIS.map(tombe).join(''); },
  marque: (K, i) => K.ro(0, 0, 25, K.nb ? '#fff' : '#ef7f63', K.o(4)) + K.t(0, 2, i + 1, 36, { w: 800 }),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, n1 = K.n1, G = 'yeseva-one', { A, F, Fr, Fv, Fq, T, D, O, C } = crayon(K, 4), q = alea(155);
    // Le gravier ratissé.
    let s = K.fond(c('gravier')) + C(K.p(K.suite(30, i => `M-40 ${400 + i * 26}q50 -9 100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0`).join(''), 'none', K.o(3, 'opacity=".6"', '#ecdcb4')));
    // La grande haie taillée au cordeau, en haut : le titre s'y découpe.
    s += A(`M-40 -40H1090V404${K.suite(20, i => `Q${1062 - i * 56} 422 ${1034 - i * 56} 404`).join('')}V-40Z`, c('haie')) + C(K.suite(230, () => { const x = q(-30, 1080), y = q(-30, 400), a = q(0, 360); return K.g(x, y, K.p('M0 -7C5 -3 5 3 0 7C-5 3 -5 -3 0 -7Z', '#3f8256', RIEN), q(.8, 1.4), a); }).join(''));
    s += K.t(66, 102, 'Taillé au compas', 75, { F: G, a: 'start', f: nb ? '#111' : c('creme') });
    s += F('M66 152H668Q690 152 690 174V366Q690 388 668 388H66Q88 366 88 344V196Q88 174 66 152Z', c('creme'), '#ffffff', 4.4) + K.consigne(106, 151, 566, 238, { z: 42, w: 600, lh: 1.09, v: 'center', ls: -.8 });
    // ── Le parterre : deux ifs et deux massifs dans les coins, l'allée graduée, les buissons. ──
    s += [-1, 1].map(d => K.g(525 + d * 378, 500, massif(), 1, 0, d)).join('') + [-1, 1].map(d => K.g(525 + d * 398, 760, F(boules([[0, -62, 30], [0, -10, 38], [0, 52, 48]]), c('buis')) + F(etoile(0, 52, 40, 9, .82) + etoile(0, -10, 31, 9, .82) + etoile(0, -62, 23, 9, .82), c('clair'), '#ffffff', 3), .84)).join('');
    const C1 = ou(TRIS[0]), R1 = nb ? '#777' : '#ef7f63', cotes = (P, o) => K.p(`M${M(A0)}L${M(P)}L${M(B0)}`, 'none', o), arcs = (P, o, g = 7) => K.p(arc(A0, P, g) + arc(B0, P, g), 'none', o);
    // Le triangle 1, déjà construit : deux petits arcs, trois côtés. Les feuillages passent entre les côtés et les arcs, les lettres par-dessus tout.
    s += cotes(C1, K.o(5, 'stroke-dasharray="3 12"', R1)) + K.corr(TRIS.slice(1).map(t => cotes(ou(t), K.o(4, '', K.ROUGE))).join(''));
    s += BUIS.map(([, x, y], i) => feuillage(x, y, i)).join('') + arcs(C1, K.o(5, '', R1)) + K.corr(TRIS.slice(1).map(t => arcs(ou(t), K.o(6, '', K.ROUGE), 7.5)).join(''));
    s += BUIS.map(([l, x, y]) => K.ro(x, y, 28, '#ffffff', K.o(4)) + K.t(x, y + 2, l, 44, { w: 800 })).join('') + K.corr(BUIS.slice(1, 4).map(([, x, y]) => K.ro(x, y, 33, 'none', K.o(7, '', K.ROUGE))).join(''));
    // L'allée : un trait franc, un petit trait à chaque pas.
    s += F(`M${A0[0]} ${A0[1] + 4}H${B0[0]}V${A0[1] + 30}H${A0[0]}Z`, '#ecd9a8', '#ffffff', 3) + K.p(`M${A0[0]} ${A0[1]}H${B0[0]}`, 'none', K.o(6)) + K.p(K.suite(N + 1, i => `M${A0[0] + i * c0} ${A0[1] - (i % N ? 13 : 20)}V${A0[1] + (i % N ? 13 : 20)}`).join(''), 'none', K.o(5)) + K.t(A0[0] - 40, A0[1] - 4, 'B', 48, { w: 800 }) + K.t(B0[0] + 40, B0[1] - 4, 'C', 48, { w: 800 }) + K.ro(...A0, 5, E, RIEN) + K.ro(...B0, 5, E, RIEN);
    s += K.t(525, 1147, '10 pas', 36, { w: 800 });
    // ── Les quatre commandes du jardinier, chacune au-dessus de sa case. ──
    s += A('M-40 1172H1090V1640H-40Z', c('haie')) + C(K.p('M-40 1172H1090', 'none', K.o(4)) + K.suite(160, () => K.g(q(-30, 1080), q(1184, 1490), K.p('M0 -7C5 -3 5 3 0 7C-5 3 -5 -3 0 -7Z', '#3f8256', RIEN), q(.8, 1.4), q(0, 360))).join('') + K.p('M-40 1492H1090V1640H-40Z', c('haie2'), RIEN));
    s += TRIS.map(([r, t], i) => { const x = 525 + (i - 1.5) * 232; return F(doux([[x - 96, 1188], [x + 96, 1188], [x + 96, 1292], [x - 96, 1292]], 12), c('creme'), '#ffffff', 4) + K.t(x, 1218, `BT = ${r}`, 40, { w: 700 }) + K.t(x, 1262, `CT = ${t}`, 40, { w: 700 }); }).join('');
    s += K.g(858, 408, heron(), .94) + signes(K, 922, 158, 31, (p) => F('M-12 10C-12 -8 -6 -20 0 -28C6 -20 12 -8 12 10Z', p ? c('clair') : c('creme'), p ? '#111111' : '#ffffff', 3) + F('M-10 10H10L7 24H-7Z', p ? c('rose') : c('creme'), p ? '#111111' : '#ffffff', 3));
    return s + K.cases(1356, { cote: 114, jeu: 118, marque: 34, z: 82, dessin: (x, y, k, i) => K.r(x, y, k, k, '#fff', 14, K.o(5)) + (i ? '' : K.corr('oui') || K.t(x + k / 2, y + k / 2 + 1, 'J', 82, { w: 700, f: nb ? '#777' : '#ef7f63' })) }) + K.pied({ z: 19, w: 600, f: nb ? '#111' : c('creme') });
    function feuillage(x, y, i) { return F(etoile(x, y, 47, 11, .86, i * 13), c('buis'), '#ffffff', 4) + C(K.p(etoile(x, y, 37, 11, .84, i * 13 + 16), '#a9cf83', RIEN)); }
    /** Un coin de broderie de buis : deux volutes et trois roses. */
    function massif() { return T('M-52 70C-70 -10 -30 -66 30 -62C62 -58 62 -14 30 -12C10 -12 6 -34 22 -38', 15, c('buis'), '#ffffff', 3.4) + T('M-30 82C6 78 28 60 40 24', 12, c('clair'), '#ffffff', 3.4) + [[-8, 30], [-26, 2], [2, -4]].map(p => K.p(etoile(...p, 14, 6, .66), c('rose'), K.o(3)) + K.ro(...p, 4, c('creme'), RIEN)).join(''); }
    /** Le héron jardinier : chapeau de paille, tablier, une cisaille. */
    function heron() { const B = '#9db8c9', B2 = '#6d8ea4'; let g = '';
      g += K.p('M-2 -96V-6M34 -98V-6M-2 -6l-20 8M-2 -6l18 8M34 -6l-18 8M34 -6l20 8', 'none', K.o(7, '', nb ? '#111' : '#e9a13b'));
      g += F('M-56 -170C-60 -110 -14 -84 34 -88C86 -92 116 -130 128 -168C92 -160 80 -206 34 -214C-14 -220 -52 -206 -56 -170Z', B, '#ffffff', 5) + O('M20 -120C60 -112 96 -130 122 -164C94 -160 84 -190 52 -204C62 -170 52 -138 20 -120Z', B2);
      g += T('M-24 -186C-52 -222 -2 -248 -12 -288C-16 -304 -20 -310 -18 -322', 26, B, '#ffffff', 5) + F('M-46 -330C-44 -356 -8 -362 8 -340C16 -322 0 -302 -22 -304C-38 -306 -46 -316 -46 -330Z', '#fffbef', '#ffffff', 5) + F('M-42 -338L-142 -318L-40 -312Z', '#f3b23e', '#ffffff', 4.4) + K.p('M-136 -318L-42 -325', 'none', K.o(3)) + K.p('M-4 -322Q24 -318 46 -300', 'none', K.o(6)) + K.ro(-22, -333, 6, E, RIEN) + K.ro(-24, -335, 2, '#fff', RIEN);
      g += F('M-66 -346C-40 -336 14 -338 40 -350C22 -362 -46 -360 -66 -346Z', '#f7d77c', '#ffffff', 4) + F('M-40 -350C-38 -384 8 -386 14 -354Q-12 -346 -40 -350Z', '#f7d77c', '#ffffff', 4) + K.p('M-40 -354Q-12 -350 14 -358', 'none', K.o(7, '', nb ? '#555' : c('rose')));
      g += F('M-46 -176C-38 -196 -8 -200 6 -186C12 -150 6 -116 -4 -98C-34 -106 -52 -138 -46 -176Z', c('rose'), '#ffffff', 4) + F('M-34 -146H-4V-124H-34Z', c('creme'), '#ffffff', 3);
      g += F('M44 -168C20 -148 -34 -146 -66 -168C-60 -184 -40 -182 -30 -178C-4 -170 20 -184 40 -194Z', B2, '#ffffff', 4.6) + K.g(-74, -178, K.p('M0 0L-46 -34M0 -4L-52 -8', 'none', K.o(12)) + K.p('M0 0L-46 -34M0 -4L-52 -8', 'none', K.o(6, '', nb ? '#fff' : '#d8e2e6')) + Fr(0, -2, 7, '#f3b23e', '#ffffff', 3.4) + T('M2 0L26 8M2 -4L26 -14', 9, c('rose'), '#ffffff', 3));
      g += K.ro(-108, -40, 40, nb ? '#fff' : c('creme'), K.o(4.4)) + K.t(-108, -37, K.n, 42, { F: G });
      return g; } },
  etapes: ['Pour T, deux arcs : l’un de centre B, l’autre de centre C. L’ouverture du compas se prend sur l’allée, en comptant les pas.', 'Triangle 2 : 7 pas depuis B, 8 depuis C, buisson U. Triangle 3 : 7 pas et 5 pas, buisson D. Triangle 4 : 10 pas et 7 pas, buisson O.', 'Si tu échanges B et C, tu tombes sur le buisson d’en face. Le sécateur rangé, le héron file à son cours de JUDO.'] };

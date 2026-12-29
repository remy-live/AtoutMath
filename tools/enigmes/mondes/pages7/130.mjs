// LA TABLETTE DE PLIMPTON — à la manière de la vraie (qui ne porte qu'un côté et la diagonale), huit rectangles gravés dans l'argile, un par ligne : côté, côté, diagonale. Cinq nombres effacés, à retrouver avec la table des carrés (une addition ou une soustraction) ; et une ligne complète ratée par le copiste.
// Les pièges : additionner quand c'est un côté qui manque, soustraire les longueurs sans les carrés (29 − 20 = 9, qui est dans la table) ; la ligne ratée ne l'est que d'une unité : 16² + 23² = 785, mais 28² = 784.
// Unicité : verifier() complète les lignes DESSINÉES, teste les trois lignes complètes et exige une seule fausse. Toutes les suites d'erreurs plausibles (différence ou somme des longueurs, autre nombre de la ligne, autre ligne accusée) ont été passées au dictionnaire : aucun autre mot.
import { RIEN, alea, boucle, caillou, carres, cerne, crayon, doux, exige, n1, ombre, oval, pastille, rect, signes, suite, titre } from '../outils-7-13.mjs';
const LIGNES = [[8, 15, 0], [20, 0, 29], [15, 20, 25], [0, 35, 37], [9, 40, 0], [16, 23, 28], [21, 28, 35], [7, 0, 25]];
const NB = [7, 8, 9, 12, 15, 16, 17, 18, 20, 21, 23, 24, 25, 28, 29, 35, 37, 40, 41, 49], LT = 'ICRSETCGBOVSVODLANMF', lettre = (n) => { exige(NB.includes(n), n + ' est dans la table'); return LT[NB.indexOf(n)]; };
/** Le nombre d'une ligne qui donne sa lettre : l'effacé, la diagonale de la ligne ratée, ou rien. */
const effet = ([a, b, d]) => { const v = [a, b, d].filter(x => !x).length; exige(v < 2, 'un trou au plus'); if (!v) return a * a + b * b === d * d ? null : d; const n = Math.round(Math.sqrt(d ? d * d - (a || b) ** 2 : a * a + b * b)); exige(n * n === (d ? d * d - (a || b) ** 2 : a * a + b * b), 'un nombre entier'); return n; };
export default { nom: 'La tablette de Plimpton', reponse: 'COSMOS', dur: 3, maths: ['Pythagore et sa contraposée : compléter et contrôler des triplets d’entiers'], mecanisme: 'des trous à combler, une ligne à démasquer', monde: 'une réserve de tablettes d’argile, et un porc-épic copiste qui écrit avec ses propres piquants', source: '4e, chapitre 13',
  police: 'barlow-condensed', polices: ['almendra', 'metamorphous'], C: { encre: '#33191c', fond: '#7b2f3b', fond2: '#8d3b47', bois: '#4a2028', argile: '#ecb985', argile2: '#d99a62', argile3: '#f6d3a6', creme: '#fff6e4', or: '#ffcf5c', poil: '#a8785a', peau: '#f0c8a0', piquant: '#fff1d6', corr: '#c40f3c' },
  NB: { fond: '#ffffff', fond2: '#ffffff', bois: '#ffffff', argile: '#ffffff', argile2: '#cccccc', argile3: '#ffffff', creme: '#ffffff', or: '#ffffff', poil: '#bbbbbb', peau: '#ffffff', piquant: '#ffffff' },
  consigne: 'Il y a 3 800 ans, on gravait des triplets sur l’argile. Sur cette tablette : deux côtés d’un rectangle et sa diagonale. Retrouve les nombres effacés. Parmi les trois lignes sans trou, une est fausse : garde sa diagonale. Écris les lettres de ces six nombres.',
  pouce: 'La diagonale manque ? Ajoute les carrés. Un côté manque ? Soustrais-les.',
  verifier: () => { exige(LIGNES.filter(l => !l.includes(0) && effet(l)).length === 1, 'une seule ligne ratée'); return LIGNES.map(effet).filter(Boolean).map(lettre).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, AL = 'almendra', cr = crayon(K, 4.6), { A, F, Fr, Fv, Fq, C, D, T, oeil } = cr, CL = nb ? '#111' : c('creme');
    let s = K.fond(c('fond')) + C(K.ro(840, 560, 330, c('fond2'), RIEN));
    // ── L'étagère du haut, ses tablettes en vrac. ──
    s += etagere();
    s += titre(K, 70, 186, 'La tablette de Plimpton', 73, { F: AL, w: 700, a: 'start', f: c('or'), bord: E, be: 12, ombre: E, dx: 4, dy: 6 });
    s += Fr(926, 188, 54, c('argile3'), '#ffffff', 5) + K.t(926, 191, K.n, 56, { w: 800 }) + K.g(0, 0, signes(K, 778, 462, 58, (p) => Fq(-22, -16, 44, 32, p ? c('or') : nb ? '#ffffff' : c('fond'), 8, p ? '#555555' : '#ffffff', 4) + coin(0, 0, .85, p && nb ? '#ffffff' : E, -90)));
    s += K.consigne(66, 250, 918, 166, { z: 33, w: 600, lh: 1.17, f: CL });
    // ── La grande tablette. ──
    const X0 = 60, Y0 = 432, W1 = 560, H1 = 500, X = [196, 346, 510], y = (i) => Y0 + 104 + i * 51;
    s += tablette(X0, Y0, W1, H1, 3) + entete(X, Y0 + 44) + D(`M${X0 + 24} ${Y0 + 76}H${X0 + W1 - 24}`, 4);
    s += LIGNES.map((l, i) => { const v = effet(l), faux = v && !l.includes(0); return K.t(X0 + 44, y(i) + 1, i + 1, 30, { w: 600, f: nb ? '#777777' : '#8a4f30' }) + (i ? D(`M${X0 + 76} ${y(i) - 26}H${X0 + W1 - 26}`, 2.4, nb ? '#bbbbbb' : c('argile2'), '#bbbbbb') : '') + l.map((n, j) => n ? K.t(X[j], y(i) + 2, n, 42, { w: 700 }) + (faux && j === 2 ? cerne(K, oval(X[j], y(i), 34, 24), 6) : '') : trou(X[j], y(i), i) + K.corr(K.t(X[j], y(i) + 2, v, 42, { w: 800, f: K.ROUGE }))).join('') + (v ? K.corr(pastille(K, X[2] + 74, y(i), lettre(v), 20, { f: K.ROUGE, t: '#ffffff', z: 32, w: 800, dy: 1, e: 3 })) : ''); }).join('');
    s += porcepic(830, 936);
    s += F(doux([[846, 516], [972, 516], [972, 590], [886, 590], [866, 616], [866, 590], [846, 590]], 12), '#ffffff', '#ffffff', 4.4) + K.t(909, 554, 'Oups…', 38, { w: 700 });
    // ── La table des carrés. ──
    const Y = 952, bons = LIGNES.map(effet).filter(Boolean); s += tablette(60, Y, 930, 316, 9) + K.t(525, Y + 32, 'table des carrés', 32, { w: 700 }) + NB.map((n, i) => { const x = 82 + Math.floor(i / 5) * 226, yy = Y + 80 + (i % 5) * 49; return K.t(x + 142, yy + 2, carres(`${n}² = ${String(n * n).replace(/^(\d)(\d{3})$/, '$1\u202f$2')}`, 36), 36, { a: 'end', w: 600 }) + pastille(K, x + 174, yy, LT[i], 21, { f: c('creme'), z: 34, w: 800, dy: 1, e: 3.4 }) + (bons.includes(n) ? K.corr(K.ro(x + 174, yy, 24, 'none', K.o(6, '', nb ? '#555' : K.ROUGE))) : ''); }).join('') + [1, 2, 3].map(i => D(`M${76 + i * 226} ${Y + 60}V${Y + 298}`, 2.6, nb ? '#bbbbbb' : c('argile2'), '#bbbbbb')).join('');
    // ── Le brouillon et la réponse. ──
    s += F('M-40 1284H1090V1640H-40Z', c('bois'), '#ffffff', 5) + Fq(60, 1304, 370, 178, c('creme'), 10) + K.t(78, 1326, 'brouillon', 28, { a: 'start', w: 600, f: nb ? '#777777' : '#96786a' });
    s += K.t(718, 1334, 'dans l’ordre des lignes, de 1 à 8', 32, { w: 600, f: CL }) + K.cases(1370, { cote: 82, jeu: 10, x: 719, rx: 10, z: 68, dessin: (x, y, q) => K.r(x, y, q, q, '#ffffff', 10, K.o(4.6)) });
    return s + K.pied({ w: 600, z: 21, f: CL });
    /** Un coin de roseau dans l'argile : la tête en triangle, la queue. */
    function coin(x, y, k = 1, f = E, a = 0) { return K.g(x, y, K.p('M-10 -13H10L3 -2L1.6 14H-1.6L-3 -2Z', f, RIEN), k, a); }
    /** Une tablette : les bords bossus, la tranche, et quelques signes de décor sur le pourtour. */
    function tablette(x, y, w, h, g) { const q = alea(g), B = [], n = Math.round(w / 90), m = Math.round(h / 90), j = () => q(-4, 4); for (let i = 0; i <= n; i++) B.push([x + 14 + i * (w - 28) / n, y + j()]); for (let i = 1; i < m; i++) B.push([x + w + j(), y + i * h / m]); for (let i = n; i >= 0; i--) B.push([x + 14 + i * (w - 28) / n, y + h + j()]); for (let i = m - 1; i > 0; i--) B.push([x + j(), y + i * h / m]); const d = boucle(B); return ombre(K, d, 8, 11, .3) + K.g(0, 9, K.p(d, c('argile2'), K.o(4.6))) + K.p(d, c('argile'), K.o(4.6)) + C(K.p(`M${x + 30} ${y + 12}H${x + w - 60}`, 'none', K.o(6, 'opacity=".7"', c('argile3')))); }
    /** Un nombre effacé : l'argile a sauté, il reste une place claire. */
    function trou(x, y, g) { const P = caillou(46, 23, 10, g + 3, .14).map(([a, b]) => [x + a, y + b]); return K.p('M' + P.map(p => p.map(n1).join(' ')).join('L') + 'Z', '#ffffff', K.o(3.6)) + D(`M${x + 44} ${y - 8}l14 -8M${x - 44} ${y + 8}l-13 9`, 2.6); }
    /** Trois petits rectangles : le côté, l'autre côté, la diagonale, en gras. */
    function entete(X, y) { const R = (x) => K.r(x - 34, y - 24, 68, 46, nb ? '#ffffff' : c('argile3'), 2, K.o(2.6)), g = nb ? '#111111' : '#c0282f'; return X.map((x, j) => R(x) + K.p([`M${x - 34} ${y - 24}V${y + 22}`, `M${x - 34} ${y + 22}H${x + 34}`, `M${x - 34} ${y - 24}L${x + 34} ${y + 22}`][j], 'none', K.o(8, '', g))).join(''); }
    function etagere() { const q = alea(12); let g = '', x = -20; while (x < 1070) { const w = q(46, 92), h = q(58, 92), a = q() < .25 ? q(-9, 9) : 0; g += K.g(x + w / 2, 96 - h / 2, F(rect(-w / 2, -h / 2, w, h, 12), q() < .5 ? c('argile') : c('argile2'), '#ffffff', 4) + suite(Math.floor(h / 26) - 1, r => suite(Math.floor(w / 22) - 1, i => coin(-w / 2 + 22 + i * 20, -h / 2 + 24 + r * 24, .52, nb ? '#999999' : '#8a4f30', q() < .4 ? -90 : 0)).join('')).join(''), 1, a); x += w + q(4, 16); } return K.decor(g) + Fq(-40, 96, 1130, 22, c('bois'), 0, '#dddddd'); }
    /** Le copiste : un piquant sort de son dos, il s'en sert pour graver. La tablette ratée est sur ses genoux. (x, y) : le sol. */
    function porcepic(x, y) { const P = c('poil'), V = c('peau'), Q = c('piquant'); let g = '';
      // Les piquants partent du dos et couvrent les flancs, des épaules au sol, tous de la même couleur : aucun au-dessus de la tête.
      g += [-1, 1].map(q => suite(17, i => { const t = i / 16, a = (-34 + 74 * t) * Math.PI / 180, L = (i % 2 ? 74 : 60) + 14 * Math.sin(Math.PI * t), o = [q * (58 + 34 * Math.sin(Math.PI * Math.min(1, t * 1.15))), -216 + 172 * t], u = [q * Math.cos(a), Math.sin(a)], w = 9; return F(`M${n1(o[0] - u[1] * w)} ${n1(o[1] + u[0] * w)}L${n1(o[0] + u[0] * L)} ${n1(o[1] + u[1] * L)}L${n1(o[0] + u[1] * w)} ${n1(o[1] - u[0] * w)}Z`, Q, '#ffffff', 3.4); }).join('')).join('');
      g += F(boucle([[-86, -10], [-104, -100], [-84, -200], [0, -258], [84, -200], [104, -100], [86, -10], [0, 0]]), P, '#bbbbbb');
      g += F(boucle([[-56, -12], [-66, -80], [-40, -128], [0, -136], [40, -128], [66, -80], [56, -12], [0, -4]]), V);
      g += [-1, 1].map(q => Fr(q * 66, -232, 17, P, '#bbbbbb') + Fr(q * 66, -231, 8, '#f3a08f', '#ffffff', 3)).join('');
      g += F(boucle([[0, -264], [50, -248], [74, -202], [54, -158], [20, -138], [-20, -138], [-54, -158], [-74, -202], [-50, -248]]), V);
      g += F('M-56 -246C-40 -284 -20 -268 -14 -278C-4 -292 10 -288 14 -276C26 -284 46 -274 56 -246C30 -262 14 -250 0 -258C-14 -250 -34 -260 -56 -246Z', P, '#bbbbbb');
      g += [-1, 1].map(q => Fr(q * 28, -206, 20, '#ffffff', '#ffffff', 4.4) + K.ro(q * 28 - 3, -199, 7.5, E, RIEN) + D(`M${q * 14} -234Q${q * 28} -242 ${q * 44} -232`, 5)).join('') + D('M-8 -207Q0 -212 8 -207', 4.4);
      g += Fv(0, -176, 15, 11, '#e8705f', '#777777') + D('M0 -165V-160M-14 -154Q0 -164 14 -154', 3.8);
      // La tablette ratée, et le piquant qui grave.
      g += K.g(-8, -58, F(rect(-60, -40, 120, 82, 13), c('argile'), '#ffffff') + [[-36, -18], [-14, -18], [8, -18], [-36, 10], [-14, 10]].map(([a, b], i) => coin(a, b, .72, nb ? '#777777' : '#8a4f30', i % 3 === 1 ? -90 : 0)).join('') + D('M20 2L42 22M42 2L20 22', 4.6, '#c0282f', '#555555'), 1, -5);
      g += T('M-92 -124C-128 -100 -118 -58 -74 -54', 28, P, '#bbbbbb') + Fr(-68, -54, 15, V) + F('M52 -52L132 -146L62 -46L46 -38Z', Q, '#ffffff', 3.6) + T('M92 -124C130 -112 126 -70 84 -76', 28, P, '#bbbbbb') + Fr(80, -80, 15, V);
      g += [-1, 1].map(q => Fv(q * 56, -4, 32, 15, P, '#bbbbbb') + D(`M${q * 44} -12v8M${q * 56} -14v8M${q * 68} -12v8`, 3)).join('');
      return C(K.ov(x, y, 150, 13, '#4a1b24', RIEN)) + K.g(x, y, g, 1.12); } },
  etapes: ['Diagonale effacée, on ajoute les carrés : ligne 1, 64 + 225 = 289 = 17² (C) ; ligne 5, 81 + 1 600 = 1 681 = 41² (M).', 'Côté effacé, on soustrait : ligne 2, 841 − 400 = 441 = 21² (O) ; ligne 4, 1 369 − 1 225 = 144 = 12² (S) ; ligne 8, 625 − 49 = 576 = 24² (S).', 'Lignes complètes : la 3 et la 7 sont justes. La 6 est fausse : 256 + 529 = 785, mais 28² = 784. On garde 28 (O). Dans l’ordre des lignes, le mot est COSMOS.'] };

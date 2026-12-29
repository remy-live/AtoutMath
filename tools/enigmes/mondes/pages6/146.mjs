// LE FACTEUR DES BOIS — six carrefours de sentiers. Des angles sont donnés, il en manque un par carrefour : 180° sur une ligne droite, 360° tout autour d'un point, l'angle d'en face égal, 90° partagé en deux.
// Les pièges, avec leurs lettres : compter 180° au lieu de l'angle d'en face (105°), oublier l'angle droit (130°), prendre 180° pour un angle droit partagé (140°), confondre 180° et 360°.
// Unicité : verifier() refait chaque carrefour depuis ses sentiers DESSINÉS : les angles se suivent, leur somme fait le tour, et la mesure du « ? » n'est que sur une feuille.
import { M, RIEN, alea, boucle, caillou, code, crayon, dist, mesure, signes, vers } from '../outils-6-15.mjs';
const FEUILLES = [[40, 'L'], [50, 'E'], [60, 'B'], [70, 'D'], [75, 'A'], [105, 'S'], [110, 'R'], [130, 'O'], [140, 'I']];
// Chaque carrefour : son centre, ses sentiers [direction, longueur], les angles donnés [de, à], l'angle droit codé, l'angle cherché.
const CARREFOURS = [
  { S: [262, 556], T: [[8, 176], [188, 176], [138, 138]], D: [[8, 138]], q: [138, 188] },
  { S: [786, 508], T: [[90, 88], [200, 178], [320, 158]], D: [[320, 90], [200, 320]], q: [90, 200], rq: 98 },
  { S: [262, 754], T: [[20, 178], [200, 178], [95, 104], [275, 104]], D: [[20, 95]], q: [200, 275] },
  { S: [786, 828], T: [[-4, 180], [176, 180], [36, 172], [116, 128]], D: [[-4, 36], [36, 116]], q: [116, 176] },
  { S: [262, 1032], T: [[75, 112], [165, 146], [250, 118], [35, 170]], D: [[250, 35], [165, 250]], d: [75, 165], q: [35, 75], rq: 116 },
  { S: [716, 1092], T: [[0, 224], [90, 146], [40, 196]], D: [[0, 40]], q: [40, 90], tout: [0, 90] }];
const ecartA = (a, b) => (b - a + 360) % 360, vu = (c, a, b) => { const m = mesure(vers(c.S, a, 100), c.S, vers(c.S, b, 100)); return ecartA(a, b) > 180 ? 360 - m : m; }, arr = (x) => Math.round(x);
const cherche = (c) => { const t = [...new Set(c.T.map(x => (x[0] + 360) % 360))].sort((a, b) => a - b), pas = t.map((a, i) => ecartA(a, t[(i + 1) % t.length])); if (Math.abs(pas.reduce((x, y) => x + y) - 360) > 1e-6) throw new Error('le tour ne fait pas 360°'); for (const [a, b] of [...c.D, c.q, ...(c.d ? [c.d] : [])]) { const i = t.indexOf((a + 360) % 360); if (i < 0 || t[(i + 1) % t.length] !== (b + 360) % 360) throw new Error('un sentier traverse un angle'); } if (c.d && Math.abs(vu(c, ...c.d) - 90) > .01) throw new Error('angle droit faux'); return arr(vu(c, ...c.q)); };
/** La même mesure, par le calcul de l'élève, à partir des seuls nombres écrits. */
const calcule = (c, i) => { const s = c.D.reduce((x, [a, b]) => x + arr(vu(c, a, b)), c.d ? 90 : 0); return [180 - s, 360 - s, s, 180 - s, 360 - s, 90 - s][i]; };
const lettre = (c, i) => { const m = cherche(c); if (calcule(c, i) !== m) throw new Error(`carrefour ${i + 1} : ${calcule(c, i)} par le calcul, ${m} sur le dessin`); const L = FEUILLES.filter(([v]) => v === m); if (L.length !== 1) throw new Error('pas de feuille à ' + m); return L[0][1]; };
export default { nom: 'Le facteur des bois', reponse: 'ERABLE', dur: 2, maths: ['angles sur une droite, autour d’un point, opposés par le sommet'], mecanisme: 'calculer l’angle qui manque', monde: 'une forêt d’automne vue du ciel, six carrefours et un sanglier facteur', source: '6e, chapitre 15',
  police: 'sniglet', polices: ['griffy', 'nunito', 'barlow-condensed'], C: { encre: '#3a1d16', rouille: '#c8553d', ocre: '#e7a53b', bordeaux: '#8a3540', mousse: '#7d8840', creme: '#fdf1d8', brun: '#7a4a33', corr: '#0f5aa8' }, NB: { rouille: '#ffffff', ocre: '#ffffff', bordeaux: '#ffffff', mousse: '#ffffff', creme: '#ffffff', brun: '#ffffff' },
  consigne: 'À chaque carrefour, trouve l’angle « ? » par le calcul, sans rapporteur. Écris la lettre de la feuille qui porte sa mesure.', pouce: 'Une ligne droite : 180°. Un tour complet : 360°. Un petit carré : 90°.',
  verifier: () => CARREFOURS.map(lettre).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { A, F, Fr, Fv, Fq, T, D, O, C } = crayon(K, 4), n1 = K.n1, G = 'griffy', TONS = ['#c8553d', '#e7a53b', '#8a3540', '#d9772f', '#7d8840'];
    let s = K.fond(nb ? '#fff' : '#a8482f');
    // La forêt, vue du ciel : des cimes rondes et festonnées. On sème partout, les clairières se posent dessus.
    const cime = (x, y, r, f, q) => { const N = 9, d = K.suite(N, i => { const a = q * 40 + i * 360 / N, p = vers([x, y], a, r), z = vers([x, y], a + 180 / N, r * 1.24), w = vers([x, y], a + 360 / N, r); return `${i ? '' : 'M' + M(p)}Q${M(z)} ${M(w)}`; }).join('') + 'Z'; return F(d, f, '#ffffff', nb ? 2.6 : 3.4) + C(K.p(`M${n1(x - r * .5)} ${n1(y - r * .1)}Q${n1(x - r * .4)} ${n1(y - r * .6)} ${n1(x + r * .1)} ${n1(y - r * .6)}`, 'none', K.o(4, 'opacity=".4"', '#ffe6b0'))) + D(`M${n1(x)} ${n1(y + r * .1)}l${n1(r * .3)} ${n1(r * .2)}M${n1(x)} ${n1(y + r * .1)}l${n1(-r * .3)} ${n1(r * .28)}`, 2.6, K.mele(f, '#3a1d16', .45), '#999'); };
    const q = alea(146), L = []; for (let k = 0; k < 4000 && L.length < 330; k++) { const x = q(-20, 1070), y = q(396, 1360), r = q(26, 40); if (L.every(p => Math.hypot(p[0] - x, p[1] - y) > (p[2] + r) * .8)) L.push([x, y, r, q()]); }
    s += L.sort((a, b) => a[1] - b[1]).map(([x, y, r, k], i) => cime(x, y, r, TONS[Math.floor(k * 5)], k)).join('');
    // Les six clairières, chacune à sa forme.
    const cl = [[270, 520, 232, 124], [790, 518, 222, 124], [264, 758, 228, 118], [788, 790, 230, 134], [272, 1022, 234, 152], [800, 1048, 218, 122]];
    s += cl.map(([x, y, a, b], i) => { const d = boucle(caillou(a, b, 14, i + 3, .07).map(p => [p[0] + x, p[1] + y])); return C(K.p(d, '#3a1d16', 'stroke="none" opacity=".25" transform="translate(5 9)"')) + F(d, '#fdf1d8', '#ffffff', 4); }).join('');
    // ── Les carrefours : les sentiers de sable, les angles, puis leurs mesures. ──
    s += CARREFOURS.map((z, i) => { const { S, T: t } = z, bout = (a, l) => M(vers(S, a, l)); let g = C(t.map(([a, l]) => K.p(`M${M(S)}L${bout(a, l)}`, 'none', K.o(30, '', '#efcf92'))).join(''));
      const dit = (a, b, r, txt) => { const m = a + ecartA(a, b) / 2, p = vers(S, m, r); return [p, txt]; };
      z.D.forEach(([a, b], k) => { g += code(K, S, a, (b + 360) % 360, { r: k ? 40 : 48, plein: nb ? '#fff' : '#f6bd62', arc: true, e: 4.4 }); });
      if (z.d) g += code(K, S, ...z.d, { r: 54, q: 34, e: 4.4 }); if (z.tout) g += K.p(`M${M(vers(S, 0, 30))}V${n1(S[1] - 30)}H${n1(S[0])}`, 'none', K.o(4.4));
      g += code(K, S, z.q[0], (z.q[1] + 360) % 360, { r: z.tout ? 62 : 56, plein: nb ? '#e3e3e3' : '#ffffff', arc: true, e: 4.4 });
      if (z.tout) g += K.p(`M${M(vers(S, 0, 30))}V${n1(S[1] - 30)}H${n1(S[0])}`, 'none', K.o(4.4));
      g += t.map(([a, l]) => K.p(`M${M(S)}L${bout(a, l)}`, 'none', K.o(6))).join('') + K.ro(...S, 7, E, RIEN);
      const larg = (b, r) => { const m = ecartA(...b); return r || (m < 45 ? 122 : m < 65 ? 108 : m < 95 ? 96 : 84); };
      z.D.forEach((b, k) => { const [p, x] = dit(b[0], b[1], larg(b, z.rd?.[k]), arr(vu(z, ...b)) + '°'); g += K.t(p[0] + 4, p[1] + 1, x, 40, { w: 400, halo: nb ? '#fff' : '#fdf1d8', he: 8 }); });
      const [p] = dit(...z.q, larg(z.q, z.rq), '?'); g += (K.sol ? '' : K.g(p[0], p[1], Fr(0, 0, 27, '#ffffff') + K.t(0, 2, '?', 38, { w: 900, F: 'nunito' }))) + K.corr(K.r(p[0] - 39, p[1] - 21, 78, 42, '#fff', 10, K.o(4, '', K.ROUGE)) + K.t(p[0] + 3, p[1] + 1, cherche(z) + '°', 36, { w: 900, F: 'nunito', f: K.ROUGE }));
      const [bx, by] = [[92, 430], [962, 430], [92, 690], [604, 694], [92, 936], [958, 972]][i]; return g + T(`M${bx} ${by + 14}V${by + 48}`, 7, '#7a4a33') + F(`M${bx - 31} ${by - 31}H${bx + 31}L${bx + 28} ${by + 31}H${bx - 29}Z`, '#f0b750') + K.t(bx, by + 2, i + 1, 42, { w: 900, F: 'nunito' }); }).join('');
    // ── Le haut de page : le ciel pâle, le titre, le numéro en timbre, le sanglier et sa sacoche. ──
    s += A('M-40 -40H1090V376Q900 404 700 384T300 390T-40 376Z', c('creme')) + K.p('M-40 376Q100 398 300 390T700 384T1090 376', 'none', K.o(5));
    s += K.t(66, 100, 'Le facteur des bois', 88, { F: G, a: 'start', f: nb ? '#111' : c('rouille') });
    const gland = (p) => F('M0 -8C10 -8 13 2 9 12Q0 20 -9 12C-13 2 -10 -8 0 -8Z', p ? c('brun') : '#ffffff', p ? '#111111' : '#ffffff', 3) + F('M-12 -5Q0 -20 12 -5Z', p ? c('brun') : '#ffffff', p ? '#111111' : '#ffffff', 3) + K.p('M0 -13V-19', 'none', K.o(3));
    let bord = 'M868 44'; for (const [u, v, n] of [[16, 0, 7], [0, 16, 8], [-16, 0, 7], [0, -16, 8]]) for (let i = 0; i < n; i++) bord += `q${u / 2 - v * .45} ${v / 2 + u * .45} ${u} ${v}`;
    s += F(bord + 'Z', '#ffffff') + K.r(880, 56, 88, 104, nb ? '#fff' : c('ocre'), 4, K.o(3)) + K.t(924, 90, K.n, 42, { w: 900, F: 'nunito' }) + signes(K, 897, 138, 27, p => K.g(0, 0, gland(p), .82));
    s += K.consigne(66, 162, 610, 208, { z: 42, w: 400, lh: 1.18, v: 'center' }) + K.g(850, 380, sanglier());
    // Le panneau du garde forestier : la seule règle qu'un dessin ne montre pas.
    s += T('M400 1176V1204M650 1176V1204', 8, '#7a4a33') + F('M314 1118H736L754 1146L736 1174H314L296 1146Z', '#f0b750') + K.t(525, 1148, 'un tour complet : 360°', 37, { w: 800, F: 'nunito' });
    // ── Les feuilles ramassées, une mesure et une lettre sur chacune. ──
    s += A('M-40 1186Q200 1172 525 1182T1090 1180V1344H-40Z', c('creme')) + K.p('M-40 1186Q200 1172 525 1182T1090 1180', 'none', K.o(4)) + A('M-40 1340H1090V1640H-40Z', '#5d3426', '#ffffff') + K.p('M-40 1340H1090', 'none', K.o(5));
    const feuille = (() => { const cote = [[10, -62], [14, -52], [30, -46], [30, -38], [44, -28], [42, -18], [50, -4], [45, 6], [47, 20], [38, 28], [36, 42], [22, 48], [6, 62]]; return 'M0 -80L' + cote.map(p => p.join(' ')).join('L') + 'L' + [...cote].reverse().map(([x, y]) => -x + ' ' + y).join('L') + 'Z'; })();
    s += FEUILLES.map(([m, l], i) => { const x = 117 + i * 102, bon = CARREFOURS.some((z, j) => lettre(z, j) === l); return K.g(x, 1266, K.p('M0 58Q3 66 -5 76', 'none', K.o(6)) + F(feuille, i % 3 === 1 ? '#f7d9a0' : i % 3 ? '#f9cfa8' : '#f6bd62') + C(K.p('M0 -74V-38M0 48V60M0 -56L-14 -46M0 -56L14 -46M-26 -4L-44 -14M26 -4L44 -14M-24 38L-36 26M24 38L36 26', 'none', K.o(3, 'opacity=".45"', '#c8553d'))) + K.t(2, -20, m + '°', 40, { w: 600, F: 'barlow-condensed' }) + K.t(0, 22, l, 48, { w: 900, F: 'nunito' }) + (bon ? K.corr(K.ro(0, 22, 27, 'none', K.o(6, '', K.ROUGE))) : '')); }).join('');
    return s + K.cases(1382, { cote: 102, jeu: 42, z: 74, F: 'nunito', dessin: (x, y, k, i) => K.r(x - 7, y - 7, k + 14, k + 14, nb ? '#fff' : c('ocre'), 10, K.o(4)) + K.r(x, y, k, k, '#fff', 6, K.o(4)) + F(`M${x - 34} ${y - 34}H${x + 24}V${y + 24}H${x - 34}Z`, c('ocre')) + K.t(x - 5, y - 4, i + 1, 38, { w: 900, F: 'nunito' }) }) + K.pied({ z: 20, Ff: 'nunito', w: 400, f: nb ? '#111' : c('creme') });
    /** Le sanglier facteur, de profil : la casquette, la sacoche, une lettre entre les dents. (0, 0) entre ses sabots. */
    function sanglier() { const f = '#8a5540', g = '#6d3f2e', p = '#e8b9a0'; let k = '';
      k += [[-52, 0], [64, 0]].map(([x]) => F(`M${x - 14} -44H${x + 14}L${x + 9} -4H${x - 10}Z`, g, '#dddddd') + F(`M${x - 12} -10H${x + 11}V2H${x - 14}Z`, '#3a1d16', '#111111', 2)).join('');
      k += D('M118 -110q22 -10 16 -30q-10 -10 -14 4', 5, g) + F('M-84 -92C-88 -150 -30 -182 34 -176C100 -174 134 -132 126 -84C120 -44 70 -28 14 -28C-48 -28 -82 -46 -84 -92Z', f);
      k += F('M-62 -164L-48 -186L-36 -174L-20 -194L-8 -178L10 -196L22 -178L40 -192L50 -176Q0 -186 -62 -164Z', g, '#dddddd', 3.4);
      k += [[-24, 0], [66, 0]].map(([x]) => F(`M${x - 14} -52H${x + 14}L${x + 10} -4H${x - 10}Z`, f) + F(`M${x - 12} -10H${x + 12}V2H${x - 14}Z`, '#3a1d16', '#111111', 2)).join('');
      // La sacoche.
      k += T('M-22 -164Q28 -128 40 -100', 7, '#8a3540') + F('M14 -112H86V-58Q86 -50 78 -50H22Q14 -50 14 -58Z', '#8a3540') + F('M28 -132H72V-108H28Z', '#ffffff', '#ffffff', 3.4) + D('M28 -132L50 -116L72 -132', 3.4) + F('M10 -114H90L74 -82H26Z', '#a9474f', '#eeeeee') + Fr(50, -84, 6, '#e7a53b', '#ffffff', 3);
      // La tête, le groin, la défense, l'oreille, la casquette.
      k += F('M-40 -132C-40 -176 -96 -178 -114 -146C-124 -128 -142 -116 -164 -112C-176 -104 -174 -76 -160 -72C-128 -58 -52 -52 -40 -132Z', f) + F('M-166 -114C-180 -112 -182 -72 -166 -70C-156 -72 -156 -110 -166 -114Z', p) + K.ro(-171, -98, 3.4, E, RIEN) + K.ro(-170, -84, 3.4, E, RIEN) + D('M-158 -78Q-130 -72 -106 -82', 4) + F('M-134 -78Q-142 -98 -132 -108Q-122 -94 -120 -80Z', '#ffffff', '#ffffff', 3.4);
      k += K.ro(-98, -128, 10, '#fff', K.o(3.4)) + K.ro(-101, -127, 5.4, E, RIEN) + K.ro(-103, -129, 1.8, '#fff', RIEN) + D('M-112 -142L-90 -146', 5) + F('M-58 -160C-60 -190 -38 -194 -26 -184C-28 -168 -40 -150 -52 -148Z', g, '#dddddd') + F('M-120 -150C-116 -178 -74 -186 -58 -162L-62 -152Q-92 -164 -120 -150Z', '#8a3540', '#ffffff') + F('M-120 -150Q-92 -166 -62 -153L-64 -146Q-98 -156 -138 -140Q-134 -148 -120 -150Z', '#3a1d16', '#111111', 3) + Fr(-90, -166, 7, '#e7a53b', '#ffffff', 3);
      k += K.g(-150, -52, F('M-34 -22H34V22H-34Z', '#ffffff', '#ffffff') + D('M-34 -22L0 4L34 -22', 3.6) + Fr(0, 4, 6, '#c8553d', '#dddddd', 3), 1, -8);
      return k; } },
  etapes: ['1 : une ligne droite fait 180°, et 180 − 130 = 50, E. 2 : un tour complet fait 360°, et 360 − 130 − 120 = 110, R.', '3 : deux angles opposés par le sommet sont égaux, 75°, A. 4 : encore une ligne droite, 180 − 40 − 80 = 60, B.', '5 : le petit carré vaut 90°, et 360 − 90 − 85 − 145 = 40, L. 6 : un angle droit partagé en deux, 90 − 40 = 50, E. Sous un ÉRABLE, le courrier tombe tout seul.'] };

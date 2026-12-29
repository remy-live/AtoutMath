// LE PARALLÉLOGRAMME OUBLIÉ — cinq fenêtres : trois sommets A, B, C, et trois endroits possibles pour D. Le ticket donne le nom du parallélogramme (l'ordre des sommets compte), ou une translation (« A en B, C en D » : alors c'est ABDC, pas ABCD).
// Autour d'un triangle il y a exactement TROIS quatrièmes sommets : les deux fausses lettres sont les deux autres parallélogrammes, ABCD, ABDC ou ADBC lus de travers. Lire « ABCD » partout donne PFHMV ; se tromper sur les noms et pas sur les translations, PIHEV (la première version écrivait là une grossièreté). Aucune place ne s'appelle A, B, C ou D : ces lettres-là sont des sommets.
// Unicité : verifier() calcule D à partir du ticket (dans XYZT, X va à Y comme T va à Z) et cherche la seule lettre posée là. Les 243 suites possibles ont été passées au dictionnaire : aucun autre mot.
import { RIEN, crayon, cerne, chemin, de, doux, exige, fleche, glisse, mil, ombre, pareil, pastille, rect, seul, signes, titre } from '../outils-7-15.mjs';
// Une fenêtre : le triangle ABC, le ticket (un nom de quatre lettres, ou [X, Y, Z, 'D'] : X en Y et Z en D), et les lettres posées face à A, à B, à C.
const Z = .84, F0 = [
  { A: [0, 0], B: [150, -20], C: [190, 70], nom: 'ABCD', L: 'GPZ', v: '#f7d774' },
  { A: [0, 80], B: [60, 0], C: [180, 60], tr: 'ABCD', L: 'IFN', v: '#8fd6c4' },
  { A: [180, 0], B: [20, 20], C: [90, 85], nom: 'ABDC', L: 'XHJ', v: '#f4a7b9' },
  { A: [0, 0], B: [170, 30], C: [60, 90], tr: 'CABD', L: 'KME', v: '#a8c8f0' },
  { A: [112, 62], B: [0, 22], C: [172, -22], nom: 'ADBC', L: 'RVL', v: '#c9b2ec' }].map(f => ({ ...f, A: f.A.map(v => v * Z), B: f.B.map(v => v * Z), C: f.C.map(v => v * Z) }));
const plus = (P, Q, R) => glisse(P, de(R, Q)); // P + Q − R
const places = ({ A, B, C, L }) => [[plus(B, C, A), L[0]], [plus(A, C, B), L[1]], [plus(A, B, C), L[2]]];
/** D, d'après le ticket : pour un nom XYZT, la translation qui transforme X en Y transforme T en Z ; pour une translation, celle qui transforme X en Y transforme Z en D. */
const ouD = (f) => { const P = { A: f.A, B: f.B, C: f.C }; if (f.tr) { const [x, y, z] = f.tr; return glisse(P[z], de(P[x], P[y])); } const n = f.nom, i = n.indexOf('D'), a = n[(i + 1) % 4], b = n[(i + 2) % 4], c = n[(i + 3) % 4]; return glisse(P[a], de(P[b], P[c])); };
/** Le nom du parallélogramme dans l'ordre des sommets. */
const nom = (f) => f.nom || f.tr[0] + f.tr[1] + 'D' + f.tr[2];
export default { nom: 'Le parallélogramme oublié', reponse: 'PIXEL', dur: 2, maths: ['relier translation et parallélogramme : l’ordre des sommets'], mecanisme: 'où remettre le quatrième sommet', monde: 'un atelier de vitres de couleur, une mante religieuse vitrière qui a perdu un sommet par fenêtre', source: '4e, chapitre 15',
  police: 'nunito', polices: ['texturina', 'barlow-condensed'], C: { encre: '#2a1a3a', mur: '#5b3f86', mur2: '#6d4f9c', bois: '#c98a4b', bois2: '#a5682f', verre: '#fdfbf4', creme: '#fff6e0', or: '#ffcf5a', mante: '#9bd35a', mante2: '#6fae3b', rose: '#f4a7b9', corr: '#d3123f' }, NB: { mur: '#ffffff', mur2: '#ffffff', bois: '#ffffff', bois2: '#cccccc', verre: '#ffffff', creme: '#ffffff', or: '#ffffff', mante: '#ffffff', mante2: '#cccccc', rose: '#dddddd' },
  consigne: 'D, un sommet de chaque parallélogramme, est tombé. Le ticket donne le nom, ou une translation (la même pour les deux flèches). Quelle lettre est à la place de D ?', pouce: 'Lis le nom en rond. Quels sommets sont juste avant et juste après D ?',
  verifier: () => F0.map((f, i) => { const D = ouD(f), r = seul(places(f), ([p]) => pareil(p, D), 'fenêtre ' + (i + 1))[1]; const P = { A: f.A, B: f.B, C: f.C, D }, n = nom(f); exige(pareil(mil(P[n[0]], P[n[2]]), mil(P[n[1]], P[n[3]])), n + ' est un parallélogramme'); return r; }).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, TX = 'texturina', { F, Fr, Fv, Fq, C, D, T, oeil } = crayon(K, 4.4);
    let s = K.fond(c('mur')) + C(Array.from({ length: 11 }, (_, i) => Array.from({ length: 16 }, (_, j) => K.p(`M${i * 105 + (j % 2) * 52 - 26} ${j * 104 - 20}l52 52l-52 52l-52 -52Z`, 'none', K.o(3, '', c('mur2')))).join('')).join(''));
    s += titre(K, 66, 100, 'Le parallélogramme', 76, { F: TX, w: 800, a: 'start', f: nb ? '#111' : c('or') }) + titre(K, 66, 172, 'oublié', 76, { F: TX, w: 800, a: 'start', f: nb ? '#111' : c('or') });
    s += signes(K, 330, 180, 52, (p) => K.p('M-10 -16H22L10 16H-22Z', p ? (nb ? '#111' : c('or')) : nb ? '#fff' : 'none', K.o(4, '', nb ? E : c('or'))));
    s += K.p('M884 96H996L960 176H848Z', c('creme'), K.o(5)) + K.t(922, 138, K.n, 48, { w: 900 });
    s += K.consigne(66, 216, 918, 190, { z: 42, w: 700, lh: 1.1, f: nb ? E : c('creme') });
    F0.forEach((f, i) => { const x = [60, 540][i % 2], y = 412 + Math.floor(i / 2) * 308; s += fenetre(f, i, x, y); });
    s += mante(762, 1160);
    // ── L'établi, et les cases. ──
    s += F('M-40 1334H1090V1640H-40Z', c('bois'), '#ffffff', 5) + C([[-20, 1384, 400], [520, 1470, 600], [120, 1500, 380]].map(([x, y, w]) => K.p(`M${x} ${y}q${w / 2} -16 ${w} 0`, 'none', K.o(4, '', c('bois2')))).join(''));
    s += K.cases(1362, { cote: 106, jeu: 74, x: 545, rx: 12, z: 80, dessin: (x, y, q, i) => K.r(x, y, q, q, '#fff', 12, K.o(5)) + pastille(K, x - 24, y + 53, i + 1, 26, { f: c('or'), z: 40, w: 800, dy: 2 }) });
    return s + K.pied({ w: 700, z: 20 });
    /** Une fenêtre : son cadre, la vitre qui reste (ABC), les trois places possibles, et son ticket. */
    function fenetre(f, i, x, y) { const w = 450, h = 297, B0 = places(f), X = B0.map(p => p[0][0]), Y = B0.map(p => p[0][1]), o = [x + w / 2 - (Math.min(...X) + Math.max(...X)) / 2, y + 122 - (Math.min(...Y) + Math.max(...Y)) / 2], P = Object.fromEntries('ABC'.split('').map(k => [k, glisse(f[k], o)])), G = [0, 1].map(k => (P.A[k] + P.B[k] + P.C[k]) / 3);
      let g = ombre(K, rect(x, y, w, h, 14), 6, 8, .3) + F(rect(x, y, w, h, 14), c('bois'), '#ffffff', 5) + K.p(rect(x + 12, y + 12, w - 24, h - 78, 6), c('verre'), K.o(4.4));
      g += K.p(chemin([P.A, P.B, P.C]), nb ? '#e6e6e6' : f.v, RIEN) + C(K.p(chemin([mil(P.A, P.B, .12), mil(P.A, P.B, .3), mil(P.C, P.B, .3), mil(P.C, P.B, .12)]), '#ffffff', `${RIEN} opacity=".5"`));
      const d = glisse(ouD(f), o), n = nom(f), S = { ...P, D: d }; g += K.corr(K.p(chemin([...n].map(k => S[k])), 'none', K.o(9, '', nb ? '#555' : K.ROUGE)));
      g += K.p(chemin([P.A, P.B, P.C]), 'none', K.o(8)) + Object.values(P).map(p => K.ro(...p, 8, E, RIEN)).join('');
      g += Object.entries(P).map(([k, p]) => { const l = Math.hypot(p[0] - G[0], p[1] - G[1]), q = 30; return K.t(p[0] + (p[0] - G[0]) / l * q, p[1] + (p[1] - G[1]) / l * q + 1, k, 40, { w: 800, halo: nb ? '#fff' : c('verre'), he: 7 }); }).join('');
      g += B0.map(([p, l]) => pastille(K, ...glisse(p, o), l, 27, { f: '#ffffff', z: 38, w: 800, dy: 2, e: 4 }) + (pareil(p, ouD(f)) ? K.corr(K.ro(...glisse(p, o), 33, 'none', K.o(7, '', nb ? '#555' : K.ROUGE))) : '')).join('');
      const ty = y + h - 34, tx = x + w / 2 + 20; g += Fq(x + 34, ty - 27, w - 46, 53, c('creme'), 10, '#ffffff', 4);
      if (f.nom) g += K.t(tx, ty - 4, 'parallélogramme ' + f.nom, 44, { w: 700, F: 'barlow-condensed' }); else { const m = f.tr, q = (a, b, X0) => K.t(X0, ty - 2, a, 42, { w: 700, F: 'barlow-condensed' }) + fleche(K, [X0 + 15, ty], [X0 + 49, ty], { e: 5.5, q: 18 }) + K.t(X0 + 64, ty - 2, b, 42, { w: 700, F: 'barlow-condensed' }); g += K.t(tx - 190, ty - 3, 'translation', 41, { w: 700, F: 'barlow-condensed', a: 'start' }) + q(m[0], m[1], tx - 4) + q(m[2], 'D', tx + 106); }
      return g + pastille(K, x + 20, ty, i + 1, 27, { f: c('or'), z: 42, w: 800, dy: 2, e: 4.4 }); }
    /** La mante religieuse, vitrière : une vitre sous le bras, et l'air de compter les sommets. */
    function mante(x, y) { const M = c('mante'), M2 = c('mante2'); let g = '';
      g += T(`M${x + 30} ${y + 176}C${x + 40} ${y + 120} ${x + 34} ${y + 70} ${x} ${y + 20}`, 34, M) + F(`M${x + 14} ${y + 60}C${x + 60} ${y + 70} ${x + 96} ${y + 130} ${x + 92} ${y + 180}H${x + 30}C${x + 46} ${y + 140} ${x + 40} ${y + 96} ${x + 14} ${y + 60}Z`, M2, '#cccccc');
      g += K.g(x - 108, y + 66, F('M-54 -60L46 -84L60 26L-40 50Z', '#cdeff2', '#ffffff', 5) + D('M-30 -34L10 -44M-26 -12L-4 -18', 5, '#ffffff', '#999999')) + [0, 1].map(k => T(`M${x - 6 + k * 12} ${y + 44 + k * 22}L${x - 44 + k * 16} ${y - 14 + k * 60}L${x - 78 + k * 16} ${y + 34 + k * 46}`, 13, M)).join('');
      g += T(`M${x - 22} ${y - 54}Q${x - 50} ${y - 104} ${x - 92} ${y - 98}`, 4, E, '#111', 0) + T(`M${x + 24} ${y - 54}Q${x + 52} ${y - 110} ${x + 96} ${y - 104}`, 4, E, '#111', 0);
      g += F(doux([[x - 66, y - 52, 30], [x + 66, y - 52, 30], [x + 12, y + 32, 14], [x - 12, y + 32, 14]], 20), M) + oeil(x - 46, y - 32, 25, -.7, .8) + oeil(x + 46, y - 32, 25, -.7, .8) + D(`M${x - 10} ${y + 12}Q${x} ${y + 6} ${x + 10} ${y + 12}`, 4.4) + D(`M${x - 66} ${y - 66}l30 -8M${x + 66} ${y - 72}l-30 -2`, 5);
      g += F(`M${x + 56} ${y + 176}V${y + 118}H${x + 96}`, 'none').slice(0, 0) + F(doux([[x + 104, y + 92], [x + 196, y + 78], [x + 210, y + 134], [x + 118, y + 150]], 8), c('creme'), '#ffffff', 4.4) + K.t(x + 157, y + 115, 'D ?', 40, { w: 900, q: `transform="rotate(-9 ${x + 157} ${y + 115})"` });
      return g; } },
  etapes: ['Dans un parallélogramme ABCD, on tourne dans l’ordre des lettres : D est relié à A et à C (fenêtre 1, P). Fenêtre 2 : A va en B et C va en D, donc le parallélogramme est ABDC, et D est relié à B et à C (I). Fenêtre 3 : ABDC encore, D est relié à B et à C (X).', 'Fenêtre 4 : C va en A et B va en D, donc CADB est un parallélogramme et D est relié à A et à B (E). Fenêtre 5 : dans ADBC, D est relié à A et à B (L). Le mot est PIXEL.'] };

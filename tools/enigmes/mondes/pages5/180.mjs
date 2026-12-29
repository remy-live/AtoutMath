// LA BERGÈRE ET SES 24 MÈTRES (défi) — un enclos rectangulaire de périmètre 24 m : l'autre côté, puis l'aire, en fonction d'un côté (ni « longueur » ni « largeur » : 10 et 2 y sont dans les deux sens). Tableau, courbe à main levée, puis ce que la courbe raconte : deux côtés pour une même aire, un sommet à 6 m (l'enclos est un carré). La dernière question transporte l'idée à 20 m.
// Les pièges, sur des moutons : enlever le côté à 24 au lieu de la moitié (22, 63, 95) ; donner le demi-périmètre (12) ; multiplier 6 par 24 (144).
// Unicité : verifier() calcule tout à partir du périmètre écrit, balaye les côtés de 0 à 12 par centimètre pour le sommet et pour l'aire de 32 m² (deux côtés exactement), et veut un seul mouton par réponse.
import { RIEN, antecedents, boules, crayon, lisse, repere, seul, unique } from '../outils-5-18.mjs';
const PERIMETRE = 24, LIGNES = [1, 2, 3, 4, 5, 6, 10], MARQUES = { '2l': 1, '3a': 2, '5a': 3, '10a': 4 };
const MOUTONS = [[27, 'E'], [22, 'S'], [6, 'A'], [95, 'L'], [35, 'N'], [144, 'O'], [10, 'G'], [63, 'R'], [25, 'E'], [12, 'M'], [20, 'T'], [8, 'I'], [24, 'U'], [36, 'N']];
const QUESTIONS = [[5, 'L’aire est de 32 m² pour un côté de 4 m, et aussi pour … m ?'], [6, 'En haut de la courbe : quel côté donne la plus grande aire ?'], [7, 'Quelle est cette plus grande aire, en m² ?'], [8, 'Avec 20 m de clôture, quelle serait la plus grande aire, en m² ?']];
const longueur = (l, p = PERIMETRE) => p / 2 - l, aire = (l, p = PERIMETRE) => l * longueur(l, p), sommet = (p) => { const L = Array.from({ length: p * 50 + 1 }, (_, i) => i / 100), m = Math.max(...L.map(l => aire(l, p))); return [seul(L.filter(l => aire(l, p) > m - 1e-9), 'meilleur enclos'), m]; };
const reponses = () => { const T = Object.keys(MARQUES).map(k => { const l = parseInt(k); return k.endsWith('l') ? longueur(l) : aire(l); }), D = antecedents(l => aire(l), 32, 0, 12, .01).map(a => Math.round(a[0] * 1e6) / 1e6); if (D.length !== 2 || D[0] !== 4) throw new Error('aire de 32 : ' + D); const [l, a] = sommet(PERIMETRE); return unique([...T, D[1], l, a, sommet(20)[1]], 'réponse'); };
export default { nom: 'La bergère et ses 24 mètres', reponse: 'GENTIANE', dur: 3, maths: ['une aire en fonction d’une longueur : tableau, courbe, maximum'], mecanisme: 'chercher le meilleur enclos', monde: 'une estive au printemps, une bergère, son chien et ses quatorze moutons', source: '5e, chapitre 18',
  police: 'patrick-hand', polices: ['oleo-script'], C: { encre: '#23321f', ciel: '#bfe6f5', pre: '#a4d274', pre2: '#7fbb58', foret: '#4f9a5b', creme: '#fffbe9', bleu: '#4756c4', rose: '#ee7f9f', laine: '#fffaf0', bois: '#b9814e', corr: '#c4124f' },
  NB: { ciel: '#ffffff', pre: '#ffffff', pre2: '#ffffff', foret: '#ffffff', creme: '#ffffff', bleu: '#666666', rose: '#cccccc', laine: '#ffffff', bois: '#e2e2e2' },
  consigne: 'L’enclos est un rectangle ; les 24 m de clôture sont tous utilisés. Complète le tableau, place les points, trace à main levée l’aire en fonction d’un côté. Réponds de 1 à 8 : chaque réponse est sur un mouton. Écris sa lettre.', pouce: 'Un côté et l’autre font la moitié du tour : 12 m. Si l’un mesure 2 m, que reste-t-il ?',
  verifier: () => { unique(MOUTONS.map(m => m[0]), 'mouton'); return reponses().map(v => seul(MOUTONS.filter(m => m[0] === v), 'mouton ' + v)[1]).join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, P = crayon(K, 4), T = 'oleo-script', o = K.o, n1 = K.n1, R = reponses();
    // Les alpages.
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#9fd8f0'], [.2, '#e6f6f6']]));
    s += P.C(K.p('M-40 250L120 110L210 190L340 70L480 210L620 120L760 230L900 90L1090 240V500H-40Z', '#b7c9e6', RIEN) + K.p('M340 70L384 114L356 108L340 128L318 104L300 107ZM900 90L950 130L916 124L900 144L874 116L858 124ZM120 110L150 138L126 134L110 146L92 134Z', '#ffffff', RIEN));
    s += P.A('M-40 270Q160 190 400 250T1090 220V700H-40Z', '#8cc46a', '#ffffff') + P.A('M-40 330Q240 250 560 320T1090 290V1640H-40Z', '#a4d274', '#ffffff') + P.C([[610, 262, 1], [646, 270, .8], [1010, 236, 1], [980, 246, .8]].map(([x, y, k]) => K.g(x, y, K.p('M0 -70L22 0H-22Z', '#4f9a5b', RIEN) + K.p('M-4 0h8v12h-8z', '#7a5536', RIEN), k)).join(''));
    // La bergère et son chien.
    s += K.g(822, 408, bergere(K, P));
    // Le titre, le numéro, la difficulté : trois cloches.
    s += [['La bergère', 96, 80], ['et ses 24 mètres', 168, 70]].map(([t, y, z]) => K.t(66, y, t, z, { F: T, w: 700, a: 'start', f: nb ? '#111' : c('bleu'), q: nb ? '' : 'stroke="#fffbe9" stroke-width="12" paint-order="stroke" stroke-linejoin="round"' })).join('');
    s += K.ro(944, 96, 42, nb ? '#fff' : c('creme'), o(4.4)) + K.t(944, 98, K.n, 42);
    s += K.suite(3, i => K.g(560 + i * 50, 92, P.F('M-20 14C-14 4 -16 -20 0 -20C16 -20 14 4 20 14Z', i < K.dur ? '#f0b93c' : '#ffffff', i < K.dur ? '#777777' : '#ffffff', 3.6) + K.ro(0, 18, 5.4, i < K.dur ? E : '#fff', o(3)) + K.p('M-6 -20V-28H6V-20', 'none', o(3.4)))).join('');
    s += P.Fq(56, 212, 580, 196, c('creme'), 14, '#ffffff', 4.2) + K.consigne(72, 214, 552, 192, { z: 32, lh: 1.14, v: 'center' });
    // Le tableau de valeurs.
    const TX = 65, TY = 424, CW = [104, 116, 116], CX = [0, 104, 220], H0 = 80, H = 58; s += K.r(TX, TY, 336, H0 + 7 * H, '#ffffff', 8, o(4.4)) + K.r(TX + 2, TY + 2, 332, H0 - 2, nb ? '#eee' : '#d9e6b8', 6, RIEN);
    s += ['un côté<br>(m)', 'l’autre<br>côté (m)', 'aire<br>(m²)'].map((t, i) => K.txt(TX + CX[i], TY + 2, CW[i], H0 - 2, t, { z: 31, a: 'center', v: 'center', lh: 1.05 })).join('');
    s += LIGNES.map((l, i) => { const y = TY + H0 + i * H, V = [l, longueur(l), aire(l)]; return (i ? '' : K.r(TX + 2, y, 332, H, nb ? '#f2f2f2' : '#fff3cf', 0, RIEN)) + V.map((v, j) => { const m = MARQUES[l + 'xla'[j]], x = TX + CX[j]; return (i === 0 || j === 0 ? K.t(x + CW[j] / 2, y + H / 2 + 1, v, 40) : K.corr(K.t(x + CW[j] / 2 + (m ? 18 : 0), y + H / 2 + 2, v, 40, { f: K.ROUGE }))) + (m ? puce(K, x + 23, y + H / 2, m, 20, 28) : ''); }).join(''); }).join('');
    s += K.p(K.suite(7, i => `M${TX} ${TY + H0 + i * H}h336`).join('') + `M${TX + 104} ${TY}v${H0 + 7 * H}M${TX + 220} ${TY}v${H0 + 7 * H}`, 'none', o(3)) + K.r(TX, TY, 336, H0 + 7 * H, 'none', 8, o(4.4));
    // Le graphique, sur un papier quadrillé fin : une petite ligne vaut 1 m².
    s += P.Fq(413, 424, 581, 486, c('creme'), 10, '#ffffff', 4.4); const G = repere(K, { x: 484, y: 834, cx: 38.6, cy: 9.1, X: [0, 12, 1, 1], Y: [0, 40, 1, 5], z: 30, zn: 31, w: 400, zeroX: true, fond: '#ffffff', nomX: 'un côté (m)', nomY: 'aire (m²)', posX: [880, 891, 'end'], posY: [504, 443, 'start'], q: nb ? '#d2d2d2' : '#d5e6c6', qg: nb ? '#8d8d8d' : '#8fb98a', eq: 1.4, eg: 2.6, fl: 22 });
    s += G.svg; const Q = K.suite(13, i => [i, aire(i)]);
    s += K.corr(K.p(lisse(Q, G.p).d, 'none', K.o(6, '', K.ROUGE)) + LIGNES.map(l => K.ro(...G.p(l, aire(l)), 7.5, K.ROUGE, RIEN)).join('') + K.ro(...G.p(6, 36), 13, 'none', o(4.4, '', K.ROUGE)));
    const [ex, ey] = G.p(1, aire(1)); s += K.ro(ex, ey, 8, nb ? '#111' : c('bleu'), o(3));
    // Les quatre dernières questions.
    s += P.Fq(56, 922, 938, 196, c('creme'), 12, '#ffffff', 4.4) + QUESTIONS.map(([n, q], i) => { const y = 946 + i * 47; return puce(K, 86, y + 2, n, 20, 28) + K.t(118, y + 3, q, 32, { a: 'start' }) + K.r(884, y - 19, 98, 42, '#ffffff', 6, o(3)) + K.corr(K.t(933, y + 3, R[n - 1], 34, { f: K.ROUGE })); }).join('');
    // Le troupeau.
    s += MOUTONS.map(([v, l], i) => { const x = 116 + (i % 7) * 135.6, y = 1168 + (i > 6 ? 97 : 0) + [0, 4, -3, 3, -2, 5, 0][i % 7], n = R.indexOf(v); return K.g(x, y, mouton(K, P, v, l)) + (n < 0 ? '' : K.corr(K.ro(x + 37, y + 14, 28, 'none', o(5.5, '', K.ROUGE)))); }).join('');
    // La barrière, les cases, le brouillon.
    s += P.C([[26, 1334], [226, 1330], [492, 1332], [668, 1326], [1024, 1340]].map(([x, y]) => fleur(K, x, y)).join(''));
    s += P.Fq(772, 1322, 222, 164, '#ffffff', 10, '#ffffff', 3).replace('stroke-width="3"', 'stroke-width="3" stroke-dasharray="9 8"') + K.t(788, 1342, 'brouillon', 28, { a: 'start' });
    s += K.r(-40, 1500, 1130, 130, nb ? '#fff' : '#3f7a4a', 0, RIEN) + (nb ? K.li(-40, 1500, 1090, 1500, 3) : '');
    return s + K.cases(1388, { x: 405, cote: 80, jeu: 8.4, z: 66, marque: 25, dessin: (x, y, k, i) => K.r(x, y, k, k, '#fff', 8, o(4)) + puce(K, x + k / 2, y - 27, i + 1, 20, 28) }) + K.pied({ z: 23, f: nb ? '#111' : c('creme') }); },
  etapes: ['Un côté + l’autre = 24 : 2 = 12 m. Pour 2 m, l’autre mesure 10 m, G. 3 × 9 = 27, E. 5 × 7 = 35, N. 10 × 2 = 20, T.', 'La courbe monte, puis redescend : 32 m² pour 4 m et pour 8 m, I. Le sommet est à 6 m, A : 6 × 6 = 36 m², N. Le meilleur enclos est un carré !', 'Avec 20 m, le carré a 20 : 4 = 5 m de côté : 5 × 5 = 25 m², E. La fleur bleue de l’alpage : la GENTIANE.'] };
/** Un numéro de question : un rond plein, un chiffre clair. */
const puce = (K, x, y, n, r, z) => K.ro(x, y, r, K.nb ? '#111' : K.c('bleu'), RIEN) + K.t(x, y + 1, n, z, { f: '#ffffff' });
const fleur = (K, x, y) => K.g(x, y, K.p('M0 26V0', 'none', K.o(4, '', '#4f9a5b')) + K.suite(5, i => { const a = (i * 72 - 90) * Math.PI / 180; return K.ro(9 * Math.cos(a), 9 * Math.sin(a), 6.4, '#ffffff', RIEN); }).join('') + K.ro(0, 0, 5, K.nb ? '#777777' : '#f0b93c', RIEN));
/** Un mouton, 124 de large : son nombre dans la laine, sa lettre à la cloche. */
function mouton(K, P, v, l) { const o = K.o, E = K.encre; return K.p('M-22 30V44M-4 32V46M22 32V46M38 28V42', 'none', o(6)) + P.N(boules([[-26, -14, 20], [-2, -24, 21], [24, -18, 20], [42, 0, 18], [30, 18, 18], [6, 24, 18], [-20, 18, 18], [-34, 4, 17], [4, 0, 26]]), '#fffaf0', '#ffffff', 3.6) + P.F('M-60 -20C-66 -12 -64 10 -52 12C-40 12 -36 -8 -40 -22Z', '#5b4a45', '#cfcfcf', 3.4) + P.F('M-42 -20L-28 -24L-32 -10Z', '#5b4a45', '#cfcfcf', 3) + P.N(boules([[-54, -24, 8], [-44, -27, 8]]), '#fffaf0', '#ffffff', 3) + K.ro(-52, -8, 4.6, '#fff', o(2.2)) + K.ro(-53, -8, 2, E, RIEN) + K.t(-4, -13, v, v > 99 ? 35 : 38) + K.ro(37, 14, 22, '#ffffff', o(3)) + K.t(37, 15, l, 31); }
/** La bergère, de face, haute de 330, les pieds en (0, 0) ; son rouleau de clôture ; son chien assis à droite. */
function bergere(K, P) { const nb = K.nb, o = K.o, E = K.encre, L = (d, e = 4) => K.p(d, 'none', o(e)); let s = P.C(K.ov(20, 0, 150, 13, '#6fae4c', RIEN));
  // La houlette, derrière elle.
  s += P.D('M-92 -2V-240C-92 -286 -140 -286 -138 -250', 14, E) + P.D('M-92 -2V-240C-92 -286 -140 -286 -138 -250', 6.5, '#b9814e', '#ffffff');
  // Les bottes, la jupe, le tablier.
  s += [-20, 20].map(x => P.F(`M${x - 12} -46H${x + 12}V-8C${x + 24} -8 ${x + 24} 2 ${x + 16} 2H${x - 12}Z`, '#7a4a2c', '#bbbbbb')).join('');
  s += P.F('M-30 -140L-64 -40Q0 -22 64 -40L30 -140Z', '#4756c4', '#d2d2d2', 4.2) + P.F('M-18 -134L-28 -42Q0 -36 28 -42L18 -134Z', '#fffbe9', '#ffffff') + P.C(K.p('M-24 -62Q0 -56 24 -62', 'none', o(5, '', '#ee7f9f')));
  // Le corsage, les bras, le châle.
  s += P.T('M-26 -188Q-66 -176 -88 -150', 21, '#fffbe9') + P.T('M28 -188Q56 -160 44 -124', 21, '#fffbe9') + P.F('M-32 -204H32L30 -134H-30Z', '#ee7f9f', '#ffffff', 4.2) + L('M0 -196V-140M-10 -182l20 12M-10 -164l20 12', 3) + P.Fr(-90, -148, 11, '#f3c7a3', '#ffffff', 3.6);
  // Le rouleau de clôture sous le bras.
  s += P.F('M22 -146H92V-88H22Z', '#d9c49a', '#eeeeee') + K.p('M34 -146V-88M50 -146V-88M66 -146V-88M82 -146V-88M22 -128H92M22 -106H92', 'none', o(2.6)) + P.Fv(92, -117, 13, 29, '#c2a86f', '#ffffff') + K.p('M92 -132a7 15 0 1 1 -2 30', 'none', o(2.8)) + P.Fr(50, -120, 11, '#f3c7a3', '#ffffff', 3.6);
  // La tête, les nattes, le chapeau de paille.
  s += [-1, 1].map(g => [0, 1, 2].map(i => P.Fr(g * (39 + i * 4), -214 + i * 17, 11 - i, '#a7522a', '#c9c9c9', 3.4)).join('') + P.Fr(g * 51, -162, 6, '#4756c4', '#777777', 3)).join('');
  s += P.F('M-36 -252C-38 -204 -20 -192 0 -192C20 -192 38 -204 36 -252Z', '#f3c7a3', '#ffffff', 4.2) + P.F('M-36 -250C-30 -226 -14 -238 0 -246C14 -238 30 -226 36 -250L30 -272H-30Z', '#a7522a', '#c9c9c9', 3.6);
  s += P.F('M-74 -248C-50 -266 50 -266 74 -248C50 -238 -50 -238 -74 -248Z', '#f2d27a', '#ffffff', 4.2) + P.F('M-36 -254C-34 -304 34 -304 36 -254Q0 -264 -36 -254Z', '#f2d27a', '#ffffff', 4.2) + P.D('M-35 -262Q0 -272 35 -262', 9, '#4756c4', '#888888') + fleur(K, 26, -272).replace(/<path[^>]*>/, '');
  s += [-13, 13].map(x => K.ro(x, -222, 5, E, RIEN) + K.ro(x + 1.6, -224, 1.6, '#fff', RIEN)).join('') + L('M-10 -208Q0 -200 10 -208M0 -218Q4 -214 0 -212', 3.4) + [-22, 22].map(x => P.C(K.ov(x, -211, 6, 4, '#ee8f86', RIEN))).join('');
  // Le chien.
  s += K.g(132, 0, P.T('M26 -14Q50 -10 48 -34', 12, '#2f2f38', '#999999') + P.F('M-28 0C-34 -50 -18 -88 4 -88C30 -88 40 -40 32 0Z', '#2f2f38', '#999999', 4) + P.F('M-14 -2C-22 -40 -12 -70 0 -72C14 -68 16 -30 8 -2Z', '#ffffff', '#ffffff', 3.4) + [-14, 8].map(x => P.F(`M${x - 8} 2V-12Q${x} -20 ${x + 8} -12V2Z`, '#ffffff', '#ffffff', 3.4)).join('') + P.F('M-26 -116L-32 -144L-8 -132ZM22 -116L30 -140L6 -132Z', '#2f2f38', '#999999', 3.6) + P.F('M-28 -114C-28 -140 26 -140 26 -114C26 -98 16 -80 -1 -78C-18 -80 -28 -98 -28 -114Z', '#2f2f38', '#999999', 4) + P.F('M-6 -132H5C4 -112 14 -104 12 -92C8 -80 -10 -80 -14 -92C-16 -104 -6 -112 -6 -132Z', '#ffffff', '#ffffff', 3) + [-14, 14].map(x => K.ro(x, -112, 5.4, '#fff', o(2.6)) + K.ro(x + (x < 0 ? -1 : -2), -111, 2.6, E, RIEN)).join('') + K.ov(-1, -96, 6, 4.4, E, RIEN) + P.F('M-6 -86H5V-76Q0 -70 -6 -76Z', '#ee7f9f', '#cccccc', 2.8));
  return s; }

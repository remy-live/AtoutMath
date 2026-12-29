// YACK'À AJOUTER — une pyramide de dix caisses : chacune est la somme des deux qui la portent. Six sont pleines, quatre sont vides. On monte en ajoutant, on descend en soustrayant ; les numéros se lisent du haut vers le bas, si bien que la première lettre ne tombe qu'à la fin.
// ALLÉGÉE DEUX FOIS LE 29 DÉCEMBRE (sept à huit minutes à l'aveugle, c'était trop) : les caisses 5 et 6 sont déjà pleines (R et I, la fin du mot : S, A, F l'auraient fait deviner), et le coin de droite (−1/2 + 4/3 = 5/6) montre la règle. Restent quatre calculs, tous en sixièmes : 3 (1/3 − 1/2), 4 (11/6 − 1/3, en descendant), 2 (11/6 − 1/6), 1 (5/3 + 2/3).
// Les pièges ont leur étiquette : perdre un signe (1/6 et −5/6 pour la caisse 3), ajouter au lieu de descendre (13/6 pour la 4), ajouter hauts et bas (7/6 pour la 1). Unicité : verifier() déduit de proche en proche, à partir des seules caisses pleines, contrôle toute la pyramide ; chaque valeur a une étiquette et une seule. Les erreurs combinées ne font aucun mot.
import { FR, FRS, RIEN, casesA, cherche, colonne, crayon, exige, ligne, moins, n1, pareil, plus, signee, suite, vaut } from '../outils-7-03.mjs';
/** La pyramide, du sommet à la base : un nombre écrit, ou le numéro d'une caisse vide. Les caisses 5 et 6 sont pleines ET numérotées : leur lettre compte aussi. */
const PYRAMIDE = [[1], [2, [2, 3]], [[11, 6], 3, [5, 6]], [4, [1, 3], [-1, 2], [4, 3]]], NUMEROS = [[0, 0], [1, 0], [2, 1], [3, 0], [3, 1], [3, 3]];
const ETIQUETTES = [[[-1, 6], 'F'], [[3, 2], 'A'], [[7, 6], 'E'], [[4, 3], 'I'], [[1, 6], 'P'], [[7, 3], 'S'], [[13, 6], 'G'], [[5, 3], 'A'], [[1, 3], 'R'], [[-5, 6], 'C']];
const remplir = () => { const P = PYRAMIDE.map(r => r.map(c => Array.isArray(c) ? c : null)); let bouge = true; while (bouge) { bouge = false; for (let r = 0; r < 3; r++) for (let i = 0; i <= r; i++) { const [h, a, b] = [P[r][i], P[r + 1][i], P[r + 1][i + 1]]; if (h && a && !b) { P[r + 1][i + 1] = moins(h, a); bouge = true; } else if (h && b && !a) { P[r + 1][i] = moins(h, b); bouge = true; } else if (!h && a && b) { P[r][i] = plus(a, b); bouge = true; } else if (h && a && b) exige(pareil(h, plus(a, b)), 'une somme fausse'); } } exige(P.flat().every(Boolean), 'la pyramide ne se remplit pas'); return P; };
export default { nom: 'Yack’à ajouter !', reponse: 'SAFARI', dur: 2, maths: ['additionner et soustraire des fractions de signes différents'], mecanisme: 'une pyramide à monter et à descendre', monde: 'un col enneigé à l’aube, une pyramide de caisses et un yack qui en a vu d’autres', source: '4e, chapitre 3',
  police: 'poppins', polices: ['lilita-one'], C: { encre: '#1e2350', ciel: '#ffd9cf', glace: '#cfe4f5', neige: '#ffffff', montagne: '#8fa8dc', caisse: '#f0a04b', yack: '#8a5a44', rose: '#ef6f8b', corr: '#c4005a' },
  NB: { ciel: '#ffffff', glace: '#ffffff', montagne: '#ffffff', caisse: '#ffffff', yack: '#dddddd', rose: '#ffffff' },
  consigne: 'Chaque caisse est la somme des deux qui la portent. Remplis les vides (d’abord la caisse\u00a03) et simplifie. La luge donne les lettres des caisses 1\u00a0à\u00a06 : écris-les en bas.',
  pouce: 'On monte en ajoutant ; pour descendre à la caisse 4, on soustrait.',
  verifier: () => { const P = remplir(); PYRAMIDE.forEach((r, i) => r.forEach((c, j) => { if (!Array.isArray(c)) exige(NUMEROS[c - 1][0] === i && NUMEROS[c - 1][1] === j, 'un numéro mal placé'); })); return NUMEROS.map(([i, j]) => cherche(ETIQUETTES.map(([f, l]) => [[f[0] < 0 ? ['−' + -f[0], f[1]] : f], l]), P[i][j])).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, T = 'lilita-one', { F, Fr, Fq, C, D } = crayon(K, 4.5), E = K.encre;
    let s = K.fond(nb ? '#fff' : K.degrade('aube', [[0, '#b9d6f2'], [.28, '#ffd9cf'], [.5, '#fff0dc']]));
    // Les sommets, à facettes : la neige d'un côté, l'ombre de l'autre.
    const mont = (x, y, w, h, k = 1) => F(`M${x - w} ${y}L${x} ${y - h}L${x + w} ${y}Z`, c('montagne')) + C(K.p(`M${x} ${y - h}L${x + w} ${y}H${x + w * .1}Z`, '#6f88c4', RIEN)) + F(`M${x} ${y - h}L${x + w * .36 * k} ${y - h * (1 - .36 * k)}L${x + w * .16 * k} ${y - h * (1 - .28 * k)}L${x + w * .02 * k} ${y - h * (1 - .44 * k)}L${x - w * .16 * k} ${y - h * (1 - .3 * k)}L${x - w * .36 * k} ${y - h * (1 - .36 * k)}Z`, '#ffffff');
    // Le premier sommet est large et sa neige courte : les cornes du yack se découpent en entier sur le bleu, sans croiser une arête.
    s += mont(205, 860, 545, 462, .55) + mont(940, 860, 310, 390) + mont(600, 860, 380, 350);
    s += F('M-40 860Q250 812 520 850T1090 836V1640H-40Z', nb ? '#fff' : '#f4f9ff') + C(K.p('M-40 1090Q300 1040 560 1080T1090 1060V1640H-40Z', c('glace'), RIEN));
    s += K.t(68, 108, 'Yack’à ajouter !', 112, { F: T, a: 'start', f: nb ? '#fff' : c('rose'), q: `stroke="${E}" stroke-width="${nb ? 7 : 12}" stroke-linejoin="round" paint-order="stroke"` });
    s += Fq(890, 58, 92, 72, '#ffffff', 14) + K.t(936, 96, K.n, 54, { w: 700 }) + suite(3, i => K.g(904 + i * 33, 158, flocon(K, i < K.dur))).join('');
    s += K.consigne(66, 188, 900, 200, { z: 42, w: 600, lh: 1.16, v: 'top' });
    // ── Le yack. ──
    s += K.g(207, 920, yack(K), 1.05);
    // ── La pyramide. ──
    const P = remplir(), W = 154, H = 126, X0 = 372, Y0 = 906;
    PYRAMIDE.forEach((r, i) => r.forEach((q, j) => { const x = X0 + (3 - i) * W / 2 + j * W, y = Y0 - (4 - i) * H, v = Array.isArray(q); s += Fq(x, y, W, H, c('caisse'), 4) + C(D(`M${x + 8} ${y + 12}H${x + W - 8}M${x + 8} ${y + H - 12}H${x + W - 8}`, 3, '#c9762a')) + [[10, 10], [W - 10, 10], [10, H - 10], [W - 10, H - 10]].map(([u, w]) => K.ro(x + u, y + w, 3, E, RIEN)).join('');
      const n = NUMEROS.findIndex(([a, b]) => a === i && b === j) + 1; if (v) s += signee(K, x + W / 2 + (n ? 12 : 0), y + H / 2, q, 44, { w: 600, ec: .56 }) + (n ? Fr(x + 24, y + 26, 27, '#ffffff', '#ffffff', 4) + K.t(x + 24, y + 28, n, 36, { w: 700 }) : ''); else s += Fq(x + 27, y + 7, W - 38, H - 14, '#ffffff', 6) + Fr(x + 24, y + 26, 27, '#ffffff', '#ffffff', 4) + K.t(x + 24, y + 28, q, 36, { w: 700 }) + K.corr(signee(K, x + 90, y + H / 2, P[i][j], 38, { w: 600, ec: .56, f: K.ROUGE })); }));
    // ── La luge et ses étiquettes. ──
    s += D('M66 1186H1000Q1034 1186 1034 1156M66 1186Q44 1186 44 1170', 13, nb ? '#111' : '#1e2350') + Fq(58, 948, 934, 222, nb ? '#fff' : c('rose'), 12);
    ETIQUETTES.forEach(([f, l], i) => { const x = 70 + (i % 5) * 183, y = 961 + Math.floor(i / 5) * 101; s += Fq(x, y, 177, 94, '#ffffff', 8, '#ffffff', 3.6) + signee(K, x + 60, y + 47, f, 38, { w: 600, ec: .56 }) + K.t(x + 134, y + 49, l, 47, { w: 700 });
      if (NUMEROS.some(([a, b]) => pareil(P[a][b], f))) s += K.corr(K.r(x + 4, y + 4, 169, 86, 'none', 6, K.o(6, '', K.ROUGE))); });
    // ── Les cases. ──
    s += suite(6, i => Fr(136 + i * 156, 1274, 28, '#ffffff') + K.t(136 + i * 156, 1276, i + 1, 40, { w: 700 })).join('') + casesA(K, suite(6, i => [80 + i * 156, 1318]), { cote: 112, rx: 10, z: 86, e: 5 });
    return s + K.pied({ z: 19, w: 500 }); },
  etapes: [`Caisse 3 : ${FR(1, 3)} − ${FR(1, 2)} = ${FRS(-1, 6)} (F). Caisse 4 : on descend, donc on soustrait, ${FR(11, 6)} − ${FR(1, 3)} = ${FR(9, 6)} = ${FR(3, 2)} (A).`, `Caisse 2 : ${FR(11, 6)} − ${FR(1, 6)} = ${FR(10, 6)} = ${FR(5, 3)} (A). Caisse 1 : ${FR(5, 3)} + ${FR(2, 3)} = ${FR(7, 3)} (S).`, `Les caisses 5 et 6 étaient déjà pleines, avec ${FR(1, 3)} (R) et ${FR(4, 3)} (I). Le mot est SAFARI.`] };
function flocon(K, p) { return suite(3, i => K.g(0, 0, K.p('M0 -14V14M-5 -10L0 -5L5 -10M-5 10L0 5L5 10', 'none', K.o(p ? 3.6 : 2.2, '', p ? (K.nb ? '#111' : K.c('rose')) : K.nb ? '#999' : '#8fa8dc')), 1, i * 60)).join(''); }
/** Le yack, de face, la frange sur les yeux ; ses sabots en y = 0, haut de 380. */
function yack(K) { const nb = K.nb, { F, Fr, Fv, Fq, D, C } = crayon(K, 4.5), P = K.c('yack'), f = '#6b4234', cr = nb ? '#ffffff' : '#f6e3c8'; let s = '';
  s += [-1, 1].map(g => Fq(g * 62 - 20, -46, 40, 46, f, 8, '#bbbbbb')).join('');
  // La toison, en longues mèches jusqu'au sol.
  s += F('M-128 -220C-150 -160 -150 -90 -142 -26L-122 -44L-112 -14L-90 -40L-74 -10L-54 -38L-34 -8L-14 -36L8 -6L28 -36L48 -8L68 -40L86 -10L104 -42L122 -14L142 -26C150 -90 150 -160 128 -220C90 -290 -90 -290 -128 -220Z', P, '#e6e6e6') + D('M-110 -150Q-116 -110 -108 -74M-70 -120Q-78 -90 -70 -56M70 -120Q78 -90 70 -56M110 -150Q116 -110 108 -74', 4, f, '#999999');
  // Les cornes, les oreilles, la tête.
  s += [-1, 1].map(g => F(`M${g * 58} -270C${g * 120} -270 ${g * 138} -320 ${g * 116} -366C${g * 110} -326 ${g * 90} -308 ${g * 48} -304Z`, cr) + F(`M${g * 74} -262C${g * 104} -272 ${g * 126} -254 ${g * 128} -238C${g * 108} -228 ${g * 86} -232 ${g * 72} -244Z`, P, '#dddddd')).join('');
  s += F('M-76 -268C-76 -316 76 -316 76 -268C76 -224 66 -190 60 -166C52 -132 -52 -132 -60 -166C-66 -190 -76 -224 -76 -268Z', P, '#e6e6e6') + F('M-58 -186C-58 -216 58 -216 58 -186C62 -140 34 -124 0 -124S-62 -140 -58 -186Z', cr) + [-1, 1].map(g => K.ov(g * 24, -178, 7, 10, K.encre, RIEN)).join('') + D('M-26 -146Q0 -140 26 -152', 4.4);
  // La fleur qu'il mâche, la frange, un œil qui dépasse.
  s += D('M26 -150Q48 -148 64 -164', 4, '#3f9d6b', '#777777') + K.g(72, -172, suite(5, i => K.g(0, 0, Fv(0, -11, 7, 9, '#ef6f8b', '#ffffff', 3), 1, i * 72)).join('') + Fr(0, 0, 6, '#ffd257', '#ffffff', 3));
  s += Fr(34, -232, 13, '#ffffff', '#ffffff', 4) + K.ro(37, -229, 6, K.encre, RIEN);
  s += F('M-84 -276C-80 -330 80 -330 84 -276L70 -236L56 -258L44 -240L28 -262L12 -218L-4 -246L-20 -206L-36 -236L-54 -204L-64 -240L-78 -226Z', f, '#bbbbbb') + D('M-40 -300Q-46 -270 -38 -246M0 -306Q-4 -280 2 -256M40 -300Q46 -276 40 -258', 3.4, '#4a2c22', '#888888');
  // La clochette.
  return s + D('M-52 -118Q0 -92 52 -118', 9, nb ? '#111' : '#ef6f8b') + F('M-20 -98H20L28 -62H-28Z', '#ffd257') + Fr(0, -60, 8, K.encre, '#777777', 3); }

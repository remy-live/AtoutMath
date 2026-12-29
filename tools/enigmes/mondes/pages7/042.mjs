// EXPOSANT OU FACTEUR ? — trois colonnes d'enseignes : l'écriture (3⁴), le calcul écrit en entier (3 × 3 × 3 × 3), la valeur (81). Deux traits à la règle par enseigne, et la lettre est au bout.
// Les pièges : 3⁴ et 4³ confondus, 3⁴ pris pour 3 × 4 = 12, 2⁵ pour 10 ; 7 (on a ajouté) et 16 (un facteur oublié) attendent aussi. Toutes les suites de ces erreurs ont été passées au dictionnaire : aucun autre mot.
// Unicité : verifier() calcule chaque enseigne et cherche, dans les deux autres colonnes, la seule qui ait la même valeur.
import { RIEN, crayon, doux, ecrit, exige, pareil, rect, seul, signes, suite } from '../outils-7-05.mjs';
const GAUCHE = ['3^4', '4^3', '3 × 4', '2^5', '5^2', '2 × 5'], MILIEU = ['4 + 4 + 4', '2 × 2 × 2 × 2 × 2', '3 × 3 × 3 × 3', '5 + 5', '4 × 4 × 4', '5 × 5'], DROITE = [['81', 'D'], ['12', 'L'], ['16', 'A'], ['32', 'M'], ['64', 'O'], ['10', 'N'], ['7', 'R'], ['25', 'E']];
const milieu = (g) => seul(MILIEU, m => pareil(m, g), 'écriture complète de ' + g), droite = (g) => seul(DROITE, ([v]) => pareil(v, g), 'valeur de ' + g);
export default { nom: 'Exposant ou facteur ?', reponse: 'DOLMEN', dur: 1, maths: ['distinguer une puissance (facteurs égaux) d’un produit de deux nombres'], mecanisme: 'trois colonnes d’enseignes à relier', monde: 'une façade au crépuscule couverte d’enseignes, des papillons de nuit à lunettes noires', source: '4e, chapitre 5',
  police: 'barlow-condensed', polices: ['tilt-neon'], C: { encre: '#1d1238', nuit: '#33205f', mur: '#f7c9b6', mur2: '#efb49f', plaque: '#1f1440', rose: '#ff5fa2', menthe: '#4ff0c4', jaune: '#ffd84d', creme: '#fff3e4', corr: '#d3002f' },
  NB: { nuit: '#ffffff', mur: '#ffffff', mur2: '#eeeeee', plaque: '#ffffff', rose: '#111111', menthe: '#111111', jaune: '#111111', creme: '#ffffff' },
  consigne: 'Relie chaque enseigne de gauche au calcul qui veut dire la même chose, puis à son résultat. Écris la lettre en bas, sous la même enseigne.',
  pouce: 'L’exposant compte les facteurs. Dans une multiplication, qui compte quoi ?',
  verifier: () => { exige(new Set(GAUCHE.map(milieu)).size === 6, 'une enseigne du milieu sert deux fois'); return GAUCHE.map(g => droite(g)[1]).join(''); },
  marque: (K, i) => ecrit(K, 0, 0, GAUCHE[i], 52, { w: 700, f: K.nb ? '#111' : K.c('creme') }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, { F, Fr, Fq, D, C } = crayon(K, 4), Y0 = 392, H = 830;
    let s = K.fond(nb ? '#fff' : K.degrade('soir', [[0, '#1c1145'], [.22, '#5a2f86'], [.3, '#a8488f']]));
    s += C(suite(70, i => [(i * 397) % 1050, 8 + (i * 131) % 330, i]).filter(([x, y]) => y < 44 || x > 862 && y < 330 || x < 52).map(([x, y, i]) => K.ro(x, y, 1.6 + (i % 3) * .7, '#ffe9f3', RIEN)).join(''));
    // L'immeuble : sa corniche, son mur nu entre les enseignes (le crayon y passe), la rue.
    s += Fq(20, Y0 - 34, 1010, 1300, c('mur'), 0) + Fq(4, Y0 - 52, 1042, 30, c('mur2'), 4) + C(suite(46, i => { const x = 34 + (i * 173) % 940, y = Y0 + 6 + (i * 97) % (H - 20); return K.p(`M${x} ${y}h34m-20 12h30`, 'none', K.o(3, 'opacity=".5"', c('mur2'))); }).join(''));
    s += Fq(-40, 1236, 1130, 420, c('nuit'), 0) + C(K.r(-40, 1236, 1130, 12, '#5a3b92', 0, RIEN));
    // ── Le titre, tube allumé ; les ampoules, le numéro. ──
    const tube = (x, y, t, z, f, o = {}) => nb ? K.t(x, y, t, z, { F: 'tilt-neon', a: 'start', f: '#111', ...o }) : `<g ${K.fx.lueur(9, f)}>${K.t(x, y, t, z, { F: 'tilt-neon', a: 'start', f: '#fff4fb', ...o })}</g>`;
    s += tube(66, 98, 'Exposant ou facteur ?', 80, '#ff2f8a');
    s += Fq(890, 58, 94, 76, c('plaque'), 14) + K.t(937, 95, K.n, 54, { w: 700, f: nb ? '#111' : c('jaune') });
    s += K.consigne(66, 158, 800, 156, { z: 42, w: 500, lh: 1.16, v: 'center', f: nb ? '#111' : c('creme') });
    s += signes(K, 888, 178, 48, (p) => K.ro(0, 0, 15, p ? (nb ? '#444' : c('jaune')) : nb ? '#fff' : c('nuit'), K.o(3.4, '', nb ? '#111' : c('creme'))) + K.p('M-6 15h12v9h-12z', nb ? '#fff' : c('creme'), K.o(2.6, '', nb ? '#111' : c('creme'))));
    // ── Les trois colonnes. ──
    const G = [66, 262], M = [396, 690], R = [812, 984], yg = (i) => Y0 + 60 + i * 140, yd = (i) => Y0 + 46 + i * 104.5, forme = { fleche: (x, X, a, b) => doux([[x, a], [X - 34, a], [X, (a + b) / 2, 5], [X - 34, b], [x, b]], 14), barre: (x, X, a, b) => rect(x, a, X - x, b - a, 16), ecu: (x, X, a, b) => doux([[x, (a + b) / 2, 5], [x + 26, a], [X, a], [X, b], [x + 26, b]], 14) },
      plaque = (x, X, y, h, f, q) => { const d = forme[q]; return C(K.g(6, 8, K.p(d(x, X, y - h / 2, y + h / 2), E, `${RIEN} opacity=".28"`))) + F(d(x, X, y - h / 2, y + h / 2), c('plaque'), '#ffffff', 4) + C(q === 'barre' ? [-1, 1].map(g => suite(17, k => K.ro(x + 19 + k * (X - x - 38) / 16, y + g * (h / 2 - 11), 4.6, k % 2 ? c('jaune') : f, RIEN)).join('')).join('') : K.p(d(x + 9, X - (q === 'fleche' ? 12 : 8), y - h / 2 + 9, y + h / 2 - 9), 'none', K.o(3.4, '', f))); }, plot = (x, y) => K.ro(x, y, 10, '#ffffff', K.o(4));
    let T = '';
    s += GAUCHE.map((g, i) => plaque(...G, yg(i), 108, c('rose'), 'fleche') + ecrit(K, 152, yg(i) + 1, g, 68, { w: 700, f: nb ? '#111' : '#ffd9ea' })).join('') + MILIEU.map((m, i) => plaque(...M, yg(i), 96, c('menthe'), 'barre') + K.t(543, yg(i) - 1, m, 46, { w: 600, f: nb ? '#111' : '#d9fff4' })).join('') + DROITE.map(([v, l], i) => plaque(...R, yd(i), 88, c('jaune'), 'ecu') + K.t(866, yd(i) - 1, v, 54, { w: 700, f: nb ? '#111' : '#fff2bf' }) + K.ro(940, yd(i), 31, '#ffffff', K.o(3.6)) + K.t(940, yd(i) - 1, l, 48, { w: 800, f: '#1d1238' })).join('');
    GAUCHE.forEach((g, i) => { const m = MILIEU.indexOf(milieu(g)), d = DROITE.indexOf(droite(g)); T += K.li(G[1], yg(i), M[0], yg(m), 7).replace(`stroke="${E}"`, `stroke="${nb ? '#555' : K.ROUGE}"`) + K.li(M[1], yg(m), R[0], yd(d), 7).replace(`stroke="${E}"`, `stroke="${nb ? '#555' : K.ROUGE}"`); });
    s += K.corr(T) + GAUCHE.map((g, i) => plot(G[1], yg(i))).join('') + MILIEU.map((m, i) => plot(M[0], yg(i)) + plot(M[1], yg(i))).join('') + DROITE.map((d, i) => plot(R[0], yd(i))).join('');
    // Deux papillons de nuit, fascinés, lunettes noires sur le nez.
    s += K.g(948, 306, papillon(K, crayon(K, 3.6)), .82, 12) + K.g(700, 310, papillon(K, crayon(K, 3.6)), .48, -12);
    // ── La vitrine : les cases, sous leur enseigne. ──
    s += K.cases(1352, { cote: 112, jeu: 48, rx: 10, marque: 42, z: 88, dessin: (x, y, k) => K.r(x - 6, y - 6, k + 12, k + 12, nb ? '#fff' : c('rose'), 14, K.o(4)) + K.r(x, y, k, k, '#ffffff', 10, K.o(3.6)) });
    return s + K.pied({ w: 600, z: 22, f: nb ? '#111' : c('creme') }); },
  etapes: ['L’exposant dit combien de facteurs on écrit.', '3 × 3 × 3 × 3 = 81 (D) et 4 × 4 × 4 = 64 (O). Mais 3 × 4, c’est une addition répétée, 4 + 4 + 4 = 12 (L).', '2 × 2 × 2 × 2 × 2 = 32 (M) et 5 × 5 = 25 (E). Et 2 × 5, c’est 5 + 5 = 10 (N). Le mot est DOLMEN.'] };
/** Un papillon de nuit, ailes grandes ouvertes ; 200 de large. */
function papillon(K, { F, Fr, D, C }) { const nb = K.nb, a = '#c9b3e6', b = '#a68acb'; let s = [-1, 1].map(g => K.g(0, 0, F('M10 -14C40 -66 92 -74 102 -48C108 -22 74 4 22 6Z', a) + F('M12 4C50 2 74 22 66 46C56 66 26 50 8 22Z', b, '#dddddd') + K.ro(68, -38, 11, nb ? '#fff' : '#ffd84d', K.o(3)) + D('M36 -30L52 -22M44 26L52 34', 3), 1, 0, g)).join('');
  s += [-1, 1].map(g => D(`M${g * 8} -34Q${g * 14} -62 ${g * 34} -66M${g * 14} -50l${g * 12} 2M${g * 20} -58l${g * 12} 2`, 3.6)).join('') + F('M-13 -10C-15 24 -8 50 0 54C8 50 15 24 13 -10Z', '#8a6cb8', '#dddddd') + D('M-12 14h24M-11 28h22', 3) + Fr(0, -22, 21, '#e2d3f5');
  return s + F('M-23 -29H23V-22Q20 -10 10 -11Q3 -12 0 -21Q-3 -12 -10 -11Q-20 -10 -23 -22Z', '#1d1238', '#222222', 3) + D('M-7 -7q7 6 14 0', 3) + C(K.p('M-17 -25l7 0M8 -25l6 0', 'none', K.o(3, '', '#ff9fc8'))); }

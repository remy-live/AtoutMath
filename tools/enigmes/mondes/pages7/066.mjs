// COMPRESSION MAXIMALE — factoriser jusqu'au bout : le plus grand facteur commun de chaque voiture, un nombre, x, ou les deux. La voiture de l'exemple montre un cube entièrement compressé.
// Les pièges : s'arrêter en route (5x² + 10x = 5(x² + 2x), ou x(5x + 10)), croire que x se sort toujours (7x + 7). Chaque facteur incomplet est sur un bouton, avec une lettre qui ne va pas.
// Unicité : verifier() calcule le plus grand facteur commun des termes dessinés et exige un seul bouton. Toutes les suites où l'on s'arrête en route ont été passées au dictionnaire : aucun autre mot.
import { RIEN, commun, crayon, ex, exige, pareil, pench, poly, seul, signes, suite, titre } from '../outils-7-07.mjs';
const VOITURES = ['5x² + 10x', '12x − 8', '7x + 7', '6x² + 9x', 'x² + 4x', '10x − 15'], EXEMPLE = ['8x² + 4x', '4x', '(2x + 1)'];
const BOUTONS = [['2', 'T'], ['3', 'O'], ['4', 'A'], ['5', 'E'], ['6', 'P'], ['7', 'R'], ['x', 'R'], ['2x', 'I'], ['3x', 'B'], ['4x', 'U'], ['5x', 'M'], ['7x', 'N']];
const facteur = (e) => { const { nombre, lettres } = commun(e); return (nombre === 1 && lettres ? '' : nombre) + lettres; }, bouton = (e) => seul(BOUTONS, ([f]) => f === facteur(e), 'bouton de ' + e);
export default { nom: 'Compression maximale', reponse: 'MARBRE', dur: 2, maths: ['factoriser avec le plus grand facteur commun'], mecanisme: 'compresser jusqu’au dernier facteur', monde: 'une casse au couchant, des voitures empilées, une presse et un chihuahua de garde', source: '4e, chapitre 7',
  police: 'rubik', polices: ['black-ops-one'], C: { encre: '#23132e', ciel: '#ff9a6c', tas: '#7c3358', sol: '#3a2140', jaune: '#ffce2e', creme: '#fff4de', menthe: '#8fe0c2', rose: '#ff9db0', azur: '#9ad3f5', acier: '#b9c3d1', corr: '#c4002f' },
  NB: { ciel: '#ffffff', tas: '#ffffff', sol: '#ffffff', jaune: '#ffffff', creme: '#ffffff', menthe: '#ffffff', rose: '#ffffff', azur: '#ffffff', acier: '#ffffff' },
  consigne: 'Factorise chaque voiture au maximum : sors le plus grand facteur commun possible. Écris la lettre du bouton qui porte ce facteur.',
  pouce: 'Dans ta parenthèse, reste-t-il un facteur commun ? Alors la presse n’a pas fini.',
  verifier: () => { exige(pareil(EXEMPLE[0], EXEMPLE[1] + EXEMPLE[2]) && facteur(EXEMPLE[0]) === EXEMPLE[1], 'l’exemple'); exige(new Set(BOUTONS.map(b => b[0])).size === 12 && VOITURES.every(v => Object.keys(poly(v)).length === 2), 'les boutons'); return VOITURES.map(v => bouton(v)[1]).join(''); },
  marque: (K, i) => K.ro(0, 0, 25, K.nb ? '#fff' : K.c('jaune'), K.o(3.8)) + K.t(0, 1, i + 1, 40, { w: 900 }),
  feuille(K) { const nb = K.nb, c = K.c, cr = crayon(K, 4), { F, Fq, Fr, D, C, O } = cr;
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#ff7a5c'], [.35, '#ffb27a'], [.62, '#ffd9a0']]));
    s += C(K.ro(840, 560, 190, '#ffe7b0', RIEN)) + O('M-40 700L40 640L90 660L150 590L240 610L300 540L380 560L430 640L520 600L600 650L690 560L770 590L830 520L910 560L960 640L1090 600V1100H-40Z', '#b5486a') + O('M-40 860L60 800L160 830L260 760L360 800L520 740L640 810L780 750L900 800L1090 760V1200H-40Z', '#7c3358');
    // ── Le portique et son titre, la consigne. ──
    s += Fq(-40, 36, 1130, 116, c('jaune'), 0, '#ffffff', 5) + C(K.dans('bande', '<path d="M-40 38H1090V56H-40ZM-40 132H1090V150H-40Z"/>', suite(34, i => `<path d="M${-60 + i * 36} 152l40 -116h18l-40 116Z" fill="#23132e"/>`).join(''))) + K.t(66, 97, 'Compression maximale', 63, { F: 'black-ops-one', a: 'start' });
    s += Fr(934, 95, 41, c('creme')) + K.t(934, 97, K.n, 46, { w: 900 });
    s += K.consigne(66, 164, 918, 160, { z: 42, w: 600, lh: 1.18 });
    const bouton_ = (x, y, f, l) => Fr(x - 28, y, 43, c('acier'), '#ffffff', 4) + Fr(x - 28, y - 2, 36, c('creme'), '#ffffff', 3.6) + ex(K, x - 28, y - 1, f, 42, { w: 800 }) + Fq(x + 20, y - 28, 50, 56, c('jaune'), 8, '#ffffff', 3.6) + K.t(x + 45, y + 1, l, 42, { w: 900 });
    // ── L'exemple : une voiture, la presse, le cube. ──
    s += Fq(56, 332, 938, 152, c('creme'), 14, '#ffffff', 4.4) + K.t(76, 410, 'Exemple', 36, { a: 'start', w: 800 });
    s += K.g(340, 466, voiture(K, cr, 1, c('acier'), .69, .9)) + ex(K, 340, 421, EXEMPLE[0], 36, { w: 700 });
    s += [455, 762].map(x => D(`M${x} 414H${x + 20}`, 9) + F(`M${x + 16} 398L${x + 40} 414L${x + 16} 430Z`, K.encre, '#111111')).join('');
    s += K.g(508, 350, F('M0 14L16 0H242L226 14ZM226 14L242 0V100L226 114Z', nb ? '#dddddd' : '#8e9bb0', '#dddddd') + Fq(0, 14, 226, 100, c('acier'), 0) + D('M10 30L34 24L60 34L96 22L130 32M150 24L180 32L216 26M12 100L50 104L88 96L120 104M150 98L186 104L216 97', 3, '#7d8aa0', '#999999')) + ex(K, 621, 416, EXEMPLE[1] + EXEMPLE[2], 42, { w: 800 });
    s += bouton_(888, 414, ...BOUTONS.find(b => b[0] === EXEMPLE[1]));
    // ── Six voitures empilées, sans ordre ni couleur qui parle. ──
    const T = [c('rose'), c('azur'), c('jaune'), c('menthe')], P = [[250, 664], [806, 664], [250, 832], [806, 832], [250, 1000], [806, 1000]];
    s += O('M-40 1000H1090V1640H-40Z', '#3a2140') + D('M-40 1004H1090', 5);
    s += [78, 422, 634, 978].map(x => Fq(x - 7, 520, 14, 484, nb ? '#dddddd' : '#5b3a63', 0, '#dddddd', 3.6)).join('') + [664, 832].flatMap(y => [66, 622].map(x => Fq(x, y, 368, 16, c('jaune'), 3, '#ffffff', 4))).join('');
    s += K.g(528, 1000, chien(K, cr), .96);
    s += [4, 5, 2, 3, 0, 1].map(i => { const [x, y] = P[i], b = bouton(VOITURES[i]); return K.g(x, y, voiture(K, cr, [0, 2, 1, 0, 2, 1][i], T[[0, 3, 1, 2, 3, 1][i]], 1.12), 1) + ex(K, x, y - 57, VOITURES[i], 47, { w: 700 }) + Fr(x - 152, y - 104, 26, c('jaune'), '#ffffff', 3.8) + K.t(x - 152, y - 103, i + 1, 40, { w: 900 }) + K.corr(K.r(x + 64, y - 146, 100, 54, '#ffffff', 10, K.o(4.4, '', K.ROUGE)) + ex(K, x + 114, y - 118, b[0], 44, { w: 800, f: K.ROUGE })); }).join('');
    // ── Le pupitre de la presse. ──
    s += Fq(40, 1024, 970, 268, nb ? '#ffffff' : '#5b3a63', 16, '#ffffff', 4.6);
    s += BOUTONS.map(([f, l], i) => { const x = 135 + (i % 6) * 156, y = 1092 + Math.floor(i / 6) * 128, k = VOITURES.findIndex(v => bouton(v)[0] === f); return bouton_(x, y, f, l) + K.corr(k < 0 ? '' : K.ro(x - 28, y, 48, 'none', K.o(7, '', nb ? '#555' : '#ff3b6b'))); }).join('');
    // ── Les cases. ──
    s += K.cases(1372, { cote: 108, jeu: 28, x: 480, marque: 33, rx: 8, z: 84, dessin: (x, y, k) => K.r(x, y, k, k, '#ffffff', 8, K.o(4.6)) });
    s += signes(K, 944, 1352, 46, (p) => K.r(-19, -19, 38, 38, p ? (nb ? '#111' : c('jaune')) : 'none', 4, K.o(4, '', nb ? '#111' : c('jaune'))), true);
    return s + K.pied({ w: 600, z: 19, f: nb ? '#111' : '#fff4de' }); },
  etapes: ['On sort le plus grand nombre qui divise les deux termes, et x si les deux termes en ont un.', '5x² + 10x = 5x(x + 2) (M) ; 12x − 8 = 4(3x − 2) (A) ; 7x + 7 = 7(x + 1) (R) ; 6x² + 9x = 3x(2x + 3) (B) ; x² + 4x = x(x + 4) (R) ; 10x − 15 = 5(2x − 3) (E).', 'Avec 5(x² + 2x), la presse s’arrête trop tôt : x se sort encore. Le mot est MARBRE.'].map(pench) };
/** Une voiture de profil, un peu fatiguée ; le bas de ses roues en (0, 0), 330 de large ; g : la carrosserie (0 berline, 1 coccinelle, 2 pick-up). */
function voiture(K, { F, Fr, D }, g, f, k = 1, ky = k) { const nb = K.nb, v = nb ? '#ffffff' : '#fff9ea';
  const roue = (x) => Fr(x, -18, 22, nb ? '#888888' : '#23132e', '#777777') + Fr(x, -18, 9, '#ffffff', '#ffffff', 3);
  const corps = [() => F('M-96 -74L-62 -122H46L92 -74Z', f) + F('M-80 -76L-54 -112H-12V-76ZM0 -76V-112H40L74 -76Z', v, '#ffffff', 3.4) + F('M-146 -34V-62Q-144 -76 -126 -76H112Q146 -76 148 -52V-34Q148 -24 138 -24H-136Q-146 -24 -146 -34Z', f),
    () => F('M-88 -72C-74 -138 66 -138 84 -72Z', f) + F('M-70 -76C-62 -114 -36 -120 -10 -120V-76ZM4 -76V-120C34 -120 58 -112 66 -76Z', v, '#ffffff', 3.4) + F('M-144 -34C-146 -66 -120 -76 -92 -76H96C126 -76 146 -64 146 -34Q146 -24 136 -24H-134Q-144 -24 -144 -34Z', f),
    () => F('M-134 -74L-118 -122H-30V-74Z', f) + F('M-116 -76L-104 -112H-44V-76Z', v, '#ffffff', 3.4) + D('M-22 -88H146M20 -88V-76M80 -88V-76', 6) + F('M-148 -34V-60Q-146 -76 -130 -76H148V-34Q148 -24 138 -24H-138Q-148 -24 -148 -34Z', f)][g]();
  return K.g(0, 0, roue(-92) + roue(92) + corps + Fr(g === 2 ? -140 : 140, -58, 7, nb ? '#ffffff' : '#fff0a8', '#ffffff', 3) + D('M-150 -30h14M138 -30h14', 6, '#8e9bb0', '#777777'), 1, 0, 1).replace('scale(1 1)', `scale(${k} ${ky})`); }
/** Le chihuahua de garde, assis, collier à pointes, et sa pancarte ; ses pattes en (0, 0), haut de 260. */
function chien(K, { F, Fr, Fq, D }) { const nb = K.nb, p = nb ? '#ffffff' : '#ffd9a6', q = nb ? '#ffffff' : '#fff4de', r = nb ? '#dddddd' : '#ff9db0';
  let s = D('M46 -30C76 -36 78 -66 66 -78', 16) + D('M46 -30C76 -36 78 -66 66 -78', 8, '#ffd9a6', '#ffffff') + F('M-46 0C-60 -60 -34 -112 0 -112S60 -60 46 0Z', p) + F('M-22 0C-28 -40 -18 -84 0 -84S28 -40 22 0Z', q, '#ffffff', 3) + F('M-50 0C-54 -14 -18 -16 -16 0ZM16 0C18 -16 54 -14 50 0Z', p);
  s += F('M-40 -156C-86 -204 -98 -238 -92 -250C-64 -250 -28 -218 -12 -186Z', p) + F('M-50 -172C-74 -202 -82 -224 -80 -234C-62 -228 -40 -208 -28 -190Z', r, '#dddddd', 3) + F('M40 -156C86 -204 98 -238 92 -250C64 -250 28 -218 12 -186Z', p) + F('M50 -172C74 -202 82 -224 80 -234C62 -228 40 -208 28 -190Z', r, '#dddddd', 3);
  s += F('M0 -200C40 -200 56 -172 52 -148C48 -122 24 -106 0 -106S-48 -122 -52 -148C-56 -172 -40 -200 0 -200Z', p) + Fr(-24, -156, 15, '#ffffff', '#ffffff', 3.4) + Fr(24, -156, 15, '#ffffff', '#ffffff', 3.4) + K.ro(-21, -154, 7, K.encre, RIEN) + K.ro(21, -154, 7, K.encre, RIEN) + D('M-42 -178L-12 -170M42 -178L12 -170', 6) + F('M-9 -138H9L0 -128Z', K.encre, '#111111', 3) + D('M0 -128V-122M-16 -114Q0 -128 16 -114', 4) + F('M-13 -118l4 9l4 -10ZM13 -118l-4 9l-4 -10Z', '#ffffff', '#ffffff', 2.4);
  s += D('M-34 -104Q0 -82 34 -104', 16) + D('M-34 -104Q0 -82 34 -104', 8, '#ff5a6e', '#999999') + [[-26, -95, 14], [0, -88, 0], [26, -95, -14]].map(([x, y, a]) => K.g(x, y, F('M-6 0L0 13L6 0Z', '#ffffff', '#ffffff', 2.6), 1, a)).join('');
  void Fq; return s; }

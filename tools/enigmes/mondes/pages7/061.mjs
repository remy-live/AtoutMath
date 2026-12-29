// COUP DE VENT — un parapluie à l'endroit porte une expression avec des parenthèses ; le vent le retourne, et l'expression se développe. Douze parapluies retournés : les cinq bons et sept erreurs d'élèves.
// Les pièges : ne multiplier que le premier terme (4(2x + 5) = 8x + 5), oublier que « moins par moins » donne plus (−2(x − 3) = −2x − 6), ajouter au lieu de multiplier (−3x + 4).
// Unicité : verifier() développe chaque expression dessinée et exige un seul parapluie retourné égal pour tous les x. Les 71 autres suites ont été passées au dictionnaire : aucun autre mot.
import { RIEN, cerne, crayon, ecris, ex, exige, pareil, pench, seul, signes, suite, titre } from '../outils-7-07.mjs';
const FERMES = ['−2(x − 3)', '4(2x + 5)', '−3(x + 4)', '−5(2x − 1)', '3(x − 2)'];
const RETOURNES = [['8x + 5', 'F'], ['−3x + 12', 'H'], ['−2x + 6', 'D'], ['3x − 2', 'G'], ['−10x − 5', 'U'], ['3x − 6', 'A'], ['−3x − 12', 'L'], ['−2x − 3', 'O'], ['−10x + 5', 'T'], ['−3x + 4', 'R'], ['8x + 20', 'E'], ['−2x − 6', 'B']];
const bon = (e) => seul(RETOURNES, ([d]) => pareil(e, d), e);
export default { nom: 'Coup de vent', reponse: 'DELTA', dur: 1, maths: ['développer avec la distributivité, signes « − » compris'], mecanisme: 'le parapluie retourné qui a la même valeur', monde: 'un port un jour de tempête, des parapluies retournés et une oie en ciré qui s’envole', source: '4e, chapitre 7',
  police: 'nunito', polices: ['faster-one'], C: { encre: '#10263a', ciel: '#2f7688', ciel2: '#a8d8d2', corail: '#e8503f', ambre: '#ffc145', creme: '#fff6e3', menthe: '#d3f0e4', quai: '#1d4a5e', bec: '#f58a2c', corr: '#c4004f' },
  NB: { ciel: '#ffffff', ciel2: '#ffffff', corail: '#ffffff', ambre: '#ffffff', creme: '#ffffff', menthe: '#ffffff', quai: '#ffffff', bec: '#cccccc' },
  consigne: 'Le vent retourne chaque parapluie et développe son expression. Écris la lettre du bon parapluie retourné.',
  pouce: 'Le nombre devant la parenthèse multiplie les DEUX termes. Et moins par moins ?',
  verifier: () => { exige(RETOURNES.every(([d]) => ecris(d) === d), 'un parapluie retourné n’est pas réduit'); return FERMES.map(e => bon(e)[1]).join(''); },
  marque: (K, i) => K.ro(0, 0, 25, K.nb ? '#fff' : K.c('ambre'), K.o(3.8)) + K.t(0, 1, i + 1, 38, { w: 900 }),
  feuille(K) { const nb = K.nb, c = K.c, cr = crayon(K, 4), { F, Fq, Fr, D, C, O } = cr;
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#2b6c80'], [.42, '#6db0b4'], [.8, '#c4e6dc']]));
    // ── Le vent : des nuages étirés, la pluie de travers, des volutes. ──
    s += C([[150, 420, 1.4, '#ffffff', .16], [840, 700, 1.7, '#ffffff', .2], [200, 960, 1.6, '#ffffff', .28], [900, 1130, 1.3, '#ffffff', .3]].map(([x, y, k, f, q]) => K.g(x, y, K.p('M-240 20C-220 -10 -160 -8 -140 -10C-130 -60 -50 -70 -20 -34C10 -60 70 -50 80 -14C130 -24 170 0 240 6C180 24 -160 34 -240 20Z', f, `${RIEN} opacity="${q}"`), k)).join(''));
    s += C(suite(120, i => { const x = (i * 277) % 1120, y = (i * 463) % 1290, l = 22 + (i * 7) % 26; return x < 680 && y > 40 && y < 370 ? '' : `M${x} ${y}l${-l} ${(l * .62).toFixed(1)}`; }).join('').replace(/^(.*)$/, '<path d="$1" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity=".34" fill="none"/>'));
    // ── Le titre, la consigne, l'oie. ──
    s += titre(K, 88, 104, 'Coup de vent', 86, { F: 'faster-one', a: 'start', f: c('creme'), bord: '#10263a', be: 12, ombre: '#10263a', dx: 5, dy: 6 });
    s += K.consigne(66, 160, 590, 196, { z: 42, w: 700, lh: 1.13, f: nb ? '#111' : '#ffffff' });
    s += K.g(842, 232, oie(K, cr), 1.02);
    // ── Cinq parapluies à l'endroit. ──
    const P = [[212, 494], [525, 494], [838, 494], [368, 642], [682, 642]];
    s += FERMES.map((e, i) => { const [x, y] = P[i]; return K.g(x, y, D('M0 -8V32a12 12 0 0 0 24 0', 12) + D('M0 -8V32a12 12 0 0 0 24 0', 4.6, '#f2c48a', '#ffffff') + D('M0 -118V-130', 7) + F('M-144 2C-146 -78 -76 -120 0 -120S146 -78 144 2Q96 -22 48 2Q0 -22 -48 2Q-96 -22 -144 2Z', c('corail')) + O('M-144 2C-146 -78 -76 -120 0 -120C-60 -100 -100 -60 -106 -16Q-124 -8 -144 2Z', '#b93327') + D('M0 -118C-18 -110 -32 -96 -40 -78M0 -118C18 -110 32 -96 40 -78', 3, '#a82a20')) + ex(K, x, y - 43, e, 47, { w: 800, f: nb ? '#111' : '#ffffff' }) + K.ro(x + 104, y - 112, 25, nb ? '#fff' : c('ambre'), K.o(3.8)) + K.t(x + 104, y - 111, i + 1, 38, { w: 900 }); }).join('');
    // ── Douze parapluies retournés. ──
    const T = [c('creme'), c('ambre'), c('menthe')], X = (i) => 179 + (i % 4) * 230.6, Y = (i) => 780 + Math.floor(i / 4) * 173;
    s += RETOURNES.map(([d, l], i) => { const f = T[[0, 1, 2, 0, 2, 0, 1, 2, 1, 2, 0, 1][i]], k = FERMES.findIndex(e => bon(e)[1] === l), B = 'M0 54C-84 50 -108 14 -108 -50Q-74 -34 -36 -58Q0 -40 36 -58Q74 -34 108 -50C108 14 84 50 0 54Z'; return K.g(X(i), Y(i), D('M0 50V66', 9) + F(B, f) + D('M-108 -50l-1 -9M-36 -58l-2 -9M36 -58l2 -9M108 -50l1 -9', 5) + ex(K, 0, 0, d, 41, { w: 800 }) + K.ro(0, 82, 27, '#ffffff', K.o(3.8)) + K.t(0, 83, l, 40, { w: 900 }) + (k < 0 ? '' : cerne(K, B, 6) + K.corr(K.ro(-92, 62, 23, '#ffffff', K.o(4, '', K.ROUGE)) + K.t(-92, 63, k + 1, 36, { w: 900, f: K.ROUGE })))); }).join('');
    // ── Le quai mouillé, les cases. ──
    s += F('M-40 1258Q240 1238 525 1254T1090 1246V1640H-40Z', c('quai'), '#ffffff', 5) + C(suite(26, i => K.p(`M${(i * 233) % 1040} ${1286 + (i * 71) % 205}h${40 + (i * 13) % 70}`, 'none', `stroke="#6db0b4" stroke-width="4" stroke-linecap="round" opacity=".45"`)).join(''));
    s += K.cases(1356, { cote: 108, jeu: 36, x: 525, marque: 34, rx: 14, z: 84, dessin: (x, y, k) => K.r(x, y, k, k, '#ffffff', 14, K.o(4.4)) });
    s += Fr(108, 1410, 40, c('ambre')) + K.t(108, 1412, K.n, 46, { w: 900 }) + signes(K, 940, 1370, 42, (p) => K.p('M0 -20C12 -2 14 6 14 10A14 14 0 0 1 -14 10C-14 6 -12 -2 0 -20Z', p ? (nb ? '#111' : c('ambre')) : 'none', K.o(3.4, '', nb ? '#111' : '#fff6e3')), true); void Fq;
    return s + K.pied({ w: 700, z: 19, f: nb ? '#111' : '#ffffff' }); },
  etapes: ['On multiplie les deux termes de la parenthèse, chacun avec son signe.', '−2(x − 3) = −2x + 6 (D), car −2 fois −3 donne +6. 4(2x + 5) = 8x + 20 (E). −3(x + 4) = −3x − 12 (L). −5(2x − 1) = −10x + 5 (T). 3(x − 2) = 3x − 6 (A).', '8x + 5 vient d’un vent trop faible : le 4 n’a multiplié que 2x. Le mot est DELTA.'].map(pench) };
/** Une oie en ciré jaune, tirée par son parapluie retourné ; autour de (0, 0), 300 de large. */
function oie(K, { F, Fr, D }) { const nb = K.nb, c = K.c, bl = '#ffffff', y = c('ambre');
  let s = '';
  s += D('M-92 66C-120 62 -128 74 -150 66M-84 92C-104 96 -118 104 -138 100', 6, c('bec'), '#111111') + F('M-150 66l-20 -14l4 14l-14 8l20 6ZM-138 100l-18 -10l2 12l-14 8l20 4Z', c('bec'), '#cccccc', 3.2);
  s += F('M-104 66C-120 40 -96 26 -78 40Z', bl) + F('M-96 78C-92 26 -36 14 8 30C36 40 40 78 8 92C-30 108 -84 108 -96 78Z', y) + D('M-66 34C-60 58 -60 78 -70 100M-14 26v72', 3.4, '#c98a12') + K.ro(0, 52, 4.500, K.encre, RIEN) + K.ro(0, 74, 4.500, K.encre, RIEN);
  s += F('M-10 40C-20 6 -28 -20 -22 -52C-16 -72 14 -72 20 -52C26 -20 22 10 26 46C14 56 0 54 -10 40Z', bl) + F('M-22 -40L-66 -26L-60 -16L-20 -22Z', c('bec'), '#cccccc') + D('M-58 -22L-24 -31', 3) + K.ro(-6, -44, 10, '#ffffff', K.o(3)) + K.ro(-9, -43, 5, K.encre, RIEN);
  s += K.g(78, -114, D('M0 50V108', 13) + D('M0 50V108', 5, '#f2c48a', '#ffffff') + F('M0 54C-60 48 -84 6 -86 -42Q-60 -28 -29 -50Q0 -32 29 -50Q60 -28 86 -42C84 6 60 48 0 54Z', c('corail')) + D('M0 52C-20 20 -28 -10 -29 -46M0 52C20 20 28 -10 29 -46', 3, '#a82a20'), 1, 24);
  s += F('M-34 -52C-30 -96 22 -104 26 -62L48 -36C20 -46 -10 -56 -34 -52Z', y) + D('M26 -62C8 -68 -16 -66 -33 -54', 3.4);
  // L'aile : la manche du ciré, puis trois plumes qui se referment sur le manche.
  return s + F('M-32 42C-12 34 6 16 18 -4L46 10C36 36 8 62 -16 68C-32 70 -44 52 -32 42Z', y) + F('M14 -2C18 -20 24 -34 36 -40C46 -44 54 -36 48 -30C60 -36 68 -24 58 -19C68 -20 70 -8 60 -6C66 2 56 14 44 11C32 12 20 8 14 -2Z', bl) + D('M48 -30L36 -24M58 -19L42 -13M60 -6L46 -3', 3.2); }

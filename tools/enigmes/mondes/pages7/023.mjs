// LA DROITE ÉLECTRIQUE — une droite graduée en douzièmes, de −2 à 2, tendue sur deux fils ; à certains traits pend une balise d'avion, avec une lettre. Six hérons funambules portent une fraction : on l'écrit en douzièmes, et l'on compte depuis un entier.
// Les pièges, qui ont tous leur balise : se tromper de côté pour un négatif (−1/2 lu en +1/2, −5/4 placé après −1 au lieu d'avant), prendre 4/3 pour 3/2.
// Unicité : verifier() calcule le trait de chaque fraction (un nombre entier de douzièmes) et exige une balise, une seule, à cet endroit. Les erreurs combinées ne font aucun mot (dictionnaire).
import { FRS, RIEN, alea, casesA, crayon, exige, seul, signee, suite, vaut } from '../outils-7-03.mjs'; import { axe, nb as dire } from '../maths.mjs';
const HERONS = [[-5, 3], [-1, 2], [7, 4], [5, 6], [-5, 4], [4, 3]];
const BALISES = [['D', -20], ['B', -18], ['E', -15], ['S', -9], ['A', -6], ['O', -3], ['L', 6], ['C', 8], ['I', 10], ['V', 13], ['R', 16], ['H', 18], ['M', 21]];
const trait = ([a, b]) => { const [n, d] = vaut([[a < 0 ? '−' + -a : a, b]]); exige(12 % d === 0, 'pas un douzième'); return n * 12 / d; };
export default { nom: 'La droite électrique', reponse: 'DAMIER', dur: 1, maths: ['placer des nombres rationnels sur une droite graduée en douzièmes'], mecanisme: 'des balises pendues à une droite graduée', monde: 'une ligne à haute tension au couchant, six hérons funambules qui font la queue', source: '4e, chapitre 3',
  police: 'overpass', polices: ['audiowide'], C: { encre: '#221436', nuit: '#3b1e5e', soir: '#ffb65c', creme: '#fff4dd', corail: '#ff5b4a', heron: '#8fa6c9', corr: '#c8003f' },
  NB: { nuit: '#ffffff', soir: '#ffffff', creme: '#ffffff', corail: '#ffffff', heron: '#ffffff' },
  consigne: 'Les deux fils sont une même droite, graduée en douzièmes. Trouve la place du nombre de chaque héron, et écris sous lui la lettre de la balise.',
  pouce: 'Écris d’abord chaque fraction avec le dénominateur 12, puis compte depuis un entier.',
  verifier: () => HERONS.map(h => seul(BALISES, ([, v]) => v === trait(h), 'balise de ' + h)[0]).join(''),
  feuille(K) { const nb = K.nb, c = K.c, T = 'audiowide', { F, Fr, C, D } = crayon(K, 4.5), CL = nb ? '#111' : c('creme');
    let s = K.fond(nb ? '#fff' : K.degrade('soir', [[0, '#3b1e5e'], [.17, '#7c2a70'], [.24, '#e0566a'], [.31, '#ff9a5c'], [.46, '#ffcf78'], [.6, '#ffe9ae']]));
    // Le soleil qui se couche, les collines, les pylônes au loin.
    s += C(K.ro(525, 905, 170, '#fff6cf', RIEN) + K.p('M-30 900Q140 830 320 888T700 872T1090 880V1620H-30Z', '#e98a86', RIEN) + K.p('M-30 990Q220 900 470 968T1090 940V1620H-30Z', '#a9527f', RIEN) + [[150, 872, .2], [222, 874, .15], [940, 852, .17]].map(([x, y, k]) => K.g(x, y, pylone(K, '#8c4478', 11), k)).join(''));
    s += F('M-40 1330Q260 1296 525 1322T1090 1308V1640H-40Z', nb ? '#ffffff' : c('nuit'));
    // Le titre et la consigne, dans le haut du ciel.
    s += K.t(66, 108, 'La droite', 80, { F: T, a: 'start', f: CL }) + K.t(502, 108, 'électrique', 80, { F: T, a: 'start', f: nb ? '#111' : c('soir') });
    s += K.consigne(66, 172, 800, 200, { z: 42, w: 600, lh: 1.17, v: 'top', f: CL });
    s += Fr(934, 214, 46, nb ? '#fff' : c('encre')) + K.t(934, 219, K.n, 50, { w: 800, f: CL }) + suite(3, i => K.g(894 + i * 40, 300, K.p('M4 -20L-12 4H0L-4 20L12 -4H0Z', i < K.dur ? (nb ? '#444' : c('soir')) : 'none', K.o(3, '', CL)))).join('');
    // ── Les deux fils, les isolateurs, les balises. ──
    const FILS = [[-2, 470], [0, 718]], px = (v) => 105 + (v - (v < 0 ? -24 : 0)) * 35;
    FILS.forEach(([a, y]) => { s += [-1, 1].map(g => K.g(g < 0 ? 105 : 945, y, isolateur(K, g))).join('');
      s += axe(K, 105, 945, y, a, a + 2, 1, { sous: 12, haut: true, z: 48, h: 24, e: 5.5, fleche: false, dit: dire }).svg.replace(/font-weight="400"/g, 'font-weight="800"'); });
    BALISES.forEach(([l, v]) => { const x = px(v), y = v < 0 ? 470 : 718; s += D(`M${x} ${y + 12}V${y + 40}`, 4) + Fr(x, y + 66, 28, c('creme')) + K.t(x, y + 69, l, 44, { w: 800 }); });
    s += K.corr(HERONS.map((h, i) => { const v = trait(h), x = px(v), y = v < 0 ? 470 : 718; return K.ro(x, y + 66, 32, 'none', K.o(7, '', K.ROUGE)) + K.ro(x, y, 9, K.ROUGE, RIEN) + K.g(x, y + 146, signee(K, 0, 0, h, 36, { w: 800, f: K.ROUGE, halo: '#ffffff', he: 7 })); }).join(''));
    // ── Les six hérons qui attendent leur tour ; sous chacun, sa case. ──
    HERONS.forEach((h, i) => { s += K.g(134 + i * 156, 1336, heron(K, i), 1.06) + signee(K, 134 + i * 156 - 2, 1336 - 160, h, 42, { w: 800 }); });
    s += casesA(K, suite(6, i => [82 + i * 156, 1368]), { cote: 104, rx: 14, z: 82, e: 5 });
    return s + K.pied({ z: 20, w: 600, f: CL }); },
  etapes: [`En douzièmes : ${FRS(-5, 3)} = ${FRS(-20, 12)} (D) ; ${FRS(-1, 2)} = ${FRS(-6, 12)} (A) ; ${FRS(7, 4)} = ${FRS(21, 12)} (M) ; ${FRS(5, 6)} = ${FRS(10, 12)} (I) ; ${FRS(-5, 4)} = ${FRS(-15, 12)} (E) ; ${FRS(4, 3)} = ${FRS(16, 12)} (R).`, `Une unité, c’est 12 intervalles. Pour ${FRS(-5, 4)}, on part de −1 et l’on recule encore de 3 traits vers la gauche.`, 'Le mot est DAMIER.'] };
/** Un isolateur : trois coupelles de verre au bout du fil. g : le côté. */
function isolateur(K, g) { const { Fq, F } = crayon(K, 4); return suite(3, i => Fq(g > 0 ? 20 + i * 15 : -30 - i * 15, -20 + i * 2, 11, 40 - i * 4, '#7fd0c8', 5, '#ffffff')).join('') + K.p(g > 0 ? 'M0 0H20M61 0H130' : 'M0 0H-20M-60 0H-130', 'none', K.o(6)); }
/** Un pylône au loin, le pied en (0, 0), haut de 420. */
function pylone(K, f, e) { return K.p('M-60 0L-16 -300V-420L0 -440L16 -420V-300L60 0M-50 -70H50M-40 -140H40M-28 -220H28M-60 0L50 -70L-40 -140L28 -220L-16 -300H16L-28 -220L40 -140L-50 -70L60 0M-120 -320H120L16 -350H-16ZM-90 -400H90L16 -424H-16Z', 'none', K.o(e, '', f)); }
/** Un héron, les pattes en (0, 0), son nombre sur le dossard ; haut de 350. i : son port de tête. */
function heron(K, i) { const nb = K.nb, { F, Fr, Fv, Fq, D } = crayon(K, 4.2), P = K.c('heron'), B = nb ? '#ffffff' : '#fff8ea'; let s = '';
  // Les pattes, en chaussons de danseur.
  s += D('M-16 -100V-14M16 -100V-14', 9, nb ? '#111' : '#221436') + D('M-16 -100V-14M16 -100V-14', 3.5, '#ffb347', '#ffffff') + [-16, 16].map(x => F(`M${x - 9} -16H${x + 9}Q${x + 26} -10 ${x + 26} 0H${x - 11}Z`, '#ff5b4a') + D(`M${x - 8} -30L${x + 8} -20M${x + 8} -30L${x - 8} -20`, 3, '#ff5b4a', '#111111')).join('');
  // La queue, le corps, le cou.
  s += F('M-46 -196C-72 -170 -78 -120 -74 -84L-50 -112L-34 -92Z', '#5f7aa5', '#dddddd');
  const [hx, hy, a] = [[26, -316, 4], [20, -300, -10], [30, -322, 10], [16, -290, 0], [28, -318, -14], [22, -306, 6]][i], cou = `M26 -204C64 -226 52 -254 26 -262C4 -270 2 -296 ${hx} ${hy}`;
  s += D(cou, 34, K.encre) + D(cou, 26, B, '#ffffff') + D(`M44 -226l-10 5M40 -246l-12 2`, 3.4, '#5f7aa5', '#888888');
  s += F('M-60 -150C-66 -206 -24 -228 18 -216C62 -204 66 -160 58 -130C50 -92 22 -84 -4 -84C-40 -84 -56 -108 -60 -150Z', P);
  // La tête : le bec long, la calotte, l'aigrette.
  s += K.g(hx, hy, F('M16 -9L84 4Q50 12 14 10Z', '#ffb347') + D('M20 2L72 5', 2.6) + F('M-20 0C-24 -26 16 -30 22 -8C24 12 -12 20 -20 0Z', B) + F('M-20 -4C-24 -28 14 -32 21 -12Q0 -10 -10 -4Q-34 -2 -52 14Q-40 -8 -20 -4Z', K.encre, '#777777', 3) + K.ro(9, -5, 5.4, '#ffffff', K.o(2.4)) + K.ro(10.5, -4.6, 2.6, K.encre, RIEN), 1, a);
  // Le dossard, sur sa ficelle.
  return s + D('M-40 -200Q0 -222 40 -200', 3.4) + Fq(-55, -206, 106, 112, '#ffffff', 8, '#ffffff', 4.2) + [[-46, -197], [42, -197]].map(([x, y]) => K.ro(x, y, 3.4, K.encre, RIEN)).join(''); }

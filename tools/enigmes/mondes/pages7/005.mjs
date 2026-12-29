// COMBIEN DE MOINS ? — huit piles sur un tapis roulant ; sur chacune, un produit de quatre à sept facteurs. On ne calcule rien : on compte les facteurs négatifs. Nombre impair : produit négatif, la pile est rayée. Les lettres des autres, de haut en bas.
// Les pièges : « il y a un moins, donc c'est négatif » ; « il y a plus de moins que de plus » ; six fois −1 qui donnent +1.
// Unicité : verifier() recalcule chaque produit ÉCRIT et compte aussi les facteurs négatifs. Les 256 tris possibles ont été passés au dictionnaire : jusqu'à trois erreurs, aucun autre mot de quatre lettres ou plus.
import { RIEN, crayon, exige, lire, n1, produit, suite } from '../outils-7-01.mjs';
const PILES = [['M', [-2, 5, -3, -1]], ['B', [-4, -1, 2, -1, -5]], ['S', [6, -1, 2, 3, 5]], ['O', [-1, -1, -1, -1, -1, -1]], ['C', [7, -2, 3, 2, -5]], ['N', [-3, -1, -2, 4, -1, -10]], ['A', [-9, 2, -1, 5, 3, -2, -1]], ['L', [5, -8, -1, 2]]];
export default { nom: 'Combien de moins ?', reponse: 'BOCAL', dur: 2, maths: ['signe d’un produit de plusieurs facteurs'], mecanisme: 'compter les facteurs négatifs, trier', monde: 'une usine de piles électriques et son chef d’atelier, un chat hérissé', source: '4e, chapitre 1',
  police: 'baloo-2', polices: ['bowlby-one'], C: { encre: '#14283a', fond: '#bdeadd', fond2: '#a5dfce', tapis: '#2c4257', orange: '#ff8b3d', cuivre: '#e7b04b', creme: '#fffaf0', chat: '#8f7cc8', corr: '#c4125a' },
  NB: { fond: '#ffffff', fond2: '#ffffff', tapis: '#ffffff', orange: '#ffffff', cuivre: '#cccccc', creme: '#ffffff', chat: '#ffffff' },
  consigne: 'Compte les facteurs négatifs de chaque pile. Produit négatif ? Raye la pile ! De haut en bas, écris les lettres des piles qui restent.',
  pouce: 'Groupe les facteurs négatifs deux par deux : en reste-t-il un tout seul ?',
  verifier: () => PILES.filter(([l, F]) => { const v = lire(produit(F)), n = F.filter(x => x < 0).length; exige(F.length >= 4 && F.length <= 7, 'quatre à sept facteurs'); exige((v > 0) === (n % 2 === 0) && v, 'le signe de ' + l); return v > 0; }).map(p => p[0]).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, B = 'bowlby-one', { F, Fr, Fq, C, D } = crayon(K, 4.5);
    let s = K.fond(c('fond'));
    // ── Le mur de l'usine : panneaux, tuyaux, un gros éclair pâle. ──
    s += C(suite(5, i => K.r(-30 + i * 222, -30, 214, 520, i % 2 ? '#b2e4d5' : '#c6eee2', 0, RIEN)).join('') + K.p('M742 -20L596 262H690L616 470L880 176H770L850 -20Z', '#d9f6ec', RIEN));
    s += K.t(66, 108, 'Combien', 80, { F: B, a: 'start', f: nb ? '#111' : c('tapis') }) + K.t(66, 194, 'de moins ?', 80, { F: B, a: 'start', f: nb ? '#111' : c('tapis') });
    s += Fr(552, 100, 36, c('orange'), '#ffffff') + K.t(552, 104, K.n, 44, { w: 800, f: '#111' }) + K.points(618, 100, { pas: 32, signe: (x, y, p) => K.r(x - 5, y - 23, 10, 8, nb ? '#111' : c('tapis'), 2, K.o(2.4)) + K.r(x - 11, y - 16, 22, 40, p ? (nb ? '#555' : c('orange')) : '#fff', 4, K.o(3)) });
    s += K.consigne(66, 240, 620, 222, { z: 42, w: 600, lh: 1.24, v: 'top' });
    // ── Le chef d'atelier a touché les deux bornes. ──
    s += K.g(850, 472, chat(K));
    // ── Le tapis roulant, vu de dessus, et ses huit piles. ──
    s += Fq(-40, 474, 1130, 762, nb ? '#fff' : c('fond2'), 0) + Fq(96, 474, 858, 762, c('tapis'), 0) + C(suite(17, i => K.p(`M96 ${500 + i * 44}h858`, 'none', K.o(3, 'opacity=".55"', '#1b2f42'))).join('')) + C(suite(9, i => [38, 1012].map(x => K.p(`M${x - 17} ${508 + i * 86}l17 17l17 -17M${x - 17} ${524 + i * 86}l17 17l17 -17`, 'none', K.o(6, '', '#6fbfa9'))).join('')).join(''));
    s += PILES.map(([l, L], i) => { const y = 488 + i * 93, v = lire(produit(L)); return pile(K, 66, y, 918, 78, l) + K.t(554, y + 41, produit(L), 44, { w: 700 }) + (v < 0 ? K.corr(K.p(`M176 ${y + 60}L934 ${y + 18}`, 'none', K.rouge.replace('width="6"', 'width="10"'))) : K.corr(K.ro(122, y + 39, 33, 'none', K.o(8, '', K.ROUGE)))); }).join('');
    // ── Cinq piles debout attendent leurs lettres. ──
    s += Fq(-40, 1236, 1130, 380, nb ? '#fff' : c('tapis'), 0) + C(K.r(-40, 1236, 1130, 14, c('cuivre'), 0, RIEN) + K.p('M-40 1252H1090', 'none', K.o(4)));
    s += K.cases(1326, { cote: 122, jeu: 44, z: 92, dessin: (x, y, k) => K.r(x + 38, y - 38, k - 76, 26, c('cuivre'), 5, K.o(4)) + K.r(x - 11, y - 18, k + 22, k + 36, c('orange'), 14, K.o(4.5)) + K.r(x, y, k, k, '#ffffff', 6, K.o(3.6)) });
    return s + K.pied({ z: 22, w: 600, f: nb ? '#111' : c('creme') }); },
  etapes: ['Deux facteurs négatifs font un positif. Un nombre pair de facteurs négatifs : produit positif ; un nombre impair : négatif.', 'M en a 3, S en a 1, N en a 5 : on les raye.', 'B en a 4, O en a 6, C en a 2, A en a 4, L en a 2 : on les garde, et elles tiennent toutes dans un BOCAL.', 'O, ce sont six facteurs −1 : leur produit vaut 1 !'] };
/** Une pile couchée : le corps, l'étiquette claire où l'on barre, sa lettre à gauche, la borne de cuivre à droite. */
function pile(K, x, y, w, h, l) { const nb = K.nb, c = K.c, { Fq, Fr, C } = crayon(K, 4.5);
  return C(K.r(x + 6, y + 10, w - 20, h, '#14283a', 16, 'stroke="none" opacity=".35"')) + Fq(x + w - 26, y + 22, 26, h - 44, c('cuivre'), 5, '#cccccc') + Fq(x, y, w - 24, h, c('orange'), 16) + Fq(x + 104, y + 9, w - 146, h - 18, c('creme'), 8) + Fr(x + 56, y + h / 2, 30, '#ffffff') + K.t(x + 56, y + h / 2 + 4, l, 46, { w: 800, halo: '#fff', he: 1 }); }
/** Le chef d'atelier, poil dressé : un chat assis, casque en l'air, queue en éclair. Ses pattes en (0, 0), haut de 420. */
function chat(K) { const nb = K.nb, c = K.c, { F, Fr, Fv, Fq, D } = crayon(K, 4.5), P = c('chat'), V = nb ? '#ffffff' : '#d9cff2';
  /** Un contour hérissé autour d'une ellipse : n mèches. */
  const poil = (x, y, a, b, n, k, d = 0) => 'M' + suite(2 * n, i => { const t = (i / n) * Math.PI + d, r = i % 2 ? 1 : k + (i % 4 ? .05 : -.03); return `${n1(x + a * r * Math.cos(t))} ${n1(y + b * r * Math.sin(t))}`; }).join('L') + 'Z';
  let s = F('M66 -40L132 -78L112 -96L146 -150L122 -158L140 -206L96 -150L118 -140L84 -92L104 -78L56 -58Z', P, '#dddddd');
  s += F(poil(0, -92, 78, 78, 15, 1.24), P) + F('M-44 -40C-50 -110 -34 -150 0 -150S50 -110 44 -40Q0 -24 -44 -40Z', V) + [-1, 1].map(g => F(`M${g * 34 - 26} 2C${g * 34 - 30} -26 ${g * 34 + 30} -26 ${g * 34 + 26} 2Z`, P) + D(`M${g * 34 - 8} 0v-10M${g * 34 + 8} 0v-10`, 3)).join('');
  // Les deux bras levés, les deux petites étincelles.
  s += [-1, 1].map(g => F(`M${g * 52} -150C${g * 88} -156 ${g * 108} -184 ${g * 112} -206L${g * 88} -214C${g * 82} -196 ${g * 66} -186 ${g * 46} -178Z`, P) + Fr(g * 100, -214, 17, V) + D(`M${g * 100} -242v-16M${g * 122} -230l12 -10M${g * 78} -232l-${g > 0 ? 10 : -10} -10`, 4.5, '#ff8b3d', '#111111')).join('');
  // La tête et les oreilles.
  s += F('M-76 -262L-86 -336L-30 -300Z', P) + F('M76 -262L86 -336L30 -300Z', P) + F('M-70 -278L-74 -314L-46 -296Z', '#ffb3bd') + F('M70 -278L74 -314L46 -296Z', '#ffb3bd') + F(poil(0, -234, 82, 66, 17, 1.2, .09), P);
  s += [-1, 1].map(g => Fr(g * 32, -246, 27, '#fff') + K.ro(g * 32, -246, 7, K.encre, RIEN)).join('') + F('M-10 -216H10L0 -205Z', '#ff8fa0', '#777777', 3.4) + D('M0 -205V-196M-24 -190l8 -8l8 8l8 -8l8 8l8 -8l8 8', 3.6) + D('M-44 -208l-40 -8M-44 -199l-40 4M44 -208l40 -8M44 -199l40 4', 3);
  // Le casque a sauté.
  s += K.g(6, -356, F('M-62 0C-62 -56 62 -56 62 0Z', '#ffd23f') + F('M-76 0H76V13H-76Z', '#ffd23f', '#dddddd') + F('M-12 -46Q0 -52 12 -46V0H-12Z', '#ffe58a', '#dddddd'), 1, 11) + D('M-40 -322v10M0 -316v10M40 -318v10', 4, '#14283a', '#777777');
  return s; }

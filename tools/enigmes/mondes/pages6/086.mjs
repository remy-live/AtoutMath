// SUR COMBIEN ? — un tournoi : huit girafes, « 12 sur 25 », « 9 sur 20 »… On ramène chaque adresse à un pourcentage ; la meilleure gagne son duel, monte, et rejoue. Les six vainqueurs, dans l'ordre des cases, font le mot.
// Les pièges : celle qui marque le plus de paniers n'est pas toujours la plus adroite (66 sur 100 perd contre 7 sur 10, 39 sur 50 contre 4 sur 5), ni celle qui en rate le moins (9 sur 20, 13 sur 20). Chaque perdante porte une autre lettre.
// La première adresse est faite (12 sur 25, c'est 48 sur 100 : 48 %), la troisième est déjà sur 100 : il reste six conversions, et l'élève voit ce que « ramener sur 100 » veut dire.
// Unicité : verifier() met les huit scores DESSINÉS sur cent, en entiers, refuse une égalité, et joue le tournoi. Sur les 64 tournois possibles, un seul écrit un mot (dictionnaire).
import { RIEN, crayon, enPourcent, exige, suite, titre } from '../outils-6-09.mjs';
// Une girafe : [sa lettre, ses paniers, ses tirs], de gauche à droite.
const GIRAFES = [['B', 12, 25], ['E', 9, 20], ['I', 66, 100], ['A', 7, 10], ['U', 13, 20], ['O', 17, 25], ['S', 39, 50], ['B', 4, 5]];
const adresse = ([, a, n]) => enPourcent(a, n), duel = (i, j) => { const a = adresse(GIRAFES[i]), b = adresse(GIRAFES[j]); exige(a !== b, 'égalité'); return a > b ? i : j; };
const QUARTS = suite(4, i => duel(2 * i, 2 * i + 1)), DEMIS = [duel(QUARTS[0], QUARTS[1]), duel(QUARTS[2], QUARTS[3])], VAINQUEURS = [...QUARTS, ...DEMIS];
export default { nom: 'Sur combien ?', reponse: 'BAOBAB', dur: 2, maths: ['exprimer une proportion en pourcentage pour comparer'], mecanisme: 'un tournoi de pourcentages', monde: 'un tournoi de basket de girafes, parquet verni et panier géant', source: '6e, chapitre 9',
  police: 'barlow-condensed', polices: ['graduate'], C: { encre: '#1c1a33', mur: '#2f6fb5', mur2: '#245a98', parquet: '#eda355', girafe: '#ffce54', tache: '#b9682b', rouge: '#ff6f52', ciel: '#bfe3f7', creme: '#fff8e8', corr: '#d1005b' }, NB: { mur: '#ffffff', mur2: '#ffffff', parquet: '#ffffff', girafe: '#ffffff', tache: '#cccccc', rouge: '#dddddd', ciel: '#ffffff', creme: '#ffffff' },
  consigne: '12 paniers sur 25 tirs, c’est 48 sur 100. Et les autres, combien sur 100 ? À chaque duel, la meilleure monte. Note les lettres, recopie-les en bas.', pouce: '9 paniers en 20 tirs : à cette allure, combien en 100 tirs ? Combien de fois 20 dans 100 ?',
  verifier: () => VAINQUEURS.map(i => GIRAFES[i][0]).join(''),
  marque: (K, i) => K.t(0, 0, i + 1, 40, { w: 700, f: K.encre }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, G = 'graduate', W = nb ? '#111' : '#fff8e8', { A, F, Fr, Fq, T, D, C } = crayon(K, 4), n1 = K.n1;
    const CX = (i) => 123 + i * 114.8, QX = (i) => (CX(2 * i) + CX(2 * i + 1)) / 2, DX = (i) => (QX(2 * i) + QX(2 * i + 1)) / 2, YQ = 628, YD = 486, c2 = 46;
    // ── Le gymnase : le mur, les bandes, les fanions, le parquet. ──
    let s = K.fond(c('mur')) + C(suite(12, i => K.r(-30 + i * 96, -30, 48, 1290, '#2a66a8', 0, RIEN)).join('') + K.ro(525, 860, 470, '#ffffff', 'stroke="none" opacity=".08"'));
    s += A('M-40 1262H1090V1640H-40Z', c('parquet')) + D('M-40 1262H1090', 5) + C(suite(25, i => { const x = 525 + (i - 12) * 46, X = 525 + (i - 12) * 108; return K.p(`M${x} 1264L${X} 1640`, 'none', K.o(2.8, '', '#d98a3b')); }).join('') + K.p('M-40 1280Q525 1316 1090 1280', 'none', K.o(9, 'opacity=".6"', '#ffffff')));
    // ── Le panneau, le panier, son filet : la finale attendra. ──
    s += Fq(372, 318, 306, 78, '#ffffff', 8, '#ffffff', 5) + K.t(525, 358, 'finale ce soir', 48, { w: 700, f: nb ? '#111' : c('rouge') });
    s += D('M474 412L490 470H560L576 412M490 412L522 470M560 412L528 470M480 436H570M486 456H564', 3.4, '#fff8e8') + T('M464 408H586', 9, c('rouge'), '#ffffff');
    // ── L'arbre du tournoi. ──
    const fil = (d) => K.p(d, 'none', K.o(nb ? 5 : 7, '', nb ? '#111' : '#fff8e8')); s += fil(`M${DX(0)} ${YD}V${YD - 60}H${n1(456)}M${DX(1)} ${YD}V${YD - 60}H594`);
    s += suite(2, i => fil(`M${n1(QX(2 * i))} ${YQ}V${YD + 76}H${n1(QX(2 * i + 1))}V${YQ}M${n1(DX(i))} ${YD + 76}V${YD}`)).join('') + suite(4, i => fil(`M${n1(CX(2 * i))} 706V690H${n1(CX(2 * i + 1))}V706M${n1(QX(i))} 690V${YQ}`)).join('');
    s += [...suite(4, i => [QX(i), YQ]), ...suite(2, i => [DX(i), YD])].map(([x, y], i) => K.r(x - c2, y - c2, 2 * c2, 2 * c2, '#ffffff', 12, K.o(5)) + Fr(x - c2 - 2, y - c2 + 2, 24, E, '#111111', 3) + K.t(x - c2 - 2, y - c2 + 4, i + 1, 36, { w: 700, f: '#ffffff' }) + K.corr(K.t(x + 4, y + 4, GIRAFES[VAINQUEURS[i]][0], 70, { w: 700, f: K.ROUGE }))).join('');
    s += K.t(525, 526, 'demi-finales', 40, { w: 700, f: W }) + K.t(521, 624, 'quarts', 38, { w: 700, f: W }) + K.t(521, 660, 'de finale', 38, { w: 700, f: W });
    // ── Les huit girafes, leur maillot, leur score, la place du pourcentage. ──
    s += GIRAFES.map((g, i) => { const x = CX(i), h = [126, 148, 136, 116, 146, 122, 150, 130][i], [l, a, n] = g; let t = K.g(x, 954, girafe(K, h, i, i % 2 ? c('rouge') : c('ciel')));
      t += K.t(x, 1006, l, 62, { w: 800 }) + Fq(x - 52, 1046, 104, 118, '#ffffff', 10) + K.t(x, 1082, a, 60, { w: 700 }) + K.t(x, 1138, `sur ${n}`, n > 99 ? 37 : 42, { w: 600 }) + K.r(x - 52, 1174, 104, 64, '#ffffff', 10, K.o(3.6, 'stroke-dasharray="8 7"')) + K.t(x + 32, 1208, '%', 38, { w: 600 }) + (i ? K.corr(K.t(x - 14, 1209, adresse(g), 46, { w: 700, f: K.ROUGE })) : K.t(x - 14, 1209, adresse(g), 46, { w: 700 }));
      return t; }).join('');
    // ── Le titre, la consigne ; le numéro sur le ballon. ──
    s += titre(K, 70, 94, 'Sur combien\u202f?', 78, { F: G, a: 'start', f: c('creme'), bord: '#1c1a33', be: 14, ombre: '#ea4b35', dx: 4, dy: 7 });
    s += K.g(926, 98, Fr(0, 0, 54, nb ? '#fff' : '#f08a3a', '#ffffff', 5) + D('M-54 0H54M0 -54V54M-39 -37Q-7 0 -39 37M39 -37Q7 0 39 37', 3.4, E, '#aaaaaa') + K.r(-36, -26, 72, 52, nb ? '#fff' : '#f08a3a', 14, RIEN) + K.t(0, 3, K.n, 56, { F: G }));
    s += K.points(764, 98, { pas: 42, signe: (x, y, p) => K.ro(x, y, 16, p ? (nb ? '#111' : '#f08a3a') : 'none', K.o(4, '', nb ? '#111' : '#fff8e8')) + (p && !nb ? K.p(`M${x - 16} ${y}H${x + 16}M${x} ${y - 16}V${y + 16}`, 'none', K.o(2.4)) : '') });
    s += K.consigne(66, 152, 918, 156, { z: 46, w: 600, lh: 1.08, f: W, v: 'center' });
    s += K.cases(1362, { cote: 106, jeu: 34, z: 88, marque: 30, dessin: (x, y, k) => K.r(x, y, k, k, '#ffffff', 10, K.o(5)) });
    return s + K.pied({ z: 23, w: 600 }); },
  etapes: ['On ramène à 100 tirs. 9 sur 20, c’est 45 sur 100 (on multiplie par 5), et 48 % est mieux : B gagne.', 'Ensuite, 66 % et 70 %, A gagne ; 65 % et 68 %, O gagne ; 78 % et 80 %, B gagne.', 'En demi-finales, A (70 %) bat B (48 %), et B (80 %) bat O (68 %).', 'Celle qui marque le plus de paniers n’est pas toujours la plus adroite. Après le match, tout le monde grignote un BAOBAB.'] };
/** Une girafe de face : le haut du maillot en (0, 0), le museau à −h. i : sa mine. */
function girafe(K, h, i, maillot) { const nb = K.nb, E = K.encre, { F, Fr, D, C } = crayon(K, 3.6), J = K.c('girafe'), B = K.c('tache');
  let s = F(`M-15 ${-h}L-21 10H21L15 ${-h}Z`, J) + K.dans('cou' + i, `<path d="M-15 ${-h}L-21 10H21L15 ${-h}Z"/>`, suite(Math.ceil(h / 34), k => { const y = -h + 34 + k * 34; return K.p(`M-24 ${y}l18 -6l8 12l-10 14l-18 -2ZM8 ${y + 14}l16 -8v22l-14 4Z`, B, RIEN); }).join('')) + D(`M-15 ${-h}L-21 10M21 10L15 ${-h}`, 3.6);
  s += F('M-48 26Q-46 2 -24 -6Q0 20 24 -6Q46 2 48 26L50 100H-50Z', maillot, '#ffffff') + D('M-24 -6Q0 20 24 -6', 6, '#ffffff', '#111111');
  // La tête : oreilles, cornes, taches, bandeau, museau.
  let t = [-1, 1].map(g => K.g(0, 0, F('M22 -22C32 -44 50 -46 54 -40C52 -26 38 -14 24 -14Z', J) + K.p('M28 -22C36 -34 46 -38 50 -37', 'none', K.o(3, '', nb ? '#aaa' : '#b9682b')) + D('M10 -42L13 -60', 7) + D('M10 -42L13 -60', 2.4, '#ffce54', '#ffffff') + Fr(13, -63, 7, nb ? '#999' : '#7a3f1d', '#999999', 3), 1, 0, g)).join('');
  t += F('M-24 -34C-32 -10 -26 8 -26 22C-26 44 26 44 26 22C26 8 32 -10 24 -34Q0 -52 -24 -34Z', J) + K.p('M-6 -40l12 0l3 9l-9 6l-9 -6Z', B, RIEN) + F('M-28 18C-30 6 -14 2 0 4C14 2 30 6 28 18C30 42 -30 42 -28 18Z', '#fff3d6', '#ffffff', 3.4) + K.ov(-9, 13, 2.6, 3.4, E, RIEN) + K.ov(9, 13, 2.6, 3.4, E, RIEN);
  t += [-1, 1].map(g => K.ro(g * 17, -12, 8.5, '#ffffff', K.o(2.6)) + K.ro(g * 17 + [1, -2, 2, 0, -1, 2, 0, 1][i], -11, 4.6, E, RIEN)).join('') + [() => D('M-9 25Q0 31 9 25', 3), () => D('M-8 28Q0 23 8 28', 3), () => D('M-10 25H10', 3), () => D('M-10 24Q0 34 10 24', 3)][i % 4]();
  if (i % 3 === 0) t += F('M-27 -26Q0 -38 27 -26L26 -34Q0 -47 -26 -34Z', maillot, '#ffffff', 3); if (i % 3 === 1) t += D('M-27 -22l14 5M27 -22l-14 5', 3.6);
  return s + K.g(0, -h - 6, t); }

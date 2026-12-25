// LES DOMINOS — enchaîner six dominos par leurs nombres. Le piège : il faut en retourner quatre ; à chaque étape, un seul domino convient.
import { points } from '../outils-032.mjs';
const PREMIER = [4, 4], TAS = [['T', 6, 2, 84, 196, -12], ['E', 0, 3, 270, 190, 9], ['A', 1, 5, 446, 196, -7], ['I', 6, 3, 120, 384, 8], ['P', 1, 4, 312, 390, -9], ['R', 2, 5, 504, 386, 11]]; // lettre, haut, bas, place, inclinaison
const U = 62, ROUTE = [[192, 46, 0], [320, 46, 0], [448, 46, 0], [576, 46, 0], [607, 144, 90], [607, 272, 90]]; // les places vides : leur milieu, leur sens
const suivants = (q, R) => R.filter(d => d[1] === q || d[2] === q);
const chaine = () => { let q = PREMIER[1], R = [...TAS]; const S = []; while (R.length) { const k = suivants(q, R); if (k.length !== 1) throw new Error(`${k.length} dominos possibles après ${q}`); const [l, a, b] = k[0]; S.push(a === q ? [l, a, b] : [l, b, a]); q = S[S.length - 1][2]; R = R.filter(d => d !== k[0]); } return S; };
// un domino couché, a à gauche et b à droite ; (0, 0) au milieu, u : le côté d'une moitié
const domino = (K, u, a, b, f = '#fff', e = 3.4) => K.r(-u, -u / 2, 2 * u, u, f, u * .16, K.o(e)) + K.li(0, -u * .36, 0, u * .36, e * .7) + points(K, -u / 2, 0, u, a) + points(K, u / 2, 0, u, b);
export default { nom: 'Les dominos', reponse: 'PARTIE', dur: 2, maths: ['reconnaître un nombre', 'enchaîner'], h: 584, source: 'enfants 36',
  intro: 'Chez les dominos, on ne se donne la main qu’entre nombres pareils.', pouce: 'Le premier domino finit par 4. Un seul autre porte un 4 : retourne-le, et continue.',
  verifier: () => chaine().map(d => d[0]).join(''), marque: (K, i) => K.mq(i + 1),
  decor: (K) => { const d = (x, y, a, b, r = 90, f) => K.g(x, y, domino(K, 50, a, b, f, 3.8), 1, r); return K.ro(-8, -176, 92, K.c('jaune'), 'stroke="none"') + d(-76, -50, 5, 2) + d(76, -50, 3, 6) + d(-51, -126, 1, 4, 0) + d(51, -126, 4, 2, 0, K.c('rouge')) + d(-42, -202, 2, 3) + d(42, -202, 6, 1) + d(0, -278, 5, 5, 0) + d(0, -50, 1, 1); },
  dessin: (K) => { const C = chaine();
    const vide = ([x, y, a], i) => K.g(x, y, K.r(-U, -U / 2, 2 * U, U, '#fff', 10, K.o(2.8, 'stroke-dasharray="8 8"')) + K.li(0, -U * .36, 0, U * .36, 2.2) + (K.sol ? (points(K, -U / 2, 0, U, C[i][1]) + points(K, U / 2, 0, U, C[i][2])).replaceAll(K.encre, K.ROUGE) : ''), 1, a) + (K.sol ? K.t(a ? x - 48 : x - 32, a ? y : y + 48, C[i][0], 30, { w: 800, f: K.ROUGE }) : K.ro(x, y, 17, '#fff', K.o(2.4)) + K.t(x, y + 1, i + 1, 25, { w: 800, f: K.nb ? '#111' : '#e8503b' }));
    // l'exemple : la même jonction, bonne puis mauvaise ; la coche et la croix se lisent sans couleur
    const paire = (x, [a, b, c, d], juste) => K.g(x, 44, domino(K, 50, a, b, '#fff', 3) + (juste ? K.r(4, -21, 42, 42, K.c('paille'), 4, 'stroke="none"') + points(K, 25, 0, 50, b) : '')) + K.g(x + 103, 44, domino(K, 50, c, d, '#fff', 3) + (juste ? K.r(-46, -21, 42, 42, K.c('paille'), 4, 'stroke="none"') + points(K, -25, 0, 50, c) : '')) + K.p(juste ? `M${x + 168} 45l10 12l20 -26` : `M${x + 169} 32l24 24M${x + 193} 32l-24 24`, 'none', juste ? K.o(6) : `stroke="${K.nb ? '#111' : '#e8503b'}" stroke-width="6" stroke-linecap="round"`);
    return K.g(64, 46, domino(K, U, ...PREMIER, K.c('jaune'))) + ROUTE.map(vide).join('')
      + TAS.map(([l, a, b, x, y, r], i) => K.tache(x + 6, y + 62, 58, i) + K.g(x, y, domino(K, 68, a, b), 1, 90 + r) + K.t(x + 68, y + 4, l, 48, { w: 800 })).join('')
      + K.exemple(26, 488, 588, 88, paire(74, [1, 3, 3, 5], true) + K.li(298, 16, 298, 72, 1.8) + paire(368, [1, 3, 2, 5], false)); },
  etapes: [`Le premier domino montre deux fois 4. Un seul autre domino a un côté 4 : ${chaine()[0][0]}, qu’il faut retourner.`, `On continue : ${chaine().map(([l, a, b]) => `${a} et ${b} (${l})`).join(', ')}.`] };

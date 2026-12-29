// LES DEMI-FRÈRES — six photos de famille ; dans chacune, un poulpe tient quatre cartes : un pourcentage, une fraction, un nombre à virgule, et une intruse qui n'a pas la même valeur. Sa lettre est la bonne.
// Les intruses sont les vraies confusions : la moitié et 5 %, un quart et 0,4, trois quarts et 34 %, un dixième et 0,01, un cinquième et 0,5, trois dixièmes et un tiers.
// Unicité : verifier() met les quatre cartes DESSINÉES en fractions exactes et exige trois valeurs égales, une seule différente. Les 4 096 suites de lettres possibles ne donnent qu'un mot (toutes essayées au dictionnaire).
import { FR, RIEN, crayon, exige, frac } from '../outils-6-09.mjs';
// Une carte : [ce qui est écrit, sa lettre]. Un texte, ou une fraction [a, b]. Dans l'ordre : en haut à gauche, en bas à gauche, en haut à droite, en bas à droite.
const FAMILLES = [
  [[[1, 2], 'I'], ['50 %', 'G'], ['5 %', 'T'], ['0,5', 'D']],
  [['25 %', 'B'], ['0,4', 'O'], [[1, 4], 'S'], ['0,25', 'P']],
  [['0,75', 'K'], [[3, 4], 'V'], ['75 %', 'F'], ['34 %', 'N']],
  [['0,01', 'T'], ['10 %', 'A'], [[1, 10], 'E'], ['0,1', 'U']],
  [[[1, 5], 'B'], ['0,2', 'C'], ['20 %', 'R'], ['0,5', 'O']],
  [['0,3', 'M'], [[1, 3], 'N'], ['30 %', 'A'], [[3, 10], 'I']]];
/** La valeur exacte d'une carte : [numérateur, dénominateur]. */
const valeur = (t) => Array.isArray(t) ? t : /%/.test(t) ? [parseInt(t), 100] : [+t.replace(',', ''), 10 ** t.split(',')[1].length], egales = ([a, b], [c, d]) => a * d === b * c;
const intruse = (F) => { const R = F.map((x, i) => i).filter(i => F.filter(y => egales(valeur(y[0]), valeur(F[i][0]))).length === 1); exige(R.length === 1, 'une seule intruse'); const A = F.filter((_, i) => i !== R[0]); exige(A.every(y => egales(valeur(y[0]), valeur(A[0][0]))), 'trois cartes égales'); return R[0]; };
export default { nom: 'Les demi-frères', reponse: 'TONTON', dur: 2, maths: ['pourcentage, fraction, nombre décimal : trois écritures'], mecanisme: 'l’intruse de chaque famille', monde: 'le vieil album noir d’une famille de poulpes, légendes au crayon blanc', source: '6e, chapitre 9',
  police: 'patrick-hand', polices: ['caveat', 'nunito'], C: { encre: '#1f1a2b', nuit: '#24222c', craie: '#fbf6e9', photo: '#fffdf4', corr: '#e0125d' }, NB: { nuit: '#ffffff', craie: '#111111', photo: '#ffffff' },
  consigne: 'Dans chaque famille, trois cartes ont la même valeur. La quatrième est une carte intruse. Écris sa lettre.', pouce: 'Cinquante pour cent, c’est cinquante sur cent. Et la moitié de cent ?',
  verifier: () => FAMILLES.map(F => F[intruse(F)][1]).join(''),
  marque: (K, i) => K.t(0, 0, i + 1, 46, { F: 'nunito', w: 800, f: K.c('craie') }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, N = 'nunito', W = c('craie'), { Fr, D, C } = crayon(K, 3.6);
    // ── Le papier noir de l'album, et les griffonnages au crayon blanc. ──
    let s = K.fond(c('nuit')) + (nb ? '' : K.grain(.12, '#ffffff', { fin: .5 }));
    const gribouille = (d, x, y, k = 1, a = 0) => K.g(x, y, K.p(d, 'none', K.o(3.4, nb ? '' : 'opacity=".55"', nb ? '#bbbbbb' : '#fbf6e9')), k, a), etoile = 'M-30 6L-10 6L0 -16L8 6L30 6L12 20L18 40L0 28L-18 40L-12 20Z', coquille = 'M-30 20Q-34 -20 0 -28Q34 -20 30 20ZM0 -28V20M-15 -22L-10 20M15 -22L10 20';
    s += gribouille(etoile, 100, 1420, .8, 12) + gribouille(coquille, 956, 1424, .8, 10);
    // ── Le titre au crayon blanc, la consigne, le numéro. ──
    const T = K.t(68, 124, 'Les demi-frères', 130, { F: 'caveat', w: 700, a: 'start', f: W }); s += nb ? T : `<g ${K.fx.craie(.9)}>${T}</g>`;
    s += K.p('M72 188C260 176 420 194 640 182', 'none', K.o(6, '', W)) + K.consigne(68, 200, 914, 156, { F: 'patrick-hand', z: 47, lh: 1.06, f: W, v: 'center' });
    s += K.t(812, 126, K.n, 84, { F: 'caveat', w: 700, f: W }) + K.points(892, 130, { pas: 36, signe: (x, y, p) => K.p(`M${x} ${y - 15}l4.6 9.4l10.4 1.6l-7.6 7.4l1.8 10.4l-9.2 -5l-9.2 5l1.8 -10.4l-7.6 -7.4l10.4 -1.6z`, p ? W : 'none', K.o(3, '', W)) });
    // ── Les six photos. ──
    const L = 450, H = 272, FONDS = ['#f6c9a8', '#a9d8d3', '#f1dc9c', '#c6c1ea', '#f2b8c6', '#b9dbb2'], PEAUX = [['#c9546b', '#e58a9a'], ['#7a5cb8', '#a78fdb'], ['#2f8f8a', '#66c0b8'], ['#e07a3f', '#f3a878'], ['#4b78c2', '#86abe3'], ['#a8498c', '#d383bb']];
    s += FAMILLES.map((F, i) => { const x = 291 + (i % 2) * 468, y = 508 + (i / 2 | 0) * 302, a = [-1.2, .9, 1, -.8, -.7, 1.1][i], ko = intruse(F);
      let g = K.r(-L / 2, -H / 2, L, H, c('photo'), 3, K.o(3)) + K.r(-L / 2 + 11, -H / 2 + 11, L - 22, H - 22, nb ? '#ffffff' : FONDS[i], 0, K.o(2.6)) + C(K.ro(0, 6, 112, '#ffffff', 'stroke="none" opacity=".4"') + K.p(`M${-L / 2 + 12} 92Q0 74 ${L / 2 - 12} 92V${H / 2 - 12}H${-L / 2 + 12}Z`, '#ffffff', 'stroke="none" opacity=".35"'));
      // Les coins de l'album.
      g += [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([u, v]) => K.p(`M${u * (L / 2 + 7)} ${v * (H / 2 + 7)}h${-u * 40}L${u * (L / 2 + 7)} ${v * (H / 2 - 33)}Z`, nb ? '#dddddd' : '#8b8797', K.o(2.6))).join('');
      g += K.g(0, 4, poulpe(K, i, PEAUX[i]), 1);
      g += F.map(([t, l], j) => { const X = (j < 2 ? -1 : 1) * 141, Y = (j % 2 ? 1 : -1) * 58; return K.g(X, Y, K.r(-71, -53, 142, 106, '#ffffff', 9, K.o(3.8)) + K.p('M27 -53H62Q71 -53 71 -44V44Q71 53 62 53H27Z', nb ? '#eeeeee' : '#e9e4f3', K.o(3.8)) + (Array.isArray(t) ? frac(K, -22, 0, t[0], t[1], 40, { F: N, w: 800 }) : K.t(-22, 2, t.replace(' ', '\u202f'), 38, { F: N, w: 800, ls: -1.4 })) + K.t(49, 2, l, 44, { F: N, w: 800 }) + (j === ko ? K.corr(K.r(-76, -58, 152, 116, 'none', 13, K.o(8, '', K.ROUGE))) : '')); }).join('');
      g += K.ro(0, H / 2 - 2, 27, nb ? '#111' : E, K.o(3.4, '', '#ffffff')) + K.t(0, H / 2, i + 1, 38, { F: N, w: 800, f: '#ffffff' });
      return K.g(x, y, g, 1, a); }).join('');
    s += K.cases(1374, { cote: 104, jeu: 26, z: 80, F: N, marque: 28, dessin: (x, y, k) => K.r(x, y, k, k, '#ffffff', 4, K.o(4, '', nb ? '#111' : '#8b8797')) });
    return s + K.pied({ z: 23, F: 'patrick-hand', f: W }); },
  etapes: [`Pour cent veut dire « sur cent » : 50 %, c’est 50 centièmes, donc ${FR(1, 2)} et 0,5. L’intruse est 5 %, T.`, `Famille 2 : ${FR(1, 4)} = 0,25, pas 0,4, O. Famille 3 : ${FR(3, 4)} = 0,75, pas 34 %, N. Famille 4 : ${FR(1, 10)} = 0,1, pas 0,01, T.`, `Famille 5 : ${FR(1, 5)} = 0,2, pas 0,5, O. Famille 6 : 0,3 fait trois dixièmes ; ${FR(1, 3)} est un peu plus grand, N.`, 'Sur chaque photo, il y a toujours un TONTON.'] };
/** Un poulpe de face, la tête en (0, -40) ; quatre bras vont chercher les cartes, à 75 de part et d'autre. i : son costume. */
function poulpe(K, i, [f, g]) { const nb = K.nb, E = K.encre, { F, Fr, Fv, T, D, oeil, C } = crayon(K, 3.6), P = nb ? '#ffffff' : f, V = nb ? '#ffffff' : g;
  let s = [-1, 1].map(m => K.g(0, 0, T('M20 26C40 40 54 6 84 -34', 15, P) + T('M24 40C44 62 60 40 86 52', 15, P) + T('M16 44C24 72 34 88 48 90Q60 88 56 76', 13, P), 1, 0, m)).join('') + F('M-26 36C-30 62 -26 82 -14 88Q-7 78 0 90Q7 78 14 88C26 82 30 62 26 36Z', P);
  s += [-1, 1].map(m => [[42, 24], [56, 6], [44, 52], [58, 50]].map(([x, y]) => K.ro(m * x, y, 3.4, nb ? '#fff' : '#ffffff', K.o(1.6, 'opacity=".8"'))).join('')).join('');
  s += F('M-30 30C-60 -4 -66 -58 -50 -86C-34 -118 34 -118 50 -86C66 -58 60 -4 30 30Q18 56 0 56Q-18 56 -30 30Z', P) + C(K.ov(-24, -84, 14, 9, g, 'stroke="none" transform="rotate(-30 -24 -84)"') + K.ro(30, -72, 6, g, RIEN) + K.ro(38, -56, 4, g, RIEN));
  const bouche = [() => D('M-10 14Q0 20 10 14', 3), () => D('M-9 12Q0 20 9 12', 3.4), () => D('M-12 10Q0 24 12 10', 3.4), () => F('M-10 10Q0 4 10 10Q12 24 0 24Q-12 24 -10 10Z', '#ffffff', '#ffffff', 3), () => D('M-10 14H10', 3.6), () => D('M-10 12Q2 22 12 8', 3.4)][i];
  s += oeil(-18, -18, 13, .2, .2) + oeil(18, -18, 13, .2, .2) + bouche() + (nb ? '' : K.ro(-34, 2, 6, '#ff9d9d', 'stroke="none" opacity=".7"') + K.ro(34, 2, 6, '#ff9d9d', 'stroke="none" opacity=".7"'));
  const costume = [
    // 0. Le grand-père : melon et belles moustaches. 1. La grand-mère : chignon et lunettes. 2. Le marin. 3. Le bébé : bonnet et tétine. 4. Le cousin sérieux : casquette. 5. La mariée : voile et fleurs.
    () => F('M-60 -84H60Q60 -74 0 -74Q-60 -74 -60 -84Z', '#3a3340', '#cccccc') + F('M-36 -84C-40 -124 40 -124 36 -84Z', '#3a3340', '#cccccc') + F('M0 2C-10 -6 -26 -4 -36 8C-22 14 -8 12 0 6C8 12 22 14 36 8C26 -4 10 -6 0 2Z', '#fdf6e6', '#dddddd', 3),
    () => Fr(0, -118, 19, '#e9e4ec', '#eeeeee') + F('M-52 -78C-50 -118 50 -118 52 -78Q24 -96 0 -94Q-24 -96 -52 -78Z', '#e9e4ec', '#eeeeee') + K.ro(-18, -18, 17, 'none', K.o(3.6, '', nb ? '#111' : '#b5821f')) + K.ro(18, -18, 17, 'none', K.o(3.6, '', nb ? '#111' : '#b5821f')) + D('M-2 -18H2', 3.6),
    () => F('M-44 -84Q0 -98 44 -84L40 -112H-40Z', '#ffffff') + Fr(0, -116, 8, '#d8463f', '#bbbbbb', 3) + D('M-41 -92Q0 -106 41 -92', 4, '#2b4f8f') + D('M34 -84q12 10 8 24M38 -86q16 6 16 20', 3.4, '#2b4f8f'),
    () => F('M-54 -72C-52 -124 52 -124 54 -72Q0 -88 -54 -72Z', '#ffffff') + D('M-52 -76q7 8 13 -1t13 -2t13 -1t13 0t13 1t13 2t13 1t13 0', 3) + Fr(0, 14, 10, '#fff1a8') + Fr(0, 14, 4, '#ffffff', '#ffffff', 2.6),
    () => F('M-52 -78C-48 -120 48 -120 52 -78Z', '#d8a53a', '#cccccc') + F('M-52 -78H76Q70 -66 40 -68H-52Z', '#d8a53a', '#cccccc') + Fr(0, -110, 5, '#d8a53a', '#cccccc', 3) + D('M-30 -38l20 4M30 -38l-20 4', 4),
    () => F('M-54 -70C-86 -40 -78 10 -66 40C-60 10 -56 -30 -46 -60ZM54 -70C86 -40 78 10 66 40C60 10 56 -30 46 -60Z', '#ffffff') + F('M-56 -68C-50 -124 50 -124 56 -68Q0 -90 -56 -68Z', '#ffffff') + [[-34, -84], [-12, -94], [12, -94], [34, -84]].map(([x, y], k) => Fr(x, y, 9, k % 2 ? '#f7d354' : '#ffffff', '#ffffff', 3) + K.ro(x, y, 3, nb ? '#111' : '#e07a3f', RIEN)).join('')][i];
  return s + costume(); }

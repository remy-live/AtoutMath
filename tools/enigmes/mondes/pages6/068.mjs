// LA DOUANE DES CANARDS — six péniches, trois passerelles : les nombres entiers, les décimaux qui ne sont pas entiers, et ceux qui ne sont ni l'un ni l'autre. Chaque péniche ne passe qu'une porte, et y prend sa lettre.
// Les pièges : croire que 9 sur 6 « ne tombe pas juste » (c'est 1,5), et que deux tiers est décimal parce que la calculatrice affiche une virgule (la division ne s'arrête jamais).
// Unicité : sorte() réduit la fraction DESSINÉE et regarde ce qui reste au dénominateur. Sur les 729 façons de choisir une porte par péniche, une seule écrit un mot (leurres tirés avec le dictionnaire).
import { crayon, doux, exige, frac, pastille, RIEN, semis, sorte, suite, titre } from '../outils-6-07.mjs';
const PENICHES = [[12, 4, 'CER'], [7, 2, 'TAR'], [2, 3, 'LUN'], [9, 6, 'BCO'], [10, 3, 'BGA'], [20, 5, 'NEP']], PORTES = [472, 682, 892], Y = (i) => 566 + i * 118;
export default { nom: 'La douane des canards', reponse: 'CANCAN', dur: 2, maths: ['fraction : entier, décimal ou ni l’un ni l’autre'], mecanisme: 'une porte par péniche', monde: 'six canaux dans l’herbe, des passerelles et un colvert douanier très à cheval', source: '6e, chapitre 7',
  police: 'jost', polices: ['lilita-one'], C: { encre: '#1b2f4b', herbe: '#a5d66b', eau: '#57b9c6', orange: '#f28a34', jaune: '#ffd447', creme: '#fffbea', marine: '#2a4a7c', vert: '#1f7a55', corr: '#c4123f' }, NB: { herbe: '#ffffff', eau: '#ffffff', orange: '#cccccc', jaune: '#ffffff', creme: '#ffffff', marine: '#666666', vert: '#bdbdbd' },
  consigne: 'Chaque péniche passe la porte qui convient à son nombre. Écris la lettre de chaque porte franchie, de haut en bas.', pouce: 'Fais la division : tombe-t-elle juste ? S’arrête-t-elle un jour ?',
  verifier: () => { exige([0, 1, 2].every(k => PENICHES.filter(p => sorte(p) === k).length === 2), 'deux péniches par sorte'); return PENICHES.map(p => p[2][sorte(p)]).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, G = 'lilita-one', { A, F, Fr, Fv, Fq, T, D, C } = crayon(K, 4), n1 = K.n1;
    // ── Le pré, ses touffes, ses pâquerettes. ──
    let s = K.fond(c('herbe')) + C(semis(120, 0, 360, 1050, 1140, 44, 5, [[120, 330, 110], [270, 330, 110], [400, 330, 110], [540, 330, 110]]).map(([x, y, q]) => q > .7 ? K.ro(x, y, 5, '#ffffff', RIEN) + K.ro(x, y, 2, '#f2b91f', RIEN) : K.p(`M${n1(x - 7)} ${n1(y)}l3 -10l4 8l4 -10l3 12`, 'none', K.o(3, '', '#7fb84b'))).join(''));
    s += C(K.p('M-40 -40H1090V318Q820 356 560 330T-40 350Z', '#cdeef0', RIEN)) + C([[1010, 60, .8]].map(([x, y, k]) => K.g(x, y, K.p('M-80 20C-90 -10 -50 -16 -40 -10C-30 -40 20 -36 24 -14C50 -28 84 -8 72 20Z', '#ffffff', RIEN), k)).join(''));
    // ── Le titre, la consigne, le douanier. ──
    s += titre(K, 68, 96, 'La douane des canards', 66, { F: G, a: 'start', f: c('orange'), bord: '#1b2f4b', be: 12 });
    s += colvert(K, 836, 410);
    s += K.consigne(66, 156, 590, 248, { z: 42, w: 700, lh: 1.12, v: 'center' });
    // ── Les six canaux. ──
    s += PENICHES.map((p, i) => { const y = Y(i); return F(`M-40 ${y - 38}H1090V${y + 42}H-40Z`, c('eau')) + D(`M-40 ${y - 31}H1090`, 3, nb ? '#bbbbbb' : '#3a97a6', '#bbbbbb') + suite(6, k => D(`M${330 + k * 118 + (i % 2) * 40} ${y + 8 + (k % 3) * 11}q9 -7 18 0t18 0`, 3.4, '#d8f4f2', '#999999')).join(''); }).join('');
    // ── Les trois passerelles, un panneau en tête, une porte sur chaque canal. ──
    s += PORTES.map((x, k) => { const bas = Y(5) + 60; let g = Fq(x - 24, 480, 48, bas - 480, nb ? '#fff' : '#c98a4e', 0) + suite(Math.floor((bas - 490) / 23), j => D(`M${x - 24} ${503 + j * 23}H${x + 24}`, 2.4, '#8d5a2c', '#aaaaaa')).join('') + D(`M${x - 31} 470V${bas + 6}M${x + 31} 470V${bas + 6}`, 7);
      g += Fq(x - 101, 412, 202, 94, c('creme'), 10) + ([['nombre', 'entier'], ['décimal,', 'pas entier'], ['ni l’un', 'ni l’autre']][k]).map((t, j) => K.t(x, 438 + j * 42, t, 38, { w: 700 })).join('');
      return g + PENICHES.map((p, i) => pastille(K, x, Y(i) + 2, p[2][k], 37, { z: 54, w: 800, fond: '#fffbea', e: 4.4 })).join(''); }).join('');
    s += PENICHES.map((p, i) => { const x = PORTES[sorte(p)], y = Y(i) + 2; return K.corr(K.p(`M310 ${y}H${x - 46}`, 'none', K.o(9, 'stroke-dasharray="2 18"', K.ROUGE)) + K.ro(x, y, 45, 'none', K.o(9, '', K.ROUGE))); }).join('');
    // ── Les péniches, la proue à droite, la fraction sur le pont. ──
    s += PENICHES.map((p, i) => peniche(K, 172, Y(i) + 30, p, i)).join('');
    // ── Le numéro sur une borne ; la difficulté, trois plumes. ──
    s += K.g(116, 1366, F('M-46 72V-20Q-46 -62 0 -62T46 -20V72Z', c('creme')) + F('M-46 -18V-20Q-46 -62 0 -62T46 -20V-18Z', c('orange'), '#dddddd') + K.t(0, 14, K.n, 58, { F: G }) + K.points(-28, 52, { pas: 28, signe: (x, y, q) => K.p(`M${x} ${y + 12}C${x - 11} ${y + 2} ${x - 8} ${y - 12} ${x} ${y - 14}C${x + 8} ${y - 12} ${x + 11} ${y + 2} ${x} ${y + 12}Z`, q ? (nb ? '#111' : c('vert')) : '#fff', K.o(3)) }));
    s += K.cases(1316, { x: 590, cote: 112, jeu: 22, z: 84, F: G, dessin: (x, y, k) => K.r(x - 7, y - 7, k + 14, k + 14, c('jaune'), 14, K.o(4)) + K.r(x, y, k, k, '#fff', 8, K.o(4)) });
    return s + K.pied({ z: 22, w: 600 }); },
  etapes: ['12 : 4 = 3 et 20 : 5 = 4, deux entiers ; lettres C et N.', '7 : 2 = 3,5 et 9 : 6 = 1,5 : la division s’arrête, ce sont des décimaux ; lettres A et C.', '2 divisé par 3 donne 0,666… et 10 divisé par 3 donne 3,333… : la division ne s’arrête jamais. Ni entiers, ni décimaux ; lettres N et A. De haut en bas : CANCAN !'] };
/** Une péniche ; la ligne de flottaison en (x, y), 250 de long. */
function peniche(K, X, Y, [a, b], i) { const nb = K.nb, c = K.c, { F, Fr, Fq, D, T } = crayon(K, 4), C1 = nb ? '#ffffff' : [c('orange'), c('marine'), c('vert')][i % 3], C2 = nb ? '#dddddd' : ['#2a4a7c', '#f28a34', '#ffd447'][i % 3];
  let s = F('M-118 -46H-62V-18H-118Z', '#ffffff') + F('M-124 -56H-56V-46H-124Z', C2) + K.r(-108, -38, 16, 15, nb ? '#ddd' : '#bfe9ec', 3, K.o(3)) + K.r(-86, -38, 16, 15, nb ? '#ddd' : '#bfe9ec', 3, K.o(3));
  s += F('M-130 -20H122L104 16Q100 22 90 22H-108Q-122 22 -124 10Z', C1) + D('M-126 -4H114', 3) + K.ro(98, -11, 3.6, K.encre, RIEN);
  // La fraction, sur une caisse au milieu du pont ; le caneton de quart, à la proue.
  s += Fq(-44, -90, 88, 100, '#ffffff', 6) + frac(K, 0, -40, a, b, 38, { w: 800 });
  s += F('M58 -20C52 -44 66 -52 78 -44C90 -52 100 -36 92 -20Z', nb ? '#fff' : '#ffd447') + Fr(80, -54, 14, nb ? '#fff' : '#ffd447') + F('M91 -58L106 -52L91 -47Z', c('orange'), '#bbbbbb', 3) + K.ro(83, -57, 2.8, K.encre, RIEN);
  return K.g(X, Y, s); }
/** Le colvert douanier, à mi-corps ; le bas du buste en (0, 0), haut de 360. */
function colvert(K, X, Y) { const nb = K.nb, c = K.c, { F, Fr, Fv, Fq, D, T, C } = crayon(K, 4.4), M = c('marine'), V = c('vert'), O = nb ? '#ffffff' : c('orange'), J = c('jaune');
  // Le buste en uniforme, le baudrier, les boutons.
  let s = F('M-122 0C-132 -86 -96 -136 -46 -148H46C96 -136 132 -86 122 0Z', nb ? '#ffffff' : M) + F('M-60 -140L40 0H86L-22 -148Z', nb ? '#dddddd' : '#fffbea') + [[30, -104], [46, -66], [58, -28]].map(([x, y]) => Fr(x - 60, y, 7, J, '#ffffff', 3)).join('') + [-1, 1].map(g => K.g(g * 82, -126, F('M-28 8Q0 -18 30 10L26 20H-24Z', J, '#ffffff'))).join('');
  // L'aile qui brandit le tampon ; l'autre, sur la hanche.
  s += F('M104 -112C150 -130 172 -180 158 -214C142 -224 120 -212 112 -194C100 -176 88 -152 80 -136Z', nb ? '#ffffff' : '#3f63a0') + D('M118 -184L146 -176M108 -164L138 -152', 3) + K.g(150, -240, Fq(-9, -44, 18, 40, nb ? '#fff' : '#c98a4e', 6) + Fr(0, -48, 14, nb ? '#fff' : '#c98a4e') + F('M-34 -6H34V14H-34Z', nb ? '#fff' : '#c98a4e') + F('M-38 14H38V26H-38Z', nb ? '#999' : '#c4123f', '#999999'), 1, 12);
  s += F('M-108 -110C-160 -96 -174 -44 -140 -12C-124 -8 -112 -18 -112 -30C-128 -50 -112 -76 -92 -84Z', nb ? '#ffffff' : '#3f63a0') + D('M-146 -40L-122 -42M-140 -62L-116 -58', 3);
  // Le col blanc, la tête verte, le bec.
  s += F('M-48 -146Q0 -124 48 -146L44 -170Q0 -152 -44 -170Z', '#ffffff') + F('M-62 -206C-66 -262 -36 -286 0 -286S66 -262 62 -206C60 -170 34 -158 0 -158S-60 -170 -62 -206Z', V, '#e2e2e2');
  s += [-1, 1].map(g => K.ro(g * 28, -232, 15, '#ffffff', K.o(3.6)) + K.ro(g * 28 + 3, -229, 7, K.encre, RIEN) + D(`M${g * 28 - 18} ${-250 + g * 2}L${g * 28 + 18} ${-250 - g * 2}`, 6)).join('');
  s += F('M-44 -196C-58 -186 -56 -170 -38 -168Q0 -156 38 -168C56 -170 58 -186 44 -196C26 -208 18 -220 0 -220S-26 -208 -44 -196Z', O) + D('M-46 -182Q0 -196 46 -182', 3.6) + D('M-8 -206v5M8 -206v5', 4);
  // Le képi.
  s += F('M-58 -262L-66 -318Q0 -342 66 -318L58 -262Q0 -280 -58 -262Z', nb ? '#ffffff' : M) + F('M-60 -276Q0 -296 60 -276L58 -258Q0 -278 -58 -258Z', nb ? '#dddddd' : '#c4123f') + F('M-58 -260Q0 -278 58 -260Q50 -240 0 -246Q-50 -240 -58 -260Z', nb ? '#555' : '#1b2f4b', '#555555') + Fr(0, -304, 12, J, '#ffffff', 3);
  return K.g(X, Y, s); }

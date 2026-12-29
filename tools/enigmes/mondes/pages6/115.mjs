// MÈTRES OU MÈTRES CARRÉS ? — cinq travaux dans une cabane d'écureuils, un par étage. Autour d'une chose, on veut son périmètre, en mètres ; pour la couvrir, son aire, en mètres carrés. À chaque étage, quatre noisettes, une seule a raison.
// Les pièges, trois par étage : le bon nombre avec l'autre unité ; l'autre grandeur ; le demi-périmètre (7 m, 8 m).
// Unicité : verifier() ne lit que le travail écrit et les deux longueurs, calcule, et exige une seule noisette juste (nombre ET unité). Se tromper partout de la même façon ne donne aucun mot, une seule faute non plus.
import { RIEN, boules, cote, crayon, enseigne, exige, seul, suite } from '../outils-6-12.mjs';
const TRAVAUX = [{ mots: ['la moquette', 'du salon'], sol: 'dessus', L: 5, l: 3, N: [['16 m', 'K'], ['15 m²', 'D'], ['15 m', 'H'], ['16 m²', 'J']] }, { mots: ['la guirlande', 'tout autour', 'du toit'], sol: 'autour', L: 4, l: 3, N: [['14 m²', 'U'], ['7 m', 'E'], ['12 m²', 'O'], ['14 m', 'I']] },
  { mots: ['la peinture', 'd’un mur'], sol: 'dessus', L: 4, l: 2, N: [['8 m²', 'V'], ['12 m²', 'S'], ['8 m', 'K'], ['12 m', 'L']] }, { mots: ['la barrière', 'tout autour', 'du potager'], sol: 'autour', L: 6, l: 2, N: [['12 m²', 'E'], ['8 m', 'U'], ['16 m', 'A'], ['16 m²', 'O']] }, { mots: ['le vernis', 'du parquet'], sol: 'dessus', L: 3, l: 3, N: [['9 m', 'F'], ['12 m', 'K'], ['9 m²', 'N'], ['12 m²', 'B']] }];
const juste = (t) => { exige((t.sol === 'autour') === t.mots.join(' ').includes('autour'), 'travail mal décrit'); return t.sol === 'autour' ? `${2 * (t.L + t.l)} m` : `${t.L * t.l} m²`; };
export default { nom: 'Mètres ou mètres carrés ?', reponse: 'DIVAN', dur: 2, maths: ['choisir entre périmètre et aire, et l’unité qui va avec'], mecanisme: 'une noisette juste par étage', monde: 'un arbre creux en automne, cinq étages à aménager et un écureuil au mètre pliant', source: '6e, chapitre 12',
  police: 'overpass', polices: ['oleo-script', 'barlow-condensed'], C: { encre: '#3b1d12', ciel: '#ffe9bf', feuille: '#c9481f', feuille2: '#e8772e', tronc: '#8f5a37', creme: '#fff8e8', mousse: '#5f8a3c', corr: '#0b6e8a' }, NB: { ciel: '#ffffff', feuille: '#ffffff', feuille2: '#ffffff', tronc: '#e8e8e8', creme: '#ffffff', mousse: '#ffffff' },
  consigne: 'Faut-il calculer un périmètre ou une aire ? À chaque étage, écris la lettre de la noisette qui a raison.',
  pouce: 'Pour ce travail, faut-il mesurer un tour, ou couvrir avec des carrés de 1 m de côté ?',
  verifier: () => TRAVAUX.map(t => seul(t.N, n => n[0] === juste(t), 'noisette')[1]).join(''),
  marque: (K, i) => numero(K, 0, 0, i + 1),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, P = crayon(K, 4), T = 'oleo-script', H0 = 374, PAS = 173;
    // ── Le ciel, la mousse au pied de l'arbre. ──
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#ffd88f'], [.6, '#fff0d2'], [1, '#fff0d2']]));
    s += P.S([[980, 700, 60], [700, 1000, 40], [900, 1130, 52]].map(([x, y, r]) => K.ro(x, y, r, '#ffe0a0', `${RIEN} opacity=".6"`)).join('')) + P.F('M-40 1262Q260 1232 560 1256T1090 1246V1640H-40Z', '#6f9a45', '#ffffff', 4.4);
    // ── Le tronc et ses racines. ──
    s += P.F('M58 250C44 600 52 900 40 1180C32 1230 -10 1262 -40 1276V1300H640C600 1284 556 1250 546 1200C528 900 540 600 528 250Z', '#8f5a37', '#e6e6e6', 5);
    s += P.S(K.p('M52 500q-6 90 2 180M536 520q6 90 -2 170M46 900q-8 90 -2 190M538 930q2 80 8 150M20 1262q30 -20 44 -60M580 1270q-24 -20 -34 -50', 'none', K.o(5, 'opacity=".5"', '#5d3520')));
    s += P.F('M-40 1296Q120 1276 330 1290T700 1284T1090 1290V1640H-40Z', '#5f8a3c', '#ffffff', 4.4);
    // ── La ramure : le titre et la consigne dans les feuilles. ──
    const F1 = boules([[-10, 270, 90], [70, 322, 70], [130, 330, 68], [200, 334, 70], [270, 332, 70], [340, 336, 70], [410, 334, 70], [480, 332, 72], [550, 326, 74], [646, 308, 84], [738, 250, 70], [780, 160, 70], [690, 160, 76], [760, 60, 90], [-20, 120, 90]]);
    s += K.p(F1, 'none', K.o(10)) + K.p(F1 + '', nb ? '#fff' : c('feuille'), RIEN) + K.r(-40, -40, 730, 370, nb ? '#fff' : c('feuille'), 0, RIEN);
    s += P.S([[34, 70], [250, 26], [560, 40], [700, 60], [728, 160], [30, 210], [742, 262], [22, 330]].map(([x, y], i) => K.g(x, y, K.p('M0 -20C16 -14 18 8 0 24C-18 8 -16 -14 0 -20ZM0 -14V24', i % 2 ? '#e8772e' : '#f29b3f', K.o(2.4, 'opacity=".8"', '#8f2d12')), 1, i * 47)).join(''));
    s += enseigne(K, 66, 106, 'Mètres ou', 92, { F: T, w: 700, a: 'start', f: '#ffd86b', bord: '#3b1d12', be: 14, ombre: '#7a230d', nb: '#111' }) + enseigne(K, 66, 188, 'mètres carrés ?', 84, { F: T, w: 700, a: 'start', f: '#fff8e8', bord: '#3b1d12', be: 14, ombre: '#7a230d', nb: '#111' });
    s += K.consigne(66, 230, 670, 150, { z: 42, w: 700, lh: 1.12, v: 'center', ls: -.8, f: nb ? '#111' : '#fff8e8' });
    // ── Cinq étages : la pièce éclairée, le travail, le plan coté ; puis la branche et ses quatre noisettes. ──
    s += TRAVAUX.map((t, i) => { const y = H0 + 24 + i * PAS, bon = juste(t), u = 24, w = t.L * u, h = t.l * u, X = 356 - w / 2, Y = y + (w < 80 ? 48 : 57) - h / 2; let g = '';
      g += K.p(`M540 ${y - 4}C680 ${y - 14} 860 ${y + 4} 1090 ${y - 16}V${y - 4}C860 ${y + 14} 680 ${y + 8} 540 ${y + 26}Z`, nb ? '#e6e6e6' : c('tronc'), K.o(4.4));
      g += K.r(70, y - 6, 446, 158, nb ? '#fff' : '#5d3520', 34, K.o(4.6)) + K.r(80, y + 3, 426, 140, nb ? '#fff' : c('creme'), 27, K.o(3.4));
      g += t.mots.map((m, j) => K.t(100, y + 75 + (j - (t.mots.length - 1) / 2) * 42, m, 40, { w: 600, a: 'start', F: 'barlow-condensed' })).join('');
      g += plan(K, P, i, X, Y, w, h) + cote(K, [X, Y + h], [X + w, Y + h], `${t.L} m`, { d: w < 80 ? 11 : 23, z: 40, rappel: false, h: 9, w: 700, F: 'barlow-condensed', ...(w < 80 ? { vide: 0, dt: [0, 21] } : { vide: 60 }) }) + K.t(X + w + 13, Y + h / 2 + 2, `${t.l} m`, 40, { w: 700, a: 'start', F: 'barlow-condensed' });
      g += t.N.map(([n, l], j) => K.g(604 + j * 108, y + 88, noisette(K, P, n, l, n === bon))).join('');
      return g + numero(K, 78, y + 2, i + 1); }).join('');
    // ── L'écureuil, et sa souche au numéro. ──
    s += K.g(866, 232, ecureuil(K, P));
    s += K.points(842, 1344, { pas: 48, signe: (x, y, p) => K.g(x, y, K.p('M0 -24C20 -16 20 8 0 22C-20 8 -20 -16 0 -24Z', p ? nb ? '#111' : '#f29b3f' : '#ffffff', K.o(3.4)) + K.p('M0 -10V28', 'none', K.o(3, '', p && nb ? '#fff' : E)), 1, 20) });
    s += K.ov(890, 1432, 74, 50, nb ? '#fff' : '#f3cf9a', K.o(4.6)) + P.S(K.ov(890, 1432, 60, 39, 'none', K.o(2.6, '', '#c08a52'))) + K.t(890, 1436, K.n, 46, { w: 800 });
    return s + K.cases(1374, { x: 408, cote: 108, jeu: 34, z: 84, marque: 28, dessin: (x, y, k) => P.S(K.r(x + 5, y + 8, k, k, '#38561f', 16, `${RIEN} opacity=".6"`)) + K.r(x, y, k, k, '#ffffff', 16, K.o(5)) }) + K.pied({ z: 20, w: 600, f: nb ? '#111' : '#ffffff' }); },
  etapes: ['Tout autour, c’est un périmètre, en m. Couvrir, c’est une aire, en m².', '1 : 5 × 3 = 15 m², D. 2 : le tour du toit, 2 × (4 + 3) = 14 m, I. 3 : 4 × 2 = 8 m², V. 4 : le tour du potager, 2 × (6 + 2) = 16 m, A. 5 : 3 × 3 = 9 m², N.', 'Le bon nombre avec la mauvaise unité ne vaut rien : 15 m de moquette, c’est un ruban !', 'La cabane est finie : l’écureuil s’allonge sur son DIVAN.'] };
function numero(K, x, y, n) { return K.ro(x, y, 25, K.nb ? '#111' : K.encre, K.o(3.4, '', '#ffffff')) + K.t(x, y + 3, n, 36, { w: 800, f: '#ffffff' }); }
/** Ce qu'on pose : la chose couverte, ou la chose bordée. */
function plan(K, P, i, x, y, w, h) { const nb = K.nb, gris = nb ? '#777' : null;
  if (i === 0) return K.p(`M${x} ${y}h${w}v${h}h${-w}Z`, nb ? K.motif('moq', 14, 14, '<rect width="14" height="14" fill="#fff"/><circle cx="7" cy="7" r="2.600" fill="#999"/>', 45) : K.motif('moq', 14, 14, '<rect width="14" height="14" fill="#7fb7a6"/><circle cx="7" cy="7" r="2.800" fill="#cfe8de"/>', 45), K.o(4.4));
  if (i === 1) return K.r(x, y, w, h, '#ffffff', 0, K.o(4.4)) + tourne(x, y, w, h, 18).map(([a, b], j) => K.ro(a, b, 6.4, nb ? '#fff' : ['#ffcf3f', '#e8533f', '#3f9fc4'][j % 3], K.o(2.8))).join('');
  if (i === 2) return K.r(x, y, w, h, '#ffffff', 0, RIEN) + K.p(`M${x} ${y}h${w * .62}l-8 ${h * .25}l12 ${h * .25}l-10 ${h * .25}l6 ${h * .25}h${-w * .62}Z`, gris ? '#dcdcdc' : '#8fb8e8', RIEN) + K.r(x, y, w, h, 'none', 0, K.o(4.4));
  if (i === 3) return K.r(x, y, w, h, nb ? '#fff' : '#d9ecc3', 0, K.o(3)) + tourne(x, y, w, h, 13.5).map(([a, b]) => K.r(a - 3.4, b - 8, 6.8, 16, nb ? '#fff' : '#f0a35a', 2, K.o(2.4))).join('');
  return K.r(x, y, w, h, nb ? '#fff' : '#eab676', 0, K.o(4.4)) + K.p(suite(5, j => `M${x} ${y + (j + 1) * h / 6}h${w}`).join('') + suite(6, j => `M${x + ((j * 37) % 62) + 9} ${y + j * h / 6}v${h / 6}`).join(''), 'none', K.o(2.4)); }
function tourne(x, y, w, h, d) { const a = Math.round(w / d), b = Math.round(h / d); return [...suite(a, i => [x + i * w / a, y]), ...suite(b, i => [x + w, y + i * h / b]), ...suite(a, i => [x + w - i * w / a, y + h]), ...suite(b, i => [x, y + h - i * h / b])]; }
/** Une noisette pendue : sa lettre sur la collerette, sa mesure sur la coque. */
function noisette(K, P, n, l, bon) { return K.p('M0 -58V-84', 'none', K.o(6)) + P.F('M-44 0L-51 -16L-40 -22L-42 -42L-26 -42L-14 -60H14L26 -42L42 -42L40 -22L51 -16L44 0Z', '#7fa650', '#e2e2e2', 4) + P.F('M-50 -8Q0 -20 50 -8C54 30 24 54 0 62C-24 54 -54 30 -50 -8Z', '#fbdcaa', '#ffffff', 4) + K.ro(0, -32, 25, '#ffffff', K.o(3.6)) + K.t(0, -30, l, 40, { w: 800 }) + K.t(0, 21, n.replace(' ', '\u202f'), 42, { w: 700, F: 'barlow-condensed' }) + K.corr(K.ro(0, -32, 29, 'none', K.o(bon ? 8 : 0, '', bon ? K.ROUGE : 'none')) + (bon ? K.p('M-24 40Q0 47 24 40', 'none', K.o(6, '', K.ROUGE)) : '')); }
/** L'écureuil en salopette, assis sur la première branche, un mètre pliant dans les pattes. (0, 0) : la poitrine. */
function ecureuil(K, P) { const nb = K.nb, E = K.encre, R = '#d9632a', cr = '#fff0d6', V = '#3f7d6a', o = 4.2; let s = '';
  s += P.F('M44 130C120 140 136 70 112 14C94 -30 108 -60 78 -92C44 -120 20 -74 50 -46C72 -20 46 40 30 90Z', '#b84a1c', '#dcdcdc', o) + P.S(K.p('M66 112C100 104 106 58 90 14C78 -22 90 -48 72 -72', 'none', K.o(7, 'opacity=".55"', '#f3a15e')));
  s += P.F('M-54 132C-66 70 -50 6 0 6S66 70 54 132Z', R, '#dcdcdc', o) + P.F('M-52 132C-62 90 -54 62 -40 54H40C54 62 62 90 52 132Z', V, '#ffffff', o) + K.p('M-36 56L-24 22M36 56L24 22', 'none', K.o(13)) + K.p('M-36 56L-24 22M36 56L24 22', 'none', K.o(6, '', nb ? '#fff' : V));
  s += P.F('M-60 142C-60 122 -14 122 -14 142ZM14 142C14 122 60 122 60 142Z', R, '#dcdcdc', o);
  s += [-1, 1].map(g => P.F(`M${g * 26} -96L${g * 54} -146L${g * 62} -80Z`, R, '#dcdcdc', o) + K.p(`M${g * 54} -146l${g * 3} -13M${g * 54} -146l${g * -5} -11`, 'none', K.o(3.6))).join('');
  s += P.F('M0 -118C44 -118 72 -88 68 -46C64 -10 34 8 0 8S-64 -10 -68 -46C-72 -88 -44 -118 0 -118Z', R, '#dcdcdc', o) + P.F('M0 -46C16 -60 50 -50 50 -26C50 -4 26 4 0 4S-50 -4 -50 -26C-50 -50 -16 -60 0 -46Z', cr, '#ffffff', 3.6);
  s += [-29, 29].map(x => P.oeil(x, -66, 13, -.7, .6)).join('') + P.F('M-10 -46Q0 -52 10 -46Q8 -36 0 -34Q-8 -36 -10 -46Z', E, '#111111', 2.6) + K.p('M0 -34V-26M-16 -24Q-8 -16 0 -25Q8 -16 16 -24', 'none', K.o(3.6)) + K.p('M-7 -19V-9H7V-19', nb ? '#fff' : '#ffffff', K.o(3)) + K.p('M-42 -88q12 -9 24 -3M42 -88q-12 -9 -24 -3', 'none', K.o(3.8));
  // Le mètre pliant, en zigzag, tenu à deux pattes ; le numéro sur la bavette n'y est pas : il est sur la souche.
  const M = 'M-112 -28L-84 72L-46 92L30 72L62 26';
  s += K.p('M-128 -44L-92 62L-58 -20L-22 88L40 84', 'none', K.o(19)) + K.p('M-128 -44L-92 62L-58 -20L-22 88L40 84', 'none', K.o(11, '', nb ? '#fff' : '#ffd447')) + K.p('M-121 -24l7 -3M-114 -4l7 -3M-107 16l7 -3M-100 36l7 -3M-83 40l-7 -3M-75 20l-7 -3M-67 0l-7 -3M-49 6l7 -2M-42 28l7 -2M-35 50l7 -2M-6 82v8M12 81v8', 'none', K.o(2.6)) + [[-92, 62], [-58, -20], [-22, 88]].map(([x, y]) => K.ro(x, y, 5, nb ? '#fff' : '#c9481f', K.o(2.6))).join('');
  return s + P.T('M-46 34C-62 44 -62 60 -44 66', 17, R, '#dcdcdc', o) + P.T('M46 34C62 48 60 70 38 80', 17, R, '#dcdcdc', o); }

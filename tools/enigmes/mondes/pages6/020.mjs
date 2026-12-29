// LA CHASSE AU MILLIÈME — vingt-cinq roues dentées, un nombre sur chacune. Un, deux ou trois points disent s'il faut ajouter un dixième, un centième ou un millième : le résultat est sur l'une des roues voisines, et ainsi de suite jusqu'au fromage.
// Les pièges : 2,889 + 1 millième = 2,89 ; 2,89 + 1 centième = 2,9 ; 2,9 + 1 dixième = 3, pas 2,10 ; 3 + 1 centième = 3,01, pas 3,1. Toutes ces erreurs sont écrites à côté, sur des roues qui finissent en impasse.
// Unicité : verifier() suit le chemin sur la grille DESSINÉE, exige une seule roue voisine à chaque pas, et vérifie qu'aucune roue fausse ne ramène au bon chemin (sinon une lettre fausse passerait).
import { RIEN, crayon, distincts, dm, doux, n1, suite, vers } from '../outils-6-02.mjs';
// Ligne par ligne : le nombre, le nombre de points (0 : le fromage), la lettre.
const ROUES = [[['2,98', 1, 'R'], ['3,1', 2, 'I'], ['3,02', 1, 'S'], ['3,12', 1, 'O'], ['3,22', 2, 'U']], [['2,99', 1, 'P'], ['3', 2, 'E'], ['3,01', 1, 'N'], ['3,11', 3, 'T'], ['3,21', 3, 'C']], [['2,89', 2, 'M'], ['2,9', 1, 'M'], ['2,10', 1, 'U'], ['3,111', 2, 'A'], ['3,112', 2, 'R']], [['2,889', 3, 'E'], ['2,899', 1, 'S'], ['3,131', 2, 'O'], ['3,121', 0, 'L'], ['3,122', 1, 'I']], [['2,989', 2, 'T'], ['2,999', 3, 'A'], ['3,13', 3, 'R'], ['3,221', 3, 'N'], ['3,222', 1, 'P']]];
const DEBUT = [0, 3], AJOUT = { 1: 1000, 2: 100, 3: 10 }, R = ([x, y]) => ROUES[y]?.[x], VOISINES = ([x, y]) => [[x, y - 1], [x + 1, y], [x, y + 1], [x - 1, y]].filter(R);
const suivante = (p) => { const [n, k] = R(p), L = VOISINES(p).filter(q => dm(R(q)[0]) === dm(n) + AJOUT[k]); if (L.length > 1) throw new Error('deux roues voisines pour ' + n); return L[0]; };
const chemin = () => { distincts(ROUES.flat().map(r => dm(r[0])), 'roues'); const L = [DEBUT]; while (R(L.at(-1))[1]) { const q = suivante(L.at(-1)); if (!q) throw new Error('impasse sur le bon chemin'); L.push(q); } const sur = (p) => L.some(q => q[0] === p[0] && q[1] === p[1]);
  ROUES.forEach((r, y) => r.forEach((_, x) => { if (!sur([x, y])) { const q = suivante([x, y]); if (q && sur(q)) throw new Error('une roue fausse ramène au chemin : ' + R([x, y])[0]); } })); return L; };
export default { nom: 'La chasse au millième', reponse: 'EMMENTAL', dur: 3, maths: ['ajouter un dixième, un centième, un millième'], mecanisme: 'de roue en roue, un pas à la fois', monde: 'le mécanisme d’une horloge géante, traversé par une souris', source: '6e, chapitre 2',
  police: 'josefin-sans', polices: ['cinzel-decorative'], C: { encre: '#1d1a24', nuit: '#17414c', nuit2: '#0f323b', laiton: '#e9b94f', cuivre: '#d97f47', acier: '#9fb9bd', creme: '#fff5dc', souris: '#c9c2cf', corr: '#d0136c' },
  NB: { nuit: '#ffffff', nuit2: '#ffffff', laiton: '#e6e6e6', cuivre: '#e6e6e6', acier: '#e6e6e6', creme: '#ffffff', souris: '#ffffff' },
  consigne: 'La souris part de 2,889. Les points d’une roue disent combien ajouter : le résultat est sur une roue voisine, jamais en diagonale. Avance jusqu’au fromage. Écris les lettres du chemin, départ compris.',
  pouce: '9 millièmes et encore 1 millième, en quoi peut-on les échanger ?',
  verifier: () => chemin().map(p => R(p)[2]).join(''),
  feuille(K) { const nb = K.nb, E = K.encre, c = K.c, P = crayon(K, 3.6), { A, F, Fr, Fv, Fq, T, D, O, C } = P, G = 'cinzel-decorative', cr = nb ? '#111' : c('creme');
    /** Une roue dentée : n dents, entre les rayons a et b. */
    const roue = (x, y, a, b, n, t = 0) => 'M' + suite(n, i => { const p = 360 / n, k = t + i * p; return [vers([x, y], k - p * .27, a), vers([x, y], k - p * .17, b), vers([x, y], k + p * .17, b), vers([x, y], k + p * .27, a)].map(q => q.map(n1).join(' ')).join('L'); }).join('L') + 'Z';
    let s = K.fond(nb ? '#fff' : K.degrade('nuit', [[0, '#1d5260'], [.6, '#17414c'], [1, '#0f323b']]));
    // De très grandes roues, dans l'ombre.
    s += C([[1010, 420, 250, 24], [20, 380, 170, 18], [40, 1330, 230, 22], [1000, 1360, 200, 20]].map(([x, y, r, n]) => K.p(roue(x, y, r, r + 24, n), '#0f323b', 'stroke="none" opacity=".55"') + K.ro(x, y, r * .6, '#1b4a56', 'stroke="none" opacity=".8"')).join(''));
    // ── Le cadran, sans aiguilles : il porte le numéro. La souris est assise dessus. ──
    const X0 = 892, Y0 = 152; s += K.p(roue(X0, Y0, 84, 98, 24), nb ? '#e6e6e6' : c('laiton'), K.o(3.6)) + K.ro(X0, Y0, 72, nb ? '#fff' : c('creme'), K.o(4)) + suite(12, i => { const a = vers([X0, Y0], i * 30, 65), b = vers([X0, Y0], i * 30, i % 3 ? 58 : 52); return K.li(a[0], a[1], b[0], b[1], i % 3 ? 3 : 5); }).join('') + K.t(X0, Y0 + 6, K.n, 62, { F: G, w: 900 });
    s += K.g(738, 236, souris(K, P), .94);
    // ── Les roues : leur corps, le chemin (à la solution), puis leur disque clair. ──
    const px = 163, py = 164, XX = (x) => 250 + x * px, YY = (y) => 552 + y * py, ch = chemin(), M = [c('laiton'), c('cuivre'), c('acier')];
    s += ROUES.map((r, y) => r.map((_, x) => O(roue(XX(x) + 5, YY(y) + 8, 70, 81, 16, (x + y) % 2 ? 11.25 : 0), '#081f26', 'opacity=".5"') + K.p(roue(XX(x), YY(y), 70, 81, 16, (x + y) % 2 ? 11.25 : 0), M[(x + 2 * y) % 3], K.o(3.4))).join('')).join('');
    s += K.corr(K.p('M' + ch.map(([x, y]) => `${XX(x)} ${YY(y)}`).join('L'), 'none', K.o(20, '', K.ROUGE)));
    s += ROUES.map((r, y) => r.map(([n, k, l], x) => { const a = XX(x), b = YY(y), sur = ch.some(q => q[0] === x && q[1] === y); let t = K.ro(a, b, 63, nb ? '#fff' : c('creme'), sur ? (K.sol ? K.o(8, '', K.ROUGE) : K.o(3.4)) : K.o(3.4));
      t += K.t(a, b - 34, l, 38, { w: 700 }) + K.t(a, b + 5, n, 41, { w: 700 });
      return t + (k ? suite(k, i => K.ro(a + (i - (k - 1) / 2) * 21, b + 39, 7.6, nb ? '#111' : '#b3401f', RIEN)).join('') : K.g(a, b + 40, fromage(K, P), .62)); }).join('')).join('');
    // Le départ : un écriteau en flèche qui sort de la marge, à la hauteur de la première roue ; au-dessus, les deux poids de l'horloge, en pommes de pin comme sous un coucou.
    const [dx, dy] = DEBUT, yd = YY(dy), xf = XX(dx) - 85, pin = (x, y0, y1, f) => K.p(`M${x} ${y0}V${y1 - 50}`, 'none', K.o(8)) + C(K.p(`M${x} ${y0}V${y1 - 50}`, 'none', K.o(3.4, 'stroke-dasharray="7 6"', '#e9b94f'))) + F(`M${x} ${y1 - 56}C${x + 34} ${y1 - 52} ${x + 34} ${y1 + 14} ${x} ${y1 + 58}C${x - 34} ${y1 + 14} ${x - 34} ${y1 - 52} ${x} ${y1 - 56}Z`, f, '#e6e6e6') + [[-34, 22], [-14, 25], [6, 23], [25, 16]].map(([v, w]) => D(`M${x - w} ${y1 + v - 8}Q${x - w / 2} ${y1 + v + 12} ${x} ${y1 + v}Q${x + w / 2} ${y1 + v + 12} ${x + w} ${y1 + v - 8}`, 3)).join('');
    s += pin(86, 470, 660, '#d97f47') + pin(134, 470, 790, '#e9b94f');
    s += K.p(`M-40 ${yd - 34}H${xf - 18}L${xf} ${yd}L${xf - 18} ${yd + 34}H-40Z`, nb ? '#fff' : c('creme'), K.o(4.4)) + K.t(111, yd + 3, 'départ', 28, { w: 700 });
    // ── Le titre, la consigne, ce que valent les points. ──
    s += K.t(68, 96, 'La chasse', 76, { F: G, w: 900, a: 'start', f: nb ? '#111' : c('laiton') }) + K.t(68, 178, 'au millième', 76, { F: G, w: 900, a: 'start', f: nb ? '#111' : c('laiton') });
    s += K.points(538, 94, { pas: 46, signe: (x, y, p) => K.p(roue(x, y, 13, 20, 8), p ? nb ? '#111' : c('cuivre') : nb ? '#fff' : c('nuit'), K.o(3, '', nb ? '#111' : c('creme'))) + K.ro(x, y, 5, nb ? '#fff' : c('nuit'), RIEN) });
    s += K.consigne(66, 246, 918, 148, { z: 34, w: 600, lh: 1.08, v: 'center', f: cr });
    s += [['un dixième', 1, 66], ['un centième', 2, 353], ['un millième', 3, 664]].map(([t, k, x], i) => { const w = [273, 297, 320][i]; return K.r(x, 402, w, 52, nb ? '#fff' : c('creme'), 26, K.o(3.4)) + suite(k, j => K.ro(x + 28 + j * 21, 428, 7.6, nb ? '#111' : '#b3401f', RIEN)).join('') + K.t(x + 24 + k * 21, 431, '+ ' + t, 33, { w: 700, a: 'start' }); }).join('');
    s += O('M-40 1500H1090V1640H-40Z', '#0b262d');
    return s + K.cases(1354, { cote: 96, jeu: 20, z: 72, dessin: (x, y, k) => K.p(roue(x + k / 2, y + k / 2, k * .63, k * .7, 12, 15), nb ? '#fff' : c('laiton'), K.o(3)) + K.r(x, y, k, k, '#ffffff', 14, K.o(4)) }) + K.pied({ z: 21, w: 600, f: cr }); },
  etapes: ['Un rang qui déborde s’échange : 9 millièmes et 1 millième font 1 centième.', '2,889 (E) + 0,001 = 2,89 (M). 2,89 + 0,01 = 2,9 (M). 2,9 + 0,1 = 3 (E), et non 2,10. 3 + 0,01 = 3,01 (N). 3,01 + 0,1 = 3,11 (T). 3,11 + 0,001 = 3,111 (A). 3,111 + 0,01 = 3,121 (L).', 'La souris arrive à l’heure du goûter : EMMENTAL !'] };
/** Une part de fromage à trous. */
function fromage(K, P) { const { F, Fr } = P; return F('M-44 10L30 -24Q46 -14 46 10V28H-44Z', '#ffd75e') + K.p('M-44 10H46', 'none', K.o(3.6)) + Fr(-18, 20, 5, '#e9a93a', '#cccccc', 2.4) + Fr(14, 18, 6, '#e9a93a', '#cccccc', 2.4) + Fr(20, -6, 6, '#e9a93a', '#cccccc', 2.4); }
/** Une souris d'horloger, debout, une clé dans la patte ; (0, 0) : ses pieds. */
function souris(K, P) { const { F, Fr, Fv, D, T, oeil } = P, nb = K.nb, f = '#c9c2cf'; let s = T('M-30 -14C-80 -4 -96 -40 -74 -60C-60 -72 -48 -56 -60 -46', 8, '#e8a3ad', '#fff', 3.2);
  s += F('M-40 0C-50 -50 -34 -88 0 -90C34 -88 50 -50 40 0Z', f) + F('M-22 0C-28 -36 -18 -60 0 -60C18 -60 28 -36 22 0Z', '#fff5dc', '#ffffff', 3) + F('M-34 0q-14 0 -14 -8q14 -8 30 0v8ZM34 0q14 0 14 -8q-14 -8 -30 0v8Z', '#e8a3ad', '#ffffff', 3.2);
  s += T('M32 -64Q58 -66 66 -88', 13, f, '#fff', 3.4) + T('M-32 -64Q-52 -52 -40 -34', 13, f, '#fff', 3.4) + K.g(74, -112, Fr(0, -22, 17, '#e9b94f', '#eeeeee', 3.4) + Fr(0, -22, 7, '#17414c', '#ffffff', 3) + F('M-5 -6H5V32H18V40H5V44H-5Z', '#e9b94f', '#eeeeee', 3.4), 1, 14);
  s += [-1, 1].map(g => Fr(g * 40, -160, 27, f) + Fr(g * 40, -160, 16, '#e8a3ad', '#eeeeee', 2.6)).join('') + F('M0 -166C36 -166 50 -140 44 -118C36 -94 14 -80 0 -80C-14 -80 -36 -94 -44 -118C-50 -140 -36 -166 0 -166Z', f);
  return s + oeil(-18, -130, 11, .5, .2) + oeil(18, -130, 11, .5, .2) + Fv(0, -106, 8, 6, '#e0607a', '#111111', 2.4) + D('M0 -100V-95M-9 -96Q0 -88 9 -96', 3) + D('M-22 -104l-26 -6M-22 -98l-26 4M22 -104l26 -6M22 -98l26 4', 2.2) + F('M-14 -80L0 -72L14 -80V-62L0 -69L-14 -62Z', '#d97f47', '#dddddd', 3); }

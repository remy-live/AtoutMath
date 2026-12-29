// FRACTION OU VIRGULE — cinq pierres de curling portent une fraction, sept cibles un nombre décimal. On relie à la règle ce qui est égal : le trait traverse une lettre.
// Le piège : lire « 3 sur 4 » comme « 3,4 » et « 1 sur 2 » comme « 1,2 ». Ces deux cibles-là existent, et leur trait passe sur une lettre qui n'écrit aucun mot.
// Unicité : verifier() fait la division, trouve la cible, puis exige que le vrai trait passe au centre d'une seule lettre et à plus de 62 de toutes les autres.
import { FR, crayon, doux, exige, frac, loinDe, oval, pareil, pastille, RIEN, semis, seul, suite, titre, virgule } from '../outils-6-07.mjs';
const PIERRES = [[1, 2], [3, 2], [3, 4], [1, 4], [5, 2]], CIBLES = ['0,75', '0,5', '1,2', '2,5', '1,5', '3,4', '0,25'];
// La lettre et la place de chaque pastille sur la glace : les cinq premières sont sur les bons traits, les autres sur des traits d'étourdi.
const LETTRES = [['G', 179, 998], ['I', 512, 875], ['V', 326, 896], ['R', 893, 761], ['E', 698, 875], ['T', 572, 1028], ['N', 341, 761], ['S', 908, 960], ['O', 672, 1015], ['A', 295, 1015]];
const X = (i) => 157 + 184 * i, C7 = (i) => 111 + 138 * i, PY = 1190, CY = 590, DE = (i) => [X(i), 1100], A = (j) => [C7(j), 676];
const but = (p) => { const v = virgule(p); return seul(CIBLES.map((c, j) => j), j => CIBLES[j] === v, v); };
const lue = (i) => { const j = but(PIERRES[i]), L = LETTRES.map(([l, x, y]) => [l, loinDe([x, y], DE(i), A(j))]), r = seul(L, q => q[1] < 6, 'lettre traversée'); exige(L.every(q => q === r || q[1] > 62), 'une autre lettre trop près du trait'); return r[0]; };
export default { nom: 'Fraction ou virgule ?', reponse: 'GIVRE', dur: 1, maths: ['fraction et écriture décimale'], mecanisme: 'tirer des traits à la règle', monde: 'une piste de curling, un morse balaie la glace avec sa moustache', source: '6e, chapitre 7',
  police: 'rubik', polices: ['bowlby-one'], C: { encre: '#14264a', glace: '#e4f2fa', bleu: '#2f77c2', rouge: '#dc3a2e', jaune: '#f7c544', morse: '#b0745a', granit: '#97a4b4', corr: '#d0168a' }, NB: { glace: '#ffffff', bleu: '#c4c4c4', rouge: '#8a8a8a', jaune: '#ffffff', morse: '#e4e4e4', granit: '#d2d2d2' },
  consigne: 'À la règle, relie de point à point chaque fraction au nombre décimal égal. Écris dessous la lettre traversée.', pouce: 'Trois demis, c’est une fois et demie. Et un quart d’euro, combien de centimes ?',
  verifier: () => { exige(!PIERRES.some((p, i) => PIERRES.some((q, j) => j < i && pareil(p, q))), 'deux pierres égales'); return PIERRES.map((p, i) => lue(i)).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, G = 'bowlby-one', { A: Ap, F, Fr, Fv, Fq, T, D, C } = crayon(K, 4), n1 = K.n1;
    let s = K.fond(nb ? '#fff' : c('bleu'));
    // ── La piste : une bande rouge, une bande jaune, la glace et ses gouttes gelées. ──
    s += F(doux([[-14, 176], [1064, 176], [1064, 1640], [-14, 1640]], 90), c('rouge'), '#ffffff') + F(doux([[4, 194], [1046, 194], [1046, 1640], [4, 1640]], 76), c('jaune'), '#ffffff', 3) + F(doux([[20, 210], [1030, 210], [1030, 1640], [20, 1640]], 64), c('glace'), '#ffffff');
    s += C(semis(260, 34, 230, 980, 1250, 26, 3).map(([x, y, q]) => K.ro(x, y, 2 + q * 3, '#ffffff', RIEN)).join('') + [[60, 420, 250], [560, 520, 160], [120, 1290, 330], [640, 1300, 300]].map(([x, y, l]) => K.p(`M${x} ${y}l${l} -46`, 'none', K.o(16, 'opacity=".55"', '#ffffff'))).join(''));
    // ── Le titre, sur le mur de la patinoire. ──
    s += titre(K, 66, 112, 'Fraction ou virgule\u202f?', 74, { F: G, a: 'start', f: '#ffffff', ombre: '#14264a', dx: 5, dy: 6, be: 4 });
    // ── Le morse, et le sillage bien brillant qu'il laisse. ──
    s += C(K.p('M540 520Q760 470 1030 500V560Q760 530 540 566Z', '#ffffff', 'stroke="none" opacity=".9"')) + morse(K, 800, 528);
    s += K.consigne(66, 232, 506, 282, { z: 43, w: 600, lh: 1.2, v: 'center' });
    // ── Les sept cibles. ──
    s += CIBLES.map((v, j) => { const x = C7(j); return Fr(x, CY, 66, c('bleu')) + Fr(x, CY, 51, '#ffffff', '#ffffff', 3) + K.t(x, CY + 2, v, v.length > 3 ? 38 : 44, { w: 700 }) + K.ro(x, 676, 9, E, K.o(5, '', nb ? '#fff' : '#ffffff')) + K.ro(x, 676, 9, E, RIEN); }).join('');
    // ── Les traits de la solution, puis les lettres sur la glace. ──
    s += PIERRES.map((p, i) => { const [a, b] = DE(i), [u, v] = A(but(p)); return K.corr(K.p(`M${a} ${b}L${u} ${v}`, 'none', K.o(6, '', K.ROUGE))); }).join('');
    s += LETTRES.map(([l, x, y]) => pastille(K, x, y, l, 29, { z: 44 }) + (PIERRES.some((p, i) => lue(i) === l) ? K.corr(K.ro(x, y, 34, 'none', K.o(7, '', K.ROUGE))) : '')).join('');
    // ── Les cinq pierres : le granit, la poignée qui dépasse, l'étiquette. ──
    s += PIERRES.map(([a, b], i) => { const x = X(i), h = i % 2 ? c('jaune') : c('rouge'); const o = PY + 16, S = `M${x - 46} ${o - 60}H${x + 46}C${x + 88} ${o - 60} ${x + 88} ${o + 58} ${x + 46} ${o + 58}H${x - 46}C${x - 88} ${o + 58} ${x - 88} ${o - 60} ${x - 46} ${o - 60}Z`;
      return C(K.ov(x, o + 60, 78, 9, '#a9c8dc', RIEN)) + T(`M${x - 12} ${o - 62}V${o - 72}Q${x - 12} ${o - 80} ${x} ${o - 80}H${x + 44}`, 15, h) + F(`M${x - 34} ${o - 60}Q${x - 30} ${o - 72} ${x - 12} ${o - 72}Q${x + 8} ${o - 72} ${x + 12} ${o - 60}Z`, h) + F(S, c('granit')) + (nb ? '' : K.dans('gr' + i, `<path d="${S}"/>`, semis(46, x - 78, o - 58, 156, 116, 11, i + 2).map(([p, q, k]) => K.ro(p, q, 1.6 + k * 2, k > .5 ? '#76839a' : '#c3ccd8', RIEN)).join(''))) + Fq(x - 42, o - 52, 84, 102, '#ffffff', 14, '#ffffff', 3) + frac(K, x, o - 2, a, b, 41, { w: 700 }) + K.ro(x, 1100, 9, E, K.o(5, '', '#ffffff')) + K.ro(x, 1100, 9, E, RIEN); }).join('');
    // ── Le numéro, tricoté sur le bonnet ; la difficulté, trois petites pierres sur le revers. ──
    s += K.t(800, 243, K.n, 56, { F: G, f: nb ? '#111' : '#ffffff' }) + K.points(766, 291, { pas: 34, signe: (x, y, p) => K.ro(x, y + (x === 800 ? -4 : 0), 10, p ? (nb ? '#111' : c('rouge')) : '#fff', K.o(3.4)) });
    s += K.cases(1318, { cote: 116, jeu: 68, z: 86, dessin: (x, y, k) => K.r(x - 8, y - 8, k + 16, k + 16, nb ? '#fff' : c('bleu'), 18, K.o(4)) + K.r(x, y, k, k, '#fff', 11, K.o(4)) });
    return s + K.pied({ z: 19, w: 600 }); },
  etapes: [`Une fraction est le résultat d’une division. ${FR(1, 2)} = 1 : 2 = 0,5 (G) ; ${FR(3, 2)} = 3 : 2 = 1,5 (I) ; ${FR(3, 4)} = 3 : 4 = 0,75 (V) ; ${FR(1, 4)} = 1 : 4 = 0,25 (R) ; ${FR(5, 2)} = 5 : 2 = 2,5 (E).`, `Les cibles 3,4 et 1,2 attendent les étourdis : la barre de fraction n’est pas une virgule.`, `Le morse balaie, balaie… sa moustache est couverte de GIVRE.`] };
/** Le morse balayeur, de face ; le bas de ses brosses en (0, 0), haut de 330. Sa moustache est faite de deux balais. */
function morse(K, X, Y) { const nb = K.nb, c = K.c, { F, Fr, Fv, D, C } = crayon(K, 4), P = c('morse'), P2 = nb ? '#ffffff' : '#d9a184', R = nb ? '#ffffff' : '#dc3a2e', J = c('jaune');
  // Le corps, les nageoires sur les hanches.
  let s = F('M-176 6C-196 -120 -150 -206 0 -210C150 -206 196 -120 176 6Q0 26 -176 6Z', P) + [-1, 1].map(g => K.g(0, 0, F('M-150 -104C-206 -98 -226 -50 -214 -10C-196 -2 -168 -6 -152 -22C-158 -46 -150 -66 -138 -76Z', P) + D('M-204 -12l5 -16M-186 -10l6 -15', 3), 1, 0, g)).join('');
  // La tête, le bonnet rayé à pompon.
  s += F('M-108 -176C-112 -262 -62 -290 0 -290S112 -262 108 -176C104 -128 60 -112 0 -112S-104 -128 -108 -176Z', P);
  s += F('M-100 -240C-96 -306 -50 -330 0 -330S96 -306 100 -240Q0 -268 -100 -240Z', R) + [-1, 1].map(g => D(`M${g * 48} -321Q${g * 68} -290 ${g * 68} -252`, 9, nb ? '#111' : '#ffffff')).join('') + F('M-108 -236Q0 -276 108 -236L104 -210Q0 -248 -104 -210Z', J) + Fr(0, -338, 22, '#ffffff') + D('M-12 -346q6 8 2 16M8 -350q-4 10 4 18', 2.6);
  // Les yeux mi-clos, fiers ; le nez.
  s += [-1, 1].map(g => K.ro(g * 44, -196, 15, '#fff', K.o(3.4)) + K.ro(g * 44 + 3, -192, 7, K.encre, RIEN) + K.p(`M${g * 44 - 16} -197A16 16 0 0 1 ${g * 44 + 16} -197Z`, nb ? '#cfcfcf' : '#9a6149', K.o(3.4))).join('');
  // Les défenses, puis les deux balais : le manche court, la ligature, les brins.
  s += [-1, 1].map(g => F(`M${g * 14} -120L${g * 34} -118Q${g * 34} -76 ${g * 20} -58Q${g * 12} -84 ${g * 14} -120Z`, '#fffbe9')).join('');
  s += [-1, 1].map(g => K.g(0, 0, F('M-84 -132C-128 -124 -164 -84 -186 0Q-130 10 -70 2C-64 -50 -56 -90 -40 -118Z', J, '#ffffff') + D('M-84 -120C-120 -90 -142 -50 -156 0M-74 -112C-100 -80 -114 -40 -122 4M-60 -108C-80 -70 -90 -40 -94 4', 3) + F('M-98 -138L-36 -108L-44 -92L-108 -122Z', R, '#dddddd', 3.6), 1, 0, g)).join('');
  s += F('M0 -154C34 -166 74 -156 74 -132C74 -108 30 -102 0 -122C-30 -102 -74 -108 -74 -132C-74 -156 -34 -166 0 -154Z', P2) + [[-52, -136], [-36, -124], [-34, -142], [52, -136], [36, -124], [34, -142]].map(([x, y]) => K.ro(x, y, 3.4, K.encre, RIEN)).join('') + F('M-22 -164Q0 -176 22 -164Q20 -144 0 -140Q-20 -144 -22 -164Z', nb ? '#555' : '#5d3427', undefined, 3);
  // Ce que le balai soulève.
  return K.g(X, Y, s + [[-206, -30, 9], [-222, -8, 6], [206, -26, 8], [220, -6, 6]].map(([x, y, r]) => K.ro(x, y, r, '#ffffff', K.o(2.8))).join('')); }

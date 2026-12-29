// CE QUI NE CHANGE PAS — un chalet et son reflet dans le lac : la symétrie garde les longueurs et les angles. Une mesure donnée en haut sert en bas, et le contraire ; la sixième est un périmètre, qui demande les cinq côtés, pris sur les deux figures.
// Les pièges : échanger la gauche et la droite (la symétrie est verticale, elles restent à leur place), doubler (26 m), prendre le périmètre des deux figures (92 m).
// Unicité : verifier() mesure le chalet et son reflet TELS QU'ILS SONT DESSINÉS (34 unités pour un mètre), contrôle chaque étiquette, calcule les six mesures cherchées ; le tableau ne contient chacune qu'une fois.
import { angle, mesure } from '../maths.mjs'; import { RIEN, crayon, dist, milieu, n1, pli, signes, trace } from '../outils-6-17.mjs';
const U = 34, EAU = 762, GX = 236, pt = (x, y) => [GX + x * U, EAU - y * U], RIVE = [[0, EAU], [100, EAU]];
// Le chalet, en mètres : A et B sur l'eau, C et E sous le toit, D le faîte.
const S = { A: pt(0, 0), B: pt(15, 0), C: pt(15, 7), D: pt(12, 11), E: pt(0, 6) }, R = Object.fromEntries(Object.entries(S).map(([k, p]) => [k, pli(p, ...RIVE)]));
const LONG = (F, a, b) => Math.round(dist(F[a], F[b]) / U * 1e6) / 1e6, ANG = (F, a, s, b) => Math.round(mesure(F[a], F[s], F[b]));
// Ce qui est écrit sur le dessin : [figure, points, valeur] ; ce qu'on cherche : [figure, points].
const DIT = [[S, 'ED', '13 m'], [S, 'AE', '6 m'], [S, 'AB', '15 m'], [S, 'AED', '113°'], [S, 'EDC', '104°'], [R, 'DC', '5 m'], [R, 'BC', '7 m'], [R, 'BCD', '143°']], CHERCHE = [[R, 'ED'], [S, 'DC'], [R, 'AED'], [S, 'BCD'], [R, 'AE'], [R, 'ABCDE']];
const TABLE = [['5 m', 'O'], ['6 m', 'L'], ['7 m', 'A'], ['13 m', 'D'], ['26 m', 'M'], ['46 m', 'E'], ['92 m', 'S'], ['104°', 'I'], ['113°', 'U'], ['143°', 'B']];
const vaut = ([F, q]) => q.length === 2 ? LONG(F, ...q) + ' m' : q.length === 3 ? ANG(F, ...q) + '°' : [...q].reduce((s, c, i) => s + LONG(F, c, q[(i + 1) % 5]), 0) + ' m';
export default { nom: 'Ce qui ne change pas', reponse: 'DOUBLE', dur: 2, maths: ['la symétrie conserve longueurs et angles'], mecanisme: 'lire en haut ce qui manque en bas', monde: 'un chalet de travers et son reflet, un lac de montagne au soleil couchant', source: '6e, chapitre 17',
  police: 'overpass', polices: ['righteous'], C: { encre: '#20264a', ciel: '#ffd9b8', eau: '#8cc7d6', bois: '#d98a4e', neige: '#ffffff', mont: '#8d8fc4', sapin: '#2f6d6a', corr: '#c4004f' }, NB: { ciel: '#ffffff', eau: '#ffffff', bois: '#ffffff', mont: '#ffffff', sapin: '#ffffff' },
  consigne: 'Le lac est un miroir : le reflet est le symétrique du chalet. Trouve les mesures 1 à 6, puis écris leurs lettres.', pouce: 'Dans l’eau, la gauche reste à gauche. Quel mur du chalet touche ce mur du reflet ?',
  verifier: () => { for (const d of DIT) if (vaut(d) !== d[2]) throw new Error(`${d[1]} : ${d[2]} écrit, ${vaut(d)} dessiné`); return CHERCHE.map(q => { const L = TABLE.filter(([v]) => v === vaut(q)); if (L.length !== 1) throw new Error(vaut(q) + ' : pas de lettre'); return L[0][1]; }).join(''); },
  marque: (K, i) => K.ro(0, 0, 25, K.encre, RIEN) + K.t(0, 3, i + 1, 38, { w: 800, f: '#ffffff' }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, P = crayon(K, 4), T = 'righteous';
    let s = K.fond(nb ? '#fff' : K.degrade('soir', [[0, '#f79a86'], [.16, '#fbb48f'], [.36, '#ffe1b5'], [.49, '#fff0cf']]));
    // Le paysage, dessiné une fois ; l'eau le renvoie, plus pâle.
    const pays = paysage(K, P), haut = pays + chalet(K, P, 0);
    s += nb ? '' : K.ro(890, 470, 62, '#fff6dc', RIEN);
    s += haut + K.r(-40, EAU, 1130, 900, nb ? '#fff' : c('eau'), 0, nb ? '' : RIEN);
    s += `<g transform="translate(0 ${2 * EAU}) scale(1 -1)" opacity="${nb ? 1 : .8}">${K.dans('rive', K.r(-40, 330, 1130, EAU - 330, '#000', 0, ''), pays)}${chalet(K, P, 1)}</g>`;
    if (!nb) s += K.r(-40, EAU, 1130, 900, K.degrade('fond', [[0, '#8cc7d6', .1], [.45, '#5a9fbd', .35], [1, '#3b7fa6', .9]]), 0, RIEN) + [[40, 40, 90], [170, 96, 60], [820, 60, 120], [930, 150, 80], [60, 230, 110], [880, 300, 90], [150, 330, 60]].map(([x, y, l]) => K.p(`M${x} ${EAU + y}h${l}`, 'none', 'stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity=".5"')).join('');
    // La ligne d'eau, qui est l'axe ; sa longueur commune.
    s += K.p(`M-40 ${EAU}H1090`, 'none', K.o(6)) + K.p(`M0 ${EAU}H226M756 ${EAU}H1050`, 'none', `stroke="#ffffff" stroke-width="3" stroke-dasharray="16 12"`);
    const dit = (x, y, t, a = 0) => K.g(x, y, K.t(0, 2, t, 40, { w: 800, halo: '#ffffff', he: 11 }), 1, a), cote = (x, y, t, a = 0) => K.g(x, y, K.r(-t.length * 12 - 4, -27, t.length * 24 + 8, 54, '#ffffff', 14, K.o(3.4)) + K.t(0, 3, t, 38, { w: 800 }), 1, a), num = (x, y, i) => K.ro(x, y, 27, E, K.o(4, '', '#ffffff')) + K.t(x, y + 3, i, 40, { w: 800, f: '#ffffff' }), rep = (x, y, t) => K.corr(K.t(x, y + 2, t, 42, { w: 800, f: K.ROUGE, halo: '#ffffff', he: 12 }));
    // Les angles, dessinés en dernier, sur les deux figures.
    const arc = (F, q, o = {}) => angle(K, F[q[0]], F[q[1]], F[q[2]], { r: 50, e: 5, plein: nb ? '#ffffff' : '#fff3d6', ...o });
    s += [S, R].map(F => arc(F, 'AED') + arc(F, 'EDC') + arc(F, 'BCD')).join('') + [S, R].map(F => K.p(trace(['A', 'B', 'C', 'D', 'E'].map(k => F[k])), 'none', K.o(7))).join('');
    const [m1, m2] = [milieu(S.E, S.D), milieu(S.D, S.C)], bas = ([x, y]) => [x, 2 * EAU - y];
    s += dit(m1[0] + 38, m1[1] - 56, '13 m', -22.6) + cote(S.E[0] - 54, (S.A[1] + S.E[1]) / 2, '6 m') + dit(S.E[0] + 104, S.E[1] + 52, '113°') + dit(S.D[0] - 34, S.D[1] + 92, '104°');
    s += cote(491, EAU, '15 m');
    s += num(m2[0] + 42, m2[1] - 26, 2) + num(S.C[0] - 84, S.C[1] + 26, 4) + rep(m2[0] + 116, m2[1] - 26, '5 m') + rep(S.C[0] - 86, S.C[1] + 80, '143°');
    const [b1, b2] = [bas(m1), bas(m2)]; s += num(b1[0] + 34, b1[1] + 60, 1) + rep(b1[0] - 46, b1[1] + 82, '13 m') + num(R.E[0] - 46, (R.A[1] + R.E[1]) / 2, 5) + rep(R.E[0] - 116, (R.A[1] + R.E[1]) / 2, '6 m') + num(R.E[0] + 92, R.E[1] - 46, 3) + rep(R.E[0] + 92, R.E[1] - 104, '113°');
    s += cote(b2[0] + 43, b2[1] + 42, '5 m') + cote(R.C[0] + 54, (R.B[1] + R.C[1]) / 2, '7 m') + dit(R.C[0] - 98, R.C[1] - 30, '143°');
    // La bouée du périmètre.
    s += K.g(890, 1062, K.r(-96, -62, 192, 134, '#ffffff', 18, K.o(5)) + K.p('M-96 50H96V54A18 18 0 0 1 78 72H-78A18 18 0 0 1 -96 54Z', nb ? '#ddd' : '#ef6a5b', K.o(4)) + K.t(0, -16, 'périmètre', 36, { w: 800, ls: -.5 }) + K.t(0, 26, 'du reflet', 36, { w: 800 }) + num(0, -66, 6)) + rep(886, 1168, '46 m');
    // Le titre, la consigne.
    s += K.t(66, 102, 'Ce qui ne change pas', 80, { F: T, a: 'start', f: nb ? '#fff' : E, halo: nb ? '#111' : '#fff6e2', he: nb ? 8 : 10 });
    s += K.consigne(66, 158, 918, 164, { z: 42, w: 700, lh: 1.2, v: 'center', ls: -.4 });
    // Le tableau des mesures.
    s += K.r(62, 1198, 926, 116, '#ffffff', 14, K.o(5)) + (nb ? '' : K.p('M62 1256V1212Q62 1198 76 1198H974Q988 1198 988 1212V1256Z', '#ffe1a8', K.o(4))) + K.li(62, 1256, 988, 1256, 4) + TABLE.map(([v, l], i) => { const x = 62 + (i + .5) * 92.6; return (i ? K.li(62 + i * 92.6, 1198, 62 + i * 92.6, 1314, 3) : '') + K.t(x, 1230, v, 36, { w: 800, ls: -1 }) + K.t(x, 1288, l, 44, { w: 800 }); }).join('');
    s += K.g(112, 1434, K.p('M-54 30V-14L10 -46L54 -14V30Z', nb ? '#fff' : c('bois'), K.o(4)) + K.t(0, 3, K.n, 40, { F: T }), .92) + signes(K, 902, 1432, 37, p => K.p('M0 -24L13 -4H7L17 14H-17L-7 -4H-13ZM-4 14V22H4V14', p ? nb ? '#111' : c('sapin') : '#ffffff', K.o(3.4)));
    return s + K.cases(1382, { cote: 100, jeu: 20, z: 74, marque: 30, dessin: (x, y, k) => K.r(x, y, k, k, '#ffffff', 12, K.o(5)) }) + K.pied({ f: nb ? E : '#ffffff', z: 20, w: 700 }); },
  etapes: ['Une symétrie ne change ni les longueurs ni les angles. La gauche reste à gauche : le toit 1 est celui de 13 m, l’angle 3 celui de 113°.', 'Et ce qui est écrit dans l’eau sert en haut : le toit 2 mesure 5 m, l’angle 4 mesure 143°.', 'Le mur 5 mesure 6 m. Pour le périmètre, on prend un côté ici, un côté là : 15 + 7 + 5 + 13 + 6 = 46, donc 46 m, pour les deux figures.', 'Dans l’eau, la marmotte a trouvé son DOUBLE, jusqu’au bonnet de nuit.'] };
/** La façade du chalet ; f : 0 la vraie, 1 le reflet, que la page retourne tout entier. */
function chalet(K, P, f) { const nb = K.nb, X = (x) => GX + x * U, Y = (y) => EAU - y * U, W = nb ? '#fff' : '#d98a4e';
  let s = P.F(`M${X(2.6)} ${Y(6.6)}V${Y(9.6)}H${X(4)}V${Y(7.4)}Z`, '#b9a9a0', '#fff') + P.F(`M${X(2.3)} ${Y(10.1)}H${X(4.3)}V${Y(9.5)}H${X(2.3)}Z`, '#8f8078', '#ddd');
  const mur = trace([S.A, S.B, S.C, S.D, S.E]); s += K.p(mur, W, K.o(5)) + K.dans('mur' + f, `<path d="${mur}"/>`, K.suite(14, i => K.li(X(i + 1), Y(12), X(i + 1), Y(0), 2, `opacity="${nb ? .22 : .35}"`)).join('') + (nb ? '' : K.r(X(0), Y(.8), 15 * U, .8 * U, '#a8a3b8', 0, RIEN)) + K.li(X(0), Y(.8), X(15), Y(.8), 3));
  const fen = (x, y, w, h) => P.Fq(X(x) - 30, Y(y + h), 30, h * U, '#3b7f7a', 2) + P.Fq(X(x + w), Y(y + h), 30, h * U, '#3b7f7a', 2) + K.p(`M${X(x) - 15} ${Y(y + h / 2) + 8}c-12 -9 -9 -18 0 -13c9 -5 12 4 0 13ZM${X(x + w) + 15} ${Y(y + h / 2) + 8}c-12 -9 -9 -18 0 -13c9 -5 12 4 0 13Z`, nb ? '#fff' : '#ffe9b8', K.o(2)) + K.r(X(x), Y(y + h), w * U, h * U, nb ? '#fff' : '#ffe08a', 2, K.o(4));
  s += [2.4, 11.2].map(x => fen(x, 1.4, 1.6, 1.6) + K.p(`M${X(x + .8)} ${Y(3)}V${Y(1.4)}M${X(x)} ${Y(2.2)}H${X(x + 1.6)}`, 'none', K.o(3))).join('');
  s += K.p(`M${X(6.4)} ${Y(0)}V${Y(2.6)}Q${X(7.5)} ${Y(3.5)} ${X(8.6)} ${Y(2.6)}V${Y(0)}Z`, nb ? '#fff' : '#8a4a2c', K.o(4)) + K.ro(X(8.1), Y(1.4), 5, nb ? '#111' : '#ffe08a', K.o(2)) + K.p(`M${X(7.5)} ${Y(3.05)}V${Y(0)}`, 'none', K.o(2.4));
  // La fenêtre du locataire, son balcon fleuri.
  s += fen(6.2, 4.7, 2.6, 2.6) + K.g(X(7.5), Y(5.9), marmotte(K, P));
  s += P.Fq(X(4.6), Y(4.75), 5.8 * U, 30, '#b4683a', 4) + K.suite(6, i => K.p(`M${X(5.1 + i * .96)} ${Y(4.33) + 7}c-11 -8 -8 -16 0 -11c8 -5 11 3 0 11Z`, nb ? '#fff' : '#ffe9b8', K.o(2))).join('') + K.suite(9, i => K.ro(X(4.9 + i * .65), Y(4.82), 8.5, nb ? '#fff' : i % 2 ? '#ef6a5b' : '#ffffff', K.o(2.4))).join('');
  return s; }
function marmotte(K, P) { return P.F('M-30 26C-34 2 -26 -20 -2 -20C22 -20 32 2 28 26Z', '#9c6b4a') + P.Fr(-20, -16, 7, '#9c6b4a', '#fff', 3) + P.Fr(18, -16, 7, '#9c6b4a', '#fff', 3) + P.Fv(-1, 6, 14, 10, '#f4dcc0', '#fff', 2.4) + K.ov(-1, 0, 5, 3.6, K.encre, RIEN) + K.ro(-13, -6, 3.6, K.encre, RIEN) + K.ro(11, -6, 3.6, K.encre, RIEN) + P.Fq(-5, 8, 8, 8, '#ffffff', 1, '#fff', 2) + P.F('M-24 -14C-18 -34 14 -36 40 -14C34 -16 28 -18 22 -14Z', '#ef6a5b', '#ddd', 3) + K.ro(41, -10, 6, '#ffffff', K.o(2.6)); }
/** Deux montagnes et des sapins, posés sur l'eau. */
function paysage(K, P) { const nb = K.nb, Y = EAU;
  const sapin = (x, h) => P.F(`M${x} ${Y - h}L${n1(x + h * .2)} ${n1(Y - h * .62)}H${n1(x + h * .11)}L${n1(x + h * .27)} ${n1(Y - h * .32)}H${n1(x + h * .13)}L${n1(x + h * .33)} ${Y}H${n1(x - h * .33)}L${n1(x - h * .13)} ${n1(Y - h * .32)}H${n1(x - h * .27)}L${n1(x - h * .11)} ${n1(Y - h * .62)}H${n1(x - h * .2)}Z`, '#2f6d6a', '#fff', 3.4);
  return P.F(`M-60 ${Y}L60 ${Y - 300}L112 ${Y - 220}L190 ${Y - 330}L330 ${Y}Z`, '#8d8fc4', '#fff', 3.4) + P.F(`M700 ${Y}L880 ${Y - 236}L940 ${Y - 160}L1000 ${Y - 250}L1110 ${Y}Z`, '#8d8fc4', '#fff', 3.4) + P.F(`M60 ${Y - 300}L112 ${Y - 220}L84 ${Y - 236}L58 ${Y - 208}L32 ${Y - 230}ZM190 ${Y - 330}L224 ${Y - 250}L196 ${Y - 266}L172 ${Y - 240}L146 ${Y - 268}Z`, '#ffffff', '#fff', 3) + [[40, 210], [120, 150], [-6, 150], [900, 150], [968, 220], [1036, 170], [838, 104]].map(([x, h]) => sapin(x, h)).join(''); }

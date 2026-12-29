// RAMPE DE LANCEMENT — trois rampes de skate, trois triangles rectangles. Le renfort part de l'angle droit et arrive au milieu de la pente : c'est la médiane, elle mesure la moitié de l'hypoténuse.
// Les calculs s'enchaînent par le codage : le renfort 1 a la hauteur de la rampe 2, le renfort 2 celle de la rampe 3. Entre les deux, Pythagore donne la pente.
// Les pièges : prendre le double, oublier la moitié, ajouter les deux petits côtés (6 + 8 = 14). Unicité : verifier() refait la chaîne sur les longueurs du dessin (les trois rampes sont à la même échelle) ; les 72 suites de lettres ont été passées au dictionnaire : aucun autre mot.
import { RIEN, aLEchelle, chemin, code, crayon, dist, droit, estMilieu, exige, mil, ombre, pastille, seul, signes, suite, titre, traits } from '../outils-7-14.mjs';
import { nb as ecrit } from '../maths.mjs';
const U = 44; // points par décimètre
// Une rampe : R l'angle droit, S le haut du mur, P le bout de la pente ; h : la hauteur, b : la base, p : la pente, en dm.
const rampe = (x, y, h, b, s) => { const R = [x, y], S = [x, y - h * U], P = [x + s * b * U, y]; return { R, S, P, I: mil(S, P), h, b, p: Math.hypot(h, b), s }; };
const D1 = rampe(92, 742, 7.2, 9.6, 1), D2 = rampe(962, 742, 6, 8, -1), D3 = rampe(92, 1092, 5, 12, 1), R3 = [D1, D2, D3];
const TABLE = [[5, 'T'], [6, 'S'], [6.5, 'N'], [7, 'H'], [8.5, 'D'], [10, 'A'], [13, 'I'], [14, 'V'], [17, 'B'], [20, 'J'], [24, 'U'], [26, 'P']];
const chaine = () => { R3.forEach((d, i) => { exige(droit(d.S, d.R, d.P) && estMilieu(d.I, d.S, d.P), 'rampe ' + (i + 1)); exige(Math.abs(aLEchelle([[d.R, d.S, d.h], [d.R, d.P, d.b], [d.S, d.P, d.p], [d.R, d.I, d.p / 2]], 'rampe ' + (i + 1)) - U) < .01, 'échelle'); }); const r1 = 12 / 2, p2 = Math.sqrt(r1 ** 2 + 8 ** 2), r2 = p2 / 2, p3 = Math.sqrt(r2 ** 2 + 12 ** 2), r3 = p3 / 2; exige(Math.abs(D1.p - 12) < 1e-9 && D2.h === r1 && D2.b === 8 && D3.h === r2 && D3.b === 12, 'la chaîne et le dessin'); return [r1, p2, r2, p3, r3]; };
export default { nom: 'Rampe de lancement', reponse: 'SATIN', dur: 2, maths: ['médiane de l’hypoténuse : elle en mesure la moitié ; théorème de Pythagore'], mecanisme: 'renfort, pente, renfort : une chaîne', monde: 'un skatepark mauve au couchant, un bouledogue en plein saut et son public, un hydrant', source: '4e, chapitre 14',
  police: 'space-grotesk', polices: ['permanent-marker'], C: { encre: '#241a3d', ciel: '#cdb8f2', ciel2: '#e6d3fb', soleil: '#ffe45c', beton: '#f5f0ff', beton2: '#b79be6', sol: '#7d5fc0', vif: '#e8fb4f', rose: '#ff5f8f', chien: '#f3c48b', chien2: '#fff4e2', casque: '#25b7a8', corr: '#d3123f' }, NB: { ciel: '#ffffff', ciel2: '#ffffff', soleil: '#ffffff', beton: '#ffffff', beton2: '#dddddd', sol: '#ffffff', vif: '#ffffff', rose: '#cccccc', chien: '#dddddd', chien2: '#ffffff', casque: '#cccccc' },
  consigne: 'Chaque renfort va de l’angle droit au milieu de la pente. Même codage, même longueur. Calcule 1, 2, 3, 4, 5 : chaque réponse sert à la suivante. Écris leurs lettres.', pouce: 'La médiane est un rayon du cercle circonscrit au triangle : que vaut-elle ?',
  verifier: () => chaine().map(v => seul(TABLE, ([x]) => Math.abs(x - v) < 1e-9, 'longueur ' + v)[1]).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, PM = 'permanent-marker', cr = crayon(K, 4.6), { F, Fr, Fv, Fq, D, C, T: Tb, oeil } = cr, CH = chaine();
    let s = K.fond(c('ciel')) + C(K.ro(560, 590, 330, c('ciel2'), RIEN) + K.ro(560, 590, 210, c('soleil'), RIEN) + suite(5, i => K.r(300, 610 + i * 38, 520, 8 + i * 4, c('ciel2'), 0, RIEN)).join(''));
    s += titre(K, 69, 104, 'Rampe de lancement', 74, { F: PM, a: 'start', f: c('rose'), bord: '#ffffff', be: 14, ombre: E, dx: 5, dy: 7 });
    s += F('M886 62H982L990 142L970 158H878L872 80Z', c('vif'), '#ffffff', 5) + K.t(931, 111, K.n, 48, { w: 700 });
    s += K.consigne(66, 170, 918, 206, { z: 42, w: 500, lh: 1.15 });
    // ── Les deux niveaux, les trois rampes. ──
    s += Fq(-40, 742, 1130, 34, c('sol'), 0, '#ffffff', 5) + Fq(-40, 1092, 1130, 600, c('sol'), 0, '#ffffff', 5);
    s += K.g(556, 522, chien(), .8, -14) + K.g(850, 1092, hydrant()) + R3.map(dessin).join('');
    s += K.t(984, 868, 'longueurs en dm', 44, { a: 'end', w: 700 }) + signes(K, 838, 812, 62, (p) => K.p('M-22 -6Q-18 4 -10 4H10Q18 4 22 -6', 'none', K.o(7, '', p ? (nb ? '#111' : c('rose')) : E)) + (p ? '' : K.p('M-22 -6Q-18 4 -10 4H10Q18 4 22 -6', 'none', K.o(2.6, '', '#ffffff'))) + [-1, 1].map(q => Fr(q * 9, 13, 5, p ? E : '#ffffff', p ? '#111' : '#fff', 3)).join(''));
    // ── Les longueurs et leurs lettres, collées sur le béton. ──
    s += Fq(52, 1124, 946, 144, c('beton'), 14, '#ffffff', 5) + TABLE.map(([v, l], i) => { const x = 104 + i * 76.6; return K.t(x, 1158, ecrit(v), 40, { w: 700 }) + pastille(K, x, 1220, l, 31, { f: c('vif'), z: 44, w: 700, dy: 1 }) + (i ? D(`M${x - 38.3} 1138V1254`, 2.4, c('beton2'), '#aaaaaa') : ''); }).join('');
    s += K.cases(1318, { cote: 120, jeu: 58, x: 553, rx: 20, z: 88, dessin: (x, y, q, i) => K.r(x, y, q, q, '#fff', 18, K.o(5)) + pastille(K, x - 25, y + 60, i + 1, 27, { f: c('vif'), z: 40, w: 700, dy: 1 }) });
    return s + K.pied({ w: 500, z: 20, f: nb ? '#111' : '#ffffff' });
    /** Une rampe : le béton, le renfort, les codages, les longueurs et les numéros. */
    function dessin({ R, S, P, I, s: q }, i) { let g = K.p(chemin([R, S, P]), c('beton'), RIEN) + C(K.dans('rampe' + i, K.p(chemin([R, S, P]), '#000', ''), suite(9, j => K.r(Math.min(R[0], P[0]) - 20, R[1] - 30 - j * 42, 600, 3, c('beton2'), 0, `${RIEN} opacity=".5"`)).join('')));
      g += code(K, S, R, P, 34, { e: 5 }) + K.p(chemin([R, I], ''), 'none', K.o(17)) + K.p(chemin([R, I], ''), 'none', K.o(8, '', nb ? '#ffffff' : c('rose'))) + K.p(chemin([R, S, P]), 'none', K.o(8));
      // La pente : ses deux moitiés, chaque rampe avec son signe (trait, triangle, rond ; une croix avait une branche couchée sur la pente : il restait un trait, celui de la rampe 1).
      const sg = (A, B) => { const m = mil(A, B); return i === 0 ? traits(K, A, B, 1, { h: 15, e: 5 }) : i === 1 ? K.p(`M${m[0]} ${m[1] - 17}l16 27h-32Z`, '#ffffff', K.o(5)) : K.ro(...m, 10, '#ffffff', K.o(5)); }; g += sg(S, I) + sg(I, P);
      const tr = (A, B, n, k0 = .5) => { const a = mil(A, B, k0 - .1), b = mil(A, B, k0 + .1); return traits(K, a, b, n, { h: 19, e: 12, pas: 13, f: nb ? '#ffffff' : c('beton') }) + traits(K, a, b, n, { h: 17, e: 5, pas: 13 }); };
      if (i === 0) g += tr(R, I, 2, .74); if (i === 1) g += tr(R, S, 2, .56) + tr(R, I, 3, .74); if (i === 2) g += tr(R, S, 3, .6);
      // La cote de la pente entière, au-dessus d'elle.
      const l = dist(S, P), n = [(P[1] - S[1]) / l, -(P[0] - S[0]) / l].map(v => v * q * 46), A = [S[0] + n[0], S[1] + n[1]], B = [P[0] + n[0], P[1] + n[1]], w = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], fl = (X, k) => `M${X[0] + k * w[0] * 15 - w[1] * 10} ${X[1] + k * w[1] * 15 + w[0] * 10}L${X[0]} ${X[1]}L${X[0] + k * w[0] * 15 + w[1] * 10} ${X[1] + k * w[1] * 15 - w[0] * 10}`, m = mil(A, B, [.42, .4, .5][i]);
      g += D(chemin([A, B], '') + fl(A, 1) + fl(B, -1), 4.4); const num = (x, y, k) => pastille(K, x, y, k, 29, { f: c('vif'), z: 42, w: 700, dy: 1 }) + K.corr(K.r(x - (k === 5 ? 34 : 34), y + 30, 68, 46, '#ffffff', 10, K.o(3)) + K.t(x, y + 54, ecrit(CH[k - 1]), 38, { w: 700, f: K.ROUGE })); const cote = (x, y, v) => K.r(x - 34, y - 25, 68, 50, '#ffffff', 10, K.o(4)) + K.t(x, y + 1, v, 42, { w: 700 });
      const r = mil(R, I, [.42, .42, .5][i]);
      g += i === 0 ? cote(...m, 12) + num(r[0] + 4, r[1], 1) : i === 1 ? num(...m, 2) + num(...r, 3) : num(...m, 4) + num(...r, 5);
      if (i) g += K.t((R[0] + P[0]) / 2 + (i === 1 ? -20 : 40), R[1] - 28, [0, 8, 12][i], 44, { w: 700, halo: nb ? '#ffffff' : c('beton'), he: 8 });
      return g; }
    /** Le bouledogue, de face, en plein vol sur sa planche. */
    function chien() { const O = c('chien'), W = c('chien2'), T = c('casque'); let g = '';
      g += F('M-118 70Q-104 86 -84 86H84Q104 86 118 70Q112 100 84 102H-84Q-112 100 -118 70Z', c('rose'), '#cccccc', 5) + [-62, 62].map(x => Fr(x, 112, 14, c('vif'), '#ffffff', 5) + Fr(x, 112, 3, E, '#111', 1)).join('');
      g += [-1, 1].map(q => Tb(`M${q * 42} 34Q${q * 66} 52 ${q * 58} 78`, 30, O, '#dddddd') + Fv(q * 62, 80, 22, 11, W) + Tb(`M${q * 50} -8Q${q * 96} -4 ${q * 122} -40`, 26, O, '#dddddd') + Fr(q * 126, -46, 17, W)).join('');
      g += F('M-66 -10C-76 40 -48 62 0 62S76 40 66 -10Q0 -40 -66 -10Z', O, '#dddddd', 5) + F('M-34 0Q0 -14 34 0Q38 50 0 56Q-38 50 -34 0Z', W, '#ffffff', 3.6);
      g += [-1, 1].map(q => F(`M${q * 60} -96L${q * 88} -112Q${q * 94} -84 ${q * 70} -70Z`, O, '#dddddd')).join('') + F('M-74 -62C-80 -108 -44 -126 0 -126S80 -108 74 -62C72 -26 40 -10 0 -10S-72 -26 -74 -62Z', O, '#dddddd', 5);
      g += [-1, 1].map(q => oeil(q * 30, -72, 14, 0, .8) + D(`M${q * 14} -92Q${q * 30} -98 ${q * 46} -88`, 4)).join('');
      g += F('M-54 -34C-56 -60 -20 -64 0 -54C20 -64 56 -60 54 -34C52 -12 24 -22 0 -26C-24 -22 -52 -12 -54 -34Z', W, '#ffffff') + F('M-17 -62H17Q14 -46 0 -44Q-14 -46 -17 -62Z', E, '#111', 3) + D('M0 -44V-28', 4) + F('M-30 -20L-26 -32L-18 -22ZM30 -20L26 -32L18 -22Z', '#ffffff', '#ffffff', 3);
      g += F('M-80 -92C-80 -146 -40 -164 0 -164S80 -146 80 -92Q0 -118 -80 -92Z', T, '#cccccc', 5) + D('M-28 -152L-24 -114M0 -156V-116M28 -152L24 -114', 7) + D('M-76 -92Q-66 -30 -40 -12M76 -92Q66 -30 40 -12', 4); return g; }
    /** Une borne d'incendie : pour un chien, une idole. */
    function hydrant() { const R = c('rose'); return Fq(-52, -20, 104, 20, R, 4, '#dddddd', 5) + F('M-38 -20V-128H38V-20Z', R, '#ffffff', 5) + F('M-46 -128H46V-146H-46Z', R, '#dddddd', 5) + F('M-36 -146C-34 -186 34 -186 36 -146Z', R, '#ffffff', 5) + Fq(-10, -194, 20, 18, R, 4, '#dddddd', 4.6) + Fr(0, -84, 23, c('beton'), '#ffffff', 5) + Fr(0, -84, 9, R, '#dddddd', 4) + Fq(-62, -102, 24, 36, R, 5, '#dddddd', 5) + Fq(38, -102, 24, 36, R, 5, '#dddddd', 5) + D('M-24 -40H24', 4); } },
  etapes: ['Dans un triangle rectangle, la médiane issue de l’angle droit mesure la moitié de l’hypoténuse. 1 : la moitié de 12, soit 6 (S). C’est aussi la hauteur de la rampe voisine.', '2 : d’après Pythagore, 6² + 8² = 100, la pente mesure 10 (A). 3 : la moitié de 10, soit 5 (T), et c’est la hauteur de la dernière rampe. 4 : 5² + 12² = 169, la pente mesure 13 (I). 5 : la moitié de 13, soit 6,5 (N). Le mot est SATIN.'] };

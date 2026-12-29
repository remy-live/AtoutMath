// À FOND DE CARTE — un rallye en side-car, sur une vieille carte de cuir. L'échelle : 1 cm sur la carte, c'est 2 km en vrai. Le carnet donne chaque étape en km ; au carrefour, on prend la route qui a la bonne longueur EN CENTIMÈTRES SUR LA CARTE, et l'on écrit la lettre du village atteint.
// Les fausses routes : on garde le nombre sans convertir (6 cm pour 6 km), ou l'on enlève 2 au lieu de diviser par 2 (5 pour 7 km, 6 pour 8 km).
// Les pages s'impriment en réduction (quatre par feuille) : la carte le dit, on LIT les longueurs de la vraie carte, on ne les mesure pas à la règle.
// Unicité : verifier() part du drapeau, exige à chaque village une seule route de la bonne longueur, et mesure les routes : la carte dit vrai, toutes les routes sont tracées à la même échelle.
import { crayon, donne, exige, frac, lire, n1, pareil, pastille, RIEN, route, seul, signes, suite, titre } from '../outils-6-10.mjs';
const ECHELLE = ['2', '1'], ETAPES = ['6', '10', '5', '8', '7', '9'], CM = 58;
const LIEUX = { depart: [124, 1158], S: [246, 1040], I: [142, 770], G: [250, 678], N: [462, 590], A: [632, 690], L: [872, 790], U: [470, 1168], O: [428, 992], R: [398, 812], E: [122, 512], T: [842, 502], M: [912, 1130] };
// [d'un lieu, à l'autre, longueur sur la carte en cm, demi-vagues, côté, où poser l'étiquette, son décalage]
const ROUTES = [['depart', 'S', '3', 1, 1, .5], ['depart', 'U', '6', 2, 1, .5], ['S', 'I', '5', 2, 1, .5], ['S', 'O', '4', 2, -1, .47], ['I', 'G', '2,5', 1, 1, .5, 24, 27], ['I', 'R', '5', 2, 1, .69], ['G', 'N', '4', 1, 1, .5], ['G', 'E', '6', 3, 1, .5], ['N', 'A', '3,5', 1, -1, .55], ['N', 'T', '7', 2, -1, .5], ['N', 'R', '5', 1, -1, .5], ['A', 'L', '4,5', 2, 1, .5], ['A', 'M', '9', 2, 1, .74], ['A', 'O', '6,5', 1, 1, .5], ['U', 'M', '8', 2, 1, .46], ['L', 'T', '5,5', 1, 1, .5], ['O', 'U', '3,5', 1, 1, .5]];
const cm = (km) => donne(ECHELLE, km), de = (v) => ROUTES.filter(r => r[0] === v || r[1] === v).map(r => [r[0] === v ? r[1] : r[0], r[2], r]);
const trajet = () => { let v = 'depart'; return ETAPES.map(km => { const r = seul(de(v), q => pareil(q[1], cm(km)), `${km} km depuis ${v}`); v = r[0]; return [v, r[2]]; }); };
const trace = ([a, b, l, k, s]) => route(LIEUX[a], LIEUX[b], lire(l) / 1000 * CM, k, s);
export default { nom: 'À fond de carte', reponse: 'SIGNAL', dur: 2, maths: ['échelle d’une carte : du réel à la carte'], mecanisme: 'choisir sa route à chaque carrefour', monde: 'une carte de rallye en cuir, un ours et une poule en side-car', source: '6e, chapitre 10',
  police: 'overpass', polices: ['lobster'], C: { encre: '#2b1c14', cuir: '#8b4f2c', cuir2: '#6f3c20', parchemin: '#f6e7c3', pre: '#cbd9a0', eau: '#9ccbd4', rouge: '#cf4530', or: '#f0b341', corr: '#1550b0' },
  NB: { cuir: '#ffffff', cuir2: '#dddddd', parchemin: '#ffffff', pre: '#eeeeee', eau: '#dddddd', rouge: '#ffffff', or: '#ffffff' },
  consigne: 'Pars du drapeau. À chaque étape, calcule la longueur de la route sur la carte, en cm. Prends cette route et écris la lettre du village.', pouce: 'Avec 1 cm, on fait 2 km. Combien de centimètres pour faire 6 km ?',
  verifier: () => { ROUTES.forEach(r => { if (Math.abs(trace(r).long - lire(r[2]) / 1000 * CM) > .5) throw new Error('route mal tracée : ' + r.slice(0, 2)); }); ETAPES.forEach((km, i) => exige(!pareil(km, cm(km)), 'convertir change le nombre')); return trajet().map(t => t[0]).join(''); },
  marque: (K, i) => K.t(0, 0, ETAPES[i] + '\u00a0km', 42, { w: 800, f: K.nb ? '#111' : '#fff3d6' }),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { A, F, Fr, Fv, Fq, T, D, C } = crayon(K, 4), T1 = 'lobster', cl = nb ? '#111' : '#fff3d6';
    // ── Le cuir et ses coutures. ──
    let s = K.fond(nb ? '#fff' : c('cuir')) + C(K.grain(.3, '#4a2412', { fin: .5 }) + K.r(18, 18, 1014, 1474, 'none', 26, K.o(4, 'stroke-dasharray="20 14"', '#e0a667')));
    // ── L'équipage. ──
    s += K.g(800, 322, sidecar(K));
    s += titre(K, 70, 118, 'À fond', 98, { F: T1, a: 'start', f: c('or'), ombre: '#3f1f0f', bord: '#3f1f0f', be: 10 }) + titre(K, 346, 118, 'de carte', 98, { F: T1, a: 'start', f: '#fff3d6', ombre: '#3f1f0f', bord: '#3f1f0f', be: 10 });
    s += pastille(K, 702, 98, K.n, 38, { fond: c('or'), z: 46, w: 800, dy: 3 }) + signes(K, 666, 164, 37, p => K.ro(0, 0, 14, nb ? '#fff' : '#3b2a20', K.o(3.4, '', nb ? '#111' : '#fff3d6')) + K.ro(0, 0, 7, p ? (nb ? '#555' : c('or')) : nb ? '#fff' : '#3b2a20', K.o(2.4, '', nb ? '#111' : '#fff3d6')));
    // ── La carte. ──
    s += C(K.p('M44 440H1012V1262H44Z', '#3f1f0f', 'stroke="none" opacity=".5"')) + F('M40 436C300 424 720 446 1010 430V1244C700 1258 330 1236 40 1252Z', c('parchemin'));
    s += K.dans('carte', '<path d="M42 438C300 426 720 448 1008 432V1242C700 1256 330 1234 42 1250Z"/>', (nb ? '' : K.p('M-20 560C120 610 180 560 330 700S230 900 330 930S560 860 600 780S560 520 760 560S1100 640 1100 420H-20Z', c('pre'), 'stroke="none" opacity=".55"') + K.p('M500 1300C560 1180 700 1230 780 1060S1020 1000 1100 980V1300Z', c('pre'), 'stroke="none" opacity=".55"')) + K.p('M-20 920C90 900 140 930 190 900S300 850 330 880S560 1090 700 1060S820 860 1100 900', 'none', K.o(nb ? 16 : 24, '', nb ? '#e4e4e4' : c('eau'))));
    s += [[330, 566, .9], [770, 640, 1], [88, 846, .8], [300, 1090, .8], [952, 960, 1], [690, 856, .8]].map(([x, y, k]) => K.g(x, y, F('M-34 20C-20 -26 -8 -30 0 -30S20 -26 34 20Z', '#a9bf78') + D('M0 -18L-9 4M8 -8L14 10', 3, '#6f8a45', '#999'), k)).join('');
    // ── Les routes, le trajet du corrigé, les étiquettes. ──
    const TR = ROUTES.map(r => [r, trace(r)]), P = trajet();
    s += TR.map(([, t]) => K.p(t.d, 'none', K.o(17))).join('') + TR.map(([, t]) => K.p(t.d, 'none', K.o(10, '', nb ? '#ffffff' : '#fff8e4'))).join('') + P.map(([, r]) => K.corr(K.p(trace(r).d, 'none', K.o(10, '', K.ROUGE)))).join('');
    s += TR.map(([r, t]) => { const [X, Y] = t.en(r[5]), x = X + (r[6] || 0), y = Y + (r[7] || 0), w = r[2].length > 1 ? 66 : 48; return K.r(x - w / 2, y - 23, w, 46, '#ffffff', 10, K.o(3.4)) + K.t(x, y + 3, r[2], 38, { w: 700 }); }).join('');
    // ── Les villages, le drapeau. ──
    s += Object.entries(LIEUX).map(([l, [x, y]]) => l === 'depart' ? K.g(x, y, K.ro(0, 0, 17, nb ? '#111' : c('rouge'), K.o(4)) + D('M0 0V-84', 6) + F('M-3 -84H-58L-44 -64L-58 -44H-3Z', c('rouge'), '#dddddd')) : pastille(K, x, y, l, 34, { fond: nb ? '#fff' : c('or'), z: 48, w: 800, dy: 3, e: 4 }) + (P.some(p => p[0] === l) ? K.corr(K.ro(x, y, 39, 'none', K.o(7, '', K.ROUGE))) : '')).join('');
    // ── Le cartouche de l'échelle. ──
    s += Fq(476, 922, 296, 168, '#ffffff', 10) + Fq(484, 930, 280, 152, 'none', 6, 'none', 2.2) + K.t(545, 976, 'Échelle', 38, { F: T1 }) + frac(K, 681, 976, '1', '200\u202f000', 36, { w: 600 }) + K.t(596, 1054, '1 cm', 42, { w: 800, a: 'end' }) + D('M611 1051H644M632 1039L645 1051L632 1063', 5) + K.t(660, 1054, '2 km', 42, { w: 800, a: 'start' });
    s += K.t(204, 470, 'longueurs de la', 36, { w: 700, a: 'start' }) + K.t(204, 511, 'vraie carte, en cm', 36, { w: 700, a: 'start' });
    // La carte imprimée est réduite : une règle donnerait d'autres nombres.
    s += Fq(58, 1232, 934, 56, '#ffffff', 10) + K.t(525, 1262, 'Lis les longueurs, sans règle : carte réduite !', 38, { w: 700 });
    s += K.pied({ z: 21, w: 600, f: cl });
    return s + K.consigne(70, 186, 540, 238, { z: 43, w: 600, lh: 1.08, v: 'center', f: cl }) + K.cases(1368, { cote: 104, jeu: 42, z: 80, marque: 30, dessin: (x, y, k) => K.r(x, y, k, k, '#fff', 12, K.o(5)) }) + suite(5, i => D(`M${n1(525 + (i - 2.5) * 146 + 52 + 11)} 1420h20m-8 -8l9 8l-9 8`, 4, '#fff3d6', '#111')).join(''); },
  etapes: ['1 cm sur la carte, c’est 2 km en vrai : la longueur sur la carte, en cm, est la moitié du nombre de km.', 'Pour 6 km, 3 cm (S). Pour 10 km, 5 cm (I). Pour 5 km, 2,5 cm (G). Pour 8 km, 4 cm (N). Pour 7 km, 3,5 cm (A). Pour 9 km, 4,5 cm (L).', 'Prendre la route de 6 cm pour 6 km, ce serait faire 12 km !', 'Au bout de la route, l’arbitre donne le SIGNAL.'] };
/** L'ours au guidon, la poule dans le panier ; roues posées en y = 100. */
function sidecar(K) { const nb = K.nb, E = K.encre, { F, Fr, Fv, Fq, D, T, C } = crayon(K, 4), R = '#cf4530', O = '#f0b341';
  const roue = (x, y, r) => K.ro(x, y, r, nb ? '#fff' : '#3b2a20', K.o(4)) + K.ro(x, y, r * .62, nb ? '#fff' : '#e9d9b6', K.o(3.4)) + suite(6, i => { const a = i * Math.PI / 3; return K.p(`M${x} ${y}L${n1(x + r * .62 * Math.cos(a))} ${n1(y + r * .62 * Math.sin(a))}`, 'none', K.o(2.6)); }).join('') + K.ro(x, y, r * .16, E, RIEN);
  let s = '';
  // L'ours, derrière.
  s += F('M96 -10C118 -70 96 -128 44 -132C2 -130 -12 -80 -4 -14Z', '#9b6238') + F('M88 -20C102 -60 90 -116 46 -118C16 -116 2 -80 4 -24Z', '#5f7f8f', '#eeeeee') + [[20, -226], [78, -222]].map(([x, y]) => Fr(x, y, 17, '#9b6238') + C(K.ro(x, y, 8, '#d9a87c', RIEN))).join('') + F('M-2 -176C-4 -216 20 -232 48 -232S98 -212 96 -174C94 -138 74 -122 46 -122S0 -138 -2 -176Z', '#9b6238') + F('M-28 -160C-30 -178 -10 -186 10 -180C28 -176 32 -156 22 -144C10 -134 -24 -138 -28 -160Z', '#e8c39a') + K.ov(-20, -168, 10, 8, E, RIEN) + D('M-16 -150Q0 -140 14 -150', 3.4);
  // Le casque, les lunettes, l'écharpe au vent.
  s += F('M-2 -190C0 -222 22 -238 50 -238S98 -218 98 -184C88 -178 78 -190 60 -198C40 -204 16 -204 -2 -190Z', '#b5723c', '#dddddd') + D('M4 -188Q50 -210 98 -178', 9) + Fr(14, -188, 17, '#d6f0f2') + Fr(50, -192, 17, '#d6f0f2') + K.ro(8, -186, 6, E, RIEN) + K.ro(44, -190, 6, E, RIEN) + F('M12 -128C34 -112 70 -114 88 -130L84 -110C62 -98 34 -98 14 -108ZM84 -124C116 -140 138 -112 172 -126L166 -98C136 -88 118 -112 86 -106Z', R, '#dddddd');
  // La moto.
  s += roue(-116, 52, 48) + roue(128, 52, 48) + D('M-116 52L-72 -62', 15) + D('M-116 52L-72 -62', 7, '#c9ccd0', '#fff') + F('M-60 -26C-30 -56 30 -52 56 -30L98 -26C120 -22 116 -4 96 -2H46L30 40H-34L-56 0Z', R) + F('M22 -36C50 -50 96 -48 108 -30L96 -20H34Z', '#6f3c20', '#dddddd') + D('M-72 -62L-94 -84M-72 -62C-50 -80 -40 -76 -30 -72', 7) + Fr(-96, -48, 16, O) + D('M30 40L128 52M-34 40L-20 52H40', 6);
  s += F('M-2 -98C-30 -96 -52 -84 -58 -70L-46 -54C-30 -58 -6 -62 14 -66Z', '#5f7f8f', '#eeeeee') + Fr(-54, -64, 13, '#9b6238');
  // Le panier et la poule qui lit la carte.
  s += K.g(26, 36, F('M36 -40C40 -92 34 -122 6 -124C-20 -124 -30 -100 -28 -40Z', '#fff8ea') + F('M-8 -122C-14 -140 0 -144 4 -134C8 -146 22 -142 18 -128Q24 -128 20 -118Z', '#cf4530', '#dddddd') + F('M-28 -100L-48 -92L-28 -84Z', O) + K.ro(-8, -102, 6, E, RIEN) + F('M-30 -84C-36 -70 -24 -64 -22 -78Z', '#cf4530', '#dddddd', 3) + F('M-62 -58L-34 -70L-8 -56L18 -68V-30L-8 -18L-34 -32L-62 -20Z', '#f6e7c3', '#ffffff') + D('M-34 -70V-32M-8 -56V-18M-54 -40Q-40 -50 -30 -44T-4 -42', 3) + F('M-84 -34C-60 -44 60 -44 92 -34C100 0 76 34 40 36H-42C-76 34 -92 -4 -84 -34Z', O) + F('M-84 -34C-60 -44 60 -44 92 -34L90 -20C60 -28 -60 -28 -86 -20Z', '#6f3c20', '#dddddd') + K.t(26, 8, '', 30) + roue(-6, 40, 34));
  // La poussière.
  return s + C(K.p('M172 92C160 74 184 60 196 72C206 56 236 66 230 84C246 88 242 100 230 100H180Z', '#e0b98a', 'stroke="none" opacity=".8"')); }

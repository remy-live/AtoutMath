// LES RANDONNÉES — des sentiers entre sept balises, une longueur sur chacun ; une seule randonnée du village au refuge fait exactement 7,4 km et passe par cinq balises. Ses lettres sont le mot.
// Les pièges : les montées directes (trois balises, 5 km à peu près) ; trois autres randonnées à cinq balises, dont une à 7,3 km. Les centièmes aident : 0,85 et 1,25 vont ensemble, 1,35 veut un autre « 5 ».
// Unicité : verifier() parcourt TOUS les trajets sans balise répétée (il y en a douze) sur le plan DESSINÉ ; un seul fait 7,4. Aucune autre suite de cinq lettres n'est un mot (dictionnaire).
import { cent, crayon, dit, exige, oval, piste, RIEN, semis, suite } from '../outils-6-04.mjs';
const BUT = '7,4', NOEUDS = { village: [500, 1236], refuge: [548, 452], a: [282, 1080, 'R'], b: [706, 1088, 'A'], c: [128, 858, 'O'], d: [500, 862, 'H'], e: [902, 878, 'T'], f: [292, 634, 'C'], g: [764, 656, 'E'] };
// de, à, longueur en km, la flèche du virage, où poser l'étiquette
const SENTIERS = [['village', 'a', '1,2', 26], ['village', 'b', '1,4', -30], ['a', 'c', '0,85', 24], ['a', 'd', '1,05', -26], ['b', 'd', '0,75', 22], ['b', 'e', '1,1', -24], ['c', 'f', '1,5', 30], ['d', 'f', '0,9', -22], ['d', 'g', '1,25', 26], ['e', 'g', '1,35', -28], ['f', 'refuge', '1,3', 24], ['g', 'refuge', '1,7', -28]];
/** Tous les trajets du village au refuge, sans repasser par une balise. */
const trajets = () => { const R = [], va = (n, vu, l) => { if (n === 'refuge') { R.push([vu, l]); return; } for (const [p, q, k] of SENTIERS) { const m = p === n ? q : q === n ? p : null; if (m && !vu.includes(m)) va(m, [...vu, m], l + cent(k)); } }; va('village', ['village'], 0); return R; };
const bon = () => { const L = trajets().filter(t => t[1] === cent(BUT)); exige(L.length === 1, `${L.length} randonnées de ${BUT} km`); return L[0][0]; };
export default { nom: 'Les randonnées', reponse: 'ROCHE', dur: 2, maths: ['additionner plusieurs décimaux'], mecanisme: 'le seul trajet de la bonne longueur', monde: 'une vieille affiche de voyage, aiguilles de granit rose, maquis, mer et chèvres', source: '6e, chapitre 4',
  police: 'josefin-sans', polices: ['yeseva-one', 'rubik'], C: { encre: '#3b1d33', ciel: '#ffd7a3', mer: '#2b6d97', loin: '#a08cb5', granit: '#e58e74', ombre: '#b65a58', maquis: '#6d8a4c', creme: '#fff4dc', corr: '#7a1fa2' }, NB: { ciel: '#ffffff', mer: '#e8e8e8', loin: '#ffffff', granit: '#ffffff', ombre: '#ededed', maquis: '#ffffff', creme: '#ffffff' },
  consigne: 'Du village au refuge, une seule randonnée fait 7,4 km et passe par cinq balises. <span style="white-space:nowrap">Trace-la</span>, puis écris ses lettres.', pouce: 'Regarde les centièmes : 0,85 a besoin d’un autre nombre qui finit par 5.',
  verifier: () => { const V = bon(); exige(V.length === 7, 'cinq balises'); return V.slice(1, -1).map(n => NOEUDS[n][2]).join(''); },
  feuille(K) { const nb = K.nb, E = K.encre, c = K.c, o = K.o, n1 = K.n1, q = crayon(K, 3.4), { A, F, Fr, D, S, O } = q, N = 'rubik', V = bon();
    // Un aplat d'affiche : sans trait en couleurs, un filet gris sur la photocopie.
    const m = (d, f, g = '#ffffff') => K.p(d, nb ? g : f, nb ? o(2.4, '', '#b5b5b5') : RIEN);
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#ffc98c'], [.16, '#ffe0b0'], [.32, '#fff0d2'], [1, '#fff0d2']]));
    // ── Le couchant sur la mer, l'horizon, les îles. ──
    s += S(K.ro(886, 424, 132, '#fff7de', `${RIEN} opacity=".7"`) + K.ro(886, 424, 92, '#f7a35c', RIEN)) + m('M-40 452H1090V760H-40Z', '#3f86ab', '#ffffff') + S(K.p('M820 468H950M800 488H985M838 508H930M866 528H912', 'none', o(7, '', '#ffd9a3')) + K.p('M-20 480H90M-10 506H60M150 470H220', 'none', o(5, 'opacity=".7"', '#8fc0d4')));
    // ── Les lointains, puis les aiguilles de granit : une face au soleil, une face à l'ombre. ──
    s += m('M-40 640L60 540L120 580L210 486L300 560L380 500L430 540L660 520L760 580L860 520L960 590L1090 540V900H-40Z', '#a694bd');
    const aig = (x, y, w, h, k) => { const P = [[-.5, 0], [-.4, -.36], [-.3, -.4], [-.2, -.72], [-.1, -.68], [0, -1], [.09, -.78], [.18, -.74], [.3, -.42], [.38, -.38], [.52, 0]].map(([a, b]) => `${n1(x + a * w)} ${n1(y + b * h)}`), P0 = `M${x} ${y - h}L${n1(x + .09 * w)} ${n1(y - .78 * h)}L${n1(x + .18 * w)} ${n1(y - .74 * h)}L${n1(x + .3 * w)} ${n1(y - .42 * h)}L${n1(x + .38 * w)} ${n1(y - .38 * h)}L${n1(x + .52 * w)} ${y}H${n1(x + .1 * w)}L${n1(x + .02 * w)} ${n1(y - .34 * h)}L${n1(x + .07 * w)} ${n1(y - .56 * h)}Z`; return m('M' + P.join('L') + 'Z', ['#ef9f83', '#e58e74', '#d97f69'][k]) + m(P0, ['#c56a62', '#b65a58', '#a85055'][k], '#efefef'); };
    s += aig(548, 900, 620, 452, 0) + aig(170, 960, 560, 380, 1) + aig(890, 980, 560, 370, 1);
    // ── Les épaules du maquis, en festons, de plus en plus proches. ──
    const maquis = (y, a, g, f, f2) => { const r = K.alea(g); let d = `M-40 ${y}`; for (let x = -40; x < 1090;) { const w = r(46, 86); d += `q${n1(w / 2)} ${n1(-r(22, 40))} ${n1(w)} ${n1(a * w / 100 * (x > 500 ? 1 : -1))}`; x += w; } return m(d + 'V1620H-40Z', f) + S(semis(K, 34, -20, y + 40, 1090, 170, 62, g).map(([x, Y, k]) => K.p(`M${n1(x - 18)} ${n1(Y)}q18 ${n1(-20 - k * 8)} 36 0q-18 7 -36 0Z`, f2, RIEN)).join('')); };
    s += maquis(816, 0, 21, '#8fa85f', '#a7bd74') + maquis(1002, 4, 22, '#73924f', '#8aa862') + maquis(1186, 6, 23, '#55773f', '#6b8f50');
    // ── Le titre et la consigne, dans le ciel. ──
    s += K.t(525, 112, 'Les randonnées', 112, { F: 'yeseva-one', f: nb ? '#111' : '#9c3b46' });
    s += K.consigne(66, 180, 918, 150, { z: 44, w: 700, lh: 1.12, a: 'center', v: 'top' });
    // ── Les sentiers : un ruban crème qui ondule. ──
    const trace = {}, chemin = ([p, r, , k]) => { const [x, y] = NOEUDS[p], [X, Y] = NOEUDS[r], l = Math.hypot(X - x, Y - y), u = [(X - x) / l, (Y - y) / l], w = [-u[1], u[0]], q = (t, h) => [x + (X - x) * t + w[0] * h, y + (Y - y) * t + w[1] * h]; const T = piste([q(0, 0), q(.18, k * .8), q(.5, 0), q(.82, -k * .8), q(1, 0)]); trace[p + r] = T; return 'M' + T.pts.map(a => a.map(n1).join(' ')).join('L'); };
    const D0 = SENTIERS.map(chemin), dans = (i) => { const [p, r] = SENTIERS[i], a = V.indexOf(p), b = V.indexOf(r); return a >= 0 && b >= 0 && Math.abs(a - b) === 1; };
    s += D0.map(d => K.p(d, 'none', o(25, '', nb ? '#111' : '#3b1d33'))).join('') + D0.map(d => K.p(d, 'none', o(18, '', nb ? '#fff' : '#fff4dc'))).join('') + D0.map((d, i) => dans(i) ? K.corr(K.p(d, 'none', o(18, '', nb ? '#888' : K.ROUGE))) : '').join('');
    // ── Le refuge au pied des aiguilles ; le village et son clocher. ──
    s += K.g(548, 452, refuge(K, q)) + K.g(500, 1262, village(K, q));
    // ── Les longueurs, au milieu des sentiers, puis les balises. ──
    s += SENTIERS.map(([p, r, l], i) => { const T = trace[p + r], [x, y] = T.en(T.long * .5), w = l.length > 3 ? 100 : 76; return K.r(x - w / 2, y - 24, w, 48, '#ffffff', 11, o(3.4, '', dans(i) && K.sol ? K.ROUGE : E)) + K.t(x, y + 1, l, 39, { F: N, w: 600 }); }).join('');
    s += Object.values(NOEUDS).filter(n => n[2]).map(([x, y, l]) => K.ro(x, y, 41, nb ? '#fff' : '#c9303c', o(3.8)) + (nb ? '' : K.p(`M${x - 39} ${y - 11}H${x + 39}V${y + 11}H${x - 39}Z`, '#fff4dc', RIEN)) + K.ro(x, y, 31, '#ffffff', o(3)) + K.t(x, y + 1, l, 47, { F: N, w: 700 }) + (V.some(v => NOEUDS[v][0] === x && NOEUDS[v][1] === y) ? K.corr(K.ro(x, y, 47, 'none', o(8, '', K.ROUGE))) : '')).join('');
    // ── Trois chèvres : deux au premier plan, une là où personne ne l'attend. ──
    s += K.g(136, 1270, chevre(K, q, 0), .9) + K.g(902, 1270, chevre(K, q, 1), .9, 0, -.9) + K.g(176, 594, chevre(K, q, 2), .5);
    // ── Le bas de l'affiche : le numéro, les bornes, les cases. ──
    s += (nb ? K.p('M-40 1296H1090V1620H-40Z', '#fff', o(3.4)) : K.p('M-40 1296H1090V1620H-40Z', '#fff4dc', RIEN) + K.p('M-40 1296H1090V1306H-40Z', '#9c3b46', RIEN));
    s += K.t(525, 1335, 'Longueurs en km. Le plan n’est pas à l’échelle.', 40, { w: 700 }) + K.t(66, 1424, K.n, 74, { F: 'yeseva-one', a: 'start', f: nb ? '#111' : '#9c3b46' });
    s += K.points(182, 1424, { pas: 38, signe: (x, y, p) => K.p(`M${x - 17} ${y + 15}L${x} ${y - 17}L${x + 17} ${y + 15}Z`, p ? (nb ? '#111' : '#9c3b46') : '#fff', o(3)) });
    return s + K.cases(1366, { cote: 112, jeu: 24, x: 650, F: N, dessin: (x, y, k) => K.r(x, y, k, k, '#fff', 6, o(4.6)) }) + K.pied({ z: 22, w: 600 }); },
  etapes: ['Tout droit, on ne passe que par trois balises : c’est trop court.', 'Le trajet R, O, C, H, E mesure 1,2 + 0,85 + 1,5 + 0,9 + 1,25 + 1,7 = 7,4 km.', 'Les trois autres trajets à cinq balises font 7,3 km (A, T, E, H, C), 7,15 km (R, H, A, T, E) et 6,85 km (A, H, R, O, C).', 'Pour aller vite : 0,85 + 1,25 = 2,1, on groupe d’abord les centièmes.'] };
/** Une chèvre de profil, tournée vers la droite, les sabots en y = 0, haute de 170. g : 0 broute la carte, 1 regarde, 2 pose. */
function chevre(K, { F, Fr, Fv, D, S, O }, g) { const nb = K.nb, o = K.o, P = ['#fff4dc', '#8a4b3a', '#fff4dc'][g], P2 = ['#c98660', '#fff4dc', '#5a3140'][g], G = ['#ffffff', '#dddddd', '#ffffff'][g];
  let s = [[-52, 0], [34, 0]].map(([x]) => F(`M${x} -58L${x + 4} -6H${x + 17}L${x + 20} -58Z`, P2, '#cccccc')).join('') + F('M-82 -104L-102 -124L-88 -126L-66 -108Z', P, G);
  s += F('M-78 -108C-60 -122 0 -112 34 -120C50 -118 62 -96 58 -70C52 -44 -52 -42 -74 -56C-88 -68 -90 -96 -78 -108Z', P, G, 4) + S(K.p('M-40 -112C-20 -92 -26 -70 -44 -52C-66 -52 -80 -66 -82 -86C-78 -104 -62 -114 -40 -112Z', P2, `${RIEN} opacity=".9"`)) + (nb ? K.p('M-40 -112C-20 -92 -26 -70 -44 -52', 'none', o(3)) : '');
  s += [[-72, 0], [14, 0]].map(([x]) => F(`M${x} -62L${x + 4} 0H${x + 19}L${x + 24} -58Z`, P, G) + F(`M${x + 3} -13L${x + 4} 0H${x + 19}L${x + 20} -13Z`, '#3b1d33', '#555555', 3)).join('');
  // Le cou, la tête, les cornes en arrière, la barbiche, la clarine.
  s += F('M24 -112C40 -128 46 -150 56 -164L88 -148C82 -120 74 -96 56 -80Z', P, G, 4) + F('M60 -172C46 -190 26 -198 10 -190C28 -188 40 -176 50 -162Z', '#a9886a', '#bbbbbb') + F('M76 -174C66 -196 46 -208 28 -204C46 -198 56 -186 62 -168Z', '#a9886a', '#bbbbbb') + F('M52 -160C36 -164 26 -154 24 -146C38 -142 50 -146 58 -152Z', P2, '#cccccc');
  s += F('M52 -160C58 -180 82 -180 92 -168C104 -158 122 -148 124 -136C124 -124 104 -120 92 -126C76 -130 54 -136 52 -160Z', P, G, 4) + F('M92 -126L98 -98L108 -124Z', P2, '#ffffff', 3) + K.ov(82, -158, 6, 4.4, '#fff', o(2.6)) + K.ro(83, -158, 2.8, K.encre, RIEN) + K.ro(116, -140, 2.6, K.encre, RIEN) + D('M122 -132Q110 -128 102 -132', 3, K.encre);
  s += D('M44 -100Q62 -84 78 -104', 7, '#9c3b46', '#777') + F('M54 -92H70L74 -72H50Z', '#f0b43a', '#ffffff', 3);
  if (g === 0) s += K.g(128, -124, F('M-10 -12L30 -20L44 14L2 26L-4 10Z', '#ffffff') + D('M8 -10L18 16M22 -14L32 12M0 2L36 -6', 2.4, '#9c3b46', '#888'));
  return s; }
/** Le refuge de pierre et son drapeau : (0, 0), le pas de la porte. */
function refuge(K, { F, D, S }) { const nb = K.nb;
  return D('M48 -62V-114', 5, K.encre) + F('M48 -114L84 -104L48 -93Z', '#c9303c', '#dddddd', 3) + F('M-62 14V-52L0 -96L62 -52V14Z', '#fff4dc', '#ffffff', 4) + F('M-76 -44L0 -100L76 -44L66 -32L0 -80L-66 -32Z', '#9c3b46', '#cccccc', 3.6) + F('M-16 14V-32H16V14Z', '#3b1d33', '#888888', 3.4) + F('M30 -28h18v18h-18ZM-48 -28h18v18h-18Z', '#ffcf63', '#ffffff', 3); }
/** Le village perché : quatre toits, un clocher. (0, 0) : le bas, au milieu. */
function village(K, { F, D, S }) { const M = (x, w, h, f, t) => F(`M${x} 26V${-h}H${x + w}V26Z`, f, '#ffffff', 3.4) + F(`M${x - 7} ${-h + 2}L${x + w / 2} ${-h - 30}L${x + w + 7} ${-h + 2}Z`, t, '#dddddd', 3.4) + F(`M${x + w / 2 - 7} ${-h + 16}h14v18h-14Z`, '#3b1d33', '#888888', 2.6);
  return M(-118, 56, 32, '#ffe2b8', '#c9603f') + M(66, 58, 34, '#ffe2b8', '#c9603f') + F('M-24 26V-86H16V26Z', '#fff4dc', '#ffffff', 3.4) + F('M-32 -84L-4 -124L24 -84Z', '#9c3b46', '#cccccc', 3.4) + F('M-13 -46V-64a9 9 0 0 1 18 0V-46Z', '#3b1d33', '#888888', 2.6) + M(-66, 52, 22, '#fff4dc', '#d97f69') + M(14, 56, 20, '#fff4dc', '#d97f69'); }

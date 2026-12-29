// LA PLONGÉE EN APNÉE — six phrases, cinq otaries : on calcule la profondeur de chacune (un écart se lit dans les deux sens ; le fond et une phrase tranchent), on les range du moins profond au plus profond, et la corde donne la lettre de chaque profondeur.
// Les pièges : 9,5 + 3,75 = 12,8 (5 + 75 = 80), 9,15 + 5,85 = 14,1 (15 + 85 = 100), 15 − 8,6 = 7,4 (l'emprunt oublié), croire 9,5 plus petit que 9,15, et les profondeurs que les phrases interdisent (3,3 et 11,5).
// Unicité : verifier() essaie, au centième près, toutes les profondeurs permises par les phrases ÉCRITES, chaque écart dans les deux sens : une seule façon de remplir le tableau. Sur les 462 choix de cinq étiquettes, un seul est un mot (dictionnaire).
import { boules, cent, crayon, dit, distincts, doux, exige, oval, RIEN, suite } from '../outils-6-04.mjs';
const FOND = '17', NOMS = ['Nina', 'Otto', 'Zoé', 'Igor', 'Ulysse'];
// [qui, relation, distance, par rapport à qui, la phrase]
const PHRASES = [['Nina', '=', '9,5', null, 'Nina descend à 9,5 m.'], ['Otto', '+', '3,75', 'Nina', 'Otto descend 3,75 m plus bas que Nina.'], ['Zoé', '±', '4,1', 'Otto', 'Entre Zoé et Otto, il y a 4,1 m d’écart.'], ['Igor', '±', '5,85', 'Zoé', 'Entre Igor et Zoé, il y a 5,85 m d’écart.'], ['Igor', '>', null, 'Otto', 'Igor est plus bas qu’Otto.'], ['Ulysse', '−', '8,6', 'Igor', 'Ulysse s’arrête 8,6 m plus haut qu’Igor.']];
const CORDE = [['3,3', 'R'], ['5,75', 'B'], ['6,4', 'E'], ['7,4', 'S'], ['9,15', 'P'], ['9,5', 'A'], ['11,5', 'I'], ['12,8', 'H'], ['13,25', 'V'], ['14,1', 'M'], ['15', 'E']];
/** Toutes les façons de remplir le tableau. */
const mondes = () => PHRASES.reduce((W, [q, r, d, p]) => W.flatMap(w => { if (r === '>') return w[q] > w[p] ? [w] : []; const k = cent(d), L = r === '=' ? [k] : r === '+' ? [w[p] + k] : r === '−' ? [w[p] - k] : [w[p] + k, w[p] - k]; return L.filter(v => v > 0 && v <= cent(FOND)).map(v => ({ ...w, [q]: v })); }), [{}]);
const PROF = () => { const W = mondes(); exige(W.length === 1 && NOMS.every(n => W[0][n]), W.length + ' façons de remplir'); distincts(Object.values(W[0]), 'profondeurs'); return W[0]; };
const rang = () => { const P = PROF(); return [...NOMS].sort((a, b) => P[a] - P[b]); }, lettre = (v) => { const L = CORDE.filter(([n]) => cent(n) === v); exige(L.length === 1, dit(v) + ' : pas d’étiquette'); return L[0][1]; };
const Y0 = 330, M = 54, CXR = 772, yDe = (v) => Y0 + v / 100 * M; // un mètre fait 54 : la corde est à l'échelle
export default { nom: 'La plongée en apnée', reponse: 'EPAVE', dur: 3, maths: ['problèmes d’écarts entre décimaux'], mecanisme: 'des écarts, une corde, cinq noms à ranger', monde: 'une faille bleue, une corde graduée et cinq otaries qui retiennent leur souffle', source: '6e, chapitre 4',
  police: 'overpass', polices: ['lobster'], C: { encre: '#0f2747', ciel: '#fdeecb', eau: '#4cb9c9', fond: '#1b3f86', sable: '#f5e0b0', corail: '#ff6f59', otarie: '#8fa3b8', papier: '#fffaf0', corr: '#d4145a' }, NB: { ciel: '#ffffff', eau: '#ffffff', fond: '#ffffff', sable: '#ffffff', corail: '#cfcfcf', otarie: '#e2e2e2', papier: '#ffffff' },
  consigne: 'Le fond de la faille est à 17 m. Trouve la profondeur de chaque otarie. Range les noms du moins profond au plus profond, puis écris les lettres lues sur la corde.', pouce: 'Zoé est 4,1 m au-dessus ou au-dessous d’Otto. Les deux sont-ils possibles ?',
  verifier: () => { const P = PROF(); distincts(CORDE.map(t => cent(t[0])), 'étiquettes'); return rang().map(n => lettre(P[n])).join(''); },
  feuille(K) { const nb = K.nb, E = K.encre, c = K.c, o = K.o, n1 = K.n1, q = crayon(K, 3.4), { F, Fr, Fv, Fq, A, D, S, O } = q, P = PROF(), RG = rang(), BAS = yDe(cent(FOND));
    // ── Le ciel de papier, puis la mer, de plus en plus bleue. ──
    let s = K.fond(nb ? '#fff' : '#fdeecb') + S(K.ro(150, 240, 330, '#fff8e4', RIEN));
    s += K.r(-40, Y0, 1130, BAS - Y0 + 60, nb ? '#fff' : K.degrade('mer', [[0, '#7fd6d8'], [.3, '#3ea5c4'], [.68, '#2a68a8'], [1, '#1a3a7c']]), 0, RIEN);
    s += S(suite(5, i => K.p(`M${560 + i * 96} ${Y0}L${470 + i * 128} ${Y0 + 560}H${540 + i * 128}L${600 + i * 96} ${Y0}Z`, '#ffffff', `${RIEN} opacity=".1"`)).join(''));
    // Les deux parois de la faille.
    const paroi = (d, f) => K.p(d, nb ? '#f1f1f1' : f, nb ? o(3) : RIEN);
    s += paroi(`M1090 ${Y0 + 60}L1012 ${Y0 + 40}L1026 ${Y0 + 190}L992 ${Y0 + 270}L1010 ${Y0 + 400}L978 ${Y0 + 520}L1002 ${Y0 + 660}L968 ${Y0 + 770}L984 ${BAS + 40}H1090Z`, '#16305f') + S(K.p(`M-40 ${Y0 + 40}L590 ${Y0 + 70}L560 ${Y0 + 230}L592 ${Y0 + 380}L556 ${Y0 + 560}L586 ${Y0 + 740}L560 ${BAS + 40}H-40Z`, '#1d4577', `${RIEN} opacity=".55"`));
    s += S(suite(16, i => { const r = K.alea(i + 2); return K.ro(r(580, 960), r(Y0 + 120, BAS - 30), r(3, 8), 'none', o(2.6, 'opacity=".6"', '#d8f5f7')); }).join(''));
    // ── La surface, ses vaguelettes ; le sable du fond. ──
    s += K.p(`M-40 ${Y0}` + suite(24, () => 'q24 -14 48 0').join(''), 'none', o(5, '', nb ? E : '#ffffff')) + A(`M-40 ${BAS + 8}Q260 ${BAS - 10} 560 ${BAS + 4}T1090 ${BAS - 2}V1620H-40Z`, '#f5e0b0') + D(`M556 ${BAS}H984`, 5, E) ;
    // ── La corde, un trait par mètre, et ses étiquettes accrochées à la bonne hauteur. ──
    s += K.p(`M${CXR} ${Y0 - 6}V${BAS - 12}`, 'none', o(13)) + K.p(`M${CXR} ${Y0 - 6}V${BAS - 12}`, 'none', o(7, '', '#fff')) + K.p(`M${CXR} ${Y0 - 6}V${BAS - 12}`, 'none', o(7, 'stroke-dasharray="13 14"', nb ? '#999' : '#ff6f59').replace('stroke-linecap="round"', '')) + suite(16, i => K.p(`M${CXR - 11} ${Y0 + (i + 1) * M}H${CXR + 11}`, 'none', o(4))).join('');
    s += F(`M${CXR - 26} ${BAS}L${CXR - 16} ${BAS - 36}H${CXR + 16}L${CXR + 26} ${BAS}Z`, '#0f2747', '#999999') + K.t(886, BAS - 26, 'fond : 17 m', 32, { w: 700, f: nb ? '#111' : '#ffffff' });
    const BT = CORDE.map(([n, l], i) => { const y = yDe(cent(n)), g = i % 2 ? 1 : -1, bon = Object.values(P).includes(cent(n)), x0 = CXR + g * 38, x1 = CXR + g * 188, a = Math.min(x0, x1); return K.p(`M${CXR} ${n1(y)}H${x0}`, 'none', o(5, '', nb ? E : '#fffaf0')) + F(g > 0 ? `M${x0 - 10} ${n1(y)}L${x0 + 12} ${n1(y - 25)}H${x1}V${n1(y + 25)}H${x0 + 12}Z` : `M${x0 + 10} ${n1(y)}L${x0 - 12} ${n1(y - 25)}H${x1}V${n1(y + 25)}H${x0 - 12}Z`, '#fffaf0', '#ffffff', 3.4) + K.t(a + (g > 0 ? 54 : 98), y + 2, n, 35, { w: 700 }) + K.ro(a + (g > 0 ? 122 : 28), y, 20, nb ? '#111' : '#0f2747', RIEN) + K.t(a + (g > 0 ? 122 : 28), y + 2, l, 30, { w: 800, f: '#ffffff' }) + (bon ? K.corr(K.r(a - 6, y - 30, 162, 60, 'none', 10, o(7, '', nb ? '#555' : '#ff4f8b'))) : ''); }); s += BT.join('');
    // ── La bouée, son fanion (le numéro), et la première otarie, qui prend son souffle. ──
    s += D(`M${CXR} ${Y0 - 40}V108`, 7, E) + F(`M${CXR} 108L${CXR + 146} 146L${CXR} 190Z`, '#ff6f59', '#ffffff', 3.6) + K.t(CXR + 41, 150, K.n, 44, { w: 800, f: nb ? '#111' : '#0f2747' }) + Fv(CXR, Y0 - 14, 66, 28, '#ff6f59', '#ffffff', 4) + D(`M${CXR - 58} ${Y0 - 20}Q${CXR} ${Y0 - 2} ${CXR + 58} ${Y0 - 20}`, 8, '#fffaf0', '#999');
    s += K.g(914, Y0 + 6, otarie(K, q));
    // ── Le titre et la consigne. ──
    s += K.t(68, 108, 'La plongée', 90, { F: 'lobster', a: 'start', f: nb ? '#111' : '#16508c' }) + K.t(454, 108, 'en apnée', 90, { F: 'lobster', a: 'start', f: nb ? '#111' : '#e2503b' });
    s += K.consigne(66, 166, 644, 152, { z: 33, w: 600, lh: 1.12, v: 'top' });
    // ── L'ardoise étanche : six phrases. ──
    const LX = 66, LW = 484; s += Fq(LX - 6, 366, LW + 12, 462, '#ffd36b', 22, '#ffffff', 4) + K.r(LX + 6, 378, LW - 12, 438, nb ? '#fff' : '#fffaf0', 14, o(3));
    let y = 390; PHRASES.forEach(([, , , , t], i) => { const deux = t.length > 29, h = deux ? 80 : 44; s += K.ro(LX + 30, y + 23, 6, nb ? '#111' : '#ff6f59', RIEN) + K.txt(LX + 48, y, LW - 60, h, t, { z: 32, w: 600, lh: 1.16 }); y += h; });
    // ── Le tableau : cinq otaries, cinq profondeurs. ──
    const TY = 840, TH = 63, C1 = LX + 188, C2 = LX + 358, CALC = (n) => { const [, r, d, p] = PHRASES.find(f => f[0] === n && f[2]); return p ? `${dit(P[p])} ${P[n] > P[p] ? '+' : '−'} ${d}` : ''; };
    s += Fq(LX - 6, TY, LW + 12, TH * 6 + 4, '#fffaf0', 12, '#ffffff', 4) + K.p(`M${LX - 6} ${TY + TH}H${LX + LW + 6}M${C1} ${TY}V${TY + TH * 6 + 4}M${C2} ${TY}V${TY + TH * 6 + 4}`, 'none', o(3.4)) + [[(LX + C1) / 2, 'otarie'], [(C1 + C2) / 2, 'calculs'], [(C2 + LX + LW) / 2 + 2, 'mètres']].map(([x, t]) => K.t(x, TY + 34, t, 30, { w: 700 })).join('');
    s += NOMS.map((n, i) => { const Y = TY + TH * (i + 1); return (i ? K.p(`M${LX - 6} ${Y}H${LX + LW + 6}`, 'none', o(2, '', nb ? '#999' : '#b9c7d6')) : '') + K.g(LX + 32, Y + 34, tete(K, q, i), .92) + K.t(LX + 70, Y + 34, n, 34, { a: 'start', w: 700 }) + K.corr(K.t((C1 + C2) / 2, Y + 34, CALC(n), 28, { w: 600, f: K.ROUGE }) + K.t((C2 + LX + LW) / 2 + 2, Y + 34, dit(P[n]), 38, { w: 800, f: K.ROUGE })); }).join('');
    // ── Un bout de sable pour les calculs, puis les noms rangés et leurs lettres. ──
    s += K.t(66, 1277, 'du moins profond…', 32, { a: 'start', w: 700 }) + K.t(984, 1277, '… au plus profond', 32, { a: 'end', w: 700 }) + K.p('M372 1275H664M650 1263L666 1275L650 1287', 'none', o(4));
    const X = suite(5, i => 66 + i * 187.5); s += X.map((x, i) => K.r(x, 1300, 168, 54, '#ffffff', 9, o(3.2)) + K.corr(K.t(x + 84, 1328, RG[i], 34, { w: 700, f: K.ROUGE })) + K.p(`M${x + 84} 1360v18m-9 -8l9 9l9 -9`, 'none', o(3.6))).join('');
    s += `<g class="cases">${[...K.P.reponse].map((l, i) => K.r(X[i] + 36, 1388, 96, 96, '#ffffff', 14, o(4.6)) + K.corr(K.t(X[i] + 84, 1438, l, 68, { w: 800, f: K.ROUGE }))).join('')}</g>`;
    s += [0, 1, 2].map(i => K.g(CXR + 122 + i * 38, 74, coquille(K, i < K.dur))).join('');
    return s + K.pied({ z: 18, w: 600 }); },
  etapes: ['Otto : 9,5 + 3,75 = 13,25.', 'Zoé : 13,25 + 4,1 = 17,35, sous le fond ! Donc 13,25 − 4,1 = 9,15.', 'Igor : 9,15 − 5,85 = 3,3 ou 9,15 + 5,85 = 15 ; il est plus bas qu’Otto, donc 15.', 'Ulysse : 15 − 8,6 = 6,4.', 'On range : 6,4 puis 9,15 puis 9,5 puis 13,25 puis 15, car 9,5 = 9,50. Ulysse, Zoé, Nina, Otto, Igor : E, P, A, V, E.'] };
const coquille = (K, p) => K.p('M0 13L-15 -2A15 14 0 0 1 15 -2Z', p ? (K.nb ? '#111' : '#ff6f59') : '#fff', K.o(2.8)) + K.p('M0 12V-14M-1 12L-9 -9M1 12L9 -9', 'none', K.o(1.8, '', p && K.nb ? '#fff' : K.encre));
/** Les cinq têtes du tableau, avec leurs petites oreilles d'otarie : un nœud, un masque, rien du tout, des taches, un bonnet de bain (un tuba à côté du nom se lisait « J »). (0, 0) : le milieu ; 60 de large. */
function tete(K, { F, Fr, D, S }, i) { const nb = K.nb, o = K.o, C = ['#a9bccd', '#7f93aa', '#e8dcc6', '#8a7a86', '#c3cfda'][i], G = ['#ffffff', '#d0d0d0', '#ffffff', '#c4c4c4', '#eeeeee'][i];
  let s = F('M-22 -9C-28 -13 -33 -8 -31 2C-28 4 -25 0 -23 -3ZM22 -9C28 -13 33 -8 31 2C28 4 25 0 23 -3Z', C, G, 2.6) + F('M-26 6C-28 -16 -14 -25 0 -25C14 -25 28 -16 26 6C24 20 12 24 0 24C-12 24 -24 20 -26 6Z', C, G, 3) + S(i === 3 ? K.ro(-15, -14, 3, '#5c4e5a', RIEN) + K.ro(-5, -19, 2.4, '#5c4e5a', RIEN) + K.ro(12, -17, 3, '#5c4e5a', RIEN) : '');
  s += [-10, 10].map(x => K.ro(x, -4, 4.4, K.encre, RIEN) + K.ro(x + 1.4, -5.6, 1.5, '#fff', RIEN)).join('') + F('M-10 8a7 6 0 0 1 10 -3a7 6 0 0 1 10 3a7 6 0 0 1 -10 4a7 6 0 0 1 -10 -4Z', '#fffaf0', '#ffffff', 2.2) + K.ov(0, 4, 4, 2.8, K.encre, RIEN) + D('M-10 10L-24 7M-10 12L-23 14M10 10L24 7M10 12L23 14', 1.6, K.encre);
  if (i === 0) s += F('M-20 -27C-10 -38 -2 -34 0 -28C2 -34 10 -38 20 -27C12 -18 4 -22 0 -26C-4 -22 -12 -18 -20 -27Z', '#ff6f59', '#ffffff', 2.4);
  if (i === 1) s += K.p('M-22 -12H22V4H4L0 0L-4 4H-22Z', 'none', o(3.4, '', nb ? '#111' : '#ff6f59'));
  if (i === 4) s += F('M-25 -9C-24 -34 24 -34 25 -9Q0 -17 -25 -9Z', '#ff6f59', '#bbbbbb', 3) + D('M-15 -21Q0 -27 15 -21', 2.4, '#fffaf0', '#ffffff');
  return s; }
/** L'otarie du haut, petites oreilles, joues gonflées, lunettes de plongée : elle est accoudée à la surface. (0, 0) : la ligne d'eau. */
function otarie(K, { F, Fr, Fv, D, S, O }) { const nb = K.nb, o = K.o, C = '#a9bccd';
  let s = F('M-55 -112C-68 -120 -80 -108 -74 -88C-68 -84 -62 -92 -59 -98ZM55 -112C68 -120 80 -108 74 -88C68 -84 62 -92 59 -98Z', '#8fa3b8', '#dddddd', 3.6) + F('M-66 4C-74 -60 -64 -148 0 -148C64 -148 74 -60 66 4Z', C, '#eeeeee', 4) + S(K.p('M-34 4C-44 -30 -30 -62 0 -62C30 -62 44 -30 34 4Z', '#dbe6ee', RIEN) + K.ro(-34, -122, 5, '#7f93aa', RIEN) + K.ro(-18, -134, 4, '#7f93aa', RIEN) + K.ro(26, -130, 5, '#7f93aa', RIEN));
  // Les joues, énormes : elle a pris tout l'air de la page.
  s += Fr(-34, -66, 26, C, '#ffffff') + Fr(34, -66, 26, C, '#ffffff') + S(K.ro(-40, -66, 9, '#ff9d8c', `${RIEN} opacity=".7"`) + K.ro(40, -66, 9, '#ff9d8c', `${RIEN} opacity=".7"`)) + Fv(0, -78, 15, 11, '#0f2747', '#555555', 3) + D('M-6 -54q6 -5 12 0', 4, K.encre) + D('M-40 -76L-74 -86M-42 -66L-76 -66M40 -76L74 -86M42 -66L76 -66', 2.4, K.encre);
  s += K.p('M-46 -122H46Q54 -122 53 -112L50 -98Q48 -90 38 -90H12L0 -98L-12 -90H-38Q-48 -90 -50 -98L-53 -112Q-54 -122 -46 -122Z', nb ? '#fff' : '#c9f1f3', o(5, '', nb ? '#111' : '#e2503b')) + [-24, 24].map(x => K.ro(x, -106, 8, K.encre, RIEN) + K.ro(x + 3, -109, 2.6, '#fff', RIEN)).join('');
  s += F('M-62 4C-92 -6 -108 -2 -112 6Z', '#8fa3b8', '#dddddd') + F('M62 4C92 -6 108 -2 112 6Z', '#8fa3b8', '#dddddd');
  return s + K.p('M-120 6q20 -12 40 0t40 0t40 0t40 0t40 0t40 0', 'none', o(5, '', nb ? '#111' : '#ffffff')); }

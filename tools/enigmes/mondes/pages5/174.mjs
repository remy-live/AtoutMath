// LE REFUGE — la température d'une journée d'hiver en fonction de l'heure ; une balise à lettre toutes les deux heures, posée SUR son point de la courbe (des drapeaux plantés au-dessus se trouvaient à la hauteur d'une autre température : on les lisait de travers). On cherche les antécédents de 0 et de −4, le maximum et le minimum, et l'on écrit les lettres dans l'ordre des heures.
// Le piège du chapitre : oublier des antécédents. Il fait 0 °C deux fois, −4 °C trois fois ; le nombre de cases le rappelle. L'autre piège : lire +4 pour −4 (R et L).
// Unicité : la courbe est tracée par morceaux qui ne dépassent jamais leurs points ; verifier() cherche TOUS les antécédents sur ce tracé et exige que chacun soit à une balise, ni plus ni moins de réponses que de cases. Aucune question sur ±2, dont un antécédent tombe entre deux balises.
import { RIEN, antecedents, boules, crayon, lisse, repere } from '../outils-5-18.mjs';
const JOUR = [[0, -2, ''], [2, -4, 'A'], [4, -6, 'S'], [6, -8, 'E'], [8, -4, 'I'], [10, 0, 'M'], [12, 4, 'R'], [14, 6, 'T'], [16, 4, 'L'], [18, 2, 'U'], [20, 0, 'I'], [22, -2, 'G'], [24, -4, 'N']], QUESTIONS = [['0 °C', 0, 2], ['le moment<br>le plus<br>chaud', 'max', 1], ['−4 °C', -4, 3], ['le moment<br>le plus<br>froid', 'min', 1]];
const F = lisse(JOUR, (x, y) => [x, y]).f, heures = (v) => { if (typeof v === 'number') return antecedents(F, v, 0, 24).map(a => { if (a.length > 1) throw new Error('un palier'); return a[0]; }); const T = Array.from({ length: 481 }, (_, i) => F(i / 20)), m = Math[v](...T); return T.flatMap((t, i) => Math.abs(t - m) < 1e-9 ? [i / 20] : []); };
const reponse = ([, v, n]) => { const H = heures(v); if (H.length !== n) throw new Error(`${H.length} réponses pour ${n} cases`); return H.map(h => { const d = JOUR.find(j => Math.abs(j[0] - h) < 1e-6); if (!d?.[2]) throw new Error('pas de balise à ' + h + ' h'); return d; }); };
export default { nom: 'Le refuge', reponse: 'MITAINE', dur: 2, maths: ['antécédents, maximum et minimum sur un graphique'], mecanisme: 'des balises sur la courbe', monde: 'un refuge de haute montagne, un bouquetin gardien et un thermomètre géant', source: '5e, chapitre 18',
  police: 'overpass', polices: ['bowlby-one', 'barlow-condensed'], C: { encre: '#13294b', ciel: '#2f72d6', glace: '#dcefff', neige: '#ffffff', orange: '#ff7a35', bois: '#c98a52', poil: '#a8744a', soleil: '#ffd257', corr: '#c8104f' },
  NB: { ciel: '#ffffff', glace: '#ffffff', orange: '#cfcfcf', bois: '#ffffff', poil: '#e2e2e2', soleil: '#ffffff' },
  consigne: 'Voici la température en fonction de l’heure. Trouve tous les points de chaque étiquette, et écris leurs lettres dans l’ordre des heures.', pouce: 'Suis la ligne du 0 jusqu’au bout. Combien de fois la courbe la coupe-t-elle ?',
  verifier: () => QUESTIONS.map(q => reponse(q).map(d => d[2]).join('')).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, P = crayon(K, 4), B = 'bowlby-one', o = K.o, n1 = K.n1;
    // Le grand ciel froid, le soleil bas, les sommets.
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#1f5bc4'], [.16, '#5fa3ee'], [.29, '#ffd9b0'], [.34, '#ffeccf']]));
    s += P.C(K.ro(610, 420, 190, K.degrade('sol', [[0, '#fff3c9', .95], [1, '#ffd257', 0]], 'rond'), RIEN));
    const pic = (d, f, n) => P.A(d, f, '#ffffff') + P.A(n, '#ffffff', '#ffffff');
    s += pic('M-40 520L90 330L190 430L330 250L520 470L640 380L760 480L1090 250V640H-40Z', '#8fb6ea', 'M330 250L372 299L350 292L334 316L314 288L284 310ZM90 330L118 359L98 356L84 372L70 360Z') + pic('M-40 640L210 420L400 560L560 440L800 600L1090 400V760H-40Z', '#4f86d6', 'M560 440L604 468L578 466L560 490L538 470L516 474ZM210 420L252 451L222 450L204 470L190 452L160 464Z');
    s += P.A('M-40 640Q300 560 620 610T1090 560V1640H-40Z', '#eaf5ff', '#ffffff') + P.O('M-40 1180Q240 1130 560 1170T1090 1150V1640H-40Z', '#cfe5fb') + P.O('M-40 1400Q300 1350 620 1392T1090 1370V1640H-40Z', '#b5d5f7');
    // Le refuge, derrière, sous sa neige.
    s += K.g(676, 420, P.Fq(-68, -92, 136, 100, c('bois')) + P.C(K.p('M-68 -66H68M-68 -40H68M-68 -14H68', 'none', o(3, '', '#8e5a30'))) + P.Fq(-20, -52, 40, 62, '#8e3f22', 3, '#bbbbbb') + P.Fq(-56, -62, 26, 26, c('soleil'), 2) + P.Fq(30, -62, 26, 26, c('soleil'), 2) + P.Fq(28, -176, 22, 50, '#8a93a8', 0, '#dddddd') + P.F('M-94 -84L0 -160L94 -84L80 -70L0 -134L-80 -70Z', '#ffffff') + P.C(K.p('M44 -190q-14 -14 0 -28t0 -28', 'none', o(9, 'opacity=".75"', '#ffffff'))));
    // Le titre, le numéro sur un panneau de sentier.
    s += K.t(70, 112, 'Le refuge', 92, { F: B, a: 'start', f: nb ? '#fff' : '#ffffff', q: `stroke="${E}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` });
    s += K.p('M944 60V300', 'none', o(18)) + K.p('M944 60V300', 'none', o(10, '', nb ? '#fff' : c('bois'))) + P.F('M868 72H962L992 104L962 136H868Z', c('soleil'), '#ffffff', 4.6) + K.t(918, 107, K.n, 52, { w: 800 });
    s += K.suite(3, i => { const x = 728 + i * 48, y = 104; return P.F(`M${x - 22} ${y + 20}L${x} ${y - 24}L${x + 22} ${y + 20}Z`, i < K.dur ? c('orange') : '#ffffff', i < K.dur ? '#777777' : '#ffffff', 3.6) + P.F(`M${x - 9} ${y - 6}L${x} ${y - 24}L${x + 9} ${y - 6}L${x + 3} ${y - 11}L${x} ${y - 4}L${x - 4} ${y - 11}Z`, '#ffffff', '#ffffff', 3); }).join('');
    // La consigne, sur une grande plaque de neige.
    s += P.Fq(56, 168, 526, 264, '#ffffff', 20, '#ffffff', 4.6) + K.consigne(76, 168, 494, 264, { z: 42, w: 600, lh: 1, v: 'center' });
    // Le gardien, accoudé au relevé du jour.
    s += K.g(836, 450, bouquetin(K, P));
    // Le relevé : un repère, l'axe vertical est un thermomètre.
    const X0 = 224, Y0 = 1026, G = repere(K, { x: X0, y: Y0, cx: 59.4, cy: 58, X: [0, 24, 2, 1], Y: [-10, 8, 2, 1], z: 36, F: 'overpass', w: 600, zeroX: true, nomX: 'heure (h)', posX: [964, 1100, 'end'], q: nb ? '#c0c0c0' : '#bcd4ee', fl: 26 }), py = (v) => G.p(0, v)[1];
    s += K.avec(K.fx.ombre(4, 8, 8, .28, '#13294b'), P.Fq(56, 438, 938, 690, '#ffffff', 18, '#ffffff', 5)) + K.g(836, 446, sabots(K, P));
    s += K.t(250, 468, 'température (°C)', 38, { a: 'start', w: 600 }) + G.svg + K.p(`M${X0} ${py(0)}H${G.X1}`, 'none', o(4.4, '', nb ? '#555' : c('ciel')));
    // Le thermomètre géant.
    // Pas de graduation, et le liquide tout au fond, sous la dernière ligne : un premier dessin marquait −2,7 °C, et cela se lisait.
    s += P.Fq(68, 486, 72, 630, c('bois'), 16, '#ffffff', 4.6) + P.C(K.p('M78 520V700M131 640V900M80 900V1040', 'none', o(3, 'opacity=".5"', '#8e5a30'))) + K.ro(104, 504, 4.6, nb ? '#fff' : '#eef7ff', o(2.6));
    const tube = 'M90 1052V536a14 14 0 0 1 28 0V1052a30 30 0 1 1 -28 0Z'; s += K.p(tube, nb ? '#fff' : '#eef7ff', o(4.4)) + K.p('M104 1080V1054', 'none', o(13, '', nb ? '#cfcfcf' : c('orange'))) + K.ro(104, 1078, 23, nb ? '#cfcfcf' : c('orange'), RIEN) + [95, 113].map(a => K.ro(a, 1073, 5.2, '#fff', o(2.6)) + K.ro(a, 1074, 2.2, E, RIEN)).join('') + K.p('M92 1089q4 -5 8 0t8 0t8 0', 'none', o(3.4));
    // La courbe et ses balises, chacune centrée sur son point.
    const d = lisse(JOUR, G.p).d; s += K.p(d, 'none', o(13)) + K.p(d, 'none', o(6, '', nb ? '#fff' : c('orange')));
    const bon = QUESTIONS.flatMap(reponse); s += JOUR.map((j) => { const [x, y] = G.p(j[0], j[1]); return !j[2] ? K.ro(x, y, 9, '#fff', o(4.2)) : K.ro(x, y, 25, nb ? '#fff' : c('soleil'), o(4.2)) + K.t(x, y + 2, j[2], 39, { w: 800 }) + (bon.includes(j) ? K.corr(K.ro(x, y, 32, 'none', o(7, '', K.ROUGE))) : ''); }).join('');
    // Les quatre questions, au-dessus de leurs cases.
    const k = 100; let x = 66; const L = [], TETE = [];
    for (const [t, , n] of QUESTIONS) { const W = n > 1 ? n * k + (n - 1) * 10 + 28 : 154, m = (W - n * k - (n - 1) * 10) / 2; TETE.push([t, x, W]); for (let i = 0; i < n; i++) L.push(x + m + i * (k + 10)); x += W + 8; }
    s += TETE.map(([t, X, w], i) => P.Fq(X, 1152, w, 268, c('bois'), 14, '#ffffff', 4.6) + P.Fq(X + 6, 1160, w - 12, 122, '#fff6e6', 8, '#ffffff', 3.4) + K.txt(X + 6, 1160, w - 12, 122, t, /plus/.test(t) ? { F: 'barlow-condensed', z: 36, w: 600, a: 'center', v: 'center', lh: 1.04, ls: -.3 } : { z: 54, w: 700, a: 'center', v: 'center' })).join('');
    s += `<g class="cases">${L.map((X, i) => K.r(X, 1302, k, k, '#fff', 8, o(4.4)) + K.corr(K.t(X + k / 2, 1352, K.P.reponse[i], 76, { F: B, f: K.ROUGE }))).join('')}</g>`;
    // La trace de ski, en bas.
    s += K.p('M-40 1474Q240 1430 520 1462T1090 1440M-40 1490Q240 1446 520 1478T1090 1456', 'none', o(4, '', nb ? '#aaa' : '#7fb0e6'));
    s += P.A('M-40 1500H1090V1640H-40Z', '#13294b', '#ffffff');
    return s + K.pied({ z: 21, w: 600, f: nb ? '#111' : '#ffffff' }); },
  etapes: ['0 °C : je suis la ligne du 0. La courbe la coupe à 10 h et à 20 h : M, I. Le plus chaud : le sommet, 6 °C à 14 h, T.', '−4 °C : trois fois ! À 2 h, à 8 h, et encore à 24 h : A, I, N. Le plus froid : −8 °C à 6 h, E.', 'S’arrêter au premier point trouvé, c’est l’oubli classique. Et par −8 °C, on ne perd surtout pas sa MITAINE.'] };
/** Le bouquetin gardien, en buste ; ses sabots posés sur (0, 0), haut de 330. */
function bouquetin(K, P) { const nb = K.nb, o = K.o, E = K.encre, B = '#a8744a', BG = '#e6e6e6', C = '#6b4a3a', CG = '#bdbdbd', L = (d, e = 4) => K.p(d, 'none', o(e)); let s = '';
  // Les cornes, immenses, et leurs anneaux.
  for (const g of [-1, 1]) { s += P.F(`M${g * 16} -206C${g * 28} -290 ${g * 74} -330 ${g * 122} -300C${g * 152} -278 ${g * 148} -236 ${g * 128} -214C${g * 134} -250 ${g * 118} -276 ${g * 96} -272C${g * 66} -268 ${g * 54} -230 ${g * 48} -196Z`, C, CG, 4.4); s += [[30, -240, 56, -228], [42, -270, 66, -252], [62, -294, 80, -268], [90, -306, 98, -274], [119, -300, 112, -270], [140, -276, 124, -256]].map(([a, b, x, y]) => L(`M${g * a} ${b}L${g * x} ${y}`, 3.6)).join(''); }
  s += P.F('M-92 0C-96 -90 -60 -124 0 -124C60 -124 96 -90 92 0Z', B, BG, 4.4);
  // L'écharpe.
  s += P.F('M-62 -124Q0 -84 62 -124L70 -92Q0 -50 -70 -92Z', '#ff7a35', '#ffffff', 4) + P.F('M26 -78L62 -86L74 -8L38 -4Z', '#ff7a35', '#ffffff', 4) + (nb ? '' : K.p('M-34 -104l-4 28M0 -98v30M34 -104l4 28M33 -56l38 -7M36 -32l38 -7', 'none', o(7, '', '#ffd257')));
  // La tête.
  s += [-1, 1].map(g => P.F(`M${g * 40} -190C${g * 66} -204 ${g * 96} -194 ${g * 102} -178C${g * 84} -164 ${g * 58} -164 ${g * 42} -170Z`, B, BG)).join('') + P.F('M-14 -106C-18 -84 -8 -64 0 -56C8 -64 18 -84 14 -106Z', '#efdcc0', '#ffffff');
  s += P.F('M-46 -196C-46 -226 46 -226 46 -196C46 -170 36 -150 32 -124C28 -100 -28 -100 -32 -124C-36 -150 -46 -170 -46 -196Z', B, BG, 4.4) + P.F('M-30 -136C-34 -108 34 -108 30 -136C26 -152 -26 -152 -30 -136Z', '#efdcc0', '#ffffff', 3.6);
  s += P.oeil(-21, -180, 13, .3, .5) + P.oeil(21, -180, 13, -.3, .5) + L('M-36 -200Q-22 -208 -10 -200M10 -202Q24 -210 38 -200', 5) + K.ov(-9, -136, 5, 3.6, E, RIEN) + K.ov(9, -136, 5, 3.6, E, RIEN) + L('M-14 -122Q0 -114 14 -122M0 -131V-119', 3.4);
  return s; }
/** Ses sabots, sur le bord du relevé. */
function sabots(K, P) { const B = '#a8744a', BG = '#e6e6e6'; return [-52, 54].map(x => P.F(`M${x - 17} -30H${x + 17}V-4H${x - 17}Z`, B, BG, 4) + P.F(`M${x - 19} -8H${x + 19}L${x + 22} 14H${x + 3}L${x} 2L${x - 3} 14H${x - 22}Z`, '#3b2a24', '#8a8a8a', 4)).join(''); }

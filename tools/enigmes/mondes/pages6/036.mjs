// L'ASCENSEUR DU GRATTE-CIEL — un laveur de vitres part à 2 m du sol et fait six trajets, + ou −, chacun depuis l'arrêt d'avant. Chaque fenêtre porte sa vraie hauteur (et elle est dessinée à cette hauteur) et une lettre.
// Les pièges : 4,3 + 0,75 = 4,78 (3 + 75), 5,05 + 4,45 = 9,05 (la retenue rangée au mauvais endroit), 9,5 − 2,6 = 7,1 (on retire le petit du grand), 6,9 + 1,15 = 7,24 (9 + 15).
// Unicité : verifier() suit les trajets DESSINÉS ; chaque arrêt tombe sur une fenêtre et une seule. Une erreur se voit : la suite ne trouve plus de fenêtre, ou n'écrit aucun mot (dictionnaire).
import { cent, crayon, dit, distincts, doux, enseigne, exige, oval, RIEN, suite } from '../outils-6-04.mjs';
const DEPART = '2', TRAJETS = ['+ 3,5', '− 1,2', '+ 0,75', '+ 4,45', '− 2,6', '+ 1,15'];
// [colonne, hauteur en mètres, lettre]
const FENETRES = [[0, '3,7', 'D'], [0, '5,05', 'L'], [0, '6,9', 'E'], [0, '8,05', 'R'], [0, '9,05', 'C'], [1, '4,3', 'A'], [1, '5,5', 'P'], [1, '7,24', 'S'], [1, '8,4', 'T'], [1, '9,5', 'I'], [2, '4,78', 'U'], [2, '6,05', 'F'], [2, '7,1', 'O']];
const arrets = () => { let h = cent(DEPART); return TRAJETS.map(t => { const [s, n] = t.split(' '); h += (s === '+' ? 1 : -1) * cent(n); const L = FENETRES.filter(f => cent(f[1]) === h); exige(L.length === 1, `${dit(h)} m : ${L.length} fenêtres`); return L[0]; }); };
const X = [522, 702, 882], SOL = 1312, M = 97, yDe = (t) => SOL - cent(t) / 100 * M; // un mètre fait 97 : la façade est à l'échelle
export default { nom: 'L’ascenseur du gratte-ciel', reponse: 'PALIER', dur: 2, maths: ['enchaîner additions et soustractions de décimaux'], mecanisme: 'des trajets + et − de fenêtre en fenêtre', monde: 'une tour de verre turquoise, lavée par un gecko en salopette', source: '6e, chapitre 4',
  police: 'dm-sans', polices: ['bebas-neue'], C: { encre: '#10303a', ciel: '#ffe98a', tour: '#0f6170', vitre: '#d8f5f2', gecko: '#8fd14f', orange: '#ff7a45', beton: '#f6d06a', corr: '#c2185b' }, NB: { ciel: '#ffffff', tour: '#ffffff', vitre: '#ffffff', gecko: '#e2e2e2', orange: '#d0d0d0', beton: '#ffffff' },
  consigne: 'Le gecko part à 2 m du sol. Suis ses six trajets, l’un après l’autre. À chaque arrêt, écris la lettre de la fenêtre.', pouce: 'Chaque trajet repart de l’arrêt précédent. Note la hauteur à côté du bouton.',
  verifier: () => { distincts(FENETRES.map(f => cent(f[1])), 'fenêtres'); for (const [c, h] of FENETRES) exige(FENETRES.every(([d, k]) => d !== c || k === h || Math.abs(cent(k) - cent(h)) >= 95), 'deux fenêtres se chevauchent'); return arrets().map(f => f[2]).join(''); },
  marque: (K, i) => K.t(0, 0, TRAJETS[i], 36, { w: 800, f: K.nb ? '#111' : '#10303a' }),
  feuille(K) { const nb = K.nb, E = K.encre, c = K.c, o = K.o, q = crayon(K, 3.6), { F, Fr, Fv, Fq, A, Aq, D, S, O } = q, B = 'bebas-neue', BUT = arrets();
    // ── Le ciel citron, le soleil, la ville en papier découpé. ──
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#ffe47a'], [.7, '#fff3c4'], [1, '#fff3c4']])) + S(K.ro(250, 470, 210, '#fff6d2', RIEN) + K.ro(250, 470, 150, '#ffd24f', RIEN));
    s += S(K.p('M-40 1320V760H60V700H150V820H210V640H250V600H262V640H330V880H390V560H430V1320Z', '#f6c25e', `${RIEN} opacity=".75"`) + K.p('M-40 1320V980H40V930H120V1040H200V880H300V1010H400V1320ZM980 1320V840H1090V1320Z', '#ee9f4e', `${RIEN} opacity=".7"`) + suite(30, i => { const r = K.alea(i + 9); return K.r(-20 + Math.floor(r(0, 13)) * 30, 900 + Math.floor(r(0, 12)) * 34, 12, 18, '#ffe47a', 0, `${RIEN} opacity=".7"`); }).join(''));
    // ── Le titre, d'une seule ligne, et la consigne. ──
    s += enseigne(K, 66, 104, 'L’ascenseur du gratte-ciel', 100, { F: B, a: 'start', f: '#0f6170' }) + S(K.p('M66 156H300', 'none', o(9, '', '#ff7a45')));
    s += K.consigne(66, 172, 918, 156, { z: 42, w: 700, lh: 1.17, v: 'top' });
    // ── La tour : ses montants, ses dalles à chaque mètre, sa toiture. ──
    const T = 336, G = 428, L = 552; s += A(`M${G + 40} ${T}V${T - 12}H${G + 150}V${T}M${G + 392} ${T}V${T - 16}H${G + 500}V${T}`, '#0a4a57', '#dddddd') + Fq(G, T, L, SOL - T, '#0f6170', 0, '#ffffff', 4.4);
    s += suite(9, i => D(`M${G + 4} ${SOL - (i + 1) * M}H${G + L - 4}`, 2.6, '#2c8593', '#c4c4c4')).join('') + [1, 2].map(i => D(`M${G + 4 + i * 181} ${T + 4}V${SOL - 4}`, 2.6, '#2c8593', '#c4c4c4')).join('');
    // La règle des hauteurs, le long du mur.
    s += K.p(`M${G - 16} ${SOL}V${T + 8}`, 'none', o(4.4)) + suite(11, i => K.p(`M${G - 16} ${SOL - i * M}h${-18}`, 'none', o(4.4)) + (i ? K.t(G - 42, SOL - i * M, i === 10 ? '10 m' : i, 38, { a: 'end', w: 700 }) : '')).join('') + suite(10, i => K.p(`M${G - 16} ${K.n1(SOL - (i + .5) * M)}h${-9}`, 'none', o(3))).join('');
    // Le trajet corrigé, sous les vitres.
    const P = [[X[1], yDe(DEPART)], ...BUT.map(f => [X[f[0]], yDe(f[1])])];
    s += K.corr(K.p('M' + P.map(p => p.map(K.n1).join(' ')).join('L'), 'none', o(12, '', nb ? '#777' : '#ff8fc0')));
    // Les fenêtres, chacune à sa hauteur.
    s += FENETRES.map(([col, h, l], i) => { const x = X[col], y = yDe(h), w = 166, H = 84, k = BUT.findIndex(f => f[1] === h); return K.r(x - w / 2, y - H / 2, w, H, nb ? '#fff' : '#f2fffc', 8, o(4)) + S(K.p(`M${x - w / 2 + 6} ${y + H / 2 - 6}V${y + 4}L${x - w / 2 + 52} ${y - H / 2 + 6}H${x - w / 2 + 88}L${x - w / 2 + 14} ${y + H / 2 - 6}Z`, '#c9f0ec', RIEN)) + K.t(x - 32, y + 2, h, 40, { w: 800 }) + K.ro(x + 49, y, 28, nb ? '#111' : '#10303a', RIEN) + K.t(x + 49, y + 2, l, 42, { w: 800, f: '#ffffff' }) + (k >= 0 ? K.corr(K.r(x - w / 2 - 2, y - H / 2 - 2, w + 4, H + 4, 'none', 10, o(8, '', K.ROUGE))) : ''); }).join('');
    // ── En bas de la tour : la nacelle de départ, l'entrée, les plantes. ──
    { const x = X[1], y = yDe(DEPART); s += Fq(x - 86, y - 42, 172, 84, '#ff7a45', 10, '#ffffff', 4.4) + K.t(x, y - 17, 'départ', 38, { w: 800, f: nb ? '#111' : '#10303a' }) + K.t(x, y + 20, '2 m', 40, { w: 800, f: nb ? '#111' : '#10303a' }); }
    s += Fq(X[0] - 74, SOL - 146, 148, 146, '#d8f5f2', 6) + K.p(`M${X[0]} ${SOL - 146}V${SOL}`, 'none', o(3.6)) + K.r(X[0] - 14, SOL - 80, 7, 26, E, 3, RIEN) + K.r(X[0] + 7, SOL - 80, 7, 26, E, 3, RIEN) + Fq(X[2] - 62, SOL - 162, 124, 96, '#ffe47a', 10) + K.t(X[2], SOL - 112, K.n, 80, { F: B });
    s += K.points(X[2] - 40, SOL - 32, { pas: 40, signe: (x, y, p) => K.p(`M${x - 11} ${y + 9}V${y - 3}H${x - 17}L${x} ${y - 20}L${x + 17} ${y - 3}H${x + 11}V${y + 9}Z`, p ? (nb ? '#111' : '#ff7a45') : '#fff', o(3)) });
    // ── Le tableau de commande : six boutons, et la place de noter chaque hauteur. ──
    s += Fq(56, 372, 284, 580, '#10303a', 22, '#ffffff', 4.4) + S(K.r(66, 382, 264, 560, '#1c4753', 16, RIEN));
    s += K.t(290, 410, 'hauteur (m)', 36, { w: 800, a: 'end', f: nb ? '#111' : '#ffffff' }) + K.p('M311 396V420M302 412L311 422L320 412', 'none', o(4.4, '', nb ? '#111' : '#ffffff'));
    s += TRAJETS.map((t, i) => { const y = 474 + i * 84; return Fq(76, y - 36, 146, 72, '#ffe47a', 14) + K.t(149, y + 2, t, 42, { w: 800 }) + K.r(231, y - 36, 90, 72, '#ffffff', 8, o(3.4)) + K.corr(K.t(276, y + 2, BUT[i][1], 38, { w: 800, f: K.ROUGE })); }).join('');
    // ── Le laveur de vitres, sur le trottoir. ──
    s += A(`M-40 ${SOL}H1090V1620H-40Z`, '#f6d06a', '#ffffff') + S(K.r(-40, SOL, 1130, 12, '#fff0b4', 0, RIEN));
    s += K.g(196, SOL, gecko(K, q), .97);
    return s + K.cases(1382, { cote: 102, jeu: 52, x: 524, marque: 28, dessin: (x, y, k) => K.r(x, y, k, k, '#fff', 10, o(4.6)) }) + S(K.r(-40, 1500, 1130, 120, '#0f6170', 0, RIEN)) + K.pied({ z: 20, f: nb ? '#111' : '#ffffff', w: 500 }); },
  etapes: ['2 + 3,5 = 5,5 (P). 5,5 − 1,2 = 4,3 (A). 4,3 + 0,75 = 5,05 (L).', '5,05 + 4,45 = 9,5 (I). 9,5 − 2,6 = 6,9 (E). 6,9 + 1,15 = 8,05 (R).', 'Qui trouve 4,78 a ajouté 3 et 75 ; mais 4,3, c’est 4,30. Qui trouve 7,1 a retiré 5 de 6, au lieu de 6 de 15.'] };
/** Le gecko debout, casquette à l'envers, raclette et seau de mousse. (0, 0) : entre ses pieds ; haut de 370. */
function gecko(K, { F, Fr, Fv, D, S, O, T, oeil }) { const nb = K.nb, o = K.o, V = '#8fd14f', V2 = '#d6f0a6';
  const doigts = (x, y, a) => K.g(x, y, [-50, -17, 17, 50].map(t => { const X = 20 * Math.sin(t * Math.PI / 180), Y = -20 * Math.cos(t * Math.PI / 180); return D(`M0 0L${K.n1(X)} ${K.n1(Y)}`, 13, K.encre) + D(`M0 0L${K.n1(X)} ${K.n1(Y)}`, 6, V, '#e2e2e2') + Fr(X, Y, 8, V, '#ffffff', 3); }).join(''), 1, a);
  let s = T('M36 -60C110 -30 130 -90 96 -120C70 -140 60 -104 84 -100', 22, V, '#e2e2e2', 4);
  s += T('M-26 -70V-18M26 -70V-18', 30, V, '#e2e2e2', 4) + F('M-26 -22C-58 -22 -66 0 -58 2H-10V-16ZM26 -22C58 -22 66 0 58 2H10V-16Z', '#10303a', '#777777');
  s += T('M46 -178C84 -190 96 -220 98 -250', 22, V, '#e2e2e2', 4) + T('M-46 -178C-82 -166 -96 -144 -98 -118', 22, V, '#e2e2e2', 4);
  s += F('M-54 -170C-62 -110 -56 -50 0 -46C56 -50 62 -110 54 -170C44 -206 -44 -206 -54 -170Z', V, '#e2e2e2', 4) + F('M-46 -150Q0 -136 46 -150C58 -104 54 -48 0 -44C-54 -48 -58 -104 -46 -150Z', '#ff7a45', '#d0d0d0', 4) + D('M-44 -150L-36 -196M44 -150L36 -196', 12, '#ff7a45', '#777') + Fr(-41, -148, 7, '#ffe47a', '#ffffff', 3) + Fr(41, -148, 7, '#ffe47a', '#ffffff', 3) + F(doux([[-24, -122], [24, -122], [22, -88], [-22, -88]], 7), '#ffa27a', '#ffffff', 3.2);
  // La tête large, les yeux aux coins, le sourire d'un bout à l'autre.
  s += F('M-84 -250C-92 -292 -54 -316 0 -316C54 -316 92 -292 84 -250C76 -208 40 -190 0 -190C-40 -190 -76 -208 -84 -250Z', V, '#e2e2e2', 4) + O('M-66 -226C-40 -196 40 -196 66 -226C40 -210 -40 -210 -66 -226Z', V2) + D('M-58 -240Q0 -202 58 -240', 4.6, K.encre) + [-56, 56].map(x => Fr(x, -288, 31, V, '#e2e2e2', 4) + K.ro(x, -290, 22, '#fff', o(3.4)) + K.ov(x + 7, -290, 6, 14, K.encre, RIEN) + K.ro(x + 10, -297, 4, '#fff', RIEN)).join('') + S([[-20, -300], [6, -306], [22, -290]].map(([x, y]) => K.ro(x, y, 6, '#ff7a45', RIEN)).join('')) + K.ro(-9, -252, 2.6, K.encre, RIEN) + K.ro(9, -252, 2.6, K.encre, RIEN);
  // La raclette, bien levée ; le seau plein de mousse.
  s += D('M98 -190V-318', 13, K.encre) + D('M98 -190V-318', 6, '#ffe47a', '#ffffff') + F('M52 -338H144V-318H52Z', '#10303a', '#ffffff', 3.6) + doigts(99, -248, 0);
  s += D('M-128 -100Q-98 -150 -68 -100', 4, K.encre) + F('M-134 -98H-62L-70 -26H-126Z', '#d8f5f2', '#ffffff', 4) + F('M-140 -96a16 16 0 0 1 20 -18a18 18 0 0 1 30 -4a16 16 0 0 1 26 8a12 12 0 0 1 6 16Z', '#ffffff', '#ffffff', 3.4) + doigts(-98, -132, 180);
  return s; }

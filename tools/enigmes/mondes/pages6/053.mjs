// CARS, BARQUES ET ŒUFS — cinq petites histoires, cinq divisions qui ne tombent pas juste. Le quotient ne suffit pas : c'est la question qui dit s'il faut arrondir au-dessus (tout le monde doit monter) ou au-dessous (une boîte pleine, un tour payé).
// Le piège : toujours prendre le quotient, ou toujours en ajouter un. Les deux nombres de chaque histoire flottent sur le lac ; dix barques, dix lettres.
// Unicité : verifier() refait chaque division et l'arrondi que la question demande. Les 31 autres suites (un arrondi pris à l'envers, ou plusieurs) ne donnent aucun mot du dictionnaire.
import { RIEN, casesA, crayon, euclide, seul, suite, yeux } from '../outils-6-06.mjs';
// Une histoire : ce qu'on partage, par combien, faut-il emmener aussi le reste ?, le dessin, le texte.
const HISTOIRES = [
  [30, 4, true, 'backpack', '30 élèves, 4 par barque. Combien de barques pour les emmener tous ?'],
  [32, 6, false, 'egg', '32 œufs, 6 par boîte. Combien de boîtes seront pleines ?'],
  [50, 8, false, 'admission-tickets', 'Un tour du lac coûte 8 €. Combien de tours peut-on payer avec 50 € ?'],
  [130, 50, true, 'oncoming-bus', 'Des cars de 50 places ramènent 130 élèves. Combien de cars faut-il ?'],
  [65, 7, true, 'ring-buoy', '65 bouées, 7 par coffre. Combien de coffres faut-il pour toutes les ranger ?']];
const BARQUES = [[2, 'A'], [7, 'N'], [10, 'T'], [5, 'I'], [4, 'R'], [8, 'G'], [6, 'L'], [11, 'O'], [9, 'U'], [3, 'E']];
const combien = ([a, b, tous]) => { const { q, r } = euclide(a, b); if (!r) throw new Error('tombe juste'); const autre = tous ? q : q + 1; seul(BARQUES, x => x[0] === autre, `l'erreur ${autre}`); return tous ? q + 1 : q; };
const barque = (h) => seul(BARQUES, x => x[0] === combien(h), 'barque');
export default { nom: 'Cars, barques et œufs', reponse: 'GILET', dur: 1, maths: ['donner du sens au quotient et au reste', 'problèmes de division'], mecanisme: 'arrondir au-dessus ou au-dessous', monde: 'un ponton sur un lac vu du ciel, dix barques et un terre-neuve capitaine', source: '6e, chapitre 6',
  police: 'barlow-condensed', polices: ['londrina-solid'], C: { encre: '#12303d', eau: '#43bcc6', eau2: '#8edfdc', sable: '#ffe3a3', bois: '#f0c283', bois2: '#d39a55', rouge: '#ec5a43', jaune: '#ffd252', creme: '#fffdf2', chien: '#4b352f', corr: '#a01585' },
  NB: { eau: '#ffffff', eau2: '#dddddd', sable: '#ffffff', bois: '#ffffff', bois2: '#dddddd', rouge: '#e2e2e2', jaune: '#ffffff', creme: '#ffffff', chien: '#aaaaaa' },
  consigne: 'Divise, puis relis la question. Cherche ton nombre parmi toutes les barques, et écris sa lettre.',
  pouce: 'Et le reste ? Faut-il s’en occuper quand même, ou bien l’oublier ?',
  verifier: () => HISTOIRES.map(h => barque(h)[1]).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, LO = 'londrina-solid', { F, Fr, Fv, Fq, C, D } = crayon(K, 4), n1 = K.n1;
    // ── Le lac vu du ciel, ses rides ; la plage en haut. ──
    let s = K.fond(nb ? '#fff' : K.degrade('eau', [[0, '#55c9cf'], [1, '#2a9fb4']]));
    s += suite(26, i => { const q = K.alea(i + 11), x = q(20, 1010), y = q(440, 1480), w = q(24, 60); return K.p(`M${n1(x - w)} ${n1(y)}q${n1(w / 2)} -10 ${n1(w)} 0t${n1(w)} 0`, 'none', K.o(4, '', nb ? '#ddd' : '#9fe6e2')); }).join('');
    s += F('M-40 -40H1090V420C980 452 880 424 760 436S520 440 420 428S180 452 -40 424Z', '#fff7dd', '#ffffff', 0.1) + F('M-40 -40H1090V404C980 434 880 406 760 418S520 424 420 410S180 434 -40 406Z', c('sable'), '#ffffff') + C([[40, 60], [330, 60], [24, 250], [340, 300], [1000, 60], [1010, 330]].map(([x, y]) => K.ro(x, y, 5, '#e3bd70', RIEN) + K.ro(x + 14, y + 8, 3, '#e3bd70', RIEN)).join(''));
    s += K.g(196, 414, chien(K), 1.04);
    s += K.t(376, 102, 'Cars, barques', 104, { F: LO, a: 'start', f: nb ? '#111' : c('rouge'), halo: nb ? '#fff' : '#fffdf2', he: 14 }) + K.t(376, 194, 'et œufs', 104, { F: LO, a: 'start', f: nb ? '#111' : c('rouge'), halo: nb ? '#fff' : '#fffdf2', he: 14 });
    s += bouee(K, 762, 198, 48) + K.t(762, 202, K.n, 44, { F: LO }) + K.points(846, 198, { pas: 52, signe: (x, y, p) => K.p(`M${x - 22} ${y - 2}H${x + 22}Q${x + 16} ${y + 18} ${x} ${y + 18}T${x - 22} ${y - 2}Z`, p ? (nb ? '#444' : c('rouge')) : '#ffffff', K.o(4)) });
    s += K.consigne(376, 250, 610, 160, { z: 43, w: 600, lh: 1.14, v: 'center' });
    // ── Le ponton : cinq grandes planches, une histoire par planche. ──
    const Y = (i) => 462 + i * 168, W = 566;
    s += C(K.r(76, 470, W, 850, '#1b7f96', 6, 'stroke="none" opacity=".5"')) + [[52, 440], [52, 1290], [612, 440], [612, 1290]].map(([x, y]) => K.ro(x + 14, y + 14, 24, nb ? '#ccc' : '#a8723a', K.o(4)) + K.ro(x + 14, y + 14, 12, 'none', K.o(2.4))).join('');
    HISTOIRES.forEach(([, , , ic, t], i) => { const y = Y(i); s += Fq(66, y, W, 162, i % 2 ? '#ecba78' : c('bois'), 5) + C(D(`M84 ${y + 12}H170M96 ${y + 22}H150M80 ${y + 150}H176M540 ${y + 11}H606`, 3, '#d8a15c')) + [82, 616].map(x => K.ro(x, y + 24, 3.6, E, RIEN) + K.ro(x, y + 138, 3.6, E, RIEN)).join('');
      s += Fr(130, y + 81, 46, c('creme'), '#ffffff', 3.6) + dessin(K, ic, 130, y + 81, 66, 2.6) + K.txt(190, y + 4, 428, 154, t, { z: 43, w: 600, lh: 1.12, v: 'center' }); });
    // ── Les dix barques dérivent en quinconce, sans corde : amarrées deux par deux à côté d'une planche, elles semblaient être les deux réponses possibles de CETTE question. ──
    const P = suite(10, i => [658 + (i % 2) * 166, 506 + i * 80]), PENTE = [-6, 5, 4, -5, -4, 6, 5, -6, -5, 4];
    BARQUES.forEach(([n, l], i) => { const [x, y] = P[i], ok = HISTOIRES.some(h => barque(h)[0] === n); s += K.g(x + 4, y, coque(K, i % 3) + K.t(46, 1, n, 50, { w: 800 }) + K.ro(114, 0, 31, '#ffffff', K.o(4)) + K.t(114, 1, l, 46, { w: 700 }) + (ok ? K.corr(K.p('M-6 -58H96Q190 -48 178 0Q190 48 96 58H-6Z', 'none', K.o(8, '', K.ROUGE))) : ''), .93, PENTE[i]); });
    // ── Les réponses. ──
    s += F('M-40 1322Q260 1306 525 1320T1090 1314V1700H-40Z', c('sable'), '#ffffff');
    const L = suite(5, i => [117 + i * 172, 1360]);
    s += L.map(([x, y], i) => K.g(x + 64, y - 26, K.ro(0, 0, 32, nb ? '#fff' : '#fffdf2', K.o(3.6)) + dessin(K, HISTOIRES[i][3], 0, 0, 46, 2.4))).join('');
    s += casesA(K, L.map(([x, y]) => [x + 10, y + 10]), { cote: 108, z: 84, dessin: (x, y, k) => Fq(x - 9, y - 1, k + 18, k + 10, c('bois2'), 8) + K.r(x, y, k, k, '#fff', 5, K.o(4)) });
    return s + K.pied({ z: 21, w: 600 }); },
  etapes: ['30 = 4 × 7 + 2. Les 2 derniers élèves veulent monter aussi, donc 8 barques (G).', '32 = 6 × 5 + 2, donc 5 boîtes pleines (I). 50 = 8 × 6 + 2, donc 6 tours et 2 € qui restent en poche (L).', '130 = 50 × 2 + 30 : un troisième car, même s’il n’est pas plein (E). 65 = 7 × 9 + 2, donc 10 coffres (T).', 'Et sur l’eau, on met son GILET.'] };
/** Le petit dessin d'une histoire. Le ticket est fait ici : celui de la collection était trop sombre. */
function dessin(K, nom, x, y, z, e) { if (nom !== 'admission-tickets') return K.ico(nom, x, y, z, { cerne: K.encre, ce: e }); return K.g(x, y, K.p('M-34 -21H34V-8A8 8 0 0 0 34 8V21H-34V8A8 8 0 0 0 -34 -8Z', K.nb ? '#ffffff' : K.c('jaune'), K.o(3.8)) + K.p('M17 -17V17', 'none', K.o(3, 'stroke-dasharray="4 7"')) + K.p('M-25 4H9Q6 14 -8 14T-25 4ZM-9 1V-14L4 0Z', K.nb ? '#dddddd' : K.c('rouge'), K.o(2.8)), z / 66, -10); }
/** Une bouée de sauvetage. */
function bouee(K, x, y, r) { const R = K.nb ? '#ddd' : K.c('rouge'); return K.ro(x, y, r, '#ffffff', K.o(4)) + [45, 135, 225, 315].map(a => { const p = (k, b) => { const t = (a + b) * Math.PI / 180; return `${K.n1(x + k * Math.cos(t))} ${K.n1(y + k * Math.sin(t))}`; }, i = r * .64; return K.p(`M${p(r, -18)}A${r} ${r} 0 0 1 ${p(r, 18)}L${p(i, 18)}A${i} ${i} 0 0 0 ${p(i, -18)}Z`, R, K.o(3)); }).join('') + K.ro(x, y, r * .64, '#ffffff', K.o(4)); }
/** Une barque vue de dessus, longue de 176 ; l'arrière au milieu en (0, 0), l'étrave à droite. */
function coque(K, q) { const nb = K.nb, c = K.c, f = [c('rouge'), c('jaune'), nb ? '#ffffff' : '#7fd08a'][q], o = K.o(4), d = 'M0 -46H88C132 -44 164 -22 172 0C164 22 132 44 88 46H0Q-6 0 0 -46Z';
  return (nb ? '' : `<g transform="translate(6 10)">${K.p(d, '#1b7f96', 'stroke="none" opacity=".45"')}</g>`) + K.p('M34 -44L6 -62M34 44L6 62', 'none', K.o(9)) + K.p('M34 -44L6 -62M34 44L6 62', 'none', K.o(3, '', nb ? '#fff' : '#f0c283')) + K.p(d, f, o) + K.p('M10 -34H86C120 -32 144 -16 152 0C144 16 120 32 86 34H10Q6 0 10 -34Z', nb ? '#ffffff' : '#fff1cf', K.o(3)) + K.p('M78 -34V34', 'none', K.o(3)); }
/** Le capitaine, un terre-neuve en marinière ; son milieu en bas en (0, 0), haut de 350. */
function chien(K) { const nb = K.nb, c = K.c, o = (e = 4) => K.o(e), f = (h, g = '#ffffff') => nb ? g : h, P = c('chien'), P2 = f('#6e4f45', '#dddddd');
  let s = K.p('M-122 6C-126 -80 -100 -124 -56 -130H56C100 -124 126 -80 122 6Z', '#ffffff', o()) + K.dans('torse', '<path d="M-122 6C-126 -80 -100 -124 -56 -130H56C100 -124 126 -80 122 6Z"/>', suite(5, i => K.p(`M-130 ${-104 + i * 25}Q0 ${-92 + i * 25} 130 ${-104 + i * 25}`, 'none', K.o(9, '', f('#1f6fa8', '#777')))).join('')) + K.p('M-122 6C-126 -80 -100 -124 -56 -130H56C100 -124 126 -80 122 6Z', 'none', o());
  // La tête : une grosse boule de poils, deux oreilles tombantes.
  s += K.p('M-92 -196C-116 -204 -104 -164 -90 -152C-98 -134 -76 -126 -66 -128C-56 -104 -30 -104 -20 -108C-8 -98 8 -98 20 -108C30 -104 56 -104 66 -128C76 -126 98 -134 90 -152C104 -164 116 -204 92 -196C96 -262 54 -284 0 -284S-96 -262 -92 -196Z', P, o());
  s += [-1, 1].map(g => K.p(`M${g * 66} -262C${g * 104} -266 ${g * 124} -214 ${g * 112} -170C${g * 104} -150 ${g * 84} -160 ${g * 80} -184C${g * 78} -210 ${g * 74} -232 ${g * 66} -262Z`, f('#33231f', '#888'), o())).join('');
  s += K.p('M-52 -166C-54 -196 -26 -206 0 -202C26 -206 54 -196 52 -166C50 -144 22 -140 0 -150C-22 -140 -50 -144 -52 -166Z', P2, o(3.6)) + K.p('M-14 -148C-16 -118 16 -118 14 -148Z', f('#f58a9b'), o(3.4)) + K.p('M-52 -166C-54 -196 -26 -206 0 -202C26 -206 54 -196 52 -166C50 -144 22 -140 0 -150C-22 -140 -50 -144 -52 -166Z', P2, o(3.6)) + K.p('M-22 -204Q0 -214 22 -204Q16 -182 0 -180Q-16 -182 -22 -204Z', K.encre, RIEN) + K.p('M0 -180V-151', 'none', o(3.4)) + (nb ? '' : K.ov(-6, -202, 6, 3, '#ffffff', 'stroke="none" opacity=".7"'));
  s += yeux(K, 0, -226, 34, 13, -.6, .3) + [-1, 1].map(g => K.ov(g * 34, -248, 13, 6, P2, RIEN)).join('');
  // La casquette, le sifflet, la patte sur la bouée.
  s += K.p('M-74 -272C-104 -312 -66 -336 0 -336S104 -312 74 -272Q0 -292 -74 -272Z', '#ffffff', o()) + K.p('M-74 -272Q0 -292 74 -272L70 -252Q0 -272 -70 -252Z', f('#1f3f5c', '#555'), o()) + K.p('M-60 -254Q0 -276 60 -254Q30 -236 0 -238T-60 -254Z', f('#1f3f5c', '#555'), o(3.4)) + K.p('M0 -324V-294M-12 -304Q-8 -292 0 -292T12 -304M-7 -317H7', 'none', K.o(4.4, '', f('#e8a92c', '#111'))) + K.ro(0, -326, 4, 'none', K.o(3, '', f('#e8a92c', '#111')));
  s += bouee(K, -78, -34, 58) + K.p('M-112 -84Q-128 -60 -118 -46Q-96 -40 -90 -56Q-86 -76 -94 -88Z', P, o()) + K.p('M-116 -58l10 4M-112 -48l8 -4', 'none', o(2.6));
  return s; }

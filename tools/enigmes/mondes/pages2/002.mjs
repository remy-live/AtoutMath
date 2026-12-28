// LES BALLONS EMMÊLÉS — six enfants, un par wagon, tiennent chacun une ficelle ; elles se croisent. On suit celle de l'enfant 1, puis 2… jusqu'à son ballon : il porte une lettre, qu'on écrit sur le wagon, juste sous l'enfant.
// Le piège : prendre le ballon le plus proche, ou le ballon échappé (sa ficelle pend dans le vide). L'unicité : verifier() part des fils DESSINÉS, cherche à quel nœud chacun arrive,
// et exige des croisements francs (plus de 28 degrés, à plus de 34 l'un de l'autre) et des fils qui ne se frôlent jamais (plus de 24).
import { croisements, frole, lisse, trace } from '../outils-2B.mjs';
// Les enfants : le poing qui tient la ficelle est en (x + 44, 1046). Les ballons : le nœud en (x, y).
const EX = [0, 1, 2, 3, 4, 5].map(i => 120 + i * 162), POING = EX.map(x => [x + 46, 1040]);
const B = [{ l: 'P', x: 128, y: 786, f: 'jaune' }, { l: 'I', x: 262, y: 640, f: 'bleu' }, { l: 'C', x: 396, y: 790, f: 'rouge' }, { l: 'L', x: 534, y: 632, f: 'jaune', libre: 1 }, { l: 'N', x: 668, y: 792, f: 'bleu' }, { l: 'O', x: 800, y: 640, f: 'rouge' }, { l: 'A', x: 926, y: 790, f: 'jaune' }];
const FIL = [[[118, 950], [330, 900]], [[356, 976], [520, 900], [735, 800], [790, 720]], [[470, 948], [300, 880], [150, 850]], [[640, 960], [800, 900], [900, 860]], [[790, 960], [560, 868], [300, 806], [258, 720]], [[950, 950], [840, 890], [700, 856]]];
const BOUT = [2, 5, 0, 6, 1, 4].map(i => [B[i].x, B[i].y]), fils = () => FIL.map((m, i) => lisse([POING[i], ...m, BOUT[i]]));
export default { nom: 'Les ballons emmêlés', reponse: 'COPAIN', dur: 1, maths: ['repérage', 'suivre un chemin'], mecanisme: 'suivre une ficelle jusqu’à son ballon', monde: 'une fête foraine en plein ciel, un petit train et d’énormes ballons', source: 'facile 02',
  police: 'fredoka', polices: ['chango'], C: { encre: '#35184f', ciel: '#8fdde0', bas: '#fff0cf', rouge: '#f4525c', jaune: '#ffc531', bleu: '#3a86e8', creme: '#fff8e6', rose: '#ffb3b0', corr: '#d3155f' }, NB: { ciel: '#ffffff', bas: '#ffffff', rouge: '#d9d9d9', jaune: '#ffffff', bleu: '#efefef', creme: '#ffffff', rose: '#f2f2f2' },
  consigne: 'Suis la ficelle de chaque enfant. Écris la lettre de son ballon sur son wagon.', pouce: 'Suis le fil avec ton doigt, sans le lever. À un croisement, va tout droit.',
  verifier: () => { const F = fils(); for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) { const X = croisements(F[i], F[j]); if (X.length > 1) throw new Error(`les fils ${i + 1} et ${j + 1} se croisent ${X.length} fois`); if (X.some(x => x[2] < 28)) throw new Error(`croisement couché entre ${i + 1} et ${j + 1} : ${X[0].map(Math.round)}`); const d = frole(F[i], F[j], 80); if (d < 24) throw new Error(`les fils ${i + 1} et ${j + 1} se frôlent : ${Math.round(d)}`); }
    const T = F.flatMap((a, i) => F.slice(i + 1).flatMap(b => croisements(a, b))); T.forEach((a, i) => T.slice(i + 1).forEach(b => { if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 34) throw new Error('deux croisements trop près : ' + a.map(Math.round) + ' / ' + b.map(Math.round)); }));
    return F.map(f => { const [x, y] = f.at(-1), L = B.filter(b => Math.hypot(b.x - x, b.y - y) < 12); if (L.length !== 1) throw new Error('un fil n’arrive nulle part'); return L[0].l; }).join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, G = 'chango', n = K.n1, m = K.mele, F = fils(), fonce = (f) => nb ? c(f) : m(c(f), '#35184f', .28), clair = (f) => nb ? '#fff' : m(c(f), '#ffffff', .5);
    // Un ballon : son nœud en (0, 0), son ventre au-dessus ; un reflet, une ombre qui tourne, un petit nœud.
    const ventre = 'M0 -6C-30 -14 -76 -62 -76 -112C-76 -160 -42 -192 0 -192C42 -192 76 -160 76 -112C76 -62 30 -14 0 -6Z', ballon = (b) => K.p('M-11 9L0 -8L11 9Q0 4 -11 9Z', fonce(b.f), K.o(4)) + K.p(ventre, c(b.f), '') + (nb ? '' : K.p('M0 -6C30 -14 76 -62 76 -112C76 -150 55 -178 26 -188C52 -160 56 -110 40 -72C28 -44 12 -22 0 -6Z', fonce(b.f), 'opacity=".55"')) + K.p(ventre, 'none', K.o(5)) + K.p('M-58 -118C-58 -146 -44 -166 -24 -174', 'none', K.o(11, 'opacity=".9"', clair(b.f))) + K.ro(-55, -96, 5.5, clair(b.f), 'opacity=".9"') + K.t(0, -100, b.l, 92, { w: 700, f: nb ? E : c('creme'), halo: nb ? '#fff' : E, he: 13 });
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#5ccbd6'], [.45, '#a6e6e0'], [.78, '#fff0cf'], [1, '#ffd9a0']]));
    // Le soleil en grands rayons, très pâles ; les nuages ; au loin, les chapiteaux et la grande roue, sans contour pour ne pas gêner les ficelles.
    if (!nb) s += K.suite(18, i => { const a = i * Math.PI / 9, q = (b) => `${n(525 + 1500 * Math.cos(b))} ${n(1060 + 1500 * Math.sin(b))}`; return K.p(`M525 1060L${q(a)}L${q(a + Math.PI / 18)}Z`, '#ffffff', 'opacity=".17"'); }).join('');
    const nuage = (x, y, k, q = 1) => K.g(x, y, K.p('M-120 30C-160 30 -160 -20 -118 -22C-116 -62 -58 -76 -36 -46C-14 -84 56 -76 58 -32C92 -52 140 -28 124 4C150 12 146 32 116 30Z', nb ? '#fff' : '#ffffff', nb ? K.o(2.5, '', '#c9c9c9') : `opacity="${q}"`), k);
    s += nuage(70, 520, .9, .75) + nuage(1010, 640, 1, .7) + nuage(20, 900, .8, .55) + nuage(1040, 930, .7, .55);
    const tente = (x, y, w, h, f) => { const T = [], N = 7; for (let i = 0; i < N; i++) { const a = x - w / 2 + i * w / N, b = a + w / N; T.push(K.p(`M${x} ${y - h}Q${n(x + (a - x) * .45)} ${n(y - h * .42)} ${n(a)} ${y}V1500H${n(b)}V${y}Q${n(x + (b - x) * .45)} ${n(y - h * .42)} ${x} ${y - h}Z`, i % 2 ? '#fff4dc' : f, '')); } return T.join('') + K.p(`M${x} ${y - h}V${y - h - 46}L${x + 40} ${y - h - 34}L${x} ${y - h - 22}Z`, f, K.o(3, '', f)); };
    if (!nb) s += `<g opacity=".62">${tente(214, 1130, 420, 130, '#ffb9a2')}${tente(850, 1120, 470, 150, '#f9cf86')}${tente(530, 1176, 360, 110, '#a8dcd6')}</g>`;
    // L'énorme ballon rouge qui porte le titre.
    const G0 = 'M392 452C150 420 -96 270 -96 60C-96 -170 130 -300 392 -300C654 -300 872 -170 872 60C872 270 634 420 392 452Z';
    s += K.p('M362 494L392 440L422 494Q392 480 362 494Z', fonce('rouge'), K.o(6)) + K.avec(K.fx.ombre(6, 14, 14, .22, '#35184f'), K.p(G0, nb ? '#fff' : c('rouge'), '')) + (nb ? '' : K.dans('gros', `<path d="${G0}"/>`, K.p('M392 460C700 420 760 160 640 -60L900 -60V470Z', '#c92f56', 'opacity=".5"') + K.p('M-60 60C-50 -40 0 -90 60 -110', 'none', K.o(30, '', '#ff9a94')))) + K.p(G0, 'none', K.o(6)) + (nb ? '' : K.p('M34 168C38 194 48 218 60 238', 'none', K.o(24, 'opacity=".85"', '#ff9a94')));
    const T = (x, y, w, z, a) => K.g(x, y, K.decor(K.t(5, 9, w, z, { F: G, f: nb ? '#bbb' : '#8f1b45' })) + K.t(0, 0, w, z, { F: G, f: nb ? '#fff' : c('creme'), halo: E, he: 14 }), 1, a);
    s += T(394, 148, 'Les ballons', 84, -5) + T(342, 258, 'emmêlés', 90, -5);
    // Le numéro, dans un ballon ; la difficulté, en petits ballons.
    s += K.p('M916 178C902 200 930 216 914 240', 'none', K.o(3.4)) + K.p('M907 186L916 172L925 186Z', fonce('jaune'), K.o(3.4)) + K.ov(916, 112, 58, 64, c('jaune'), K.o(5)) + K.p('M874 112C874 92 884 76 898 68', 'none', K.o(8, '', clair('jaune'))) + K.t(918, 116, K.n, 64, { F: G });
    s += K.p('M66 84', 'none') + K.points(112, 72, { pas: 40, signe: (x, y, p) => K.p(`M${x} ${y + 17}q-3 8 1 16`, 'none', K.o(2.4)) + K.p(`M${x} ${y + 18}C${x - 7} ${y + 14} ${x - 15} ${y + 4} ${x - 15} ${y - 5}C${x - 15} ${y - 24} ${x + 15} ${y - 24} ${x + 15} ${y - 5}C${x + 15} ${y + 4} ${x + 7} ${y + 14} ${x} ${y + 18}Z`, p ? nb ? '#111' : c('jaune') : nb ? '#fff' : '#d23c58', K.o(3)) });
    // Les ficelles, l'une sur l'autre : chacune porte un liseré couleur du ciel, le croisement se lit.
    const lis = nb ? '#ffffff' : '#c9eee2'; s += B.filter(b => b.libre).map(b => K.p(b.k ? `M${b.x} ${b.y}q-14 26 4 46q14 22 -8 38q-16 10 -20 -6` : `M${b.x} ${b.y}q-14 26 2 50q12 24 -8 40q-18 10 -20 -8q2 -14 14 -8`, 'none', K.o(5))).join('');
    s += F.map(f => K.p(trace(f), 'none', K.o(17, '', lis)) + K.p(trace(f), 'none', K.o(6))).join('') + (K.sol ? F.map((f, i) => K.p(trace(f), 'none', K.o(7, '', i % 2 ? K.ROUGE : nb ? '#777' : '#ff7a1a'))).join('') : '');
    s += B.map(b => K.g(b.x, b.y, ballon(b), b.k || 1, b.k ? 9 : (b.x - 525) / 90)).join('');
    // La consigne, sur un nuage.
    s += K.avec(K.fx.ombre(3, 8, 7, .16, '#35184f'), K.g(766, 366, K.p('M566 330C522 330 508 268 556 252C548 206 610 190 636 214C666 182 730 190 744 214C776 184 846 188 862 216C908 196 960 226 944 268C996 282 984 346 930 344C916 372 860 374 842 354C812 378 760 374 742 354C708 378 650 372 636 350C612 362 574 352 566 330Z', '#fff', K.o(4.5, 'transform="translate(-760 -282)"')), .86, 0, 1.02));
    // Le petit train : un enfant, un wagon, une case.
    s += K.p('M-30 1487H1080', 'none', K.o(9)) + K.suite(30, i => K.r(-20 + i * 38, 1486, 20, 14, nb ? '#fff' : '#b5713f', 2, K.o(3))).join('');
    const PEAU = ['#7a4a2c', '#f6c9a0', '#c98a5a', '#fbdcc0', '#a96c40', '#f3c096'], T0 = ['jaune', 'bleu', 'rouge', 'jaune', 'bleu', 'rouge'], CH = ['#2a1738', '#c65a26', '#3b2246', '#f2b13a', '#2a1738', '#6b3a22'];
    const enfant = (i) => { const p = nb ? '#fff' : PEAU[i], h = nb ? (i % 3 === 1 ? '#cfcfcf' : i === 3 ? '#fff' : '#444') : CH[i], t = c(T0[i]); let q = '';
      // Derrière la tête : les cheveux longs, les couettes.
      if (i === 0) q += K.suite(9, j => { const a = Math.PI + j * Math.PI / 8; return K.ro(44 * Math.cos(a), -4 + 42 * Math.sin(a), 20, h, K.o(4)); }).join('') + K.ro(0, -12, 47, h, '');
      if (i === 1) q += [-1, 1].map(g => K.p(`M${g * 36} -8C${g * 74} -34 ${g * 82} 14 ${g * 54} 30C${g * 62} 8 ${g * 48} 2 ${g * 36} 8Z`, h, K.o(4)) + K.ro(g * 40, -3, 7, c('rouge'), K.o(3))).join('');
      if (i === 3) q += K.p('M-46 40C-60 -20 -40 -52 0 -52C40 -52 60 -20 46 40Z', h, K.o(4));
      if (i === 5) q += K.ro(-26, -46, 19, h, K.o(4)) + K.ro(26, -46, 19, h, K.o(4));
      // Le corps, les bras : l'un tient la ficelle, l'autre le wagon.
      q += K.p('M22 58C40 40 44 8 45 -32', 'none', K.o(27)) + K.p('M22 58C40 40 44 8 45 -32', 'none', K.o(18, '', t)) + K.p('M-40 104C-46 62 -28 42 0 42C28 42 46 62 40 104Z', t, K.o(4.5));
      q += K.p('M46 -74V-26', 'none', K.o(6)) + K.ro(46, -46, 14, p, K.o(4.5)) + K.p('M34 -44h18', 'none', K.o(3));
      q += K.ro(-39, 2, 9, p, K.o(4)) + K.ro(39, 2, 9, p, K.o(4)) + K.ro(0, 0, 40, p, K.o(4.5));
      if (i === 0) q += K.suite(5, j => K.ro(-28 + j * 14, -31 + Math.abs(j - 2) * 3, 11, h, '')).join('');
      if (i === 1) q += K.p('M-40 -6C-38 -46 38 -46 40 -6C20 -10 6 -20 0 -32C-8 -18 -22 -10 -40 -6Z', h, K.o(4));
      if (i === 2) q += K.p('M-41 -8C-42 -52 42 -52 41 -8Z', c('jaune'), K.o(4.5)) + K.p('M-44 -8C-60 -8 -70 -2 -72 6C-50 2 -20 -2 -2 -8Z', c('jaune'), K.o(4.5)) + K.ro(0, -42, 5, c('rouge'), K.o(3));
      if (i === 3) q += K.p('M-41 2C-42 -46 42 -46 41 2C34 -14 26 -16 14 -14C2 -12 -28 -16 -41 2Z', h, K.o(4)) + K.p('M-24 -42l-20 -13v24l20 -11l19 -13v24Z', c('bleu'), K.o(3.4));
      if (i === 4) q += K.p('M-41 -4L-46 -28L-30 -26L-28 -48L-12 -36L0 -58L12 -36L28 -48L30 -26L46 -28L41 -4C24 -20 -24 -20 -41 -4Z', h, K.o(4));
      if (i === 5) q += K.p('M-40 -4C-38 -48 38 -48 40 -4C22 -26 10 -28 0 -28C-10 -28 -22 -26 -40 -4Z', h, K.o(4));
      return q + [-14, 14].map(x => K.ov(x, 2, 4.6, 6.4, E, '')).join('') + K.p(i % 2 ? 'M-13 14Q0 30 13 14Z' : 'M-12 15Q0 26 12 15', i % 2 ? '#fff' : 'none', K.o(4)) + (nb ? '' : [-25, 25].map(x => K.ov(x, 13, 7, 5, '#ef6a62', 'opacity=".5"')).join('')); };
    s += K.suite(6, i => K.g(EX[i], 1106, enfant(i))).join('');
    const wagon = (i) => { const X = EX[i], f = c(['rouge', 'jaune', 'bleu', 'rouge', 'jaune', 'bleu'][i]), o = nb ? '#fff' : m(f, '#35184f', .3), r = nb ? E : c('creme'); return (i < 5 ? K.li(X + 70, 1430, X + 92, 1430, 9) : '') + K.p(`M${X - 72} 1206Q${X - 78} 1190 ${X - 60} 1190H${X + 60}Q${X + 78} 1190 ${X + 72} 1206L${X + 66} 1424Q${X + 64} 1450 ${X + 40} 1450H${X - 40}Q${X - 64} 1450 ${X - 66} 1424Z`, f, K.o(5)) + (nb ? '' : K.p(`M${X + 40} 1206H${X + 70}L${X + 64} 1424Q${X + 62} 1447 ${X + 40} 1447H${X + 24}Q${X + 44} 1440 ${X + 46} 1410Z`, o, 'opacity=".5"')) + K.r(X - 76, 1180, 152, 26, r === E ? '#fff' : r, 13, K.o(4.5)) + K.suite(6, j => K.p(`M${X - 67 + j * 25} 1184l12 0l-9 18l-12 0Z`, nb ? '#bbb' : c('rouge'), '')).join('') + K.ro(X - 40, 1462, 19, nb ? '#fff' : o, K.o(5)) + K.ro(X + 40, 1462, 19, nb ? '#fff' : o, K.o(5)) + K.ro(X - 40, 1462, 5, E, '') + K.ro(X + 40, 1462, 5, E, '') + K.ro(X, 1248, 31, nb ? '#fff' : c('creme'), K.o(4.5)) + K.t(X, 1249, i + 1, 42, { w: 700 }); };
    s += K.suite(6, wagon).join('') + K.cases(1296, { cote: 104, jeu: 58, z: 76, rx: 14 });
    s += K.r(-30, 1500, 1110, 110, nb ? '#fff' : c('creme'), 0, '') + K.consigne(566, 306, 392, 116, { z: 30, w: 600, lh: 1.14, a: 'center', v: 'center' });
    return s + K.pied({ z: 20, w: 600 }); },
  etapes: ['On part de la main de l’enfant et l’on suit sa ficelle, sans changer de fil aux croisements.', 'L’enfant 1 tient le C, l’enfant 2 le O, l’enfant 3 le P… Le ballon L s’est échappé : personne ne le tient.', 'À six, avec des ballons, on est forcément copains !'] };

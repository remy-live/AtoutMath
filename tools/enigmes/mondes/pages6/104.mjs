// LE TOUR DU CHÂTEAU — sept châteaux vus du ciel, posés sur l'eau ; leurs murs ne sont pas tous cotés. On garde ceux dont le tour mesure 32 m, on barre les deux autres, et les lettres qui restent se lisent ligne par ligne.
// Les pièges : l'aire (8 × 4 = 32, mais 24 m de tour) ; la cour ouverte, qui ajoute deux murs au tour du rectangle (38, et non 32).
// Unicité : verifier() mesure chaque tour sur les coins DESSINÉS et relit chaque cote sur le dessin : cinq font 32 m. Les sept lettres cachent aussi PORTE, POIRE et PISTE : on ne devine pas, il faut mesurer.
import { RIEN, casesEn, crayon, enseigne, exige, fleche2, oval, rect, suite, tour, trace } from '../outils-6-11.mjs';
const U = 24, BUT = 32;
// Les coins en mètres ; les cotes : [A, B, nombre écrit, côté du mur où l'écrire, flèche ?].
const L = [
  { l: 'P', Q: [[0, 0], [11, 0], [11, 5], [7, 5], [7, 2], [0, 2]], c: [[[0, 0], [11, 0], 'h'], [[11, 0], [11, 5], 'd'], [[7, 5], [11, 5], 'b']], p: [9, 2.2] },
  { l: 'O', Q: [[0, 0], [3, 0], [3, 2], [6, 2], [6, 4], [9, 4], [9, 7], [0, 7]], c: [[[0, 7], [9, 7], 'b'], [[0, 0], [0, 7], 'g']], p: [3, 4.4] },
  { l: 'I', Q: [[0, 0], [8, 0], [8, 4], [0, 4]], c: [[[0, 0], [8, 0], 'h'], [[8, 0], [8, 4], 'd']], p: [4, 2] },
  { l: 'R', Q: [[0, 0], [10, 0], [10, 6], [7, 6], [7, 3], [3, 3], [3, 6], [0, 6]], c: [[[0, 0], [10, 0], 'h'], [[10, 0], [10, 6], 'd'], [[0, 0], [0, 6], 'g'], [[3, 3], [3, 6], 'd']], p: [5, 1.5] },
  { l: 'S', Q: [[0, 0], [3, 0], [3, 2], [6, 2], [6, 0], [9, 0], [9, 5], [0, 5]], c: [[[0, 5], [9, 5], 'b'], [[0, 0], [0, 5], 'g'], [[9, 0], [9, 5], 'd'], [[3, 0], [3, 2], 'd']], p: [4.5, 3.5], dx: 12 },
  { l: 'T', Q: [[2, 0], [6, 0], [6, 2], [8, 2], [8, 6], [6, 6], [6, 8], [2, 8], [2, 6], [0, 6], [0, 2], [2, 2]], c: [[[0, 8], [8, 8], 'b', 1], [[8, 0], [8, 8], 'd', 1]], p: [4, 4] },
  { l: 'E', Q: [[0, 0], [10, 0], [10, 2], [7, 2], [7, 6], [3, 6], [3, 2], [0, 2]], c: [[[0, 0], [10, 0], 'h'], [[10, 0], [10, 6], 'd', 1]], p: [5, 3] }];
const long = ([A, B]) => Math.hypot(A[0] - B[0], A[1] - B[1]);
export default { nom: 'Le tour du château', reponse: 'POSTE', dur: 2, maths: ['périmètre d’une figure composée, longueurs manquantes'], mecanisme: 'barrer les tours qui ne font pas 32 m', monde: 'sept châteaux forts vus du ciel, posés sur l’eau, et un canard chevalier', source: '6e, chapitre 11',
  police: 'overpass', polices: ['uncial-antiqua'], C: { encre: '#23303a', eau: '#a9dfe0', pierre: '#e9d9b6', cour: '#cfe0a0', rouge: '#b8382f', corr: '#c4123f' }, NB: { eau: '#ffffff', pierre: '#ffffff', cour: '#ffffff', rouge: '#ffffff' },
  consigne: 'Barre les châteaux dont le tour ne mesure pas 32 m. Écris les lettres qui restent, ligne par ligne.', pouce: 'Dans un escalier, mets les marches bout à bout : elles font toute la largeur.',
  verifier: () => { L.forEach(f => f.c.forEach(c => exige(Number.isInteger(long(c)) && (c[3] || f.Q.some((P, i) => { const R = f.Q[(i + 1) % f.Q.length], e = (a, b) => a[0] === b[0] && a[1] === b[1]; return (e(P, c[0]) && e(R, c[1])) || (e(P, c[1]) && e(R, c[0])); })), 'cote de ' + f.l))); L.forEach(f => f.Q.forEach((P, i) => { const R = f.Q[(i + 1) % f.Q.length]; exige((P[0] === R[0]) !== (P[1] === R[1]), 'angles droits'); })); return L.filter(f => tour(f.Q) === BUT).map(f => f.l).join(''); },
  feuille(K) { const nb = K.nb, E = K.encre, c = K.c, o = K.o, q = crayon(K, 3.8), { F, Fr, Fq, D, S, O } = q, n1 = K.n1;
    // ── L'eau des douves, ses rides, ses nénuphars. ──
    let s = K.fond(nb ? '#fff' : K.degrade('eau', [[0, '#c9ecea'], [.4, '#a4dcdf'], [1, '#7cc4cf']]));
    const cell = (i) => [66 + (i % 3) * 306, 462 + Math.floor(i / 3) * 284], place = (f, i) => { const [cx, cy] = cell(i), mx = Math.max(...f.Q.map(p => p[0])), my = Math.max(...f.Q.map(p => p[1])), bord = (k, a, v) => f.c.some(q => q[2] === k && q[0][a] === v) ? 1 : 0; return [cx + (f.dx || 0) + 153 - mx * U / 2 + 16 * (bord('g', 0, 0) - bord('d', 0, mx)), cy + 142 - my * U / 2 + 18 * (bord('h', 1, 0) - bord('b', 1, my)), mx * U, my * U]; };
    const libre = (x, y) => (y > 460 || y < 40 || x > 1000) && L.every((f, i) => { const [a, b, w, h] = place(f, i); return x < a - 90 || x > a + w + 60 || y < b - 50 || y > b + h + 60; }) && !(x > 340 && y > 1020 && y < 1316) && y < 1310;
    s += D(suite(110, i => { const x = -20 + (i * 263) % 1080, y = 30 + (i * 157) % 1440; return libre(x, y) ? `M${x} ${y}q11 -8 22 0t22 0` : ''; }).join(''), 3, '#e6f8f7', '#dddddd');
    s += enseigne(K, 66, 104, 'Le tour', 88, { F: 'uncial-antiqua', a: 'start', f: c('rouge'), ombre: '#ffffff', dx: 4, dy: 5, nb: '#111' }) + enseigne(K, 66, 192, 'du château', 88, { F: 'uncial-antiqua', a: 'start', f: c('rouge'), ombre: '#ffffff', dx: 4, dy: 5, nb: '#111' });
    // Le numéro sur un écu, la difficulté en petites tours.
    s += F('M462 62H544V104C544 128 524 142 503 150C482 142 462 128 462 104Z', nb ? '#fff' : '#fffdf4', '#ffffff', 4.4) + K.t(503, 101, K.n, 36, { w: 800, ls: -1 }) + K.points(576, 102, { pas: 42, signe: (x, y, p) => K.p(`M${x - 15} ${y + 24}V${y - 24}H${x - 7}V${y - 14}H${x - 4}V${y - 24}H${x + 4}V${y - 14}H${x + 7}V${y - 24}H${x + 15}V${y + 24}Z`, p ? (nb ? '#111' : c('rouge')) : '#ffffff', o(3)) });
    s += K.g(852, 322, canard(K, q), .92);
    s += K.consigne(66, 238, 680, 152, { z: 42, w: 700, lh: 1.12, v: 'center', ls: -.5 });
    s += Fq(66, 396, 918, 52, nb ? '#fff' : '#fffdf4', 26, '#ffffff', 3.6) + K.t(525, 424, 'Les longueurs sont en mètres, les angles sont droits.', 36, { w: 600, ls: -.4 });
    // ── Les sept châteaux. ──
    L.forEach((f, i) => { const [x0, y0] = place(f, i), P = (a) => [x0 + a[0] * U, y0 + a[1] * U], Q = f.Q.map(P), d = trace(Q), garde = tour(f.Q) === BUT;
      s += S(`<g transform="translate(5 9)">${K.p(d, '#4f9aa8', `${RIEN} opacity=".55"`)}</g>`) + K.p(d, nb ? '#fff' : c('cour'), RIEN) + K.dans('mur' + i, K.p(d, '#fff', RIEN), K.p(d, 'none', `stroke="${nb ? '#999' : '#8c7a52'}" stroke-width="53"`) + K.p(d, 'none', `stroke="${nb ? '#fff' : c('pierre')}" stroke-width="48.6"`) + K.p(d, 'none', `stroke="${nb ? '#c4c4c4' : '#bfa877'}" stroke-width="20" stroke-dasharray="9 8"`)) + K.p(d, 'none', o(5.5));
      const p = P(f.p); s += K.ro(p[0], p[1], 29, nb ? '#fff' : '#fffdf4', o(3.6)) + K.t(p[0], p[1] + 3, f.l, 46, { w: 800 });
      f.c.forEach(k => { const A = P(k[0]), B = P(k[1]), m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], n = { h: [0, -1], b: [0, 1], g: [-1, 0], d: [1, 0] }[k[2]], z = 40, e = k[3] ? 14 : 0, r = n[0] ? 21 : 24; if (k[3]) s += fleche2(K, [A[0] + n[0] * 15, A[1] + n[1] * 15], [B[0] + n[0] * 15, B[1] + n[1] * 15], 3.2, E, 10); s += K.t(m[0] + n[0] * (r + e) + (k[4] || 0), m[1] + n[1] * (r + e) + 3, long(k), z, { w: 700 }); });
      s += K.corr(garde ? '' : K.p(`M${n1(p[0] - 74)} ${n1(p[1] - 60)}L${n1(p[0] + 74)} ${n1(p[1] + 60)}M${n1(p[0] + 74)} ${n1(p[1] - 60)}L${n1(p[0] - 74)} ${n1(p[1] + 60)}`, 'none', o(9, '', nb ? '#555' : K.ROUGE))); });
    // ── L'ordre du jour, cloué à côté du dernier château : par où commencer, et la place de calculer. ──
    const BX = 398, BY = 1040, BW = 586, BH = 256; s += S(K.r(BX + 6, BY + 9, BW, BH, '#2f7f8d', 8, `${RIEN} opacity=".5"`)) + Fq(BX, BY, BW, BH, nb ? '#fff' : '#fffdf4', 8, '#ffffff', 4) + O(`M${BX + 2} ${BY + 2}H${BX + BW - 2}V${BY + 100}H${BX + 2}Z`, '#f3e3b8') + D(`M${BX} ${BY + 101}H${BX + BW}`, 3) + [[16, 18], [BW - 16, 18]].map(([x, y]) => Fr(BX + x, BY + y, 8, c('rouge'), '#ffffff', 3)).join('') + K.t(BX + BW / 2, BY + 32, 'Trouve d’abord les côtés', 38, { w: 800, ls: -.3 }) + K.t(BX + BW / 2, BY + 76, 'qui n’ont pas de nombre.', 38, { w: 800, ls: -.3 }) + K.decor(K.t(BX + 20, BY + 122, 'brouillon', 24, { a: 'start', i: 1, f: nb ? '#8a8a8a' : '#a89c86' }));
    // Le corrigé y écrit les deux tours qui ne vont pas.
    s += K.corr(K.t(BX + BW / 2, BY + 162, 'I : 8 + 4 + 8 + 4 = 24', 38, { w: 700, f: K.ROUGE }) + K.t(BX + BW / 2, BY + 214, 'R : 32 + 3 + 3 = 38', 38, { w: 700, f: K.ROUGE }));
    // ── Les cases : cinq tours crénelées. ──
    s += casesEn(K, suite(5, i => [189 + i * 142, 1368]), 104, (x, y, k) => K.p(`M${x - 11} ${y + k + 11}V${y - 34}h26v18h24v-18h${k - 78}v18h24v-18h26V${y + k + 11}Z`, nb ? '#fff' : c('pierre'), o(4)) + K.r(x, y, k, k, '#ffffff', 5, o(3.6)), { z: 78, w: 800, dy: 5 });
    return s + S(K.p('M-40 1500H1090V1620H-40Z', '#5fb0bd', RIEN)) + K.pied({ z: 20, w: 600 }); },
  etapes: ['Je retrouve les murs sans nombre. P : 11 + 5 + 4 + 3 + 7 + 2 = 32 m. Pour l’escalier O, les marches bout à bout font 9 m et 7 m : 9 + 7 + 9 + 7 = 32 m.', 'Même idée pour la croix T (8 et 8) et pour E (10 et 6) : 32 m. Le château S a une cour ouverte : 9 + 5 + 9 + 5 + 2 + 2 = 32 m.', 'Je barre I (8 + 4 + 8 + 4 = 24 m, c’est son aire qui vaut 32) et R (32 m plus les deux murs de la cour, 38 m). Le canard est à son POSTE.'] };
/** Un canard colvert en heaume, qui tient une corde enroulée. (0, 0) : la ligne d'eau ; 270 × 270. */
function canard(K, { F, Fr, D, S, oeil }) { const nb = K.nb, o = K.o, E = K.encre;
  let s = F('M-112 -34C-132 -60 -128 -92 -104 -98C-96 -72 -66 -70 -30 -72C6 -74 26 -96 36 -118L104 -110C116 -60 96 -8 40 6H-60C-88 4 -104 -12 -112 -34Z', '#d9d2c4', '#ffffff', 4.2) + F('M36 -118C30 -90 40 -74 70 -66C92 -62 108 -72 107 -92L104 -122Z', '#8a4a32', '#cccccc', 4) + F('M-84 -44C-60 -78 10 -78 34 -50C16 -14 -50 -12 -84 -44Z', '#a9a297', '#eeeeee', 4) + F('M-40 -34Q-16 -18 12 -34L4 -22Q-16 -12 -34 -22Z', '#3c69b0', '#ffffff', 3);
  s += F('M38 -132H104V-108Q72 -96 38 -108Z', '#ffffff', '#ffffff', 3.8);
  // La tête verte, le bec, le heaume relevé et son plumet.
  s += F('M34 -130C22 -170 34 -214 74 -216C112 -216 124 -176 108 -128Q70 -118 34 -130Z', '#2f7d57', '#dddddd', 4.2) + F('M104 -178C132 -182 154 -172 160 -160C150 -146 124 -144 104 -150Z', '#f2b33d', '#ffffff', 4) + D('M108 -164Q130 -166 146 -160', 3) + oeil(84, -176, 11, .4, .1);
  s += F('M26 -188C26 -238 54 -256 80 -254C110 -252 122 -224 120 -200C96 -210 56 -212 26 -188Z', '#c3cdd6', '#eeeeee', 4.2) + D('M40 -212Q80 -226 114 -214', 3) + [[52, -226], [76, -234], [100, -228]].map(([x, y]) => K.ro(x, y, 3.4, E, RIEN)).join('') + F('M70 -252C52 -280 22 -282 2 -262C22 -262 30 -250 34 -238C46 -246 58 -250 70 -252Z', '#c4392f', '#ffffff', 4);
  s += D('M-150 8Q-120 -6 -92 8T-34 8T24 8T82 8T140 8', 6, '#ffffff', '#777'); return s; }

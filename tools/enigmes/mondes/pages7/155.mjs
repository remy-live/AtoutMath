// L'AGENCE DU SPHINX — la vitrine d'une agence immobilière du désert : cinq pyramides à vendre, trois volumes annoncés pour chacune, un seul est juste. (aire de la base × hauteur) : 3.
// Les pièges : oublier de diviser par 3 (A, L, S, R, F) ; prendre la hauteur d'une face (5 m) pour celle de la pyramide ; oublier la moitié dans l'aire d'une base triangulaire ; diviser par 6 ; multiplier le côté, et non l'aire. Les 242 fausses suites ont été passées au dictionnaire : aucun mot.
// Unicité : verifier() calcule chaque volume à partir des longueurs DESSINÉES et cotées (les pyramides sont tracées à ces longueurs), et cherche les réponses justes parmi les trois : une seule. La hauteur de face de l'annonce 1 est contrôlée par 3² + 4² = 5².
import { M, RIEN, casesA, cav, cerne, crayon, egal, exige, n1, pastille, pyramide, regulier, rond, seul, signes, solide, suite, tiers, titre } from '../outils-7-16.mjs';
const rectB = (a, b) => [[0, 0], [a, 0], [a, b], [0, b]];
const ANNONCES = [
  { titre: 'Idéal momie seule', B: rectB(6, 6), aire: 36, h: 4, u: 25, choix: [[144, 'A'], [48, 'P'], [60, 'C']] },
  { titre: 'Voisins très calmes', B: rectB(6, 5), aire: 30, h: 7, u: 22.6, choix: [[35, 'B'], [210, 'L'], [70, 'I']] },
  { titre: 'Sans vis-à-vis', B: [[0, 0], [6, 0], [6, 4]], aire: 12, h: 5, u: 27, choix: [[60, 'S'], [20, 'V'], [40, 'G']] },
  { titre: 'Jamais de fuite d’eau', B: regulier(6, 3.04, 10), aire: 24, h: 10, u: 16.4, choix: [[240, 'R'], [80, 'O'], [40, 'U']] },
  { titre: 'Cave très fraîche', B: rectB(9, 9), aire: 81, h: 10, u: 14.6, choix: [[30, 'M'], [810, 'F'], [270, 'T']] }];
const volume = (a) => tiers(a.aire, a.h), aireDe = (Q) => Math.abs(Q.reduce((s, [x, y], i) => { const [X, Y] = Q[(i + 1) % Q.length]; return s + x * Y - X * y; }, 0)) / 2;
export default { nom: 'L’agence du Sphinx', reponse: 'PIVOT', dur: 2, maths: ['volume d’une pyramide : (aire de la base × hauteur) : 3'], mecanisme: 'le volume juste de chaque annonce', monde: 'la vitrine d’une agence immobilière du désert, tenue par un chat sphinx en cravate', source: '4e, chapitre 16',
  police: 'jost', polices: ['limelight'], C: { encre: '#1c2c2b', vert: '#17665c', vert2: '#0f4a43', store: '#c6492b', creme: '#fff6e2', sable: '#f6cd84', sable2: '#dba85a', verre: '#cfeae3', chat: '#e9c0b0', chat2: '#d39f8e', or: '#f4b93f', corr: '#c4123f' },
  NB: { vert: '#ffffff', vert2: '#ffffff', store: '#ffffff', creme: '#ffffff', sable: '#ffffff', sable2: '#e2e2e2', verre: '#ffffff', chat: '#ffffff', chat2: '#d9d9d9', or: '#ffffff' },
  consigne: 'Longueurs en m, volumes en m³. Calcule le volume de chaque pyramide, puis écris la lettre qui le suit. Une mesure est inutile.', pouce: 'Quelle est l’aire de la base ? Quelle longueur est la hauteur ? Et ensuite, on divise par… ?',
  verifier: () => { exige(3 * 3 + 4 * 4 === 5 * 5, 'la hauteur de face de l\'annonce 1'); return ANNONCES.map(a => { exige(Math.abs(aireDe(a.B) - a.aire) < .02 * a.aire, 'la base dessinée a l\'aire annoncée'); return seul(a.choix, c => c[0] === volume(a), 'volume')[1]; }).join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { A, F, Fr, Fv, Fq, D, C, T } = crayon(K, 4), clair = nb ? '#111111' : '#fff6e2';
    let s = K.fond(nb ? '#fff' : c('vert')) + C(suite(12, i => K.p(`M${-10 + i * 98} 150V1600`, 'none', K.o(3, '', '#125a51'))).join(''));
    // Le store, l'enseigne.
    s += suite(12, i => { const x = -36 + i * 94; return F(`M${x} -40H${x + 94}V30A47 30 0 0 1 ${x} 30Z`, c(i % 2 ? 'creme' : 'store'), i % 2 ? '#ffffff' : '#e2e2e2'); }).join('');
    s += Fq(66, 78, 918, 100, c('vert2'), 12, '#ffffff', 5) + C(K.r(76, 88, 898, 80, 'none', 8, K.o(3, '', c('or')))) + titre(K, 98, 130, 'L’agence du Sphinx', 60, { F: 'limelight', a: 'start', f: c('or') });
    s += Fr(922, 128, 38, c('or')) + K.t(922, 131, K.n, 38, { w: 700 }) + signes(K, 746, 130, 46, (p) => F('M0 -18L20 14H-20Z', p ? c('or') : c('vert2'), p ? '#111111' : '#ffffff', 3.4).replace(nb ? '@' : /stroke="[^"]*"/, nb ? '@' : `stroke="${c('or')}"`));
    s += K.consigne(66, 186, 918, 158, { z: 42, w: 500, lh: 1.18, f: clair, v: 'center' });
    // ── La vitrine et ses annonces. ──
    const VX = [66, 534], VY = [362, 684, 1006], W0 = 450, H0 = 308;
    s += Fq(46, 350, 958, 976, c('verre'), 8, '#ffffff', 6) + C(K.dans('vitre', '<rect x="49" y="353" width="952" height="970" rx="6"/>', K.p('M560 1330L900 390H1010L690 1330ZM40 900L230 390H280L40 1040Z', '#ffffff', `${RIEN} opacity=".35"`)));
    s += sphinx(764, 1322);
    s += ANNONCES.map((a, i) => { const x = VX[i % 2], y = VY[Math.floor(i / 2)], v = volume(a), larg = Math.max(...a.B.map(b => b[0] + b[1] * .364)) - Math.min(...a.B.map(b => b[0] + b[1] * .364)), O = [x + (i % 4 ? i === 2 ? 158 : 170 : i ? 172 : 160) - (larg / 2 + Math.min(...a.B.map(b => b[0] + b[1] * .364))) * a.u, y + (i === 3 ? 236 : 244)], P = cav(...O, a.u, { k: .45, a: 36 }), S = pyramide(a.B, a.h), n = a.B.length, G = S.V[n], o = P([G[0], 0, G[2]]), t = P(G);
      let g = Fq(x, y, W0, H0, c('creme'), 10, '#ffffff', 4.4) + F(`M${x} ${y + 56}V${y + 10}a10 10 0 0 1 10 -10H${x + W0 - 10}a10 10 0 0 1 10 10V${y + 56}Z`, c('store'), '#ffffff', 4.4) + Fr(x + 31, y + 28, 27, c('creme'), '#ffffff', 3.4) + K.t(x + 31, y + 30, i + 1, 36, { w: 700 }) + K.t(x + 66, y + 30, a.titre, 38, { w: 600, a: 'start', f: nb ? E : '#fff6e2' });
      g += solide(K, S, P, { f: (m) => nb ? '#ffffff' : m[0] > .3 ? c('sable2') : c('sable'), e: 4, ec: 3, tirets: '2 9' });
      // La hauteur, en tirets, et son angle droit avec la base.
      const sg = i === 2 ? -1 : 1, d = [o[0] + sg * 36, o[1]]; g += K.p(`M${M(t)}L${M(o)}`, 'none', K.o(4.4, 'stroke-dasharray="13 9"')) + K.p(`M${M(o)}L${M(d)}`, 'none', K.o(2.6, 'stroke-dasharray="2 7"')) + K.p(`M${M([o[0] + sg * 15, o[1]])}v-15h${-15 * sg}`, 'none', K.o(3.2)) + K.ro(o[0], o[1], 4, E, RIEN);
      const lab = (X, Y, s0, q = {}) => K.t(X, Y, s0, 36, { w: 600, ...q });
      if (i !== 3) g += lab((P([0, 0, 0])[0] + P([a.B[1][0], 0, 0])[0]) / 2, O[1] + 31, a.B[1][0]); else g += lab(x + 160, y + 279, `base : ${a.aire} m²`);
      if (i === 0) { const m = P([6, 0, 3]); g += K.p(`M${M(t)}L${M(m)}`, 'none', K.o(4)) + K.p((() => { const q = P([6, 0, 0]), u = [(q[0] - m[0]), (q[1] - m[1])], v = [t[0] - m[0], t[1] - m[1]], l = (z) => { const k = Math.hypot(...z); return [z[0] / k * 15, z[1] / k * 15]; }, a1 = l(u), b1 = l(v); return `M${M([m[0] + a1[0], m[1] + a1[1]])}l${M(b1)}L${M([m[0] + b1[0], m[1] + b1[1]])}`; })(), 'none', K.o(3)) + K.ro((t[0] + m[0]) / 2, (t[1] + m[1]) / 2, 5, E, RIEN) + K.p(`M${M([(t[0] + m[0]) / 2, (t[1] + m[1]) / 2])}L${M([m[0] + 4, m[1] - 72])}`, 'none', K.o(2.6)) + lab(m[0] + 9, m[1] - 80, '5', { a: 'start' }) + lab(m[0] + 9, m[1] + 24, '6', { a: 'start' }); }
      if (i === 1 || i === 4) { const m = P([a.B[1][0], 0, a.B[2][1] / 2]); g += i === 1 ? lab(m[0] + 8, m[1] + 22, '5', { a: 'start' }) : ''; if (i === 4) g += egal(K, P([0, 0, 0]), P([9, 0, 0]), 1, { h: 9, e: 3.6 }) + egal(K, P([9, 0, 0]), P([9, 0, 9]), 1, { h: 9, e: 3.6 }); }
      if (i !== 2 && i !== 3) { const p = P([0, 0, 0]), q1 = P([25 / a.u, 0, 0]), q2 = P([0, 0, 52 / a.u]); g += carre(p, q1, q2); }
      if (i === 2) { const p = P([6, 0, 0]), q1 = P([4.85, 0, 0]), q2 = P([6, 0, 2.2]); g += carre(p, q1, q2) + K.p(`M${M(P([6, 0, 0]))}L${M(t)}`, 'none', K.o(4)) + lab(P([6, 0, 2])[0] + 9, P([6, 0, 2])[1] + 24, '4', { a: 'start' }); }
      { const X0 = x + (i === 3 || i === 4 ? 70 : 60), fl = (Y, k) => `M${X0 - 7} ${n1(Y + 10 * k)}L${X0} ${n1(Y)}L${X0 + 7} ${n1(Y + 10 * k)}`; g += K.p(`M${X0} ${n1(t[1])}V${n1(o[1])}${fl(t[1], 1)}${fl(o[1], -1)}`, 'none', K.o(3.4)) + K.p(`M${X0 + 14} ${n1(t[1])}H${n1(t[0] - 10)}`, 'none', K.o(2.4, 'stroke-dasharray="2 8"')) + lab(X0 - 12, (t[1] + o[1]) / 2 + 2, a.h, { a: 'end' }); }
      // Les trois volumes.
      g += D(`M${x + W0 - 158} ${y + 68}V${y + H0 - 12}`, 3, c('sable2'), '#999999') + a.choix.map(([w, l], j) => { const Y = y + 104 + j * 78, bon = w === v; return K.t(x + W0 - 68, Y + 2, String(w).replace(/^1(?=\d{3})/, '1\u202f'), 38, { w: 700, a: 'end' }) + pastille(K, x + W0 - 34, Y, l, 25, { f: c('or'), z: 36, e: 3.4 }) + (bon ? cerne(K, rond(x + W0 - 34, Y, 28), 6) : ''); }).join('');
      return g; }).join('');
    // ── Les cases, devant la boutique. ──
    s += A('M-40 1326H1090V1640H-40Z', nb ? '#fff' : c('vert2')) + D('M-40 1326H1090', 5);
    const xs = suite(5, i => 82 + i * 180); s += xs.map((x, i) => Fr(x + 22, 1408, 29, c('creme')) + K.t(x + 22, 1411, i + 1, 38, { w: 700 })).join('') + casesA(K, xs.map(x => [x + 58, 1352]), { cote: 112, rx: 8, z: 86, e: 5 });
    return s + K.pied({ w: 500, z: 19, f: clair });
    /** L'angle droit de la base, vu en perspective : rempli, pour qu'on le voie encore sur une carte réduite. */
    function carre(p, a, b) { const m = [a[0] + b[0] - p[0], a[1] + b[1] - p[1]]; return K.p(`M${M(p)}L${M(a)}L${M(m)}L${M(b)}Z`, nb ? '#cfcfcf' : '#ffffff', K.o(3.8)); }
    /** L'agent : un chat sphinx, sans un poil et très sûr de lui. (x, y) : le bas du buste. */
    function sphinx(x, y) { const P = c('chat'); let g = '';
      g += F('M-128 0C-130 -70 -92 -96 -50 -100H50C92 -96 130 -70 128 0Z', nb ? '#ffffff' : '#2b4a7f') + F('M-34 -100L0 -26L34 -100Z', '#ffffff') + F('M-9 -84H9L14 -34L0 -14L-14 -34Z', c('store'), '#cfcfcf', 3.4) + F('M-14 -98H14L8 -82H-8Z', c('store'), '#cfcfcf', 3.4) + F('M-50 -100L-66 -48L-34 -56L0 -8L-30 -100ZM50 -100L66 -48L34 -56L0 -8L30 -100Z', nb ? '#ffffff' : '#3b5f9c');
      g += F('M-26 -118C-24 -100 -28 -96 -34 -92L0 -78L34 -92C28 -96 24 -100 26 -118Z', P);
      g += [-1, 1].map(q => F(`M${q * 26} -210L${q * 108} -276C${q * 116} -224 ${q * 92} -178 ${q * 60} -160Z`, P) + F(`M${q * 44} -208L${q * 96} -254C${q * 98} -220 ${q * 84} -190 ${q * 64} -178Z`, c('chat2'), '#e2e2e2', 3)).join('');
      g += F('M-70 -176C-72 -216 -34 -232 0 -232S72 -216 70 -176C70 -150 52 -136 38 -122C26 -110 14 -104 0 -104S-26 -110 -38 -122C-52 -136 -70 -150 -70 -176Z', P) + D('M-20 -222Q0 -212 20 -222M-26 -210Q0 -200 26 -210M-14 -198Q0 -193 14 -198', 3, c('chat2'), '#999999');
      g += [-1, 1].map(q => F(`M${q * 12} -164C${q * 20} -188 ${q * 50} -190 ${q * 58} -172C${q * 48} -154 ${q * 24} -152 ${q * 12} -164Z`, nb ? '#ffffff' : '#bfe36a', '#ffffff', 3.4) + F(`M${q * 34} -184C${q * 40} -174 ${q * 40} -164 ${q * 34} -157C${q * 28} -164 ${q * 28} -174 ${q * 34} -184Z`, E, '#111111', 1.6) + D(`M${q * 10} -180Q${q * 34} -198 ${q * 60} -180`, 4)).join('');
      g += F('M-9 -146H9L0 -136Z', c('chat2'), '#cccccc', 3) + D('M0 -136V-128M-22 -128Q-10 -118 0 -128Q10 -118 24 -130', 3.6) + D('M-40 -118Q-30 -112 -26 -106M40 -118Q30 -112 26 -106', 3, c('chat2'), '#999999');
      g += F('M66 -34h40v24h-40Z', c('or'), '#ffffff', 3) + D('M72 -26h28M72 -18h18', 2.6);
      return K.g(x, y, g, 1.02); } },
  etapes: ['1 : 6 × 6 × 4 = 144, puis 144 : 3 = 48, P. Les 5 m sont la hauteur d’une face, pas celle de la pyramide. 2 : 6 × 5 × 7 = 210, puis 210 : 3 = 70, I.', '3 : la base est un triangle rectangle, son aire est 6 × 4 : 2 = 12 ; 12 × 5 = 60, puis 60 : 3 = 20, V.', '4 : 24 × 10 : 3 = 80, O. 5 : 9 × 9 × 10 = 810, puis 810 : 3 = 270, T. Le mot est PIVOT.'] };

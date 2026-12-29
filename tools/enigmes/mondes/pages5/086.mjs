// L'ÉVENTAIL — six éventails, leur bissectrice tracée et codée : du tout à la moitié, de la moitié au tout, et une fois au quart. On relie à la règle l'éventail à la mesure trouvée ; le trait traverse une seule lettre.
// Les pièges : prendre la moitié quand il faut doubler (68° → 34°), s'arrêter à la première bissectrice (160° → 80°) : ces mesures sont affichées, et leur trait passe sur une lettre qui gâche tout.
// Unicité : les éventails sont tracés à leurs mesures ; verifier() retrouve chaque angle « ? », exige une seule étiquette, et que le bon trait passe à moins de 4 d'une lettre et à plus de 44 de toutes les autres (4 mm sur la carte).
import { mesure } from '../maths.mjs';
import { aplats, ecart, M, RIEN, secteur, vers } from '../outils-5-09.mjs';
// Chaque éventail : l'ouverture, ce qui est donné, ce qu'on cherche (« tout », « moitié », « quart »), ses deux couleurs.
const EV = [[130, 'tout', 'moitié', '#d9442b', '#f08a72'], [110, 'moitié', 'tout', '#24396b', '#5a74ad'], [90, 'tout', 'moitié', '#e3a52f', '#f4cf83'], [136, 'moitié', 'tout', '#7f9a4c', '#b4c98a'], [160, 'tout', 'quart', '#c8577a', '#f2a7b1'], [96, 'moitié', 'tout', '#d9442b', '#f08a72']];
const XG = 344, XD = 826, G = EV.map((_, i) => [XG, 528 + i * 150]), PIED = G.map(([, y]) => [208, y]), R0 = 116;
const ETIQ = [45, 80, 65, 40, 110, 96, 34, 136], D8 = ETIQ.map((_, j) => [XD, 440 + j * 119]);
const LETTRES = [['J', 440, 558], ['A', 595, 802], ['S', 739, 510], ['M', 739, 1220], ['I', 575, 969], ['N', 460, 1220], ['E', 600, 1072], ['U', 691, 718], ['T', 430, 890], ['R', 735, 962]];
/** Les côtés de l'éventail i, en degrés, de droite à gauche : bord, (seconde bissectrice), bissectrice, bord. */
const cotes = ([a, , q]) => [90 - a / 2, ...(q === 'quart' ? [90 - a / 4] : []), 90, 90 + a / 2];
const angleDe = (i, quoi) => { const c = cotes(EV[i]), S = PIED[i], [u, v] = quoi === 'tout' ? [c[0], c.at(-1)] : quoi === 'moitié' ? [c.at(-2), c.at(-1)] : [c[0], c[1]]; return mesure(vers(S, u, 90), S, vers(S, v, 90)); };
const cherche = (i) => { const m = angleDe(i, EV[i][2]), L = ETIQ.map((v, j) => [v, j]).filter(([v]) => Math.abs(v - m) < .01); if (L.length !== 1) throw new Error(`${L.length} étiquettes pour ${m}`); return L[0][1]; };
const traversee = (i) => { const A = G[i], B = D8[cherche(i)], L = LETTRES.map(([l, x, y]) => [l, ecart([x, y], A, B)]).sort((a, b) => a[1] - b[1]); if (L[0][1] > 4 || L[1][1] < 44) throw new Error(`le trait ${i + 1} hésite : ${L[0]} / ${L[1]}`); return L[0][0]; };
export default { nom: 'L’éventail', reponse: 'JASMIN', dur: 2, maths: ['la bissectrice partage un angle en deux angles égaux'], mecanisme: 'relier à la règle, une lettre au passage', monde: 'une maison de thé japonaise, rideau indigo, éventails de papier et renard en kimono', source: '5e, chapitre 9',
  police: 'jost', polices: ['shippori-mincho', 'dm-sans'], C: { encre: '#1d2233', indigo: '#24396b', vermillon: '#d9442b', creme: '#fdf8e8', tatami: '#eef0d6', bois: '#d9a868', corr: '#a3005f' }, NB: { indigo: '#ffffff', vermillon: '#ffffff', creme: '#ffffff', tatami: '#ffffff', bois: '#ffffff' },
  consigne: 'Les bissectrices sont tracées. Calcule « ? », relie-le à sa mesure à la règle, et écris la lettre traversée.', pouce: 'La bissectrice fait deux angles égaux. Te donne-t-on le tout, ou la moitié ?',
  verifier: () => EV.map((_, i) => traversee(i)).join(''),
  marque: (K, i) => K.t(0, 0, i + 1, 38, { w: 700, f: K.nb ? '#111' : K.c('creme') }),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { F, R, V, Q, T, L, D } = aplats(K, { trait: 3.6, nb: 3.6 }), S = 'shippori-mincho', n1 = K.n1;
    // Le tatami : clair, pour la règle et le crayon.
    let s = K.fond(nb ? '#fff' : K.motif('tatami', 12, 400, `<rect width="12" height="400" fill="#eef0d6"/><path d="M6 0V400" stroke="#e2e6c1" stroke-width="3"/>`, 90));
    s += D(K.p('M-40 398H1090M-40 862H1090', 'none', K.o(0)) + K.r(-40, 884, 1130, 10, '#dfe3bb', 0, RIEN));
    // ── Le renard, sous le rideau, derrière son éventail. ──
    s += K.g(884, 402, renard(K, F, R, L), 1.02);
    // ── Le rideau de l'entrée : cinq pans d'indigo, le titre peint en blanc. ──
    const pans = [-40, 190, 408, 626, 844, 1090], vague = K.motif('vagues', 56, 28, [[0, 28], [56, 28], [28, 14], [28, 42], [0, 0], [56, 0]].map(([x, y]) => [26, 18, 10].map(r => `<circle cx="${x}" cy="${y}" r="${r}" fill="${nb ? '#fff' : '#24396b'}" stroke="${nb ? '#e2e2e2' : '#2f4780'}" stroke-width="2.4"/>`).join('')).join(''));
    s += pans.slice(0, 5).map((x, i) => { const X = pans[i + 1], b = 212 + (i % 2) * 8, d = `M${x + 3} 20H${X - 3}L${X - 1} ${b}Q${(x + X) / 2} ${b + 12} ${x + 1} ${b - 2}Z`; return D(K.p(d, '#1d2233', 'stroke="none" opacity=".18" transform="translate(4 9)"')) + K.p(d, nb ? vague : '#24396b', nb ? K.o(4) : RIEN) + D(K.p(d, vague, RIEN)); }).join('');
    s += Q(-40, 8, 1130, 18, '#8a4f2a', 0, '#dddddd') + pans.slice(0, 5).map((x, i) => [.25, .75].map(k => Q(x + (pans[i + 1] - x) * k - 13, 2, 26, 32, '#24396b', 4, '#ffffff')).join('')).join('');
    s += K.t(420, 133, 'L’éventail', 126, { F: S, w: 800, f: nb ? '#fff' : '#fdf8e8', q: nb ? 'stroke="#111" stroke-width="8" stroke-linejoin="round" paint-order="stroke"' : '' });
    s += K.ro(908, 100, 54, nb ? '#fff' : c('vermillon'), nb ? K.o(4.4) : RIEN) + K.t(908, 101, K.n, 56, { w: 700, f: nb ? '#111' : c('creme') }) + K.points(862, 182, { pas: 46, signe: (x, y, p) => K.g(x, y + 12, K.p(`${secteur([0, 0], 24, 25, 155)}`, p ? nb ? '#111' : '#f4cf83' : nb ? '#fff' : '#24396b', K.o(3, '', nb ? '#111' : '#fdf8e8')) + K.p('M0 0V-24M0 0L-13 -20M0 0L13 -20', 'none', K.o(2.2, '', nb ? (p ? '#fff' : '#111') : p ? '#24396b' : '#fdf8e8'))) });
    s += K.consigne(70, 234, 716, 160, { z: 43, w: 500, lh: 1.12, v: 'center' });
    // ── La solution : les six traits, sous les lettres. ──
    s += K.corr(EV.map((_, i) => K.li(...G[i], ...D8[cherche(i)], 8).replaceAll(E, K.ROUGE)).join(''));
    // ── Les éventails. ──
    s += EV.map((e, i) => { const [a, donne, veut, f, g] = e, P = PIED[i], C = cotes(e), [d0, d1] = [C[0], C.at(-1)], n = Math.round(a / 9), pas = a / n, r1 = 68, ann = (u, v, f2) => `<path d="M${M(vers(P, u, r1))}L${M(vers(P, u, R0))}A${R0} ${R0} 0 0 0 ${M(vers(P, v, R0))}L${M(vers(P, v, r1))}A${r1} ${r1} 0 0 1 ${M(vers(P, u, r1))}Z" fill="${f2}"/>`;
      let t = K.p(secteur(P, R0, d0, d1), nb ? '#fff' : '#fffdf4', RIEN) + K.suite(n, k => ann(d0 + k * pas, d0 + (k + 1) * pas, nb ? k % 2 ? '#fff' : '#ececec' : k % 2 ? f : K.mele(f, g, .38))).join('');
      // Le cordon, son gland, le point d'où part le trait.
      t += K.p(`M${M(P)}C${P[0] + 40} ${P[1] + 26} ${XG - 60} ${P[1] + 24} ${XG - 8} ${P[1] + 2}`, 'none', K.o(4.4, '', nb ? '#111' : '#d9442b')) + K.ro(...G[i], 12, '#fff', K.o(4)) + K.ro(...G[i], 4.6, E, RIEN);
      const arc = (r, u, v, e2 = 4) => `<path d="M${M(vers(P, u, r))}A${r} ${r} 0 0 0 ${M(vers(P, v, r))}" fill="none" ${K.o(e2)}/>`, tick = (r, u, k) => K.suite(k, j => { const w = u + (j - (k - 1) / 2) * (420 / r); return `<path d="M${M(vers(P, w, r - (k > 1 ? 6 : 9)))}L${M(vers(P, w, r + (k > 1 ? 6 : 9)))}" ${K.o(k > 1 ? 3 : 4)}/>`; }).join('');
      // Le codage : les deux moitiés se valent (un trait), les deux quarts aussi (deux traits).
      t += arc(58, d0, 90) + arc(58, 90, d1) + tick(58, veut === 'quart' ? 90 - a / 4 + 20 : (d0 + 90) / 2, 1) + tick(58, (90 + d1) / 2, 1) + (veut === 'quart' ? arc(39, d0, C[1], 3) + arc(39, C[1], 90, 3) + tick(39, (d0 + C[1]) / 2, 2) + tick(39, (C[1] + 90) / 2, 2) : '');
      t += arc(R0, d0, d1, 4.4) + arc(r1, d0, d1, 3) + C.map((u, k) => `<path d="M${M(P)}L${M(vers(P, u, k === 0 || k === C.length - 1 ? R0 + 8 : R0 + 4))}" ${K.o(k === 0 || k === C.length - 1 ? 8 : 5.4)}/>`).join('') + K.ro(...P, 9, nb ? '#fff' : '#f4cf83', K.o(4));
      // Les deux nombres : le tout, au-dessus ; la partie, sur le papier.
      const dit = (q) => q === veut ? '?' : Math.round(angleDe(i, q)) + '°', partie = donne === 'tout' ? veut : donne, [u, v] = partie === 'moitié' ? [90, d1] : [d0, C[1]], p = vers(P, (u + v) / 2, 92);
      t += arc(R0 + 13, d0, d1, 3.4) + [[d0, -1], [d1, 1]].map(([w, sg]) => { const q = vers(P, w, R0 + 13), h = vers([0, 0], w - 90 * sg, 1); return `<path d="M${M([q[0] + h[0] * 11 + h[1] * 7, q[1] + h[1] * 11 - h[0] * 7])}L${M(q)}L${M([q[0] + h[0] * 11 - h[1] * 7, q[1] + h[1] * 11 + h[0] * 7])}" fill="none" ${K.o(3.4)}/>`; }).join('');
      const tx = dit('tout'), px = dit(partie); t += K.t(P[0] + (tx === '?' ? 134 : 142), P[1] - (tx === '?' ? 92 : 106), tx, tx === '?' ? 48 : 42, { w: 700 });
      t += K.ro(...p, px === '?' ? 28 : 34, '#fff', K.o(3.4)) + K.t(p[0] + (px === '?' ? 0 : 2), p[1] + 1, px, 36, { w: 700, ls: px === '?' ? 0 : -2.6 });
      return t + K.ro(90, P[1] - 112, 24, nb ? '#fff' : f, K.o(3.6)) + K.t(90, P[1] - 111, i + 1, 38, { w: 700, f: nb ? '#111' : f === '#e3a52f' || f === '#7f9a4c' || f === '#c8577a' ? E : '#fff' }); }).join('');
    // ── Les lettres, sur des galets. ──
    s += LETTRES.map(([l, x, y]) => D(K.ov(x + 3, y + 7, 33, 30, '#c9cfa0', RIEN)) + K.ro(x, y, 31, '#fff', K.o(4)) + K.t(x, y + 1, l, 43, { F: 'dm-sans', w: 800 })).join('');
    // ── Les mesures, sur des plaquettes de bois. ──
    s += ETIQ.map((v, j) => { const [x, y] = D8[j]; return D(K.r(x + 22, y - 36, 138, 82, '#b9bf8d', 9, RIEN)) + K.r(x + 18, y - 42, 140, 84, nb ? '#fff' : c('bois'), 9, K.o(4)) + D(K.p(`M${x + 24} ${y - 22}q60 -9 128 0M${x + 24} ${y + 27}q60 9 128 0`, 'none', K.o(2.6, '', '#c08c4a'))) + K.t(x + 92, y + 1, v + '°', 48, { w: 700 }) + K.li(x + 10, y, x + 20, y, 4) + K.ro(x, y, 12, '#fff', K.o(4)) + K.ro(x, y, 4.6, E, RIEN); }).join('');
    // ── La table laquée, et les six coupes carrées en bois. ──
    s += K.p('M-40 1320H1090V1640H-40Z', nb ? '#fff' : '#b5311b', nb ? K.o(5) : RIEN) + D(K.p('M-40 1320H1090V1326H-40Z', '#e8735c', RIEN) + K.p('M-40 1492H1090V1640H-40Z', '#1d2233', RIEN));
    return s + K.cases(1383, { cote: 100, jeu: 44, F: 'jost', z: 72, marque: 38, dessin: (x, y, k) => D(K.r(x - 8, y - 4, k + 26, k + 16, '#8c2413', 6, RIEN)) + K.r(x - 11, y - 11, k + 22, k + 22, nb ? '#fff' : c('bois'), 4, K.o(4)) + K.p(`M${x - 11} ${y + 14}H${x}M${x - 11} ${y + k - 14}H${x}M${x + k} ${y + 14}h11M${x + k} ${y + k - 14}h11`, 'none', K.o(3)) + K.r(x, y, k, k, '#fff', 2, K.o(4)) }) + K.pied({ z: 21, w: 500, f: nb ? '#111' : c('creme') }); },
  etapes: ['Du tout à la moitié : 130 : 2 = 65 (J) et 90 : 2 = 45 (S). De la moitié au tout, on double : 55 × 2 = 110 (A), 68 × 2 = 136 (M), 48 × 2 = 96 (N).', 'Le cinquième a deux bissectrices : 160 : 2 = 80, puis 80 : 2 = 40 (I).', 'Dans la tasse ? Un thé au jasmin.'] };
/** Le renard en kimono, un éventail devant le museau ; le bas en (0, 0). */
function renard(K, F, R, L) { const nb = K.nb, E = K.encre, r = '#e8772e', b = '#fff8ea';
  return F('M-104 0C-104 -56 -60 -78 0 -78C60 -78 104 -56 104 0Z', '#7f9a4c', '#ffffff') + F('M-34 -74L0 -20L34 -74L20 -84H-20Z', b) + L('M-34 -74L6 -8M34 -74L0 -20', 5) + F('M-58 -124L-66 -186L-22 -166ZM58 -124L66 -186L22 -166Z', r) + F('M-54 -140L-58 -170L-36 -160ZM54 -140L58 -170L36 -160Z', '#1d2233', '#bbbbbb', 2)
    + F('M-66 -124C-62 -170 62 -170 66 -124C62 -96 26 -66 0 -64C-26 -66 -62 -96 -66 -124Z', r) + F('M-66 -122C-44 -118 -20 -108 -10 -84L0 -66C-26 -66 -62 -96 -66 -122ZM66 -122C44 -118 20 -108 10 -84L0 -66C26 -66 62 -96 66 -122Z', b, '#ffffff', 3) + L('M-40 -122Q-28 -134 -16 -122M16 -122Q28 -134 40 -122', 5) + K.ov(0, -78, 9, 7, E, RIEN)
    + K.g(44, -34, K.p(secteur([0, 0], 74, 40, 178), nb ? '#fff' : '#f2a7b1', K.o(4)) + K.p(secteur([0, 0], 34, 40, 178), nb ? '#fff' : '#fff8ea', K.o(3)) + [63, 86, 109, 132, 155].map(a => K.p(`M0 0L${M(vers([0, 0], a, 74))}`, 'none', K.o(3))).join('')) + R(46, -30, 17, r); }

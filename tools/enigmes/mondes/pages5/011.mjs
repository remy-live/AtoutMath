// LE TRI POSTAL — dix colis tournent sur un tapis ; un multiple de 9 tombe à gauche, un multiple de 3 qui n'est pas multiple de 9 tombe à droite, les autres continuent. Le critère sert : 2 + 1 + 6 = 9.
// Les pièges : 133, 49 et 209 « finissent comme la table » sans en être ; 39 et 96 contiennent un 9, ou un 3 et un 9, sans être multiples de 9 ; mettre 216 à droite (il est bien multiple de 3) laisse des cases vides à gauche.
// Unicité : verifier() trie les nombres DESSINÉS et compare aux nombres de cases. L'ordre du tapis ne trompe pas : lu dans le sens des flèches ou de gauche à droite, chaque boîte reçoit les mêmes lettres dans le même ordre.
import { RIEN, aplats, casesEn, divise, exige, iso, oeil, sommeC } from '../outils-5-02.mjs';
// Dans le sens du tapis, depuis le coin de gauche : deux côtés du fond, puis deux côtés de devant.
const COLIS = [[[216, 'F'], [133, 'S'], [75, 'E']], [[387, 'I'], [402, 'L'], [96, 'L']], [[49, 'A'], [504, 'C']], [[209, 'N'], [39, 'E']]];
const boite = (n) => divise(9, n) ? 0 : divise(3, n) ? 1 : 2, PLACES = [3, 4];
export default { nom: 'Le tri postal', reponse: 'FICELLE', dur: 1, maths: ['critères de divisibilité par 3 et par 9'], mecanisme: 'trier des colis dans deux boîtes', monde: 'un centre de tri vu de biais, jaune et bleu, un pigeon chef de quai', source: '5e, chapitre 2',
  police: 'barlow-condensed', polices: ['allerta-stencil', 'overpass'], C: { encre: '#12204f', bleu: '#2450c8', bleu2: '#17348f', jaune: '#ffc928', jaune2: '#eea50e', carton: '#e3ad6c', carton2: '#b97f42', sol: '#cfe2fb', corr: '#d3212c' },
  NB: { bleu: '#d5d5d5', bleu2: '#bcbcbc', jaune: '#ffffff', jaune2: '#e6e6e6', carton: '#ffffff', carton2: '#dedede', sol: '#ffffff' },
  consigne: 'Suis le tapis depuis le départ. Chaque colis qui convient tombe dans sa boîte ; les autres continuent. Écris les lettres : voilà ce qui manque au pigeon !',
  pouce: 'Additionne les chiffres du premier colis : 2 + 1 + 6. Cette somme est-elle multiple de 9 ?',
  verifier: () => { const T = [[], []], G = [[], []], L = COLIS.flat(), g = [...COLIS[0], ...COLIS[1], ...[...COLIS[3]].reverse(), ...[...COLIS[2]].reverse()]; exige(new Set(L.map(c => c[0])).size === L.length, 'nombres distincts'); for (const [n, l] of L) if (boite(n) < 2) T[boite(n)].push(l); for (const [n, l] of g) if (boite(n) < 2) G[boite(n)].push(l);
    exige(T.every((t, i) => t.length === PLACES[i]), 'le bon nombre de cases'); exige(T.join('|') === G.join('|'), 'même ordre dans les deux sens de lecture'); for (const [n] of L) exige(divise(9, n) === divise(9, sommeC(n)) && divise(3, n) === divise(3, sommeC(n)), 'critère'); return T.flat().join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, o = K.o, ST = 'allerta-stencil', TX = 'overpass', { F, R, V, Q, T, L, D } = aplats(K, 4), I = iso(525, 762), S = 554, B = 42;
    // Le sol : de grandes dalles, vues de biais.
    let s = K.fond(nb ? '#fff' : '#bcd6fa') + (nb ? '' : K.suite(9, i => K.suite(9, j => (i + j) % 2 ? '' : K.p(iso(525, 762).trace([[-810 + i * 180, -810 + j * 180], [-630 + i * 180, -810 + j * 180], [-630 + i * 180, -630 + j * 180], [-810 + i * 180, -630 + j * 180]]), '#d6e6fd', RIEN)).join('')).join(''));
    s += Q(-30, -30, 1110, 384, c('jaune'), 0, '#ffffff', 0) + L('M-30 354H1080', 6) + D(K.p('M-30 362H1080', 'none', o(6, 'opacity=".25"', E)));
    // Le titre, au pochoir, et le cachet de la poste.
    s += K.t(66, 118, 'Le tri postal', 106, { F: ST, a: 'start' });
    s += K.suite(4, i => L(`M724 ${64 + i * 32}q14 -14 28 0t28 0t28 0t28 0`, 5, c('bleu'), '#999')).join('') + K.ro(906, 112, 72, nb ? '#fff' : '#fff6d8', o(6, '', nb ? '#111' : c('bleu'))) + K.ro(906, 112, 59, 'none', o(3, '', nb ? '#111' : c('bleu'))) + K.t(906, 102, K.n, 66, { w: 800, f: nb ? '#111' : c('bleu2') });
    s += K.points(874, 150, { pas: 32, signe: (x, y, p) => K.r(x - 13, y - 9, 26, 18, p ? (nb ? '#111' : c('bleu2')) : '#fff', 2, o(2.6, '', nb ? '#111' : c('bleu2'))) + K.p(`M${x - 13} ${y - 8}l13 10l13 -10`, 'none', o(2.4, '', p ? '#fff' : nb ? '#111' : c('bleu2'))) });
    s += K.consigne(66, 184, 918, 164, { z: 46, w: 600, lh: 1.14, v: 'center' });
    // ── Le tapis : un anneau en losange. d : la demi-longueur, h : l'altitude du dessus. ──
    const a = S / 2, los = (k, h) => [[-k, -k, h], [-k, k, h], [k, k, h], [k, -k, h]], P = (L4) => I.trace(L4), mur = (A, C, h, e) => P([[...A, h], [...C, h], [...C, h - e], [...A, h - e]]);
    // Les pieds, l'ombre.
    s += D(K.p(P(los(a + B, -74)) + P(los(a - B, -74)), 'rgba(18,32,79,.2)', RIEN + ' fill-rule="evenodd"'));
    s += [[-a, a], [-a, -a], [a, a], [a, -a], [0, -a], [a, 0], [-a, 0], [0, a]].map(([u, v]) => { const [x, y] = I.p(u, v, 0); return Q(x - 13, y - 6, 26, 84, c('bleu2'), 3, '#dddddd'); }).join('');
    // Les murs intérieurs du fond, puis le dessus, puis les murs de devant.
    const k1 = a - B, k2 = a + B;
    s += F(mur([-k1, -k1], [-k1, k1], 0, 30), c('jaune2'), '#e6e6e6') + F(mur([-k1, k1], [k1, k1], 0, 30), c('jaune'), '#ffffff');
    s += K.p(P(los(k2, 0)) + P(los(k1, 0)), nb ? '#e9e9e9' : c('bleu'), o(4.4, 'fill-rule="evenodd"')) + F(mur([-k2, -k2], [k2, -k2], 0, 30), c('jaune'), '#ffffff', 4.4) + F(mur([k2, -k2], [k2, k2], 0, 30), c('jaune2'), '#e6e6e6', 4.4);
    s += K.suite(12, i => { const q = -k2 + 34 + i * (2 * k2 - 68) / 11, A = I.p(q, -k2, -15), C = I.p(k2, q, -15); return [A, C].map(([x, y]) => K.ro(x, y, 6, nb ? '#fff' : '#fff6d8', o(3))).join(''); }).join('');
    // Les flèches du sens, dans les coins et entre les colis.
    const fl = (u, v, du, dv) => { const q = (x, y) => [u + du * x - dv * y, v + dv * x + du * y, 0]; return K.p(I.trace([q(-17, -9), q(1, -9), q(1, -21), q(21, 0), q(1, 21), q(1, 9), q(-17, 9)]), nb ? '#fff' : '#ffffff', o(3)); };
    const coins = fl(-a, -a, 0, 1) + fl(-a, a, 1, 0) + fl(a, a, 0, -1) + fl(a, -a, -1, 0); s += coins;
    // ── Un colis. côté : 'v' s'il montre son mur de droite, 'u' s'il montre son mur de gauche. (u, v) : le milieu de sa base. ──
    const LG = 152, PR = 56, HT = 82, colis = ([n, l], u, v, sens) => { const [A, C] = sens === 'v' ? [PR / 2, LG / 2] : [LG / 2, PR / 2], bon = boite(n), W = sens === 'v' ? 'faceV' : 'faceU', org = sens === 'v' ? [u + A, v - C, HT] : [u - A, v - C, HT];
      let g = D(K.p(I.trace([[u - A - 4, v - C - 14, 0], [u + A + 16, v - C - 14, 0], [u + A + 16, v + C, 0], [u - A - 4, v + C, 0]]), 'rgba(10,20,60,.3)', RIEN));
      g += F(I.trace([[u - A, v - C, HT], [u + A, v - C, HT], [u + A, v - C, 0], [u - A, v - C, 0]]), sens === 'v' ? c('carton2') : c('carton'), sens === 'v' ? '#dedede' : '#ffffff') + F(I.trace([[u + A, v - C, HT], [u + A, v + C, HT], [u + A, v + C, 0], [u + A, v - C, 0]]), sens === 'v' ? c('carton') : c('carton2'), sens === 'v' ? '#ffffff' : '#dedede') + F(I.trace([[u - A, v - C, HT], [u + A, v - C, HT], [u + A, v + C, HT], [u - A, v + C, HT]]), '#f6d09c', '#ffffff');
      g += sens === 'v' ? F(I.trace([[u - 7, v - C, HT], [u + 7, v - C, HT], [u + 7, v + C, HT], [u - 7, v + C, HT]]), c('jaune'), '#eeeeee', 2.6) : F(I.trace([[u - A, v - 7, HT], [u + A, v - 7, HT], [u + A, v + 7, HT], [u - A, v + 7, HT]]), c('jaune'), '#eeeeee', 2.6);
      g += I[W](...org, K.r(8, 9, LG - 16, HT - 18, '#ffffff', 5, o(2.8)) + K.p(`M${LG - 54} 9V${HT - 9}`, 'none', o(2.6)) + K.t((LG - 46) / 2, HT / 2 + 1, n, n > 99 ? 54 : 58, { w: 700, halo: '#ffffff', he: 4 }) + K.t(LG - 31, HT / 2 + 1, l, 52, { w: 800, f: nb ? '#111' : c('bleu'), halo: '#ffffff', he: 4 }) + (bon < 2 ? K.corr(K.r(5, 6, LG - 10, HT - 12, 'none', 6, o(8, bon ? 'stroke-dasharray="16 12"' : '', K.ROUGE))) : ''));
      return g; };
    const pas = 172, C4 = [COLIS[0].map((x, i) => [x, -a, (i - 1) * pas, 'v']), COLIS[1].map((x, i) => [x, (i - 1) * pas, a, 'u']), COLIS[2].map((x, i) => [x, a, -i * pas, 'v']), COLIS[3].map((x, i) => [x, (1 - i) * pas, -a, 'u'])];
    s += [...C4[0]].sort((p, q) => q[2] - p[2]).map(q => colis(...q)).join('') + [...C4[1]].map(q => colis(...q)).join('');
    // Le départ : un fanion planté sur le premier colis.
    s += L('M126 610V476', 9) + F('M126 474H266L246 503L266 532H126Z', '#ffffff', '#ffffff') + K.t(186, 504, 'départ', 44, { w: 700 });
    // ── Au milieu, le pigeon chef de quai, et le paquet qu'on n'arrive pas à fermer. ──
    s += D(K.ov(525, 846, 176, 60, 'rgba(18,32,79,.2)', RIEN)) + K.g(496, 856, pigeon(K, aplats(K, 4)), .98);
    // Les goulottes : deux gros tuyaux qui partent des coins vides du tapis, loin de tout colis (sous 39 et sous 49, ils semblaient déjà les trier).
    const tuy = (d, x, y) => T(d, 74, c('bleu'), '#eeeeee', 4.4) + D(K.p(d, 'none', o(14, 'opacity=".35" transform="translate(-16 0)"', '#ffffff')));
    s += tuy('M112 866C112 960 160 1010 160 1130') + tuy('M938 866C938 960 890 1010 890 1130');
    s += [...C4[2]].sort((p, q) => q[2] - p[2]).map(q => colis(...q)).join(''); s += [...C4[3]].sort((p, q) => p[1] - q[1]).map(q => colis(...q)).join('');
    // ── Les deux boîtes. ──
    const bac = (x, w, t, xt) => F(`M${x} 1500V1150Q${x} 1112 ${x + 38} 1112H${x + w - 38}Q${x + w} 1112 ${x + w} 1150V1500Z`, c('jaune'), '#ffffff', 5) + D(K.p(`M${x + 14} 1496V1154Q${x + 14} 1127 ${x + 40} 1127`, 'none', o(8, 'opacity=".7"', '#fff2b8'))) + Q(xt - 62, 1100, 124, 26, c('bleu2'), 8, '#bbbbbb', 4.4) + Q(x + 20, 1144, w - 40, 72, '#ffffff', 10, '#ffffff', 4) + K.t(x + w / 2, 1182, t, w > 400 ? 42 : 47, { w: 700 }) + Q(x + 36, 1240, w - 72, 24, E, 12, '#111111', 0) + D(Q(x + 46, 1246, w - 92, 5, '#4a68c4', 2, '#fff', 0)) + F(`M${x + w / 2 - 34} 1286h68l-34 26z`, c('bleu'), '#999999', 3.4);
    s += Q(-30, 1392, 1110, 200, c('bleu2'), 0, '#ffffff', 4.4); s += bac(66, 366, 'multiples de 9', 160) + bac(452, 532, 'multiples de 3, mais pas de 9', 890);
    s += Q(-30, 1500, 1110, 110, nb ? '#ffffff' : c('bleu2'), 0, '#ffffff', 4.4);
    return s + casesEn(K, [...K.suite(3, i => [66 + 183 - 164 + i * 114, 1346]), ...K.suite(4, i => [452 + 266 - 239 + i * 126, 1346])], { cote: 100, z: 82, w: 800, dessin: (x, y, k) => K.r(x, y, k, k, '#fff', 9, o(5)) }) + K.pied({ z: 19, w: 600, f: nb ? '#111' : '#ffffff', F: TX }); },
  etapes: ['Je fais la somme des chiffres. Pour 216, 2 + 1 + 6 = 9 ; pour 387, 18 ; pour 504, 9. Ces trois-là sont des multiples de 9 : F, I, C.', '75 (somme 12), 402 (6), 96 (15) et 39 (12) sont des multiples de 3, mais pas de 9 : E, L, L, E.', '133, 49 et 209 ont pour sommes 7, 13 et 11 : ni l’un ni l’autre, ils continuent de tourner. Et le pigeon retrouve sa ficelle.'] };
/** Le pigeon chef de quai : casquette, sifflet, et devant lui un paquet ouvert. (0, 0) : le sol sous ses pattes. */
function pigeon(K, { F, R, V, Q, T, L, D }) { const c = K.c, nb = K.nb, G = '#93a3c6', G2 = '#6d7fa8', o = K.o; return T('M-26 -60V-14M8 -60V-14', 8, '#f0795b', '#dddddd') + L('M-44 -8L-26 -18L-8 -8M-10 -8L8 -18L26 -8', 8, '#f0795b', '#111111')
  + F('M-96 -120C-140 -110 -168 -84 -176 -58C-146 -56 -112 -58 -84 -78Z', G2, '#dddddd') + F('M-104 -124C-104 -186 -46 -196 -6 -190C44 -184 62 -140 48 -100C34 -58 -28 -44 -66 -62C-90 -74 -104 -96 -104 -124Z', G, '#ffffff') + F('M-88 -132C-60 -160 -12 -152 2 -120C-6 -84 -50 -76 -84 -92C-96 -104 -98 -120 -88 -132Z', G2, '#e6e6e6') + L('M-76 -112Q-44 -98 -10 -112M-70 -98Q-46 -88 -20 -96', 4)
  + F('M-28 -176C-34 -226 -28 -262 14 -266C56 -268 74 -234 62 -204C54 -182 56 -168 46 -154C20 -138 -16 -146 -28 -176Z', G, '#ffffff') + F('M-28 -180C-6 -164 32 -162 54 -176C54 -164 52 -158 46 -152C20 -136 -16 -142 -28 -166Z', '#4db39a', '#cccccc')
  + F('M62 -232L104 -218L62 -204Z', '#ffc928', '#ffffff') + L('M64 -218H90', 3) + R(60, -236, 8, '#ffffff') + oeil(K, 30, -232, 17, .6, .2)
  + F('M-34 -254C-36 -300 62 -304 66 -258Q16 -276 -34 -254Z', c('bleu'), '#cccccc') + F('M-36 -252Q16 -276 68 -256C88 -252 98 -246 100 -240C66 -250 14 -252 -34 -238Z', c('bleu2'), '#777777') + F('M6 -290h28l-14 14z', '#ffc928', '#ffffff', 3)
  + F('M92 -88L190 -88L182 0H100Z', c('carton'), '#ffffff') + F('M92 -88L66 -120L126 -130L142 -94Z', '#f6d09c', '#ffffff') + F('M190 -88L222 -116L164 -132L142 -94Z', '#f6d09c', '#ffffff') + Q(118, -58, 48, 30, '#ffffff', 3, '#ffffff', 3) + K.t(142, -42, '?', 40, { w: 800, F: 'overpass' }); }

// LES PARTERRES — vingt-huit parterres, vingt-huit nombres : huit sont des carrés parfaits (de 1 = 1² à 144 = 12²). On les entoure, on les range du plus petit au plus grand, on lit leurs lettres.
// Les pièges : les doubles (6 pour 3², 14 pour 7², 18, 22, 24), les moitiés (32, 72), les voisins (48, 50, 63, 80, 99), les cubes (8, 27, 125), et 1, qu'on oublie toujours.
// Unicité : verifier() garde les nombres dont la racine est entière, les range, et relit. Les parterres ont tous la même forme : ni la taille ni la couleur ne disent rien.
import { RIEN, boules, carre, crayon, n1, suite, unique } from '../outils-5-06.mjs';
// Six rangées de cinq, moins les deux places du bassin (colonne 3, rangées 3 et 4).
const PLAN = [[[48, 'N'], [121, 'U'], [14, 'I'], [81, 'E'], [125, 'O']], [[9, 'E'], [50, 'L'], [27, 'R'], [6, 'P'], [36, 'A']], [[72, 'M'], [111, 'A'], null, [18, 'T'], [90, 'D']], [[2, 'B'], [144, 'R'], null, [63, 'S'], [16, 'C']], [[99, 'U'], [22, 'G'], [49, 'T'], [140, 'E'], [8, 'V']], [[32, 'H'], [1, 'S'], [80, 'I'], [12, 'O'], [24, 'F']]];
const P = PLAN.flatMap((r, j) => r.map((c, i) => c && { v: c[0], l: c[1], i, j })).filter(Boolean);
const CASES = P.filter(p => carre(p.v)).sort((a, b) => a.v - b.v), X = [150, 337.5, 525, 712.5, 900], Y = suite(6, j => 474 + j * 149);
export default { nom: 'Les parterres', reponse: 'SECATEUR', dur: 1, maths: ['reconnaître les carrés parfaits, de 1 à 144'], mecanisme: 'les carrés parfaits, du petit au grand', monde: 'un jardin à la française et son château, vus du ciel', source: '5e, chapitre 6',
  police: 'josefin-sans', polices: ['yeseva-one', 'jost'], C: { encre: '#1c3326', sable: '#f3e3bd', buis: '#3f7d46', buis2: '#2c5f38', buis3: '#6fa857', toit: '#5c7893', toit2: '#48627c', pierre: '#fbf3e0', rose: '#f6c6c4', jaune: '#fbe59a', bleu: '#c9dcef', eau: '#8fd0dd', or: '#ffd873', corr: '#c8143c' },
  NB: { sable: '#ffffff', buis: '#dcdcdc', buis2: '#c9c9c9', buis3: '#f0f0f0', toit: '#ffffff', toit2: '#ececec', pierre: '#ffffff', rose: '#ffffff', jaune: '#ffffff', bleu: '#ffffff', eau: '#ffffff', or: '#ffffff' },
  consigne: 'Entoure les carrés parfaits, comme 25 = 5 <span style="font-family:\'Jost\'">×</span> 5. Range-les du plus petit au plus grand, et écris leurs lettres.', pouce: 'Récite 1 × 1, 2 × 2, 3 × 3… jusqu’à 12 × 12, et cherche chaque résultat dans le jardin.',
  verifier: () => { unique(P.map(p => p.v), 'parterre'); if (P.length !== 28) throw new Error('il manque un parterre'); if (P.some(p => p.v === 25)) throw new Error('l’exemple est dans le jardin'); return CASES.map(p => p.l).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, { A, Ar, Aq, Av, F, Fr, Fq, D, O } = crayon(K, 3.4), T = 'yeseva-one', q = K.alea(51);
    // ── Le gravier, ratissé. ──
    let s = K.fond(c('sable')) + K.grain(.13, '#a8783a');
    const ombre = (d, k = 8) => O(`<g transform="translate(${k} ${k * 1.2})" opacity=".22">${K.p(d, '#3a2a12', RIEN)}</g>`);
    /** Un buis taillé en boule, un arbre : vus de dessus, avec leur ombre. */
    const boule = (x, y, r, f = 'buis') => O(K.ov(x + r * .35, y + r * .45, r, r, '#3a2a12', 'stroke="none" opacity=".22"')) + Fr(x, y, r, c(f), f === 'buis2' ? '#c9c9c9' : '#dcdcdc', 3) + O(K.ro(x - r * .22, y - r * .26, r * .56, '#ffffff', 'stroke="none" opacity=".16"'));
    const arbre = (x, y, r, g) => { const a = K.alea(g), n = 9, B = suite(n, i => { const t = i * 2 * Math.PI / n + a(0, .5); return [x + Math.cos(t) * r * .62, y + Math.sin(t) * r * .62, n1(r * a(.36, .46))]; }), d = boules([...B, [x, y, n1(r * .72)]]); return ombre(d, 10) + K.p(d, 'none', K.o(6.5)) + A(d, c('buis2'), '#ffffff', '').replace(/stroke="#111111"[^/]*/, RIEN) + O(K.p(boules(suite(5, i => { const t = i * 1.25 + 3; return [x - r * .15 + Math.cos(t) * r * .3, y - r * .18 + Math.sin(t) * r * .3, n1(r * .24)]; })), '#ffffff', 'stroke="none" opacity=".1"')) + suite(3, i => { const t = a(0, 6.3), X = x + Math.cos(t) * r * .4, Y = y + Math.sin(t) * r * .4, k = r * .15; return D(`M${n1(X - k)} ${n1(Y)}a${n1(k)} ${n1(k)} 0 0 1 ${n1(2 * k)} 0`, 3, '#173a22', '#999'); }).join(''); };
    // Les bosquets qui bordent le parc, des deux côtés.
    s += suite(7, j => arbre(6, 470 + j * 150, 52, j + 2) + arbre(1044, 470 + j * 150, 52, j + 22)).join('');
    // ── Le château, vu du dessus : un corps de logis, deux ailes, deux tours. ──
    const pan = (d, f, g) => F(d, c(f), g, 3.6), tuiles = (x, y, w, h, n) => D(suite(n, i => `M${n1(x)} ${n1(y + (i + 1) * h / (n + 1))}h${w}`).join(''), 1.6, '#ffffff', '#bbb', 'opacity=".3"');
    s += O(K.p('M-40 -40H1090V404H960L930 206H120L140 404H-40Z', '#3a2a12', 'stroke="none" opacity=".2"'));
    s += pan('M-40 -40H1090V188H-40Z', 'toit', '#fff') + pan('M-40 84H1090V188H-40Z', 'toit2', '#f4f4f4') + tuiles(-40, -40, 1130, 124, 5) + tuiles(-40, 84, 1130, 104, 4);
    s += pan('M-40 60L52 84V352H-40Z', 'toit', '#fff') + pan('M52 84L144 188V352H52Z', 'toit2', '#f4f4f4') + pan('M1090 60L998 84V352H1090Z', 'toit2', '#f4f4f4') + pan('M998 84L906 188V352H998Z', 'toit', '#fff');
    s += D('M-40 84H1090M52 84V352M998 84V352', 7, '#33485e');
    // Cheminées et lucarnes.
    s += [[196, 26], [854, 26]].map(([x, y]) => O(K.r(x - 14, y + 6, 44, 34, '#1c2c3a', 3, 'stroke="none" opacity=".25"')) + Fq(x - 20, y - 14, 40, 32, c('pierre'), 3) + K.ro(x - 8, y + 2, 5, E, RIEN) + K.ro(x + 8, y + 2, 5, E, RIEN)).join('');
    // Le titre court sur le toit.
    s += K.t(525, 106, 'Les parterres', 112, { F: T, f: nb ? '#fff' : c('or'), q: `stroke="${nb ? '#111' : '#24384b'}" stroke-width="${nb ? 7 : 14}" paint-order="stroke" stroke-linejoin="round"` });
    // Les deux tours : le numéro, et la difficulté en trois boules de buis.
    const tour = (x, y, r) => O(K.ro(x + 9, y + 11, r, '#3a2a12', 'stroke="none" opacity=".22"')) + Fr(x, y, r, c('toit'), '#fff', 4) + K.p(suite(12, i => { const t = i * Math.PI / 6; return `M${x} ${y}L${n1(x + r * Math.cos(t))} ${n1(y + r * Math.sin(t))}`; }).join(''), 'none', K.o(2, 'opacity=".4"'));
    s += tour(108, 344, 62) + Fr(108, 344, 43, c('or'), '#fff', 4) + K.t(108, 348, K.n, 52, { F: T }) + tour(942, 344, 62) + Fr(942, 344, 47, c('pierre'), '#fff', 4) + K.points(0, 0, { signe: (_, __, p) => '' });
    s += suite(3, i => { const t = -Math.PI / 2 + i * 2 * Math.PI / 3, x = 942 + 23 * Math.cos(t), y = 347 + 23 * Math.sin(t); return i < K.dur ? K.ro(x, y, 13, nb ? '#111' : c('buis2'), K.o(3)) : K.ro(x, y, 13, '#fff', K.o(3)); }).join('');
    // La consigne, dans la cour d'honneur.
    s += K.consigne(190, 204, 670, 192, { z: 42, lh: 1.12, w: 600, a: 'center', v: 'center' });
    // ── Le grand bassin. ──
    { const x = 525, y = (Y[2] + Y[3]) / 2; s += O(K.ro(x + 8, y + 10, 92, '#3a2a12', 'stroke="none" opacity=".2"')) + Fr(x, y, 92, c('pierre'), '#fff', 4) + Fr(x, y, 75, c('eau'), '#fff', 3.6) + suite(3, i => K.ro(x, y, 62 - i * 17, 'none', K.o(3, 'stroke-dasharray="26 14"', nb ? '#999' : '#ffffff'))).join('') + suite(8, i => { const t = i * Math.PI / 4 + .2; return D(`M${n1(x + 16 * Math.cos(t))} ${n1(y + 16 * Math.sin(t))}Q${n1(x + 40 * Math.cos(t + .25))} ${n1(y + 40 * Math.sin(t + .25))} ${n1(x + 56 * Math.cos(t))} ${n1(y + 56 * Math.sin(t))}`, 4.5, '#ffffff', '#111'); }).join('') + Fr(x, y, 17, c('pierre'), '#fff', 3.4) + K.ro(x, y, 6, E, RIEN) + [[-34, 44, 1, -14, '#ffffff'], [-56, 18, .62, 40, '#ffe07a'], [-58, -8, .62, 84, '#ffe07a']].map(([a, b, k, t, f]) => K.g(x + a, y + b, F('M-17 0C-14 -11 6 -11 15 0C6 11 -14 11 -17 0Z', f, '#fff', 3) + Fr(13, 0, 7.5, f, '#fff', 3) + F('M19 -3.5l9 3.5l-9 3.5z', '#f59a23', '#fff', 2.4) + D('M-8 -3.5h11M-8 3.5h11', 2.4, E), k, t)).join('');
      s += [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => boule(x + a * 66, y + b * 98, 15)).join('') + boule(x, y - 126, 17, 'buis2') + boule(x, y + 126, 17, 'buis2'); }
    // ── Les parterres : une haie de buis, un tapis de fleurs, un nombre et sa lettre. ──
    const FL = [['rose', 'jaune', 'bleu', 'jaune', 'rose'], ['jaune', 'bleu', 'rose', 'bleu', 'jaune']];
    s += P.map(p => { const x = X[p.i], y = Y[p.j], w = 172, h = 134, R = (d, r) => `M${n1(x - w / 2 + d + r)} ${n1(y - h / 2 + d)}h${n1(w - 2 * d - 2 * r)}a${r} ${r} 0 0 0 ${r} ${r}v${n1(h - 2 * d - 2 * r)}a${r} ${r} 0 0 0 ${-r} ${r}h${n1(-w + 2 * d + 2 * r)}a${r} ${r} 0 0 0 ${-r} ${-r}v${n1(-h + 2 * d + 2 * r)}a${r} ${r} 0 0 0 ${r} ${-r}z`, bon = carre(p.v);
      return ombre(R(0, 18), 7) + F(R(0, 18), c('buis'), '#dcdcdc', 3.4) + O(K.p(R(5, 17), 'none', K.o(3, 'opacity=".55"', '#8cc06c'))) + F(R(14, 15), c(FL[p.j % 2][p.i]), '#fff', 3) + [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => boule(x + a * (w / 2 - 5), y + b * (h / 2 - 5), 12, 'buis3')).join('')
        + K.t(x - 30, y + 5, p.v, p.v > 99 ? 51 : 60, { w: 700 }) + Fr(x + 41, y, 26, '#ffffff', '#fff', 3) + K.t(x + 41, y + 4, p.l, 44, { w: 700 }) + (bon ? K.corr(K.p(R(-5, 20), 'none', K.o(9, '', K.ROUGE))) : ''); }).join('');
    // ── Les cases : huit caisses à oranger. ──
    s += Aq(-40, 1500, 1130, 120, nb ? '#fff' : '#ead5a4', 0);
    s += K.t(84, 1326, 'le plus petit', 38, { a: 'start', w: 700 }) + K.t(966, 1326, 'le plus grand', 38, { a: 'end', w: 700 }) + D('M330 1322H700M682 1309L704 1322L682 1335', 5, E);
    return s + K.cases(1362, { cote: 100, jeu: 15, z: 78, dessin: (x, y, k) => O(K.r(x + 2, y + 6, k + 14, k + 14, '#3a2a12', 6, 'stroke="none" opacity=".2"')) + F(`M${x - 5} ${y + k}v18h16v-18zM${x + k - 11} ${y + k}v18h16v-18z`, c('buis2'), '#ddd', 3) + K.r(x - 6, y - 6, k + 12, k + 12, c('buis'), 4, K.o(3.4)) + K.ro(x, y - 8, 7, nb ? '#fff' : c('or'), K.o(2.6)) + K.ro(x + k, y - 8, 7, nb ? '#fff' : c('or'), K.o(2.6)) + K.r(x, y, k, k, '#fff', 3, K.o(3)) }) + K.pied({ z: 19, w: 500, F: 'jost' }); },
  etapes: ['Un carré parfait est le produit d’un nombre entier par lui-même. Les tables le disent : 1 = 1 × 1, 9 = 3 × 3, 16 = 4 × 4, 36 = 6 × 6, 49 = 7 × 7, 81 = 9 × 9, 121 = 11 × 11, 144 = 12 × 12.', 'Dans cet ordre, on lit S, E, C, A, T, E, U, R.', '6 n’en est pas un : c’est 3 × 2, pas 3 × 3. Et 1 en est un, même si on l’oublie toujours.'] };

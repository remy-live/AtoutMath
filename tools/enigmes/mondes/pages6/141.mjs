// LE SALON DES PINCES — douze crabes violonistes lèvent leur grande pince. On va de voisin en voisin dans l'ordre des flacons (aigu, droit, obtus, plat, puis aigu…) : les lettres du chemin font le mot.
// Les pièges : confondre aigu et obtus, croire que « plat » veut dire fermé. L'angle droit porte son petit carré : rien ne se juge à l'œil.
// Unicité : verifier() mesure chaque pince sur ses points DESSINÉS, la classe, puis essaie tous les chemins qui partent du départ : à chaque pas, un seul voisin convient, et le chemin s'arrête au septième.
import { M, RIEN, code, crayon, mesure, nature, secteur, signes, vers } from '../outils-6-15.mjs';
const COL = 4, LIG = 3, VERNIS = ['aigu', 'droit', 'obtus', 'plat'];
// [lettre, ouverture de la pince, direction de son milieu (90 : vers le haut), longueur des deux lames, coquetterie]
const CRABES = [['M', 35, 84, 96, 'serviette'], ['L', 60, 96, 90, 'noeud'], ['N', 50, 72, 92, 'lunettes'], ['I', 90, 92, 84, ''],
  ['A', 90, 88, 82, 'fleur'], ['S', 150, 96, 80, ''], ['O', 70, 100, 90, 'serviette'], ['E', 110, 86, 86, 'collier'],
  ['R', 180, 86, 80, 'lunettes'], ['S', 180, 97, 80, 'fleur'], ['A', 60, 82, 90, ''], ['G', 90, 88, 86, 'noeud']];
const lieu = (i) => [181 + (i % COL) * 229.3, 684 + Math.floor(i / COL) * 283], pince = (i) => { const [x, y] = lieu(i), [, a, d, l] = CRABES[i], S = [x + 14, y - 164]; return { S, A: vers(S, d - a / 2, l), B: vers(S, d + a / 2, l) }; };
const sorte = CRABES.map((_, i) => { const { S, A, B } = pince(i); return VERNIS.indexOf(nature(mesure(A, S, B))); });
const voisins = (i) => [i % COL ? i - 1 : -1, i % COL < COL - 1 ? i + 1 : -1, i - COL, i + COL].filter(j => j >= 0 && j < CRABES.length);
const CHEMIN = (() => { const P = [0]; for (;;) { const L = voisins(P.at(-1)).filter(j => sorte[j] === P.length % 4); if (!L.length) return P; if (L.length > 1) throw new Error('deux voisins possibles'); if (P.includes(L[0])) throw new Error('le chemin se mord la queue'); P.push(L[0]); } })();
export default { nom: 'Le salon des pinces', reponse: 'MASSAGE', dur: 1, maths: ['reconnaître un angle aigu, droit, obtus ou plat'], mecanisme: 'de voisin en voisin, dans l’ordre', monde: 'un salon de beauté pour crabes violonistes, vernis et bigoudis', source: '6e, chapitre 15',
  police: 'baloo-2', polices: ['lily-script-one'], C: { encre: '#4a1530', mur: '#cdeee6', rose: '#f6a5b4', corail: '#ee5d4a', or: '#e9b44c', creme: '#fff8ec', corr: '#0b6fb8' }, NB: { mur: '#ffffff', rose: '#ffffff', corail: '#ffffff', or: '#ffffff', creme: '#ffffff' },
  consigne: 'Commence au départ. Va de voisin en voisin, jamais en biais, dans l’ordre des flacons, et ainsi de suite. Écris les lettres du chemin.', pouce: 'Pose un coin de feuille dans la pince : s’ouvre-t-elle moins, autant, ou plus que lui ?',
  verifier: () => { if (sorte[0] !== 0) throw new Error('le départ doit être aigu'); if (CHEMIN.length !== 7) throw new Error('chemin de ' + CHEMIN.length); return CHEMIN.map(i => CRABES[i][0]).join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { A, F, Fr, Fv, Fq, T, D, O, C } = crayon(K, 4), n1 = K.n1, G = 'lily-script-one', VER = ['#7b5bd6', '#f2b632', '#1f9e8f', '#e2478b'];
    // Le mur menthe à rayures, le grand store du haut.
    let s = K.fond(c('mur')) + C(K.suite(15, i => K.p(`M${i * 76 - 20} -40V1640`, 'none', K.o(30, 'opacity=".5"', '#dff6f0'))).join(''));
    s += K.suite(12, i => F(`M${-60 + i * 98} -40H${38 + i * 98}V18Q${-11 + i * 98} 62 ${-60 + i * 98} 18Z`, i % 2 ? '#fff8ec' : '#ee5d4a', i % 2 ? '#ffffff' : '#dcdcdc')).join('');
    // L'enseigne, le numéro dans un miroir rond, la difficulté en petits flacons.
    s += K.t(68, 112, 'Le salon des pinces', 83, { F: G, a: 'start', f: nb ? '#fff' : c('corail'), halo: E, he: nb ? 8 : 12 });
    const flacon = (p) => F('M-9 -28H9L7 -8H-7Z', p ? '#4a1530' : '#fff8ec', p ? '#111' : '#ffffff', 3) + F('M-15 -8H15Q18 -8 18 -4V18Q18 24 12 24H-12Q-18 24 -18 18V-4Q-18 -8 -15 -8Z', p ? '#e2478b' : '#fff8ec', p ? '#111111' : '#ffffff', 3);
    s += K.ro(932, 112, 50, nb ? '#fff' : c('or'), K.o(4)) + K.ro(932, 112, 39, '#fff', K.o(3)) + K.t(932, 116, K.n, 42, { w: 800 }) + signes(K, 788, 110, 38, p => K.g(0, 0, flacon(p), .82));
    s += K.consigne(66, 156, 918, 176, { z: 42, w: 600, lh: 1.16, v: 'center', ls: -.5 });
    // ── Les quatre flacons couchés : leur bouchon montre le sens ; un ruban ramène au premier. ──
    const Y = 366, bx = (i) => 72 + i * 234;
    s += K.p(`M${bx(3) + 212} ${Y}H1000Q1012 ${Y} 1012 ${Y + 14}V${Y + 34}Q1012 ${Y + 48} 998 ${Y + 48}H54Q40 ${Y + 48} 40 ${Y + 34}V${Y + 14}Q40 ${Y} 52 ${Y}H62`, 'none', K.o(5, 'stroke-dasharray="2 13"')) + K.p(`M50 ${Y - 12}L64 ${Y}L50 ${Y + 12}`, 'none', K.o(5));
    s += VERNIS.map((t, i) => { const x = bx(i); return F(`M${x + 142} ${Y - 17}H${x + 158}V${Y + 17}H${x + 142}Z`, '#fff8ec') + F(`M${x + 156} ${Y - 21}L${x + 206} ${Y - 13}Q${x + 213} ${Y} ${x + 206} ${Y + 13}L${x + 156} ${Y + 21}Z`, '#4a1530', '#111111') + Fq(x - 2, Y - 37, 148, 74, VER[i], 17) + Fq(x + 6, Y - 30, 132, 60, '#ffffff', 11, '#ffffff', 2.6) + K.t(x + 72, Y + 3, t, 40, { w: 700 }); }).join('');
    // ── Trois banquettes, douze pinces en l'air. ──
    s += [0, 1, 2].map(r => { const y = 684 + r * 283; return Fq(46, y - 8, 958, 24, c('rose'), 11) + C(K.p(`M60 ${y - 1}H990`, 'none', K.o(4, 'opacity=".7"', '#ffd9df'))); }).join('');
    s += CRABES.map((q, i) => crabe(i)).join('');
    s += K.g(181, 706, F('M-86 -14H-20L0 -36L20 -14H86V34H-86Z', '#fff8ec') + K.t(0, 13, 'DÉPART', 40, { w: 800 }));
    // Le chemin de la solution.
    s += K.corr(CHEMIN.slice(1).map((j, k) => { const [a, b] = lieu(CHEMIN[k]), [u, v] = lieu(j), d = Math.hypot(u - a, v - b), dx = (u - a) / d, dy = (v - b) / d, P = [a + dx * 44, b - 48 + dy * 48], Q = [u - dx * 48, v - 48 - dy * 48]; return K.p(`M${M(P)}L${M(Q)}`, 'none', K.o(9, '', K.ROUGE)) + K.p(`M${M([Q[0] - dx * 20 - dy * 15, Q[1] - dy * 20 + dx * 15])}L${M(Q)}L${M([Q[0] - dx * 20 + dy * 15, Q[1] - dy * 20 - dx * 15])}`, 'none', K.o(9, '', K.ROUGE)); }).join('') + CHEMIN.map(i => { const [x, y] = lieu(i); return K.ro(x, y - 48, 46, 'none', K.o(7, '', K.ROUGE)); }).join(''));
    // Le comptoir et ses cases.
    s += A('M-40 1312H1090V1640H-40Z', c('rose'), '#ffffff') + K.p('M-40 1312H1090', 'none', K.o(5));
    return s + K.cases(1356, { cote: 104, jeu: 25, z: 80, dessin: (x, y, k) => Fq(x - 7, y - 7, k + 14, k + 14, c('or'), 24) + K.r(x, y, k, k, '#fff', 18, K.o(4)) }) + K.pied({ z: 20, w: 700 });
    /** Un crabe violoniste : sa carapace, ses pattes, une petite pince, et la grande levée au-dessus de la tête. */
    function crabe(i) { const [x, y] = lieu(i), [L, a, d, l, q] = CRABES[i], { S } = pince(i), f = ['#ee5d4a', '#f27f5e'][(i + Math.floor(i / 4)) % 2], ong = '#fff3df', P = (u, v) => `${n1(x + u)} ${n1(y + v)}`; let g = '';
      g += [-1, 1].map(k => [[62, -34, 96, -46, 92, -2], [54, -24, 84, -28, 74, -1], [42, -18, 62, -18, 54, 0]].map(([u, v, m, n, w, z]) => T(`M${P(k * u, v)}Q${P(k * m, n)} ${P(k * w, z)}`, 8, f, '#ffffff', 3.2)).join('')).join('');
      // Le bras, derrière les yeux, jusqu'à la charnière.
      g += T(`M${P(70, -60)}C${P(104, -84)} ${P(92, -128)} ${n1(S[0] + 12)} ${n1(S[1] + 20)}`, 20, f);
      g += T(`M${P(-66, -56)}Q${P(-98, -60)} ${P(-92, -84)}`, 9, f, '#ffffff', 3.2) + F(`M${P(-92, -82)}C${P(-112, -92)} ${P(-110, -116)} ${P(-94, -122)}Q${P(-98, -104)} ${P(-90, -98)}Q${P(-84, -106)} ${P(-86, -120)}C${P(-70, -110)} ${P(-74, -88)} ${P(-92, -82)}Z`, f, '#ffffff', 3.4);
      // Les yeux au bout de leurs tiges, la carapace, le sourire.
      g += [-42, 2].map((u, k) => T(`M${P(u * .7, -80)}L${P(u, -106)}`, 7, f, '#ffffff', 3) + (q === 'lunettes' ? Fr(x + u, y - 112, 17, '#4a1530', '#111111') : Fr(x + u, y - 112, 15, '#ffffff') + K.ro(x + u + 4, y - 114, 7, E, RIEN) + K.ro(x + u + 6.5, y - 117, 2.4, '#fff', RIEN) + D(`M${P(u - 12, -124)}l-5 -6M${P(u - 2, -128)}l-1 -8`, 3, E))).join('') + (q === 'lunettes' ? D(`M${P(-27, -114)}Q${P(-20, -119)} ${P(-13, -114)}`, 4, E) + C([-42, 2].map(u => K.p(`M${P(u - 8, -116)}l7 -6`, 'none', K.o(3, '', '#fff'))).join('')) : '');
      g += F(`M${P(-84, -52)}C${P(-76, -98)} ${P(76, -98)} ${P(84, -52)}C${P(82, -18)} ${P(44, -6)} ${P(0, -6)}C${P(-44, -6)} ${P(-82, -18)} ${P(-84, -52)}Z`, f) + O(`M${P(-66, -62)}C${P(-54, -88)} ${P(-10, -90)} ${P(6, -87)}C${P(-22, -82)} ${P(-48, -74)} ${P(-66, -62)}Z`, '#ffffff', 'opacity=".35"');
      if (q === 'noeud') g += F(`M${P(-18, -88)}L${P(-46, -102)}V${n1(y - 72)}ZM${P(-18, -88)}L${P(8, -102)}V${n1(y - 72)}Z`, '#e2478b', '#dddddd', 3.2) + Fr(x - 18, y - 88, 7, '#e2478b', '#dddddd', 3);
      if (q === 'fleur') g += K.suite(5, k => Fr(...vers([x - 62, y - 74], 90 + k * 72, 10), 8, '#fff8ec', '#ffffff', 3)).join('') + Fr(x - 62, y - 74, 6, '#f2b632', '#dddddd', 3);
      if (q === 'collier') g += K.suite(9, k => { const t = 205 + k * 16.2, p = [x + 72 * Math.cos(t * Math.PI / 180) * -1, y - 40 - 38 * Math.sin(t * Math.PI / 180) * -1]; return Fr(p[0], p[1] - 6, 5.6, '#fff8ec', '#ffffff', 2.6); }).join('');
      if (q === 'serviette') g += F(`M${P(-70, -118)}C${P(-76, -158)} ${P(-54, -172)} ${P(-26, -168)}C${P(4, -166)} ${P(20, -150)} ${P(20, -120)}Q${P(-24, -134)} ${P(-70, -118)}Z`, '#ffffff', '#ffffff', 3.6) + D(`M${P(-58, -126)}Q${P(-38, -154)} ${P(-4, -158)}M${P(-34, -130)}Q${P(-8, -148)} ${P(14, -142)}`, 3, '#d98fa0', '#999');
      g += K.ro(x, y - 48, 39, '#fff', K.o(4)) + K.t(x, y - 45, L, 47, { w: 800 });
      // La grande pince. Ses deux lames bombent vers le dehors ; leurs bords droits font l'angle.
      const lame = (k) => { const D0 = d + k * a / 2, u = vers([0, 0], D0, 1), n = vers([0, 0], D0 + k * 90, 1), p = (t, h) => M([S[0] + u[0] * l * t + n[0] * h, S[1] + u[1] * l * t + n[1] * h]), t = `M${M(S)}L${p(1, 0)}C${p(.92, 24)} ${p(.55, 34)} ${p(.2, 32)}Q${p(-.12, 30)} ${p(-.2, 8)}Z`; return F(t, f) + K.dans('l' + i + (k > 0 ? 'g' : 'd'), `<path d="${t}"/>`, F(`M${p(.68, -8)}L${p(.62, 44)}L${p(1.2, 44)}L${p(1.2, -8)}Z`, ong, '#d8d8d8', 3)) + K.p(t, 'none', K.o(4)); };
      const { A: U, B: V } = pince(i);
      g += K.p(secteur(S, 56, d - a / 2, d + a / 2), nb ? '#fff' : '#ffe58a', RIEN) + lame(1) + lame(-1) + Fr(S[0] - vers([0, 0], d, 9)[0], S[1] - vers([0, 0], d, 9)[1], 17, f) + K.p(secteur(S, 44, d - a / 2, d + a / 2), nb ? '#fff' : '#ffe58a', RIEN);
      return g + K.p(`M${M(U)}L${M(S)}L${M(V)}`, 'none', K.o(6)) + code(K, S, d - a / 2, d + a / 2, { r: 44, q: 30 }) + K.ro(...S, 5, E, RIEN); } },
  etapes: ['Aigu : moins ouvert qu’un angle droit. Obtus : plus ouvert. Plat : les deux lames sont dans le prolongement l’une de l’autre. L’angle droit porte son petit carré.', 'Du départ : M (aigu), A (droit), S (obtus), S (plat), puis on recommence, A (aigu), G (droit), E (obtus). Aucun voisin du E n’a la pince plate : c’est fini.', 'Après le vernis, un MASSAGE !'] };

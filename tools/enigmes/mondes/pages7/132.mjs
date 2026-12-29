// LA PENDERIE DU ZÈBRE — huit cintres : la barre est-elle à coup sûr parallèle au bas ? Oui si le codage ou les longueurs disent que ses DEUX bouts sont des milieux.
// Les pièges : un seul milieu (2) ; deux longueurs égales prises sur deux côtés différents, AM = AN (4) ; 15 et 16 (7). Leurs barres penchent d'un ou deux degrés, mais l'œil n'y voit rien : c'est le codage qui parle.
// Unicité : verifier() lit le codage de chaque cintre, puis mesure le dessin : milieu codé, milieu dessiné ; barre sûre, barre parallèle ; barre pas sûre, barre qui penche.
import { RIEN, chemin, crayon, dist, estMilieu, exige, mil, ombre, paralleles, pastille, penche, signes, suite, titre, traits } from '../outils-7-14.mjs';
// A, B, C : le cintre autour de son crochet ; m et n : où sont les bouts de la barre sur [AB] et [AC] ; cotes : [AM, MB, AN, NC], un nombre de petits traits, { l: 20 } une longueur, 0 rien.
const l = (v) => ({ l: v }), CX = [[180, 413, 646, 879], [170, 396, 626, 850]], CY = [446, 822];
const T = [
  { L: 'E', B: [-100, 134], C: [96, 134], c: [1, 1, 2, 2] }, { L: 'U', B: [-96, 134], C: [100, 134], n: .47, c: [1, 1, 0, 0] }, { L: 'V', B: [-98, 134], C: [98, 134], c: [1, 1, 1, 1] }, { L: 'G', B: [-86, 134], C: [104, 134], n: .4687, c: [1, 0, 1, 0] },
  { L: 'I', B: [-100, 120], C: [70, 134], c: [l(20), l(20), l(19), l(19)] }, { L: 'E', B: [-96, 134], C: [102, 134], c: [3, 3, 1, 1] }, { L: 'D', B: [-98, 134], C: [80, 134], n: 15 / 31, c: [l(16), l(16), l(15), l(16)] }, { L: 'R', B: [-84, 134], C: [100, 134], c: [2, 2, l(18), l(18)] }];
{ const q = T[4]; const h = 134, k = 156 / 40; const b = Math.sqrt((40 * k) ** 2 - h * h), c = Math.sqrt((38 * k) ** 2 - h * h); q.B = [-b, h]; q.C = [c, h]; const r = T[6], j = 158 / 32; r.B = [-Math.sqrt((32 * j) ** 2 - h * h), h]; r.C = [Math.sqrt((31 * j) ** 2 - h * h), h]; const g = T[3]; g.n = .5 * dist([0, 0], g.B) / dist([0, 0], g.C); }
const pts = (t) => { const A = [0, 0]; return { A, B: t.B, C: t.C, M: mil(A, t.B, t.m ?? .5), N: mil(A, t.C, t.n ?? .5) }; };
const memes = (a, b) => typeof a === 'object' ? a.l === b.l : a !== 0 && a === b;
const sur = (t, i) => { const { A, B, C, M, N } = pts(t), [a, b, c, d] = t.c, deux = memes(a, b) && memes(c, d); exige(!memes(a, b) || estMilieu(M, A, B), 'milieu M du cintre ' + (i + 1)); exige(!memes(c, d) || estMilieu(N, A, C), 'milieu N du cintre ' + (i + 1)); if (memes(a, c)) exige(Math.abs(dist(A, M) - dist(A, N)) < .5, 'AM = AN'); const long = [[A, M, a], [M, B, b], [A, N, c], [N, C, d]].filter(x => typeof x[2] === 'object').map(([P, Q, v]) => dist(P, Q) / v.l); exige(long.every(v => Math.abs(v / long[0] - 1) < .02), 'longueurs du cintre ' + (i + 1)); const p = penche(M, N, B, C); exige(deux ? paralleles(M, N, B, C) : p > .4 && p < 4, `cintre ${i + 1} : ${p.toFixed(2)}°`); return deux; };
export default { nom: 'La penderie du zèbre', reponse: 'EVIER', dur: 1, maths: ['droite des milieux : reconnaître quand on peut conclure « parallèles »'], mecanisme: 'le codage suffit-il à conclure ?', monde: 'la penderie d’un zèbre : huit cintres, huit pantalons, et rien que des rayures', source: '4e, chapitre 14',
  police: 'zen-maru-gothic', polices: ['chango'], C: { encre: '#2a1a35', fond: '#ffc2d4', fond2: '#ffb0c7', bois: '#e2a15c', bois2: '#c57f3e', laiton: '#f7c948', creme: '#fff7ec', prune: '#6b2d5c', tiroir: '#8a3f74', nez: '#5d4a66', corr: '#d3123f' }, NB: { fond: '#ffffff', fond2: '#ffffff', bois: '#ffffff', bois2: '#ffffff', laiton: '#ffffff', creme: '#ffffff', prune: '#ffffff', tiroir: '#ffffff', nez: '#bbbbbb' },
  consigne: 'Un pantalon tient si la barre est parallèle au bas du cintre. D’après le codage, quels cintres sont sûrs ? Écris leurs lettres, ligne par ligne.', pouce: 'Pour chaque cintre : le codage dit-il que les DEUX bouts de la barre sont des milieux ?',
  verifier: () => T.filter(sur).map(t => t.L).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, CH = 'chango', cr = crayon(K, 4.6), { F, Fr, Fv, Fq, D, C, oeil } = cr, noir = nb ? '#111111' : E;
    let s = K.fond(c('fond')) + C(suite(12, i => K.r(-30 + i * 96, -30, 48, 1300, c('fond2'), 0, RIEN)).join(''));
    s += titre(K, 69, 108, 'La penderie du zèbre', 55, { F: CH, a: 'start', f: c('prune'), bord: c('creme'), be: 13, ombre: E, dx: 5, dy: 6 });
    s += Fr(934, 108, 48, c('laiton'), '#ffffff', 5) + K.t(934, 110, K.n, 45, { w: 900 });
    const dur = () => signes(K, 116, 1268, 74, (p) => D('M0 -14C0 -30 16 -28 12 -18C10 -12 0 -12 0 -2', 4.4) + F('M0 -2L30 20H-30Z', p ? (nb ? '#111111' : c('laiton')) : c('tiroir'), p ? '#111111' : '#ffffff', 4.4));
    s += K.consigne(66, 162, 918, 212, { z: 42, w: 500, lh: 1.16 });
    // ── Les deux tringles, et les cintres. ──
    s += CY.map(y => K.p(`M-40 ${y - 44}H1090`, 'none', K.o(20)) + K.p(`M-40 ${y - 44}H1090`, 'none', K.o(11, '', c('laiton')))).join('');
    s += T.map((t, i) => cintre(t, i, CX[i >> 2][i % 4], CY[i >> 2])).join('');
    s += K.t(66, 1154, 'Les longueurs sont en centimètres.', 36, { a: 'start', w: 500 });
    // ── Le tiroir aux cases, et le propriétaire. ──
    s += F('M-40 1196H1090V1640H-40Z', c('prune'), '#ffffff', 5) + Fq(56, 1226, 650, 262, c('tiroir'), 18, '#ffffff', 5) + Fv(560, 1266, 74, 14, c('laiton')) + D('M500 1266H620', 3) + dur();
    s += K.g(858, 1490, zebre(), .95) + F('M700 1500H1090V1640H700Z', c('prune'), '#ffffff', 0).replace(/stroke="[^"]*"/, 'stroke="none"') + D('M716 1500H1090', 5);
    s += K.cases(1316, { cote: 106, jeu: 14, x: 381, rx: 12, z: 80, dessin: (x, y, q) => K.r(x, y, q, q, '#fff', 12, K.o(5)) });
    return s + K.pied({ w: 700, z: 20, f: nb ? '#111' : c('creme') });
    /** Un cintre : le crochet, le triangle de bois, la barre, le pantalon plié dessus, le codage et la lettre. */
    function cintre(t, i, X, Y) { const { A, B, C: G, M, N } = pts(t), k = mil(M, N), bois = (d, e) => K.p(d, 'none', K.o(e + 8)) + K.p(d, 'none', K.o(e, '', c('bois'))), dd = (P) => P.map(p => p.join(' ')).join('L'); let g = D('M0 0V-22C0 -34 24 -32 24 -50A18 18 0 0 0 -12 -52', 12) + D('M0 0V-22C0 -34 24 -32 24 -50A18 18 0 0 0 -12 -52', 5, nb ? '#ffffff' : '#e8e6ee', '#ffffff');
      g += K.g(k[0], k[1], pantalon(i), 1) + bois(`M${dd([M, N])}`, 7) + bois(`M${dd([A, B, G])}Z`, 12);
      const demi = [[A, M], [M, B], [A, N], [N, G]];
      g += t.c.map((v, j) => { const [P, Q] = demi[j]; if (!v) return ''; if (typeof v === 'number') return traits(K, P, Q, v, { h: 19, e: 12, pas: 13, f: nb ? '#ffffff' : c('creme') }) + traits(K, P, Q, v, { h: 17, e: 5, pas: 13 }); const m = mil(P, Q), q = j < 2 ? -1 : 1; return K.t(m[0] + q * 18, m[1] - 9, v.l, 37, { w: 900, a: j < 2 ? 'end' : 'start', halo: nb ? '#ffffff' : c('fond2'), he: 8 }); }).join('');
      g += pastille(K, k[0], 218, t.L, 32, { f: c('laiton'), z: 46, w: 900, dy: 0 });
      if (sur(t, i)) g += K.corr(K.ro(k[0], 218, 42, 'none', K.o(13, '', '#ffffff')) + K.ro(k[0], 218, 42, 'none', K.o(8, '', nb ? '#555' : K.ROUGE))); else g += K.corr([15, 8].map((e, q) => K.p(`M${k[0] - 52} 166L${k[0] - 27} 191M${k[0] + 27} 245L${k[0] + 52} 270M${k[0] + 52} 166L${k[0] + 27} 191M${k[0] - 27} 245L${k[0] - 52} 270`, 'none', K.o(e, '', q ? nb ? '#555' : K.ROUGE : '#ffffff'))).join(''));
      return K.g(X - (B[0] + G[0]) / 2, Y, g); }
    /** Un pantalon rayé, plié sur la barre. */
    function pantalon(i) { const d = 'M-34 0H34L44 212H8L0 74L-8 212H-44Z', r = suite(9, j => `M-60 ${12 + j * 24 + (i % 3) * 3}Q-30 ${2 + j * 24} 0 ${14 + j * 24}T60 ${10 + j * 24}v11Q30 ${26 + j * 24} 0 ${25 + j * 24}T-60 ${24 + j * 24}Z`).join(''); return K.p(d, c('creme'), RIEN) + K.dans('pant' + i, `<path d="${d}"/>`, K.p(r, nb ? '#c8c8c8' : E, RIEN)) + K.p(d, 'none', K.o(4.6)); }
    /** Le zèbre, de face, accoudé, perplexe. */
    function zebre() { const W = c('creme'), Z = nb ? '#333333' : E; let g = '';
      const corps = 'M-104 20C-110 -40 -70 -66 0 -66S110 -40 104 20Z', tete = 'M-62 -232C-70 -278 -40 -306 0 -306S70 -278 62 -232C58 -196 50 -170 48 -140C46 -100 28 -80 0 -80S-46 -100 -48 -140C-50 -170 -58 -196 -62 -232Z';
      g += F(corps, W) + K.dans('zc', `<path d="${corps}"/>`, K.p('M-120 -10Q-70 -20 -40 -70L-20 -70Q-50 0 -120 14ZM120 -10Q70 -20 40 -70L20 -70Q50 0 120 14ZM-60 30Q-20 0 -8 -70H8Q20 0 60 30H36Q10 10 0 -20Q-10 10 -36 30Z', Z, RIEN)) + K.p(corps, 'none', K.o(4.6));
      g += [-1, 1].map(q => F(`M${q * 34} -286C${q * 36} -330 ${q * 70} -356 ${q * 88} -346C${q * 98} -316 ${q * 78} -276 ${q * 56} -262Z`, W) + K.p(`M${q * 50} -288C${q * 54} -314 ${q * 70} -330 ${q * 80} -330C${q * 82} -308 ${q * 72} -288 ${q * 60} -276Z`, nb ? '#cccccc' : c('fond2'), K.o(3))).join('');
      g += F(tete, W) + K.dans('zt', `<path d="${tete}"/>`, K.p([-1, 1].map(q => `M${q * 80} -262Q${q * 44} -262 ${q * 26} -284L${q * 34} -292Q${q * 50} -276 ${q * 80} -280ZM${q * 80} -214Q${q * 52} -206 ${q * 40} -186Q${q * 56} -190 ${q * 80} -194ZM${q * 80} -176Q${q * 46} -174 ${q * 28} -154Q${q * 48} -156 ${q * 80} -160Z`).join('') + 'M-7 -256L0 -190L7 -256ZM-22 -250L-10 -196L-13 -250ZM22 -250L10 -196L13 -250Z', Z, RIEN)) + K.p(tete, 'none', K.o(4.6));
      g += F('M-46 -132C-44 -96 -28 -78 0 -78S44 -96 46 -132C30 -146 -30 -146 -46 -132Z', c('nez'), '#bbbbbb') + [-1, 1].map(q => K.ov(q * 18, -122, 7, 5, nb ? '#ffffff' : E, RIEN)).join('') + D('M-18 -98Q2 -106 18 -96', 4.4, nb ? '#111' : c('creme'));
      g += F('M-24 -290C-30 -330 -20 -356 -12 -362L-6 -344L4 -372L12 -344L24 -360C32 -340 30 -310 24 -290Q0 -276 -24 -290Z', Z, '#777777');
      g += oeil(-31, -226, 17, -1, .5) + oeil(31, -226, 17, -1, .5) + D('M-50 -254Q-34 -264 -18 -254M16 -262Q34 -272 50 -258', 5);
      // Le sabot contre la joue : il réfléchit.
      g += K.p('M104 8C124 -40 104 -96 70 -118', 'none', K.o(42)) + K.p('M104 8C124 -40 104 -96 70 -118', 'none', K.o(33, '', W)) + K.p('M88 -22L128 -34M90 -58L124 -78', 'none', K.o(9, '', Z)) + F('M58 -106L46 -132L76 -150L94 -124Z', c('nez'), '#777777');
      return g; } },
  etapes: ['La barre est parallèle au bas si elle joint les milieux des deux côtés. C’est sûr pour E, V, I, E et R.', 'Cintre U : on ne connaît qu’un milieu. Cintre G : les deux longueurs égales sont sur deux côtés différents, cela ne donne aucun milieu. Cintre D : 15 cm et 16 cm, le bout de droite n’est pas un milieu. Le mot est EVIER.'] };

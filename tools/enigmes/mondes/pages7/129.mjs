// VITRINES DANS LE NOIR — six vitrines ABCD, croquis faits dans le noir. On décide d'abord si c'est un parallélogramme (côtés opposés égaux, deux côtés parallèles et égaux, diagonales de même milieu), puis si un angle est droit (triangle ABC, le test de Pythagore).
// Les pièges : la vitrine 3 a deux angles droits (deux triangles 9, 12, 15) et n'est pas un parallélogramme ; la 5 a des diagonales égales et n'en est pas un non plus ; les croquis mentent exprès. La consigne garantit des côtés qui ne se croisent pas : sans cela, ABCD croisé aurait aussi ses côtés opposés égaux.
// Unicité : verifier() lit les données ÉCRITES, prouve ou réfute « parallélogramme », puis teste l'angle en B ; il refuse une vitrine dont on ne saurait rien dire. Les 729 suites de réponses ont été passées au dictionnaire : aucun autre mot, colonnes entières comprises.
import { RIEN, alea, boucle, crayon, exige, n1, pastille, signes, suite, titre } from '../outils-7-13.mjs';
/** Une vitrine : ses données écrites, son croquis (faux) [A, B, C, D], les deux diagonales ou une seule, ses trois lettres. */
const V = [
  { t: ['AB = CD = 7', 'BC = AD = 9', 'AC = 11'], q: [[24, 26], [150, 12], [160, 140], [12, 128]], L: 'TMD' },
  { t: ['O est le milieu de', '[AC] et de [BD].', 'AB = 12, BC = 9', 'AC = 15'], q: [[40, 14], [156, 40], [124, 150], [8, 122]], bd: 1, L: 'UCS' },
  { t: ['AB = AD = 9', 'CB = CD = 12', 'AC = 15'], q: [[14, 24], [158, 18], [156, 132], [18, 138]], L: 'BSF' },
  { t: ['(AB) // (CD)', 'AB = CD = 5', 'BC = 12, AC = 14'], q: [[18, 20], [160, 22], [154, 136], [12, 134]], L: 'IFT' },
  { t: ['(AB) // (CD)', 'AB = 10, CD = 6', 'AC = BD'], q: [[16, 18], [156, 24], [160, 138], [14, 132]], bd: 1, L: 'OHI' },
  { t: ['AB = CD = 8', 'BC = AD = 15', 'AC = 17'], q: [[44, 10], [150, 34], [164, 146], [8, 118]], L: 'NVG' }];
const nom = (s) => [...s].sort().join('');
/** Ce que disent les données : les longueurs, les côtés parallèles, le milieu commun, les longueurs égales sans valeur. */
const lues = ({ t }) => { const s = t.join(' ; '), l = {}, eg = []; for (const m of s.matchAll(/((?:[A-D]{2} = )+)(\d+)/g)) for (const [n] of m[1].matchAll(/[A-D]{2}/g)) l[nom(n)] = +m[2]; for (const m of s.matchAll(/([A-D]{2}) = ([A-D]{2})(?! = )/g)) if (!(nom(m[1]) in l)) eg.push([nom(m[1]), nom(m[2])]); return { l, eg, par: /\(AB\) \/\/ \(CD\)/.test(s), milieu: /milieu de \[AC\] et de \[BD\]|milieu de ; \[AC\] et de \[BD\]/.test(s) }; };
/** 0 : rectangle ; 1 : parallélogramme, pas rectangle ; 2 : ni l'un ni l'autre. */
const verdict = (v, i) => { const { l, par, milieu } = lues(v), oui = milieu || (l.AB && l.AB === l.CD && ((l.BC && l.BC === l.AD) || par)), non = (l.AB && l.CD && l.AB !== l.CD) || (l.BC && l.AD && l.BC !== l.AD); exige(!!oui !== !!non, 'vitrine ' + (i + 1) + ' : parallélogramme ou pas ?'); if (non) return 2; exige(l.AB && l.BC && l.AC, 'le triangle ABC de la vitrine ' + (i + 1)); return l.AB ** 2 + l.BC ** 2 === l.AC ** 2 ? 0 : 1; };
export default { nom: 'Vitrines dans le noir', reponse: 'MUFFIN', dur: 3, maths: ['prouver qu’un quadrilatère est un parallélogramme, puis (ou pas) un rectangle'], mecanisme: 'six croquis menteurs, trois verdicts', monde: 'un plan bleu de bijouterie, griffonné dans le noir, et un panda monte-en-l’air trop lourd pour son câble', source: '4e, chapitre 13',
  police: 'barlow-condensed', polices: ['saira-stencil-one', 'patrick-hand'], C: { encre: '#0d1f4a', bleu: '#1d4fb0', bleu2: '#2a60c6', case: '#17439a', trait: '#ffffff', jaune: '#ffd84a', creme: '#fffdf2', gris: '#dfe6f5', noir: '#232842', rouge: '#ff5b57', corr: '#d3123f' },
  NB: { bleu: '#ffffff', bleu2: '#e4e4e4', case: '#ffffff', trait: '#111111', jaune: '#ffffff', creme: '#ffffff', gris: '#ffffff', noir: '#8a8a8a', rouge: '#cccccc' },
  consigne: 'Six vitrines ABCD, dessinées à main levée dans le noir. Leurs côtés ne se croisent pas ; pour le reste le dessin ment, crois les données. Que peux-tu prouver : rectangle, parallélogramme seulement, ou ni l’un ni l’autre ? Écris la lettre de ta réponse.',
  pouce: 'D’abord : est-ce un parallélogramme ? Ensuite seulement : l’angle en B est-il droit ?',
  verifier: () => V.map((v, i) => v.L[verdict(v, i)]).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, SA = 'saira-stencil-one', PH = 'patrick-hand', Tr = c('trait'), cr = crayon(K, 4.4), { F, Fr, Fv, Fq, C, D, T, oeil } = cr;
    const li = (d, e = 4, q = '') => K.p(d, 'none', K.o(e, q, Tr));
    let s = K.fond(c('bleu')) + K.p(suite(28, i => `M${-15 + i * 40} -40V1640`).join('') + suite(42, i => `M-40 ${-15 + i * 40}H1100`).join(''), 'none', K.o(1.8, '', nb ? '#eeeeee' : c('bleu2')));
    // ── Le titre, le tampon du numéro, la difficulté. ──
    s += titre(K, 70, 122, 'Vitrines', 92, { F: SA, a: 'start', f: c('trait') }) + titre(K, 70, 212, 'dans le noir', 72, { F: SA, a: 'start', f: c('jaune') });
    s += K.g(616, 116, K.ro(0, 0, 58, 'none', K.o(6, '', Tr)) + K.ro(0, 0, 47, 'none', K.o(2.6, '', Tr)) + K.t(0, 3, K.n, 50, { w: 800, f: Tr }), 1, -9) + signes(K, 558, 212, 58, (p) => K.p('M-24 -7L-13 -19H13L24 -7L0 20Z', p ? (nb ? '#666666' : c('jaune')) : nb ? '#ffffff' : c('bleu'), K.o(3.8, '', Tr)) + K.p('M-24 -7H24M-9 -7L0 18L9 -7L0 -19Z', 'none', K.o(2.6, '', p ? (nb ? '#ffffff' : E) : Tr)));
    s += panda(846, 150);
    s += K.consigne(66, 268, 918, 160, { z: 33, w: 600, lh: 1.17, f: Tr });
    // ── Les six vitrines. ──
    s += V.map((v, i) => vitrine(v, i, 60 + (i % 2) * 472, 444 + Math.floor(i / 2) * 284)).join('');
    // ── Le brouillon et la réponse. ──
    s += Fq(60, 1298, 418, 190, c('creme'), 10) + K.t(78, 1320, 'brouillon', 28, { a: 'start', w: 600, f: nb ? '#777777' : '#7a7f95' });
    s += K.cases(1376, { cote: 76.5, jeu: 6.5, x: 741, rx: 8, z: 64, dessin: (x, y, q, i) => K.r(x, y, q, q, '#ffffff', 8, K.o(4.4)) + pastille(K, x + 38, y - 30, i + 1, 22, { f: c('jaune'), z: 34, w: 800, dy: 1 }) });
    return s + K.pied({ w: 600, z: 21, f: Tr });
    /** Un trait à main levée : il hésite, il déborde, il repasse. */
    function main([x0, y0], [x1, y1], g, e = 4.2, f = Tr) { const q = alea(g), L = Math.hypot(x1 - x0, y1 - y0), u = [(x1 - x0) / L, (y1 - y0) / L], N = 7, un = (dep, am) => { let d = ''; for (let i = 0; i <= N; i++) { const t = (i / N) * (L + 2 * dep) - dep, h = q(-am, am); d += (i ? 'L' : 'M') + `${n1(x0 + u[0] * t - u[1] * h)} ${n1(y0 + u[1] * t + u[0] * h)}`; } return d; }; const adoucir = (d) => { const P = d.slice(1).split('L').map(p => p.split(' ').map(Number)); let r = `M${P[0].join(' ')}`; for (let i = 1; i < P.length - 1; i++) r += `Q${P[i].join(' ')} ${n1((P[i][0] + P[i + 1][0]) / 2)} ${n1((P[i][1] + P[i + 1][1]) / 2)}`; return r + `L${P.at(-1).join(' ')}`; }; return K.p(adoucir(un(7, 3)), 'none', K.o(e, '', f)) + K.p(adoucir(un(3, 3.4)), 'none', K.o(e * .5, '', f)); }
    function vitrine(v, i, x, y) { const w = 458, h = 272, k = verdict(v, i), Q = v.q.map(([a, b]) => [x + 36 + a * .88, y + 58 + b * 1.06]), [A, B, C1, D1] = Q, O = [0, 1].map(j => (A[j] + B[j] + C1[j] + D1[j]) / 4);
      let g = K.r(x, y, w, h, c('case'), 10, K.o(4.4, '', Tr));
      g += [[A, B], [B, C1], [C1, D1], [D1, A]].map(([p, q], j) => main(p, q, 11 + i * 10 + j)).join('') + main(A, C1, 90 + i, 3) + (v.bd ? main(B, D1, 70 + i, 3) : '');
      g += Q.map((p, j) => { const l = Math.hypot(p[0] - O[0], p[1] - O[1]); return K.t(p[0] + (p[0] - O[0]) / l * 25, p[1] + (p[1] - O[1]) / l * 25 + 2, 'ABCD'[j], 38, { F: PH, f: Tr }); }).join('');
      if (i === 1) { const u = croise(A, C1, B, D1); g += K.t(u[0] + 3, u[1] - 25, 'O', 34, { F: PH, f: Tr }); }
      g += pastille(K, x + 18, y + 12, i + 1, 25, { f: c('jaune'), z: 38, w: 800, dy: 1 });
      const X = x + 222, n = v.t.length; g += v.t.map((t, j) => K.t(X, y + 28 + j * 32 + (4 - n) * 9, t, 31, { a: 'start', w: 600, f: Tr })).join('') + li(`M${X - 6} ${y + 146}H${x + w - 14}`, 2.4, 'stroke-dasharray="2 9"');
      return g + [['rectangle'], ['parallélogramme', 'seulement'], ['ni l’un ni l’autre']].map((t, j) => { const Y = y + [166, 207, 249][j]; return t.map((u, m) => K.t(X, Y + 1 + (t.length > 1 ? m * 25 - 12.5 : 0), u, 28.5, { a: 'start', w: 600, f: Tr })).join('') + pastille(K, x + w - 28, Y, v.L[j], 18, { z: 30, w: 800, dy: 1, e: 3 }) + (j === k ? K.corr(K.ro(x + w - 28, Y, 21.5, 'none', K.o(10, '', '#ffffff')) + K.ro(x + w - 28, Y, 21.5, 'none', K.o(6, '', nb ? '#555' : K.ROUGE))) : ''); }).join(''); }
    function croise(P, Q, R, S) { const a = [Q[0] - P[0], Q[1] - P[1]], b = [S[0] - R[0], S[1] - R[1]], t = ((R[0] - P[0]) * b[1] - (R[1] - P[1]) * b[0]) / (a[0] * b[1] - a[1] * b[0]); return [P[0] + a[0] * t, P[1] + a[1] * t]; }
    /** Le panda, descendu du plafond au bout d'un câble. Il est très discret. Le câble, moins. */
    function panda(x, y) { const N = c('noir'), W = '#ffffff'; let g = K.p('M20 -240V-46M14 -240V-46', 'none', K.o(3, '', Tr));
      // Quatre pattes bien séparées, chacune cernée de clair : et toutes cherchent le sol.
      const patte = (d, z, [a, b], r) => K.p(d, 'none', K.o(z + 17, '', nb ? '#ffffff' : '#ffffff')) + T(d, z, N, '#8a8a8a') + [-7, 0, 7].map(k => D(`M${a + k * r[0]} ${b + k * r[1]}l${r[1] * 6} ${-r[0] * 6}`, 2.8, '#ffffff', '#ffffff')).join('');
      g += patte('M84 -6C116 8 130 32 134 62', 24, [134, 62], [-1, .1]) + patte('M60 16C72 36 74 56 68 82', 24, [68, 82], [-1, 0]) + patte('M6 18C14 40 14 58 6 84', 24, [6, 84], [-1, 0]) + patte('M-26 14C-34 40 -48 58 -70 78', 24, [-70, 78], [-.8, -.6]);
      const corps = boucle([[-54, -34], [6, -52], [70, -40], [98, -4], [74, 26], [6, 36], [-50, 22]]); g += K.dans('pull', `<path d="${corps}"/>`, K.p(corps, W, RIEN) + suite(6, i => K.r(-52 + i * 28, -70, 14, 130, nb ? '#cccccc' : c('rouge'), 0, RIEN)).join('')) + K.p(corps, 'none', K.o(4.6));
      g += D('M6 -52C-2 -20 0 10 8 36', 10) + D('M6 -52C-2 -20 0 10 8 36', 4, c('jaune'), '#ffffff') + Fr(17, -52, 8, c('jaune'), '#ffffff', 3.4);
      // La tête, de face : les yeux de celui qui entend le câble craquer.
      g += [-1, 1].map(q => Fr(-76 + q * 42, -48, 19, N, '#8a8a8a')).join('') + F(boucle([[-76, -66], [-32, -48], [-18, -6], [-36, 32], [-76, 46], [-116, 32], [-134, -6], [-120, -48]]), W);
      g += [-1, 1].map(q => K.g(-76 + q * 24, -8, Fv(0, 0, 18, 22, N, '#8a8a8a', 3), 1, q * 24) + K.ro(-76 + q * 22, -9, 11, W, K.o(2.6)) + K.ro(-76 + q * 22, -5, 5, E, RIEN)).join('') + F('M-85 11H-67L-76 20Z', E, '#111111', 2.6) + D('M-84 31Q-76 24 -68 31', 3.6);
      g += F('M-128 -34C-124 -78 -28 -78 -24 -34Q-76 -54 -128 -34Z', N, '#8a8a8a') + Fr(-76, -58, 12, c('jaune'), '#ffffff', 3.6) + K.p('M-76 -80V-92M-98 -74L-107 -83M-54 -74L-45 -83', 'none', K.o(4, '', nb ? '#111' : c('jaune')));
      return K.g(x, y, g, 1.04); } },
  etapes: ['1 : c’est un parallélogramme, mais 49 + 81 = 130, pas 121 (M). 2 : les diagonales ont le même milieu, et 144 + 81 = 225 = 15² : rectangle (U). 3 : AB et CD diffèrent ; les deux angles droits, en B et en D, ne suffisent pas (F).', '4 : (AB) et (CD) sont parallèles et AB = CD, mais 25 + 144 = 169, pas 196 (F). 5 : AB et CD diffèrent, même si AC = BD (I). 6 : côtés opposés égaux, et 64 + 225 = 289 = 17² : rectangle (N). Le mot est MUFFIN.'] };

// HAUTE VOLTIGE — cinq trapèzes doubles. La petite barre joint les milieux des deux cordes : elle mesure la moitié de la grande. Une longueur est écrite, l'autre se cache.
// Les pièges : prendre la moitié quand il faut le double (et l'inverse) ; se servir de la corde de 12 m, qui ne dit rien de la petite barre. Toutes ces erreurs ont une lettre, et aucune suite d'erreurs ne forme un mot.
// Unicité : verifier() relit les milieux et les longueurs sur le dessin (tous les trapèzes sont à la même échelle), et cherche la longueur cachée sur le filet : elle n'y est qu'une fois.
import { RIEN, aLEchelle, chemin, crayon, dist, estMilieu, etoile, exige, mil, paralleles, pastille, seul, signes, titre, tourne, traits } from '../outils-7-14.mjs';
import { nb as ecrit } from '../maths.mjs';
const PM = 26; // points par mètre, sur toute la page
// g : la grande barre, h : la hauteur du triangle, d : de combien le sommet est décalé, a : le balancement, dite : la barre dont la longueur est écrite.
const T = [
  { g: 7, h: 206, d: 0, a: 9, A: [172, 436], dite: 'p' }, { g: 6, h: 200, d: 14, a: -5, A: [470, 436], dite: 'g' }, { g: 9, h: 206, d: -26, a: 5, A: [842, 436], dite: 'g' },
  { g: 10, h: 236, d: 20, a: -4, A: [276, 742], dite: 'p' }, { g: 11, h: Math.sqrt(312 ** 2 - 143 ** 2), d: 0, a: 4, A: [652, 728], dite: 'g', corde: 12 }];
const figure = ({ g, h, d, a, A }) => { const P = (x, y) => tourne([A[0] + x, A[1] + y], a, A), B = P(-g * PM / 2 + d, h), C = P(g * PM / 2 + d, h); return { A, B, C, M: mil(A, B), N: mil(A, C) }; };
const FILET = [[1.75, 'G'], [2.5, 'C'], [3, 'A'], [4.5, 'Q'], [5.5, 'E'], [6, 'D'], [7, 'L'], [10, 'U'], [12, 'H'], [18, 'M'], [22, 'N']];
const longueur = (t, i) => { const { A, B, C, M, N } = figure(t); exige(estMilieu(M, A, B) && estMilieu(N, A, C) && paralleles(M, N, B, C), 'les milieux du trapèze ' + (i + 1)); const k = aLEchelle([[B, C, t.g], [M, N, t.g / 2], ...(t.corde ? [[A, C, t.corde]] : [])], 'trapèze ' + (i + 1)); exige(Math.abs(k - PM) < .2, 'la même échelle partout'); return t.dite === 'g' ? t.g / 2 : t.g; };
export default { nom: 'Haute voltige', reponse: 'LAQUE', dur: 1, maths: ['droite des milieux : le segment des milieux mesure la moitié du troisième côté'], mecanisme: 'moitié ou double, sur des trapèzes', monde: 'un chapiteau bleu nuit, des écureuils volants à moustache sur leurs trapèzes doubles', source: '4e, chapitre 14',
  police: 'jost', polices: ['shrikhand'], C: { encre: '#0d1233', nuit: '#26307c', nuit2: '#2f3b93', or: '#ffc53d', creme: '#fff4dc', rouge: '#ef3e4a', poil: '#e58a3c', poil2: '#ffd9a0', filet: '#8f9be6', bas: '#1a2160', corr: '#d8123a' }, NB: { nuit: '#ffffff', nuit2: '#ffffff', or: '#ffffff', creme: '#ffffff', rouge: '#cccccc', poil: '#ffffff', poil2: '#ffffff', filet: '#bbbbbb', bas: '#ffffff' },
  consigne: 'Chaque petite barre joint les milieux des deux cordes. Calcule la longueur « ? », cherche-la sur le filet et écris sa lettre.', pouce: 'Laquelle des deux barres connais-tu, la petite ou la grande ? Et laquelle cherches-tu ?',
  verifier: () => T.map((t, i) => { const v = longueur(t, i); return seul(FILET, ([x]) => x === v, 'longueur ' + v)[1]; }).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, SH = 'shrikhand', cr = crayon(K, 4.6), { F, Fr, Fv, Fq, D, C, T: Tb, oeil } = cr, CL = nb ? '#111111' : c('creme');
    // ── La toile du chapiteau, ses lés, les projecteurs. ──
    let s = K.fond(c('nuit')) + C(Array.from({ length: 7 }, (_, i) => { const x = -60 + i * 180; return K.p(`M525 -260L${x} 1640H${x + 90}Z`, c('nuit2'), RIEN); }).join('') + K.p('M985 -40L760 1100H1200Z', '#ffffff', `${RIEN} opacity=".07"`) + K.p('M40 -40L-160 1100H330Z', '#ffffff', `${RIEN} opacity=".07"`));
    s += titre(K, 69, 104, 'Haute voltige', 86, { F: SH, a: 'start', f: c('or'), bord: c('rouge'), be: 14, ombre: E, dx: 5, dy: 8 });
    s += signes(K, 722, 106, 54, (p) => K.p(etoile(0, 0, 23, 5, .48), p ? (nb ? '#111' : c('or')) : nb ? '#fff' : c('nuit'), K.o(4, '', nb ? '#111' : c('or'))));
    s += Fr(936, 106, 46, c('rouge'), '#ffffff', 5) + K.t(936, 110, K.n, 44, { w: 800, f: nb ? '#111' : '#ffffff' });
    s += K.consigne(66, 178, 918, 160, { z: 43, w: 500, lh: 1.17, f: CL });
    // ── La poutre d'acier où tout s'accroche. ──
    s += Fq(-40, 348, 1130, 34, c('or'), 0, '#ffffff', 5) + D('M-40 382' + 'l34 -34l34 34'.repeat(17), 4);
    s += T.map(({ A }) => K.p(`M${A[0]} 382V${A[1]}`, 'none', K.o(10)) + K.p(`M${A[0]} 382V${A[1]}`, 'none', K.o(4, '', nb ? '#ffffff' : c('poil2')))).join('');
    // ── Un écureuil sur sa plate-forme, un autre pendu au trapèze 2. ──
    s += Fq(892, 1000, 26, 140, c('or'), 0, '#ffffff', 5) + Fq(826, 984, 158, 24, c('rouge'), 6, '#dddddd', 5) + K.g(905, 986, ecureuil(1), 1.0);
    s += T.map((t, i) => trapeze(t, i)).join('');
    // ── Le filet : ses mailles, ses longueurs, leurs lettres. ──
    s += (nb ? '' : K.p('M-40 1096H1090V1640H-40Z', c('bas'), RIEN)) + D('M-40 1096H1090', 7, c('or'));
    s += D(Array.from({ length: 24 }, (_, i) => `M${-60 + i * 50} 1100l52 172M${-10 + i * 50} 1100l-52 172`).join(''), 2.6, c('filet'), '#c4c4c4');
    s += FILET.map(([v, l], i) => { const x = 66 + 41 + i * 83.6; return Fq(x - 40, 1110, 80, 60, c('creme'), 10, '#ffffff', 4) + K.t(x, 1142, ecrit(v), 36, { w: 700 }) + D(`M${x} 1170V1184`, 4) + pastille(K, x, 1214, l, 34, { f: c('or'), z: 44, w: 700, dy: 2 }); }).join('') + K.t(66, 1276, 'Toutes les longueurs sont en mètres.', 36, { a: 'start', w: 500, f: CL, halo: nb ? '#ffffff' : c('bas'), he: 10 });
    s += K.cases(1332, { cote: 116, jeu: 56, x: 553, rx: 12, z: 88, dessin: (x, y, q, i) => K.r(x, y, q, q, '#fff', 12, K.o(5, '', nb ? '#111' : c('or'))) + pastille(K, x - 24, y + 58, i + 1, 25, { f: c('rouge'), t: '#ffffff', z: 38, w: 700, dy: 2 }) });
    return s + K.pied({ w: 500, z: 20, f: CL });
    /** Un trapèze double : deux cordes, deux barres, les milieux codés, une longueur écrite et une cachée. */
    function trapeze(t, i) { const f = figure(t), { A, B, C, M, N } = f, rope = `M${B.join(' ')}L${A.join(' ')}L${C.join(' ')}`; let g = K.p(rope, 'none', K.o(13)) + K.p(rope, 'none', K.o(6, '', nb ? '#ffffff' : c('poil2')));
      const bar = (P, Q, e, k) => { const l = dist(P, Q), u = [(Q[0] - P[0]) / l * k, (Q[1] - P[1]) / l * k], d = `M${P[0] - u[0]} ${P[1] - u[1]}L${Q[0] + u[0]} ${Q[1] + u[1]}`; return K.p(d, 'none', K.o(e + 9)) + K.p(d, 'none', K.o(e, '', nb ? '#ffffff' : c('or'))); };
      if (i === 1) g += K.g(...mil(B, C).map((v, j) => v + (j ? -11 : -36)), ecureuil(0), .82, 180 + t.a);
      g += bar(B, C, 13, 12) + bar(M, N, 9, 8);
      const tr = (P, Q, n) => traits(K, P, Q, n, { h: 16, e: 11, pas: 14, f: nb ? '#ffffff' : c('nuit') }) + traits(K, P, Q, n, { h: 14, e: 5, pas: 14, f: nb ? '#111' : c('creme') });
      g += tr(A, M, 1) + tr(M, B, 1) + tr(A, N, 2) + tr(N, C, 2);
      const sous = (P, Q, v, e) => { const m = mil(P, Q), d = tourne([0, 34 + e], t.a), x = m[0] + d[0], y = m[1] + d[1]; return v === '?' ? (K.sol ? '' : K.t(x, y + 6, '?', 60, { w: 800, f: nb ? '#111' : c('or') })) + K.corr(K.r(x - 42, y - 22, 84, 54, '#ffffff', 10, K.o(3)) + K.t(x, y + 7, ecrit(longueur(t, i)), 42, { w: 800, f: K.ROUGE })) : K.t(x, y + 2, ecrit(v), 42, { w: 700, f: CL, halo: nb ? '#ffffff' : undefined, he: 8 }); };
      const petite = sous(M, N, t.dite === 'p' ? t.g / 2 : '?', 0), grande = i === 1 ? K.t(C[0] - 26, C[1] + 38, t.g, 42, { w: 700, f: CL }) : sous(B, C, t.dite === 'g' ? t.g : '?', 4);
      g += petite + grande;
      if (t.corde) { const l = dist(A, C), n = [(C[1] - A[1]) / l * 34, -(C[0] - A[0]) / l * 34], P = [A[0] + n[0], A[1] + n[1]], Q = [C[0] + n[0], C[1] + n[1]], u = [(Q[0] - P[0]) / l, (Q[1] - P[1]) / l], fl = (X, s) => `M${X[0] + s * u[0] * 14 - u[1] * 9} ${X[1] + s * u[1] * 14 + u[0] * 9}L${X[0]} ${X[1]}L${X[0] + s * u[0] * 14 + u[1] * 9} ${X[1] + s * u[1] * 14 - u[0] * 9}`, m = mil(P, Q, .42); g += D(`M${P.join(' ')}L${Q.join(' ')}` + fl(P, 1) + fl(Q, -1), 4, c('creme')) + K.t(m[0] + 16, m[1] - 10, t.corde, 42, { w: 700, a: 'start', f: CL }); }
      return g + pastille(K, A[0], A[1], i + 1, 28, { f: c('rouge'), t: '#ffffff', z: 42, w: 700, dy: 2 }); }
    /** Un écureuil volant en maillot, les pieds en (0, 0) ; sa peau tendue des poignets aux chevilles. m : la moustache. */
    function ecureuil(m) { const P = c('poil'), P2 = c('poil2'), R = c('rouge'); let g = '';
      g += F('M20 -34C70 -20 104 -52 92 -96C84 -122 60 -124 58 -104C58 -88 44 -76 22 -78Z', P);
      g += [-1, 1].map(q => F(`M${q * 26} -132L${q * 84} -176C${q * 80} -110 ${q * 66} -44 ${q * 24} -14Z`, P2, '#eeeeee') + Tb(`M${q * 24} -126L${q * 80} -174`, 15, P) + Fr(q * 84, -178, 12, P2) + Tb(`M${q * 16} -34L${q * 19} -8`, 17, P) + Fv(q * 24, -5, 19, 9, P2)).join('');
      g += F('M-32 -128C-42 -80 -40 -34 0 -26C40 -34 42 -80 32 -128Q0 -142 -32 -128Z', R, '#d6d6d6') + C(K.p(etoile(0, -78, 20, 5, .46), c('or'), RIEN)) + (nb ? K.p(etoile(0, -78, 20, 5, .46), '#ffffff', K.o(3)) : '');
      g += [-1, 1].map(q => F(`M${q * 16} -204L${q * 44} -236L${q * 42} -182Z`, P)).join('') + F('M-48 -172C-50 -206 -24 -218 0 -218S50 -206 48 -172C46 -140 24 -128 0 -128S-46 -140 -48 -172Z', P) + F('M-34 -156C-34 -172 -16 -176 0 -170C16 -176 34 -172 34 -156C32 -138 14 -132 0 -132S-32 -138 -34 -156Z', P2, '#ffffff', 3.4);
      g += [-1, 1].map(q => oeil(q * 20, -184, 13, 0, .3)).join('') + F('M-8 -168H8L0 -158Z', E, '#111', 2) + F('M-7 -145H7V-133H-7Z', '#ffffff', '#ffffff', 3) + D('M0 -145V-133', 2.4);
      if (m) g += F('M0 -154C-12 -162 -28 -152 -44 -160C-40 -142 -14 -140 0 -148C14 -140 40 -142 44 -160C28 -152 12 -162 0 -154Z', E, '#111', 2.4); else g += D('M-24 -152Q-10 -142 0 -150Q10 -142 24 -152', 3.6);
      return g; } },
  etapes: ['La petite barre joint les milieux de deux côtés du triangle : elle mesure la moitié de la grande. On connaît la petite, on double. Trapèze 1 : 2 × 3,5 = 7 (L). Trapèze 4 : 2 × 5 = 10 (U).', 'On connaît la grande, on prend la moitié. Trapèze 2 : 6 ÷ 2 = 3 (A). Trapèze 3 : 9 ÷ 2 = 4,5 (Q). Trapèze 5 : 11 ÷ 2 = 5,5 (E). La corde de 12 m ne sert à rien. Le mot est LAQUE.'] };

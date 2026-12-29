// LA REVUE DES PAONS — six paons font la roue sur le grand escalier d'un music-hall. On les range du plus petit angle au plus grand, sans s'occuper de la longueur des plumes.
// Les pièges : ranger par longueur (REMHAC ou CAHMER) ou par largeur (CHREAM) : rien de cela n'est un mot. Et ceux qui devinent d'après les six lettres hésitent : MARCHE se lit aussi.
// Unicité : verifier() mesure les six angles sur les points DESSINÉS et exige 25° au moins entre deux voisins, pour qu'un calque ou un coin de feuille suffise.
import { M, RIEN, code, crayon, dist, etoile, mesure, secteur, signes, vers } from '../outils-6-15.mjs';
// [lettre, sommet, ouverture, direction du milieu, longueur des plumes, plumes, œil des plumes]
const PAONS = [['A', [452, 706], 90, 94, 244, ['#12837f', '#0f5f6b', '#f0b83c']], ['C', [168, 706], 35, 91, 292, ['#3f6fd0', '#2a4ba3', '#f7d071']], ['M', [806, 706], 145, 87, 180, ['#7a55c7', '#573a9c', '#f7d071']],
  ['E', [240, 1116], 180, 90, 168, ['#2f9e6a', '#1d7550', '#f0b83c']], ['R', [812, 1116], 118, 93, 158, ['#12837f', '#0f5f6b', '#f7d071']], ['H', [532, 1116], 62, 88, 204, ['#3f6fd0', '#2a4ba3', '#f0b83c']]];
const roue = ([, S, a, d, l]) => ({ S, A: vers(S, d - a / 2, l), B: vers(S, d + a / 2, l) }), ouvre = (p) => { const { S, A, B } = roue(p); return mesure(A, S, B); };
const RANGS = [...PAONS].sort((p, q) => ouvre(p) - ouvre(q));
export default { nom: 'La revue des paons', reponse: 'CHARME', dur: 1, maths: ['comparer des angles ; la longueur des côtés ne compte pas'], mecanisme: 'ranger des roues de paon', monde: 'un music-hall art déco, six paons sur le grand escalier', source: '6e, chapitre 15',
  police: 'josefin-sans', polices: ['limelight'], C: { encre: '#2a1140', rideau: '#5b2a86', fonce: '#43196b', creme: '#fdeedd', rose: '#f9d7c6', or: '#e7ab3a', corr: '#d3145a' }, NB: { rideau: '#ffffff', fonce: '#dddddd', creme: '#ffffff', rose: '#ffffff', or: '#ffffff' },
  consigne: 'Range les paons du plus petit angle au plus grand. Attention, la longueur des plumes ne compte pas ! Écris leurs lettres.', pouce: 'Décalque l’angle d’un paon sur un bout de papier, puis pose-le sur les autres.',
  verifier: () => { RANGS.forEach((p, i) => { if (i && ouvre(p) - ouvre(RANGS[i - 1]) < 25) throw new Error('deux roues trop proches'); }); const lon = [...PAONS].sort((p, q) => p[4] - q[4]).map(p => p[0]).join(''), lar = [...PAONS].sort((p, q) => { const f = (z) => { const { A, B } = roue(z); return dist(A, B); }; return f(p) - f(q); }).map(p => p[0]).join(''), m = RANGS.map(p => p[0]).join(''); if (lon === m || lar === m) throw new Error('la longueur donne le mot'); return m; },
  marque: () => '',
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { A, F, Fr, Fq, T, D, O, C } = crayon(K, 4), n1 = K.n1, G = 'limelight', OR = c('or');
    // La toile de fond : un soleil d'affiche, ses rayons, son arche.
    let s = K.fond(c('creme')) + (nb ? K.suite(15, i => { const p = vers([525, 1290], 12 + i * 11.14, 1500); return K.p(`M525 1290L${M(p)}`, 'none', K.o(2, '', '#cccccc')); }).join('') : K.suite(15, i => K.p(secteur([525, 1290], 1600, i * 12, i * 12 + 6), c('rose'), RIEN)).join(''));
    // Le grand escalier : trois marches de scène, larges et basses.
    const marche = (y, h, f, g) => A(`M-40 ${y}H1090V${y + h}H-40Z`, f) + K.p(`M-40 ${y}H1090`, 'none', K.o(5)) + C(K.p(`M-40 ${y + 11}H1090`, 'none', K.o(6, 'opacity=".55"', g)));
    s += marche(842, 34, '#f0c27a', '#ffe9c4') + marche(1252, 40, '#f0c27a', '#ffe9c4');
    s += A('M-40 876H1090V884H-40Z', '#b9742f', '#dddddd') + A('M-40 1290H1090V1640H-40Z', c('fonce'), '#ffffff') + K.p('M-40 1290H1090', 'none', K.o(5));
    // Les rideaux, de chaque côté, retenus par un cordon ; la frise du haut.
    s += [-1, 1].map(g => K.g(525, 0, F('M-575 -40H-430C-440 260 -452 330 -500 396C-478 520 -486 700 -482 842H-575Z', c('rideau')) + C(K.p('M-478 -40C-482 220 -494 320 -530 392C-520 560 -520 700 -520 842M-520 -40C-522 200 -530 320 -556 380', 'none', K.o(6, 'opacity=".6"', '#43196b'))) + (nb ? D('M-478 -40C-482 220 -494 320 -530 392C-520 560 -520 700 -520 842', 2.6, '#999', '#999') : '') + T('M-575 392Q-530 416 -494 398', 12, OR) + Fr(-496, 404, 13, OR), 1, 0, g)).join('');
    s += F('M-40 -40H1090V20H-40Z', c('rideau')) + K.suite(23, i => F(`M${-34 + i * 50} 20h38l-19 24z`, OR, '#ffffff', 3.4)).join('');
    // Le titre, le numéro dans un soleil, la difficulté en trois plumes.
    s += K.t(525, 104, 'La revue des paons', 80, { F: G, f: nb ? '#111' : c('rideau') });
    const plume = (p) => K.p('M0 34V-6', 'none', K.o(3.4)) + F('M0 -34C16 -22 16 6 0 18C-16 6 -16 -22 0 -34Z', p ? '#12837f' : '#fdeedd', p ? '#111111' : '#ffffff', 3.4) + (p ? Fr(0, -10, 6, OR, '#ffffff', 2.6) : '');
    s += K.consigne(126, 146, 798, 192, { z: 43, w: 600, lh: 1.08, a: 'center', v: 'center' });
    s += F(etoile(525, 391, 54, 16, .8), OR) + K.ro(525, 391, 37, nb ? '#fff' : c('creme'), K.o(3)) + K.t(525, 394, K.n, 38, { w: 700 }) + signes(K, 780, 391, 44, plume) + K.p('M600 391H730M320 391H450', 'none', K.o(3.4)) + [[600, 391], [450, 391], [730, 391], [320, 391]].map(p => K.ro(...p, 6, nb ? '#111' : OR, K.o(3))).join('');
    // ── Les six paons. La roue d'abord, le paon tout rond dessous, l'angle et ses côtés en dernier. ──
    s += PAONS.map((p, i) => paon(p, i)).join('');
    // Le rang de chacun, à la solution.
    s += K.corr(RANGS.map((p, i) => { const [x, y] = p[1], X = x + 74, Y = y + 96; return K.ro(X, Y, 26, '#fff', K.o(4.5, '', K.ROUGE)) + K.t(X, Y + 3, i + 1, 40, { w: 700, f: K.ROUGE }); }).join(''));
    // La rampe : les cases entre une roue fermée et une roue ouverte.
    const mini = (x, a, l) => K.p(secteur([x, 1428], l, 90 - a / 2, 90 + a / 2), nb ? '#fff' : '#fdeedd', K.o(4, '', nb ? '#111' : '#fdeedd')) + (nb ? '' : K.p(secteur([x, 1428], l, 90 - a / 2, 90 + a / 2), '#2f9e6a', K.o(4, '', '#fdeedd')));
    s += mini(100, 16, 66) + mini(948, 150, 42);
    return s + K.cases(1350, { cote: 104, jeu: 18, z: 78, dessin: (x, y, k) => K.r(x - 6, y - 6, k + 12, k + 12, OR, 4, K.o(4, '', nb ? '#111' : c('creme'))) + K.r(x, y, k, k, '#fff', 0, K.o(4)) }) + K.pied({ z: 20, w: 600, f: nb ? '#111' : c('creme') });
    function paon([L, S, a, d, l, f], i) { const [x, y] = S, N = 5, pas = a / N, a0 = d - a / 2; let g = '';
      // Les pattes et le corps, sous la roue.
      g += K.p(`M${x - 18} ${y + 118}V${y + 138}M${x - 32} ${y + 139}H${x - 8}M${x + 18} ${y + 118}V${y + 138}M${x + 8} ${y + 139}H${x + 32}`, 'none', K.o(6));
      // Les plumes : des parts égales, un bord festonné, un œil au bout de chacune ; les deux bords restent bien droits.
      let bord = `M${M(S)}L${M(vers(S, a0, l))}`; for (let k = 0; k < N; k++) bord += `Q${M(vers(S, a0 + (k + .5) * pas, l * 1.12 + 6))} ${M(vers(S, a0 + (k + 1) * pas, l))}`;
      g += F(bord + 'Z', f[0]) + C(K.suite(N, k => k % 2 ? '' : K.p(`M${M(S)}L${M(vers(S, a0 + k * pas, l))}Q${M(vers(S, a0 + (k + .5) * pas, l * 1.12 + 6))} ${M(vers(S, a0 + (k + 1) * pas, l))}Z`, f[1], 'stroke="none" opacity=".55"')).join(''));
      g += K.suite(N - 1, k => K.p(`M${M(vers(S, a0 + (k + 1) * pas, 78))}L${M(vers(S, a0 + (k + 1) * pas, l - 2))}`, 'none', K.o(nb ? 2.4 : 3, '', nb ? '#999' : f[1]))).join('');
      // Dix yeux sur chaque roue, tous de la même taille : on ne range pas les paons en comptant des yeux.
      g += [[.85, 12.5], [.62, 9]].map(([z, r]) => K.suite(N, k => { const t = a0 + (k + .5) * pas, p = vers(S, t, l * z); return K.g(p[0], p[1], K.ov(0, 0, r, r * 1.3, nb ? '#fff' : f[2], K.o(3)) + K.ov(0, r * .1, r * .56, r * .74, nb ? '#ddd' : '#2a1140', RIEN) + C(K.ro(r * .16, -r * .16, r * .22, '#8fe3e0', RIEN)), 1, 90 - t); }).join('')).join('');
      // L'angle : un secteur clair, son arc (ou son petit carré), les deux bords, le sommet.
      g += code(K, S, a0, a0 + a, { r: 56, q: 38, plein: nb ? '#fff' : '#fff6e6' }) + K.p(`M${M(vers(S, a0, l))}L${M(S)}L${M(vers(S, a0 + a, l))}`, 'none', K.o(8));
      // Le paon : tout rond, la tête et le corps en une seule boule, un bec, un nœud papillon, sa lettre.
      const bl = nb ? '#ffffff' : '#2f62c9';
      g += [[-50, 17, -32, 17], [-60, 31, -34, 22], [-54, 47, -30, 29]].map(([u, v, m, n]) => K.p(`M${x - 18} ${y + 24}Q${x + m} ${y + n} ${x + u} ${y + v}`, 'none', K.o(3.2)) + Fr(x + u, y + v, 6.5, f[2], '#dddddd', 3)).join('');
      g += F(`M${x} ${y + 5}C${x + 26} ${y + 5} ${x + 32} ${y + 24} ${x + 26} ${y + 40}C${x + 24} ${y + 52} ${x + 62} ${y + 58} ${x + 58} ${y + 92}C${x + 54} ${y + 120} ${x + 28} ${y + 127} ${x} ${y + 127}C${x - 28} ${y + 127} ${x - 54} ${y + 120} ${x - 58} ${y + 92}C${x - 62} ${y + 58} ${x - 24} ${y + 52} ${x - 26} ${y + 40}C${x - 32} ${y + 24} ${x - 26} ${y + 5} ${x} ${y + 5}Z`, bl);
      g += [-1, 1].map(k => C(K.ov(x + k * 12, y + 26, 11, 12, '#ffffff', RIEN)) + K.ro(x + k * 11 + 2, y + 26, 6.4, E, nb ? K.o(2) : RIEN) + K.ro(x + k * 11 + 4, y + 23.5, 2.2, '#ffffff', RIEN)).join('') + F(`M${x - 6} ${y + 33}H${x + 6}L${x} ${y + 46}Z`, OR, '#ffffff', 2.8);
      g += K.ro(x, y + 88, 33, '#fff', K.o(4)) + K.t(x, y + 91, L, 49, { w: 700 });
      return g + K.ro(x, y, 7, E, RIEN); } },
  etapes: ['Un angle, c’est une ouverture. Le petit carré marque l’angle droit : A, au milieu. Moins ouverts que lui, les angles aigus : C, puis H.', 'Plus ouverts que lui : R, puis M, deux angles obtus. Et E, dont les deux bords sont alignés : c’est un angle plat, le plus grand de tous.', 'Le paon C a les plumes les plus longues et le plus petit angle. De longues plumes n’ouvrent pas l’angle, elles ajoutent juste du CHARME.'] };

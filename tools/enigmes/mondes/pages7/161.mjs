// NE BOUGEONS PLUS ! — cinq photos de groupe, cinq séries de tailles en désordre : on les range, et l'on prend celle du milieu. Séries de 5 (une seule au milieu), de 4 et de 6 (la demi-somme des deux du milieu, montrée dans l'exemple).
// Les pièges, tous sur les tickets : prendre le milieu SANS ranger (5,2 ; 3,9 ; 2,5 ; 4,4 ; 3,1), ne garder qu'une des deux valeurs du milieu (4,2 ; 4,7). Aucun mélange de ces erreurs ne fait un mot.
// Les girafes sont dessinées à leur taille, toutes à la même échelle (32 pour un mètre). Unicité : verifier() range chaque série et cherche le seul ticket qui porte sa médiane.
import { RIEN, crayon, dit, etoile, exige, lire, lit, mediane, note, pastille, rangee, signes, suite, titre } from '../outils-7-17.mjs';
const PHOTOS = [['4,6', '3,9', '5,2', '4,1', '2,8'], ['4,2', '4,9', '2,9', '3,4'], ['4,8', '3,3', '2,5', '5,0', '3,6'], ['4,3', '5,4', '3,7', '5,1', '3,0', '4,7'], ['5,3', '4,8', '3,1', '5,5', '4,4']];
const TICKETS = [['2,5', 'I'], ['3,1', 'F'], ['3,6', 'B'], ['3,8', 'A'], ['3,9', 'N'], ['4,1', 'C'], ['4,2', 'O'], ['4,4', 'U'], ['4,5', 'L'], ['4,7', 'G'], ['4,8', 'E'], ['5,2', 'D']], EX = ['2', '3', '4', '7'], M = 32;
export default { nom: 'Ne bougeons plus !', reponse: 'CABLE', dur: 1, maths: ['médiane d’une série : ranger d’abord, effectif impair ou pair'], mecanisme: 'ranger, puis prendre le milieu', monde: 'une planche de photos de famille, des girafes qui ne tiennent pas en place et un hérisson photographe', source: '4e, chapitre 17',
  police: 'overpass', polices: ['bowlby-one'], C: { encre: '#2b1a2e', ciel: '#ffb45e', soleil: '#ffd98a', terre: '#c9482f', film: '#34233b', creme: '#fff7e6', jaune: '#ffcf57', tache: '#b0562a', bleu: '#8fd6d2', rose: '#ffc2a8', vert: '#cfe08a', corr: '#c4003a' },
  NB: { ciel: '#ffffff', soleil: '#ffffff', terre: '#ffffff', film: '#ffffff', creme: '#ffffff', jaune: '#ffffff', tache: '#cfcfcf', bleu: '#ffffff', rose: '#ffffff', vert: '#ffffff' },
  consigne: 'Range les tailles (en mètres) de chaque photo, de la plus petite à la plus grande, et trouve leur médiane. Écris sa lettre.',
  pouce: 'Barre la plus petite et la plus grande, et recommence : que reste-t-il au milieu ?',
  verifier: () => { exige(dit(mediane(EX)) === '3,5', 'l’exemple'); return PHOTOS.map(p => lit(TICKETS, mediane(p))).join(''); },
  marque: (K, i) => pastille(K, 0, 0, i + 1, 27, { f: K.c('jaune'), z: 38 }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, cr = crayon(K, 3.4), { A, F, Fr, Fv, Fq, T, D, O, C } = cr;
    let s = K.fond(c('ciel')) + C(K.ro(870, 250, 250, c('soleil'), RIEN) + K.ro(870, 250, 175, '#ffe9b5', RIEN));
    s += titre(K, 66, 98, 'Ne bougeons plus !', 57, { F: 'bowlby-one', a: 'start', f: c('creme'), bord: E, be: 17, ombre: c('terre'), dx: 6, dy: 8 });
    s += K.consigne(66, 152, 650, 212, { z: 42, w: 600, lh: 1.17, v: 'center' });
    // ── La pellicule, ses perforations, six vues. ──
    s += Fq(-40, 376, 1130, 760, c('film'), 0) + [392, 1096].map(y => suite(17, i => Fq(14 + i * 63, y, 34, 24, '#ffe2ae', 6, '#ffffff', 2.4)).join('')).join('');
    const P = suite(6, i => [66 + (i % 2) * 466, 430 + Math.floor(i / 2) * 221]), W0 = 452, H0 = 212;
    s += PHOTOS.map((p, i) => vue(p, i, ...P[i])).join('') + exemple(...P[5]);
    // ── Les tickets, les cases. ──
    s += A('M-40 1136H1090V1640H-40Z', c('terre'), '#ffffff') + D('M-40 1136H1090', 3.4);
    s += Fq(66, 1152, 918, 128, c('creme'), 12);
    s += TICKETS.map(([n, l], i) => { const x = 66 + 153 * (i % 6 + .5), y = 1184 + 64 * Math.floor(i / 6), bon = PHOTOS.some(p => dit(mediane(p)) === n); return (i % 6 ? D(`M${x - 76.5} ${y - 32}v64`, 2.6, E, '#777777') : '') + K.t(x - 30, y + 3, n, 42, { w: 600 }) + K.t(x + 40, y + 3, l, 48, { w: 900, f: nb ? '#111' : c('terre') }) + (bon ? K.corr(K.r(x - 71, y - 28, 142, 56, 'none', 12, K.o(6, '', K.ROUGE))) : ''); }).join('') + D('M66 1216H984', 2.6, E, '#777777');
    s += K.cases(1356, { cote: 112, jeu: 28, rx: 10, marque: 31, z: 84, x: 562 });
    s += K.g(134, 1412, Fq(-64, -46, 128, 100, c('creme'), 6) + Fq(-52, -34, 104, 66, c('jaune'), 3, '#ffffff', 3) + K.t(0, 2, K.n, 46, { w: 900 }), 1, -7);
    s += signes(K, 955, 1352, 58, (p) => F(etoile(0, 0, 25, 8, .52), p ? c('jaune') : c('creme'), p ? '#555555' : '#ffffff', 3), true);
    // ── Le photographe sur son escabeau. ──
    s += K.g(888, 376, photographe(), .94);
    return s + K.pied({ w: 600, z: 20, f: nb ? '#111' : '#ffffff' });
    /** Une vue : son numéro, ses girafes à l'échelle sur le sol, et leurs tailles dessous. */
    function vue(p, i, x, y) { const sol = y + 158, n = p.length, pas = (W0 - 38) / n, T0 = rangee(p), mid = n % 2 ? [T0[(n - 1) / 2]] : [T0[n / 2 - 1], T0[n / 2]];
      let g = Fq(x, y, W0, H0, c('creme'), 6), d = K.r(x + 8, y + 8, W0 - 16, 150, nb ? '#ffffff' : c(['bleu', 'rose', 'vert', 'bleu', 'rose'][i]), 0, RIEN) + C(K.ov(x + W0 / 2, sol + 14, W0 * .62, 30, '#ffffff', `${RIEN} opacity=".55"`));
      d += p.map((t, k) => girafe(x + 28 + pas * (k + .5), sol + 34, lire(t) / 1000 * M, i * 7 + k * 3, k)).join('');
      g += K.dans('v' + i, `<rect x="${x + 8}" y="${y + 8}" width="${W0 - 16}" height="150"/>`, d) + K.r(x + 8, y + 8, W0 - 16, 150, 'none', 0, K.o(3.4));
      g += p.map((t, k) => { const X = x + 28 + pas * (k + .5); return K.t(X, y + 186, t, 40, { w: 700 }) + (mid.includes(t) ? K.corr(K.r(X - 34, y + 163, 68, 44, 'none', 12, K.o(5.5, '', K.ROUGE))) : ''); }).join('');
      if (n % 2 === 0) g += note(K, x + 28 + pas * (p.indexOf(T0[0]) + .5), y + 44, dit(mediane(p)), 46);
      return g + pastille(K, x + 22, y + 20, i + 1, 27, { f: c('jaune'), z: 38 }); }
    /** L'exemple : un effectif pair, deux de chaque côté. */
    function exemple(x, y) { return F(`M${x} ${y}h${W0}v${H0 - 34}l-34 34h${34 - W0}z`, c('jaune')) + F(`M${x + W0} ${y + H0 - 34}h-34v34z`, c('creme')) + K.t(x + 24, y + 40, 'Exemple', 40, { w: 800, a: 'start' }) + [0, 1, 2, 3].map(k => K.t(x + [70, 150, 296, 376][k], y + 100, EX[k], 54, { w: 700 })).join('') + K.t(x + 110, y + 100, ';', 50) + K.t(x + 336, y + 100, ';', 50) + D(`M${x + 223} ${y + 62}v76`, 5, c('terre'), '#111111', 'stroke-dasharray="10 9"') + K.t(x + 24, y + 172, 'médiane', 38, { w: 700, a: 'start' }) + Fq(x + 184, y + 142, 78, 56, '#ffffff', 12) + K.t(x + 223, y + 172, dit(mediane(EX)), 44, { w: 800 }); }
    /** Une girafe de face : les sabots en (x, y) sous le cadre, h de haut jusqu'au bout des cornes. Sa mine et ses taches changent ; sa taille est vraie. */
    function girafe(x, y, h, g, k) { const f = c('jaune'), t = c('tache'), u = [-1, 1, 0][g % 3], top = y - h, tete = top + 27, corps = y - Math.max(34, h * .3), mine = g % 5; let r = '';
      r += F(`M${x - 23} ${y + 8}V${corps + 8}Q${x - 23} ${corps - 20} ${x} ${corps - 22}Q${x + 23} ${corps - 20} ${x + 23} ${corps + 8}V${y + 8}Z`, f);
      r += F(`M${x - 13} ${corps - 6}C${x - 8} ${corps - 34} ${x - 8} ${tete + 30} ${x - 8} ${tete}H${x + 8}C${x + 8} ${tete + 30} ${x + 8} ${corps - 34} ${x + 13} ${corps - 6}`, f);
      const q = Math.max(1, Math.floor((corps - tete - 24) / 17)); r += suite(q, i => K.p(`M${x + (i % 2 ? 1 : -7)} ${tete + 26 + i * 17}l6 -3l2 7l-6 4z`, t, RIEN)).join('') + K.p(`M${x - 17} ${corps + 4}l12 -5l4 10l-12 6zM${x + 4} ${corps - 6}l11 3l-1 11l-11 -3zM${x - 4} ${corps + 18}l10 -3l5 9l-11 6z`, t, RIEN);
      // Les oreilles, les cornes, la tête, le museau.
      r += [-1, 1].map(m => F(`M${x + m * 11} ${tete - 5}Q${x + m * 24} ${tete - 17} ${x + m * 29} ${tete - 5}Q${x + m * 21} ${tete + 5} ${x + m * 11} ${tete + 2}Z`, f, '#ffffff', 2.8) + D(`M${x + m * 6} ${tete - 14}L${x + m * 7} ${top + 5}`, 5, E) + Fr(x + m * 7, top + 4.5, 4.5, t, '#777777', 2)).join('');
      r += F(`M${x - 14} ${tete - 8}Q${x - 14} ${tete - 18} ${x} ${tete - 18}T${x + 14} ${tete - 8}Q${x + 13} ${tete + 6} ${x + 12} ${tete + 14}Q${x + 11} ${tete + 25} ${x} ${tete + 25}T${x - 12} ${tete + 14}Q${x - 13} ${tete + 6} ${x - 14} ${tete - 8}Z`, f, '#ffffff', 3) + K.p(`M${x - 11} ${tete + 11}Q${x} ${tete + 5} ${x + 11} ${tete + 11}Q${x + 11} ${tete + 23} ${x} ${tete + 23}T${x - 11} ${tete + 11}Z`, nb ? '#ffffff' : '#ffeec4', RIEN) + K.ro(x - 4, tete + 13, 1.7, E, RIEN) + K.ro(x + 4, tete + 13, 1.7, E, RIEN);
      r += mine === 1 ? D(`M${x - 11} ${tete - 3}q4 4 8 0M${x + 3} ${tete - 3}q4 4 8 0`, 2.8) : mine === 3 ? F(`M${x - 13} ${tete - 7}h11v5q-1 4 -5.500 4t-5.500 -4zM${x + 2} ${tete - 7}h11v5q-1 4 -5.500 4t-5.500 -4z`, E, '#444444', 2) + D(`M${x - 3} ${tete - 5}h6`, 2.6) : [-1, 1].map(m => K.ro(x + m * 7, tete - 4, 4.6, '#ffffff', K.o(2)) + K.ro(x + m * 7 + u * 1.7, tete - 4, 2.4, E, RIEN)).join('');
      r += mine === 2 && h > 105 ? F(`M${x} ${tete + 18}q9 0 8 11q-5 5 -8 0z`, nb ? '#cccccc' : '#e9698a', '#cccccc', 2) : D(`M${x - 4} ${tete + 18.5}q4 3 8 0`, 2.2);
      void k; return r; }
    /** Le hérisson et son vieil appareil, sur un escabeau. Les pieds de l'escabeau en (0, 0). */
    function photographe() { let g = ''; const br = nb ? '#ffffff' : '#7b4a3a', bei = nb ? '#ffffff' : '#ffe3bd';
      g += D('M34 -108L84 0', 15, E) + D('M34 -108L84 0', 8, c('creme'), '#ffffff') + D('M-40 -108L-78 0M40 -108L48 0', 17, E) + D('M-40 -108L-78 0M40 -108L48 0', 10, c('terre'), '#ffffff') + [-36, -72].map((y, k) => Fq(-62 - (k ? -12 : 0), y - 6, k ? 98 : 112, 13, c('creme'), 3, '#ffffff', 3)).join('') + Fq(-62, -120, 126, 17, c('terre'), 4);
      // Les piquants, le corps, la tête.
      g += F('M-6 -122L42 -118L48 -136L70 -138L66 -158L90 -168L78 -184L98 -202L80 -212L92 -236L68 -238L70 -262L46 -256L38 -280L18 -266L0 -284L-14 -266L-34 -274L-38 -250Z', br, '#cccccc');
      g += F('M-44 -128C-60 -152 -52 -190 -30 -204L34 -204C56 -180 56 -140 42 -122H-40Z', bei) + F('M-52 -196C-56 -240 -28 -262 4 -260C36 -258 52 -232 48 -204C44 -180 20 -172 -6 -174C-34 -176 -50 -182 -52 -196Z', bei) + Fr(40, -246, 12, bei) + D('M34 -246q6 -5 11 2', 2.6);
      g += K.ro(20, -218, 11, '#ffffff', K.o(3)) + K.ro(16, -217, 6, E, RIEN) + D('M8 -236q12 -8 24 0', 4) + D('M-12 -188q10 10 24 4', 3.2);
      // L'appareil devant l'autre œil, son flash, les deux pattes.
      g += Fq(-86, -236, 78, 52, c('film'), 7, '#dddddd') + Fq(-70, -248, 30, 14, c('film'), 3, '#dddddd') + Fr(-52, -209, 20, c('bleu')) + Fr(-52, -209, 10, '#ffffff', '#ffffff', 3) + Fr(-20, -224, 5, c('jaune'), '#ffffff', 2.4);
      g += T('M-8 -160Q-30 -156 -34 -178', 15, bei) + T('M36 -164Q20 -146 -8 -176', 15, bei) + D('M-40 -128h-16M14 -124h-18', 6, bei, '#ffffff');
      g += F(etoile(-128, -238, 40, 9, .45, -80), nb ? '#ffffff' : '#fffbe0') + D('M-26 -122Q-34 -130 -46 -122M30 -122Q20 -132 6 -122', 4); return g; } },
  etapes: ['Photo 1 : 2,8 ; 3,9 ; 4,1 ; 4,6 ; 5,2. Au milieu, 4,1 (C). Photo 2 : 2,9 ; 3,4 ; 4,2 ; 4,9. Deux au milieu, donc (3,4 + 4,2) : 2 = 3,8 (A). Photo 3 : 2,5 ; 3,3 ; 3,6 ; 4,8 ; 5,0. Au milieu, 3,6 (B). Photo 4 : 3,0 ; 3,7 ; 4,3 ; 4,7 ; 5,1 ; 5,4. Au milieu, (4,3 + 4,7) : 2 = 4,5 (L). Photo 5 : 3,1 ; 4,4 ; 4,8 ; 5,3 ; 5,5. Au milieu, 4,8 (E).', 'Le mot : CÂBLE.'] };

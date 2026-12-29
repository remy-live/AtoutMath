// QUAI DES AIGUILLES — le chat a décroché les aiguilles de huit horloges. On les redessine à l'heure écrite, on calcule l'angle qu'elles forment, et l'on range les huit angles : les lettres font le mot.
// Le piège : à la demie, la petite aiguille est entre deux nombres. Qui l'oublie trouve 30° à 5 h 30, à 7 h 30 et à 11 h : des angles égaux, donc un rangement impossible ; il voit qu'il s'est trompé.
// Unicité : verifier() place les aiguilles comme le DESSIN de la solution, mesure les huit angles (le plus petit des deux), exige 15° au moins entre deux rangs, et contrôle que l'erreur de la demie donne bien des ex æquo.
import { M, RIEN, alea, crayon, mesure, secteur, signes, vers } from '../outils-6-15.mjs';
const R = 97;
// [lettre, heures, minutes]
const HORLOGES = [['M', 10, 0], ['N', 2, 30], ['T', 5, 30], ['S', 7, 0], ['R', 7, 30], ['U', 4, 0], ['E', 11, 0], ['I', 8, 30]];
const centre = (i) => [177 + (i % 4) * 232, 458 + Math.floor(i / 4) * 296], petite = (h, m) => 90 - 30 * (h + m / 60), grande = (m) => 90 - 6 * m;
const angleDe = ([, h, m], juste = true) => mesure(vers([0, 0], petite(h, juste ? m : 0), 50), [0, 0], vers([0, 0], grande(m), 70)), RANGS = [...HORLOGES].sort((a, b) => angleDe(a) - angleDe(b));
export default { nom: 'Quai des aiguilles', reponse: 'TERMINUS', dur: 3, maths: ['calculer l’angle des aiguilles : 30° par heure'], mecanisme: 'redessiner, calculer, ranger', monde: 'une gare la nuit, huit horloges sans aiguilles et un chat qui n’a rien vu', source: '6e, chapitre 15',
  police: 'dm-sans', polices: ['righteous'], C: { encre: '#131b3a', nuit: '#1c2a5e', bleu: '#2f4690', ambre: '#ffbe4a', creme: '#fff4dc', gris: '#aebbe6', corr: '#d3143f' }, NB: { nuit: '#ffffff', bleu: '#ffffff', ambre: '#ffffff', creme: '#ffffff', gris: '#ffffff' },
  consigne: 'Le chat a fait tomber les aiguilles ! Dessine-les à l’heure écrite, puis calcule l’angle qu’elles forment (moins de 180°). Range les huit angles du plus petit au plus grand et écris leurs lettres.', pouce: 'Combien de fois 30° entre les aiguilles ? À la demie, pense à la moitié de 30°.',
  verifier: () => { const A = RANGS.map(h => angleDe(h)), F = HORLOGES.map(h => Math.round(angleDe(h, false))); A.forEach((a, i) => { if (Math.abs(a / 15 - Math.round(a / 15)) > 1e-6 || a > 179 || (i && a - A[i - 1] < 14.9)) throw new Error('angle ' + a); }); if (new Set(F).size > 5) throw new Error('l’erreur de la demie ne se voit pas'); return RANGS.map(h => h[0]).join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { A, F, Fr, Fv, Fq, T, D, O, C } = crayon(K, 4), n1 = K.n1, G = 'righteous', AM = c('ambre');
    // La nuit derrière la grande verrière : un arc de fer, des étoiles, une lune.
    let s = K.fond(nb ? '#fff' : K.degrade('nuit', [[0, '#141d45'], [.3, '#22326f'], [.7, '#2c4187'], [1, '#1a2655']])), q = alea(149);
    s += C(K.suite(34, () => K.ro(q(-10, 1060), q(-10, 58), q(1.2, 3.4), '#ffffff', `stroke="none" opacity="${n1(q(.3, .9))}"`)).join(''));
    s += C(K.suite(9, i => K.p(`M525 1500L${n1(vers([525, 1500], 26 + i * 16, 1700)[0])} ${n1(vers([525, 1500], 26 + i * 16, 1700)[1])}`, 'none', K.o(7, 'opacity=".5"', '#16204c'))).join('') + [1470, 1130, 760].map(r => K.p(`M${525 - r} 1500A${r} ${r} 0 0 1 ${525 + r} 1500`, 'none', K.o(9, 'opacity=".5"', '#16204c'))).join(''));
    // Le titre en néon, le numéro de quai, la difficulté en trois lampes.
    s += nb ? K.t(66, 112, 'Quai des aiguilles', 88, { F: G, a: 'start', f: '#111' }) : K.avec(K.fx.lueur(7, '#ff8a2a'), K.t(66, 112, 'Quai des aiguilles', 88, { F: G, a: 'start', f: '#ffe2a0' }));
    s += Fr(926, 108, 55, AM) + K.ro(926, 108, 45, nb ? '#fff' : c('creme'), K.o(3)) + K.t(926, 111, K.n, 46, { w: 900 });
    s += Fq(808, 48, 44, 122, '#131b3a', 22, '#ffffff') + signes(K, 830, 72, 36, p => K.ro(0, 0, 13, p ? nb ? '#111' : AM : nb ? '#fff' : '#33437f', K.o(3, '', nb ? '#111' : c('creme'))), true) + K.consigne(66, 156, 918, 180, { z: 34, w: 600, lh: 1.24, v: 'center', f: nb ? '#111' : c('creme') });
    // ── Les huit horloges, pendues à leurs équerres : le cadran nu, l'heure sur sa plaque, la case de l'angle. ──
    s += [0, 1].map(r => { const y = 458 + r * 296 - 118; return K.p(`M-40 ${y}H1090`, 'none', K.o(15)) + K.p(`M-40 ${y}H1090`, 'none', K.o(8, '', nb ? '#ffffff' : '#46589f')); }).join('');
    s += HORLOGES.map((h, i) => horloge(...centre(i), h, i)).join('');
    // ── Le quai : l'exemple, les deux pancartes, le chat et son butin. ──
    s += A('M-40 1206H1090V1640H-40Z', '#24326e', '#ffffff') + K.p('M-40 1206H1090', 'none', K.o(5)) + C(K.p('M-40 1220H1090', 'none', K.o(9, '', '#ffbe4a')));
    s += horloge(177, 1040, ['', 3, 0], -1);
    s += F('M302 944H684Q692 944 692 952V1178Q692 1186 684 1186H302Q294 1186 294 1178V952Q294 944 302 944Z', c('creme')) + K.txt(314, 948, 362, 234, 'Un trait d’écart : 30°.<br>À 3 h : 3 × 30° = 90°.<br>À la demie, la petite aiguille est au milieu, entre deux traits.', { z: 31, w: 600, lh: 1.2, v: 'center' });
    s += K.g(854, 1206, chat());
    // Les cases, du plus petit angle au plus grand.
    const ouvre = (x, a, l) => K.p(`M${M(vers([x, 1300], 0, l))}L${x} 1300L${M(vers([x, 1300], a, l))}`, 'none', K.o(6, '', nb ? '#111' : AM)) + K.ro(x, 1300, 5, nb ? '#111' : AM, RIEN);
    s += ouvre(150, 18, 46) + ouvre(902, 150, 36);
    s += K.t(525, 1290, 'du plus petit angle au plus grand', 36, { w: 700, f: nb ? '#111' : c('creme') });
    return s + K.cases(1346, { cote: 92, jeu: 18, z: 68, dessin: (x, y, k) => K.r(x - 6, y - 6, k + 12, k + 12, AM, 12, K.o(4)) + K.r(x, y, k, k, '#fff', 7, K.o(3.6)) }) + K.pied({ z: 20, w: 600, f: nb ? '#111' : c('creme') });
    /** Une horloge de quai. i = −1 : l'exemple, aiguilles posées. */
    function horloge(x, y, [L, h, m], i) { const ex = i < 0, montre = (f) => K.p(`M${M([x, y])}L${M(vers([x, y], petite(h, m), 32))}`, 'none', K.o(11, '', f)) + K.p(`M${M([x, y])}L${M(vers([x, y], grande(m), 46))}`, 'none', K.o(6.5, '', f)); let g = '';
      if (!ex) g += K.p(`M${x} ${y - 114}V${y - R}`, 'none', K.o(16)) + K.p(`M${x} ${y - 114}V${y - R}`, 'none', K.o(8, '', nb ? '#fff' : '#46589f'));
      g += C(K.ro(x, y, R + 26, K.degrade('halo', [[.6, '#ffd27a', .55], [1, '#ffd27a', 0]], 'rond'), RIEN)) + Fr(x, y, R + 9, nb ? '#fff' : '#46589f') + K.ro(x, y, R - 3, '#ffffff', K.o(4));
      if (ex) g += K.p(secteur([x, y], 24, petite(h, m), grande(m)), nb ? '#ddd' : '#ffe0a0', RIEN) + K.p(`M${x + 17} ${y}V${y - 17}H${x}`, 'none', K.o(3.6)) + montre(E);
      g += K.suite(12, k => K.p(`M${M(vers([x, y], k * 30, R - 5))}L${M(vers([x, y], k * 30, R - (k % 3 ? 15 : 14)))}`, 'none', K.o(k % 3 ? 4 : 6))).join('') + [[90, 12], [0, 3], [-90, 6], [180, 9]].map(([a, t]) => { const p = vers([x, y], a, R - 35); return K.t(p[0], p[1] + 1, t, 30, { w: 700 }); }).join('');
      const pl = y + R + 40, xp = ex ? x : x - 54, lp = ex ? 212 : 106; g += Fq(xp - lp / 2, pl - 26, lp, 52, AM, 9) + K.t(xp, pl + 1, (ex ? 'exemple : ' : '') + (m ? `${h} h ${m}` : `${h} h`), ex ? 30 : 32, { w: 800 });
      if (ex) return g + K.ro(x, y, 8, E, RIEN);
      g += K.ro(x, y, 8, E, RIEN) + K.corr(montre(K.ROUGE) + K.ro(x, y, 9, K.ROUGE, RIEN));
      const cy = pl; g += K.r(x + 5, cy - 26, 102, 52, '#ffffff', 9, K.o(4)) + K.t(x + 94, cy + 2, '°', 36, { w: 700 }) + K.corr(K.t(x + 50, cy + 2, Math.round(angleDe([L, h, m])), 40, { w: 800, f: K.ROUGE }));
      return g + K.ro(x - 78, y - 80, 30, nb ? '#fff' : c('creme'), K.o(4)) + K.t(x - 78, y - 78, L, 44, { w: 900 }); }
    /** Le chat, assis sur le quai, l'air de rien ; six aiguilles autour de lui, une autre dans la gueule. (0, 0) entre ses pattes. */
    function chat() { const f = nb ? '#ffffff' : '#7d86a8', g = nb ? '#dddddd' : '#5f678a', p = '#f5a9b8'; const aig = (x, y, a, l, e) => K.g(x, y, F(`M${-l / 2} 0L${-l / 2 + 12} ${-e}L${l / 2 - 14} ${-e * .55}L${l / 2} 0L${l / 2 - 14} ${e * .55}L${-l / 2 + 12} ${e}Z`, nb ? '#111' : '#ffbe4a', '#ffffff', 3.4) + K.ro(-l / 2 + 13, 0, 3.4, E, RIEN), 1, a); let k = '';
      k += T('M58 -16C120 -4 138 -52 108 -78C92 -90 78 -78 88 -62', 19, f) + F('M-56 0C-84 -20 -80 -100 -34 -128H34C80 -100 84 -20 56 0Z', f) + K.p('M-46 -34C-52 -16 -50 -6 -42 0M46 -34C52 -16 50 -6 42 0', 'none', K.o(3.6));
      // Les deux pattes de devant, droites et jointes ; un poitrail de poils en pointe.
      k += K.p('M-27 -74V-14C-40 -14 -44 0 -34 2H34C44 0 40 -14 27 -14V-74', f, RIEN) + D('M-26 -72Q-30 -40 -27 -14C-40 -14 -44 0 -34 2H34C44 0 40 -14 27 -14Q30 -40 26 -72M0 -60V2M-24 2V-6M-13 2V-6M13 2V-6M24 2V-6', 3.6) + F('M-36 -122L-31 -100L-22 -106L-15 -84L-7 -92L0 -70L7 -92L15 -84L22 -106L31 -100L36 -122Z', '#e8ebf7', '#ffffff', 3.4);
      k += F('M-72 -196L-80 -262L-30 -236ZM72 -196L80 -262L30 -236Z', f) + F('M-66 -212L-71 -246L-44 -232ZM66 -212L71 -246L44 -232Z', p, '#dddddd', 3) + F('M0 -248C56 -248 86 -216 84 -176C82 -134 46 -116 0 -116C-46 -116 -82 -134 -84 -176C-86 -216 -56 -248 0 -248Z', f) + K.p('M-12 -247L0 -222L12 -247M-34 -243L-24 -224M34 -243L24 -224', 'none', K.o(5, '', nb ? '#999' : '#4d5476'));
      k += [-1, 1].map(z => K.ov(z * 33, -186, 19, 20, nb ? '#fff' : '#ffe07a', K.o(4)) + K.ov(z * 33 + 9, -192, 6.5, 13, E, RIEN) + K.ro(z * 33 + 12, -198, 2.6, '#fff', RIEN)).join('') + F('M-9 -162H9L0 -151Z', p, '#999', 3) + D('M0 -151V-144', 4) + D('M-52 -150l-46 -8M-52 -142l-44 6M52 -150l46 -8M52 -142l44 6', 3);
      k += aig(-4, -138, 4, 128, 9) + D('M-14 -132Q0 -122 14 -132', 4);
      return aig(-108, -14, -14, 96, 8) + aig(-112, -36, 28, 70, 10) + k + aig(-66, -4, 6, 78, 8) + aig(94, -8, -10, 74, 9) + aig(76, -30, 40, 60, 8); } },
  etapes: ['Entre deux traits du cadran, il y a 360 : 12 = 30 degrés. Heures pleines : 11 h, 30° ; 10 h, 60° ; 4 h, 120° ; 7 h, 150°.', 'À la demie, la petite aiguille a déjà fait la moitié de 30°, soit 15°. 5 h 30 donne 15° ; 7 h 30 donne 30 + 15 = 45° ; 8 h 30 donne 60 + 15 = 75° ; 2 h 30 donne 90 + 15 = 105°.', '15 T, 30 E, 45 R, 60 M, 75 I, 105 N, 120 U, 150 S. TERMINUS, tout le monde descend !'] };

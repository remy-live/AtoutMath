// QUI MENT À L'ARRONDI ? — six hérissons annoncent une valeur arrondie (à l'unité, au dixième, au centième) ; sur leur brochette, trois guimauves portent chacune un nombre. Une seule ne s'arrondit pas à la valeur annoncée : sa lettre.
// Les pièges : 6,8 s'arrondit bien à 7 et 3,98 à 4,0 ; 11,4 « commence presque par 12 » ; 0,097 donne 0,10 au centième.
// Unicité : verifier() arrondit en millièmes entiers, sans nombre à mi-chemin, et exige une seule menteuse par brochette. Sur les 729 choix possibles, un seul mot (cherché au dictionnaire).
import { CENTIEME, DIXIEME, RIEN, UNITE, alea, arrondi, crayon, mil, n1, seul, suite } from '../outils-6-03.mjs';
const RANG = { 'à l’unité': UNITE, 'au dixième': DIXIEME, 'au centième': CENTIEME };
const BROCHETTES = [['à l’unité', '7', [['6,8', 'A'], ['7,6', 'B'], ['7,3', 'I']]], ['à l’unité', '12', [['11,9', 'E'], ['12,49', 'C'], ['11,4', 'R']]], ['au dixième', '7,3', [['7,37', 'A'], ['7,26', 'U'], ['7,34', 'I']]], ['au dixième', '4,0', [['3,98', 'C'], ['4,03', 'A'], ['4,07', 'I']]], ['au centième', '2,45', [['2,447', 'U'], ['2,456', 'S'], ['2,452', 'B']]], ['au centième', '0,10', [['0,093', 'E'], ['0,104', 'T'], ['0,097', 'I']]]];
const menteuse = ([r, v, L]) => seul(L, ([n]) => arrondi(mil(n), RANG[r]) !== mil(v), `${v} ${r}`);
export default { nom: 'Qui ment à l’arrondi ?', reponse: 'BRAISE', dur: 2, maths: ['arrondir à l’unité, au dixième, au centième'], mecanisme: 'la guimauve qui ment sur la brochette', monde: 'un grand feu de camp dans la nuit, des hérissons scouts et leurs brochettes de guimauves', source: '6e, chapitre 3',
  police: 'patrick-hand', polices: ['cabin-sketch', 'lilita-one'], C: { encre: '#2a1330', nuit: '#33214f', nuit2: '#4a2f63', feu: '#ffc64a', feu2: '#f5892f', feu3: '#d64f2c', guimauve: '#fff7ee', bois: '#d9a15f', bois2: '#a86a38', foulard: '#2fa08c', corr: '#0f58c9' },
  NB: { nuit: '#ffffff', nuit2: '#ffffff', feu: '#ffffff', feu2: '#ffffff', feu3: '#ffffff', guimauve: '#ffffff', bois: '#ffffff', bois2: '#dddddd', foulard: '#dddddd' },
  consigne: 'Chaque hérisson annonce une valeur arrondie. Sur sa brochette, un seul nombre ne donne pas cette valeur. Écris sa lettre.',
  pouce: 'À l’unité, 6,8 donne 7, et 7,3 aussi. Et 7,6, de quel entier est-il le plus près ?',
  verifier: () => BROCHETTES.map(b => menteuse(b)[1]).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { F, Fr, Fv, Fq, A, Ar, T, D, O, C } = crayon(K, 4), Z = 'lilita-one', CS = 'cabin-sketch';
    let s = K.fond(nb ? '#fff' : K.degrade('nuit', [[0, '#241640'], [.5, '#3f2760'], [1, '#5b2f55']]));
    const q = alea(21);
    s += C(suite(40, () => K.ro(q(-20, 1070), q(-10, 700), q(1.4, 3.4), '#ffeec2', `stroke="none" opacity="${n1(q(.4, 1))}"`)).join(''));
    // Les sapins, de part et d'autre.
    const sapin = (x, y, k, f) => K.g(x, y, A('M0 -190L46 -110H26L66 -40H40L86 40H-86L-40 -40H-66L-26 -110H-46Z', f, '#ffffff'), k);
    s += C([[-10, 560, 1.7], [120, 480, 1.05], [1060, 540, 1.8], [930, 470, 1.1]].map(([x, y, k]) => sapin(x, y, k, '#2a1a49')).join(''));
    // ── Le feu : il monte derrière toutes les brochettes. ──
    const flamme = (d, f) => K.p(d, nb ? { '#d64f2c': '#e4e4e4', '#f5892f': '#f1f1f1' }[f] || '#ffffff' : f, nb ? K.o(3, '', '#a8a8a8') : RIEN);
    s += C(K.ro(525, 900, 640, K.degrade('lueur', [[0, '#ff9a4a', .75], [.6, '#ff7a3a', .3], [1, '#ff7a3a', 0]], 'rond'), RIEN));
    s += flamme('M120 1360C20 1120 150 1000 130 820C200 860 214 930 214 980C260 800 200 700 300 560C330 640 330 700 350 750C400 640 400 520 520 400C560 500 560 580 640 660C680 620 690 570 690 520C800 640 780 780 800 900C840 860 850 810 846 770C960 920 1000 1140 920 1360Z', '#d64f2c');
    s += flamme('M200 1360C130 1160 230 1060 236 930C290 980 290 1030 296 1070C340 920 330 800 420 690C440 780 470 830 500 860C540 760 530 660 560 590C640 700 690 820 690 960C730 930 740 880 740 850C830 980 880 1160 820 1360Z', '#f5892f');
    s += flamme('M300 1360C240 1200 330 1120 350 1010C400 1060 410 1100 420 1130C460 1010 470 930 520 840C590 950 620 1030 620 1120C660 1090 664 1050 664 1030C740 1130 770 1230 730 1360Z', '#ffc64a');
    s += C(suite(26, () => K.ro(q(150, 900), q(420, 1200), q(2, 5), '#ffe08a', 'stroke="none" opacity=".8"')).join(''));
    // ── Le titre, la consigne, le numéro sur un écusson. ──
    s += K.t(66, 108, 'Qui ment à l’arrondi ?', 82, { F: CS, w: 700, a: 'start', f: nb ? '#111' : '#ffd36b' });
    s += K.consigne(66, 156, 800, 160, { z: 45, lh: 1.1, f: nb ? '#111' : '#fff3df', v: 'center' });
    s += F('M886 66Q932 82 978 66V142Q974 182 932 200Q890 182 886 142Z', c('foulard'), '#fff') + K.t(932, 126, K.n, 58, { F: Z, f: nb ? '#111' : '#ffffff', w: 800 });
    s += K.points(896, 236, { pas: 36, signe: (x, y, p) => K.p(`M${x} ${y - 18}C${x + 6} ${y - 6} ${x + 15} ${y} ${x + 13} ${y + 10}A13 13 0 0 1 ${x - 13} ${y + 10}C${x - 14} ${y} ${x - 4} ${y - 4} ${x} ${y - 18}Z`, p ? nb ? '#111' : c('feu2') : nb ? '#fff' : '#33214f', K.o(3, '', nb ? '#111' : '#ffd36b')) });
    // ── Les six brochettes, tendues tantôt de gauche, tantôt de droite. ──
    s += BROCHETTES.map((B, i) => { const [r, v, L] = B, y = 412 + i * 151, g = i % 2 ? -1 : 1, X = (x) => g > 0 ? x : 1050 - x, m = menteuse(B);
      let t = T(`M${X(150)} ${y + 26}L${X(978)} ${y - 2}`, 9, '#8a5630', '#999');
      t += K.g(X(130), y - 8, herisson(K, i), 1, 0, g) + K.ro(X(100), y + 34, 25, '#ffffff', K.o(3.6)) + K.t(X(100), y + 37, i + 1, 38, { F: Z, w: 800 });
      // L'écriteau, pendu à la brochette.
      const e = X(304); t += D(`M${e - 60} ${y + 4}v-16M${e + 60} ${y + 4}v-16`, 4) + F(`M${e - 92} ${y - 53}l184 -3l3 112l-188 2Z`, c('bois')) + K.t(e, y - 28, r, 39) + K.t(e, y + 22, v, 58, { F: Z, w: 800 });
      // Les trois guimauves, un peu grillées.
      const M = g > 0 ? [488, 664, 840] : [210, 386, 562];
      return t + L.map(([n, l], k) => { const x = M[k]; return Fq(x - 80, y - 58, 160, 116, c('guimauve'), 30) + C(K.p(`M${x - 78} ${y + 22}Q${x - 80} ${y + 56} ${x - 50} ${y + 56}H${x + 50}Q${x + 80} ${y + 56} ${x + 78} ${y + 22}Q${x + 56} ${y + 40} ${x} ${y + 40}T${x - 78} ${y + 22}Z`, '#f2c890', RIEN)) + Fq(x - 80, y - 58, 160, 116, 'none', 30, 'none') + K.t(x, y - 27, n, 45, { F: Z, w: 800 }) + K.ro(x, y + 25, 26, '#ffffff', K.o(3.4)) + K.t(x, y + 28, l, 41, { F: Z, w: 800 }) + (n === m[0] ? K.corr(K.r(x - 82, y - 60, 164, 120, 'none', 32, K.o(10, '', nb ? '#555' : K.ROUGE))) : ''); }).join(''); }).join('');
    // ── Deux grosses bûches ; les cases y sont taillées. ──
    s += C(K.r(-40, 1420, 1130, 240, '#2a1330', 0, RIEN)) + (nb ? K.r(-40, 1500, 1130, 100, '#fff', 0, RIEN) : '');
    s += Fq(34, 1342, 982, 140, c('bois2'), 46) + D('M90 1366H380M500 1362H900M120 1462H560M680 1466H930', 4, '#7d4a24', '#aaa');
    s += K.cases(1362, { cote: 104, jeu: 47, z: 80, F: Z, dessin: (x, y, k, i) => K.r(x, y, k, k, '#fff', 12, K.o(4.4)) + K.ro(x + k / 2, y - 14, 26, '#ffffff', K.o(3.6)) + K.t(x + k / 2, y - 11, i + 1, 38, { F: Z, w: 800 }) });
    return s + K.pied({ z: 21, f: nb ? '#111' : '#fff3df' }); },
  etapes: ['1 : à l’unité, 7,6 donne 8 et non 7, donc B. 2 : 11,4 donne 11, donc R.', '3 : au dixième, 7,37 donne 7,4, donc A. 4 : 4,07 donne 4,1, donc I ; 3,98 donne bien 4,0.', '5 : au centième, 2,456 donne 2,46, donc S. 6 : 0,093 donne 0,09, donc E ; 0,097 donne bien 0,10.', 'Les guimauves menteuses finissent sur la BRAISE.'] };
/** Un hérisson scout, en buste, le museau vers la droite ; il tient sa brochette dans la patte, en (50, 31), bien au-dessous du nez (elle semblait en sortir). n : ce qu'il porte. */
function herisson(K, n) { const nb = K.nb, E = K.encre, { F, Fr, D, T, Ar } = crayon(K, 4), P = '#7a4f3f', Q = '#5a3730', f = ['#2fa08c', '#e2553f', '#ffc64a'][n % 3];
  const pics = suite(11, i => { const a = (118 + i * 17.5) * Math.PI / 180, b = a + .154, d = a + .305, p = (t, r) => `${n1(-14 + r * Math.cos(t))} ${n1(4 + r * Math.sin(t) * .96)}`; return `${i ? 'L' : 'M'}${p(a, 50)}L${p(b, 74)}L${p(d, 50)}`; }).join('') + 'Z';
  let s = F(pics, P, '#cfcfcf') + D('M-46 -14l-10 -5M-34 -32l-7 -9M-14 -40l-3 -10M-50 10l-11 0M-42 32l-9 5', 3.4, Q, '#777');
  // Le visage, le museau pointu, l'oreille, l'œil.
  s += F('M-24 48C-40 20 -34 -22 -4 -34C16 -40 32 -28 40 -14C48 -8 58 -8 62 -2C60 8 44 12 34 14C30 32 20 44 4 52Z', '#f6d3a8') + Fr(-14, -28, 12, '#e8a98a') + Fr(62, -4, 8, E, '#111') + K.ro(20, -14, 7, E, RIEN) + K.ro(22.5, -16.5, 2.4, '#fff', RIEN) + D('M34 9Q28 16 20 14', 3.6) + (nb ? '' : Ar(8, 3, 7, '#f0927a'));
  // Le foulard, noué ; puis un chapeau, un bonnet ou une mèche.
  s += F('M-32 34Q-4 50 22 34L30 52Q-2 70 -40 52Z', f, '#dddddd');
  if (n % 3 === 0) s += F('M-52 -30Q-10 -18 40 -36L42 -46Q28 -44 18 -46C14 -72 -30 -74 -32 -44Q-44 -42 -54 -40Z', '#c98f4a', '#ffffff') + D('M-31 -45Q-6 -38 18 -47', 6, '#5a3730', '#777');
  if (n % 3 === 1) s += F('M-40 -26C-42 -68 26 -70 26 -34Q-6 -24 -40 -26Z', f, '#dddddd') + Fr(-8, -64, 9, '#fff7ee');
  return s + T('M4 58Q26 58 46 34', 13, '#f6d3a8') + Fr(50, 31, 11, '#f6d3a8') + D('M45 26l9 -3M47 33l10 -2', 3); }

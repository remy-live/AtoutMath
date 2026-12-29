// LA SERRE À TOMATES — cinq serres vues du ciel, à la même échelle, chacune coupée en quatre (0,7 + 0,5 dans un sens, 0,6 + 0,4 dans l'autre). À côté, une ardoise : les aires des morceaux. Il en manque une ; ce morceau porte la lettre.
// Les pièges : 0,4 × 0,5 = 2 (ou 0,02) au lieu de 0,2 ; 0,5 × 0,8 = 4 ; ajouter les côtés. Aucun côté ne vaut 1 ni 2, et aucun nombre de l'ardoise n'est écrit au bord de la serre : il faut vraiment multiplier. Avec les leurres, aucun autre mot (essayé au dictionnaire).
// Unicité : verifier() mesure les morceaux DESSINÉS (en unités de la page), calcule leur aire exacte, barre celles de l'ardoise, et exige qu'il n'en reste qu'un.
import { alea, compare, crayon, dit, egal, etoile, fois, plus, RIEN, semis, seul, suite, val } from '../outils-6-05.mjs';
const U = 134;
// [largeurs, hauteurs, les trois aires de l'ardoise, les lettres : haut gauche, haut droite, bas gauche, bas droite]
const SERRES = [[['0,7', '0,5'], ['0,6', '0,4'], ['0,42', '0,28', '0,2'], 'UPLI'], [['0,9', '0,4'], ['0,7', '0,5'], ['0,2', '0,45', '0,28'], 'EIMU'], [['1,2', '0,4'], ['0,7', '0,5'], ['0,6', '0,84', '0,28'], 'ALOS'], [['0,6', '0,8'], ['0,7', '0,4'], ['0,56', '0,24', '0,42'], 'LRCT'], [['0,5', '0,9'], ['0,4', '0,8'], ['0,72', '0,2', '0,36'], 'NBOC']];
const pose = (i) => [58 + (i % 2) * 474, 462 + (i >> 1) * 262], LC = 460, HC = 250;
/** Le coin haut gauche de la serre i, dans sa carte. */
const coin = (i) => { const [x, y] = pose(i); return [x + 84, y + 60]; };
const morceaux = ([L, H, , T], i) => { const [x, y] = coin(i); return suite(4, k => { const a = k % 2, b = k >> 1, w = val(L[a]) * U, h = val(H[b]) * U; return { x: x + a * val(L[0]) * U, y: y + b * val(H[0]) * U, w, h, aire: fois(L[a], H[b]), l: T[k] }; }); };
const oublie = (s, i) => { const R = morceaux(s, i), C = [...s[0], ...s[1]]; if (new Set(R.map(m => dit(m.aire))).size !== 4) throw new Error('deux morceaux de même aire'); if (R.some(m => Math.abs(m.w * m.h / U / U - val(m.aire)) > 1e-9)) throw new Error('le dessin ne dit pas les longueurs'); if (C.some(c => egal(c, '1') || egal(c, '2') || s[2].some(a => egal(a, c)))) throw new Error('un nombre se lit sans calculer'); if (!s[2].every(a => R.some(m => egal(m.aire, a)))) throw new Error('une aire de l\'ardoise n\'est pas dans la serre'); return seul(R, m => !s[2].some(a => egal(a, m.aire)), 'le morceau'); };
export default { nom: 'La serre à tomates', reponse: 'PESTO', dur: 1, maths: ['produit de deux décimaux et aire d’un rectangle'], mecanisme: 'le morceau oublié sur l’ardoise', monde: 'un jardin vu d’un drone, cinq petites serres et un jardinier qui dort dans l’herbe', source: '6e, chapitre 5',
  police: 'nunito', polices: ['lilita-one'], C: { encre: '#18331f', herbe: '#a4da6e', herbe2: '#93cd5c', sable: '#fbeec6', rouge: '#e5432f', vert: '#3f9a4b', bleu: '#2f86c9', verre: '#eefaf6', corr: '#c4128a' },
  NB: { herbe: '#ffffff', herbe2: '#ffffff', sable: '#ffffff', rouge: '#ffffff', vert: '#dddddd', bleu: '#ffffff', verre: '#ffffff' },
  consigne: 'Sur chaque ardoise, l’aire d’un morceau de la serre est oubliée. Lequel ? Écris sa lettre.', pouce: 'Écris l’aire dans chaque morceau. 0,4 × 0,5 : est-ce plus grand que 1 ?',
  verifier: () => SERRES.map((s, i) => oublie(s, i).l).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, LI = 'lilita-one', { A, Ar, F, Fr, Fv, Fq, T, D, C } = crayon(K, 4), n1 = K.n1;
    // ── La pelouse tondue en bandes, ses pâquerettes. ──
    let s = K.fond(nb ? '#fff' : c('herbe')) + C(suite(9, i => K.p(`M${-260 + i * 180} -30h90L${n1(-260 + i * 180 + 90 - 160)} 1610h-90Z`, c('herbe2'), RIEN)).join(''));
    s += C(semis(46, 0, 30, 1050, 1440, 60, 7).filter(([x, y]) => x > 670 || y < 240 || y > 460).map(([x, y, q]) => q > .5 ? K.p(`M${n1(x - 7)} ${n1(y)}q3 -9 0 -16M${n1(x)} ${n1(y)}v-20M${n1(x + 7)} ${n1(y)}q-3 -9 0 -16`, 'none', K.o(3, '', '#6fae40')) : suite(6, k => K.ro(x + 7 * Math.cos(k * 1.047), y + 7 * Math.sin(k * 1.047), 4, '#ffffff', RIEN)).join('') + K.ro(x, y, 4, '#ffd23e', RIEN)).join(''));
    // ── Le tuyau d'arrosage, qui court partout. ──
    s += T('M700 -20C640 80 640 200 690 300C740 400 620 440 560 482C420 500 40 440 26 560C14 760 20 1100 40 1180C60 1250 540 1240 560 1226', 12, c('bleu'), '#ffffff', 3.4);
    // ── Le jardinier, vu d'en haut. ──
    s += K.g(852, 240, jardinier(K), 1, 9);
    // ── Cinq allées de sable : la serre à gauche, l'ardoise à droite. ──
    s += SERRES.map((z, i) => { const [L, H, S] = z, [bx, by] = pose(i), [x, y] = coin(i), w = val(plus(...L)) * U, h = val(plus(...H)) * U, R = morceaux(z, i), bon = oublie(z, i);
      let t = C(K.r(bx + 6, by + 8, LC, HC, '#4f8a35', 16, 'stroke="none" opacity=".55"')) + Fq(bx, by, LC, HC, c('sable'), 16) + Fq(x - 5, y - 5, w + 10, h + 10, c('verre'), 6, '#ffffff', 5);
      // Dans le verre : le reflet, les pieds de tomates dans les coins des grands morceaux.
      t += C(R.map(m => K.p(`M${n1(m.x + 5)} ${n1(m.y + m.h * .5)}L${n1(m.x + Math.min(m.w, m.h) * .5)} ${n1(m.y + 5)}`, 'none', K.o(3, 'opacity=".9"', '#ffffff'))).join(''));
      t += R.map((m, k) => { const q = alea(i * 9 + k + 3), P = Math.max(m.w, m.h) < 88 ? [] : [[15, 15], [m.w - 15, m.h - 15], ...(m.w > 90 ? [[m.w - 15, 15], [15, m.h - 15]] : [])]; return P.map(([a, b]) => K.g(m.x + a, m.y + b, K.p(etoile(0, 0, 11, 6, .6, q(0, 60)), nb ? '#ffffff' : c('vert'), nb ? K.o(1.8, '', '#777') : RIEN) + K.ro(q(-2, 2), q(-2, 2), 4.4, nb ? '#777' : c('rouge'), RIEN))).join(''); }).join('');
      t += D(`M${n1(R[1].x)} ${y}v${n1(h)}M${x} ${n1(R[2].y)}h${n1(w)}`, 5) + R.map(m => K.t(m.x + m.w / 2, m.y + m.h / 2 + 2, m.l, 44, { w: 900, halo: nb ? '#fff' : c('verre'), he: 9 })).join('') + K.corr(K.r(bon.x + 4, bon.y + 4, bon.w - 8, bon.h - 8, 'none', 5, K.o(8, '', K.ROUGE)));
      // Les longueurs, le long des bords.
      t += [0, 1].map(a => K.t(R[a].x + R[a].w / 2, y - 28, L[a], 37, { w: 800 }) + K.t(x - 14, R[a * 2].y + R[a * 2].h / 2 + 1, H[a], 37, { w: 800, a: 'end' })).join('');
      // L'ardoise : son titre dit ce qu'on y lit.
      const ax = bx + LC - 134, ay = by + 10; t += Fq(ax, ay, 124, HC - 20, nb ? '#fff' : '#2c4b45', 8) + C(K.r(ax, ay, 124, HC - 20, 'none', 8, K.o(9, '', '#c98a4b')) + K.r(ax - 5, ay - 5, 134, HC - 10, 'none', 11, K.o(3))) + K.t(ax + 62, ay + 30, 'aires', 36, { w: 800, f: nb ? '#111' : '#ffe08a' }) + K.p(`M${ax + 18} ${ay + 53}H${ax + 106}`, 'none', K.o(3, '', nb ? '#111' : '#ffe08a')) + [...S, '?'].map((v, k) => K.t(ax + 62, ay + 80 + k * 41, v, 38, { w: 800, f: nb ? '#111' : '#ffffff' })).join('');
      return t + tomate(K, bx + 30, by + 32, i + 1); }).join('');
    // ── Le drone, son ombre, et l'écriteau planté dans l'herbe. ──
    s += K.g(536, 990, K.p('M96 150V226M330 150V226', 'none', K.o(16)) + K.p('M96 150V226M330 150V226', 'none', K.o(8, '', nb ? '#ddd' : '#b9783f')) + Fq(0, 2, 452, 176, nb ? '#fff' : '#f0c98a', 12) + K.txt(16, 6, 420, 168, 'Longueurs en mètres.<br>Chaque nombre de l’ardoise est l’AIRE d’un morceau.', { z: 37, w: 800, lh: 1.12, a: 'center', v: 'center' })) + C(K.g(950, 1236, drone(K, true), .4, -14)) + K.g(944, 1184, drone(K), .52, -14);
    // ── Le titre, la consigne, le numéro. ──
    s += K.t(66, 100, 'La serre', 104, { F: LI, a: 'start', f: nb ? '#111' : c('rouge'), halo: '#fff', he: 16 }) + K.t(66, 198, 'à tomates', 104, { F: LI, a: 'start', f: nb ? '#111' : c('rouge'), halo: '#fff', he: 16 });
    s += K.consigne(66, 254, 580, 190, { z: 42, w: 800, lh: 1.08, v: 'center' });
    s += C(K.p('M-30 1262C200 1244 420 1270 640 1260S980 1250 1080 1264V1500H-30Z', c('sable'), RIEN) + K.p('M-30 1262C200 1244 420 1270 640 1260S980 1250 1080 1264', 'none', K.o(4)) + semis(40, 10, 1282, 1030, 205, 40, 4).map(([x, y]) => K.ov(x, y, 7, 5, '#e6d197', RIEN)).join(''));
    s += K.points(560, 72, { pas: 36, signe: (x, y, p) => K.ro(x, y, 14, p ? (nb ? '#111' : c('rouge')) : '#ffffff', K.o(3.4)) + K.p(`M${x} ${y - 12}l-5 -6M${x} ${y - 12}l5 -6`, 'none', K.o(3.4, '', nb ? '#111' : c('vert'))) }) + K.t(597, 116, K.n, 48, { F: LI });
    return s + K.cases(1364, { cote: 108, jeu: 70, z: 80, marque: 42, dessin: (x, y, k) => K.r(x - 8, y - 8, k + 16, k + 16, nb ? '#fff' : c('vert'), 12, K.o(4)) + K.r(x, y, k, k, '#fff', 6, K.o(4)) }) + K.pied({ z: 20, w: 700 }); },
  marque: (K, i) => tomate(K, 0, 0, i + 1),
  etapes: ['Je calcule l’aire des quatre morceaux, et je barre celles de l’ardoise.', '1 : 0,5 × 0,6 = 0,3 (P). 2 : 0,9 × 0,7 = 0,63 (E). 3 : 0,4 × 0,5 = 0,2 (S). 4 : 0,8 × 0,4 = 0,32 (T). 5 : 0,5 × 0,8 = 0,4 (O).', 'Des dixièmes fois des dixièmes donnent des centièmes : 5 × 6 = 30, donc 0,5 × 0,6 = 0,30.', 'Contrôle de la serre 1 : 0,42 + 0,3 + 0,28 + 0,2 = 1,2, et 1,2 × 1 = 1,2.', 'Pour changer de la sauce tomate : du PESTO !'] };
/** Une tomate vue de dessus : elle porte le numéro. */
const tomate = (K, x, y, n) => K.ro(x, y, 27, K.nb ? '#111' : K.c('rouge'), K.o(4)) + (K.nb ? '' : K.p(etoile(x, y - 25, 14, 5, .45), K.c('vert'), K.o(2.6))) + K.t(x, y + 3, n, 38, { w: 900, f: '#ffffff' });
/** Le drone, vu de dessus ; ombre : sa silhouette sur l'herbe. */
function drone(K, ombre = false) { const c = K.c, nb = K.nb, X = [[-74, -62], [74, -62], [-74, 62], [74, 62]]; if (ombre) return K.g(0, 0, X.map(([x, y]) => K.ro(x, y, 44, '#4f8a35', 'stroke="none" opacity=".45"') + K.p(`M0 0L${x} ${y}`, 'none', K.o(16, 'opacity=".45"', '#4f8a35'))).join('') + K.r(-36, -44, 72, 88, '#4f8a35', 22, 'stroke="none" opacity=".45"'));
  return X.map(([x, y]) => K.p(`M0 0L${x} ${y}`, 'none', K.o(22)) + K.p(`M0 0L${x} ${y}`, 'none', K.o(14, '', nb ? '#ddd' : '#f2f5f7'))).join('') + X.map(([x, y], i) => K.ro(x, y, 46, nb ? '#fff' : '#ffffff', `${K.o(4)} fill-opacity=".72"`) + K.g(x, y, K.p('M0 0C10 -12 30 -12 42 -4C30 6 12 8 0 0C-10 12 -30 12 -42 4C-30 -6 -12 -8 0 0Z', nb ? '#ddd' : '#c3d3da', K.o(3)), 1, 25 + i * 50) + K.ro(x, y, 8, K.encre, RIEN)).join('')
    + K.r(-38, -48, 76, 96, nb ? '#fff' : c('rouge'), 24, K.o(4)) + K.r(-24, -34, 48, 40, nb ? '#fff' : '#ffffff', 12, K.o(3.4)) + K.ro(0, -14, 13, K.encre, RIEN) + K.ro(5, -19, 4, '#ffffff', RIEN) + K.p('M-18 26H18M-12 36H12', 'none', K.o(4, '', nb ? '#111' : '#ffffff')); }
/** Le jardinier endormi, vu de dessus, la tête en haut ; le centre du ventre vers (0, 0). */
function jardinier(K) { const nb = K.nb, f = (h, g = '#ffffff') => nb ? g : h, o = (e = 4) => K.o(e), P = f('#f3c49a'), J = f('#2f6fb0', '#dddddd'), V = f('#ffd35a'), S = RIEN, tube = (d, e, h) => K.p(d, 'none', o(e + 8)) + K.p(d, 'none', K.o(e, '', h));
  // L'ombre, les bras derrière la tête, les jambes, les bottes.
  let s = nb ? '' : K.g(8, 10, K.p('M-60 -60C-120 -130 -60 -190 0 -170S120 -130 60 -60L56 170H-56Z', '#4f8a35', 'stroke="none" opacity=".5"'));
  s += tube('M-44 -48Q-104 -70 -92 -112Q-82 -138 -46 -130', 26, V) + tube('M44 -48Q104 -70 92 -112Q82 -138 46 -130', 26, V);
  s += tube('M-22 60Q-34 110 -28 140', 38, J) + tube('M24 60Q34 100 8 140', 38, J) + K.p('M-50 134H-6C-4 156 -8 180 -28 180S-54 156 -50 134Z', f('#3f9a4b', '#bbbbbb'), o()) + K.p('M-16 134H30C34 158 24 180 4 180S-18 158 -16 134Z', f('#3f9a4b', '#bbbbbb'), o());
  // Le ventre, sa salopette, un déplantoir dans la poche. (Un chapeau vu de dessus, posé là, faisait une cible en noir et blanc.)
  s += K.p('M-46 -62C-66 -30 -62 40 -46 76H46C62 40 66 -30 46 -62Z', V, o()) + K.p('M-54 -4C-56 30 -52 56 -46 76H46C52 56 56 30 54 -4C40 -8 34 -20 32 -34H-32C-34 -20 -40 -8 -54 -4Z', J, o()) + K.p('M-30 -34L-36 -62M30 -34L36 -62', 'none', o(13)) + K.p('M-30 -34L-36 -62M30 -34L36 -62', 'none', K.o(6, '', J));
  s += K.p('M-22 16H22V40Q22 52 0 52T-22 40Z', f('#4a8ad0', '#f2f2f2'), o(3.4)) + K.g(8, 16, K.p('M-5 0V-14H5V0Z', f('#c98a4b', '#bbbbbb'), o(3)) + K.r(-9, -26, 18, 13, f('#e5432f', '#ffffff'), 6, o(3)), 1, 12) + [-32, 32].map(x => K.ro(x, -28, 6, f('#ffd35a'), o(2.8))).join('');
  // La tête : des moustaches, deux yeux fermés, une tomate sur le nez.
  s += K.p('M-44 -110C-52 -150 -24 -168 0 -168S52 -150 44 -110C40 -78 22 -66 0 -66S-40 -78 -44 -110Z', P, o()) + K.p('M-46 -118C-54 -160 -20 -176 0 -174S54 -160 46 -118C38 -142 20 -150 0 -150S-38 -142 -46 -118Z', f('#8a4a26', '#999999'), o()) + K.p('M-30 -120q9 8 18 0M12 -120q9 8 18 0', 'none', o(4)) + (nb ? '' : K.ro(-29, -103, 8, '#ef7f64', 'stroke="none" opacity=".55"') + K.ro(29, -103, 8, '#ef7f64', 'stroke="none" opacity=".55"'));
  s += K.p('M0 -96C-14 -104 -34 -100 -42 -86C-28 -80 -10 -78 0 -88C10 -78 28 -80 42 -86C34 -100 14 -104 0 -96Z', f('#8a4a26', '#999999'), o(3.4)) + K.ro(0, -112, 15, f('#e5432f'), o(3.6)) + K.p(etoile(0, -124, 9, 5, .42), f('#3f9a4b', '#999999'), o(2.2)) + K.p('M-6 -78q6 6 12 0', 'none', o(3));
  return s + K.t(56, -138, 'z', 40, { F: 'lilita-one', w: 400, halo: '#fff', he: 8 }) + K.t(80, -178, 'Z', 50, { F: 'lilita-one', w: 400, halo: '#fff', he: 8 }); }

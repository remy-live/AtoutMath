// TÊTE EN BAS — neuf chauves-souris lisent le journal. Chaque journal porte un nombre et annonce le suivant : « inverse de 4 ». On part de l'écriteau et l'on va de journal en journal, six fois.
// Les pièges sont des journaux eux aussi : prendre l'opposé (−4 au lieu d'un quart), ou écrire 0,5 en fraction sans la retourner. Ils mènent à « fin » trop tôt, ou font tourner en rond : l'élève voit qu'il s'est trompé.
// Unicité : verifier() suit la chaîne sur les journaux DESSINÉS ; chaque inverse n'y est qu'une fois. Tous les chemins faux ont été suivis : aucun n'a six lettres et un sens.
import { FR, RIEN, cherche, colonne, crayon, exige, inverse, ligne, lu, pareil, signes, suite, titre } from '../outils-7-04.mjs';
const DEPART = ['3', '5'];
// [le nombre du journal, sa lettre, le nombre dont il annonce l'inverse, l'air de la lectrice]
const JOURNAUX = [['2', 'C', ['−1', '6'], 'lunettes'], ['−4', 'I', '0,1', 'casque'], [['5', '3'], 'N', '4', 'noeud'], [['1', '2'], 'L', ['3', '5'], 'endormie'], [['2', '7'], 'A', '0,1', 'bigoudis'], ['−6', 'T', ['7', '2'], 'monocle'], ['10', 'R', null, 'lunettes'], [['−3', '5'], 'S', ['7', '2'], 'noeud'], [['1', '4'], 'E', '0,5', 'casque']];
const chaine = () => { let n = DEPART, m = [], k = 0; while (n) { const v = inverse(lu(n)), L = JOURNAUX.filter(j => pareil(lu(j[0]), v)); exige(L.length === 1, 'aucun journal, ou deux, pour cet inverse'); m.push(JOURNAUX.indexOf(L[0])); n = L[0][2]; exige(++k < 10, 'la chaîne tourne en rond'); } return m; };
export default { nom: 'Lire à l’envers', reponse: 'NECTAR', dur: 1, maths: ['inverse d’un nombre (à ne pas confondre avec son opposé)'], mecanisme: 'une chaîne de journaux, d’inverse en inverse', monde: 'une grotte au petit matin, neuf chauves-souris pendues qui lisent leur journal', source: '4e, chapitre 4',
  police: 'barlow-condensed', polices: ['luckiest-guy'], C: { encre: '#141a3a', roche: '#27315f', roche2: '#35427c', bord: '#5768ad', orange: '#ff9a3d', papier: '#fff7e4', lilas: '#d3b2ea', lilas2: '#a27fc4', rose: '#ff9fb0', corr: '#d4145f' },
  NB: { roche: '#ffffff', roche2: '#ffffff', bord: '#dddddd', orange: '#ffffff', papier: '#ffffff', lilas: '#ffffff', lilas2: '#d9d9d9', rose: '#eeeeee' },
  consigne: 'Pars de l’écriteau. Quel journal porte ce nombre, à gauche ? Écris sa lettre, puis cherche le nombre annoncé à droite… jusqu’à la fin.',
  pouce: 'Un nombre multiplié par son inverse donne 1. Par quoi multiplier 4 pour obtenir 1 ?',
  verifier: () => { return chaine().map(i => JOURNAUX[i][1]).join(''); },
  marque: (K, i) => K.t(0, 0, i + 1, 42, { w: 700, f: K.nb ? '#111' : K.c('orange') }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, T = 'luckiest-guy', { F, Fr, Fv, Fq, C, D } = crayon(K, 4), CL = nb ? '#111' : c('papier'), ordre = chaine();
    let s = K.fond(nb ? '#fff' : c('roche'));
    // La grotte : des nappes de roche, des gouttes, des cristaux dans les coins.
    s += C(K.p('M-30 640C200 560 360 700 560 640S900 560 1090 660V1010C900 930 700 1050 500 980S160 900 -30 1000Z', c('roche2'), RIEN) + suite(26, i => { const x = (i * 379) % 1050, y = 420 + (i * 217) % 880; return K.ro(x, y, 3 + i % 4, c('bord'), `${RIEN} opacity=".5"`); }).join(''));
    // ── Le titre, à l'endroit puis la tête en bas. ──
    s += titre(K, 74, 118, 'Lire', 100, { F: T, a: 'start', f: c('orange'), bord: E, be: 14, ombre: E, dx: 4, dy: 7 }) + K.g(480, 106, titre(K, 0, 8, 'à l’envers', 80, { F: T, f: c('papier'), bord: E, be: 14, ombre: E, dx: -4, dy: -7 }), 1, 180);
    s += K.g(930, 98, F('M-54 -34L-30 -48L40 -44L56 -8L38 40L-34 46L-58 10Z', nb ? '#fff' : c('bord')) + K.t(0, 4, K.n, 60, { F: T, f: CL }));
    s += signes(K, 744, 100, 40, (p) => K.p('M-13 -26H13L5 2L0 26L-5 2Z', p ? (nb ? '#111' : c('orange')) : 'none', K.o(3.4, '', nb ? '#111' : c('orange'))));
    s += K.consigne(66, 192, 610, 206, { z: 42, w: 600, lh: 1.14, v: 'top', f: CL });
    // ── L'écriteau du départ. ──
    s += D('M768 170V212M918 170V212', 5, '#8995d0') + K.g(844, 290, F('M-138 -78L134 -84L140 86L-134 92Z', c('orange'), '#ffffff', 5) + K.t(0, -44, 'Départ', 46, { w: 800 }) + K.t(-30, 32, 'inverse de', 42, { w: 600 }) + colonne(K, 88, 29, ...DEPART, 44, { w: 700, k: .84 }), 1, -1);
    // ── Neuf lectrices, trois corniches. ──
    s += suite(3, r => corniche(424 + r * 292, r)).join('');
    s += JOURNAUX.map((j, i) => K.g(66 + 153 + (i % 3) * 306, 424 + Math.floor(i / 3) * 292, chauve(j, i))).join('');
    // ── Le sol de la grotte et les cases. ──
    s += F('M-40 1330L30 1300L70 1322L150 1296L230 1326L330 1304L470 1328L560 1300L660 1324L800 1298L880 1322L960 1294L1090 1326V1640H-40Z', nb ? '#fff' : '#1a2148', '#ffffff', 4.5);
    s += K.cases(1384, { cote: 100, jeu: 48, z: 78, rx: 10, marque: 26, F: 'barlow-condensed' });
    return s + K.pied({ z: 22, w: 600, f: CL });
    /** La corniche où l'on s'accroche, et ses stalactites entre deux dormeuses. */
    function corniche(y, r) { return F(`M-40 ${y - 14}H1090V${y + 6}${suite(4, i => { const x = 66 + (3 - i) * 306, k = 26 + ((3 - i) * 31 + r * 17) % 26; return `L${x + 20} ${y + 6}L${x - 2} ${y + 6 + k}L${x - 24} ${y + 6}`; }).join('')}L-40 ${y + 6}Z`, c('bord'), '#ffffff', 4); }
    /** Une chauve-souris pendue : les pieds en (0, 0), la tête en bas, et son journal à l'endroit… pour nous. */
    function chauve([n, l, suivant, air], i) { const P = c('lilas'), P2 = c('lilas2'), R = c('rose'), rang = ordre.indexOf(i); let g = '';
      // Les ailes repliées, les pattes, le ventre.
      g += D('M-20 -2V22M20 -2V22', 13, E) + D('M-20 -2V22M20 -2V22', 5.5, '#a27fc4', '#ffffff') + [-20, 20].map(x => D(`M${x - 9} -14V0M${x} -16V2M${x + 9} -14V0`, 5)).join('');
      g += F('M-34 26C-86 30 -128 66 -140 116L-96 110L-60 190H60L96 110L140 116C128 66 86 30 34 26Z', P2, '#dddddd') + F('M0 10C44 10 60 44 54 100H-54C-60 44 -44 10 0 10Z', P, '#ffffff');
      // La tête, à l'envers : les yeux dépassent sous le journal, les oreilles pendent.
      g += F('M-50 222C-66 240 -66 264 -54 282C-34 274 -20 260 -16 242ZM50 222C66 240 66 264 54 282C34 274 20 260 16 242Z', P, '#ffffff') + F('M-46 240C-54 252 -54 262 -50 270C-38 264 -30 256 -28 248ZM46 240C54 252 54 262 50 270C38 264 30 256 28 248Z', R, '#eeeeee', 2.4) + F('M-58 200C-58 252 -30 260 0 260S58 252 58 200Z', P, '#ffffff');
      const dort = air === 'endormie'; g += [-1, 1].map(q => dort ? D(`M${q * 23 - 12} 234q12 -12 24 0`, 4) : K.ro(q * 23, 229, 13.5, '#ffffff', K.o(3.2)) + K.ro(q * 23, 222, 6.5, E, RIEN)).join('');
      if (air === 'lunettes') g += [-1, 1].map(q => K.ro(q * 23, 229, 19, 'none', K.o(4.4, '', nb ? '#111' : '#e0622a'))).join('') + D('M-5 229H5', 4.4, '#e0622a');
      if (air === 'monocle') g += K.ro(23, 229, 19, 'none', K.o(4.4, '', nb ? '#111' : '#c98a00')) + D('M40 236Q64 240 80 268', 3, '#ffd35a');
      if (air === 'casque') g += D('M-60 236C-54 288 54 288 60 236', 13) + D('M-60 236C-54 288 54 288 60 236', 5.5, c('orange'), '#ffffff') + [-1, 1].map(q => Fq(q * 60 - 12, 210, 24, 38, c('orange'), 10, '#ffffff', 4)).join('');
      if (air === 'noeud') g += F('M0 262L-30 248V278ZM0 262L30 248V278Z', c('orange'), '#dddddd', 3.6) + Fr(0, 263, 7, c('orange'), '#ffffff', 3.2);
      if (air === 'bigoudis') g += [-30, 0, 30].map(x => Fq(x - 13, 251, 26, 17, R, 8, '#eeeeee', 3.4) + D(`M${x - 5} 254V266M${x + 5} 254V266`, 2.4)).join('');
      if (dort) g += K.decor(K.t(88, 240, 'z', 34, { w: 700, f: CL }) + K.t(110, 258, 'z', 26, { w: 700, f: CL }));
      // Le journal : à gauche son nombre, à droite celui qu'il annonce.
      const X = -138; g += K.g(0, 142, (nb ? '' : K.p('M-132 -56L0 -46L144 -56V70L4 78L-132 70Z', '#0d1230', `${RIEN} opacity=".35"`)) + F(`M${X} -64Q-90 -72 -38 -62Q50 -74 140 -64V64Q50 56 -38 68Q-90 56 ${X} 64Z`, c('papier'), '#ffffff', 4.4) + D('M-38 -62V68', 3.4));
      g += K.g(0, 142, (Array.isArray(n) ? ligne(K, -88, 0, n[0][0] === '−' ? ['−', [n[0].slice(1), n[1]]] : [n], n[0][0] === '−' ? 46 : 50, { w: 800, k: .86, e: .22 }).svg : K.t(-88, 3, n, 62, { w: 800 })) + (suivant === null ? K.t(51, 2, 'fin', 54, { w: 700 }) : K.t(51, -45, 'inverse de', 38, { w: 600 }) + suite1(suivant)));
      g += [-1, 1].map(q => D(`M${q * 140 - 6} 124q6 -8 12 0M${q * 140 - 6} 136q6 -8 12 0`, 6)).join('');
      // La lettre, sur le ventre ; à la solution, le tour de lecture.
      g += K.ro(0, 43, 31, '#ffffff', K.o(4)) + K.t(0, 46, l, 48, { w: 800 }) + (rang >= 0 ? K.corr(K.ro(0, 43, 35, 'none', K.o(8, '', K.ROUGE)) + K.ro(92, 40, 23, K.nb ? '#fff' : K.ROUGE, K.o(3)) + K.t(92, 42, rang + 1, 36, { w: 800, f: K.nb ? '#111' : '#fff' })) : '');
      return g; }
    function suite1(v) { return Array.isArray(v) ? (v[0][0] === '−' ? ligne(K, 46, 14, ['−', [v[0].slice(1), v[1]]], 38, { w: 700, k: .84, e: .24 }).svg : colonne(K, 51, 14, v[0], v[1], 38, { w: 700, k: .84 })) : K.t(51, 17, v, 56, { w: 700 }); } },
  etapes: [`On retourne chaque nombre écrit en fraction ; le signe, lui, ne change pas. L’inverse de ${FR(3, 5)} est ${FR(5, 3)} (N). 4 = ${FR(4, 1)}, donc ${FR(1, 4)} (E). 0,5 = ${FR(1, 2)}, donc 2 (C). −${FR(1, 6)} donne −6 (T). ${FR(7, 2)} donne ${FR(2, 7)} (A). 0,1 = ${FR(1, 10)}, donc 10 (R), et c’est la fin.`, 'Le piège : −4 est l’opposé de 4, pas son inverse. Le mot est NECTAR.'] };

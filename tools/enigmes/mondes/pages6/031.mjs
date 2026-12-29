// LES COMPLÉMENTS DU BOULANGER — trois étagères, un total chacune (1, 10, 100). Chaque chouette porte un nombre : quelle brioche le complète jusqu'au total ? La brioche donne sa lettre.
// Les pièges, un par chouette : oublier la retenue (0,37 et 0,73 font 1,10 ; 9,7 et 1,3 font 11), prendre 0,4 pour 0,04, compléter à la dizaine d'au-dessus (45 et 65).
// Unicité : verifier() ajoute les nombres DESSINÉS, en centièmes, et exige une brioche et une seule par chouette. Sur toutes les façons de se tromper de brioche dans une étagère, une seule suite de lettres est un mot (dictionnaire).
import { arc, cent, crayon, distincts, doux, enseigne, exige, oval, RIEN, suite } from '../outils-6-04.mjs';
const ETAGERES = [
  { total: '1', chouettes: ['0,37', '0,4'], brioches: [['0,96', 'I'], ['0,63', 'L'], ['0,6', 'E'], ['0,73', 'M']] },
  { total: '10', chouettes: ['9,7', '2,5'], brioches: [['7,5', 'U'], ['1,3', 'C'], ['0,3', 'V'], ['8,5', 'F']] },
  { total: '100', chouettes: ['45', '99,2'], brioches: [['65', 'L'], ['0,8', 'E'], ['1,8', 'A'], ['55', 'R']] }];
const place = (E, c) => { const L = E.brioches.map(([n], i) => [cent(n), i]).filter(([n]) => n + cent(c) === cent(E.total)); if (L.length !== 1) throw new Error(`${c} : ${L.length} brioches`); return L[0][1]; };
export default { nom: 'Les compléments du boulanger', reponse: 'LEVURE', dur: 1, maths: ['compléter un décimal à 1, à 10, à 100'], mecanisme: 'le complément à 1, à 10, à 100', monde: 'un fournil au petit matin, des brioches à tête et des chouettes en toque', source: '6e, chapitre 4',
  police: 'baloo-2', polices: ['oleo-script', 'rubik'], C: { encre: '#2f2148', nuit: '#4a3a7c', rose: '#f4937f', or: '#f8c25c', croute: '#cf8238', mur: '#ffe9d2', creme: '#fff8ea', corr: '#00806b' }, NB: { nuit: '#ffffff', rose: '#ffffff', or: '#ffffff', croute: '#e2e2e2', mur: '#ffffff', creme: '#ffffff' },
  consigne: 'Quelle brioche complète le nombre de chaque chouette, jusqu’au total de l’étagère ? Écris les lettres.', pouce: 'Combien manque-t-il à 0,37 pour faire 1 ? Vérifie toujours en posant l’addition.',
  verifier: () => ETAGERES.map(E => { distincts(E.brioches.map(b => cent(b[0])), 'brioches'); const [a, b] = E.chouettes.map(c => place(E, c)); exige(a !== b, 'deux chouettes, deux brioches'); return E.brioches[a][1] + E.brioches[b][1]; }).join(''),
  marque: (K, i) => K.r(-51, -24, 102, 46, K.nb ? '#fff' : '#fff8ea', 14, K.o(3.4)) + K.t(0, 1, ETAGERES[i >> 1].chouettes[i % 2], 37, { F: 'rubik', w: 600 }),
  feuille(K) { const nb = K.nb, E = K.encre, c = K.c, o = K.o, q = crayon(K, 3.6), { F, Fr, Fv, Fq, A, D, O, S } = q;
    let s = K.fond(c('mur'));
    // ── L'aube, derrière la grande vitre : la nuit violette finit en orange. ──
    const TOITS = 'M-30 404H1090V-40H-30Z';
    s += S(K.p(TOITS, K.degrade('aube', [[0, '#3b2f6d'], [.42, '#7d5592'], [.72, '#f08d84'], [1, '#ffd27a']]), RIEN) + K.grain(.1, '#2f2148', { b: [-30, -30, 1110, 440] }));
    s += S(K.suite(17, i => { const r = K.alea(i + 5); return K.ro(r(0, 1050), r(-10, 190), r(1.6, 3.4), '#fff3d0', `${RIEN} opacity="${K.n1(r(.5, .95))}"`); }).join(''));
    // Le bandeau de carreaux de faïence, sous la vitre : le mur clair.
    s += S(K.r(-30, 404, 1110, 1200, '#ffe9d2', 0, RIEN)) + S(K.p(suite(12, i => `M${i * 100 - 40} 404V1290`).join('') + suite(9, j => `M-30 ${404 + j * 100}H1080`).join(''), 'none', o(2, '', '#fbd9b8')));
    // ── La patronne, toque et rouleau à pâtisserie : elle montre l'exemple. ──
    s += S(K.ro(850, 300, 150, '#ffd98a', `${RIEN} opacity=".55"`)) + K.g(842, 404, patronne(K, q)) + Fq(684, 474, 400, 24, '#a4622f', 0, '#ffffff', 4) + S(K.r(686, 476, 398, 8, '#c98147', 0, RIEN));
    // ── Le titre, la consigne. ──
    s += enseigne(K, 70, 104, 'Les compléments', 88, { F: 'oleo-script', w: 700, a: 'start', f: '#fff8ea', bord: '#2f2148', be: 9, ombre: '#2f2148', dx: 5, dy: 7 }) + enseigne(K, 70, 208, 'du boulanger', 106, { F: 'oleo-script', w: 700, a: 'start', f: '#ffd27a', bord: '#2f2148', be: 9, ombre: '#2f2148', dx: 5, dy: 7 });
    s += F('M86 270H640Q666 270 666 296V322L730 316L666 360V466Q666 492 640 492H86Q60 492 60 466V296Q60 270 86 270Z', '#fff8ea') + K.consigne(86, 272, 566, 220, { z: 43, w: 600, lh: 1.1, v: 'center' });
    // ── Les trois étagères. ──
    const Y = [706, 966, 1226], XC = [136, 286], XB = [452, 608, 764, 920];
    ETAGERES.forEach((L, k) => { const y = Y[k];
      s += O(`M-30 ${y + 44}H1080V${y + 62}H-30Z`, '#e9b98d', 'opacity=".6"') + Fq(-40, y, 1130, 44, '#a4622f', 0, '#ffffff', 4) + S(K.r(-40, y + 2, 1130, 11, '#c98147', 0, RIEN) + K.p(`M-30 ${y + 26}q200 -8 420 2t700 -2M-30 ${y + 35}q300 6 560 0t560 2`, 'none', o(2, '', '#7f4720')));
      L.chouettes.forEach((n, i) => { s += K.g(XC[i], y, chouette(K, q, n, k * 2 + i)); });
      L.brioches.forEach(([n, l], i) => { s += K.g(XB[i], y, brioche(K, q, n, l, k * 4 + i)); });
      L.chouettes.forEach((n, i) => { const b = place(L, n); s += K.corr(K.p(arc([XC[i] + 12, y - 176], [XB[b] - 14, y - 156], -26 - 6 * (b - i)), 'none', o(6, '', K.ROUGE)) + K.r(XB[b] - 59, y - 61, 118, 56, 'none', 13, o(7, '', K.ROUGE))); });
      // Le total, sur une ardoise clouée au milieu de la planche.
      s += Fq(395, y - 2, 260, 58, '#2f2148', 12, '#ffffff', 4) + K.t(525, y + 28, `total : ${L.total}`, 40, { F: 'rubik', w: 600, f: nb ? '#111' : '#fff8ea' }) + [410, 640].map(x => K.ro(x, y + 27, 4.5, nb ? '#111' : '#f8c25c', RIEN)).join(''); });
    // ── Le plan de travail : le numéro sur un sac de farine, les cases sur la pâte. ──
    s += Fq(-40, 1312, 1130, 300, '#7d5592', 0, '#ffffff', 4) + S(K.r(-40, 1314, 1130, 12, '#a77cb8', 0, RIEN));
    s += F('M66 1484C54 1440 56 1396 74 1366C64 1352 70 1340 84 1344C104 1350 128 1350 148 1344C162 1340 168 1352 158 1366C176 1396 178 1440 166 1484Z', '#fff8ea', '#ffffff', 4) + D('M78 1366Q116 1376 154 1366', 3.4, '#cf8238') + K.t(116, 1412, K.n, 56, { w: 800 }) + K.points(84, 1456, { pas: 32, signe: (x, y, p) => K.p(`M${x - 13} ${y + 9}Q${x} ${y - 30} ${x + 13} ${y + 9}Q${x + 5} ${y - 1} ${x} ${y - 1}Q${x - 5} ${y - 1} ${x - 13} ${y + 9}Z`, p ? (nb ? '#111' : '#cf8238') : '#fff', o(2.8)) });
    s += S(K.grain(.07, '#7f4720', { b: [-30, 404, 1110, 1200] }));
    return s + K.cases(1384, { cote: 102, jeu: 29, x: 594, marque: 32, dessin: (x, y, k) => K.r(x, y, k, k, '#fff', 14, o(4.4)) }) + S(K.p('M-30 1500H1080V1620H-30Z', '#5f4480', RIEN)) + K.pied({ z: 20, f: nb ? '#111' : '#fff8ea', w: 500 }); },
  etapes: ['En haut, 0,37 + 0,63 = 1 (L) et 0,4 + 0,6 = 1 (E). Avec 0,73, on dépasse : 0,37 + 0,73 = 1,1.', 'Au milieu, 9,7 + 0,3 = 10 (V) et 2,5 + 7,5 = 10 (U).', 'En bas, 45 + 55 = 100 (R) et 99,2 + 0,8 = 100 (E).', 'On pose l’addition pour vérifier, sans oublier la retenue. C’est la LEVURE qui fait gonfler les brioches.'] };
/** Une chouette mal réveillée, la tête toute ronde (avec des aigrettes, ce serait un hibou), les pattes en (0, 0), haute de 180 ; son nombre sur le tablier. */
function chouette(K, { F, Fr, Fv, D, S }, n, i) { const nb = K.nb, o = K.o, [P, P2] = [['#b97b4e', '#e9c49a'], ['#8d7bb5', '#d6cbe8'], ['#f1e2cb', '#fffaf0']][i % 3], pau = [.5, .32, .62][i % 3], G = ['#d9d9d9', '#ececec', '#ffffff'][i % 3];
  let s = [-20, 20].map(x => D(`M${x - 9} -4v8M${x} -5v10M${x + 9} -4v8`, 6, '#e08a2e', '#111')).join('');
  s += F('M-60 -66C-64 -118 -44 -146 0 -146C44 -146 64 -118 60 -66C58 -22 38 -2 0 -2C-38 -2 -58 -22 -60 -66Z', P, G);
  s += F('M-58 -84C-78 -66 -76 -34 -56 -16C-50 -30 -50 -60 -58 -84ZM58 -84C78 -66 76 -34 56 -16C50 -30 50 -60 58 -84Z', P, G);
  s += [-1, 1].map(g => Fv(g * 23, -108, 25, 25, P2) + Fr(g * 23, -106, 14.5, '#ffffff', '#ffffff', 3) + K.ro(g * 23, -103, 7.4, K.encre, RIEN) + K.ro(g * 23 - 2.6, -106, 2.4, '#fff', RIEN) + K.p(`M${g * 23 - 16} -106A16 16 0 0 1 ${g * 23 + 16} -106Q${g * 23} ${-122 + 32 * pau} ${g * 23 - 16} -106Z`, nb ? '#fff' : P2, o(3))).join('') + F('M-8 -101Q0 -106 8 -101L0 -84Z', '#e08a2e', '#ffffff', 3);
  // La toque, un peu de travers.
  s += K.g(0, -139, F('M-22 4C-24 -8 -28 -12 -34 -16C-46 -30 -24 -44 -14 -36C-8 -50 14 -50 18 -36C32 -42 46 -26 34 -14C28 -10 24 -6 23 4Q0 10 -22 4Z', '#ffffff') + D('M-10 -4v-12M4 -4v-14M16 -4v-11', 2.6, '#b9aed2', '#999'), 1, [-7, 6, -4][i % 3]);
  return s + F(doux([[-53, -80], [53, -80], [55, -18], [-55, -18]], 13), '#ffffff', '#ffffff', 3.4) + K.t(0, -48, n, 42, { F: 'rubik', w: 600 }); }
/** Une brioche à tête, le bas en (0, 0), haute de 156 : le corps cannelé et évasé, comme sorti de son moule, le chapeau doré, la petite tête. La lettre est sur la tête, le nombre sur l'étiquette de l'étal. */
function brioche(K, { F, Fr, D, S, O }, n, l, i) { const o = K.o, C1 = ['#c9782f', '#bf6d28', '#d08238'][i % 3], n1 = K.n1;
  let s = F('M-64 -66C-68 -98 -36 -110 0 -110C36 -110 68 -98 64 -66Z', C1, '#dcdcdc') + O('M-54 -76C-52 -92 -38 -99 -24 -101C-38 -92 -42 -84 -44 -74Z', '#f0b46a') + Fr(0, -118, 36, C1, '#dcdcdc') + O('M-29 -128A31 31 0 0 1 -8 -148A40 40 0 0 0 -29 -128Z', '#f0b46a');
  s += F('M-69 -68' + K.suite(6, () => 'q11.5 -17 23 0').join('') + 'L45 -3' + K.suite(5, () => 'q-9 7 -18 0').join('') + 'Z', '#ecb263', '#ffffff') + D(K.suite(5, k => `M${n1(-46 + k * 23)} -66L${n1(-30 + k * 15)} -2`).join(''), 3, '#b96f2c', '#999');
  return s + K.r(-55, -57, 110, 48, '#ffffff', 9, o(3)) + K.ro(0, -118, 28, '#fff', o(3)) + K.t(0, -117, l, 45, { F: 'rubik', w: 700 }) + K.t(0, -32, n, 43, { F: 'rubik', w: 600 }); }
/** La patronne : une grande chouette effraie, son rouleau, et l'exemple écrit sur le tablier. (0, 0) : le milieu du bas ; haute de 370. */
function patronne(K, { F, Fr, Fv, D, T, S, O }) { const nb = K.nb, o = K.o, P = '#d99a5b', V = '#fff3dd';
  let s = F('M-128 70C-140 -40 -132 -130 -104 -176C-70 -214 70 -214 104 -176C132 -130 140 -40 128 70Z', P, '#e6e6e6', 4.4);
  s += S(suite(16, i => { const r = K.alea(i + 40); return K.p(`M${K.n1((i % 2 ? 1 : -1) * r(104, 122))} ${K.n1(r(-130, 50))}l5 9l5 -9`, 'none', o(3, '', '#a8672f')); }).join(''));
  // Le masque en cœur des effraies.
  s += F('M0 -196C-26 -222 -104 -206 -96 -138C-90 -96 -44 -74 0 -58C44 -74 90 -96 96 -138C104 -206 26 -222 0 -196Z', V, '#ffffff', 4) + [-1, 1].map(g => Fr(g * 42, -146, 24, '#ffffff', '#ffffff', 4) + K.ro(g * 42 + 5, -142, 12, K.encre, RIEN) + K.ro(g * 42 + 1, -147, 4, '#fff', RIEN) + D(`M${g * 18} -184Q${g * 44} -196 ${g * 70} -176`, 6, K.encre)).join('') + F('M-12 -134Q0 -142 12 -134L0 -104Z', '#e08a2e', '#ffffff', 3.6) + S([-1, 1].map(g => K.ov(g * 66, -112, 14, 9, '#f4937f', `${RIEN} opacity=".6"`)).join(''));
  // La grande toque.
  s += K.g(0, -204, F('M-62 14C-64 -20 -76 -30 -88 -42C-116 -80 -66 -118 -38 -98C-22 -134 40 -132 48 -98C84 -112 118 -72 88 -40C74 -28 64 -18 62 14Q0 28 -62 14Z', '#ffffff', '#ffffff', 4.4) + D('M-61 -10Q0 4 61 -10', 4, '#b9aed2', '#999') + D('M-28 -30v-34M4 -28v-42M34 -30v-32', 4, '#d6cbe8', '#bbb'), 1, 5);
  // Le tablier : l'exemple.
  s += F('M-94 -40Q0 -14 94 -40L104 70H-104Z', '#ffffff', '#ffffff', 4) + D('M-94 -40L-122 -66M94 -40L122 -66', 5, K.encre) + K.t(0, 14, '7 + 3 = 10', 41, { w: 700 });
  // Le rouleau, tenu sous l'aile.
  return s; }

// LA NUIT LA PLUS FROIDE — neuf chiens, neuf fanions, neuf températures. On ne garde que les nuits plus froides que −10 °C, puis on les range de la plus froide à la moins froide.
// Les pièges : croire que −9,5 est plus froid que −10, prendre −12 pour la plus froide parce que 12 est petit (on écrit alors le mot à l'envers), ranger −28,5 après −28.
// Unicité : neuf températures toutes différentes, donc un seul rangement ; verifier() relit les nombres ÉCRITS sur les fanions, compte les cases, et refuse que l'ordre inverse ou un tri sur la distance à zéro donne le mot.
import { RIEN, crayon, lu } from '../outils-5-03.mjs';
// [température écrite, lettre], dans l'ordre de la page.
const NUITS = [['−28,5', 'A'], ['+12', 'O'], ['−24', 'V'], ['−9,5', 'E'], ['−12', 'L'], ['−32', 'N'], ['−28', 'R'], ['−4', 'S'], ['−19', 'A']], SEUIL = -10;
const gardees = () => NUITS.filter(n => lu(n[0]) < SEUIL).sort((a, b) => lu(a[0]) - lu(b[0]));
export default { nom: 'La nuit la plus froide', reponse: 'NARVAL', dur: 1, maths: ['comparer et ranger des nombres relatifs'], mecanisme: 'trier puis ranger des températures', monde: 'une station polaire sous une aurore verte, neuf chiens de traîneau et leurs fanions', source: '5e, chapitre 3',
  police: 'overpass', polices: ['oleo-script'], C: { encre: '#14204a', neige: '#f2f8ff', nuit: '#16265c', orange: '#ff6a3d', vert: '#7df5c0', corr: '#d3134e' }, NB: { neige: '#ffffff', nuit: '#ffffff', orange: '#dddddd', vert: '#ffffff' },
  consigne: 'Chaque chien porte la température d’une nuit. Garde celles sous −10 °C, range-les de la plus froide à la moins froide, et écris leurs lettres.',
  pouce: 'Quand il fait froid, le thermomètre descend. Lequel est le plus bas : −4 ou −9,5 ?',
  verifier() { const T = NUITS.map(n => lu(n[0])); if (new Set(T).size !== T.length || T.includes(SEUIL)) throw new Error('températures ambiguës'); const L = gardees(); if (L.length !== 6) throw new Error(L.length + ' nuits gardées'); const m = L.map(n => n[1]).join(''); if ([...m].reverse().join('') === m) throw new Error('palindrome'); return m; },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, S = 'oleo-script', P = crayon(K, 3.8), q = K.alea(23), n1 = K.n1, clair = nb ? '#111' : '#ffffff';
    // La nuit, l'aurore, les étoiles.
    let s = K.fond(nb ? '#fff' : K.degrade('nuit', [[0, '#141b4d'], [.16, '#1a2c6b'], [.29, '#2a5590']]));
    if (!nb) { const flou = K.fx.flou(9), au = K.degrade('aur', [[0, '#7df5c0', 0], [.45, '#4fe3ae', .75], [1, '#4fe3ae', 0]], 90), av = K.degrade('auv', [[0, '#c58bff', 0], [.5, '#a66cf0', .6], [1, '#a66cf0', 0]], 90);
      s += K.avec(flou, K.p('M-60 160C120 40 260 210 440 110S760 -40 1110 70V220C820 140 720 220 540 260S180 220 -60 310Z', au, RIEN) + K.p('M-60 30C160 -50 300 100 520 0S860 -100 1110 -40V110C860 30 720 110 540 160S200 50 -60 200Z', av, RIEN) + K.suite(26, i => K.p(`M${-20 + i * 43} ${n1(90 + 50 * Math.sin(i * .7))}v${n1(q(70, 150))}h${n1(q(8, 20))}v-140Z`, '#b9ffe0', `${RIEN} opacity="${n1(q(.12, .4))}"`)).join('')) + K.suite(46, () => K.ro(q(-20, 1070), q(-20, 222), q(1.2, 3.4), '#ffffff', `${RIEN} opacity="${n1(q(.4, 1))}"`)).join(''); }
    // Au loin, la station sur ses pilotis ; la neige.
    s += K.g(884, 452, K.p('M-104 0V-22M-62 0V-22M-20 0V-22M22 0V-22M64 0V-22M106 0V-22', 'none', K.o(5)) + [-84, 0, 84].map((x, i) => P.Fq(x - 40, -62, 78, 42, i === 1 ? '#fff4d9' : '#ff6a3d', 12, i === 1 ? '#ffffff' : '#dddddd', 4) + [-18, 14].map(d => K.r(x + d - 8, -50, 18, 14, nb ? '#fff' : '#ffe28a', 3, K.o(3))).join('')).join('') + K.li(0, -62, 0, -98, 4) + P.Fr(84, -72, 16, '#fff4d9') + P.F('M2 -96L34 -88L2 -78Z', '#ff6a3d', '#dddddd', 3), .74);
    s += P.A('M-40 462Q120 422 330 450T720 442T1090 452V1640H-40Z', '#eaf3ff') + P.O('M-40 462Q120 422 330 450T720 442T1090 452V510Q820 470 560 510T-40 500Z', '#cfe2f7') + P.O('M-40 640Q260 590 560 634T1090 610V700Q760 640 420 700T-40 690Z', '#d6e6f8', 'opacity=".8"') + P.O('M-40 870Q300 830 640 866T1090 850V930Q760 890 420 936T-40 920Z', '#d6e6f8', 'opacity=".8"');
    // Le titre, et la lune qui porte le numéro.
    s += K.t(70, 86, 'La nuit', 62, { F: S, w: 700, a: 'start', f: clair }) + K.g(70, 164, (nb ? '' : K.decor(K.t(5, 7, 'la plus froide', 118, { F: S, w: 700, a: 'start', f: '#0d1440' }))) + K.t(0, 0, 'la plus froide', 118, { F: S, w: 700, a: 'start', f: nb ? '#111' : '#a8ffd9' }));
    s += K.ro(908, 116, 66, nb ? '#fff' : '#fff7dd', K.o(4)) + P.O('M930 72a10 10 0 1 0 1 0ZM880 158a8 8 0 1 0 1 0ZM952 134a7 7 0 1 0 1 0Z', '#ecdcae') + K.t(906, 122, K.n, 64, { w: 800, f: E });
    const flocon = (r) => K.suite(3, i => { const a = i * Math.PI / 3, u = Math.cos(a), v = Math.sin(a); return `M${n1(-u * r)} ${n1(-v * r)}L${n1(u * r)} ${n1(v * r)}`; }).join('');
    s += K.points(690, 86, { pas: 48, signe: (x, y, p) => K.ro(x, y, 21, p ? (nb ? '#111' : '#ffffff') : 'none', K.o(3.4, '', clair)) + K.p(`M${x} ${y}`, 'none', '') + K.g(x, y, K.p(flocon(13), 'none', K.o(4, '', p ? (nb ? '#fff' : '#1d2f72') : clair))) });
    s += K.consigne(66, 234, 918, 150, { z: 42, w: 700, lh: 1.12, a: 'center', v: 'center', f: clair, ls: -.6, css: 'text-wrap:balance' });
    // Les neuf chiens, chacun à côté de son fanion.
    const X = [130, 448, 766], Y = [648, 890, 1132], ordre = gardees();
    s += NUITS.map(([t, l], i) => { const x = X[i % 3], y = Y[Math.floor(i / 3)], k = ordre.findIndex(n => n[0] === t), px = x + 62;
      return (nb ? '' : K.ov(x + 10, y + 2, 92, 14, '#9fbfe0', `${RIEN} opacity=".7"`)) + K.g(px, y, K.li(0, 4, 0, -186, 12) + K.li(0, 2, 0, -184, 5).replace(/stroke="[^"]*"/, `stroke="${nb ? '#fff' : '#c98a4b'}"`) + P.F('M2 -186Q46 -202 90 -188T182 -190L166 -150L182 -106Q134 -94 90 -104T2 -104Z', '#ff6a3d', '#ffffff', 4) + K.p('M9 -176Q46 -190 90 -178T170 -179L156 -150L170 -116Q134 -106 90 -114T9 -114Z', '#ffffff', RIEN) + K.t(84, -143, t + ' °C', 36, { w: 800, ls: -1.4 })) + K.g(x, y, chien(K, P, i, l)) + (k < 0 ? K.corr(K.p(`M${px + 14} ${y - 112}L${px + 160} ${y - 180}`, 'none', K.rouge)) : K.corr(K.ro(px + 138, y - 78, 25, '#fff', K.o(4, '', K.ROUGE)) + K.t(px + 138, y - 75, k + 1, 36, { w: 800, f: K.ROUGE }))); }).join('');
    // Le traîneau porte les six cases.
    const yT = 1306; s += (nb ? '' : K.ov(530, 1468, 480, 16, '#9fbfe0', `${RIEN} opacity=".7"`)) + P.T('M96 1462H930Q1000 1462 1000 1402Q1000 1378 978 1376', 11, '#c98a4b', '#ffffff', 4) + P.T('M160 1428L146 1458M400 1428V1458M650 1428V1458M900 1428L914 1458', 9, '#c98a4b', '#ffffff', 3.6) + P.T('M96 1426L70 1258Q66 1236 90 1236', 11, '#c98a4b', '#ffffff', 4) + P.Fq(80, 1290, 890, 140, '#c98a4b', 14);
    s += K.t(118, 1262, 'la plus froide', 38, { w: 800, a: 'start' }) + K.t(972, 1262, 'la moins froide', 38, { w: 800, a: 'end' }) + K.p('M392 1262H664M644 1246L668 1262L644 1278', 'none', K.o(6));
    s += P.A('M-40 1500Q300 1486 560 1498T1090 1490V1640H-40Z', '#cfe2f7');
    return s + K.cases(yT, { x: 525, cote: 110, jeu: 32, z: 80, dessin: (x, y, w) => K.r(x, y, w, w, '#ffffff', 10, K.o(4.4)) }) + K.pied({ z: 20, w: 600 }); },
  etapes: ['On garde −32 ; −28,5 ; −28 ; −24 ; −19 et −12. On laisse +12, −4 et −9,5 : ces trois nuits sont plus douces que −10 °C.', 'La plus froide est la plus petite : −32 < −28,5 < −28 < −24 < −19 < −12.', 'Les lettres : N, A, R, V, A, L. NARVAL ! Celui qui range à l’envers lit LAVRAN, un animal que personne n’a encore vu.'] };
/** Un chien assis, de face, les pattes en (0, 0), 180 de haut ; neuf bêtes différentes (la neuvième n'est pas un chien). La lettre est sur sa médaille. */
function chien(K, P, i, l) { const nb = K.nb, E = K.encre, D = (d, z = 3.6) => K.p(d, 'none', K.o(z));
  const poil = ['#8b98b5', '#ffffff', '#a5673f', '#5a6480', '#e9d3b2', '#3b4260', '#c9d3e6', '#d08a4e', '#f3a257'][i], gris = ['#dddddd', '#ffffff', '#cccccc', '#bbbbbb', '#ffffff', '#999999', '#ffffff', '#dddddd', '#ffffff'][i], masque = i === 4 ? '#fffaf0' : '#ffffff', chat = i === 8;
  let s = chat ? P.T('M44 -14C84 -10 92 -56 70 -70', 14, poil, gris, 3.4) : P.F('M36 -10C74 -8 92 -44 66 -66C70 -44 58 -34 34 -34Z', poil, gris);
  // Le corps, le plastron, les pattes.
  s += P.F('M-30 -92C-60 -60 -62 -10 -52 0H52C62 -10 60 -60 30 -92Z', poil, gris) + P.F('M-22 -86C-36 -52 -30 -16 -20 0H20C30 -16 36 -52 22 -86Z', masque, '#ffffff', 3) + P.F('M-44 0C-46 -16 -18 -16 -18 0ZM18 0C18 -16 46 -16 44 0Z', masque, '#ffffff', 3.6);
  // Les oreilles, la tête, le masque.
  s += i === 2 || i === 7 ? P.F('M-40 -152C-66 -158 -70 -118 -56 -104C-46 -110 -40 -124 -34 -136ZM40 -152C66 -158 70 -118 56 -104C46 -110 40 -124 34 -136Z', poil, gris) : P.F('M-46 -128L-46 -182L-12 -156ZM46 -128L46 -182L12 -156Z', poil, gris) + P.O('M-39 -146L-39 -168L-24 -156ZM39 -146L39 -168L24 -156Z', chat ? '#ffd9b8' : '#ffb9a8');
  s += P.F('M0 -164C32 -164 52 -146 50 -118C48 -94 26 -78 0 -78C-26 -78 -48 -94 -50 -118C-52 -146 -32 -164 0 -164Z', poil, gris);
  if (chat) s += D('M-10 -160V-146M0 -162V-144M10 -160V-146M-48 -112L-34 -110M-47 -102L-34 -103M48 -112L34 -110M47 -102L34 -103', 3.4) + P.F('M0 -80C-16 -80 -26 -88 -24 -96C-14 -102 14 -102 24 -96C26 -88 16 -80 0 -80Z', '#ffffff', '#ffffff', 3);
  else s += P.F('M0 -148C6 -136 16 -146 32 -138C48 -126 42 -88 0 -80C-42 -88 -48 -126 -32 -138C-16 -146 -6 -136 0 -148Z', masque, '#ffffff', 3);
  // Les yeux, le museau. Le 4 et le 7 dorment.
  const oeil = (x) => i === 4 || i === 6 ? D(`M${x - 9} -122Q${x} -114 ${x + 9} -122`, 4.4) : P.oeil(x, -122, 9.5, [0, .6, -.4, 0, 0, .5, 0, -.6, .7][i], [.3, 0, .4, -.6, 0, .2, 0, .3, .1][i], i === 5 ? .42 : 0, poil, nb ? '#111' : i % 2 ? '#1f6fc2' : E);
  s += oeil(-18) + oeil(18) + (chat ? P.F('M-6 -104H6L0 -97Z', '#ff8fa0', '#111111', 2.6) : K.p('M-9 -108Q0 -114 9 -108Q8 -98 0 -96Q-8 -98 -9 -108Z', nb ? '#111' : E, K.o(2)));
  s += [2, 5].includes(i) ? P.F('M-9 -92Q0 -88 9 -92V-78Q0 -68 -9 -78Z', '#ff8fa0', '#dddddd', 3) + D('M-15 -94Q-7 -86 0 -94Q7 -86 15 -94', 3.4) : i === 3 ? D('M-10 -88Q0 -96 10 -88', 3.6) : D('M0 -97V-92M-13 -92Q-6 -86 0 -92Q6 -86 13 -92', 3.4);
  // Ce qui les distingue : bonnet, lunettes, neige sur la tête, écharpe, fausses oreilles…
  if (i === 0) s += P.F('M-46 -146C-40 -188 40 -188 46 -146Q0 -160 -46 -146Z', '#ff6a3d', '#dddddd') + P.F('M-49 -140Q0 -158 49 -140L47 -152Q0 -170 -47 -152Z', '#ffffff') + P.Fr(0, -184, 11, '#ffffff');
  if (i === 3) s += P.F('M-50 -138Q0 -152 50 -138L49 -126H-49Z', '#ff6a3d', '#dddddd', 3.4) + [-19, 19].map(x => P.Fr(x, -134, 16, '#bdf3ff', '#ffffff', 4) + D(`M${x - 6} -138L${x + 2} -144`, 3)).join('');
  if (i === 6) s += P.F('M-30 -158Q-26 -178 -8 -176Q4 -190 18 -176Q34 -174 32 -156Q0 -168 -30 -158Z', '#ffffff');
  if (i === 1) s += P.F('M-44 -92Q0 -66 44 -92L46 -78Q0 -52 -46 -78Z', '#4fe3ae', '#dddddd', 3.6) + P.F('M22 -68L46 -64L38 -26L18 -30Z', '#4fe3ae', '#dddddd', 3.6) + D('M22 -44L42 -40', 3);
  if (chat) s += P.F('M-47 -160L-60 -196L-22 -168ZM47 -160L60 -196L22 -168Z', '#8b98b5', '#dddddd') + D('M-44 -162Q0 -180 44 -162', 5);
  // Le collier et sa médaille : la lettre.
  return s + (i === 1 ? '' : P.F('M-38 -88Q0 -66 38 -88L40 -78Q0 -56 -40 -78Z', '#ff6a3d', '#dddddd', 3.4)) + K.ro(0, -38, 31, nb ? '#fff' : '#ffe28a', K.o(4.4)) + K.t(0, -35, l, 46, { w: 800 }); }

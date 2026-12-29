// TROIS FOIS DEUX CINQUIÈMES — un chemin de nénuphars : du premier (0) au suivant, un cinquième ; tous les cinq, un entier. La rainette fait 3 sauts de deux cinquièmes : elle arrive à six cinquièmes. On suit les sauts du doigt ou au crayon, et l'on écrit la lettre du nénuphar d'arrivée.
// Les pièges : compter le nénuphar de départ comme un saut (on arrive un cran trop tôt), lire « 3 et 2 » et avancer de cinq. Multiplier aussi le bas (six quinzièmes) ne mène sur aucun nénuphar.
// Unicité : verifier() saute pour de bon sur le chemin DESSINÉ, retrouve le même endroit par le calcul, et exige une lettre à l'arrivée. Aucune combinaison de ces erreurs ne donne un mot (4 800 essayées au dictionnaire).
import { FR, crayon, doux, etoile, exige, fois, frac, n1, RIEN, suite, titre } from '../outils-6-08.mjs';
// Les nénuphars, de cinquième en cinquième ; les entiers portent leur nombre.
const LETTRES = [...'0NGSV1RBEO2LCLR3VMDI4'], ESSAIS = [[3, 2], [2, 4], [4, 3], [3, 3], [2, 7], [6, 3]];
const arrivee = ([n, a]) => { let k = 0; for (let i = 0; i < n; i++) k += a; const [p, q] = fois(n, [a, 5]); exige(k * q === p * 5, 'les sauts et le calcul'); exige(k < LETTRES.length && /[A-Z]/.test(LETTRES[k]), 'un nénuphar à lettre'); return k; };
// Le chemin : trois longueurs, deux demi-tours ; les nénuphars y sont à égale distance, mesurée le long du chemin.
const R = 79, Y0 = 628, XG = 206, XD = 846, DEP = 124, FIN = 926, LG = [XD - DEP, Math.PI * R, XD - XG, Math.PI * R, FIN - XG], TOT = LG.reduce((a, b) => a + b);
const lieu = (s) => { const [a, b, c, d] = LG; if (s <= a) return [DEP + s, Y0]; s -= a; if (s <= b) return [XD + R * Math.sin(s / R), Y0 + R - R * Math.cos(s / R)]; s -= b; if (s <= c) return [XD - s, Y0 + 2 * R]; s -= c; if (s <= d) return [XG - R * Math.sin(s / R), Y0 + 3 * R - R * Math.cos(s / R)]; return [XG + s - d, Y0 + 4 * R]; };
const PAS = TOT / 20, NEN = suite(21, i => lieu(i * PAS));
export default { nom: 'Trois fois deux cinquièmes', reponse: 'RECORD', dur: 2, maths: ['multiplier une fraction par un entier'], mecanisme: 'des sauts sur un chemin gradué', monde: 'une mare bleue, une rainette championne de saut et sa file de nénuphars', source: '6e, chapitre 8',
  police: 'rubik', polices: ['graduate'], C: { encre: '#0f2350', eau: '#3f7fd6', eau2: '#2c66bb', clair: '#8fbcf5', feuille: '#a8dc4e', feuille2: '#74b52c', rose: '#ff9ec0', corail: '#ff6a3d', creme: '#fffbea', jaune: '#ffd445', corr: '#d3124f' },
  NB: { eau: '#ffffff', eau2: '#ffffff', clair: '#dddddd', feuille: '#ffffff', feuille2: '#d5d5d5', rose: '#dcdcdc', corail: '#d0d0d0', creme: '#ffffff', jaune: '#ffffff' },
  consigne: 'D’un nénuphar au suivant : un cinquième. La rainette part toujours de 0. Écris la lettre où elle arrive.', pouce: 'Un saut de deux cinquièmes, combien de nénuphars plus loin ?',
  verifier: () => { const D = NEN.map((p, i) => Math.min(...NEN.map((q, j) => j === i ? 1e9 : Math.hypot(p[0] - q[0], p[1] - q[1])))); exige(Math.min(...D) > 112, 'deux nénuphars se touchent'); return ESSAIS.map(e => LETTRES[arrivee(e)]).join(''); },
  marque: (K, i) => '',
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, G = 'graduate', P = crayon(K, 4), { A, F, Fr, Fv, Fq, T, D, O, C } = P;
    // ── L'eau et ses rides, les roseaux, les libellules au premier rang. ──
    let s = K.fond(nb ? '#fff' : c('eau')) + A('M-40 -40H1090V330C900 380 760 300 560 350S160 400 -40 340Z', '#bfe3ff', '#ffffff') + C(suite(34, i => { const x = (i * 337) % 1050, y = 470 + (i * 191) % 640; return K.p(`M${x} ${y}q22 -9 44 0t44 0`, 'none', K.o(4, 'opacity=".55"', '#8fbcf5')); }).join(''));
    s += [[1000, 560, 1], [1034, 600, .85], [24, 1120, .9], [58, 1140, .75]].map(([x, y, k]) => K.g(x, y, T('M0 40Q4 -60 -4 -150', 6, c('feuille2'), '#ffffff', 3) + Fq(-13, -210, 22, 66, nb ? '#ddd' : '#8a4e2a', 11) + F('M4 40Q30 -30 46 -90Q20 -40 4 40Z', c('feuille2'), '#ffffff', 3), k)).join('');
    s += titre(K, 68, 108, 'Trois fois', 82, { F: G, a: 'start', f: c('corail'), bord: '#fffbea', be: 14, ombre: E, dx: 5, dy: 7 }) + titre(K, 68, 194, 'deux cinquièmes', 58, { F: G, a: 'start', f: E, bord: '#fffbea', be: 11 });
    s += Fq(-40, 242, 720, 236, c('creme'), 26) + K.consigne(66, 246, 592, 228, { z: 43, w: 500, lh: 1.2, v: 'center' });
    s += K.g(838, 470, rainette(K, P));
    // ── Le chemin et ses nénuphars. ──
    const ch = `M${DEP} ${Y0}H${XD}A${R} ${R} 0 0 1 ${XD} ${Y0 + 2 * R}H${XG}A${R} ${R} 0 0 0 ${XG} ${Y0 + 4 * R}H${FIN}`; s += D(ch, 92, c('eau2'), '#eeeeee').replace('stroke-linecap="round"', 'stroke-linecap="round" opacity=".7"') + D(ch, 5, '#ffffff', '#999999', 'stroke-dasharray="2 14"');
    s += NEN.map(([x, y], i) => { const entier = i % 5 === 0, a = (i * 67) % 360, r = 52; let g = K.g(0, 0, F(`M0 0L${n1(r * Math.cos(-.26))} ${n1(r * Math.sin(-.26))}A${r} ${r} 0 1 0 ${n1(r * Math.cos(.26))} ${n1(r * Math.sin(.26))}Z`, i % 2 ? c('feuille') : '#97d044') + C(suite(5, k => { const t = (k + 1) * Math.PI / 3; return K.p(`M${n1(24 * Math.cos(t))} ${n1(24 * Math.sin(t))}L${n1(44 * Math.cos(t))} ${n1(44 * Math.sin(t))}`, 'none', K.o(3, '', '#74b52c')); }).join('')), 1, a);
      if (entier) g += F('M' + suite(16, k => { const t = k * Math.PI / 8 - Math.PI / 2, q = k % 2 ? 36 : 50; return `${n1(q * Math.cos(t))} ${n1(q * Math.sin(t))}`; }).join('L') + 'Z', c('rose'), '#d2d2d2') + Fr(0, 0, 32, '#ffffff', '#ffffff', 3.4) + K.t(0, 1, LETTRES[i], 50, { w: 800 });
      else g += K.ro(0, 0, 32, '#ffffff', K.o(3.4)) + K.t(0, 1, LETTRES[i], 48, { w: 700 });
      const e = ESSAIS.findIndex(q => arrivee(q) === i); return K.g(x, y, g + (e < 0 ? '' : K.corr(K.ro(0, 0, 41, 'none', K.o(9, '', nb ? '#555' : K.ROUGE)) + K.ro(44, -40, 22, '#fff', K.o(4, '', nb ? '#555' : K.ROUGE)) + K.t(44, -39, e + 1, 36, { w: 700, f: K.ROUGE })))); }).join('');
    // Un pas : la flèche d'un cinquième, du 0 au premier nénuphar.
    const [ax] = NEN[0], [bx] = NEN[1]; s += D(`M${ax + 14} ${Y0 - 56}Q${n1((ax + bx) / 2)} ${Y0 - 92} ${n1(bx - 12)} ${Y0 - 58}`, 5) + F(`M${n1(bx - 2)} ${Y0 - 50}L${n1(bx - 26)} ${Y0 - 56}L${n1(bx - 10)} ${Y0 - 76}Z`, E, '#111111', 2);
    s += Fr((ax + bx) / 2, Y0 - 98, 41, c('creme'), '#ffffff', 3.4).replace(/cy="[^"]*"/, `cy="${Y0 - 102}"`) + frac(K, (ax + bx) / 2, Y0 - 102, 1, 5, 36, { w: 700 });
    // ── Le tableau des essais, puis les cases. ──
    s += Fq(-40, 1034, 1130, 214, c('creme'), 0) + C(K.r(-40, 1036, 1130, 13, '#ff6a3d', 0, RIEN)) + D('M-40 1050H1090', 3);
    s += ESSAIS.map(([n, a], i) => { const x = 142 + i * 153.2; return (i ? D(`M${n1(x - 76.6)} 1068V1236`, 3, '#b9c8e6', '#999999', 'stroke-dasharray="3 10"') : '') + K.t(x, 1087, n + ' sauts', 36, { w: 700 }) + K.t(x - 26, 1174, 'de', 38, { w: 500 }) + frac(K, x + 32, 1174, a, 5, 48, { w: 700 }); }).join('');
    s += A('M-40 1248H1090V1640H-40Z', c('eau2'), '#ffffff') + D('M-40 1248H1090', 5);
    s += K.cases(1330, { cote: 116, jeu: 37.2, z: 88, dessin: (x, y, k, i) => D(`M${x + k / 2 - 26} 1250V${y}M${x + k / 2 + 26} 1250V${y}`, 6, c('creme'), '#999999') + K.r(x, y, k, k, '#fff', 16, K.o(7, '', nb ? '#111' : c('corail'))) + K.ro(x, y, 25, '#fff', K.o(4)) + K.t(x, y + 1, i + 1, 38, { w: 700 }) });
    return s + K.ro(700, 88, 44, nb ? '#fff' : c('jaune'), K.o(4)) + K.t(700, 90, K.n, 46, { F: G }) + K.points(652, 156, { pas: 38, signe: (x, y, p) => K.p(`M${x} ${y}L${x + 15} ${y - 4}A15 15 0 1 0 ${x + 15} ${y + 4}Z`, p ? (nb ? '#111' : c('feuille2')) : '#fff', K.o(3)) }) + C(K.grain(.05, '#0f2350')) + K.pied({ z: 20, w: 500, f: nb ? '#111' : '#ffffff' }); },
  etapes: [`Un saut de ${FR(2, 5)}, c’est 2 nénuphars, donc 3 sauts en font 6. Ainsi 3 × ${FR(2, 5)} = ${FR(6, 5)}, lettre R. On ne multiplie que le haut.`, `De même, 2 × ${FR(4, 5)} = ${FR(8, 5)} (E), 4 × ${FR(3, 5)} = ${FR(12, 5)} (C), 3 × ${FR(3, 5)} = ${FR(9, 5)} (O), 2 × ${FR(7, 5)} = ${FR(14, 5)} (R) et 6 × ${FR(3, 5)} = ${FR(18, 5)} (D).`, 'Six essais, et la rainette bat son RECORD.'] };
/** La rainette en plein bond : le maillot, le bandeau, les grandes cuisses. Autour de (0, 0), 330 de large. */
function rainette(K, P) { const nb = K.nb, c = K.c, { F, Fr, Fv, T, D, O } = P, v = c('feuille'), v2 = c('feuille2'), E = K.encre;
  let s = D('M-118 30Q-150 60 -164 104M-88 52Q-112 84 -118 124', 5, '#ffffff', '#999999', 'stroke-dasharray="3 14"');
  // La jambe du fond, la jambe tendue, les palmes.
  s += T('M-34 -96C-96 -84 -110 -30 -150 -6', 30, v2, '#e6e6e6') + F('M-140 -20C-168 -26 -186 -10 -192 6C-180 4 -174 8 -178 22C-166 16 -158 18 -154 30C-144 18 -132 6 -128 -4Z', v2, '#e6e6e6');
  s += F('M-66 -150C-110 -130 -112 -70 -66 -60C-28 -56 4 -90 -6 -130C-14 -158 -44 -162 -66 -150Z', v) + T('M-74 -74C-100 -44 -92 -14 -112 24', 24, v) + F('M-124 16C-146 20 -156 40 -156 56C-146 52 -138 56 -138 70C-128 62 -118 64 -112 74C-106 58 -100 38 -102 24Z', v);
  // Le corps penché vers l'avant, le maillot de coureuse.
  s += F('M-58 -138C-40 -200 30 -270 84 -262C124 -252 116 -196 84 -166C44 -128 -10 -90 -40 -98C-58 -104 -64 -118 -58 -138Z', v) + F('M-38 -168C-14 -212 26 -248 58 -254C76 -236 88 -206 86 -170C50 -134 16 -110 -14 -102C-32 -118 -40 -140 -38 -168Z', c('corail'), '#d0d0d0') + K.g(24, -176, Fr(0, 0, 32, '#ffffff', '#ffffff', 3.4) + K.t(0, 1, '1', 44, { F: 'graduate' }), 1, -28);
  // Les bras lancés.
  s += T('M74 -196C104 -176 120 -170 142 -186', 20, v) + F('M136 -200C148 -214 160 -212 164 -200C174 -204 180 -196 176 -186C184 -180 180 -170 168 -172C156 -166 140 -168 134 -180Z', v) + T('M50 -244C30 -262 26 -284 34 -300', 18, v2, '#e6e6e6').replace(/^/, '');
  // La tête large, les yeux en périscope, le sourire, le bandeau.
  s += F('M52 -262C40 -310 70 -352 118 -350C164 -346 180 -306 166 -272C152 -238 80 -232 52 -262Z', v) + Fr(82, -346, 25, v) + Fr(142, -344, 25, v) + P.oeil(85, -347, 16, .7, .1) + P.oeil(145, -345, 16, .7, .1) + F('M53 -312C82 -326 142 -326 172 -308L172 -290C142 -308 82 -308 50 -292Z', c('corail'), '#d0d0d0', 3.4) + F('M54 -306L20 -326L14 -300L30 -302L26 -280L52 -296Z', c('corail'), '#d0d0d0', 3.4) + D('M78 -274Q124 -244 164 -280', 5) + D('M124 -290v1M138 -290v1', 5);
  return s; }

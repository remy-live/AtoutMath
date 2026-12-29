// GLISSE, VIRGULE ! — une marmotte part avec 4,07 et passe six portes de slalom : × 1 000, : 10, : 1 000, × 100, : 1 000, × 100. On note le nombre après chaque porte ; un supporter, en bas, porte ce nombre et une lettre.
// Les pièges : décaler d'un rang de trop ou de moins, écrire 40,07 ou 4 700 (les deux supporters en trop). À la fin, on retombe sur le nombre du départ : celui qui s'est trompé en route le voit.
// Unicité : verifier() enchaîne les six calculs en nombres entiers et exige une seule pancarte pour chacun. Au dictionnaire, les erreurs courantes n'écrivent aucun autre mot (« bronza » demanderait de lire 40,07 à la dernière porte).
import { RIEN, crayon, distincts, dm, doux, ecrit, n1, suite, unique } from '../outils-6-02.mjs';
const DEPART = '4,07', PORTES = [['×', 1000], [':', 10], [':', 1000], ['×', 100], [':', 1000], ['×', 100]];
const PANCARTES = [['N', '40,7'], ['T', '4 700'], ['O', '0,407'], ['B', '4 070'], ['E', '4,07'], ['A', '40,07'], ['R', '407'], ['Z', '0,0407']];
const passages = () => { const L = []; let v = dm(DEPART); for (const [s, k] of PORTES) { v = s === '×' ? v * k : v / k; if (!Number.isInteger(v)) throw new Error('trop de décimales'); L.push(v); } return L; };
// Où sont les choses sur la piste : trois traversées, la deuxième de droite à gauche.
const YP = [590, 776, 962], PORTE = [[176, 0], [598, 0], [846, 1], [424, 1], [176, 2], [598, 2]], NOTE = [[386, 0], [808, 0], [636, 1], [214, 1], [386, 2], [808, 2]];
export default { nom: 'Glisse, virgule !', reponse: 'BRONZE', dur: 2, maths: ['multiplier et diviser un décimal par 10, 100, 1 000'], mecanisme: 'un nombre qui change à chaque porte', monde: 'une piste de slalom, une marmotte à dossard et ses supporters', source: '6e, chapitre 2',
  police: 'fredoka', polices: ['luckiest-guy'], C: { encre: '#12305c', ciel: '#4fb3ee', neige: '#f5fbff', glace: '#cfe6f8', rouge: '#e8363f', bleu: '#1f72d2', jaune: '#ffcb3a', poil: '#c07f4d', creme: '#ffeccf', corr: '#c2187a' },
  NB: { ciel: '#ffffff', neige: '#ffffff', glace: '#eeeeee', rouge: '#ffffff', bleu: '#ffffff', jaune: '#ffffff', poil: '#ffffff', creme: '#ffffff' },
  consigne: 'La marmotte part avec 4,07. Après chaque porte, note son nouveau nombre. Trouve la pancarte de ce nombre et écris sa lettre.',
  pouce: 'Si l’on multiplie par 10, que devient le chiffre des unités ? Et si l’on divise ?',
  verifier: () => { distincts(PANCARTES.map(p => dm(p[1])), 'pancartes'); return passages().map(v => unique(PANCARTES, p => dm(p[1]), v, 'pancarte')[0]).join(''); },
  marque: (K, i) => K.ro(0, 0, 25, K.nb ? '#fff' : '#ffcb3a', K.o(3.6)) + K.t(0, 2, i + 1, 38, { w: 700 }),
  feuille(K) { const nb = K.nb, E = K.encre, c = K.c, P = crayon(K, 4), { A, F, Fr, Fv, Fq, T, D, O, C } = P, G = 'luckiest-guy';
    // ── Le ciel, les sommets, la neige. ──
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#3aa3e6'], [.2, '#8fd3f7']]));
    s += K.p('M-40 250L70 120L130 180L230 60L330 190L400 130L520 260L640 150L720 215L860 40L960 170L1090 90V500H-40Z', nb ? '#fff' : '#b9dcf6', nb ? K.o(2.6, '', '#999') : RIEN) + O('M230 60L330 190L270 170L240 210L210 150ZM860 40L960 170L890 150L860 200L826 118ZM70 120L130 180L90 175L64 200Z', '#ffffff');
    s += K.p('M-40 302C160 262 360 300 560 284S900 256 1090 286V1640H-40Z', nb ? '#fff' : c('neige'), nb ? K.o(3) : RIEN) + O('M-40 640C200 610 300 690 560 650S900 640 1090 690V760C820 700 640 740 420 742S120 700 -40 740Z', '#e4f1fc') + O('M-40 1010C160 960 420 1010 620 980S960 960 1090 1000V1640H-40Z', '#dcedfb');
    const sapin = (x, y, h) => K.g(x, y, K.r(-5, -14, 10, 16, nb ? '#ddd' : '#7b4b2b', 0, K.o(3)) + [0, 1, 2].map(i => K.p(`M0 ${-h + i * h * .2}L${(i + 2) * h * .11} ${-h * .52 + i * h * .2}Q0 ${-h * .42 + i * h * .2} ${-(i + 2) * h * .11} ${-h * .52 + i * h * .2}Z`, nb ? '#fff' : '#1c8a6b', K.o(3.4))).reverse().join('') + C(K.p(`M0 ${-h}l${h * .1} ${h * .2}q${-h * .1} ${h * .05} ${-h * .2} 0Z`, '#ffffff', RIEN)));
    // ── La piste damée : un large ruban, deux traces de ski, des flèches. ──
    const piste = `M-40 ${YP[0] - 6}C200 ${YP[0] + 8} 600 ${YP[0] - 8} 880 ${YP[0]}C1036 ${YP[0] + 6} 1036 ${YP[1] - 6} 880 ${YP[1]}C600 ${YP[1] + 8} 400 ${YP[1] - 8} 150 ${YP[1]}C14 ${YP[1] + 6} 14 ${YP[2] - 6} 150 ${YP[2]}C400 ${YP[2] + 8} 700 ${YP[2] - 8} 1090 ${YP[2]}`;
    s += K.p(piste, 'none', K.o(62, '', nb ? '#111' : '#8fc3ea')) + K.p(piste, 'none', K.o(55, '', nb ? '#f2f2f2' : '#d3e9fa')) + C(K.p(piste, 'none', K.o(47, 'stroke-dasharray="3 13"', '#e6f3fd'))) + K.p(piste, 'none', K.o(17, '', nb ? '#777' : '#7fb4de')) + K.p(piste, 'none', K.o(10, '', nb ? '#f2f2f2' : '#d3e9fa'));
    const fl = (x, y, g) => K.p(`M${x - g * 14} ${y - 17}L${x + g * 12} ${y}L${x - g * 14} ${y + 17}`, 'none', K.o(8, '', nb ? '#111' : c('bleu')));
    s += [...PORTE, ...NOTE].map(([x, l]) => fl(x, YP[l], l === 1 ? -1 : 1)).join('');
    s += sapin(1000, 480, 104) + sapin(1040, 708, 66) + sapin(20, 712, 70) + sapin(66, 700, 48);
    // ── Les portes : deux piquets souples, un panneau. ──
    s += PORTES.map(([o, k], i) => { const [x, l] = PORTE[i], y = YP[l], f = i % 2 ? c('bleu') : c('rouge'), w = 87; return O(`M${x - w} ${y + 28}l40 10h20l-44 -14ZM${x + w} ${y + 28}l40 10h20l-44 -14Z`, '#a9cdea') + [-1, 1].map(g => T(`M${x + g * (w - 5)} ${y + 28}V${y - 122}`, 6, nb ? '#fff' : f, '#fff', 3)).join('') + K.p(doux([[x - w, y - 116], [x + w, y - 116], [x + w, y - 38], [x - w, y - 38]], 8), nb ? '#fff' : f, K.o(4)) + K.t(x, y - 75, `${o} ${k === 1000 ? '1\u00a0000' : k}`, 45, { w: 700, f: nb ? '#111' : '#ffffff' }); }).join('');
    // ── Les panneaux où l'on note le nombre. ──
    s += NOTE.map(([x, l], i) => { const y = YP[l]; return K.li(x - 58, y - 40, x - 58, y + 26, 7) + K.li(x + 58, y - 40, x + 58, y + 26, 7) + K.r(x - 92, y - 126, 184, 96, '#ffffff', 10, K.o(4.6)) + K.ro(x - 92, y - 122, 25, nb ? '#fff' : c('jaune'), K.o(3.6)) + K.t(x - 92, y - 120, i + 1, 38, { w: 700 }) + K.corr(K.t(x + 6, y - 75, ecrit(passages()[i]).replace('\u202f', '\u00a0'), 50, { w: 700, f: K.ROUGE })); }).join('');
    // L'arrivée.
    s += K.li(958, YP[2] + 26, 958, YP[2] - 126, 6) + suite(12, i => { const a = i % 3, b = Math.floor(i / 3); return K.r(958 + a * 22, YP[2] - 124 + b * 17, 22, 17, (a + b) % 2 ? nb ? '#333' : E : '#ffffff', 0, RIEN); }).join('') + K.r(958, YP[2] - 124, 66, 68, 'none', 0, K.o(3.4));
    // ── Les supporters, sur deux rangs. ──
    s += PANCARTES.map(([l, n], i) => { const x = 180 + (i % 4) * 230, y = 1112 + Math.floor(i / 4) * 150, k = passages().indexOf(dm(n)); return K.g(x - 8, y - 46, marmotte(K, P, i), .86) + K.r(x - 106, y - 35, 212, 72, nb ? '#fff' : '#fffdf6', 10, K.o(4)) + [-1, 1].map(g => Fv(x + g * 74, y - 34, 13, 9, '#c07f4d', '#ffffff', 3)).join('') + K.t(x - 33, y + 3, n.replace(/ /g, '\u00a0'), 41, { w: 700 }) + K.ro(x + 70, y + 2, 27, nb ? '#fff' : '#ffe08a', K.o(3.4)) + K.t(x + 70, y + 4, l, 42, { w: 700 }) + (k < 0 ? '' : K.corr(K.ro(x + 70, y + 2, 32, 'none', K.o(8, '', K.ROUGE)) + K.ro(x - 106, y - 30, 21, '#fff', K.o(3.4, '', K.ROUGE)) + K.t(x - 106, y - 29, k + 1, 36, { w: 700, f: K.ROUGE }))); }).join('');
    // ── La championne, le titre, la consigne. ──
    s += K.g(188, 260, championne(K, P), .92);
    const tit = { F: G, a: 'start', f: nb ? '#fff' : '#ffffff', halo: E, he: 16 }; s += K.t(352, 104, 'Glisse', 104, tit) + K.t(352, 218, 'virgule !', 104, tit) + K.p('M680 106A20 20 0 1 1 720 107C720 126 709 141 692 147C700 136 702 130 699 126A20 20 0 0 1 680 106Z', nb ? '#fff' : c('jaune'), K.o(7));
    s += K.p('M880 60H960L948 92L960 124H880Z', nb ? '#fff' : c('rouge'), K.o(4)) + K.li(880, 48, 880, 150, 6) + K.t(916, 94, K.n, 50, { w: 700, f: nb ? '#111' : '#ffffff' });
    s += K.points(886, 198, { pas: 38, signe: (x, y, p) => K.p(`M${x} ${y - 24}L${x + 16} ${y + 18}H${x - 16}Z`, p ? nb ? '#111' : '#1c8a6b' : '#ffffff', K.o(3.6)) });
    s += K.consigne(66, 292, 918, 146, { z: 42, w: 600, lh: 1.13 });
    s += O('M-40 1500H1090V1640H-40Z', '#ffffff');
    return s + K.cases(1376, { cote: 102, jeu: 48, z: 80, marque: 33, dessin: (x, y, k) => K.r(x, y, k, k, '#ffffff', 14, K.o(5)) }) + K.pied({ z: 21, w: 600 }); },
  etapes: ['Multiplier par 1 000 décale chaque chiffre de 3 rangs vers la gauche : 4,07 devient 4 070, B. On divise par 10, chaque chiffre recule d’un rang : 407, R. On divise par 1 000, ce qui donne 0,407, O.', 'On multiplie par 100, ce qui donne 40,7, N. On divise par 1 000, ce qui donne 0,0407, Z ; un zéro s’ajoute après la virgule. On multiplie par 100, et voilà 4,07, E.', 'Elle finit avec son nombre de départ, et sur le podium : médaille de BRONZE !'] };
/** La tête d'une marmotte supportrice, (0, 0) au milieu. */
function marmotte(K, P, i) { const { F, Fr, Fv, D, T } = P, nb = K.nb, E = K.encre, B = ['#e8363f', '#1f72d2', '#ffcb3a', '#1c8a6b'][i % 4], B2 = ['#ffffff', '#ffcb3a', '#e8363f', '#ffffff'][i % 4];
  let s = [-1, 1].map(g => Fr(g * 36, -16, 12, '#a56a3d', '#dddddd', 3.4)).join('') + F('M0 -46C32 -46 46 -24 46 -2C48 24 30 44 0 44C-30 44 -48 24 -46 -2C-46 -24 -32 -46 0 -46Z', '#c07f4d') + F('M0 -6C18 -12 32 2 30 18C28 32 14 38 0 38C-14 38 -28 32 -30 18C-32 2 -18 -12 0 -6Z', '#ffeccf', '#ffffff', 3);
  s += K.ro(-17, -12, 5.5, E, RIEN) + K.ro(17, -12, 5.5, E, RIEN) + K.ro(-15, -14, 1.8, '#fff', RIEN) + K.ro(19, -14, 1.8, '#fff', RIEN) + Fv(0, 2, 8, 6, '#12305c', '#111111', 2);
  s += i % 3 === 1 ? F('M-12 12Q0 20 12 12Q10 28 0 28Q-10 28 -12 12Z', '#8c2030', '#777777', 3) + K.r(-5, 14, 10, 8, '#fff', 1, K.o(2)) : D('M0 8V13M-10 14Q0 22 10 14', 3) + K.r(-5, 17, 10, 9, '#ffffff', 1, K.o(2.4));
  return s + (i % 2 ? F('M-42 -22C-44 -62 44 -62 42 -22Z', B) + F('M-46 -30Q0 -44 46 -30V-17Q0 -31 -46 -17Z', B2, '#eeeeee', 3.4) + Fr(0, -60, 10, B2, '#eeeeee', 3.4) : F('M-42 -22C-40 -56 20 -66 44 -74C54 -60 48 -40 42 -22Q0 -36 -42 -22Z', B) + F('M-46 -28Q0 -42 46 -28V-16Q0 -30 -46 -16Z', B2, '#eeeeee', 3.4) + Fr(48, -76, 8, B2, '#eeeeee', 3.4)); }
/** La marmotte sur ses skis, en pleine descente ; (0, 0) : entre les fixations. */
function championne(K, P) { const { F, Fr, Fv, D, T, O, oeil } = P, nb = K.nb, E = K.encre;
  let s = O('M-120 22Q0 40 140 12L130 26Q0 52 -110 34Z', '#a9cdea');
  // Les skis, les bâtons, le corps penché.
  s += T('M-124 10L96 -8Q124 -12 134 -30', 9, '#ffcb3a', '#fff', 3.6) + T('M-112 24L108 6Q136 2 146 -16', 9, '#ffcb3a', '#fff', 3.6);
  s += K.p('M-92 -86L-150 -34M84 -92L128 -36', 'none', K.o(6)) + Fr(-144, -40, 9, '#ffffff', '#fff', 3) + Fr(124, -42, 9, '#ffffff', '#fff', 3);
  s += F('M-68 -50C-96 -44 -118 -58 -126 -78C-104 -78 -84 -84 -70 -76Z', '#8b5430', '#dddddd') + F('M-44 -44L-52 -4H-10L-4 -40ZM10 -40L16 -12H56L46 -52Z', '#1f72d2', '#e2e2e2');
  s += F('M-62 -140C-84 -100 -80 -50 -50 -36C-20 -26 30 -30 52 -46C74 -66 70 -110 52 -144Z', '#c07f4d');
  s += T('M-56 -118C-84 -112 -96 -100 -94 -86', 19, '#c07f4d', '#fff', 3.6) + T('M52 -122C78 -118 90 -106 86 -92', 19, '#c07f4d', '#fff', 3.6);
  // Le dossard, son nombre.
  s += K.p('M-62 -128Q-4 -114 58 -128L66 -54Q0 -38 -68 -50Z', '#ffffff', K.o(4)) + K.t(-1, -84, DEPART, 56, { w: 700 });
  // L'écharpe au vent, la tête, les lunettes, le bonnet.
  s += F('M-40 -142C-80 -150 -100 -132 -134 -146L-128 -124C-100 -112 -76 -128 -40 -122Z', '#e8363f', '#e2e2e2') + [-1, 1].map(g => Fr(g * 44 + 4, -196, 13, '#a56a3d', '#dddddd')).join('') + F('M4 -232C42 -232 58 -206 58 -180C60 -150 38 -128 4 -128C-30 -128 -52 -150 -50 -180C-50 -206 -34 -232 4 -232Z', '#c07f4d') + F('M10 -182C32 -188 48 -172 46 -154C44 -140 28 -134 10 -134C-8 -134 -24 -140 -26 -154C-28 -172 -12 -188 10 -182Z', '#ffeccf', '#ffffff', 3);
  s += Fv(12, -172, 9, 7, '#12305c', '#111111', 2) + D('M12 -165V-159M-4 -160Q12 -146 28 -160', 3.6) + K.r(6, -155, 12, 11, '#ffffff', 2, K.o(2.6));
  s += F('M-46 -204Q4 -218 54 -204V-184Q46 -172 28 -174Q14 -186 4 -178Q-10 -170 -30 -174Q-46 -178 -46 -190Z', '#ffcb3a', '#ffffff') + F('M-34 -200Q4 -210 42 -200V-188Q28 -178 16 -188H-8Q-22 -178 -34 -186Z', '#7fe0f0', '#d5d5d5', 3) + D('M-24 -196l-5 8M26 -198l-5 8', 3.4, '#ffffff', '#ffffff');
  s += F('M-48 -204C-50 -244 56 -246 56 -204Q4 -220 -48 -204Z', '#e8363f', '#ffffff') + Fr(4, -238, 11, '#ffffff', '#ffffff', 3.6) + F('M-44 -128Q4 -112 50 -128L54 -110Q4 -94 -48 -110Z', '#e8363f', '#e2e2e2');
  return s; }

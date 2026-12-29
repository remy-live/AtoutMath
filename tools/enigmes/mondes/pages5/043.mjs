// SUR LE FIL — trois fils tendus entre deux gratte-ciel sont trois droites graduées, en tiers, en quarts et en cinquièmes ; sept nombres (deux tiers, un et quatre cinquièmes…) à y retrouver, et la lettre pendue dessous.
// Les pièges : se tromper de fil (rien ne dit « tiers » : on compte les morceaux de 0 à 1), compter le trait du zéro, lire « un et un tiers » comme un tiers. L'unité n'a pas la même longueur sur les trois fils.
// Unicité : verifier() cherche chaque nombre parmi TOUS les traits à lettre des trois fils DESSINÉS et en exige un seul.
import { FR } from '../maths.mjs';
import { RIEN, aplats, boules, calcul, doux, pareil, plus, suite } from '../outils-5-05.mjs';
// Un fil : [son dénominateur, son dernier nombre entier, sa hauteur, ses lettres dans l'ordre des traits (point : un entier)].
const FILS = [[3, 3, 634, 'LF.IM.AN.'], [4, 2, 862, 'TEP.SLR.'], [5, 2, 1082, 'CGSV.LDBO.']], G = 128, DR = 922;
const TRAITS = FILS.flatMap(([d, fin, y, L]) => [...L].map((l, i) => ({ v: [i + 1, d], l, x: G + (DR - G) * (i + 1) / (d * fin), y })).filter(t => t.l !== '.'));
// Les arrêts, dans l'ordre des cases : une fraction, ou un entier et une fraction.
const ARRETS = [[[2, 3]], [[7, 4]], [1, [1, 3]], [[3, 5]], [[5, 4]], [1, [4, 5]], [[8, 3]]], vaut = (L) => plus(...L.map(t => Array.isArray(t) ? t : [t, 1]));
const ou = (a) => { const L = TRAITS.filter(t => pareil(t.v, vaut(a))); if (L.length !== 1) throw new Error(L.length + ' traits pour ' + JSON.stringify(a)); return L[0]; };
export default { nom: 'Sur le fil', reponse: 'FRISSON', dur: 1, maths: ['repérer une fraction sur une droite graduée'], mecanisme: 'trois fils gradués', monde: 'un fil entre deux gratte-ciel, la brume rose du matin', source: '5e, chapitre 5',
  police: 'josefin-sans', polices: ['poiret-one'], C: { encre: '#43193c', prune: '#5b2350', brique: '#b8405c', rose: '#f7b9b6', peche: '#ffe2cc', creme: '#fff7ee', jaune: '#ffcb52', corr: '#0a6d8c' },
  NB: { prune: '#ffffff', brique: '#cfcfcf', rose: '#ffffff', peche: '#ffffff', creme: '#ffffff', jaune: '#ffffff' },
  consigne: 'Chaque nombre du bas est sur un des trois fils. Trouve sa place, et écris la lettre pendue dessous.',
  pouce: 'En combien de morceaux égaux chaque fil est-il coupé entre 0 et 1 ? Entre 1 et 2 ?',
  verifier: () => ARRETS.map(a => ou(a).l).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, PO = 'poiret-one', { F, R: O, V, Q, T, L, D } = aplats(K, { trait: 3.4 }), q = K.alea(43);
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#f58f92'], [.2, '#f9b4aa'], [.45, '#ffdcc4'], [.8, '#fbc3b8'], [1, '#f3a4a6']]));
    s += D(K.ro(660, 508, 300, K.degrade('soleil', [[0, '#fff9e6', 1], [.33, '#fff3d6', .95], [.36, '#fff3d6', .4], [1, '#fff3d6', 0]], 'rond'), RIEN)) + (nb ? K.ro(660, 506, 94, '#fff', K.o(2.4, '', '#999')) : '');
    // ── La ville dans la brume : trois rangs d'immeubles, de plus en plus nets. ──
    const tour = (x, w, h, k) => { const b = 1230, t = b - h; return k === 0 ? `M${x} ${b}V${t}H${x + w}V${b}Z` : k === 1 ? `M${x} ${b}V${t + 90}H${x + w * .14}V${t + 40}H${x + w * .3}V${t}H${x + w * .44}L${x + w / 2} ${t - 90}L${x + w * .56} ${t}H${x + w * .7}V${t + 40}H${x + w * .86}V${t + 90}H${x + w}V${b}Z` : k === 2 ? `M${x} ${b}V${t + 50}Q${x + w / 2} ${t - 60} ${x + w} ${t + 50}V${b}Z` : `M${x} ${b}V${t + 70}L${x + w} ${t}V${b}Z`; };
    const rang = (L, f, g, fen) => L.map(([x, w, h, k]) => K.p(tour(x, w, h, k), nb ? '#fff' : f, nb ? K.o(2.4, '', g) : RIEN) + (nb ? '' : K.r(x + w * .2, 1230 - h + 120, w * .6, h - 120, fen, 0, 'stroke="none" opacity=".5"'))).join('');
    s += rang([[90, 90, 560, 0], [200, 120, 720, 1], [345, 84, 500, 3], [440, 100, 620, 2], [560, 80, 440, 0], [655, 130, 660, 1], [800, 80, 540, 3], [890, 90, 640, 0]], '#f6a9a6', '#cfcfcf', K.motif('f1', 16, 24, '<rect x="3" y="5" width="6" height="12" fill="#fbc7bd"/>'));
    s += D(K.r(-30, 700, 1110, 540, K.degrade('brume', [[0, '#ffe3d3', 0], [1, '#ffe3d3', .85]]), 0, RIEN));
    s += rang([[130, 100, 330, 2], [250, 90, 400, 0], [390, 130, 470, 1], [545, 90, 330, 3], [700, 100, 400, 0], [820, 110, 340, 2]], '#e58a92', '#bbbbbb', K.motif('f2', 18, 26, '<rect x="3" y="5" width="7" height="13" fill="#f3b1ae"/>'));
    s += D(K.r(-30, 860, 1110, 380, K.degrade('brume2', [[0, '#ffe3d3', 0], [1, '#ffe9dc', .95]]), 0, RIEN)) + D([[180, 930, .8], [760, 980, 1], [420, 760, .6], [860, 720, .7]].map(([x, y, k]) => K.g(x, y, K.p(boules([[-90, 0, 26], [-50, -14, 34], [0, -22, 42], [54, -12, 34], [96, 2, 24]]), '#fff3ea', 'stroke="none" opacity=".75"'), k, 0, k * 1.5)).join(''));
    // ── Les deux gratte-ciel du premier plan, en gradins, leurs fenêtres allumées. ──
    const fen = (x, y, n, m) => suite(n * m, i => { const X = x + (i % n) * 27, Y = y + (i / n | 0) * 46, on = (i * 7 + x) % 5 < 2; return K.r(X, Y, 15, 26, nb ? '#fff' : on ? '#ffcb52' : '#7d3a68', 1, nb ? K.o(2.2, '', '#777') : RIEN); }).join('');
    s += [[1, 0], [-1, 1050]].map(([g, x0]) => `<g transform="translate(${x0} 0) scale(${g} 1)">${K.p('M-40 1260V470H20V520H48V566H76V1260Z', c('prune'), K.o(4))}${D(K.p('M20 470V520H48V566H76V1260H66V576H38V530H10V470Z', '#7d3a68', RIEN))}${fen(-6, 590, 3, 14)}${K.p('M-40 470H26V452H-40ZM16 520H54V504H22Z', c('brique'), K.o(3.4))}</g>`).join('');
    // ── Les trois fils : le câble, ses traits, un entier dans son écusson, une lettre dans son lampion. ──
    s += FILS.map(([d, fin, y, Ls]) => { const px = (i) => G + (DR - G) * i / (d * fin); let t = K.p(`M54 ${y}H996`, 'none', K.o(9)) + D(K.p(`M56 ${y - 1}H994`, 'none', K.o(3, '', '#f7b9b6'))) + [62, 988].map(x => K.ro(x, y, 13, c('jaune'), K.o(3.6))).join('');
      t += suite(d * fin + 1, i => { const x = px(i), plein = i % d === 0; return K.li(x, y - (plein ? 22 : 15), x, y + (plein ? 24 : 20), plein ? 8 : 6) + (plein ? K.p(`M${x - 25} ${y + 26}H${x + 25}V${y + 68}L${x} ${y + 84}L${x - 25} ${y + 68}Z`, nb ? '#111' : '#5b2350', K.o(3.4)) + K.t(x, y + 53, i / d, 46, { w: 700, f: '#ffffff' }) : K.li(x, y + 20, x, y + 34, 3.4) + K.ro(x, y + 62, 29, c('creme'), K.o(3.6)) + K.r(x - 12, y + 29, 24, 8, c('jaune'), 3, K.o(2.8)) + K.t(x, y + 65, Ls[i - 1], 42, { w: 700 })); }).join('');
      return t; }).join('');
    s += ARRETS.map(a => K.entoure(ou(a).x, ou(a).y + 62, 36, 8)).join('');
    // ── Trois funambules, chacun au zéro de son fil. ──
    s += K.g(G, FILS[0][2] - 5, acrobate(K), .98) + K.g(G, FILS[1][2] - 5, chat(K), 1) + K.g(G, FILS[2][2] - 5, souris(K), .79);
    // ── Le titre, fin comme un fil. ──
    s += K.t(66, 153, 'Sur le fil', 188, { F: PO, a: 'start', q: `stroke="${E}" stroke-width="5"` });
    s += K.ro(930, 104, 48, nb ? '#fff' : c('prune'), K.o(3.4)) + K.t(930, 109, K.n, 52, { w: 700, f: nb ? '#111' : '#fff7ee' }) + K.points(872, 192, { pas: 46, signe: (x, y, p) => K.p(`M${x - 18} ${y}A18 18 0 0 1 ${x + 18} ${y}Q${x + 12} ${y - 6} ${x + 6} ${y}Q${x} ${y - 6} ${x - 6} ${y}Q${x - 12} ${y - 6} ${x - 18} ${y}Z`, p ? (nb ? '#111' : c('brique')) : nb ? '#fff' : c('creme'), K.o(3)) + K.p(`M${x} ${y - 4}V${y + 17}q0 7 -8 6`, 'none', K.o(3)) });
    s += K.consigne(300, 240, 684, 160, { z: 43, w: 600, lh: 1.16, v: 'center', a: 'right' });
    // ── La terrasse, et les sept tickets. ──
    s += Q(-40, 1212, 1130, 420, nb ? '#fff' : '#8f3357', 0, '#ffffff', 4) + D(K.r(-40, 1212, 1130, 16, '#b8405c', 0, RIEN) + suite(12, i => K.r(-40 + i * 100, 1228, 4, 300, '#7a2849', 0, RIEN)).join('')) + D(K.r(-40, 1500, 1130, 140, '#fff7ee', 0, RIEN)) + L('M-40 1212H1090', 4) + D(L('M-40 1500H1090', 4));
    s += nb ? '' : K.grain(.1, '#5b2350');
    return s + K.cases(1366, { cote: 108, jeu: 20, z: 82, dessin: (x, y, k, i) => K.p(`M${x - 5} 1236H${x + k + 5}V1350H${x + k + 5}V${y + k + 8}H${x - 5}Z`, c('jaune'), K.o(3.6)) + K.r(x - 5, 1236, k + 10, 122, c('creme'), 0, K.o(3.6)) + calcul(K, x + k / 2, 1296, ARRETS[i].length > 1 ? [1, '+', ARRETS[i][1]] : ARRETS[i], ARRETS[i].length > 1 ? 41 : 44, { w: 700, e: .1, k: 1 }) + K.r(x, y, k, k, '#fff', 3, K.o(3.6)) }) + K.pied({ z: 21, w: 600 }); },
  etapes: [`Entre 0 et 1, on compte les morceaux : le fil du haut va de tiers en tiers, celui du milieu de quart en quart, celui du bas de cinquième en cinquième.`, `${FR(7, 4)}, ce sont 7 morceaux d’un quart : on dépasse 1. ${FR(8, 3)} se trouve juste avant 3, qui vaut ${FR(9, 3)}.`, `1 + ${FR(4, 5)} : on part de 1, et l’on avance de quatre cinquièmes.`, 'À cette hauteur, on a tous le même FRISSON.'] };
/** L'acrobate, son balancier et son melon ; ses pieds en (0, 0). */
function acrobate(K) { const nb = K.nb, o = (e = 3.6) => K.o(e), f = (h, g = '#ffffff') => nb ? g : h, tube = (d, e, h) => K.p(d, 'none', o(e + 7)) + K.p(d, 'none', K.o(e, '', h)), P = f('#f7c79b'), N = f('#5b2350', '#555');
  return tube('M2 -84Q-16 -46 -10 -8', 13, f('#fff7ee')) + tube('M4 -84Q24 -52 14 -8', 13, f('#fff7ee')) + K.p('M-12 -63l11 3M-16 -44l12 2M-17 -24l12 1M8 -61l11 -4M11 -44l12 -2M10 -25l12 1', 'none', K.o(5, '', f('#b8405c', '#111'))) + K.p('M-20 4Q-20 -8 -8 -8Q0 -8 6 2ZM6 4Q6 -8 16 -8Q26 -8 32 2Z', N, o(3))
    + K.p('M-20 -138Q0 -148 22 -138L18 -84Q2 -74 -14 -84Z', f('#b8405c', '#ddd'), o()) + K.ro(1, -120, 3, f('#ffcb52'), o(2)) + K.ro(1, -104, 3, f('#ffcb52'), o(2))
    + K.p('M-92 -92Q0 -118 190 -96', 'none', o(9)) + K.p('M-92 -92Q0 -118 190 -96', 'none', K.o(3, '', f('#ffcb52')))
    + tube('M-18 -132Q-46 -122 -44 -102', 10, f('#b8405c', '#ddd')) + tube('M20 -132Q50 -126 52 -106', 10, f('#b8405c', '#ddd')) + K.ro(-44, -100, 8, P, o(3)) + K.ro(53, -104, 8, P, o(3))
    + K.r(-6, -152, 14, 16, P, 3, o(3)) + K.p('M0 -190C20 -190 26 -176 25 -166C24 -150 12 -144 1 -144C-12 -144 -22 -152 -23 -166C-24 -178 -18 -190 0 -190Z', P, o()) + K.ro(-6, -168, 2.8, K.encre, 'stroke="none"') + K.ro(12, -168, 2.8, K.encre, 'stroke="none"') + K.p('M4 -160C-2 -166 -14 -162 -20 -170C-16 -152 0 -152 4 -158C8 -152 24 -152 28 -170C22 -162 10 -166 4 -160Z', K.encre, o(1.6))
    + K.p('M-34 -180Q0 -190 36 -180Q0 -172 -34 -180Z', N, o(3)) + K.p('M-20 -183C-22 -212 24 -212 22 -183Q0 -190 -20 -183Z', N, o(3)); }
/** Le chat à l'ombrelle. */
function chat(K) { const nb = K.nb, o = (e = 3.6) => K.o(e), f = (h, g = '#ffffff') => nb ? g : h, N = f('#5b2350', '#555'), tube = (d, e, h) => K.p(d, 'none', o(e + 7)) + K.p(d, 'none', K.o(e, '', h));
  return tube('M-30 -34C-62 -40 -52 -78 -70 -92', 8, N) + tube('M-22 -20L-30 -2M-8 -18L-6 -2M16 -20L10 -2', 9, N) + K.p('M-36 -34C-38 -56 -10 -56 6 -54C26 -52 32 -40 28 -26C16 -10 -26 -10 -36 -34Z', N, o())
    + K.g(16, -14, K.p('M44 -52L60 -132', 'none', o(5)) + K.p('M8 -136C22 -178 98 -160 104 -118Q92 -128 80 -124Q68 -138 56 -130Q44 -144 32 -134Q20 -144 8 -136Z', f('#b8405c', '#cfcfcf'), o()) + K.p('M62 -160Q48 -148 32 -134M62 -160Q60 -146 56 -130M62 -160Q76 -146 80 -124M62 -160l3 -10', 'none', o(2.6)), .68)
    + tube('M22 -34Q36 -28 46 -48', 8, N) + K.p('M10 -82L8 -104L26 -92L42 -88L56 -98L54 -72C54 -54 44 -48 32 -48C18 -48 8 -58 10 -82Z', N, o()) + [[24, -74], [43, -72]].map(([x, y]) => K.ov(x, y, 6.5, 7.5, '#ffffff', o(2.2)) + K.ov(x + 1, y, 2.2, 5.4, K.encre, 'stroke="none"')).join('') + K.p('M30 -62l4 4l5 -4M34 -58v3', 'none', K.o(2.6, '', '#ffffff')) + K.p('M14 -64l-14 -3M15 -59l-13 3M52 -62l14 -2M52 -57l13 4', 'none', K.o(2, '', nb ? '#111' : '#43193c')); }
/** La souris sur son monocycle. */
function souris(K) { const nb = K.nb, o = (e = 3.6) => K.o(e), f = (h, g = '#ffffff') => nb ? g : h, S = f('#fff7ee'), R = f('#f7b9b6', '#ddd');
  return K.ro(0, -27, 26, 'none', o(7)) + K.suite(4, i => K.li(-23 * Math.cos(i * Math.PI / 4), -27 - 23 * Math.sin(i * Math.PI / 4), 23 * Math.cos(i * Math.PI / 4), -27 + 23 * Math.sin(i * Math.PI / 4), 2)).join('') + K.ro(0, -27, 5, f('#ffcb52'), o(3)) + K.li(0, -27, 0, -66, 6) + K.p('M-16 -68Q0 -58 16 -68', 'none', o(8))
    + K.p('M-10 -78Q-28 -56 -12 -38M10 -78Q28 -58 14 -20', 'none', o(6)) + K.p('M-22 -38H-4M6 -20H24', 'none', o(6)) + K.p('M-14 -72C-50 -60 -46 -100 -70 -96', 'none', o(4))
    + K.p('M-18 -76C-22 -104 -8 -114 2 -114C14 -114 24 -100 18 -76C8 -66 -8 -66 -18 -76Z', S, o()) + K.p('M-14 -98L-52 -114M14 -98L50 -116', 'none', o(5)) + K.ro(-54, -115, 5, S, o(2.6)) + K.ro(52, -117, 5, S, o(2.6))
    + [[-18, -150], [20, -150]].map(([x, y]) => K.ro(x, y, 15, S, o()) + K.ro(x, y, 7.5, R, 'stroke="none"')).join('') + K.p('M-22 -130C-22 -148 24 -148 24 -130C24 -116 14 -106 1 -106C-12 -106 -22 -116 -22 -130Z', S, o()) + K.ro(-8, -130, 3, K.encre, 'stroke="none"') + K.ro(10, -130, 3, K.encre, 'stroke="none"') + K.ro(1, -119, 4, f('#b8405c', '#111'), o(2)) + K.p('M-6 -112q7 5 14 0', 'none', o(2.4)); }

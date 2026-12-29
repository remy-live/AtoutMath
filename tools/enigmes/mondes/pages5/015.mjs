// LE CRIBLE — les entiers de 1 à 53, chacun une fois, rangés à dessein dans un tamis : barrer 1 et tous ceux qui ont un autre diviseur que 1 et eux-mêmes. Les seize nombres premiers qui restent dessinent un cœur.
// Les pièges : 1 bouche l'encoche du cœur ; 2, pair et premier, en est le milieu ; 27, 33, 39, 49 et 51, « qui ont l'air premiers », sont collés à son bord : gardés, ils en font une tache.
// Unicité : verifier() crible les nombres DESSINÉS (diviseurs comptés un à un), exige que chaque entier de 1 à 53 y soit une seule fois, et compare la figure obtenue aux figures connues : c'est le cœur, et rien d'autre.
import { RIEN, aplats, casesEn, exige, oeil, premier } from '../outils-5-02.mjs';
const G = [[18, 49, 10, 35, 26], [42, 27, 47, 1, 13, 33, 8], [30, 9, 29, 5, 41, 17, 43, 21, 16], [14, 48, 25, 7, 37, 2, 53, 19, 4, 22, 36], [52, 6, 45, 31, 3, 23, 15, 38, 20], [24, 40, 51, 11, 39, 12, 46], [34, 28, 44, 50, 32]];
const FIGURES = { COEUR: '.X.X./XXXXX/XXXXX/.XXX./..X..', SAPIN: '..X../.XXX./XXXXX/..X..', TASSE: 'XXXX./XXXXX/XXXXX/XXXX.' };
const col = (r, i) => i - (G[r].length - 1) / 2;
export default { nom: 'Le crible', reponse: 'COEUR', dur: 2, maths: ['nombres premiers', 'crible d’Ératosthène'], mecanisme: 'les nombres premiers font un dessin', monde: 'un tamis de chercheur d’or, au milieu d’un torrent', source: '5e, chapitre 2',
  police: 'zen-maru-gothic', polices: ['rye'], C: { encre: '#14333b', eau: '#38b3b0', eau2: '#6ccfc6', ecume: '#e9fbf4', bois: '#c9853f', bois2: '#9c5f29', sable: '#fff3d3', or: '#ffc53d', brique: '#d4503a', peau: '#f3b98f', barbe: '#fdf6ea', corr: '#c4167c' },
  NB: { eau: '#ffffff', eau2: '#ffffff', ecume: '#ffffff', bois: '#ffffff', bois2: '#dddddd', sable: '#ffffff', or: '#ffffff', brique: '#dddddd', peau: '#ffffff', barbe: '#ffffff' },
  consigne: 'Barre 1. Garde 2, barre ses autres multiples ; même chose avec 3, 5 et 7. Colorie ce qui reste, les nombres premiers. Écris ce que tu vois !',
  pouce: '4 est déjà barré, ses multiples aussi. Et 49 ? Pense à la table de 7.',
  verifier: () => { const L = G.flat().sort((a, b) => a - b); exige(L.length === 53 && L.every((n, i) => n === i + 1), 'chaque entier de 1 à 53, une fois'); const P = G.flatMap((l, r) => l.map((n, i) => premier(n) ? [r, col(r, i)] : null).filter(Boolean)), r0 = Math.min(...P.map(p => p[0])), c0 = Math.min(...P.map(p => p[1])), R = Math.max(...P.map(p => p[0])), C = Math.max(...P.map(p => p[1]));
    const d = K0(R - r0 + 1, r => K0(C - c0 + 1, k => P.some(p => p[0] === r + r0 && p[1] === k + c0) ? 'X' : '.').join('')).join('/'); const m = Object.keys(FIGURES).filter(k => FIGURES[k] === d); exige(m.length === 1, 'une figure connue : ' + d); return m[0]; },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, o = K.o, n1 = K.n1, RY = 'rye', { F, R, V, Q, T, L, D } = aplats(K, 4), q = K.alea(15), k = 82, CX = 525, CY = 892, A = 486, B = 326;
    // ── Le torrent : trois eaux, des filets d'écume, des rochers. ──
    let s = K.fond(c('eau'));
    s += D(K.p('M-30 470C200 430 330 520 560 470S900 420 1080 470V800C860 760 700 860 480 800S120 760 -30 820ZM-30 1130C160 1080 340 1180 560 1120S900 1090 1080 1150V1330C840 1280 700 1370 480 1320S140 1290 -30 1340Z', '#4cc0ba', RIEN));
    s += K.suite(44, i => { const y = 440 + i * 24.6 + q(-6, 6), x = q(-60, 1000), w = q(50, 130); return L(`M${n1(x)} ${n1(y)}q${n1(w / 4)} ${n1(-w * .13)} ${n1(w / 2)} 0t${n1(w / 2)} 0`, 5, i % 3 ? '#8fdcd2' : '#e9fbf4', '#d0d0d0'); }).join('');
    // La rive : des pins, deux collines, sous un ciel de matin.
    s += F('M-30 -30H1080V430C960 402 900 440 800 424C690 404 620 440 520 430C420 420 330 446 230 424C130 402 60 436 -30 420Z', '#ffe2ac', '#ffffff') + D(K.ro(525, 300, 330, K.degrade('sol', [[0, '#fff8e0', 1], [1, '#ffe2ac', 0]], 'rond'), RIEN));
    s += D(K.p('M-30 424C-30 340 90 300 190 330C300 350 330 400 370 432ZM1080 424V330C980 280 850 320 790 370C760 396 740 420 700 432Z', '#e9b56a', RIEN));
    const pin = (x, y, h, f) => L(`M${x} ${y}v-20`, 10, c('bois2'), '#111') + F(`M${x} ${y - h}L${x + h * .2} ${y - h * .66}H${x + h * .11}L${x + h * .27} ${y - h * .38}H${x + h * .15}L${x + h * .34} ${y - 14}H${x - h * .34}L${x - h * .15} ${y - h * .38}H${x - h * .27}L${x - h * .11} ${y - h * .66}H${x - h * .2}Z`, f, '#ffffff', 3.6);
    s += [[70, 430, 92, 0], [146, 434, 74, 1], [220, 428, 60, 0], [990, 430, 96, 1], [908, 434, 78, 0], [838, 430, 58, 1]].map(([x, y, h, t]) => pin(x, y, h, t ? '#2f7d5f' : '#3f9a6d')).join('');
    const roche = (x, y, a, b, g) => K.g(x, y, F(K.courbe([[-a, 0], [-a * .8, -b * .7], [-a * .1, -b], [a * .7, -b * .72], [a, 0]]) + 'Z', '#7f8f93', '#eeeeee') + D(L(`M${-a * .55} ${-b * .62}q${a * .3} ${-b * .26} ${a * .6} ${-b * .12}`, 6, '#b3c1c3')) + L(`M${-a - 14} 3q${a / 2} 12 ${a + 14} 4t${a + 14} -2`, 6, c('ecume'), '#aaa'));
    s += roche(40, 520, 88, 60, 1) + roche(1016, 560, 76, 54, 2) + roche(1000, 1254, 100, 62, 3) + roche(30, 1246, 84, 52, 4);
    // ── Le chercheur : le chapeau, la barbe, et les deux mains sur le tamis. ──
    s += K.g(525, 608, chercheur(K, aplats(K, 4.4)), .93, 0, 1);
    // ── Le tamis : son cercle de bois, son grillage, ses cinquante-trois mailles. ──
    s += D(K.ov(CX + 6, CY + 26, A + 16, B + 14, 'rgba(8,50,60,.35)', RIEN)) + V(CX, CY + 14, A + 17, B + 14, c('bois2'), '#dddddd', 5) + V(CX, CY, A + 17, B + 14, c('bois'), '#ffffff', 5) + D(K.ov(CX, CY, A + 9, B + 6, 'none', o(3, 'opacity=".35"'))) + V(CX, CY, A, B, '#a9d9cf', '#dcdcdc', 5);
    s += K.dans('mail', `<ellipse cx="${CX}" cy="${CY}" rx="${A - 2}" ry="${B - 2}"/>`, K.suite(13, i => L(`M${CX + (i - 6) * k + k / 2} ${CY - B}V${CY + B}`, 3.4, '#3d6e72', '#f4f4f4')).join('') + K.suite(8, i => L(`M${CX - A} ${CY + (i - 3.5) * k}H${CX + A}`, 3.4, '#3d6e72', '#f4f4f4')).join(''));
    s += G.map((l, r) => l.map((n, i) => { const x = CX + col(r, i) * k, y = CY + (r - 3) * k; return Q(x - k / 2, y - k / 2, k, k, c('sable'), 0, '#ffffff', 3.4) + (premier(n) ? K.corr(K.r(x - k / 2 + 2, y - k / 2 + 2, k - 4, k - 4, nb ? '#cccccc' : '#ffb0d2', 0, RIEN)) : K.corr(K.p(`M${x - 26} ${y + 26}L${x + 26} ${y - 26}`, 'none', o(5, 'opacity=".55"', K.ROUGE)))) + K.t(x, y - 1, n, 46, { w: 700 }); }).join('')).join('');
    // Ses mains, par-dessus le bord ; quelques paillettes qui filent.
    s += [-1, 1].map(m => K.g(CX + m * 392, CY - 226, main(K, aplats(K, 4.4)), 1, m * 34, m)).join('');
    s += [[150, 1232], [330, 1262], [690, 1256], [848, 1236], [520, 1250]].map(([x, y], i) => F(`M${x} ${y - 12}L${x + 11} ${y - 3}L${x + 7} ${y + 10}H${x - 7}L${x - 11} ${y - 2}Z`, c('or'), '#ffffff', 3)).join('');
    // ── Le titre en lettres du Far West, la consigne. ──
    s += K.t(66, 108, 'Le crible', 104, { F: RY, a: 'start', f: nb ? '#fff' : c('brique'), q: `stroke="${E}" stroke-width="${nb ? 7 : 5}" paint-order="stroke" stroke-linejoin="round"` });
    s += F('M920 48L966 72L980 116L952 156L900 164L862 134L860 84Z', c('or'), '#ffffff', 5) + D(L('M876 92L916 66L956 82M916 66L922 60', 3, '#fff0bd')) + K.t(920, 110, K.n, 60, { F: RY });
    s += K.points(682, 112, { pas: 58, signe: (x, y, p) => K.p(`M${x - 4} ${y - 24}L${x + 18} ${y - 12}L${x + 22} ${y + 10}L${x + 4} ${y + 24}L${x - 18} ${y + 16}L${x - 22} ${y - 8}Z`, p ? (nb ? '#888888' : c('or')) : '#ffffff', o(4)) });
    s += K.consigne(66, 168, 918, 162, { z: 43, w: 700, lh: 1.2, v: 'center' });
    s += K.t(525, 1464, 'œ : deux cases', 38, { w: 700, f: nb ? '#111' : '#ffffff', halo: nb ? '#ffffff' : '#187a80', he: 12 });
    s += Q(-30, 1500, 1110, 110, nb ? '#ffffff' : '#187a80', 0, '#ffffff', 4);
    return s + casesEn(K, K.suite(5, i => [215 + i * 129, 1316]), { cote: 104, z: 80, w: 900, dessin: (x, y, h) => Q(x - 10, y - 10, h + 20, h + 20, c('bois'), 12, '#ffffff', 4.4) + Q(x, y, h, h, '#ffffff', 5, '#ffffff', 4) }) + K.pied({ z: 19, w: 700, f: nb ? '#111' : '#ffffff' }); },
  etapes: ['Je barre 1 : il n’a qu’un diviseur. Je garde 2 et je barre les autres multiples de 2 ; je garde 3 et je barre 9, 15, 21, 27, 33, 39, 45, 51.', 'Je garde 5, je barre 25 et 35. Je garde 7, je barre 49, car 7 × 7 = 49. Après 7, c’est fini : 11 × 11 dépasse 53.', 'Il reste seize nombres premiers, de 2 à 53. Le chercheur n’a pas trouvé d’or, mais un cœur.'] };
const K0 = (n, f) => Array.from({ length: n }, (_, i) => f(i));
/** Le chercheur d'or, de face, derrière son tamis. (0, 0) : le milieu du bord du tamis. */
function chercheur(K, { F, R, V, Q, T, L, D }) { const c = K.c, nb = K.nb, P = c('peau');
  let s = F('M-176 40C-250 40 -330 90 -392 90C-420 40 -300 -66 -150 -84H150C300 -66 420 40 392 90C330 90 250 40 176 40Z', c('brique'), '#ffffff') + D(K.dans('chem', '<path d="M-176 40C-250 40 -330 90 -392 90C-420 40 -300 -66 -150 -84H150C300 -66 420 40 392 90C330 90 250 40 176 40Z"/>', K.suite(14, i => K.r(-420 + i * 64, -100, 24, 220, '#a83324', 0, 'stroke="none" opacity=".55"')).join('') + K.suite(4, i => K.r(-440, -86 + i * 52, 880, 20, '#a83324', 0, 'stroke="none" opacity=".55"')).join(''))) + F('M-104 -84H-70V60H-104ZM70 -84H104V60H70Z', '#3f6f9c', '#eeeeee', 4);
  s += F('M-84 -150C-100 -160 -112 -140 -104 -124C-98 -112 -88 -112 -82 -118ZM84 -150C100 -160 112 -140 104 -124C98 -112 88 -112 82 -118Z', P) + F('M-84 -186C-88 -120 -70 -70 0 -70C70 -70 88 -120 84 -186Z', P);
  s += F('M-86 -140C-104 -92 -92 -30 -58 -2C-44 22 -22 10 -14 30C-4 44 8 40 14 28C24 12 44 22 58 -2C92 -30 104 -92 86 -140C72 -112 46 -110 30 -112Q0 -96 -30 -112C-46 -110 -72 -112 -86 -140Z', c('barbe')) + L('M-62 -78q4 34 18 48M-28 -58q-2 24 4 40M28 -58q2 24 -4 40M62 -78q-4 34 -18 48', 3, '#cbb99c', '#999') + F('M-46 -100C-34 -122 -12 -116 0 -108C12 -116 34 -122 46 -100C30 -88 12 -94 0 -98C-12 -94 -30 -88 -46 -100Z', '#ffffff') + F('M-15 -80Q0 -64 15 -80Q0 -86 -15 -80Z', '#8a2f2a', '#777777', 3) + V(0, -124, 19, 15, '#e98f70', '#eeeeee');
  s += oeil(K, -34, -146, 16, .2, .6) + oeil(K, 34, -146, 16, -.2, .6) + T('M-54 -170q18 -12 36 0M18 -170q18 -12 36 0', 6, '#ffffff', '#ffffff', 3);
  return s + F('M-70 -196C-74 -262 -44 -290 -14 -276Q0 -270 14 -276C44 -290 74 -262 70 -196Z', c('bois'), '#ffffff') + F('M-72 -214Q0 -196 72 -214V-190H-72Z', c('bois2'), '#bbbbbb') + F('M-152 -204C-120 -178 -70 -196 0 -196C70 -196 120 -178 152 -204C140 -166 70 -166 0 -166C-70 -166 -140 -166 -152 -204Z', c('bois'), '#ffffff'); }
/** Une main qui serre le bord du tamis (le pouce dessous). */
function main(K, { F, L }) { const P = K.c('peau'); return F('M-46 -70H46V-24H-46Z', K.c('brique'), '#ffffff') + K.suite(4, i => F(`M${-44 + i * 22} -30h22v58q-11 14 -22 0z`, P, '#ffffff')).join(''); }

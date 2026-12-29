// LE BUTIN — six coffres, chacun avec ses pièces et ses pirates : on partage, et le perroquet prend le reste. 47 = 6 × 7 + 5. Le reste (0 à 8) est un manche de la roue, et le manche porte une lettre.
// Les pièges : lire le quotient au lieu du reste (7, 7, 3, 5, 9, 8 : N N M A, puis rien, T) ; compter ce qu'il manque pour une part de plus (1, 2, 3, 2, 0, 3 : R U M U D M) ; s'arrêter trop tôt (38 − 30 = 8 pour 5 pirates : T) ; et un partage qui tombe juste, de reste 0.
// Unicité : le reste d'une division euclidienne est unique ; verifier() le calcule sur les nombres DESSINÉS, exige qu'il soit plus petit que le nombre de pirates et qu'aucune des fausses lectures n'écrive le mot. Dictionnaire de 323 000 mots : ces erreurs, même mêlées, n'en écrivent aucun autre.
import { RIEN, aplats, casesEn, exige, oeil } from '../outils-5-02.mjs';
const COFFRES = [[47, 6], [38, 5], [29, 8], [52, 9], [36, 4], [60, 7]], ROUE = 'DRUMEASNT', RO = ['I', 'II', 'III', 'IV', 'V', 'VI'];
const reste = ([n, p]) => n - p * Math.floor(n / p);
export default { nom: 'Le butin', reponse: 'AMANDE', dur: 1, maths: ['division euclidienne : le reste'], mecanisme: 'le reste désigne un manche de la roue', monde: 'le pont d’un galion, dessiné à la plume et rehaussé de rouge', source: '5e, chapitre 2',
  police: 'im-fell-english', polices: ['macondo-swash-caps', 'playfair-display'], C: { encre: '#2c1a10', papier: '#f3e2be', toile: '#fff7e2', bois: '#d9ab6c', bois2: '#b98348', or: '#eab13a', rouge: '#cf3f2b', mer: '#a9c6bd', corr: '#0b6fae' },
  NB: { papier: '#ffffff', toile: '#ffffff', bois: '#ffffff', bois2: '#e4e4e4', or: '#ffffff', rouge: '#d0d0d0', mer: '#ffffff' },
  consigne: 'Pour chaque coffre, les pirates font des parts égales, les plus grosses possible. Ce qui reste est pour le perroquet. Trouve ce reste sur la roue : écris sa lettre.',
  pouce: 'Coffre I : 7 pièces chacun, ou 8 ? Il n’y en a que 47 ! Choisis, puis compte ce qui reste.',
  verifier: () => { exige(COFFRES.every(c => reste(c) < c[1] && reste(c) < ROUE.length), 'un reste plus petit que le diviseur'); const lire = (f) => COFFRES.map(c => ROUE[f(c)] || '?').join(''), mot = lire(reste); exige(lire(([n, p]) => Math.floor(n / p)) !== mot && lire(([n, p]) => (p - n % p) % p) !== mot, 'les fausses lectures'); return mot; },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, o = K.o, n1 = K.n1, MA = 'macondo-swash-caps', PF = 'playfair-display', { F, R, V, Q, T, L, D } = aplats(K, 4), q = K.alea(13), PL = c('papier'), BO = c('bois'), BO2 = c('bois2');
    const hh = K.hachures('h1', nb ? '#bbbbbb' : '#6b4527', { pas: 9, e: 1.7, a: 45 }), h2 = K.hachures('h2', nb ? '#cccccc' : '#8c6238', { pas: 11, e: 1.6, a: -45 });
    // Une ombre à la plume : la forme, puis des hachures dans son tiers droit.
    const plume = (nom, d, f, dx = 14, dy = 0, m = hh) => K.dans(nom, `<path d="${d}"/>`, K.p(d, f, RIEN) + K.p(d, m, RIEN) + `<g transform="translate(${-dx} ${-dy})">${K.p(d, f, RIEN)}</g>`) + K.p(d, 'none', o(4));
    let s = K.fond(PL) + (nb ? '' : K.grain(.16, '#8a5a24'));
    // ── Le ciel gravé, la mer, une île. ──
    let g = K.suite(20, i => { const y = 396 + i * 13; return L(`M-30 ${y}H${n1(q(180, 420))}M${n1(q(560, 760))} ${y}H1080`, 1.8, '#a98455', '#dddddd'); }).join('');
    g += K.p('M-30 640H1080V800H-30Z', c('mer'), o(3)) + K.suite(26, i => { const x = q(-20, 1040), y = 656 + (i % 6) * 20; return L(`M${n1(x)} ${y}q16 -10 32 0t32 0`, 2.4, '#3f6a62', '#aaaaaa'); }).join('');
    g += plume('ile', 'M596 640C612 606 650 596 676 604C706 596 744 618 758 640Z', c('or'), 26, 4) + L('M664 604C660 580 668 562 676 548', 7) + F('M676 548C650 530 632 536 624 550C646 546 660 550 676 548C662 526 672 512 690 508C682 526 684 538 676 548C696 530 716 534 724 550C704 544 690 548 676 548Z', nb ? '#ffffff' : '#7d9a55', '#e4e4e4', 3);
    // ── Le bastingage, puis le pont en planches qui fuient. ──
    g += Q(-30, 742, 1110, 26, BO2, 0, '#e4e4e4') + K.suite(16, i => { const x = -10 + i * 72; return F(`M${x - 10} 768h20q8 22 -2 40q-4 10 2 22h-20q6 -12 2 -22q-10 -18 -2 -40z`, BO, '#ffffff', 3.4); }).join('') + Q(-30, 830, 1110, 22, BO2, 0, '#e4e4e4');
    g += K.p('M-30 852H1080V1640H-30Z', nb ? '#fff' : '#e6bf85', o(4)) + K.suite(15, i => { const t = (i - 7); return L(`M${525 + t * 62} 852L${525 + t * 210} 1640`, 2.8, '#7a4f28', '#cccccc'); }).join('') + D(K.suite(30, i => { const y = q(870, 1480), x = q(-20, 1000), w = q(30, 80); return L(`M${n1(x)} ${n1(y)}q${n1(w / 2)} 5 ${n1(w)} 0`, 1.8, '#9a6a38'); }).join(''));
    // Le mât et ses haubans, derrière la voile.
    g += L('M190 340L-10 760M150 340L-40 700M860 340L1060 760M900 340L1090 700', 5) + K.suite(6, i => { const t = i / 6; return L(`M${n1(176 - t * 190)} ${n1(372 + t * 360)}H${n1(142 - t * 190)}M${n1(874 + t * 190)} ${n1(372 + t * 360)}H${n1(908 + t * 190)}`, 3.4); }).join('');
    // La grande voile, sa vergue, ses cargues.
    g += plume('voile', 'M52 40C40 150 40 280 62 372Q300 414 525 398Q750 414 988 372C1010 280 1010 150 998 40Z', c('toile'), 20, 12) + L('M66 60C58 160 58 270 76 356M984 60C992 160 992 270 974 356', 3, '#8a6a42', '#aaaaaa', 'stroke-dasharray="12 9"') + plume('verg', 'M-40 10Q525 0 1090 10V40Q525 54 -40 40Z', BO, 0, 10) + K.suite(9, i => F(`M${72 + i * 112} 2h16v44h-16z`, c('toile'), '#ffffff', 3)).join('');
    // ── Les deux piles de coffres. ──
    const LX = [166, 884], LY = [572, 808, 1044], coffre = ([n, p], i) => { const x = LX[i / 3 | 0], y = LY[i % 3], w = 104, L1 = (d, k = 4) => L(d, k); return plume('cof' + i, `M${x - w} ${y}V${y - 34}C${x - w} ${y - 92} ${x + w} ${y - 92} ${x + w} ${y - 34}V${y}Z`, BO, 30, 0) + [-80, 80].map(d => Q(x + d - 11, y - 62, 22, 62, c('or'), 0, '#ffffff', 3.4)).join('') + plume('cob' + i, `M${x - w} ${y}H${x + w}V${y + 156}H${x - w}Z`, BO2, 0, 0) + Q(x - w - 5, y - 6, 2 * w + 10, 14, BO, 3, '#ffffff', 3.6) + Q(x - 95, y + 18, 190, 126, c('toile'), 6, '#ffffff', 3.6) + R(x, y - 34, 31, c('toile'), '#ffffff', 4); };
    const etiq = ([n, p], i) => { const x = LX[i / 3 | 0], y = LY[i % 3]; return K.t(x, y - 33, RO[i], 36, { F: PF, w: 700 }) + K.t(x, y + 51, `${n} pièces`, 40, { F: PF, w: 700 }) + K.t(x, y + 107, `${p} pirates`, 40, { F: PF, w: 700 }) + K.corr(K.t(x + 70, y - 30, reste([n, p]), 58, { F: PF, w: 800, f: K.ROUGE, halo: '#ffffff' })); };
    const pieces = (x, y, L3) => L3.map(([d, e, a]) => K.g(x + d, y + e, V(0, 0, 21, 12, c('or'), '#ffffff', 3.4) + V(0, -1, 13, 7, 'none', 'none', 2), 1, a)).join('');
    g += LX.map((x, i) => D(K.ov(x, 1196, 128, 22, 'rgba(60,30,10,.35)', RIEN))).join('') + COFFRES.map((_, i) => 5 - i).map(i => coffre(COFFRES[i], i)).join('') + pieces(166, 498, [[-60, 2, -18], [-30, -6, 8], [34, -4, 12], [6, -14, -4]]) + pieces(884, 498, [[-40, -4, -10], [52, 2, 18]]);
    // ── La roue du gouvernail : neuf manches, neuf nombres, neuf lettres. ──
    const CX = 525, CY = 846, en = (i, r) => [CX + r * Math.sin((i * 40 + 20) * Math.PI / 180), CY - r * Math.cos((i * 40 + 20) * Math.PI / 180)];
    // Le perroquet, perché tout en haut : sa queue passe derrière la roue, ses griffes devant.
    const [oiseau, griffes] = perroquet(K, aplats(K, 4)); g += K.g(CX, 650, oiseau, .97);
    g += plume('pied', `M${CX - 58} 1150L${CX - 34} 860H${CX + 34}L${CX + 58} 1150Z`, BO2, 22) + Q(CX - 92, 1146, 184, 26, BO, 5, '#ffffff');
    g += K.ro(CX, CY, 176, 'none', o(50)) + K.ro(CX, CY, 176, 'none', o(42, '', nb ? '#ffffff' : BO)) + K.ro(CX, CY, 197, 'none', o(2)) + K.ro(CX, CY, 155, 'none', o(2));
    g += K.suite(9, i => { const [x, y] = en(i, 226), [u, v] = en(i, 48); return L(`M${n1(u)} ${n1(v)}L${n1(x)} ${n1(y)}`, 30) + L(`M${n1(u)} ${n1(v)}L${n1(x)} ${n1(y)}`, 22, BO2, '#e4e4e4'); }).join('');
    g += K.suite(9, i => { const [x, y] = en(i, 208), [u, v] = en(i, 126); return R(x, y, 35, c('toile'), '#ffffff', 4.4) + R(u, v, 33, c('or'), '#ffffff', 4) + R(u, v, 28, nb ? '#ffffff' : '#fff0c0', '#ffffff', 2.4); }).join('') + R(CX, CY, 58, BO, '#ffffff', 4.4) + R(CX, CY, 42, c('or'), '#ffffff', 3.4) + K.suite(8, i => L(`M${CX} ${CY}L${n1(CX + (i % 2 ? 18 : 36) * Math.cos(i * Math.PI / 4))} ${n1(CY + (i % 2 ? 18 : 36) * Math.sin(i * Math.PI / 4))}`, 5)).join('') + R(CX, CY, 9, c('rouge'), '#ffffff', 3) + K.g(CX, 650, griffes, .97);
    s += K.avec(K.fx.rugueux(3.2, .03), g);
    s += COFFRES.map(etiq).join('') + K.suite(9, i => { const [x, y] = en(i, 208), [u, v] = en(i, 126); return K.t(x, y + 1, i, 50, { F: PF, w: 800 }) + K.t(u, v + 1, ROUE[i], 44, { F: PF, w: 700 }) + (COFFRES.some(k => reste(k) === i) ? K.entoure(x, y, 42, 7) : ''); }).join('');
    // ── Le titre et la consigne, sur la voile. ──
    s += K.t(94, 122, 'Le butin', 124, { F: MA, a: 'start', f: nb ? '#111' : c('rouge') }) + K.avec(K.fx.rugueux(3, .03), R(900, 118, 52, c('or'), '#ffffff', 4.4) + R(900, 118, 42, 'none', 'none', 2.4)) + K.t(900, 119, K.n, 52, { F: PF, w: 800 });
    s += K.points(706, 118, { pas: 48, signe: (x, y, p) => K.ro(x, y, 19, p ? (nb ? '#888888' : c('or')) : '#ffffff', o(3.6)) + K.p(`M${x - 6} ${y - 8}l12 16M${x + 6} ${y - 8}l-12 16`, 'none', o(3)) });
    s += K.consigne(84, 176, 882, 206, { z: 44, lh: 1.12, v: 'center', a: 'center' });
    // ── Les cases : six écoutilles. ──
    const y0 = 1330; s += K.suite(6, i => { const x = 111 + i * 144; return K.avec(K.fx.rugueux(3.2, .03), Q(x - 9, y0 - 9, 124, 124, BO2, 8, '#e4e4e4', 4) + Q(x + 14, y0 - 66, 78, 50, c('toile'), 6, '#ffffff', 3.4)) + K.t(x + 53, y0 - 40, RO[i], 38, { F: PF, w: 700 }); }).join('');
    s += Q(-30, 1494, 1110, 120, nb ? '#ffffff' : '#e6bf85', 0, '#ffffff', 4);
    return s + casesEn(K, K.suite(6, i => [111 + i * 144, y0]), { cote: 106, z: 82, F: PF, w: 800 }) + K.pied({ z: 21 }); },
  etapes: ['47 = 6 × 7 + 5 : il reste 5 pièces, A. 38 = 5 × 7 + 3 : M. 29 = 8 × 3 + 5 : encore A. 52 = 9 × 5 + 7 : N.', '36 = 4 × 9 + 0 : le partage tombe juste, le perroquet n’a rien, D. 60 = 7 × 8 + 4 : E.', 'Le reste est toujours plus petit que le nombre de pirates : sinon, on peut leur donner une pièce de plus. De toute façon, le perroquet voulait une amande.'] };
/** Le perroquet, de profil, posé sur son manche ; (0, 0) : sous ses griffes. */
function perroquet(K, { F, R, V, L, T, D }) { const c = K.c, nb = K.nb, RG = c('rouge');
  return [F('M-26 -40C-60 0 -70 60 -58 116C-40 88 -34 70 -24 30Z', '#e8623f', '#eeeeee') + F('M-16 -36C-40 20 -36 70 -20 104C-8 70 -4 40 0 0Z', RG, '#d0d0d0')
    + F('M-44 -112C-62 -170 -20 -206 22 -200C62 -194 76 -158 62 -128C70 -92 60 -36 14 -14C-26 -2 -50 -50 -44 -112Z', RG, '#ffffff') + F('M-40 -118C-60 -88 -56 -40 -22 -8C-6 -34 8 -70 -4 -108C-14 -128 -34 -130 -40 -118Z', c('or'), '#e4e4e4') + F('M-48 -76C-52 -46 -40 -22 -22 -8C-10 -24 -2 -44 -2 -62C-18 -48 -38 -52 -48 -76Z', nb ? '#ffffff' : '#4f8f8a', '#c4c4c4') + L('M-34 -96q12 10 26 2M-40 -80q14 10 34 4', 3)
    + F('M26 -196C54 -196 72 -176 66 -148C52 -138 30 -142 22 -158C16 -172 16 -186 26 -196Z', c('toile'), '#ffffff') + F('M60 -178C92 -180 104 -152 88 -122C84 -136 72 -142 58 -144C54 -158 54 -170 60 -178Z', '#3a2417', '#bbbbbb') + F('M58 -144C68 -138 76 -132 74 -122C64 -120 56 -130 54 -142Z', '#3a2417', '#bbbbbb')
    + oeil(K, 40, -170, 13, .5, .3, { e: 3 }) + F('M-30 -192C-34 -216 -20 -236 -2 -246C-8 -230 -4 -222 2 -214C6 -230 18 -240 34 -242C26 -228 24 -216 26 -200Z', RG, '#d0d0d0')
    + L('M10 -110q14 10 32 4M8 -86q16 10 36 2M6 -60q14 8 30 0', 3), L('M-14 -16q-10 4 -8 20M-2 -14q-6 6 -4 22M18 -14q-2 8 0 22M32 -16q8 6 6 20', 8, '#3a2417')]; }

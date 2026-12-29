// RÉDUIRE LA FOULE — huit hamsters serrés, une expression chacun. Réduite, c'est l'étiquette de son siège : d'abord la famille des x², puis celle des x. Deux hamsters restent debout : 3x + 5 et x² + x ne se réduisent pas.
// Les pièges : x + x = x² (et x × x = 2x), 3x + 5 = 8x, 5x² − 2x² = 3, 2x × 3x = 6x.
// Unicité : verifier() réduit chaque expression dessinée et exige un seul siège par hamster, un seul hamster par siège, et deux expressions déjà réduites. Les suites d'erreurs (échanges compris) ne donnent aucun mot.
import { RIEN, casesA, crayon, ecris, ex, exige, pench, poly, reduite, seul, signes, suite } from '../outils-7-07.mjs';
const HAMSTERS = [['x + x', 'U'], ['x² + x', 'A'], ['2x × 3x', 'E'], ['4x × 2', 'T'], ['5x² − 2x²', 'L'], ['3x + 5', 'C'], ['7x − 2x', 'E'], ['x × x', 'B']], SIEGES = ['x²', '3x²', '6x²', '2x', '5x', '8x'];
const assis = (g) => seul(HAMSTERS, ([e]) => ecris(e) === g, 'siège ' + g), debout = HAMSTERS.filter(([e]) => !SIEGES.includes(ecris(e)));
export default { nom: 'Réduire la foule', reponse: 'BLEUET', dur: 1, maths: ['réduire une somme ou un produit : x + x, x × x'], mecanisme: 'chaque passager trouve son siège', monde: 'une rame de métro aux heures de pointe, huit hamsters pas très réveillés', source: '4e, chapitre 7',
  police: 'dm-sans', polices: ['rubik-mono-one'], C: { encre: '#14213d', jaune: '#ffcf33', mur: '#fff3cf', bleu: '#1f4e9c', siege: '#19a7a0', siege2: '#0f7f7c', nuit: '#1a2547', roux: '#f0a55a', brun: '#c97b42', blond: '#f8dcae', rose: '#f59c9c', corr: '#d3123b' },
  NB: { jaune: '#ffffff', mur: '#ffffff', bleu: '#ffffff', siege: '#ffffff', siege2: '#dddddd', nuit: '#ffffff', roux: '#ffffff', brun: '#ffffff', blond: '#ffffff', rose: '#dddddd' },
  consigne: 'Réduis l’expression de chaque hamster : tu obtiens l’étiquette de son siège. Écris-y sa lettre. Deux hamsters restent debout : leur expression ne se réduit pas.',
  pouce: 'x + x et x × x, est-ce la même chose ? Essaie avec x = 5.',
  verifier: () => { exige(debout.length === 2 && debout.every(([e]) => reduite(e) && Object.keys(poly(e)).length === 2), 'deux hamsters debout'); return SIEGES.map(g => assis(g)[1]).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, cr = crayon(K, 4), { F, Fq, Fr, D, C } = cr;
    let s = K.fond(nb ? '#fff' : c('mur'));
    // ── La rame : les fenêtres sur le tunnel, la barre, les poignées. ──
    s += Fq(-40, 392, 1130, 330, nb ? '#ffffff' : c('siege2'), 0) + [[-60, 300], [270, 510], [810, 300]].map(([x, w], i) => Fq(x, 420, w, 270, c('nuit'), 30, '#ffffff', 5) + C(suite(4, j => K.p(`M${x + 24} ${468 + j * 56}H${x + w - 24}`, 'none', `stroke="${j % 2 ? '#ffcf33' : '#7f9ad6'}" stroke-width="${j % 2 ? 7 : 4}" stroke-linecap="round" opacity="${.3 + .1 * i}" stroke-dasharray="${60 + j * 40} ${50 + i * 30}"`)).join(''))).join('');
    s += Fq(-40, 716, 1130, 14, c('jaune'), 0) + D('M-40 404H1090', 18) + D('M-40 404H1090', 10, c('jaune'), '#ffffff');
    s += [70, 256, 524, 792, 980].map((x, i) => K.g(x, 404, D('M0 0V34', 7) + F('M0 30L-22 70H22Z', 'none', 'none', 13) + F('M0 30L-22 70H22Z', 'none', 'none', 4.5).replace(/stroke="[^"]*"/, 'stroke="#ffffff"'), 1, [9, -7, 11, -10, 6][i])).join('');
    // ── Le titre en plaque émaillée, la consigne. ──
    s += Fq(50, 44, 950, 116, c('bleu'), 10, '#ffffff', 5) + K.r(60, 54, 930, 96, 'none', 5, K.o(3, '', nb ? '#111' : '#ffffff')) + K.t(86, 104, 'Réduire la foule', 57, { F: 'rubik-mono-one', a: 'start', f: nb ? '#111' : '#ffffff', ls: -6 });
    s += Fr(936, 102, 37, c('jaune')) + K.t(936, 104, K.n, 44, { w: 900 });
    s += K.consigne(66, 172, 918, 204, { z: 42, w: 600, lh: 1.17 });
    // ── Le sol, puis la foule sur deux rangs. ──
    s += Fq(-40, 1040, 1130, 700, nb ? '#ffffff' : '#e9c15a', 0) + C(suite(8, i => K.p(`M${-40 + i * 160} 1040l-70 460`, 'none', 'stroke="#d4a53c" stroke-width="4"')).join(''));
    const P = suite(8, i => i < 4 ? [170 + i * 236, 756] : [170 + (i - 4) * 236, 1080]);
    s += HAMSTERS.map((h, i) => { const [x, y] = P[i], libre = debout.includes(h); return K.g(x, y, hamster(K, cr, i)) + Fq(x - 108, y - 122, 216, 70, '#ffffff', 8, '#ffffff', 4) + ex(K, x, y - 87, h[0], 45, { w: 700 }) + Fr(x - 92, y - 52, 13, [c('roux'), c('blond'), c('brun')][FUR[i]], '#ffffff', 3.4) + Fr(x + 92, y - 52, 13, [c('roux'), c('blond'), c('brun')][FUR[i]], '#ffffff', 3.4) + K.ro(x, y - 18, 30, nb ? '#fff' : c('jaune'), K.o(4)) + K.t(x, y - 16, h[1], 44, { w: 900 }) + K.corr(libre ? K.p(`M${x - 100} ${y - 58}L${x + 100} ${y - 116}`, 'none', K.o(6, '', K.ROUGE)) : K.t(x + 66, y - 16, ecris(h[0]).replace(/x/, '<tspan font-style="italic">x</tspan>'), 40, { w: 900, f: K.ROUGE, halo: '#ffffff', he: 9 })); }).join('');
    // ── Six sièges réguliers : un dossier et son étiquette, une assise, des accoudoirs. En noir et blanc, un dossier tout seul passait pour une pierre tombale. ──
    const X = (i) => 525 + (i - 2.5) * 153;
    s += SIEGES.map((g, i) => Fq(X(i) - 40, 1462, 14, 30, c('siege2'), 2, '#dddddd') + Fq(X(i) + 26, 1462, 14, 30, c('siege2'), 2, '#dddddd') + Fq(X(i) - 63, 1148, 126, 290, c('siege'), 22, '#ffffff', 4.4) + Fq(X(i) - 54, 1164, 108, 66, '#ffffff', 8, '#ffffff', 3.6) + ex(K, X(i), 1199, g, 48, { w: 800 }) + Fq(X(i) - 66, 1408, 132, 58, c('siege2'), 18, '#dddddd', 4.4) + D(`M${X(i) - 44} 1424H${X(i) + 44}`, 4, '#5fcfc9', '#ffffff')).join('');
    s += suite(7, i => 525 + (i - 3) * 153).map(x => Fq(x - 5, 1366, 10, 106, c('siege2'), 0, '#dddddd', 3.6) + Fq(x - 13, 1346, 26, 56, nb ? '#ffffff' : c('jaune'), 13, '#ffffff', 4)).join('');
    s += casesA(K, SIEGES.map((g, i) => [X(i) - 54, 1246]), { cote: 108, z: 84, rx: 12, e: 4.4 });
    s += signes(K, 806, 102, 34, (p) => K.p('M0 -20L9 -6L24 -4L13 8L16 22L0 15L-16 22L-13 8L-24 -4L-9 -6Z', p ? (nb ? '#111' : c('jaune')) : 'none', K.o(3, '', nb ? '#111' : '#fff')).replace('<path', '<path transform="scale(.62)"'));
    return s + K.pied({ w: 700, z: 19 }); },
  etapes: ['Une somme : on compte les x. x + x = 2x (U), 7x − 2x = 5x (E), 5x² − 2x² = 3x² (L).', 'Un produit : on multiplie les nombres, puis les lettres. x × x = x² (B), 2x × 3x = 6x² (E), 4x × 2 = 8x (T).', '3x + 5 et x² + x mélangent deux familles : ils restent debout. Sur les sièges, on lit BLEUET.'].map(pench) };
const FUR = [0, 1, 2, 0, 1, 2, 0, 1];
/** Un hamster debout, pattes levées sur son écriteau (dessiné par la page) ; ses pieds vers (0, 30), haut de 290. i : son pelage et son accessoire. */
function hamster(K, { F, Fr, Fv, D }, i) { const nb = K.nb, c = K.c, f = [c('roux'), c('blond'), c('brun')][FUR[i]], v = nb ? '#ffffff' : '#fff4df', yeux = [0, 1, 0, 0, 1, 0, 0, 0][i];
  let s = Fv(-34, 24, 26, 11, c('rose')) + Fv(34, 24, 26, 11, c('rose')) + Fr(-58, -228, 24, f) + Fr(58, -228, 24, f) + K.ro(-58, -227, 12, c('rose'), RIEN) + K.ro(58, -227, 12, c('rose'), RIEN);
  s += F('M0 -254C64 -254 90 -210 92 -168C112 -120 110 24 0 24C-110 24 -112 -120 -92 -168C-90 -210 -64 -254 0 -254Z', f);
  s += K.p('M0 -196C30 -196 78 -190 78 -158C78 -132 36 -126 0 -126C-36 -126 -78 -132 -78 -158C-78 -190 -30 -196 0 -196Z', v, RIEN) + K.p('M-60 -100C-74 -40 -60 14 0 14C60 14 74 -40 60 -100Z', v, RIEN);
  const oeil = (x) => yeux === 1 ? D(`M${x - 13} -196Q${x} -186 ${x + 13} -196`, 5) : K.ro(x, -198, 11, K.encre, RIEN) + K.ro(x + 4, -202, 3.8, '#ffffff', RIEN);
  s += oeil(-32) + oeil(32) + F('M-9 -176H9L0 -166Z', c('rose'), '#111111', 2.6) + D('M0 -166V-158M0 -158Q-12 -146 -22 -156M0 -158Q12 -146 22 -156', 3.4) + D('M-52 -164L-92 -172M-52 -156L-92 -150M52 -164L92 -172M52 -156L92 -150', 2.4) + (nb ? '' : K.ro(-62, -146, 10, '#f7b9a4', RIEN) + K.ro(62, -146, 10, '#f7b9a4', RIEN));
  const bl = nb ? '#ffffff' : c('bleu'), j = nb ? '#ffffff' : c('jaune'), t = nb ? '#ffffff' : c('siege');
  return s + [() => D('M-88 -190C-92 -290 92 -290 88 -190', 11) + Fv(-88, -186, 15, 25, t, '#dddddd') + Fv(88, -186, 15, 25, t, '#dddddd'),
    () => F('M-60 -236C-56 -290 56 -290 60 -236Z', bl) + F('M-68 -246Q0 -262 68 -246V-226Q0 -242 -68 -226Z', j) + Fr(0, -284, 14, j),
    () => K.ro(-32, -198, 23, 'none', K.o(5)) + K.ro(32, -198, 23, 'none', K.o(5)) + D('M-9 -200Q0 -206 9 -200M-55 -202L-84 -210M55 -202L84 -210', 5),
    () => F('M-56 -238C-54 -290 54 -290 56 -238Z', t) + F('M-56 -238Q0 -252 56 -238L104 -226Q84 -214 40 -224Q0 -232 -56 -228Z', t, '#dddddd'),
    () => F('M44 -256L16 -276V-238ZM44 -256L72 -276V-238Z', nb ? '#ffffff' : '#e5484d') + Fr(44, -256, 9, nb ? '#ffffff' : '#e5484d'),
    () => F('M-74 -240C-60 -262 60 -262 74 -240Z', bl) + F('M-44 -248L-38 -278H38L44 -248Z', bl) + D('M-42 -256H42', 8, j, '#999999'),
    () => F('M-60 -234C-58 -282 58 -282 60 -234Z', nb ? '#ffffff' : '#e5484d') + F('M-66 -244Q0 -260 66 -244V-224Q0 -240 -66 -224Z', nb ? '#dddddd' : '#fff4df', '#dddddd') + D('M-34 -254C-32 -262 -28 -266 -24 -269M0 -258V-271M34 -254C32 -262 28 -266 24 -269', 4, nb ? '#111111' : '#a3262c') + Fr(0, -272, 10, nb ? '#ffffff' : '#fff4df'),
    () => F('M-78 -210C-60 -226 60 -226 78 -210L74 -184C56 -176 18 -180 8 -194H-8C-18 -180 -56 -176 -74 -184Z', nb ? '#ffffff' : '#14213d', '#444444') + D('M-58 -204L-40 -188M26 -204L44 -188', 4, '#8fa6e0', '#ffffff')][i](); }

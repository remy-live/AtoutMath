// LA CARAVANE — quatre marchands, quatre problèmes : on écrit l'équation, on la résout, et l'on porte les quatre nombres, un chiffre par case, sur les dromadaires. C'est le code du coffre ; la somme de ses cinq chiffres le contrôle.
// Les pièges : retrancher au lieu de diviser (84 − 6 = 78) ; ajouter (29 + 35 = 64) ; retrancher la largeur du tapis à son aire (24 − 3 = 21), ou prendre l'aire pour le tour (9) ; retrancher au lieu d'ajouter pour la corde (4,5 − 2,5 = 2). Ou bien le nombre n'a pas le bon nombre de chiffres, ou bien la somme tombe à côté.
// Les quatre équations sont celles de cinquième : ax = c, x + b = c, x − b = c.
// Unicité : verifier() refait chaque histoire à l'endroit pour tous les nombres de 0 à 200 (les charges, les âges, l'aire du tapis, la corde), exige une seule réponse, la compare à la solution de l'équation, et contrôle la somme écrite sur le coffre.
import { RIEN, alea, ex, mh, pinceau, seule, suite } from '../outils-5-08.mjs';
const MARCHANDS = [
  { t: 'Mes 6 dromadaires portent chacun x plaques de sel. Cela fait 84 plaques en tout.', eq: '6x = 84', vrai: x => suite(6, () => x).reduce((a, v) => a + v, 0) === 84 },
  { t: 'Ma fille a x ans. J’ai 29 ans de plus qu’elle, et j’ai 35 ans.', eq: 'x + 29 = 35', vrai: x => 35 - x === 29 },
  { t: 'Mon tapis est un rectangle large de 3 m et long de x m. Son aire est de 24 m².', eq: '3x = 24', vrai: x => 3 * x === 24 },
  { t: 'Ma corde mesurait x m. J’en ai coupé 2,5 m ; il m’en reste 4,5 m.', eq: 'x − 2,5 = 4,5', vrai: x => x - 2.5 === 4.5 }], SOMME = 26;
const reponses = () => MARCHANDS.map(q => { const L = suite(201, x => x).filter(q.vrai); if (L.length !== 1 || L[0] !== seule(q.eq)) throw new Error(q.t + ' : ' + L); return L[0]; });
export default { nom: 'La caravane', reponse: '14687', dur: 3, maths: ['mettre un problème en équation et la résoudre'], mecanisme: 'quatre équations, un code', monde: 'une caravane du sel au clair de lune, des tentes indigo sur le sable', source: '5e, chapitre 8',
  police: 'rubik', polices: ['oleo-script'], C: { encre: '#1b1a3f', nuit: '#2b2d7c', indigo: '#3d45b0', sable: '#f2b661', sable2: '#dd8f43', creme: '#fff6e0', or: '#ffd25e', rouge: '#d6483b', corr: '#b3123f' },
  NB: { nuit: '#ffffff', indigo: '#d9d9d9', sable: '#ffffff', sable2: '#eeeeee', creme: '#ffffff', or: '#ffffff', rouge: '#cccccc' },
  consigne: 'Chaque marchand a son problème. Écris l’équation, puis trouve le nombre <i>x</i>. Reporte les quatre nombres sur les dromadaires, un chiffre par case : c’est le code du coffre. La somme de ses cinq chiffres te permet de vérifier.',
  pouce: 'Mets un nombre à la place de x et relis l’histoire : que calcules-tu ?',
  verifier: () => { const C = reponses().join(''); if ([...C].reduce((a, v) => a + +v, 0) !== SOMME) throw new Error('la somme du coffre est fausse'); return C; },
  feuille(K) { const { nb, c, n1 } = K, E = K.encre, P = pinceau(K, 4), T = 'oleo-script', q = alea(80), R = reponses();
    // ── La nuit, la lune énorme, les dunes.
    let s = K.fond(nb ? '#fff' : K.degrade('nuit', [[0, '#17184d'], [.2, '#35308a'], [.42, '#8a4f98'], [.62, '#f09a6a']]));
    s += P.C(suite(54, () => { const r = q(1.4, 4); return K.ro(q(-10, 1060), q(-10, 620), r, '#fff2cf', RIEN); }).join('')) + P.Fr(884, 108, 92, '#fff0c2', '#ffffff', 4) + P.C(K.ro(852, 86, 17, '#f5dd9c', RIEN) + K.ro(912, 138, 24, '#f5dd9c', RIEN) + K.ro(900, 62, 10, '#f5dd9c', RIEN)) + (nb ? K.ro(852, 86, 17, '#eee', RIEN) + K.ro(912, 140, 22, '#eee', RIEN) : '');
    s += P.A('M-40 700Q250 560 560 690T1090 600V1640H-40Z', '#c4663f', '#ffffff') + P.A('M-40 1010Q300 900 640 1010T1090 960V1640H-40Z', c('sable2'), '#ffffff');
    // ── Le titre, le numéro dans la lune, trois étoiles.
    s += K.t(70, 112, 'La caravane', 102, { F: T, w: 700, a: 'start', f: nb ? '#fff' : c('or'), halo: E, he: 13 }) + K.t(884, 112, K.n, 76, { w: 800 });
    s += K.points(636, 78, { pas: 44, signe: (x, y, p) => K.p(`M${x} ${y - 21}Q${x + 4} ${y - 4} ${x + 21} ${y}Q${x + 4} ${y + 4} ${x} ${y + 21}Q${x - 4} ${y + 4} ${x - 21} ${y}Q${x - 4} ${y - 4} ${x} ${y - 21}Z`, p ? (nb ? '#444' : c('or')) : 'none', K.o(3.4)) });
    s += P.F('M52 176H998V322H52Z', c('creme'), '#ffffff', 4) + K.consigne(68, 176, 916, 146, { z: 32, w: 500, lh: 1.1, v: 'center', ls: -.6 });
    // ── Les quatre tentes : un toit rayé, une tête, un pan clair pour l'histoire et l'équation.
    s += MARCHANDS.map((m, i) => { const x = [52, 534][i % 2], y = [336, 660][Math.floor(i / 2)], w = 464, yb = y + 84, h = 238, m2 = x + w / 2; let g = P.C(K.p(`M${x + 8} ${yb + h + 4}H${x + w + 14}V${yb + 20}`, 'none', K.o(10, 'opacity=".25"', '#1b1a3f')));
      g += P.F(`M${x - 12} ${yb + 20}Q${x + 120} ${yb - 14} ${m2} ${y - 6}Q${x + w - 120} ${yb - 14} ${x + w + 12} ${yb + 20}Z`, c('indigo'), '#dedede', 4.5) + P.C(K.dans('toit' + i, `<path d="M${x - 12} ${yb + 20}Q${x + 120} ${yb - 14} ${m2} ${y - 6}Q${x + w - 120} ${yb - 14} ${x + w + 12} ${yb + 20}Z"/>`, suite(5, k => { const a = x + 10 + k * 100; return K.p(`M${m2} ${y - 20}L${a} ${yb + 30}H${a + 42}Z`, k % 2 ? '#5a63d0' : '#2b2d7c', RIEN); }).join('')) + K.p(`M${x - 12} ${yb + 20}Q${x + 120} ${yb - 14} ${m2} ${y - 6}Q${x + w - 120} ${yb - 14} ${x + w + 12} ${yb + 20}Z`, 'none', K.o(4.5)));
      g += P.Fq(x, yb + 18, w, h - 18, c('creme'), 0, '#ffffff', 4.5) + P.F(`M${x - 12} ${yb + 20}` + suite(11, k => `q${n1((w + 24) / 22)} 17 ${n1((w + 24) / 11)} 0`).join('') + 'Z', c('or'), '#ffffff', 3.4) + K.g(m2, yb + 14, tete(K, P, i));
      g += P.Fr(x + 28, yb + 10, 27, '#ffffff', '#ffffff', 4) + K.t(x + 28, yb + 11, i + 1, 38, { w: 800 });
      g += K.txt(x + 16, yb + 36, w - 32, 104, mh2(m.t), { z: 28, w: 500, lh: 1.09, v: 'center', ls: -.5 });
      g += K.t(x + 16, yb + 168, 'équation :', 28, { w: 500, a: 'start', f: nb ? '#444' : '#6a4a86' }) + K.p(`M${x + 160} ${yb + 180}H${x + w - 20}`, 'none', K.o(3.4, 'stroke-dasharray="3 9"')) + ex(K, x + 16, yb + 210, 'x =', 32, { w: 700, a: 'start' }) + K.p(`M${x + 76} ${yb + 222}H${x + 210}`, 'none', K.o(3.4, 'stroke-dasharray="3 9"')) + K.corr(ex(K, x + 176, yb + 163, m.eq, 34, { w: 700, a: 'start', f: K.ROUGE }) + K.t(x + 112, yb + 206, R[i], 34, { w: 700, f: K.ROUGE })); return g; }).join('');
    // ── La caravane, sur la crête de la dune : un dromadaire par marchand, une case par chiffre.
    s += P.F('M-40 1242Q260 1216 560 1248T1090 1228V1640H-40Z', c('sable'), '#ffffff', 5) + P.C(K.p('M-40 1290Q300 1240 700 1300T1090 1280M-40 1420Q360 1380 760 1430T1090 1400', 'none', K.o(6, 'opacity=".6"', '#e2a04c')));
    const D = [[208, 2], [458, 1], [672, 1], [886, 1]], pos = [];
    s += K.p('M282 1148Q330 1186 392 1160M528 1154Q566 1186 606 1160M742 1154Q780 1186 820 1160', 'none', K.o(4)) + D.map(([x, n], i) => { const y = 1250 - [8, 0, 4, 10][i], larg = n * 88 + 8, xg = x - 18 - larg / 2; for (let k = 0; k < n; k++) pos.push([xg + 4 + k * 88, y - 212]); return K.g(x, y, dromadaire(K, P, i, larg)); }).join('');
    s += `<g class="cases">${pos.map(([x, y], i) => K.r(x + 1, y, 84, 84, '#ffffff', 8, K.o(4.5)) + K.corr(K.t(x + 43, y + 44, K.P.reponse[i], 62, { w: 700, f: K.ROUGE }))).join('')}</g>`;
    s += D.map(([x, n], i) => { const y = 1250 - [8, 0, 4, 10][i]; return P.Fr(x - 18 - (n * 88 + 8) / 2 + 2, y - 214, 22, c('or'), '#ffffff', 3.8) + K.t(x - 18 - (n * 88 + 8) / 2 + 2, y - 213, i + 1, 30, { w: 800 }); }).join('');
    // ── Le brouillon, tracé sur le sable ; le coffre et sa somme.
    s += P.F('M58 1282Q380 1268 694 1280Q704 1380 692 1478Q380 1488 60 1478Q50 1380 58 1282Z', nb ? '#ffffff' : '#fff3d3', '#ffffff', 3.6) + K.t(82, 1306, 'brouillon', 28, { a: 'start', w: 500, i: true, f: nb ? '#555' : '#8a5a2c' }) + K.g(850, 1478, coffre(K, P));
    return s + K.pied({ z: 20, w: 500 }); },
  etapes: ['1 : 6x = 84, x = 84 : 6 = 14. 2 : x + 29 = 35, x = 35 − 29 = 6.', '3 : l’aire du tapis est 3 × x, donc 3x = 24 et x = 24 : 3 = 8. 4 : x − 2,5 = 4,5 ; on rend à la corde ce qu’on lui a coupé, x = 4,5 + 2,5 = 7.', 'Le code : 14, 6, 8, 7, soit 14687. On contrôle : 1 + 4 + 6 + 8 + 7 = 26.'] };

/** Dans l'histoire, seule la lettre x (toute seule) est l'inconnue. */
const mh2 = (t) => t.replace(/(^|\s)x(?=\s)/g, '$1<i><b>x</b></i>');
/** Un dromadaire en marche vers la droite, son tapis de selle, sa charge de largeur l. (0, 0) : le sol, sous son ventre. */
function dromadaire(K, P, i, l) { const f = '#e0a15a', g2 = '#c58440', nb = K.nb, r = ['#d6483b', '#3d45b0', '#2c9a92', '#8a4f98'][i], T = (d, z) => P.T(d, z, f, '#ffffff', 4);
  return T('M-46 -70L-60 -34L-52 0', 15) + T('M34 -66L44 -34L34 0', 15) + T('M-34 -66L-28 -34L-38 0', 17) + T('M46 -66L62 -36L60 0', 17) + P.D('M-60 2h14M28 2h14M-46 2h14M52 2h14', 7, '#8a5a2c')
  + P.D('M-70 -96Q-88 -84 -80 -60', 6, K.encre) + T('M54 -92C92 -66 92 -120 96 -146', 22) + P.F('M-72 -92C-74 -122 -44 -134 -18 -134C30 -134 66 -120 68 -92C68 -60 40 -54 0 -54C-44 -54 -70 -62 -72 -92Z', f, '#ffffff', 4.5)
  + P.C(K.p('M50 -96C90 -70 90 -120 95 -146', 'none', K.o(20, '', f))) + (nb ? K.p('M52 -96C90 -72 90 -120 95 -146', 'none', K.o(20, '', '#fff')) : '')
  + P.F('M84 -168C92 -180 118 -178 130 -164C138 -154 134 -144 120 -144C106 -142 88 -138 82 -148Z', f, '#ffffff', 4) + P.F('M88 -170L84 -184L98 -174Z', f, '#ffffff', 3.4) + P.D('M106 -162Q111 -157 116 -162', 3.4) + P.D('M118 -150H130', 3) + K.ro(129, -158, 2, K.encre, RIEN) + P.D('M96 -174L102 -146', 5, r, '#888')
  + P.F(`M${-18 - l / 2 + 8} -126H${-18 + l / 2 - 8}L${-18 + l / 2 - 14} -78H${-18 - l / 2 + 14}Z`, r, '#e2e2e2', 4) + K.p(suite(Math.floor((l - 28) / 12), k => `M${-18 - l / 2 + 20 + k * 12} -78v9`).join(''), 'none', K.o(3.4)) + P.D(`M${-18 - l / 2 + 16} -100H${-18 + l / 2 - 16}`, 6, '#ffd25e', '#999999') + (l > 120 ? P.D('M-106 -70L-86 -52M66 -70L52 -56', 0, r) : '') + P.Fq(-18 - l / 2 - 2, -132, l + 4, 13, '#c58440', 5, '#ffffff', 4); }
/** Les quatre marchands : trois chèches et un foulard ; (0, 0) : le bas du visage, au bord du toit. */
function tete(K, P, i) { const peau = ['#9c6238', '#b97c4b', '#7f4b2a', '#c98d5c'][i], v = ['#2b2d7c', '#d6483b', '#fff6e0', '#2c9a92'][i], nb = K.nb; const visage = P.F('M-26 -44H26V-20C26 4 -26 4 -26 -20Z', peau, '#ffffff', 3.6) + P.oeil(-11, -30, 7.5, i % 2 ? .6 : -.6, .7) + P.oeil(11, -30, 7.5, i % 2 ? .6 : -.6, .7);
  return [() => visage + P.F('M-30 -24Q0 -10 30 -24V-2Q0 14 -30 -2Z', v, '#d9d9d9', 3.6) + P.F('M-36 -38C-42 -80 42 -80 36 -38Q0 -52 -36 -38Z', v, '#d9d9d9', 3.6) + P.D('M-32 -50Q0 -64 32 -46M-26 -64Q4 -70 28 -56', 3, '#6a72d8', '#777') + P.F('M34 -44C52 -40 50 -14 44 0L32 -8Z', v, '#d9d9d9', 3.4),
    () => P.F('M-38 0C-46 -80 46 -80 38 0Z', v, '#cfcfcf', 3.6) + P.F('M-24 -44Q0 -58 24 -44V-20C24 2 -24 2 -24 -20Z', peau, '#ffffff', 3.4) + P.oeil(-10, -30, 7.5, .6, .7) + P.oeil(10, -30, 7.5, .6, .7) + P.D('M-9 -12Q0 -5 9 -12', 3.4) + P.Fr(0, -52, 5, '#ffd25e', '#ffffff', 3) + P.Fr(-29, -14, 5, '#ffd25e', '#ffffff', 3) + P.Fr(29, -14, 5, '#ffd25e', '#ffffff', 3),
    () => visage + P.F('M-27 -22C-30 14 30 14 27 -22Q14 -14 0 -16Q-14 -14 -27 -22Z', '#f4efe2', '#ffffff', 3.6) + P.D('M-8 -8Q0 -4 8 -8', 3.2) + P.F('M-38 -38C-46 -84 46 -84 38 -38Q0 -54 -38 -38Z', v, '#ffffff', 3.6) + P.D('M-34 -48Q0 -66 34 -46M-28 -62Q2 -72 30 -56M-10 -72L18 -50', 3, '#c9b98e', '#999'),
    () => visage + P.D('M-14 -12Q0 -18 14 -12', 6) + P.D('M-6 -4H6', 3.2) + P.F('M-37 -38C-44 -82 44 -82 37 -38Q0 -52 -37 -38Z', v, '#dddddd', 3.6) + P.D('M-33 -48Q0 -64 33 -46M-20 -68Q6 -70 28 -54', 3, '#8fe0d6', '#777') + P.F('M-34 -42C-54 -34 -48 -10 -46 2L-32 -8Z', v, '#dddddd', 3.4)][i](); }
/** Le coffre du sel : ferrures, serrure ; la somme des chiffres sur le couvercle. (0, 0) : le milieu du bas. */
function coffre(K, P) { const nb = K.nb; return P.F('M-128 -120C-128 -226 128 -226 128 -120Z', '#a85a2e', '#ffffff', 5) + P.F('M-128 -120H128V0H-128Z', '#8a4522', '#ffffff', 5) + [-96, 96].map(x => P.F(`M${x - 13} -186V0H${x + 13}V-186Z`.replace(/-186/g, x < 0 ? '-184' : '-184'), '#ffd25e', '#dddddd', 3.8)).join('') + P.Fq(-128, -130, 256, 18, '#ffd25e', 0, '#dddddd', 3.8)
  + K.r(-80, -108, 160, 102, '#ffffff', 8, K.o(4)) + K.t(0, -90, 'somme des', 28, { w: 500, ls: -.6 }) + K.t(0, -64, '5 chiffres :', 28, { w: 500, ls: -.6 }) + K.t(0, -31, 26, 38, { w: 800 }) + P.Fr(0, -150, 21, '#ffd25e', '#ffffff', 4) + K.p('M0 -156V-143', 'none', K.o(7)) + K.ro(0, -156, 5, K.encre, RIEN); }

// LE DISQUAIRE — six disques tracés à la même échelle ; on donne tantôt le rayon, tantôt le diamètre, et pour le dernier le côté de sa pochette carrée, qu'il remplit juste. Aire = rayon × rayon × π, qu'on laisse en « nombre × π ».
// Les pièges sont tous dans le bac : le diamètre pris pour le rayon (64π, 100π, 144π), le périmètre à la place de l'aire (6π, 14π, 16π, 10π, 12π).
// Unicité : verifier() relit chaque rayon sur le disque TRACÉ (même échelle pour les six), calcule l'aire avec le seul nombre écrit, et exige une seule fiche dans le bac.
import { PI, RIEN, cote, crayon, droit, enPi, etoile } from '../outils-5-13.mjs';
const U = 21.4;
// sur : ce que dit la mesure écrite (rayon, diamètre, côté de la pochette) ; d : le nombre écrit ; (x, y) : le centre ; a : l'angle du trait ; f : la couleur du rond de papier.
const DISQUES = [{ sur: 'rayon', d: 3, x: 144, y: 476, a: 0, f: '#f0457a' }, { sur: 'diametre', d: 8, x: 322, y: 572, a: 0, f: '#2ab5a8' }, { sur: 'rayon', d: 8, x: 806, y: 494, a: -28, f: '#ff8a3d' }, { sur: 'diametre', d: 10, x: 186, y: 858, a: 0, f: '#ff8a3d' }, { sur: 'rayon', d: 7, x: 502, y: 866, a: 24, f: '#7a5bd0' }, { sur: 'pochette', d: 12, x: 826, y: 876, a: 0, f: '#f0457a' }];
const BAC = [[6, 'S'], [9, 'V'], [10, 'R'], [12, 'N'], [14, 'I'], [16, 'O'], [25, 'U'], [36, 'E'], [49, 'M'], [64, 'L'], [100, 'T'], [144, 'A']];
const rayon = (q) => q.sur === 'rayon' ? q.d : q.d / 2, fiche = (q) => { const L = BAC.filter(b => b[0] === rayon(q) ** 2); if (L.length !== 1) throw new Error(L.length + ' fiches'); return L[0]; };
export default { nom: 'Le disquaire', reponse: 'VOLUME', dur: 2, maths: ['aire du disque', 'rayon et diamètre'], mecanisme: 'le bac des aires en π', monde: 'un magasin de disques jaune soleil, un caméléon au casque, un bac plein de vinyles', source: '5e, chapitre 13',
  police: 'sora', polices: ['monoton'], C: { encre: '#1c1524', jaune: '#ffc928', creme: '#fff6dc', noir: '#1c1524', corr: '#d0004f' }, NB: { jaune: '#ffffff', creme: '#ffffff', noir: '#ffffff' },
  consigne: 'Calcule l’aire de chaque disque, en cm². <span style="white-space:nowrap">Trouve-la</span> dans le bac, et écris sa lettre. (9' + PI + ' veut dire 9 × ' + PI + '.)',
  pouce: 'On te donne le rayon, ou le double ? Regarde si le trait part du centre.',
  verifier: () => DISQUES.map(q => fiche(q)[1]).join(''),
  marque: (K, i) => K.ro(0, 0, 25, K.nb ? '#fff' : '#1c1524', K.o(3.4)) + K.t(0, 1, i + 1, 36, { w: 800, f: K.nb ? '#111' : '#ffc928' }),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, n1 = K.n1, P = crayon(K, 3.8), blanc = nb ? '#111' : '#ffffff', nuit = nb ? '#ffffff' : '#1c1524';
    // Le mur jaune, ses grands arcs, comme un son qui se propage.
    let s = K.fond(c('jaune')) + (nb ? '' : K.suite(9, i => K.ro(806, 494, 250 + i * 96, 'none', K.o(34, `opacity="${n1(.34 - i * .03)}"`, '#ffdf6b'))).join(''));
    // Le titre, en sillons.
    s += K.t(64, 110, 'Le', 86, { F: 'monoton', a: 'start' }) + K.t(196, 110, 'disquaire', 86, { F: 'monoton', a: 'start' });
    s += K.g(906, 86, K.p(etoile(0, 0, 74, 58, 16), nb ? '#fff' : '#f0457a', K.o(4.4)) + K.t(0, 1, K.n, 50, { w: 800, f: blanc }));
    s += K.suite(3, i => { const x = 744 + i * 44, p = i < K.dur; return K.ro(x, 186, 17, p ? '#1c1524' : nb ? '#fff' : '#fff6dc', K.o(3)) + K.ro(x, 186, 6, p ? (nb ? '#fff' : '#f0457a') : 'none', K.o(p ? 0 : 2.4)); }).join('');
    s += K.consigne(66, 168, 630, 214, { z: 44, w: 700, lh: 1.2, ls: -1 });
    // Les six disques.
    DISQUES.forEach((q, i) => { const r = rayon(q) * U, bon = fiche(q); let g = '';
      if (q.sur === 'pochette') { g += (nb ? '' : K.r(-r + 9, -r + 12, 2 * r, 2 * r, E, 3, `${RIEN} opacity=".28"`)) + K.r(-r, -r, 2 * r, 2 * r, nb ? '#fff' : '#2ab5a8', 0, K.o(5)) + (nb ? '' : K.p(`M${-r} ${-r}H${r}L${-r} ${r}Z`, '#8fe0d2', RIEN)) + K.r(-r, -r, 2 * r, 2 * r, 'none', 0, K.o(5)); }
      else g += nb ? '' : K.ro(8, 11, r, E, `${RIEN} opacity=".28"`);
      g += K.ro(0, 0, r, nuit, K.o(q.sur === 'pochette' ? 3.4 : 4.6)) + K.suite(Math.floor((r * .58) / 10), k => K.ro(0, 0, r - 9 - k * 10, 'none', K.o(1.7, '', nb ? '#c4c4c4' : k % 4 === 3 ? '#5a4f6b' : '#3b3148'))).join('');
      if (!nb) g += [-62, 118].map(a => K.g(0, 0, K.p(`M0 0L${n1(-r * .17)} ${n1(-r * .97)}A${n1(r)} ${n1(r)} 0 0 1 ${n1(r * .17)} ${n1(-r * .97)}Z`, '#ffffff', `${RIEN} opacity=".13"`), 1, a)).join('');
      const rp = Math.max(r * .36, 21); g += K.ro(0, 0, rp, nb ? '#eeeeee' : q.f, K.o(3)) + K.ro(0, 0, rp * .76, 'none', K.o(1.8, nb ? '' : 'opacity=".55"', nb ? '#999' : '#fff6dc')) + K.ro(0, 0, 6.5, nb ? '#111' : '#fff6dc', K.o(2.6));
      // Le trait qui mesure : du centre au bord, ou d'un bord à l'autre.
      const trait = (x0, x1) => { const d = `M${n1(x0)} 0H${n1(x1)}M${n1(x1 - 14)} -10L${n1(x1)} 0L${n1(x1 - 14)} 10${x0 ? `M${n1(x0 + 14)} -10L${n1(x0)} 0L${n1(x0 + 14)} 10` : ''}`; return K.p(d, 'none', K.o(11, '', nuit)) + K.p(d, 'none', K.o(4.6, '', blanc)); }, dit = (x, y, z = 40) => K.t(x, y, q.d + ' cm', z, { w: 800, f: blanc, halo: nuit, he: 13 });
      if (q.sur === 'rayon') g += K.g(0, 0, trait(0, r - 4) + (r < 80 ? '' : dit(r * .62, -32)), 1, q.a) + (r < 80 ? K.t(r + 20, -34, q.d + ' cm', 40, { w: 800, a: 'start' }) + [[9, nuit], [4, blanc]].map(([e, f]) => K.p(`M${n1(r + 14)} -31Q${n1(r * .8)} -34 ${n1(r * .56)} -3`, 'none', K.o(e, '', f))).join('') + K.ro(r * .56, -1, 5.5, blanc, RIEN) : '');
      if (q.sur === 'diametre') g += trait(-r + 4, r - 4) + dit(0, -36);
      if (q.sur === 'pochette') g += cote(K, [-r, -r], [r, -r], '12 cm', { d: -34, z: 40, w: 800, e: 4, halo: c('jaune'), he: 20 }) + droit(K, [-r, r], [-r, -r], [r, -r], 20, 4);
      // Son numéro, sur une pastille ; la fiche trouvée, à la solution.
      const [nx, ny] = q.sur === 'pochette' ? [-r - 2, -r + 4] : [-r * [.74, .92, .93, .74, .74][i], -r * [.74, .84, .43, .74, .74][i]]; g += K.ro(nx, ny, 28, nb ? '#fff' : '#ffc928', K.o(4)) + K.t(nx, ny + 1, i + 1, 38, { w: 800 }) + K.corr(enPi(K, i === 0 ? 40 : 0, r * (i === 0 ? 1.5 : .6), bon[0], 48, { w: 800, f: K.ROUGE, halo: '#ffffff', he: 16 }));
      s += K.g(q.x, q.y, g); });
    s += K.g(516, 720, camel(K, P), 1.04, 0, -1.04);
    // Le bac : douze fiches en deux rangs, qui dépassent des pochettes.
    s += P.A('M40 1236H1010V1290H40Z', '#b35a2a', '#ffffff') + (nb ? '' : K.p('M-40 1290H1090V1640H-40Z', '#fff6dc', RIEN)) + K.p('M-40 1290H1090', 'none', K.o(5));
    const PLAT = ['#f0457a', '#2ab5a8', '#7a5bd0', '#ff8a3d', '#fff6dc', '#3a7bd5'];
    BAC.forEach(([v, l], i) => { const f = Math.floor(i / 6), x = 70 + (i % 6) * 153, y = 1032 + f * 122, w = 145, bon = DISQUES.some(q => fiche(q)[1] === l); s += K.p(`M${x} ${y + 122}V${y + 14}Q${x} ${y} ${x + 14} ${y}H${x + w - 14}Q${x + w} ${y} ${x + w} ${y + 14}V${y + 122}Z`, nb ? '#fff' : f ? '#fff6dc' : '#ffeaa8', K.o(4)) + (nb ? '' : K.p(`M${x + 4} ${y + 120}V${y + 14}Q${x + 4} ${y + 4} ${x + 14} ${y + 4}H${x + 16}V${y + 120}Z`, PLAT[(i + f * 2) % 6], RIEN)) + enPi(K, x + w / 2 + 5, y + 34, v, 43, { w: 800 }) + K.ro(x + w / 2, y + 84, 26, nb ? '#fff' : '#1c1524', K.o(3)) + K.t(x + w / 2, y + 85, l, 42, { w: 800, f: nb ? '#111' : '#ffffff' }) + K.corr(bon ? K.ro(x + w / 2, y + 84, 33, 'none', K.o(7, '', K.ROUGE)) : ''); });
    s += P.F('M46 1268H1004V1300H46Z', '#8f4320', '#dddddd', 4.4) + (nb ? '' : K.p('M60 1280H990', 'none', K.o(3, 'opacity=".45"', '#ffc928')));
    return s + K.cases(1372, { cote: 104, jeu: 48, z: 76, marque: 34, dessin: (x, y, w) => (nb ? '' : K.r(x + 6, y + 8, w, w, '#2ab5a8', 6, RIEN)) + K.r(x, y, w, w, '#ffffff', 6, K.o(5)) }) + K.pied({ z: 19, w: 600 }); },
  etapes: [`Aire du disque : rayon × rayon × ${PI}. On commence donc par chercher le rayon.`, `1 : 3 × 3 = 9, soit 9${PI}. 2 : diamètre 8, rayon 4, 16${PI}. 3 : 64${PI}. 4 : diamètre 10, rayon 5, 25${PI}. 5 : 49${PI}. 6 : la pochette mesure 12, donc le rayon 6, 36${PI}.`, `64${PI} pour le disque 2 ? C’est qu’on a pris le diamètre pour le rayon. Et quand l’aire ne suffit plus, on monte le VOLUME.`] };
/** Un caméléon au casque, les pieds en (0, 0) : sa queue s'enroule comme un sillon. */
function camel(K, P) { const nb = K.nb, E = K.encre, v = '#2ab5a8', V = '#dddddd'; return P.T('M-48 -34C-92 -22 -122 -46 -118 -80C-114 -112 -70 -114 -66 -84C-64 -64 -90 -58 -94 -78', 13, v, '#ffffff', 3.4) + P.T('M-30 -26L-46 -12L-32 0M18 -26L30 -12L18 0', 11, '#1f8f86', V, 3) + P.F('M-62 -36C-56 -88 0 -112 48 -92C66 -82 62 -40 40 -26C10 -12 -44 -10 -62 -36Z', v, '#ffffff', 3.8) + P.D('M-40 -34Q-34 -66 -14 -84M-12 -28Q-6 -62 14 -88M16 -28Q22 -56 36 -78', 6, '#8fe0d2', '#bbbbbb') + P.F('M34 -90C36 -122 66 -146 74 -150C92 -134 116 -110 114 -92C110 -76 90 -70 74 -70C52 -68 34 -74 34 -90Z', v, '#ffffff', 3.8) + P.D('M112 -88Q94 -82 78 -86', 3.4, E) + P.Fr(82, -108, 17, '#8fe0d2') + K.ro(87, -109, 6, E, RIEN) + P.T('M50 -96Q42 -140 78 -152', 6, '#f0457a', V, 3) + P.Fv(52, -92, 12, 17, '#f0457a', V) + K.g(-84, -150, K.ro(0, 16, 8, E, RIEN) + K.p('M7 16V-16Q20 -12 20 2', 'none', K.o(5)), 1, 8, -1); }

// LES AXES CACHÉS — six étiquettes de zinc plantées dans six seaux ; on compte les axes de symétrie de chaque motif, et le tableau change ce nombre en lettre.
// Les pièges : le N (aucun axe, et beaucoup lui en trouvent deux), le rectangle (deux axes : ses diagonales n'en sont pas), et ses quatre clous n'en font pas quatre.
// Unicité : verifier() prend les points dessinés de chaque motif, essaie toutes les droites passant par son milieu de demi-degré en demi-degré, et compte celles qui le replient exactement sur lui-même.
import { RIEN, axes, boucle, coeur, crayon, n1, signes, trace } from '../outils-6-17.mjs';
const RAD = Math.PI / 180, po = (a, r) => [r * Math.sin(a * RAD), -r * Math.cos(a * RAD)];
/** Une corolle à n pétales : [écart d'angle, rayon] de la pointe jusqu'au creux, d'un côté ; l'autre côté s'en déduit. */
const corolle = (n, Q, a0 = 0) => Array.from({ length: n }, (_, k) => { const a = a0 + 360 / n * k, bord = Q.slice(1, -1); return [...bord.toReversed().map(([d, r]) => po(a - d, r)), po(a, Q[0][1]), ...bord.map(([d, r]) => po(a + d, r)), po(a + 180 / n, Q.at(-1)[1])]; }).flat();
const miroir = (Q) => [...Q, ...Q.filter(p => p[0] !== 0).toReversed().map(([x, y]) => [-x, y])];
const MOTIFS = [
  { d: corolle(5, [[0, 92], [17, 88], [27, 68], [0, 34]]), rond: true, f: 'rose', coeur: true },
  { d: [[-68, 86], [-68, -86], [-32, -86], [32, 24], [32, -86], [68, -86], [68, 86], [32, 86], [-32, -24], [-32, 86]], f: 'vert' },
  { d: miroir([[0, 92], [38, 84], [64, 48], [68, 0], [62, -46], [66, -88], [36, -64], [0, -92]]).slice(0, 14), rond: true, f: 'jaune' },
  { d: [[-96, -58], [96, -58], [96, 58], [-96, 58]], f: 'zinc', clous: [[-78, -40], [78, -40], [78, 40], [-78, 40]] },
  { d: corolle(3, [[0, 94], [20, 88], [34, 58], [0, 22]]), rond: true, f: 'mauve', coeur: true },
  { d: corolle(6, [[0, 94], [10, 74], [17, 52], [0, 30]]), rond: true, f: 'orange', coeur: true }];
const TABLE = [...'RELOAFN'];
/** Tous les points dessinés d'un motif, clous compris. Aucun petit trait en plus : leur nombre donnait la réponse sans chercher un seul axe. */
const points = (M) => [...M.d, ...(M.clous || []).map(p => [...p, 'c'])];
export default { nom: 'Les axes cachés', reponse: 'FRELON', dur: 1, maths: ['compter les axes de symétrie d’une figure'], mecanisme: 'le nombre d’axes donne la lettre', monde: 'un marché aux fleurs tenu par une limace gourmande, étiquettes et seaux de zinc', source: '6e, chapitre 17',
  police: 'baloo-2', polices: ['lily-script-one'], C: { encre: '#22313a', fond: '#eaf4ec', rose: '#ee6a92', vert: '#4d9b68', jaune: '#f9cd4f', zinc: '#a9bac6', mauve: '#a78bd0', orange: '#f4915a', corr: '#7a1fa2' }, NB: { fond: '#ffffff', rose: '#ffffff', vert: '#ffffff', jaune: '#ffffff', zinc: '#ffffff', mauve: '#ffffff', orange: '#ffffff' },
  consigne: 'Combien d’axes de symétrie a chaque motif ? Cherche sa lettre dans le tableau et écris-la.', pouce: 'Un axe, c’est un pli : une moitié recouvre-t-elle exactement l’autre ?',
  verifier: () => MOTIFS.map(M => { const n = axes(points(M)).length; if (!TABLE[n]) throw new Error(n + ' axes : pas de lettre'); return TABLE[n]; }).join(''),
  marque: (K, i) => K.ro(0, 0, 25, '#ffffff', K.o(3.6)) + K.t(0, 2, i + 1, 40, { w: 700 }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, P = crayon(K, 4), T = 'lily-script-one', q = K.alea(162);
    let s = K.fond(c('fond'));
    // Le fond : des planches pâles, puis l'auvent rayé et ses festons.
    if (!nb) s += K.suite(9, i => K.li(-30, 446 + i * 80, 1080, 446 + i * 80, 2.4, `opacity=".12"`)).join('');
    s += K.suite(15, i => K.p(`M${-30 + i * 75} -30h75V70a37.5 32 0 0 1 -75 0Z`, i % 2 ? '#ffffff' : c('rose'), K.o(4))).join('') + K.r(-40, -40, 1130, 50, nb ? '#fff' : '#c9446d', 0, K.o(4));
    // La vendeuse, et l'exemple sur son ardoise.
    s += limace(K, P);
    s += K.t(66, 170, 'Les axes cachés', 88, { F: T, a: 'start', f: nb ? '#fff' : '#c9446d', halo: nb ? '#111' : '#ffffff', he: nb ? 8 : 11 });
    s += K.consigne(66, 208, 582, 228, { z: 42, w: 600, lh: 1.16, v: 'center' });
    // Les six seaux, leurs bouquets, leurs étiquettes.
    MOTIFS.forEach((M, i) => { const x = 215 + (i % 3) * 310, y = 572 + (i > 2 ? 352 : 0);
      s += bouquet(K, P, x, y, i, q);
      s += K.p(`M${x - 24} ${y + 90}h48v70h-48Z`, nb ? '#fff' : '#c8d4dc', K.o(4));
      s += P.F(`M${x - 112} ${y + 130}H${x + 112}L${x + 90} ${y + 216}H${x - 90}Z`, '#a9bac6') + P.O(`M${x + 60} ${y + 134}H${x + 108}L${x + 88} ${y + 212}H${x + 52}Z`, '#8a9ead') + P.O(`M${x - 92} ${y + 138}h16l10 74h-10Z`, '#d9e3ea') + P.F(`M${x - 118} ${y + 120}h236v16h-236Z`, '#c8d4dc') + K.p(`M${x - 97} ${y + 190}H${x + 97}`, 'none', K.o(3));
      s += K.ro(x, y + 172, 27, '#ffffff', K.o(4)) + K.t(x, y + 174, i + 1, 42, { w: 700 });
      s += K.r(x - 128, y - 118, 256, 236, nb ? '#fff' : '#d5dfe6', 26, K.o(5)) + K.r(x - 118, y - 108, 236, 216, '#ffffff', 18, K.o(2.4)) + (nb ? '' : K.p(`M${x - 124} ${y + 60}V${y - 92}Q${x - 124} ${y - 114} ${x - 102} ${y - 114}H${x + 50}`, 'none', `stroke="#f4f8fa" stroke-width="6" stroke-linecap="round"`));
      s += K.g(x, y, motif(K, M));
      if (K.sol) s += lesAxes(K, M, x, y); });
    // Le comptoir, le tableau.
    s += K.r(-40, 1142, 1130, 500, nb ? '#fff' : '#cfe6d2', 0, K.o(4));
    s += K.r(62, 1160, 926, 152, '#ffffff', 16, K.o(5)) + (nb ? '' : K.p('M62 1234V1176Q62 1160 78 1160H972Q988 1160 988 1176V1234Z', '#f9cd4f', K.o(5))) + K.li(62, 1234, 988, 1234, 4) + K.li(240, 1160, 240, 1312, 4);
    s += K.t(151, 1198, 'axes', 42, { w: 700 }) + K.t(151, 1275, 'lettre', 42, { w: 700 }) + TABLE.map((l, i) => { const x = 240 + (i + .5) * 748 / 7; return (i ? K.li(240 + i * 748 / 7, 1160, 240 + i * 748 / 7, 1312, 3) : '') + K.t(x, 1199, i, 46, { w: 700 }) + K.t(x, 1276, l, 50, { w: 700 }); }).join('');
    s += K.t(112, 1440, K.n, 46, { F: T }) + signes(K, 904, 1438, 37, p => K.p('M0 18C-4 6 -4 0 0 -4C4 0 4 6 0 18M0 -3C-13 0 -15 -12 -12 -20L-5 -13L0 -22L5 -13L12 -20C15 -12 13 0 0 -3Z', p ? nb ? '#111' : c('rose') : '#ffffff', K.o(3)));
    return s + K.cases(1382, { cote: 100, jeu: 22, z: 74, marque: 22, dessin: (x, y, k) => K.r(x, y, k, k, '#ffffff', 14, K.o(5)) }) + K.pied({ z: 20, w: 600 }); },
  etapes: ['On cherche les plis où les deux moitiés se recouvrent. La fleur à cinq pétales a 5 axes, le N aucun, la tulipe 1. Le rectangle en a 2, car ses diagonales ne marchent pas. La fleur à trois pétales en a 3, la dernière 6.', 'Le N se retrouve pareil quand on le tourne, pas quand on le plie. Le tableau donne F, R, E, L, O, N.', 'Un FRELON dormait dans le bouquet. La limace, elle, déjeunait.'] };
/** Un motif d'étiquette, dessiné par ses points. */
function motif(K, M) { const nb = K.nb; let s = K.p(M.rond ? boucle(M.d) : trace(M.d), nb ? '#fff' : K.c(M.f), K.o(5)); s += (M.clous || []).map(p => K.ro(...p, 6, K.encre, RIEN)).join(''); if (M.coeur) s += K.ro(0, 0, 21, nb ? '#fff' : '#fff3c4', K.o(5)); return s; }
/** La solution : chaque axe trouvé, en pointillés, et leur nombre. */
function lesAxes(K, M, x, y) { const A = axes(points(M)), R = 106; return A.map(a => { const u = [Math.cos(a * RAD) * R, Math.sin(a * RAD) * R]; return `<path d="M${n1(x - u[0])} ${n1(y - u[1])}L${n1(x + u[0])} ${n1(y + u[1])}" stroke="${K.ROUGE}" stroke-width="5" stroke-dasharray="12 8"/>`; }).join('') + K.ro(x + 104, y + 94, 27, '#ffffff', K.o(5, '', K.ROUGE)) + K.t(x + 104, y + 96, A.length, 42, { w: 700, f: K.ROUGE }); }
/** Des feuilles et des fleurs qui débordent de chaque côté de l'étiquette : du décor, jamais un motif à compter. */
function bouquet(K, P, x, y, i, q) { const F = ['#ee6a92', '#f9cd4f', '#a78bd0', '#f4915a', '#ffffff'], f = F[(i * 2 + 1) % 5], g = F[(i * 3 + 2) % 5]; let s = '';
  for (const d of [-1, 1]) for (const [dx, dy, a] of [[118, 96, 40], [126, 20, 62], [116, -66, 56]]) s += K.g(x + d * dx, y + dy, P.F('M0 20C-14 4 -13 -26 0 -48C13 -26 14 4 0 20Z', '#6db381', '#fff', 3.4) + K.p('M0 16V-30', 'none', K.o(2.4)), 1, d * a);
  for (const [dx, dy, r] of [[-134, -58, 17], [136, -22, 19], [-138, 58, 15], [134, 74, 14]]) s += K.suite(4, k => P.Fr(x + dx + Math.cos(k * 1.571 + .6) * r * .62, y + dy + Math.sin(k * 1.571 + .6) * r * .62, r * .62, (dx + dy) % 4 ? f : g, '#fff', 3.2)).join('') + K.ro(x + dx, y + dy, r * .3, K.nb ? '#fff' : '#fff3c4', K.o(2.4)); return s; }
/** La limace fleuriste : canotier, yeux au bout de leurs tiges, la joue pleine et une tulipe entamée ; à côté, son ardoise et l'exemple. */
function limace(K, P) { const nb = K.nb, E = K.encre;
  let s = P.F('M648 446C652 392 690 372 704 330C712 300 708 262 728 236C748 210 792 210 808 238C826 270 820 318 826 352C832 392 860 420 876 446Z', '#e2a35c') + P.O('M676 446C684 402 716 386 728 342C736 306 730 268 742 246C716 262 716 306 708 336C694 380 660 396 652 446Z', '#f1c487') + K.p('M786 410Q800 418 806 440M752 400Q770 408 776 440', 'none', K.o(3, '', nb ? '#999' : '#b97a35'));
  s += P.F('M720 330C738 352 798 352 822 326C826 368 838 398 852 446H694C716 406 722 372 720 330Z', '#ffffff') + K.p('M720 330C738 352 798 352 822 326', 'none', K.o(5));
  s += K.p('M742 226C736 200 730 188 722 172M792 226C796 200 802 188 810 172', 'none', K.o(17)) + K.p('M742 226C736 200 730 188 722 172M792 226C796 200 802 188 810 172', 'none', K.o(10, '', nb ? '#fff' : '#e2a35c')) + P.oeil(720, 166, 17, .2, .9) + P.oeil(812, 166, 17, -.4, .9);
  s += P.Fv(807, 288, 17, 15, '#f1b070', '#fff', 3.4) + K.p('M744 282Q764 304 792 292', 'none', K.o(4.6)) + (nb ? '' : K.ro(742, 270, 9, '#f08a7a', `${RIEN} opacity=".6"`));
  // Sur son tablier, la tulipe qu'elle vient d'entamer.
  s += K.p('M762 440C760 420 764 410 768 398', 'none', K.o(5, '', nb ? E : '#4d9b68')) + P.F('M768 400C748 396 746 374 752 362L762 372C764 366 768 366 770 372L774 368C772 376 778 380 784 378C788 390 782 400 768 400Z', '#ee6a92', '#fff', 3.4);
  // L'ardoise de l'exemple : un cœur, son axe.
  s += P.F('M868 214H988V424H868Z', '#8a5a34', '#ddd', 4) + K.r(878, 224, 100, 190, nb ? '#fff' : '#2f4a45', 4, K.o(3)) + K.g(928, 292, K.p(coeur, nb ? '#fff' : '#f9cd4f', K.o(4, '', nb ? E : '#fff')), .92) + K.p('M928 236V346', 'none', `stroke="${nb ? E : '#ffffff'}" stroke-width="4" stroke-dasharray="9 7"`) + K.t(928, 384, '1 axe', 38, { w: 700, f: nb ? E : '#ffffff' });
  return s; }

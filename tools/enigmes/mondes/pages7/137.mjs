// QUI A MANGÉ L'ÉQUERRE ? — six traits partent de A. Sur chacun, une seule lettre est le sommet d'un angle droit vers A et B : celle qui est sur le cercle de diamètre [AB]. Un seul coup de compas les donne toutes.
// Les fausses lettres sont sur le même trait, avant ou après le cercle, à plus de 38 points de lui (3,5 mm sur la carte) : un cercle tracé avec soin tranche. Le bon rang change d'un trait à l'autre.
// Unicité : verifier() mesure chaque angle sur le dessin et exige un seul angle droit par trait. Les 1 728 suites de lettres ont été passées au dictionnaire : aucun autre mot.
import { RIEN, angle, chemin, code, crayon, croix, dist, droit, exige, mesure, mil, ombre, pastille, seul, signes, suite, titre } from '../outils-7-14.mjs';
const A = [136, 826], B = [736, 826], O = mil(A, B), R = dist(A, B) / 2;
// a : la direction du trait, en degrés, au-dessus de (AB) ; L : ses lettres, du plus près de A au plus loin ; D : leurs distances à A (la bonne est calculée : AB × cos a) ; fin : où est le numéro.
const TR = [
  { a: 50, L: 'JLK', D: [300, 0, 470], fin: 530 }, { a: 32, L: 'QGHI', D: [280, 355, 432, 0], fin: 582 }, { a: 9, L: 'MNES', D: [445, 518, 0, 655], fin: 706 },
  { a: -18, L: 'IRF', D: [494, 0, 646], fin: 708 }, { a: -37, L: 'KGRH', D: [330, 405, 0, 553], fin: 615 }, { a: -54, L: 'VEU', D: [268, 0, 428], fin: 481 }];
const vers = (a, d) => [A[0] + d * Math.cos(a * Math.PI / 180), A[1] - d * Math.sin(a * Math.PI / 180)], pt = (t, i) => vers(t.a, t.D[i] || dist(A, B) * Math.cos(t.a * Math.PI / 180));
const bonne = (t, n) => { const i = seul([...t.L].map((_, k) => k), k => droit(A, pt(t, k), B), 'trait ' + (n + 1)); exige(Math.abs(dist(O, pt(t, i)) - R) < .01, 'sur le cercle'); t.D.forEach((_, k) => exige(k === i || Math.abs(dist(O, pt(t, k)) - R) > 38 && Math.abs(mesure(A, pt(t, k), B) - 90) > 6, `trait ${n + 1} : ${t.L[k]} trop près du cercle`)); return i; };
export default { nom: 'Qui a mangé l’équerre ?', reponse: 'LIERRE', dur: 2, maths: ['construire des angles droits avec un cercle, sans équerre'], mecanisme: 'un seul coup de compas, six angles droits', monde: 'la table d’un café de peintres, une nappe en papier et une girafe qui a mangé le matériel', source: '4e, chapitre 14',
  police: 'dm-sans', polices: ['lobster'], C: { encre: '#1e2b2a', vert: '#1f7a5f', vert2: '#2a8f70', papier: '#fffdf5', creme: '#fff3d6', or: '#ffcb57', gir: '#f7c65b', tache: '#b8672a', rouge: '#e2473b', equerre: '#8fdcd3', cafe: '#6b3d24', corr: '#d3123f' }, NB: { vert: '#ffffff', vert2: '#ffffff', papier: '#ffffff', creme: '#ffffff', or: '#ffffff', gir: '#ffffff', tache: '#bbbbbb', rouge: '#cccccc', equerre: '#dddddd', cafe: '#777777' },
  consigne: 'Sans équerre : sur chaque trait, une seule lettre est le sommet d’un angle droit avec A et B. Place le milieu de [AB] : un coup de compas suffit. Écris les six lettres.', pouce: 'Où sont les sommets des angles droits dont les côtés passent par A et par B ?',
  verifier: () => TR.map((t, n) => t.L[bonne(t, n)]).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, LO = 'lobster', cr = crayon(K, 4.6), { F, Fr, Fv, Fq, D, C, oeil } = cr, CL = nb ? '#111' : '#ffffff';
    let s = K.fond(c('vert')) + C(suite(11, i => K.r(-30 + i * 110, 380, 55, 1300, c('vert2'), 0, RIEN)).join(''));
    s += suite(12, i => F(`M${-30 + i * 94} -30h94v66a47 30 0 0 1 -94 0Z`, i % 2 ? c('rouge') : c('creme'), i % 2 ? '#dddddd' : '#ffffff', 4)).join('');
    s += titre(K, 69, 122, 'Qui a mangé l’équerre ?', 80, { F: LO, a: 'start', f: c('or'), bord: E, be: 12, ombre: E, dx: 4, dy: 6 });
    s += Fr(934, 122, 46, c('or'), '#ffffff', 5) + K.t(934, 124, K.n, 44, { w: 800 });
    s += K.consigne(66, 180, 918, 200, { z: 42, w: 500, lh: 1.15, f: CL });
    // ── La nappe en papier, la tasse, et tout ce qui se trace. ──
    s += ombre(K, 'M52 392H862V1252H52Z', 9, 13, .3) + F('M52 392H862V1252H52Z', c('papier'), '#ffffff', 5) + C(D('M66 392V1252M848 392V1252M52 406H862', 3, '#f0dcae'));
    s += tasse(136, 1168) + signes(K, 716, 1206, 46, (p) => F('M-6 26C-16 6 -14 -4 0 -28C14 -4 16 6 6 26Z', p ? c('rouge') : '#ffffff', p ? '#111' : '#ffffff', 4));
    s += TR.map(t => K.p(chemin([A, vers(t.a, t.fin)], ''), 'none', K.o(4.6, '', nb ? '#777777' : '#7fa79b'))).join('') + K.p(chemin([A, B], ''), 'none', K.o(6.5));
    s += TR.map((t, n) => { const p = pt(t, bonne(t, n)); return K.corr(K.p(chemin([p, B], ''), 'none', K.o(3.4, 'stroke-dasharray="10 9"', nb ? '#777' : K.ROUGE)) + code(K, A, p, B, 42, { e: 4, f: nb ? '#555' : K.ROUGE })); }).join('');
    s += K.corr(`<circle cx="${O[0]}" cy="${O[1]}" r="${R}" fill="none" stroke="${nb ? '#555' : K.ROUGE}" stroke-width="6"/>` + D(`M${O[0]} ${O[1] - 13}V${O[1] + 13}`, 6, K.ROUGE));
    s += [[A, 'A', -34, -30], [B, 'B', 34, 34]].map(([p, l, x, y]) => Fr(...p, 9, E, '#111', 2) + K.t(p[0] + x, p[1] + y, l, 46, { w: 700, i: true })).join('');
    s += TR.map((t, n) => [...t.L].map((l, i) => pastille(K, ...pt(t, i), l, 25, { f: c('papier'), z: 38, w: 700, e: 3.8, dy: 1.5 }) + (i === bonne(t, n) ? K.entoure(...pt(t, i), 32, 6) : '')).join('') + pastille(K, ...vers(t.a, t.fin), n + 1, 24, { f: c('or'), z: 38, w: 800, dy: 1.5 }).replace('<circle', '<circle')).join('');
    s += girafe();
    s += K.p('M-40 1268H1090V1640H-40Z', nb ? '#ffffff' : '#17604a', K.o(5));
    s += K.cases(1312, { cote: 116, jeu: 38, rx: 10, z: 86, dessin: (x, y, q, i) => K.r(x, y, q, q, '#fff', 10, K.o(5)) + pastille(K, x - 2, y + 4, i + 1, 24, { f: c('or'), z: 36, w: 800, dy: 1.5 }) });
    return s + K.pied({ w: 600, z: 20, f: CL });
    function tasse(x, y) { return K.g(x, y, Fr(0, 0, 66, '#ffffff', '#ffffff', 5) + Fr(0, 0, 54, c('creme'), '#ffffff', 3) + F('M34 -30Q70 -52 66 -14Q62 6 36 6Z', '#ffffff', '#ffffff', 4.6) + Fr(0, -4, 40, '#ffffff', '#ffffff', 5) + Fr(0, -4, 31, c('cafe'), '#777777', 4) + D('M-14 -12q8 -10 18 -2q8 8 -4 12', 4, c('creme'), '#ffffff')); }
    /** La girafe : le cou qui longe la nappe, la tête de profil, l'équerre dans la bouche, déjà bien entamée. */
    function girafe() { const G = c('gir'), T = c('tache'); let g = '';
      const cou = 'M944 1262C940 1080 926 860 916 700C910 640 876 596 832 562L930 520C960 640 1000 860 1046 1040C1066 1120 1086 1200 1096 1262Z';
      g += F(cou, G, '#ffffff', 5) + K.dans('cou', `<path d="${cou}"/>`, [[880, 620, 34], [940, 690, 30], [876, 740, 32], [946, 800, 38], [890, 868, 34], [968, 920, 36], [908, 990, 38], [990, 1040, 40], [920, 1110, 40], [1004, 1160, 38], [930, 1224, 38]].map(([x, y, r], i) => (x += 50, '') + K.p(`M${x - r} ${y - r * .3}L${x - r * .2} ${y - r}L${x + r * .9} ${y - r * .5}L${x + r} ${y + r * .4}L${x + r * .1} ${y + r}L${x - r * .8} ${y + r * .6}Z`, T, K.o(4, '', T))).join('')) + K.p(cou, 'none', K.o(5)) + F('M924 500C956 632 996 856 1042 1040L1076 1040C1032 850 992 640 950 494Z', T, '#bbbbbb', 4.6);
      // L'équerre, avec ses coups de dents.
      g += K.g(676, 578, K.g(-664, -584, F('M664 584L664 706L786 706A17 17 0 0 0 770 684A17 17 0 0 0 752 664A17 17 0 0 0 736 644A17 17 0 0 0 716 626A17 17 0 0 0 698 604A17 17 0 0 0 678 588Z', c('equerre'), '#dddddd', 4.6) + F('M684 646V686H724Z', c('papier'), '#ffffff', 4) + D('M664 604h9M664 622h9M664 640h9M664 658h9M664 676h9', 3)), .74, -8);
      g += F('M906 424L960 384Q978 430 932 456Z', G, '#ffffff', 5) + [[862, 418, 852, 366], [892, 414, 900, 360]].map(([x, y, u, v]) => D(`M${x} ${y}L${u} ${v}`, 20) + D(`M${x} ${y}L${u} ${v}`, 11, G, '#ffffff') + Fr(u, v, 13, T, '#bbbbbb')).join('');
      g += F('M940 540C964 480 940 420 880 414C836 410 812 440 786 474L708 520C672 536 658 566 676 586C696 606 742 600 790 598C840 600 900 610 940 540Z', G, '#ffffff', 5) + C(K.p('M708 520C672 536 658 566 676 586C696 606 742 600 762 598C752 570 738 540 708 520Z', '#fff0c4', RIEN)) + D('M692 556Q698 546 706 552', 5) + D('M680 588Q730 584 770 568Q780 562 778 552', 4.6);
      g += K.p('M898 470l26 -14l14 26l-20 18l-22 -10ZM880 540l26 -8l10 22l-24 14Z', T, K.o(4, '', T)) + oeil(838, 474, 18, -.7, .8) + D('M816 450Q836 436 860 450', 5) + D('M852 456l12 -8M856 466l14 -2', 4);
      g += F('M820 432C800 392 850 372 886 382C924 392 934 424 912 436C880 424 850 424 820 432Z', c('rouge'), '#cccccc', 5) + D('M868 380L872 364', 8); return g; } },
  etapes: ['Si l’angle est droit, le sommet est sur le cercle de diamètre [AB]. On mesure [AB], on place son milieu, on y pique le compas et on ouvre jusqu’à A : un seul cercle suffit.', 'Il coupe le trait 1 en L, le 2 en I, le 3 en E, le 4 en R, le 5 en R et le 6 en E. Avant le cercle, l’angle est obtus ; après, il est aigu. Le mot est LIERRE.'] };

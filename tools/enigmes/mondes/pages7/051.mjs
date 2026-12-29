// LE CÔTÉ DU CARRÉ — six panneaux carrés de carrelage, leur aire en m². Le côté est la racine carrée de l'aire ; on le lit sur le mètre ruban, qui est la langue du crocodile.
// Les pièges : prendre la moitié de l'aire, ou son quart comme pour un périmètre (36 donnerait 9, 64 donnerait 16) : ces longueurs sont sur le mètre aussi, avec d'autres lettres.
// Unicité : verifier() prend la racine exacte de chaque aire ÉCRITE et exige une seule graduation. Toutes les suites faites avec ces erreurs, ou avec la graduation d'à côté, ont été passées au dictionnaire : aucun autre mot.
import { RIEN, crayon, exige, pastille, racineDe, signes, suite, titre, tour } from '../outils-7-06.mjs';
const AIRES = [64, 25, 121, 36, 144, 81];
const METRE = { 1: 'E', 2: 'L', 3: 'T', 4: 'U', 5: 'V', 6: 'R', 7: 'S', 8: 'A', 9: 'N', 10: 'D', 11: 'I', 12: 'O', 13: 'C', 14: 'M', 15: 'P', 16: 'B' };
const cote = (a) => { const c = racineDe(a); exige(METRE[c], `le côté de ${a} m² n'est pas sur le mètre`); return c; };
export default { nom: 'Le côté du carré', reponse: 'AVIRON', dur: 1, maths: ['la racine carrée d’une aire est le côté du carré ; carrés parfaits jusqu’à 144'], mecanisme: 'de l’aire d’un carré à une graduation', monde: 'un salon de carreleurs, un crocodile dont la langue est un mètre ruban', source: '4e, chapitre 6',
  police: 'overpass', polices: ['lilita-one'], C: { encre: '#17263d', fond: '#a9ddcf', fond2: '#c3eadf', sol: '#17486b', creme: '#fff5e0', corail: '#ef6a4c', moutarde: '#f6b93b', marine: '#1f5c86', croco: '#5aa843', croco2: '#3f8a38', ventre: '#d9e8a0', corr: '#c4134a' },
  NB: { fond: '#ffffff', fond2: '#ffffff', sol: '#ffffff', creme: '#ffffff', corail: '#cccccc', moutarde: '#ffffff', marine: '#8f8f8f', croco: '#ffffff', croco2: '#dddddd', ventre: '#ffffff' },
  consigne: 'Chaque panneau est un carré : son aire est écrite dessus. Calcule son côté, trouve cette longueur sur le mètre du crocodile et écris sa lettre.',
  pouce: 'Quel nombre, multiplié par lui-même, donne 64 ?',
  verifier: () => AIRES.map(a => METRE[cote(a)]).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, T = 'lilita-one', { F, Fr, Fv, Fq, C, D, T: Tb, oeil } = crayon(K, 4.6), CL = nb ? '#111' : c('creme');
    let s = K.fond(c('fond'));
    // ── Le mur du salon : de grandes arches pâles, le sol bleu. ──
    s += C(suite(4, i => K.p(`M${-60 + i * 330} 1330V${560}a140 140 0 0 1 280 0V1330Z`, c('fond2'), RIEN)).join('')) + K.p('M-30 1326H1090V1620H-30Z', c('sol'), K.o(5)) + C(suite(9, i => K.p(`M${-160 + i * 170} 1620L${40 + i * 124} 1328`, 'none', K.o(3, 'opacity=".35"', '#8fc3df'))).join('') + K.p('M-30 1400H1090M-30 1500H1090', 'none', K.o(3, 'opacity=".35"', '#8fc3df')));
    // ── Le crocodile, debout, et sa langue graduée. ──
    s += croco();
    s += titre(K, 66, 100, 'Le côté du carré', 92, { F: T, a: 'start', f: c('corail'), bord: '#fff5e0', be: 15, ombre: E, dx: 5, dy: 7 });
    s += signes(K, 88, 178, 48, (p) => K.p('M0 -18L18 0L0 18L-18 0Z', p ? (nb ? '#111' : c('corail')) : 'none', K.o(4)));
    s += K.consigne(66, 206, 590, 256, { z: 42, w: 600, lh: 1.19, v: 'center' });
    s += K.t(66, 1288, 'Les panneaux ne sont pas à l’échelle.', 36, { w: 600, a: 'start', i: true });
    // ── Les six panneaux. ──
    AIRES.forEach((a, i) => { const x = 200 + (i % 2) * 310, y = 596 + Math.floor(i / 2) * 256; s += C(K.r(x - 106, y - 100, 226, 226, E, 6, `${RIEN} opacity=".22"`)) + K.g(x, y, K.dans('pan' + i, '<path d="M-113 -113H113V113H-113Z"/>', motif(i)) + K.p('M-113 -113H113V113H-113Z', 'none', K.o(6)));
      s += Fq(x - 95, y - 40, 190, 80, c('creme'), 12, '#ffffff', 4.6) + K.t(x, y + 4, a + ' m²', 50, { w: 800 }) + pastille(K, x - 106, y - 100, i + 1, 27, { f: c('moutarde'), z: 40, w: 800, dy: 3 });
      s += K.corr(K.t(x, y + 80, 'côté ' + cote(a) + ' m', 38, { w: 800, f: K.ROUGE, halo: '#ffffff', he: 12 })); });
    s += K.cases(1366, { cote: 104, jeu: 48, x: 532, z: 78, rx: 6, marque: 0, dessin: (x, y, q, i) => K.r(x, y, q, q, '#fff', 6, K.o(5)) + pastille(K, x - 4, y - 2, i + 1, 24, { f: c('moutarde'), z: 36, w: 800, dy: 3 }) });
    return s + K.pied({ z: 20, w: 600, f: CL });
    /** Le mètre ruban : le zéro au crochet, en bas ; 1 à 16 en montant jusqu'à la gueule. */
    function ruban() { const x = 862, y0 = 1284, pas = 52.4, l = 66, haut = 332; let g = C(K.p(`M${x - l + 12} ${haut + 110}H${x + l + 12}V${y0 + 8}H${x - l + 12}Z`, E, `${RIEN} opacity=".22"`)) + F(`M${x - l} ${haut}H${x + l}V${y0}H${x - l}Z`, c('moutarde'), '#ffffff', 5);
      g += F(`M${x - l - 9} ${y0 - 7}H${x + l + 9}V${y0 + 12}H${x - l - 9}Z`, '#c9d3da', '#cccccc', 4.6) + K.ro(x - 34, y0 + 2, 3.5, E, RIEN) + K.ro(x + 34, y0 + 2, 3.5, E, RIEN);
      for (let v = 1; v <= 16; v++) { const y = y0 - v * pas; g += K.p(`M${x - l} ${y}h22M${x + l} ${y}h-14` + (v < 16 ? `M${x - l} ${y - pas / 2}h11` : ''), 'none', K.o(4)) + K.t(x - 16, y + 3, v, 40, { w: 800 }) + K.t(x + 33, y + 3, METRE[v], 44, { F: T, f: nb ? '#111' : '#8c1d3c' }); if (AIRES.some(a => cote(a) === v)) g += K.corr(K.ro(x + 33, y, 25, 'none', K.o(6, '', K.ROUGE))); }
      return g + K.t(x, 398, 'mètres', 36, { w: 700 }) + C(K.p(`M${x - l + 3} ${haut}H${x + l - 3}V${haut + 46}H${x - l + 3}Z`, K.degrade('ombreLangue', [[0, '#8c4a12', .75], [1, '#8c4a12', 0]]), RIEN)); }
    /** Le crocodile de face : centre du museau en (862, 250), les pieds sur le sol. */
    function croco() { const V = c('croco'), V2 = c('croco2'), W = c('ventre'), M = nb ? '#ffffff' : c('marine'); let g = '';
      // La queue, les jambes, les pieds.
      g += F('M960 1180C1010 1200 1040 1250 1090 1230V1326H930Z', V2, '#dddddd') + [-1, 1].map(q => F(`M${862 + q * 24} 1130H${862 + q * 128}V1290H${862 + q * 40}Z`, M) + F(`M${862 + q * 34} 1284H${862 + q * 122}Q${862 + q * 160} 1290 ${862 + q * 158} 1326H${862 + q * 28}Q${862 + q * 26} 1298 ${862 + q * 34} 1284Z`, V, '#ffffff') + D(`M${862 + q * 96} 1326v-14M${862 + q * 124} 1326v-14`, 4.4)).join('');
      // Les bras, puis le tronc et la salopette.
      g += [-1, 1].map(q => { const X = (v) => 862 + q * v; return Tb(`M${X(96)} 482C${X(152)} 520 ${X(186)} 620 ${X(172)} 710C${X(166)} 752 ${X(150)} 784 ${X(126)} 806`, 44, V, '#ffffff', 4.6); }).join('');
      g += F('M760 400C716 520 712 700 722 860C726 1010 728 1090 734 1150H990C996 1090 998 1010 1002 860C1012 700 1008 520 964 400Z', V) + F('M776 470C762 560 762 660 764 760H960C962 660 962 560 948 470Z', W) + suite(4, i => D(`M768 ${540 + i * 56}H956`, 3.6, '#a9bd62', '#bbbbbb')).join('');
      g += F('M756 700H968L1003 860C1000 1010 998 1090 992 1160H732C726 1090 724 1010 721 860Z', M) + F('M756 700L738 470L768 456L790 700ZM968 700L986 470L956 456L934 700Z', M) + [-1, 1].map(q => Fr(862 + q * 90, 716, 11, c('moutarde'), '#ffffff', 4)).join('') + D('M740 960Q776 976 790 940M984 960Q948 976 934 940', 4.4);
      // Les mains sur les hanches.
      g += [-1, 1].map(q => { const X = (v) => 862 + q * v; return F(`M${X(146)} 786C${X(112)} 776 ${X(90)} 798 ${X(86)} 822C${X(100)} 838 ${X(136)} 842 ${X(156)} 818Z`, V, '#ffffff') + D(`M${X(90)} 812l${q * 22} 4M${X(94)} 828l${q * 22} -3`, 3.6); }).join('');
      // La mâchoire du bas, la gueule, le museau.
      g += F('M724 318C716 390 770 440 862 440S1008 390 1000 318Z', V2, '#dddddd') + F('M744 318C742 372 786 412 862 412S982 372 980 318Z', nb ? '#777777' : '#8c1d3c', '#777777') + [[-96, 372], [-60, 398], [60, 398], [96, 372]].map(([x, y]) => F(`M${862 + x - 13} ${y + 7}l13 -30l13 30Z`, '#ffffff', '#ffffff', 3.6)).join('');
      g += ruban();
      g += F('M768 150C740 196 700 250 700 296C700 334 738 340 760 334C800 326 924 326 964 334C986 340 1024 334 1024 296C1024 250 984 196 956 150Z', V) + suite(7, i => F(`M${734 + i * 37} ${334 - (i > 0 && i < 6 ? 6 : 0)}l17 0l-8.5 27Z`, '#ffffff', '#ffffff', 3.6)).join('');
      g += [-1, 1].map(q => Fv(862 + q * 52, 258, 26, 20, V2, '#dddddd') + K.ov(862 + q * 52, 261, 10, 7, E, RIEN)).join('') + D('M790 300q10 8 20 0M914 300q10 8 20 0M842 196q20 10 40 0M836 214q26 12 52 0', 4, '#2f6b2b', '#999999');
      // Les yeux, qui louchent sur la langue ; le chapeau de papier porte le numéro.
      g += [-1, 1].map(q => F(`M${862 + q * 24} 176C${862 + q * 20} 104 ${862 + q * 116} 96 ${862 + q * 118} 176Q${862 + q * 70} 196 ${862 + q * 24} 176Z`, V) + oeil(862 + q * 68, 150, 31, -q * .8, .9)).join('');
      g += F('M764 100L862 32L960 100Z', c('creme')) + F('M742 124Q862 96 982 124L968 62Q862 38 756 62Z', c('creme')) + K.t(862, 80, K.n, 52, { F: T });
      return g; }
    /** Six carreaux de ciment, chacun d'une seule grande figure : aucun quadrillage à compter. */
    function motif(i) { const M = c('marine'), R = c('corail'), J = c('moutarde'), B = c('creme'), V = nb ? '#ffffff' : '#79c4b4', q = K.o(3.6), coins = (f) => [[-113, -113], [113, -113], [113, 113], [-113, 113]].map(([x, y]) => f(x, y)).join(''), carre = (f) => K.p('M-113 -113H113V113H-113Z', f, RIEN);
      if (i === 0) return carre(B) + coins((x, y) => K.ro(x, y, 104, M, q) + K.ro(x, y, 76, B, q) + K.ro(x, y, 48, R, q)) + K.p('M0 -40L40 0L0 40L-40 0Z', J, q);
      if (i === 1) return carre(M) + K.p('M' + suite(16, k => { const r = k % 2 ? 62 : 108, t = k * Math.PI / 8; return `${(r * Math.cos(t)).toFixed(1)} ${(r * Math.sin(t)).toFixed(1)}`; }).join('L') + 'Z', J, q) + coins((x, y) => K.ro(x, y, 34, R, q));
      if (i === 2) return carre(R) + [0, 90, 180, 270].map(a => K.g(0, 0, K.p('M0 0C-14 -66 -60 -110 -113 -113C-110 -60 -66 -14 0 0Z', B, q) + K.p('M-22 -22C-34 -58 -62 -84 -92 -92C-84 -62 -58 -34 -22 -22Z', V, q), 1, a)).join('');
      if (i === 3) return carre(V) + K.p('M0 -113L113 0L0 113L-113 0Z', B, q) + K.p('M0 -84L84 0L0 84L-84 0Z', M, q) + coins((x, y) => K.ro(x * .74, y * .74, 13, R, q));
      if (i === 4) return carre(J) + tour(0, 0, 82, 12).map(([x, y], k) => K.g(x, y, K.ov(0, 0, 16, 30, k % 2 ? B : R, q), 1, k * 30)).join('') + K.ro(0, 0, 52, M, q) + coins((x, y) => K.p(`M${x} ${y}h${-Math.sign(x) * 46}L${x} ${y - Math.sign(y) * 46}Z`, M, q));
      return carre(B) + [[0, -113], [113, 0], [0, 113], [-113, 0]].map(([x, y]) => K.ro(x, y, 82, V, q) + K.ro(x, y, 54, B, q) + K.ro(x, y, 28, R, q)).join('') + coins((x, y) => K.ro(x, y, 24, M, q)); } },
  etapes: ['Le côté d’un carré est la racine carrée de son aire : on cherche le nombre positif dont le carré donne l’aire. 1 : 8 × 8 = 64, côté 8 m (A). 2 : 5 × 5 = 25, côté 5 m (V). 3 : 11 × 11 = 121, côté 11 m (I). 4 : 6 × 6 = 36, côté 6 m (R). 5 : 12 × 12 = 144, côté 12 m (O). 6 : 9 × 9 = 81, côté 9 m (N).', 'Prendre le quart de l’aire donnerait une autre lettre, 16 (B) au panneau 1 et 9 (N) au panneau 4. Le mot est AVIRON.'] };

// UNE ÎLE PLEINE À CRAQUER — 1 000 lapins, +10 % par an ; 2 000 carottes, −10 % par an. On remplit le tableau année après année ; chaque nombre trouvé est un terrier, qui porte une lettre.
// Le piège du chapitre : ajouter chaque année les 100 lapins de la première (1 200, 1 300), ou retirer les 200 premières carottes (1 600, 1 400). Ces nombres ont leur terrier, et leur lettre.
// Unicité : verifier() applique les évolutions ÉCRITES en fractions exactes et exige un seul terrier par case. Toutes les suites faites avec ces erreurs, au dictionnaire : VIADUC est le seul mot.
import { RIEN, apres, crayon, dit, nb, pastille, seul, signes, suite, taux, titre } from '../outils-7-11.mjs';
const nombre = (v) => nb(v).replace('\u202f', '\u00a0');
const LIGNES = [['lapins', 1000, '+10 %'], ['carottes', 2000, '−10 %']];
const TERRIERS = [[1100, 'V'], [1200, 'N'], [1210, 'I'], [1300, 'R'], [1310, 'S'], [1331, 'A'], [1400, 'E'], [1440, 'L'], [1458, 'C'], [1600, 'M'], [1620, 'U'], [1800, 'D']];
const VALEURS = LIGNES.map(([, d, e]) => [1, 2, 3].map(n => apres(d, ...Array(n).fill(e)))), terrier = (v) => seul(TERRIERS, ([t]) => t === v, 'terrier de ' + v);
export default { nom: 'Une île pleine à craquer', reponse: 'VIADUC', dur: 2, maths: ['appliquer plusieurs années de suite la même évolution en pourcentage'], mecanisme: 'un tableau de population et des terriers', monde: 'une île en coupe, ses terriers, et des lapins de plus en plus serrés sur la plage', source: '4e, chapitre 11',
  police: 'fredoka', polices: ['pacifico'], C: { encre: '#3a1d3f', ciel: '#ffb59e', ciel2: '#ffd8b5', soleil: '#fff0c9', mer: '#0f8b98', mer2: '#0a6f7d', terre: '#9c4f3c', terre2: '#823d30', herbe: '#7bbf4e', trou: '#fff3d9', prune: '#6b2a63', or: '#ffcb45', corr: '#d1005b' },
  NB: { ciel: '#ffffff', ciel2: '#ffffff', soleil: '#ffffff', mer: '#ffffff', mer2: '#ffffff', terre: '#e6e6e6', terre2: '#d6d6d6', herbe: '#ffffff', trou: '#ffffff', prune: '#ffffff', or: '#ffffff' },
  consigne: 'Chaque année : +10 % de lapins, −10 % de carottes. Remplis le tableau, cherche tes nombres dans les terriers, puis écris leurs lettres.',
  pouce: 'La deuxième année, prend-on 10 % du départ, ou des lapins de l’année 1 ?',
  verifier: () => VALEURS.flat().map(v => terrier(v)[1]).join(''),
  feuille(K) { const NB = K.nb, c = K.c, E = K.encre, { F, Fr, Fv, Fq, C, D, T: Tb, oeil } = crayon(K, 4.6), CL = NB ? '#111' : '#fff8ec';
    let s = K.fond(NB ? '#fff' : K.degrade('ciel', [[0, c('ciel')], [.5, c('ciel2')]])) + C(K.ro(800, 560, 330, c('soleil'), `${RIEN} opacity=".8"`) + K.ro(800, 560, 240, '#fff7e0', `${RIEN} opacity=".8"`));
    s += titre(K, 70, 104, 'Une île pleine à craquer', 70, { F: 'pacifico', a: 'start', f: c('prune'), bord: '#fff8ec', be: 16 }) + Fr(930, 98, 50, c('or')) + K.t(930, 101, K.n, 46, { w: 700 });
    s += K.consigne(66, 166, 918, 196, { z: 42, w: 500, lh: 1.14, v: 'center' });
    // ── La mer, et l'île en coupe. ──
    s += K.p('M-40 822q35 -20 70 0t70 0t70 0t70 0t70 0t70 0t70 0t70 0t70 0t70 0t70 0t70 0t70 0t70 0t70 0t70 0V1620H-40Z', c('mer'), K.o(4.6)) + C(suite(5, i => K.p(`M${[10, 960, 20, 965, 5][i]} ${900 + i * 95}q14 -10 28 0t28 0`, 'none', K.o(4, 'opacity=".6"', '#8fe0df'))).join(''));
    const bas = 18, ile = 'M56 800C40 870 56 950 50 1040C44 1150 54 1270 38 1352H1012C996 1270 1006 1150 1000 1040C994 950 1010 870 994 800Z';
    let t = F(ile, c('terre')) + C(K.dans('ile', `<path d="${ile}"/>`, suite(26, i => K.ov(70 + (i * 173) % 920, 850 + (i * 97) % 480, 16 + i % 3 * 5, 9 + i % 2 * 4, c('terre2'), RIEN)).join('')));
    t += foule();
    t += F('M30 812C40 776 110 780 200 782Q525 764 850 782C940 780 1010 776 1020 812Q1000 840 965 820Q950 836 930 818Q905 842 870 820Q840 844 800 820Q760 846 720 822Q680 846 640 822Q600 846 560 822Q520 846 480 822Q440 846 400 822Q360 846 320 822Q280 846 240 822Q205 842 170 820Q130 844 110 820Q92 840 78 820Q50 838 30 812Z', c('herbe'));
    // ── Les douze terriers. ──
    const P = TERRIERS.map((_, i) => [186 + (i % 4) * 226, 918 + Math.floor(i / 4) * 152]), galerie = (e, f, a, b) => P.slice(4).map(([x, y]) => K.p(`M${x} ${y - a}V${y - b}`, 'none', K.o(e, '', f).replace('stroke-linecap="round"', ''))).join('');
    t += galerie(35, E, 110, 40) + P.map(([x, y]) => Fv(x, y, 105, 58, c('trou'))).join('') + galerie(26, c('trou'), 101, 50);
    TERRIERS.forEach(([v, l], i) => { const [x, y] = P[i], k = VALEURS.flat().indexOf(v); t += K.t(x - 35, y + 3, nombre(v), 44, { w: 600 }) + pastille(K, x + 64, y, l, 31, { z: 46, w: 600, dy: 2 });
      if (k >= 0) t += K.corr(K.ro(x + 64, y, 32, 'none', K.o(8, '', K.ROUGE)) + K.ro(x - 84, y - 40, 23, '#ffffff', K.o(5, '', K.ROUGE)) + K.t(x - 84, y - 38, k + 1, 36, { w: 700, f: K.ROUGE })); });
    s += K.g(0, bas, t);
    // ── Le tableau, sur sa planche. ──
    let u = C(K.r(74, 330, 918, 262, '#a4553f', 14, `${RIEN} opacity=".35"`)) + Fq(66, 322, 918, 262, '#ffffff', 14) + F('M66 378V336Q66 322 80 322H970Q984 322 984 336V378Z', c('prune')) + ['départ', '1 an', '2 ans', '3 ans'].map((t, i) => K.t([406, 566, 726, 893][i], 352, t, 38, { w: 600, f: CL })).join('');
    LIGNES.forEach(([q, d, e], r) => { const y = 378 + r * 103; u += (r ? D(`M66 ${y}H984`, 4) : '') + (r ? carotte(122, y + 52) : lapin(118, y + 98, 0, .6)) + K.t(328, y + 54, dit(taux(e)), 46, { w: 700, a: 'end' }) + K.t(410, y + 54, nombre(d), 44, { w: 600 }); });
    u += D('M346 380V582M484 380V582M646 380V582M808 380V582', 4);
    VALEURS.flat().forEach((v, i) => { const x = 565 + (i % 3) * 164, y = 378 + Math.floor(i / 3) * 103, X = [484, 646, 808][i % 3]; u += K.p(`M${X} ${y}h42v34q0 10 -10 10h-32Z`, c('or'), K.o(3.4)) + K.t(X + 21, y + 24, i + 1, 36, { w: 600 }) + K.corr(K.t(x + 8, y + 62, nombre(v), 46, { w: 700, f: K.ROUGE })); });
    s += K.g(0, 44, u);
    // ── Le fond de l'eau et les cases. ──
    s += K.p('M-40 1352H1090V1620H-40Z', c('mer2'), K.o(4.6)) + C(K.p('M-40 1376q35 -14 70 0t70 0t70 0t70 0t70 0t70 0t70 0t70 0t70 0t70 0t70 0t70 0t70 0t70 0t70 0t70 0', 'none', K.o(4, 'opacity=".6"', '#5fc9cb')));
    s += K.cases(1384, { cote: 102, jeu: 34, x: 470, z: 78, rx: 14, marque: 0, dessin: (x, y, q, i) => K.r(x, y, q, q, '#fff', 14, K.o(5)) + pastille(K, x + 2, y + 2, i + 1, 25, { f: c('or'), z: 38, w: 600, dy: 2 }) });
    s += signes(K, 902, 1434, 38, (p) => K.p('M0 18C-16 6 -16 -8 -9 -10C-5 -11 -2 -8 0 -5C2 -8 5 -11 9 -10C16 -8 16 6 0 18ZM-5 -12Q-14 -30 -9 -32Q-3 -30 -1 -12ZM5 -12Q14 -30 9 -32Q3 -30 1 -12Z', p ? (NB ? '#444' : c('or')) : (NB ? '#fff' : c('mer2')), K.o(3, '', CL)));
    return s + K.pied({ z: 21, w: 500, f: CL });
    function carotte(x, y) { return F(`M${x + 10} ${y - 26}Q${x + 4} ${y - 44} ${x + 18} ${y - 46}Q${x + 20} ${y - 34} ${x + 20} ${y - 30}Q${x + 34} ${y - 44} ${x + 42} ${y - 32}Q${x + 34} ${y - 20} ${x + 26} ${y - 16}Z`, c('herbe'), '#cccccc', 4) + F(`M${x + 6} ${y - 30}C${x + 24} ${y - 34} ${x + 34} ${y - 18} ${x + 28} ${y - 6}L${x - 30} ${y + 40}Q${x - 40} ${y + 42} ${x - 36} ${y + 32}Z`, '#ff8a2b', '#ffffff', 4) + D(`M${x + 2} ${y - 6}l10 8M${x - 12} ${y + 8}l9 8`, 3.4); }
    /** Un lapin de face, les pattes en (x, y). i : sa robe et sa mine. */
    function lapin(x, y, i, k = 1) { const R = ['#ffffff', '#d9b48f', '#b9b3c6', '#fff1df', '#8f6f5f', '#ffffff', '#e8c9a8'][i % 7], O = NB ? '#ffffff' : '#ffb3b8'; let g = '';
      g += [-1, 1].map(q => { const p = i % 3 === 1 && q > 0; return p ? F('M10 -92C14 -136 26 -150 40 -146C54 -140 54 -112 62 -104C46 -96 40 -112 36 -118C34 -104 28 -94 26 -86Z', R) : F(`M${q * 8} -88C${q * 2} -128 ${q * 8} -160 ${q * 24} -160S${q * 42} -120 ${q * 32} -84Z`, R) + F(`M${q * 16} -94C${q * 12} -122 ${q * 16} -144 ${q * 23} -144S${q * 32} -116 ${q * 26} -92Z`, O, '#ffffff', 2.6); }).join('');
      g += F('M-46 0C-56 -44 -40 -66 0 -66S56 -44 46 0Z', R) + F('M-44 -62C-46 -88 -24 -100 0 -100S46 -88 44 -62C42 -40 22 -32 0 -32S-42 -40 -44 -62Z', R);
      g += (i % 7 === 2 ? K.p('M-32 -78h26v12q-13 10 -26 0ZM6 -78h26v12q-13 10 -26 0ZM-6 -74h12', E, K.o(3)) : i % 7 === 4 ? F('M-36 -82H36V-58Q18 -52 0 -58Q-18 -52 -36 -58Z', NB ? '#ffffff' : '#9fe3ef') + K.ro(-16, -69, 6, E, RIEN) + K.ro(16, -69, 6, E, RIEN) + Tb('M40 -52C60 -52 58 -80 56 -112', 7, c('or')) : oeil(-17, -70, 11, i % 2 ? .6 : -.5, .1) + oeil(17, -70, 11, i % 2 ? .6 : -.5, .1)) + F('M-7 -54H7L0 -46Z', O, '#777777', 2.6) + D('M0 -46v6M-9 -40q9 6 18 0', 3) + D('M-44 -52l-16 -4M-44 -46l-16 2M44 -52l16 -4M44 -46l16 2', 2.4);
      return K.g(x, y, g, k); }
    /** La foule sur la plage : un rang derrière, un rang devant, et plus un brin d'herbe de libre. */
    function foule() { const n = 10; let g = suite(n - 1, i => lapin(133 + i * 98, 770, (i * 3 + 1) % 7, .82)).join(''); g += suite(n, i => lapin(84 + i * 98, 806 + (i % 2) * 6, (i * 5 + 2) % 7, .9)).join(''); return g; } },
  etapes: ['Lapins : on multiplie chaque fois par 1,1. 1 : 1\u202f000 × 1,1 = 1\u202f100 (V). 2 : 1\u202f100 × 1,1 = 1\u202f210 (I). 3 : 1\u202f210 × 1,1 = 1\u202f331 (A).', 'Carottes : on multiplie chaque fois par 0,9. 4 : 2\u202f000 × 0,9 = 1\u202f800 (D). 5 : 1\u202f800 × 0,9 = 1\u202f620 (U). 6 : 1\u202f620 × 0,9 = 1\u202f458 (C).', 'On n’ajoute pas 100 lapins tous les ans : les 10 % se calculent sur une population de plus en plus grande. Le mot est VIADUC.'] };

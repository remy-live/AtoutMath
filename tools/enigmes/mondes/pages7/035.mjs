// LA CHAÎNE DE L'HORLOGER — six roues dentées dans le ventre d'un automate. La première fait 12 tours par minute ; à chaque contact, la vitesse est multipliée par une fraction. Cinq produits d'un nombre par une fraction, à la suite.
// Le dessin dit vrai : les roues ont 30, 20, 45, 18, 24 et 36 dents, donc chaque fraction est exactement le rapport des dents (30 sur 20 fait trois demis) ; une petite roue tourne plus vite que la grande qui l'entraîne.
// Les pièges : diviser au lieu de multiplier, oublier la division (12 × 3), retourner la fraction : on tombe sur un nombre qui n'est pas sur la carte, ou qui ne l'est plus au coup d'après. Unicité : verifier() relit les dents DESSINÉES et la carte perforée ; une vitesse, une lettre.
// Les dix échanges de deux étiquettes, les fractions retournées (31 façons) et les oublis ont été refaits un par un : aucun ne donne un autre mot, ni un début malheureux en français ou en anglais (CUMIN, le premier mot, en avait un ; et l'échange des contacts 3 et 4 donnait CULIN). Pas de T sur la carte : RÉCIT viendrait avant le calcul.
import { FR, RIEN, cherche, crayon, doux, exige, fois, ligne, n1, pareil, roue, signes, suite, titre } from '../outils-7-04.mjs';
const DENTS = [30, 20, 45, 18, 24, 36], RAPPORTS = [[3, 2], [4, 9], [5, 2], [3, 4], [2, 3]], TOURS = 12, M = 3.4;
const CARTE = [['6', 'A'], ['8', 'E'], ['9', 'B'], ['10', 'F'], ['12', 'H'], ['15', 'I'], ['18', 'R'], ['20', 'C'], ['36', 'S'], ['45', 'D']];
const VITESSES = () => { let v = [TOURS, 1]; return RAPPORTS.map((r, i) => { exige(pareil([DENTS[i], DENTS[i + 1]], r), 'les dents contredisent la fraction'); v = fois(v, r); exige(v[1] === 1, 'une vitesse qui ne tombe pas juste'); return v; }); };
// Les roues se touchent : chacune se pose contre la précédente, dans une direction (en degrés, 90 : vers le bas).
const DIR = [60, 10, -48, -8, 70], R = DENTS.map(n => n * M), CENTRES = DIR.reduce((L, a, i) => { const [x, y] = L.at(-1), d = R[i] + R[i + 1], t = a * Math.PI / 180; return [...L, [x + d * Math.cos(t), y + d * Math.sin(t)]]; }, [[186, 678]]);
// L'étiquette de chaque contact.
const ETIQ = [[122, 850], [266, 976], [482, 626], [644, 580], [934, 698]];
export default { nom: 'La chaîne de l’horloger', reponse: 'RECIF', dur: 2, maths: ['multiplier un nombre par une fraction, plusieurs fois de suite'], mecanisme: 'une vitesse qui passe de roue en roue', monde: 'un grand automate en perruque qui joue de la flûte, la porte de son ventre ouverte', source: '4e, chapitre 4',
  police: 'josefin-sans', polices: ['elsie-swash-caps'], C: { encre: '#2a1016', rideau: '#8c2437', rideau2: '#741a2c', or: '#f2bb45', or2: '#d1902a', cuivre: '#e08a52', creme: '#fff4da', bleu: '#2f7f86', bleu2: '#9fd0cc', nuit: '#3b1520', corr: '#d1123f' },
  NB: { rideau: '#ffffff', rideau2: '#ffffff', or: '#ffffff', or2: '#dddddd', cuivre: '#e6e6e6', creme: '#ffffff', bleu: '#dddddd', bleu2: '#ffffff', nuit: '#ffffff' },
  consigne: 'La première roue fait 12 tours par minute. À chaque contact, la vitesse est multipliée par la fraction indiquée. Trouve les cinq vitesses, puis écris leurs lettres.',
  pouce: 'Pour multiplier 12 par trois demis : la moitié de 12, puis trois fois cette moitié.',
  verifier: () => VITESSES().map(v => cherche(CARTE, v)).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, T = 'elsie-swash-caps', { F, Fr, Fv, Fq, C, D, T: Tb } = crayon(K, 4.4), V = VITESSES().map(v => v[0]);
    let s = K.fond(nb ? '#fff' : c('rideau'));
    // Le rideau du petit théâtre.
    s += C(suite(12, i => K.p(`M${i * 96 - 30} -30C${i * 96 - 6} 500 ${i * 96 - 50} 1000 ${i * 96 - 24} 1620H${i * 96 + 20}C${i * 96 - 4} 1000 ${i * 96 + 36} 500 ${i * 96 + 14} -30Z`, '#741a2c', RIEN)).join(''));
    s += titre(K, 66, 104, 'La chaîne', 108, { F: T, w: 900, a: 'start', f: c('or'), bord: E, be: 14, ombre: E, dx: 3, dy: 6 }) + titre(K, 66, 200, 'de l’horloger', 84, { F: T, w: 900, a: 'start', f: c('creme'), bord: E, be: 14, ombre: E, dx: 3, dy: 6 });
    s += K.g(650, 76, K.p(roue(44, 14, 14), c('or'), K.o(4)) + K.t(0, 3, K.n, 46, { F: T, w: 900 })) + signes(K, 92, 276, 56, (p) => K.p('M10 0V-28Q24 -24 26 -10', 'none', K.o(5, '', nb ? '#111' : c('or'))) + K.ov(1, 1, 11, 8, p ? (nb ? '#111' : c('or')) : 'none', K.o(4, '', nb ? '#111' : c('or'))));
    // ── L'automate : la tête, les bras, la flûte. ──
    s += automate();
    // ── Son corps : la plaque de la consigne, puis les roues. ──
    s += Fq(44, 306, 962, 772, c('or2'), 46, '#eeeeee', 6) + Fq(64, 324, 922, 188, c('creme'), 26, '#ffffff', 4) + Fq(64, 524, 922, 536, c('nuit'), 26, '#ffffff', 5);
    s += C(suite(14, i => K.p(`M${70 + i * 66} 528L${70 + i * 66} 1056`, 'none', K.o(2, 'opacity=".35"', '#6d3040'))).join('')) + [[54 + 10, 316], [986, 316], [64, 1069], [986, 1069]].map(([x, y]) => K.ro(x, y, 5, E, RIEN)).join('');
    s += K.consigne(88, 320, 874, 194, { z: 42, w: 600, lh: 1.05, css: 'padding-top:7px;box-sizing:border-box', v: 'center', f: '#2a1016' });
    s += CENTRES.map(([x, y], i) => engrenage(x, y, i)).join('') + ETIQ.map(([x, y], i) => etiquette(x, y, i)).join('');
    // ── La carte perforée : une vitesse, une note, une lettre. ──
    s += F(doux([[52, 1098], [998, 1098], [998, 1240], [52, 1240]], 10), c('creme'), '#ffffff', 5) + CARTE.map(([v, l], i) => { const x = 66 + i * 91.8, bon = V.includes(+v); return (i ? K.p(`M${n1(x)} 1106V1232`, 'none', K.o(2.6)) : '') + K.t(x + 46, 1134, v, 42, { w: 600 }) + K.t(x + 46, 1200, l, 56, { w: 700 }) + (bon ? K.corr(K.ro(x + 46, 1196, 34, 'none', K.o(7, '', K.ROUGE))) : ''); }).join('');
    // ── Les cases : la même chaîne, en petit. ──
    const X = (i) => 236 + i * 150, Y = 1354;
    s += F('M-40 1290H1090V1640H-40Z', nb ? '#fff' : '#4a1522', '#ffffff', 5) + K.g(124, Y + 52, K.p(roue(56, 16, 14), c('or'), K.o(4)) + K.ro(0, 0, 38, '#fff', K.o(3.6)) + K.t(0, 3, TOURS, 42, { w: 700 })) + suite(5, i => D(`M${X(i) - 36} ${Y + 52}h20m-9 -10l10 10l-10 10`, 6, nb ? '#111' : c('or'))).join('');
    s += `<g class="cases">${[...K.P.reponse].map((l, i) => K.r(X(i), Y, 104, 104, '#fff', 12, K.o(4)) + K.corr(K.t(X(i) + 52, Y + 56, l, 80, { w: 700, f: K.ROUGE }))).join('')}</g>`;
    return s + K.pied({ z: 21, w: 600, f: nb ? '#111' : c('creme') });
    /** Une roue : son vrai nombre de dents, ses rayons, et un disque blanc où écrire la vitesse. */
    function engrenage(x, y, i) { const r = R[i], f = [c('or'), c('bleu2'), c('cuivre')][i % 3], g = nb ? '#ffffff' : f;
      // La phase : un creux de cette roue fait face à une dent de la précédente.
      const a = PHASE[i]; const d = Math.min(47, r * .71); return K.g(x, y, C(K.g(6, 8, K.p(roue(r, DENTS[i], 15, a), '#1c070d', `${RIEN} opacity=".45"`))) + K.p(roue(r, DENTS[i], 15, a), g, K.o(3.8)) + (r > 85 ? K.ro(0, 0, r - 19, 'none', K.o(3)) : '') + (r > 105 ? suite(6, k => { const t = (k * 60 + 30) * Math.PI / 180, q = (r - 19 + d) / 2 + 2; return K.ro(q * Math.cos(t), q * Math.sin(t), Math.min(20, (r - 19 - d) * .36), nb ? '#fff' : c('nuit'), K.o(3)); }).join('') : '') + K.ro(0, 0, d, '#ffffff', K.o(4)) + (i ? K.corr(K.t(0, 3, V[i - 1], 56, { w: 700, f: K.ROUGE })) : K.t(0, 4, TOURS, 60, { w: 700 }))); }
    /** L'étiquette d'un contact, et la flèche qui y mène. */
    function etiquette(x, y, i) { const [a, b] = [CENTRES[i], CENTRES[i + 1]], k = R[i] / (R[i] + R[i + 1]), p = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], l = Math.hypot(p[0] - x, p[1] - y), u = [(p[0] - x) / l, (p[1] - y) / l]; return D(`M${n1(x)} ${n1(y)}L${n1(p[0] - u[0] * 4)} ${n1(p[1] - u[1] * 4)}`, 13, E, 'none') + D(`M${n1(x)} ${n1(y)}L${n1(p[0] - u[0] * 4)} ${n1(p[1] - u[1] * 4)}`, 6, '#fff4da') + K.ro(p[0], p[1], nb ? 11 : 10, nb ? '#111' : c('corr'), K.o(3.4)) + Fq(x - 45, y - 47, 90, 94, c('creme'), 13, '#ffffff', 4.4) + ligne(K, x, y + 1, ['×', RAPPORTS[i]], 42, { w: 700, k: .95, e: .22 }).svg; }
    /** La tête poudrée, la flûte, les deux mains de laiton. */
    function automate() { const L = c('or'), L2 = c('or2'), B = '#ffffff'; let g = '';
      g += Tb('M704 316C668 306 660 272 682 246', 34, c('bleu'), '#dddddd', 5);
      g += Fq(772, 256, 92, 60, L2, 8, '#dddddd', 5) + D('M776 274H860M776 292H860', 4);
      // La perruque et la tête de laiton.
      g += [[724, 196, 30], [716, 150, 28], [912, 196, 30], [920, 150, 28], [738, 236, 26], [898, 236, 26]].map(([x, y, r]) => Fr(x, y, r, B, '#ffffff', 4.4) + D(`M${x - r * .4} ${y}a${n1(r * .4)} ${n1(r * .4)} 0 1 1 ${n1(r * .4)} ${n1(r * .4)}`, 3.4)).join('');
      const A = nb ? '#ffffff' : '#d3dfe5'; g += F('M738 158C738 116 770 100 818 100S898 116 898 158V206C898 246 868 268 818 268S738 246 738 206Z', A, '#ffffff', 5);
      g += F('M728 142C704 118 716 84 742 84C744 54 786 44 804 58C824 34 868 44 876 66C904 62 926 92 908 142C880 122 756 122 728 142Z', B, '#ffffff', 5) + D('M756 110a13 13 0 1 1 14 -14M806 92a14 14 0 1 1 15 -15M858 104a13 13 0 1 1 14 -14', 3.4);
      g += F('M930 232L914 268L934 262L948 282L956 236ZM936 232L960 268L966 246L986 250L956 216Z', c('bleu'), '#dddddd', 4) + F('M934 224L904 204V244ZM934 224L964 204V244Z', c('bleu'), '#dddddd', 4) + Fr(934, 224, 9, L, '#ffffff', 3.6);
      g += [-1, 1].map(q => Fr(818 + q * 34, 172, 21, B, '#ffffff', 5) + K.ro(818 + q * 34 - 6, 176, 9, E, RIEN) + D(`M${818 + q * 34 - 18} ${138 - (q > 0 ? 6 : 0)}q18 -10 36 0`, 5)).join('') + [-1, 1].map(q => Fr(818 + q * 56, 212, 12, c('cuivre'), '#eeeeee', 3)).join('') + Fv(818, 208, 11, 9, L2, '#dddddd', 3.6);
      // La flûte traversière, qui part vers sa droite ; les doigts dessus.
      g += K.g(812, 240, Fq(-186, -11, 214, 22, c('cuivre'), 8, '#ffffff', 4.4) + D('M-168 -10V10M4 -10V10', 4), 1, 0) + Fv(818, 226, 9, 5, E, '#111111', 2);
      g += Tb('M956 330C940 278 820 316 752 270', 32, c('bleu'), '#dddddd', 5) + [[680, 236], [744, 236]].map(([x, y]) => suite(3, i => Fq(x - 24 + i * 16, y - 20, 14, 34, L, 7, '#ffffff', 3.6)).join('')).join('');
      g += C(K.g(616, 176, note(), .8)); return g; }
    function note() { return D('M10 0V-40Q24 -34 26 -20', 6, '#fff4da') + K.ov(1, 2, 11, 8, '#fff4da', RIEN); } },
  etapes: [`Chaque vitesse sert de départ à la suivante : 12 × ${FR(3, 2)} = 18 (R) ; 18 × ${FR(4, 9)} = 8 (E) ; 8 × ${FR(5, 2)} = 20 (C) ; 20 × ${FR(3, 4)} = 15 (I) ; 15 × ${FR(2, 3)} = 10 (F).`, 'Pour 18 × quatre neuvièmes, on commence par diviser, 18 : 9 = 2, puis 2 × 4 = 8. Une fraction plus grande que 1 accélère, une plus petite ralentit. Le mot est RÉCIF.'] };
// La rotation de chaque roue, de proche en proche : au contact, une dent entre dans un creux.
const PHASE = DENTS.reduce((L, n, i) => { if (!i) return [0]; const p0 = 360 / DENTS[i - 1], p = 360 / n, d = DIR[i - 1], u = (((d - L[i - 1]) / p0) % 1 + 1) % 1; return [...L, d + 180 + (u - .5) * p]; }, []);

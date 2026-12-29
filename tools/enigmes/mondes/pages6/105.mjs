// LA ROUE COUPABLE — cinq traces de peinture sur le sol d'un atelier de vélos : chacune est UN tour de roue, déroulé. Huit roues au mur, leur diamètre écrit dessous : laquelle a fait quoi ?
// Tout est à la même échelle, la roue et sa trace : à l'œil, la trace fait un peu plus de trois diamètres. Les pièges : la roue deux fois trop grande (100 cm pour 157) ou trop petite (35 pour 219,8) de qui confond rayon et diamètre.
// Unicité : verifier() mesure chaque roue DESSINÉE, déroule 3,14 × diamètre, et ne trouve qu'une roue par trace. Le mot ne doit rien au chat du décor ; les mélanges d'erreurs n'écrivent aucun autre mot (dictionnaire).
import { RIEN, casesEn, crayon, distincts, enseigne, exige, fleche2, nb as fr, oval, suite } from '../outils-6-11.mjs';
const U = 2.3, SOL = 588, SOL2 = 850; // pixels par centimètre ; le bas des roues de chaque rang
const ROUES = [[100, 'I', 181, SOL], [35, 'A', 374, SOL], [60, 'T', 523, SOL], [40, 'E', 676, SOL], [50, 'F', 132, SOL2], [80, 'L', 310, SOL2], [30, 'U', 482, SOL2], [70, 'R', 644, SOL2]].map(([d, l, x, y]) => ({ d, l, x, y: y - d * U / 2, r: d * U / 2 }));
const TRACES = ['157', '94,2', '219,8', '125,6', '188,4'], cm = (t) => +t.replace(',', '.');
const roue = (t) => { const L = ROUES.filter(w => Math.abs(3.14 * 2 * w.r / U - cm(t)) < .01); exige(L.length === 1, L.length + ' roues pour ' + t + ' cm'); return L[0]; };
export default { nom: 'La roue coupable', reponse: 'FURET', dur: 2, maths: ['le périmètre d’un disque : 3,14 × diamètre'], mecanisme: 'quelle roue a déroulé cette trace ?', monde: 'un atelier de vélos vert menthe, un chat mécanicien et de la peinture par terre', source: '6e, chapitre 11',
  police: 'baloo-2', polices: ['shrikhand', 'nunito'], C: { encre: '#22252e', menthe: '#bfe3cf', sol: '#f4ecdc', rouge: '#d8432f', bleu: '#2f6fb7', or: '#f2b63c', corr: '#b5179e' }, NB: { menthe: '#ffffff', sol: '#ffffff', rouge: '#ffffff', bleu: '#9a9a9a', or: '#ffffff' },
  consigne: 'Un tour de roue mesure environ 3,14 × diamètre. Chaque trace, c’est un tour : quelle roue l’a laissée ? Écris sa lettre.', pouce: 'Range les roues, puis les traces. Une roue de 10 cm laisse 31,4 cm. Et une roue de 20 cm ?',
  verifier: () => { distincts(ROUES.map(w => w.l), 'lettres'); distincts(ROUES.map(w => w.d), 'roues'); return TRACES.map(t => roue(t).l).join(''); },
  feuille(K) { const nb = K.nb, E = K.encre, c = K.c, o = K.o, q = crayon(K, 3.8), { A, F, Fr, Fq, D, S, O } = q, n1 = K.n1, N = 'nunito';
    // ── Le mur à trous, vert menthe ; le sol de ciment clair. ──
    let s = K.fond(nb ? '#fff' : c('menthe')) + S(K.r(-30, -30, 1110, 960, K.trame('trous', '#9ccbb3', { pas: 34, r: 3.2, a: 0 }), 0, RIEN)) + A('M-40 926H1090V1640H-40Z', c('sol')) + S(K.p('M-40 926H1090V938H-40Z', '#cdbf9f', RIEN) + K.p('M-40 1090H1090M-40 1300H1090', 'none', o(2.4, 'opacity=".6"', '#d9ccb2')));
    s += enseigne(K, 70, 106, 'La roue coupable', 82, { F: 'shrikhand', a: 'start', f: c('rouge'), ombre: '#5e1a12', dx: 5, dy: 6, bord: '#fffaf0', be: 12, nb: '#111' });
    // Le numéro sur un pignon, la difficulté en sonnettes.
    s += K.p('M' + suite(36, i => { const a = i * Math.PI / 18, r = i % 2 ? 42 : 50; return `${n1(918 + r * Math.cos(a))} ${n1(98 + r * Math.sin(a))}`; }).join('L') + 'Z', nb ? '#fff' : c('or'), o(4)) + K.ro(918, 98, 34, '#ffffff', o(3)) + K.t(918, 100, K.n, 38, { w: 900, F: N, ls: -1.5 }) + K.points(876, 182, { pas: 42, signe: (x, y, p) => K.p(`M${x - 15} ${y + 8}A15 15 0 0 1 ${x + 15} ${y + 8}Z`, p ? (nb ? '#111' : c('rouge')) : '#ffffff', o(3)) + K.p(`M${x - 19} ${y + 9}H${x + 19}M${x} ${y - 7}v-6`, 'none', o(4)) });
    s += K.consigne(66, 166, 790, 168, { z: 42, w: 600, lh: 1.16, v: 'center', ls: -.2 });
    // ── Les huit roues, accrochées à leurs chevilles ; dessous, leur diamètre. ──
    s += ROUES.map(w => { const { x, y, r, d, l } = w, bon = TRACES.some(t => roue(t) === w), n = d > 45 ? 16 : 10, h = 25;
      let g = S(K.ro(x + 5, y + 7, r - 3, 'none', o(9, 'opacity=".25"', '#3d6b54'))) + K.ro(x, y, r - 5, nb ? '#fff' : '#e9f6ee', o(10)) + K.ro(x, y, r - 5, 'none', o(2.4, 'stroke-dasharray="5 5"', nb ? '#fff' : '#8b93a5')) + K.ro(x, y, r - 13, 'none', o(3, '', nb ? '#777' : '#8d99a6'));
      g += D(suite(n, i => { const a = i * 2 * Math.PI / n; return `M${n1(x + h * .8 * Math.cos(a + .25))} ${n1(y + h * .8 * Math.sin(a + .25))}L${n1(x + (r - 13) * Math.cos(a))} ${n1(y + (r - 13) * Math.sin(a))}`; }).join(''), 2.2, '#7d8a99', '#999') + K.ro(x, y, h, bon && !nb ? c('or') : nb ? '#fff' : c('or'), o(3.4)) + K.t(x, y + 2, l, d > 45 ? 42 : 36, { w: 900, F: N });
      g += fleche2(K, [x - r, y + r + 15], [x + r, y + r + 15], 3.6, E, 11) + K.t(x, y + r + 43, d + ' cm', 38, { w: 800, F: N });
      return g; }).join('');
    // ── Les cinq traces : la peinture bleue, le dessin du pneu, la longueur, la case. ──
    const Y = (i) => 988 + i * 106, motif = [(x) => `M${x} -17l11 17l-11 17`, (x) => `M${x} -17v34`, (x) => `M${x} -15l12 10M${x} 15l12 -10`, (x) => `M${x + 12} -17l-12 13M${x} 4l12 13`, (x) => `M${x} -17l12 34`];
    s += TRACES.map((t, i) => { const y = Y(i), L = cm(t) * U; let g = K.r(66, y - 24, n1(L), 48, nb ? '#d4d4d4' : c('bleu'), 3, o(nb ? 3 : 0, '', nb ? E : 'none')) + K.g(66, y, K.dans('tr' + i, K.r(4, -20, n1(L - 8), 40, '#fff', 0, ''), D(suite(Math.ceil(L / 19), k => motif[i](k * 19 + 4)).join(''), 7, '#bfe0ff', '#ffffff')));
      return g + D(`M66 ${y - 34}v68M${n1(66 + L)} ${y - 34}v68`, 5) + K.t(66 + L + 20, y + 2, t + ' cm', 42, { w: 800, F: N, a: 'start' }); }).join('');
    const CX = 872; s += TRACES.map((t, i) => Fr(CX - 40, Y(i), 27, c('rouge'), '#ffffff', 3.8) + K.t(CX - 40, Y(i) + 2, i + 1, 40, { w: 900, F: N, f: nb ? '#111' : '#ffffff' })).join('');
    s += casesEn(K, TRACES.map((t, i) => [CX, Y(i) - 50]), 100, (x, y, k) => K.r(x, y, k, k, '#ffffff', 10, o(4.6)), { z: 74, w: 900, F: N });
    // Le corrigé : la roue entourée, le calcul sur la trace.
    s += K.corr(ROUES.filter(w => TRACES.some(t => roue(t) === w)).map(w => { const i = TRACES.findIndex(t => roue(t) === w), a = w.r + 10; return K.ro(w.x, w.y, a, 'none', o(7, '', K.ROUGE)) + K.r(76, Y(i) - 21, 196, 42, '#ffffff', 8, o(3, '', K.ROUGE)) + K.t(174, Y(i) + 2, `3,14 × ${w.d}`, 36, { w: 800, F: N, f: K.ROUGE }); }).join(''));
    // ── Le mécanicien. ──
    s += K.g(882, 918, chat(K, q));
    return s + S(K.p('M-40 1500H1090V1620H-40Z', '#d9ccb2', RIEN)) + K.pied({ z: 20, w: 600 }); },
  etapes: ['Je calcule 3,14 × diamètre. Roue de 50 cm : 3,14 × 50 = 157 cm, trace 1, F. Roue de 30 cm : 3,14 × 30 = 94,2 cm, trace 2, U.', '3,14 × 70 = 219,8, trace 3, R. 3,14 × 40 = 125,6, trace 4, E. 3,14 × 60 = 188,4, trace 5, T.', 'Je contrôle à l’œil : la trace mesure un peu plus de trois fois la largeur de la roue. Le chat est innocent, c’est le FURET !'] };
/** Le mécanicien : un chat noir et blanc debout, salopette rouge, clé à la patte. (0, 0) : le sol entre ses pieds ; haut de 580. */
function chat(K, { F, Fr, Fv, Fq, D, T, S, O, oeil }) { const nb = K.nb, o = K.o, E = K.encre, f = '#4a5068', g = '#d9d9d9', b = '#fffaf2', r = '#d8432f';
  let s = T('M56 -120C112 -130 116 -200 88 -240C74 -262 92 -286 108 -276', 22, f, g, 4);
  s += F('M-52 -8C-84 -10 -92 6 -84 10H-8V-20ZM52 -8C84 -10 92 6 84 10H8V-20Z', b, '#ffffff', 4);
  s += F('M-62 -330C-84 -250 -84 -180 -76 -120L-66 -10H-6L0 -110L6 -10H66L76 -120C84 -180 84 -250 62 -330Z', f, g, 4.2);
  s += F('M-78 -190Q0 -170 78 -190L66 -22H4L0 -108L-4 -22H-66Z', r, '#ffffff', 4.2) + F('M-46 -300H46L52 -186Q0 -172 -52 -186Z', r, '#ffffff', 4.2) + F('M-52 -330L-34 -330L-34 -290H-50ZM52 -330L34 -330L34 -290H50Z', r, '#ffffff', 4) + Fr(-41, -290, 8, '#f2b63c') + Fr(41, -290, 8, '#f2b63c') + F('M-26 -262H26V-222Q0 -208 -26 -222Z', '#ef6a56', '#ffffff', 3.4) + D('M-10 -262V-286M4 -262L10 -290', 6, '#f2b63c', '#777') + D('M-66 -44H-4M4 -44H66', 3.4);
  s += F('M-40 -336C-30 -310 30 -310 40 -336C30 -352 -30 -352 -40 -336Z', b, '#ffffff', 3.6);
  // La clé, le bras levé ; l'autre patte sur la hanche.
  s += K.g(-98, -392, F('M-9 8V-60C-28 -70 -30 -96 -14 -108V-84H12V-108C28 -96 26 -70 9 -60V8Z', '#c3cdd6', '#ffffff', 4), 1, -14);
  s += T('M-60 -306C-96 -300 -108 -334 -100 -372', 32, f, g, 4) + Fr(-98, -384, 21, b, '#ffffff', 4) + D('M-106 -396v10M-94 -398v10', 3) + T('M62 -304C98 -286 104 -244 72 -218', 32, f, g, 4) + Fr(66, -212, 19, b, '#ffffff', 4);
  // La tête : un masque blanc, les oreilles roses, une casquette à l'envers.
  s += F('M-78 -450L-84 -546L-30 -510ZM78 -450L84 -546L30 -510Z', f, g, 4.2) + F('M-72 -488L-74 -526L-46 -506ZM72 -488L74 -526L46 -506Z', '#f0a7a0', '#ffffff', 3);
  s += F('M0 -522C56 -522 90 -482 88 -436C86 -384 46 -350 0 -350C-46 -350 -86 -384 -88 -436C-90 -482 -56 -522 0 -522Z', f, g, 4.4) + F('M0 -474C10 -452 26 -440 48 -430C62 -408 36 -354 0 -354C-36 -354 -62 -408 -48 -430C-26 -440 -10 -452 0 -474Z', b, '#ffffff', 3.4);
  s += [-1, 1].map(k => K.ov(k * 38, -446, 19, 21, nb ? '#fff' : '#d6e36a', o(3.6)) + K.ov(k * 38 - 4, -444, 6.5, 15, E, RIEN) + K.ro(k * 38 - 1, -452, 4, '#fff', RIEN)).join('') + F('M-12 -416Q0 -422 12 -416Q8 -402 0 -400Q-8 -402 -12 -416Z', '#f0a7a0', '#999999', 3) + D('M0 -400V-392Q-10 -376 -26 -384M0 -392Q10 -376 26 -384', 4) + D('M-58 -404L-106 -412M-58 -394L-104 -388M58 -404L106 -412M58 -394L104 -388', 3.4);
  s += D('M-16 -512V-492M0 -516V-490M16 -512V-492', 6, '#2f3447', '#777');
  // Un peu de peinture sur la patte : pris sur le fait.
  s += O('M46 -8C70 -10 86 0 84 8H36C34 0 38 -6 46 -8Z', '#2f6fb7') + (nb ? F('M46 -6C70 -8 84 2 82 8H36C34 0 38 -4 46 -6Z', '#d4d4d4', '#d4d4d4', 3) : ''); return s; }

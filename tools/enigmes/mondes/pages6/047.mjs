// AU MARCHÉ DE NUIT — six tickets : un poids, un prix au kilo, trois totaux. Un seul est juste. L'ordre de grandeur en élimine un, le calcul départage les deux autres.
// Les pièges : la virgule oubliée (30 € au lieu de 3 €), l'addition au lieu du produit (9 + 0,4), les parties multipliées séparément (2 × 3 et 0,5 × 0,2 : 6,10 €), « 0,3, c'est un tiers » (10 €). Les leurres ont été tirés au sort jusqu'à ce qu'aucun autre mot ne s'écrive.
// Unicité : verifier() refait le produit exact du ticket DESSINÉ, et exige un seul total égal.
import { crayon, dit, doux, egal, etoile, fois, oval, RIEN, semis, seul, suite } from '../outils-6-05.mjs';
const TICKETS = [['Nouilles', 'steaming-bowl', '0,75', '4', [['30', 'S'], ['3', 'L'], ['2,80', 'U']]], ['Crevettes', 'shrimp', '1,2', '15', [['18', 'I'], ['1,80', 'N'], ['17', 'R']]], ['Champignons', 'brown-mushroom', '0,4', '9', [['9,40', 'A'], ['36', 'D'], ['3,60', 'T']]], ['Mangues', 'mango', '2,5', '3,20', [['6,10', 'O'], ['8', 'C'], ['80', 'M']]], ['Thé vert', 'teapot', '0,3', '30', [['9', 'H'], ['10', 'E'], ['90', 'B']]], ['Gingembre', 'ginger-root', '1,5', '4,20', [['63', 'P'], ['4,10', 'L'], ['6,30', 'I']]]];
const juste = ([n, , kg, prix, T]) => seul(T, t => egal(t[0], fois(kg, prix)), n);
const X = (i) => 288 + (i % 2) * 474, Y = (i) => 458 + (i >> 1) * 248;
export default { nom: 'Au marché de nuit', reponse: 'LITCHI', dur: 2, maths: ['produit de décimaux et ordre de grandeur', 'prix au kilo'], mecanisme: 'un seul total juste par ticket', monde: 'un marché de nuit à Taipei, un ours noir et son wok en feu sous les lanternes', source: '6e, chapitre 5',
  police: 'rubik', polices: ['bungee'], C: { encre: '#150f30', nuit: '#1d2357', nuit2: '#2b3479', rouge: '#ea432f', or: '#ffbd3d', creme: '#fff4dd', bambou: '#e0a95c', menthe: '#5fd3bf', corr: '#0a8f52' },
  NB: { nuit: '#ffffff', nuit2: '#eeeeee', rouge: '#ffffff', or: '#ffffff', creme: '#ffffff', bambou: '#e6e6e6', menthe: '#ffffff' },
  consigne: 'Sur chaque ticket, un seul total est juste. Estime, puis calcule. Écris sa lettre.', pouce: 'Pour 0,4 kg, paie-t-on plus ou moins que le prix d’un kilo ?',
  verifier: () => TICKETS.map(t => juste(t)[1]).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, BU = 'bungee', { A, F, Fr, Fv, Fq, T, D, C } = crayon(K, 4), n1 = K.n1, CL = nb ? '#111' : c('creme');
    // ── La nuit, les immeubles et leurs fenêtres. ──
    let s = K.fond(nb ? '#fff' : K.degrade('nuit', [[0, '#141845'], [.5, '#2b3479'], [1, '#45307a']]));
    s += C([[-30, 330, 150], [130, 210, 120], [262, 380, 130], [404, 260, 140], [556, 350, 110], [900, 180, 180]].map(([x, h, w], i) => K.r(x, 640 - h - 100, w, 1000, '#12163f', 0, 'stroke="none" opacity=".75"') + suite(24, k => { const q = K.alea(i * 31 + k); const wy = 560 - h + Math.floor(k / 4) * 34; return q() > .45 && (x > 620 || wy < 40 || wy > 440) ? K.r(x + 16 + (k % 4) * (w - 26) / 4, 560 - h + Math.floor(k / 4) * 34, 13, 18, '#ffcf6b', 1, 'stroke="none" opacity=".5"') : ''; }).join('')).join(''));
    s += C(K.ro(835, 330, 330, K.degrade('feu', [[0, '#ff8a3c', .85], [1, '#ff8a3c', 0]], 'rond'), RIEN));
    // ── Les guirlandes de lanternes. ──
    const lanterne = (x, y, r, t = '', z = 40) => K.p(`M${x} ${y - r - 12}V${y - r + 4}`, 'none', K.o(4, '', nb ? '#111' : c('or'))) + Fr(x, y, r, c('rouge'), '#ffffff') .replace(/<circle/, '<ellipse').replace(/ r="([\d.]+)"/, (q, v) => ` rx="${n1(v * 1.12)}" ry="${v}"`) + C(K.p(`M${n1(x - r * .5)} ${n1(y - r * .84)}Q${n1(x - r * .95)} ${y} ${n1(x - r * .5)} ${n1(y + r * .84)}M${n1(x + r * .5)} ${n1(y - r * .84)}Q${n1(x + r * .95)} ${y} ${n1(x + r * .5)} ${n1(y + r * .84)}`, 'none', K.o(3, '', '#a92a24'))) + Fq(x - r * .5, y - r - 5, r, 10, c('or'), 3, '#dddddd', 3.4) + Fq(x - r * .5, y + r - 5, r, 10, c('or'), 3, '#dddddd', 3.4) + (t !== '' ? K.t(x, y + 2, t, z, { w: 700, f: nb ? '#111' : '#ffffff' }) : K.p(`M${x} ${y + r + 5}v16`, 'none', K.o(5, '', nb ? '#111' : c('or'))));
    s += K.p('M-30 8Q230 52 470 16Q800 62 1090 8', 'none', K.o(4, '', nb ? '#111' : c('or'))) + '';
    // ── L'ours et son wok. ──
    s += K.g(832, 436, ours(K));
    // ── L'enseigne, la consigne. ──
    const neon = (x, y, t, z, f) => K.t(x, y, t, z, { F: BU, a: 'start', f: nb ? '#111' : f, halo: nb ? '#fff' : '#150f30', he: 14 });
    s += neon(66, 118, 'Au marché', 86, c('or')) + neon(66, 212, 'de nuit', 104, nb ? '#111' : '#ff6a55');
    s += K.consigne(66, 268, 560, 160, { z: 42, w: 500, lh: 1.16, v: 'center', f: CL });
    // ── Le comptoir. ──
    s += Fq(-40, 1200, 1130, 500, nb ? '#fff' : '#a63328', 0) + Fq(-40, 1186, 1130, 26, c('bambou'), 0) + C(suite(13, i => K.p(`M${-20 + i * 88} 1212V1500`, 'none', K.o(4, 'opacity=".5"', '#7d221d'))).join(''));
    // ── Les six tickets, pendus à leur lanterne. ──
    s += TICKETS.map((t, i) => { const [n, ic, kg, prix, L] = t, x = X(i), y = Y(i), bon = juste(t), w = 452, h = 232, a = x - w / 2;
      const zig = `M${a} ${y}H${a + w}V${y + h - 8}` + suite(15, k => `L${n1(a + w - (k + .5) * w / 15)} ${y + h + 6}L${n1(a + w - (k + 1) * w / 15)} ${y + h - 8}`).join('') + 'Z';
      let u = C(K.g(6, 8, K.p(zig, '#0a0a26', 'stroke="none" opacity=".45"'))) + K.p(zig, nb ? '#fff' : c('creme'), K.o(4));
      u += K.ico(ic, a + w - 48, y + 48, 74, { cerne: E, ce: 3 }) + K.t(a + 82, y + 36, n, 40, { w: 700, a: 'start' }) + K.t(a + 24, y + 86, `${kg} kg à ${prix} € le kg`, 38, { w: 500, a: 'start' }) + D(`M${a + 16} ${y + 114}H${a + w - 16}`, 3, E, '#111', 'stroke-dasharray="8 9"');
      u += L.map(([v, l], k) => { const q = a + w / 2 + (k - 1) * 146; return K.ro(q, y + 146, 25, nb ? '#fff' : c('or'), K.o(3.6)) + K.t(q, y + 148, l, 40, { w: 700 }) + K.t(q, y + 196, v + '\u00a0€', 39, { w: 600 }) + (l === bon[1] && v === bon[0] ? K.corr(K.r(q - 70, y + 117, 140, 102, 'none', 16, K.o(8, '', K.ROUGE))) : ''); }).join('');
      return u + lanterne(a + 36, y + 32, 29, i + 1, 38); }).join('');
    // ── Le numéro et la difficulté. ──
    s += K.t(728, 416, K.n, 40, { F: BU, f: nb ? '#111' : '#ffffff' }) + [.3, .43, .86].map((t, i) => { const p = i < K.dur, u = 1 - t, x = 470 * u * u + 1600 * t * u + 1090 * t * t, y = 16 * u * u + 124 * t * u + 8 * t * t + 36; return p ? lanterne(x, y, 25).replace(/<ellipse([^>]*)fill="#ffffff"/, (q, a) => nb ? `<ellipse${a}fill="#555555"` : q) : lanterne(x, y, 25).replace(/<ellipse([^>]*)fill="[^"]*"/, (q, a) => `<ellipse${a}fill="${nb ? '#ffffff' : '#fff4dd'}"`).replace(/#a92a24/g, '#d9b98a'); }).join('');
    // ── Six paniers vapeur : les cases. ──
    s += K.cases(1344, { cote: 112, jeu: 44, z: 82, marque: 46, dessin: (x, y, k) => K.r(x - 11, y - 11, k + 22, k + 22, nb ? '#fff' : c('bambou'), 22, K.o(4)) + C(K.p(`M${x - 11} ${y + 22}h11M${x - 11} ${y + k - 22}h11M${x + k} ${y + 22}h11M${x + k} ${y + k - 22}h11`, 'none', K.o(3.4))) + K.r(x, y, k, k, '#fff', 12, K.o(4)) });
    return s + K.pied({ z: 21, w: 500, f: CL }); },
  marque: (K, i) => K.ov(0, 0, 32, 27, K.nb ? '#fff' : K.c('rouge'), K.o(3.6)) + K.t(0, 2, i + 1, 38, { w: 700, f: K.nb ? '#111' : '#ffffff' }),
  etapes: ['1 : 0,75 × 4 = 3 (L). 2 : 1,2 × 15 = 18 (I). 3 : pour 0,4 kg, on paie moins que 9 € ; 0,4 × 9 = 3,6 (T).', '4 : 2,5 × 3,20 ≈ 2,5 × 3 = 7,50 ; 2,5 × 3,2 = 8 (C). Le total 6,10 oublie deux morceaux du produit !', '5 : 0,3 × 30 = 9 (H). 6 : 1,5 × 4,2 = 6,3 (I).', 'En dessert, sous les lanternes : un LITCHI.'] };
/** L'ours noir de Formose, son croissant blanc, son wok et ses flammes ; le comptoir en (0, 0), haut de 340. */
function ours(K) { const nb = K.nb, f = (h, g = '#ffffff') => nb ? g : h, o = (e = 4) => K.o(e), N = f('#2a2340', '#bbbbbb'), N2 = f('#463b63', '#dddddd'), S = RIEN, tube = (d, e, h) => K.p(d, 'none', o(e + 8)) + K.p(d, 'none', K.o(e, '', h));
  let s = tube('M58 -150Q112 -150 116 -104', 38, N) + K.p('M-88 0C-108 -70 -96 -150 -54 -172H54C96 -150 108 -70 88 0Z', N, o()) + K.p('M-46 -152C-30 -118 30 -118 46 -152C38 -104 14 -92 0 -92S-38 -104 -46 -152Z', f('#fff4dd'), o(3.4)) + K.p('M-62 0C-70 -40 -62 -80 -50 -88H50C62 -80 70 -40 62 0Z', f('#ea432f'), o()) + K.p('M-28 -52H28V-20Q0 -8 -28 -20Z', f('#ffbd3d'), o(3.4));
  // La tête : rondes oreilles, museau clair, petit calot.
  s += [-1, 1].map(g => K.ro(g * 62, -262, 25, N, o()) + K.ro(g * 62, -262, 12, N2, S)).join('') + K.p('M-78 -218C-78 -268 -42 -284 0 -284S78 -268 78 -218C78 -178 42 -158 0 -158S-78 -178 -78 -218Z', N, o()) + K.ov(0, -194, 38, 29, f('#e8c9a0'), o(3.4)) + K.p('M-14 -212Q0 -218 14 -212Q10 -198 0 -196Q-10 -198 -14 -212Z', nb ? '#111' : K.encre, S) + K.p('M0 -196V-188M-17 -188Q-8 -178 0 -188Q8 -178 17 -188', 'none', o(3.4));
  s += [-1, 1].map(g => K.ro(g * 34, -230, 11, '#ffffff', o(2.6)) + K.ro(g * 34 - 3, -227, 5.6, K.encre, S)).join('') + (nb ? '' : K.ro(-54, -200, 10, '#ff8a6a', 'stroke="none" opacity=".6"') + K.ro(54, -200, 10, '#ff8a6a', 'stroke="none" opacity=".6"')) + K.p('M-46 -274C-52 -312 -30 -322 0 -322S52 -312 46 -274Q0 -290 -46 -274Z', f('#ffffff'), o()) + K.p('M-47 -276Q0 -292 47 -276L46 -290Q0 -306 -46 -290Z', f('#5fd3bf', '#dddddd'), o(3.4));
  // Le réchaud, les flammes, le wok : les nouilles sautent.
  s += K.g(-104, 0, K.r(-66, -46, 132, 50, f('#4b5578', '#ffffff'), 6, o()) + K.p('M-46 -46C-62 -66 -40 -78 -36 -96C-22 -84 -22 -70 -18 -62C-10 -82 -6 -90 0 -104C10 -88 14 -76 16 -62C24 -72 26 -82 34 -94C44 -74 60 -62 46 -46Z', f('#ffbd3d'), o(3.6)) + (nb ? '' : K.p('M-24 -40C-30 -54 -20 -60 -16 -70C-8 -60 -6 -56 0 -66C6 -56 10 -58 18 -68C22 -56 30 -52 24 -40Z', '#ea432f', S)));
  s += tube('M-60 -148Q-22 -96 -20 -124', 34, N) + K.p('M-30 -116L20 -146', 'none', o(15)) + K.p('M-26 -118L18 -145', 'none', K.o(7, '', f('#e0a95c'))) + K.g(-104, -92, K.p('M-80 -22Q0 -8 80 -22C72 20 36 34 0 34S-72 20 -80 -22Z', f('#565f7d', '#cccccc'), o()) + K.p('M-80 -22Q0 -38 80 -22Q0 -8 -80 -22Z', f('#7a84a5', '#eeeeee'), o(3.4)));
  s += K.ro(-18, -126, 17, N, o(3.4));
  const nouille = (d) => K.p(d, 'none', o(10)) + K.p(d, 'none', K.o(4.6, '', f('#ffdf8e')));
  s += K.g(-104, -118, nouille('M-40 -4C-54 -40 -10 -40 -26 -74S-60 -110 -30 -118') + nouille('M-8 -6C-22 -36 20 -48 4 -82') + nouille('M34 -6C50 -34 12 -60 40 -96')) + K.g(-150, -260, K.ico('shrimp', 0, 0, 46, { cerne: K.encre, ce: 3, a: -20 })) + K.g(-84, -236, K.ico('leafy-green', 0, 0, 40, { cerne: K.encre, ce: 3, a: 30 }));
  return s; }

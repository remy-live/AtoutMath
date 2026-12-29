// L'HORLOGE DES RESTES — un cadran de 24 heures, l'aiguille sur 7 h. « Dans 100 heures ? » : 100 = 24 × 4 + 4, quatre tours pour rien, puis 4 heures de plus : 11 h. La lettre de l'heure est sur le cadran.
// Les pièges : lire la lettre du reste sans partir de 7 h (4 h au lieu de 11 h) ; compter la case de départ ; ne pas passer minuit (7 + 20 = 27, donc 3 h).
// Unicité : verifier() avance d'heure en heure sur le cadran DESSINÉ, et contrôle avec la division euclidienne. Les lettres des erreurs (reste seul, une heure de trop ou de moins, demi-tour) ne donnent aucun autre mot (dictionnaire).
import { RIEN, alea, casesA, crayon, etoile, euclide, suite, vers } from '../outils-6-06.mjs';
const DEPART = 7, DELAIS = [30, 50, 82, 100, 140], CADRAN = [...'ARLEUITIROVGBSTCPNHSMDLA'], O = [525, 806];
const angle = (h) => h * 15 - 90, arrivee = (d) => { let h = DEPART; for (let i = 0; i < d; i++) h = (h + 1) % CADRAN.length; const { r } = euclide(d, CADRAN.length); if ((DEPART + r) % 24 !== h) throw new Error('la division dit autre chose'); return h; };
export default { nom: 'L’horloge des restes', reponse: 'SONGE', dur: 2, maths: ['le sens du reste', 'division euclidienne par 24'], mecanisme: 'des tours entiers, puis le reste', monde: 'un vieux clocher sous la lune, son cadran de 24 heures et un hibou insomniaque', source: '6e, chapitre 6',
  police: 'dm-sans', polices: ['metamorphous'], C: { encre: '#150e38', nuit: '#2c2168', nuit2: '#4a3a97', pierre: '#8c7cc9', pierre2: '#a799dc', or: '#ffc64f', creme: '#fff7e2', hibou: '#c0703d', corr: '#e01f5f' },
  NB: { nuit: '#ffffff', nuit2: '#ffffff', pierre: '#ffffff', pierre2: '#eeeeee', or: '#ffffff', creme: '#ffffff', hibou: '#c9c9c9' },
  consigne: 'Il est 7 h. L’aiguille fait un tour en 24 h. Quelle heure sera-t-il dans 30 h, dans 50 h… ? Écris la lettre de cette heure.',
  pouce: 'En 100 heures, combien de tours entiers ? Et combien d’heures en plus ?',
  verifier: () => { if (CADRAN.length !== 24) throw new Error('un jour a 24 heures'); return DELAIS.map(d => CADRAN[arrivee(d)]).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, ME = 'metamorphous', { F, Fr, Fv, Fq, C, D } = crayon(K, 4), n1 = K.n1, CL = nb ? '#111' : c('creme');
    // ── La nuit, la lune, les étoiles, les toits du bourg. ──
    let s = K.fond(nb ? '#fff' : K.degrade('nuit', [[0, '#1d1550'], [.55, '#3a2b85'], [1, '#6a4fae']]));
    s += C(suite(80, i => { const q = alea(i + 2), x = q(10, 1040), y = q(10, 900); if (x < 715 && y < 440) return ''; return i % 5 ? K.ro(x, y, q(1.6, 3.4), '#fff3cf', RIEN) : K.p(etoile(x, y, q(8, 13), 4, .3), '#ffe29a', RIEN); }).join('') + K.ro(150, 560, 210, K.degrade('halo', [[0, '#fff3cf', .5], [1, '#fff3cf', 0]], 'rond'), RIEN) + K.ro(96, 548, 74, '#fff3cf', RIEN) + K.ro(74, 530, 12, '#ecd9a5', RIEN) + K.ro(112, 572, 17, '#ecd9a5', RIEN) + K.ro(120, 520, 8, '#ecd9a5', RIEN));
    s += [[-20, 1130, 150], [896, 1090, 190]].map(([x, y, w], i) => Fq(x, y, w, 260, nb ? '#fff' : '#3a2b85', 0) + F(`M${x - 18} ${y + 6}L${x + w / 2} ${y - 96}L${x + w + 18} ${y + 6}Z`, nb ? '#eee' : '#251a5c', '#eeeeee') + Fq(x + w / 2 - 20, y + 34, 40, 50, i ? c('or') : c('or'), 4) + K.p(`M${x + w / 2} ${y + 34}v50M${x + w / 2 - 20} ${y + 59}h40`, 'none', K.o(3))).join('');
    // ── Le clocher : la pierre, la corniche où veille le hibou. ──
    s += F('M150 470H900V1330H150Z', c('pierre'), '#ffffff') + C(suite(11, i => suite(6, k => K.r(160 + k * 128 - (i % 2) * 60, 480 + i * 78, 118, 68, (i * 5 + k * 3) % 7 < 3 ? '#9788d2' : '#8374c2', 8, RIEN)).join('')).join('').replace(/<rect/g, '<rect clip-path="url(#' + K.def('mur', id => `<clipPath id="${id}"><rect x="152" y="472" width="746" height="856"/></clipPath>`) + ')"')) + K.p('M150 470V1330M900 470V1330', 'none', K.o(4));
    s += Fq(122, 440, 806, 36, c('pierre2'), 6, '#eeeeee');
    s += K.g(846, 442, hibou(K));
    // ── Le titre, la consigne. ──
    const titre = (x, y, t, z) => K.t(x, y, t, z, { F: ME, a: 'start', f: nb ? '#111' : c('or'), halo: nb ? '#fff' : '#150e38', he: 14 });
    s += titre(66, 92, 'L’horloge', 78) + titre(66, 194, 'des restes', 78);
    s += Fr(560, 194, 38, nb ? '#fff' : c('nuit2'), '#ffffff') + K.t(560, 196, K.n, 40, { w: 700, f: CL }) + K.points(520, 92, { pas: 44, signe: (x, y, p) => lune(K, x, y, p) });
    s += K.consigne(66, 242, 640, 194, { z: 42, w: 500, lh: 1.13, v: 'center', f: CL });
    // ── Le cadran : 24 heures, 24 lettres. ──
    const P = (h, r) => vers(O, angle(h), r);
    s += C(K.ro(O[0] + 6, O[1] + 10, 366, '#150e38', 'stroke="none" opacity=".35"')) + K.ro(...O, 362, c('or'), K.o(5)) + K.ro(...O, 350, c('creme'), K.o(4)) + K.ro(...O, 212, nb ? '#fff' : '#ffe9b5', K.o(4));
    s += C(K.p(`M${P(18, 212).map(n1)}A212 212 0 0 1 ${P(6, 212).map(n1)}Z`, '#cfc4f0', 'stroke="none" opacity=".65"') + K.ro(...O, 212, 'none', K.o(4)));
    s += CADRAN.map((l, h) => { const [x, y] = P(h, 305), [u, v] = P(h, 242), a = P(h, 212), b = P(h, h % 6 ? 200 : 190); return K.p(`M${a.map(n1)}L${b.map(n1)}`, 'none', K.o(h % 6 ? 4 : 7)) + K.ro(x, y, 34, '#ffffff', K.o(3.6)) + K.t(x, y + 2, l, 46, { w: 700 }) + K.t(u, v + 2, h, 36, { w: 700, f: nb ? '#111' : '#5a2f8c' }); }).join('');
    // Au milieu, le soleil qui bâille ; l'aiguille pointe 7 h.
    s += K.g(...O, visage(K));
    const A = angle(DEPART), pt = vers(O, A, 196), q1 = vers(vers(O, A, 150), A + 90, 20), q2 = vers(vers(O, A, 150), A - 90, 20), r1 = vers(O, A + 90, 9), r2 = vers(O, A - 90, 9), s1 = vers(vers(O, A, 150), A + 90, 7), s2 = vers(vers(O, A, 150), A - 90, 7), LI = (...L) => 'M' + L.map(p => p.map(n1).join(' ')).join('L') + 'Z';
    s += K.p(LI(r1, s1, q1, pt, q2, s2, r2), nb ? '#111' : '#e0483f', K.o(4)) + K.ro(...O, 17, c('or'), K.o(4));
    s += K.corr(DELAIS.map(d => { const h = arrivee(d); return K.ro(...P(h, 305), 38, 'none', K.o(8, '', K.ROUGE)); }).join(''));
    // ── Cinq fenêtres allumées : les cases. ──
    s += Fq(-40, 1222, 1130, 420, nb ? '#fff' : '#251a5c', 0) + C(K.r(-40, 1222, 1130, 12, '#4a3a97', 0, RIEN));
    const L = suite(5, i => [101 + i * 178, 1338]);
    s += L.map(([x, y], i) => K.p(`M${x - 14} ${y + 136}V${y - 40}Q${x - 14} ${y - 100} ${x + 68} ${y - 100}T${x + 150} ${y - 40}V${y + 136}Z`, nb ? '#ffffff' : '#7465b8', K.o(4)) + K.t(x + 68, y - 60, 'dans', 38, { w: 600, f: CL }) + K.t(x + 68, y - 23, `${DELAIS[i]} h`, 42, { w: 700, f: CL })).join('');
    s += casesA(K, L.map(([x, y]) => [x + 10, y + 4]), { cote: 116, z: 90, dessin: (x, y, k) => K.r(x - 7, y - 3, k + 14, k + 10, c('or'), 6, K.o(4)) + K.r(x, y, k, k, '#fff', 4, K.o(3.4)) });
    return s + K.pied({ z: 21, w: 500, f: CL }); },
  etapes: ['Chaque tour complet ramène à 7 h : seul le reste compte.', '30 = 24 × 1 + 6, donc 13 h (S). 50 = 24 × 2 + 2, donc 9 h (O). 82 = 24 × 3 + 10, donc 17 h (N). 100 = 24 × 4 + 4, donc 11 h (G).', '140 = 24 × 5 + 20, et 7 + 20 = 27 : on passe minuit, il sera 3 h (E).', 'Et peut-être, enfin, un SONGE.'] };
/** Un croissant de lune pour la difficulté. */
function lune(K, x, y, p) { return K.p(`M${x + 6} ${y - 18}A19 19 0 1 0 ${x + 6} ${y + 18}A15 15 0 1 1 ${x + 6} ${y - 18}Z`, p ? (K.nb ? '#444' : K.c('or')) : K.nb ? '#fff' : '#2c2168', K.o(3, '', K.nb ? '#111' : K.c('or'))); }
/** Le soleil du cadran, qui bâille : il n'est que 7 h. */
function visage(K) { const nb = K.nb, o = (e = 4) => K.o(e, '', nb ? '#999' : '#c98a2e'); return K.ro(0, 0, 118, nb ? '#fff' : '#fff7e2', o(5)) + suite(16, i => { const a = vers([0, 0], i * 22.5, 132), b = vers([0, 0], i * 22.5, i % 2 ? 146 : 160); return K.p(`M${a.map(K.n1)}L${b.map(K.n1)}`, 'none', o(6)); }).join('') + [-1, 1].map(g => K.p(`M${g * 44 - 20} -34q20 16 40 0`, 'none', o(6))).join('') + K.ov(0, 58, 20, 26, nb ? '#eee' : '#e9b04a', o()) + (nb ? '' : K.ro(-70, 14, 15, '#ffb48a', 'stroke="none" opacity=".6"') + K.ro(70, 14, 15, '#ffb48a', 'stroke="none" opacity=".6"')); }
/** Le hibou insomniaque : bonnet de nuit, yeux grands ouverts, tasse de lait chaud ; ses pattes en (0, 0), haut de 360. */
function hibou(K) { const nb = K.nb, c = K.c, o = (e = 4) => K.o(e), H = c('hibou'), H2 = nb ? '#ffffff' : '#f0c08a', H3 = nb ? '#aaaaaa' : '#8f4c28', R = nb ? '#dddddd' : '#5ec4c8';
  let s = K.p('M-116 -120C-124 -230 -70 -262 0 -262S124 -230 116 -120C112 -40 64 -2 0 -2S-112 -40 -116 -120Z', H, o()) + K.p('M-70 -96C-70 -146 70 -146 70 -96C70 -36 38 -10 0 -10S-70 -36 -70 -96Z', H2, o(3.4)) + suite(3, r => suite(4 - (r === 2 ? 1 : 0), k => K.p(`M${-54 + k * 28 + (r === 2 ? 14 : 0)} ${-84 + r * 24}q13 15 26 0`, 'none', K.o(3.4, '', H3))).join('')).join('');
  s += K.p('M-92 -232L-118 -284L-54 -256ZM92 -232L118 -284L54 -256Z', H, o());
  // Les deux disques du visage, les yeux qui ne se ferment plus, les cernes.
  s += [-1, 1].map(g => K.ro(g * 46, -186, 53, H2, o(3.6))).join('') + [-1, 1].map(g => (nb ? '' : K.p(`M${g * 46 - 36} -164q36 34 72 0q-36 14 -72 0Z`, '#b48bbf', 'stroke="none" opacity=".8"')) + K.ro(g * 46, -190, 35, '#ffffff', o()) + K.ro(g * 46, -190, 25, nb ? '#fff' : '#ffc64f', o(3)) + K.ro(g * 46, -190, 11, K.encre, RIEN) + K.ro(g * 46 + 5, -196, 4, '#ffffff', RIEN) + K.p(`M${g * 46 - g * 33} -198l${g * 7} 4M${g * 46 - g * 32} -182l${g * 7} -2M${g * 46 + g * 33} -198l${g * -7} 4`, 'none', K.o(2, '', nb ? '#888' : '#e0483f'))).join('') + K.p('M-13 -170Q0 -184 13 -170L0 -144Z', nb ? '#fff' : '#ffb13d', o(3.4)) + K.p('M-30 -142q30 14 60 0', 'none', o(0.1)) + K.p('M-38 -148q18 12 36 6M38 -148q-18 12 -36 6', 'none', o(0.1));
  // Le bonnet de nuit.
  s += K.p('M-74 -240C-70 -310 -10 -350 58 -340C112 -332 146 -290 140 -244C126 -276 100 -290 78 -284C86 -268 82 -254 74 -240Q0 -276 -74 -240Z', R, o()) + (nb ? K.p('M-30 -306L-18 -262M22 -338L34 -262M78 -334L78 -284', 'none', o(3)) : K.dans('bonnet', '<path d="M-74 -240C-70 -310 -10 -350 58 -340C112 -332 146 -290 140 -244C126 -276 100 -290 78 -284C86 -268 82 -254 74 -240Q0 -276 -74 -240Z"/>', K.p('M-46 -320L-32 -240M-4 -350L8 -250M40 -356L46 -246M84 -350L92 -270M124 -320L118 -270', 'none', K.o(13, '', '#fff7e2'))) + K.p('M-74 -240C-70 -310 -10 -350 58 -340C112 -332 146 -290 140 -244C126 -276 100 -290 78 -284C86 -268 82 -254 74 -240Q0 -276 -74 -240Z', 'none', o())) + K.p('M-80 -236Q0 -278 80 -236L78 -220Q0 -258 -78 -220Z', '#ffffff', o()) + K.ro(140, -232, 17, '#ffffff', o());
  // Les ailes, la tasse qui fume, les pattes.
  s += K.p('M-112 -140C-140 -96 -124 -44 -78 -36C-60 -40 -52 -58 -62 -72C-84 -84 -98 -104 -112 -140Z', H, o()) + K.p('M-108 -92q10 26 32 38', 'none', K.o(3.4, '', H3)) + K.p('M112 -140C140 -96 124 -40 90 -14C82 -40 88 -80 112 -140Z', H, o()) + K.g(-46, -66, K.p('M-26 -26H26V10Q26 26 10 26H-10Q-26 26 -26 10Z', '#ffffff', o()) + K.p('M26 -16C48 -18 48 14 26 12', 'none', o()) + K.p('M-10 -40q-8 -10 0 -20M10 -40q8 -10 0 -20', 'none', K.o(3.4, '', nb ? '#999' : '#fff7e2')) + K.p('M-26 -12H26', 'none', K.o(5, '', nb ? '#777' : '#e0483f')));
  return s + [-1, 1].map(g => K.p(`M${g * 34 - 20} 2q0 -18 10 -18t10 14q0 -14 10 -14t10 18Z`, nb ? '#fff' : '#ffb13d', o(3.4))).join(''); }

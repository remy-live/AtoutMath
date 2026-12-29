// LES PERLES DE BABYLONE — six durées en secondes à changer en heures, minutes, secondes : deux divisions euclidiennes par 60 à la suite, où l'on garde les RESTES. La première ligne est faite, la deuxième calculée : restent quatre lignes, un quart d'heure. Il faut ensuite reconnaître la durée sur une tablette, écrite en clous (1) et en chevrons (10).
// Les pièges : lire les minutes à la place des secondes (trois tablettes échangent les deux restes) ; diviser par 100 ; oublier la seconde division.
// Unicité : verifier() compte les clous et les chevrons DESSINÉS sur chaque tablette, en fait des secondes, et exige une seule tablette par durée. Aucun autre mot avec les tablettes échangées (dictionnaire).
import { RIEN, crayon, etoile, euclide, mil, seul, suite, tube, yeux } from '../outils-6-06.mjs';
const DUREES = [3725, 7384, 4331, 11523, 9012, 10941];
const TABLETTES = [['I', 1, 12, 11], ['S', 2, 4, 3], ['E', 3, 2, 21], ['Q', 3, 12, 3], ['B', 1, 2, 5], ['U', 2, 30, 12], ['N', 3, 3, 12], ['R', 2, 3, 4], ['L', 1, 11, 12]];
/** Un nombre de 1 à 59 à la babylonienne : la liste de ses signes, [type, x, y], dans une boîte haute de 54. */
const signes = (n) => { const { q: d, r: u } = euclide(n, 10), L = suite(d, i => ['chevron', i * 21, 0]), x0 = d * 21 + (d ? 3 : 0); suite(u, i => L.push(['clou', x0 + (i % 3) * 16, Math.floor(i / 3) * 27 + (u > 3 ? 0 : 13)])); return L; };
const large = (n) => { const { q: d, r: u } = euclide(n, 10); return d * 21 + (d && u ? 3 : 0) + Math.min(3, u) * 16; };
const lit = (n) => signes(n).reduce((a, [t]) => a + (t === 'clou' ? 1 : 10), 0);
const secondes = ([, h, m, s]) => (lit(h) * 60 + lit(m)) * 60 + lit(s);
const change = (d) => { const { q: min, r: s } = euclide(d, 60), { q: h, r: m } = euclide(min, 60); return { min, s, h, m }; };
export default { nom: 'Les perles de Babylone', reponse: 'BRIQUE', dur: 3, maths: ['divisions euclidiennes successives par 60', 'heures, minutes, secondes'], mecanisme: 'des secondes aux clous et aux chevrons', monde: 'une école de scribes au pied des briques bleues de Babylone, un taureau à barbe frisée pour maître', source: '6e, chapitre 6',
  police: 'overpass', polices: ['caesar-dressing'], C: { encre: '#1b1740', bleu: '#2348ab', bleu2: '#3560cb', or: '#f5b83f', argile: '#dd9565', argile2: '#efb88c', sable: '#fae3b8', blanc: '#ffffff', corr: '#c4162f' },
  NB: { bleu: '#ffffff', bleu2: '#ffffff', or: '#ffffff', argile: '#eeeeee', argile2: '#ffffff', sable: '#ffffff' },
  consigne: 'Change les secondes en heures : divise par 60, deux fois, et garde les restes. Trouve la tablette de même durée, puis écris sa lettre au bout de la ligne.',
  pouce: 'Divise par 60 : le reste, ce sont les secondes. Et le quotient, qu’en fais-tu ?',
  verifier: () => DUREES.map(d => { const { min, s, h, m } = change(d); if (min * 60 + s !== d || (h * 60 + m) * 60 + s !== d) throw new Error('mal changé'); return seul(TABLETTES, t => secondes(t) === d, `${d} s`)[0]; }).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, CD = 'caesar-dressing', { F, Fr, Fv, Fq, C, D } = crayon(K, 4), n1 = K.n1, CL = nb ? '#111' : '#ffffff';
    // ── La muraille de briques bleues, ses rosaces, ses créneaux d'or. ──
    let s = K.fond(nb ? '#fff' : c('bleu')) + C(K.r(-40, -40, 1130, 430, K.motif('emaux', 104, 52, '<rect width="104" height="52" fill="#2348ab"/><rect x="2" y="2" width="100" height="22" rx="3" fill="#2a53bd"/><rect x="-50" y="28" width="100" height="22" rx="3" fill="#2f5ac6"/><rect x="54" y="28" width="100" height="22" rx="3" fill="#274eb4"/>'), 0, RIEN));
    s += K.t(66, 88, 'Les perles de Babylone', 74, { F: CD, a: 'start', f: nb ? '#111' : c('or'), halo: nb ? '#fff' : '#1b1740', he: 14 });
    s += K.g(868, 366, maitre(K), .84) + K.ro(97, 324, 28, nb ? '#fff' : '#17307c', K.o(4, '', nb ? '#111' : c('or'))) + K.t(97, 327, K.n, 36, { w: 700, f: CL }) + K.points(160, 325, { pas: 52, signe: (x, y, p) => K.p(etoile(x, y, 22, 8, .62), p ? (nb ? '#555' : c('or')) : nb ? '#fff' : '#17307c', K.o(3.4, '', nb ? '#111' : c('or'))) + K.ro(x, y, 6, nb ? '#fff' : '#17307c', RIEN) });
    s += K.consigne(66, 128, 650, 164, { z: 33, w: 600, lh: 1.2, v: 'center', f: CL });
    // ── Le sable de la cour, bordé de rosaces. ──
    s += Fq(-40, 362, 1130, 1240, c('sable'), 0) + C(K.r(-40, 362, 1130, 1240, K.motif('sable', 40, 40, '<circle cx="8" cy="10" r="1.8" fill="#e9c98f"/><circle cx="28" cy="30" r="1.4" fill="#e9c98f"/>'), 0, RIEN)) + Fq(-40, 358, 1130, 52, nb ? '#fff' : '#17307c', 0);
    // Le rappel : les perles s'échangent, les signes se comptent.
    const perle = (x, r, f) => K.ro(x, 384, r, f, K.o(3.4)) + (nb ? '' : K.ro(x - r * .3, 384 - r * .35, r * .24, '#ffffff', RIEN));
    s += perle(82, 9, nb ? '#fff' : '#9fd8e8') + K.t(104, 386, '60 s = 1 min', 32, { w: 700, a: 'start', f: CL }) + perle(304, 14, nb ? '#ddd' : '#38b3a6') + perle(362, 14, nb ? '#ddd' : '#38b3a6') + K.t(386, 386, '60 min = 1 h', 32, { w: 700, a: 'start', f: CL }) + perle(596, 19, nb ? '#bbb' : c('or')) + K.p('M333 366V402M646 366V402', 'none', K.o(3, '', CL));
    s += K.g(692, 368, signe(K, 'clou', nb ? '#111' : c('or')), 1.25) + K.t(722, 386, '= 1', 32, { w: 700, a: 'start', f: CL }) + K.g(834, 362, signe(K, 'chevron', nb ? '#111' : c('or')), .82) + K.t(868, 386, '= 10', 32, { w: 700, a: 'start', f: CL });
    // ── Les six lignes : on divise, on divise encore, on cherche la tablette. ──
    const Y = (i) => 454 + i * 80, champ = (x, y, w, v, vu) => K.r(x, y - 28, w, 56, '#ffffff', 9, K.o(3.4)) + (vu ? K.t(x + w / 2, y + 2, v, 40, { w: 700 }) : K.corr(K.t(x + w / 2, y + 2, v, 42, { w: 700, f: K.ROUGE })));
    let cases = '';
    DUREES.forEach((d, i) => { const y = Y(i), { min, s: sec, h, m } = change(d), vu = !i, fait = i < 2, u = (x, t) => K.t(x, y + 2, t, 34, { w: 700, a: 'start' });
      s += Fq(58, y - 37, 890, 74, i % 2 ? c('argile') : c('argile2'), 14, '#ffffff', 3.6);
      s += K.t(240, y + 2, `${mil(d)} s`, 40, { w: 700, a: 'end' }) + u(258, '=') + champ(286, y, 88, min, fait) + u(382, 'min') + champ(450, y, 66, sec, fait) + u(524, 's') + u(556, '=') + champ(584, y, 50, h, fait) + u(641, 'h') + champ(670, y, 66, m, fait) + u(743, 'min') + champ(811, y, 66, sec, fait) + u(884, 's');
      cases += K.r(908, y - 38, 78, 76, '#ffffff', 10, K.o(4.6)) + (vu ? K.t(947, y + 3, 'B', 56, { w: 700 }) : K.corr(K.t(947, y + 3, K.P.reponse[i], 58, { w: 700, f: K.ROUGE }))); });
    s += `<g class="cases">${cases}</g>`;
    // ── Les neuf tablettes d'argile. ──
    TABLETTES.forEach((t, i) => { const x = 66 + (i % 3) * 311, y = 908 + (i / 3 | 0) * 112, W = 296, H = 104, pos = DUREES.findIndex(d => secondes(t) === d);
      s += C(K.g(4, 6, K.p(`M${x + 14} ${y}Q${x + W / 2} ${y - 6} ${x + W - 14} ${y}Q${x + W + 5} ${y + H / 2} ${x + W - 14} ${y + H}Q${x + W / 2} ${y + H + 6} ${x + 14} ${y + H}Q${x - 5} ${y + H / 2} ${x + 14} ${y}Z`, '#b9713f', 'stroke="none" opacity=".45"'))) + F(`M${x + 14} ${y}Q${x + W / 2} ${y - 6} ${x + W - 14} ${y}Q${x + W + 5} ${y + H / 2} ${x + W - 14} ${y + H}Q${x + W / 2} ${y + H + 6} ${x + 14} ${y + H}Q${x - 5} ${y + H / 2} ${x + 14} ${y}Z`, c('argile2'), '#ffffff');
      s += K.ro(x + 38, y + H / 2, 28, '#ffffff', K.o(3.6)) + K.t(x + 38, y + H / 2 + 3, t[0], 40, { w: 700 });
      [[71, 62], [133, 80], [213, 76]].forEach(([dx, w], k) => { const n = t[k + 1]; s += K.p(`M${x + dx} ${y + 6}V${y + H - 6}`, 'none', K.o(2.6, 'stroke-dasharray="6 8"')) + signes(n).map(([q, a, b]) => K.g(x + dx + w / 2 - large(n) / 2 + a, y + 9 + b, signe(K, q))).join('') + K.t(x + dx + w / 2, y + H - 17, ['h', 'min', 's'][k], 28, { w: 600 }); });
      if (pos >= 0) s += K.corr(K.p(`M${x + 14} ${y}Q${x + W / 2} ${y - 6} ${x + W - 14} ${y}Q${x + W + 5} ${y + H / 2} ${x + W - 14} ${y + H}Q${x + W / 2} ${y + H + 6} ${x + 14} ${y + H}Q${x - 5} ${y + H / 2} ${x + 14} ${y}Z`, 'none', K.o(7, '', K.ROUGE))); });
    // ── Le brouillon : une tablette encore lisse, et l'élève qui rêve. ──
    s += Fq(66, 1252, 918, 236, nb ? '#fff' : '#fff7e6', 16) + K.t(84, 1276, 'brouillon', 28, { a: 'start', w: 500 }) + K.g(918, 1486, eleve(K));
    return s + K.pied({ z: 21, w: 500 }); },
  etapes: ['7 384 s, c’est déjà fait : 2 h 3 min 4 s (R).', '4 331 = 60 × 72 + 11, donc 1 h 12 min 11 s (I). 11 523 = 60 × 192 + 3, donc 3 h 12 min 3 s (Q).', '9 012 = 60 × 150 + 12, donc 2 h 30 min 12 s (U). 10 941 = 60 × 182 + 21, donc 3 h 2 min 21 s (E).', 'De quoi bâtir une muraille, BRIQUE par BRIQUE.'] };
/** Un clou (1) ou un chevron (10), son coin haut gauche en (0, 0). */
function signe(K, t, f = K.encre) { return t === 'clou' ? K.p('M0 1H13L8.4 9L7.4 25H5.6L4.6 9Z', f, `stroke="${f}" stroke-width="1" stroke-linejoin="round"`) : K.p('M17 6L1 27L17 48L12 27Z', f, `stroke="${f}" stroke-width="2.4" stroke-linejoin="round"`); }
/** Le maître : un taureau à la barbe frisée, tiare à cornes, roseau taillé et tablette ; le bas en (0, 0), haut de 290. */
function maitre(K) { const nb = K.nb, o = (e = 4) => K.o(e), O = K.c('or'), P = nb ? '#dddddd' : '#c98352', P2 = nb ? '#ffffff' : '#f3cfa5', B = nb ? '#777777' : '#2a2350', T = nb ? '#ffffff' : '#38b3a6';
  let s = K.p('M-120 0C-126 -60 -92 -92 -58 -96H58C92 -92 126 -60 120 0Z', T, o()) + K.p('M-120 0C-122 -26 -114 -48 -104 -62M120 0C122 -26 114 -48 104 -62', 'none', o(8)) + suite(7, i => K.ro(-102 + i * 34, -8, 7, O, o(2.6))).join('');
  // Les cornes, les oreilles, la tiare.
  s += [-1, 1].map(g => K.p(`M${g * 46} -206C${g * 84} -204 ${g * 106} -226 ${g * 98} -262C${g * 128} -230 ${g * 112} -178 ${g * 52} -180Z`, nb ? '#fff' : '#fff3d9', o()) + K.p(`M${g * 56} -180C${g * 92} -188 ${g * 112} -174 ${g * 118} -156C${g * 92} -146 ${g * 68} -150 ${g * 56} -160Z`, P, o())).join('');
  s += K.p('M-60 -196C-62 -240 62 -240 60 -196L48 -110Q0 -84 -48 -110Z', P, o()) + K.p('M-44 -222L-34 -286Q0 -300 34 -286L44 -222Q0 -240 -44 -222Z', O, o()) + K.p('M-38 -258Q0 -272 38 -258', 'none', o(3.4)) + suite(3, i => K.ro(-20 + i * 20, -272 - (i === 1 ? 4 : 0), 5, nb ? '#fff' : '#2348ab', o(2.2))).join('') + suite(5, i => K.ro(-32 + i * 16, -240 - (2 - Math.abs(i - 2)) * 3, 4.4, nb ? '#fff' : '#d9443a', o(2))).join('');
  // La barbe : des rangs de boucles bien serrées.
  s += K.p('M-52 -122C-60 -70 -52 -24 -46 -8Q0 8 46 -8C52 -24 60 -70 52 -122Z', B, o()) + suite(4, r => suite(6 - (r > 2 ? 1 : 0), i => { const n = 6 - (r > 2 ? 1 : 0), x = (i - (n - 1) / 2) * 17, y = -92 + r * 24; return K.p(`M${K.n1(x - 7)} ${y + 5}a7.4 7.4 0 1 1 8 5q-5 -1 -4 -5q2 -3 4 0`, 'none', K.o(2.4, '', nb ? '#ffffff' : '#7b6fc0')); }).join('')).join('');
  s += K.p('M-46 -128C-46 -158 46 -158 46 -128C46 -104 24 -98 0 -98S-46 -104 -46 -128Z', P2, o()) + [-1, 1].map(g => K.ov(g * 18, -132, 6, 8, K.encre, RIEN)).join('') + K.p('M-13 -124C-15 -100 15 -100 13 -124', 'none', K.o(8)) + K.p('M-13 -124C-15 -100 15 -100 13 -124', 'none', K.o(3.6, '', O)) + yeux(K, 0, -180, 28, 12, -.7, .4) + K.p('M-46 -198q18 -10 32 -2M46 -198q-18 -10 -32 -2', 'none', o(6));
  // Le roseau dans une main, la tablette dans l'autre.
  s += tube(K, 'M-98 -58C-140 -60 -148 -92 -134 -116', 30, T) + K.p('M-168 -182L-112 -96', 'none', K.o(12)) + K.p('M-168 -182L-112 -96', 'none', K.o(5, '', nb ? '#fff' : '#f5b83f')) + K.p('M-152 -124C-152 -142 -124 -146 -118 -130C-112 -112 -126 -102 -138 -104Q-152 -108 -152 -124Z', B, o(3.6));
  return s + K.g(94, -28, K.p('M-38 -44Q0 -50 38 -44Q44 0 38 44Q0 50 -38 44Q-44 0 -38 -44Z', nb ? '#eee' : '#dd9565', o()) + [[-24, -34], [-4, -34], [14, -34], [-24, -4]].map(([x, y]) => K.g(x, y, signe(K, 'clou'))).join('') + K.g(6, -8, signe(K, 'chevron')) + K.p('M-46 12C-50 -4 -26 -8 -22 4C-20 18 -40 26 -46 12Z', B, o(3.4)), 1, 6); }
/** L'élève : un petit veau qui tire la langue ; le bas en (0, 0), haut de 140. */
function eleve(K) { const nb = K.nb, o = (e = 3.6) => K.o(e), P = nb ? '#ffffff' : '#fff3e2', T = nb ? '#cccccc' : '#8a5636';
  let s = K.p('M-56 0C-58 -34 -38 -46 -22 -48H22C38 -46 58 -34 56 0Z', nb ? '#ddd' : '#38b3a6', o()) + [-1, 1].map(g => K.p(`M${g * 30} -102C${g * 56} -112 ${g * 70} -98 ${g * 70} -84C${g * 52} -78 ${g * 36} -84 ${g * 30} -92Z`, T, o()) + K.p(`M${g * 18} -120q${g * 8} -12 ${g * 4} -20q${g * 14} 8 ${g * 8} 26Z`, nb ? '#fff' : '#f5b83f', o(3))).join('');
  s += K.p('M-36 -92C-40 -130 40 -130 36 -92L30 -58Q0 -34 -30 -58Z', P, o()) + K.p('M4 -120C26 -124 38 -112 35 -90C22 -80 6 -88 4 -120Z', T, RIEN) + K.p('M-36 -92C-40 -130 40 -130 36 -92', 'none', o()) + K.p('M-32 -66C-32 -84 32 -84 32 -66C32 -48 16 -42 0 -42S-32 -48 -32 -66Z', nb ? '#eee' : '#f7b9a4', o()) + K.p('M3 -54C1 -30 22 -28 20 -55Z', nb ? '#ccc' : '#e5566d', o(3)) + K.p('M-18 -57Q0 -48 22 -56', 'none', o(3.4)) + [-1, 1].map(g => K.ov(g * 12, -70, 4, 4.6, K.encre, RIEN)).join('') + yeux(K, 0, -94, 18, 8.5, .3, -.8, { e: 2.6 });
  return s; }

// LA PAROI DES GECKOS — un défi : six relais, six petits problèmes à mettre en équation, puis à INTERPRÉTER. Une solution d'équation n'est pas toujours une réponse : une largeur de −1 m ou 5,4 pitons par sac n'existent pas ; et avec deux inconnues pour une seule égalité, il manque une donnée.
// Les pièges sont des pierres du pied de la paroi : 13 (« le double du 2e » écrit 2x + 4), 1 (le signe oublié), 1,5 (un demi-périmètre), 4 (Max ne reçoit rien), 3 (la durée au lieu de la hauteur), 28 (84 : 3), 5,4 et 6. Aucune des fausses suites ne fait un mot.
// Unicité : verifier() résout chaque équation exactement, applique la règle de sens du relais (longueur positive, nombre entier d'objets), et prouve pour le relais 5 qu'au moins deux prix différents conviennent.
import { crayon, casesA, cerne, exige, nb as ecrit, pastille, resous, RIEN, seul, signes, suite, titre } from '../outils-7-09.mjs';
const IMP = 'réponse impossible', MANQUE = 'il manque une donnée', E1 = '<sup>er</sup>', E2 = '<sup>e</sup>';
/** eq : l'équation ; sens(x) : la réponse a-t-elle un sens ? ; dit(x) : la réponse à la question posée. */
const RELAIS = [
  { t: `Une corde de 60 m est coupée en trois. Le 2${E2} morceau a 4 m de plus que le 1${E1}. Le 3${E2} est le double du 2${E2}. Longueur du 1${E1} ?`, eq: 'x + (x + 4) + 2(x + 4) = 60', sens: x => x > 0 },
  { t: 'La tente couvre un rectangle de 10 m de périmètre. Sa longueur a 7 m de plus que sa largeur. Quelle est sa largeur ?', eq: '2(x + x + 7) = 10', sens: x => x > 0 },
  { t: 'Lou a le triple des mousquetons de Max. Si elle lui en donne 8, ils en ont autant. Combien Max en avait-il ?', eq: '3x − 8 = x + 8', sens: x => x > 0 && Number.isInteger(x) },
  { t: 'Gus est à 20 m du sol et monte de 6 m par minute. Ria est à 50 m et descend de 4 m par minute. À quelle hauteur se croisent-ils ?', eq: '20 + 6x = 50 − 4x', sens: x => x > 0, dit: x => 20 + 6 * x },
  { t: 'Au refuge, 3 nuits et 2 repas coûtent 84 € en tout. Combien coûte une nuit ?', deux: [3, 2, 84] },
  { t: 'Cinq sacs, tous remplis pareil, et 3 pitons à part font 30 pitons en tout. Combien de pitons par sac ?', eq: '5x + 3 = 30', sens: x => x > 0 && Number.isInteger(x) }];
const PIERRES = [[1, 'A'], [1.5, 'O'], [3, 'R'], [4, 'S'], [5.4, 'T'], [6, 'N'], [8, 'G'], [12, 'L'], [13, 'P'], [28, 'I'], [35, 'C'], [38, 'U'], [IMP, 'E'], [MANQUE, 'M']];
const reponse = (r) => { if (r.deux) { const [a, b, c] = r.deux, L = suite(60, i => i + 1).filter(n => (c - a * n) > 0 && (c - a * n) % b === 0); exige(L.length > 1, 'plusieurs prix possibles'); return MANQUE; } const [n, d] = resous(r.eq), x = n / d; return r.sens(x) ? (r.dit ? r.dit(x) : x) : IMP; };
export default { nom: 'La paroi des geckos', reponse: 'LEGUME', dur: 3, maths: ['mettre en équation, résoudre, et interpréter la solution'], mecanisme: 'une solution parfois impossible', monde: 'une grande paroi de granit au soleil couchant, descendue en rappel par des geckos casqués', source: '4e, chapitre 9',
  police: 'dm-sans', polices: ['londrina-solid'], C: { encre: '#2a2440', ciel: '#ffc48a', roc: '#c9b6b0', roc2: '#b39c9c', roc3: '#ddcfc6', ombre: '#6d5f7d', gecko: '#35c79f', gecko2: '#ffa03c', corde: '#e8407a', papier: '#fffaf0', casque: '#ffd23f', pin: '#2f6b5a', corr: '#c4102c' },
  NB: { ciel: '#ffffff', roc: '#ffffff', roc2: '#ffffff', roc3: '#ffffff', ombre: '#ffffff', gecko: '#dddddd', gecko2: '#ffffff', corde: '#777777', papier: '#ffffff', casque: '#ffffff', pin: '#dddddd' },
  consigne: 'Descends en rappel, du relais 1 au relais 6. Mets chaque problème en équation et cherche sa réponse : elle peut être impossible, ou une donnée peut manquer. Au pied de la paroi, trouve sa lettre et écris-la.', pouce: 'Une largeur peut-elle être négative ? Et peut-on glisser une moitié de piton dans un sac ?',
  verifier: () => RELAIS.map(r => seul(PIERRES, p => p[0] === reponse(r), 'pierre')[1]).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { A, F, Fr, Fv, Fq, D, C, T } = crayon(K, 4), R = RELAIS.map(reponse);
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#ff9a76'], [.2, '#ffcf96'], [1, '#ffe6bd']], 90));
    // Le granit : trois pans à facettes, de longues fissures.
    s += C(K.p('M-40 210L60 120L150 170L330 96L520 150L700 60L860 20L1090 80V1640H-40Z', c('roc'), RIEN) + K.p('M700 60L860 20L1090 80V1640H880L930 900L820 520L860 260Z', c('roc2'), RIEN) + K.p('M-40 210L60 120L150 170L120 520L210 900L140 1640H-40Z', c('roc3'), RIEN) + K.p('M330 96L520 150L470 460L560 800L480 1200L540 1640H380L420 1000L340 560Z', c('roc3'), `${RIEN} opacity=".7"`)) + D('M250 420L280 640L236 900L300 1180M760 300L724 560L790 860L742 1180', 3, '#a08a8f', '#cccccc');
    s += titre(K, 66, 102, 'La paroi des geckos', 88, { F: 'londrina-solid', w: 900, a: 'start', f: c('papier'), bord: E, be: 18, ombre: E, dx: 5, dy: 7 });
    // La consigne, sur une carte de topo ; la corde qui part du sommet.
    s += corde('M960 -40V120C960 250 1016 250 1016 330V640C1016 690 34 640 34 700V1210');
    s += Fq(56, 162, 706, 188, c('papier'), 12) + K.consigne(74, 166, 674, 180, { z: 32, w: 500, lh: 1.08, v: 'center', css: 'letter-spacing:-.5px' });
    s += K.g(886, 222, gecko(c('gecko'), 1), .96, 8) + K.g(1016, 520, gecko(c('gecko2'), 0), .5, 4) + K.g(36, 940, gecko(c('gecko'), 0), .5, -6);
    s += Fr(798, 78, 38, c('casque')) + K.t(798, 81, K.n, 42, { w: 800 }) + signes(K, 868, 52, 34, (p) => F('M-13 12C-14 -16 14 -16 13 12Z', p ? c('casque') : c('papier'), p ? '#111111' : '#ffffff', 3) + F('M-15 12H15V17H-15Z', p ? c('casque') : c('papier'), p ? '#111111' : '#ffffff', 3) + D('M-4 -8V9M4 -8V9', 2.4, E, p ? '#ffffff' : '#111111'));
    s += [[14, 1], [1020, 1.15], [984, .8]].map(([x, k]) => K.g(x, 1238, F('M0 -100L-34 -44H-18L-44 0H44L18 -44H34Z', c('pin'), '#dddddd'), k)).join('');
    // ── Six relais : la fiche, et une dalle claire pour écrire. ──
    RELAIS.forEach((r, i) => { const y = 364 + i * 143, g = i % 2 === 0, x = g ? 56 : 386, bx = g ? 678 : 56;
      s += F(dalle(bx, y, 316, 133, i), c('papier'), '#ffffff', 3.4) + Fq(x, y, 608, 133, i % 2 && !nb ? '#fff0d6' : c('papier'), 10) + pastille(K, x + 36, y + 36, i + 1, 25, { f: E, t: '#ffffff', z: 36, garde: true }) + K.txt(x + 72, y + 4, 528, 126, r.t.replace(/<sup>(.*?)<\/sup>/g, '<span style="font-size:.62em;position:relative;top:-.42em;line-height:0">$1</span>'), { z: 28.6, w: 500, lh: 1.07, v: 'center', css: 'letter-spacing:-.5px' });
      if (i === 0) s += K.t(bx + 18, y + 24, 'brouillon', 28, { a: 'start', w: 500, f: nb ? '#666' : '#8a7a86' });
      s += K.corr(K.txt(bx + 12, y + (i ? 6 : 34), 292, i ? 121 : 96, SOL[i], { z: 28, w: 700, f: K.ROUGE, a: 'center', v: 'center', lh: 1.2 })); });
    // ── Le pied de la paroi : les pierres. ──
    s += A('M-40 1236Q300 1216 600 1232T1090 1222V1640H-40Z', nb ? '#fff' : '#6b5a78');
    const w = 74; s += PIERRES.slice(0, 12).map(([v, l], i) => { const x = 81 + i * w; return K.r(x, 1248, w, 78, i % 2 && !nb ? '#eadcd2' : '#ffffff', 0, K.o(3.4)) + K.t(x + w / 2, 1268, ecrit(v), 30, { w: 600 }) + K.t(x + w / 2, 1304, l, 36, { w: 800 }) + (R.includes(v) ? cerne(K, `M${x + 12} 1286h${w - 24}v36h${24 - w}Z`, 5) : ''); }).join('');
    s += PIERRES.slice(12).map(([v, l], i) => { const x = 81 + i * 424, L = i ? 464 : 414; return K.r(x, 1330, L, 48, '#ffffff', 8, K.o(3.4)) + K.t(x + 20, 1355, v, 31, { w: 600, a: 'start' }) + K.t(x + L - 34, 1355, l, 38, { w: 800 }) + cerne(K, `M${x + L - 58} 1335h48v38h-48Z`, 5); }).join('');
    const xs = suite(6, i => 122 + i * 148); s += xs.map((x, i) => pastille(K, x - 24, 1438, i + 1, 22, { f: c('casque'), z: 32 })).join('') + casesA(K, xs.map(x => [x + 6, 1394]), { cote: 90, rx: 12, z: 66, e: 4.6 });
    return s + K.pied({ w: 600, z: 18, f: nb ? '#111' : '#ffffff' });
    function corde(d) { return K.p(d, 'none', K.o(11)) + K.p(d, 'none', K.o(5.4, '', nb ? '#ffffff' : c('corde'))) + K.p(d, 'none', K.o(2, 'stroke-dasharray="6 10"')); }
    function dalle(x, y, l, H, g) { const q = [[8, 0], [l - 14, 4], [l, 26], [l - 6, H - 8], [l - 40, H], [20, H - 3], [0, H - 24], [4, 30]].map(([a, b], k) => [x + a + ((g * 7 + k * 5) % 9) - 4, y + b]); return 'M' + q.map(p => p.join(' ')).join('L') + 'Z'; }
    /** Un gecko vu de dos, agrippé à la paroi, casque et baudrier. La tête en haut ; 190 de haut. */
    function gecko(f, k) { const pate = (a, b, u, v) => T(`M${a} ${b}Q${u * .6 + a * .4} ${b} ${u} ${v}`, 13, f) + [-34, 0, 34].map(t => { const z = Math.atan2(v - b, u - a) + t * Math.PI / 180; return Fr(u + 15 * Math.cos(z), v + 15 * Math.sin(z), 6.5, f, '#dddddd', 3); }).join('');
      let g = T('M0 52C4 92 -34 96 -30 128C-26 150 6 146 6 128', 13, f) + pate(-20, -18, -66, -48) + pate(20, -18, 68, -34) + pate(-18, 38, -64, 62) + pate(18, 38, 66, 72);
      g += F('M-26 -30C-34 6 -28 60 0 66C28 60 34 6 26 -30Z', f) + F('M-34 -62C-40 -92 -16 -108 0 -108S40 -92 34 -62C30 -40 16 -30 0 -30S-30 -40 -34 -62Z', f) + [[-10, -6], [10, 10], [-8, 26], [6, -14], [8, 42]].map(([x, y]) => C(K.ro(x, y, 5, '#1f9478', RIEN))).join('');
      g += [-1, 1].map(d => Fr(d * 31, -72, 13, '#ffffff', '#ffffff', 3.4) + K.ro(d * 33, -75, 6, E, RIEN)).join('') + F('M-30 -80C-30 -124 30 -124 30 -80Q0 -92 -30 -80Z', c('casque')) + D('M-10 -112L-8 -88M10 -112L8 -88', 3) + D('M-10 -44q10 7 20 0', 3.4);
      return g + (k ? D('M-28 24Q0 34 28 24M-24 40Q0 50 24 40', 6, c('corde'), '#777777') : ''); } },
  etapes: ['Relais 1 : <i>x</i> + (<i>x</i> + 4) + 2(<i>x</i> + 4) = 60, 4<i>x</i> = 48, 12 m (L). Relais 2 : 4<i>x</i> + 14 = 10, <i>x</i> = −1, impossible (E). Relais 3 : 3<i>x</i> − 8 = <i>x</i> + 8, <i>x</i> = 8 (G).', 'Relais 4 : 20 + 6<i>x</i> = 50 − 4<i>x</i>, <i>x</i> = 3 minutes, donc 20 + 18 = 38 m (U). Relais 5 : deux prix inconnus, une seule égalité ; une nuit à 20 € et un repas à 12 €, ou bien 24 € et 6 €. Il manque une donnée (M). Relais 6 : 5<i>x</i> = 27, <i>x</i> = 5,4 pitons, impossible (E). Le mot est LEGUME.'] };
const SOL = ['4<i>x</i> + 12 = 60<br><i>x</i> = 12', '4<i>x</i> + 14 = 10<br><i>x</i> = −1, impossible', '3<i>x</i> − 8 = <i>x</i> + 8<br><i>x</i> = 8', '20 + 6<i>x</i> = 50 − 4<i>x</i><br><i>x</i> = 3, hauteur 38 m', '20 € et 12 €, ou<br>24 € et 6 €, ou…', '5<i>x</i> + 3 = 30<br><i>x</i> = 5,4, impossible'];

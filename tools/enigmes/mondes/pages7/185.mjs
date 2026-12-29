// SMASH SAUTERELLE — la hauteur d'un ballon en fonction du temps : deux coups, deux arcs de parabole tracés par le calcul (10 − (t − 3)² puis 5 − (t − 8)²), qui passent par les croisements du quadrillage.
// Les pièges : répondre un temps quand on demande une hauteur (3 pour 10), donner la fin d'un intervalle pour sa durée (5 s pour 4 s), prendre le 2e sommet au 1er. Chaque erreur est sur un ballon.
// Unicité : verifier() mesure la courbe tous les centièmes de seconde. L'ordre des questions évite que quatre ballons voisins épellent la fin du mot. 648 suites d'erreurs passées au dictionnaire : aucun autre mot.
import { RIEN, cerne, crayon, exige, note, ombre, part, pastille, repere, seul, signes, suite, titre, trace } from '../outils-7-19.mjs';
const h = (t) => t <= 6 ? 10 - (t - 3) ** 2 : 5 - (t - 8) ** 2, T = suite(1001, i => i / 100);
const BALLONS = [...'ARVNROEUTCP'];
const max = (a, b) => { const L = T.filter(t => t >= a && t <= b), M = Math.max(...L.map(h)), Q = L.filter(t => h(t) === M); exige(Q.length === 1, 'un seul sommet'); return [Q[0], M]; };
const QUESTIONS = [['Hauteur maximale, en m ?', () => max(0, 10)[1]], ['À quelle seconde a lieu le 2e coup ?', () => seul(T.filter(t => t > 0 && t < 10), t => h(t) < h(t - .01) && h(t) < h(t + .01), 'creux')], ['Combien de secondes à plus de 6 m ?', () => { const L = T.filter(t => h(t) > 6 + 1e-9); return Math.round((L.at(-1) - L[0]) * 100 + 2) / 100; }], ['Hauteur du ballon au 1er coup, en m ?', () => h(0)], ['Après le 2e coup, hauteur maximale, en m ?', () => max(6, 10)[1]], ['À quelle seconde le ballon est-il au plus haut ?', () => max(0, 10)[0]]];
export default { nom: 'Smash sauterelle', reponse: 'PERRON', dur: 2, maths: ['lire un graphique : maximum, moment où il est atteint, durée au-dessus d’une valeur'], mecanisme: 'maximum, durée, moment : six lectures', monde: 'un match de volley-ball dans les herbes, au couchant, et une sauterelle qui saute beaucoup trop haut', source: '4e, chapitre 19',
  police: 'rubik', polices: ['bagel-fat-one'], C: { encre: '#2a1b3d', ciel: '#ff9e7a', ciel2: '#ffc08f', soleil: '#ffe27a', sable: '#ffe7b8', vert: '#8fd13f', vert2: '#c9ec86', vert3: '#4f9a2c', violet: '#6a3fa8', violet2: '#9a6fd6', papier: '#ffffff', jaune: '#ffd23f', bleu: '#3e8fd0', corr: '#d3123f' }, NB: { ciel: '#ffffff', ciel2: '#ffffff', soleil: '#ffffff', sable: '#ffffff', vert: '#dddddd', vert2: '#ffffff', vert3: '#aaaaaa', violet: '#cccccc', violet2: '#eeeeee', papier: '#ffffff', jaune: '#ffffff', bleu: '#dddddd' },
  consigne: 'Voici la hauteur du ballon en fonction du temps. Réponds aux six questions : chaque réponse est sur un ballon. Écris sa lettre.', pouce: 'On te demande une hauteur ou un temps ? Une durée, c’est la fin moins le début.',
  verifier: () => QUESTIONS.map(([q, f]) => { const v = f(); exige(Math.abs(v - Math.round(v)) < 1e-9 && v >= 0 && v <= 10, q + ' ' + v); return BALLONS[Math.round(v)]; }).join(''),
  feuille(K) { const c = K.c, nb = K.nb, E = K.encre, BF = 'bagel-fat-one', { F, Fr, Fv, Fq, A, D, C, O, T: Tb, oeil } = crayon(K, 4.6); let s = K.fond(c('ciel')) + C(K.ro(850, 330, 330, c('ciel2'), RIEN) + K.ro(850, 330, 200, c('soleil'), RIEN));
    s += K.g(858, 236, sauterelle());
    s += titre(K, 70, 98, 'Smash', 80, { F: BF, a: 'start', f: c('violet'), bord: '#ffffff', be: 15, ombre: E }) + titre(K, 70, 168, 'sauterelle', 76, { F: BF, a: 'start', f: c('vert3'), bord: '#ffffff', be: 15, ombre: E });
    s += K.g(562, 150, ballon(54)) + K.ro(562, 150, 42, '#ffffff', K.o(4)) + K.t(562, 152, K.n, 40, { w: 700 }) + signes(K, 366, 96, 52, p => p ? K.g(0, 0, ballon(20)) : Fr(0, 0, 20, '#ffffff', '#ffffff', 4));
    s += K.consigne(66, 214, 620, 236, { z: 42, w: 500, lh: 1.1 });
    // ── Le filet devenu tableau d'affichage : la courbe. ──
    s += F('M-40 1330V946Q240 922 525 940T1090 934V1700H-40Z', c('sable'), '#ffffff', 4.6);
    s += [20, 1006].map(x => Fq(x, 440, 24, 560, c('violet'), 8, '#dddddd', 5)).join('') + Fq(42, 450, 966, 506, c('papier'), 6, '#ffffff', 5) + A('M44 452H1006V470H44Z', c('violet2'), '#ffffff');
    const G = repere(K, { x: 142, y: 862, cx: 78, cy: 33.4, X: [0, 10, 1, 1], Y: [0, 10, 1, 2], z: 36, w: 500, q: nb ? '#cfcfcf' : '#e6dcf0', qg: nb ? '#a5a5a5' : '#c9b8de', nomX: 'temps (s)', nomY: 'hauteur du ballon (m)', posX: [982, 932, 'end'], posY: [166, 498, 'start'], fl: 28 }), P = T.filter((t, i) => i % 5 === 0).map(t => G.p(t, h(t)));
    s += G.svg + K.p(trace(P, false), 'none', K.o(9, '', nb ? '#111' : c('violet'))) + [0, 6].map(t => K.ro(...G.p(t, h(t)), 11, '#ffffff', K.o(5))).join('');
    // ── La solution : les lectures. ──
    { const p = (t, y) => G.p(t, y).map(v => v.toFixed(1)).join(' '); s += cerne(K, `M${p(0, 10)}L${p(3, 10)}L${p(3, 0)}M${p(6, 1)}L${p(6, 0)}M${p(0, 5)}L${p(8, 5)}`, 4.6) + cerne(K, `M${p(1, 6)}L${p(5, 6)}`, 9) + note(K, G.p(4, 6)[0], G.p(4, 6)[1] - 30, '4 s', 42) + K.corr([[3, 10], [6, 1], [8, 5], [0, 1]].map(([t, y]) => K.ro(...G.p(t, y), 10, '#ffffff', K.o(5, '', K.ROUGE))).join('')); }
    // ── Six questions, deux par ligne. ──
    const QX = [56, 535], QY = [964, 1092, 1220], rep = QUESTIONS.map(q => Math.round(q[1]()));
    s += QUESTIONS.map(([q], i) => { const x = QX[i % 2], y = QY[i >> 1]; return Fq(x, y, 459, 120, '#ffffff', 14, '#ffffff', 4.6) + K.t(x + 30, y + 61, i + 1, 42, { w: 700, f: nb ? '#111' : c('violet') }) + K.txt(x + 56, y + 3, 292, 114, q.replace(/(\d)(e|er) /, '$1<sup style="font-size:.62em;line-height:0">$2</sup> '), { z: 36, w: 500, lh: 1.02, v: 'center', css: 'letter-spacing:-.8px;' }); }).join('');
    s += `<g class="cases">${QUESTIONS.map((q, i) => { const x = QX[i % 2] + 353, y = QY[i >> 1] + 10; return K.r(x, y, 100, 100, '#ffffff', 12, K.o(5)) + K.corr(K.t(x + 50, y + 52, K.P.reponse[i], 78, { w: 700, f: K.ROUGE })); }).join('')}</g>`;
    // ── Onze ballons. ──
    s += BALLONS.map((l, i) => { const x = 105 + i * 84; return K.g(x, 1393, ballon(39, (i * 47) % 360)) + K.ro(x, 1393, 29, '#ffffff', K.o(3)) + K.t(x, 1395, i, 38, { w: 700 }) + K.t(x, 1456, l, 46, { w: 800, f: nb ? '#111' : c('violet') }); }).join('');
    return s + K.pied({ w: 500, z: 20 });
    /** Un ballon à trois couleurs, tourné de a. */
    function ballon(r, a = 20) { return ['jaune', 'violet2', 'papier', 'jaune', 'bleu', 'papier'].map((f, i) => F(part(0, 0, r, a + i * 60, a + i * 60 + 60), c(f), ['#ffffff', '#cccccc', '#ffffff', '#ffffff', '#dddddd', '#ffffff'][i], 3)).join('') + K.ro(0, 0, r, 'none', K.o(4.4)); }
    /** La championne : bandeau, genouillères, et des pattes arrière qui expliquent tout. */
    function sauterelle() { const V = c('vert'), V2 = c('vert2'), V3 = c('vert3'); let g = '';
      g += [-1, 1].map(q => Tb(`M${q * 30} 116L${q * 112} 4`, 30, V, '#dddddd') + Tb(`M${q * 116} -2L${q * 96} 158`, 13, V3, '#aaaaaa') + Tb(`M${q * 96} 158L${q * 126} 176`, 11, V3, '#aaaaaa') + Fr(q * 113, 2, 18, '#ffffff', '#ffffff', 4.6)).join('');
      g += Tb('M-30 30Q-84 0 -72 -64', 14, V3, '#aaaaaa') + Tb('M30 30Q84 0 66 -66', 14, V3, '#aaaaaa') + [-1, 1].map(q => D(`M${q * 70 - q} -64L${q * 84} -84M${q * 70 - q} -64L${q * 68} -90M${q * 70 - q} -64L${q * 52} -82`, 7, c('vert3'), '#111')).join('');
      g += F('M-36 16C-50 70 -44 142 0 146C44 142 50 70 36 16Z', c('violet2'), '#eeeeee', 5) + F('M-37 12H37C46 48 46 84 44 108H-44C-46 84 -46 48 -37 12Z', c('violet'), '#cccccc', 5) + D('M-37 34Q0 46 37 34', 6, c('jaune'), '#ffffff');
      g += D('M-20 -88Q-40 -150 -92 -156M20 -88Q46 -148 98 -142', 5) + F('M-50 -52C-52 -98 52 -98 50 -52C48 -10 28 22 0 24C-28 22 -48 -10 -50 -52Z', V, '#dddddd', 5) + F('M-24 -8Q0 -18 24 -8Q18 18 0 18Q-18 18 -24 -8Z', V2, '#ffffff', 4) + D('M-13 2Q0 11 13 2', 4.4);
      g += [-1, 1].map(q => K.ov(q * 36, -46, 21, 27, '#ffffff', K.o(4.6)) + K.ro(q * 32, -54, 11, E, RIEN) + K.ro(q * 32 + 4, -59, 3.6, '#ffffff', RIEN)).join('') + F('M-46 -76Q0 -96 46 -76L42 -60Q0 -78 -42 -60Z', c('jaune'), '#ffffff', 4.4);
      return g + K.g(6, -152, ballon(50, 10)); } },
  etapes: ['1. Le sommet de la courbe est à 10 m (P). 2. Elle repart vers le haut à 6 s (E). 3. Le ballon passe 6 m à 1 s, puis redescend à 6 m à 5 s ; 5 − 1 = 4, il est au-dessus pendant 4 s (R).', '4. À 0 s, la courbe part de 1 m (R). 5. Le deuxième sommet est à 5 m (O). 6. Le premier sommet est atteint à 3 s (N). Le mot est PERRON. « Combien de mètres ? » se lit à gauche, « combien de secondes ? » se lit en bas.'] };

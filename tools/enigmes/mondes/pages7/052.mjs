// ALLER-RETOUR AU CARRÉ — cinq trajets de grand huit. Un looping bleu élève au carré le nombre n du wagon, un looping rouge en prend la racine : l'un défait ce que l'autre a fait. Le nombre d'arrivée se lit au guichet.
// Le trajet 2 ne se calcule pas (√30 ne tombe pas juste) : il faut SAVOIR que (√30)² = 30. Les trajets 3 et 4 sont le même, dans un sens puis dans l'autre.
// La pancarte « n + 8 » n'est pas un looping : la consigne nomme les deux. Les pièges : doubler au lieu d'élever au carré (3 → 6 → 12), prendre la moitié pour la racine (30 → 15), s'arrêter en route (49, 9, 25) : ces nombres sont au guichet, avec d'autres lettres. Unicité : verifier() déroule chaque trajet DESSINÉ, en valeurs exactes. Toutes les suites faites avec ces erreurs ont été passées au dictionnaire : aucun autre mot.
import { RAC, RIEN, boules, crayon, exige, pastille, seul, signes, suite, titre, vaut } from '../outils-7-06.mjs';
const TRAJETS = [[7, 'C', 'R'], [30, 'R', 'C'], [3, 'C', 'C'], [81, 'R', 'R'], [17, 'R', 'C', '+ 8', 'R']]; // C : au carré ; R : la racine
const GUICHET = [[3, 'E'], [5, 'T'], [7, 'V'], [9, 'S'], [12, 'D'], [14, 'C'], [15, 'R'], [18, 'P'], [25, 'U'], [30, 'O'], [49, 'A'], [81, 'L']];
/** Le nombre d'arrivée, en déroulant le trajet : √30 reste √30 tant qu'on ne l'a pas remis au carré. */
const arrive = ([n, ...L]) => { let v = String(n); for (const o of L) v = o === 'C' ? `(${v})²` : o === 'R' ? `√(${v})` : `${v} ${o}`; const r = vaut(v); exige(Number.isInteger(r), 'l\'arrivée n\'est pas un entier'); return r; };
export default { nom: 'Aller-retour au carré', reponse: 'VOLET', dur: 1, maths: ['élever au carré et prendre la racine carrée : l’un défait l’autre ; (√a)² = a'], mecanisme: 'des loopings qui font et défont un carré', monde: 'un grand huit tout en acier rouge et bleu, des moutons en wagonnets, la laine au vent', source: '4e, chapitre 6',
  police: 'dm-sans', polices: ['chango'], C: { encre: '#1b2150', ciel: '#8edbe9', ciel2: '#fdf3cf', rouge: '#e8394a', bleu: '#2f62d9', jaune: '#ffc72c', blanc: '#ffffff', laine: '#fffaf0', peau: '#f7c9b0', nuit: '#1f2a6b', corr: '#c2007a' },
  NB: { ciel: '#ffffff', ciel2: '#ffffff', rouge: '#ffffff', bleu: '#dddddd', jaune: '#ffffff', nuit: '#ffffff', peau: '#ffffff' },
  consigne: 'De gauche à droite, chaque looping et chaque pancarte changent le nombre <i>n</i> du wagon. Cherche le nombre d’arrivée au guichet et écris sa lettre.',
  pouce: 'La racine carrée de 30, multipliée par elle-même : combien cela fait-il ?',
  verifier: () => TRAJETS.map(t => { const v = arrive(t); return seul(GUICHET, g => g[0] === v, 'guichet ' + v)[1]; }).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, T = 'chango', { F, Fr, Fv, Fq, C, D } = crayon(K, 4.2);
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#7fd4e8'], [.55, '#c9eee8'], [1, '#fdf3cf']]));
    // ── Les nuages, la charpente blanche du grand huit. ──
    s += C([[150, 505, .8], [520, 40, .7], [1010, 560, 1], [30, 900, .7], [960, 1090, .8]].map(([x, y, k]) => K.g(x, y, `<g opacity=".75">${K.p(boules([[-60, 6, 34], [-20, -14, 44], [34, -4, 38], [74, 14, 26]]), '#ffffff', RIEN)}${K.r(-76, 4, 160, 36, '#ffffff', 18, RIEN)}</g>`, k)).join(''));
    // ── Le grand looping du haut, deux trains en miroir. ──
    s += C(suite(9, i => K.p(`M${640 + i * 52} 470L${640 + i * 52 + (i % 2 ? -52 : 52)} 150M${640 + i * 52} 470V130`, 'none', K.o(5, 'opacity=".55"', '#ffffff'))).join(''));
    s += rail('M560 474H1090', c('bleu')) + rail('M838 474A178 178 0 1 1 838.1 474', c('rouge'));
    s += [-52, 0, 52].map((a, i) => K.g(838, 296, K.g(0, -166, wagon(null, [3, 0, 2][i], c(i % 2 ? 'bleu' : 'jaune')), -.86, 0, .86), 1, a)).join('');
    s += Fr(838, 330, 60, c('jaune')) + K.t(838, 333, K.n, 66, { F: T });
    s += titre(K, 72, 84, 'Aller-retour', 68, { F: T, a: 'start', f: c('bleu'), bord: '#ffffff', be: 14, ombre: E, dx: 4, dy: 6 }) + titre(K, 72, 164, 'au carré', 68, { F: T, a: 'start', f: c('rouge'), bord: '#ffffff', be: 14, ombre: E, dx: 4, dy: 6 });
    s += signes(K, 486, 166, 48, (p) => K.p('M-16 14A17 17 0 1 1 16 14', 'none', K.o(p ? 12 : 11)) + K.p('M-16 14A17 17 0 1 1 16 14', 'none', K.o(p ? 5 : 5, '', p ? (nb ? '#111' : c('jaune')) : '#ffffff')));
    s += K.consigne(66, 210, 566, 300, { z: 42, w: 600, lh: 1.17, v: 'center' });
    // ── Les cinq trajets. ──
    const X = { 2: [346, 566], 4: [280, 436, 562, 690] };
    TRAJETS.forEach((t, i) => { const y = 644 + i * 146, L = t.slice(1), a = arrive(t); let v = String(t[0]);
      s += C(suite(11, k => K.p(`M${96 + k * 64} ${y + 8}v30`, 'none', K.o(5, 'opacity=".7"', '#ffffff'))).join('')) + rail(`M66 ${y}H${X[L.length][0]}` + (L.length === 2 ? `H396C436 ${y} 430 ${y - 40} 456 ${y - 40}S476 ${y} 516 ${y}H640C676 ${y} 672 ${y - 26} 696 ${y - 26}S716 ${y} 752 ${y}` : '') + 'H772', '#ffffff');
      s += L.map((o, k) => { const x = X[L.length][k], carre = o === 'C', plus = o[0] === '+'; if (plus) return Fq(x - 54, y - 92, 108, 60, c('jaune'), 10) + D(`M${x - 30} ${y - 34}V${y - 10}M${x + 30} ${y - 34}V${y - 10}`, 5) + K.t(x, y - 61, `<tspan font-style="italic">n</tspan> ${o}`, 38, { w: 700 });
        return rail(`M${x} ${y}A54 54 0 1 1 ${x + .1} ${y}`, carre ? c('bleu') : c('rouge'), .8) + Fr(x, y - 54, 39, '#ffffff', '#ffffff', 3.4) + (carre ? K.t(x - 7, y - 50, 'n', 48, { w: 700, i: true }) + K.t(x + 17, y - 70, '2', 36, { w: 700 }) : racine(x, y - 54)); }).join('');
      s += K.g(128, y - 11, wagon(t[0], i, c('jaune')), .92);
      s += Fq(770, y - 88, 104, 92, '#ffffff', 10, '#ffffff', 4.6) + K.corr(K.t(822, y - 40, a, 52, { w: 800, f: K.ROUGE })) + D(`M876 ${y - 46}h9`, 5); });
    s += `<g class="cases">${TRAJETS.map((t, i) => { const y = 644 + i * 146; return K.r(886, y - 97, 102, 102, '#fff', 51, K.o(5)) + K.corr(K.t(937, y - 44, this.reponse[i], 74, { F: T, f: K.ROUGE })); }).join('')}</g>`;
    // ── Le guichet. ──
    s += K.p('M-30 1282H1090V1620H-30Z', c('nuit'), K.o(5)) + C(suite(14, i => K.ro(20 + i * 78, 1282, 9, i % 2 ? c('jaune') : '#ffffff', K.o(3))).join('')) + Fq(405, 1254, 240, 54, c('jaune'), 12, '#ffffff', 4.6) + K.t(525, 1283, 'Guichet', 40, { w: 800 });
    s += GUICHET.map(([v, l], i) => { const x = 66 + (i % 6) * 154.4, y = 1320 + Math.floor(i / 6) * 84; return Fq(x, y, 146, 78, '#ffffff', 10, '#ffffff', 4) + K.t(x + 42, y + 41, v, 44, { w: 700 }) + pastille(K, x + 111, y + 39, l, 27, { f: c('jaune'), z: 38, w: 800, dy: 2 }) + (TRAJETS.some(t => arrive(t) === v) ? K.corr(K.ro(x + 111, y + 39, 29, 'none', K.o(7, '', K.ROUGE))) : ''); }).join('');
    return s + K.pied({ z: 20, w: 600, f: nb ? '#111' : '#ffffff' });
    function racine(x, y) { return D(`M${x - 25} ${y + 3}l6 -5l10 22l9 -40h26`, 4.6) + K.t(x + 12, y + 7, 'n', 42, { w: 700, i: true }); }
    /** Une voie : le contour, la couleur, les traverses. */
    function rail(d, f, k = 1) { return K.p(d, 'none', K.o(24 * k)) + K.p(d, 'none', K.o(16 * k, '', f)) + K.p(d, 'none', `stroke="${nb ? '#777777' : f === '#ffffff' ? '#1b2150' : '#ffffff'}" stroke-width="${16 * k}" stroke-dasharray="4 ${Math.round(15 * k)}" opacity="${nb ? 1 : .55}"`); }
    /** Un mouton en wagonnet, les roues en y = 0. n : son nombre ; m : son humeur (0 à 4). */
    function wagon(n, m, f) { let g = '';
      g += F(boules([[-34, -84, 22], [-14, -104, 25], [16, -104, 25], [36, -84, 22], [0, -80, 34]]), c('laine')) + K.p(boules([[-34, -84, 20], [-14, -102, 23], [16, -102, 23], [36, -84, 20], [0, -78, 36]]), c('laine'), RIEN);
      g += [-1, 1].map(q => F(`M${q * 24} -90C${q * 46} -104 ${q * 54} -84 ${q * 40} -78Z`, c('peau'), '#ffffff', 3.4)).join('') + F('M-25 -96C-25 -112 25 -112 25 -96C26 -72 16 -56 0 -56S-26 -72 -25 -96Z', c('peau'));
      const yeux = m === 2 ? D('M-18 -92l12 7l-12 7M18 -92l-12 7l12 7', 4) : m === 1 ? D('M-17 -86q6 -9 12 0M5 -86q6 -9 12 0', 4) : [-1, 1].map(q => K.ro(q * 11, -89, m === 3 ? 11 : 9, '#ffffff', K.o(3)) + K.ro(q * 11 + (m === 4 ? 3 : 0), -88, m === 3 ? 3 : 4.4, E, RIEN)).join('');
      g += yeux + (m === 1 ? D('M-8 -70q8 8 16 0', 3.6) : F(m === 4 ? 'M-9 -71h18' : 'M-9 -72C-9 -78 9 -78 9 -72C9 -60 -9 -60 -9 -72Z', '#8c1d3c', '#777777', 3.4));
      g += Fr(-34, -8, 11, '#ffffff', '#ffffff', 5) + Fr(34, -8, 11, '#ffffff', '#ffffff', 5) + F('M-64 -58H64L58 -14Q57 -10 52 -10H-52Q-57 -10 -58 -14Z', f) + (n === null ? D('M-44 -34H44', 5, '#ffffff', '#111111') : K.t(0, -31, n, 44, { w: 800 }));
      return g; } },
  etapes: [`La racine carrée défait le carré, et le carré défait la racine. 1 : 7² = 49, puis ${RAC(49)} = 7 (V). 2 : ${RAC(30)} n’est pas un entier, mais son carré vaut 30, par définition (O). 3 : 3² = 9, puis 9² = 81 (L). 4 : ${RAC(81)} = 9, puis ${RAC(9)} = 3 (E). 5 : aller et retour, on retrouve 17 ; 17 + 8 = 25, puis ${RAC(25)} = 5 (T).`, 'Le mot est VOLET.'] };

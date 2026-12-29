// POIDS PLUME — cinq oiseaux de l'aérobic soulèvent cinq fractions ; la barre de l'haltère EST le trait de fraction. On simplifie jusqu'au bout, et l'on cherche la fraction irréductible sur l'étagère.
// Le piège : s'arrêter en route. Chaque fraction a DEUX kettlebells qui lui sont égaux, le bon et un autre qu'on peut encore simplifier ; les cinq lettres des arrêts en route (A, C, P, G, M) ne font aucun mot avec les bonnes (les 32 suites au dictionnaire).
// Unicité : verifier() cherche, parmi les poids DESSINÉS, le seul qui soit égal à la fraction et irréductible.
import { FR, RIEN, casesA, colonne, crayon, exige, irreductible, pareil, seul, suite, vaut } from '../outils-7-03.mjs';
const BARRES = [[24, 36], [45, 60], [42, 28], [30, 48], [40, 72]];
const POIDS = [[[6, 4], 'P'], [[5, 9], 'E'], [[9, 12], 'C'], [[2, 3], 'U'], [[15, 24], 'G'], [[3, 4], 'S'], [[5, 8], 'N'], [[4, 6], 'A'], [[10, 18], 'M'], [[3, 2], 'I']];
const poids = (f) => { exige(POIDS.filter(([p]) => pareil(vaut([p]), f)).length === 2, 'il faut deux poids égaux à ' + f); return seul(POIDS, ([p]) => pareil(vaut([p]), f) && irreductible(p), 'poids de ' + f); };
export default { nom: 'Poids plume', reponse: 'USINE', dur: 1, maths: ['simplifier une fraction jusqu’à la rendre irréductible'], mecanisme: 'des haltères à alléger jusqu’au bout', monde: 'un club d’aérobic des années 80, cinq oiseaux en bandeau et guêtres', source: '4e, chapitre 3',
  police: 'rubik', polices: ['righteous'], C: { encre: '#241539', mur: '#ffd0dc', rose: '#ff6f9f', jaune: '#ffd23f', menthe: '#2fd0c0', bleu: '#3a56d4', creme: '#fff8ec', sol: '#6a43c0', corr: '#d4003c' },
  NB: { mur: '#ffffff', rose: '#ffffff', jaune: '#ffffff', menthe: '#ffffff', bleu: '#cfcfcf', creme: '#ffffff', sol: '#ffffff' },
  consigne: 'Simplifie chaque fraction jusqu’au bout : elle doit être irréductible. Trouve-la sur l’étagère et écris sa lettre.',
  pouce: 'Le haut et le bas ont encore un diviseur commun ? Alors ce n’est pas fini.',
  verifier: () => BARRES.map(f => poids(f)[1]).join(''),
  feuille(K) { const nb = K.nb, c = K.c, T = 'righteous', { F, Fr, Fq, C } = crayon(K, 4.5), CO = c('encre');
    let s = K.fond(nb ? '#fff' : c('mur'));
    // Le décor « Memphis » : un grand soleil rayé, des zigzags. Rien à compter.
    s += C(K.ro(880, 420, 300, '#ffdf6b', RIEN) + K.dans('soleil', '<circle cx="880" cy="420" r="300"/>', suite(8, i => K.r(520, 420 + i * 42, 700, 8 + i * 4, c('mur'), 0, RIEN)).join('')) + suite(3, i => K.p(`M-40 ${574 + i * 30}l46 -26l46 26l46 -26l46 26l46 -26l46 26l46 -26l46 26l46 -26l46 26`, 'none', K.o(9, 'opacity=".45"', c('menthe')))).join('') + `<rect x="-30" y="640" width="1110" height="230" fill="${K.trame('pois', '#ff9ab8', { pas: 34, r: 5 })}"/>`);
    // Le titre penché, son ombre dure.
    const mot = (x, y, f, q) => K.g(x, y, K.t(0, 0, 'Poids plume', 112, { F: T, a: 'start', f, q: q + ' stroke-linejoin="round" paint-order="stroke"' }), 1, -1.6);
    s += nb ? mot(68, 130, '#ffffff', 'stroke="#111" stroke-width="9"') : K.decor(mot(77, 141, c('menthe'), `stroke="${CO}" stroke-width="16"`)) + mot(68, 130, c('jaune'), `stroke="${CO}" stroke-width="16"`);
    s += K.g(906, 84, F('M-60 -36L60 -48L50 46L-52 52Z', c('rose')) + K.t(0, 4, K.n, 60, { F: T })) + K.points(864, 160, { pas: 46, signe: (x, y, p) => haltere(K, x, y, p) });
    s += K.consigne(66, 200, 918, 156, { z: 42, w: 600, lh: 1.2, v: 'center' });
    // ── Les cinq athlètes sur leurs marches. ──
    s += Fq(-40, 812, 1130, 850, c('sol'), 0);
    BARRES.forEach((f, i) => { const x = 151 + i * 187, y = i % 2 ? 772 : 736, m = (y + 850) / 2; s += Fq(x - 80, y, 160, 850 - y, i % 2 ? c('jaune') : c('menthe'), 8) + Fr(x, m, 26, c('creme')) + K.t(x, m + 2, i + 1, 40, { w: 800 }) + K.g(x, y, athlete(K, i, f), 1.15); });
    // ── L'étagère des kettlebells : cinq sont irréductibles, cinq pas encore. ──
    s += Fq(56, 848, 938, 484, nb ? '#ffffff' : '#4a2b93', 12);
    POIDS.forEach(([p, l], i) => { const x = 150 + (i % 5) * 187.5, y = 1022 + Math.floor(i / 5) * 232; if (!(i % 5)) s += Fq(56, y, 938, 66, c('creme'), 8);
      s += kettlebell(K, x, y, i) + colonne(K, x, y - 60, ...p, 43, { w: 700 }) + K.t(x, y + 35, l, 50, { w: 800 });
      const n = BARRES.findIndex(f => poids(f)[1] === l); if (n >= 0) s += K.corr(K.r(x - 80, y - 158, 160, 226, 'none', 22, K.o(12, '', '#ffffff')) + K.r(x - 80, y - 158, 160, 226, 'none', 22, K.o(6, '', K.ROUGE)) + K.ro(x - 72, y - 138, 25, '#fff', K.o(5, '', K.ROUGE)) + K.t(x - 72, y - 136, n + 1, 38, { w: 800, f: K.ROUGE })); });
    // ── Les cases, un numéro devant chacune. ──
    s += suite(5, i => Fr(93 + i * 187.5, 1420, 26, c('creme')) + K.t(93 + i * 187.5, 1422, i + 1, 40, { w: 800 })).join('') + casesA(K, suite(5, i => [128 + i * 187.5, 1366]), { cote: 106, rx: 12, z: 82, e: 5 });
    return s + K.pied({ z: 19.5, w: 600, f: nb ? '#111' : c('creme') }); },
  etapes: [`On divise le numérateur et le dénominateur par un même nombre, tant qu’on peut. 1 : par 12, ${FR(24, 36)} = ${FR(2, 3)} (U). 2 : par 15, ${FR(45, 60)} = ${FR(3, 4)} (S). 3 : par 14, ${FR(42, 28)} = ${FR(3, 2)} (I).`, `4 : par 6, ${FR(30, 48)} = ${FR(5, 8)} (N). 5 : par 8, ${FR(40, 72)} = ${FR(5, 9)} (E).`, `${FR(4, 6)}, ${FR(9, 12)} et ${FR(6, 4)} valent bien ${FR(2, 3)}, ${FR(3, 4)} et ${FR(3, 2)}, mais on peut encore les simplifier : trop lourdes. Le mot est USINE.`] };
/** Un petit haltère pour la difficulté. */
function haltere(K, x, y, p) { const f = p ? (K.nb ? '#444' : K.c('encre')) : '#ffffff', o = K.o(3); return K.p(`M${x - 12} ${y}h24`, 'none', K.o(7)) + K.r(x - 19, y - 13, 11, 26, f, 3, o) + K.r(x + 8, y - 13, 11, 26, f, 3, o); }
/** Un kettlebell posé en (x, y), haut de 146. */
function kettlebell(K, x, y, i) { const { F } = crayon(K, 4.5), f = [K.c('jaune'), K.c('menthe'), K.c('rose')][(i + Math.floor(i / 5)) % 3]; return F(`M${x - 40} ${y - 92}L${x - 34} ${y - 134}Q${x - 31} ${y - 148} ${x - 17} ${y - 148}H${x + 17}Q${x + 31} ${y - 148} ${x + 34} ${y - 134}L${x + 40} ${y - 92}ZM${x - 18} ${y - 104}H${x + 18}L${x + 15} ${y - 126}Q${x + 14} ${y - 130} ${x + 10} ${y - 130}H${x - 10}Q${x - 14} ${y - 130} ${x - 15} ${y - 126}Z`, f, '#dddddd').replace('<path', '<path fill-rule="evenodd"') + F(`M${x - 34} ${y}C${x - 78} ${y - 26} ${x - 70} ${y - 118} ${x} ${y - 118}S${x + 78} ${y - 26} ${x + 34} ${y}Z`, f); }
/** Un oiseau de l'aérobic, les ailes sous la barre : ses pattes en (0, 0) ; la barre, à −240, est le trait de la fraction f. */
function athlete(K, i, f) { const nb = K.nb, { F, Fr, Fv, Fq, D, C } = crayon(K, 4), [corps, ventre, bandeau, guetre] = [['#ffd84a', '#fff3b8', '#ff4f8b', '#3a56d4'], ['#8fa8d6', '#dfe8f8', '#ffd23f', '#ff4f8b'], ['#62cf74', '#d6f5c4', '#7b4fd0', '#ffd23f'], ['#f0584f', '#ffd3c4', '#2fd0c0', '#241539'], ['#fff8ec', '#ffffff', '#3a56d4', '#ff4f8b']][i], bec = '#ff9a2e'; let s = '';
  // La houppe de chacun, puis les pattes dans leurs guêtres.
  s += [F('M-10 -150Q-14 -172 -2 -168Q6 -178 8 -150Z', corps), '', F('M-14 -148Q-18 -168 -4 -164Q4 -176 14 -148Z', corps), F('M-22 -144Q-6 -188 20 -172Q8 -164 18 -142Z', corps), F('M-22 -146Q-32 -172 -14 -170Q-8 -184 2 -172Q16 -184 16 -168Q30 -168 20 -146Z', '#ffd84a')][i];
  s += [-1, 1].map(g => D(`M${g * 22} -40V-6`, 9, bec, '#111111') + F(`M${g * 22 - 17} 0q3 -12 11 -9q6 -8 12 0q8 -3 11 9Z`, bec) + Fq(g * 22 - 13, -36, 26, 25, nb ? '#ffffff' : guetre, 7) + D(`M${g * 22 - 11} -28h22M${g * 22 - 11} -19h22`, 3, '#ffffff', '#111111')).join('');
  // La barre et ses disques, derrière les ailes.
  s += K.p('M-78 -240H78', 'none', K.o(10)) + [-1, 1].map(g => Fq(g > 0 ? 58 : -68, -264, 10, 48, nb ? '#fff' : '#ff6f9f', 3, '#ffffff', 3.4) + Fq(g > 0 ? 67 : -77, -278, 10, 76, nb ? '#ddd' : '#3a56d4', 3, '#dddddd', 3.4)).join('');
  s += Fv(0, -92, 60, 62, corps) + (nb ? '' : K.ov(0, -70, 40, 38, ventre, RIEN));
  s += [-1, 1].map(g => K.g(0, 0, F('M44 -122C70 -146 74 -200 58 -244Q54 -254 48 -246Q42 -256 38 -245Q32 -250 31 -240C40 -204 42 -166 24 -134Z', corps) + D('M44 -164q8 -8 16 -8M45 -186q8 -8 15 -7', 3, nb ? '#111' : '#24153988', '#777777'), 1, 0, g)).join('');
  // Le bandeau, puis la mine de chacun.
  s += K.p('M-49 -127Q0 -154 49 -127L42 -143Q0 -168 -42 -143Z', nb ? '#ffffff' : bandeau, K.o(4));
  const oeil = (x, ouvert) => ouvert ? Fr(x, -112, 13, '#ffffff', '#ffffff', 3) + K.ro(x + (x < 0 ? 3 : -3), -114, 6, K.encre, RIEN) : D(x < 0 ? `M${x - 10} -120L${x + 8} -112L${x - 10} -104` : `M${x + 10} -120L${x - 8} -112L${x + 10} -104`, 4.4);
  s += oeil(-21, i !== 0 && i !== 3) + oeil(21, i !== 0 && i !== 2);
  s += i === 2 ? F('M-11 -103Q0 -114 11 -103Q12 -84 0 -78Q-1 -86 -8 -90Z', '#ffd23f') : F('M-14 -98Q0 -110 14 -98L0 -84Z', bec) + (i === 4 ? '' : '');
  s += C([-1, 1].map(g => K.ro(g * 36, -92, 9, '#ff6f9f', 'stroke="none" opacity=".55"')).join(''));
  return s + colonneBarre(K, f); }
/** Le haut et le bas de la fraction, de part et d'autre de la barre de l'haltère : le trait est déjà là. */
function colonneBarre(K, [a, b]) { return `<g class="frac">${K.t(0, -274, a, 47, { w: 800 })}${K.t(0, -207, b, 47, { w: 800 })}</g>`; }

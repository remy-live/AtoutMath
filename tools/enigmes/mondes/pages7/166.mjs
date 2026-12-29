// LA NOTE À VENIR — combien faut-il à la prochaine épreuve pour avoir exactement 12 de moyenne ? On revient au total : trois notes de moyenne 12, cela fait 36 points.
// Les pièges, tous sur les fioles : oublier de compter la note à venir (24 − 21 = 3 ; 36 − 31 = 5), viser 12 tout simplement, mettre 20 quand il faudrait 24 (« aucune »), oublier le coefficient 2 des métamorphoses (14). Aucun mélange ne fait un mot. La question à coefficient vient en deuxième : à la fin, le mot se complétait sans elle.
// Unicité : verifier() essaie toutes les notes de 0 à 20, au demi-point, dans chaque matière du bulletin DESSINÉ : une seule convient, ou aucune.
import { RIEN, boules, crayon, exige, lire, note, pastille, seul, signes, suite, titre } from '../outils-7-17.mjs';
const BUT = 12, LIGNES = [['Potions', ['10', '11'], 1], ['Métamorphoses', ['10', '12'], 2], ['Dragons', ['7', '5'], 1], ['Balai', ['14', '9', '8'], 1], ['Grimoires', ['13', '16', '9'], 1]];
const FIOLES = [['3', 'I'], ['5', 'Z'], ['10', 'E'], ['12', 'O'], ['13', 'L'], ['14', 'V'], ['15', 'P'], ['17', 'G'], ['20', 'C'], ['aucune', 'A']];
const cherchee = ([m, L, k]) => { const s = L.reduce((a, x) => a + lire(x), 0), R = suite(41, i => i * 500).filter(x => s + k * x === BUT * 1000 * (L.length + k)); exige(R.length < 2, 'une seule note en ' + m); return R.length ? String(R[0] / 1000) : 'aucune'; }, fiole = (l) => seul(FIOLES, f => f[0] === cherchee(l), 'fiole de ' + l[0]);
export default { nom: 'La note à venir', reponse: 'PLAGE', dur: 2, maths: ['moyenne : trouver la valeur qui manque pour atteindre un but'], mecanisme: 'remonter de la moyenne voulue au total', monde: 'un bulletin d’école de sorcellerie un peu brûlé, un étage de fioles et un caneton sous un chapeau trop grand', source: '4e, chapitre 17',
  police: 'zen-maru-gothic', polices: ['emilys-candy'], C: { encre: '#26143a', prune: '#4a2a73', prune2: '#3a1f5e', lime: '#c3e657', parch: '#fcefcf', parch2: '#f0d9a4', or: '#f6b83c', rose: '#ff8fa8', turq: '#4cc3b0', bois: '#8a5636', corr: '#c4005a' },
  NB: { prune: '#ffffff', prune2: '#ffffff', lime: '#ffffff', parch: '#ffffff', parch2: '#e8e8e8', or: '#ffffff', rose: '#ffffff', turq: '#ffffff', bois: '#dddddd' },
  consigne: 'Dans chaque matière, quelle note à venir (sur 20) donnera exactement 12 de moyenne ? Écris la lettre de sa fiole.',
  pouce: 'Trois notes de moyenne 12, cela fait combien de points en tout ?',
  verifier: () => LIGNES.map(l => fiole(l)[1]).join(''),
  marque: (K, i) => pastille(K, 0, 0, i + 1, 27, { f: K.c('or'), z: 37 }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, cr = crayon(K, 4), { A, F, Fr, Fv, Fq, T, D, O, C } = cr, clair = nb ? '#111111' : '#fcefcf';
    let s = K.fond(c('prune')) + C(suite(8, i => suite(9, j => K.r(-40 + i * 150 + (j % 2) * 75, -30 + j * 64, 142, 56, c('prune2'), 8, `${RIEN} opacity=".5"`)).join('')).join(''));
    s += titre(K, 66, 104, 'La note à venir', 96, { F: 'emilys-candy', a: 'start', f: c('lime'), bord: E, be: 20, ombre: '#7a4bb5', dx: 6, dy: 8 });
    s += K.consigne(66, 156, 652, 210, { z: 42, w: 700, lh: 1.2, v: 'center', f: clair });
    // ── Le bulletin : un parchemin aux bords roulés, un coin brûlé, un pâté d'encre. ──
    const Y0 = 430, H = 92, haut = Y0 - 42, bas = Y0 + 5 * H + 26, X = [92, 498, 748];
    s += F(`M70 ${haut}H980L972 ${haut + 70}L982 ${haut + 200}L974 ${bas - 150}L980 ${bas}H452Q446 ${bas - 15} 430 ${bas - 12}Q416 ${bas - 24} 400 ${bas - 13}Q382 ${bas - 14} 378 ${bas}H70L78 ${bas - 120}L68 ${bas - 300}L76 ${haut + 120}Z`, c('parch')) + C(K.p(`M452 ${bas}Q446 ${bas - 15} 430 ${bas - 12}Q416 ${bas - 24} 400 ${bas - 13}Q382 ${bas - 14} 378 ${bas}`, 'none', K.o(13, 'opacity=".55"', '#8a5636'))) + D(`M452 ${bas}Q446 ${bas - 15} 430 ${bas - 12}Q416 ${bas - 24} 400 ${bas - 13}Q382 ${bas - 14} 378 ${bas}`, 6);
    s += Fq(54, haut - 20, 942, 40, c('parch2'), 20, '#eeeeee');
    s += K.t(X[0] + 60, Y0 - 1, 'matière', 36, { a: 'start', w: 500 }) + K.t(X[1], Y0 - 1, 'notes', 36, { a: 'start', w: 500 }) + K.t(824, Y0 - 1, 'note à venir', 36, { w: 500 }) + D(`M688 ${haut + 24}V${bas - 14}`, 3.4) + D(`M92 ${Y0 + 26}H950`, 4);
    LIGNES.forEach((l, i) => { const [m, L, k] = l, y = Y0 + 26 + H * (i + .5); s += pastille(K, 118, y, i + 1, 26, { f: c('or'), z: 37 }) + K.t(156, y + 2, m, 42, { a: 'start', w: 700 }) + K.t(X[1], y + 2, L.join(' ; '), 44, { a: 'start', w: 700 });
      s += (i < 4 ? D(`M92 ${y + H / 2}H950`, 2.6, E, '#888888', 'stroke-dasharray="3 9"') : '') + (k > 1 ? F(`M690 ${y - 26}H800L813 ${y}L800 ${y + 26}H690Z`, c('or')) + K.t(746, y + 2, 'coef. ' + k, 36, { w: 700 }) : '') + Fq(822, y - 35, 128, 70, '#ffffff', 10) + note(K, 886, y + 2, cherchee(l), cherchee(l) === 'aucune' ? 36 : 48, { w: 900 }); });
    // ── Les étagères de fioles. ──
    s += [1072, 1220].map(y => Fq(-40, y, 1130, 20, c('bois'), 0)).join('') + FIOLES.map(([n, l], i) => flacon(158 + (i % 5) * 183.5, 1072 + Math.floor(i / 5) * 148, n, l, i, LIGNES.some(q => cherchee(q) === n))).join('');
    s += Fq(-40, 1240, 1130, 400, c('prune2'), 0) ;
    s += K.cases(1336, { cote: 116, jeu: 40, rx: 14, marque: 32, z: 84, x: 582 });
    s += K.g(128, 1376, F(boules([[0, 6, 52]]), c('turq')) + Fq(-20, -76, 40, 34, c('turq'), 6) + Fq(-28, -86, 56, 16, c('bois'), 6) + K.t(0, 10, K.n, 46, { w: 900 })) + signes(K, 84, 1462, 44, (p) => F('M0 -17L5 -5L17 0L5 5L0 17L-5 5L-17 0L-5 -5Z', p ? c('or') : '#ffffff', p ? '#444444' : '#ffffff', 3));
    s += K.g(838, 378, caneton());
    return s + K.pied({ w: 700, z: 20, f: clair });
    /** Une fiole posée sur l'étagère en y : le nombre et la lettre sur l'étiquette. */
    function flacon(x, y, n, l, i, bon) { const f = c(['rose', 'turq', 'lime'][i % 3]), g = i % 2; let q = Fq(x - 18, y - 116, 36, 18, '#ffffff', 3) + Fq(x - 22, y - 126, 44, 16, c('bois'), 5);
      q += g ? F(`M${x - 18} ${y - 104}H${x + 18}V${y - 98}Q${x + 84} ${y - 92} ${x + 84} ${y - 50}Q${x + 84} ${y} ${x + 48} ${y}H${x - 48}Q${x - 84} ${y} ${x - 84} ${y - 50}Q${x - 84} ${y - 92} ${x - 18} ${y - 98}Z`, f) : F(`M${x - 18} ${y - 104}H${x + 18}L${x + 26} ${y - 92}H${x + 70}Q${x + 84} ${y - 92} ${x + 84} ${y - 78}V${y - 12}Q${x + 84} ${y} ${x + 70} ${y}H${x - 70}Q${x - 84} ${y} ${x - 84} ${y - 12}V${y - 78}Q${x - 84} ${y - 92} ${x - 70} ${y - 92}H${x - 26}Z`, f);
      const long = n.length > 2; q += Fq(x - (long ? 84 : 76), y - 76, long ? 168 : 152, 62, c('parch'), 8, '#ffffff', 3.2) + K.t(x - (long ? 24 : 34), y - 43, n, long ? 36 : 44, { w: 700, ls: long ? -1.5 : 0 }) + K.t(x + (long ? 58 : 38), y - 43, l, 46, { w: 900, f: nb ? '#111' : '#7a2f9e' });
      return q + (bon ? K.corr(K.r(x - 80, y - 80, 160, 70, 'none', 12, K.o(8, '', K.ROUGE))) : ''); }
    /** Le caneton assis sur le rouleau, la baguette magique sous l'aile. (0, 0) : le dessus du rouleau. */
    function caneton() { const j = nb ? '#ffffff' : '#ffe169'; let g = '';
      g += F('M-62 -8C-84 -30 -98 -40 -108 -62C-92 -62 -78 -60 -66 -54C-62 -86 -34 -100 0 -100C48 -100 66 -64 60 -32C56 -10 40 0 10 0H-34Q-52 0 -62 -8Z', j);
      g += [-14, 26].map(x => D(`M${x} -2v12M${x} 10l-14 8M${x} 10l2 10M${x} 10l15 7`, 6, c('or'), '#111111')).join('');
      g += Fr(18, -122, 44, j) + F('M54 -128C76 -134 94 -126 100 -116C90 -104 70 -104 52 -110Z', c('or'), '#dddddd') + D('M58 -118Q76 -116 96 -117', 3);
      g += [-1, 1].map(m => Fr(24 + m * 19, -126, 17, '#ffffff') + K.ro(24 + m * 19 + 5, -126, 6.5, E, RIEN)).join('') + C(K.ro(8, -100, 7, c('rose'), RIEN));
      // Le chapeau trop grand, plié, une étoile dessus.
      g += F('M-34 -142C-34 -196 -26 -226 -6 -248C-30 -258 -58 -250 -74 -232C-66 -268 -30 -288 8 -276C48 -262 66 -200 72 -146Z', '#6f45b0', '#d9d9d9') + F('M-66 -134C-60 -152 -30 -158 18 -158S96 -152 104 -136C96 -124 70 -132 18 -132S-58 -122 -66 -134Z', '#6f45b0', '#d9d9d9') + D('M-32 -164Q20 -176 70 -166', 12, c('or'), '#ffffff') + D('M-33 -171Q20 -183 69 -173M-33 -157Q20 -169 71 -159', 3) + F('M20 -232L26 -218L41 -216L30 -206L33 -191L20 -199L7 -191L10 -206L-1 -216L14 -218Z', c('or'), '#ffffff', 3);
      // La baguette, son étoile au bout, et l'aile qui la tient.
      g += D('M30 -26L112 -62', 11, E) + D('M32 -27L110 -61', 4.5, c('bois'), '#888888') + F('M120 -88L127 -73L143 -71L131 -60L134 -44L120 -52L106 -44L109 -60L97 -71L113 -73Z', c('or'), '#ffffff', 3.4);
      g += F('M-34 -56C-20 -78 20 -74 40 -56C54 -50 66 -50 72 -44C66 -34 58 -34 52 -36C58 -30 52 -24 42 -26C44 -18 34 -16 26 -20C4 -10 -22 -20 -36 -36Q-28 -44 -34 -56Z', j, '#eeeeee', 3.6); return g; } },
  etapes: ['Potions : 3 notes, 3 × 12 = 36, et 36 − 21 = 15 (P). Métamorphoses : la note à venir compte double, c’est comme 4 notes en tout, 4 × 12 = 48, puis 48 − 22 = 26 et 26 : 2 = 13 (L).', 'Dragons : 36 − 12 = 24, or une note ne dépasse pas 20, donc aucune (A). Balai : 4 notes, 48 − 31 = 17 (G). Grimoires : 48 − 38 = 10 (E).', 'Le mot : PLAGE.'] };

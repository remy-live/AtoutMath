// À CONTRE-COURANT — une échelle à saumons : l'eau descend de bassin en bassin et fait les calculs ; le saumon, lui, remonte. On connaît le nombre d'arrivée, on cherche celui du départ.
// Il faut défaire les deux opérations, la DERNIÈRE d'abord. Le piège : les défaire dans l'ordre où on les lit d'en haut ; ce résultat-là est aussi dans la rivière (2, 8, 13, −1, 11) et donne M H T B R.
// Unicité : verifier() fait descendre l'eau depuis chaque nombre de la rivière ; un seul arrive au saumon. Les 48 suites d'erreurs (l'ordre à l'envers, le nombre du bas pris pour la réponse) ont été passées au dictionnaire : aucun autre mot.
import { RIEN, crayon, exige, note, pastille, seul, signes, suite, titre } from '../outils-7-19.mjs';
const ECHELLES = [[['× 2', '+ 6'], 16], [['+ 6', '× 3'], 30], [['× 4', '− 8'], 20], [['+ 8', '× 2'], 6], [[': 2', '− 5'], 3]];
const RIVIERE = [[-5, 'Z'], [-1, 'B'], [2, 'M'], [4, 'O'], [5, 'C'], [7, 'L'], [8, 'H'], [11, 'R'], [13, 'T'], [16, 'A']];
const fais = (x, o) => { const [s, n] = o.split(' '); return s === '×' ? x * n : s === '+' ? x + +n : s === '−' ? x - n : x / n; }, defais = (x, o) => { const [s, n] = o.split(' '); return s === '×' ? x / n : s === '+' ? x - n : s === '−' ? x + +n : x * n; };
const depart = ([O, y]) => [...O].reverse().reduce(defais, y), ecrit = (n) => String(n).replace('-', '−');
export default { nom: 'À contre-courant', reponse: 'COLZA', dur: 1, maths: ['programme de calcul : retrouver le nombre de départ'], mecanisme: 'remonter les étapes d’un programme', monde: 'un barrage, son échelle à saumons, et cinq nageurs qui auraient préféré l’ascenseur', source: '4e, chapitre 19',
  police: 'nunito', polices: ['lilita-one'], C: { encre: '#0f2e3d', ciel: '#ffd9a0', ciel2: '#ffc27d', beton: '#e9e0cd', beton2: '#cdbfa5', eau: '#2ea3b7', eau2: '#6fcbd3', ecume: '#f3fdfb', nuit: '#12566b', saumon: '#ff7f63', saumon2: '#ffd2bd', dos: '#d9503f', jaune: '#ffd23f', corr: '#c4123b' }, NB: { ciel: '#ffffff', ciel2: '#ffffff', beton: '#ffffff', beton2: '#dddddd', eau: '#ffffff', eau2: '#ffffff', ecume: '#ffffff', nuit: '#ffffff', saumon: '#dddddd', saumon2: '#ffffff', dos: '#bbbbbb', jaune: '#ffffff' },
  consigne: 'L’eau descend et fait les calculs. Remonte chaque échelle : retrouve le nombre de départ, puis sa lettre dans la rivière. Écris-les en haut.', pouce: 'Le saumon rencontre d’abord la dernière opération. Comment la défaire ?',
  verifier: () => ECHELLES.map((e) => { const [x, l] = seul(RIVIERE, ([x]) => e[0].reduce(fais, x) === e[1], 'départ pour ' + e[1]); exige(depart(e) === x, 'la remontée'); const faux = e[0].reduce(defais, e[1]); exige(faux !== x && RIVIERE.some(r => r[0] === faux), 'le piège ' + faux); return l; }).join(''),
  feuille(K) { const c = K.c, nb = K.nb, E = K.encre, LO = 'lilita-one', { F, Fr, Fv, Fq, D, C, O } = crayon(K, 4.6), CX = suite(5, i => 151 + i * 187); let s = K.fond(c('ciel')) + C(K.ro(890, 210, 250, c('ciel2'), RIEN));
    // ── La panne d'ascenseur, au bord du barrage. ──
    s += K.g(842, 236, panne());
    s += titre(K, 68, 94, 'À contre-', 86, { F: LO, a: 'start', f: c('saumon'), bord: '#ffffff', be: 14, ombre: E }) + titre(K, 68, 176, 'courant', 86, { F: LO, a: 'start', f: c('nuit'), bord: '#ffffff', be: 14, ombre: E });
    s += pastille(K, 420, 176, K.n, 42, { f: c('jaune'), z: 44, w: 800 }) + signes(K, 506, 98, 58, p => F('M-24 0Q-4 -20 14 -2L26 -13V13L14 2Q-4 20 -24 0Z', p ? c('saumon') : '#ffffff', p ? '#111' : '#ffffff', 3.6));
    s += K.consigne(66, 220, 650, 232, { z: 42, w: 700, lh: 1.09 });
    // ── Le barrage : cinq couloirs d'eau entre des murs. ──
    s += Fq(-40, 458, 1130, 1200, c('beton'), 0, '#ffffff', 5) + Fq(-40, 458, 1130, 22, c('beton2'), 0, '#dddddd', 5);
    s += CX.map((x, i) => couloir(x, i)).join('');
    // ── La rivière et ses lettres. ──
    s += F('M-40 1258Q0 1236 40 1258T120 1258T200 1258T280 1258T360 1258T440 1258T520 1258T600 1258T680 1258T760 1258T840 1258T920 1258T1000 1258T1080 1258V1700H-40Z', c('nuit'), '#ffffff', 5) + C(suite(7, i => K.p(`M${60 + i * 150} ${1452 + (i % 3) * 14}q14 -9 28 0t28 0`, 'none', K.o(5, 'opacity=".5"', c('eau2')))).join(''));
    s += K.r(61, 1296, 928, 138, '#ffffff', 16, K.o(5)) + RIVIERE.map(([v, l], i) => { const x = 107.4 + i * 92.8; return (i ? D(`M${x - 46.4} 1306V1424`, 2.8, c('eau2'), '#aaaaaa') : '') + K.t(x, 1331, ecrit(v), 44, { w: 800 }) + pastille(K, x, 1392, l, 30, { f: c('jaune'), z: 42, w: 800 }); }).join('');
    s += `<g class="cases">${CX.map((x, i) => K.r(x - 54, 492, 108, 108, '#ffffff', 12, K.o(5.4)) + K.corr(K.t(x, 548, K.P.reponse[i], 82, { w: 800, f: K.ROUGE }))).join('')}</g>`;
    return s + K.pied({ w: 700, z: 20, f: nb ? '#111' : '#ffffff' });
    /** Un couloir : le départ, deux chutes, le saumon et son nombre. */
    function couloir(x, i) { const [O2, y] = ECHELLES[i]; let g = Fq(x - 81, 612, 162, 660, c('eau'), 0, '#ffffff', 5) + C(K.r(x - 79, 700, 158, 60, c('eau2'), 0, RIEN) + K.r(x - 79, 846, 158, 60, c('eau2'), 0, RIEN));
      g += K.r(x - 62, 624, 124, 76, '#ffffff', 12, K.o(4.4, 'stroke-dasharray="11 9"')) + note(K, x, 663, ecrit(depart(ECHELLES[i])), 54, { w: 800 });
      g += O2.map((o, j) => { const Y = 764 + j * 146; return fleche(x, Y - 47) + F(`M${x - 81} ${Y - 26}H${x + 81}V${Y + 34}H${x - 81}Z`, c('beton'), '#ffffff', 4.6) + K.t(x, Y + 5, o, 54, { w: 800 }) + chute(x, Y + 36); }).join('');
      g += K.g(x, 1062, saumon(i), .98, i % 2 ? -72 : -64);
      return g + F(`M${x - 81} 1150q13 -15 27 0t27 0t27 0t27 0t27 0t27 0V1266H${x - 81}Z`, c('ecume'), '#ffffff', 4.4) + K.t(x, 1200, y, 58, { w: 800 }); }
    function fleche(x, y) { return D(`M${x} ${y - 9}V${y + 12}M${x - 11} ${y + 1}L${x} ${y + 12}L${x + 11} ${y + 1}`, 5.4, nb ? '#111' : c('nuit')); }
    function chute(x, y) { return D(suite(7, k => `M${x - 66 + k * 22} ${y + 6}v${[20, 34, 24, 40, 22, 32, 20][k]}`).join(''), 4.6, c('ecume'), '#999999'); }
    /** Un saumon qui saute, vu de côté, la tête à droite. */
    function saumon(i) { const S = c('saumon'), V = c('saumon2'), B = c('dos'); let g = F('M-50 0L-92 -30Q-80 0 -92 30Z', B, '#bbbbbb') + F('M-14 -30Q-4 -54 22 -50Q20 -38 26 -30Z', B, '#bbbbbb') + F('M-6 27Q-22 48 -4 52Q12 44 18 26Z', B, '#bbbbbb');
      g += F('M84 4C64 -30 12 -42 -56 -4Q-60 2 -56 7C8 42 66 34 84 4Z', S, '#dddddd') + O('M80 8C56 32 6 38 -52 8C0 20 40 20 80 8Z', V) + D('M84 4Q70 12 58 9', 4) + D('M42 -24Q30 0 42 25', 4) + D('M-34 -6L-22 0L-34 6M-12 -10L0 -2L-12 6M12 -12L22 -4L12 6', 3.4, B, '#777777');
      g += Fr(60, -7, 9, '#ffffff', '#ffffff', 3.4) + Fr(62, -7, 3.6, E, '#111', 1);
      return g + [F('M46 -29Q56 -4 47 23L38 25Q48 -2 37 -30Z', c('jaune'), '#ffffff', 3.4), '', D('M48 -13Q28 -16 14 -38', 5.4, c('nuit')) + Fr(60, -7, 14, c('jaune'), '#ffffff', 3.8) + Fr(61, -7, 7.5, '#ffffff', '#ffffff', 3) + Fr(63, -7, 3, E, '#111', 1), '', F('M46 -29Q56 -4 47 23L38 25Q48 -2 37 -30Z', '#ffffff', '#ffffff', 3.4)][i]; }
    /** Le plus gros saumon, sac au dos, devant l'ascenseur. */
    function panne() { let g = '';
      g += Fq(-6, -168, 156, 392, c('beton'), 8, '#ffffff', 5) + Fq(14, -90, 116, 314, c('beton2'), 0, '#dddddd', 4.6) + D('M72 -90V224', 4.4) + K.decor(Fq(-26, -160, 196, 60, c('jaune'), 6, '#ffffff', 5) + K.t(72, -129, 'EN PANNE', 38, { F: LO }));
      const S = c('saumon'), V = c('saumon2'), B = c('dos'); g += F('M10 -76Q50 -72 54 -26Q40 -22 24 -30Z', B, '#bbbbbb', 5) + F('M-44 174L-92 214Q-46 226 -14 214L18 222Q14 196 -18 170Z', B, '#bbbbbb', 5) + F('M-104 74Q-136 96 -124 122L-92 104Z', B, '#bbbbbb', 5);
      g += F('M-52 -92C-112 -72 -122 60 -58 184Q-34 196 -10 182C36 80 30 -60 -10 -96Q-28 -120 -52 -92Z', S, '#dddddd', 5) + O('M-54 -40C-108 20 -88 110 -54 178C-34 170 -60 60 -54 -40Z', V) + D('M-104 -4Q-60 14 -14 -14', 4.4);
      g += F('M-86 -48C-104 -46 -110 -30 -92 -26L-60 -28', S, '#dddddd', 5) + D('M-94 -28Q-80 -20 -66 -24', 4.4) + Fr(-46, -58, 17, '#ffffff', '#ffffff', 4.4) + Fr(-42, -64, 7, E, '#111', 1) + D('M-66 -82Q-50 -92 -30 -80', 5);
      g += D('M10 76L-16 84M8 100L-14 104', 4, B, '#777777') + Fq(6, 8, 62, 92, c('nuit'), 14, '#ffffff', 5) + Fq(16, 52, 42, 36, c('eau2'), 6, '#dddddd', 4) + D('M6 20Q-40 26 -40 70Q-30 96 6 90', 6, nb ? '#111' : c('nuit')) + F('M-58 96Q-84 112 -78 138Q-54 140 -40 112Z', B, '#bbbbbb', 5);
      return g; } },
  etapes: ['On remonte : la dernière opération se défait en premier, par son contraire. De gauche à droite : 16 − 6 = 10 et 10 : 2 = 5 (C) ; 30 : 3 = 10 et 10 − 6 = 4 (O) ; 20 + 8 = 28 et 28 : 4 = 7 (L) ;', '6 : 2 = 3 et 3 − 8 = −5 (Z) ; 3 + 5 = 8 et 8 × 2 = 16 (A). Le mot est COLZA. On contrôle en redescendant avec l’eau : 5 × 2 + 6 = 16. Défaire dans le mauvais ordre donne M, H, T, B, R.'] };

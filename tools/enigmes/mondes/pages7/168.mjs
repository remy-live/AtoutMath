// LES ÎLES VOLANTES — trois diagrammes en barres, cinq phrases ; chacune n'est vraie que pour une île. Le même nombre 6 revient trois fois : moyenne de l'une, médiane de l'autre, étendue de la troisième, et l'on ne peut pas les confondre sans se tromper d'île.
// Les pièges : la médiane sans ranger (la barre du milieu : 3, 9 et 2, aucune ne vaut 6), l'étendue prise pour la plus grande barre. Les 243 suites possibles ont été passées au dictionnaire : aucun autre mot à moins de quatre erreurs.
// Les barres sont tracées par le code sur une graduation régulière. Unicité : verifier() teste chaque phrase sur les trois séries et exige une seule île.
import { RIEN, boules, crayon, dit, echelle, etendue, exige, mediane, moyenne, note, pastille, signes, suite, titre } from '../outils-7-17.mjs';
const ILES = [['Alizé', [5, 10, 3, 8, 4], 'rose'], ['Bora', [6, 1, 9, 7, 2], 'or'], ['Autan', [5, 8, 2, 6, 4], 'violet']], JOURS = ['L', 'M', 'M', 'J', 'V'];
const PHRASES = [['Mon étendue est 6.', L => etendue(L) === 6000, 'ISR'], ['Ma moyenne est 6.', L => moyenne(L) === 6000, 'EMV'], ['Ma médiane est 6.', L => mediane(L) === 6000, 'PCA'], ['Ma moyenne = ma médiane.', L => moyenne(L) === mediane(L), 'GNT'], ['Ma moyenne > ma médiane.', L => moyenne(L) > mediane(L), 'OLB']];
const qui = ([t, f]) => { const R = [0, 1, 2].filter(i => f(ILES[i][1])); exige(R.length === 1, `« ${t} » : ${R.length} îles`); return R[0]; };
export default { nom: 'Les îles volantes', reponse: 'RECTO', dur: 2, maths: ['lire moyenne, médiane et étendue sur un diagramme en barres'], mecanisme: 'à chaque phrase, l’île qui l’a dite', monde: 'trois îles suspendues dans le ciel du matin, un bulletin météo présenté par un mouton-nuage', source: '4e, chapitre 17',
  police: 'baloo-2', polices: ['sniglet'], C: { encre: '#2b2350', ciel: '#8fd0f0', ciel2: '#ffe3cf', creme: '#fffdf6', rose: '#ff7f8f', or: '#ffbf3f', violet: '#9d7bea', herbe: '#6cc36b', roche: '#b98d74', roche2: '#96694f', nuage: '#ffffff', corr: '#c4003c' },
  NB: { ciel: '#ffffff', ciel2: '#ffffff', creme: '#ffffff', rose: '#d0d0d0', or: '#d0d0d0', violet: '#d0d0d0', herbe: '#ffffff', roche: '#ffffff', roche2: '#e2e2e2', nuage: '#ffffff' },
  consigne: 'Cinq jours de soleil sur trois îles. Chaque phrase n’est vraie que pour UNE île : trouve laquelle, et écris la lettre qui est dans sa colonne.',
  pouce: 'Commence par l’étendue, elle se lit en un coup d’œil. Et pour la médiane, range !',
  verifier: () => PHRASES.map(p => p[2][qui(p)]).join(''),
  marque: (K, i) => pastille(K, 0, 0, i + 1, 27, { f: K.c('or'), z: 40 }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, cr = crayon(K, 4), { A, F, Fr, Fv, Fq, T, D, C } = cr;
    const nuage = (x, y, k, q = .75) => C(K.g(x, y, K.p(boules([[-60, 0, 26], [-24, -18, 36], [22, -10, 32], [58, 4, 22], [0, 8, 28]]), '#ffffff', `${RIEN} opacity="${q}"`), k));
    let s = K.fond(nb ? '#ffffff' : K.degrade('ciel', [[0, '#7cc4ec'], [.55, '#bfe4f2'], [1, '#ffe3cf']])) + nuage(90, 560, 1.1) + nuage(980, 330, 1) + nuage(500, 830, 1.3) + nuage(40, 830, .9) + nuage(1010, 850, 1);
    s += titre(K, 66, 100, 'Les îles volantes', 88, { F: 'sniglet', w: 800, a: 'start', f: c('creme'), bord: E, be: 20, ombre: c('rose'), dx: 6, dy: 8 });
    s += K.consigne(66, 148, 918, 164, { z: 43, w: 600, lh: 1.14, v: 'center' });
    // ── Trois îles, chacune portant son diagramme. ──
    const P = [[66, 640], [380, 712], [694, 640]]; s += K.g(556, 380, mouton(), .92) + ILES.map((q, i) => ile(...P[i], q, i)).join('');
    // ── Le tableau des phrases. ──
    const Y0 = 868, wt = 534, w = 128, h = 65, X = (i) => 66 + wt + w * (i + .5); s += Fq(66, Y0, 918, 56 + 5 * h, c('creme'), 16);
    s += K.t(98, Y0 + 30, 'Qui a dit…', 40, { w: 700, a: 'start' }) + ILES.map((q, i) => K.t(X(i), Y0 + 30, q[0], 36, { w: 700 })).join('') + D(suite(3, i => `M${66 + wt + w * i} ${Y0}v${56 + 5 * h}`).join(''), 3);
    s += PHRASES.map((p, j) => { const y = Y0 + 56 + h * (j + .5); return D(`M66 ${y - h / 2}H984`, 3) + pastille(K, 104, y, j + 1, 25, { f: c('or'), z: 38 }) + K.t(140, y + 3, p[0], 37, { a: 'start', w: 600 }) + [...p[2]].map((l, i) => K.t(X(i), y + 3, l, 48, { w: 800 }) + (qui(p) === i ? K.corr(K.ro(X(i), y, 28, 'none', K.o(6, '', K.ROUGE))) : '')).join(''); }).join('');
    s += K.cases(1352, { cote: 116, jeu: 40, rx: 26, marque: 33, z: 84, x: 596 });
    s += K.g(134, 1400, ((d) => K.p(d, 'none', K.o(8)) + K.p(d, '#ffffff', RIEN))(boules([[-42, 10, 28], [-14, -12, 36], [24, -6, 32], [46, 14, 24], [2, 18, 30]])) + K.t(2, 4, K.n, 46, { w: 800 })) + signes(K, 88, 1476, 46, (p) => suite(8, i => D(`M0 -13v-5`, 3.4).replace('<path', `<path transform="rotate(${i * 45})"`)).join('') + Fr(0, 0, 10, p ? c('or') : '#ffffff', p ? '#444444' : '#ffffff', 3));
    return s + K.pied({ w: 600, z: 21, f: E });
    /** Une île : son panneau gradué de 0 à 10, ses barres, l'herbe et ses jours, le rocher et son nom. (x, y) : le coin bas gauche du panneau. */
    function ile(x, y, [nom, L, f], n) { const W0 = 290, u = 22, ox = x + 66, p = 42, y0 = y - 16; let g = '';
      g += F(`M${x + 6} ${y + 40}C${x + 20} ${y + 84} ${x + 50} ${y + 90} ${x + 72} ${y + 118}C${x + 96} ${y + 126} ${x + 108} ${y + 152} ${x + 142} ${y + 158}C${x + 168} ${y + 140} ${x + 196} ${y + 132} ${x + 214} ${y + 112}C${x + 246} ${y + 100} ${x + 270} ${y + 80} ${x + W0 - 6} ${y + 40}Z`, c('roche')) + D(`M${x + 66} ${y + 74}l22 10M${x + 196} ${y + 70}l26 -6M${x + 118} ${y + 138}l20 8`, 3.4, c('roche2'), '#999999');
      g += Fq(x + 2, y - 304, W0 - 4, 310, c('creme'), 14);
      g += F(`M${x - 8} ${y + 14}Q${x - 12} ${y} ${x + 6} ${y}H${x + W0 - 6}Q${x + W0 + 12} ${y} ${x + W0 + 8} ${y + 14}C${x + W0} ${y + 62} ${x + W0 - 20} ${y + 44} ${x + W0 - 42} ${y + 52}C${x + W0 - 66} ${y + 66} ${x + W0 - 84} ${y + 38} ${x + 150} ${y + 50}C${x + 110} ${y + 64} ${x + 90} ${y + 40} ${x + 62} ${y + 50}C${x + 32} ${y + 60} ${x - 2} ${y + 56} ${x - 8} ${y + 14}Z`, c('herbe'));
      const a = echelle(K, ox, y0, 0, 10, u, 1, 2, { w: 5 * p + 6, z: 36, q: '#c3bcd8', gr: 600 }); g += a.svg + K.t(ox + 18, y - 276, 'soleil (h)', 36, { a: 'start', w: 600 });
      g += L.map((v, i) => Fq(ox + 10 + i * p, a.py(v), 32, v * u, c(f), 0, '#d0d0d0', 3.4)).join('') + D(`M${ox} ${y0}h${5 * p + 6}`, 4) + JOURS.map((d, i) => K.t(ox + 26 + i * p, y + 23, d, 36, { w: 700 })).join('');
      g += Fq(x + 67, y + 54, 152, 58, '#ffffff', 10) + K.t(x + 143, y + 84, nom, 40, { w: 800 });
      return g + note(K, x + 143, y + 135, `${dit(moyenne(L))} | ${dit(mediane(L))} | ${dit(etendue(L))}`, 36); }
    /** Le mouton-nuage présentateur : sa laine est un nuage, il tient une baguette. */
    function mouton() { const d = boules([[-62, 4, 30], [-34, -26, 34], [6, -38, 38], [46, -22, 34], [68, 10, 28], [30, 26, 34], [-14, 30, 34], [-46, 26, 28], [0, 0, 40]]); let g = D('M-30 52v34M36 50v36', 11, E) + D('M-30 80v8M36 78v10', 11, E);
      g += K.p(d, 'none', K.o(8)) + K.p(d, '#ffffff', RIEN) + D('M-46 -8q8 -14 22 -8M20 -32q14 -4 20 8M34 26q12 2 16 -10', 3.4, nb ? '#999' : '#b9d3e6', '#999999');
      g += F('M-92 -30Q-124 -34 -130 -16Q-116 -4 -96 -12ZM-34 -34Q-6 -46 2 -28Q-8 -14 -30 -18Z', nb ? '#ffffff' : '#ffd3c4') + F('M-92 -44Q-64 -58 -36 -44Q-30 8 -46 22Q-64 32 -82 22Q-98 8 -92 -44Z', nb ? '#ffffff' : '#ffd3c4') + ((q) => K.p(q, 'none', K.o(8)) + K.p(q, '#ffffff', RIEN))(boules([[-84, -46, 13], [-66, -55, 16], [-46, -48, 14]]));
      g += [-78, -52].map(x => K.ro(x, -16, 9, '#ffffff', K.o(2.8)) + K.ro(x - 2, -14, 4.6, E, RIEN)).join('') + D('M-72 6l6 5l6 -5M-66 11v5M-74 18q8 6 16 0', 3.2);
      return g + K.g(-66, 42, F('M0 0L-20 -12V12ZM0 0L20 -12V12Z', c('rose'), '#bbbbbb', 3) + Fr(0, 0, 6, c('rose'), '#bbbbbb', 3)); } },
  etapes: ['Alizé : total 30, moyenne 6 ; rangée, 3 ; 4 ; 5 ; 8 ; 10, médiane 5 ; étendue 10 − 3 = 7. Bora : total 25, moyenne 5 ; rangée, 1 ; 2 ; 6 ; 7 ; 9, médiane 6 ; étendue 9 − 1 = 8. Autan : total 25, moyenne 5 ; rangée, 2 ; 4 ; 5 ; 6 ; 8, médiane 5 ; étendue 8 − 2 = 6.', 'Phrase 1, Autan (R). Phrase 2, Alizé (E). Phrase 3, Bora (C). Phrase 4, Autan (T). Phrase 5, Alizé (O). Le mot : RECTO.'] };

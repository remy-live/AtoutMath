// LE MOTIF SUIVANT — un magazine de mode pour coccinelles : cinq collections, chacune montre ses étapes 1, 2 et 3 ; trois carapaces sur cintre, une seule est l'étape 4.
// Les pièges : ajouter encore la même chose quand l'ajout grandit (1, 3, 6 puis 9 ; 1, 4, 9 puis 14), oublier un bras de la croix, faire tourner le point d'un cran de trop.
// Unicité : verifier() fabrique l'étape 4 avec la règle qui a dessiné les étapes 1 à 3, et exige qu'une carapace, et une seule, porte exactement les mêmes points aux mêmes places ; aucune mauvaise combinaison de lettres ne fait un mot.
import { RIEN, crayon, doux, n1, pastille, seul, signes, suite } from '../outils-6-20.mjs';
const rang = (n, y, p) => suite(n, i => [(i - (n - 1) / 2) * p, y]);
// Les cinq règles : étape n → les points [x, y, vide ?] sur une carapace de rayon 62.
const REGLES = [
  (n) => suite(n, i => [[-17, -38 + i * 25], [17, -38 + i * 25]]).flat(),
  (n) => suite(n, i => rang(i + 1, -36 + i * 23, 23)).flat(),
  (n) => suite(6, i => { const a = (-90 + i * 60) * Math.PI / 180; return [n1(37 * Math.cos(a)), n1(37 * Math.sin(a)), i === (n - 1) % 6 ? '' : 'vide']; }),
  (n) => [[0, 0], ...suite(n - 1, i => [[0, -1], [1, 0], [0, 1], [-1, 0]].map(([a, b]) => [a * (i + 1) * 16, b * (i + 1) * 16])).flat()],
  (n) => suite(n, i => rang(n, (i - (n - 1) / 2) * 21, 21)).flat()];
const RAYON = [9, 8.4, 9.5, 6.6, 7.6], FOND = ['rouge', 'soleil', 'menthe', 'rose', 'ciel'];
// Pour chaque collection : l'étape 4 et deux faussaires.
const CHOIX = [
  [['A', [...REGLES[0](3), [0, 37]]], ['B', REGLES[0](4)], ['V', REGLES[0](5).map(([x, y]) => [x, (y - 12) * .8])]],
  [['E', REGLES[1](4)], ['L', [...REGLES[1](3), ...rang(3, 33, 23)]], ['O', [...REGLES[1](3), ...rang(2, 33, 23)]]],
  [['S', REGLES[2](5)], ['D', REGLES[2](1)], ['R', REGLES[2](4)]],
  [['U', REGLES[3](4).filter(([x, y]) => !(x === 48 || x === -48))], ['E', REGLES[3](4)], ['I', REGLES[3](4).slice(1)]],
  [['P', suite(3, i => rang(4, (i - 1) * 21, 21)).flat()], ['T', REGLES[4](4)], ['M', REGLES[4](4).filter(([x, y]) => !(x > 30 && y > 0))]]];
const clef = (L) => L.map(([x, y, v]) => `${Math.round(x)};${Math.round(y)};${v || ''}`).sort().join(' ');
export default { nom: 'Le motif suivant', reponse: 'BERET', dur: 1, maths: ['trouver l’étape suivante d’un motif évolutif'], mecanisme: 'une carapace de plus dans le défilé', monde: 'la couverture d’un magazine de mode pour coccinelles', source: '6e, chapitre 20',
  police: 'jost', polices: ['abril-fatface'], C: { encre: '#1d1418', fond: '#ffe9a6', blanc: '#fffdf6', rouge: '#f2503b', soleil: '#ffc62e', menthe: '#69cfb0', rose: '#ff9fbd', ciel: '#7cc4ee', lilas: '#cdb6ee', corr: '#7a1fd0' }, NB: { fond: '#ffffff', blanc: '#ffffff', rouge: '#ffffff', soleil: '#ffffff', menthe: '#ffffff', rose: '#ffffff', ciel: '#ffffff', lilas: '#ffffff' },
  consigne: 'Sur chaque ligne, les pois suivent un motif. Quelle carapace est l’étape 4 ? Écris sa lettre.', pouce: 'Qu’est-ce qui a été ajouté entre l’étape 2 et l’étape 3 ? Est-ce la même chose qu’avant ?',
  verifier: () => REGLES.map((f, i) => seul(CHOIX[i], ([, q]) => clef(q) === clef(f(4)), 'ligne ' + (i + 1))[0]).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, P = crayon(K, 4), A = 'abril-fatface', Y = (i) => 558 + i * 166, XE = [178, 324, 470], XC = [624, 763, 902];
    let s = K.fond(c('fond')) + (nb ? '' : K.fond(K.trame('pois', '#ffd772', { pas: 46, r: 8, a: 45 })));
    // Le titre du magazine, et la vedette qui passe devant.
    s += K.t(68, 114, 'Le motif', 104, { F: A, a: 'start', f: nb ? '#fff' : c('rouge'), halo: nb ? '#111' : '#fffdf6', he: nb ? 8 : 14 }) + K.t(68, 208, 'suivant', 104, { F: A, a: 'start', f: nb ? '#fff' : c('rouge'), halo: nb ? '#111' : '#fffdf6', he: nb ? 8 : 14 });
    s += K.consigne(68, 272, 640, 156, { z: 42, w: 600, lh: 1.2, v: 'center' }) + vedette(K, P, 856, 246);
    // Le podium : un long tapis blanc, la colonne des cintres à droite.
    s += K.r(-40, 452, 1130, 854, nb ? '#fff' : c('blanc'), 0, K.o(5)) + (nb ? K.li(556, 452, 556, 1306, 4) : K.r(556, 454, 530, 850, '#ffe1e6', 0, RIEN)) + suite(4, i => K.p(`M-40 ${Y(i) + 82}H1090`, 'none', K.o(3))).join('');
    REGLES.forEach((f, i) => { const y = Y(i), F = c(FOND[i]);
      s += XE.map((x, j) => coccinelle(K, P, x, y + 6, F, f(j + 1), RAYON[i], i)).join('');
      s += pastille(K, 86, y - 40, i + 1, 27, 40, { f: E, ft: '#ffffff' });
      s += CHOIX[i].map(([l, q], j) => cintre(K, P, XC[j], y - 4, F, q, RAYON[i]) + pastille(K, XC[j] + 59, y + 54, l, 26, 36) + (clef(q) === clef(f(4)) ? K.corr(K.ro(XC[j] + 59, y + 54, 30, 'none', K.o(6, '', K.ROUGE))) : '')).join(''); });
    // Les étiquettes des colonnes, au bord du tapis.
    const et = (x, t, w) => K.r(x - w / 2, 428, w, 48, E, 24, K.o(4)) + K.t(x, 453, t, 36, { w: 700, f: '#ffffff' }); s += XE.map((x, i) => et(x, 'étape ' + (i + 1), 138)).join('') + et(765, 'étape 4 ?', 412);
    // Les cases ; le numéro du magazine et son prix en coccinelles.
    s += K.cases(1358, { cote: 104, jeu: 28, z: 78, dessin: (x, y, k, i) => K.r(x, y, k, k, '#ffffff', 6, K.o(5)) + pastille(K, x + 4, y + 2, i + 1, 24, 36, { f: E, ft: '#ffffff' }) });
    s += K.t(66, 1412, 'n° ' + K.n, 42, { F: A, a: 'start' }) + signes(K, 896, 1412, 36, p => K.ro(0, 3, 15, p ? nb ? '#111' : c('rouge') : '#fff', K.o(3.6)) + K.p('M-9 -10A9 9 0 0 1 9 -10Z', E, K.o(2)) + K.li(0, -11, 0, 17, 3, p && nb ? 'style="stroke:#fff"' : ''));
    return s + (nb ? '' : K.p('M-40 1500H1090V1640H-40Z', '#ffd45e', RIEN)) + K.pied({ z: 20, w: 600 }); },
  etapes: ['1 : une rangée de 2 pois de plus, B. 2 : la nouvelle rangée a un pois de plus que la précédente (1, puis 2, puis 3), donc 4 : c’est E.', '3 : le pois noir avance d’un cran à chaque étape, R. 4 : chaque bras de la croix grandit d’un pois, E.', '5 : des carrés de 1, 2, puis 3 pois de côté. Le suivant a 4 rangées de 4, soit 16 pois : T.', 'Ce qui grandit, c’est parfois l’ajout lui-même ! Au prochain défilé, toutes en BÉRET.'] };
/** Les pois d'une carapace. */
function pois(K, q, r) { return q.map(([x, y, v]) => K.ro(x, y, r, v ? '#ffffff' : K.encre, K.o(3))).join(''); }
/** Une coccinelle vue de dessus : la carapace, la tête, l'accessoire de sa collection. */
function coccinelle(K, P, x, y, f, q, r, k) { const nb = K.nb, E = K.encre, T = nb ? '#fff' : K.c('lilas'); let s = [-1, 1].map(m => K.p(`M${m * 52} -30L${m * 70} -38M${m * 61} 4H${m * 74}M${m * 50} 36L${m * 66} 50`, 'none', K.o(6))).join('');
  s += K.p('M-9 -70C-12 -84 -22 -88 -28 -84M9 -70C12 -84 22 -88 28 -84', 'none', K.o(4)) + K.p('M-26 -50C-28 -72 -14 -78 0 -78C14 -78 28 -72 26 -50Z', T, K.o(4)) + K.ro(0, 0, 62, f, K.o(4.6)) + K.p('M0 62V52', 'none', K.o(4)) + pois(K, q, r);
  // Un accessoire par collection : nœud, lunettes, fleur, couronne, écharpe.
  s += [() => P.F('M0 -68L-18 -78V-58ZM0 -68L18 -78V-58Z', K.c('soleil'), '#fff', 3), () => K.r(-20, -72, 17, 11, E, 4, RIEN) + K.r(3, -72, 17, 11, E, 4, RIEN) + K.li(-6, -68, 6, -68, 3), () => suite(5, i => P.Fr(15 + 7 * Math.cos(i * 1.2566), -72 + 7 * Math.sin(i * 1.2566), 5, K.c('rose'), '#fff', 2.4)).join('') + P.Fr(15, -72, 4, K.c('soleil'), '#fff', 2), () => P.F('M-15 -66V-82L-7 -75L0 -85L7 -75L15 -82V-66Z', K.c('soleil'), '#fff', 3), () => P.F('M-27 -58Q0 -68 27 -58V-48Q0 -58 -27 -48Z', K.c('rouge'), '#ddd', 3)][k]();
  return K.g(x, y, s); }
/** Une carapace sur son cintre. */
function cintre(K, P, x, y, f, q, r) { return K.g(x, y, K.p('M0 -53V-59C0 -63 8 -63 8 -68C8 -75 -5 -76 -7 -69', 'none', K.o(4.4)) + K.g(0, 0, K.ro(0, 0, 62, f, K.o(4.8)) + K.p('M0 62V52', 'none', K.o(4)) + pois(K, q, r), .87)); }
/** La vedette de la couverture : debout, une main sur la hanche, des lunettes et un foulard (pas de chapeau, qui soufflerait le mot). */
function vedette(K, P, x, y) { const nb = K.nb, E = K.encre, c = K.c, V = c('lilas'); let s = '';
  // Les jambes, les bottines.
  s += P.T('M-24 92L-34 172', 11, V, '#fff', 4) + P.T('M30 90C52 116 44 140 56 170', 11, V, '#fff', 4) + P.F('M-50 168H-22V186H-62C-62 176 -56 172 -50 168Z', c('menthe'), '#fff', 4) + P.F('M44 164H72C78 172 88 172 92 186H44Z', c('menthe'), '#fff', 4);
  // Les bras : un sur la hanche, l'autre qui salue.
  s += P.T('M-70 6C-112 14 -108 56 -70 56', 11, V, '#fff', 4) + P.T('M70 0C108 -14 116 -50 108 -84', 11, V, '#fff', 4) + P.F('M96 -84C92 -104 108 -112 116 -100C126 -96 122 -80 112 -78Z', V, '#fff', 4);
  // La carapace, ses pois à elle, son revers.
  s += K.p('M0 -52C54 -52 88 -14 86 32C84 78 48 104 0 104C-48 104 -84 78 -86 32C-88 -14 -54 -52 0 -52Z', c('rouge'), K.o(5)) + [[-50, 4, 14], [48, -4, 14], [-46, 58, 16], [48, 60, 15], [2, 34, 0], [-14, 84, 0]].filter(p => p[2]).map(([a, b, r]) => K.ro(a, b, r, E, RIEN)).join('') + K.p('M0 -20V104', 'none', K.o(4)) + P.F('M-30 -50L0 -6L30 -50Z', c('blanc'), '#fff', 4);
  // La tête, les lunettes, le foulard qui vole, les antennes.
  s += P.F('M34 -58C70 -58 88 -40 132 -44C116 -28 122 -20 132 -8C92 -6 62 -26 30 -42Z', c('soleil'), '#fff', 4) + K.p('M-20 -140C-28 -170 -50 -182 -70 -172M16 -142C22 -172 42 -186 62 -178', 'none', K.o(5)) + P.Fr(-72, -170, 8, V, '#fff', 4) + P.Fr(64, -176, 8, V, '#fff', 4) + P.F('M0 -148C40 -148 58 -122 56 -94C54 -64 30 -48 0 -48C-30 -48 -54 -64 -56 -94C-58 -122 -40 -148 0 -148Z', V, '#fff', 5) + P.F('M-44 -60Q0 -36 46 -62L42 -40Q0 -20 -40 -40Z', c('soleil'), '#fff', 4);
  s += P.F('M-56 -108C-40 -114 -14 -112 -4 -106H6C16 -112 42 -114 56 -108C58 -84 44 -76 30 -78C14 -80 8 -92 4 -100H-4C-8 -92 -14 -80 -30 -78C-46 -76 -58 -86 -56 -108Z', E, '#111', 3) + K.p('M-44 -102L-34 -92M18 -102L30 -90', 'none', K.o(4, '', '#ffffff')) + K.p('M-12 -64Q2 -56 14 -66', 'none', K.o(4));
  return K.g(x, y, s, .98); }

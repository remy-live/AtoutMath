// LA CLEF DE VOÛTE (défi) — une arche de onze pierres où les nombres grandissent de gauche à droite (ce n'est PAS une droite graduée : les places ne sont pas régulières) : 1, 2 et 3 sont déjà posées, deux places vides avant 1, entre 1 et 2, entre 2 et 3, après 3. Dix pierres au sol : fractions, nombres mixtes.
// Les pièges : ranger d'après les numérateurs ; lire 5 sur 4 comme « entre 4 et 5 » ; poser 8 quarts ou 9 tiers, qui valent 2 et 3, déjà en place (la consigne annonce deux pierres en trop).
// Unicité : verifier() retire les pierres égales à un entier posé (il y en a deux), range les huit autres en fractions exactes, et exige deux pierres par intervalle, toutes différentes.
import { FR, compare, crayon, doux, exacte, exige, oval, part, pastille, RIEN, semis, suite, titre, valeur, vers } from '../outils-6-07.mjs';
const SOL = [[[5, 2], 'A'], [[8, 4], 'S'], [[1, 2], 'E'], [[10, 3], 'N'], [[1, [2, 3]], 'P'], [[15, 4], 'T'], [[2, [1, 3]], 'H'], [[3, 4], 'L'], [[9, 3], 'I'], [[5, 4], 'E']];
// L'arche, de gauche à droite : un entier déjà gravé, ou une place vide.
const ARCHE = [null, null, 1, null, null, 2, null, null, 3, null, null], POSES = ARCHE.filter(Boolean), enTrop = ([v]) => POSES.some(n => compare(exacte(v), [n, 1]) === 0);
const rangees = () => SOL.filter(p => !enTrop(p)).sort((a, b) => compare(exacte(a[0]), exacte(b[0])));
const X = 525, Y = 918, R = 452, r = 298, DA = 180 / 11, ANG = (i) => 180 + DA * i;
export default { nom: 'La clef de voûte', reponse: 'ELEPHANT', dur: 3, maths: ['ranger fractions, entiers et nombres mixtes'], mecanisme: 'remplir une arche dans l’ordre', monde: 'le chantier d’un pont romain, mené par les oies du Capitole', source: '6e, chapitre 7',
  police: 'stix-two-text', polices: ['cinzel'], C: { encre: '#33231d', ciel: '#d3e8ee', pierre: '#eddcb8', pierre2: '#d8bf90', eau: '#5fafb9', brique: '#c9563a', olive: '#8a9a4c', sable: '#f1dfb2', pourpre: '#7c2f4a', corr: '#b3007a' }, NB: { ciel: '#ffffff', pierre: '#ffffff', pierre2: '#e2e2e2', eau: '#ffffff', brique: '#b5b5b5', olive: '#dddddd', sable: '#ffffff', pourpre: '#555555' },
  consigne: 'Sur l’arche, les nombres grandissent de gauche à droite. Écris dans chaque place vide la lettre de la pierre du sol qui convient. Deux pierres sont en trop : elles valent chacune un nombre déjà posé.', pouce: 'Combien d’unités entières dans chaque fraction ? Range d’abord entre les entiers.',
  verifier: () => { const L = rangees(), P = ARCHE.map(n => n === null ? null : [n, 1]); exige(L.length === 8 && SOL.length === 10, 'deux pierres en trop, pas plus'); const Q = [...L]; ARCHE.forEach((n, i) => { if (n === null) P[i] = exacte(Q.shift()[0]); }); exige(P.every((v, i) => !i || compare(P[i - 1], v) < 0), 'une pierre ne tient pas entre les entiers posés'); return L.map(p => p[1]).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, G = 'cinzel', { A, F, Fr, Fv, Fq, T, D, C } = crayon(K, 4), n1 = K.n1, bloc = part(X, Y, R, 180, 360, r);
    // ── Le ciel, les collines, les cyprès. ──
    let s = K.fond(c('ciel')) + C(K.p('M-40 470Q160 400 360 450T760 430T1090 460V900H-40Z', '#b9cf9b', RIEN));
    // ── Le pont : le tablier, le mur en grand appareil, la rivière sous l'arche. ──
    s += F(`M-40 470H1090V1010H${X + r}V${Y}A${r} ${r} 0 0 0 ${X - r} ${Y}V1010H-40Z`, c('pierre2'), '#ffffff');
    s += K.dans('mur', `<path d="M-40 470H1090V1010H-40Z"/>`, suite(10, j => D(`M-40 ${524 + j * 54}H1090`, 2.6, '#a98c5a', '#c4c4c4') + suite(12, i => D(`M${-10 + i * 104 + (j % 2) * 52} ${470 + j * 54}v54`, 2.6, '#a98c5a', '#c4c4c4')).join('')).join(''));
    s += K.p(`M${X - r} 1010V${Y}A${r} ${r} 0 0 1 ${X + r} ${Y}V1010Z`, nb ? '#fff' : '#e4f1f2', K.o(4));
    // Le cintre de bois, qui porte les pierres le temps du chantier.
    s += K.p(`M${X - r + 18} ${Y}A${r - 18} ${r - 18} 0 0 1 ${X + r - 18} ${Y}`, 'none', K.o(28)) + K.p(`M${X - r + 18} ${Y}A${r - 18} ${r - 18} 0 0 1 ${X + r - 18} ${Y}`, 'none', K.o(20, '', nb ? '#ffffff' : '#b9793f'));
    s += K.g(X + 6, 954, oie(K, true), 1.06) + F(`M${X - r} 966Q${X - 150} 952 ${X} 966T${X + r} 966V1010H${X - r}Z`, c('eau'), '#ffffff') + suite(7, i => D(`M${270 + i * 74} ${984 + (i % 2) * 10}q10 -8 20 0t20 0`, 3.4, '#d6f1f0', '#999999')).join('');
    // Le parapet, et les ouvrières qui passent.
    s += Fq(-40, 446, 1130, 26, c('pierre'), 0) + [[104, 1], [256, 2], [768, 3], [936, 4]].map(([x, q]) => K.g(x, 446, oie(K, false, q), .46)).join('');
    // ── L'arche : onze pierres. Les gravées d'abord, puis les places vides (ce sont les cases de la réponse). ──
    const vous = (i, k = 0) => part(X, Y, R + k, ANG(i), ANG(i + 1), r - k * .4), mil = (i, q = (R + r) / 2) => vers([X, Y], ANG(i + .5), q), L = rangees();
    s += ARCHE.map((n, i) => { if (n === null) return ''; const [x, y] = mil(i); return F(vous(i, n === 2 ? 26 : 0), c('pierre'), '#dedede', 5) + K.t(x, y + 2, n, 74, { F: G, w: 800 }); }).join('');
    let j = 0; s += `<g class="cases">${ARCHE.map((n, i) => { if (n !== null) return ''; const [x, y] = mil(i), l = L[j++][1]; return K.p(vous(i), '#ffffff', K.o(5)) + K.corr(K.t(x, y + 2, l, 78, { w: 700, f: K.ROUGE })); }).join('')}</g>`;
    // ── Le titre, gravé ; le numéro ; la difficulté en trois amphores. ──
    s += titre(K, 66, 104, 'La clef de voûte', 88, { F: G, w: 800, a: 'start', f: c('pourpre') });
    s += K.t(938, 88, K.n, 66, { F: G, w: 800 }) + K.points(904, 142, { pas: 34, signe: (x, y, p) => K.p(`M${x - 6} ${y - 15}H${x + 6}V${y - 9}C${x + 15} ${y - 4} ${x + 11} ${y + 9} ${x} ${y + 15}C${x - 11} ${y + 9} ${x - 15} ${y - 4} ${x - 6} ${y - 9}Z`, p ? (nb ? '#111' : c('brique')) : '#fff', K.o(3)) });
    s += K.consigne(66, 164, 918, 168, { z: 34, w: 500, lh: 1.2, v: 'center' });
    // ── La rive : dix pierres au sol, un brouillon de cire. ──
    s += F('M-40 1006Q240 996 525 1004T1090 1002V1640H-40Z', c('sable')) + C(semis(70, 0, 1020, 1050, 480, 40, 8).map(([x, y, q]) => q > .6 ? K.p(`M${n1(x - 7)} ${n1(y)}l3 -11l4 9l4 -12l3 14`, 'none', K.o(3, '', '#8a9a4c')) : K.ro(x, y, 1.6 + q * 3, '#cfae6e', RIEN)).join(''));
    s += SOL.map((p, i) => { const x = 157 + (i % 5) * 184, y = 1098 + Math.floor(i / 5) * 184, [v, l] = p, t = [-1.4, 1, -.6, 1.4, -1, 1.2, -1, .8, -1.3, .9][i], u = i % 2;
      let g = F(u ? 'M-82 -78L78 -84L84 66L-78 72Z' : 'M-78 -82L82 -76L78 70L-84 64Z', c('pierre'), '#ffffff', 4.4) + F(u ? 'M-78 72L84 66L80 82L-72 88Z' : 'M-84 64L78 70L72 86L-78 80Z', c('pierre2'), '#dddddd') + D(u ? 'M-68 -62l12 -2M58 -66l10 0M-66 52l10 4' : 'M-64 -66l12 0M60 -58l10 -4M56 50l10 2', 3, '#a98c5a', '#999999');
      g += valeur(K, 0, -24, v, 45, { w: 700 }) + pastille(K, Array.isArray(v[1]) ? -46 : 48, 36, l, 26, { z: 38, w: 700 });
      if (enTrop(p)) g += K.corr(K.p('M-60 -66L56 56M56 -66L-60 56', 'none', K.o(7, 'opacity=".5"', '#888888')));
      return K.g(x, y, g, 1, t); }).join('');
    s += Fq(66, 1392, 918, 96, nb ? '#fff' : '#b9793f', 10) + Fq(78, 1402, 894, 76, '#ffffff', 4, '#ffffff', 3) + K.t(94, 1424, 'brouillon', 28, { a: 'start', i: true, f: nb ? '#777' : '#8a7050' });
    return s + K.pied({ z: 20, w: 500, Ff: G }); },
  etapes: [`Avant 1, je pose ${FR(1, 2)} (E), puis ${FR(3, 4)} (L). Entre 1 et 2, je pose ${FR(5, 4)} = 1 + ${FR(1, 4)} (E), puis 1 + ${FR(2, 3)} (P).`, `Entre 2 et 3, je pose 2 + ${FR(1, 3)} (H), puis ${FR(5, 2)} = 2 + ${FR(1, 2)} (A). Après 3, je pose ${FR(10, 3)} = 3 + ${FR(1, 3)} (N), puis ${FR(15, 4)} = 3 + ${FR(3, 4)} (T).`, `En trop : ${FR(8, 4)} = 2 et ${FR(9, 3)} = 3. Le pont est fini : le premier à passer sera un ÉLÉPHANT !`] };
/** Le numéro de la page comme on l'écrivait au Capitole. */
const romain = (n) => [[100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']].reduce((s, [v, l]) => { while (n >= v) { s += l; n -= v; } return s; }, '');
/** Une oie du Capitole, tournée vers la droite, les pattes en (0, 0), haute de 240 avec son casque. chef : l'architecte sur son radeau, son plan à l'aile ; sinon une ouvrière. */
function oie(K, chef, q = 0) { const nb = K.nb, c = K.c, E = K.encre, { F, Fr, Fv, Fq, D, T } = crayon(K, chef ? 4 : 5.4), O = nb ? '#dddddd' : '#f0983a', J = nb ? '#ffffff' : '#ecbd55', R = nb ? '#bbbbbb' : c('brique');
  let s = '';
  if (chef) s += Fq(-132, -6, 264, 30, nb ? '#fff' : '#b9793f', 12) + D('M-88 -6V22M-76 -6V22M76 -6V22M88 -6V22', 4, '#ecbd55', '#999999') + D('M-50 6H-10M20 4H54', 3);
  s += D('M-14 -28V-4H8M16 -28V-4H38', 7, O, '#111111');
  s += F('M-70 -70C-56 -116 10 -118 40 -94C48 -122 30 -152 38 -180C44 -206 86 -206 90 -178C92 -162 80 -152 76 -138C70 -114 82 -84 68 -54C54 -20 -20 -16 -52 -36C-74 -46 -98 -70 -110 -100C-94 -92 -82 -80 -70 -70Z', '#ffffff') + F('M-44 -88C-14 -106 24 -90 36 -66C10 -38 -32 -42 -60 -64Z', nb ? '#eeeeee' : '#e8dcc6', '#eeeeee') + D('M-30 -66Q-8 -58 12 -66M-20 -52Q-4 -48 14 -54', 3.4);
  s += F('M88 -190C104 -188 118 -180 122 -172C116 -164 100 -162 86 -166Z', O) + K.ro(70, -180, 5.6, E, RIEN) + D('M60 -194L78 -190', 4);
  // Le casque et sa crête.
  s += F('M46 -212C42 -246 92 -252 108 -214C94 -226 74 -226 64 -214Z', R, R) + F('M38 -190C40 -220 84 -222 90 -194L94 -190Q66 -200 38 -186Z', J) + F('M42 -190C38 -176 42 -160 52 -154C58 -164 54 -178 54 -190Z', J, '#ffffff');
  if (chef) s += K.g(-104, -110, F('M-62 -44L46 -56L54 34L-54 46Z', '#ffffff') + F('M-66 -52Q-70 -40 -60 -38L48 -50Q54 -56 46 -62Z', nb ? '#ddd' : '#e8cf96') + K.p('M-36 26A30 30 0 0 1 24 20', 'none', K.o(12)) + K.p('M-36 26A30 30 0 0 1 24 20', 'none', K.o(6, '', nb ? '#fff' : c('pierre'))) + D('M-46 30L40 21', 3.4)) + F('M-26 -92C-52 -118 -70 -104 -66 -88C-60 -76 -44 -74 -30 -72Z', nb ? '#eeeeee' : '#e8dcc6');
  if (q === 1) s += D('M140 0V-250', 8) + F('M144 -254H262V-184H144Z', nb ? '#fff' : c('pourpre')) + K.decor(K.t(203, -217, romain(K.n), 38, { F: 'cinzel', w: 800, f: nb ? '#111' : '#f1dfb2' }));
  if (q === 2) s += Fq(-86, -142, 84, 46, c('pierre'), 4) + D('M-86 -118H-2', 3);
  if (q === 3) s += K.g(176, -100, D('M0 100V-40', 8) + Fq(-30, -66, 60, 30, nb ? '#ddd' : '#b9793f', 5));
  if (q === 4) s += F('M-88 -106H-10L-20 -142H-78Z', nb ? '#ddd' : '#b9793f') + F('M-74 -142Q-48 -168 -24 -142Z', c('sable'));
  return s; }

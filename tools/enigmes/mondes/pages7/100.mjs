// LA RECETTE DU GÉANT DE BRONZE — une recette (cuivre : étain = 4 : 1 ; masse volumique 8,8 kg/dm³) et quatre questions, un chiffre chacune. A : le tout est connu, on cherche une part. B : le cuivre est connu. C : du volume à la masse, de la masse au cuivre, du cuivre aux lingots. D : une fausse cloche, trahie par sa masse volumique.
// Les pièges : prendre un quart du tout au lieu d'un cinquième (35 : 4 ne tombe pas juste) ; en B, diviser le cuivre par 5 au lieu de 4 ; en C, compter les lingots sur tout le bronze (2 200 : 220 = 10, deux chiffres). La somme écrite sur le verrou démasque le reste.
// Unicité : verifier() refait chaque calcul en entiers à partir des nombres dessinés, exige quatre réponses d'un seul chiffre, une seule fausse cloche, et la somme affichée.
import { RIEN, casesA, crayon, dit, exige, lire, n1, partage, pastille, signes, suite, titre } from '../outils-7-10.mjs';
const RATIO = '4 : 1', DENSITE = '8,8', PETITE = '35', MOYENNE = '24', VOLUME = '250', LINGOT = '220', CLOCHES = [['44', '5'], ['17,6', '2'], ['21', '3'], ['35,2', '4']], SOMME = '24';
const rond = (a, b) => { exige(a % b === 0, 'un compte rond'); return a / b; }, MASSE = dit(lire(DENSITE) * lire(VOLUME) / 1000), CUIVRE = partage(MASSE, RATIO)[0], enBronze = ([m, v]) => lire(m) * 1000 === lire(DENSITE) * lire(v);
const CODE = [partage(PETITE, RATIO)[1], dit(rond(lire(MOYENNE), +RATIO.split(' : ')[0])), String(rond(lire(CUIVRE), lire(LINGOT))), (() => { const F = CLOCHES.flatMap((c, i) => enBronze(c) ? [] : [i + 1]); exige(F.length === 1, 'une seule fausse cloche'); return String(F[0]); })()];
export default { nom: 'La recette du géant de bronze', reponse: '7683', dur: 3, maths: ['partager une masse dans un ratio', 'masse volumique, masse et volume'], mecanisme: 'une recette, quatre questions, un code', monde: 'une fonderie de cloches la nuit, un géant de bronze endormi depuis si longtemps qu’un oiseau niche sur sa tête', source: '4e, chapitre 10',
  police: 'overpass', polices: ['almendra'], C: { encre: '#22121f', nuit: '#33182c', nuit2: '#4d2434', feu: '#ff9a3d', bronze: '#c98a3e', bronze2: '#a66a2b', bronze3: '#e9b566', patine: '#6fb59c', creme: '#fff3dc', creme2: '#f7dfb4', or: '#ffc64d', etain: '#dfe4ea', corr: '#c4102f' },
  NB: { nuit: '#ffffff', nuit2: '#ffffff', feu: '#ffffff', bronze: '#ffffff', bronze2: '#d9d9d9', bronze3: '#f3f3f3', patine: '#cccccc', creme: '#ffffff', creme2: '#ffffff', or: '#ffffff', etain: '#ffffff' },
  consigne: 'Le géant dort depuis mille ans. Avec la recette, réponds aux questions A, B, C et D : chaque réponse est un seul chiffre. Écris le code qui le réveille !',
  pouce: '4 parts de cuivre et 1 part d’étain : combien de parts en tout ?',
  verifier: () => { exige(CODE.every(c => /^\d$/.test(c)) && dit(CODE.reduce((a, c) => a + lire(c), 0)) === SOMME, 'quatre chiffres, et leur somme'); return CODE.join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, cr = crayon(K, 4), { F, Fr, Fv, Fq, D, C } = cr, CL = nb ? '#111' : c('creme'), T = 'almendra';
    // ── La fonderie : la nuit, la lueur du four, une poutre et ses chaînes. ──
    let s = K.fond(c('nuit')) + C(K.ro(800, 420, 560, K.degrade('lueur', [[0, '#ff8a2e', .85], [.55, '#b8402a', .45], [1, '#33182c', 0]], 'rond'), RIEN) + suite(46, i => { const x = 560 + (i * 197) % 480, y = 30 + (i * 311) % 560; return K.ro(x, y, 1.6 + (i % 3), '#ffd27a', `${RIEN} opacity="${n1(.35 + (i % 4) * .18)}"`); }).join(''));
    s += Fq(-40, -20, 1130, 44, c('nuit2'), 0);
    s += K.g(800, 600, geant(K, cr)) + K.t(800, 566, K.n, 58, { F: T, w: 700, f: nb ? '#111' : '#5f3312' });
    // ── Le titre, le numéro gravé, trois petites cloches. ──
    s += titre(K, 66, 98, 'La recette', 86, { F: T, w: 700, a: 'start', f: c('or') }) + titre(K, 66, 178, 'du géant de bronze', 64, { F: T, w: 700, a: 'start', f: c('or') });
    s += signes(K, 494, 96, 54, (p) => F('M-22 18C-14 8 -14 -4 -12 -12C-10 -24 10 -24 12 -12C14 -4 14 8 22 18Z', p ? c('or') : nb ? '#ffffff' : c('nuit'), p ? '#555555' : '#ffffff') + Fr(0, 23, 5, p ? c('or') : nb ? '#ffffff' : c('nuit'), p ? '#555555' : '#ffffff'));
    s += K.consigne(66, 222, 500, 212, { z: 33, w: 600, lh: 1.25, f: CL });
    // ── La recette, sur une plaque rivetée. ──
    s += Fq(56, 448, 520, 162, c('bronze3'), 12, '#ffffff', 5) + [[70, 462], [562, 462], [70, 596], [562, 596]].map(([x, y]) => K.ro(x, y, 4, E, RIEN)).join('');
    s += K.t(316, 480, 'Bronze de cloche', 40, { F: T, w: 700 }) + K.t(316, 528, `cuivre : étain = ${RATIO} (en masse)`, 32, { w: 700 }) + K.t(316, 578, `masse volumique : ${DENSITE} kg/dm³`, 32, { w: 700 });
    // ── Quatre questions. ──
    const carte = (x, y, w, h, l) => (nb ? '' : K.g(5, 8, K.r(x, y, w, h, '#000000', 14, `${RIEN} opacity=".3"`))) + Fq(x, y, w, h, c('creme'), 14) + pastille(K, x + 36, y + 38, l, 27, { f: c('or'), z: 38, w: 800, dy: 3 }), txt = (x, y, t, z = 32, o = {}) => K.t(x, y, t, z, { w: 600, a: 'start', ...o }), rep = (x, y, i, u = '') => Fq(x, y, 62, 62, '#ffffff', 10) + K.corr(K.t(x + 31, y + 34, CODE[i], 46, { w: 800, f: K.ROUGE })) + (u ? txt(x + 72, y + 33, u) : '');
    s += carte(56, 632, 462, 154, 'A') + txt(130, 672, `Une cloche de ${PETITE} kg.`) + txt(130, 739, 'Masse d’étain :') + rep(364, 706, 0, 'kg');
    s += carte(532, 632, 462, 154, 'B') + txt(606, 672, `Avec ${MOYENNE} kg de cuivre.`) + txt(606, 739, 'Masse d’étain :') + rep(840, 706, 1, 'kg');
    s += carte(56, 804, 938, 178, 'C') + txt(130, 844, `Il a fallu ${VOLUME} dm³ de bronze pour couler le géant.`, 32);
    const boite = (x, w, t, v, u) => K.t(x + w / 2, 890, t, 30, { w: 600 }) + Fq(x, 910, w, 58, '#ffffff', 10) + K.t(x + w - 12, 941, u, 30, { w: 600, a: 'end' }) + K.corr(K.t(x + (w - 46) / 2, 941, v, 40, { w: 800, f: K.ROUGE }));
    s += boite(92, 212, 'masse de bronze', MASSE, 'kg') + D('M316 939h36m-12 -10l12 10l-12 10', 4.4) + boite(366, 212, 'masse de cuivre', CUIVRE, 'kg') + D('M590 939h36m-12 -10l12 10l-12 10', 4.4) + txt(640, 890, `lingots de cuivre de ${LINGOT} kg`, 30, { q: 'textLength="334" lengthAdjust="spacingAndGlyphs"' }) + rep(776, 908, 2);
    s += carte(56, 1000, 938, 232, 'D') + txt(130, 1040, 'Une de ces quatre cloches n’est pas en bronze. Son numéro ?', 32, { q: 'textLength="838" lengthAdjust="spacingAndGlyphs"' });
    s += CLOCHES.map(([m, v], i) => { const x = 170 + i * 192, faux = CODE[3] === String(i + 1); return cloche(x, 1146, i + 1, m, v) + (faux ? K.corr(K.p(`M${x - 104} 1062H${x + 90}V1224H${x - 104}Z`, 'none', K.o(14, '', '#ffffff')) + K.p(`M${x - 104} 1062H${x + 90}V1224H${x - 104}Z`, 'none', K.o(7, '', K.ROUGE))) : ''); }).join('') + rep(900, 1116, 3);
    // ── Le brouillon, le verrou. ──
    s += Fq(56, 1252, 420, 238, c('creme'), 14) + K.t(78, 1280, 'brouillon', 30, { a: 'start', w: 500, f: nb ? '#777' : '#8f6b45' });
    s += Fq(492, 1252, 502, 238, c('bronze'), 18, '#ffffff', 5) + [[510, 1270], [976, 1270], [510, 1472], [976, 1472]].map(([x, y]) => K.ro(x, y, 4.4, E, RIEN)).join('') + ['A', 'B', 'C', 'D'].map((l, i) => K.t(576 + i * 111, 1284, l, 38, { w: 800 })).join('') + casesA(K, [0, 1, 2, 3].map(i => [530 + i * 111, 1308]), { cote: 92, rx: 12, z: 66 });
    s += K.t(743, 1444, `la somme des quatre chiffres est ${SOMME}`, 30, { w: 700, q: 'textLength="452" lengthAdjust="spacingAndGlyphs"' });
    return s + K.pied({ w: 600, z: 20, f: CL });
    function cloche(x, y, n, m, v) { return D(`M${x - 13} ${y - 48}C${x - 16} ${y - 80} ${x + 16} ${y - 80} ${x + 13} ${y - 48}`, 7) + Fr(x, y + 62, 11, c('bronze2'), '#dddddd') + F(`M${x - 84} ${y + 56}C${x - 62} ${y + 36} ${x - 64} ${y - 2} ${x - 58} ${y - 26}C${x - 52} ${y - 60} ${x + 52} ${y - 60} ${x + 58} ${y - 26}C${x + 64} ${y - 2} ${x + 62} ${y + 36} ${x + 84} ${y + 56}Z`, c('bronze3'), '#ffffff') + D(`M${x - 71} ${y + 43}H${x + 71}`, 3) + K.t(x, y - 13, m + ' kg', 31, { w: 700 }) + K.t(x, y + 22, v + ' dm³', 31, { w: 700 }) + Fr(x - 76, y - 48, 20, '#ffffff', '#ffffff', 3.4) + K.t(x - 76, y - 46, n, 29, { w: 800 }); } },
  etapes: ['Le ratio 4 : 1 fait 5 parts. A : 35 : 5 = 7 kg d’étain. B : les 24 kg de cuivre font 4 parts, et 24 : 4 = 6 kg d’étain. C : 250 × 8,8 = 2 200 kg de bronze. Une part vaut 2 200 : 5 = 440 kg, donc 4 × 440 = 1 760 kg de cuivre, et 1 760 : 220 = 8 lingots.', 'D : 44 : 5, 17,6 : 2 et 35,2 : 4 donnent 8,8 kg par dm³. Mais la cloche 3 donne 21 : 3 = 7, elle n’est pas en bronze. Le code est 7683 (somme : 24).'] };
/** Le géant endormi, en buste ; coupé en y = 0, 600 de haut, 440 de large. Rivets, vert-de-gris, un nid sur le crâne. */
function geant(K, { F, Fr, Fv, Fq, D, C, T }) { const c = K.c, nb = K.nb, E = K.encre, B = c('bronze'), B2 = c('bronze2'), B3 = c('bronze3'), P = c('patine'); let s = '';
  const riv = (L) => L.map(([x, y]) => K.ro(x, y, 4.4, nb ? '#777' : '#6d3f17', RIEN)).join('');
  s += [-1, 1].map(q => F(`M${q * 120} -190C${q * 190} -210 ${q * 226} -150 ${q * 222} -80V20H${q * 140}V-120Z`, B2, '#eeeeee', 5) + F(`M${q * 92} -230C${q * 150} -262 ${q * 222} -220 ${q * 222} -150C${q * 190} -130 ${q * 140} -130 ${q * 110} -150Z`, B3, '#ffffff', 5) + riv([[q * 200, -166], [q * 160, -154], [q * 126, -166]])).join('');
  s += F('M-140 20V-150C-140 -220 -90 -238 0 -238S140 -220 140 -150V20Z', B, '#ffffff', 5) + D('M-140 -96H140', 4) + riv([[-116, -112], [-58, -112], [58, -112], [116, -112]]);
  // La serrure, au milieu de la poitrine.
  s += Fr(0, -146, 46, B3, '#ffffff', 5) + Fr(0, -146, 34, B2, '#eeeeee') + F('M-9 -138L-13 -118H13L9 -138A14 14 0 1 0 -9 -138Z', E, '#111111', 2);
  s += Fq(-44, -276, 88, 46, B2, 8, '#dddddd', 5) + D('M-44 -262H44M-44 -248H44', 3);
  // La tête : une cuve renversée, une mâchoire, des sourcils de forgeron.
  s += [-1, 1].map(q => Fq(q * 118 - 14, -412, 28, 58, B2, 8, '#dddddd', 5)).join('') + F('M-112 -330C-118 -440 -92 -500 0 -500S118 -440 112 -330Z', B, '#ffffff', 5) + F('M-116 -346H116V-318C112 -282 62 -264 0 -264S-112 -282 -116 -318Z', B3, '#ffffff', 5);
  s += D('M-106 -426H106', 4) + riv([[-90, -442], [-46, -442], [0, -442], [46, -442], [90, -442], [-98, -330], [98, -330]]);
  s += [-1, 1].map(q => Fr(q * 48, -384, 30, B2, '#eeeeee') + D(`M${q * 48 - 22} -382Q${q * 48} -362 ${q * 48 + 22} -382`, 6) + D(`M${q * 48 - 14} -372l-5 9M${q * 48} -368v10M${q * 48 + 14} -372l5 9`, 3.6) + F(`M${q * 14} -414L${q * 80} -420V-406L${q * 14} -402Z`, B2, '#bbbbbb')).join('') + F('M-14 -392H14L20 -340H-20Z', B3, '#ffffff');
  s += Fq(-46, -318, 92, 30, B2, 14, '#dddddd') + D('M-24 -318V-288M0 -318V-288M24 -318V-288', 3.6);
  s += C([[70, -476, 22, 12, 24], [-96, -300, 13, 9, 0], [104, -210, 20, 12, 10], [-190, -186, 22, 10, -20], [-112, -40, 18, 26, 0], [92, -30, 26, 13, 0]].map(([x, y, a, b, r]) => K.g(x, y, K.ov(0, 0, a, b, P, `${RIEN} opacity=".85"`), 1, r)).join(''));
  // Le nid et son locataire ; les Z du dormeur.
  s += F('M-54 -510C-50 -484 14 -484 20 -510C4 -500 -38 -500 -54 -510Z', '#8a5a34', '#dddddd') + F('M-36 -512C-40 -540 -20 -552 -6 -546C4 -544 8 -534 8 -526L30 -532L16 -512Z', '#5fb0d8', '#ffffff') + F('M-36 -532L-52 -528L-36 -524Z', c('or'), '#ffffff', 3) + D('M-27 -534q5 4 10 0', 3) + D('M-58 -508L30 -506M-50 -500L24 -512', 4, '#6d4322', '#555555');
  s += K.decor([[146, -444, 40], [168, -492, 52], [184, -548, 64]].map(([x, y, z]) => K.t(x, y, 'z', z, { F: 'almendra', w: 700, f: nb ? '#111' : c('creme') })).join(''));
  return s; }

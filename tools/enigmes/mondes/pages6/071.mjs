// LES VITRAUX JUMEAUX — cinq vitraux en haut, huit en bas, tous de la même taille. Chaque vitrail du haut a un jumeau en bas : découpé autrement, mais la même fraction y est dorée (un demi et quatre huitièmes). On écrit la lettre du jumeau.
// Les pièges : prendre celui qui a le même NOMBRE de carreaux dorés (deux tiers et deux huitièmes), ou compter les carreaux bleus. Ces erreurs-là, essayées toutes ensemble, ne donnent aucun mot.
// Unicité : verifier() compte les carreaux dorés DESSINÉS, et n'accepte qu'un jumeau par vitrail ; les carreaux d'un même vitrail sont tous égaux (un quadrillage), et les vitraux ont tous la même taille.
import { crayon, doux, etoile, exige, pareil, pastille, RIEN, seul, suite, titre } from '../outils-6-08.mjs';
// Un vitrail : [lignes, colonnes, les carreaux dorés (numérotés ligne par ligne, à partir de 0), lettre].
const HAUT = [[1, 2, [0]], [3, 1, [0, 2]], [2, 2, [1]], [4, 1, [0, 1, 3]], [5, 1, [1, 3]]];
const BAS = [[4, 2, [1, 5], 'G'], [5, 2, [0, 3, 4, 5, 6, 9], 'S'], [3, 2, [0, 1, 3, 4], 'R'], [4, 2, [0, 3, 6], 'T'], [4, 2, [0, 1, 3, 4, 6, 7], 'U'], [3, 2, [1, 4], 'A'], [4, 2, [0, 3, 5, 6], 'O'], [5, 2, [1, 2, 6, 9], 'E']];
const dore = ([l, c, D]) => { exige(new Set(D).size === D.length && D.every(d => d < l * c), 'un carreau compté deux fois'); return [D.length, l * c]; };
const jumeau = (v) => seul(BAS, b => pareil(dore(b), dore(v)), 'le jumeau');
const GL = 134, GH = 160, XH = (i) => 525 + (i - 2) * 190, XB = (i) => 525 + (i % 4 - 1.5) * 232, YH = 468, YB = (i) => 742 + Math.floor(i / 4) * 262;
export default { nom: 'Les vitraux jumeaux', reponse: 'ORGUE', dur: 1, maths: ['reconnaître des fractions égales'], mecanisme: 'le même doré, découpé autrement', monde: 'une chapelle blanche au dôme bleu, sur une île, et un chat qui dort au soleil', source: '6e, chapitre 8',
  police: 'quicksand', polices: ['macondo-swash-caps'], C: { encre: '#12295c', ciel: '#bfe6f5', cobalt: '#2154c4', cobalt2: '#173c94', or: '#ffc42e', verre: '#d8eefb', mur: '#fffdf7', ombre: '#e4e9f3', rose: '#e8417f', corr: '#d3124f' },
  NB: { ciel: '#ffffff', cobalt: '#ffffff', cobalt2: '#8a8a8a', or: '#bdbdbd', verre: '#ffffff', mur: '#ffffff', ombre: '#eeeeee', rose: '#d0d0d0' },
  consigne: 'Chaque vitrail du haut a un jumeau en bas : même fraction dorée (étoilée), autre découpe. Écris la lettre du jumeau.', pouce: 'Combien de carreaux en tout ? Combien de carreaux dorés ?',
  verifier: () => { exige(new Set(HAUT.map(v => jumeau(v)[3])).size === 5, 'deux vitraux pour un jumeau'); return HAUT.map(v => jumeau(v)[3]).join(''); },
  marque: (K, i) => K.t(0, 0, i + 1, 40, { w: 700 }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, G = 'macondo-swash-caps', { A, F, Fr, Fv, Fq, T, D, O, C } = crayon(K, 4), n1 = K.n1;
    // ── Le ciel, la mer, trois voiles. ──
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#8fd0ee'], [.2, '#d3eff8']]));
    s += A('M-40 176H1090V330H-40Z', '#2e8fc9', '#ffffff') + C(suite(9, i => K.p(`M${-20 + i * 130} ${188 + i % 3 * 7}q16 -7 32 0t32 0`, 'none', K.o(3.6, 'opacity=".7"', '#bfe6f5'))).join(''));
    // ── Le dôme et sa girouette en forme de poisson. ──
    s += D('M834 60V30', 6) + K.g(834, 26, F('M-34 0C-22 -18 12 -18 26 -2L44 -15V15L26 2C12 18 -22 18 -34 0Z', c('or')) + K.ro(-16, -3, 3.4, E, RIEN), .9);
    s += F('M700 160C700 92 760 52 834 52S968 92 968 160Z', nb ? '#fff' : c('cobalt')) + O('M898 72C940 94 956 126 958 158H926C928 122 918 92 898 72Z', c('cobalt2')) + C(K.p('M722 146C730 108 760 80 800 70', 'none', K.o(9, 'opacity=".6"', '#8fb6ff')));
    s += [-54, 0, 54].map(d => D(`M${834 + d} ${d ? 64 : 54}Q${834 + d * 1.7} 104 ${834 + d * 1.7} 158`, 3, c('cobalt2'), '#bbbbbb')).join('');
    s += Fq(684, 158, 300, 70, c('mur'), 8) + K.t(752, 187, K.n, 46, { F: 'quicksand', w: 700 }) + K.points(822, 187, { pas: 50, signe: (x, y, p) => K.p(etoile(x, y, 20, 5, .5), p ? (nb ? '#111' : c('or')) : '#fff', K.o(3.2)) });
    s += titre(K, 70, 90, 'Les vitraux', 82, { F: G, a: 'start', f: c('cobalt2'), bord: '#ffffff', be: 12 }) + titre(K, 76, 156, 'jumeaux', 82, { F: G, a: 'start', f: c('cobalt2'), bord: '#ffffff', be: 12 });
    s += K.g(556, 164, mouette(K), .9);
    // ── Le mur chaulé, sa corniche ; les deux étages séparés par un bandeau bleu. ──
    s += Fq(-40, 224, 1130, 1400, c('mur'), 0) + Fq(-40, 216, 1130, 24, c('cobalt'), 0) + C(suite(26, i => K.p(`M${(i * 211) % 1040} ${430 + (i * 467) % 760}q10 -4 24 0`, 'none', K.o(4, 'opacity=".8"', '#e4e9f3'))).join(''));
    s += K.consigne(70, 240, 912, 152, { z: 42, w: 700, lh: 1.18, v: 'center', a: 'left' });
    s += HAUT.map((v, i) => K.g(XH(i), YH, vitrail(K, v, i + 1, K.corr(marque(K, i, true))))).join('') + BAS.map((v, i) => { const j = HAUT.findIndex(h => jumeau(h) === v); return K.g(XB(i), YB(i), vitrail(K, v, v[3], j < 0 ? '' : K.corr(marque(K, j)))); }).join('');
    s += Fq(-40, 1206, 1130, 20, c('cobalt'), 0) + A('M-40 1226H1090V1660H-40Z', c('ombre'), '#ffffff');
    // ── Le parvis : le chat au soleil, un pot de bougainvillier, les cinq cases. ──
    s += K.g(96, 1474, pot(K), .84) + K.g(934, 1478, chat(K), .96);
    s += K.cases(1322, { cote: 112, jeu: 18, z: 86, x: 522, marque: 34, dessin: (x, y, k) => K.r(x, y, k, k, '#fff', 12, K.o(7, '', nb ? '#111' : c('cobalt2'))) });
    return s + C(K.grain(.04, '#12295c')) + K.pied({ z: 21, w: 700 });
    /** Un vitrail, le milieu de sa vitre en (0, 85) : les carreaux au plomb, une étoile dans chaque carreau doré, le tympan et son signe. */
    function vitrail(K, [l, k, Do], signe, corr) { const w = GL / k, h = GH / l, x0 = -GL / 2, y0 = 0; let g = Fq(x0 - 11, -10, GL + 22, GH + 21, nb ? '#fff' : c('cobalt'), 6) + F(`M${x0 - 11} -8A${GL / 2 + 11} 62 0 0 1 ${GL / 2 + 11} -8Z`, nb ? '#fff' : c('cobalt'));
      g += suite(l * k, i => { const x = x0 + i % k * w, y = y0 + Math.floor(i / k) * h, d = Do.includes(i); return K.r(x, y, w, h, d ? c('or') : c('verre'), 0, K.o(4.4)) + (d ? K.p(etoile(x + w / 2, y + h / 2, Math.min(w, h) * .3 > 15 ? 15 : Math.min(w, h) * .34, 4, .36), '#ffffff', K.o(2.2)) : C(K.p(`M${n1(x + w * .2)} ${n1(y + h * .66)}L${n1(x + w * .2 + 16)} ${n1(y + h * .66 - 14)}`, 'none', K.o(4, '', '#ffffff')))); }).join('');
      return g + K.ro(0, -26, 31, '#fff', K.o(4)) + K.t(0, -25, signe, 46, { w: 700 }) + corr; }
    function marque(K, j, haut) { return K.p(`M${-GL / 2 - 15} ${GH + 16}V-12A${GL / 2 + 15} 68 0 0 1 ${GL / 2 + 15} -12V${GH + 16}Z`, 'none', K.o(7, '', nb ? '#555' : K.ROUGE)) + (haut ? '' : K.ro(GL / 2 + 6, -44, 25, '#fff', K.o(4, '', nb ? '#555' : K.ROUGE)) + K.t(GL / 2 + 6, -43, j + 1, 38, { w: 700, f: K.ROUGE })); }
    /** Une mouette qui surveille, en (0, 60) les pattes. */
    function mouette(K) { return D('M-6 40V58M8 40V58M-14 60H0M2 60H18', 4, '#e8761e') + F('M-52 14C-40 -6 -20 -10 -4 -8C2 -28 14 -38 28 -36C44 -34 46 -18 40 -6C36 20 24 42 0 42C-22 42 -40 34 -66 30C-58 26 -54 20 -52 14Z', '#ffffff') + F('M-50 16C-30 2 0 2 14 18C0 34 -34 34 -66 30C-58 26 -54 22 -50 16Z', '#a9bdd6', '#d8d8d8', 3.4) + F('M42 -22L64 -16L42 -8Z', c('or'), '#ffffff', 3.4) + K.ro(30, -20, 4.4, E, RIEN); }
    function pot(K) { const q = K.alea(71); return F('M-46 -52H46L34 14H-34Z', nb ? '#fff' : '#d9693a') + Fq(-54, -66, 108, 22, nb ? '#fff' : '#e88350', 6) + suite(22, i => { const t = i * 2.4, r = 14 + 11 * Math.sqrt(i) * 1.32, x = r * Math.cos(t) * 1.04, y = -122 + r * Math.sin(t) * .82; return i % 4 === 3 ? F(`M${n1(x)} ${n1(y)}q14 -18 30 -10q-6 18 -30 10Z`, '#4f9a55', '#cccccc', 2.6) : K.g(x, y, K.p('M0 -15C10 -22 20 -8 12 2C22 10 8 22 0 12C-8 22 -22 10 -12 2C-20 -8 -10 -22 0 -15Z', nb ? '#fff' : i % 3 ? c('rose') : '#f2719f', K.o(2.6)) + K.ro(0, 0, 3.6, nb ? '#111' : c('or'), RIEN), 1.12, q(0, 90)); }).join(''); }
    /** Le chat, en boule au soleil, la queue pendante. */
    function chat(K) { const f = '#f0a24c', o = '#d47f2a'; return O('M-80 14Q0 30 74 14Q0 4 -80 14Z', '#c5cfe2') + F('M-66 14C-84 -28 -48 -66 0 -64C46 -62 68 -28 58 14Z', f) + D('M18 -62Q26 -48 22 -36M36 -52Q42 -40 38 -28M0 -64Q6 -52 2 -42', 5, o, '#777777') + T('M52 6C78 8 82 -14 62 -22', 13, f) + F('M-72 -30L-70 -56L-50 -44Q-40 -47 -30 -44L-12 -56L-10 -30C-6 -8 -20 8 -41 8S-76 -8 -72 -30Z', f) + D('M-60 -20q7 7 14 0M-36 -20q7 7 14 0', 3.6) + F('M-45 -10h8l-4 5z', nb ? '#111' : c('rose'), '#111111', 1.6) + D('M-41 -4q-6 6 -11 2M-41 -4q6 6 11 2', 2.8) + D('M-82 -14L-66 -12M-82 -4L-66 -6M0 -14L-16 -12M0 -4L-16 -6', 2.4) + F('M-20 14C-22 0 6 0 8 14Z', '#fbe0b8', '#ffffff', 3.4); }
  },
  etapes: ['On compte les carreaux dorés, puis tous les carreaux du vitrail.', 'Le vitrail 1 est doré à moitié : son jumeau a 4 carreaux dorés sur 8, la lettre O. Le 2 a 2 carreaux sur 3, comme 4 sur 6 : R. Le 3 a 1 sur 4, comme 2 sur 8 : G.', 'Le 4 a 3 sur 4, comme 6 sur 8 : U. Le 5 a 2 sur 5, comme 4 sur 10 : E.', 'Le chat dort, mais l’ORGUE va bientôt le réveiller.'] };

// LA MAISON DE LA SAGESSE — cinq petits problèmes, huit équations. On ne résout pas : on relie, à la règle, chaque problème à l'équation qui le dit. Le trait traverse une lettre.
// Tous les problèmes ont les mêmes nombres, 4 et 20 : il faut lire. Les pièges : « 4 de plus, 20 » ou « j'en ai prêté 4, il en reste 20 » ; 4x = 20 et x : 4 = 20 ; 20x = 4.
// Unicité : le nombre cherché de chaque problème est calculé à part (par l'histoire, pas par l'équation) ; une seule des huit équations ÉCRITES est vraie pour lui. Chaque bon trait passe au centre d'une lettre et à plus de 55 des autres (positions trouvées par une recherche à part).
import { RIEN, alea, auTrait, casesA, etoile, ex, pinceau, suite, val } from '../outils-5-08.mjs';
// Chaque problème : son texte, le nombre cherché tel que l'histoire le donne, sa lettre et où elle est.
const PROBLEMES = [{ t: 'Avec 4 livres de plus,<br>j’en aurais 20.<br>Combien en ai-je ?', n: 20 - 4, l: 'E', p: [661.1, 619.1] }, { t: 'J’ai prêté 4 livres,<br>il m’en reste 20.<br>Combien en avais-je ?', n: 20 + 4, l: 'N', p: [672.5, 484.8] }, { t: '4 coffres pareils<br>cachent 20 livres.<br>Combien par coffre ?', n: 20 / 4, l: 'C', p: [644.2, 914.4] }, { t: '4 amis se partagent des<br>plumes : 20 chacun.<br>Combien en tout ?', n: 20 * 4, l: 'R', p: [655.5, 758.4] }, { t: '2 clés pareilles et un<br><span style="letter-spacing:-1.9px">anneau de 4 g font 20 g.</span><br>Combien pèse une clé ?', n: (20 - 4) / 2, l: 'E', p: [598.8, 1054.6] }];
const EQUATIONS = ['x − 4 = 20', '2x − 4 = 20', 'x : 4 = 20', 'x + 4 = 20', '20x = 4', '2x + 4 = 20', '4x = 20', 'x + 20 = 4'], INTRUS = [['O', [582, 702]], ['S', [582, 978]], ['L', [684, 828]]];
const G = suite(5, i => [536, 452 + 164 * i]), D = suite(8, i => [742, 418 + 103 * i]), LETTRES = [...PROBLEMES.map(q => [q.l, q.p]), ...INTRUS], juge = (e, x) => { const [a, b] = e.replace(/:/g, '/').split(' = '); return Math.abs(val(a, { x }) - val(b, { x })) < 1e-9; };
const lie = (q) => { const L = EQUATIONS.map((e, i) => i).filter(i => juge(EQUATIONS[i], q.n)); if (L.length !== 1) throw new Error(`${q.t} : ${L.length} équations`); return L[0]; };
export default { nom: 'La maison de la sagesse', reponse: 'ENCRE', dur: 2, maths: ['mettre un problème en équation'], mecanisme: 'relier l’histoire à son équation', monde: 'une grande bibliothèque de Bagdad au temps des califes, une cigogne savante', source: '5e, chapitre 8',
  police: 'fraunces', polices: ['macondo-swash-caps'], C: { encre: '#16264a', lapis: '#1f4f94', turquoise: '#29a39b', sable: '#f6e3bb', or: '#eab044', terre: '#cc5b33', creme: '#fff9ea', corr: '#c2185b' },
  NB: { lapis: '#ffffff', turquoise: '#e6e6e6', sable: '#ffffff', or: '#ffffff', terre: '#cfcfcf', creme: '#ffffff' },
  consigne: '<i>x</i> est le nombre cherché. Relie à la règle, de point à point, chaque problème à son équation. Écris la lettre traversée.',
  pouce: '« x + 4 = 20 » raconte : j’en ai x, on m’en donne 4, j’en ai 20. Est-ce ton histoire ?',
  verifier: () => { const B = PROBLEMES.map(lie); if (new Set(B).size !== 5) throw new Error('deux problèmes sur la même équation'); return PROBLEMES.map((q, i) => { const T = LETTRES.filter(([, p]) => auTrait(p, G[i], D[B[i]]) < 40); if (T.length !== 1 || T[0][1] !== q.p || auTrait(q.p, G[i], D[B[i]]) > 1) throw new Error('le trait ' + (i + 1) + ' croise ' + T.map(t => t[0])); return T[0][0]; }).join(''); },
  feuille(K) { const { nb, c } = K, E = K.encre, P = pinceau(K, 4), T = 'macondo-swash-caps', q = alea(76), B = PROBLEMES.map(lie);
    // ── Le mur : faïence bleue, étoiles à huit branches et croix, au trait d'or.
    let s = K.fond(c('lapis')) + P.C(suite(91, i => { const x = (i % 7) * 175, y = Math.floor(i / 7) * 128 - 20 + (i % 2) * 64; return K.p(etoile(x, y, 60, 8, .765, -90), 'none', K.o(3, 'opacity=".5"', '#5f93cf')) + K.p(etoile(x, y, 26, 8, .765, -90), '#2a62ae', K.o(2.4, 'opacity=".6"', '#5f93cf')); }).join(''));
    // ── La grande page claire, sous son arc.
    s += P.F('M34 1216V362H1016V1216Z', c('turquoise'), '#ffffff', 5) + P.F('M46 1204V371H1004V1204Z', c('creme'), '#ffffff', 4) + P.C('');
    // ── Les bons traits, dessous.
    s += K.corr(PROBLEMES.map((p, i) => K.li(G[i][0], G[i][1], D[B[i]][0], D[B[i]][1], 7).replace(E, K.ROUGE)).join(''));
    s += LETTRES.map(([l, [x, y]]) => P.Fr(x, y, 28, c('creme'), '#ffffff', 4) + K.t(x, y + 1, l, 44, { w: 700 })).join('') + K.corr(PROBLEMES.map(p => K.ro(p.p[0], p.p[1], 34, 'none', K.o(7, '', K.ROUGE))).join(''));
    // ── Les problèmes : cinq feuillets, un numéro dans une étoile, un point.
    s += PROBLEMES.map((p, i) => { const y = G[i][1]; return P.C(K.r(60, y - 66, 440, 148, '#c9a86a', 8, `${RIEN} opacity=".5"`)) + P.F(`M54 ${y - 74}H476L494 ${y - 56}V${y + 74}H54Z`, c('sable'), '#ffffff', 4) + P.F(`M476 ${y - 74}V${y - 56}H494Z`, c('or'), '#ffffff', 3.4) + K.txt(66, y - 72, 400, 144, p.t, { z: 36, w: 600, lh: 1.16, v: 'center', ls: -1.1 }) + K.p(`M498 ${y}H${G[i][0]}`, 'none', K.o(4)) + K.p(etoile(492, y, 32, 8, .8, -90), nb ? '#fff' : c('or'), K.o(4)) + K.t(492, y + 1, i + 1, 36, { w: 700 }) + K.ro(G[i][0], y, 9, E, RIEN); }).join('');
    // ── Les équations : huit carreaux de faïence.
    s += EQUATIONS.map((e, i) => { const [x, y] = D[i], w = 218; return K.p(`M${x} ${y}H774`, 'none', K.o(4)) + P.F(`M784 ${y - 43}H${784 + w - 28}Q${784 + w - 26} ${y - 29} ${784 + w - 14} ${y - 29}V${y + 29}Q${784 + w - 26} ${y + 29} ${784 + w - 28} ${y + 43}H784Q782 ${y + 29} 768 ${y + 29}V${y - 29}Q782 ${y - 29} 784 ${y - 43}Z`, '#ffffff', '#ffffff', 4) + ex(K, 877, y + 1, e, 40, { w: 600, ls: -.8 }) + K.ro(x, y, 9, E, RIEN); }).join('');
    // ── La cigogne savante et son astrolabe, le titre.
    s += K.g(884, 362, cigogne(K, P)) + K.g(652, 108, astrolabe(K, P));
    s += K.t(66, 92, 'La maison', 86, { F: T, a: 'start', f: nb ? '#fff' : c('or'), halo: E, he: 13 }) + K.t(66, 158, 'de la sagesse', 70, { F: T, a: 'start', f: nb ? '#fff' : c('creme'), halo: E, he: 13 });
    s += K.points(474, 66, { pas: 42, signe: (x, y, p) => K.p(etoile(x, y, 18, 8, .7, -90), p ? (nb ? '#444' : c('or')) : (nb ? '#fff' : '#3c6fb4'), K.o(3.4)) });
    s += P.F('M50 194H748L764 208V358H50Z', c('creme'), '#ffffff', 4.5) + K.consigne(64, 188, 690, 172, { z: 42, w: 500, lh: .98, a: 'center', v: 'center', ls: -1.4 });
    // ── En bas : le rayon des livres, et les cases.
    s += P.A('M-40 1216H1090V1640H-40Z', '#7b3f22', '#ffffff') + P.C(K.p('M-40 1216H1090', 'none', K.o(5)));
    s += P.F('M-40 1404H1090V1436H-40Z', '#b8693a', '#ffffff', 4.5) + [[20, 60, 150, 0], [84, 40, 128, 1], [128, 52, 160, 2], [872, 52, 152, 2], [928, 44, 132, 0], [976, 60, 160, 1]].map(([x, w, h, k]) => P.Fq(x - 6, 1402 - h, w, h, [c('turquoise'), c('or'), c('terre')][k], 4, '#ffffff', 4) + K.p(`M${x - 6} ${1402 - h + 26}h${w}M${x - 6} ${1402 - 26}h${w}`, 'none', K.o(3.4))).join('');
    const pos = suite(5, i => [204 + i * 134, 1284]);
    return s + casesA(K, pos, { cote: 106, rx: 8, z: 80 }) + pos.map(([x, y], i) => K.p(etoile(x, y + 2, 33, 8, .8, -90), nb ? '#fff' : c('or'), K.o(4)) + K.t(x, y + 3, i + 1, 36, { w: 700 })).join('') + K.pied({ z: 20, w: 500, f: nb ? '#111' : '#fff9ea' }); },
  etapes: ['1 : j’ai x livres, plus 4, cela fait 20, soit x + 4 = 20. 2 : j’avais x livres, j’en retire 4, soit x − 4 = 20.', '3 : 4 coffres de x livres, soit 4x = 20. 4 : x plumes partagées en 4, soit x : 4 = 20. 5 : deux clés de x grammes et l’anneau de 4 g, cela s’écrit 2x + 4 = 20. On ne la résout pas : il suffit de la reconnaître.', 'Toujours 4 et 20 : c’est l’histoire qui choisit l’opération. Les traits croisent E, N, C, R, E.'] };

/** Un astrolabe : l'anneau, le limbe gradué, l'alidade ; le numéro au milieu. */
function astrolabe(K, P) { return P.Fr(0, -84, 13, '#eab044', '#ffffff', 4) + P.F('M-18 -66Q0 -90 18 -66Z', '#eab044', '#ffffff', 4) + P.Fr(0, 0, 70, '#eab044', '#ffffff', 5) + suite(36, i => { const a = i * Math.PI / 18, r = i % 3 ? 62 : 56; return K.li(r * Math.cos(a), r * Math.sin(a), 68 * Math.cos(a), 68 * Math.sin(a), 2.6); }).join('') + P.F('M-60 34L-52 44L60 -34L52 -44Z', '#cc5b33', '#cfcfcf', 3.6) + P.Fr(0, 0, 41, '#fff9ea', '#ffffff', 4) + K.t(0, 2, K.n, 50, { w: 700 }); }
/** Une cigogne à lunettes, un grand livre ouvert dans l'aile. (0, 0) : le bas, au ras de la page. */
function cigogne(K, P) { const nb = K.nb, R = '#e2562f'; return P.D('M8 0V-84M44 0V-84', 9, R, '#777777')
  + P.F('M-52 -146C-60 -108 -20 -76 30 -80C70 -82 116 -84 142 -58C140 -104 100 -160 46 -172C0 -180 -44 -176 -52 -146Z', '#ffffff') + P.F('M142 -58C128 -76 96 -84 60 -82L50 -100C84 -108 118 -102 142 -58ZM118 -110C96 -122 70 -120 50 -110L44 -130C70 -138 100 -132 118 -110Z', '#16264a', '#bbbbbb')
  + P.F('M-52 -146C-60 -190 -44 -214 -30 -232C-46 -262 -22 -296 12 -290C42 -284 46 -250 28 -230C12 -210 14 -190 34 -168Z', '#ffffff')
  + P.F('M-24 -262L-146 -218L-20 -240Z', R, '#dddddd') + P.D('M-30 -250L-120 -224', 3) + P.oeil(0, -262, 12, -.8, .6) + K.p('M-22 -262a22 22 0 1 0 44 0a22 22 0 1 0 -44 0M22 -264L40 -270', 'none', K.o(4.5)) + P.D('M24 -290Q40 -300 38 -314M12 -292Q18 -306 10 -318', 4)
  // Le livre.
  + P.F('M-128 -150Q-92 -172 -62 -150Q-32 -172 6 -150L-4 -88Q-34 -106 -64 -86Q-96 -106 -122 -88Z', '#cc5b33', '#cfcfcf', 4) + P.F('M-120 -156Q-90 -176 -62 -156V-94Q-90 -112 -114 -96ZM-62 -156Q-34 -176 -2 -156L-10 -96Q-36 -112 -62 -94Z', '#fff9ea', '#ffffff', 3.6) + P.D('M-106 -146Q-90 -154 -74 -146M-104 -130Q-90 -138 -74 -130M-102 -116Q-90 -122 -74 -114M-50 -146Q-34 -154 -18 -146M-50 -130Q-34 -138 -20 -130', 3, '#8a6d3b', '#999999')
  + P.F('M4 -150C20 -162 44 -150 34 -132C26 -116 -4 -110 -14 -120C-20 -130 -6 -142 4 -150Z', '#ffffff'); }

// LE DÉ SANS MÉMOIRE — six phrases du sorcier-taupe sur des dés et des pièces équilibrés. Vrai ou faux ? Chaque réponse porte sa lettre.
// Les pièges, tous de vraies croyances : après trois 6, le 6 « se fait rare » ; après cinq piles, « c'est au tour de face » ; six lancers donnent « forcément » un 6. Le dé et la pièce ne se souviennent de rien.
// Unicité : verifier() recalcule chaque phrase en comptant les issues (toutes les suites de lancers quand il y en a plusieurs) ; sur les 64 façons de répondre, une seule écrit un mot (essayées au dictionnaire).
import { RIEN, crayon, deux, doux, etoile, exige, pastille, semis, signes, suite, titre } from '../outils-6-19.mjs';
const DE = [1, 2, 3, 4, 5, 6], PIECE = ['pile', 'face'];
/** Toutes les suites de n lancers. */
const suites = (L, n) => n ? suites(L, n - 1).flatMap(s => L.map(x => [...s, x])) : [[]];
/** La probabilité de x au lancer suivant, sachant que les n premiers ont tous donné y : favorables et possibles, comptés un par un. */
const apres = (L, n, y, x) => { const S = suites(L, n + 1).filter(s => s.slice(0, n).every(v => v === y)); return S.filter(s => s[n] === x).length * L.length / S.length; };
// La phrase, et sa vérité recalculée (apres(…) vaut 1 quand rien n'a changé) ; puis les lettres : vrai, faux.
const PHRASES = [['Trois 6 de suite ! Le 6 devient moins probable qu’avant.', () => apres(DE, 3, 6, 6) < 1, 'MD'], ['Avec un dé, le 1 et le 6 ont la même probabilité.', () => DE.filter(f => f === 1).length === DE.filter(f => f === 6).length, 'EO'], ['Cinq fois pile de suite : face devient plus probable que pile.', () => apres(PIECE, 5, 'pile', 'face') > apres(PIECE, 5, 'pile', 'pile'), 'NS'],
  ['En lançant un dé 6 fois, on obtient forcément un 6.', () => suites(DE, 6).every(s => s.includes(6)), 'IT'], ['En 600 lancers, on obtient en général environ 100 fois le 4.', () => Math.abs(600 / DE.length - 100) < 1, 'IA'], ['Deux 2 viennent de sortir. Le 2 a encore une chance sur six.', () => apres(DE, 2, 2, 2) === 1, 'NM']];
const juste = PHRASES.map(p => p[1]() ? 0 : 1), YL = (i) => 590 + i * 116;
export default { nom: 'Le dé sans mémoire', reponse: 'DESTIN', dur: 2, maths: ['équiprobabilité, lancers répétés : le hasard n’a pas de mémoire'], mecanisme: 'vrai ou faux, une lettre pour chaque', monde: 'le grenier d’un sorcier-taupe, des dés géants entre les poutres, une bougie', source: '6e, chapitre 19',
  police: 'jost', polices: ['metamorphous', 'rubik'], C: { encre: '#2c1322', mur: '#6d2740', mur2: '#541c31', poutre: '#a4623b', poutre2: '#7c4527', parche: '#fdf0cf', parche2: '#ecd19a', ambre: '#f6b73c', robe: '#4c7a57', robe2: '#386045', taupe: '#cdbab4', rose: '#f3a5a0', corr: '#c40f6b' },
  NB: { mur: '#ffffff', mur2: '#ffffff', poutre: '#ffffff', poutre2: '#dddddd', parche: '#ffffff', parche2: '#e4e4e4', ambre: '#ffffff', robe: '#dcdcdc', robe2: '#b9b9b9', taupe: '#ffffff', rose: '#d9d9d9' },
  consigne: 'Les dés et les pièces sont équilibrés. Chaque phrase est-elle vraie ou fausse ? Écris la lettre de ta réponse.', pouce: 'Au moment de rouler, le dé sait-il ce qu’il a donné la fois d’avant ?',
  verifier: () => { exige(new Set(juste).size === 2, 'du vrai et du faux'); return PHRASES.map((p, i) => p[2][juste[i]]).join(''); },
  marque: (K, i) => K.g(0, 0, K.r(-25, -25, 50, 50, K.nb ? '#ffffff' : K.P.C.ambre, 11, K.o(3.6)) + K.t(0, 1, i + 1, 38, { F: 'rubik', w: 700 })),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, G = 'metamorphous', P = crayon(K, 4), { A, F, Fr, Fv, Fq, T, D, O, C } = P;
    // ── Le grenier : des planches, une lucarne et sa lune, deux grosses poutres en pente. ──
    let s = K.fond(nb ? '#fff' : c('mur')) + C(suite(9, i => K.p(`M${i * 132 - 20} -30V1640`, 'none', K.o(4, '', '#541c31'))).join('') + K.ro(850, 300, 460, K.degrade('halo', [[0, '#ffbe5c', .6], [.6, '#ffbe5c', .12], [1, '#ffbe5c', 0]], 'rond'), RIEN));
    s += F('M700 -30H790L1090 300V400Z', c('poutre2'), '#ffffff') + D('M752 -20L1086 346', 3, '#5e3119', '#bbbbbb') + D('M1050 0L930 96M1050 0L990 150M1050 0L868 52M1010 32Q986 38 976 60M976 60Q990 66 1020 74M982 20Q944 40 944 84M944 84Q976 100 1008 106', 2.6, '#f3d9c0', '#999999');
    s += titre(K, 66, 108, 'Le dé', 86, { F: G, a: 'start', f: c('ambre'), ombre: '#2c1322', dx: 5, dy: 7, be: 4 }) + titre(K, 66, 196, 'sans mémoire', 71, { F: G, a: 'start', f: c('ambre'), ombre: '#2c1322', dx: 5, dy: 7, be: 4 });
    s += K.consigne(66, 242, 590, 212, { z: 43, w: 600, lh: 1.17, v: 'center', f: nb ? '#111' : '#fdf0cf' });
    s += signes(K, 366, 106, 60, p => bougie(K, P, p));
    // ── Le sorcier-taupe, assis sur son plus gros dé. ──
    s += K.g(836, 474, sorcier(K, P));
    // ── Le parchemin : six phrases, deux colonnes. ──
    const x0 = 66, x1 = 984, h0 = 472, h1 = YL(5) + 62, C1 = 772, C2 = 902;
    s += C(K.p(doux([[x0 + 14, h0 + 14], [x1 + 10, h0 + 14], [x1 + 10, h1 + 16], [x0 + 14, h1 + 16]], 8), '#3a1122', 'stroke="none" opacity=".6"'));
    s += F(`M${x0} ${h0}H${x1}V${h1}H${x0}Z`, c('parche')) + suite(3, i => K.r(x0 + 2, YL(i * 2 + 1) - 58, x1 - x0 - 4, 116, nb ? '#f3f3f3' : '#f8e3b4', 0, RIEN)).join('') + K.p(`M${x0} ${YL(0) - 58}H${x1}M${C1 - 65} ${h0 + 6}V${h1 - 4}M${C2 - 65} ${h0 + 6}V${h1 - 4}`, 'none', K.o(3)) + K.p(`M${x0} ${h0}H${x1}V${h1}H${x0}Z`, 'none', K.o(4));
    s += K.t(C1, h0 + 30, 'vrai', 42, { w: 700 }) + K.t(C2 + 8, h0 + 30, 'faux', 42, { w: 700 });
    s += PHRASES.map((q, i) => { const y = YL(i); return K.g(104, y, this.marque(K, i)) + K.txt(142, y - 56, 556, 112, q[0], { z: 38, w: 500, lh: 1.1, v: 'center' }) + [0, 1].map(k => { const x = k ? C2 + 8 : C1; return pastille(K, x, y, q[2][k], 35, { F: 'rubik', z: 52 }) + (juste[i] === k ? K.corr(K.ro(x, y, 43, 'none', K.o(8, '', nb ? '#555' : K.ROUGE))) : ''); }).join(''); }).join('');
    // ── Le plancher, deux dés oubliés, les cases. ──
    s += F('M-40 1290H1090V1640H-40Z', c('poutre')) + C(D('M-40 1420H1090M-40 1546H1090M210 1290V1420M640 1420V1546M860 1290V1420M330 1420V1546', 4, '#7c4527')) + C(K.r(-40, 1290, 1130, 12, '#7c4527', 0, RIEN));
    s += K.cases(1370, { cote: 108, jeu: 42, z: 82, marque: 36, F: 'rubik', dessin: (x, y, k) => K.r(x, y, k, k, '#fff', 20, K.o(5)) });
    return s + K.pied({ z: 20, w: 500, f: nb ? '#111' : '#2c1322' }); },
  etapes: ['Le dé n’a pas de mémoire : à chaque lancer, chaque face a une chance sur six ; pour la pièce, c’est une sur deux.', '1 : le 6 garde sa chance sur six, faux, D. 2 : vrai, E. 3 : une chance sur deux, comme toujours, faux, S.', '4 : probable, mais pas certain, faux, T. 5 : un sixième de 600, c’est 100, vrai, I. 6 : vrai, N.', 'Le sorcier est vexé : ce n’est pas lui qui décide, ni le DESTIN.'] };
/** Une bougie : allumée, ou éteinte. */
const bougie = (K, P, p) => P.Fq(-12, -8, 24, 40, '#fff6dc', 4, '#ffffff', 3.4) + P.F('M-22 32H22L16 42H-16Z', K.c('ambre'), '#dddddd', 3.4) + P.D('M0 -8V-14', 3.4) + (p ? K.p('M0 -44C14 -30 12 -14 0 -14S-14 -30 0 -44Z', K.nb ? '#111' : '#ffd34f', K.o(3.4)) : '');
/** Une face de dé en perspective : v points sur le parallélogramme O + a·u + b·w. */
const points = (K, O, u, w, v, r) => ({ 1: [[.5, .5]], 2: [[.25, .25], [.75, .75]], 3: [[.22, .22], [.5, .5], [.78, .78]], 4: [[.27, .27], [.73, .27], [.27, .73], [.73, .73]], 5: [[.25, .25], [.75, .25], [.5, .5], [.25, .75], [.75, .75]], 6: [[.27, .2], [.27, .5], [.27, .8], [.73, .2], [.73, .5], [.73, .8]] })[v].map(([a, b]) => `<ellipse cx="0" cy="0" rx="${r}" ry="${r}" transform="matrix(${u[0] / 100} ${u[1] / 100} ${w[0] / 100} ${w[1] / 100} ${O[0] + u[0] * a + w[0] * b} ${O[1] + u[1] * a + w[1] * b})" fill="${K.encre}"/>`).join('');
/** Le sorcier-taupe : le bas du dé en (0, 0) ; un dé géant, une taupe claire à grosses lunettes, une baguette. */
function sorcier(K, P) { const nb = K.nb, c = K.c, { F, Fr, Fv, Fq, T, D, O, C } = P, B = c('taupe'), Rz = c('rose'), E = K.encre;
  // Le dé : dessus 5, devant 1, côté 3 (deux faces opposées font toujours 7).
  const U = [150, 0], V = [0, 128], W = [46, -44]; let s = F('M-104 -128H46V0H-104Z', '#ffffff') + F('M-104 -128L-58 -172H92L46 -128Z', '#fff6dc', '#ffffff') + F('M46 -128L92 -172V-44L46 0Z', '#ecd6ad', '#dddddd') + points(K, [-104, -128], U, V, 1, 12) + points(K, [46, -128], W, V, 3, 9);
  // La robe, qui retombe sur le dé ; les pieds roses.
  s += F('M-84 -144C-92 -220 -54 -262 0 -262S92 -220 84 -144Q0 -124 -84 -144Z', c('robe')) + F('M-90 -186Q0 -164 90 -186L88 -164Q0 -142 -88 -164Z', c('robe2'), '#b9b9b9', 3.4) + Fq(-17, -186, 34, 32, c('ambre'), 6, '#ffffff', 3.4) + [[-54, -214, 9], [-20, -204, 6], [54, -212, 9], [22, -222, 6]].map(([x, y, r]) => K.p(etoile(x, y, r), nb ? '#ffffff' : c('ambre'), nb ? K.o(2.4) : RIEN)).join('');
  s += [-54, 54].map(x => F(`M${x - 24} -136C${x - 28} -112 ${x - 14} -106 ${x} -106S${x + 28} -112 ${x + 24} -136Q${x} -150 ${x - 24} -136Z`, Rz, '#d9d9d9') + D(`M${x - 11} -109v-9M${x} -107v-10M${x + 11} -109v-9`, 3)).join('');
  // La tête en poire, le long nez rose, les moustaches, les lunettes énormes sur deux petits yeux.
  s += F('M0 -392C52 -392 78 -356 76 -316C74 -272 42 -246 0 -246S-74 -272 -76 -316C-78 -356 -52 -392 0 -392Z', B) + F('M0 -318C26 -318 38 -296 34 -278C30 -260 16 -252 0 -252S-30 -260 -34 -278C-38 -296 -26 -318 0 -318Z', nb ? '#ffffff' : '#f2e4de', '#ffffff', 3.4) + F('M-17 -308Q0 -318 17 -308Q17 -290 0 -286Q-17 -290 -17 -308Z', Rz, '#bbbbbb', 3.4) + D('M0 -286V-278M-14 -270Q0 -260 14 -270', 3.6) + deux(K, D('M36 -286L76 -294M36 -276L74 -272', 2.8));
  s += D('M-8 -336Q0 -342 8 -336', 5) + deux(K, Fr(34, -334, 27, '#ffffff') + K.ro(30, -331, 8, E, RIEN) + K.ro(33, -334, 2.8, '#ffffff', RIEN) + D('M61 -338L76 -344', 5) + (nb ? '' : K.p('M42 -352A20 20 0 0 1 54 -336', 'none', K.o(4, '', '#bfe3e6'))));
  // Le chapeau mou, rapiécé, l'étoile au bout ; le numéro sur le bord.
  s += F('M-100 -372C-50 -396 50 -396 100 -372C60 -352 -60 -352 -100 -372Z', c('robe')) + F('M-62 -376C-46 -412 -34 -440 6 -452C44 -462 84 -446 104 -414C84 -420 66 -416 58 -404C62 -394 64 -386 64 -376Q0 -360 -62 -376Z', c('robe')) + F('M-63 -380Q0 -364 63 -380L66 -366Q0 -350 -66 -366Z', c('ambre'), '#ffffff', 3.4) + K.p(etoile(106, -408, 17), nb ? '#ffffff' : c('ambre'), K.o(3.4)) + F('M-22 -424L4 -432L10 -408L-16 -400Z', nb ? '#ffffff' : '#d9704f', '#ffffff', 3) + D('M-26 -416l8 -2M-4 -434l2 8M6 -420l8 -2M-8 -398l2 -8', 2.6);
  // Les mains de fouisseur : l'une tient la baguette, l'autre un petit dé où l'on lit le numéro.
  s += T('M72 -218C104 -222 116 -240 118 -262', 26, c('robe')) + T('M128 -250L142 -316', 7, '#fff1c9', '#ffffff', 3) + K.p(etoile(143, -326, 17, 4, .34), nb ? '#ffffff' : '#fff1a8', K.o(3)) + F('M98 -268C94 -290 110 -298 122 -294C138 -292 142 -274 136 -262C126 -252 104 -254 98 -268Z', Rz, '#d9d9d9') + D('M112 -290l-2 10M124 -290l0 10', 3);
  s += T('M-72 -218C-104 -214 -122 -222 -132 -240', 26, c('robe')) + F('M-154 -240C-152 -224 -138 -220 -126 -222C-112 -224 -106 -236 -110 -248C-122 -254 -146 -252 -154 -240Z', Rz, '#d9d9d9') + K.g(-132, -284, K.r(-41, -33, 82, 66, '#ffffff', 14, K.o(4)) + K.t(0, 2, K.n, 40, { F: 'rubik', w: 700 }), 1, -8);
  return s; }

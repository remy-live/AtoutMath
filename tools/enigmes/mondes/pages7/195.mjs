// ENCORE UN TOUR ! — « répéter 5 fois : n × 2, puis + 1 » : on remplit la table de suivi, un nombre par tour, puis on retrouve chaque nombre sur une monture du manège.
// Les pièges : compter le départ comme le tour 1 (1, 3, 7…), inverser les deux blocs (4, 10, 22), oublier le + 1 (4, 8, 16, 32). Tous ces nombres sont sur le manège.
// Unicité : verifier() exécute le programme dessiné et lit la valeur de n à la fin de chaque tour ; une monture, une seule, porte ce nombre. Toutes les suites d'erreurs, tour par tour ou suivies tout du long, ont été passées au dictionnaire : PREAU est le seul mot.
import { RIEN, crayon, dessine, etoile, exige, joue, lettre, lis, n1, pastille, semis, signe, signes, suite, titre } from '../outils-7-20.mjs';
const PROG = lis(`mettre n à 1
répéter 5 fois
  mettre n à (n * 2)
  ajouter 1 à n`), TOURS = joue(PROG).tours.map(V => V.n);
const MONTURES = [[63, 'U'], [16, 'M'], [10, 'N'], [1, 'B'], [31, 'A'], [3, 'P'], [7, 'R'], [4, 'L'], [22, 'F'], [8, 'G'], [32, 'T'], [15, 'E']];
export default { nom: 'Encore un tour !', reponse: 'PREAU', dur: 2, maths: ['suivre une variable dans une boucle', 'table de suivi'], mecanisme: 'une table de suivi, un nombre par tour', monde: 'un manège à deux étages au crépuscule, et un vrai poney qui a le mal de manège', source: '4e, chapitre 20',
  police: 'baloo-2', polices: ['chango', 'overpass'], C: { encre: '#2b1a3d', ciel: '#6a3d8f', ciel2: '#e0709a', ciel3: '#ffc59a', or: '#ffc94d', rose: '#ef4f7f', creme: '#fff5e3', menthe: '#8fd9c4', bleu: '#79b7ee', lilas: '#c9a5ee', brun: '#b5764a', brun2: '#7a4a2c', vert: '#b9d98a', corr: '#c40d50' },
  NB: { ciel: '#ffffff', ciel2: '#ffffff', ciel3: '#ffffff', or: '#ffffff', rose: '#cfcfcf', creme: '#ffffff', menthe: '#ffffff', bleu: '#ffffff', lilas: '#ffffff', brun: '#ffffff', brun2: '#8d8d8d', vert: '#ffffff' },
  consigne: 'Note la valeur de n à la fin de chaque tour. Puis, pour chaque tour, écris la lettre de la monture qui porte ce nombre.',
  pouce: 'Un tour, c’est les DEUX blocs, dans l’ordre : d’abord × 2, ensuite + 1.',
  verifier: () => { exige(TOURS.length === 5, 'cinq tours'); return TOURS.map(v => lettre(MONTURES, v)).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, T = 'chango', OR = c('or'), { F, Fr, Fv, Fq, C, D, T: Tb, oeil } = crayon(K, 4), clair = nb ? '#111' : '#fff5e3';
    let s = K.fond(nb ? '#ffffff' : K.degrade('soir', [[0, '#4b2a78'], [.28, '#8a4796'], [.5, '#e0709a'], [.8, '#ffb98f'], [1, '#ffd3a4']]));
    s += C(semis(34, 0, 0, 1050, 620, 52, 5, [[770, 480, 150], [200, 240, 190], [460, 240, 190], [720, 240, 190], [900, 240, 150]]).map(([x, y, q]) => K.ro(x, y, 1.6 + q * 2.2, '#ffffff', `${RIEN} opacity=".75"`)).join(''));
    // ── Le titre, la consigne. ──
    s += titre(K, 66, 104, 'Encore un tour !', 71, { F: T, a: 'start', f: OR, bord: '#2b1a3d', be: 16, ombre: '#ef4f7f', dx: 6, dy: 8 }) + Fr(934, 98, 50, OR) + K.ro(934, 98, 39, '#ffffff', K.o(3)) + K.t(934, 102, K.n, 40, { w: 800 });
    s += K.consigne(66, 152, 918, 168, { z: 43, w: 700, lh: 1.16, v: 'center', f: clair });
    // ── Le programme, et le poney. ──
    const Q = dessine(K, PROG, 74, 336, 39); s += C(K.r(66, 334, Q.w + 26, Q.h + 26, '#2b1a3d', 16, `${RIEN} opacity=".28"`)) + Fq(56, 324, Q.w + 32, Q.h + 26, c('creme'), 16) + Q.svg;
    s += K.g(536, 356, K.r(-117, -28, 234, 54, nb ? '#fff' : '#ffe58a', 6, K.o(3.4)) + signe(K, '*', -95, 0, 42) + K.t(-1, 2, 'veut dire', 36, { F: 'overpass', w: 700 }) + K.t(96, 3, '×', 48, { F: 'overpass', w: 700 }), 1, 2);
    s += poney(778, 622);
    // ── La frise du manège : la table de suivi. ──
    const y1 = 622, X = (i) => 172 + i * 141.33;
    s += C(K.r(40, y1 + 20, 986, 640, '#2b1a3d', 18, `${RIEN} opacity=".22"`)) + Fq(28, y1 + 100, 994, 530, nb ? '#ffffff' : '#ffe3c2', 0) + C(suite(8, i => K.r(30 + i * 124, y1 + 104, 62, 524, '#ffd0ae', 0, RIEN)).join(''));
    s += suite(14, i => F(`M${18 + i * 72.43} ${y1 + 150}h72.43v24a36.2 26 0 0 1 -72.43 0Z`, c(i % 2 ? 'creme' : 'rose'), i % 2 ? '#ffffff' : '#cfcfcf')).join('') + Fq(16, y1, 1018, 158, c('rose'), 14);
    s += K.r(30, y1 + 14, 990, 128, '#ffffff', 8, K.o(4)) + K.p(`M30 ${y1 + 74}V${y1 + 22}q0 -8 8 -8H1012q8 0 8 8V${y1 + 74}Z`, nb ? '#e6e6e6' : '#ffe6a6', K.o(3)) + suite(6, i => D(`M${n1(X(i))} ${y1 + 14}v128`, i ? 3 : 4)).join('');
    s += K.t(104, y1 + 46, 'tour', 38, { F: 'overpass', w: 700 }) + K.t(104, y1 + 110, 'n', 48, { F: 'overpass', w: 700 }) + ['départ', 1, 2, 3, 4, 5].map((t, i) => K.t(X(i) + 70.7, y1 + 46, t, i ? 42 : 36, { F: 'overpass', w: 700 })).join('') + K.t(X(0) + 70.7, y1 + 110, joue(PROG).pas[0].V.n, 46, { F: 'overpass', w: 700 });
    s += TOURS.map((v, i) => K.corr(K.t(X(i + 1) + 70, y1 + 111, v, 48, { F: 'overpass', w: 700, f: K.ROUGE }))).join('');
    // ── Deux étages de montures. ──
    const rail = (y) => Fq(14, y, 1022, 20, OR, 10) + suite(16, i => K.ro(45 + i * 64, y + 10, 5.4, nb ? '#fff' : '#fff8dc', K.o(2.4))).join('');
    const GENRE = ['cheval', 'cochon', 'coq', 'cheval', 'coq', 'cochon', 'coq', 'cheval', 'cochon', 'coq', 'cheval', 'cochon'], TON = ['menthe', 'bleu', 'lilas', 'creme', 'bleu', 'menthe', 'creme', 'lilas', 'menthe', 'bleu', 'creme', 'lilas'];
    MONTURES.forEach(([v, l], i) => { const x = 127 + (i % 6) * 159, y = i < 6 ? 926 : 1136, ok = TOURS.indexOf(v); s += K.p(`M${x + 10} ${y - 112}V${y + 96}`, 'none', K.o(13)) + K.p(`M${x + 10} ${y - 112}V${y + 96}`, 'none', K.o(6, '', nb ? '#ffffff' : OR)) + K.g(x, y, monture(GENRE[i], c(TON[i])), .93) + K.g(x, y, Fq(-30, -20, 76, 50, '#ffffff', 10, '#ffffff', 3.4) + K.t(8, 7, v, 43, { F: 'overpass', w: 800 })) + pastille(K, x + 10, y - 76, l, 26, { F: 'overpass', f: '#ffffff', z: 40, w: 800, dy: 2 });
      if (ok >= 0) s += K.corr(K.r(x - 75, y - 108, 154, 192, 'none', 26, K.o(8, '', K.ROUGE)) + K.ro(x - 45, y - 84, 23, K.ROUGE, RIEN) + K.t(x - 45, y - 82, ok + 1, 36, { F: 'overpass', w: 800, f: '#fff' })); });
    s += rail(1012) + rail(1222) + [14, 1010].map(x => Fq(x, y1 + 152, 26, 484, OR, 6)).join('');
    s += F('M-40 1500L20 1242H1030L1090 1500V1640H-40Z', c('rose'), '#ffffff') + Fq(6, 1238, 1038, 22, c('creme'), 8);
    // ── Les cases, une par tour. ──
    s += K.cases(1318, { cote: 116, jeu: 56, x: 506, z: 88, rx: 12, F: 'baloo-2', dessin: (x, y, q, i) => K.r(x, y, q, q, '#ffffff', 12, K.o(5.4)) + pastille(K, x, y, i + 1, 28, { F: 'overpass', f: OR, z: 40, w: 800 }) });
    s += signes(K, 958, 1330, 48, (p) => K.p(etoile(0, 0, 22), p ? c(nb ? 'brun2' : 'or') : '#ffffff', K.o(3.4)), true);
    return s + K.pied({ z: 21, w: 600, f: nb ? '#111' : '#ffffff' });
    /** Une monture de bois, tournée vers la gauche, son milieu en (0, 0) ; la selle porte le nombre. */
    function monture(g, f) { const R = c('rose'), patte = (d) => Tb(d, 11, f), sab = (x, y, a = 0) => K.g(x, y, Fq(-9, -6, 18, 13, OR, 3, '#ffffff', 3), 1, a);
      if (g === 'cheval') return patte('M-34 26C-52 38 -62 40 -58 58') + sab(-57, 62) + patte('M-20 30C-30 48 -18 58 -12 70') + sab(-11, 73, -20) + patte('M40 26C58 38 66 48 60 64') + sab(59, 68, 10) + patte('M30 32C36 50 24 58 22 70') + sab(21, 74) + F('M56 -8C78 -22 86 6 74 22C72 34 80 38 82 44C64 46 58 26 60 10Z', R) + F('M-50 8C-50 -24 -16 -32 20 -30C48 -32 64 -14 60 12C58 34 32 40 4 38C-28 40 -50 32 -50 8Z', f) + F('M-50 16C-64 -8 -58 -40 -44 -58L-40 -76L-28 -62C-14 -52 -6 -36 -6 -24L-18 20Z', f) + F('M-28 -62C-4 -56 4 -36 0 -22C-12 -22 -8 -34 -18 -34C-14 -44 -26 -46 -34 -58Z', R) + F('M-44 -60C-58 -54 -78 -34 -78 -24C-76 -12 -60 -14 -54 -20C-44 -22 -34 -30 -32 -42Z', f) + K.ro(-50, -42, 4.4, E, RIEN) + D('M-72 -20q5 -2 7 -5', 3);
      if (g === 'cochon') return [[-36, 26, -40], [-14, 36, -14], [28, 36, 28], [46, 28, 50]].map(([a, b, x]) => patte(`M${a} ${b}L${x} 58`) + sab(x, 62)).join('') + D('M60 -4c14 -2 14 -20 4 -18c-10 2 -4 18 12 12', 4) + Fv(6, 6, 60, 42, f) + F('M-54 -40L-60 -62L-38 -50ZM-28 -48L-22 -66L-12 -42Z', R) + Fr(-42, -18, 34, f) + Fv(-68, -12, 13, 16, R) + K.ro(-72, -14, 2.8, E, RIEN) + K.ro(-64, -14, 2.8, E, RIEN) + K.ro(-50, -30, 4.4, E, RIEN) + D('M-54 4q8 5 14 -1', 3);
      return D('M-6 40L-14 66M-26 68l12 -3l10 5M22 40L18 66M4 68l14 -3l12 5', 5, nb ? '#111' : E) + F('M44 6C70 -6 88 -40 74 -62C64 -60 58 -52 58 -52C56 -66 46 -70 40 -66C38 -48 34 -34 26 -22Z', R) + F('M-46 -34C-44 -6 -52 40 4 42C48 44 62 12 58 -8C40 -18 16 -14 2 -26C-8 -40 -20 -58 -34 -58C-44 -56 -48 -46 -46 -34Z', f) + F('M-46 -52C-56 -62 -46 -72 -40 -66C-40 -78 -26 -78 -26 -66C-16 -70 -12 -56 -24 -52C-30 -48 -40 -48 -46 -52Z', R) + F('M-46 -44L-66 -36L-45 -31Z', OR) + F('M-46 -30C-54 -22 -52 -12 -45 -10C-38 -12 -38 -24 -46 -30Z', R) + K.ro(-37, -43, 4.4, E, RIEN); }
    /** Un vrai poney, assis, tout pâle. (x, y) : le milieu du sol. */
    function poney(x, y) { const P = c('brun'), P2 = c('brun2'), V = c('vert'); let g = '';
      const spire = (a, b, r) => K.ro(a, b, r, '#ffffff', K.o(3.6)) + K.p(`M${a} ${b}` + suite(26, i => { const t = i * .62, q = r * .8 * i / 25; return `L${n1(a + q * Math.cos(t))} ${n1(b + q * Math.sin(t))}`; }).join(''), 'none', K.o(3.4));
      // Les étoiles tournent derrière la tête, au-dessus des yeux.
      g += K.p('M-112 -262C-112 -292 104 -292 104 -262C104 -232 -112 -232 -112 -262Z', 'none', K.o(3.4, 'stroke-dasharray="2 13"', nb ? '#777' : '#ffffff')) + [[-104, -246, 12], [106, -258, 15], [74, -290, 9]].map(([a, b, r]) => K.p(etoile(a, b, r), OR, K.o(3))).join('');
      // Assis de trois quarts, la croupe à droite .
      g += F('M112 -30C158 -46 170 -10 160 10C140 8 120 6 106 0Z', P2) + F('M-62 -160C-78 -110 -78 -50 -64 8H112C140 0 138 -52 118 -88C98 -124 54 -140 34 -164Z', P) + D('M20 8C12 -46 58 -84 106 -58', 4) + F('M-20 10C-22 -12 0 -20 26 -16L30 10Z', P) + F('M-40 10q-2 -20 14 -22l8 0l2 22Z', P2);
      g += D('M-30 -78C-38 -54 -40 -32 -40 -8', 4) + F('M-78 10q-2 -18 8 -22h28q8 6 6 22Z', P2);
      g += K.g(-22, 4, [-1, 1].map(k => F(`M${k * 26} -262C${k * 30} -296 ${k * 52} -300 ${k * 58} -288C${k * 62} -270 ${k * 54} -250 ${k * 44} -244Z`, P)).join('') + F('M-54 -232C-58 -284 58 -284 54 -232C54 -196 46 -176 42 -156C36 -128 -36 -128 -42 -156C-46 -176 -54 -196 -54 -232Z', P) + F('M-41 -158C-46 -188 46 -188 41 -158C36 -126 -36 -126 -41 -158Z', V, '#dcdcdc', 3.4) + [-1, 1].map(k => Fv(k * 17, -170, 5.6, 4.6, E, '#111', 1)).join('') + spire(-27, -216, 21) + spire(27, -216, 21) + F('M-44 -254C-40 -290 -10 -300 4 -288C22 -300 44 -284 44 -252C34 -262 26 -250 20 -240C14 -252 4 -250 -4 -236C-12 -250 -30 -256 -44 -254Z', P2));
      // La poche de glace, posée sur le front, et la petite moue de celui qui n'aurait pas dû.
      g += K.g(-22, 4, D('M-20 -147q7 -7 13 0q7 7 14 0q6 -6 13 0', 4)) + K.g(-24, -282, F('M-34 14C-46 -2 -36 -24 -12 -24L-8 -32L-16 -42H16L8 -32L12 -24C36 -24 46 -2 34 14C20 24 -20 24 -34 14Z', '#9fdcf2', '#ffffff', 4) + F('M-14 -26h28v7h-28Z', c('rose'), '#cfcfcf', 3) + D('M-22 -6q4 -8 12 -8M8 4q8 0 12 -6', 3, '#ffffff', '#999999'), .86, -6);
      return K.g(x, y, g, .98); } },
  etapes: ['À chaque tour, on multiplie par 2, PUIS on ajoute 1. Le tour suivant repart du nombre trouvé.', 'Départ : 1. Tour 1 : 1 × 2 + 1 = 3 (P). Tour 2 : 3 × 2 + 1 = 7 (R). Tour 3 : 7 × 2 + 1 = 15 (E). Tour 4 : 15 × 2 + 1 = 31 (A). Tour 5 : 31 × 2 + 1 = 63 (U). Le mot : PRÉAU. Et si l’on ajoutait 1 AVANT de multiplier ? On lirait 4, 10, 22…'] };

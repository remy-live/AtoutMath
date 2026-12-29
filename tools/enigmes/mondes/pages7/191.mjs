// LA POCHE DU KANGOUROU — une variable, « poche », et six blocs : on écrit sa valeur après chaque ligne, puis on lit la lettre du casier qui porte ce nombre.
// Les pièges : « mettre à » lu « ajouter à » (11, 17…), « ajouter » lu « mettre à » (4, 6, 7), « ajouter −5 » qui ajoute 5 (13). Chacun a son casier, sauf −5.
// Unicité : verifier() exécute le programme dessiné et exige un casier, un seul, par valeur. Les 24 suites d'erreurs d'une ligne, « tout ajouter » et « tout mettre à » ont été passées au dictionnaire : PRISME est le seul mot.
import { RIEN, crayon, dessine, dit, etoile, exige, joue, lettre, lis, n1, note, pastille, signes, suite, titre } from '../outils-7-20.mjs';
const PROG = lis(`mettre poche à 5
ajouter 4 à poche
mettre poche à 2
ajouter 6 à poche
ajouter -5 à poche
ajouter 7 à poche`);
const CASIERS = [[2, 'I'], [3, 'M'], [4, 'N'], [5, 'P'], [6, 'O'], [7, 'U'], [8, 'S'], [9, 'R'], [10, 'E'], [11, 'V'], [13, 'L'], [17, 'G']], VALEURS = joue(PROG).pas.map(p => p.V.poche);
export default { nom: 'La poche du kangourou', reponse: 'PRISME', dur: 1, maths: ['suivre la valeur d’une variable : « mettre à » et « ajouter à »'], mecanisme: 'suivre une variable ligne à ligne', monde: 'une consigne de gare aux casiers qui tirent la langue, tenue par un kangourou en calot rouge', source: '4e, chapitre 20',
  police: 'jost', polices: ['alfa-slab-one', 'overpass'], C: { encre: '#1d2433', mur: '#f6ecd3', joint: '#ecdfc2', vert: '#2f7f73', vert2: '#3f9a8b', fonce: '#1f5a53', rouge: '#d9432f', poil: '#d68f55', poil2: '#b56f3a', ventre: '#f5d7a8', laiton: '#f2b93f', bleu: '#1f3d6e', sol: '#c98b5a', corr: '#c2185b' },
  NB: { mur: '#ffffff', joint: '#e6e6e6', vert: '#ffffff', vert2: '#ffffff', fonce: '#d0d0d0', rouge: '#d6d6d6', poil: '#ffffff', poil2: '#cccccc', ventre: '#ffffff', laiton: '#ffffff', bleu: '#ffffff', sol: '#e2e2e2' },
  consigne: 'Suis le programme : note la valeur de « poche » après chaque bloc, puis écris la lettre du casier qui porte ce nombre.',
  pouce: 'Une poche ne garde qu’un nombre. « Mettre à » jette l’ancien ; « ajouter » part de lui.',
  verifier: () => { exige(VALEURS.length === 6, 'six lignes'); return VALEURS.map(v => lettre(CASIERS, v)).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, T = 'alfa-slab-one', { F, Fr, Fv, Fq, C, D, T: Tb, oeil } = crayon(K, 4.2);
    let s = K.fond(c('mur'));
    // ── Le mur de faïence, le sol. ──
    s += C(suite(14, i => K.p(`M-30 ${-6 + i * 62}H1080`, 'none', K.o(3, '', c('joint')))).join('') + suite(14, j => suite(9, i => K.p(`M${-20 + i * 124 + (j % 2) * 62} ${-6 + j * 62}v62`, 'none', K.o(3, '', c('joint')))).join('')).join(''));
    // ── L'enseigne émaillée. ──
    s += C(K.r(60, 54, 938, 118, '#000', 20, `${RIEN} opacity=".22"`)) + Fq(52, 44, 946, 118, c('bleu'), 20, '#ffffff', 5) + K.r(64, 56, 922, 94, 'none', 12, K.o(3, '', nb ? '#111' : '#ffffff')) + [[80, 72], [970, 72], [80, 134], [970, 134]].map(([x, y]) => K.ro(x, y, 5, nb ? '#fff' : '#ffffff', K.o(2.4))).join('');
    s += titre(K, 462, 105, 'La poche du kangourou', 54, { F: T, f: '#ffffff' }) + K.ro(906, 103, 40, '#ffffff', K.o(4)) + K.t(906, 105, K.n, 38, { w: 800 });
    s += K.consigne(66, 178, 918, 164, { z: 43, w: 600, lh: 1.22, v: 'center' });
    // ── Le programme, un nombre à écrire au bout de chaque ligne. ──
    const Q = dessine(K, PROG, 128, 362, 39), W = 112;
    s += Q.svg + Q.L.map((l, i) => { const X = 604, Y = l.yt; return pastille(K, 88, Y, i + 1, 27, { f: c('laiton'), z: 38 }) + K.p(`M${n1(l.x + l.w + 10)} ${n1(Y)}H${X - 8}`, 'none', K.o(4, 'stroke-dasharray="1 11"')) + K.r(X, Y - 26, W, 52, '#ffffff', 8, K.o(4)) + K.corr(K.t(X + W / 2, Y + 2, dit(VALEURS[i]), 42, { w: 700, f: K.ROUGE })); }).join('');
    // ── Le mur de casiers. ──
    s += C(K.r(-30, 1244, 1110, 400, c('sol'), 0, RIEN)) + (nb ? K.p('M-30 1244H1080', 'none', K.o(4)) : '') + Fq(40, 774, 970, 482, c('fonce'), 8) + kangourou(864, 772);
    CASIERS.forEach(([v, l], i) => { s += casier(54 + (i % 6) * 158, 788 + (i / 6 | 0) * 230, v, l, i); });
    // ── Les cases : six étiquettes de bagage. ──
    s += signes(K, 92, 1316, 0, (p, i) => K.g(0, i * 58, K.p(etoile(0, 0, 21), p ? c(nb ? 'poil2' : 'laiton') : '#ffffff', K.o(3.4))));
    s += K.cases(1330, { cote: 110, jeu: 36, x: 574, z: 80, rx: 10, marque: 0, dessin: (x, y, q, i) => C(K.r(x + 6, y + 8, q, q, '#5b3417', 10, `${RIEN} opacity=".35"`)) + K.r(x, y, q, q, '#ffffff', 10, K.o(5)) + pastille(K, x + 2, y - 2, i + 1, 27, { f: c('laiton'), z: 38 }) });
    return s + K.pied({ z: 20, w: 600 });
    /** Un casier : sa plaque, ses yeux, et le ticket qu'il tire comme une langue. */
    function casier(x, y, v, l, i) { const w = 152, h = 224, m = x + w / 2, ok = VALEURS.indexOf(v); let g = Fq(x, y, w, h, c(i % 2 ? 'vert' : 'vert2'), 6) + C(K.p(`M${x + 6} ${y + h - 6}V${y + 6}H${x + w - 6}`, 'none', K.o(4, 'opacity=".35"', '#ffffff')));
      g += Fq(m - 48, y + 12, 96, 56, c('laiton'), 8, '#ffffff', 3.4) + K.t(m, y + 42, v, 46, { w: 700 });
      const u = [[.6, .8], [-.7, .3], [0, -.9], [.8, 0], [-.5, .7], [.3, .9]][(i * 5 + (i > 5 ? 2 : 0)) % 6], a = i % 3;
      g += [-1, 1].map(k => oeil(m + k * 29, y + 100, 20, ...u)).join('') + D(a === 0 ? `M${m - 46} ${y + 80}l26 -5M${m + 46} ${y + 80}l-26 -5` : a === 1 ? `M${m - 48} ${y + 74}l28 7M${m + 48} ${y + 74}l-28 7` : `M${m - 46} ${y + 76}q14 -9 27 0`, 5);
      g += K.r(m - 50, y + 131, 100, 17, nb ? '#111' : E, 8, RIEN) + Fq(m - 36, y + 138, 72, 74, '#ffffff', 4, '#ffffff', 3.4) + K.t(m, y + 178, l, 54, { w: 700 }) + D(`M${x + w - 13} ${y + 116}v14`, 6, nb ? '#111' : c('laiton'));
      if (ok >= 0) g += K.corr(K.r(x + 3, y + 3, w - 6, h - 6, 'none', 6, K.o(9, '', K.ROUGE)) + K.ro(x + w - 22, y + 26, 23, K.ROUGE, RIEN) + K.t(x + w - 22, y + 27, ok + 1, 36, { w: 700, f: '#ffffff' })); return g; }
    /** Le bagagiste, debout, les pieds en (x, y) : son calot, sa veste, sa poche et l'écriteau qui en dépasse. */
    function kangourou(x, y) { const P = c('poil'), V = c('ventre'), R = c('rouge'), L = c('laiton'); let g = '';
      g += Tb('M50 -46C104 -20 118 -40 122 -84', 26, P) + Fv(-52, -13, 56, 17, P, '#ffffff') + Fv(52, -13, 56, 17, P, '#ffffff') + D('M-96 -14h14M-92 -5h12M96 -14h-14M92 -5h-12', 3);
      g += F('M-86 -74C-98 -150 -66 -226 -44 -262H44C66 -226 98 -150 86 -74C80 -22 40 -18 0 -18C-40 -18 -80 -22 -86 -74Z', P) + F('M-60 -70C-68 -140 -40 -206 -22 -236H22C40 -206 68 -140 60 -70C54 -34 30 -28 0 -28C-30 -28 -54 -34 -60 -70Z', V, '#ffffff', 3);
      // La veste de groom, ouverte sur le ventre.
      g += F('M-46 -272C-70 -240 -88 -196 -90 -156C-70 -146 -52 -146 -36 -152C-30 -190 -18 -226 0 -248C18 -226 30 -190 36 -152C52 -146 70 -146 90 -156C88 -196 70 -240 46 -272Z', R) + [[-46, -170], [-38, -196], [-26, -220], [46, -170], [38, -196], [26, -220]].map(([a, b]) => K.ro(a, b, 5.5, L, K.o(2.4))).join('');
      // La carte, puis la poche par-dessus.
      g += K.g(4, -146, K.r(-37, -36, 74, 80, '#ffffff', 6, K.o(4)) + K.t(0, 0, '?', 62, { F: T }), 1, -5) + F('M-80 -118C-54 -102 54 -102 80 -118C88 -58 62 -30 0 -30C-62 -30 -88 -58 -80 -118Z', V) + D('M-68 -104C-44 -92 44 -92 68 -104', 3, E, '#111', 'stroke-dasharray="8 7"') + K.t(0, -68, 'poche', 38, { w: 700 });
      // Les bras : l'un salue, l'autre montre la poche.
      g += Tb('M-74 -226C-112 -210 -128 -238 -112 -276C-104 -296 -90 -312 -74 -326', 22, R, '#d6d6d6') + Tb('M-74 -326C-68 -332 -64 -336 -58 -340', 20, P) + F('M-70 -350C-62 -362 -44 -360 -36 -352C-28 -346 -34 -338 -44 -338C-40 -328 -56 -322 -66 -328Z', P);
      g += Tb('M76 -224C112 -196 116 -158 92 -128', 22, R, '#d6d6d6') + F('M104 -132C104 -114 88 -100 72 -104C60 -108 62 -120 72 -122C76 -138 96 -146 104 -132Z', P);
      // La tête : le museau long, les grandes oreilles, le calot et sa jugulaire.
      g += [-1, 1].map(k => K.g(k * 34, -372, F('M-15 6C-26 -34 -14 -74 0 -84C14 -74 26 -34 15 6Z', P) + F('M-7 0C-13 -28 -7 -54 0 -62C7 -54 13 -28 7 0Z', nb ? '#fff' : '#f3b7a0', '#ffffff', 2.6), 1, k * 20)).join('');
      g += F('M-46 -338C-50 -384 50 -384 46 -338C44 -304 34 -260 0 -256C-34 -260 -44 -304 -46 -338Z', P) + F('M-25 -290C-30 -316 30 -316 25 -290C24 -270 14 -260 0 -260C-14 -260 -24 -270 -25 -290Z', V, '#ffffff', 3) + Fv(0, -302, 14, 9, E, '#111111', 2) + D('M0 -293V-280M0 -280q-10 7 -16 -1M0 -280q10 7 16 -1', 3.4) + oeil(-23, -334, 12, .3, .3) + oeil(23, -334, 12, .3, .3) + D('M-36 -352q12 -8 22 -2M36 -352q-12 -8 -22 -2', 3.6);
      g += D('M-36 -366C-46 -320 -30 -258 0 -250C30 -258 46 -320 36 -366', 3.4, nb ? '#111' : c('poil2')) + F('M-36 -364L-32 -408Q0 -418 32 -408L36 -364Q0 -352 -36 -364Z', R) + D('M-35 -374Q0 -362 35 -374', 5, L, '#111') + Fr(0, -390, 8, L);
      return K.g(x, y, g, .98); } },
  etapes: ['« Mettre à » remplace l’ancienne valeur, « ajouter » change celle qu’on a.', 'Ligne 1 : la poche contient 5 (P). Ligne 2 : 5 + 4 = 9 (R). Ligne 3 : on met 2, le 9 est perdu (I). Ligne 4 : 2 + 6 = 8 (S). Ligne 5 : ajouter −5, c’est enlever 5, donc 8 − 5 = 3 (M). Ligne 6 : 3 + 7 = 10 (E). Le mot : PRISME.'] };

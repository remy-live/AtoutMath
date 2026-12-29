// JOUR ET NUIT — la même ville, le jour à gauche, la nuit à droite. Cinq évènements au soleil (on lance deux dés), neuf dans le noir : chacun a son contraire, et quatre faux frères le guettent.
// Les pièges : « un seul 6 » n'est pas le contraire d'« au moins un 6 » ; « deux impairs » n'est pas celui de « deux pairs » (3 et 4 ?) ; « plus petite que 7 » oublie 7.
// Unicité : verifier() passe les 36 issues en revue ; deux évènements sont contraires si, sur chacune, l'un des deux est vrai et un seul. Chaque évènement du jour en a exactement un dans la nuit. Les suites d'erreurs ont été passées au dictionnaire : aucun autre mot.
import { DEUX_DES, RIEN, casesA, ciel, contraires, crayon, exige, n1, pastille, seul, signes, suite, titre } from '../outils-7-18.mjs';
const JOUR = [{ t: 'au moins un 6', f: (a, b) => a === 6 || b === 6 }, { t: 'deux nombres<br>pairs', f: (a, b) => a % 2 === 0 && b % 2 === 0 }, { t: 'une somme plus<br>grande que 7', f: (a, b) => a + b > 7 }, { t: 'deux nombres<br>égaux', f: (a, b) => a === b }, { t: 'aucun 1', f: (a, b) => a !== 1 && b !== 1 }];
const NUIT = [{ l: 'I', t: 'une somme<br>de 7 ou moins', f: (a, b) => a + b <= 7 }, { l: 'U', t: 'un seul 6', f: (a, b) => (a === 6) !== (b === 6) }, { l: 'R', t: 'au moins un 1', f: (a, b) => a === 1 || b === 1 }, { l: 'E', t: 'deux nombres<br>différents', f: (a, b) => a !== b }, { l: 'O', t: 'deux nombres<br>impairs', f: (a, b) => a % 2 === 1 && b % 2 === 1 },
  { l: 'A', t: 'aucun 6', f: (a, b) => a !== 6 && b !== 6 }, { l: 'L', t: 'une somme plus<br>petite que 7', f: (a, b) => a + b < 7 }, { l: 'C', t: 'au moins un<br>nombre impair', f: (a, b) => a % 2 === 1 || b % 2 === 1 }, { l: 'T', t: 'deux fois 1', f: (a, b) => a === 1 && b === 1 }];
const nuitDe = (j) => seul(NUIT, n => contraires(DEUX_DES, j.f, n.f), 'le contraire de « ' + j.t + ' »');
const YJ = (i) => 380 + i * 188, YN = (i) => 352 + i * 107;
export default { nom: 'Jour et nuit', reponse: 'ACIER', dur: 1, maths: ['évènement contraire : « au moins un », « aucun », « les deux »'], mecanisme: 'relier le jour à son contraire, la nuit', monde: 'une affiche coupée en deux, la même rue à midi et à minuit, enseignes au soleil et néons', source: '4e, chapitre 18',
  police: 'jost', polices: ['limelight'], C: { encre: '#231a4a', jour: '#ffd9a0', jour2: '#ffc27d', soleil: '#ff9f70', feu: '#ff6a3d', mur: '#fff3e0', mur2: '#ff9d7a', nuit: '#231a4a', nuit2: '#332770', nuit3: '#43358c', neon: '#5ff0e0', rose: '#ff7ac0', lune: '#fff1b8', creme: '#fffaf0', corr: '#e0125a' },
  NB: { jour: '#ffffff', jour2: '#ffffff', soleil: '#dddddd', mur: '#ffffff', mur2: '#e2e2e2', nuit: '#ffffff', nuit2: '#d2d2d2', nuit3: '#bdbdbd', neon: '#111111', rose: '#111111', lune: '#ffffff', creme: '#ffffff' },
  consigne: 'On lance deux dés. Relie chaque évènement du jour à son contraire : l’un des deux arrive toujours, jamais les deux à la fois. Écris sa lettre.',
  pouce: 'Cherche tous les lancers qui rendent l’enseigne fausse. Que disent-ils ?',
  verifier: () => { exige(NUIT.length - JOUR.length >= 2, 'des leurres'); return JOUR.map(j => nuitDe(j).l).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, { A, F, Fr, Fv, Fq, C, D, T } = crayon(K, 4), CL = nb ? '#111111' : c('creme'), M = 512;
    let s = K.fond(c('jour')) + C(K.r(M, -40, 700, 1700, c('nuit'), 0, RIEN)) + C(suite(12, i => K.p(`M170 250L${n1(170 + 1400 * Math.cos(i * .5236 + .1))} ${n1(250 + 1400 * Math.sin(i * .5236 + .1))}L${n1(170 + 1400 * Math.cos(i * .5236 + .36))} ${n1(250 + 1400 * Math.sin(i * .5236 + .36))}Z`, c('jour2'), RIEN)).join('')) + C(K.r(M, -40, 700, 1700, c('nuit'), 0, RIEN)) + C(ciel(K, 30, M + 16, 10, 500, 330));
    // ── La rue : les mêmes immeubles des deux côtés, en miroir. ──
    const rue = (jour) => { const m = c(jour ? 'mur' : 'nuit2'), m2 = c(jour ? 'mur2' : 'nuit3'), v = nb ? (jour ? '#ffffff' : '#ffffff') : jour ? '#9fd8ea' : '#ffd86b', q = jour ? 0 : 1; let g = '';
      g += Fq(-20, 560, 150, 800, m2, 0, jour ? '#e2e2e2' : '#bdbdbd') + F('M-20 560L55 500L130 560Z', m, nb && !jour ? '#d2d2d2' : '#ffffff'); g += Fq(120, 344, 330, 1010, m, 0, nb && !jour ? '#dedede' : '#ffffff') + Fq(108, 330, 354, 22, m2, 4, jour ? '#e2e2e2' : '#bdbdbd');
      return g; };
    s += K.dans('jj', `<rect x="-40" y="-40" width="${M + 40}" height="1700"/>`, rue(true)) + K.g(2 * M, 0, K.dans('nn', `<rect x="-40" y="-40" width="${M + 40}" height="1700"/>`, rue(false)), 1, 0, -1);
    // ── En haut : le soleil et la lune, le titre à cheval. ──
    s += titre(K, 66, 104, 'Jour', 104, { F: 'limelight', a: 'start', f: c('feu'), bord: c('creme'), be: 14 }) + K.t(M - 134, 112, 'et', 62, { F: 'limelight', f: nb ? '#111' : E }) + titre(K, 566, 104, 'nuit', 104, { F: 'limelight', a: 'start', f: c('lune'), bord: nb ? '#fff' : '#120c30', be: 14 });
    s += Fr(916, 100, 54, c('lune'), '#ffffff', 5) + C([[896, 68, 9], [946, 116, 11], [938, 62, 6]].map(([x, y, r]) => K.ro(x, y, r, '#f2dc8c', RIEN)).join('')) + K.t(916, 103, K.n, 45, { w: 800 });
    s += A('M-40 166H1090V330H-40Z', c('creme')) + D('M-40 166H1090M-40 330H1090', 5) + K.consigne(66, 170, 918, 158, { z: 42, w: 600, lh: 1.18, v: 'center', css: 'letter-spacing:-.4px' });
    // ── Entre deux enseignes, des fenêtres ; un chat y fait la sieste. ──
    s += suite(4, i => [186, 276, 366].map((x, j) => Fq(x, YJ(i) + 132, 58, 42, nb ? '#ffffff' : '#a9dcec', 4, '#ffffff', 3.6) + (i === 1 && j === 1 ? chat(x + 29, YJ(i) + 176) : j === (i * 2) % 3 ? D(`M${x + 29} ${YJ(i) + 134}v38`, 3) : D(`M${x + 2} ${YJ(i) + 153}h54`, 3))).join('')).join('');
    // ── Les cinq enseignes du jour. ──
    s += JOUR.map((j, i) => { const y = YJ(i); return D(`M110 ${y + 116}v24`, 6) + Fq(66, y, 372, 118, c('creme'), 10, '#ffffff', 5) + pastille(K, 106, y + 59, i + 1, 29, { f: c('soleil'), z: 44, w: 800 }) + K.txt(144, y + 4, 286, 110, j.t, { z: 37, w: 600, lh: 1.12, v: 'center' }) + K.ro(441, y + 59, 10, '#ffffff', K.o(5)); }).join('');
    // ── Les neuf néons de la nuit. ──
    s += NUIT.map((n, i) => { const y = YN(i), f = i % 2 ? c('rose') : c('neon'); return K.avec(K.fx.lueur(7, f), K.r(596, y, 388, 96, nb ? '#ffffff' : '#1a1238', 14, K.o(5, '', f))) + pastille(K, 596, y + 48, n.l, 34, { f: c('creme'), z: 44, w: 700 }) + K.txt(640, y - 1, 336, 98, n.t, { z: 39, w: 600, lh: 1.08, v: 'center', f: CL }); }).join('');
    // ── Les fils du corrigé. ──
    s += K.corr(JOUR.map((j, i) => { const k = NUIT.indexOf(nuitDe(j)), y = YJ(i) + 59, Y = YN(k) + 48; return K.p(`M441 ${y}L564 ${Y}`, 'none', K.o(15, '', '#ffffff')) + K.p(`M441 ${y}L564 ${Y}`, 'none', K.o(8, '', nb ? '#555' : K.ROUGE)); }).join(''));
    // ── La rue, en bas : les cases. ──
    s += Fq(-60, 1326, 1180, 320, c('creme'), 0) + C(K.r(M + 14, 1328.4, 700, 320, '#cfc6ef', 0, RIEN)) + casesA(K, suite(5, i => [196 + i * 138, 1364]), { cote: 104, rx: 10, z: 80, e: 5 }) + suite(5, i => pastille(K, 196 + i * 138, 1368, i + 1, 28, { f: c('soleil'), z: 38, w: 800 })).join('');
    s += signes(K, 462, 52, 43, (p) => Fr(0, 0, 9, p ? c('soleil') : '#ffffff', p ? '#666' : '#ffffff', 3.4) + suite(8, i => D(`M${n1(13 * Math.cos(i * .785))} ${n1(13 * Math.sin(i * .785))}L${n1(17 * Math.cos(i * .785))} ${n1(17 * Math.sin(i * .785))}`, 3)).join(''), true);
    s += chouette(108, 1474, false) + chouette(944, 1474, true);
    return s + K.pied({ w: 600, z: 20 });
    /** Un chat roulé en boule sur l'appui de la fenêtre. */
    function chat(x, y) { const f = nb ? '#ffffff' : '#ffb36b'; return F(`M${x - 40} ${y}C${x - 46} ${y - 34} ${x - 10} ${y - 40} ${x + 10} ${y - 30}C${x + 34} ${y - 30} ${x + 42} ${y - 12} ${x + 40} ${y}Z`, f, '#ffffff', 3.6) + F(`M${x + 6} ${y - 24}l2 -16l12 9h10l12 -9l2 16C${x + 48} ${y - 2} ${x + 4} ${y - 2} ${x + 6} ${y - 24}Z`, f, '#ffffff', 3.6) + D(`M${x + 15} ${y - 17}q4 4 8 0M${x + 29} ${y - 17}q4 4 8 0`, 3); }
    /** La même chouette : elle dort à midi, elle danse à minuit. */
    function chouette(x, y, nuit) { const P = nb ? '#ffffff' : '#a9744f', V = nb ? '#ffffff' : '#ffe6c4'; let g = [-16, 16].map(u => D(`M${u} -10V-1M${u - 10} 0H${u + 10}`, 6, '#e58a2b', '#555555')).join('');
      g += nuit ? F('M-44 -74C-70 -92 -74 -118 -64 -134C-48 -124 -36 -104 -34 -84Z', P, '#dddddd') + F('M44 -74C70 -92 74 -118 64 -134C48 -124 36 -104 34 -84Z', P, '#dddddd') : '';
      g += F('M-46 -96C-54 -40 -36 -8 0 -8S54 -40 46 -96Z', P) + F('M-30 -70C-34 -34 -20 -18 0 -18S34 -34 30 -70Z', V, '#ffffff', 3.2) + D('M-12 -52q6 7 12 0q6 7 12 0M-12 -36q6 7 12 0q6 7 12 0', 3);
      g += F('M-50 -146C-44 -138 -30 -134 0 -134S44 -138 50 -146C56 -120 54 -78 0 -74C-54 -78 -56 -120 -50 -146Z', P) + [-20, 20].map(u => Fr(u, -106, 19, V, '#ffffff', 3.4) + (nuit ? K.ro(u, -106, 13, '#ffffff', K.o(3)) + K.ro(u + 2, -108, 6.5, E, RIEN) : D(`M${u - 11} -106q11 9 22 0`, 4.4))).join('') + F('M-6 -96H6L0 -84Z', nb ? '#bbbbbb' : '#ffb02e', '#bbbbbb', 3);
      g += nuit ? '' : F('M-46 -90C-62 -66 -56 -34 -38 -22C-32 -44 -34 -70 -38 -88Z', P, '#dddddd') + F('M46 -90C62 -66 56 -34 38 -22C32 -44 34 -70 38 -88Z', P, '#dddddd');
      return K.g(x, y, g, .86); } },
  etapes: ['Le contraire d’« au moins un 6 », c’est « aucun 6 », A (« un seul 6 » ne va pas : il y a déjà au moins un 6). Si les deux nombres ne sont pas pairs tous les deux, il y a au moins un impair, C.', 'La somme n’est pas plus grande que 7 : elle vaut 7 ou moins, I. Pas égaux : différents, E. Le contraire d’« aucun 1 », c’est « au moins un 1 », R. Le mot est ACIER.'] };

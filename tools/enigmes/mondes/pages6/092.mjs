// ÇA MARCHE OU PAS ? — une agence de détectives-canards. Sur chaque fiche, deux grandeurs : proportionnelles, on suit le fil vers la droite ; pas proportionnelles, on descend. Les lettres du chemin font le mot.
// Les pièges du chapitre : l'âge et la taille ; deux âges (l'écart ne bouge pas, on ajoute au lieu de multiplier) ; ce qui diminue quand l'autre augmente ; le temps de cuisson, qui ne dépend pas du nombre de gâteaux.
// Unicité : verifier() part de la première fiche et suit les réponses ; le chemin doit finir sur « affaire classée ». Il vérifie aussi que la définition écrite (doubler l'une double l'autre) donne bien la réponse, sur la loi de chaque fiche. Les neuf autres chemins possibles de la grille n'écrivent aucun mot (dictionnaire, 29 décembre).
import { crayon, exige, n1, pastille, RIEN, signes, suite } from '../outils-6-10.mjs';
// [la première grandeur, la seconde, la lettre, la loi : la seconde en fonction de la première (un exemple plausible)], quatre rangs de trois ; la dernière fiche n'a pas de question.
const F0 = [[['nombre de canards', 'nombre de pattes', 'T', x => 2 * x], ['ton âge', 'ta taille', 'E', x => 80 + 6 * x], ['nombre de mains', 'nombre de doigts', 'R', x => 5 * x]],
  [['âge d’un chien', 'sa masse', 'A', x => 8 + 3 * x], ['ton âge', 'l’âge de ton prof', 'M', x => x + 30], ['durée en heures', 'durée en minutes', 'L', x => 60 * x]],
  [['gâteaux au four', 'temps de cuisson', 'S', () => 35], ['côté d’un carré', 'son périmètre', 'O', x => 4 * x], ['pages déjà lues', 'pages qui restent', 'I', x => 200 - x]],
  [['paquets de 6 œufs', 'nombre d’œufs', 'U', x => 6 * x], ['kilos de pommes', 'prix à payer', 'D', x => 2 * x], ['Affaire', 'classée !', 'N', null]]];
const marche = (f) => [1, 2, 3, 5, 10].every(x => f(2 * x) === 2 * f(x));
const chemin = () => { let i = 0, r = 0; const L = [[0, 0]]; while (F0[r][i][3]) { if (marche(F0[r][i][3])) i++; else r++; exige(F0[r]?.[i], 'on sort du tableau'); L.push([i, r]); } return L; };
const W0 = 274, H0 = 134, X = (i) => 66 + i * 322, Y = (r) => 590 + r * 178;
export default { nom: 'Ça marche ou pas ?', reponse: 'TEMOIN', dur: 1, maths: ['reconnaître deux grandeurs proportionnelles'], mecanisme: 'une filature : à droite ou en bas', monde: 'une agence de détectives-canards, son mur de liège et ses fils rouges', source: '6e, chapitre 10',
  police: 'barlow-condensed', polices: ['abril-fatface'], C: { encre: '#13262e', petrole: '#1d5563', petrole2: '#17444f', moutarde: '#f0b93a', liege: '#dba768', creme: '#fff8e8', rouge: '#d8412f', corr: '#0a7f4f' },
  NB: { petrole: '#ffffff', petrole2: '#eeeeee', moutarde: '#ffffff', liege: '#ffffff', creme: '#ffffff', rouge: '#777777' },
  consigne: 'Pars de la fiche T. Les deux grandeurs sont proportionnelles ? Va à droite. Sinon, descends. Écris les lettres de ton chemin.', pouce: 'Deux fois plus de canards, deux fois plus de pattes. Et à 20 ans, deux fois plus grand qu’à 10 ?',
  verifier: () => { const L = chemin(); exige(L.length === 6 && L.at(-1).join() === '2,3', 'le chemin finit sur la dernière fiche'); return L.map(([i, r]) => F0[r][i][2]).join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { A, F, Fr, Fq, D, C } = crayon(K, 4), T1 = 'abril-fatface', cl = nb ? '#111' : c('creme');
    // ── Le bureau, la lumière des stores ; le mur de liège. ──
    let s = K.fond(nb ? '#fff' : c('petrole')) + C(suite(9, i => K.p(`M${520 + i * 6} ${-40 + i * 62}L1100 ${-120 + i * 62}V${-92 + i * 62}L${520 + i * 6} ${-12 + i * 62}Z`, '#2b6f7e', 'stroke="none" opacity=".55"')).join(''));
    s += Fq(-40, 470, 1130, 842, c('liege'), 0, '#ffffff', 5) + C(suite(420, i => { const q = K.alea(i + 3); return K.ov(q() * 1050, 482 + q() * 800, 1.5 + q() * 4, 1 + q() * 2.4, q() > .5 ? '#c48c4e' : '#edc48c', RIEN); }).join('')) + C(K.r(-40, 474, 1130, 14, '#a8743a', 0, 'stroke="none" opacity=".5"'));
    s += Fq(-40, 1302, 1130, 22, '#7a4a26', 0, '#dddddd') + Fq(-40, 1322, 1130, 400, c('petrole2'), 0, '#ffffff', 0);
    // ── Le détective. ──
    s += K.g(846, 474, detective(K));
    s += Fq(-40, 458, 1130, 24, '#7a4a26', 0, '#dddddd');
    s += K.t(66, 110, 'Ça marche', 98, { F: T1, a: 'start', f: nb ? '#111' : c('moutarde') }) + K.t(66, 200, 'ou pas ?', 98, { F: T1, a: 'start', f: cl });
    s += pastille(K, 484, 208, K.n, 40, { fond: c('moutarde'), z: 50, w: 700, f: E }) + signes(K, 562, 210, 48, p => patte(K, p));
    s += K.consigne(66, 254, 626, 200, { z: 44, w: 600, lh: 1.1, v: 'center', f: cl });
    // ── Les fils et leurs flèches : partout les mêmes, même au bord du tableau. ──
    const L = chemin(), sur = (i, r) => L.findIndex(p => p[0] === i && p[1] === r), fl = (x, y, X2, Y2) => { const h = X2 > x; return K.p(`M${x} ${y}L${X2} ${Y2}`, 'none', K.o(11)) + K.p(`M${x} ${y}L${X2} ${Y2}`, 'none', K.o(5, '', c('rouge'))) + F(h ? `M${X2 - 12} ${Y2 - 16}L${X2 + 12} ${Y2}L${X2 - 12} ${Y2 + 16}Z` : `M${X2 - 16} ${Y2 - 12}L${X2} ${Y2 + 12}L${X2 + 16} ${Y2 - 12}Z`, c('rouge'), '#777777', 3.4); };
    s += F0.map((R, r) => R.map((f, i) => f[3] ? fl(X(i) + W0, Y(r) + 72, X(i) + W0 + 28, Y(r) + 72) + fl(X(i) + 176, Y(r) + H0, X(i) + 176, Y(r) + H0 + 28) : '').join('')).join('');
    // ── Les fiches. ──
    s += F0.map((R, r) => R.map((f, i) => { const x = X(i), y = Y(r), fin = !f[3], k = sur(i, r); return C(K.r(x + 6, y + 8, W0, H0, '#5a3413', 6, 'stroke="none" opacity=".35"')) + Fq(x, y, W0, H0, fin ? '#ffe9a8' : '#fffdf6', 6) + (fin ? '' : D(`M${x + 14} ${y + 75}H${x + W0 - 14}`, 3, '#e79a8e', '#999999'))
      + K.t(x + W0 / 2 + 3, y + 48, f[0], 36, { w: 600, ls: f[0].length > 16 ? -.5 : 0 }) + K.t(x + W0 / 2 + 3, y + 105, f[1], 36, { w: 600 }) + (k >= 0 ? K.corr(K.r(x - 5, y - 5, W0 + 10, H0 + 10, 'none', 9, K.o(8, '', K.ROUGE))) : '') + pastille(K, x + 10, y - 4, f[2], 31, { fond: c('moutarde'), z: 46, w: 700 }) + (k >= 0 ? K.corr(K.ro(x + 10, y - 4, 34, 'none', K.o(8, '', K.ROUGE))) : ''); }).join('')).join('');
    s += L.slice(0, -1).map(([i, r], k) => { const [a] = L[k + 1], h = a > i; return K.corr(K.p(h ? `M${X(i) + W0} ${Y(r) + 72}h48` : `M${X(i) + 176} ${Y(r) + H0}v48`, 'none', K.o(13, '', K.ROUGE))); }).join('');
    s += C(K.grain(.1, '#13262e'));
    // ── La règle de la maison, sur sa bande de papier ; les cases. ──
    s += K.g(525, 519, C(K.r(-452, -20, 912, 56, '#5a3413', 4, 'stroke="none" opacity=".35"')) + Fq(-459, -28, 918, 56, '#ffffff', 4) + K.t(0, 1, 'Proportionnelles : quand l’une double, l’autre double aussi.', 39, { w: 600 }) + [-444, 444].map(x => Fr(x, 0, 6, c('rouge'), '#777777', 3)).join(''));
    return s + K.cases(1366, { cote: 106, jeu: 32, z: 84, dessin: (x, y, k) => K.r(x, y, k, k, '#fff', 6, K.o(6, '', nb ? '#111' : c('moutarde'))) }) + suite(5, i => D(`M${n1(525 + (i - 2.5) * 138 + 53 + 5)} 1419h22`, 6, c('moutarde'), '#111')).join('') + K.pied({ z: 22, w: 500, f: cl }); },
  etapes: ['Deux grandeurs sont proportionnelles si, quand on multiplie l’une par 2, par 3…, l’autre est multipliée par 2, par 3… aussi.', 'Canards et pattes, oui (T, à droite). Âge et taille, non (E, en bas). Ton âge et celui de ton prof, non : c’est l’écart qui reste le même (M, en bas).', 'Côté et périmètre d’un carré, oui (O, à droite). Pages lues et pages qui restent, non (I, en bas). Affaire classée : N.', 'Il y a donc un TÉMOIN.'] };
/** L'empreinte palmée, signe de difficulté. */
function patte(K, p) { const nb = K.nb, f = p ? (nb ? '#555' : K.c('moutarde')) : nb ? '#fff' : K.c('petrole'); return K.p('M0 24L-20 -8Q-17 -20 -9 -12L0 -26L9 -12Q17 -20 20 -8Z', f, K.o(3.6, '', nb ? '#111' : K.c('moutarde'))); }
/** Le détective : un canard blanc, chapeau, gabardine, une loupe devant l'œil. */
function detective(K) { const nb = K.nb, E = K.encre, { F, Fr, D, T, C } = crayon(K, 4), G = '#e3c792', G2 = '#cfae73';
  let s = F('M-108 0C-112 -70 -92 -128 -46 -146H46C92 -128 112 -70 108 0Z', G, '#ffffff') + F('M-46 -146L-8 -84L-40 0H-66C-66 -50 -80 -90 -78 -128Z', G2, '#eeeeee') + F('M46 -146L8 -84L40 0H66C66 -50 80 -90 78 -128Z', G2, '#eeeeee') + F('M-26 -140L0 -88L26 -140Z', '#ffffff') + F('M-7 -118H7L12 -70L0 -52L-12 -70Z', '#d8412f', '#dddddd', 3.4) + Fr(-34, -40, 6, '#7a4a26', '#111', 3) + Fr(34, -40, 6, '#7a4a26', '#111', 3);
  // Le cou, la tête, les joues.
  s += F('M-32 -130C-38 -170 -30 -190 -30 -200H30C30 -190 38 -170 32 -130Q0 -112 -32 -130Z', '#ffffff') + F('M-72 -232C-72 -286 -38 -306 0 -306S72 -286 72 -232C72 -192 40 -172 0 -172S-72 -192 -72 -232Z', '#ffffff');
  s += F('M-54 -226C-90 -232 -118 -218 -126 -204C-110 -188 -64 -184 -34 -192C-20 -196 -14 -212 -24 -222C-32 -230 -44 -228 -54 -226Z', '#f29a2e', '#ffffff') + D('M-122 -204C-94 -210 -60 -208 -34 -204', 3.4) + Fr(-64, -218, 3, E, '#111', 0) ;
  s += K.ro(-34, -241, 13, E, RIEN) + K.ro(-38, -246, 4.4, '#fff', RIEN);
  // Le chapeau.
  s += F('M-66 -290C-62 -346 -44 -362 -18 -352Q0 -344 18 -352C44 -362 62 -346 66 -290Z', '#8a5a34', '#ffffff') + F('M-66 -296C-40 -286 40 -286 66 -296L68 -274C40 -264 -40 -264 -68 -274Z', '#3b2415', '#777777') + F('M-104 -266C-70 -290 70 -290 104 -266C70 -252 -70 -252 -104 -266Z', '#8a5a34', '#ffffff');
  // La loupe devant l'autre œil, l'aile qui la tient.
  s += K.g(34, -236, K.p('M22 24L58 66', 'none', K.o(20)) + K.p('M22 24L58 66', 'none', K.o(12, '', nb ? '#ddd' : '#7a4a26')) + K.ro(0, 0, 37, nb ? '#fff' : '#d6f0f2', K.o(4)) + K.ro(0, 0, 37, 'none', K.o(11)) + K.ro(0, 0, 37, 'none', K.o(4, '', nb ? '#fff' : '#f0b93a')) + K.ro(-2, 0, 19, E, RIEN) + K.ro(-8, -7, 6.5, '#fff', RIEN));
  s += F('M108 -8C124 -70 128 -120 112 -160C100 -184 74 -186 70 -166C72 -138 70 -110 62 -84Z', G, '#ffffff') + F('M68 -160C66 -184 84 -198 102 -190C118 -182 122 -166 116 -152C102 -142 80 -146 68 -160Z', '#ffffff') + D('M84 -190L80 -166M100 -190L96 -162', 3);
  return s; }

// L'AGRANDISSEUR — un atelier d'affiches. Le petit robot est dessiné sur un quadrillage ; sur la grande affiche, ce qui faisait 2 carreaux en fait 3. On choisit, sur la table, la bonne copie de chaque morceau.
// Le piège du chapitre : ajouter 1 partout (2 devient bien 3, mais 4 deviendrait 5 et 8 deviendrait 9). Chaque morceau a sa copie « + 1 » ; la jambe et le pied ont en plus une copie « + 2 » (4 devient bien 6, mais 2 deviendrait 4). Tous les carreaux ont la même taille.
// Unicité : verifier() agrandit les morceaux dessinés et exige une seule copie à ces dimensions ; aucun autre mot ne s'écrit avec les copies fausses (dictionnaire, 29 décembre).
import { crayon, donne, exige, n1, numero, pastille, RIEN, seul, signes, suite, titre } from '../outils-6-10.mjs';
const REGLE = ['2', '3'];
// Les morceaux numérotés : le nom, la largeur, la hauteur en carreaux ; puis leur place sur le petit robot (coin haut gauche).
const PARTS = [['tete', 4, 4, 4, 0], ['corps', 8, 4, 2, 4], ['bras', 2, 6, 0, 4], ['jambe', 2, 4, 3, 8], ['pied', 4, 2, 1, 12]];
// Les copies : le morceau, largeur, hauteur, lettre, place sur la table (en pixels).
const COPIES = [['corps', 9, 5, 'O', 60, 612], ['tete', 6, 6, 'M', 376, 588], ['corps', 12, 6, 'E', 602, 588],
  ['bras', 3, 9, 'T', 60, 838], ['jambe', 3, 5, 'I', 194, 838], ['jambe', 3, 6, 'A', 328, 838], ['tete', 5, 5, 'S', 458, 838], ['pied', 6, 4, 'C', 644, 838], ['bras', 3, 7, 'G', 875, 838], ['jambe', 4, 6, 'U', 194, 1032], ['pied', 6, 3, 'L', 366, 1078], ['pied', 5, 3, 'D', 602, 1078]];
const grand = (n) => +donne(REGLE, String(n)), copie = ([nom, w, h]) => seul(COPIES, q => q[0] === nom && q[1] === grand(w) && q[2] === grand(h), 'copie : ' + nom);
const CA = 30;
export default { nom: 'L’agrandisseur', reponse: 'METAL', dur: 2, maths: ['agrandir : multiplier les longueurs, ne pas ajouter'], mecanisme: 'les morceaux d’une affiche agrandie', monde: 'un atelier d’affiches rouge et crème, un robot à coller et une souris au pinceau', source: '6e, chapitre 10',
  police: 'rubik', polices: ['anton'], C: { encre: '#14203a', rouge: '#c83224', creme: '#fbf0d8', cyan: '#5fbfca', jaune: '#f7bd3a', bleu: '#2d4f86', bois: '#eadbb8', corr: '#0a8a4a' },
  NB: { rouge: '#ffffff', creme: '#ffffff', cyan: '#ffffff', jaune: '#ffffff', bleu: '#dddddd', bois: '#ffffff' },
  consigne: 'Agrandis le robot sans le déformer : 2 carreaux deviennent 3. Trouve la copie de chaque morceau numéroté et écris sa lettre.', pouce: '4 carreaux, c’est 2 fois 2 carreaux. Ils deviennent donc 2 fois 3 carreaux.',
  verifier: () => { exige(PARTS.every(([n, w, h]) => COPIES.some(q => q[0] === n && q[1] === w + 1 && q[2] === h + 1)), 'chaque morceau a sa copie « + 1 »'); exige(PARTS.every(([n, w, h]) => w + 1 !== grand(w) || h + 1 !== grand(h)), 'ajouter 1 ne suffit jamais'); return PARTS.map(p => copie(p)[3]).join(''); },
  marque: (K, i) => numero(K, 0, 0, i + 1, 28, K.c('encre'), { z: 40 }),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { A, F, Fr, Fv, Fq, T, D, C } = crayon(K, 4), T1 = 'anton', cl = nb ? '#111' : c('creme');
    // ── Le mur rouge et ses rayons ; la grande table. ──
    let s = K.fond(nb ? '#fff' : c('rouge')) + C(suite(14, i => { const a = -Math.PI * i / 13 - .1, b = a - .1; return K.p(`M780 300L${n1(780 + 1500 * Math.cos(a))} ${n1(300 + 1500 * Math.sin(a))}L${n1(780 + 1500 * Math.cos(b))} ${n1(300 + 1500 * Math.sin(b))}Z`, '#d6402f', RIEN); }).join(''));
    s += Fq(-40, 556, 1130, 730, c('bois'), 0, '#ffffff') + C(suite(9, i => D(`M-20 ${640 + i * 76}H1080`, 2.4, '#d8c497')).join('') + K.grain(.12, '#b79b62', { b: [-30, 558, 1110, 726] }));
    // ── L'affiche modèle, punaisée. ──
    const x0 = 604, y0 = 66;
    s += C(K.r(x0 - 14, y0 - 12, 396, 470, '#8d1f17', 0, 'stroke="none" opacity=".5"')) + Fq(x0 - 24, y0 - 24, 396, 470, c('creme'), 2) + [[-10, -10], [358, -10]].map(([a, b]) => Fr(x0 + a, y0 + b, 8, c('jaune'), '#555555', 3)).join('');
    s += morceau(K, 'bras', x0 + 10 * CA, y0 + 4 * CA, 2, 6) + morceau(K, 'jambe', x0 + 7 * CA, y0 + 8 * CA, 2, 4) + morceau(K, 'pied', x0 + 7 * CA, y0 + 12 * CA, 4, 2) + PARTS.map(([n, w, h, a, b]) => morceau(K, n, x0 + a * CA, y0 + b * CA, w, h)).join('');
    s += [[4, .5], [9, 4], [0, 4.3], [2.8, 10.2], [1, 13]].map(([a, b], i) => numero(K, x0 + a * CA, y0 + b * CA, i + 1, 24, E, { z: 36, e: 3 })).join('');
    // ── Le titre, la consigne, la règle en carreaux. ──
    s += K.t(66, 122, 'L’agrandisseur', 79, { F: T1, a: 'start', f: cl });
    s += K.consigne(66, 186, 490, 288, { z: 42, w: 600, lh: 1.14, f: cl });
    s += K.g(66, 484, carreaux(K, 2) + D('M78 21H134M118 5L135 21L118 37', 7, c('creme'), '#111') + K.g(158, 0, carreaux(K, 3))) + pastille(K, 396, 505, K.n, 36, { fond: c('jaune'), z: 42 }) + signes(K, 464, 507, 42, p => K.g(0, 0, K.r(-15, -4, 30, 26, p ? (nb ? '#555' : c('jaune')) : nb ? '#fff' : c('creme'), 3, K.o(3.4)) + K.p('M-15 -4L-10 -24M-5 -4L-3 -24M5 -4L3 -24M15 -4L10 -24', 'none', K.o(4))));
    // ── La table et les copies. ──
    s += COPIES.map(([n, w, h, l, x, y]) => { const ok = PARTS.findIndex(p => copie(p)[3] === l); return C(K.r(x + 6, y + 8, w * CA, h * CA, '#8a713c', 0, 'stroke="none" opacity=".35"')) + morceau(K, n, x, y, w, h) + (ok >= 0 ? K.corr(K.r(x - 5, y - 5, w * CA + 10, h * CA + 10, 'none', 3, K.o(9, '', K.ROUGE))) : '') + pastille(K, x + w * CA + 3, y + h * CA - 8, l, 29, { z: 44 }); }).join('');
    s += K.g(900, 1210, souris(K));
    // ── Le bas : la colle, les cases. ──
    s += Fq(-40, 1286, 1130, 20, '#b79b62', 0, '#dddddd');
    return s + K.cases(1382, { cote: 104, jeu: 48, z: 78, marque: 36, dessin: (x, y, k) => K.r(x, y, k, k, '#fff', 6, K.o(5)) }) + K.pied({ z: 21, w: 500, f: cl }); },
  etapes: ['2 carreaux deviennent 3. Or 4, c’est 2 fois 2 : il devient 6. De même, 6 devient 9 et 8 devient 12.', 'Tête : 4 carreaux par 4 deviennent 6 par 6 (M). Corps : 8 par 4, puis 12 par 6 (E). Bras : 2 par 6, puis 3 par 9 (T).', 'Jambe : 2 par 4, puis 3 par 6 (A). Pied : 4 par 2, puis 6 par 3 (L).', 'Ajouter 1 carreau partout déforme le robot, qui est en MÉTAL.'] };
/** n carreaux côte à côte, de 42. */
function carreaux(K, n) { return suite(n, i => K.r(i * 36, 3, 36, 36, '#ffffff', 0, K.o(4))).join(''); }
/** Un morceau du robot, étiré à w sur h carreaux, avec son quadrillage : on compte les carreaux. */
function morceau(K, nom, x, y, w, h) { const nb = K.nb, W = w * CA, H = h * CA, k = Math.min(W, H) / 60, R = '#e8604c', o = K.o(3.4), f = (a) => nb ? '#ffffff' : a, g = (a) => nb ? '#dddddd' : a;
  const fond = { tete: '#5fbfca', corps: '#f7bd3a', bras: '#f0927a', jambe: '#a9d8dc', pied: '#f0927a' }[nom], d = { tete: () => K.ro(W * .29, H * .4, W * .14, f('#fff'), o) + K.ro(W * .71, H * .4, W * .14, f('#fff'), o) + K.ro(W * .29, H * .4, W * .05, K.encre, RIEN) + K.ro(W * .71, H * .4, W * .05, K.encre, RIEN) + K.r(W * .2, H * .7, W * .6, H * .15, f('#fff'), 4, o) + K.p(suite(3, i => `M${n1(W * (.35 + i * .15))} ${n1(H * .7)}v${n1(H * .15)}`).join(''), 'none', o),
    corps: () => K.ro(W * .27, H * .5, H * .29, f('#fff'), o) + K.p(`M${n1(W * .27)} ${n1(H * .5)}l${n1(H * .13)} ${n1(-H * .15)}`, 'none', K.o(5)) + suite(3, i => K.ro(W * (.55 + i * .15), H * .32, H * .085, f(['#dc3b2c', '#fff', '#2d4f86'][i]), o)).join('') + K.r(W * .5, H * .56, W * .4, H * .22, f('#fff'), 4, o),
    bras: () => [.13, .29, .45].map(q => K.ro(W * .5, H * q, W * .13, f('#fff'), o)).join('') + K.p(`M${n1(W * .14)} ${n1(H * .93)}V${n1(H * .62)}H${n1(W * .86)}V${n1(H * .93)}H${n1(W * .62)}V${n1(H * .77)}H${n1(W * .38)}V${n1(H * .93)}Z`, f('#f7bd3a'), o),
    jambe: () => K.ro(W * .5, H * .32, W * .27, f('#fff'), o) + [.28, .72].map(q => K.ro(W * q, H * .8, W * .1, f('#2d4f86'), o)).join(''),
    pied: () => K.p(`M0 ${H}V${n1(H * .56)}H${W}V${H}Z`, g('#7f9ac4'), RIEN) + suite(3, i => K.ro(W * (.25 + i * .25), H * .28, H * .09, f('#fff'), o)).join('') }[nom]();
  const gr = suite(w - 1, i => `M${(i + 1) * CA} 0V${H}`).join('') + suite(h - 1, i => `M0 ${(i + 1) * CA}H${W}`).join('');
  return K.g(x, y, K.r(0, 0, W, H, f(fond), 0, RIEN) + d + K.p(gr, 'none', K.o(1.8, `opacity="${nb ? .55 : .5}"`, K.encre)) + K.r(0, 0, W, H, 'none', 0, K.o(5))); }
/** La souris colleuse d'affiches, sa salopette, son grand pinceau, son seau. */
function souris(K) { const nb = K.nb, E = K.encre, { F, Fr, Fv, Fq, D, C } = crayon(K, 4), G = '#b9bfd0', R = '#f2a0a0';
  let s = D('M34 40C76 60 88 20 74 -6', 7, '#e58f8f', '#111');
  s += F('M-34 70C-44 20 -30 -20 0 -20S44 20 34 70Z', G) + F('M-32 70C-36 40 -30 22 -22 16H22C30 22 36 40 32 70Z', '#2d4f86', '#eeeeee') + D('M-20 16L-24 -8M20 16L24 -8', 6, '#2d4f86', '#111') + F('M-38 72C-40 60 -24 56 -14 62L-8 72ZM38 72C40 60 24 56 14 62L8 72Z', R);
  s += Fr(-40, -92, 27, G) + Fr(40, -92, 27, G) + K.ro(-40, -92, 15, nb ? '#fff' : R, RIEN) + K.ro(40, -92, 15, nb ? '#fff' : R, RIEN) + F('M-44 -56C-44 -88 -22 -98 0 -98S44 -88 44 -56C44 -30 20 -14 0 -14S-44 -30 -44 -56Z', G) + K.ro(-17, -62, 11, '#fff', K.o(3)) + K.ro(17, -62, 11, '#fff', K.o(3)) + K.ro(-20, -62, 5.4, E, RIEN) + K.ro(14, -62, 5.4, E, RIEN) + F('M-9 -44Q0 -50 9 -44Q6 -34 0 -34Q-6 -34 -9 -44Z', '#dc3b2c', '#111111', 3) + D('M0 -34V-28M-12 -28Q0 -18 12 -28M-22 -42L-52 -48M-22 -36L-52 -34M22 -42L52 -48M22 -36L52 -34', 3);
  s += K.g(-66, 6, K.r(-5, -10, 10, 78, nb ? '#fff' : '#c98a4c', 4, K.o(3.4)) + F('M-24 -10H24L20 -34H-20Z', '#5a6688', '#dddddd') + F('M-20 -34L-24 -66Q-12 -58 -8 -68Q0 -58 6 -68Q12 -58 24 -66L20 -34Z', '#f7ecd0'), 1, -8) + F('M-26 6C-40 8 -56 14 -66 24L-58 38C-46 34 -34 32 -24 28Z', G);
  return s; }

// LE MUR DU SON — cinq modules d'un synthétiseur géant ; sur l'écran de chacun, un accord, c'est-à-dire une somme de deux fractions de dénominateurs différents. Le résultat est une touche du clavier, et la touche porte la lettre.
// Les pièges ont tous leur touche : ajouter les hauts et les bas (1/4 + 1/6 = 2/10, donc 1/5 ; 2/3 + 1/5 = 3/8 ; 3/4 + 5/6 = 8/10, donc 4/5), perdre le signe moins (1/2 + 2/3 = 7/6 ; 3/4 + 1/3 = 13/12 ; 5/12 au lieu de −5/12).
// Unicité : verifier() calcule la somme DESSINÉE et exige une touche, une seule, de cette valeur. Les erreurs combinées ne font aucun mot (dictionnaire). Les touches vont du plus petit au plus grand nombre, comme du grave à l'aigu : l'ordre ne dit rien du mot.
import { FR, FRS, RIEN, casesA, cherche, colonne, crayon, exige, ligne, plus, suite, vaut } from '../outils-7-03.mjs';
const ACCORDS = [[[1, 4], '+', [1, 6]], [[2, 3], '+', [1, 5]], [[3, 4], '+', [5, 6]], ['−', [1, 2], '+', [2, 3]], ['−', [3, 4], '+', [1, 3]]];
const TOUCHES = [[[['−5', 12]], 'E'], [[[1, 6]], 'H'], [[[1, 5]], 'L'], [[[3, 8]], 'T'], [[[5, 12]], 'R'], [[[4, 5]], 'B'], [[[13, 15]], 'U'], [[[13, 12]], 'N'], [[[7, 6]], 'M'], [[[19, 12]], 'C']];
export default { nom: 'Le mur du son', reponse: 'RUCHE', dur: 2, maths: ['additionner deux fractions de dénominateurs différents, avec des nombres négatifs'], mecanisme: 'des accords à jouer sur un clavier', monde: 'un mur de synthétiseurs dans un studio, la nuit, et un axolotl au casque', source: '4e, chapitre 3',
  police: 'dm-sans', polices: ['orbitron'], C: { encre: '#120e2a', nuit: '#1c1640', panneau: '#33296b', panneau2: '#26406e', menthe: '#64f0c4', corail: '#ff7a6b', ambre: '#ffc957', creme: '#fff6e4', axo: '#ffa9bd', corr: '#d6004b' },
  NB: { nuit: '#ffffff', panneau: '#ffffff', panneau2: '#ffffff', menthe: '#ffffff', corail: '#ffffff', ambre: '#ffffff', creme: '#ffffff', axo: '#ffffff' },
  consigne: 'Calcule chaque accord : c’est une somme. Trouve la touche de même valeur et écris sa lettre.',
  pouce: 'Avant d’ajouter, mets les deux fractions au même dénominateur.',
  verifier: () => { TOUCHES.forEach(([t], i) => { if (i) exige(vaut(t)[0] * vaut(TOUCHES[i - 1][0])[1] > vaut(TOUCHES[i - 1][0])[0] * vaut(t)[1], 'les touches ne montent pas'); }); return ACCORDS.map(a => cherche(TOUCHES, vaut(a))).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, T = 'orbitron', { F, Fr, Fq, C, D } = crayon(K, 4.5), CL = nb ? '#111' : c('creme'), M = nb ? '#111' : c('menthe');
    let s = K.fond(nb ? '#fff' : K.degrade('nuit', [[0, '#120e2a'], [.35, '#3a1f63'], [1, '#1c1640']]));
    // Les ondes qui sortent du mur : un oscilloscope, rien à compter.
    s += C(suite(5, i => K.p('M-30 ' + (330 + i * 18) + suite(23, k => `q25 ${(k % 2 ? 1 : -1) * (70 - i * 13)} 50 0`).join(''), 'none', K.o(4, `opacity="${.5 - i * .08}"`, i % 2 ? '#ff7a6b' : '#64f0c4'))).join(''));
    const lueur = nb ? '' : K.fx.lueur(7, '#1fae8a');
    s += K.avec(lueur, K.t(64, 100, 'Le mur', 92, { F: T, w: 900, a: 'start', f: M }) + K.t(64, 197, 'du son', 92, { F: T, w: 900, a: 'start', f: M }));
    s += K.r(52, 254, 566, 208, nb ? '#fff' : '#1c1640', 12, nb ? RIEN : 'stroke="none" opacity=".86"') + K.consigne(66, 256, 550, 204, { z: 42, w: 700, lh: 1.17, v: 'center', f: CL });
    // ── L'axolotl, accoudé au mur, son casque sur les branchies. ──
    s += K.g(806, 478, axolotl(K));
    s += K.t(566, 92, K.n, 58, { F: T, w: 900, f: CL }) + suite(3, i => Fq(532, 228 - i * 32 - 32, 68, 21, i < K.dur ? c('corail') : (nb ? '#fff' : '#33296b'), 5, i < K.dur ? '#777777' : '#ffffff', 3.4)).join('');
    // ── Le mur : cinq modules. ──
    ACCORDS.forEach((a, i) => { const x = 62 + i * 186, y = 478, X = x + 91; s += Fq(x, y, 182, 366, i % 2 ? c('panneau2') : c('panneau'), 10) + [[14, 14], [168, 14], [14, 352], [168, 352]].map(([u, v]) => K.ro(x + u, y + v, 4.5, nb ? '#fff' : '#120e2a', K.o(2))).join('');
      s += Fr(x + 48, y + 38, 26, c('ambre')) + K.t(x + 48, y + 40, i + 1, 40, { w: 700 }) + Fq(x + 90, y + 24, 60, 28, nb ? '#fff' : '#120e2a', 6, '#ffffff', 3) + suite(3, k => K.ro(x + 104 + k * 16, y + 38, 5, nb ? '#ddd' : ['#64f0c4', '#ffc957', '#ff7a6b'][k], RIEN)).join('');
      s += Fq(x + 10, y + 74, 162, 122, c('creme'), 10) + ligne(K, X, y + 135, a, 42, { w: 700, e: .27 }).svg;
      s += K.t(x + 27, y + 254, '=', 46, { w: 700, f: CL }) + Fq(x + 48, y + 208, 122, 96, '#ffffff', 8) + K.corr(ligne(K, x + 109, y + 256, vaut(a)[0] < 0 ? ['−', [-vaut(a)[0], vaut(a)[1]]] : [vaut(a)], 38, { w: 700, f: K.ROUGE }).svg);
      s += suite(3, k => K.g(x + 42 + k * 49, y + 334, K.ro(0, 0, 15, nb ? '#fff' : c('corail'), K.o(3.4)) + K.p('M0 0V-13', 'none', K.o(4)), 1, (i * 67 + k * 95) % 240 - 120)).join(''); });
    s += K.g(806, 478, mains(K));
    // ── Le clavier : dix touches, du plus petit au plus grand. ──
    s += Fq(44, 866, 962, 434, nb ? '#fff' : '#0c0920', 14, '#ffffff');
    TOUCHES.forEach(([[f], l], i) => { const x = 60 + i * 93; s += Fq(x, 880, 93, 404, c('creme'), 8) + colonne(K, x + 46, 1068, ...f, 42, { w: 700 }) + Fr(x + 46, 1218, 34, '#ffffff', '#ffffff', 3.6) + K.t(x + 46, 1221, l, 48, { w: 700 });
      const n = ACCORDS.findIndex(a => cherche(TOUCHES, vaut(a)) === l); if (n >= 0) s += K.corr(K.r(x + 7, 1012, 78, 262, 'none', 12, K.o(6, '', K.ROUGE)) + K.ro(x + 46, 1150, 21, '#ffffff', K.o(4, '', K.ROUGE)) + K.t(x + 46, 1152, n + 1, 36, { w: 700, f: K.ROUGE })); });
    s += [1, 2, 4, 5, 6, 8, 9].map(i => Fq(60 + i * 93 - 26, 880, 52, 116, nb ? '#fff' : '#231c4c', 6, '#cccccc')).join('');
    // ── Les cases, un numéro devant chacune. ──
    s += suite(5, i => Fr(92 + i * 187, 1398, 26, c('ambre')) + K.t(92 + i * 187, 1400, i + 1, 40, { w: 700 })).join('') + casesA(K, suite(5, i => [127 + i * 187, 1344]), { cote: 108, rx: 10, z: 84, e: 5 });
    return s + K.pied({ z: 19.5, w: 500, f: CL }); },
  etapes: [`1 : ${FR(3, 12)} + ${FR(2, 12)} = ${FR(5, 12)} (R). 2 : ${FR(10, 15)} + ${FR(3, 15)} = ${FR(13, 15)} (U). 3 : ${FR(9, 12)} + ${FR(10, 12)} = ${FR(19, 12)} (C).`, `4 : ${FRS(-3, 6)} + ${FR(4, 6)} = ${FR(1, 6)} (H). 5 : ${FRS(-9, 12)} + ${FR(4, 12)} = ${FRS(-5, 12)} (E).`, `Ajouter les hauts entre eux et les bas entre eux sonne faux : pour l’accord 1, on aurait ${FR(2, 10)}, moins que ${FR(1, 4)} tout seul ! Le mot est RUCHE.`] };
/** Un axolotl au casque, coudes sur le mur ; le bord du mur en y = 0, haut de 330. */
function axolotl(K) { const nb = K.nb, { F, Fr, Fv, Fq, D, T } = crayon(K, 4.5), P = K.c('axo'), R = '#ff6f8f'; let s = '';
  // Les branchies en panache, trois de chaque côté.
  s += [-1, 1].map(g => K.g(0, 0, [[-196, -40], [-160, -8], [-124, 20]].map(([y, a]) => K.g(98, y, F('M-6 -13C30 -34 62 -30 84 -8C60 -10 58 2 70 8C44 6 26 12 -6 13Z', R, '#dddddd') + D('M0 0Q30 -14 62 -14', 3, '#c43a5e', '#888888'), 1, a)).join(''), 1, 0, g)).join('');
  // Le corps, la tête large.
  s += F('M-78 -70C-70 -20 -74 6 -80 30H80C74 6 70 -20 78 -70Z', P) + F('M0 -262C82 -262 126 -216 126 -160C126 -100 74 -68 0 -68S-126 -100 -126 -160C-126 -216 -82 -262 0 -262Z', P);
  s += D('M-58 -124Q0 -84 58 -124', 5) + D('M-66 -130q4 8 12 8M66 -130q-4 8 -12 8', 4) + [-1, 1].map(g => K.ro(g * 62, -166, 13, K.encre, RIEN) + K.ro(g * 62 + 4, -171, 4.6, '#ffffff', RIEN) + (nb ? '' : K.ov(g * 84, -134, 15, 9, '#ff6f8f', 'stroke="none" opacity=".6"'))).join('');
  // Le casque : l'arceau, les deux coques.
  s += D('M-118 -196C-116 -300 116 -300 118 -196', 24, K.encre) + D('M-118 -196C-116 -300 116 -300 118 -196', 14, '#64f0c4', '#ffffff') + [-1, 1].map(g => Fq(g * 122 - 21, -206, 42, 82, '#ffc957', 18, '#eeeeee')).join('');
  return s; }
/** Ses deux petites mains, à plat sur le bord du mur : dessinées après lui. */
function mains(K) { const { F } = crayon(K, 4.5), P = K.c('axo'); return [-1, 1].map(g => F(`M${g * 62} -34C${g * 92} -34 ${g * 118} -20 ${g * 124} -4Q${g * 128} 12 ${g * 112} 12Q${g * 106} 20 ${g * 98} 12Q${g * 90} 20 ${g * 82} 11Q${g * 72} 14 ${g * 66} 4Z`, P)).join(''); }

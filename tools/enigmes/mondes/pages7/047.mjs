// LES SIGNES FONT LA ROUE — dix cabines, six nombres positifs : on les range du plus petit au plus grand. (−2)⁴ = 16, mais −2⁴ = −16 : l'exposant ne porte que sur ce qui le touche.
// Les pièges : prendre −2⁴, −6² pour des positifs (ils feraient alors double emploi avec (−2)⁴ et (−6)² : l'erreur se voit), multiplier par l'exposant ((−3)⁴ = −12), oublier que −(−2)³ est positif. Les couleurs des cabines alternent : trois positifs et deux négatifs dans chacune.
// Unicité : verifier() calcule les dix cabines en entiers exacts ; six positifs, tous différents. Les 210 choix de six cabines, rangés avec ou sans l'erreur « fois l'exposant », ont été passés au dictionnaire : aucun autre mot.
import { RIEN, crayon, doux, ecrit, ecritH, exige, part, suite, titre, tour, vaut } from '../outils-7-05.mjs';
const CABINES = [['(−6)^2', 'H'], ['−2^4', 'A'], ['(−2)^3', 'T'], ['(−10)^2', 'N'], ['(−1)^10', 'L'], ['(−3)^4', 'E'], ['−6^2', 'B'], ['(−1)^7', 'D'], ['−(−2)^3', 'I'], ['(−2)^4', 'C']];
const ordre = () => { const P = CABINES.filter(([v]) => vaut(v) > 0n).sort((a, b) => Number(vaut(a[0]) - vaut(b[0]))); exige(P.length === 6 && new Set(P.map(([v]) => vaut(v))).size === 6, 'six positifs différents'); return P; };
export default { nom: 'Les signes font la roue', reponse: 'LICHEN', dur: 2, maths: ['signe et valeur d’une puissance d’un nombre négatif, rôle de la parenthèse'], mecanisme: 'garder les positifs, puis les ranger', monde: 'une affiche de fête foraine en deux encres, une grande roue et un ours à la barbe à papa', source: '4e, chapitre 5',
  police: 'poppins', polices: ['shrikhand'], C: { encre: '#17284f', papier: '#fff3dc', rayon: '#ffe3b3', rouge: '#f0503f', bleu: '#3f7bc8', bleu2: '#a9cdf0', rose: '#ffc3b5', blanc: '#ffffff', corr: '#0d8a4f' },
  NB: { papier: '#ffffff', rayon: '#ffffff', rouge: '#d9d9d9', bleu: '#eeeeee', bleu2: '#ffffff', rose: '#ffffff', blanc: '#ffffff' },
  consigne: 'Garde les cabines dont le nombre est positif. Range ces nombres du plus petit au plus grand et écris leurs lettres.',
  pouce: 'Que touche l’exposant : la parenthèse entière, ou le nombre seul ?',
  verifier: () => ordre().map(c => c[1]).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, cr = crayon(K, 4), { F, Fr, Fq, D, C } = cr, O = [525, 812], R = 338;
    let s = K.fond(c('papier')) + C(suite(16, i => K.p(part(...O, 1300, i * 22.5, i * 22.5 + 11.25), c('rayon'), RIEN)).join(''));
    s += titre(K, 70, 100, 'Les signes font la roue', 75, { F: 'shrikhand', a: 'start', f: c('rouge'), bord: c('papier'), be: 12, ombre: E, dx: 4, dy: 5 });
    s += K.consigne(66, 158, 918, 156, { z: 42, w: 500, lh: 1.2 });
    // ── Le sol, les deux tentes, le pied de la roue. ──
    s += K.p('M-40 1226H1090V1640H-40Z', nb ? '#ffffff' : c('bleu'), K.o(4)) + F(`M${O[0] - 30} ${O[1]}L${O[0] - 178} 1236h52L${O[0]} ${O[1] + 60}L${O[0] + 126} 1236h52L${O[0] + 30} ${O[1]}Z`, c('bleu'), '#eeeeee', 5);
    // La roue : deux cercles, dix rayons, des ampoules.
    const P = tour(...O, R, CABINES.length); s += K.p(P.map(([x, y]) => `M${O.join(' ')}L${K.n1(x)} ${K.n1(y)}`).join(''), 'none', K.o(13)) + K.p(P.map(([x, y]) => `M${O.join(' ')}L${K.n1(x)} ${K.n1(y)}`).join(''), 'none', K.o(6, '', nb ? '#fff' : c('rose')));
    s += [R - 26, 178].map(r => K.ro(...O, r, 'none', K.o(20)) + K.ro(...O, r, 'none', K.o(12, '', nb ? '#ffffff' : c('rouge')))).join('') + tour(...O, R - 26, 40, -85.5).map(q => K.ro(...q, 3.6, '#ffffff', RIEN)).join('');
    s += Fr(...O, 82, c('rouge'), '#ffffff', 6) + Fr(...O, 62, c('blanc'), '#ffffff') + K.t(O[0], O[1] + 5, K.n, 68, { w: 800 });
    // ── Les cabines : un auvent, une nacelle, une lettre qui pend dessous. ──
    s += CABINES.map(([v, l], i) => { const [x, y] = P[i], f = c(i % 2 ? 'rouge' : 'bleu2'), k = ordre().findIndex(q => q[1] === l), w = 88;
      return F(`M${x - w} ${y - 40}Q${x} ${y - 112} ${x + w} ${y - 40}Z`, f, i % 2 ? '#d9d9d9' : '#ffffff') + D(`M${x} ${y - 76}V${y - 40}M${x - 40} ${y - 66}L${x - 46} ${y - 40}M${x + 40} ${y - 66}L${x + 46} ${y - 40}`, 3) + Fr(x, y - 76, 9, '#ffffff') + F(doux([[x - w + 6, y - 40], [x + w - 6, y - 40], [x + w - 14, y + 34], [x - w + 14, y + 34]], 12), '#ffffff') + ecrit(K, x, y - 4, v, v.length > 6 ? 43 : 48, { w: 700 }) + Fr(x, y + 65, 33, f, '#ffffff') + K.ro(x, y + 65, 27, '#ffffff', nb ? RIEN : K.o(2.4)) + K.t(x, y + 67, l, 39, { w: 700 }) + (k >= 0 ? K.corr(K.ro(x, y + 65, 36, 'none', K.o(8, '', K.ROUGE)) + K.ro(x + 78, y - 58, 24, '#ffffff', K.o(5, '', K.ROUGE)) + K.t(x + 78, y - 56, k + 1, 36, { w: 800, f: K.ROUGE })) : ''); }).join('');
    // L'ours et sa barbe à papa ; la guérite.
    s += K.g(148, 1236, ours(K, cr), .92) + K.g(904, 1236, guerite(K, cr));
    // ── Les cases, du plus petit au plus grand. ──
    s += K.cases(1322, { cote: 112, jeu: 34, rx: 14, z: 86, dessin: (x, y, k, i) => K.r(x, y, k, k, '#ffffff', 14, K.o(4.5)) + (i < 5 ? K.p(`M${x + k + 25} ${y + 44}L${x + k + 10} ${y + 56}L${x + k + 25} ${y + 68}`, 'none', K.o(6, '', nb ? '#111' : c('blanc'))) : '') });
    return s + K.pied({ w: 500, z: 19, f: nb ? '#111' : c('blanc') }); },
  etapes: [ecritH('Négatifs : −2^4 = −16 et −6^2 = −36 (l’exposant ne touche pas le signe), (−2)^3 = −8 et (−1)^7 = −1 (nombre impair de facteurs négatifs).'), ecritH('Positifs, du plus petit au plus grand : (−1)^10 = 1 (L) ; −(−2)^3 = 8 (I) ; (−2)^4 = 16 (C) ; (−6)^2 = 36 (H) ; (−3)^4 = 81 (E) ; (−10)^2 = 100 (N). Le mot est LICHEN.')] };
/** Un ours debout, une barbe à papa plus grosse que lui ; ses pieds en (0, 0), haut de 200. */
function ours(K, { F, Fr, Fv, D, C, T }) { const b = '#b56a3c', b2 = '#f3cfa2'; let s = F('M-46 0C-62 -60 -46 -104 0 -104S62 -60 46 0Z', b, '#dddddd') + F('M-26 0C-34 -44 -22 -74 0 -74S34 -44 26 0Z', b2);
  s += Fr(-36, -168, 17, b, '#dddddd') + Fr(36, -168, 17, b, '#dddddd') + Fv(0, -132, 50, 44, b, '#dddddd') + Fv(0, -118, 24, 18, b2) + Fv(0, -127, 9, 6.5, K.encre, '#111111') + D('M0 -120v6M-9 -111q9 7 18 0', 3.4) + [-1, 1].map(g => K.ro(g * 19, -144, 5, K.encre, RIEN)).join('');
  s += T('M66 -50L63 -118', 6, '#e9c48a', '#ffffff', 3) + F('M36 -130C20 -146 34 -168 50 -166C54 -188 90 -190 94 -168C112 -166 116 -140 100 -130C96 -112 44 -110 36 -130Z', '#ffc3d6') + C(D('M54 -146q12 -14 26 -6M66 -132q14 -2 20 -12', 4, '#f08db0'));
  return s + T('M38 -84Q58 -76 64 -62', 20, b, '#dddddd') + T('M-40 -84Q-60 -62 -52 -40', 20, b, '#dddddd') + Fv(-22, -2, 20, 9, b, '#dddddd') + Fv(22, -2, 20, 9, b, '#dddddd'); }
/** La guérite des billets, trois tickets pour la difficulté ; son pied en (0, 0), large de 160. */
function guerite(K, { F, Fq, D, C }) { const c = K.c; let s = Fq(-70, -110, 140, 110, '#ffffff', 4) + F(`M-84 -110L-62 -160H62L84 -110${suite(4, () => 'q-21 24 -42 0').join('')}Z`, c('rouge'), '#d9d9d9') + D('M-42 -108L-30 -160M42 -108L30 -160M0 -108V-160', 3.4);
  return s + [0, 1, 2].map(i => K.g(-42 + i * 42, -48, F('M-15 -26H15V-10A7 7 0 0 0 15 4V26H-15V4A7 7 0 0 0 -15 -10Z', i < K.dur ? (K.nb ? '#444444' : c('bleu')) : '#ffffff', i < K.dur ? '#444444' : '#ffffff', 3.4))).join(''); }

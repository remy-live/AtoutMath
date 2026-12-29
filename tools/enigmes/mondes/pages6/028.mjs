// L'ESCALIER ROULANT — neuf marches, chacune porte un nombre plus grand que la marche d'avant ; cinq sont libres, sept clients attendent avec leur carton à chapeau. Cinq montent, deux restent en bas.
// Les pièges : 3,38 et 3,4 côte à côte (38 « bat » 4) ; 3,50 qui vaut 3,5 et ne peut donc monter nulle part ; 3,19 juste sous la première marche ; 4,06 après 4.
// Unicité : verifier() essaie les 2 520 façons d'asseoir cinq clients sur cinq marches et n'en garde qu'une.
import { RIEN, arrangements, crayon, etoile, mil, n1, part, seul, suite, vers } from '../outils-6-03.mjs';
const MARCHES = ['3,2', null, '3,3', null, null, '3,5', null, '4', null];
const CLIENTS = [['3,4', 'Y', 'lapin'], ['3,50', 'I', 'cochon'], ['3,9', 'O', 'chat'], ['3,27', 'R', 'ours'], ['4,06', 'N', 'renard'], ['3,19', 'U', 'souris'], ['3,38', 'A', 'chien']];
const poser = (L) => { let k = 0; return MARCHES.map(m => m ?? L[k++][0]); }, monte = (S) => S.every((v, i) => !i || mil(v) > mil(S[i - 1]));
const solution = () => seul(arrangements(CLIENTS, 5), L => monte(poser(L)), 'l’escalier');
export default { nom: 'L’escalier roulant', reponse: 'RAYON', dur: 2, maths: ['intercaler et ranger des nombres décimaux'], mecanisme: 'des clients sur les marches libres', monde: 'un grand magasin des années 1920, une girafe en chapeau cloche sur l’escalier roulant', source: '6e, chapitre 3',
  police: 'josefin-sans', polices: ['fascinate-inline'], C: { encre: '#1f1a24', creme: '#f8eed8', or: '#d9a441', or2: '#f0c877', bordeaux: '#8c2740', jade: '#2f8a7a', rose: '#f2b9a4', corr: '#c8102e' },
  NB: { creme: '#ffffff', or: '#ffffff', or2: '#ffffff', bordeaux: '#ffffff', jade: '#ffffff', rose: '#ffffff' },
  consigne: 'Le nombre augmente à chaque marche. Place cinq clients sur sept. Écris leurs lettres, de la marche la plus basse à la plus haute.',
  pouce: 'Entre 3,3 et 3,5, il y a deux marches. Qui est le plus petit, 3,38 ou 3,40 ?',
  verifier: () => solution().map(c => c[1]).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { F, Fr, Fv, Fq, A, Ar, T, D, O, C } = crayon(K, 4), G = 'fascinate-inline', OR = c('or'), B = solution();
    const X = (i) => 66 + i * 102, Y = (i) => 776 - i * 62;
    // ── La verrière : un éventail de laiton derrière l'escalier. ──
    let s = K.fond(nb ? '#fff' : c('creme'));
    s += C([760, 620, 480, 340].map((r, i) => K.ro(66, 860, r, ['#f3dfb8', '#f8eed8', '#f3dfb8', '#f8eed8'][i], RIEN)).join('')) + D(suite(13, i => { const [a, b] = vers([66, 860], -92 + i * 8, 340), [x, y] = vers([66, 860], -92 + i * 8, 1400); return `M${n1(a)} ${n1(b)}L${n1(x)} ${n1(y)}`; }).join(''), 2.6, '#e2c487', '#d5d5d5');
    // Le lustre et le numéro.
    s += D('M898 -20V44', 6, '#d9a441') + F('M826 60H970L938 96H858Z', OR) + Fr(898, 128, 58, nb ? '#fff' : '#fff7e4') + K.ro(898, 128, 47, 'none', K.o(3, '', nb ? '#999' : '#d9a441')) + K.t(898, 133, K.n, 58, { w: 700 }) + K.points(858, 212, { pas: 40, signe: (x, y, p) => K.p(`M${x} ${y - 17}L${x + 12} ${y}L${x} ${y + 17}L${x - 12} ${y}Z`, p ? nb ? '#111' : c('bordeaux') : '#fff', K.o(3)) });
    // ── Le titre. ──
    s += K.t(66, 116, 'L’escalier', 106, { F: G, a: 'start', f: nb ? '#111' : c('bordeaux') }) + K.t(66, 226, 'roulant', 106, { F: G, a: 'start', f: nb ? '#111' : c('bordeaux') });
    // ── Sous l'escalier : le grand panneau bordeaux, ses rayons dorés. ──
    const bas = `M66 ${Y(0) + 60}L984 ${Y(8) - 2 + 60}H1100V1052H-40V${Y(0) + 60}Z`;
    s += K.p(bas, nb ? '#fff' : c('bordeaux'), K.o(4)) + C(K.dans('bas', `<path d="${bas}"/>`, suite(11, i => { const p = (t) => vers([1010, 1060], 180 + t, 1200).map(n1).join(' '); return K.p(`M1010 1060L${p(i * 8.6)}L${p(i * 8.6 + 4.3)}Z`, '#a13450', RIEN); }).join('')));
    // La girafe, debout sur la troisième marche, passe dans la verrière.
    s += K.g(X(2) + 50, Y(2) + 6, girafe(K, 0, 0), .79);
    // Sur les marches déjà prises, trois chapeaux qu'AUCUN client ne porte : le premier dessin reprenait ceux de trois clients, et l'on cherchait à les apparier.
    s += K.g(X(0) + 50, Y(0) + 2, chapeau(K, 'beret')) + K.g(X(5) + 50, Y(5) + 2, chapeau(K, 'toque')) + K.g(X(7) + 40, Y(7) + 2, chapeau(K, 'casquette'));
    s += F(`M66 ${Y(0) + 60}L984 ${Y(8) - 2 + 60}V${n1(Y(0) + 180 - 918 * 62 / 102)}L66 ${Y(0) + 180}Z`, '#2a6f63', '#eeeeee');
    // ── Les neuf marches, puis la main courante et le limon doré. ──
    s += MARCHES.map((m, i) => { const x = X(i), y = Y(i), k = MARCHES.slice(0, i).filter(v => !v).length; return Fq(x, y, 102, 118, nb ? '#fff' : i % 2 ? '#3a8f80' : '#2f7f71', 0) + Fq(x, y, 102, 12, OR, 0, '#ddd', 3.4) + (m ? K.r(x + 6, y + 20, 90, 62, nb ? '#fff' : '#fff7e4', 6, K.o(3.4)) + K.t(x + 51, y + 54, m, 47, { w: 700 }) : K.r(x + 5, y + 17, 92, 92, '#ffffff', 6, K.o(4, 'stroke-dasharray="11 8"')) + K.corr(K.t(x + 51, y + 49, B[k][0], 40, { w: 700, f: K.ROUGE }) + K.t(x + 51, y + 90, B[k][1], 42, { w: 700, f: K.ROUGE }))); }).join('');
    const limon = `M50 ${Y(0) + 182}L1000 ${n1(Y(0) + 182 - 950 * 62 / 102)}V${n1(Y(0) + 216 - 950 * 62 / 102)}L50 ${Y(0) + 216}Z`;
    s += F(limon, OR) + D(suite(17, i => { const x = 86 + i * 54, y = Y(0) + 199 - (x - 50) * 62 / 102; return `M${x - 9} ${n1(y + 6)}L${x} ${n1(y - 12)}L${x + 9} ${n1(y - 6)}`; }).join(''), 3.4, '#9a6d1f', '#999');
    // ── La consigne, dans la vitrine du rez-de-chaussée. ──
    s += Fq(456, 754, 528, 286, nb ? '#fff' : '#fff7e4', 0) + K.r(466, 764, 508, 266, 'none', 0, K.o(3, '', nb ? '#999' : '#d9a441')) + [[466, 764], [974, 764], [466, 1030], [974, 1030]].map(([x, y]) => K.p(`M${x} ${y - 13}L${x + 13} ${y}L${x} ${y + 13}L${x - 13} ${y}Z`, OR, K.o(3))).join('');
    s += K.consigne(482, 766, 488, 262, { z: 42, w: 600, lh: 1.03, v: 'center', css: 'text-wrap:wrap;' });
    // ── Le hall : un sol en damier, sept clients et leur carton à chapeau. ──
    s += Fq(-40, 1052, 1130, 260, nb ? '#fff' : '#f2b9a4', 0) + K.p('M-40 1078H1090', 'none', K.o(3, '', nb ? '#bbb' : '#fff0dc'));
    s += Fq(-40, 1306, 1130, 400, nb ? '#fff' : '#1f1a24', 0) + C(suite(24, i => K.p(`M${-40 + i * 48} 1306h24l-10 22h-24Z`, '#d9a441', RIEN)).join(''));
    s += CLIENTS.map(([n, l, a], i) => { const x = 131.5 + i * 131, pris = B.some(b => b[1] === l); return K.g(x, 1176, client(K, a, i)) + F(`M${x - 57} 1196H${x + 57}V1310H${x - 57}Z`, nb ? '#fff' : '#fff7e4') + Fq(x - 62, 1186, 124, 20, [c('bordeaux'), c('jade'), c('or')][i % 3], 5, '#ddd') + K.t(x, 1233, n, 44, { w: 700 }) + K.ro(x, 1279, 25, nb ? '#fff' : '#ffffff', K.o(3.4)) + K.t(x, 1283, l, 41, { w: 700 }) + (pris ? '' : K.corr(K.p(`M${x - 42} 1262L${x + 42} 1300`, 'none', K.o(9, '', nb ? '#555' : K.ROUGE)))); }).join('');
    s += K.cases(1357, { cote: 106, jeu: 44, x: 518, z: 82, dessin: (x, y, k, i) => K.p(`M${x - 10} ${y - 10}H${x + k + 10}V${y + k + 10}H${x - 10}Z`, OR, K.o(4)) + K.r(x, y, k, k, '#fff', 0, K.o(4)) });
    s += [[104, 'bas'], [941, 'haut']].map(([x, m]) => K.t(x, 1414, m, 37, { w: 700, f: nb ? '#111' : '#f0c877' })).join('');
    return s + K.pied({ z: 21, w: 600, f: nb ? '#111' : '#f8eed8' }); },
  etapes: ['Entre 3,2 et 3,3, seul 3,27 convient, donc R. Entre 3,3 et 3,5, deux marches pour 3,38 puis 3,40, donc A et Y.', '3,50 = 3,5, et cette marche est déjà prise : ce client reste en bas. 3,19 aussi, car il est plus petit que 3,2.', 'Entre 3,5 et 4, c’est 3,9, donc O. Au-dessus de 4, c’est 4,06, donc N.', 'Bienvenue au RAYON des chapeaux !'] };
/** Un chapeau posé, sa base en (0, 0). */
function chapeau(K, q) { const { F, Fr, Fv, D } = crayon(K, 3.6);
  if (q === 'haut') return F('M-28 -10L-32 -66Q0 -76 32 -66L28 -10Z', '#1f1a24', '#777') + F('M-28 -12L-29 -28Q0 -20 29 -28L28 -12Q0 -4 -28 -12Z', '#8c2740', '#ddd') + F('M-44 -10Q0 6 44 -10Q42 4 0 4Q-42 4 -44 -10Z', '#1f1a24', '#777');
  if (q === 'canotier') return F('M-26 -10V-40Q0 -48 26 -40V-10Z', '#f0c877') + F('M-26 -12V-26Q0 -20 26 -26V-12Q0 -4 -26 -12Z', '#8c2740', '#ccc') + F('M-46 -8Q0 -18 46 -8Q46 4 0 4Q-46 4 -46 -8Z', '#f0c877');
  if (q === 'cloche') return F('M-32 -4C-38 -48 -18 -64 0 -64C18 -64 38 -48 32 -4Z', '#2f8a7a') + F('M-34 -12Q0 -26 34 -12L40 4Q0 -10 -40 4Z', '#2f8a7a', '#e2e2e2') + F('M8 -26C14 -44 30 -44 30 -32C38 -26 28 -14 18 -16Q8 -16 8 -26Z', '#f2b9a4');
  if (q === 'beret') return F('M-30 -8C-50 -22 -38 -46 4 -46C44 -46 54 -24 32 -8Z', '#3f62a8') + F('M-28 -12H30V0Q0 6 -28 0Z', '#2c4780', '#ddd') + D('M4 -46Q4 -56 12 -58', 6);
  if (q === 'toque') return F('M-34 -2V-42Q0 -54 34 -42V-2Q0 8 -34 -2Z', '#7d5aa6') + F('M-34 -42Q0 -54 34 -42Q0 -30 -34 -42Z', '#a383c9', '#fff') + F(etoile(0, -16, 12), '#fff7e4', '#fff', 2.8);
  if (q === 'casquette') return F('M-36 -10C-40 -46 -8 -54 8 -50C32 -46 40 -28 34 -10Z', '#b98a5a') + D('M-14 -48Q-24 -28 -20 -10M8 -50Q12 -30 8 -10', 3, '#8a6238', '#999') + F('M18 -14C40 -18 58 -8 58 2Q34 2 16 -2Z', '#8a6238', '#ddd') + Fr(4, -51, 5, '#8a6238', '#ddd');
  if (q === 'fleur') return F('M-34 8Q-6 -8 32 2L31 -10Q-6 -22 -33 -4Z', '#fff7e4') + suite(6, i => K.g(-14, -10, Fv(0, -12, 8, 11, '#8c2740', '#ddd', 3), 1, i * 60)).join('') + Fr(-14, -10, 7, '#f0c877');
  if (q === 'plume') return F('M14 -30C10 -62 30 -92 64 -92C72 -66 54 -36 24 -24Z', '#fff7e4') + D('M18 -26Q34 -58 60 -86M27 -46L20 -58M34 -58L30 -74M34 -44L52 -48M42 -62L60 -66', 3, '#9a6d1f', '#777') + F('M-32 -6C-36 -40 34 -46 34 -8Z', '#8c2740', '#ddd') + F('M-42 -4Q0 -16 42 -6Q42 4 0 4Q-42 4 -42 -4Z', '#8c2740', '#ddd');
  if (q === 'turban') return F('M-34 0C-44 -40 -14 -56 0 -54C16 -56 44 -40 34 0Q0 -14 -34 0Z', '#d9a441') + D('M-32 -10Q2 -52 26 -46M32 -10Q-2 -52 -26 -46', 3.2, '#9a6d1f', '#999') + F('M-8 -34L0 -46L8 -34L0 -22Z', '#2f8a7a', '#ddd', 3);
  if (q === 'melon') return F('M-28 -8C-32 -50 32 -50 28 -8Z', '#1f1a24', '#777') + F('M-42 -10Q0 4 42 -10Q40 6 0 5Q-40 6 -42 -10Z', '#1f1a24', '#777');
  return F('M-24 -6C-34 -34 -14 -44 0 -38C14 -44 34 -34 24 -6Z', '#c3aede') + F('M-50 -4Q0 -26 50 -4Q30 6 0 4Q-30 6 -50 -4Z', '#c3aede') + D('M-24 -10Q0 -2 24 -10', 6, '#8c2740', '#999'); }
/** Un client en buste, vu de face ; (0, 0) : le bas du menton, le manteau descend derrière le carton. */
function client(K, a, i) { const nb = K.nb, E = K.encre, { F, Fr, Fv, D, Ar } = crayon(K, 3.6), P = { lapin: '#f3ece2', cochon: '#f2a9a0', chat: '#8f8494', ours: '#a06a43', renard: '#e2803d', souris: '#c7bccb', chien: '#e0bd8c' }[a], M = ['#2f8a7a', '#d9a441', '#8c2740'][i % 3], f = (x, y, r = 5) => K.ro(x, y, r, E, RIEN);
  let s = F('M-56 60C-56 16 -30 0 0 0C30 0 56 16 56 60Z', M, '#e4e4e4');
  if (a === 'lapin') s += [-1, 1].map(g => K.g(0, 0, F('M14 -44C28 -58 52 -46 58 -14C44 -14 24 -20 12 -30Z', P) + F('M24 -42C36 -46 46 -36 50 -22C40 -24 32 -28 24 -34Z', '#f2b9a4', '#ddd', 2.6), 1, 0, g)).join('');
  if (['chat', 'renard'].includes(a)) s += [-1, 1].map(g => K.g(0, 0, F('M14 -46L42 -66L40 -22Z', P) + F('M24 -44L36 -54L34 -32Z', '#fff0dc', '#ddd', 2.6), 1, 0, g)).join('');
  if (a === 'souris' || a === 'ours') s += [-1, 1].map(g => Fr(g * (a === 'ours' ? 32 : 38), -44, a === 'ours' ? 12 : 18, P) + Ar(g * (a === 'ours' ? 32 : 38), -44, a === 'ours' ? 6 : 10, '#f2b9a4', '#ddd')).join('');
  if (a === 'cochon') s += [-1, 1].map(g => K.g(0, 0, F('M18 -48L48 -52L36 -24Z', P), 1, 0, g)).join('');
  s += F('M-36 -28C-36 -56 -18 -62 0 -62C18 -62 36 -56 36 -28C36 -4 18 8 0 8C-18 8 -36 -4 -36 -28Z', P);
  if (a === 'chien') s += [-1, 1].map(g => K.g(0, 0, F('M22 -54C42 -60 52 -34 44 -6C32 -8 26 -28 22 -54Z', '#a06a43', '#ddd'), 1, 0, g)).join('');
  if (a === 'renard') s += F('M-35 -22C-20 -30 -8 -16 0 -10C8 -16 20 -30 35 -22C32 0 16 8 0 8C-16 8 -32 0 -35 -22Z', '#fff7e4', '#fff', 3);
  if (a === 'ours' || a === 'chien') s += Fv(0, -10, 17, 13, '#fff0dc', '#fff', 3);
  s += f(-15, -28) + f(15, -28);
  s += a === 'cochon' ? Fv(0, -12, 15, 10, '#e88b82', '#ddd', 3.2) + f(-5, -12, 2.6) + f(5, -12, 2.6) : K.p('M-6 -19H6Q5 -11 0 -10Q-5 -11 -6 -19Z', E, K.o(2.4));
  s += a === 'cochon' ? '' : D('M0 -10V-5M0 -5Q-7 1 -11 -4M0 -5Q7 1 11 -4', 3);
  if (a === 'chat' || a === 'souris') s += D('M-22 -12L-46 -16M-22 -7L-45 -4M22 -12L46 -16M22 -7L45 -4', 2.8);
  return s + K.g(0, -50, chapeau(K, ['capeline', 'melon', 'plume', 'haut', 'canotier', 'turban', 'cloche'][i]), .92); }
/** La girafe élégante : un cou qui n'en finit pas, un collier de perles, un chapeau cloche. (x, y) : ses pieds. */
function girafe(K, x, y) { const nb = K.nb, E = K.encre, { F, Fr, Fv, D, Ar, A } = crayon(K, 4), P = '#efc06a', t = '#b5702f';
  let s = F('M-44 0C-52 -70 -42 -112 -16 -128H22C46 -110 52 -70 44 0Z', '#2f8a7a') + F('M-22 -120L-16 -372H18L26 -120Q2 -106 -22 -120Z', P) + [[-4, -340, 9], [10, -304, 8], [-8, -272, 9], [10, -236, 10], [-9, -200, 10], [12, -168, 9]].map(([a, b, r]) => Ar(a, b, r, t, '#ddd')).join('') + F('M-40 -124Q0 -96 44 -124L50 -92Q0 -64 -46 -92Z', '#8c2740', '#ddd');
  s += suite(7, i => Fr(-26 + i * 9, n1(-126 + 13 * Math.sin(Math.PI * i / 6)), 5.4, '#ffffff', '#fff', 2.6)).join('') + suite(5, i => Fr(-20 + i * 10.5, n1(-146 + 10 * Math.sin(Math.PI * i / 4)), 5.4, '#ffffff', '#fff', 2.6)).join('');
  // La tête, de trois quarts, le museau vers la droite.
  s += F('M-26 -392L-54 -402Q-52 -378 -28 -376Z', P) + F('M-32 -410C-26 -434 22 -436 34 -414C46 -400 78 -396 84 -380C86 -362 62 -354 40 -356C14 -352 -14 -350 -26 -366C-34 -380 -36 -396 -32 -410Z', P) + F('M56 -394C74 -394 86 -386 85 -374C82 -360 64 -354 50 -357C44 -368 46 -386 56 -394Z', '#fff0dc', '#fff', 3);
  s += K.ro(74, -380, 3, E, RIEN) + D('M58 -364Q70 -362 78 -368', 3.4) + K.ro(16, -398, 9, '#fff', K.o(3)) + K.ro(19, -397, 4.6, E, RIEN) + D('M6 -406L0 -412M12 -409L9 -416', 3.4) + (nb ? '' : Ar(24, -376, 7, '#f0927a'));
  s += K.g(4, -416, chapeau(K, 'fleur'), 1, -4);
  return K.g(x, y, s); }

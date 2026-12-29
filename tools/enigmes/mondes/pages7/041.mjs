// LA RUMEUR — chaque poule qui vient de l'apprendre la répète à 3 nouvelles voisines : 3 au 1er tour, 9 au 2e (dessinés), 81 au 4e. Un tour de plus, une multiplication de plus : c'est une puissance.
// Les pièges : multiplier les deux nombres de l'affiche (3 × 4 = 12, 2 × 5 = 10, 5 × 3 = 15, 10 × 4 = 40) ou les échanger (5² = 25). Chacun a son œuf ; les 72 suites possibles ont été passées au dictionnaire : aucun autre mot.
// Unicité : verifier() fait vraiment passer la rumeur, tour après tour, et cherche l'œuf qui porte ce nombre.
import { RIEN, boules, casesA, crayon, exige, nb, seul, signes, suite, titre, vaut } from '../outils-7-05.mjs';
const MAISONS = [[3, 4], [2, 5], [5, 3], [10, 4], [6, 2]], OEUFS = [['15', 'G'], ['10 000', 'R'], ['32', 'M'], ['12', 'U'], ['81', 'A'], ['40', 'V'], ['36', 'E'], ['25', 'L'], ['125', 'B'], ['10', 'O']];
const rumeur = ([n, tours]) => { let nouvelles = 1n; for (let t = 0; t < tours; t++) nouvelles *= BigInt(n); exige(nouvelles === vaut(`${n}^${tours}`), 'une rumeur est une puissance'); return nouvelles; }, oeuf = (m) => seul(OEUFS, ([v]) => vaut(v) === rumeur(m), 'œuf de ' + m);
export default { nom: 'La rumeur', reponse: 'AMBRE', dur: 1, maths: ['une puissance est un produit de facteurs égaux'], mecanisme: 'une rumeur qui se multiplie à chaque tour', monde: 'un village de poules, une reporter à casquette et son scoop, une boîte à œufs grande ouverte', source: '4e, chapitre 5',
  police: 'baloo-2', polices: ['chango'], C: { encre: '#2c1a45', ciel: '#ffd694', pre: '#8ccf8a', pre2: '#5fae74', rouge: '#ea4b4f', bleu: '#3f6fd1', rose: '#ff9db5', creme: '#fffaf0', carton: '#b9a3c9', carton2: '#9a83ae', bec: '#ffb02e', corr: '#c4123f' },
  NB: { ciel: '#ffffff', pre: '#ffffff', pre2: '#dddddd', rouge: '#bbbbbb', bleu: '#dddddd', rose: '#ffffff', creme: '#ffffff', carton: '#eeeeee', carton2: '#dddddd', bec: '#dddddd' },
  consigne: 'Chaque poule qui vient d’apprendre la rumeur la répète à des voisines qui l’ignorent. Combien l’apprennent au tour affiché ? Écris la lettre de l’œuf.',
  pouce: 'Au 2e tour, neuf poules l’apprennent. Et au 3e, chacune la répète encore à trois autres…',
  verifier: () => MAISONS.map(m => oeuf(m)[1]).join(''),
  feuille(K) { const nbl = K.nb, c = K.c, E = K.encre, cr = crayon(K, 4), { F, Fr, Fq, Fv, D, C, A } = cr;
    let s = K.fond(c('ciel')) + C(K.ro(900, 260, 330, '#ffe6b5', RIEN) + K.ro(900, 260, 235, '#fff3d6', RIEN));
    // Le pré, le chemin.
    s += A('M-40 1130Q260 1050 560 1110T1090 1060V1640H-40Z', c('pre'), '#ffffff') + A('M-40 1410Q300 1370 620 1420T1090 1400V1640H-40Z', c('pre2'), '#ffffff');
    s += titre(K, 66, 104, 'La rumeur', 86, { F: 'chango', a: 'start', f: c('rouge'), bord: c('creme'), be: 18, ombre: E, dx: 6, dy: 8 });
    // La reporter sur son ampli, et la rumeur dans sa bulle, dont la queue vise le bec.
    s += K.g(886, 428, reporter(K, cr), .96) + F('M84 162H732Q754 162 754 184V188L850 292L720 232H84Q62 232 62 210V184Q62 162 84 162Z', c('creme')) + K.t(408, 199, '« Le coq porte une perruque ! »', 42, { w: 700, f: nbl ? '#111' : c('bleu') });
    s += K.consigne(66, 238, 690, 210, { z: 42, w: 500, lh: 1.1, v: 'center' });
    // ── L'arbre des deux premiers tours : 1, 3, 9. ──
    const X1 = suite(3, i => 401 + i * 234), X2 = suite(9, i => 323 + i * 78), Y1 = 541, Y2 = 659, fil = (x, y, X, Y) => K.p(`M${x} ${y}C${x} ${y + 44} ${X} ${Y - 70} ${X} ${Y - 30}`, 'none', K.o(4));
    s += K.p(`M806 442H${X1[0] + 36}Q${X1[0]} 442 ${X1[0]} 478V500M806 459H${X1[1] + 30}Q${X1[1]} 459 ${X1[1]} 489V500M${X1[2]} 466V500`, 'none', K.o(4)) + X2.map((x, i) => fil(X1[Math.floor(i / 3)], Y1 + 20, x, Y2)).join('');
    s += ampli(K, cr) + X1.map((x, i) => K.g(x, Y1, poule(K, cr, i), 1.05)).join('') + X2.map((x, i) => K.g(x, Y2, poule(K, cr, i + 3), .88)).join('');
    s += [[`1<tspan font-size="26" dy="-14">er</tspan><tspan dy="14"> tour : 3</tspan>`, Y1], [`2<tspan font-size="26" dy="-14">e</tspan><tspan dy="14"> tour : 9</tspan>`, Y2]].map(([t, y]) => K.t(66, y, t, 44, { a: 'start', w: 700 })).join('');
    // ── La boîte à œufs. ──
    s += Fq(56, 712, 938, 322, c('carton'), 26) + OEUFS.map(([v, l], i) => { const x = 150 + (i % 5) * 187.5, y = 790 + Math.floor(i / 5) * 154, bon = MAISONS.findIndex(m => oeuf(m)[1] === l), d = `M${x} ${y - 72}C${x + 50} ${y - 72} ${x + 74} ${y - 14} ${x + 74} ${y + 14}C${x + 74} ${y + 54} ${x + 40} ${y + 70} ${x} ${y + 70}S${x - 74} ${y + 54} ${x - 74} ${y + 14}C${x - 74} ${y - 14} ${x - 50} ${y - 72} ${x} ${y - 72}Z`;
      return Fv(x, y + 38, 84, 38, c('carton2'), '#dddddd') + F(d, c('creme')) + (bon >= 0 ? K.corr(K.p(d, 'none', K.o(8, '', K.ROUGE))) : '') + K.t(x, y - 20, nb(Number(vaut(v))), v.length > 4 ? 38 : 42, { w: 600 }) + K.t(x, y + 34, l, 54, { w: 800, f: nbl ? '#111' : c('bleu') }); }).join('');
    // ── Cinq poulaillers : la porte est la case. ──
    MAISONS.forEach(([n, t], i) => { const x = 154 + i * 185.5, T = [c('rouge'), c('bleu')][i % 2];
      s += Fq(x - 79, 1130, 158, 330, c('creme'), 4) + F(`M${x - 90} 1138L${x - 58} 1064H${x + 58}L${x + 90} 1138Z`, T, i % 2 ? '#dddddd' : '#bbbbbb') + K.t(x, 1168, `à ${n}`, 46, { w: 800 }) + K.t(x, 1208, 'voisines', 37, { w: 600 }) + Fq(x - 79, 1238, 158, 54, c('bec'), 0, '#eeeeee') + K.t(x, 1268, `${t}<tspan font-size="25" dy="-13">e</tspan><tspan dy="13"> tour</tspan>`, 42, { w: 800 }) + K.g(x, 1080, poule(K, cr, i + 12), .8); });
    s += casesA(K, MAISONS.map((m, i) => [154 + i * 185.5 - 55, 1322]), { cote: 110, rx: 10, z: 86, e: 5 });
    s += signes(K, 726, 100, 56, (p) => F('M-22 -16Q-22 -22 -16 -22H16Q22 -22 22 -16V4Q22 10 16 10H2L-10 22V10H-16Q-22 10 -22 4Z', p ? E : c('creme'), p ? '#444444' : '#ffffff', 3.6));
    s += Fv(938, 92, 36, 44, c('creme')) + K.t(938, 97, K.n, 42, { w: 800 });
    return s + K.pied({ w: 600, z: 21, f: nbl ? '#111' : E }); },
  etapes: ['Chaque tour multiplie par le nombre de voisines : on compte un facteur par tour.', '3 × 3 × 3 × 3 = 81 (A). 2 × 2 × 2 × 2 × 2 = 32 (M). 5 × 5 × 5 = 125 (B). 10 × 10 × 10 × 10 = 10 000 (R). 6 × 6 = 36 (E).', 'Trouver 12 pour la première maison, c’est ajouter 3 à chaque tour au lieu de multiplier par 3. Le mot est AMBRE.'] };
/** Une tête de poule : (0, 0) son centre, 72 de large. Le plumage, la crête et la mine changent ; rien à compter. */
function poule(K, { F, Fr, D, C }, i) { const nbl = K.nb, f = ['#ffffff', '#ffe3c2', '#f6c9a0', '#fff3b8'][(i * 7 + 1) % 4], u = [-1, 1, 0][i % 3];
  let s = F(boules([[-13, -33, 10], [1, -39, 12], [15, -32, 10]]), K.c('rouge')) + Fr(0, 0, 36, f) + F('M-9 17Q-9 31 0 31T9 17Z', K.c('rouge'), '#bbbbbb', 3) + F('M-13 8L0 0L13 8L0 22Z', K.c('bec'), '#dddddd', 3.4);
  s += [-1, 1].map(g => i % 5 === 4 ? D(`M${g * 15 - 7} -9q7 -8 14 0`, 4) : K.ro(g * 15, -9, 8.5, '#ffffff', K.o(2.6)) + K.ro(g * 15 + u * 3, -9, 4.4, K.encre, RIEN)).join(''); void nbl;
  return s + C(K.ro(-25, 7, 5, '#ff9db5', RIEN) + K.ro(25, 7, 5, '#ff9db5', RIEN)); }
/** L'ampli sur lequel elle est perchée : les trois fils en partent, chacun de sa prise. */
function ampli(K, { F, Fq, Fr, D }) { return Fq(806, 428, 160, 42, K.c('bleu'), 8, '#dddddd') + [442, 459].map(y => Fr(806, y, 6, '#ffffff', '#ffffff', 3)).join('') + Fr(869, 470, 6, '#ffffff', '#ffffff', 3) + D('M906 441h44M906 449h44M906 457h44', 3.4, '#ffffff', '#777777') + Fr(838, 449, 8, '#ffffff', '#ffffff', 3); }
/** La poule reporter, casquette de presse et micro ; ses pattes en (0, 0), haute de 320. */
function reporter(K, { F, Fr, Fq, D, C, T }) { const c = K.c, nbl = K.nb; let s = '';
  s += F('M-96 -96C-104 -196 -66 -262 0 -262S104 -196 96 -96C92 -30 52 -4 0 -4S-92 -30 -96 -96Z', '#ffffff') + C(K.p('M-58 -70C-58 -118 58 -118 58 -70C58 -32 30 -16 0 -16S-58 -32 -58 -70Z', '#ffeedd', RIEN));
  // La casquette, sa visière tournée vers la rumeur, la carte de presse glissée dans le ruban.
  s += F('M-78 -224C-92 -286 -40 -312 14 -308C66 -304 98 -272 82 -222Q0 -254 -78 -224Z', '#c98f4e', '#dddddd') + F('M-84 -216C-116 -214 -128 -232 -118 -244Q-52 -262 4 -248Q-44 -238 -84 -216Z', '#a8713a', '#bbbbbb') + Fr(6, -308, 9, '#a8713a', '#bbbbbb') + D('M-34 -300Q-46 -272 -44 -254M46 -300Q56 -274 56 -248', 3.4, '#a8713a', '#777777') + K.g(38, -262, Fq(-40, -17, 80, 34, '#ffffff', 4) + K.decor(K.t(0, 1, 'PRESSE', 21, { w: 800 })), 1, 10);
  s += [-1, 1].map(g => Fr(g * 32, -190, 27, '#ffffff') + K.ro(g * 32 - 8, -186, 11, K.encre, RIEN) + K.ro(g * 32 - 12, -191, 4, '#ffffff', RIEN)).join('');
  s += F('M-25 -156Q-10 -176 0 -178Q10 -176 25 -156Q12 -138 0 -130Q-12 -138 -25 -156Z', c('bec'), '#bbbbbb') + D('M-25 -156Q0 -146 25 -156', 3.6) + F('M-17 -133Q-16 -106 0 -106T16 -132Z', c('rouge'), '#bbbbbb', 3.4);
  // Le micro, tenu par l'aile droite ; l'autre aile sur la hanche.
  s += T('M78 -92L48 -126', 13, '#5b5470', '#ffffff') + Fr(42, -134, 19, '#5b5470', '#dddddd') + D('M30 -142L52 -122M28 -130L46 -148', 3, '#ffffff', '#777777') + F('M94 -128C126 -112 122 -62 78 -70C62 -76 62 -96 76 -100C88 -102 92 -112 94 -128Z', '#ffffff');
  s += F('M-90 -124C-124 -112 -128 -60 -96 -34C-78 -50 -72 -96 -90 -124Z', '#ffffff') + D('M-100 -88q-2 18 8 30', 3.4, '#999999');
  s += [-1, 1].map(g => D(`M${g * 30} -6V0M${g * 30} 0l-14 0M${g * 30} 0h14`, 6, c('bec'), '#111111')).join(''); void nbl; return s; }

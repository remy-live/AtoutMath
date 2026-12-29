// QUATRE FOIS QUOI ? — 7 × ? = 3 : le nombre cherché n'est ni un entier ni un décimal, c'est le quotient de 3 par 7. Cinq fléchettes, cinq fractions à barrer sur la cible ; les sept lettres qui restent, lues en tournant, font le mot.
// Le piège : la fraction renversée (7 sur 3) est toujours sur la cible, et porte une lettre du mot. Quatre sur sept et cinq sur huit attendent ceux qui soustraient (7 − 3, 8 − 3).
// Unicité : verifier() multiplie chaque fraction DESSINÉE par le facteur connu ; une seule convient à chaque fois. En renversant une à cinq fractions, on ne lit jamais un mot (les 31 cas essayés au dictionnaire).
import { FR, crayon, doux, etoile, exige, frac, irr, part, RIEN, seul, suite, titre, vers } from '../outils-6-07.mjs';
const CIBLE = [['O', 4, 5], ['T', 3, 7], ['R', 5, 2], ['E', 3, 8], ['A', 5, 4], ['I', 4, 7], ['L', 7, 3], ['N', 5, 6], ['L', 6, 5], ['S', 2, 5], ['E', 5, 8], ['U', 8, 3]];
// Une fléchette : [le facteur connu, le produit, le trou est-il devant ?]
const FLECHES = [[7, 3, false], [5, 2, true], [4, 5, false], [6, 5, true], [3, 8, false]];
const bonne = ([k, r]) => seul(CIBLE, ([, a, b]) => k * a === r * b, `${k} fois quoi = ${r}`);
const X = 525, Y = 762, R = 352, ANG = (i) => -75 + 30 * i;
export default { nom: 'Quatre fois quoi ?', reponse: 'OREILLE', dur: 2, maths: ['la fraction qui complète une égalité'], mecanisme: 'barrer, puis lire en tournant', monde: 'un concours de fléchettes de fennecs, une cible de paille dans les dunes', source: '6e, chapitre 7',
  police: 'fredoka', polices: ['chango'], C: { encre: '#2e1410', ciel: '#fbe0ae', dune: '#eda75c', dune2: '#dd7f3e', paille: '#f6cf74', turq: '#17858a', creme: '#fff8e6', brique: '#b63f28', corr: '#1748b8' }, NB: { ciel: '#ffffff', dune: '#ffffff', dune2: '#f0f0f0', paille: '#e9e9e9', turq: '#cfcfcf', creme: '#ffffff', brique: '#8c8c8c' },
  consigne: 'Pour chaque égalité, barre sur la cible la fraction qui manque. Puis écris les lettres qui restent, dans le sens de la flèche.', pouce: 'Si je partage 3 en 7 parts égales, combien vaut une part ? Et sept de ces parts ?',
  verifier: () => { exige(new Set(CIBLE.map(([, a, b]) => irr([a, b]).join())).size === CIBLE.length, 'deux fractions égales sur la cible'); const B = new Set(FLECHES.map(bonne)); exige(B.size === FLECHES.length, 'une fraction barrée deux fois'); FLECHES.forEach(([k, r]) => seul(CIBLE, ([, a, b]) => r * a === k * b, 'la fraction renversée')); return CIBLE.filter(f => !B.has(f)).map(f => f[0]).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, G = 'chango', { A, F, Fr, Fv, Fq, T, D, C } = crayon(K, 4), n1 = K.n1;
    // ── Le désert, à l'heure où il fait encore bon. ──
    let s = K.fond(nb ? '#fff' : c('ciel')) + C(K.ro(X, 330, 300, '#ffefc9', RIEN)) + A('M-40 560Q180 470 420 540T820 520T1090 560V1640H-40Z', c('dune')) + A('M-40 900Q200 800 480 900T1090 860V1640H-40Z', c('dune2'), '#ffffff') + C(suite(8, i => K.p(`M${40 + i * 130} ${1000 + (i * 97) % 420}q30 -16 60 0t60 0`, 'none', K.o(5, 'opacity=".5"', '#f0a866'))).join(''));
    s += titre(K, 525, 104, 'Quatre fois quoi\u202f?', 75, { F: G, f: c('turq'), bord: '#fff8e6', ombre: '#2e1410', be: 12, dx: 4, dy: 6 });
    s += K.consigne(72, 154, 906, 154, { z: 43, w: 600, lh: 1.18, v: 'center', a: 'center' });
    // ── Les fennecs, derrière la cible : deux tireurs, et un curieux au milieu dont on ne voit que l'essentiel. ──
    s += K.g(404, 446, fennec(K, 0), .74, -14) + K.g(140, 500, fennec(K, 1)) + K.g(910, 500, fennec(K, 2), 1, 0, -1);
    // ── La cible de paille, sur ses pieds. ──
    s += T(`M${X - 190} ${Y + 250}L${X - 262} ${Y + 372}M${X + 190} ${Y + 250}L${X + 262} ${Y + 372}`, 22, nb ? '#fff' : '#8a4a26');
    s += Fr(X, Y, R + 18, c('paille')) + suite(60, i => { const [a, b] = vers([X, Y], i * 6, R + 2), [u, v] = vers([X, Y], i * 6 + 3, R + 17); return D(`M${n1(a)} ${n1(b)}L${n1(u)} ${n1(v)}`, 2.4, '#b07c2c', '#888888'); }).join('');
    s += Fr(X, Y, R, c('turq')) + Fr(X, Y, R - 98, c('creme')) + Fr(X, Y, 134, c('brique'));
    s += CIBLE.map((f, i) => { const a = ANG(i) - 15, [x, y] = vers([X, Y], a, 134), [u, v] = vers([X, Y], a, R); return D(`M${n1(x)} ${n1(y)}L${n1(u)} ${n1(v)}`, 4); }).join('');
    s += CIBLE.map(([l, a, b], i) => { const [x, y] = vers([X, Y], ANG(i), 194), [u, v] = vers([X, Y], ANG(i), R - 48), barre = FLECHES.some(f => bonne(f) === CIBLE[i]); return frac(K, x, y, a, b, 41, { w: 600 }) + Fr(u, v, 35, '#ffffff') + K.t(u, v + 2, l, 50, { w: 700 }) + (barre ? K.corr(K.p(`M${n1(x - 36)} ${n1(y - 44)}L${n1(x + 36)} ${n1(y + 44)}M${n1(u - 32)} ${n1(v + 32)}L${n1(u + 32)} ${n1(v - 32)}`, 'none', K.o(8, '', K.ROUGE))) : ''); }).join('');
    // Le sens de lecture : une flèche tourne autour du centre, à partir de son drapeau.
    const [fx, fy] = vers([X, Y], 232, 112), arc = (r, a, b) => { const p = vers([X, Y], a, r), q = vers([X, Y], b, r); return `M${n1(p[0])} ${n1(p[1])}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${n1(q[0])} ${n1(q[1])}`; };
    s += K.p(arc(112, -84, 226), 'none', K.o(12, '', nb ? '#111' : '#ffffff')) + K.p(`M${n1(fx + 14)} ${n1(fy - 13)}L${n1(fx - 26)} ${n1(fy + 4)}L${n1(fx + 6)} ${n1(fy + 24)}Z`, nb ? '#111' : '#ffffff', K.o(2, '', nb ? '#111' : '#ffffff')) + Fr(X, Y, 88, c('creme')) + K.t(X, Y - 10, K.n, 78, { F: G, f: nb ? '#111' : c('brique') }) + K.points(X - 36, Y + 46, { pas: 36, signe: (x, y, p) => K.p(`M${x} ${y - 15}L${x + 13} ${y + 11}H${x - 13}Z`, p ? (nb ? '#111' : c('brique')) : '#fff', K.o(3.2)) });
    // Le départ : le fanion planté en haut, entre le U et le O.
    s += D(`M${X} ${Y - 134}V${Y - R - 74}`, 7) + F(`M${X + 2} ${Y - R - 74}H${X + 168}L${X + 146} ${Y - R - 49}L${X + 168} ${Y - R - 24}H${X + 2}Z`, '#ffffff') + K.t(X + 74, Y - R - 48, 'départ', 38, { w: 700 });
    // ── Les cinq fléchettes et leurs égalités. ──
    s += FLECHES.map((f, i) => { const x = 157 + i * 184, [k, r, devant] = f, b = bonne(f), z = 43, y = 1208, bx = devant ? -57 : 0, kx = devant ? 7 : -68; let g = Fq(-87, 1158, 174, 100, '#ffffff', 12);
      g += T('M-34 1284H34', 9, nb ? '#fff' : c('paille')) + F('M34 1277L66 1284L34 1291Z', nb ? '#555' : '#6b6f78') + F('M-30 1284L-46 1268H-76L-62 1284L-76 1300H-46Z', i % 2 ? c('turq') : c('brique'));
      g += K.t(kx, y + 2, k, z, { w: 700 }) + K.t(devant ? -20 : -40, y, '×', z * .92, { w: 600 }) + K.r(bx - 22, y - 41, 44, 82, '#fff', 6, K.o(3, 'stroke-dasharray="7 7"')) + K.t(39, y, '=', z * .92, { w: 600 }) + K.t(68, y + 2, r, z, { w: 700 });
      g += K.corr(frac(K, bx, y, b[1], b[2], 36, { w: 700, f: K.ROUGE })); return K.g(x, 0, g); }).join('');
    s += C(K.grain(.06, '#7a3a14'));
    s += K.cases(1340, { cote: 104, jeu: 28, z: 80, F: 'fredoka', dessin: (x, y, k) => K.r(x - 7, y - 7, k + 14, k + 14, c('paille'), 16, K.o(4)) + K.r(x, y, k, k, '#fff', 10, K.o(4)) });
    return s + K.pied({ z: 21, w: 600 }); },
  etapes: [`Le nombre qui, multiplié par 7, donne 3, c’est le quotient de 3 par 7, soit ${FR(3, 7)}. Je barre T.`, `De même, je barre ${FR(2, 5)} (S), ${FR(5, 4)} (A), ${FR(5, 6)} (N) et ${FR(8, 3)} (U). Le produit va toujours en haut, le facteur connu en bas.`, `Depuis le fanion, il reste O, R, E, I, L, L, E : l’OREILLE du fennec. Il en a deux belles.`] };
/** Un fennec, le bas du menton en (0, 60) : la tête, les deux paraboles, et pour les tireurs une patte qui tient sa fléchette. q : 0, le curieux ; 1 et 2, les tireurs. */
function fennec(K, q) { const nb = K.nb, c = K.c, { F, Fr, Fv, T, D } = crayon(K, 4), P = nb ? '#ffffff' : '#f3cf9c', B = nb ? '#ffffff' : '#fff6e4', O = nb ? '#dddddd' : '#d98a6e', E = K.encre; let s = '';
  // Assis : la queue touffue au bout noir, le corps, la bavette, les pattes de devant.
  if (q) s += F('M-40 264C-96 280 -122 250 -108 214C-102 190 -112 174 -92 160C-70 176 -66 206 -40 226Z', P) + F('M-108 214C-102 190 -112 174 -92 160C-82 168 -76 178 -72 188C-86 188 -98 198 -108 214Z', E, '#444444', 3) + F('M-66 262C-82 160 -50 72 0 58C52 72 84 160 68 262Q0 282 -66 262Z', P) + F('M-24 70Q0 130 26 72Q32 170 0 200Q-30 170 -24 70Z', B, '#ffffff', 3.4) + D('M-4 268V214', 3.4) + F('M-54 268C-58 246 -10 246 -8 268Q-30 278 -54 268ZM2 268C4 246 54 246 54 268Q28 278 2 268Z', B, '#ffffff', 3.4);
  s += [-1, 1].map(g => K.g(0, 0, F('M-58 -14C-92 -54 -118 -112 -112 -152C-72 -146 -22 -104 -2 -50Z', P) + F('M-58 -28C-82 -60 -100 -102 -97 -132C-68 -122 -32 -92 -18 -54Z', O, '#d2d2d2', 3) + D('M-62 -46q12 4 20 -8M-74 -68q12 4 20 -8M-84 -92q12 4 20 -8', 3, '#fff6e4', '#777777'), 1, 0, g)).join('');
  s += F('M-60 -14C-58 -50 -30 -58 0 -58S58 -50 60 -14L74 6L52 12C40 40 18 58 0 62C-18 58 -40 40 -52 12L-74 6Z', P) + F('M-52 12C-34 2 -14 8 -8 -12H8C14 8 34 2 52 12C40 40 18 58 0 62C-18 58 -40 40 -52 12Z', B, '#ffffff', 3);
  s += (q === 1 ? Fr(-26, -14, 11, E, '#111111') + K.ro(-22, -18, 3.4, '#fff', RIEN) + D('M14 -12Q26 -20 38 -12', 5) : [-1, 1].map(g => K.ro(g * 26, -14, 11, E, RIEN) + K.ro(g * 26 - 3, -18, 3.4, '#fff', RIEN)).join('')) + F('M-10 34Q0 28 10 34Q8 46 0 48Q-8 46 -10 34Z', E, '#111111', 2) + D('M0 48V54', 3);
  if (q) s += K.g(-28, 116, K.g(0, 0, D('M-34 0H34', 13) + D('M-34 0H34', 6, nb ? '#fff' : '#f6cf74') + F('M34 -8L70 0L34 8Z', nb ? '#555' : '#6b6f78') + F('M-30 0L-46 -16H-74L-62 0L-74 16H-46Z', q === 1 ? c('turq') : c('brique')), 1, -28)) + F('M-46 142C-60 118 -40 98 -22 104C-2 108 2 132 -12 144C-22 152 -38 152 -46 142Z', P) + D('M-34 106v14M-20 106v14', 3);
  return s; }

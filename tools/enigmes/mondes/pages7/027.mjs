// LE DERNIER DEBOUT — un tournoi à huit, en arbre : quatre duels, deux demi-finales, une finale. À chaque duel, le plus grand des deux nombres rationnels reste sur la poutre et passe au suivant. On écrit les sept vainqueurs, du duel 1 au duel 7.
// Les pièges : entre deux négatifs, croire que −3/4 dépasse −2/3 parce que 3/4 dépasse 2/3 ; comparer les numérateurs, ou les dénominateurs, sans mettre au même dénominateur.
// Unicité : verifier() rejoue le tournoi avec les nombres DESSINÉS, sans égalité possible. Les 128 tournois (juste ou faux à chaque duel) ne donnent aucun autre mot.
import { FR, FRS, RIEN, compare, crayon, exige, n1, signee, suite, casesA } from '../outils-7-03.mjs';
const PIRATES = [[[5, 8], 'A'], [[3, 4], 'B'], [[5, 6], 'E'], [[7, 9], 'C'], [[-3, 4], 'D'], [[-2, 3], 'R'], [[-7, 10], 'G'], [[-4, 5], 'T']];
/** Le tournoi : à chaque duel, [les deux numéros de pirates, le numéro du vainqueur]. */
const tournoi = () => { const D = [], duel = (i, j) => { const c = compare(PIRATES[i][0], PIRATES[j][0]); exige(c, 'match nul'); const v = c > 0 ? i : j; D.push([i, j, v]); return v; }; const q = [0, 2, 4, 6].map(i => duel(i, i + 1)), e = duel(q[0], q[1]), f = duel(q[2], q[3]); duel(e, f); return D; };
export default { nom: 'Le dernier debout', reponse: 'BERGERE', dur: 2, maths: ['comparer des nombres rationnels, positifs et négatifs'], mecanisme: 'un tournoi en arbre, sept vainqueurs', monde: 'un tournoi de pirates squelettes, à coups d’oreiller sur une poutre, entre deux navires', source: '4e, chapitre 3',
  police: 'barlow-condensed', polices: ['pirata-one'], C: { encre: '#17191f', mer: '#19a7a0', mer2: '#0d7f80', ciel: '#f7ecd2', rouge: '#d8352b', bois: '#b9743d', os: '#fffaf0', or: '#f3b62f', corr: '#c4007a' },
  NB: { mer: '#ffffff', mer2: '#ffffff', ciel: '#ffffff', rouge: '#dddddd', bois: '#ffffff', os: '#ffffff', or: '#ffffff' },
  consigne: 'À chaque duel, le plus grand nombre gagne et passe au duel suivant. Écris les lettres des sept vainqueurs, du duel 1 au duel 7.',
  pouce: 'Entre deux négatifs, le plus grand est le plus proche de zéro. Mets au même dénominateur.',
  verifier: () => tournoi().map(([, , v]) => PIRATES[v][1]).join(''),
  marque: (K, i) => K.t(0, 0, i + 1, 42, { w: 800, f: K.nb ? '#111' : '#fffaf0' }),
  feuille(K) { const nb = K.nb, c = K.c, T = 'pirata-one', { F, Fr, Fq, C, D } = crayon(K, 4.5), E = K.encre;
    let s = K.fond(nb ? '#fff' : c('ciel'));
    // Le papier : un soleil rayé, puis la mer en vagues découpées.
    s += C(suite(18, i => { const a = (i * 20) * Math.PI / 180, b = (i * 20 + 9) * Math.PI / 180; return K.p(`M525 620L${n1(525 + 1300 * Math.cos(a))} ${n1(620 + 1300 * Math.sin(a))}L${n1(525 + 1300 * Math.cos(b))} ${n1(620 + 1300 * Math.sin(b))}Z`, '#f3ddb0', RIEN); }).join(''));
    const vague = (y, f, d) => K.p(`M${-60 + d} ${y}` + suite(12, () => 'q26 -34 52 0t52 0').join('') + 'V1650H-60Z', nb ? '#ffffff' : f, K.o(4.5));
    s += vague(1254, c('mer'), 0) + vague(1302, c('mer2'), 26);
    s += K.t(518, 108, 'Le dernier debout', 100, { F: T, f: nb ? '#111' : c('rouge') });
    s += K.consigne(120, 160, 810, 152, { z: 43, w: 600, lh: 1.14, v: 'center', a: 'center' });
    s += Fr(92, 98, 40, E, '#ffffff') + K.t(92, 101, K.n, 54, { w: 800, f: nb ? '#111' : c('os') }) + suite(3, i => K.g(898 + i * 40, 104, tibias(K, i < K.dur))).join('');
    // ── L'arbre du tournoi : les traits d'abord. ──
    const y = (r) => 492 + r * 204, B = [[374, y(.5)], [374, y(2.5)], [676, y(.5)], [676, y(2.5)], [454, y(1.5)], [596, y(1.5)], [525, 1104]], C2 = 52;
    // Deux adversaires, un trait qui les joint à leur case ; et de cette case, une flèche à elle seule, jusqu'au duel suivant. (Un seul montant reliait tout : A, 1, B, 5, E, 2, C.)
    const TR = nb ? '#111' : E, pointe = (px, py, h) => K.p(`M${px - 13} ${py - 18 * h}L${px} ${py}L${px + 13} ${py - 18 * h}Z`, TR, K.o(3, '', TR));
    s += [0, 1].map(g => { const m = (x) => g ? 1050 - x : x; return D([0, 2].map(r => `M${m(296)} ${y(r)}H${m(374)}V${y(r + 1)}H${m(296)}`).join('') + `M${m(426)} ${y(.5)}H${m(458)}V${y(1.5) - 70}M${m(426)} ${y(2.5)}H${m(458)}V${y(1.5) + 70}`, 7, TR) + pointe(m(458), y(1.5) - 56, 1) + pointe(m(458), y(1.5) + 56, -1); }).join('') + D(`M500 ${y(1.5)}H550M525 ${y(1.5)}V1034`, 7, TR) + pointe(525, 1048, 1);
    // ── Les huit pavillons noirs : le crâne, le nombre, la lettre. ──
    PIRATES.forEach(([f, l], i) => { const g = i > 3, x = g ? 752 : 56, yy = y(i % 4) - 92; s += pavillon(K, x, yy, i, g) + signee(K, x + (f[1] > 9 && f[0] < 0 ? 172 : 163), yy + 92, f, f[1] > 9 && f[0] < 0 ? 47 : 50, { w: 700 }) + Fr(x + 54, yy + 146, 29, c('or')) + K.t(x + 54, yy + 148, l, 48, { w: 800 }); });
    // ── Les sept duels : une case ronde pour chaque vainqueur. ──
    const D7 = tournoi(); B.forEach(([x, yy], i) => { const bx = [2, 3, 5].includes(i) ? x + C2 - 4 : x - C2 + 4; s += Fq(x - C2, yy - C2, 2 * C2, 2 * C2, '#ffffff', i > 5 ? 52 : 14, '#ffffff', 5) + K.corr(K.t(x, yy + 4, PIRATES[D7[i][2]][1], 84, { w: 800, f: K.ROUGE })) + Fr(bx, yy - C2 + 2, 24, i > 5 ? c('or') : E, '#ffffff', 4) + K.t(bx, yy - C2 + 4, i + 1, 40, { w: 800, f: nb || i > 5 ? '#17191f' : c('os') }); });
    // ── La poutre, et le duel à l'oreiller. ──
    s += Fq(326, 450, 398, 20, c('bois'), 5) + C(D('M344 458H520M560 463H700', 2.4, '#8c5226')) + K.g(456, 450, lutteur(K, 0), .82) + K.g(594, 450, lutteur(K, 1), .82, 0, -.82);
    s += [[525, 368, 20], [503, 392, -30], [552, 384, 50]].map(([u, v, a]) => K.g(u, v, F('M0 -14C8 -6 8 6 0 14C-8 6 -8 -6 0 -14Z', '#ffffff', '#ffffff', 2.6), 1, a)).join('');
    s += K.cases(1370, { cote: 102, jeu: 26, z: 82, rx: 12, marque: 26, dessin: (x, yy, k) => K.r(x, yy, k, k, '#fff', 12, K.o(5)) });
    return s + K.pied({ z: 23, w: 600, f: nb ? '#111' : '#ffffff' }); },
  etapes: [`1 : ${FR(6, 8)} > ${FR(5, 8)} (B). 2 : ${FR(15, 18)} > ${FR(14, 18)} (E). 3 : ${FRS(-8, 12)} > ${FRS(-9, 12)} (R). 4 : ${FRS(-7, 10)} > ${FRS(-8, 10)} (G).`, `5 : ${FR(5, 6)} = ${FR(10, 12)} et ${FR(3, 4)} = ${FR(9, 12)} (E). 6 : ${FRS(-2, 3)} = ${FRS(-20, 30)} et ${FRS(-7, 10)} = ${FRS(-21, 30)} (R). 7 : un positif bat un négatif (E).`, 'Le mot est BERGERE. Entre deux négatifs, le plus grand est le plus proche de 0.'] };
function tibias(K, p) { const f = p ? (K.nb ? '#555' : K.c('rouge')) : '#ffffff', os = (a) => K.g(0, 0, K.p('M-14 -4C-22 -12 -26 0 -20 0C-26 0 -22 12 -14 4H14C22 12 26 0 20 0C26 0 22 -12 14 -4Z', f, K.o(3)), .92, a); return os(42) + os(-42); }
/** Un pavillon de 242 sur 184 : la hampe du côté extérieur, un crâne à gauche. */
function pavillon(K, x, y, i, g) { const { F, Fq } = crayon(K, 4.5); return F(`M${x} ${y + 6}Q${x + 60} ${y - 6} ${x + 120} ${y + 4}T${x + 242} ${y}V${y + 178}Q${x + 180} ${y + 190} ${x + 120} ${y + 180}T${x} ${y + 184}Z`, K.c('os')) + K.g(x + 54, y + 66, crane(K, i), .82); }
/** Un crâne débonnaire, centré, haut de 100 ; i : son couvre-chef. */
function crane(K, i) { const nb = K.nb, { F, Fr, Fv, D } = crayon(K, 4), N = K.encre, R = nb ? '#dddddd' : '#d8352b', O = nb ? '#ffffff' : '#f3b62f', M = nb ? '#ffffff' : '#19a7a0'; let s = '';
  s += F('M-28 20V42Q-28 50 -20 50H20Q28 50 28 42V20Z', '#ffffff') + D('M-12 36V50M0 36V50M12 36V50', 3.4) + F('M0 -50C34 -50 50 -28 48 -2C46 18 34 30 0 30S-46 18 -48 -2C-50 -28 -34 -50 0 -50Z', '#ffffff');
  const orb = (u) => K.ov(u, 0, 12, 14, N, RIEN) + K.ro(u + 3, -3, 3.6, '#ffffff', RIEN), bandeau = (u) => D(`M-47 -14L47 ${u > 0 ? -22 : -6}`, 4) + F(`M${u - 15} -13H${u + 15}Q${u + 14} 14 ${u} 14T${u - 15} -13Z`, N, '#777777');
  s += [1, 4].includes(i) ? orb(-19) + bandeau(19) : i === 6 ? orb(19) + bandeau(-19) : orb(-19) + orb(19); s += K.p('M-5 18L0 10L5 18Z', N, K.o(2));
  if (i === 0 || i === 4) s += F('M-64 -34C-50 -40 -46 -66 -22 -66C-10 -66 -6 -74 0 -78C6 -74 10 -66 22 -66C46 -66 50 -40 64 -34C34 -18 -34 -18 -64 -34Z', i ? R : N, i ? '#dddddd' : '#777777') + D('M-9 -56L9 -42M9 -56L-9 -42', 5, '#fffaf0', '#ffffff');
  if (i === 1 || i === 6) s += F('M-49 -18C-52 -62 52 -62 49 -18Q0 -36 -49 -18Z', i === 1 ? R : M, i === 1 ? '#dddddd' : '#ffffff') + F('M48 -22L61 -32L58 -18L63 -8L48 -14Z', i === 1 ? R : M, i === 1 ? '#dddddd' : '#ffffff') + [[-20, -38], [4, -46], [24, -36]].map(([u, v]) => K.ro(u, v, 4, '#ffffff', K.o(2))).join('');
  if (i === 2) s += F('M-36 -36L-44 -76L-20 -58L0 -82L20 -58L44 -76L36 -36Q0 -48 -36 -36Z', O);
  if (i === 3) s += F('M-46 -24C-46 -66 46 -66 46 -24Z', M) + F('M-50 -34Q0 -46 50 -34V-18Q0 -30 -50 -18Z', '#ffffff') + Fr(0, -62, 9, '#ffffff');
  if (i === 5) s += F('M-34 -34L-28 -80H28L34 -34Q0 -44 -34 -34Z', N, '#777777') + F('M-56 -30Q0 -50 56 -30Q0 -18 -56 -30Z', N, '#777777') + D('M-31 -46Q0 -54 31 -46', 6, nb ? '#ffffff' : '#d8352b', '#ffffff');
  if (i === 7) s += F('M-12 -44L-34 -62L-14 -63L-20 -84L-3 -70L6 -92L14 -70L31 -80L24 -61L42 -58L16 -44Q2 -50 -12 -44Z', M, '#cccccc') + D('M23 17L31 27M31 17L23 27', 3.4);
  return s; }
/** Un squelette en équilibre, l'oreiller brandi vers la droite ; les pieds en (0, 0), haut de 160. */
function lutteur(K, i) { const nb = K.nb, { F, Fr, Fq, D } = crayon(K, 4), os = (d) => D(d, 13, K.encre) + D(d, 6, '#ffffff', '#ffffff'); let s = '';
  s += os('M-4 -56L-20 -28L-14 -4M4 -56L22 -30L16 -4M-14 -4h-12M16 -4h12') + os('M0 -58V-96') + D('M-16 -90Q0 -80 16 -90M-14 -76Q0 -66 14 -76', 5) + os('M-4 -94L-28 -80L-34 -104');
  s += os('M4 -94L30 -98L42 -116') + K.g(56, -132, F('M-26 -18Q0 -12 26 -18Q20 0 26 18Q0 12 -26 18Q-20 0 -26 -18Z', i ? '#d8352b' : '#19a7a0', i ? '#dddddd' : '#ffffff'), 1, 24);
  return s + K.g(0, -122, crane(K, i ? 6 : 1), .56); }

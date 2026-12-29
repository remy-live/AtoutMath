// LE DRAPEAU DES CRABES — douze morceaux de tailles différentes, cinq motifs. En reliant à la règle les repères du bord, on découpe le drapeau en 24 carreaux égaux ; on compte ceux de chaque motif (les triangles valent des demi-carreaux), on simplifie la fraction, et le tableau donne sa lettre. Contrôle : les cinq fractions font 1.
// Les pièges : compter les morceaux au lieu des carreaux (5 morceaux sur 12 ne font pas cinq douzièmes du drapeau : aucun des cinq motifs ne tombe juste ainsi, mais la somme fait encore 1, seul le mot trahit l'erreur) ; prendre les longs triangles pour deux carreaux au lieu d'un ; oublier un morceau. Les cinq fractions se simplifient : aucune case ne reste vide.
// Unicité : verifier() calcule l'aire de chaque polygone DESSINÉ, s'assure par sondage que les morceaux pavent le drapeau sans se chevaucher, exige une somme de 1 et une seule case du tableau par motif. Aucune combinaison de ces erreurs ne donne un autre mot (essayées au dictionnaire).
import { FR, aire, crayon, etoile, exige, frac, irr, ligne, pareil, plus, RIEN, seul, suite, titre } from '../outils-6-08.mjs';
// Le drapeau fait 6 carreaux sur 4. Un morceau : [motif, sommets en carreaux].
const V = 'vague', O = 'etoile', N = 'poisson', Q = 'coquille', S = 'soleil';
const MORCEAUX = [[V, [[0, 0], [2, 2], [0, 4]]], [O, [[0, 0], [2, 0], [2, 2]]], [O, [[0, 4], [2, 2], [2, 4]]], [N, [[2, 0], [3, 0], [3, 1], [2, 1]]], [Q, [[3, 0], [4, 0], [4, 1], [3, 1]]], [S, [[2, 1], [4, 1], [4, 3], [2, 3]]], [V, [[2, 3], [4, 3], [4, 4], [2, 4]]], [O, [[4, 0], [6, 0], [6, 2]]], [N, [[4, 0], [6, 2], [4, 2]]], [O, [[4, 2], [6, 2], [6, 3], [4, 3]]], [Q, [[4, 3], [6, 3], [6, 4]]], [O, [[4, 3], [6, 4], [4, 4]]]];
const ORDRE = [V, S, N, Q, O], TABLEAU = [[5, 12, 'I'], [3, 8, 'E'], [1, 4, 'H'], [7, 24, 'C'], [1, 6, 'Y'], [1, 3, 'P'], [1, 12, 'N'], [1, 8, 'M']];
const carreaux = (m) => { const a = MORCEAUX.filter(x => x[0] === m).reduce((s, x) => s + aire(x[1]), 0); exige(Number.isInteger(a), 'un nombre entier de carreaux'); exige(irr([a, 24])[1] < 24, 'une fraction qui se simplifie'); return a; };
const dans = ([x, y], P) => { let d = false; P.forEach(([a, b], i) => { const [u, v] = P[(i + P.length - 1) % P.length]; if (b > y !== v > y && x < (u - a) * (y - b) / (v - b) + a) d = !d; }); return d; };
const case_ = (m) => seul(TABLEAU, f => pareil(f, [carreaux(m), 24]), 'la case du tableau');
const C0 = 138, FX = 128, FY = 362, px = ([x, y]) => [FX + x * C0, FY + y * C0], XC = (i) => 525 + (i - 2) * 186;
export default { nom: 'Le drapeau des crabes', reponse: 'HYMNE', dur: 3, maths: ['la fraction d’une surface, la simplifier, contrôler que la somme fait 1'], mecanisme: 'quadriller, compter, simplifier', monde: 'une île au soleil, une assemblée de crabes et son nouveau drapeau', source: '6e, chapitre 8',
  police: 'baloo-2', polices: ['sniglet'], C: { encre: '#17324a', ciel: '#ffe9a6', mer: '#2fa9bd', sable: '#f8dfac', crabe: '#ee5a3c', vague: '#a9d8f4', etoile: '#ffd977', poisson: '#ffb79e', coquille: '#fff7ea', soleil: '#bfe6a4', creme: '#fffdf4', bois: '#a9683a', corr: '#a3126a' },
  NB: { ciel: '#ffffff', mer: '#ffffff', sable: '#ffffff', crabe: '#d4d4d4', vague: '#ffffff', etoile: '#ffffff', poisson: '#ffffff', coquille: '#ffffff', soleil: '#ffffff', creme: '#ffffff', bois: '#bdbdbd' },
  consigne: 'À la règle, relie les repères qui se font face : tu obtiens des carreaux égaux. Tous les morceaux d’un même motif, réunis, font quelle fraction du drapeau ? Simplifie-la, puis écris sa lettre. Contrôle : les cinq fractions ensemble font 1.', pouce: 'Deux demi-carreaux font un carreau. Et un long triangle, combien de carreaux ?',
  verifier: () => { suite(60, i => suite(40, j => exige(MORCEAUX.filter(m => dans([(i + .513) / 10, (j + .487) / 10], m[1])).length === 1, 'les morceaux pavent le drapeau'))); exige(irr(plus(...ORDRE.map(m => [carreaux(m), 24]))).join() === '1,1', 'la somme fait 1'); return ORDRE.map(m => case_(m)[2]).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, G = 'sniglet', P = crayon(K, 4), { A, F, Fr, Fv, Fq, T, D, C } = P, n1 = K.n1;
    // ── Le ciel, le soleil, la mer, la plage. ──
    let s = K.fond(nb ? '#fff' : c('ciel')) + C(suite(16, i => K.p(`M900 120L${n1(900 + 1300 * Math.cos(i * .3927))} ${n1(120 + 1300 * Math.sin(i * .3927))}L${n1(900 + 1300 * Math.cos(i * .3927 + .19))} ${n1(120 + 1300 * Math.sin(i * .3927 + .19))}Z`, '#fff1c4', RIEN)).join(''));
    s += A('M-40 760H1090V1000H-40Z', c('mer')) + C(suite(18, i => K.p(`M${(i * 173) % 1050 - 20} ${786 + (i * 53) % 150}q18 -9 36 0t36 0`, 'none', K.o(5, 'opacity=".6"', '#bfeaf0'))).join('')) + A('M-40 946Q240 918 520 940T1090 926V1640H-40Z', c('sable'));
    s += titre(K, 70, 100, 'Le drapeau des crabes', 62, { F: G, w: 800, a: 'start', f: c('crabe'), bord: '#fffdf4', be: 13, ombre: '#17324a', dx: 4, dy: 6 });
    s += K.consigne(70, 146, 916, 180, { z: 34, w: 600, lh: 1.26, v: 'center' });
    // ── Le mât, les cordes, le drapeau. ──
    s += T(`M84 366V${FY + 4 * C0 + 44}`, 17, c('bois')) + Fr(84, 356, 16, c('etoile')) + D(`M84 ${FY + 24}H${FX}M84 ${FY + 4 * C0 - 6}H${FX}`, 7);
    s += C(K.r(FX + 9, FY + 11, 6 * C0, 4 * C0, '#17324a', 0, `${RIEN} opacity=".25"`));
    s += MORCEAUX.map(([m, L]) => K.p(ligne(L.map(px)), c(m), K.o(5))).join('');
    // Le quadrillage du corrigé, sous les motifs.
    s += K.corr(suite(5, i => K.p(`M${FX + (i + 1) * C0} ${FY}V${FY + 4 * C0}`, 'none', K.o(4, 'stroke-dasharray="12 8"', nb ? '#555' : K.ROUGE))).join('') + suite(3, i => K.p(`M${FX} ${FY + (i + 1) * C0}H${FX + 6 * C0}`, 'none', K.o(4, 'stroke-dasharray="12 8"', nb ? '#555' : K.ROUGE))).join(''));
    s += MORCEAUX.map(([m, L]) => { const a = aire(L), g = L.length === 3 ? [0, 1].map(k => (L[0][k] + L[1][k] + L[2][k]) / 3) : [0, 1].map(k => L.reduce((t, p) => t + p[k], 0) / 4), [x, y] = px(g); return K.g(x, y, motif(K, P, m), L.length === 3 && a === 1 ? .56 : m === S ? 2.1 : a >= 4 ? 1.25 : a === 1 ? .95 : .85); }).join('');
    s += D(`M${FX} ${FY}H${FX + 6 * C0}V${FY + 4 * C0}H${FX}Z`, 6);
    // Les repères du bord : un point à chaque carreau, de l'autre côté du trait.
    s += [...suite(5, i => [[FX + (i + 1) * C0, FY], [FX + (i + 1) * C0, FY + 4 * C0]]).flat(), ...suite(3, i => [[FX, FY + (i + 1) * C0], [FX + 6 * C0, FY + (i + 1) * C0]]).flat()].map(([x, y]) => K.ro(x, y, 9, '#ffffff', K.o(4.5))).join('');
    // ── Le tableau, sur une planche échouée. ──
    s += Fq(58, 956, 934, 124, c('bois'), 12) + TABLEAU.map(([a, b, l], i) => { const x = 125 + i * 114.3, y = 1018, bon = ORDRE.some(m => case_(m)[2] === l); return Fq(x - 53, y - 52, 106, 104, '#ffffff', 10, '#ffffff', 3) + frac(K, x - 22, y, a, b, 34, { w: 700 }) + K.t(x + 27, y + 2, l, 46, { w: 800 }) + (bon ? K.corr(K.ro(x + 27, y, 24, 'none', K.o(5, '', nb ? '#555' : K.ROUGE))) : ''); }).join('');
    // ── L'assemblée : chaque crabe tient son motif, au-dessus de son calcul et de sa case. ──
    s += ORDRE.map((m, i) => { const n = carreaux(m), [a, b] = irr([n, 24]), x = XC(i); return K.g(x, 1206, crabe(K, P, i)) + K.g(x, 1136, Fr(0, 0, 41, c(m)) + K.g(0, 0, motif(K, P, m), .72))
      + Fq(x - 86, 1252, 172, 104, '#ffffff', 12, '#ffffff', 3.6) + D(`M${x - 76} 1304H${x - 16}M${x + 20} 1304H${x + 78}`, 3.6) + K.t(x + 2, 1303, '=', 36, { w: 700 }) + K.corr(K.t(x - 46, 1281, n, 38, { w: 700, f: K.ROUGE }) + K.t(x - 46, 1330, 24, 38, { w: 700, f: K.ROUGE }) + K.t(x + 49, 1281, a, 38, { w: 700, f: K.ROUGE }) + K.t(x + 49, 1330, b, 38, { w: 700, f: K.ROUGE })); }).join('');
    s += K.cases(1372, { cote: 100, jeu: 86, z: 78, dessin: (x, y, k) => K.r(x, y, k, k, '#fff', 14, K.o(6.5, '', nb ? '#111' : c('crabe'))) });
    s += K.g(942, 90, K.ro(0, 0, 41, nb ? '#fff' : c('creme'), K.o(4)) + K.t(0, 2, K.n, 46, { F: G, w: 800 })) + K.points(878, 312, { pas: 41, signe: (x, y, p) => K.p(etoile(x, y, 18, 5, .5), p ? (nb ? '#111' : c('crabe')) : '#fff', K.o(3)) });
    return s + C(K.grain(.05, '#17324a')) + K.pied({ z: 21, w: 600 }); },
  etapes: ['Le quadrillage donne 24 carreaux. Vagues : 4 + 2 = 6, un quart, H. Soleil : 4, un sixième, Y. Poissons : 1 + 2 = 3, un huitième, M.', 'Coquilles : 1 + 1 = 2, un douzième, N. Étoiles : 2 + 2 + 2 + 2 + 1 = 9, trois huitièmes, E.', 'Un long triangle est la moitié d’un rectangle de 2 carreaux : il en vaut 1.', 'Contrôle : 6 + 4 + 3 + 2 + 9 = 24. Un drapeau, il ne manque plus qu’un HYMNE.'] };
/** Les cinq motifs, au trait, dans un rond de 45. */
function motif(K, P, m) { const { D, F, Fr } = P, E = K.encre; return {
  vague: () => D('M-42 -12q10 -16 21 0t21 0t21 0t21 0M-42 14q10 -16 21 0t21 0t21 0t21 0', 8, K.nb ? '#111' : '#1f6fae'),
  etoile: () => K.p(etoile(0, 3, 40, 5, .46), K.nb ? '#ffffff' : '#fff6cf', K.o(5)),
  poisson: () => K.p('M-34 0C-16 -28 16 -26 30 -2L46 -20V20L30 4C16 26 -16 28 -34 0Z', K.nb ? '#ffffff' : '#fff1ea', K.o(5)) + K.ro(-15, -4, 5, E, RIEN) + D('M2 -16Q12 0 2 16', 4),
  coquille: () => K.p('M-12 34H12L16 24C40 14 46 -12 32 -26C20 -38 -20 -38 -32 -26C-46 -12 -40 14 -16 24Z', K.nb ? '#ffffff' : '#ffd9e2', K.o(5)) + D('M0 22V-34M-8 22L-22 -28M8 22L22 -28', 4),
  soleil: () => suite(8, i => D(`M${K.n1(26 * Math.cos(i * .7854))} ${K.n1(26 * Math.sin(i * .7854))}L${K.n1(40 * Math.cos(i * .7854))} ${K.n1(40 * Math.sin(i * .7854))}`, 6)).join('') + K.ro(0, 0, 18, K.nb ? '#ffffff' : '#ffe36e', K.o(5)) }[m](); }
/** Un crabe, le ventre en (0, 40), qui lève son panneau ; i : son caractère. */
function crabe(K, P, i) { const { D, F, Fr, Fv, T } = P, c = K.c, f = i % 2 ? (K.nb ? '#ffffff' : '#f47c4d') : c('crabe'), E = K.encre;
  let s = D('M-44 20L-72 34M-46 8L-78 14M44 20L72 34M46 8L78 14', 7) + T('M-46 -2C-68 -14 -70 -40 -58 -58', 9, f) + T('M46 -2C68 -14 70 -40 58 -58', 9, f);
  s += [-1, 1].map(k => K.g(k * 56, -74, F('M-4 18C-24 14 -28 -12 -14 -26C-12 -14 -6 -8 2 -8C6 -16 10 -22 16 -26C28 -8 22 16 4 18Z', f), .92, k * 14, k * .92)).join('');
  s += F('M-56 14C-56 -20 -30 -28 0 -28S56 -20 56 14C40 40 -40 40 -56 14Z', f) + K.ro(-18, -8, 11, '#fff', K.o(3)) + K.ro(18, -8, 11, '#fff', K.o(3)) + K.ro(-18 + [0, 3, -3, 4, 0][i], -8 + [-4, 0, 0, 0, 3][i], 5.4, E, RIEN) + K.ro(18 + [0, 3, -3, 4, 0][i], -8 + [-4, 0, 0, 0, 3][i], 5.4, E, RIEN);
  return s + D(['M-14 14Q0 26 14 14', 'M-12 18H12', 'M-14 20Q0 8 14 20', 'M-12 14Q0 24 12 14', 'M-12 17q6 -7 12 0t12 0'][i], 4.4); }

// LES BONDS — le labyrinthe à sauts : le chiffre d'une feuille dit la longueur du bond, tout droit. Le piège : compter la feuille d'où l'on part. Un seul chemin mène à la libellule, et il s'arrête sur cinq feuilles.
const n = 6, M = ['322151', '444123', '242313', '211341', '434444', '244323'], DEPART = 30, BUT = 11;
const L = ['RETAOC', 'MANIL·', 'OSUPEK', 'KAORDT', 'NLIEAS', '·CKOUP'], D = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const bonds = (p) => D.map(([d, e]) => [p % n + d * M[p / n | 0][p % n], (p / n | 0) + e * M[p / n | 0][p % n]]).filter(([x, y]) => x >= 0 && y >= 0 && x < n && y < n).map(([x, y]) => y * n + x);
// tous les chemins qui ne repassent pas deux fois sur la même feuille, quelle que soit leur longueur
const chemins = () => { const S = [], va = (P) => { for (const m of bonds(P.at(-1))) { if (m === BUT) S.push(P.slice(1)); else if (!P.includes(m)) va([...P, m]); } }; va([DEPART]); return S; };
const feuille = (K, x, y, r, a = -132) => K.g(x, y, K.p(`M${K.n1(r * .2)} ${K.n1(-r * .98)}A${r} ${r} 0 1 1 ${K.n1(-r * .2)} ${K.n1(-r * .98)}L0 ${K.n1(-r * .6)}Z`, '#fff', K.o(3)), 1, a);
const fleur = (K, x, y, l) => K.g(x, y, K.suite(8, i => K.g(0, 0, K.ov(0, -15, 6.6, 9, K.c('rose'), K.o(1.8)), 1, i * 45)).join('') + K.ro(0, 0, 15, '#fff', K.o(1.8)) + K.t(0, 1, l, 24, { w: 800 }));
const libellule = (K, x, y, k, a = 0) => K.g(x, y, [[-34, -10, 14], [-31, 9, -12], [34, -10, -14], [31, 9, 12]].map(([X, Y, b]) => K.g(X * .52, Y * .7 - 6, K.ov(X * .5, 0, 20, 6.6, K.c('jaune'), K.o(2.4)), 1, b)).join('') + K.p('M0 -8V34', 'none', K.o(7)) + K.p('M0 0V30', 'none', `stroke="${K.nb ? '#fff' : K.c('rouge')}" stroke-width="3" stroke-dasharray="6 4"`) + K.ov(0, -8, 6.4, 9, K.c('rouge'), K.o(2.4)) + K.ro(-4.6, -19, 5, '#fff', K.o(2.2)) + K.ro(4.6, -19, 5, '#fff', K.o(2.2)), k, a);
const grenouille = (K, x, y, k) => K.g(x, y, K.p('M-30 16C-46 12 -46 -8 -28 -10C-22 -30 22 -30 28 -10C46 -8 46 12 30 16C16 26 -16 26 -30 16Z', '#fff', K.o(3 / k)) + K.ro(-15, -24, 10, '#fff', K.o(3 / k)) + K.ro(15, -24, 10, '#fff', K.o(3 / k)) + K.ro(-14, -24, 4, K.encre, '') + K.ro(16, -24, 4, K.encre, '') + K.p('M-20 0Q0 14 20 0', 'none', K.o(3 / k)) + K.ov(-25, 2, 4.6, 3, K.c('rouge'), 'stroke="none"') + K.ov(25, 2, 4.6, 3, K.c('rouge'), 'stroke="none"'), k);
export default { nom: 'Les bonds', reponse: 'KOALA', dur: 2, maths: ['repérage', 'logique'], mecanisme: 'le labyrinthe à sauts', h: 540, source: 'nouveau',
  intro: 'Le chiffre de la feuille donne la longueur du bond, vers le haut, le bas, la gauche ou la droite. En six bonds, la grenouille tient sa libellule.', pouce: 'Il n’y a que deux premiers bonds possibles. L’un des deux ne mène à rien : essaie-le vite.',
  verifier: () => { const S = chemins(); if (S.length !== 1) throw new Error(S.length + ' chemins'); return S[0].map(p => L[p / n | 0][p % n]).join(''); },
  image: (K) => K.ico('koala', 0, 0, 104), marque: (K, i) => K.mq(i + 1),
  decor: (K) => { const o = K.o(4), b = '#fff'; return K.ro(18, -140, 90, K.c('jaune'), 'stroke="none"') + K.ov(10, -14, 128, 15, b, o) + K.p('M-112 -8Q10 12 134 -8', 'none', K.o(2.4))
    // roseaux
    + [[-136, -196, 6], [-118, -150, -5], [142, -170, -6]].map(([x, h, d]) => K.p(`M${x} 0Q${x + d} ${h / 2} ${x + d} ${h}`, 'none', K.o(3.4)) + K.r(x + d - 6, h, 12, 44, K.encre, 6, K.o(2)) + K.p(`M${x + d} ${h}v-14`, 'none', K.o(3))).join('')
    // la grenouille, ramassée avant le bond
    + K.p('M66 -26C116 -30 116 -96 70 -96C40 -96 30 -60 44 -30Z', b, o) + K.p('M-46 -26C-96 -30 -96 -96 -50 -96C-20 -96 -10 -60 -24 -30Z', b, o) + K.p('M-48 -90C-56 -132 -34 -152 10 -152C54 -152 76 -132 68 -90C62 -50 44 -26 10 -26C-24 -26 -42 -50 -48 -90Z', b, o) + K.p('M-22 -74C-16 -44 36 -44 42 -74', 'none', K.o(2.6)) + K.hach([[50, -76], [66, -84], [52, -40], [38, -36]], 5, 1.4)
    + [-24, 44].map((x, i) => K.ro(x, -158, 25, b, o) + K.ro(x + 6, -160, 9.5, K.encre, '') + K.ro(x + 9, -164, 3, '#fff', '')).join('') + K.p('M-36 -112Q10 -78 56 -112', 'none', K.o(4)) + K.ov(-36, -102, 8, 5, K.c('rouge'), 'stroke="none"') + K.ov(56, -102, 8, 5, K.c('rouge'), 'stroke="none"') + K.p('M4 -132h.1M16 -132h.1', 'none', K.o(4.6))
    + K.p('M-58 -26h-22M-52 -22l-20 9M-58 -30l-20 -7M78 -26h22M72 -22l20 9M78 -30l20 -7M-14 -30l-10 12M-8 -28v14M-2 -30l8 12M22 -30l-8 12M28 -28v14M34 -30l10 12', 'none', K.o(3.6)) + libellule(K, 104, -218, .82, 34); },
  dessin: (K) => { const u = 83, X = 8, Y = 10, c = (p) => [X + (p % n + .5) * u, Y + ((p / n | 0) + .5) * u];
    let s = K.r(X - 6, Y - 6, u * n + 12, u * n + 12, K.nb ? '#fff' : K.c('eau'), 34, K.o(4));
    for (let p = 0; p < n * n; p++) { const [x, y] = c(p), a = -132 + (p * 67) % 5 * 7 - 14, l = L[p / n | 0][p % n]; s += feuille(K, x, y, 37.5, a);
      if (p === BUT) { s += libellule(K, x, y + 1, .76, 24); continue; }
      s += K.t(x - (p === DEPART ? 14 : 12), y - 10, M[p / n | 0][p % n], 35, { w: 800 }) + (p === DEPART ? grenouille(K, x + 13, y + 18, .62) : fleur(K, x + 16, y + 16, l)); }
    // l'exemple : une feuille marquée 2, un bond vers le haut, un bond vers la droite
    const e = 36, f = (x, y) => [21 + x * e, 40 + y * e], B = f(0, 2); let q = [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]].map(([x, y]) => K.g(...f(x, y), K.ro(0, 0, 15, '#fff', K.o(2.8)))).join('') + K.t(B[0], B[1] + 2, 2, 24, { w: 800 });
    const arc = (x, y, a, b, X2, Y2) => K.p(`M${x} ${y}Q${a} ${b} ${X2} ${Y2}`, 'none', K.o(3.2)) + K.g(X2, Y2, K.p('M0 0L-11 -5L-10 6Z', K.encre, K.o(1.5)), 1, Math.atan2(Y2 - b, X2 - a) * 180 / Math.PI);
    q += arc(B[0] + 11, B[1] - 14, 59, 78, f(0, 0)[0] + 16, f(0, 0)[1] + 8) + arc(B[0] + 11, B[1] + 14, B[0] + 38, B[1] + 48, f(2, 2)[0] - 5, f(2, 2)[1] + 18);
    const S = chemins()[0], T = [DEPART, ...S, BUT];
    s += K.corr(T.slice(1).map((p, i) => { const [x, y] = c(T[i]), [a, b] = c(p), v = x === a, z = 26; return `<path d="M${x} ${y}Q${(x + a) / 2 + (v ? z : 0)} ${(y + b) / 2 - (v ? 0 : z)} ${a} ${b}" fill="none" ${K.rouge.replace('"6"', '"4.5"')} stroke-dasharray="1 9"/>`; }).join('') + S.map(p => K.ro(c(p)[0] + 16, c(p)[1] + 16, 20, 'none', K.rouge.replace('"6"', '"5"'))).join(''));
    return s + K.exemple(527, 164, 113, 166, q); },
  etapes: ['La grenouille part de la feuille 2, en bas à gauche. Vers la droite, elle finit toujours par tourner en rond ; vers le haut, elle avance.', `Un seul chemin mène à la libellule. Il se pose sur les fleurs ${chemins()[0].map(p => L[p / n | 0][p % n]).join(', ')}.`] };

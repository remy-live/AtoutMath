// LE MOT DANS LES MURS — la figure et le fond. Sept immeubles noirs sans queue ni tête ; le mot est dans le blanc, entre eux, ouvert en haut et en bas : l'œil doit basculer. Les fenêtres
// allumées retiennent le regard sur le noir, et c'est le piège. verifier() part des immeubles : il sépare les blancs, regarde quinze points de chacun, et n'y reconnaît qu'une lettre.
const L = 104, T = 35, E = 20, B = 22, HT = 422, M = 176, X = (i) => B + i * (L + E), CO = 25, R = 46; // une lettre, son trait, l'écart, les deux murs du bord, la hauteur, la barre du milieu ; les toits montent plus ou moins haut : un bord bien droit dirait trop vite le mot
const q = (x, y, a, b, X, Y) => Array.from({ length: 9 }, (_, i) => { const t = (i + 1) / 9, u = 1 - t; return [u * u * x + 2 * u * t * a + t * t * X, u * u * y + 2 * u * t * b + t * t * Y]; }); // un quart de tour, pour le bas du U
const [f, l, u, t, e] = [0, 1, 2, 3, 4].map(X);
const MURS = [
  [[0, -6], [f, -6], [f, HT], [0, HT]],
  [[f + L, -22], [l, -22], [l, HT], [f + T, HT], [f + T, M + T], [f + L - CO, M + T], [f + L - CO, M], [f + T, M], [f + T, T], [f + L, T]],
  [[l + T, -10], [l + T + 34, -10], [l + T + 34, -22], [l + T + 62, -22], [l + T + 62, -10], [u, -10], [u, HT - R], ...q(u, HT - R, u, HT, u + R, HT), [l + L, HT], [l + L, HT - T], [l + T, HT - T]],
  [[u + T, -25], [u + L - T, -25], [u + L - T, HT - T - 17], ...q(u + L - T, HT - T - 17, u + L - T, HT - T, u + L - T - 17, HT - T), [u + T + 17, HT - T], ...q(u + T + 17, HT - T, u + T, HT - T, u + T, HT - T - 17)],
  [[u + L, -14], [t, -14], [t, T], [t + (L - T) / 2, T], [t + (L - T) / 2, HT], [u + L - R, HT], ...q(u + L - R, HT, u + L, HT, u + L, HT - R)],
  [[t + L, -25], [e, -25], [e, HT], [t + (L + T) / 2, HT], [t + (L + T) / 2, T], [t + L, T]],
  [[e + L, -12], [e + L + B, -12], [e + L + B, HT], [e + L, HT], [e + L, HT - T], [e + T, HT - T], [e + T, M + T], [e + L - CO, M + T], [e + L - CO, M], [e + T, M], [e + T, T], [e + L, T]]];
const LARGEUR = e + L + B;
// L'exemple : un H, entre quatre murs. Dans le même style, en petit.
const hx = 30, hl = 150, ht = 34, hh = 170, hm = 68, H4 = [[[0, 0], [hx, 0], [hx, hh], [0, hh]], [[hx + ht, 0], [hx + hl - ht, 0], [hx + hl - ht, hm], [hx + ht, hm]], [[hx + ht, hm + ht], [hx + hl - ht, hm + ht], [hx + hl - ht, hh], [hx + ht, hh]], [[hx + hl, 0], [2 * hx + hl, 0], [2 * hx + hl, hh], [hx + hl, hh]]];
const dans = (P, x, y) => { let d = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [c, g] = P[j]; if ((b > y) !== (g > y) && x < (c - a) * (y - b) / (g - b) + a) d = !d; } return d; };
// Les lettres bâton sur trois colonnes et cinq lignes, sans les obliques : toutes celles qu'un tel mur peut écrire.
const LETTRES = { A: '111101111101101', B: '110101110101110', C: '111100100100111', D: '110101101101110', E: '111100110100111', F: '111100110100100', G: '111100101101111', H: '101101111101101', I: '010010010010010', J: '001001001101111', L: '100100100100111', O: '111101101101111', P: '111101111100100', R: '111101110101101', S: '111100111001111', T: '111010010010010', U: '101101101101111', Y: '101101111010010' };
/** Le mot écrit dans le blanc : les colonnes toutes noires séparent les lettres ; dans chacune, quinze points disent où c'est blanc. */
const lire = (P, large, haut, m, tr) => { const noir = (x, y) => P.some(p => dans(p, x, y)), Z = []; let a = null; for (let x = .5; x < large; x++) { let plein = true; for (let y = 2.5; y < haut && plein; y += 4) plein = noir(x, y); if (!plein && a === null) a = x; if (plein && a !== null) { Z.push([a, x]); a = null; } }
  return Z.map(([a, b]) => { const s = [tr / 2, (m) / 2 + tr / 2, m + tr / 2, (m + haut) / 2, haut - tr / 2].map(y => [a + tr / 2, (a + b) / 2, b - tr / 2].map(x => noir(x, y) ? '0' : '1').join('')).join(''), R = Object.keys(LETTRES).filter(c => LETTRES[c] === s); if (R.length !== 1) throw new Error('illisible : ' + s); return R[0]; }).join(''); };
/** Les fenêtres allumées d'un immeuble : là où elles tiennent, et pas toutes. */
const fenetres = (K, P, g, dx = 20, dy = 31, a = 7, b = 11, part = .5) => { const h = K.alea(g), xs = P.map(p => p[0]), ys = P.map(p => p[1]); let s = ''; for (let y = Math.min(...ys) + 12; y < Math.max(...ys); y += dy) for (let x = Math.min(...xs) + 7; x < Math.max(...xs); x += dx) { const tient = [[-5, -7], [a + 5, -7], [-5, b + 7], [a + 5, b + 7]].every(([i, j]) => dans(P, x + i, y + j)); if (h() < part && tient) s += K.r(x, y, a, b, K.c('jaune'), 1, 'stroke="none"'); } return s; };
export default { nom: 'Les murs qui parlent', reponse: 'FLUTE', dur: 2, maths: ['observation', 'formes'], mecanisme: 'la figure et le fond', h: 571, source: 'nouveau',
  intro: 'Quels drôles d’immeubles, sans queue ni tête ! L’architecte sourit : « Tu regardes les murs. Moi, j’ai surtout dessiné ce qu’il y a entre eux. »', pouce: 'Recule, plisse les yeux, et ne regarde plus que le blanc.',
  verifier: () => { if (lire(H4, 2 * hx + hl, hh, hm, ht) !== 'H') throw new Error('exemple'); return lire(MURS, LARGEUR, HT, M, T); },
  image: (K) => K.ico('flute', 0, 0, 100),
  decor: (K) => { const o = K.o(4), b = '#fff', E = K.encre; // le chat sur le toit, devant la lune
    return K.ro(14, -150, 96, K.c('jaune'), K.o(4)) + K.ro(58, -196, 12, K.c('paille'), K.o(2.4)) + K.ro(72, -128, 17, K.c('paille'), K.o(2.4)) + K.ro(-24, -206, 9, K.c('paille'), K.o(2.4))
      + K.p('M-150 -2L-60 -62H112L150 -2Z', b, o) + K.p('M-128 -17H140M-106 -32H131M-83 -47H121', 'none', K.o(2.4)) + K.p('M-96 -17v15M-50 -17v15M-4 -17v15M42 -17v15M88 -17v15M-72 -32v15M-26 -32v15M20 -32v15M66 -32v15M112 -32v15M-48 -47v15M-2 -47v15M44 -47v15M90 -47v15M-26 -62v15M20 -62v15M66 -62v15', 'none', K.o(2.4))
      + K.r(74, -118, 40, 60, b, 0, o) + K.r(68, -128, 52, 13, K.c('rouge'), 2, o) + K.p('M74 -98h40M74 -78h40M94 -115v17M84 -98v20M104 -98v20M94 -78v20', 'none', K.o(2.2))
      + K.p('M-34 -62C-42 -92 -30 -120 -14 -132C-26 -140 -28 -156 -22 -166L-24 -186L-8 -176C-2 -178 6 -178 12 -176L26 -187L26 -166C32 -154 28 -140 16 -132C32 -118 40 -90 34 -62Z', E, K.o(3)) + K.p('M30 -66C58 -62 66 -82 56 -96C50 -104 42 -98 46 -92', 'none', K.o(9)) + K.p('M-10 -158h.1M12 -158h.1', 'none', `stroke="${K.nb ? '#fff' : K.c('jaune')}" stroke-width="9" stroke-linecap="round"`) + K.p('M-10 -160v5M12 -160v5', 'none', K.o(3)); },
  dessin: (K) => { const mur = (P, x, y, k = 1) => K.poly(P.map(([a, b]) => [x + a * k, y + b * k]), K.encre, 'stroke="none"'), ex = .5; const Y = 148, x0 = (640 - LARGEUR) / 2;
    let s = K.exemple(140, 4, 360, 104, H4.map((P, i) => mur(P, 36, 10, ex) + K.g(36, 10, fenetres(K, P, 40 + i, 24, 32, 9, 13, .6), ex)).join('') + K.fleche(162, 52, 196, 52, 3.8, 12)
      + H4.map(P => K.poly(P.map(([a, b]) => [222 + a * ex, 10 + b * ex]), K.nb ? '#ddd' : '#c9cfe0', 'stroke="none"')).join('') + K.p(`M${222 + hx * ex} 10h${ht * ex}v${hm * ex}h${(hl - 2 * ht) * ex}v${-hm * ex}h${ht * ex}v${hh * ex}h${-ht * ex}v${-(hh - hm - ht) * ex}h${-(hl - 2 * ht) * ex}v${(hh - hm - ht) * ex}h${-ht * ex}Z`, K.c('jaune'), K.o(3)));
    s += K.corr(K.r(x0 + 2, Y, LARGEUR - 4, HT - 1, '#ff9d8d', 0, 'stroke="none"')) + MURS.map((P, i) => mur(P, x0, Y) + K.g(x0, Y, fenetres(K, P, i + 3))).join('');
    return s; },
  etapes: ['On oublie les immeubles noirs, et l’on regarde le blanc qui reste entre eux.', 'De gauche à droite, le blanc dessine cinq lettres, hautes et étroites : F, L, U, T, E. Leurs bords du haut et du bas ne sont pas tracés : c’est ce qui trompe l’œil.', 'Une fois qu’on a vu le mot, on ne voit plus que lui !'] };

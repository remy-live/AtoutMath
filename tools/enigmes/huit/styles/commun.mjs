// UNE MÊME ÉNIGME, DIX STYLES. Rémy, 25 décembre : « Propose moi plusieurs styles pour une même énigmes en plat en moderne fais en une dizaine ».
// L'énigme est « Les cubes de bois » (cabane/01.mjs) : mêmes piles, même tableau, même réponse. Seul le dessin change.
export * from '../dessins.mjs'; import { W, H, n1, suite, t, poly, clair, fonce } from '../dessins.mjs';
// L'énigme témoin, la même pour tous les styles : « Les cubes de bois », en piles de l'arrière vers l'avant.
const P1 = { phrase: 'Combien y a-t-il de cubes dans chaque construction ? Le tableau change ce nombre en lettre.', pouce: 'Des cubes sont cachés : sous un cube posé en hauteur, il y en a toujours un autre.', donnees: { con: [[[3, 2], [2, 1]], [[3, 1, 1], [1, 1, 0]], [[2, 2, 2], [1, 1, 1]], [[4, 2], [2, 2], [1, 0]], [[3, 3], [2, 1], [1, 0]]] } };
export const PHRASE = P1.phrase.replace(/ ([?:!;])/g, '\u00a0$1'), POUCE = P1.pouce, TAB = Object.entries({ 5: 'S', 6: 'I', 7: 'U', 8: 'O', 9: 'V', 10: 'E', 11: 'R', 12: 'T', 13: 'L', 14: 'N' });
export const envers = (x, y, z, f, F, w = 500) => `<g transform="rotate(180 ${x} ${y})">${t(x, y, POUCE, z, f, F, w)}</g>`;
// ─── Les piles, en perspective cavalière à 30 degrés ───
const tourne = M => M[0].map((_, j) => M.map(l => l[j]).reverse());
/** On tourne la construction jusqu'à voir le dessus de chaque pile : rien de caché que le bas des piles. */
const vue = (M) => { let best = null, sc = -1; let T = M; for (let q = 0; q < 4; q++) { let s = 0; T.forEach((l, y) => l.forEach((h, x) => { if (!h) return; let k = 1, cache = 0; while (T[y + k]?.[x + k] !== undefined) { if (T[y + k][x + k] >= h + k) cache = 1; k++; } const a = T[y]?.[x + 1] || 0, b = T[y + 1]?.[x] || 0; s += cache ? -20 : 0; s -= Math.max(0, a - h) + Math.max(0, b - h); })); if (s > sc || best === null) { sc = s; best = T; } T = tourne(T); } return best; };
export const CON = P1.donnees.con.map(vue), NB = CON.map(m => m.flat().reduce((a, b) => a + b, 0));
export const iso = (x, y, z, s) => [(x - y) * s * .866, (x + y) * s * .5 - z * s];
export const teinteDe = (x, y, z, n) => (x + 2 * y + 3 * z + (x * y * z) % 2) % n;
/** Dessine la construction i, posée sur (cx, cy) : cy est le bas de l'image. peins(faces, couleur, x, y, z) : faces.T, .L, .R sont des contours. */
export const pile = (i, cx, cy, s, peins, n = 5) => { const M = CON[i], ny = M.length, nx = M[0].length, x0 = -ny * s * .866, x1 = nx * s * .866, mx = (x0 + x1) / 2, by = (nx + ny) * s * .5, L = []; M.forEach((l, y) => l.forEach((h, x) => { for (let z = 0; z < h; z++) L.push([x, y, z]); })); L.sort((a, b) => a[0] + a[1] - b[0] - b[1] || a[2] - b[2]); const q = (x, y, z) => { const [a, b] = iso(x, y, z, s); return [a + cx - mx, b + cy - by]; };
  return L.map(([x, y, z]) => peins({ T: [q(x, y, z + 1), q(x + 1, y, z + 1), q(x + 1, y + 1, z + 1), q(x, y + 1, z + 1)], L: [q(x, y + 1, z + 1), q(x + 1, y + 1, z + 1), q(x + 1, y + 1, z), q(x, y + 1, z)], R: [q(x + 1, y, z + 1), q(x + 1, y + 1, z + 1), q(x + 1, y + 1, z), q(x + 1, y, z)] }, teinteDe(x, y, z, n), x, y, z)).join(''); };
/** La plaque sous la construction : son contour au sol, élargi. */
export const socle = (i, cx, cy, s, m = .35) => { const M = CON[i], ny = M.length, nx = M[0].length, mx = (nx - ny) * s * .866 / 2, by = (nx + ny) * s * .5, q = (x, y) => { const [a, b] = iso(x, y, 0, s); return [a + cx - mx, b + cy - by]; }; return [q(-m, -m), q(nx + m, -m), q(nx + m, ny + m), q(-m, ny + m)]; };
/** Trois tons d'une même couleur : dessus clair, gauche moyen, droite foncée. */
export const tons = (C, o = '', a = .28, b = .24) => (F, k) => poly(F.T, clair(C[k], a), o) + poly(F.L, C[k], o) + poly(F.R, fonce(C[k], b), o);
export const LIEU = [[270, 560], [780, 560], [525, 800], [270, 1050], [780, 1050]];

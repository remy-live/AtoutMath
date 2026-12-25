// LES OUTILS DU MARCHÉ — l'auvent rayé, le cageot, l'ardoise, les fanions, les pavés… Des formes simples au contour net.
import { alea, n1, suite } from '../kit.mjs';
/** La couleur d'une rayure : un gris clair sur la photocopie, une vraie couleur dans l'autre livre. */
export const raye = (K, f = 'rouge') => K.nb ? '#dcdcdc' : K.c(f);
/** Un trait de décor : gris sur la photocopie, brun en couleurs. Il ne concurrence jamais ce qu'il faut lire. */
export const doux = (K, e = 2, c = '#a98352') => `stroke="${K.nb ? '#8f8f8f' : c}" stroke-width="${e}" stroke-linecap="round" stroke-linejoin="round"`;
/** L'auvent d'un étal : n pans rayés, un feston en bas ; e : ce qu'il rentre en haut. Le feston descend de b × 0,42 sous y + h. */
export const auvent = (K, x, y, w, h, n, f = 'rouge', e = 14) => { const b = w / n, t = (w - 2 * e) / n; return suite(n, i => K.p(`M${n1(x + e + i * t)} ${n1(y)}H${n1(x + e + (i + 1) * t)}L${n1(x + (i + 1) * b)} ${n1(y + h)}a${n1(b / 2)} ${n1(b * .42)} 0 0 1 ${n1(-b)} 0Z`, i % 2 ? '#fff' : raye(K, f), K.o(2.8))).join('') + K.r(x + e - 6, y - 4, w - 2 * e + 12, 9, K.c('bois'), 4, K.o(2.6)); };
/** Un cageot vu de face : des lattes, deux montants, quatre clous. */
export const cageot = (K, x, y, w, h, n = 2, f = 'bois') => { const e = h / (n + (n - 1) * .24); return suite(n, i => K.r(x, y + i * e * 1.24, w, e, K.c(f), 2, K.o(2.6))).join('') + [x + 5, x + w - 17].map(X => K.r(X, y - 3, 12, h + 3, K.c(f), 2, K.o(2.4)) + suite(n, i => K.ro(X + 6, y + (i * 1.24 + .5) * e, 1.9, K.encre, '')).join('')).join(''); };
/** Une ardoise dans son cadre de bois ; en couleurs elle est sombre, donc on y écrit avec craie(K). (x, y) : le coin. */
export const craie = (K) => K.nb ? K.encre : '#ffffff';
export const ardoise = (K, x, y, w, h, e = 9) => K.r(x, y, w, h, K.c('bois'), 7, K.o(3)) + [[0, 0], [w, 0], [0, h], [w, h]].map(([a, b]) => K.li(x + a, y + b, x + a + (a ? -e : e), y + b + (b ? -e : e), 2)).join('') + K.r(x + e, y + e, w - 2 * e, h - 2 * e, K.nb ? '#fff' : '#33524c', 3, K.o(2.6));
/** Une corde de fanions de (x, y) à (X, Y) qui pend de c : un fanion sur deux est rayé ; L : les fanions qu'on garde. */
export const fanions = (K, x, y, X, Y, n, c = 14, z = 20, L = suite(n, i => i)) => { const P = t => [x + (X - x) * t, y + (Y - y) * t + 4 * c * t * (1 - t)]; return K.p(`M${n1(x)} ${n1(y)}Q${n1((x + X) / 2)} ${n1((y + Y) / 2 + 2 * c)} ${n1(X)} ${n1(Y)}`, 'none', K.o(2.6)) + L.map(i => { const [a, b] = P((i + .5) / n), k = z * .5; return K.poly([[a - k, b - 1], [a + k, b - 1], [a, b + z * 1.05]], i % 2 ? '#fff' : raye(K, K.ORDRE[i % 6]), K.o(2.2)); }).join(''); };
/** Des pavés dans un cadre : des arceaux semés (n : leur densité, c : leur gris sur la photocopie). */
export const paves = (K, x, y, w, h, p = 26, g = 1, n = .5, c = '#8f8f8f') => { const q = alea(g); let d = ''; for (let j = 0, Y = y + p * .7; Y < y + h - 2; j++, Y += p * .62) for (let X = x + (j % 2 ? p / 2 : 0); X + p <= x + w + .5; X += p) if (q() < n) d += `M${n1(X + 2)} ${n1(Y)}q${n1(p / 2 - 2)} ${n1(-p * .5)} ${n1(p - 4)} 0`; return K.p(d, 'none', doux(K, 1.8).replace('#8f8f8f', c)); };
/** Une étiquette de prix piquée : un rectangle au coin coupé et son trou. (x, y) : le centre. */
export const prix = (K, x, y, s, z = 26, w = 100, f = '#fff') => { const h = z * 1.55, X = x - w / 2, Y = y - h / 2; return K.p(`M${n1(X + 12)} ${n1(Y)}H${n1(X + w)}V${n1(Y + h)}H${n1(X + 12)}L${n1(X)} ${n1(Y + h / 2)}Z`, f, K.o(2.6)) + K.ro(X + 13, y, 3, K.encre, '') + K.t(x + 7, y + 1, s, z, { w: 700 }); };
/** Des planches couchées : le devant d'un comptoir. */
export const comptoir = (K, x, y, w, h, n = 2, f = 'bois') => K.r(x, y, w, h, K.c(f), 3, K.o(3)) + suite(n - 1, i => K.li(x, y + h * (i + 1) / n, x + w, y + h * (i + 1) / n, 2)).join('');

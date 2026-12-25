// LES ACCESSOIRES DU CIRQUE — ce que plusieurs pages dessinent : fanions, étoiles, chapiteau, ballon, ampoules, pastille, bord de piste.
/** Un trait de décor : gris sur la photocopie, violet pâle en couleurs. Il ne concurrence jamais ce qu'il faut lire. */
export const doux = (K, e = 2, c = '#a78bc9') => `stroke="${K.nb ? '#8f8f8f' : c}" stroke-width="${e}" stroke-linecap="round" stroke-linejoin="round"`;
/** Une rayure sur deux : gris très clair sur la photocopie, la couleur dans le livre. */
export const raie = (K, i, c = 'rouge') => i % 2 ? '#fff' : K.nb ? '#dcdcdc' : K.c(c);
/** Une étoile à cinq branches. */
export const etoile = (K, x, y, r, f = '#fff', o = K.o(2.6)) => K.poly(K.suite(10, i => { const q = i % 2 ? r * .45 : r, a = (i * 36 - 90) * Math.PI / 180; return [x + q * Math.cos(a), y + q * Math.sin(a)]; }), f, o);
/** Une guirlande de n fanions, de (x, y) à (X, Y), qui pend de c. */
export const fanions = (K, x, y, X, Y, n, c = 18, h = 26) => { const q = t => [x + (X - x) * t, y + (Y - y) * t + 4 * c * t * (1 - t)]; return K.p(`M${x} ${y}Q${(x + X) / 2} ${(y + Y) / 2 + 2 * c} ${X} ${Y}`, 'none', K.o(2.6)) + K.suite(n, i => { const a = q((i + .1) / n), b = q((i + .9) / n), m = q((i + .5) / n); return K.poly([a, b, [m[0], m[1] + h]], K.nb ? (i % 2 ? '#fff' : '#d6d6d6') : K.ci(i), K.o(2.3)); }).join(''); };
/** Un chapiteau rayé vu de face, posé sur y, large de w, haut de h (le drapeau dépasse). */
export const chapiteau = (K, x, y, w, h, n = 6) => { const m = y - h * .46, b = w * .43, s = y - h * .9; let r = ''; for (let i = 0; i < n; i++) { const a = i / n, c = (i + 1) / n; r += K.poly([[x - b + 2 * b * a, m], [x - b + 2 * b * c, m], [x - b + 2 * b * c, y], [x - b + 2 * b * a, y]], raie(K, i), K.o(2.4)) + K.poly([[x, s], [x - w / 2 + w * a, m], [x - w / 2 + w * c, m]], raie(K, i + 1), K.o(2.4)); } const f = w / (n * 1.5); r += K.p(`M${x - w / 2} ${m}` + K.suite(Math.round(n * 1.5), () => `q${K.n1(f / 2)} ${K.n1(f * .95)} ${K.n1(f)} 0`).join('') + 'Z', K.c('jaune'), K.o(2.4)); return r + K.p(`M${x - w * .11} ${y}C${x - w * .1} ${y - h * .2} ${x - w * .04} ${y - h * .27} ${x} ${y - h * .33}C${x + w * .04} ${y - h * .27} ${x + w * .1} ${y - h * .2} ${x + w * .11} ${y}Z`, K.nb ? '#8d8d8d' : K.c('nuit'), K.o(2.6)) + K.li(x, s, x, y - h * 1.06, 3) + K.p(`M${x} ${y - h * 1.06}q${w * .08} ${-h * .04} ${w * .15} ${h * .03}q${-w * .07} ${h * .04} ${-w * .15} ${h * .04}Z`, K.c('jaune'), K.o(2.2)); };
/** Un ballon rayé. */
export const ballon = (K, x, y, r, a = -18, c = 'bleu') => K.g(x, y, K.ro(0, 0, r, '#fff', K.o(3)) + K.p(`M0 ${-r}Q${-r * .75} 0 0 ${r}Q${r * .75} 0 0 ${-r}Z`, raie(K, 0, c), K.o(2.4)) + K.p(`M${K.n1(-r * .5)} ${K.n1(-r * .866)}Q${-r * 1.02} 0 ${K.n1(-r * .5)} ${K.n1(r * .866)}M${K.n1(r * .5)} ${K.n1(-r * .866)}Q${r * 1.02} 0 ${K.n1(r * .5)} ${K.n1(r * .866)}`, 'none', K.o(2)), 1, a);
/** Une ampoule de fête, et une rangée d'ampoules. */
export const ampoule = (K, x, y, r = 5) => K.ro(x, y, r, K.c('jaune'), K.o(2));
export const ampoules = (K, x, y, X, Y, n, r = 5) => K.suite(n, i => ampoule(K, x + (X - x) * i / (n - 1), y + (Y - y) * i / (n - 1), r)).join('');
/** Un rond de lettre avec son anneau : la lettre se lit, l'anneau dit « on peut tomber dessus ». */
export const pastille = (K, x, y, s, r = 21, f = 'creme') => K.ro(x, y, r, K.c(f), K.o(2.8)) + K.t(x, y + 1, s, r * 1.32, { w: 800 });
/** Un point exact à viser : noir, cerclé de blanc. */
export const point = (K, x, y, r = 4.6) => K.ro(x, y, r + 3.6, '#fff', '') + K.ro(x, y, r, K.encre, '');
/** Un bord de piste : des blocs de couleur entre deux chemins fermés d, de largeur e. */
export const bord = (K, d, e = 22, c = 'rouge', pas = 34) => K.p(d, 'none', `stroke="${K.encre}" stroke-width="${e + 6}"`) + K.p(d, 'none', `stroke="#fff" stroke-width="${e}"`) + K.p(d, 'none', `stroke="${raie(K, 0, c)}" stroke-width="${e}" stroke-dasharray="${pas} ${pas}"`);

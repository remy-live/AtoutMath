// LES GUIRLANDES — la lettre qui manque dans une suite de l’alphabet. Le piège : la troisième recule, la quatrième saute une lettre sur deux, la cinquième fait les deux.
const ABC = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'], GUIRLANDES = [['C', '', 'E', 'F', 'G'], ['', 'B', 'C', 'D', 'E'], ['Q', 'P', 'O', '', 'M'], ['O', 'Q', '', 'U', 'W'], ['K', 'I', 'G', '', 'C']];
/** Le trou : la seule lettre qui rend l’écart constant. */
const manque = (G) => ABC.filter(c => { const N = G.map(q => ABC.indexOf(q || c)), e = N[1] - N[0]; return e && N.every((v, i) => !i || v - N[i - 1] === e); });
// cinq façons de pendre une lettre : (0, 0) est sur la corde ; o : le trait (pointillé pour celle que le vent a prise)
const PIECES = [
  (K, f, o) => K.p('M-38 0H38L0 84Z', f, o),
  (K, f, o) => K.p('M0 0V7', 'none', o) + K.ov(0, 43, 37, 31, f, o) + K.r(-15, 7, 30, 8, K.c('jaune'), 2, o) + K.r(-15, 71, 30, 8, K.c('jaune'), 2, o),
  (K, f, o) => K.r(-11, 0, 22, 16, K.c('jaune'), 3, o) + K.p('M-11 16C-14 26 -31 32 -31 53A31 31 0 0 0 31 53C31 32 14 26 11 16Z', f, o),
  (K, f, o) => K.p('M-33 0H33V80L0 62L-33 80Z', f, o),
  (K, f, o) => K.p('M0 0V6', 'none', o) + K.poly(K.suite(10, i => { const r = i % 2 ? 25 : 42, a = i * Math.PI / 5; return [r * Math.sin(a), 46 - r * Math.cos(a)]; }), f, o)];
const VIF = [2, 3, 0, 4, 1], LY = [25, 43, 52, 31, 49], X = (i) => 104 + i * 118, corde = (y, x) => y + 17 * (1 - ((x - 340) / 300) ** 2);
export default { nom: 'Les guirlandes', reponse: 'DANSE', dur: 2, maths: ['ordre alphabétique', 'suites'], h: 590, source: 'enfants 31',
  intro: 'Hier soir, tout le village était dans la rue. Cette nuit, le vent a fait cinq trous.', pouce: 'La troisième lit l’alphabet à reculons. La quatrième saute une lettre sur deux.',
  verifier: () => GUIRLANDES.map((G, i) => { const S = manque(G); if (S.length !== 1) throw new Error('guirlande ' + (i + 1) + ' : ' + S); return S[0]; }).join(''), marque: (K, i) => K.mq(i + 1),
  decor: (K) => { const amp = (x, y, i) => K.li(x, y, x, y + 5, 2.6) + K.ro(x, y + 13, 8, i % 2 ? K.c('rouge') : K.c('jaune'), K.o(2.6)); return K.ro(92, -238, 34, K.c('jaune'), 'stroke="none"')
    // le village endormi, un réverbère, et la corde
    + [[-150, 74, 92], [40, 64, 118], [104, 54, 84]].map(([x, w, h], i) => K.r(x, -h, w, h, '#fff', 0, K.o(4)) + K.hach([[x + w * .7, -h], [x + w, -h], [x + w, 0], [x + w * .7, 0]], 4) + K.poly([[x - 9, -h], [x + w / 2, -h - 42], [x + w + 9, -h]], i === 1 ? K.c('rouge') : '#fff', K.o(4)) + K.r(x + 12, -h + 18, 15, 20, K.c('paille'), 2, K.o(2.8)) + K.p(`M${x + 19.5} ${-h + 18}v20`, 'none', K.o(1.8)) + K.p(`M${x + 14} 0v-30h20v30`, '#fff', K.o(3))).join('')
    + K.p('M-30 0V-14H-6V0ZM-24 -14L-20 -190H-16L-12 -14Z', '#fff', K.o(3.8)) + K.p('M-30 -196L-36 -232H0L-6 -196Z', K.c('paille'), K.o(3.6)) + K.p('M-42 -232C-34 -252 -2 -252 6 -232Z', '#fff', K.o(3.6)) + K.ro(-18, -252, 5, '#fff', K.o(3)) + K.r(-34, -198, 32, 8, '#fff', 2, K.o(3))
    + K.p('M-112 -132Q-70 -128 -18 -178Q26 -140 72 -160', 'none', K.o(2.8)) + [[-94, -131], [-66, -137], [-40, -156], [6, -163], [30, -155], [54, -156]].map(([x, y], i) => amp(x, y, i)).join(''); },
  dessin: (K) => { let s = '';
    // tout l’alphabet, en deux rangs de papier
    s += [0, 1].map(r => K.r(20, 2 + r * 41, 600, 41, '#fff', 0, K.o(2.4)) + K.suite(13, i => (i ? K.li(20 + i * 600 / 13, 2 + r * 41, 20 + i * 600 / 13, 43 + r * 41, 1.6) : '') + K.t(20 + (i + .5) * 600 / 13, 23.5 + r * 41, ABC[r * 13 + i], 28, { w: 600 })).join('')).join('');
    return s + GUIRLANDES.map((G, j) => { const y = 105 + j * 96, trou = G.indexOf(''), L = manque(G)[0]; return K.ro(47, y, 5, '#fff', K.o(2.8)) + K.ro(633, y, 5, '#fff', K.o(2.8)) + K.p(`M51 ${y + 1}Q340 ${y + 34} 629 ${y + 1}`, 'none', K.o(3)) + K.gros(18, y + 34, j + 1)
      + G.map((c, i) => { const x = X(i), Y = corde(y, x); return K.g(x, Y, i === trou ? PIECES[j](K, '#fff', K.o(2.6, 'stroke-dasharray="1 7"')).replace(/fill="#[0-9a-f]+"/g, 'fill="none"') + K.corr(K.t(0, LY[j], L, 40, { w: 800, f: K.ROUGE })) : PIECES[j](K, i === VIF[j] ? K.c(j % 2 ? 'jaune' : 'rouge') : '#fff', K.o(3.2)) + K.t(0, LY[j], c, 36, { w: 800 })); }).join(''); }).join(''); },
  etapes: [`Les lettres se suivent comme dans l’alphabet, écrit tout en haut. Dans la première, après C vient ${manque(GUIRLANDES[0])[0]} ; dans la deuxième, c’est la toute première lettre qui manque.`, 'La troisième recule d’une lettre à la fois, la quatrième saute une lettre sur deux, et la cinquième recule en sautant une lettre sur deux.', `Il manquait donc ${GUIRLANDES.map(G => manque(G)[0]).join(', ')}.`] };

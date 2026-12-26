// UNE TÉLÉCOMMANDE POUR DEUX — deux robots, deux salles, un seul bouton pour les deux. Une brique arrête l'un pendant que l'autre avance : c'est comme cela qu'on les décale, et c'est là qu'on ramasse les lettres.
// Le piège : amener le premier à sa porte sans regarder le second (ils doivent y être au même ordre, le douzième).
// L'unicité : verifier() parcourt toutes les positions des deux robots ensemble (25 × 25) et compte les façons d'arriver en 12 ordres : une seule, et rien de plus court. Les salles viennent d'une recherche parmi
// cinq cent mille, qui exigeait en plus que les sept chocs tombent tous sur des briques du milieu.
const N = 5, ORDRES = 12, SENS = [[1, 0], [0, 1], [-1, 0], [0, -1]]; // droite, bas, gauche, haut
const A = { d: 10, a: 4, m: { 16: 'A', 5: 'N', 7: 'E', 8: 'E', 14: 'R', 17: 'L', 24: 'S' } }, B = { d: 12, a: 23, m: { 7: 'T', 19: 'N', 5: 'I', 11: 'O', 21: 'U' } };
const pas = (S, p, d) => { const x = p % N + SENS[d][0], y = (p / N | 0) + SENS[d][1], q = y * N + x; return x < 0 || y < 0 || x >= N || y >= N ? [p, '-'] : S.m[q] ? [p, S.m[q]] : [q, '']; };
const resoudre = () => { let F = [[A.d, B.d, []]], vus = new Set([A.d * 25 + B.d]), R = []; for (let k = 0; k < ORDRES; k++) { const G = []; for (const [a, b, s] of F) for (let d = 0; d < 4; d++) { const [p] = pas(A, a, d), [q] = pas(B, b, d); if (vus.has(p * 25 + q)) continue; if (p === A.a && q === B.a) R.push([...s, d]); else G.push([p, q, [...s, d]]); } for (const [p, q] of G) vus.add(p * 25 + q); F = G; } return R; };
const LA = resoudre()[0], chocs = () => { let a = A.d, b = B.d; return LA.map(d => { const [p, x] = pas(A, a, d), [q, y] = pas(B, b, d); a = p; b = q; return x + y; }); };
// Les dessins à gros pixels : une lettre par couleur, un point pour le vide.
const ROBOT = ['.cccccccccc.', 'cccccccccccc', 'ckkkkkkkkkkc', 'ckkwwkkwwkkc', 'ckkwwkkwwkkc', 'ckkkkkkkkkkc', 'cccccccccccc', '...bbbbbb...', '.bbbbyybbbb.', 'cc.bbyybb.cc', 'cc.bbbbbb.cc', '...cc..cc...'];
const COEUR = ['.kk.kk.', 'krrkrrk', 'krrrrrk', 'krrrrrk', '.krrrk.', '..krk..', '...k...'], PORTE = ['..kkkkkk..', '.kjjjjjjk.', 'kjjnnnnjjk', 'kjnnnnnnjk', 'kjnnnnnnjk', 'kjnnnnnnjk', 'kjnnnnjnjk', 'kjnnnnnnjk', 'kjnnnnnnjk', 'kkkkkkkkkk'];
const pixels = (L, pal, x, y, k) => { let s = ''; L.forEach((l, j) => { for (let i = 0; i < l.length;) { const c = l[i]; let n = 1; while (l[i + n] === c) n++; if (pal[c]) s += `<rect x="${x + i * k}" y="${y + j * k}" width="${n * k + .4}" height="${k + .4}" fill="${pal[c]}"/>`; i += n; } }); return s; };
export default { nom: 'Une télécommande pour deux', reponse: 'ANTENNE', dur: 4, maths: ['repérage', 'déplacements', 'logique'], mecanisme: 'mêmes ordres pour deux robots', monde: 'un vieux jeu vidéo à gros pixels, deux écrans, une manette', source: 'idée 61',
  police: 'vt323', polices: ['press-start-2p'], C: { encre: '#fff3d0', nuit: '#231a52', trou: '#100b2e', sol: '#e9e2fb', quad: '#b9add9', brique: '#cc3d2c', joint: '#7d1f3f', cyan: '#57d9cf', jaune: '#ffcf3f', corr: '#ff4fc3' }, NB: { sol: '#ffffff', quad: '#aaaaaa', encre: '#111111', nuit: '#ffffff', trou: '#ffffff', brique: '#dddddd', joint: '#111111', cyan: '#ffffff', jaune: '#dddddd' },
  consigne: 'Un ordre fait avancer les deux robots d’une case. Une brique en arrête un ? Note sa lettre ; l’autre avance quand même. Amène-les ENSEMBLE à leurs portes en 12 ordres. On peut repasser sur une porte.', pouce: 'Pars de la fin : quel dernier ordre peut poser les deux robots sur leurs portes ?',
  verifier: () => { const R = resoudre(); if (R.length !== 1 || R[0].length !== ORDRES) throw new Error(R.length + ' façons'); return chocs().join(''); },
  marque: (K, i) => K.t(0, 0, i + 1, 24, { F: 'press-start-2p', f: K.c('jaune') === '#dddddd' ? '#111' : K.c('jaune') }),
  feuille(K) { const E = K.encre, T = K.c('trou'), J = K.c('jaune'), Cy = K.c('cyan'), Br = K.c('brique'), Jo = K.c('joint'), P = 'press-start-2p', nb = K.nb, noir = nb ? '#111' : '#0b0722', net = s => `<g shape-rendering="crispEdges">${s}</g>`, r = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
    // Un cadre à coins en escalier, comme dans les jeux : contour, puis intérieur.
    const cadre = (x, y, w, h, f, c, k = 6) => net(r(x + 2 * k, y, w - 4 * k, h, c) + r(x + k, y + k, w - 2 * k, h - 2 * k, c) + r(x, y + 2 * k, w, h - 4 * k, c) + r(x + 2 * k, y + k, w - 4 * k, h - 2 * k, f) + r(x + k, y + 2 * k, w - 2 * k, h - 4 * k, f));
    const palA = { k: noir, c: nb ? '#777' : '#1d8f97', w: nb ? '#fff' : '#fff', b: nb ? '#bbb' : '#146a78', y: J }, palB = { k: noir, c: nb ? '#777' : '#e08a12', w: '#fff', b: nb ? '#bbb' : '#a85d08', y: Cy };
    const robot = (x, y, qui, k = 4.4) => net(pixels(ROBOT, qui ? palB : palA, x - 6 * k, y - 6 * k + 1, k)) + K.corr(net(r(x - k / 2, y - 9.4 * k, k, 3.4 * k, K.ROUGE) + r(x - 1.5 * k, y - 10.6 * k, 3 * k, 2 * k, K.ROUGE)));
    const brique = (x, y, c, l) => net(r(x, y, c, c, Jo) + r(x + 3, y + 3, c - 6, c - 6, Br) + (nb ? '' : r(x + 3, y + 3, c - 6, 5, '#ff9a78') + r(x + 3, y + c - 9, c - 6, 6, '#b23a3a'))) + (l ? K.t(x + c / 2 + 1, y + c / 2 + 3, l, 32, { F: P, f: nb ? '#111' : '#fff3d0' }) : '');
    const fleche = (x, y, d, k, f) => net(pixels(['...f...', '...ff..', 'ffffff.', 'fffffff', 'ffffff.', '...ff..', '...f...'].map(l => l), { f }, 0, 0, k)).replace('<g ', `<g transform="translate(${x} ${y}) rotate(${d * 90}) translate(${-3.5 * k} ${-3.5 * k})" `);
    let s = K.fond(K.c('nuit')); const q = K.alea(61);
    if (!nb) { s += net(K.suite(90, () => { const c = q() < .2 ? 8 : 4, x = Math.round(q(-20, 1060) / 4) * 4, y = Math.round(q(-20, 1580) / 4) * 4, f = q() < .3 ? '#6b57c9' : '#43338f'; return y > 1486 && y < 1552 ? '' : r(x, y, c, c, f); }).join('')); s += `<rect x="-30" y="-30" width="1110" height="1635" fill="${K.motif('lignes', 6, 6, '<rect width="6" height="2" fill="#000" opacity=".13"/>')}"/>`; }
    // Cette écriture dessine ses É en tout petit : on pose nous-mêmes l'accent sur un vrai E.
    const accent = (x, y, z, f) => { const u = z / 8; return net(r(x + 4 * u, y - 2.6 * u, 2 * u, u, f) + r(x + 3 * u, y - 1.6 * u, 2 * u, u, f)); };
    const titre = (y, t, z) => (nb ? '' : K.decor(K.t(527 + z * .09, y + z * .11, t, z, { F: P, f: '#e4573d' }))) + K.t(527, y, t, z, { F: P, f: nb ? '#111' : J });
    // Le bandeau du haut : le numéro, les cœurs.
    s += K.t(66, 80, 'ENIGME ' + K.n, 27, { F: P, a: 'start' }) + accent(66, 66, 27, E) + K.points(764, 78, { pas: 48, signe: (x, y, p) => net(pixels(COEUR, { k: E, r: p ? (nb ? '#111' : '#ff5a6e') : K.c('nuit') }, x - 19, y - 19, 5.6)) });
    s += titre(168, 'UNE TELECOMMANDE', 56) + [5, 7].map(i => (nb ? '' : accent(79 + i * 56 + 5, 144, 56, '#e4573d')) + accent(79 + i * 56, 138, 56, nb ? '#111' : J)).join('') + titre(262, 'POUR DEUX', 98);
    // La règle, dans la boîte à dialogue du jeu ; à droite, le choc.
    s += cadre(66, 324, 918, 184, T, E) + K.consigne(92, 332, 608, 168, { z: 31.5, lh: 1.05, v: 'center' }) + net(r(716, 350, 4, 132, E));
    s += robot(766, 440, 1) + brique(800, 409, 62, 'K') + K.t(806, 375, 'BONG !', 24, { F: P, f: nb ? '#111' : J }) + fleche(892, 440, 0, 4.4, E) + K.t(943, 443, 'K', 38, { F: P });
    // Les deux écrans, reliés à la manette.
    const X = [66, 550], Y = 528, c = 62, cable = nb ? '#111' : '#6b57c9'; s += net(r(277, 950, 12, 60, cable) + r(761, 950, 12, 60, cable));
    [A, B].forEach((S, k) => { const x0 = X[k], cx = p => x0 + c * (p % N + 1.5), cy = p => Y + c * ((p / N | 0) + 1.5); s += cadre(x0 - 8, Y - 8, 450, 450, k ? J : Cy, noir, 6); let t = r(x0 + 4, Y + 4, 426, 426, noir) + r(x0 + c - 4, Y + c - 4, 5 * c + 8, 5 * c + 8, noir) + r(x0 + c, Y + c, 5 * c, 5 * c, K.c('sol'));
      // Le mur du tour : des pierres sans lettre, d'un gris franc sur la photocopie (blanches, on les prenait pour du sol, et l'on trouvait trois suites).
      for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) if (i % 6 === 0 || j % 6 === 0) t += r(x0 + i * c + (i ? 2 : 6), Y + j * c + (j ? 2 : 6), c - (i % 6 ? 4 : 8), c - (j % 6 ? 4 : 8), nb ? '#8a8a8a' : (i + j) % 2 ? '#4a3a9c' : '#56459f') + (nb ? '' : r(x0 + i * c + (i ? 2 : 6), Y + j * c + (j ? 2 : 6), c - (i % 6 ? 4 : 8), 5, '#7a69cf'));
      for (let i = 1; i < 5; i++) t += r(x0 + c * (i + 1) - 1, Y + c, 2, 5 * c, K.c('quad')) + r(x0 + c, Y + c * (i + 1) - 1, 5 * c, 2, K.c('quad')); s += net(t);
      for (const [p, l] of Object.entries(S.m)) s += brique(cx(+p) - 31, cy(+p) - 31, 62, l);
      s += net(pixels(PORTE, { k: noir, j: nb ? '#fff' : k ? '#e08a12' : '#1d8f97', n: nb ? '#fff' : '#fff3d0' }, cx(S.a) - 27.5, cy(S.a) - 27.5, 5.5));
      if (K.sol) { let p = S.d, d = `M${cx(p)} ${cy(p)}`; LA.forEach(o => { p = pas(S, p, o)[0]; d += `L${cx(p)} ${cy(p)}`; }); s += K.p(d, 'none', K.o(6, 'stroke-dasharray="2 12"', nb ? '#555' : '#c4168f')); }
      s += robot(cx(S.d), cy(S.d), k); });
    // La manette : la croix, les douze ordres à noter, les boutons.
    s += cadre(66, 994, 918, 296, nb ? '#fff' : '#d9d0ee', noir, 12); const M = noir, b0 = nb ? '#fff' : '#3a2d78';
    s += K.t(525, 1037, 'Un numéro : BONG ! C’est la case de la lettre. Un tiret : tout passe.', 29, { f: noir });
    let man = net(r(126, 1112, 144, 52, M) + r(172, 1066, 52, 144, M) + r(132, 1118, 132, 40, b0) + r(178, 1072, 40, 132, b0)) + [0, 1, 2, 3].map(d => fleche(198 + [46, 0, -46, 0][d], 1138 + [0, 46, 0, -46][d], d, 3.4, E)).join('');
    man += net(r(300, 1040, 494, 198, M) + r(306, 1046, 482, 186, nb ? '#fff' : '#c9dc9a')); const ch = chocs(); let n = 0;
    for (let i = 0; i < ORDRES; i++) { const x = 318 + (i % 6) * 78, y = 1056 + (i / 6 | 0) * 88; man += net(r(x, y, 68, 54, M) + r(x + 4, y + 4, 60, 46, nb ? '#fff' : '#eef6cf')) + (ch[i] ? K.t(x + 35, y + 71, ++n, 24, { F: P, f: noir }) : net(r(x + 28, y + 66, 12, 4, nb ? '#111' : '#7d9150'))) + K.corr(fleche(x + 34, y + 27, LA[i], 4.6, nb ? '#111' : '#c4168f')); }
    man += [[856, 1172, Br], [926, 1108, Br]].map(([x, y, f]) => net(r(x - 28, y - 16, 56, 32, M) + r(x - 16, y - 28, 32, 56, M) + r(x - 22, y - 22, 44, 44, M) + r(x - 22, y - 10, 44, 20, f) + r(x - 10, y - 22, 20, 44, f) + r(x - 16, y - 16, 32, 32, f))).join('');
    s += K.g(0, 27, man);
    return s + K.cases(1356, { cote: 94, jeu: 18, marque: 26, F: P, z: 50, f: nb ? '#111' : '#c4168f', dessin: (x, y, c) => net(r(x, y, c, c, noir) + r(x + 5, y + 5, c - 10, c - 10, nb ? '#fff' : Br) + (nb ? '' : r(x + 5, y + 5, c - 10, 6, '#ff9a78')) + r(x + 12, y + 14, c - 24, c - 26, nb ? '#fff' : K.c('sol'))) }) + K.pied({ z: 20, Ff: P }).replace(/font-size="21"/, 'font-size="18"').replace(/font-size="16"/, 'font-size="13"'); },
  etapes: ['Un seul trajet marche : droite, bas, haut, gauche, haut, droite, bas, droite, droite, gauche, bas, droite.', 'Sept fois, une brique retient un robot pendant que l’autre avance : on note A, N, T, E, N, N, E.', 'Les deux entrent ensemble au douzième ordre. Tiens, il leur manquait une antenne !'] };

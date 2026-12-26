// L'ESCALIER DES LETTRES — la première lettre monte d'une marche dans l'alphabet, la deuxième de deux, la troisième de trois… On lit le mot d'arrivée sur l'escalier, on redescend chaque lettre d'autant de marches.
// Le piège : redescendre toutes les lettres du même nombre, ou monter au lieu de descendre. La hauteur de chaque marche se voit : ce sont ses cubes empilés, qu'on peut compter.
// Un décalage se défait d'une seule façon : une seule lettre par marche, sans jamais passer par Z (verifier() le contrôle).
const CODE = 'WGUXNML', EX = ['CHAT', 'DJDX'], AL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const bas = (m) => [...m].map((c, i) => { const k = AL.indexOf(c) - i - 1; if (k < 0) throw new Error('la marche ' + (i + 1) + ' descend sous le A'); return AL[k]; }).join('');
export default { nom: 'L’escalier des lettres', reponse: 'VERTIGE', dur: 2, maths: ['décalage', 'suite des entiers'], mecanisme: 'un décalage qui grandit d’un cran par lettre', monde: 'un escalier de cubes pastel qui grimpe dans le ciel', source: 'idée 41',
  police: 'jost', polices: ['rampart-one'], C: { encre: '#46345f', ciel: '#ffe3d1', peche: '#ffc3a3', rose: '#f29d95', menthe: '#a8dcc8', lilas: '#b6a1dd', creme: '#fff7ec', corr: '#c4174f' }, NB: { ciel: '#ffffff', peche: '#ffffff', rose: '#ffffff', menthe: '#ffffff', lilas: '#ffffff', creme: '#ffffff' },
  consigne: 'Chaque lettre a grimpé dans l’alphabet : une marche pour la première, deux pour la deuxième, trois pour la troisième… CHAT est devenu DJDX. Quel mot a grimpé le grand escalier ?', pouce: 'La première marche porte un W. Cette lettre vient d’en dessous, d’une seule marche.',
  verifier: () => { if (bas(EX[1]) !== EX[0]) throw new Error('l’exemple est faux'); return bas(CODE); },
  marque: (K, i) => K.t(0, 0, i + 1, 28, { w: 700 }),
  feuille(K) { const E = K.encre, c = K.c, nb = K.nb, C3 = .866, fin = (e = 1.6) => K.o(nb ? 2.4 : e, '', nb ? '#111' : '#fff7ec');
    // Le monde en perspective des architectes : x descend à droite, y descend à gauche, z monte.
    const iso = (ox, oy, u, h) => { const S = (x, y, z) => [ox + (x - y) * C3 * u, oy + (x + y) * .5 * u - z * h]; return { S,
      dessus: (x, y, z, f) => K.poly([S(x, y, z), S(x + 1, y, z), S(x + 1, y + 1, z), S(x, y + 1, z)], f, fin()),
      gauche: (x, y, z, n, f) => K.poly([S(x, y + 1, z), S(x + 1, y + 1, z), S(x + 1, y + 1, z - n), S(x, y + 1, z - n)], f, fin()),
      droite: (x, y, z, n, f) => K.poly([S(x + 1, y + 1, z), S(x + 1, y, z), S(x + 1, y, z - n), S(x + 1, y + 1, z - n)], f, fin()),
      // Écrire, ou dessiner, sur la face de droite : (0, 0) est le coin bas gauche du cube z.
      surDroite: (x, y, z, s) => { const [a, b] = S(x + 1, y + 1, z); return `<g transform="matrix(${C3} -.5 0 1 ${K.n1(a)} ${K.n1(b)})">${s}</g>`; },
      surGauche: (x, y, z, s) => { const [a, b] = S(x, y + 1, z); return `<g transform="matrix(${C3} .5 0 1 ${K.n1(a)} ${K.n1(b)})">${s}</g>`; } }; };
    const D = nb ? { haut: '#fff', riser: '#fff', cote: () => '#fff' } : { haut: K.degrade('haut', [[0, '#fff3e4'], [1, '#ffd7bd']], 0), riser: K.degrade('riser', [[0, '#bfe9d8'], [1, '#93cfba']], 90), cote: () => K.degrade('cote', [[0, '#b7a2e0'], [.55, '#cfa3cf'], [1, '#f4a798']], 90) };
    const marches = (I, mot, n, o = {}) => K.suite(n, k => { const i = n - 1 - k, y = -i, z = i + 1; let s = I.droite(0, y, z, z, D.cote()) + I.gauche(0, y, z, 1, D.riser) + I.dessus(0, y, z, D.haut);
      for (let q = 1; q < z; q++) { const a = I.S(1, y + 1, q), b = I.S(1, y, q); s += K.li(a[0], a[1], b[0], b[1], nb ? 1.6 : 2, nb ? '' : 'opacity=".55"').replace(new RegExp(`stroke="${E}"`), `stroke="${nb ? '#111' : '#fff7ec'}"`); }
      return s; }).join('') + [...mot].map((l, i) => I.surDroite(0, -i, i + 1, K.t(o.u / 2, o.h / 2 + 2, l, o.z, { w: 800, f: nb ? E : '#fff', halo: nb ? '#fff' : '#8a6fbd', he: o.z * .12 }))).join('');
    let s = K.fond(nb ? '#fff' : K.degrade('ciel', [[0, '#d9cbf0'], [.4, '#ffdccb'], [.78, '#ffe9d6'], [1, '#d5efe4']], 90)) + K.grain(.07, '#b07a8a', { fin: .6 });
    // Des nuages plats, comme découpés.
    const nuage = (x, y, k) => K.g(x, y, K.p('M-120 30H120a30 30 0 0 0 -8 -58a46 46 0 0 0 -76 -26a62 62 0 0 0 -108 34a34 34 0 0 0 -48 50Z', '#fff', 'stroke="none" opacity=".55"'), k);
    if (!nb) s += nuage(880, 150, .9) + nuage(230, 1010, 1.05) + nuage(520, 1300, .8) + nuage(470, 640, .55);
    // Le triangle impossible, en guise de lune : trois équerres identiques, tournées d'un tiers de tour, chacune passant devant la suivante.
    const lune = (x, y, k) => { const a = 2.6, Q = [[-2, -1], [-1, -2], [a + 3, -2], [0, a + 1], [0, a], [a + 1, -1]], pt = ([i, j]) => [(i + j / 2 - a / 2) * k, -(j - a / 3) * C3 * k]; return [0, 1, 2].map(n => K.g(x, y, K.poly(Q.map(pt), [nb ? '#fff' : c('menthe'), nb ? '#ddd' : c('lilas'), nb ? '#fff' : c('rose')][n], fin(2.4)), 1, 120 * n)).join(''); };
    s += lune(872, 172, 25);
    // L'enseigne.
    s += K.t(70, 78, 'Énigme ' + K.n, 30, { w: 700, a: 'start' }) + K.points(256, 78, { pas: 40, signe: (x, y, p) => { const I = iso(x, y, 15, 15); return I.dessus(0, 0, 1, p ? c('peche') : '#fff').replace(/stroke="[^"]*"/, `stroke="${E}"`) + I.gauche(0, 0, 1, 1, p ? c('menthe') : '#fff').replace(/stroke="[^"]*"/, `stroke="${E}"`) + I.droite(0, 0, 1, 1, p ? (nb ? '#111' : E) : '#fff').replace(/stroke="[^"]*"/, `stroke="${E}"`); } });
    s += K.t(68, 176, 'L’escalier', 122, { F: 'rampart-one', a: 'start' }) + K.t(68, 304, 'des lettres', 106, { F: 'rampart-one', a: 'start' });
    s += K.consigne(70, 384, 480, 330, { z: 32, lh: 1.28, w: 500 });
    // Le grand escalier.
    const u = 128, h = 73, G = iso(178, 1178, u, h); s += K.avec(K.fx.ombre(-14, 22, 16, .22, '#7a4a7a'), marches(G, CODE, 7, { u, h, z: 70 }));
    const arche = (y, z, w, H2) => G.surDroite(0, y, z, `<path d="M${(u - w) / 2} 0V${-H2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V0Z" fill="${nb ? '#fff' : '#6a5193'}" stroke="${nb ? '#111' : '#fff7ec'}" stroke-width="${nb ? 2.4 : 3}"/><path d="M${(u - w) / 2 + 3} -2V${-H2}a${w / 2 - 3} ${w / 2 - 3} 0 0 1 ${w * .3} ${-w * .4}V-2Z" fill="${nb ? '#ddd' : '#4b3870'}" stroke="none"/>`);
    s += arche(-6, 0, 62, 84) + arche(-5, 0, 62, 84) + arche(-4, 0, 62, 84) + arche(-3, 0, 62, 84);
    s += [...bas(CODE)].map((l, i) => { const [a, b] = G.S(.5, -i + .5, i + 1); return K.corr(K.t(a, b + 2, l, 62, { w: 800, f: K.ROUGE })); }).join('');
    // L'exemple : le petit escalier de CHAT.
    const v = 68, k = 41, e = iso(736, 1204, v, k); s += marches(e, EX[1], 4, { u: v, h: k, z: 37 }) + [...EX[0]].map((l, i) => { const [a, b] = e.S(1, -i + .5, 0); return K.t(a, b + 34, l, 38, { w: 700 }); }).join('');
    // L'alphabet, comme une frise.
    return s + K.cases(1388, { cote: 94, jeu: 24, fond: c('creme'), rx: 4, marque: 34, F: 'jost', dessin: (x, y, q) => K.poly([[x, y], [x + 14, y - 14], [x + q + 14, y - 14], [x + q, y]], nb ? '#fff' : '#ffd7bd', K.o(2.6)) + K.poly([[x + q, y], [x + q + 14, y - 14], [x + q + 14, y + q - 14], [x + q, y + q]], nb ? '#fff' : c('lilas'), K.o(2.6)) + K.r(x, y, q, q, c('creme'), 0, K.o(2.6)) }) + K.pied({ z: 19, w: 500 }); },
  etapes: ['DJDX le montre : C monte d’un cran, H de deux, A de trois, T de quatre.', 'On redescend donc chaque lettre d’autant de marches que son numéro : W – 1 = V, G – 2 = E, U – 3 = R, X – 4 = T, N – 5 = I, M – 6 = G, L – 7 = E.'] };

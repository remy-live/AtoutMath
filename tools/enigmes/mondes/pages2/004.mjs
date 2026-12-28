// LA LANTERNE MAGIQUE — au mur, dix ombres ; dans le meuble, sept objets. Chaque objet a la sienne : on écrit la lettre de l'ombre sous l'objet.
// Le piège : trois ombres n'ont pas d'objet, et chacune ressemble à une ombre qui en a un (deux dinosaures, deux instruments, deux oiseaux).
// Unicité : l'ombre EST la silhouette du même dessin, tournée de la même façon ; verifier() exige que chaque objet n'ait qu'une ombre, et que trois restent seules.
const JOUETS = ['teddy-bear', 'locomotive', 't-rex', 'rocket', 'duck', 'trumpet', 'umbrella'];
const OMBRES = [['goose', 'I'], ['rocket', 'S'], ['locomotive', 'O'], ['sauropod', 'A'], ['trumpet', 'R'], ['umbrella', 'E'], ['teddy-bear', 'M'], ['duck', 'T'], ['saxophone', 'P'], ['t-rex', 'N']];
// Les couleurs de chaque jouet, du plus foncé au plus clair : la même boîte de peinture pour les sept.
const PEINT = { 'teddy-bear': ['#141b42', '#a4552f', '#d98a4b', '#ffd79a'], locomotive: ['#2b2a5e', '#4c4f96', '#ff6f61', '#ffd37a'], 't-rex': ['#141b42', '#1f8f86', '#4fcfb2', '#4fcfb2'], rocket: ['#8a2a4f', '#ff6f61', '#ffb52e', '#fff3d6'], duck: ['#141b42', '#1f8f86', '#ffb52e', '#fff3d6'], trumpet: ['#a4552f', '#e08a24', '#ffc44d', '#fff3d6'], umbrella: ['#a4552f', '#ff6f61', '#ff6f61', '#ffb52e'] };
const lire = () => { const seules = OMBRES.filter(([o]) => !JOUETS.includes(o)); if (seules.length !== 3) throw new Error(seules.length + ' ombres sans jouet'); return JOUETS.map(j => { const L = OMBRES.filter(([o]) => o === j); if (L.length !== 1) throw new Error(j + ' : ' + L.length + ' ombres'); return L[0][1]; }); };
export default { nom: 'La lanterne magique', reponse: 'MONSTRE', dur: 1, maths: ['observer des formes', 'associer'], mecanisme: 'à chaque objet son ombre', monde: 'une chambre d’enfant le soir, une lanterne qui projette des ombres', source: 'facile 4',
  police: 'quicksand', polices: ['henny-penny'], C: { encre: '#141b42', nuit: '#1e2b6b', nuit2: '#2c3d8c', ambre: '#ffb52e', miel: '#ffdf8e', creme: '#fff7df', bois: '#c4683d', bois2: '#93452f', rose: '#ff8a73', corr: '#d4145a' },
  NB: { nuit: '#ffffff', nuit2: '#e4e4e4', ambre: '#ffffff', miel: '#ffffff', bois: '#f1f1f1', bois2: '#d2d2d2', rose: '#d9d9d9' },
  consigne: 'Chaque objet a son ombre : écris sa lettre sous l’objet. Attention, trois ombres n’ont pas d’objet !',
  pouce: 'Commence par les plus faciles : le parapluie, le nounours, la fusée.',
  verifier: () => lire().join(''),
  marque: (K, i) => K.g(0, 0, K.r(-25, -21, 50, 42, K.c('ambre'), 21, K.o(3.5)) + K.t(0, 1, i + 1, 30, { w: 700 })),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, T = 'henny-penny', n1 = K.n1, sans = 'stroke="none"', q = K.alea(4);
    const etoile = (x, y, r, f, o = sans, a = 0, k = .45) => K.poly(K.suite(10, i => { const t = (i * 36 - 90 + a) * Math.PI / 180, R = i % 2 ? r * k : r; return [x + R * Math.cos(t), y + R * Math.sin(t)]; }), f, o);
    const lune = (x, y, r, f, a = 0, o = sans) => K.g(x, y, K.p(`M${n1(r * .3)} ${n1(-r)}A${r} ${r} 0 1 0 ${n1(r)} ${n1(r * .38)}A${n1(r * .84)} ${n1(r * .84)} 0 0 1 ${n1(r * .3)} ${n1(-r)}Z`, f, o), 1, a);
    // Le mur : la nuit, et son papier peint à lunes et à étoiles, qu'on devine à peine.
    let s = K.fond(nb ? '#fff' : K.degrade('mur', [[0, '#141b4a'], [.45, c('nuit')], [1, '#27367f']]));
    s += nb ? '' : K.fond(K.motif('papier', 120, 120, etoile(30, 32, 11, c('nuit2')) + lune(90, 92, 12, c('nuit2'), 20) + K.ro(90, 30, 3.5, c('nuit2'), sans) + K.ro(30, 92, 3.5, c('nuit2'), sans)));
    // La lumière : le faisceau qui monte de la lanterne, puis le grand rond d'or sur le mur.
    const X = 548, Y = 594, A = 430, B = 356;
    if (!nb) s += K.ov(X, Y, A * 1.5, B * 1.5, K.degrade('halo', [[0, '#ffb52e', .55], [.62, '#ff9d2e', .34], [1, '#ff9d2e', 0]], 'rond'), sans) + K.avec(K.fx.flou(7), K.p('M132 880L112 640L300 420L520 930L214 912Z', K.degrade('rayon', [[0, '#ffdf8e', .7], [.5, '#ffdf8e', .35]], -48), sans));
    s += K.ov(X, Y, A + 12, B + 12, nb ? '#fff' : '#ffc95a', nb ? K.o(3, 'stroke-dasharray="3 12"') : 'stroke="none" opacity=".6"') + K.ov(X, Y, A, B, nb ? '#fff' : K.degrade('rond', [[0, '#fff3cc'], [.6, '#ffe08e'], [.93, '#ffc850'], [1, '#ffb93a']], 'rond'), nb ? K.o(4) : sans);
    if (!nb) s += K.ov(X, Y, A - 16, B - 16, 'none', K.o(2, 'opacity=".55"', '#fff7df'));
    // Les petites lumières qui s'échappent par les trous de la lanterne.
    const feux = [[84, 300, 15, 0], [74, 440, 10, 1], [96, 590, 12, 0], [82, 720, 9, 1], [978, 300, 11, 1], [1002, 860, 9, 0], [946, 838, 12, 1], [214, 250, 9, 1], [900, 262, 13, 0]];
    s += feux.map(([x, y, r, k]) => (nb ? '' : K.ro(x, y, r * 2.3, K.degrade('feu', [[0, '#ffdf8e', .5], [1, '#ffdf8e', 0]], 'rond'), sans)) + (k ? lune(x, y, r, c('miel'), 15, nb ? K.o(2) : sans) : etoile(x, y, r, c('miel'), nb ? K.o(2) : sans, 10))).join('');
    // Les ombres, trois, quatre, trois ; sous chacune, sa lettre sur un rond clair.
    const OX = [[352, 548, 744], [236, 444, 652, 860], [352, 548, 744]].flatMap((L, j) => L.map(x => [x, [352, 574, 796][j]]));
    s += OMBRES.map(([o, l], i) => { const [x, y] = OX[i]; return (nb ? '' : K.ico(o, x + 5, y - 11, 142, { ombre: 1, f: '#e0912f', a: 0 }).replace('<g ', '<g opacity=".45" ')) + `<g stroke="${nb ? '#3a3a3a' : '#2a2352'}" stroke-width=".35">${K.ico(o, x, y - 16, 138, { ombre: 1, f: nb ? '#3a3a3a' : '#2a2352' })}</g>` + K.ro(x, y + 82, 24, '#ffffff', K.o(3)) + K.t(x, y + 83, l, 36, { w: 700 }) + (JOUETS.includes(o) ? K.corr(K.ro(x + 50, y + 82, 21, '#fff', K.o(3.5, '', K.ROUGE)) + K.t(x + 50, y + 83, JOUETS.indexOf(o) + 1, 30, { w: 700, f: K.ROUGE })) : ''); }).join('');
    // Le titre, en lettres de lumière ; le numéro dans la lune, la difficulté en petites étoiles.
    const titre = K.t(64, 156, 'La lanterne magique', 88, { F: T, a: 'start', f: nb ? '#111' : c('miel') });
    s += (nb ? '' : K.avec(K.fx.lueur(10, '#ff9d2e'), titre).replace('<g ', '<g class="decor" ')) + titre;
    s += K.points(84, 74, { pas: 34, signe: (x, y, p) => etoile(x, y, 14, p ? (nb ? '#111' : c('ambre')) : 'none', K.o(2.4, '', nb ? '#111' : c('miel'))) });
    s += (nb ? '' : K.ro(930, 112, 82, K.degrade('halolune', [[.3, '#ffdf8e', .55], [1, '#ffdf8e', 0]], 'rond'), sans)) + K.ro(930, 108, 47, c('miel'), nb ? K.o(3) : sans) + (nb ? '' : [[904, 82, 7], [958, 122, 9], [912, 136, 5], [946, 76, 5]].map(([x, y, r]) => K.ro(x, y, r, '#f3c868', sans)).join('')) + K.t(930, 110, K.n, 58, { w: 700 });
    // Le meuble : un dessus qui porte la lanterne et le chat, un bandeau pour la consigne, sept niches, sept tiroirs.
    const trait = K.o(4), x0 = 82, w0 = 886, y0 = 992, pas = 124, cx = (i) => 525 + (i - 3) * pas;
    s += K.p('M-30 1452H1080V1610H-30Z', nb ? '#fff' : '#141b4a', nb ? K.o(3) : sans);
    s += K.p(`M112 1448L104 1486H142L150 1448ZM938 1448L946 1486H908L900 1448Z`, c('bois2'), trait);
    s += K.r(x0, y0 + 18, w0, 442, nb ? '#fff' : K.degrade('meuble', [[0, '#d47a49'], [.4, c('bois')], [1, '#a14e33']]), 14, trait);
    // Le chat, qui regarde le mur.
    s += K.g(880, 996, K.p('M44 -4C92 -8 92 -60 66 -66C58 -68 54 -58 62 -54C74 -46 66 -26 38 -26Z', E, nb ? K.o(3) : sans) + K.p('M-40 0C-52 -44 -34 -82 -20 -96C-34 -108 -36 -126 -31 -156C-20 -150 -12 -144 -6 -140C2 -142 12 -142 19 -140C25 -145 33 -151 42 -156C48 -128 44 -108 32 -96C50 -74 58 -34 48 0Z', E, sans) + K.ov(-13, -119, 8, 9.5, c('ambre'), sans) + K.ov(20, -119, 8, 9.5, c('ambre'), sans) + K.ov(-15, -120, 2.6, 8, E, sans) + K.ov(18, -120, 2.6, 8, E, sans) + K.p('M0 -106H8L4 -102Z', c('rose'), sans) + K.p('M-22 -104L-52 -110M-22 -100L-50 -98M28 -104L58 -110M28 -100L56 -98', 'none', K.o(1.8, '', nb ? '#777' : '#7784c9')) + K.p('M-34 -90C-10 -78 20 -78 40 -90', 'none', K.o(7, '', c('rose'))) + K.ro(4, -76, 8, c('ambre'), sans) + (nb ? '' : K.p('M-41 -4C-51 -44 -35 -80 -21 -94M-31 -110C-34 -124 -34 -138 -31 -152', 'none', K.o(4, 'opacity=".9"', '#ffb52e'))));
    // La lanterne : un pied de laiton, un cylindre de verre percé d'étoiles, un toit à cheminée, un anneau.
    const or = nb ? '#e2e2e2' : K.degrade('laiton', [[0, '#a8641f'], [.25, '#ffd877'], [.5, '#e39a2d'], [.8, '#f6c25a'], [1, '#8d5019']], 0), verre = nb ? '#fff' : K.degrade('verre', [[0, '#ffb52e'], [.5, '#fffbe6'], [1, '#ffa928']], 0);
    s += K.g(166, 996, (nb ? '' : K.ro(0, -92, 128, K.degrade('hl', [[0, '#fff3c4', .75], [1, '#ffb52e', 0]], 'rond'), sans)) + K.p('M-20 -196C-20 -232 20 -232 20 -196', 'none', K.o(9)) + K.p('M-20 -196C-20 -232 20 -232 20 -196', 'none', K.o(3.5, '', nb ? '#fff' : '#f6c25a')) + K.r(-20, -198, 40, 20, or, 4, K.o(3)) + K.p('M-62 -146L-22 -180H22L62 -146Z', or, K.o(3.5)) + K.suite(4, i => K.ro(-30 + i * 20, -159, 4.5, nb ? '#111' : '#fff3c4', K.o(1.6))).join('') + K.r(-68, -150, 136, 15, or, 7, K.o(3.5)) + K.r(-56, -136, 112, 100, verre, 0, K.o(3.5)) + etoile(-26, -104, 17, nb ? '#3a3a3a' : '#c4531f', sans) + lune(24, -68, 14, nb ? '#3a3a3a' : '#c4531f', 14) + etoile(28, -112, 10, nb ? '#3a3a3a' : '#c4531f') + etoile(-24, -60, 11, nb ? '#3a3a3a' : '#c4531f') + K.p('M0 -136V-36', 'none', K.o(3)) + K.r(-68, -38, 136, 15, or, 7, K.o(3.5)) + K.p('M-54 -23H54L66 0H-66Z', or, K.o(3.5)));
    s += K.r(x0 - 18, y0, w0 + 36, 26, c('bois2'), 13, trait) + (nb ? '' : K.p(`M${x0} ${y0 + 8}H${x0 + w0 - 10}`, 'none', K.o(4, 'opacity=".65"', '#ffb98a')));
    s += K.r(x0 + 22, 1034, w0 - 44, 90, c('creme'), 14, K.o(3.5)) + K.consigne(x0 + 40, 1036, w0 - 80, 86, { z: 30, w: 700, lh: 1.24, a: 'center', v: 'center' });
    // Les niches et leurs jouets : la lumière y entre par en haut.
    s += JOUETS.map((j, i) => { const x = cx(i); return K.p(`M${x - 54} 1272V1184Q${x - 54} 1142 ${x} 1142Q${x + 54} 1142 ${x + 54} 1184V1272Z`, nb ? '#fff' : K.degrade('niche', [[0, '#ffd98a'], [.55, '#f3a860'], [1, '#b9604a']]), K.o(3.5)) + (nb ? '' : K.ov(x, 1264, 44, 7, '#141b42', 'stroke="none" opacity=".5"')) + K.ico(j, x, 1213, 100, { teintes: nb ? null : PEINT[j], cerne: '#141b42', ce: 1.8 }); }).join('');
    return s + K.cases(1336, { cote: 104, jeu: 20, rx: 12, z: 74, marque: 36, F: 'quicksand', dessin: (x, y, k) => K.r(x, y, k, k, '#ffffff', 12, trait) + K.r(x + 38, y + k - 5, 28, 13, c('ambre'), 6, K.o(3)) }) + K.pied({ z: 20, w: 600, f: nb ? '#111' : c('miel') }); },
  etapes: ['On prend un objet et l’on cherche sa silhouette au mur : le nounours a la lettre M, la locomotive la lettre O, et ainsi de suite.', 'L’autre dinosaure, le saxophone et l’oie n’ont pas d’objet : leurs lettres ne servent pas.', 'Un MONSTRE ? Mais non, ce n’est que l’ombre du doudou !'] };

// LE SYNONYME AVALÉ — dans chaque grand mot, le crocodile a croqué un petit mot et recraché un cousin de même sens : MAIBRUIT, c'est MAI-SON. Rien ne dit où est le morceau remplacé : c'est toute l'énigme.
// Le piège : traduire le mauvais bout (« pâte » n'est pas « collage »). L'unicité : SYN donne tous les cousins usuels de chaque morceau ; remplacés un par un et passés au dictionnaire de 323 000 mots (script du lot C), ils ne donnent chaque fois
// qu'un mot qui ait le bon nombre de cases (TRICOIN donnerait aussi TRIBORD : 7 lettres pour 8 cases). VRAIS est ce qui reste de ce passage au dictionnaire, longueurs mêlées.
const M = [['OCÉANCREDI', 8, 6], ['BICYCLETTEURS', 7, 1], ['TRICOIN', 8, 4], ['VOITUREMNE', 7, 2], ['MAIBRUIT', 6, 2], ['TOURNETERRE', 9, 6], ['TROTTIPROPRE', 11, 8], ['GREPÂTE', 10, 9]];
const SYN = { OCEAN: ['MER', 'LARGE', 'EAU'], BICYCLETTE: ['VELO', 'BECANE', 'CYCLE'], COIN: ['ANGLE', 'BORD', 'ENDROIT'], VOITURE: ['AUTO', 'WAGON', 'CAR', 'BOLIDE'], BRUIT: ['SON', 'TON', 'CRI', 'RUMEUR'], TERRE: ['SOL', 'MONDE', 'GLOBE', 'BOUE'], PROPRE: ['NET', 'NETTE', 'LAVE', 'PUR'], PATE: ['NOUILLE', 'COLLE'], JOLI: ['BEAU', 'MIGNON'] };
const VRAIS = ['MERCREDI', 'VELOURS', 'TRIANGLE', 'TRIBORD', 'AUTOMNE', 'MAISON', 'TOURNESOL', 'TROTTINETTE', 'GRENOUILLE', 'CORBEAU'], nu = s => s.normalize('NFD').replace(/[^A-Za-z]/g, '').toUpperCase();
const vrai = ([m, l]) => { const R = [...new Set(Object.entries(SYN).flatMap(([a, T]) => nu(m).includes(a) ? T.map(t => nu(m).replace(a, t)) : []))].filter(w => w.length === l && VRAIS.includes(w)); if (R.length !== 1) throw new Error(m + ' : ' + R); return R[0]; };
export default { nom: 'Le synonyme avalé', reponse: 'DENTISTE', dur: 3, maths: ['substitution', 'vocabulaire'], mecanisme: 'un petit mot remplacé par son cousin', monde: 'un crocodile géant en papiers découpés, le ventre plein', source: 'idée 27',
  police: 'patrick-hand', polices: ['londrina-solid'], C: { encre: '#12302b', eau: '#1d6a80', eau2: '#2f88a0', eau3: '#5bb0bf', croco: '#86bd4c', croco2: '#5d9634', ventre: '#fdf0cf', gueule: '#d4433f', corr: '#c21f4e' }, NB: { eau: '#ffffff', eau2: '#ffffff', eau3: '#ffffff', croco: '#ffffff', croco2: '#dcdcdc', ventre: '#ffffff', gueule: '#ffffff' },
  consigne: 'Dans chaque grand mot, j’ai croqué un petit mot. À la place, j’ai remis un cousin qui veut dire la même chose. Retrouve les vrais mots, et garde les lettres étoilées.', pouce: 'Un bruit, c’est aussi un son : MAI… Un coin, en maths, c’est un angle.',
  verifier: () => M.map(q => vrai(q)[q[2]]).join(''),
  marque: (K, i) => K.ro(0, 0, 21, K.nb ? '#111' : K.encre, '') + K.t(0, 0, i + 1, 31, { F: 'londrina-solid', w: 900, f: '#fff' }),
  feuille(K) { const E = K.encre, [E1, E2, E3, Cr, C2, Ve, Gu] = ['eau', 'eau2', 'eau3', 'croco', 'croco2', 'ventre', 'gueule'].map(K.c), nb = K.nb, LS = { F: 'londrina-solid', w: 900 }, tr = nb ? K.o(3) : '', pose = (s, dx = 3, dy = 7, b = 5, q = .38) => K.avec(K.fx.ombre(dx, dy, b, q, '#04232a'), s);
    const etoile = (x, y, r, f) => `<polygon points="${K.suite(10, i => { const a = Math.PI * (i / 5 - .5), d = i % 2 ? r * .48 : r; return K.n1(x + d * Math.cos(a)) + ',' + K.n1(y + d * Math.sin(a)); }).join(' ')}" fill="${f}"/>`;
    // L'eau : trois vagues de papier, l'une sur l'autre.
    const vague = (y, a, n, f) => { let d = `M-40 ${y}`; const w = 1130 / n; for (let i = 0; i < n; i++) d += `q${w / 4} ${-a} ${w / 2} 0t${w / 2} 0`; return pose(K.p(d + 'V1640H-40Z', f, tr), 0, -5, 6, .28); };
    let s = K.fond(E1) + vague(560, 44, 3, E2) + (nb ? '' : K.grain(.12, '#04232a', { fin: .7 }));
    // La queue, en bas, qui portera les cases ; sa crête.
    const pic = (x, y, a, r, f = C2) => K.g(x, y, K.p(`M${-r} 0Q${-r * .1} ${-r * .7} 0 ${-r * 1.5}Q${r * .1} ${-r * .7} ${r} 0Z`, f, tr), 1, a);
    s += vague(1262, 26, 4, E3);
    s += pose(K.suite(9, i => pic(140 + i * 96, 1322 - i * 1.5, 0, 36)).join('') + K.p('M1100 1180C1080 1290 1010 1300 900 1306H90C20 1306 -10 1352 -60 1330C-30 1400 -20 1484 60 1486H1100Z', Cr, tr));
    // Le dos et sa crête, le corps, la mâchoire du bas : une seule feuille verte.
    s += pose(K.suite(8, i => pic(26 + (i === 0 ? 6 : 0), 440 + i * 104, -90, 40)).join(''), 2, 3);
    s += pose(K.p('M-60 260L190 330L1110 556V640C1010 676 940 640 1000 720C1060 860 1056 1080 1000 1200C960 1290 880 1290 800 1290H230C90 1290 40 1240 22 1150C-6 960 6 640 24 420Z', Cr, tr), 5, 8, 8);
    // La gueule ouverte, les dents, le titre qui descend dans la gorge.
    s += K.p('M176 330L1100 48V560Z', nb ? '#fff' : K.degrade('gorge', [[0, '#6d1420'], [.45, '#b52f34'], [1, Gu]], 0), nb ? K.o(2.4) : '');
    const mach = (x, haut) => haut ? 330 - (x - 176) * .3052 : 330 + (x - 176) * .2489;
    const dents = (haut, X) => X.map(([x, r]) => { const y = mach(x, haut), Y = mach(x + r * 1.5, haut), h = r * 1.55; return K.p(haut ? `M${x} ${y - 6}Q${x + r * .55} ${y + h * .4} ${x + r * .85} ${(y + Y) / 2 + h}Q${x + r * 1.15} ${y + h * .3} ${x + r * 1.5} ${Y - 6}Z` : `M${x} ${y + 6}Q${x + r * .55} ${y - h * .4} ${x + r * .85} ${(y + Y) / 2 - h}Q${x + r * 1.15} ${y - h * .3} ${x + r * 1.5} ${Y + 6}Z`, Ve, tr); }).join('');
    s += pose(dents(false, [[496, 17], [574, 20], [664, 24], [770, 28], [890, 31], [1010, 34]]), 1, 2, 2, .3);
    s += pose(K.p('M-60 380V-60H1110V46L190 330Q100 372 -60 380Z', Cr, tr) + dents(true, [[352, 12], [410, 14], [478, 17], [556, 20], [648, 24], [756, 28], [874, 31], [996, 34]]), 3, 8, 7);
    s += K.p('M600 -40L560 60M680 -40L640 40M760 -40L726 22', 'none', K.o(6, 'opacity=".8"', C2));
    // L'œil, malin.
    s += pose(K.p('M96 158C96 60 190 30 262 66C322 96 326 170 300 210Z', C2, tr)) + pose(K.ro(206, 140, 58, Ve, tr), 1, 3, 3) + K.p('M212 98C232 118 232 164 212 184C194 164 194 118 212 98Z', E, '') + K.ro(220, 122, 7, '#fff', '') + K.p('M136 122C164 66 236 62 272 108', 'none', K.o(15, '', nb ? '#111' : Cr));
    s += pose(K.g(456, 86, K.p('M-98 -34L94 -38L100 34L-92 38Z', Ve, tr) + K.t(-46, 1, 'n° ' + K.n, 40, LS) + K.points(18, 0, { pas: 17, signe: (x, y, p) => K.p(`M${x - 7} ${y - 12}H${x + 7}L${x} ${y + 14}Z`, p ? E : '#fff', K.o(2)) }), 1, -4), 2, 4, 3);
    const TI = [...this.nom], ta = i => 46 + 94 * (i / (TI.length - 1)) ** 1.25; let y0 = 0; s += `<text x="346" y="336" font-family="'Londrina Solid'" font-weight="900" font-size="48" fill="${nb ? '#111' : Ve}" ${nb ? '' : `style="filter:drop-shadow(2px 5px 2px rgba(60,0,10,.5))"`}>${TI.map((c, i) => { const y = ta(i) * .35 - i * 1.6, d = y - y0; y0 = y; return `<tspan font-size="${K.n1(ta(i))}" dy="${K.n1(i ? d : y - 0)}">${c === ' ' ? '\u00a0' : c}</tspan>`; }).join('')}</text>`;
    // Le ventre : la consigne, l'exemple, et les huit mots avalés.
    s += pose(K.p('M78 560C78 492 130 458 210 462C490 470 690 646 980 650V1160Q980 1262 880 1262H176Q78 1262 78 1166Z', Ve, tr), 0, -2, 7, .35) + K.dans('ventre', '<path d="M78 560C78 492 130 458 210 462C490 470 690 646 980 650V1160Q980 1262 880 1262H176Q78 1262 78 1166Z"/>', K.suite(6, i => K.p(`M60 ${716 + i * 116}Q525 ${744 + i * 116} 1000 ${716 + i * 116}`, 'none', K.o(3, 'opacity=".5"', nb ? '#ccc' : '#e9cf96'))).join(''));
    s += K.consigne(106, 506, 486, 210, { z: 29.5, lh: 1.17, v: 'center', css: 'text-indent:0;' }).replace('text-wrap:pretty', 'text-wrap:wrap');
    const G = nb ? undefined : ['#12302b', '#28404a', '#4b6872', '#f2a541'];
    s += pose(K.g(792, 698, K.p('M-186 -42L180 -36L186 44L-178 40Z', nb ? '#fff' : '#fff', tr) + K.ico('blackbird', -140, 0, 72, { teintes: G }) + K.t(-26, 2, 'CORJOLI', 40, LS) + K.p('M46 0H72M62 -10L74 0L62 10', 'none', K.o(4)) + K.t(130, -14, 'COR', 34, { ...LS, f: E }) + K.t(130, 18, 'BEAU', 34, { ...LS, f: nb ? '#111' : Gu }), 1, -1.5), 2, 4, 3);
    // Une bande par mot, sur toute la largeur du ventre : le mot à gauche, de grandes cases à droite.
    const teinte = nb ? ['#fff', '#fff', '#fff'] : ['#ffffff', '#fbd68a', '#bfe0dc'], c = 49.5;
    s += M.map((q, i) => { const [m, l, k] = q, y = 786 + i * 61, a = [-.4, .3, .4, -.3, -.4, .3, .4, -.3][i], v = vrai(q), j = K.alea(i + 3), b = () => j(-3, 3); return pose(K.g(529, y, K.p(`M${-448 + b()} ${-26 + b()}L-190 ${-27 + b()}L120 ${-26 + b()}L${447 + b()} ${-27 + b()}L${447 + b()} ${27 + b()}L160 ${27 + b()}L-140 ${26 + b()}L${-448 + b()} ${27 + b()}Z`, teinte[i % 3], tr), 1, a), 2, 4, 2.5) + K.ro(102, y, 20, nb ? '#111' : E, '') + K.t(102, y, i + 1, 29, { ...LS, f: '#fff' }) + K.t(134, y + 1, m, 39, { ...LS, a: 'start', ls: 1 })
      + K.suite(l, n => { const u = 420 + (n + .5) * c; return K.r(u - 23.5, y - 23, 47, 46, n === k ? (nb ? '#dedede' : '#f7b53f') : '#fff', 4, K.o(n === k ? 3.4 : 1.9)) + (n === k ? etoile(u + 17, y - 19, 10, nb ? '#111' : Gu) : '') + K.corr(K.t(u, y + 1, v[n], 38, { ...LS, f: n === k ? K.ROUGE : nb ? '#555' : '#3f7f3a' })); }).join(''); }).join('');
    // Les petites mains, contentes, sur le ventre.
    const main = (x, y, k) => pose(K.g(x, y, K.p('M-70 -44C-30 -60 14 -52 34 -30Q60 -40 62 -20Q84 -22 80 0Q92 14 72 22Q64 40 44 28C10 48 -40 40 -74 30Z', Cr, tr), 1, 0, k), 2, 6, 5);
    s += main(24, 1236, .74) + main(1026, 1236, -.74);
    // En bas, l'eau calme.
    s += pose(K.p('M-40 1494Q250 1484 525 1496T1090 1490V1640H-40Z', E1, tr), 0, -4, 5, .3);
    return s + K.cases(1384, { cote: 86, jeu: 22, F: 'londrina-solid', z: 66, marque: 27, dessin: (x, y, c, i) => pose(K.p(`M${x + 1} ${y + 2}L${x + c - 2} ${y - 1}L${x + c} ${y + c}L${x - 1} ${y + c - 2}Z`, Ve, nb ? K.o(3) : ''), 2, 4, 3) }) + K.pied({ z: 20, f: nb ? E : '#fdf0cf' }); },
  etapes: ['Il faut deviner OÙ est le cousin : MAI-BRUIT, MAI-SON ; TRI-COIN, TRI-ANGLE ; OCÉAN-CREDI, MER-CREDI.', 'Et encore : VELO-URS, AUTO-MNE, TOURNE-SOL, TROTTI-NETTE, GRE-NOUILLE.', 'Les lettres étoilées font DENTISTE. Avec des dents pareilles, il en aura besoin !'] };

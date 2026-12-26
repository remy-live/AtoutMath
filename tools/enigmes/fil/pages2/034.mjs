// LE CARNET DE L'EXPLORATEUR — un plan de galeries, sept notes : ce qu'il voit dans chaque salle, jamais de quel côté il repart. Un virage est un virage dans tous les sens (l'exemple le montre).
// Le piège : au fond de l'impasse, il fait demi-tour, et la même salle est notée deux fois. verifier() essaie toutes les marches de sept salles, demi-tours permis partout : une seule colle.
// Trois fourches se ressemblent autour du carrefour, chacune a son impasse : c'est la suite qui tranche. Si l'on oublie de noter la première salle, aucune marche ne tient.
const NX = 6, NY = 6, DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]], DEPART = 12;
// Les ouvertures de chaque salle, un chiffre par salle : 1 à droite, 2 en bas, 4 à gauche, 8 en haut, et l'on additionne (a = 10… f = 15). « . » : pas de salle.
const PLAN = '.35754' + '1e2a16' + '5feb7c' + '1e9fd6' + '1f5f5e' + '.95d48', LETTRES = '.MIETN' + 'RBUMOD' + 'SAVRTO' + 'OCLEPA' + 'NHISUL' + '.EMANV';
const CARNET = ['tout droit', 'carrefour', 'fourche', 'impasse', 'fourche', 'carrefour', 'virage'];
const O = [...PLAN].map(c => DIR.map((_, d) => c === '.' ? 0 : parseInt(c, 16) >> d & 1));
/** Ce que l'explorateur voit dans une salle, d'après ses ouvertures. */
const vu = (o) => { const k = o.reduce((a, b) => a + b); return k === 1 ? 'impasse' : k === 3 ? 'fourche' : k === 4 ? 'carrefour' : (o[0] && o[2]) || (o[1] && o[3]) ? 'tout droit' : 'virage'; };
const voisines = (a) => DIR.flatMap(([x, y], d) => O[a][d] && !(a === DEPART && d === 2) ? [a + x + NX * y] : []);
const marches = () => { O.forEach((o, a) => o.forEach((v, d) => { if (v && !(a === DEPART && d === 2) && !O[a + DIR[d][0] + NX * DIR[d][1]]?.[(d + 2) % 4]) throw new Error('galerie coupée en ' + a); }));
  const S = [], va = (L) => { if (vu(O[L.at(-1)]) !== CARNET[L.length - 1]) return; if (L.length === CARNET.length) { S.push(L); return; } voisines(L.at(-1)).forEach(b => va([...L, b])); }; va([DEPART]); return S; };
const trajet = () => { const S = marches(); if (S.length !== 1) throw new Error(S.length + ' trajets possibles'); return S[0]; };
export default { nom: 'Le carnet de l’explorateur', reponse: 'SACOCHE', dur: 3, maths: ['repérage', 'logique'], mecanisme: 'le trajet sans les directions', h: 590, source: 'nouveau',
  intro: 'De salle en salle, il a noté ce qu’il voyait, mais jamais de quel côté il repartait. Un seul trajet du plan colle à son carnet.',
  pouce: 'Au fond d’une impasse, il ne reste qu’une chose à faire : demi-tour !',
  verifier: () => trajet().map(a => LETTRES[a]).join(''), marque: (K, i) => K.mq(i + 1),
  image: (K) => { const o = K.o(3.6); return K.p('M-30 -14C-30 -58 30 -58 30 -14', 'none', K.o(7)) + K.p('M-40 -14H40V34Q40 42 32 42H-32Q-40 42 -40 34Z', '#fff', o) + K.p('M-40 -14H40V6Q40 18 0 22Q-40 18 -40 6Z', K.c('rouge'), o) + K.r(-8, 12, 16, 20, K.c('jaune'), 3, K.o(3)) + K.p('M0 20v5', 'none', K.o(3)) + K.hach([[28, 22], [39, 20], [39, 38], [28, 38]], 3, 1.6); },
  decor: (K) => { const o = K.o(4), b = '#fff'; // une porte de pierre, et quelqu'un derrière
    const px = (a, r) => [r * Math.cos(a), -118 - r * Math.sin(a)], pierre = (i, n) => { const a = Math.PI * i / n, c = Math.PI * (i + 1) / n, [x, y] = px(a, 58), [X, Y] = px(c, 58), [u, v] = px(c, 96), [U, V] = px(a, 96); return K.p(`M${K.n1(x)} ${K.n1(y)}L${K.n1(X)} ${K.n1(Y)}L${K.n1(u)} ${K.n1(v)}L${K.n1(U)} ${K.n1(V)}Z`, i === 3 ? K.c('rouge') : b, o); };
    return K.ro(0, -122, 116, K.c('paille'), 'stroke="none"') + K.p('M-60 0V-118A60 60 0 0 1 60 -118V0Z', K.encre, o) + K.suite(7, i => pierre(i, 7)).join('') + [-1, 1].map(q => K.suite(3, i => K.r(q < 0 ? -98 : 58, -118 + i * 39.5, 40, 39, b, 3, o)).join('')).join('') + K.hach([[84, -114], [96, -114], [96, -4], [84, -4]], 3, 1.5)
      + [-1, 1].map(q => K.p(`M${q * 22 - 13} -96Q${q * 22} -110 ${q * 22 + 13} -96Q${q * 22} -84 ${q * 22 - 13} -96Z`, K.c('jaune'), 'stroke="none"') + K.ov(q * 22, -96, 3, 7, K.encre, '')).join('') + K.p('M-88 -96q6 8 14 6M-90 -20q8 -8 16 -4M66 -70q8 6 16 2', 'none', K.o(2.2)) + K.touffe(-112, 0) + K.touffe(112, 0) + K.touffe(-104, 0); },
  dessin: (K) => { const T = K.sol ? trajet() : [], P = 66, X0 = 268, Y0 = 170, LG = 17, xy = (a) => [X0 + (a % NX) * P, Y0 + ((a / NX) | 0) * P * 1.13]; let s = '';
    /** Une salle seule, pour la légende : o, ses ouvertures. */
    const salle = (x, y, o) => { const L = DIR.map(([a, b], d) => o[d] ? `M${x} ${y}L${x + a * 24} ${y + b * 24}` : '').join(''); return `<path d="${L}" fill="none" stroke="${K.encre}" stroke-width="${LG + 6}"/>` + K.ro(x, y, 15, '#fff', K.o(3)) + `<path d="${L}" fill="none" stroke="#fff" stroke-width="${LG}"/>`; };
    // ce que les mots veulent dire, chaque fois dans deux sens
    const LEG = [['impasse', [1, 0, 0, 0], [0, 0, 0, 1]], ['tout droit', [1, 0, 1, 0], [0, 1, 0, 1]], ['virage', [0, 1, 1, 0], [1, 0, 0, 1]], ['fourche', [1, 1, 1, 0], [1, 1, 0, 1]], ['carrefour', [1, 1, 1, 1]]];
    s += K.exemple(0, 8, 640, 106, LEG.map(([m, ...R], i) => R.map((o, j) => salle(65 + i * 125 + (R.length > 1 ? j * 58 - 29 : 0), 38, o)).join('') + K.t(65 + i * 125, 88, m, 24, { w: 700 })).join(''));
    // le plan : la terre, puis les galeries, creusées d'un seul trait
    const x0 = X0 - 40, y0 = Y0 - 34, x1 = X0 + 5 * P + 40, y1 = Y0 + 5 * P * 1.13 + 34, G = O.flatMap((o, a) => o.flatMap((v, d) => { const [x, y] = xy(a), q = DIR[d]; return v && (d < 2 || (a === DEPART && d === 2)) ? [`M${x} ${K.n1(y)}L${a === DEPART && d === 2 ? x0 - 3 : K.n1(x + q[0] * P)} ${K.n1(y + q[1] * P * 1.13)}`] : []; })).join('');
    s += K.r(x0, y0, x1 - x0, y1 - y0, K.c('paille'), 14, K.o(3.4)) + `<path d="${G}" fill="none" stroke="${K.encre}" stroke-width="${LG + 6}"/>`; O.forEach((o, a) => { if (LETTRES[a] !== '.') s += K.ro(...xy(a), 19, '#fff', K.o(3)); }); s += `<path d="${G}" fill="none" stroke="#fff" stroke-width="${LG}"/>`;
    if (K.sol) { const Q = T.map(xy), D = [[x0 - 20, Q[0][1]]]; Q.forEach(([x, y], i) => { const va = T[i + 1] !== undefined && T[i + 2] === T[i], vient = i > 1 && T[i - 2] === T[i], fond = i > 0 && T[i - 1] === T[i + 1]; D.push(...(va ? [[x, y - 6]] : fond ? [[x, y - 6], [x, y + 6]] : vient ? [[x, y + 6]] : [[x, y]])); }); // le demi-tour se voit : un trait à l'aller, un trait au retour
      s += K.p(D.map(([x, y], i) => `${i ? 'L' : 'M'}${K.n1(x)} ${K.n1(y)}`).join(''), 'none', `stroke="${K.nb ? '#888' : '#ff9d8e'}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`); }
    O.forEach((o, a) => { const [x, y] = xy(a); if (LETTRES[a] !== '.') s += K.t(x, y + 1, LETTRES[a], 26, { w: 800, f: T.includes(a) ? K.ROUGE : K.encre }); });
    s += K.fleche(x0 - 32, xy(DEPART)[1], x0 + 2, xy(DEPART)[1], 5.5, 15);
    // le carnet
    const cy = y0, ch = y1 - y0; s += K.r(8, cy + 6, 184, ch - 6, '#fff', 10, K.o(3.4)) + K.suite(6, i => K.ro(30 + i * 28, cy + 20, 4, K.encre, '') + K.p(`M${30 + i * 28} ${cy + 20}v-22q-7 -4 -7 6`, 'none', K.o(3))).join('');
    CARNET.forEach((m, i) => { const y = cy + 66 + i * 54; s += K.li(20, y + 21, 176, y + 21, 1.4) + K.t(30, y, i + 1, 24, { w: 800, f: K.nb ? '#111' : '#e8503b' }) + K.t(48, y, m, 24, { w: 600, a: 'start' }) + K.corr(K.t(186, y, LETTRES[T[i]], 26, { w: 800, f: K.ROUGE, a: 'end' })); });
    return s; },
  etapes: ['Après S et le carrefour A, trois fourches se ressemblent : B, C et V. Chacune mène à une impasse, et de l’impasse on revient à la fourche.', 'Ensuite, il lui faut un carrefour, puis un virage : cela n’arrive qu’en passant par C.', 'Le trajet est S, A, C, O, puis demi-tour : C encore, H et E.'] };

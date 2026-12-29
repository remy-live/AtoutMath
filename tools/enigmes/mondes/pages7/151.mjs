// CAMPING MER TRANQUILLE — huit tentes transparentes, six fiches de réservation : un nombre d'arêtes, de faces ou de sommets, et une seule tente convient. On compte les arêtes cachées, et le sol.
// Les pièges : oublier la base (une pyramide à base hexagonale n'a pas 6 faces mais 7), croire que la canadienne est une pyramide (c'est un prisme : 9 arêtes, 6 sommets), confondre 9 faces et 9 arêtes. Les fausses suites ont été passées au dictionnaire : aucun mot.
// Unicité : verifier() compte faces, arêtes et sommets sur les solides DESSINÉS (relation d'Euler comprise), et cherche pour chaque fiche toutes les tentes possibles : une seule.
import { RIEN, cav, casesA, cerne, compte, cone, crayon, debout, exige, n1, pastille, pyramide, regulier, seul, signes, solide, suite, titre } from '../outils-7-16.mjs';
const prismeCouche = (w, h, p) => ({ V: [[0, 0, 0], [w, 0, 0], [w / 2, h, 0], [0, 0, p], [w, 0, p], [w / 2, h, p]], F: [[0, 1, 2], [3, 4, 5], [0, 1, 4, 3], [1, 2, 5, 4], [2, 0, 3, 5]] });
const maison = (c, h, t) => ({ V: [[0, 0, 0], [c, 0, 0], [c, 0, c], [0, 0, c], [0, h, 0], [c, h, 0], [c, h, c], [0, h, c], [c / 2, h + t, c / 2]], F: [[0, 1, 2, 3], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [4, 5, 8], [5, 6, 8], [6, 7, 8], [7, 4, 8]] });
/** Les huit tentes, dans l'ordre de la page. dx : où se pose l'origine du solide par rapport au centre de l'emplacement. */
const TENTES = [{ l: 'O', S: pyramide(regulier(5, 1, 68), 1.7), u: 96, dx: 0, f: 'citron' }, { l: 'M', S: maison(1.3, .8, .9), u: 100, dx: -88, f: 'menthe' }, { l: 'I', S: pyramide(regulier(6, 1, 8), 1.7), u: 96, dx: 0, f: 'rose' }, { l: 'D', S: debout([[0, 0], [1.35, 0], [1.35, 1.35], [0, 1.35]], 1.35), u: 100, dx: -92, f: 'ciel' },
  { l: 'E', S: pyramide(regulier(3, 1, -78), 1.75), u: 108, dx: -8, f: 'rose' }, { l: 'P', S: prismeCouche(1.4, 1.3, 1.5), u: 100, dx: -96, f: 'abricot' }, { l: 'N', cone: true, u: 100, dx: 0, f: 'citron' }, { l: 'S', S: pyramide([[0, 0], [1.5, 0], [1.5, 1.5], [0, 1.5]], 1.75), u: 100, dx: -100, f: 'menthe' }];
const bilan = (t) => t.cone ? { sommets: 1 } : compte(t.S), FICHES = [[6, 'arêtes'], [5, 'sommets'], [9, 'arêtes'], [7, 'faces'], [10, 'arêtes'], [1, 'sommet']], cle = (q) => q.replace('ê', 'e').replace(/s?$/, 's'), bonne = ([n, q]) => seul(TENTES, t => bilan(t)[cle(q)] === n, n + ' ' + q);
export default { nom: 'Camping Mer Tranquille', reponse: 'ESPION', dur: 1, maths: ['reconnaître pyramides, cône et prisme ; compter faces, arêtes et sommets'], mecanisme: 'une tente pour chaque fiche', monde: 'le premier camping de la Lune, ses tentes transparentes et son gardien, un poisson rouge dans son casque', source: '4e, chapitre 16',
  police: 'nunito', polices: ['righteous', 'barlow-condensed'], C: { encre: '#191a33', nuit: '#191a33', nuit2: '#2b2c55', lune: '#d9d6e6', lune2: '#bdb8d3', rose: '#ffb3c7', citron: '#ffe27a', menthe: '#a6ecd2', abricot: '#ffc798', ciel: '#a9d8ff', poisson: '#ff7a2f', eau: '#bfeaf5', creme: '#fffdf6', corr: '#d0104c' },
  NB: { nuit: '#ffffff', nuit2: '#ffffff', lune: '#ffffff', lune2: '#e9e9e9', rose: '#ffffff', citron: '#ffffff', menthe: '#ffffff', abricot: '#ffffff', ciel: '#ffffff', poisson: '#cfcfcf', eau: '#ffffff', creme: '#ffffff' },
  consigne: 'Les tentes sont transparentes : on voit en pointillé les arêtes cachées. Le sol est une face. Trouve la tente de chaque fiche, et écris sa lettre.', pouce: 'Combien de côtés a la base ? Combien d’arêtes montent jusqu’à la pointe ?',
  verifier: () => { TENTES.forEach(t => t.cone || compte(t.S)); return FICHES.map(f => bonne(f).l).join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { A, F, Fr, Fv, Fq, D, C, T } = crayon(K, 4), clair = nb ? '#111111' : '#ffffff';
    let s = K.fond(nb ? '#fff' : K.degrade('nuit', [[0, '#12132a'], [.2, '#23244a'], [.32, '#3a3970'], [1, '#3a3970']], 90));
    s += C(suite(46, i => K.ro((i * 197.3) % 1050, i % 3 ? (i * 23.7) % 60 : 130 + (i * 83.7) % 300, 1.4 + (i % 3), '#ffffff', `${RIEN} opacity="${.5 + (i % 4) * .15}"`)).filter((_, i) => i % 3 || (i * 197.3) % 1050 > 690).join(''));
    // Le sol : l'horizon courbe, des cratères à l'écart des tentes.
    s += F('M-40 470C200 404 850 404 1090 470V1640H-40Z', c('lune')) + [[300, 452, 34, 8], [760, 448, 44, 9], [524, 806, 54, 12], [40, 800, 60, 14], [1010, 812, 50, 12], [296, 1126, 40, 9], [760, 1130, 46, 9]].map(([x, y, a, b]) => K.ov(x, y, a, b, c('lune2'), nb ? K.o(2.4, '', '#888') : RIEN) + C(K.p(`M${x - a} ${y}A${a} ${b} 0 0 1 ${x + a} ${y}`, 'none', K.o(3, '', '#9a94b8')))).join('');
    // La Terre se lève.
    s += K.dans('terre', '<path d="M-40 -40H1090V444C850 400 200 400 -40 470Z"/>', Fr(980, 420, 74, nb ? '#ffffff' : '#4aa3e8') + (nb ? '' : K.dans('globe', '<circle cx="980" cy="420" r="72"/>', K.p('M920 380C950 350 990 360 984 388S940 402 934 430S900 410 920 380ZM1000 400C1030 380 1060 400 1050 430S1010 430 1000 400Z', '#7fd08a', RIEN))));
    s += titre(K, 70, 92, 'Camping Mer Tranquille', 65, { F: 'righteous', a: 'start', f: c('citron'), bord: E, be: 13, ombre: '#ff7a9c', dx: 5, dy: 6 });
    s += Fr(932, 92, 48, c('creme')) + K.t(932, 95, K.n, 44, { w: 800 }) + signes(K, 716, 180, 46, (p) => Fr(0, 0, 18, p ? c('citron') : c('nuit'), p ? '#111111' : '#ffffff', 3.4) + (nb ? '' : K.ro(0, 0, 18, 'none', K.o(3.4, '', '#ffffff'))));
    s += K.consigne(66, 144, 610, 262, { z: 42, w: 700, lh: 1.2, f: clair });
    // ── Les huit tentes. ──
    const X = [178, 410, 642, 874], Y = [742, 1066];
    s += TENTES.map((t, i) => { const x = X[i % 4], y = Y[Math.floor(i / 4)], ton = K.lum(c(t.f)) > 2 ? 0 : c(t.f), P = cav(x + t.dx * t.u / 100, y - 34, t.u, { k: .42, a: 34 }), ok = FICHES.findIndex(f => bonne(f) === t);
      const g = C(K.ov(x, y - 26, 118, 24, '#9a94b8', `${RIEN} opacity=".45"`));
      const fig = t.cone ? cone(K, [x, y - 48], 92, 24, 176, { f: ton, e: 4.4, ec: 3.4 }).svg : solide(K, t.S, P, { f: (n) => nb ? '#ffffff' : K.mele(ton, n[1] > .5 ? '#ffffff' : n[0] > .3 ? '#8a7fb0' : '#ffffff', n[1] > .5 ? .5 : n[0] > .3 ? .28 : .12), e: 4.4, ec: 3.4, tirets: '3 10' });
      return g + fig + pastille(K, x, y + 27, t.l, 30, { f: c('creme'), z: 44 }) + (ok >= 0 ? cerne(K, `M${x - 32} ${y + 27}a32 32 0 1 0 64 0a32 32 0 1 0 -64 0Z`, 6) : ''); }).join('');
    s += gardien(884, 306);
    // ── Les fiches de réservation, avec leur case. ──
    s += A('M-40 1136H1090V1640H-40Z', c('nuit2')) + D('M-40 1136H1090', 5);
    const w = 148, xs = suite(6, i => 66 + i * 154); s += FICHES.map(([n, q], i) => Fq(xs[i], 1160, w, 314, c('creme'), 14) + Fr(xs[i] + w / 2, 1182, 8, c('nuit2'), '#ffffff', 3) + K.t(xs[i] + w / 2, 1240, n, 72, { w: 800 }) + K.t(xs[i] + w / 2, 1300, q, 42, { F: 'barlow-condensed', w: 600 })).join('') + casesA(K, xs.map(x => [x + 19, 1340]), { cote: 110, rx: 10, z: 84, e: 5 });
    return s + K.pied({ w: 500, z: 19, f: clair });
    /** Le gardien : un poisson rouge ; son casque est son bocal. */
    function gardien(x, y) { let g = '';
      g += F('M-66 176C-74 96 -52 62 0 62S74 96 66 176Z', c('creme')) + Fq(-28, 104, 56, 34, c('ciel'), 6) + C(K.ro(-14, 121, 6, '#ff7a9c', RIEN) + K.ro(4, 121, 6, '#ffd24a', RIEN)) + D('M16 112v18', 4);
      g += T('M-54 96Q-124 104 -150 58', 24, c('creme')) + T('M54 98Q92 116 82 150', 24, c('creme'));
      g += D('M-152 44V-14', 8, '#8a6a4c') + Fq(-222, -66, 138, 56, c('citron'), 6) + K.decor(K.t(-153, -37, 'COMPLET', 25, { w: 800 })) + Fr(-152, 42, 17, c('abricot')) + D('M-160 36h14M-160 45h14', 3) + Fr(80, 156, 17, c('abricot'));
      g += Fv(0, 62, 44, 13, c('lune2')) + Fr(0, -18, 82, nb ? '#ffffff' : '#e9f8fc') + K.dans('bocal', '<circle cx="0" cy="-18" r="79"/>', C(K.p('M-90 -46Q-45 -58 0 -46T90 -46V80H-90Z', '#8fdcec', RIEN))) + D('M-76 -46Q-38 -57 0 -46T76 -46', 3.4, nb ? '#777' : '#3fa9c4');
      g += F('M34 -10C52 -34 70 -34 66 -16C64 -6 64 4 68 14C60 26 44 14 34 2Z', c('poisson')) + F('M-54 -2C-50 -34 -16 -40 8 -30C28 -22 40 -10 42 -4C34 14 14 30 -12 30C-38 30 -54 18 -54 -2Z', c('poisson')) + F('M-6 -33C4 -46 22 -42 24 -24C14 -30 4 -32 -6 -33Z', c('poisson'));
      g += [-36, -10].map((X) => K.ro(X, -10, 13, '#ffffff', K.o(3)) + K.ro(X - 3, -8, 5.6, E, RIEN)).join('') + D('M-34 14q8 6 16 0', 4) + D('M6 2q10 6 6 16', 3.4) + [[-60, -34, 5], [-66, -22, 3.4]].map(([a, b, r]) => K.ro(a, b, r, '#ffffff', K.o(2.4))).join('');
      return K.g(x, y, g + K.ro(0, -18, 82, 'none', K.o(4.4)) + D('M-58 -56Q-46 -80 -22 -86', 6, '#ffffff', '#bbbbbb')); } },
  etapes: ['Une pyramide dont la base a n côtés a n arêtes en bas et n qui montent. 6 arêtes : base triangulaire, E. 10 arêtes : base à 5 côtés, O.', 'Pyramide à base carrée : 4 sommets en bas et la pointe, 5 sommets, S. Base à 6 côtés : 6 triangles et le sol, 7 faces, I.', 'La tente P est un prisme couché : 3 + 3 + 3 = 9 arêtes. Le cône n’a qu’un sommet, N. Le mot est ESPION.'] };

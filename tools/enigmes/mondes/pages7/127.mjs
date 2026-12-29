// FAUTE DE PREUVE ! — cinq preuves, une faute de raisonnement dans chacune ; huit fautes possibles dans le carnet de l'arbitre. On ne cherche pas la ligne, on NOMME l'erreur.
// Les cinq : oublier les carrés ; prendre « presque égal » pour « égal » ; placer l'angle droit au mauvais sommet ; élever la somme au carré ; ne pas isoler le plus grand côté. Les trois autres (un calcul raté, le dessin, un côté compté deux fois) ne sont nulle part.
// Unicité : verifier() lit les nombres et la conclusion ÉCRITS, essaie les huit fautes sur chaque preuve et en exige une seule. Toutes les suites de cinq lettres du carnet, à une ou deux erreurs près, ont été passées au dictionnaire : aucun autre mot (et pas de M à côté de R, D et E : une classe le voit).
import { RIEN, boucle, carresH, cerne, crayon, exige, ombre, oval, pastille, rect, seul, signes, suite, test, titre } from '../outils-7-13.mjs';
/** Une preuve : ses côtés, ce qui est comparé (texte et valeurs), la conclusion. */
const PREUVES = [
  { c: [5, 12, 13], t: ['Côtés : 5, 12, 13.', '5 + 12 = 17, pas 13.', 'Donc pas rectangle.'] },
  { c: [7, 11, 13], t: ['Côtés : 7, 11, 13.', '7² + 11² = 170, 13² = 169.', 'Donc rectangle.'] },
  { c: [9, 12, 15], n: ['AB', 'BC', 'AC'], t: ['AB = 9, BC = 12, AC = 15.', '9² + 12² = 225, 15² = 225.', 'Donc rectangle en A.'] },
  { c: [6, 8, 10], t: ['Côtés : 6, 8, 10.', '(6 + 8)² = 196, 10² = 100.', 'Donc pas rectangle.'] },
  { c: [8, 15, 17], t: ['Côtés : 8, 15, 17.', '8² + 17² = 353, 15² = 225.', 'Donc pas rectangle.'] }];
/** Ce que dit la deuxième ligne : { mode, a, b, s, g, h }. */
const lue = ({ t }) => { let m = t[1].match(/^(\d+) \+ (\d+) = (\d+), pas (\d+)\.$/); if (m) return { mode: 'sans', a: +m[1], b: +m[2], s: +m[3], g: +m[4], h: +m[4] }; m = t[1].match(/^\((\d+) \+ (\d+)\)² = (\d+), (\d+)² = (\d+)\.$/); if (m) return { mode: 'somme', a: +m[1], b: +m[2], s: +m[3], g: +m[4], h: +m[5] }; m = t[1].match(/^(\d+)² \+ (\d+)² = (\d+), (\d+)² = (\d+)\.$/); exige(m, 'ligne illisible : ' + t[1]); return { mode: 'carres', a: +m[1], b: +m[2], s: +m[3], g: +m[4], h: +m[5] }; };
const oui = ({ t }) => !/pas/.test(t[2]);
const FAUTES = [
  ['R', 'met la somme au carré', (p) => lue(p).mode === 'somme'], ['I', 'rate un calcul', (p) => { const { mode, a, b, s, g, h } = lue(p); return s !== { sans: a + b, somme: (a + b) ** 2, carres: a * a + b * b }[mode] || h !== (mode === 'sans' ? g : g * g); }],
  ['D', 'se trompe de sommet', (p) => { const v = p.t[2].match(/en ([A-Z])/); return !!v && test(p.c).droit && p.n[p.c.indexOf(test(p.c).c)].includes(v[1]); }], ['H', 'oublie les carrés', (p) => lue(p).mode === 'sans'],
  ['G', 'compte un côté deux fois', (p) => { const l = lue(p); return new Set([l.a, l.b, l.g]).size < 3 || [l.a, l.b, l.g].some(v => !p.c.includes(v)); }], ['Y', 'prend « presque » pour « égal »', (p) => { const l = lue(p); return l.s !== l.h && oui(p); }],
  ['E', 'rate le plus grand côté', (p) => lue(p).g !== test(p.c).c], ['L', 'se fie au dessin', (p) => /œil|dessin|voit/.test(p.t.join(' '))]];
const faute = (p, i) => seul(FAUTES, ([, , f]) => f(p), 'preuve ' + (i + 1));
export default { nom: 'Faute de preuve !', reponse: 'HYDRE', dur: 2, maths: ['raisonner : trouver l’erreur dans une démonstration (réciproque de Pythagore)'], mecanisme: 'nommer la faute de chaque preuve', monde: 'un terrain de foot vu d’en haut, un canari arbitre qui n’a jamais eu besoin de sifflet', source: '4e, chapitre 13',
  police: 'barlow-condensed', polices: ['alfa-slab-one'], C: { encre: '#13261f', pre: '#3fae5a', pre2: '#4dbb67', craie: '#e9ffe9', creme: '#fffbe8', jaune: '#ffd33d', rouge: '#e8303f', maillot: '#2c3138', plume: '#ffd83f', plume2: '#f4b91f', bec: '#ff8a2a', carnet: '#ffe99a', corr: '#c40f3c' },
  NB: { pre: '#ffffff', pre2: '#ffffff', craie: '#999999', creme: '#ffffff', jaune: '#ffffff', rouge: '#bbbbbb', maillot: '#a5a5a5', plume: '#ffffff', plume2: '#dddddd', bec: '#cccccc', carnet: '#ffffff' },
  consigne: 'Dans chacune de ces cinq preuves, une faute de raisonnement. Trouve-la dans le carnet de l’arbitre et écris sa lettre. Trois fautes ne servent pas.',
  pouce: 'Refais le test toi-même : à quelle ligne ta copie n’est-elle plus la même ?',
  verifier: () => PREUVES.map((p, i) => faute(p, i)[0]).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, AL = 'alfa-slab-one', cr = crayon(K, 4.6), { F, Fr, Fv, Fq, C, D, T, oeil } = cr;
    let s = K.fond(c('pre')) + C(suite(6, i => K.r(-30, 20 + i * 270, 1110, 135, c('pre2'), 0, RIEN)).join(''));
    s += C(K.ro(525, 740, 215, 'none', K.o(9, 'opacity=".55"', c('craie'))) + K.p('M-30 700H1080', 'none', K.o(9, 'opacity=".55"', c('craie'))));
    // ── Le titre, le numéro sur un ballon, la difficulté en cartons. ──
    s += titre(K, 70, 112, 'Faute', 100, { F: AL, a: 'start', f: c('creme'), bord: E, be: 16, ombre: E, dx: 5, dy: 8 }) + titre(K, 70, 216, 'de preuve !', 88, { F: AL, a: 'start', f: c('jaune'), bord: E, be: 16, ombre: E, dx: 5, dy: 8 });
    s += Fr(476, 104, 52, c('creme'), '#ffffff', 5) + K.t(476, 106, K.n, 56, { w: 800 }) + signes(K, 566, 104, 46, (p) => K.g(0, 0, Fq(-17, -25, 34, 50, p ? c('rouge') : nb ? '#ffffff' : c('pre2'), 5, p ? '#555555' : '#ffffff', 4), 1, 8));
    s += K.consigne(66, 278, 590, 254, { z: 42, w: 700, lh: 1.15 });
    s += canari(826, 634);
    // ── Les cinq preuves. ──
    const P = [[60, 540], [60, 706], [60, 872], [540, 706], [540, 872]];
    s += PREUVES.map((p, i) => { const [x, y] = P[i], w = 450, h = 150; return ombre(K, rect(x, y, w, h, 12), 5, 7, .25) + Fq(x, y, w, h, '#ffffff', 12, '#ffffff', 4.6) + K.txt(x + 48, y + 4, w - 92, h - 8, carresH(p.t.join('<br>')), { z: 38, w: 600, lh: 1.16, v: 'center', a: 'center' }) + Fq(x - 6, y - 10, 50, 50, E, 9, '#ffffff', 4) + K.t(x + 19, y + 17, i + 1, 42, { w: 800, f: nb ? '#111' : '#ffffff' }) + K.corr(pastille(K, x + w - 20, y + 12, faute(p, i)[0], 27, { f: K.ROUGE, t: '#ffffff', z: 42, w: 800, dy: 1 })); }).join('');
    // ── Le carnet de l'arbitre. ──
    const Y = 1048; s += ombre(K, rect(54, Y, 942, 276, 14), 7, 9, .28) + Fq(54, Y, 942, 276, c('carnet'), 14, '#ffffff', 5) + suite(16, i => Fq(88 + i * 57, Y - 13, 13, 28, '#ffffff', 6, '#ffffff', 3.4)).join('');
    const bon = PREUVES.map((p, i) => faute(p, i)[0]);
    s += FAUTES.map(([l, t], i) => { const x = 76 + (i % 2) * 438, y = Y + 54 + Math.floor(i / 2) * 62, k = bon.indexOf(l); return pastille(K, x + 24, y, l, 25, { f: c('jaune'), z: 42, w: 800, dy: 1 }) + K.t(x + 60, y + 2, t, t.includes('«') ? 36 : 38, { a: 'start', w: 600 }) + (k >= 0 ? cerne(K, oval(x + 24, y, 28), 5) : ''); }).join('');
    s += K.cases(1370, { cote: 104, jeu: 76, rx: 10, z: 84, x: 551, dessin: (x, y, q, i) => K.r(x, y, q, q, '#fff', 10, K.o(5)) + Fq(x - 50, y + 27, 50, 50, E, 9, '#ffffff', 4) + K.t(x - 25, y + 54, i + 1, 42, { w: 800, f: nb ? '#111' : '#ffffff' }) });
    return s + K.pied({ w: 700, z: 21, f: E });
    /** Le canari arbitre : maillot noir, short blanc, carton levé ; il siffle sans sifflet. Les pattes en (x, y). */
    function canari(x, y) { const M = c('maillot'), P = c('plume'), P2 = c('plume2'), B = c('bec'); let g = C(K.ov(4, 4, 130, 13, '#0f2a1a', `${RIEN} opacity=".35"`));
      g += [-1, 1].map(q => D(`M${q * 26} -70V-8M${q * 26 - 20} -2L${q * 26} -12L${q * 26 + 20} -2M${q * 26} -12V2`, 8, B, '#111111')).join('');
      g += F('M-54 -110L-128 -30L-96 -26L-84 -10L-32 -72Z', P2, '#dddddd');
      const corps = boucle([[-92, -150], [-84, -236], [-38, -296], [38, -296], [84, -236], [92, -150], [54, -74], [0, -56], [-54, -74]]);
      g += F(corps, M, '#a5a5a5') + F('M-30 -292L0 -252L30 -292Z', '#ffffff') + D('M0 -250V-112', 3.4, nb ? '#111' : '#59616e') + Fq(26, -232, 34, 38, c('jaune'), 5, '#ffffff', 3.6);
      g += F('M-74 -106C-40 -86 40 -86 74 -106L62 -56L8 -50L0 -74L-8 -50L-62 -56Z', '#ffffff', '#ffffff');
      // L'aile gauche lève le carton ; la droite tient le carnet.
      g += T('M-102 -262C-136 -278 -146 -312 -140 -352', 32, P, '#ffffff') + T('M-76 -230L-108 -256', 42, M, '#a5a5a5') + K.g(-140, -400, Fq(-29, -42, 58, 84, c('rouge'), 7, '#bbbbbb', 5), 1, -9) + F('M-160 -366C-164 -386 -146 -392 -138 -384C-128 -392 -112 -384 -118 -364C-122 -350 -154 -350 -160 -366Z', P, '#ffffff');
      g += T('M104 -198C116 -176 106 -158 84 -152', 32, P, '#ffffff') + T('M76 -230L104 -208', 42, M, '#a5a5a5') + K.g(62, -146, Fq(-26, -34, 52, 66, c('carnet'), 5) + D('M-14 -16H14M-14 -2H14M-14 12H4', 3.4), 1, -12) + Fr(88, -146, 15, P, '#ffffff');
      // La tête, la houppe, et le bec grand ouvert.
      g += F('M-20 -424C-44 -452 -30 -466 -16 -446C-14 -478 8 -478 8 -448C22 -470 40 -456 22 -424Z', P2, '#dddddd') + F(boucle([[0, -432], [58, -412], [82, -354], [62, -296], [0, -276], [-62, -296], [-82, -354], [-58, -412]]), P, '#ffffff');
      g += [-1, 1].map(q => oeil(q * 34, -366, 15, -.2, .2) + D(`M${q * 14} -392L${q * 56} -404`, 7) + C(K.ov(q * 58, -330, 12, 8, '#ff9d5c', RIEN))).join('');
      g += F('M-32 -342C-14 -354 14 -354 32 -342L0 -322Z', B, '#cccccc') + F('M-20 -330L0 -320L20 -330L0 -294Z', B, '#cccccc');
      g += D('M92 -330L118 -338M92 -314L120 -310M86 -298L108 -284', 6, '#ffffff', '#111111');
      return K.g(x, y, g, .98); } },
  etapes: ['1 : on a ajouté 5 et 12, sans les carrés (H). 2 : 170 et 169, c’est presque égal, donc pas rectangle (Y). 3 : l’angle droit est en face de [AC], le plus grand côté, donc en B (D).', '4 : (6 + 8)² n’est pas 6² + 8² ; or 36 + 64 = 100 = 10² (R). 5 : le plus grand côté est 17, et 8² + 15² = 289 = 17² (E). Les triangles 1, 4 et 5 étaient pourtant rectangles ! Le mot est HYDRE.'] };

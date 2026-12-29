// LA MOITIÉ DU TIERS — cinq champs vus d'un vieux coucou. La lavande pousse sur une fraction de la hauteur, les tournesols sur une fraction de la largeur : là où les deux se croisent, c'est le produit des deux fractions.
// L'intérieur des champs n'est pas découpé : seuls les piquets, au bord, disent en combien de parts. On prolonge à la règle, ou on multiplie. Pièges : ajouter (la moitié et le tiers font deux cinquièmes), ou compter toutes les fleurs.
// Unicité : verifier() mesure les aires DESSINÉES (la lavande, les tournesols, leur croisement) et cherche la seule étiquette de cette valeur ; toutes les suites d'erreurs ont été passées au dictionnaire : aucun autre mot.
import { FR, RIEN, cherche, colonne, crayon, doux, exige, fois, pareil, pastille, signes, suite, titre } from '../outils-7-04.mjs';
const CHAMPS = [{ lav: [1, 2, 0], tou: [1, 3, 0] }, { lav: [2, 3, 1], tou: [2, 5, 1] }, { lav: [3, 4, 0], tou: [1, 2, 1] }, { lav: [1, 4, 1], tou: [3, 5, 0] }, { lav: [3, 5, 0], tou: [3, 4, 0] }], L = 270, H = 232;
const PLACE = [[66, 450], [390, 450], [714, 450], [66, 752], [390, 752]];
const GRAINES = [[[2, 5], 'O'], [[4, 15], 'A'], [[9, 20], 'F'], [[7, 8], 'S'], [[1, 6], 'C'], [[3, 20], 'I'], [[2, 3], 'E'], [[3, 8], 'N'], [[4, 9], 'R'], [[4, 5], 'T']];
/** Les deux bandes d'un champ, en unités de la page. */
const bandes = ({ lav: [a, b, bas], tou: [c, d, dr] }) => ({ l: [0, bas ? H - H * a / b : 0, L, H * a / b], t: [dr ? L - L * c / d : 0, 0, L * c / d, H] });
export default { nom: 'La moitié du tiers', reponse: 'CANIF', dur: 1, maths: ['produit de deux fractions : une fraction d’une fraction, lue sur une aire'], mecanisme: 'deux cultures croisées, leur part commune', monde: 'des champs de lavande et de tournesols, vus d’un vieux coucou jaune que pilote… un coucou', source: '4e, chapitre 4',
  police: 'baloo-2', polices: ['lilita-one'], C: { encre: '#2a1a3e', lav: '#c3a8ee', lav2: '#7a52c7', jaune: '#ffc21a', brun: '#7a3e12', pre: '#cfe48f', pre2: '#bcd772', terre: '#f6f3cf', creme: '#fffaf0', rouge: '#ea5237', corr: '#d4145f' },
  NB: { lav: '#ffffff', lav2: '#777777', jaune: '#ffffff', brun: '#333333', pre: '#ffffff', pre2: '#ffffff', terre: '#ffffff', creme: '#ffffff', rouge: '#dddddd' },
  consigne: 'Les piquets coupent les côtés en parts égales. Quelle fraction du champ porte de la lavande ET des tournesols ? Écris sa lettre.',
  pouce: 'Quelle fraction de la hauteur pour la lavande ? Et de la largeur pour les tournesols ?',
  verifier: () => CHAMPS.map(C => { const { l, t } = bandes(C), A = (r) => r[2] * r[3], X = Math.max(l[0], t[0]), Y = Math.max(l[1], t[1]), com = (Math.min(l[0] + l[2], t[0] + t[2]) - X) * (Math.min(l[1] + l[3], t[1] + t[3]) - Y), p = fois(C.lav.slice(0, 2), C.tou.slice(0, 2)); exige(Math.abs(com / (L * H) - p[0] / p[1]) < 1e-9 && A(l) > com && A(t) > com, 'le dessin ne dit pas ce produit'); return cherche(GRAINES, p); }).join(''),
  marque: (K, i) => K.ro(0, 0, 25, K.nb ? '#fff' : K.c('rouge'), K.o(3.6)) + K.t(0, 2, i + 1, 38, { w: 800, f: K.nb ? '#111' : '#fff' }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, T = 'lilita-one', { F, Fr, Fv, Fq, C, D } = crayon(K, 4);
    let s = K.fond(nb ? '#fff' : c('pre'));
    // Le pays : des prés de deux verts, un chemin de terre qui passe entre les champs, des haies en boules.
    s += C(K.p('M-30 330Q300 270 560 340T1090 300V1620H-30Z', '#bcd772', RIEN) + suite(22, i => K.p(`M${-60 + i * 56} 1640L${40 + i * 52} 1000`, 'none', K.o(3, 'opacity=".35"', '#a3c358'))).join(''));
    const route = 'M-40 712H700Q716 712 716 730V1010Q716 1030 740 1030H1100';
    s += C(K.p(route, 'none', K.o(46, '', '#f3e3b4')) + K.p(route, 'none', K.o(3, 'stroke-dasharray="16 14"', '#d9c184')));
    // ── Le titre, le vieux coucou et son ombre. ──
    s += titre(K, 72, 98, 'La moitié', 100, { F: T, a: 'start', f: c('creme'), bord: E, be: 16, ombre: E, dx: 4, dy: 8 }) + titre(K, 72, 186, 'du tiers', 100, { F: T, a: 'start', f: c('jaune'), bord: E, be: 16, ombre: E, dx: 4, dy: 8 });
    s += C(K.g(808, 146, avion(true), .68, -24)) + K.g(828, 130, avion(false), .81, -24);
    s += K.g(612, 78, F('M-84 -30Q-84 -40 -74 -40H74Q84 -40 84 -30V20Q84 30 74 30H60L78 58L34 30H-74Q-84 30 -84 20Z', '#ffffff') + K.decor(K.t(0, -4, 'Coucou !', 38, { w: 700 })));
    s += K.consigne(66, 238, 918, 148, { z: 42, w: 600, lh: 1.1, v: 'top', f: E });
    // ── Les champs. ──
    s += CHAMPS.map((Q, i) => champ(Q, ...PLACE[i], i)).join('');
    // ── La légende, sur un panneau planté au bord du chemin. ──
    s += D('M790 960V1010M908 960V1010', 14, E) + D('M790 960V1010M908 960V1010', 7, '#c78d4e', '#ffffff') + Fq(714, 764, 270, 212, c('creme'), 14, '#ffffff', 4.6);
    s += K.dans('leg1', '<rect x="734" y="784" width="78" height="78"/>', K.g(734, 784, lavande(0, 0, 78, 78))) + K.r(734, 784, 78, 78, 'none', 0, K.o(4)) + K.t(824, 825, 'lavande', 36, { w: 600, a: 'start' });
    s += Fq(734, 882, 78, 78, c('terre'), 0) + K.dans('leg2', '<rect x="734" y="882" width="78" height="78"/>', K.g(734, 882, soleils(13, 13, 78, 78))) + K.r(734, 882, 78, 78, 'none', 0, K.o(4)) + K.t(820, 923, 'tournesol', 36, { w: 600, a: 'start', ls: -.8 });
    // ── Les sachets de graines : une fraction, une lettre. ──
    s += GRAINES.map(([[a, b], l], i) => { const x = 66 + (i % 5) * 185, y = 1022 + Math.floor(i / 5) * 124, bon = CHAMPS.some(Q => pareil(fois(Q.lav.slice(0, 2), Q.tou.slice(0, 2)), [a, b])); return F(doux([[x, y], [x + 178, y], [x + 178, y + 116], [x, y + 116]], 12), c('creme'), '#ffffff', 4) + colonne(K, x + 52, y + 57, a, b, 43, { w: 700 }) + K.p(`M${x + 96} ${y + 12}V${y + 104}`, 'none', K.o(3, 'stroke-dasharray="2 9"')) + K.t(x + 137, y + 61, l, 58, { w: 800 }) + (bon ? K.corr(K.ro(x + 137, y + 57, 36, 'none', K.o(7, '', K.ROUGE))) : ''); }).join('');
    // ── Le sol, les cases. ──
    s += C(K.p('M-40 1300H1090V1640H-40Z', '#7a52c7', RIEN) + suite(9, i => K.p(`M-40 ${1330 + i * 32}H1090`, 'none', K.o(9, 'opacity=".5"', '#6a43b5'))).join('')) + D('M-40 1300H1090', 5);
    s += K.cases(1382, { cote: 102, jeu: 56, z: 78, rx: 12, marque: 34 });
    return s + K.pied({ z: 21, w: 600, f: nb ? '#111' : '#ffffff' });
    /** La lavande : des rangs couchés, touffus. */
    function lavande(x, y, w, h) { const n = Math.round(h / 15), p = h / n; return K.r(x, y, w, h, c('lav'), 0, RIEN) + suite(n, k => K.p(`M${x} ${K.n1(y + (k + .5) * p)}H${x + w}`, 'none', K.o(nb ? 3 : 7, nb ? '' : 'stroke-dasharray="1 9"', c('lav2')))).join(''); }
    /** Les tournesols : des ronds jaunes au cœur brun, tous les 27. */
    function soleils(x0, y0, w, h) { let r = ''; for (let y = y0; y < h; y += 26) for (let x = x0; x < w; x += 26) r += K.ro(x, y, 10, c('jaune'), K.o(2.2, '', nb ? '#111' : '#a8590c')) + K.ro(x, y, 4, c('brun'), RIEN); return r; }
    function champ(Q, x, y, i) { const { l, t } = bandes(Q), [a, b] = Q.lav, [e, d] = Q.tou, mx = t[0] ? 6 : 15, md = t[0] + t[2] < L ? 6 : 15, nx = Math.round((t[2] - mx - md) / 25), px = (t[2] - mx - md) / nx, yb = l[1] || l[3], RY = [[0, yb], [yb, H]].flatMap(([u, v]) => { const m = Math.max(1, Math.round((v - u - 10) / 26)); return suite(m, k => u + 6 + (k + .5) * (v - u - 12) / m); }), ny = RY.length; let g = C(K.r(6, 8, L, H, '#7f9a3c', 4, `${RIEN} opacity=".55"`)) + K.r(0, 0, L, H, c('terre'), 0, RIEN);
      g += lavande(...l) + suite(nx * ny, k => { const X = t[0] + mx + (k % nx + .5) * px, Y = RY[Math.floor(k / nx)]; return K.ro(X, Y, 9.4, c('jaune'), K.o(2.2, '', nb ? '#111' : '#a8590c')) + K.ro(X, Y, 3.8, c('brun'), RIEN); }).join('');
      g += K.p(`M${l[0]} ${a === b ? 0 : l[1] || l[3]}H${L}M${t[0] || t[2]} 0V${H}`, 'none', K.o(2.4));
      g += K.corr(K.r(Math.max(l[0], t[0]) + 3, Math.max(l[1], t[1]) + 3, t[2] - 6, l[3] - 6, 'none', 0, K.o(8, '', K.ROUGE)));
      g += K.r(0, 0, L, H, 'none', 2, K.o(5)); const piquet = (X, Y) => K.ro(X, Y, 8.5, '#ffffff', K.o(3.6));
      g += suite(d + 1, k => piquet(k * L / d, 0) + piquet(k * L / d, H)).join('') + suite(b - 1, k => piquet(0, (k + 1) * H / b) + piquet(L, (k + 1) * H / b)).join(''); 
      return K.g(x, y, g) + pastille(K, x + 28, y - 36, i + 1, 25, { f: c('rouge'), t: '#ffffff', w: 800, z: 38, dy: 2 }); }
    /** Le vieux coucou, vu d'au-dessus, le nez vers le haut. ombre : sa seule silhouette. */
    function avion(ombre) { const aile = (y, l, h) => doux([[-l, y], [l, y], [l, y + h], [-l, y + h]], 26), corps = 'M-24 -92C-24 -112 24 -112 24 -92L20 40L9 122H-9L-20 40Z', queue = doux([[-58, 92], [58, 92], [50, 128], [-50, 128]], 14);
      if (ombre) return `<g opacity=".28">${K.p(aile(-62, 178, 70) + corps + queue, '#2a1a3e', RIEN)}</g>`;
      const J = c('jaune'); let g = F(queue, J) + F('M-6 96H6L3 140H-3Z', c('rouge')) + F(aile(-40, 168, 62), c('rouge')) + F(corps, J) + F(aile(-66, 182, 66), J) + F('M-24 -92C-24 -112 24 -112 24 -92L22 -74H-22Z', c('rouge')) + D('M-70 -106Q0 -118 70 -106', 6, E) + Fr(0, -108, 8, c('creme'));
      // Le numéro sur une aile, la difficulté sur l'autre : trois cocardes.
      g += K.t(-104, -31, K.n, 58, { F: T }) + K.g(66, -33, signes(K, 0, 0, 40, (p) => K.ro(0, 0, 15, p ? (nb ? '#111' : c('rouge')) : '#ffffff', K.o(3.4)) + (p ? K.ro(0, 0, 5, '#ffffff', RIEN) : '')));
      // Le trou du pilote, le pilote : un coucou, évidemment.
      g += Fv(0, 22, 28, 32, E, '#ffffff') + F('M-4 34C-16 60 8 74 -6 100C-10 112 6 118 10 106C22 76 2 62 14 38Z', c('rouge'), '#dddddd', 3.4) + Fr(0, 18, 23, '#8fa3b5', '#ffffff', 3.6) + F('M-9 -2L0 -26L9 -2Z', '#ffb12e', '#ffffff', 3.4) + D('M-22 12Q0 0 22 12', 7, '#6b3d1e') + [-1, 1].map(q => Fr(q * 10, 6, 8.5, '#d8f4fa', '#ffffff', 3.4)).join('');
      return g; } },
  etapes: [`On multiplie : la part de la hauteur (lavande) par la part de la largeur (tournesols). 1 : ${FR(1, 2)} × ${FR(1, 3)} = ${FR(1, 6)} (C). 2 : ${FR(2, 3)} × ${FR(2, 5)} = ${FR(4, 15)} (A). 3 : ${FR(3, 4)} × ${FR(1, 2)} = ${FR(3, 8)} (N). 4 : ${FR(1, 4)} × ${FR(3, 5)} = ${FR(3, 20)} (I). 5 : ${FR(3, 5)} × ${FR(3, 4)} = ${FR(9, 20)} (F).`, 'On peut aussi relier les piquets et compter les petits rectangles : 1 sur 6 dans le premier champ. Le mot est CANIF.'] };

// LE PARKING DES TORTUES — six tortues-limousines affichent leur heure d'entrée et leur heure de sortie ; huit tickets portent une durée. On relie, à la règle, chaque tortue à son ticket : le trait passe au milieu d'une lettre.
// Les pièges : soustraire les chiffres sans penser à l'heure (3 h 25 min au lieu de 2 h 35 min), compter une heure de trop quand on change d'heure (1 h 35 min au lieu de 35 min). Deux tickets ne servent à personne.
// Unicité : verifier() calcule la durée, trace le trait de point à point et cherche les lettres : une seule sous le trait, toutes les autres à 40 unités au moins (4 mm sur la carte ; une lettre en fait 26 de rayon).
import { H, RIEN, crayon, duree, exige, horaire, jeton, signes, suite } from '../outils-6-13.mjs';
const TORTUES = [[H(8, 45), H(11, 20)], [H(9, 10), H(10, 50)], [H(13, 50), H(14, 25)], [H(10, 30), H(14, 15)], [H(17, 55), H(19, 5)], [H(7, 40), H(12, 0)]];
const TICKETS = [100, 35, 95, 155, 260, 205, 225, 70];
const GX = 432, DX = 742, YG = (i) => 404 + i * 150, YD = (j) => 382 + j * 114;
const sur = (i, d, x) => { const j = TICKETS.indexOf(d), a = YG(i), b = YD(j); return [x, a + (b - a) * (x - GX) / (DX - GX)]; };
// Une lettre : [lettre, sur le trait de quelle tortue, vers quel ticket, abscisse]. Les six premières sont les bonnes.
const LETTRES = [['E', 0, 155, 680], ['N', 1, 100, 624], ['D', 2, 35, 488], ['I', 3, 225, 494], ['V', 4, 70, 624], ['E', 5, 260, 680], ['A', 0, 205, 643], ['O', 2, 95, 593], ['T', 1, 95, 519], ['R', 3, 260, 575], ['S', 5, 225, 531], ['L', 3, 155, 506]].map(([l, i, d, x]) => [l, ...sur(i, d, x)]);
const ecart = (P, i, j) => { const u = DX - GX, v = YD(j) - YG(i); return Math.abs((P[0] - GX) * v - (P[1] - YG(i)) * u) / Math.hypot(u, v); };
export default { nom: 'Le parking des tortues', reponse: 'ENDIVE', dur: 2, maths: ['calculer la durée entre deux horaires'], mecanisme: 'relier à la règle, lire au passage', monde: 'un parking très chic, des tortues montées en limousines', source: '6e, chapitre 13',
  police: 'josefin-sans', polices: ['limelight', 'barlow-condensed'], C: { encre: '#2b1b33', rose: '#f9d9d2', sol: '#fff3ec', or: '#d9a441', vert: '#2f8466', bordeaux: '#a03a58', peau: '#a9c77a', corr: '#1459c9' },
  NB: { rose: '#ffffff', sol: '#ffffff', or: '#ffffff', vert: '#e2e2e2', bordeaux: '#e2e2e2', peau: '#ffffff' },
  consigne: 'Combien de temps chaque tortue est-elle restée ? Relie son point au point du bon ticket, à la règle. Écris la lettre touchée.', pouce: 'De 8 h 45 à 9 h, combien de minutes ? Avance d’heure ronde en heure ronde.',
  verifier: () => TORTUES.map(([a, b], i) => { const J = TICKETS.map((t, j) => [t, j]).filter(([t]) => t === b - a); exige(J.length === 1, 'le ticket de la tortue ' + (i + 1)); const E = LETTRES.map(([l, x, y]) => [l, ecart([x, y], i, J[0][1])]), S = E.filter(e => e[1] < 1); exige(S.length === 1 && E.filter(e => e[1] < 40).length === 1, `tortue ${i + 1} : ` + E.filter(e => e[1] < 40)); return S[0][0]; }).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, { F, Fr, Fq, D, C } = crayon(K, 4), T = 'limelight', B = 'barlow-condensed';
    let s = K.fond(nb ? '#fff' : c('rose'));
    // ── Les éventails dorés, dans les coins et le long du sol. ──
    const even = (x, y, r, q = 1) => suite(4, k => K.p(`M${x - r + k * r / 4} ${y}A${r - k * r / 4} ${r - k * r / 4} 0 0 1 ${x + r - k * r / 4} ${y}`, 'none', K.o(3.4, `opacity="${q}"`, nb ? '#bbb' : c('or')))).join('');
    s += C(suite(12, i => even(-10 + i * 98, 40, 49, .55)).join('') + suite(13, i => even(-59 + i * 98, -8, 49, .55)).join(''));
    s += K.t(66, 98, 'Le parking des tortues', 67, { F: T, a: 'start', f: nb ? '#fff' : c('bordeaux'), q: `stroke="${nb ? E : '#fff3ec'}" stroke-width="${nb ? 6 : 12}" stroke-linejoin="round" paint-order="stroke"` });
    s += K.g(932, 90, K.p('M0 -48L48 0L0 48L-48 0Z', nb ? '#fff' : c('vert'), K.o(4)) + K.p('M0 -37L37 0L0 37L-37 0Z', 'none', K.o(2.6, '', nb ? '#999' : c('or'))) + K.t(0, 2, K.n, 38, { F: B, w: 700, f: nb ? '#111' : '#ffffff' }));
    s += K.consigne(66, 148, 800, 146, { z: 42, w: 600, lh: 1.14, v: 'center' }) + signes(K, 886, 208, 44, p => carapace(K, p));
    // ── Le sol, clair : c'est là qu'on trace. ──
    s += Fq(40, 306, 970, 942, c('sol'), 18, '#ffffff', 4.4) + C(suite(7, i => K.p(`M58 ${329 + i * 150}H418`, 'none', K.o(4, 'stroke-dasharray="18 14"', '#efc3b8'))).join(''));
    // ── La solution : les six traits, sous les lettres. ──
    s += K.corr(TORTUES.map(([a, b], i) => K.p(`M${GX} ${YG(i)}L${DX} ${YD(TICKETS.indexOf(b - a))}`, 'none', K.o(6, '', K.ROUGE))).join(''));
    s += LETTRES.map(([l, x, y]) => jeton(K, x, y, l, 26, { F: B, z: 42, fond: nb ? '#fff' : '#ffe9a8', e: 3.4 })).join('');
    s += suite(6, i => K.ro(GX, YG(i), 10, E, RIEN)).join('') + suite(8, j => K.ro(DX, YD(j), 10, E, RIEN)).join('');
    s += TORTUES.map(([a, b], i) => K.g(0, YG(i), tortue(K, i, a, b))).join('');
    s += TICKETS.map((d, j) => { const y = YD(j); return F(`M770 ${y - 42}H986V${y - 12}A12 12 0 0 0 986 ${y + 12}V${y + 42}H770V${y + 12}A12 12 0 0 0 770 ${y - 12}Z`, '#ffffff') + C(K.p(`M784 ${y - 30}H972M784 ${y + 30}H972`, 'none', K.o(3, '', c('or')))) + K.t(879, y + 2, duree(d), 45, { F: B, w: 700 }); }).join('');
    // ── Les cases. ──
    s += K.cases(1344, { cote: 106, jeu: 48, z: 84, F: B, marque: 32, dessin: (x, y, k) => K.r(x - 8, y - 8, k + 16, k + 16, nb ? '#fff' : c('or'), 6, K.o(4)) + K.r(x, y, k, k, '#fff', 2, K.o(3.6)) });
    return s + K.pied({ z: 21, w: 600 }); },
  marque: (K, i) => jeton(K, 0, 0, i + 1, 25, { F: 'barlow-condensed', z: 40, fond: K.nb ? '#fff' : '#2f8466', f: K.nb ? '#111' : '#ffffff' }),
  etapes: ['On avance par étapes. 1 : 15 min jusqu’à 9 h, 2 h jusqu’à 11 h, puis 20 min, soit 2 h 35 min : E. 2 : 1 h jusqu’à 10 h 10, puis 40 min, soit 1 h 40 min : N.', '3 : 10 min puis 25 min, soit 35 min : D. 4 : 3 h jusqu’à 13 h 30, puis 45 min, soit 3 h 45 min : I. 5 : 5 min, 1 h, puis 5 min, soit 1 h 10 min : V. 6 : 20 min puis 4 h, soit 4 h 20 min : E.', 'Au menu des tortues : une ENDIVE.'] };
/** Une petite carapace : la difficulté. */
function carapace(K, p) { const nb = K.nb, f = p ? (nb ? '#111' : '#2f8466') : '#ffffff'; return K.p('M-17 10C-17 -20 17 -20 17 10Z', f, K.o(3)) + K.p('M-7 10L-4 -4H4L7 10M-4 -4L-9 -11M4 -4L9 -11', 'none', K.o(2.2, '', p ? '#ffffff' : K.encre)) + K.p('M17 6q8 -8 8 2q-2 5 -8 4', f, K.o(3)); }
/** Une tortue montée en limousine : la carapace a des vitres, un pare-chocs et des roues. y = 0 au niveau de son point. */
function tortue(K, i, a, b) { const nb = K.nb, c = K.c, E = K.encre, { F, Fr, Fv, Fq, D, C, T } = crayon(K, 4), v = c(i % 2 ? 'bordeaux' : 'vert'), g = '#e2e2e2', peau = c('peau'), B = 'barlow-condensed';
  // Le cou, la tête sous sa casquette de chauffeur, la queue.
  let s = T('M124 22C104 22 96 10 92 -8', 22, peau) + F('M396 26q20 -2 22 12q-14 2 -24 0Z', peau, '#ffffff', 3.4);
  s += F('M62 -20C62 -40 76 -48 92 -48C110 -48 118 -36 116 -20C114 -6 102 0 86 0C70 0 62 -8 62 -20Z', peau) + D('M66 -10Q76 -4 86 -8', 3.4) + K.ro(84, -24, 7.4, '#ffffff', K.o(2.6)) + K.ro(82, -24, 3.6, E, RIEN) + F('M58 -38C70 -46 104 -48 118 -38L114 -44C118 -62 104 -68 90 -67C76 -66 66 -58 68 -44Z', nb ? '#fff' : '#2b1b33', '#ffffff', 3.4) + D('M70 -50Q92 -56 114 -48', 3.4, '#d9a441', '#111111');
  // La carapace, ses vitres et ses écailles.
  s += F('M112 34C108 -30 140 -66 196 -66H326C380 -66 408 -30 408 34Z', v, g);
  s += suite(4, k => { const x = 158 + k * 56; return F(`M${x} -28V${k === 0 ? -34 : -52}Q${x + (k === 0 ? 16 : 4)} -54 ${x + (k === 0 ? 24 : 10)} -54H${x + 46}V-28Z`, nb ? '#fff' : '#dff0ea', '#ffffff', 3); }).join('') + C(suite(4, k => K.p(`M${174 + k * 56} -32L${186 + k * 56} -48`, 'none', K.o(3.4, '', '#ffffff'))).join(''));
  // La portière-panneau, les chromes, les roues.
  s += Fq(100, 35, 318, 13, nb ? '#fff' : '#e8dfe6', 7, '#ffffff', 3.4) + [168, 352].map(x => K.ro(x, 46, 21, nb ? '#777' : '#2b1b33', K.o(3.4)) + K.ro(x, 46, 11, nb ? '#fff' : '#d9a441', K.o(3))).join('');
  s += Fq(118, -25, 284, 55, '#ffffff', 6, '#ffffff', 3.4) + K.t(244, 2.5, horaire(a, true), 43, { F: B, w: 700, a: 'end' }) + K.t(280, 2.5, horaire(b, true), 43, { F: B, w: 700, a: 'start' }) + D('M253 2h18m-7 -7l7 7l-7 7', 4);
  return s + jeton(K, 384, -48, i + 1, 24, { F: B, z: 38, fond: nb ? '#fff' : '#d9a441' }); }

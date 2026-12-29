// COMBIEN À L'ÉTAPE 10 ? — cinq motifs bâtis avec des cartes vues sur la tranche (des traits) : étapes 1, 2, 3. On cherche le nombre de traits de l'étape 10 sans la dessiner, puis sa lettre.
// Les pièges, tous dans la liste : dix fois l'étape 1 (40, 20, 50, 60 — or cela marche pour la carte 3, et pour elle seule), ou deux fois l'étape 5 (32, 28, 42, 52), en comptant deux fois le trait commun.
// Unicité : verifier() construit l'étape n carte par carte (les segments DESSINÉS), compte ceux de l'étape 10, et vérifie que chaque nombre n'est qu'une fois dans la liste. Aucune des combinaisons de pièges ne fait un mot.
import { RIEN, crayon, doux, n1, pastille, signes, suite } from '../outils-6-20.mjs';
const V3 = Math.sqrt(3) / 2, bris = (P) => P.slice(1).map((q, i) => [P[i], q]);
// Une étape : la liste de ses cartes, chacune [départ, arrivée], en unités d'une carte ; y monte.
const MOTIFS = [
  { u: 40, f: (n) => [[[0, 0], [0, 1]], ...suite(n, i => bris([[i, 1], [i + 1, 1], [i + 1, 0], [i, 0]])).flat()] },
  { u: 41, f: (n) => suite(n, i => [...bris([[i, 0], [i + .5, V3], [i + 1, 0]]), ...(i ? [[[i - .5, V3], [i + .5, V3]]] : [])]).flat() },
  { u: 34, f: (n) => suite(n, i => { const x = i * 1.36, a = .58, b = .82; return bris([[x - a, 0], [x, b], [x + a, 0], [x, -b], [x - a, 0]]); }).flat() },
  { u: 40, f: (n) => [[[0, 0], [0, 1]], ...suite(n, i => [...bris([[i, 1], [i + .5, 1.7], [i + 1, 1], [i + 1, 0], [i, 0]])]).flat()] },
  { u: 31, f: (n) => suite(n, i => { const x = i * 2 * V3, H = [[0, .5], [V3, 1], [2 * V3, .5], [2 * V3, -.5], [V3, -1], [0, -.5]].map(([a, b]) => [a + x, b]); return [...(i ? [] : [[H[5], H[0]]]), ...bris(H)]; }).flat() }];
const LISTE = { 20: 'A', 28: 'O', 29: 'U', 31: 'F', 32: 'G', 40: 'R', 41: 'I', 42: 'N', 50: 'S', 51: 'E', 52: 'L', 60: 'D' };
const compte = (m, n) => new Set(m.f(n).map(c => c.map(p => p.map(v => v.toFixed(3)).join()).sort().join('|'))).size;
export default { nom: 'Combien à l’étape 10 ?', reponse: 'FURIE', dur: 2, maths: ['calculer une étape lointaine d’un motif évolutif, sans la dessiner'], mecanisme: 'le premier, puis neuf ajouts', monde: 'le dos d’une carte à jouer, un vieux roi qui va éternuer près de son château de cartes', source: '6e, chapitre 20',
  police: 'overpass', polices: ['yeseva-one'], C: { encre: '#1d1b3a', rouge: '#d63a3f', creme: '#fffaf0', bleu: '#3b62c4', or: '#f6c445', ciel: '#c9defa', peau: '#f8d2b4', corr: '#0a7d3c' }, NB: { rouge: '#ffffff', creme: '#ffffff', bleu: '#ffffff', or: '#ffffff', ciel: '#ffffff', peau: '#ffffff' },
  consigne: 'Trouve le nombre de traits sans dessiner l’étape, puis écris la lettre de ce nombre.', pouce: 'Combien de traits ajoute-t-on à chaque étape ? Et combien de fois jusqu’à la dixième ?',
  verifier: () => MOTIFS.map((m, i) => { const N = [1, 2, 3].map(n => compte(m, n)); if (N[1] - N[0] !== N[2] - N[1]) throw new Error('motif irrégulier'); const l = LISTE[compte(m, 10)]; if (!l) throw new Error('pas dans la liste : ' + compte(m, 10)); return l; }).join(''),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, P = crayon(K, 4), T = 'yeseva-one';
    // Le dos d'une carte : un treillis de losanges rouges, un filet blanc.
    let s = K.fond(c('rouge')) + (nb ? '' : K.fond(K.motif('dos', 44, 44, '<path d="M0 0L44 44M44 0L0 44" stroke="#ef7a72" stroke-width="3.4"/><circle cx="22" cy="0" r="4" fill="#ffe0c2"/><circle cx="22" cy="44" r="4" fill="#ffe0c2"/><circle cx="0" cy="22" r="4" fill="#ffe0c2"/><circle cx="44" cy="22" r="4" fill="#ffe0c2"/>')));
    // En haut, un grand cartouche crème : le titre, la consigne, le roi et son château.
    s += K.r(38, 34, 974, 408, c('creme'), 30, K.o(6)) + K.r(52, 48, 946, 380, 'none', 20, K.o(2.6, '', nb ? E : c('rouge')));
    s += K.dans('cadre', '<rect x="40" y="-60" width="970" height="500" rx="28"/>', chateau(K, P, 684, 438) + roi(K, P, 880, 306));
    s += K.t(78, 104, 'Combien à', 80, { F: T, a: 'start', f: nb ? E : c('rouge') }) + K.t(78, 184, 'l’étape 10 ?', 80, { F: T, a: 'start', f: nb ? E : c('rouge') });
    s += K.consigne(78, 228, 500, 196, { z: 42, w: 600, lh: 1.12, v: 'center' });
    // ── Les cinq cartes à jouer. ──
    const coin = (i) => [66 + (i % 3) * 311, 478 + Math.floor(i / 3) * 410];
    s += MOTIFS.map((m, i) => { const [x, y] = coin(i), W = i === 4 ? 344 : 296, f = i % 2 ? c('bleu') : c('rouge'); let g = K.avec(K.fx.ombre(3, 6, 4, .3), K.r(x, y, W, 374, c('creme'), 22, K.o(5)));
      g += K.r(x + W / 2 - 27, y - 27, 54, 54, E, 14, RIEN) + K.t(x + W / 2, y + 3, i + 1, 40, { w: 800, f: '#ffffff' });
      [1, 2, 3].forEach((n, j) => { const Q = m.f(n), R = Q.flat(), mi = (k) => (Math.min(...R.map(p => p[k])) + Math.max(...R.map(p => p[k]))) / 2, cy = y + 74 + j * 88; g += K.t(x + 18, cy + 3, 'étape ' + n, 36, { w: 600, a: 'start' }) + tranches(K, Q.map(q => q.map(([a, b]) => [x + (i === 4 ? 247 : 220) + (a - mi(0)) * m.u, cy - (b - mi(1)) * m.u])), f); });
      return g + K.p(`M${x + 14} ${y + 298}H${x + W - 14}`, 'none', K.o(3, 'stroke-dasharray="8 7"')) + K.t(x + 18, y + 339, 'étape 10', 36, { w: 800, a: 'start' }) + K.r(x + W - 114, y + 309, 98, 54, '#ffffff', 8, K.o(4)) + K.corr(K.t(x + W - 65, y + 339, compte(m, 10), 42, { w: 800, f: K.ROUGE })); }).join('');
    // ── La liste des nombres, sur un score. ──
    { const x = 736, y = 888; s += K.avec(K.fx.ombre(3, 6, 4, .3), K.r(x, y, 248, 374, nb ? '#fff' : c('or'), 22, K.o(5))) + K.r(x + 10, y + 12, 228, 350, '#ffffff', 12, K.o(3)) + K.li(x + 124, y + 12, x + 124, y + 362, 3) + Object.keys(LISTE).map(Number).map((v, i) => { const X = x + 10 + Math.floor(i / 6) * 114, Y = y + 41 + (i % 6) * 58.4, bon = MOTIFS.some(m => compte(m, 10) === v); return (i % 6 ? K.li(X + 6, Y - 29, X + 108, Y - 29, 2) : '') + K.t(X + 30, Y + 2, v, 38, { w: 600 }) + pastille(K, X + 83, Y, LISTE[v], 24, 36, { w: 700, e: 3.4 }) + (bon ? K.corr(K.ro(X + 83, Y, 27, 'none', K.o(6, '', K.ROUGE))) : ''); }).join(''); }
    // Les cases ; le numéro et la difficulté sur deux jetons.
    s += K.r(38, 1288, 974, 194, c('creme'), 26, K.o(6)) + K.cases(1358, { cote: 104, jeu: 24, z: 78, dessin: (x, y, k, i) => K.r(x, y, k, k, '#ffffff', 10, K.o(5)) + K.r(x + k / 2 - 24, y - 46, 48, 48, E, 12, RIEN) + K.t(x + k / 2, y - 21, i + 1, 38, { w: 700, f: '#ffffff' }) });
    s += K.g(124, 1386, K.r(-42, -58, 84, 116, c('bleu'), 10, K.o(4.4)), 1, -14) + K.g(130, 1386, K.r(-42, -58, 84, 116, '#ffffff', 10, K.o(4.4)) + K.t(0, 3, K.n, 38, { w: 800 }), 1, 4);
    s += signes(K, 882, 1412, 44, p => K.p('M0 -24L17 0L0 24L-17 0Z', p ? nb ? '#111' : c('rouge') : '#ffffff', K.o(3.6)));
    return s + (nb ? '' : K.p('M-40 1502H1090V1640H-40Z', '#b52b34', RIEN)) + K.pied({ z: 20, w: 600, f: nb ? E : '#fffaf0' }); },
  etapes: ['On compte la première étape, puis 9 fois ce qu’on ajoute.', '1 : 4 + 9 × 3 = 31, F. 2 : 2 + 9 × 3 = 29, U. 3 : 4 + 9 × 4 = 40, R. 4 : 5 + 9 × 4 = 41, I. 5 : 6 + 9 × 5 = 51, E.', 'Dix fois l’étape 1 ne marche que pour la carte 3 : ailleurs, deux voisins ont un trait en commun, ou il en faut un pour les relier.', 'Le roi éternue, tout s’écroule : quelle FURIE !'] };
/** Des cartes vues sur la tranche : de petites barres bien séparées, qu'on peut compter. */
function tranches(K, L, f) { return L.map(([[a, b], [p, q]]) => { const l = Math.hypot(p - a, q - b), u = [(p - a) / l * 5.5, (q - b) / l * 5.5], d = `M${n1(a + u[0])} ${n1(b + u[1])}L${n1(p - u[0])} ${n1(q - u[1])}`; return K.p(d, 'none', K.o(K.nb ? 7 : 10)) + (K.nb ? '' : K.p(d, 'none', K.o(4.4, '', f))); }).join(''); }
/** Le château de cartes du roi, vu de face. (x, y) : le milieu de sa base. */
function chateau(K, P, x, y) { const c = K.c, w = 66, h = 74, carte = (a, b, p, q, i) => P.F(`M${a - 5} ${b}L${p - 5} ${q}H${p + 5}L${a + 5} ${b}Z`, i % 2 ? '#e87b74' : c('ciel'), '#fff', 3.4); let s = ''; for (let r = 0; r < 3; r++) for (let i = 0; i < 3 - r; i++) { const X = x + (i - (2 - r) / 2) * w, Y = y - r * (h + 9); s += carte(X - w / 2 + 6, Y, X - 3, Y - h, i) + carte(X + w / 2 - 6, Y, X + 3, Y - h, i + 1); if (i) s += P.F(`M${X - w - 8} ${Y - h - 8}H${X + 8}V${Y - h - 1}H${X - w - 8}Z`, c('or'), '#fff', 3.4); } return s; }
/** Le vieux roi de la carte : couronne, barbe à boucles, les yeux plissés, un doigt sous le nez. */
function roi(K, P, x, y) { const c = K.c, E = K.encre; let s = '';
  s += P.F('M-128 150C-124 74 -84 44 0 44C84 44 124 74 128 150Z', c('bleu'), '#fff', 5) + P.F('M-60 52L0 150L60 52C76 60 84 76 88 92L40 150H-40L-88 92C-84 76 -76 60 -60 52Z', c('or'), '#fff', 4) + [[-62, 84], [62, 84], [-34, 122], [34, 122]].map(([a, b]) => K.p(`M${a} ${b - 9}L${a + 8} ${b}L${a} ${b + 9}L${a - 8} ${b}Z`, K.nb ? '#fff' : c('rouge'), K.o(3))).join('');
  s += [-1, 1].map(m => P.F(`M${m * 46} -72C${m * 92} -74 ${m * 96} -26 ${m * 74} -14C${m * 98} 2 ${m * 84} 40 ${m * 56} 30C${m * 44} 26 ${m * 40} 0 ${m * 44} -20Z`, '#f3efe6', '#fff', 4.4) + K.p(`M${m * 74} -14C${m * 64} -10 ${m * 58} -18 ${m * 62} -26`, 'none', K.o(3.4))).join('');
  s += P.F('M-54 -84H54C62 -30 48 34 0 38C-48 34 -62 -30 -54 -84Z', c('peau'), '#fff', 5);
  // La barbe, la moustache qui se soulève, la bouche ouverte.
  s += P.F('M-54 -14C-60 40 -34 92 0 96C34 92 60 40 54 -14C44 8 30 8 22 2H-22C-30 8 -44 8 -54 -14Z', '#f3efe6', '#fff', 4.4) + P.Fv(0, 28, 15, 18, '#7c2430', '#333', 4) + P.F('M-11 38Q0 28 11 38Q6 46 0 46Q-6 46 -11 38Z', '#ef8c94', '#fff', 2.4) + K.p('M-26 58C-22 70 -10 74 0 84M26 58C22 70 10 74 0 84', 'none', K.o(3)) + P.F('M0 2C-14 -10 -44 -8 -52 10C-36 18 -14 18 0 8C14 18 36 18 52 10C44 -8 14 -10 0 2Z', '#fffaf0', '#fff', 4);
  // Le nez rouge, les joues, les yeux plissés, les sourcils levés.
  s += K.dans('joues', '<path d="M-54 -84H54C62 -30 48 34 0 38C-48 34 -62 -30 -54 -84Z"/>', P.O('M-52 -20a13 11 0 1 0 26 0a13 11 0 1 0 -26 0ZM26 -20a13 11 0 1 0 26 0a13 11 0 1 0 -26 0Z', '#f3a48f')) + P.F('M-12 -34C-22 -8 -14 2 0 2C14 2 22 -8 12 -34Z', '#ee8a78', '#fff', 4) + [-1, 1].map(m => K.p(`M${m * 44} -48L${m * 22} -40L${m * 44} -30`, 'none', K.o(5)) + K.p(`M${m * 18} -66Q${m * 32} -80 ${m * 48} -66`, 'none', K.o(6))).join('');
  // La couronne.
  s += P.F('M-62 -86L-76 -156L-40 -124L0 -172L40 -124L76 -156L62 -86Z', c('or'), '#fff', 5) + P.F('M-64 -98Q0 -112 64 -98V-78Q0 -92 -64 -78Z', c('rouge'), '#ddd', 4.4) + [[-76, -160], [0, -176], [76, -160]].map(([a, b]) => P.Fr(a, b, 9, c('ciel'), '#fff', 4)).join('') + [-34, 0, 34].map(a => K.ro(a, -96 + Math.abs(a) * .07, 5, '#ffffff', K.o(2.6))).join('');
  return K.g(x, y, s, .92, 4); }

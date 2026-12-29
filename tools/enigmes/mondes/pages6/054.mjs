// LA DIVISION TROUÉE — 937 divisé par 4, posée avec ses soustractions, où cinq chiffres ont disparu. Chaque chiffre retrouvé ouvre un tiroir, et le tiroir donne une lettre.
// Par où l'on commence : le diviseur (2 fois combien font 8 ?). Puis chaque trou se remplit par une table, une soustraction, ou un chiffre qu'on a seulement « abaissé ».
// Unicité : verifier() essaie les 100 000 façons de boucher les cinq trous DESSINÉS et refait toutes les lignes de la division ; une seule tient. Les dix tiroirs portent dix lettres différentes.
import { RIEN, casesA, crayon, etoile, suite, tube } from '../outils-6-06.mjs';
// Les cases de la division, rangée par rangée : [colonne, rangée, chiffre]. Colonnes 0 à 2 : le dividende ; 4 à 6 : le diviseur et le quotient. Un trou porte son signe (0 à 4), dans l'ordre du mot.
const CASES = [[0, 0, 9], [1, 0, 3], [2, 0, 7, 3], [4, 0, 4, 2], [0, 1, 8], [0, 2, 1], [1, 2, 3], [4, 1, 2], [5, 1, 3, 0], [6, 1, 4], [0, 3, 1], [1, 3, 2], [1, 4, 1], [2, 4, 7], [1, 5, 1], [2, 5, 6, 4], [2, 6, 1, 1]];
const LETTRE = ['A', 'E', 'O', 'F', 'M', 'S', 'R', 'U', 'L', 'I'];
/** Toutes les lignes sont-elles justes ? v(colonne, rangée) rend le chiffre écrit, ou 0. */
const juste = (v) => { const n = (r, ...C) => C.reduce((a, c) => a * 10 + v(c, r), 0), d = v(4, 0), q = [4, 5, 6].map(c => v(c, 1)), D = [0, 1, 2].map(c => v(c, 0));
  const p1 = n(1, 0), a = n(2, 0, 1), p2 = n(3, 0, 1), b = n(4, 1, 2), p3 = n(5, 1, 2), r = n(6, 2);
  return d > 0 && p1 === q[0] * d && D[0] - p1 === v(0, 2) && v(0, 2) < d && v(1, 2) === D[1] && p2 === q[1] * d && a - p2 === v(1, 4) && v(1, 4) < d && v(2, 4) === D[2] && p3 === q[2] * d && b - p3 === r && r < d; };
const trous = CASES.filter(c => c[3] !== undefined).sort((a, b) => a[3] - b[3]);
export default { nom: 'La division trouée', reponse: 'FEMUR', dur: 2, maths: ['division euclidienne posée', 'multiplication à trou'], mecanisme: 'cinq chiffres à retrouver', monde: 'une vieille salle de sciences, un squelette professeur et son meuble à dix tiroirs', source: '6e, chapitre 6',
  police: 'rubik', polices: ['mystery-quest'], C: { encre: '#12303a', mur: '#f6b93b', mur2: '#fbd06b', tableau: '#1f6158', os: '#fff6dc', rouge: '#e2492f', bois: '#c9743a', bois2: '#e79a57', creme: '#fffaf0', corr: '#cc2f12' },
  NB: { mur: '#ffffff', mur2: '#eeeeee', tableau: '#ffffff', os: '#ffffff', rouge: '#cccccc', bois: '#ffffff', bois2: '#eeeeee', creme: '#ffffff' },
  consigne: 'Cinq chiffres manquent dans la division. Chacun ouvre un tiroir : écris la lettre qui s’y trouve.',
  pouce: '2 fois combien font 8 ? Voilà le diviseur. Puis avance ligne par ligne.',
  verifier: () => { const S = []; for (let k = 0; k < 10 ** trous.length; k++) { const e = String(k).padStart(trous.length, '0'), v = (c, r) => { const x = CASES.find(q => q[0] === c && q[1] === r); return !x ? 0 : x[3] === undefined ? x[2] : +e[x[3]]; }; if (juste(v)) S.push(e); } if (S.length !== 1) throw new Error(S.length + ' solutions'); if (S[0] !== trous.map(t => t[2]).join('')) throw new Error('la solution dessinée est fausse'); return [...S[0]].map(d => LETTRE[d]).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, MQ = 'mystery-quest', { F, Fr, Fv, Fq, C, D } = crayon(K, 4);
    // ── Le mur, son lambris, son ombre ; une vieille planche d'anatomie de poisson. ──
    let s = K.fond(nb ? '#fff' : c('mur')) + C(K.r(-40, -40, 1130, 1200, K.motif('papier', 64, 64, '<path d="M32 10l8 12l-8 12l-8 -12Z" fill="#fbc95c"/><circle cx="0" cy="54" r="4" fill="#fbc95c"/><circle cx="64" cy="54" r="4" fill="#fbc95c"/>'), 0, RIEN));
    s += Fq(-40, 1146, 1130, 500, nb ? '#fff' : '#a9522b', 0) + C(K.r(-40, 1146, 1130, 14, '#c86c3d', 0, RIEN));
    // ── Le titre et la consigne. ──
    const titre = (x, y, t, z) => K.t(x, y, t, z, { F: MQ, a: 'start', f: nb ? '#111' : '#12303a', halo: nb ? '#fff' : '#fffaf0', he: 14 });
    s += titre(372, 116, 'La division', 100) + titre(372, 210, 'trouée', 100);
    s += Fr(716, 214, 42, c('rouge'), '#ffffff') + K.t(716, 217, K.n, 42, { w: 700, f: nb ? '#111' : '#fffaf0' }) + K.points(806, 214, { pas: 62, signe: (x, y, p) => os(K, [x - 14, y + 14], [x + 14, y - 14], 8, p ? (nb ? '#555' : c('rouge')) : '#ffffff', 3) });
    s += K.consigne(372, 268, 612, 200, { z: 42, w: 500, lh: 1.17, v: 'center' });
    // ── Le tableau et sa division. ──
    const px = (k) => k < 3 ? 456 + k * 82 : 734 + (k - 4) * 82, py = (r) => 543 + r * 86;
    s += Fq(352, 480, 632, 640, nb ? '#fff' : '#b8683a', 8) + Fq(368, 496, 600, 608, c('tableau'), 4) + C(K.g(0, 0, K.p('M390 1080q120 -60 260 -20M700 900q100 40 240 0M760 1040q90 -40 180 -10', 'none', K.o(26, 'opacity=".07"', '#ffffff'))));
    const B = nb ? '#111' : '#fff6dc', tr = (d, e = 6) => K.p(d, 'none', K.o(e, '', B)), xb = 676;
    s += tr(`M${xb} ${py(0) - 36}V${py(4)}M${xb} ${py(0) + 43}H${px(6) + 46}`);
    // Les traits des soustractions, et leurs signes « − ».
    [[1, 0], [3, 1], [5, 2]].forEach(([r, b]) => { s += K.t(px(r === 5 ? 1 : 0) - 58, py(r), '\u2212', 58, { w: 500, f: B }) + tr(`M${px(r === 5 ? 1 : 0) - 36} ${py(r) + 43}H${px(b) + 38}`, 5); });
    CASES.forEach(([k, r, v, t]) => { const x = px(k), y = py(r); if (t === undefined) { s += K.t(x, y + 2, v, 62, { w: 500, f: B }); return; }
      s += K.r(x - 39, y - 34, 78, 68, '#ffffff', 10, K.o(4, '', nb ? '#111' : c('rouge'))) + K.g(x - 24, y - 19, signe(K, t, 9.5)) + K.corr(K.t(x + 10, y + 3, v, 58, { w: 700, f: K.ROUGE })); });
    s += K.g(199, 446, squelette(K), 1.08);
    // ── Le meuble : dix tiroirs, un chiffre et une lettre sur chacun. ──
    s += Fq(56, 1132, 938, 204, c('bois'), 8) + suite(10, i => { const x = 70 + (i % 5) * 183.4, y = 1142 + (i > 4 ? 94 : 0); return Fq(x, y, 176, 86, c('bois2'), 6, '#ffffff', 3.6) + K.r(x + 14, y + 13, 56, 60, nb ? '#111' : '#12303a', 28, RIEN) + K.t(x + 42, y + 45, i, 44, { w: 700, f: '#ffffff' }) + K.r(x + 88, y + 13, 74, 60, '#ffffff', 5, K.o(3.4)) + K.t(x + 125, y + 45, LETTRE[i], 48, { w: 700 }); }).join('');
    // ── Les réponses. ──
    const L = suite(5, i => [140 + i * 166, 1370]);
    s += casesA(K, L, { cote: 108, z: 84, dessin: (x, y, k, i) => K.r(x, y, k, k, '#fff', 12, K.o(4)) }) + L.map(([x, y], i) => K.ro(x, y + 4, 25, nb ? '#fff' : c('mur2'), K.o(3.4)) + K.g(x, y + 4, signe(K, i, 13))).join('');
    return s + K.pied({ z: 21, w: 500, f: nb ? '#111' : '#fffaf0' }); },
  etapes: ['Le diviseur : 2 × ? = 8, c’est 4 (M). Le quotient : 4 × ? = 12, c’est 3 (F).', 'Le chiffre abaissé, 7, vient du dividende 937 (U). Puis 4 × 4 = 16 : il manque le 6 (R), et 17 − 16 = 1 (E).', 'On vérifie : 937 = 4 × 234 + 1. Et le professeur est content de retrouver son FEMUR.'] };
/** Les cinq signes : étoile, rond, triangle, carré, losange ; r : leur rayon. */
function signe(K, i, r) { const f = K.encre, o = K.o(1.5); return i === 0 ? K.p(etoile(0, 1, r * 1.25), f, o) : i === 1 ? K.ro(0, 0, r, f, o) : i === 2 ? K.p(`M0 ${-r * 1.1}L${r * 1.15} ${r * .9}H${-r * 1.15}Z`, f, o) : i === 3 ? K.r(-r * .9, -r * .9, r * 1.8, r * 1.8, f, 0, o) : K.p(`M0 ${-r * 1.3}L${r} 0L0 ${r * 1.3}L${-r} 0Z`, f, o); }
/** Un os, de A à B : une tige et quatre boules. */
function os(K, A, B, e, f, t = 4) { const d = Math.hypot(B[0] - A[0], B[1] - A[1]), a = Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI, r = e * .82, T = (k) => `<g transform="translate(${K.n1(A[0])} ${K.n1(A[1])}) rotate(${K.n1(a)})">${[[0, -r * .8], [0, r * .8], [d, -r * .8], [d, r * .8]].map(([x, y]) => k ? K.ro(x, y, r, f, RIEN) : K.ro(x, y, r, f, K.o(2 * t))).join('')}${k ? K.r(0, -e / 2, d, e, f, 0, RIEN) : K.r(0, -e / 2, d, e, f, 0, K.o(2 * t))}</g>`; return T(0) + T(1); }
/** Le professeur : un squelette à nœud papillon et toque ; la base du cou en (0, 0). */
function squelette(K) { const nb = K.nb, c = K.c, o = (e = 4) => K.o(e), B = c('os'), B2 = nb ? '#dddddd' : '#ecd9a8', R = c('rouge'), O = (a, b, e = 20) => os(K, a, b, e, B, 3.6);
  let s = '';
  // La colonne, le bassin, les fémurs qui descendent derrière le meuble.
  s += O([-46, 412], [-54, 700], 24) + O([46, 412], [54, 700], 24);
  s += suite(14, i => K.r(-19, 6 + i * 26, 38, 21, B, 8, K.o(3.6))).join('');
  s += K.p('M-12 372C-40 330 -100 326 -98 372C-96 410 -62 440 -36 428C-24 420 -20 404 0 404S24 420 36 428C62 440 96 410 98 372C100 326 40 330 12 372Q0 384 -12 372Z', B, o()) + [-1, 1].map(g => K.ov(g * 50, 392, 15, 18, nb ? '#ccc' : '#12303a', K.o(3))).join('');
  // Les côtes, du haut vers le bas, puis le sternum.
  s += suite(5, i => { const w = [78, 92, 96, 90, 74][i], y = 62 + i * 40; return [-1, 1].map(g => tube(K, `M${g * 12} ${y - 14}C${g * w} ${y - 30} ${g * (w + 16)} ${y + 26} ${g * 26} ${y + 36}`, 13, B, 3.4)).join(''); }).join('') + K.p('M-14 48H14L10 214Q0 236 -10 214Z', B, o());
  s += O([-12, 32], [-104, 44], 16) + O([12, 32], [104, 44], 16);
  // Le bras droit (à gauche), la main sur la hanche ; le bras gauche montre le tableau.
  s += O([-110, 56], [-138, 218], 20) + O([-138, 228], [-84, 340], 18) + K.p('M-94 336C-104 352 -96 380 -80 386C-70 372 -62 356 -72 340Z', B, o(3.6)) + K.p('M-88 356l4 26M-78 352l4 22', 'none', o(3));
  s += O([110, 56], [132, 218], 20) + O([132, 228], [148, 420], 18);
  s += K.g(-44, 290, K.p('M184 146C186 128 204 122 222 130L262 118Q272 118 270 128L236 146Q240 166 220 174Q190 180 184 146Z', B, o(3.6)) + K.p('M206 134l6 -22q8 -4 12 4l-2 16', B, o(3.4)) + K.g(276, 116, K.r(-8, -8, 44, 15, '#ffffff', 6, K.o(3.4)), 1, -14));
  // Le nœud papillon, la tête, la toque.
  s += K.p('M0 14L-44 -10V38ZM0 14L44 -10V38Z', R, o()) + K.ro(0, 14, 12, R, o());
  s += K.p('M-94 -122C-100 -226 100 -226 94 -122C94 -94 78 -82 68 -74L62 -28Q0 -4 -62 -28L-68 -74C-78 -82 -94 -94 -94 -122Z', B, o()) + (nb ? '' : K.p('M-84 -110C-84 -92 -72 -84 -62 -76L-57 -32Q-30 -22 -6 -19Q-40 -34 -46 -78Q-74 -92 -84 -110Z', B2, RIEN));
  s += [-1, 1].map(g => K.ov(g * 38, -116, 27, 29, nb ? '#333' : '#12303a', o(3)) + K.ro(g * 38 + 9, -112, 9, '#ffffff', RIEN)).join('') + K.p('M0 -90C-14 -74 -14 -64 -5 -66L0 -72L5 -66C14 -64 14 -74 0 -90Z', nb ? '#333' : '#12303a', o(2.4)) + K.p('M-46 -48Q0 -28 46 -48M-34 -56V-30M-20 -50V-25M-7 -48V-22M7 -48V-22M20 -50V-25M34 -56V-30', 'none', o(3.4)) + K.p('M-66 -154q26 -18 48 -4M66 -166q-28 -14 -48 2', 'none', o(5));
  s += K.g(0, -186, K.p('M-58 14V-20H58V14Q0 -6 -58 14Z', nb ? '#777' : '#1f6158', o()) + K.p('M0 -64L112 -30L0 4L-112 -30Z', nb ? '#999' : '#2b7d72', o()) + K.p('M0 -30Q60 -26 92 -14V24', 'none', K.o(5, '', nb ? '#111' : c('rouge'))) + K.p('M86 22h12l5 26h-22Z', R, o(3)), 1, -5);
  return s; }

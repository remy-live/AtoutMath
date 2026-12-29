// LE TRIANGLE DES BERMUDES — six triangles donnés par leurs seules longueurs, sans figure : l'élève en fait un croquis. L'angle droit est en face du plus grand côté, et le nom de son sommet est la lettre cherchée.
// Un des six n'est pas rectangle (4, 6, 7 : 52 au lieu de 49) : il faut tester chaque triangle, pas seulement chercher le plus grand côté. Les longueurs ne sont jamais écrites dans le même ordre.
// Unicité : verifier() relit les longueurs ÉCRITES, fait le test en carrés, prend le sommet absent du nom du plus grand côté. Une lettre au choix dans chaque triangle, l'intrus gardé ou non : les 972 suites ont été passées au dictionnaire ; aucun autre mot à moins de quatre erreurs.
import { RIEN, boucle, chemin, code, crayon, deTrois, etoile, exige, ombre, rect, signes, suite, test, titre } from '../outils-7-13.mjs';
const TRI = [[['CN', 8], ['BN', 10], ['CB', 6]], [['HL', 13], ['AH', 12], ['AL', 5]], [['PR', 9], ['PV', 12], ['RV', 15]], [['HC', 7], ['SC', 4], ['SH', 6]], [['OI', 15], ['OD', 8], ['DI', 17]], [['TM', 16], ['LM', 20], ['TL', 12]]];
const noms = (T) => [...new Set(T.flatMap(([n]) => [...n]))];
/** Le sommet de l'angle droit, ou rien. */
const sommet = (T) => { const S = noms(T); exige(S.length === 3 && new Set(T.map(([n]) => [...n].sort().join(''))).size === 3, 'trois points, trois côtés'); const t = test(T.map(([, l]) => l)); if (!t.droit) return null; const h = T.find(([, l]) => l === t.c)[0]; return S.find(l => !h.includes(l)); };
export default { nom: 'Le triangle des Bermudes', reponse: 'CAPOT', dur: 2, maths: ['trois longueurs nommées : le triangle est-il rectangle, et en quel sommet ?'], mecanisme: 'le sommet en face du plus grand côté', monde: 'une affiche de film fantastique, un monstre marin très poli et un pélican en hydravion', source: '4e, chapitre 13',
  police: 'barlow-condensed', polices: ['bangers'], C: { encre: '#14233f', ciel: '#ff7d4f', ciel2: '#ffb35a', soleil: '#ffe08a', mer: '#17a3a3', mer2: '#0f7d88', creme: '#fff8e2', monstre: '#a6d64c', monstre2: '#6fae3a', ventre: '#f3f2a4', avion: '#ffd23f', plume: '#fff4e4', bec: '#ffa24a', corr: '#c8102e' },
  NB: { ciel: '#ffffff', ciel2: '#ffffff', soleil: '#ffffff', mer: '#ffffff', mer2: '#ffffff', creme: '#ffffff', monstre: '#dddddd', monstre2: '#aaaaaa', ventre: '#ffffff', avion: '#ffffff', plume: '#ffffff', bec: '#cccccc' },
  consigne: 'Fais un croquis : le monstre attend au sommet de l’angle droit. Écris la lettre de ce sommet, triangle après triangle. Un seul n’est pas rectangle : raye-le.',
  pouce: 'L’angle droit est toujours en face du plus grand côté. Encore faut-il qu’il y en ait un !',
  verifier: () => { const L = TRI.map(sommet); exige(L.filter(l => !l).length === 1, 'un seul intrus'); return L.filter(Boolean).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, BA = 'bangers', cr = crayon(K, 4.6), { A, F, Fr, Fv, Fq, C, D, T, oeil } = cr;
    let s = K.fond(c('ciel')) + C(suite(14, i => { const a = Math.PI + (i + .2) * Math.PI / 14, b = a + Math.PI / 28, P = (t) => `${525 + 1500 * Math.cos(t)} ${640 + 1500 * Math.sin(t)}`; return K.p(`M525 640L${P(a)}L${P(b)}Z`, c('ciel2'), RIEN); }).join('') + K.ro(525, 640, 250, c('soleil'), RIEN));
    // ── Le titre d'affiche. ──
    s += K.g(0, 0, titre(K, 72, 92, 'Le triangle des', 74, { F: BA, a: 'start', f: c('creme'), bord: E, be: 14, ombre: E, dx: 4, dy: 6, ls: 2 }) + titre(K, 72, 206, 'Bermudes', 156, { F: BA, a: 'start', f: c('soleil'), bord: E, be: 20, ombre: E, dx: 6, dy: 9, ls: 5 }));
    s += F(etoile(862, 134, 106, 12, .78), c('creme'), '#ffffff', 5) + K.t(862, 138, K.n, 76, { F: BA }) + signes(K, 804, 268, 58, (p) => F('M0 -20L24 18H-24Z', p ? c('soleil') : nb ? '#ffffff' : c('ciel'), p ? '#555555' : '#ffffff', 4));
    s += K.consigne(66, 306, 918, 158, { z: 43, w: 700, lh: 1.14 });
    // ── La mer, le monstre, l'hydravion. ──
    s += avion(222, 572) + vague(624, 30, 0, c('mer')) + monstre(790, 676) + vague(658, 30, 44, c('mer2'));
    const X = [58, 542], Y = [692, 910, 1128];
    s += TRI.map((t, i) => message(t, i, X[i % 2], Y[Math.floor(i / 2)])).join('');
    s += K.cases(1370, { cote: 108, jeu: 46, rx: 14, z: 86, dessin: (x, y, q) => K.r(x - 11, y - 11, q + 22, q + 22, c('creme'), 26, K.o(4.6)) + C([[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => K.dans(`coin${Math.round(x)}-${a}${b}`, `<rect x="${x - 9}" y="${y - 9}" width="${q + 18}" height="${q + 18}" rx="24"/>`, K.r(x - 11 + a * (q - 8), y - 11 + b * (q - 8), 30, 30, c('ciel'), 0, RIEN))).join('')) + K.r(x, y, q, q, '#fff', 14, K.o(4.6)) });
    return s + K.pied({ w: 600, z: 21, f: nb ? '#111' : c('creme') });
    function vague(y, h, dx, f) { let d = `M${-60 - dx} ${y + h}`; for (let x = -60 - dx; x < 1100; x += 105) d += `Q${x + 52} ${y - h * .5} ${x + 105} ${y + h}`; return F(d + `V1640H${-60 - dx}Z`, f, '#ffffff', 5); }
    /** Un message radio : le numéro, les trois longueurs, et un écran vide pour le croquis. */
    function message(T3, i, x, y) { const w = 450, h = 204, ok = sommet(T3); let g = ombre(K, rect(x, y, w, h, 14), 6, 8, .25) + Fq(x, y, w, h, '#ffffff', 14, '#ffffff', 5);
      g += C(K.dans('ecran' + i, `<path d="${rect(x + 2, y + 58, w - 4, h - 60, 12)}"/>`, K.r(x, y + 58, w, h, '#eefaf4', 0, RIEN) + [42, 94, 146, 198].map(r => K.ro(x + w / 2, y + 132, r, 'none', `stroke="#cfeadf" stroke-width="3"`)).join('') + K.p(`M${x} ${y + 132}H${x + w}M${x + w / 2} ${y + 58}V${y + h}`, 'none', 'stroke="#cfeadf" stroke-width="3"'))) + K.p(rect(x, y, w, h, 14), 'none', K.o(5)) + D(`M${x + 2} ${y + 58}H${x + w - 2}`, 4);
      g += Fq(x + 10, y + 9, 42, 42, E, 8, '#ffffff', 3.4) + K.t(x + 31, y + 32, i + 1, 38, { w: 800, f: nb ? '#111' : '#ffffff' }) + T3.map(([n, l], k) => K.t(x + 124 + k * 129, y + 32, `${n} = ${l}`, 41, { w: 700 })).join('');
      return g + K.corr(ok ? croquis(T3, ok, x + w / 2, y + 131) : D(`M${x + 14} ${y + h - 14}L${x + w - 14} ${y + 74}`, 8, K.ROUGE, '#555555')); }
    /** Le croquis du corrigé : à l'échelle, l'angle droit en bas à gauche. */
    function croquis(T3, o, x, y) { const L = T3.filter(([n]) => n.includes(o)).sort((a, b) => b[1] - a[1]), h = Math.max(...T3.map(t => t[1])), a = L[0][1], b = L[1][1], k = Math.min(190 / a, 86 / b), P = deTrois([a, b, h], k, 0, [x - 10, y - 2], -1), N = [o, ...L.map(([n]) => n.replace(o, ''))], R = nb ? '#444444' : K.ROUGE; return K.p(chemin(P), '#ffffff', K.o(5, '', R)) + code(K, P[1], P[0], P[2], 18, { f: R, e: 4 }) + K.t(P[0][0] - 26, P[0][1] - 2, N[0], 46, { w: 800, f: R }) + K.ro(P[0][0] - 26, P[0][1] - 4, 25, 'none', K.o(4, '', R)) + K.t(P[1][0] + 22, P[1][1] - 6, N[1], 38, { w: 700, f: R }) + K.t(P[2][0] - 20, P[2][1] + 6, N[2], 38, { w: 700, f: R }); }
    /** L'hydravion jaune, et son pilote, qui a tout vu. (x, y) : le milieu du fuselage. */
    function avion(x, y) { const J = c('avion'), P = c('plume'); let g = C(K.p('M-190 -8H-250M-184 14H-232M-196 -30H-226', 'none', K.o(6, 'opacity=".8"', '#ffffff')));
      g += D('M-30 34L-44 66M46 34L52 66', 7) + F('M-86 66H86C104 66 104 82 88 88H-70C-86 88 -94 76 -86 66Z', c('creme'));
      g += F('M-152 -14L-178 -74H-134L-104 -22Z', c('ciel')) + F('M-156 -18C-90 -34 40 -36 96 -24C128 -16 130 18 100 30C40 44 -50 40 -156 6Z', J);
      // Le pélican, lunettes sur le front, écharpe au vent.
      g += D('M4 -40C-20 -52 -40 -44 -62 -56', 10, c('ciel'), '#cccccc') + F('M-22 -28C-26 -52 -16 -62 -6 -66C-24 -92 -4 -118 22 -114C44 -110 50 -90 40 -72C34 -60 30 -50 32 -28Z', P);
      g += F('M34 -98C74 -96 106 -84 132 -66C112 -34 64 -32 40 -72Z', c('bec'), '#cccccc') + D('M38 -84C74 -82 104 -76 130 -66', 3.6) + oeil(24, -94, 9.5, .6, .5) + D('M-10 -104Q18 -122 44 -100', 7) + D('M-20 -36H36', 9, c('ciel'), '#cccccc');
      g += F('M-46 6H44C52 6 52 20 44 20H-46C-54 20 -54 6 -46 6Z', c('ciel')) + Fr(118, 2, 11, E, '#777777') + Fv(126, 2, 7, 62, nb ? '#ffffff' : '#ffffff', '#ffffff', 3.6);
      return K.g(x, y, g, .86, -7); }
    /** Le monstre : il salue, il montre son équerre. (x, y) : la ligne d'eau. */
    function monstre(x, y) { const M = c('monstre'), M2 = c('monstre2'), V = c('ventre'); let g = '';
      g += [-1, 1].map(q => F(`M${q * 58} -176C${q * 62} -212 ${q * 88} -226 ${q * 98} -222C${q * 96} -200 ${q * 98} -182 ${q * 88} -160Z`, V)).join('');
      g += F(boucle([[-130, 20], [-132, -80], [-96, -164], [0, -194], [96, -164], [132, -80], [130, 20]]), M, '#dddddd') + F('M-14 -194L0 -222L14 -194ZM-52 -188L-42 -212L-24 -194ZM52 -188L42 -212L24 -194Z', M2, '#aaaaaa');
      g += C([[-100, -110, 13], [-110, -70, 8], [104, -98, 12], [98, -130, 7], [-74, -148, 8]].map(([a, b, r]) => K.ro(a, b, r, M2, RIEN)).join(''));
      g += [-1, 1].map(q => oeil(q * 44, -118, 30, -q * .1, .5, E, .5) + D(`M${q * 20} -158Q${q * 44} -168 ${q * 70} -152`, 6)).join('');
      g += F('M-72 -62Q0 -40 72 -62C66 -18 34 -6 0 -6S-66 -18 -72 -62Z', nb ? '#777777' : '#5b2433', '#888888') + F('M-44 -55L-32 -34L-18 -50ZM44 -55L32 -34L18 -50Z', '#ffffff', '#ffffff', 3.4) + C(K.ov(0, -14, 26, 9, '#ff8f86', RIEN)) + [-1, 1].map(q => C(K.ov(q * 92, -66, 14, 9, '#ffb35a', RIEN))).join('');
      // Une patte salue, l'autre tient l'équerre.
      g += T('M-122 -10C-166 -18 -178 -54 -168 -84', 34, M, '#dddddd') + F('M-186 -78C-206 -96 -204 -116 -194 -118L-180 -104C-182 -126 -172 -138 -162 -134L-160 -108C-152 -124 -138 -126 -134 -116C-138 -96 -146 -78 -158 -70Z', M, '#dddddd');
      g += K.g(172, -112, F('M-34 44V-60L52 44ZM-16 28H18L-16 -14Z', nb ? '#ffffff' : '#bfeaf2', '#ffffff', 4.4).replace('<path ', '<path fill-rule="evenodd" ')) + T('M122 -10C160 -14 170 -40 160 -62', 34, M, '#dddddd') + Fr(158, -72, 20, M, '#dddddd') + D('M148 -84L150 -74M160 -88V-78', 3.4);
      return K.g(x, y, g, .96); } },
  etapes: ['Le plus grand côté est en face de l’angle droit. 1 : 6² + 8² = 36 + 64 = 100 = 10², en face de [BN] (C). 2 : 25 + 144 = 169 = 13² (A). 3 : 81 + 144 = 225 = 15² (P). 5 : 64 + 225 = 289 = 17² (O). 6 : 144 + 256 = 400 = 20² (T).', 'Le triangle 4 n’est pas rectangle : 4² + 6² = 16 + 36 = 52, mais 7² = 49. Le monstre n’y est pas. Le mot est CAPOT.'] };

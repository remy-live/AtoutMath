// CHANGE UN NOMBRE — un programme trace un carré ; à chaque essai on n'y change qu'UN nombre, 4, 50 ou 90, et l'on cherche le dessin qui sort. Neuf dessins, six essais.
// Les pièges : « 8 fois » ne donne pas un octogone (l'angle est resté à 90° : le robot repasse sur son carré) ; « 60° » quatre fois ne ferme pas l'hexagone ; « 100 » allonge les quatre côtés, pas deux ; « 120° » quatre fois repasse un côté du triangle.
// Unicité : les neuf dessins sont tracés à la même échelle par leur propre programme ; verifier() exécute le programme dessiné avec le nombre changé et exige un dessin, et un seul, qui lui soit superposable.
import { RIEN, aPlat, aplats, avancer, droite, gauche, joue, ligne, programme, repeter, suite, trace } from '../outils-5-19.mjs';
const PROG = [repeter(4, avancer(50), droite(90))], ESSAIS = [[4, 3], [90, 120], [50, 100], [90, 60], [4, 8], [4, 2]];
const DESSINS = [['S', [repeter(8, avancer(50), droite(45))]], ['O', [repeter(3, avancer(50), droite(120))]], ['E', [avancer(50), droite(), avancer(50)]], ['L', [repeter(4, avancer(50), droite())]], ['U', [repeter(4, avancer(100), droite())]], ['A', [repeter(6, avancer(50), droite(60))]], ['C', [repeter(4, avancer(50), droite(60))]], ['R', [repeter(2, avancer(100), droite(), avancer(50), droite())]], ['B', [repeter(3, avancer(50), droite())]]];
/** Le programme où l'on a remplacé la valeur a par b, partout où elle se trouve (elle n'y est qu'une fois). */
const change = (P, a, b) => P.map(x => ({ ...x, ...(x.v === a ? { v: b } : {}), ...(x.corps ? { corps: change(x.corps, a, b) } : {}) }));
const forme = (P) => trace(joue(P).seg, 10), dessin = ([a, b]) => { if (aPlat(PROG).filter(x => x.v === a).length !== 1) throw new Error('ce nombre n’est pas unique dans le programme'); const f = forme(change(PROG, a, b)), L = DESSINS.filter(d => forme(d[1]) === f); if (L.length !== 1) throw new Error(`${L.length} dessins pour ${a} → ${b}`); return L[0][0]; };
/** Une courbe de spirographe : la roue r tourne dans l'anneau R, l'encre à la distance d de son centre. */
const spiro = (x, y, R, r, d, tours) => 'M' + suite(tours * 90 + 1, i => { const t = i * Math.PI / 45, k = (R - r) / r; return `${(x + (R - r) * Math.cos(t) + d * Math.cos(k * t)).toFixed(1)} ${(y + (R - r) * Math.sin(t) - d * Math.sin(k * t)).toFixed(1)}`; }).join('L') + 'Z';
export default { nom: 'Change un nombre', reponse: 'BOUCLE', dur: 2, maths: ['modifier un nombre d’un programme et prévoir'], mecanisme: 'six essais, neuf dessins', monde: 'un spirographe géant, ses roues dentées et ses rosaces à l’encre', source: '5e, chapitre 19',
  police: 'quicksand', polices: ['monoton', 'overpass'], C: { encre: '#23223c', papier: '#fbf4ea', magenta: '#d12a72', petrole: '#0f7489', ocre: '#e59a1c', violet: '#6a4bb0', corr: '#d12a00' }, NB: { papier: '#ffffff', magenta: '#ffffff', petrole: '#ffffff', ocre: '#dddddd', violet: '#ffffff' },
  consigne: 'À chaque essai, un nombre du programme change. Écris la lettre du dessin obtenu. Tous les dessins sont à la même échelle.', pouce: 'Ne devine pas : refais le tracé pas à pas. Repasser sur un trait, cela ne se voit pas.',
  verifier: () => ESSAIS.map(dessin).join(''),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, n1 = K.n1, { F, R, V, Q, T, L, D } = aplats(K, { trait: 4 }), MO = 'monoton', PA = c('papier');
    const enc = (f, e = 2.4, q = '') => `fill="none" stroke="${nb ? '#b9b9b9' : f}" stroke-width="${nb ? 1.6 : e}" stroke-linejoin="round" ${q}`, S = (d, f, e, q) => `<path d="${d}" ${enc(f, e, q)}/>`;
    // ── Le papier, les grandes rosaces. ──
    let s = K.fond(PA) + S(spiro(800, 455, 420, 179, 150, 60), '#ee9dbc', 2.6) + S(spiro(800, 455, 330, 141, 118, 47), '#d12a72', 2) + S(spiro(110, 1290, 300, 175, 150, 7), '#5fb2c0', 2.6) + S(spiro(110, 1290, 300, 172, 96, 43), '#0f7489', 1.8) + S(spiro(960, 1330, 230, 96, 90, 48), '#f0c06a', 2.4) + S(spiro(40, 60, 210, 88, 70, 44), '#a893d6', 2.2);
    // ── Le titre, en tubes d'encre. ──
    s += Q(60, 44, 930, 112, PA, 56, '#fff', 4) + K.t(556, 102, 'Change un nombre', 63, { F: MO, f: nb ? '#111' : c('magenta') });
    const dents = (x, y, r, n, h) => 'M' + suite(n * 4, i => { const t = (i + .5) * Math.PI / (2 * n), q = i % 4 < 2 ? r + h : r; return `${n1(x + q * Math.cos(t))} ${n1(y + q * Math.sin(t))}`; }).join('L') + 'Z';
    s += K.p(dents(122, 100, 54, 22, 8), nb ? '#fff' : c('ocre'), K.o(4)) + K.ro(122, 100, 39, '#fff', K.o(3.4)) + K.t(122, 102, K.n, 38, { w: 700 });
    // ── La consigne. ──
    s += Q(60, 168, 930, 166, '#ffffff', 16, '#fff', 4) + K.consigne(82, 170, 890, 162, { z: 42, lh: 1.17, w: 700, v: 'center' });
    // ── Le programme de départ, et son carré, au milieu de l'anneau. ──
    s += Q(60, 346, 530, 218, '#ffffff', 16, '#fff', 4) + programme(K, PROG, 74, 359, 36).svg;
    const k = 1.16, X = 800, Y = 455; s += K.p(dents(X, Y, 96, 40, 7)   , nb ? '#e4e4e4' : '#bfe0e6', K.o(3.4)) + K.ro(X, Y, 78, '#ffffff', K.o(3.4)) + [0, 1, 2, 3].map(i => R(X + 87 * Math.cos(Math.PI / 4 + i * Math.PI / 2), Y + 87 * Math.sin(Math.PI / 4 + i * Math.PI / 2), 4, PA, '#fff', 2.4)).join('');
    /** Un tracé : à la même échelle partout, centré en (x, y) ; un gros point au départ. */
    const tr = (P, x, y, f) => { const g = joue(P).seg, pts = [[g[0][0], g[0][1]], ...g.map(q => [q[2], q[3]])], xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), mx = (Math.min(...xs) + Math.max(...xs)) / 2, my = (Math.min(...ys) + Math.max(...ys)) / 2, A = pts.map(([a, b]) => [x + (a - mx) * k, y - (b - my) * k]); return `<path d="${ligne(A)}" fill="none" stroke="${nb ? '#111' : f}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/>` + K.ro(...A[0], 9.5, E, RIEN); };
    s += tr(PROG, X, Y, c('magenta')) + Q(608, 425, 74, 60, '#ffffff', 30, '#fff', 4) + K.p('M622 455h44M652 443l14 12l-14 12', 'none', K.o(6));
    s += K.points(456, 386, { pas: 46, signe: (x, y, p) => K.p(dents(x, y, 15, 10, 4.5), p ? (nb ? '#111' : c('ocre')) : '#fff', K.o(3)) + K.ro(x, y, 5, '#fff', K.o(2.6)) });
    // ── Les six essais. ──
    s += ESSAIS.map(([a, b], i) => { const x = 60 + (i % 3) * 313, y = 576 + (i / 3 | 0) * 76; return Q(x, y, 304, 66, nb ? '#fff' : ['#ffe3ee', '#d9eff3', '#fdeccb'][i % 3 === 0 ? 0 : i % 3], 33, '#fff', 4) + K.ro(x + 35, y + 33, 27, nb ? '#111' : E, RIEN) + K.t(x + 35, y + 35, i + 1, 40, { w: 700, f: '#ffffff' }) + K.t(x + 116, y + 35, a, 44, { w: 700 }) + K.p(`M${x + 158} ${y + 33}h36m-13 -11l13 11l-13 11`, 'none', K.o(5)) + K.t(x + 246, y + 35, b, 44, { w: 700 }); }).join('');
    // ── Les neuf dessins. ──
    const GX = 60, GY = 738, w = 310, h = 184, bons = ESSAIS.map(dessin), INK = [c('petrole'), c('magenta'), c('violet')];
    s += Q(GX, GY, 3 * w, 3 * h, '#ffffff', 16, '#fff', 4) + K.p(`M${GX + w} ${GY}v${3 * h}M${GX + 2 * w} ${GY}v${3 * h}M${GX} ${GY + h}h${3 * w}M${GX} ${GY + 2 * h}h${3 * w}`, 'none', K.o(3));
    s += DESSINS.map(([l, P], i) => { const x = GX + (i % 3) * w, y = GY + (i / 3 | 0) * h; return tr(P, x + 186, y + h / 2, INK[i % 3]) + K.ro(x + 44, y + 42, 28, nb ? '#fff' : '#fff3df', K.o(4)) + K.t(x + 44, y + 44, l, 44, { w: 700 }) + (bons.includes(l) ? K.corr(K.r(x + 7, y + 7, w - 14, h - 14, 'none', 12, K.o(8, '', K.ROUGE)) + K.ro(x + w - 34, y + h - 34, 24, K.ROUGE, RIEN) + K.t(x + w - 34, y + h - 32, bons.indexOf(l) + 1, 36, { w: 700, f: '#fff' })) : ''); }).join('');
    // ── Les cases, dans des roues dentées. ──
    s += K.cases(1364, { cote: 102, jeu: 54, z: 84, x: 550, dessin: (x, y, q, i) => K.p(dents(x - 26, y + q / 2, 24, 12, 5), nb ? '#111' : E, RIEN) + K.t(x - 26, y + q / 2 + 2, i + 1, 36, { w: 700, f: '#ffffff' }) + K.r(x, y, q, q, '#fff', 10, K.o(4.4)) });
    s += K.r(-30, 1500, 1110, 110, nb ? '#fff' : PA, 0, RIEN) + K.li(-30, 1500, 1080, 1500, 3);
    return s + K.pied({ z: 20, w: 700 }); },
  etapes: ['1 : trois côtés seulement, B. 2 : en tournant de 120°, on trace un triangle, et le 4e trait repasse sur le premier, O.', '3 : les quatre côtés doublent, U. 4 : quatre côtés d’hexagone, il n’est pas fermé, C.', '5 : l’angle est toujours 90°, le robot fait deux fois le tour du même carré, L. 6 : deux côtés, E.', 'BOUCLE : c’est aussi le nom de « répéter ».'] };

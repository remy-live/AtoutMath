// LE ROBOT JARDINIER — un programme de dix blocs, un potager en damier : le robot avance, tourne sur place, avance encore. Chaque « avancer » le mène à une plante ; ces cinq lettres-là font le mot.
// Les pièges : compter « tourner » pour un pas ; prendre sa droite à soi pour celle du robot quand il descend ; compter la case de départ. Chaque erreur mène à une autre plante à lettre, ou hors du potager, jamais à un mot.
// Unicité : verifier() exécute le programme DESSINÉ sur le potager DESSINÉ, et rejoue les trois erreurs pour s'assurer qu'elles donnent autre chose.
import { RIEN, aplats, avancer, boucle, boules, doux, droite, etoile, gauche, joue, oeil, programme, quand, suite } from '../outils-5-19.mjs';
const PROG = [quand(), avancer(2), droite(), avancer(3), droite(), avancer(1), gauche(), avancer(2), gauche(), avancer(3)], DEPART = [0, 1], NX = 5, NY = 7;
// Le potager, rang par rang : une lettre sur sa pastille, ou un légume sans lettre (c citrouille, h chou, r carottes, f fleur).
const PLAN = ['hTcrh', '*IMcf', 'rAhSc', 'cUfPr', 'OLEGf', 'hcRhD', 'BOrCN'];
const lettre = (x, y) => PLAN[y]?.[x], arrets = (P) => joue(P, { x: DEPART[0], y: -DEPART[1] }).pas.filter(p => p.k === 'avancer').map(p => [p.x, -p.y]), mot = (A) => A.map(([x, y]) => /[A-Z]/.test(lettre(x, y) || '') ? lettre(x, y) : '·').join('');
const ERREURS = [PROG.flatMap(b => /droite|gauche/.test(b.k) ? [b, avancer(1)] : [b]), PROG.map(b => b.k === 'avancer' ? avancer(b.v - 1) : b), PROG.map((b, i) => i === 4 ? gauche() : b), PROG.map((b, i) => i === 6 ? droite() : b), PROG.map((b, i) => i === 8 ? droite() : b)];
export default { nom: 'Le robot jardinier', reponse: 'MELON', dur: 1, maths: ['suivre un programme : avancer, tourner'], mecanisme: 'cinq arrêts, cinq lettres', monde: 'un potager en damier au grand soleil, un robot à chapeau de paille et son arrosoir', source: '5e, chapitre 19',
  police: 'fredoka', polices: ['chango', 'overpass'], C: { encre: '#1f2f1d', herbe: '#a9cf72', herbe2: '#9cc566', terre: '#8a5836', terre2: '#7a4a2c', creme: '#fff8e3', orange: '#f0803c', paille: '#f7cf6a', eau: '#4cb7c4', feuille: '#4f9a4a', feuille2: '#76bd5b', corr: '#d3124f' }, NB: { herbe: '#ffffff', herbe2: '#ffffff', terre: '#ffffff', terre2: '#e6e6e6', creme: '#ffffff', orange: '#ffffff', paille: '#ffffff', eau: '#dddddd', feuille: '#ffffff', feuille2: '#ffffff' },
  consigne: 'Le robot part dans le sens de la flèche ; un pas, c’est une case. À chaque « avancer », écris la lettre de la case où il s’arrête.', pouce: 'Tourner, c’est pivoter sur place. Sa droite n’est pas toujours la tienne : tourne la feuille !',
  verifier: () => { for (const E of ERREURS) { const m = mot(arrets(E)); if (m === 'MELON') throw new Error('une erreur mène au bon mot'); } const T = joue(PROG, { x: DEPART[0], y: -DEPART[1] }); if (T.pas.some(p => p.x < 0 || p.x >= NX || -p.y < 0 || -p.y >= NY)) throw new Error('le robot sort du potager'); return mot(arrets(PROG)); },
  marque: (K, i) => '',
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, n1 = K.n1, { F, R, V, Q, T, L, D } = aplats(K, { trait: 4 }), q = K.alea(181);
    // ── La pelouse tondue en bandes. ──
    let s = K.fond(nb ? '#fff' : c('herbe')) + D(K.g(0, 0, suite(9, i => K.r(-200 + i * 180, -400, 90, 2400, c('herbe2'), 0, RIEN)).join(''), 1, -12));
    s += D(suite(46, () => { const x = q(-10, 1060), y = q(1090, 1490); return K.p(`M${n1(x)} ${n1(y)}l-5 -14M${n1(x)} ${n1(y)}l1 -18M${n1(x)} ${n1(y)}l7 -12`, 'none', K.o(3, '', '#7fae4d')); }).join(''));
    // ── Le titre. ──
    const tit = (x, y, t, z) => nb ? K.t(x, y, t, z, { F: 'chango', a: 'start', f: '#fff', q: 'stroke="#111" stroke-width="9" paint-order="stroke" stroke-linejoin="round"' }) : K.decor(K.t(x + 5, y + 7, t, z, { F: 'chango', a: 'start', f: E, halo: E, he: 14 })) + K.t(x, y, t, z, { F: 'chango', a: 'start', f: c('creme'), halo: E, he: 14 });
    s += tit(166, 92, 'Le robot', 62) + tit(78, 176, 'jardinier', 86);
    s += F(etoile(104, 92, 46, 12, .82), c('creme')) + K.t(104, 95, K.n, 42, { w: 700 });
    s += K.points(884, 76, { pas: 46, signe: (x, y, p) => K.p(`M${x} ${y - 26}C${x + 18} ${y - 4} ${x + 18} ${y + 20} ${x} ${y + 20}C${x - 18} ${y + 20} ${x - 18} ${y - 4} ${x} ${y - 26}Z`, p ? (nb ? '#111' : c('eau')) : c('creme'), K.o(4)) });
    // ── Le potager : un cadre de rondins, un damier de terre. ──
    const c0 = 86, X0 = 556, Y0 = 528, cx = (i) => X0 + (i + .5) * c0, cy = (j) => Y0 + (j + .5) * c0;
    s += K.avec(K.fx.ombre(6, 9, 5, .3, '#1f2f1d'), Q(X0 - 13, Y0 - 13, NX * c0 + 26, NY * c0 + 26, '#c98d4e', 12, '#ffffff', 4)) + D(suite(NY, j => K.li(X0 - 12, Y0 + j * c0 + 30, X0 - 2, Y0 + j * c0 + 30, 2.4) + K.li(X0 + NX * c0 + 2, Y0 + j * c0 + 60, X0 + NX * c0 + 12, Y0 + j * c0 + 60, 2.4)).join(''));
    s += suite(NX * NY, k => { const i = k % NX, j = k / NX | 0; return K.r(X0 + i * c0, Y0 + j * c0, c0, c0, (i + j) % 2 ? c('terre') : c('terre2'), 0, nb ? K.o(2.4, '', '#777') : RIEN) + D(suite(3, m => K.p(`M${X0 + i * c0 + 8} ${Y0 + j * c0 + 20 + m * 24}q18 -7 36 0t36 0`, 'none', K.o(3, 'opacity=".28"', '#4a2a17'))).join('')); }).join('') + K.r(X0, Y0, NX * c0, NY * c0, 'none', 0, K.o(4));
    // Les légumes, vus d'en haut.
    const feuilles = (n, r, f, r0 = 0, k = .55) => suite(n, i => K.g(0, 0, F(`M0 ${-r0}C${n1(-r * k)} ${n1(-r * .45)} ${n1(-r * k * .7)} ${-r} 0 ${-r}C${n1(r * k * .7)} ${-r} ${n1(r * k)} ${n1(-r * .45)} 0 ${-r0}Z`, f, '#fff', 3) + L(`M0 ${n1(-r * .25)}V${n1(-r * .78)}`, 2.4, '#2f6b34', '#999'), 1, i * 360 / n)).join('');
    const LEG = { h: () => feuilles(8, 38, c('feuille')) + K.g(0, 0, feuilles(6, 27, c('feuille2')), 1, 22) + R(0, 0, 11, '#cfe8a0', '#fff', 3), c: () => F('M-30 -14C-40 10 -28 32 -8 30Q0 35 8 30C28 32 40 10 30 -14C22 -28 8 -26 0 -22C-8 -26 -22 -28 -30 -14Z', c('orange')) + L('M-14 -22C-22 0 -18 22 -8 30M14 -22C22 0 18 22 8 30M0 -20V31', 3, '#a94f1a', '#111') + F('M-5 -20C-6 -30 -12 -32 -14 -36L-2 -38C2 -32 6 -28 6 -20Z', c('feuille')), r: () => [[-19, -12], [19, -12], [0, 19]].map(([x, y], j) => K.g(x, y, feuilles(6, 21, j % 2 ? c('feuille2') : '#8fcf62', 0, .42) + R(0, 0, 8.5, c('orange'), '#ddd', 3), 1, j * 25)).join(''), f: () => feuilles(3, 36, c('feuille')) + suite(7, i => K.g(0, 0, V(0, -15, 7, 12, c('creme'), '#fff', 3), 1, i * 360 / 7)).join('') + R(0, 0, 9, c('paille'), '#ddd', 3) };
    PLAN.forEach((l, j) => [...l].forEach((ch, i) => { if (LEG[ch]) s += K.g(cx(i), cy(j), LEG[ch](), 1, (i * 37 + j * 53) % 40 - 20); }));
    PLAN.forEach((l, j) => [...l].forEach((ch, i) => { if (/[A-Z]/.test(ch)) s += K.g(cx(i), cy(j), K.g(0, 0, feuilles(7, 40, (i + j) % 2 ? c('feuille') : c('feuille2'), 0, .62), 1, i * 19 + j * 31) + K.ro(0, 0, 27, nb ? '#fff' : c('creme'), K.o(4)) + K.t(0, 2, ch, 42, { w: 700 })); }));
    // ── Le robot au départ : vu d'en haut, son chapeau et sa flèche. ──
    const [dx, dy] = [cx(DEPART[0]), cy(DEPART[1])];
    s += K.r(dx - 42, dy - 42, 84, 84, nb ? '#fff' : c('creme'), 10, K.o(4)) + R(dx - 10, dy, 26, c('paille'), '#fff', 4) + R(dx - 10, dy, 14, '#e5b04a', '#ddd', 3) + K.p(`M${dx + 18} ${dy - 17}l20 17l-20 17z`, E, K.o(4));
    // ── Le programme. ──
    s += programme(K, PROG, 66, 516, 36).svg;
    // ── Le grand robot, son chapeau, son arrosoir. ──
    s += K.g(764, 512, robot(K, { F, R, V, Q, T, L, D }), 1.06);
    s += K.consigne(66, 232, 560, 268, { z: 42, lh: 1.2, w: 600, v: 'center' });
    s += K.g(470, 1162, F('M0 0C-30 -34 -44 -14 -30 0C-44 8 -26 26 0 0ZM0 0C8 -42 34 -34 26 -8C44 -2 26 20 0 0Z', c('paille'), '#fff', 3.4) + T('M-7 9L8 -11', 3.4, '#5b3a22', '#111') + L('M8 -11q4 -10 12 -12M8 -11q8 -6 14 -4', 2.6), 1.1, 14);
    // ── Les cinq pots de la réponse. ──
    const pot = (x, y, k, i) => { const m = x + k / 2, X = 24; return F(`M${x - X} ${y - 22}H${x + k + X}L${x + k + 14} ${y + k + 18}H${x - 14}Z`, c('orange'), '#fff', 4) + Q(x - X - 10, y - 56, k + 2 * X + 20, 48, c('orange'), 10, '#fff', 4) + K.t(m, y - 30, i ? (i + 1) + 'e arrêt' : '1er arrêt', 36, { w: 600 }) + K.r(x, y, k, k, '#fff', 10, K.o(4)); };
    const tige = (h, a) => K.g(0, 0, L(`M0 0V${-h}`, 6, c('feuille')) + F(`M0 ${-h * .3}q-26 -2 -28 -22q26 0 28 22zM0 ${-h * .5}q26 -2 28 -22q-26 0 -28 22z`, c('feuille2'), '#fff', 3) + K.g(0, -h - 6, suite(6, i => K.g(0, 0, V(0, -12, 7, 10, c('creme'), '#fff', 3), 1, i * 60)).join('') + R(0, 0, 7, c('paille'), '#ddd', 3)), 1, a);
    s += suite(5, i => { const m = 525 + (i - 2) * 186, y = 1338; return K.g(m, y - 40, [(() => K.g(-34, 0, feuilles(3, 52, c('feuille')), 1, -28) + K.g(34, 0, feuilles(3, 52, c('feuille')), 1, 28) + K.g(0, 4, feuilles(5, 60, c('feuille2')), 1, 0)), (() => K.g(-26, 0, tige(46, -14)) + K.g(26, 0, tige(40, 12)) + K.g(0, 0, tige(66, 0))), (() => suite(5, j => K.g(-40 + j * 20, 0, F('M-8 0C-10 -30 -4 -50 0 -62C4 -50 10 -30 8 0Z', c(j % 2 ? 'feuille2' : 'feuille')), 1, (j - 2) * 13)).join(''))][i % 3]()); }).join('');
    s += D(K.ov(525, 1470, 470, 22, '#6f9c45', 'stroke="none" opacity=".55"'));
    s += K.cases(1338, { cote: 112, jeu: 74, z: 84, dessin: pot });
    // ── La solution : le trajet, et les cinq arrêts. ──
    const A = joue(PROG, { x: DEPART[0], y: -DEPART[1] });
    s += K.corr(`<path d="M${dx + 30} ${dy}` + A.seg.map(g => `L${cx(g[2])} ${cy(-g[3])}`).join('') + `" fill="none" stroke="${K.ROUGE}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round" opacity=".6"/>` + arrets(PROG).map(([i, j]) => K.ro(cx(i), cy(j), 34, 'none', K.o(8, '', K.ROUGE))).join(''));
    return s + K.pied({ z: 20, w: 600 }); },
  etapes: ['Il avance de 2 cases vers la droite : M. Il tourne à droite, donc vers le bas, et avance de 3 : E.', 'Il regarde vers le bas : sa droite est à notre gauche. Une case : L.', 'Il regarde vers la gauche : sa gauche est en bas. Deux cases : O. Encore à gauche, il repart vers la droite, 3 cases : N.', 'Tourner ne fait pas avancer : le robot pivote sur place. Au menu, du melon.'] };
/** Le robot jardinier, posé sur ses chenilles en (0, 0), haut de 400 ; il verse à droite. */
function robot(K, { F, R, V, Q, T, L, D }) { const nb = K.nb, c = K.c, E = K.encre, O = c('orange'), O2 = nb ? '#dddddd' : '#d4642a', G = '#c9d6cf', cr = c('creme');
  let s = D(K.ov(0, 2, 118, 14, '#5f8b3a', 'stroke="none" opacity=".6"'));
  // Le bras droit, derrière, puis les chenilles.
  s += Q(-92, -58, 184, 58, '#47584a', 29, '#ffffff', 5) + [-60, 0, 60].map(x => R(x, -29, 18, G, '#dddddd', 4) + R(x, -29, 5, E, '#111', 0)).join('') + L('M-74 -58v-6M-46 -58v-6M-18 -58v-6M10 -58v-6M38 -58v-6M66 -58v-6', 6);
  s += T('M-62 -150C-104 -150 -112 -118 -92 -92', 17, G) + F('M-104 -100C-118 -84 -112 -62 -96 -58L-92 -72L-80 -64C-70 -78 -76 -96 -88 -102Z', O2, '#fff', 4);
  // Le corps : une cuve à fenêtre d'eau.
  s += F(doux([[-66, -188], [66, -188], [76, -62], [-76, -62]], 20), O, '#fff', 5) + D(K.p('M44 -180L58 -178L66 -72L46 -70Z', O2, 'stroke="none" opacity=".7"')) + Q(-40, -164, 56, 74, '#e9f7f5', 10, '#fff', 4) + K.p('M-38 -128q14 -9 26 0t26 0v24q0 10 -10 10h-32q-10 0 -10 -10z', nb ? '#dddddd' : c('eau'), K.o(3)) + R(42, -150, 8, c('paille'), '#ddd', 3) + R(42, -124, 8, '#cfe8a0', '#fff', 3) + L('M-60 -76H60', 3);
  s += Q(-17, -206, 34, 22, G, 4, '#ddd', 4);
  // La tête : un écran, un sourire.
  s += Q(-80, -300, 160, 98, O, 26, '#fff', 5) + Q(-64, -286, 128, 70, nb ? '#fff' : '#1f3b33', 18, '#fff', 4) + (nb ? K.ro(-26, -256, 11, '#111', RIEN) + K.ro(30, -256, 11, '#111', RIEN) + L('M-8 -242q10 12 22 0', 5) : K.ro(-26, -256, 11, '#ffe07a', RIEN) + K.ro(30, -256, 11, '#ffe07a', RIEN) + K.ro(-22, -260, 3.5, '#fff', RIEN) + K.ro(34, -260, 3.5, '#fff', RIEN) + L('M-8 -242q10 12 22 0', 5, '#ffe07a')) + D(K.p('M-56 -270q4 -10 14 -10h30', 'none', K.o(4, 'opacity=".5"', '#8fd8c4')));
  s += R(-84, -252, 11, G, '#ddd', 4) + R(84, -252, 11, G, '#ddd', 4);
  // Le chapeau de paille, son ruban, et une coccinelle.
  s += V(0, -302, 128, 24, c('paille'), '#fff', 5) + L('M-104 -300q104 26 208 0M-90 -292q90 22 180 0', 2.6, '#c5912f', '#999') + F('M-62 -306C-60 -372 -34 -384 0 -384C34 -384 60 -372 62 -306Q0 -290 -62 -306Z', c('paille'), '#fff', 5) + F('M-63 -328Q0 -312 63 -328L62 -304Q0 -288 -62 -304Z', '#c0392f', '#ccc', 4) + L('M-34 -374q-12 20 -14 38M0 -380v56M34 -374q12 20 14 38', 2.6, '#c5912f', '#999') + K.g(-44, -372, F('M-13 4C-13 -12 13 -12 13 4Z', '#c0392f', '#fff', 3) + K.ro(14, 0, 5, E, RIEN) + K.li(0, -8, 0, 4, 2.4) + K.ro(-6, -1, 2.4, E, RIEN) + K.ro(6, -1, 2.4, E, RIEN), 1, -34);
  // L'arrosoir qui verse à droite, et le bras qui le tient.
  s += K.g(150, -150, T('M-30 -44C-72 -60 -78 6 -36 22', 9, c('eau'), '#fff') + F('M-38 -40H30L38 40H-44Z', c('eau'), '#fff', 5) + D(K.p('M10 -36H26L33 36H12Z', '#2f94a3', RIEN)) + F('M34 14L78 -34L92 -22L38 36Z', c('eau'), '#fff', 4) + F('M66 -46L104 -14L96 -6L60 -36Z', '#2f94a3', '#ddd', 4) + V(-4, -40, 34, 9, '#2f94a3', '#ddd', 4), 1, 28);
  s += T('M62 -160C92 -176 104 -178 118 -178', 17, G) + F('M106 -196h22q8 0 8 8v18q0 8 -8 8h-22z', O2, '#fff', 4);
  s += [[232, -128, 1], [218, -110, .8], [240, -96, .9], [226, -78, 1], [244, -58, .8], [212, -62, .7], [234, -34, 1]].map(([x, y, k]) => K.g(x, y, F('M0 -13C8 -2 8 9 0 9C-8 9 -8 -2 0 -13Z', c('eau'), '#fff', 2.6), k)).join('');
  return s; }

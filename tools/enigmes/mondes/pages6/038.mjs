// LE CARRÉ MAGIQUE — une tortue à carapace carrée : même somme sur les trois lignes, les trois colonnes, les deux diagonales. Une diagonale pleine donne la somme (7,5) ; cinq carpes vont dans les cinq cases vides, on les barre, et les lettres des cinq autres font le mot.
// Les pièges SONT les carpes qui restent : 7,5 − 4,65 = 3,15 (on retire le petit du grand), 7,5 − 3,55 = 4,05 (l'emprunt oublié), de même 3,35, 2,25 et 1,85.
// Unicité : verifier() essaie toutes les façons de poser cinq des dix carpes DESSINÉES dans les cinq cases (30 240) : une seule rend les huit sommes égales. Sur les 252 choix de cinq carpes à garder, un seul est un mot (dictionnaire).
import { boucle, cent, crayon, dit, distincts, doux, exige, oval, RIEN, somme, suite } from '../outils-6-04.mjs';
const CARRE = ['', '1,05', '3,6', '', '2,5', '', '1,4', '', ''];
const CARPES = [['3,35', 'C'], ['2,15', 'D'], ['3,25', 'N'], ['4,05', 'A'], ['1,75', 'U'], ['1,85', 'L'], ['3,95', 'O'], ['3,15', 'M'], ['2,85', 'D'], ['2,25', 'E']];
const DROITES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
/** Toutes les façons de compléter la carapace avec des carpes, chacune une fois. */
const poses = () => { const V = CARRE.map(t => t ? cent(t) : null), vides = V.flatMap((v, i) => v === null ? [i] : []), R = [], pris = [], tient = () => { const S = DROITES.filter(d => d.every(i => V[i] !== null)).map(d => somme(d.map(i => V[i]))); return S.every(x => x === S[0]); };
  const va = (k) => { if (k === vides.length) { R.push([[...V], [...pris]]); return; } CARPES.forEach(([n], j) => { if (pris.includes(j)) return; V[vides[k]] = cent(n); pris.push(j); if (tient()) va(k + 1); pris.pop(); V[vides[k]] = null; }); }; va(0); exige(R.length === 1, R.length + ' carrés magiques'); return R[0]; };
export default { nom: 'Le carré magique', reponse: 'CALME', dur: 2, maths: ['ajouter et retrancher des décimaux'], mecanisme: 'un carré magique, les restes parlent', monde: 'un jardin de Chine derrière sa porte ronde, une tortue à carapace carrée et des carpes', source: '6e, chapitre 4',
  police: 'zen-maru-gothic', polices: ['shippori-mincho'], C: { encre: '#123236', mur: '#fbf3e2', eau: '#8fcabb', jade: '#3f8f7a', vermillon: '#d8432f', or: '#e8b54d', lotus: '#f3a9b8', corr: '#7b1fa2' }, NB: { mur: '#ffffff', eau: '#ffffff', jade: '#dcdcdc', vermillon: '#cfcfcf', or: '#ffffff', lotus: '#ffffff' },
  consigne: 'Lignes, colonnes, diagonales : même somme. <br>Pars de la diagonale pleine. <br>Place et barre cinq carpes, puis écris <br>les autres lettres, rang par rang.', pouce: 'Une diagonale est déjà pleine : elle te donne la somme de toutes les autres.',
  verifier: () => { distincts(CARPES.map(c => cent(c[0])), 'carpes'); const [, pris] = poses(); return CARPES.filter((_, i) => !pris.includes(i)).map(c => c[1]).join(''); },
  feuille(K) { const nb = K.nb, E = K.encre, c = K.c, o = K.o, n1 = K.n1, q = crayon(K, 3.6), { F, Fr, Fv, Fq, A, D, S, O, T } = q, M = 'shippori-mincho', [V, PRIS] = poses();
    // ── Le mur d'ivoire et la porte de lune : tout le jardin est dans le rond. ──
    const CX = 525, CY = 926, R = 552, rond = `<circle cx="${CX}" cy="${CY}" r="${R}"/>`;
    let s = K.fond(c('mur')) + K.grain(.1, '#8a7340');
    s += S(K.p('M-40 1310V420Q60 360 160 420T360 420M690 420Q790 360 890 420T1090 420', 'none', o(3, 'opacity=".25"', '#b59a5c')));
    s += K.ro(CX, CY, R + 26, nb ? '#fff' : '#d8432f', o(4.4)) + K.ro(CX, CY, R + 9, nb ? '#fff' : '#fbf3e2', o(3));
    let j = K.r(-40, 300, 1130, 1200, nb ? '#fff' : K.degrade('eau', [[0, '#cfe9d9'], [.35, '#a5d8c8'], [1, '#6fb9a9']]), 0, RIEN);
    // Les rides de l'eau, en écailles, comme sur les vieilles soies.
    j += S(K.p(suite(13, r => suite(12, i => { const x = -40 + i * 100 + (r % 2) * 50, y = 420 + r * 72; return `M${x} ${y}a50 34 0 0 1 100 0M${x + 17} ${y}a33 22 0 0 1 66 0`; }).join('')).join(''), 'none', o(2.6, 'opacity=".33"', '#ffffff')));
    // Les feuilles de lotus, les fleurs, les bambous des bords.
    const feuille = (x, y, r, a) => K.g(x, y, F(`M0 0L${n1(r * .96)} ${n1(-r * .16)}A${r} ${n1(r * .62)} 0 1 1 ${n1(r * .8)} ${n1(-r * .38)}Z`, '#4f9f80', '#ffffff', 3.4) + D(suite(6, i => { const t = (200 + i * 38) * Math.PI / 180; return `M0 0L${n1(r * .72 * Math.cos(t))} ${n1(r * .45 * Math.sin(t))}`; }).join(''), 2.6, '#2f7560', '#bbb'), 1, a);
    const fleur = (x, y, k) => K.g(x, y, [-62, 62, -34, 34, 0].map(a => K.g(0, 0, F('M0 8C-22 -8 -20 -42 0 -62C20 -42 22 -8 0 8Z', a ? '#f3a9b8' : '#fbd3da', '#ffffff', 3.4), 1, a)).join('') + Fv(0, 6, 22, 8, '#e8b54d', '#ffffff', 3), k);
    j += feuille(108, 660, 78, 0) + feuille(196, 880, 58, 160) + feuille(956, 640, 82, 180) + feuille(872, 902, 60, 20) + feuille(66, 940, 60, 30) + feuille(1000, 930, 66, 200) + fleur(118, 612, 1) + fleur(944, 842, .86) + fleur(900, 586, .7);
    // ── La tortue, vue du ciel. ──
    j += K.g(CX, 726, tortue(K, q));
    s += K.dans('lune', rond, j) + K.ro(CX, CY, R, 'none', o(4.4));
    // ── La carapace : neuf cases. ──
    const W = 146, X = (i) => CX + (i % 3 - 1) * W, Y = (i) => 726 + ((i / 3 | 0) - 1) * W;
    s += CARRE.map((t, i) => K.r(X(i) - 69, Y(i) - 69, 138, 138, t ? (nb ? '#e4e4e4' : '#f7d488') : '#ffffff', 8, o(4.4)) + (t ? K.t(X(i), Y(i) + 2, t, 58, { w: 900 }) : K.corr(K.t(X(i), Y(i) + 2, dit(V[i]), 56, { w: 900, f: K.ROUGE })))).join('');
    // La diagonale pleine est enfilée sur des perles d'or : c'est par elle qu'on entre dans le carré. (Une barre penchée se lisait comme un trait de fraction.)
    s += [[1, -1], [-1, 1]].map(([a, b]) => [-19, 0, 19].map(d => K.ro(CX + a * W / 2 + d, 726 + b * W / 2 - d, 9.5, nb ? '#ffffff' : '#e8a92f', o(3.4))).join('')).join('');
    // ── Dix carpes, deux rangs, toutes vers la droite. ──
    s += CARPES.map(([n, l], i) => { const x = 160 + (i % 5) * 184, y = 1072 + (i / 5 | 0) * 114; return K.g(x, y, carpe(K, q, i) + K.t(-18, 1, n, 40, { w: 900 }) + K.ro(53, -1, 26, '#ffffff', o(3)) + K.t(53, 1, l, 40, { w: 900 }) + (PRIS.includes(i) ? K.corr(K.p('M-78 38L82 -40', 'none', o(9, '', K.ROUGE))) : K.corr(K.ro(53, -1, 31, 'none', o(7, '', K.ROUGE)))), .92); }).join('');
    // ── Le seuil de pierre ; le titre, la consigne sur le mur. ──
    s += (nb ? K.p('M-40 1268H1090V1620H-40Z', '#fff', o(4)) : K.p('M-40 1268H1090V1620H-40Z', '#123236', RIEN) + K.p('M-40 1268H1090V1280H-40Z', '#d8432f', RIEN) + K.p(suite(16, i => `M${-30 + i * 72} 1322v-20h40v28h-26v-12h12`).join(''), 'none', o(3.4, 'opacity=".5"', '#e8b54d')));
    s += K.t(525, 103, 'Le carré magique', 84, { F: M, w: 800, f: nb ? '#111' : '#123236' });
    s += K.consigne(70, 152, 910, 200, { z: 42, w: 700, lh: 1.14, a: 'center', v: 'top' });
    // ── Le sceau : le numéro ; la difficulté en petits cailloux de go. ──
    s += Fq(66, 1356, 104, 104, '#d8432f', 12, '#ffffff', 4.4) + K.r(75, 1365, 86, 86, 'none', 6, o(2.6, '', nb ? '#111' : '#fbf3e2')) + K.t(118, 1409, K.n, 60, { F: M, w: 800, f: nb ? '#111' : '#fffaf0' });
    s += K.points(204, 1374, { signe: (x, y, p) => { const i = Math.round((x - 204) / 24); return K.ro(204, 1374 + i * 36, 13, p ? (nb ? '#111' : '#e8b54d') : nb ? '#fff' : '#123236', o(3, '', nb ? '#111' : '#e8b54d')); } });
    return s + K.cases(1354, { cote: 110, jeu: 34, x: 640, dessin: (x, y, k) => K.r(x, y, k, k, '#fff', 8, o(4.6, '', nb ? E : '#e8b54d')) }) + K.pied({ z: 20, f: nb ? '#111' : '#fbf3e2', w: 500 }); },
  etapes: ['La diagonale pleine donne la somme : 3,6 + 2,5 + 1,4 = 7,5.', 'En haut à gauche, 7,5 − 1,05 − 3,6 = 2,85. À gauche, 7,5 − 2,85 − 1,4 = 3,25. En bas au milieu, 7,5 − 1,05 − 2,5 = 3,95. En bas à droite, 7,5 − 1,4 − 3,95 = 2,15. À droite, 7,5 − 3,6 − 2,15 = 1,75.', 'On barre ces cinq carpes. Il reste C, A, L, M, E.', 'Les carpes qui restent sont des erreurs de retenue : 7,5 − 4,65 = 2,85, et pas 3,15.'] };
/** La tortue vue de dessus, (0, 0) au milieu de la carapace, qui fait 470 de côté. */
function tortue(K, { F, Fr, Fv, D, S, O }) { const nb = K.nb, o = K.o, P = '#79b98f', P2 = '#a9d6a6';
  let s = O(oval(10, 26, 290, 270), '#2f7560', 'opacity=".25"');
  // Les pattes en rames, la queue, la tête qui monte vers le haut.
  s += [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([g, h]) => { const x = (v) => g * v, y = (v) => h * v; return F(`M${x(196)} ${y(120)}C${x(270)} ${y(120)} ${x(326)} ${y(176)} ${x(318)} ${y(224)}C${x(310)} ${y(254)} ${x(268)} ${y(250)} ${x(226)} ${y(222)}L${x(180)} ${y(180)}Z`, P, '#eeeeee', 4) + D(`M${x(318)} ${y(212)}l${x(14)} ${y(10)}M${x(308)} ${y(234)}l${x(10)} ${y(14)}M${x(288)} ${y(242)}l${x(4)} ${y(16)}`, 5, K.encre) + S(K.ro(x(268), y(176), 9, P2, RIEN) + K.ro(x(290), y(206), 7, P2, RIEN) + K.ro(x(252), y(204), 6, P2, RIEN)); }).join('');
  s += F('M-18 226Q-8 262 26 264Q18 246 20 226Z', P, '#eeeeee', 4);
  s += F('M-40 -224C-40 -262 -58 -274 -56 -304C-52 -346 52 -346 56 -304C58 -274 40 -262 40 -224Z', P, '#eeeeee', 4) + S(K.p('M-20 -334Q0 -342 20 -334Q0 -318 -20 -334Z', P2, RIEN)) + [-1, 1].map(g => K.ro(g * 33, -306, 12, '#fff', o(3.2)) + K.ro(g * 34, -309, 5.4, K.encre, RIEN)).join('') + K.p('M-7 -326h.1M7 -326h.1', 'none', o(5)) + S([-1, 1].map(g => K.ov(g * 30, -284, 9, 5, '#f3a9b8', RIEN)).join(''));
  // La carapace carrée, son rebord d'écailles.
  s += F(doux([[-238, -238], [238, -238], [238, 238], [-238, 238]], 46), '#2f7560', '#ffffff', 4.8) + suite(7, i => { const t = -204 + i * 68; return D(`M${t} -236V-222M${t} 222V236M-236 ${t}H-222M222 ${t}H236`, 4, '#8fcabb', '#999'); }).join('');
  return s + F(doux([[-223, -223], [223, -223], [223, 223], [-223, 223]], 18), '#1f5a4a', '#ffffff', 3.6); }
/** Une carpe koï vers la droite, 172 de long ; le ventre clair porte son nombre. */
function carpe(K, { F, D, S }, i) { const nb = K.nb, C = ['#d8432f', '#ef8a3c', '#123236', '#e8b54d'][i % 4], G = '#dddddd', id = 'ko' + i, corps = 'M-74 0C-70 -34 -20 -43 26 -41C64 -39 86 -20 89 0C86 20 64 39 26 41C-20 43 -70 34 -74 0Z';
  let s = F('M-66 0C-76 -12 -86 -34 -94 -34C-88 -14 -88 12 -94 34C-86 34 -74 14 -66 0Z', C, G) + F('M-8 -36C0 -54 20 -56 34 -52C28 -46 26 -40 26 -36Z', C, G) + F('M-2 36C2 50 14 54 26 52C22 46 22 40 22 36Z', C, G) + F(corps, '#fffaf0', '#ffffff', 4);
  s += K.dans(id, `<path d="${corps}"/>`, K.p([`M-70 -46H-6C-14 -32 -40 -26 -80 -20ZM8 48C16 34 30 30 44 33L60 54Z`, `M-20 -48H64C48 -31 6 -26 -20 -48ZM-80 22C-54 24 -36 32 -26 48H-80Z`, `M-80 -22C-54 -24 -34 -30 -24 -48H-80ZM-30 48C-22 33 10 30 24 48Z`][i % 3], nb ? '#e0e0e0' : C, RIEN)) + K.p(corps, 'none', K.o(4));
  return s + D('M82 17q8 4 8 13M75 25q6 6 3 14', 2.6, K.encre); }

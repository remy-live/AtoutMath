// LE CÔTÉ PERDU — cinq cadres dont on connaît l'aire et un côté ; l'autre a disparu sous un point d'interrogation. On cherche le nombre qui, multiplié par le côté connu, donne l'aire ; sa lettre est plantée sur la règle, à cette graduation.
// Les pièges : prendre l'aire pour un périmètre (24 : 2 − 4 = 8 ; 10 : 2 − 4 = 1) ; croire qu'une longueur est toujours entière (10 = 4 × 2,5) ; dans le carré, chercher la moitié ou le quart de 25.
// Unicité : verifier() lit l'aire et le côté ÉCRITS, vérifie que le cadre est tracé à ces mesures, divise, et exige une seule épingle à cette graduation. Les erreurs possibles ne donnent aucun autre mot.
import { RIEN, cote, crayon, distincts, enseigne, exige, nb as ecrire, seul, suite } from '../outils-6-12.mjs';
// Coin haut gauche de la toile, largeur et hauteur en cm ; cache : le côté perdu, en largeur (x) ou en hauteur (y).
const U = 30, CADRES = [{ x: 96, y: 440, L: 6, l: 4, A: 24, cache: 'x' }, { x: 442, y: 440, L: 3, l: 10, A: 30, cache: 'y' }, { x: 744, y: 440, L: 5, l: 5, A: 25, cache: 'x', carre: true }, { x: 96, y: 776, L: 4, l: 2.5, A: 10, cache: 'y' }, { x: 612, y: 802, L: 8, l: 6, A: 48, cache: 'x' }];
const REGLE = [[1, 'A'], [2, 'V'], [2.5, 'I'], [3, 'U'], [4, 'S'], [5, 'O'], [6, 'P'], [7, 'T'], [7.5, 'C'], [8, 'E'], [9, 'N'], [10, 'R'], [10.5, 'G'], [11, 'D'], [12, 'M']];
const perdu = (c) => { exige(c.L * c.l === c.A, 'cadre mal tracé'); if (c.carre) return seul(suite(60, i => i / 2 + .5), v => v * v === c.A, 'côté du carré'); return c.A / (c.cache === 'x' ? c.l : c.L); };
export default { nom: 'Le côté perdu', reponse: 'PROIE', dur: 2, maths: ['de l’aire d’un rectangle au côté manquant'], mecanisme: 'lire la longueur sur la règle à lettres', monde: 'l’atelier d’une araignée doreuse, ses cadres pendus et sa règle à lettres', source: '6e, chapitre 12',
  police: 'josefin-sans', polices: ['cinzel-decorative'], C: { encre: '#24133a', mur: '#5a3576', or: '#f2bd4b', or2: '#c98a26', creme: '#fff8ea', corail: '#f0776a', bois: '#8a4a3c', corr: '#c4003c' }, NB: { mur: '#ffffff', or: '#ffffff', or2: '#dddddd', creme: '#ffffff', corail: '#ffffff', bois: '#ffffff' },
  consigne: 'Calcule chaque côté marqué « ? ». Cherche cette longueur sur la règle, et écris sa lettre.',
  pouce: 'Cadre 1 : 4 cm multiplié par combien donne 24 cm² ?',
  verifier: () => { distincts(REGLE.map(r => r[0]), 'graduations'); return CADRES.map(c => seul(REGLE, r => r[0] === perdu(c), 'épingle')[1]).join(''); },
  marque: (K, i) => numero(K, 0, 0, i + 1),
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, n1 = K.n1, P = crayon(K, 4), T = 'cinzel-decorative';
    // ── Le mur prune, sa tapisserie, une grande toile dans le coin. ──
    let s = K.fond(c('mur')) + P.S(K.fond(K.motif('damas', 96, 128, '<path d="M48 10C70 30 70 50 48 64C26 50 26 30 48 10ZM0 74C22 94 22 114 0 128C-22 114 -22 94 0 74ZM96 74C118 94 118 114 96 128C74 114 74 94 96 74Z" fill="#66408a"/><path d="M48 22C58 34 58 46 48 54C38 46 38 34 48 22Z" fill="#5a3576"/>'))) + K.grain(.05, '#24133a');
    s += toile(K, 1070, -20, 470, 7, 90, 180, nb ? '#bbb' : '#a887c9', 3);
    // ── Le titre et la consigne. ──
    s += enseigne(K, 66, 108, 'Le côté', 98, { F: T, w: 900, a: 'start', f: c('or'), bord: '#24133a', be: 13, ombre: '#24133a', nb: '#111' }) + enseigne(K, 66, 200, 'perdu', 98, { F: T, w: 900, a: 'start', f: c('or'), bord: '#24133a', be: 13, ombre: '#24133a', nb: '#111' });
    s += K.consigne(66, 250, 650, 146, { z: 42, w: 600, lh: 1.1, v: 'center', ls: -.6, f: nb ? '#111' : '#fff8ea' });
    // ── La doreuse, pendue à son fil. ──
    s += K.g(868, 196, araignee(K, P));
    // ── Les cadres : la dorure, la toile vierge, l'aire ; le côté connu, le côté perdu. ──
    s += CADRES.map((q, i) => { const { x, y } = q, w = q.L * U, h = q.l * U, B = 20, v = perdu(q); let g = P.S(K.r(x - B + 7, y - B + 9, w + 2 * B, h + 2 * B, '#24133a', 6, `${RIEN} opacity=".45"`));
      g += K.p(`M${x + w / 2 - 34} ${y - B}L${x + w / 2} ${y - B - 24}L${x + w / 2 + 34} ${y - B}`, 'none', K.o(3.4, '', nb ? '#111' : '#f2bd4b')) + K.ro(x + w / 2, y - B - 25, 5, nb ? '#111' : '#fff8ea', RIEN);
      g += K.r(x - B, y - B, w + 2 * B, h + 2 * B, c('or'), 5, K.o(4.6)) + K.r(x - B + 8, y - B + 8, w + 2 * B - 16, h + 2 * B - 16, 'none', 3, K.o(2.6, '', nb ? '#999' : '#b87a1c')) + [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => { const X = x + w / 2 + a * (w / 2 + B - 2), Y = y + h / 2 + b * (h / 2 + B - 2); return K.p(`M${X - a * 26} ${Y}Q${X - a * 8} ${Y - b * 8} ${X} ${Y - b * 26}L${X + a * 7} ${Y + b * 7}Z`, nb ? '#fff' : '#ffd97f', K.o(3.4)); }).join('');
      g += K.r(x, y, w, h, '#ffffff', 0, K.o(4.2)) + (w < 100 ? K.t(x + w / 2, y + h / 2 - 22, q.A, 48, { w: 700 }) + K.t(x + w / 2, y + h / 2 + 26, 'cm²', 40, { w: 700 }) : K.t(x + w / 2, y + h / 2 + (q.carre ? -14 : 4), `${q.A} cm²`, h < 100 ? 36.5 : q.carre ? 38 : 44, { w: 700, ls: h < 100 ? -1.4 : q.carre ? -.8 : 0 })) + (q.carre ? K.t(x + w / 2, y + h / 2 + 32, 'carré', 38, { w: 600 }) + codeCarre(K, x, y, w) : '');
      // Le côté connu : une longueur claire ; le côté perdu : une toile et un point d'interrogation.
      const clair = { z: 40, w: 700, f: nb ? '#111' : '#fff8ea', rappel: false, h: 10 };
      if (!q.carre) g += q.cache === 'x' ? cote(K, [x + w, y], [x + w, y + h], `${q.l} cm`, { ...clair, d: -38, dt: [50, 3] }) : cote(K, [x, y + h], [x + w, y + h], `${q.L} cm`, { ...clair, d: 48, vide: 0, dt: [0, 28] });
      // Le cadre 4 est trop petit pour que la flèche passe derrière la toile : la toile se met à côté.
      const petit = q.cache === 'y' && h < 100, [tx, ty] = q.cache === 'x' ? [x + w / 2, y + h + B + 34] : [x + w + B + (petit ? 64 : 38), y + h / 2];
      g += q.cache === 'x' ? cote(K, [x, y + h], [x + w, y + h], '', { ...clair, d: B + 34, vide: 0 }) : cote(K, [x + w, y], [x + w, y + h], '', { ...clair, d: -B - (petit ? 15 : 38), vide: 0 });
      g += K.ro(tx, ty, 37, nb ? '#fff' : c('mur'), RIEN) + toile(K, tx, ty, 40, 3, 0, 360, nb ? '#999' : '#d9c3ee', 2.6, 10) + K.t(tx, ty + 4, '?', 58, { w: 700, f: nb ? '#111' : '#ffd97f', halo: nb ? '#fff' : '#24133a', he: 12 }) + K.corr(K.t(tx + (q.cache === 'x' ? 0 : i === 3 ? 6 : 12), ty + 60, `${ecrire(v)} cm`, 40, { w: 700, f: nb ? '#111' : '#ffe14d', halo: nb ? '#fff' : '#24133a', he: 10 }));
      return g + numero(K, x - B + 2, y - B + 2, i + 1); }).join('');
    // ── L'établi et la règle dorée : une épingle par graduation à lire. ──
    s += P.F('M-40 1186H1090V1640H-40Z', '#8a4a3c', '#ffffff', 4.6) + P.S(K.p('M-40 1300Q260 1292 540 1302T1090 1296M-40 1490Q300 1482 620 1492T1090 1486', 'none', K.o(4, 'opacity=".45"', '#5a2a22')));
    const X = (v) => 84 + v * 72.6, YR = 1186;
    s += REGLE.map(([v, l]) => { const demi = v % 1, y = YR - (demi ? 96 : 40), bon = CADRES.some(q => perdu(q) === v); return K.p(`M${n1(X(v))} ${YR + 4}V${y}`, 'none', K.o(4.4, '', nb ? '#111' : '#24133a')) + K.ro(X(v), y, 27, '#ffffff', K.o(4)) + K.t(X(v), y + 5, l, 42, { w: 700 }) + K.corr(bon ? K.ro(X(v), y, 31, 'none', K.o(8, '', K.ROUGE)) : ''); }).join('');
    s += P.S(K.r(56, YR + 6, 936, 92, '#3b1812', 8, `${RIEN} opacity=".5"`)) + K.r(50, YR - 2, 940, 92, c('or'), 8, K.o(4.6)) + K.p(suite(13, i => `M${n1(X(i))} ${YR}v28`).join(''), 'none', K.o(4.6)) + K.p(suite(12, i => `M${n1(X(i + .5))} ${YR}v18`).join(''), 'none', K.o(3.4)) + suite(13, i => K.t(X(i), YR + 58, i, 40, { w: 700 })).join('');
    s += K.g(440, 990, P.S(K.r(-108, -48, 230, 108, '#24133a', 6, `${RIEN} opacity=".4"`)) + K.r(-114, -54, 230, 108, nb ? '#fff' : c('creme'), 6, K.o(3.8)) + K.ro(1, -42, 7, nb ? '#fff' : c('corail'), K.o(3)) + K.t(1, -10, 'dessins', 38, { w: 600 }) + K.t(1, 27, 'réduits', 38, { w: 600 }), 1, -3);
    // ── Les cases : cinq petits cadres. ──
    s += K.points(842, 1376, { pas: 48, signe: (x, y, p) => K.r(x - 18, y - 18, 36, 36, p ? nb ? '#111' : c('or') : nb ? '#fff' : '#5a2a22', 3, K.o(3.6)) + K.r(x - 9, y - 9, 18, 18, '#ffffff', 1, K.o(2.6)) }) + K.t(890, 1450, K.n, 60, { w: 700, f: nb ? '#111' : '#ffd97f' });
    return s + K.cases(1366, { x: 408, cote: 102, jeu: 40, z: 80, marque: 41, dessin: (x, y, k) => K.r(x - 11, y - 11, k + 22, k + 22, c('or'), 5, K.o(4.4)) + K.r(x, y, k, k, '#ffffff', 2, K.o(4)) }) + K.pied({ z: 21, w: 600, f: nb ? '#111' : '#fff8ea' }); },
  etapes: ['Longueur × largeur = aire. Le côté perdu, c’est donc l’aire divisée par le côté connu.', '1 : 24 : 4 = 6 cm, P. 2 : 30 : 3 = 10 cm, R. 3 : un carré a tous ses côtés égaux, et 5 × 5 = 25, donc 5 cm, O. 4 : 10 : 4 = 2,5 cm, I. 5 : 48 : 6 = 8 cm, E.', 'Le cadre 4 donne une longueur à virgule, et c’est normal.', 'Reste à peindre le portrait. Le modèle ne bouge pas : c’est sa PROIE.'] };
function numero(K, x, y, n) { return K.ro(x, y, 25, K.nb ? '#111' : K.encre, K.o(3.6, '', '#ffffff')) + K.t(x, y + 4, n, 38, { w: 700, f: '#ffffff' }); }
/** Le code du carré : un petit trait au milieu de chaque côté. */
function codeCarre(K, x, y, c) { const q = c / 2, h = 11; return K.p(`M${x + q} ${y - h}v${2 * h}M${x + q} ${y + c - h}v${2 * h}M${x - h} ${y + q}h${2 * h}M${x + c - h} ${y + q}h${2 * h}`, 'none', K.o(5)); }
/** Une toile d'araignée : des rayons de l'angle a à l'angle b, et des fils tendus entre eux. */
function toile(K, x, y, R, n, a, b, f, e, m = 7) { const A = suite(b - a === 360 ? m : m, i => (a + i * (b - a) / (b - a === 360 ? m : m - 1)) * Math.PI / 180), p = (t, r) => [x + r * Math.cos(t), y + r * Math.sin(t)].map(K.n1).join(' '); return K.p(A.map(t => `M${p(t, 0)}L${p(t, R)}`).join('') + suite(n, k => { const r = R * (k + 1) / (n + .3), L = b - a === 360 ? [...A, A[0]] : A; return L.slice(1).map((t, i) => { const d = b - a === 360 && i === L.length - 2 ? t + 2 * Math.PI : t; return `M${p(L[i], r)}Q${p((L[i] + d) / 2, r * .86)} ${p(t, r)}`; }).join(''); }).join(''), 'none', K.o(e, '', f)); }
/** La doreuse : un béret, quatre yeux, un pinceau et un pot d'or ; pendue par son fil. (0, 0) : le milieu du corps. */
function araignee(K, P) { const nb = K.nb, E = K.encre, C = '#f0776a', o = 4.2; let s = K.p('M0 -240V-70', 'none', K.o(4, '', nb ? '#111' : '#fff8ea'));
  const patte = (d) => P.T(d, 9, '#d4574e', '#ffffff', 3.4);
  s += [-1, 1].map(g => K.g(0, 0, patte('M44 -18C84 -56 104 -40 104 4') + patte('M54 6C94 -14 124 6 120 50') + patte('M50 30C84 26 104 56 92 96') + (g > 0 ? patte('M36 52C54 64 62 88 54 116') : ''), 1, 0, g)).join('') + patte('M-36 52C-62 66 -74 84 -78 98');
  s += P.Fr(0, 6, 72, C, '#ffffff', o) + P.S([[-46, -26, 9], [-54, 8, 6], [48, -30, 7], [57, 6, 9], [40, 50, 7], [-38, 52, 8]].map(([x, y, r]) => K.ro(x, y, r, '#ffb0a2', RIEN)).join(''));
  s += [-23, 23].map(x => P.oeil(x, -4, 18, -.4, .7)).join('') + [-12, 12].map(x => P.oeil(x, -34, 8.5, -.3, .6)).join('') + K.p('M-26 30Q0 52 26 30', 'none', K.o(4.2)) + K.p('M-10 40v9M10 40v9', 'none', K.o(3.4, '', '#ffffff')) + P.S(K.ov(-46, 22, 9, 6, '#ff9d92', RIEN) + K.ov(46, 22, 9, 6, '#ff9d92', RIEN));
  s += P.F('M-54 -52C-70 -92 10 -112 50 -78C64 -64 60 -50 48 -46C20 -62 -24 -64 -54 -52Z', '#3f7d8f', '#dddddd', o) + K.p('M-4 -94l4 -14', 'none', K.o(6));
  // Le pinceau chargé d'or, le pot.
  s += K.p('M-120 128L-66 84', 'none', K.o(12)) + K.p('M-112 121L-66 84', 'none', K.o(5, '', nb ? '#fff' : '#d9a066')) + P.F('M-116 116L-104 132C-118 148 -134 152 -146 150C-144 136 -136 122 -116 116Z', '#f2bd4b', '#ffffff', 3.6);
  s += P.F('M28 116H84L78 164H34Z', '#fff8ea', '#ffffff', o) + P.Fv(56, 116, 28, 8, '#f2bd4b', '#dddddd', 3.6);
  return s; }

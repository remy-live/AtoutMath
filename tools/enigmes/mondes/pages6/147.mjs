// LA PIZZA DES JUMEAUX — une pizza coupée en six parts, d'angles 50°, 60° ou 70°. On trace au rapporteur la bissectrice de chaque part ; elle passe sur une boule de fromage, on écrit sa lettre.
// Les pièges : viser la lettre du milieu en les comptant (elles ne sont pas réparties également), partager à vue d'œil, lire l'autre graduation avant de prendre la moitié (55° pour une part de 70°).
// Unicité : verifier() mesure chaque part sur ses bords DESSINÉS, trace le partage et cherche les lettres : une seule à moins de 6 unités du trait, toutes les autres à plus de 52 (5 mm sur la carte).
import { M, RIEN, crayon, mesure, secteur, signes, vers, ecart, ecartA, dist } from '../outils-6-15.mjs';
const O = [525, 826], R = 426;
// Chaque part : le bord de départ et le bord d'arrivée (comme au tableau), puis ses lettres [lettre, angle compté depuis le premier bord, distance au centre].
const PARTS = [[60, 120, [['L', 9, 350], ['P', 30, 338], ['E', 41, 352], ['S', 50, 306]]], [10, 60, [['A', 25, 330], ['I', 8, 300], ['G', 15.5, 362], ['U', 35.5, 356]]], [-60, 10, [['T', 35, 350], ['M', 9, 344], ['E', 19, 356], ['R', 55, 352]]],
  [-110, -60, [['R', 25, 354], ['C', 41.5, 306], ['O', 34.8, 366], ['L', 14.6, 346]]], [-170, -110, [['O', 30, 334], ['A', 51, 350], ['E', 41, 356], ['N', 13, 318]]], [120, 190, [['N', 35, 350], ['U', 12, 352], ['S', 24, 340], ['I', 58, 334]]]];
const ou = ([a], [, t, d]) => vers(O, a + t, d), bis = ([a, b]) => { const m = mesure(vers(O, a, R), O, vers(O, b, R)); if (Math.abs(m - ecartA(a, b)) > .01) throw new Error('part mal tracée'); return a + m / 2; };
const lettre = (p) => { const d = bis(p), D = p[2].map(l => { const q = ou(p, l), h = ecart(q, O, vers(O, d, R)); return [l[0], h]; }).sort((x, y) => x[1] - y[1]); if (D[0][1] > 6 || D[1][1] < 52) throw new Error(`part ${p[0]} : ${D.map(x => x[0] + ' ' + Math.round(x[1]))}`); return D[0][0]; };
export default { nom: 'La pizza des jumeaux', reponse: 'PATRON', dur: 2, maths: ['tracer la bissectrice d’un angle au rapporteur'], mecanisme: 'couper chaque part en deux', monde: 'une pizzeria à nappe rouge et blanche, deux tigres jumeaux affamés', source: '6e, chapitre 15',
  police: 'jost', polices: ['spicy-rice'], C: { encre: '#3b1712', mur: '#fff3d9', rouge: '#d93a2b', vert: '#2f7d4f', croute: '#dc9b4a', fromage: '#ffe7a6', tigre: '#f5983a', corr: '#1457a8' }, NB: { mur: '#ffffff', rouge: '#ffffff', vert: '#ffffff', croute: '#ffffff', fromage: '#ffffff', tigre: '#ffffff' },
  consigne: 'Partage chaque part en deux angles égaux : trace sa bissectrice, au rapporteur. Écris la lettre qu’elle traverse.', pouce: 'Mesure la part, prends la moitié, et repars du même bord.',
  verifier: () => { for (const p of PARTS) for (const l of p[2]) { const q = ou(p, l); for (const b of [p[0], p[1]]) if (ecart(q, O, vers(O, b, R)) < 34) throw new Error('la lettre ' + l[0] + ' touche un bord'); for (const m of p[2]) if (m !== l && dist(q, ou(p, m)) < 56) throw new Error(l[0] + m[0] + ' se touchent'); } return PARTS.map(lettre).join(''); },
  feuille(K) { const E = K.encre, nb = K.nb, c = K.c, { A, F, Fr, Fv, Fq, T, D, O: X, C } = crayon(K, 4), n1 = K.n1, G = 'spicy-rice';
    // Le mur crème, la table et sa nappe à carreaux.
    let s = K.fond(c('mur')) + C(K.suite(9, i => K.p(`M${i * 130 - 10} -40V400`, 'none', K.o(3, 'opacity=".35"', '#e7c58d'))).join(''));
    s += K.g(876, 398, tigre(1)) + K.g(706, 398, tigre(-1));
    const nappe = nb ? '#ffffff' : K.vichy('nappe', '#d93a2b', 72, .42);
    s += K.p('M-40 392H1090V1640H-40Z', '#ffffff', RIEN) + K.p('M-40 392H1090V1640H-40Z', nappe, RIEN) + K.p('M-40 392H1090', 'none', K.o(5)) + (nb ? K.suite(14, i => K.p(`M${i * 80 + 5} 392V1310`, 'none', K.o(2, '', '#d6d6d6'))).join('') + K.suite(12, i => K.p(`M-40 ${472 + i * 76}H1090`, 'none', K.o(2, '', '#d6d6d6'))).join('') : '');
    s += pattes(706) + pattes(876);
    // ── La pizza : la croûte, le fromage, les six parts. ──
    s += C(K.ro(O[0] + 6, O[1] + 14, R + 24, '#3b1712', 'stroke="none" opacity=".28"')) + Fr(...O, R + 22, c('croute'), '#ffffff', 5);
    s += C(K.suite(46, i => { const p = vers(O, i * 7.83, R + 9 + (i % 3) * 3); return K.ov(p[0], p[1], 8 + i % 4 * 3, 4, i % 2 ? '#c47e33' : '#f0bd76', 'stroke="none" opacity=".75"'); }).join('')) + Fr(...O, R - 8, '#e9573c', '#ffffff', 3) + Fr(...O, R - 24, c('fromage'), '#ffffff', nb ? 2 : 0.01);
    s += C(K.suite(26, i => { const p = vers(O, i * 53, 60 + (i * 97) % 320); return K.ov(p[0], p[1], 22 + i % 3 * 8, 14 + i % 2 * 6, '#fff3c9', 'stroke="none" opacity=".8"'); }).join(''));
    // La garniture, là où ne passe aucun trait : des feuilles de basilic et des rondelles d'olive.
    const basilic = (a, r, t) => { const p = vers(O, a, r); return K.g(p[0], p[1], F('M0 -22C18 -16 18 8 0 22C-18 8 -18 -16 0 -22Z', c('vert'), '#ffffff', 3) + K.p('M0 -14V14', 'none', K.o(2.4, '', nb ? '#999' : '#8cc79c')), 1, t); }, olive = (a, r) => { const p = vers(O, a, r); return Fr(p[0], p[1], 13, '#4d3a52', '#dddddd', 3) + K.ro(p[0], p[1], 5, nb ? '#fff' : c('fromage'), K.o(2.4)); };
    s += PARTS.map(([a, b], i) => { const w = b - a; return basilic(a + w * .26, 246, 40 + i * 50) + olive(b - w * .24, 218) + basilic(b - w * .2, 262 - (i % 2) * 6, i * 70); }).join('');
    // Les coups de roulette, exacts, et le centre.
    s += PARTS.map(([a]) => K.p(`M${M(O)}L${M(vers(O, a, R + 22))}`, 'none', K.o(8))).join('') + K.ro(...O, 9, E, RIEN);
    s += K.corr(PARTS.map(p => K.p(`M${M(O)}L${M(vers(O, bis(p), R + 14))}`, 'none', K.o(7, '', K.ROUGE))).join(''));
    s += PARTS.map((p, i) => { const [a, b] = p, z = vers(O, a + (b - a) * .74, 150); return Fr(z[0], z[1], 25, c('rouge'), '#ffffff', 3.6) + K.t(z[0], z[1] + 2, i + 1, 38, { w: 800, f: nb ? '#111' : '#ffffff' }) + p[2].map(l => { const [x, y] = ou(p, l); return Fr(x, y, 27, '#ffffff', '#ffffff', 3.6) + K.t(x, y + 2, l[0], 40, { w: 800 }) + (lettre(p) === l[0] ? K.corr(K.ro(x, y, 31, 'none', K.o(6, '', K.ROUGE))) : ''); }).join(''); }).join('');
    // ── Le titre, le numéro, la difficulté en trois parts. ──
    s += K.t(66, 108, 'La pizza des jumeaux', 82, { F: G, a: 'start', f: nb ? '#fff' : c('rouge'), halo: nb ? '#111' : '#ffffff', he: nb ? 8 : 12 });
    s += Fr(930, 104, 52, c('croute')) + Fr(930, 104, 41, c('fromage'), '#ffffff', 3) + K.t(930, 107, K.n, 42, { w: 800 }) + signes(K, 832, 70, 38, p => K.g(0, 0, F('M-20 -10Q0 -18 20 -10L0 22Z', p ? c('fromage') : '#ffffff', p ? '#111111' : '#ffffff', 3) + (p ? T('M-20 -11Q0 -19 20 -11', 4, c('croute'), '#ffffff', 2.4) + K.ro(0, -1, 3.6, nb ? '#fff' : c('rouge'), RIEN) : ''), .92), true);
    s += K.consigne(66, 141, 540, 256, { z: 42, w: 600, lh: 1.1, v: 'center' });
    // Le bas : un ruban crème, les cases en boîtes à pizza.
    s += A('M-40 1312H1090V1640H-40Z', c('mur')) + K.p('M-40 1312H1090', 'none', K.o(5)) + C(K.p('M-40 1324H1090', 'none', K.o(8, '', '#d93a2b')));
    return s + K.cases(1366, { cote: 104, jeu: 42, z: 76, dessin: (x, y, k, i) => K.r(x - 7, y - 7, k + 14, k + 14, nb ? '#fff' : c('croute'), 10, K.o(4)) + K.r(x, y, k, k, '#fff', 6, K.o(4)) + Fr(x, y, 26, c('rouge'), '#ffffff', 4) + K.t(x, y + 2, i + 1, 38, { w: 800, f: nb ? '#111' : '#ffffff' }) }) + K.pied({ z: 20, w: 600 });
    /** Un tigre, vu de face derrière la table ; (0, 0) au milieu de son menton, au bord de la table. */
    function tigre(g) { const f = c('tigre'), r = nb ? '#777' : '#3b1712', b = '#fff7e8'; let k = '';
      k += [-1, 1].map(q => Fr(q * 58, -178, 25, f) + Fr(q * 58, -176, 12, '#f7b9a8', '#dddddd', 3)).join('');
      k += F('M0 -196C58 -196 84 -156 82 -106C80 -52 46 -16 0 -16C-46 -16 -80 -52 -82 -106C-84 -156 -58 -196 0 -196Z', f);
      k += F('M-74 6C-70 -22 -40 -30 0 -30C40 -30 70 -22 74 6Z', '#ffffff') + K.p('M-60 6V-18M-36 6V-26M-12 6V-29M12 6V-29M36 6V-26M60 6V-18', 'none', K.o(nb ? 2 : 6, nb ? '' : 'opacity=".6"', nb ? '#bbb' : '#d93a2b'));
      k += K.p('M0 -194L-9 -160H9ZM-26 -190L-24 -164L-12 -176ZM26 -190L24 -164L12 -176ZM-82 -118L-54 -112L-81 -100ZM82 -118L54 -112L81 -100ZM-78 -84L-54 -84L-72 -68ZM78 -84L54 -84L72 -68Z', r, RIEN);
      k += [-1, 1].map(q => K.ov(q * 30, -124, 18, 20, '#ffffff', K.o(3.6)) + K.ro(q * 30 + 0, -118, 10, E, RIEN) + K.ro(q * 30 + 4, -122, 3.4, '#fff', RIEN) + D(`M${q * 16} -150Q${q * 32} -160 ${q * 48} -148`, 5)).join('');
      k += F('M0 -96C20 -104 48 -92 46 -68C44 -44 20 -38 0 -46C-20 -38 -44 -44 -46 -68C-48 -92 -20 -104 0 -96Z', b) + F('M-13 -98H13Q15 -88 0 -80Q-15 -88 -13 -98Z', '#e2708a', '#999999', 3);
      k += D('M0 -80V-70M0 -70Q-12 -54 -26 -64M0 -70Q12 -54 26 -64', 4) + F('M-12 -58Q0 -52 12 -58Q14 -34 0 -34Q-14 -34 -12 -58Z', '#e8506a', '#dddddd', 3) + D('M-34 -72h.1M-30 -62h.1M34 -72h.1M30 -62h.1', 5);
      return K.g(0, 0, k, 1, 0, g); }
    function pattes(x) { return [-1, 1].map(q => Fv(x + q * 56, 396, 25, 17, c('tigre')) + D(`M${x + q * 56 - 8} 398v11M${x + q * 56 + 8} 398v11`, 3.4)).join(''); } },
  etapes: ['La bissectrice partage un angle en deux angles égaux. Je mesure chaque part, je prends la moitié, et je trace depuis le centre de la pizza.', 'Parts 1 et 5 : 60°, donc 30° ; lettres P et O. Parts 2 et 4 : 50°, donc 25° ; A et R. Parts 3 et 6 : 70°, donc 35° ; T et N.', 'Une moitié de chaque part pour chaque jumeau : même le PATRON applaudit.'] };

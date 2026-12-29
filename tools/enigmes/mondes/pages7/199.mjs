// LE PODIUM AUTOMATIQUE — un nombre tapé, trois calculs a, b, c, puis deux « si » : m garde le plus grand. On déroule le programme pour quatre nombres, puis on le remonte : quels nombres lui font dire 24 ?
// Les pièges : 10 − (−4) = 14 ; l'égalité a = b = 12, où le premier « si » ne fait rien ; croire que le dernier « si » gagne toujours (m = c) ; ne chercher 24 que dans b. Réponses fausses 4, 6, 16, −12, −16, −24 et −34 : elles ont leur lettre. Les cases sont mélangées : les deux premières lettres viennent des lignes 5 et 6, les plus riches ; sans elles on hésite entre CARNET et CORNET (−16 porte exprès le O : il faut calculer la ligne 6, et avec −16 la colonne c donne 26, pas 24).
// Unicité : verifier() exécute le programme dessiné ; il essaie tous les nombres de −100 à 100, demis compris : deux seulement font dire 24, un positif, un négatif. Toutes les combinaisons d'erreurs ont été passées au dictionnaire : CORNET, voulu, est le seul autre mot à une ou deux erreurs (CONNUT en demande trois).
import { RIEN, boite, boules, crayon, dessine, dit, etoile, exige, joue, lettre, lis, n1, pastille, seul, signe, signes, suite, titre } from '../outils-7-20.mjs';
const PROG = lis(`demander « Un nombre ? »
mettre a à (réponse + 8)
mettre b à (réponse * 3)
mettre c à (10 - réponse)
mettre m à a
si b > m alors
  mettre m à b
si c > m alors
  mettre m à c
dire m`), TAPES = [-4, 2, 6, 4], VISE = 24;
const REGLE = [[-34, 'V'], [-24, 'F'], [-16, 'O'], [-14, 'A'], [-12, 'G'], [4, 'H'], [6, 'U'], [8, 'C'], [10, 'T'], [12, 'E'], [14, 'N'], [16, 'L'], [18, 'R']], ORDRE = [5, 6, 3, 1, 4, 2];
const court = (n) => { const { V, dits } = joue(PROG, { rep: [n] }); exige(dits[0] === Math.max(V.a, V.b, V.c), 'm est le plus grand'); return { ...V, m: dits[0] }; }, vers = suite(401, i => -100 + i / 2).filter(n => court(n).m === VISE), INVERSES = [seul(vers, n => n > 0, 'positif'), seul(vers, n => n < 0, 'négatif')];
export default { nom: 'Le podium automatique', reponse: 'CARNET', dur: 3, maths: ['exécuter un programme à deux « si »', 'retrouver l’entrée d’après la sortie'], mecanisme: 'dérouler, puis remonter', monde: 'une affiche rouge et crème, trois robots sportifs sur les pistons d’un podium automatique', source: '4e, chapitre 20',
  police: 'dm-sans', polices: ['righteous', 'overpass'], C: { encre: '#1c1b2e', creme: '#fdf1d8', rayon: '#f9dfae', rouge: '#d93a2b', rouge2: '#a8261c', bleu: '#2f6f95', bleu2: '#84bcd4', or: '#f5b936', acier: '#cfd6dc', acier2: '#98a4ae', corr: '#c40f63' },
  NB: { creme: '#ffffff', rayon: '#ffffff', rouge: '#ffffff', rouge2: '#8a8a8a', bleu: '#d4d4d4', bleu2: '#ffffff', or: '#ffffff', acier: '#ffffff', acier2: '#d0d0d0' },
  consigne: 'Lignes 1 à 4 : exécute le programme, puis finis la phrase du podium. Lignes 5 et 6 : quels nombres, un positif et un négatif, font dire 24 ? Lis la lettre de chaque case épaisse sur la règle et écris-la au bon numéro : ils sont mélangés.',
  pouce: 'Pour 24, demande-toi qui a pu gagner : a, b ou c ? Puis vérifie avec les deux autres.',
  verifier: () => { exige(vers.length === 2, 'deux nombres font dire ' + VISE); exige(new Set(TAPES.map(n => { const v = court(n); return v.a === v.b && v.a === v.m ? 'égalité' : ['a', 'b', 'c'].find(k => v[k] === v.m); })).size === 4, 'chacun gagne une fois, et une égalité'); exige([...ORDRE].sort().join('') === '123456', 'une case par ligne'); const V = [...TAPES.map(n => court(n).m), ...INVERSES]; return ORDRE.map(i => lettre(REGLE, V[i - 1])).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, T = 'righteous', O = 'overpass', OR = c('or'), { F, Fr, Fv, Fq, C, D, T: Tb, oeil } = crayon(K, 4);
    let s = K.fond(c('creme'));
    // ── L'affiche : des rayons, un bandeau. ──
    s += C(suite(18, i => { const a = i * Math.PI / 9, b = a + Math.PI / 18, X = 808, Y = 560; return K.p(`M${X} ${Y}L${n1(X + 1500 * Math.cos(a))} ${n1(Y + 1500 * Math.sin(a))}L${n1(X + 1500 * Math.cos(b))} ${n1(Y + 1500 * Math.sin(b))}Z`, c('rayon'), RIEN); }).join(''));
    s += C(K.r(-30, -30, 1110, 168, c('rouge'), 0, RIEN) + K.r(-30, 146, 1110, 8, c('rouge'), 0, RIEN)) + (nb ? D('M-30 140H1080', 4) : '') + K.t(66, 88, 'Le podium automatique', 61, { F: T, a: 'start', f: nb ? '#111' : c('creme') });
    s += Fr(926, 86, 46, c('creme')) + K.t(926, 88, K.n, 40, { F: T }) + signes(K, 776, 88, 38, (p) => K.p(etoile(0, 0, 16), p ? (nb ? '#666' : c('or')) : 'none', K.o(2.6, '', nb ? '#111' : c('encre'))));
    s += K.consigne(66, 157, 918, 150, { z: 32, w: 600, lh: 1.12, v: 'center' });
    // ── Le programme. ──
    s += C(K.r(62, 322, 556, 556, '#7a2a10', 12, `${RIEN} opacity=".22"`)) + Fq(54, 312, 556, 558, '#ffffff', 12) + dessine(K, PROG, 64, 322, 30, { e: 3 }).svg;
    s += K.g(482, 700, K.r(-98, -23, 196, 46, nb ? '#fff' : '#ffe58a', 5, K.o(3)) + signe(K, '*', -80, 0, 34) + K.t(0, 2, 'veut dire', 30, { F: O, w: 700 }) + K.t(80, 2, '×', 40, { F: O, w: 700 }), 1, -2);
    // ── La machine. ──
    s += podium();
    // ── La table de suivi. ──
    const y1 = 886, h0 = 46, h = 49, CX = [54, 124, 308, 396, 484, 572, 700], L = [...TAPES.map(n => ({ n, d: 1 })), ...INVERSES.map(n => ({ n, d: 0 }))], mx = (j) => (CX[j] + CX[j + 1]) / 2;
    s += K.r(54, y1, 646, h0 + 6 * h, '#ffffff', 10, K.o(4)) + K.p(`M54 ${y1 + h0}V${y1 + 10}q0 -10 10 -10H690q10 0 10 10V${y1 + h0}Z`, nb ? '#e4e4e4' : c('bleu2'), K.o(3)) + suite(5, i => D(`M54 ${y1 + h0 + (i + 1) * h}H700`, 2.2)).join('') + CX.slice(1, -1).map(x => D(`M${x} ${y1}V${y1 + h0 + 6 * h}`, 2.2)).join('') + K.r(54, y1, 646, h0 + 6 * h, 'none', 10, K.o(4));
    s += ['nombre tapé', 'a', 'b', 'c', 'il dit'].map((t, j) => K.t(mx(j + 1), y1 + h0 / 2 + 1, t, j ? 32 : 28, { F: O, w: 700 })).join('');
    L.forEach(({ n, d }, i) => { const y = y1 + h0 + (i + .5) * h, v = court(n), gros = (j) => K.r(CX[j] + 3, y - h / 2 + 3, CX[j + 1] - CX[j] - 6, h - 6, '#ffffff', 4, K.o(6)), r = (j, t) => K.corr(K.t(mx(j) + (j === 1 && !d ? 58 : 0), y + 1, t, 32, { F: O, w: 700, f: K.ROUGE }));
      s += pastille(K, 89, y, i + 1, 19, { f: E, t: '#ffffff', z: 28 }) + (d ? K.t(mx(1), y + 1, dit(n), 34, { F: O, w: 700 }) + gros(5) + r(5, dit(v.m)) : gros(1) + K.t(CX[1] + 12, y, n > 0 ? 'positif' : 'négatif', 28, { a: 'start', w: 500, f: nb ? '#555' : '#55536b' }) + r(1, dit(n)) + K.t(mx(5), y + 1, VISE, 34, { F: O, w: 700 })) + r(2, dit(v.a)) + r(3, dit(v.b)) + r(4, dit(v.c)); });
    // ── Le brouillon. ──
    s += Fq(716, y1, 278, h0 + 6 * h, '#ffffff', 10) + K.t(732, y1 + 24, 'brouillon', 28, { a: 'start', w: 500, f: nb ? '#777' : '#8a7a62' });
    // ── La règle à lettres. ──
    const y2 = 1238, w = 918 / 13; s += Fq(54, y2, 940, 96, OR, 8) + REGLE.map(([v, l], i) => { const x = 65 + (i + .5) * w, ok = K.sol && [...TAPES.map(n => court(n).m), ...INVERSES].includes(v); return (i ? D(`M${n1(x - w / 2)} ${y2}v96`, 2.4) : '') + K.t(x, y2 + 27, dit(v), 28.5, { F: O, w: 700 }) + K.ro(x, y2 + 67, 22, '#ffffff', K.o(ok ? 6 : 3, '', ok ? K.ROUGE : E)) + K.t(x, y2 + 68, l, 31, { w: 700 }); }).join('');
    // ── Les cases. ──
    s += C(K.r(-30, 1500, 1110, 120, c('rouge'), 0, RIEN)) + (nb ? D('M-30 1500H1080', 4) : '');
    s += K.cases(1374, { cote: 96, jeu: 62, x: 545, z: 72, rx: 8, dessin: (x, y, q, i) => K.r(x, y, q, q, '#ffffff', 8, K.o(5)) + pastille(K, x - 6, y + 4, ORDRE[i], 23, { f: E, t: '#ffffff', z: 33 }) });
    return s + K.pied({ z: 20, w: 500, f: nb ? '#111' : '#ffffff' });
    /** Trois robots, trois pistons à la même hauteur, une pince qui attend le vainqueur. */
    function podium() { let g = ''; const A = c('acier'), B = c('acier2'), R = c('rouge'), BL = c('bleu'), Y = 712;
      // La pince et la médaille.
      g += K.p('M640 330H978', 'none', K.o(16)) + K.p('M640 330H978', 'none', K.o(8, '', nb ? '#ffffff' : B)) + /* entre deux robots, pour ne désigner personne */ K.g(-60, 0, Fq(786, 314, 46, 32, BL, 5) + K.p('M809 346V372', 'none', K.o(9)) + F('M785 372h48l-6 14h-36Z', A) + F('M793 384L801 410L795 416ZM825 384L817 410L823 416Z', R, '#ffffff', 3) + Fr(809, 434, 29, OR) + K.ro(809, 434, 21, 'none', K.o(2.6)) + K.t(809, 436, '1', 30, { F: T }));
      // Les pistons.
      const X = [690, 809, 928]; X.forEach((x, i) => { g += Fq(x - 24, Y + 10, 48, 52, A, 0) + D(`M${x - 24} ${Y + 26}h48M${x - 24} ${Y + 42}h48`, 2.6) + Fq(x - 52, Y - 6, 104, 20, BL, 6); });
      // a : une armoire à glace. b : une asperge. c : une boule.
      const jambes = (x, e, h, f) => [-1, 1].map(k => Tb(`M${x + k * e} ${Y - h}V${Y - 16}`, 12, f) + F(`M${x + k * e - 14} ${Y - 7}q0 -14 14 -14q14 0 14 14Z`, B, '#d0d0d0', 3.4)).join('');
      { const x = X[0]; g += jambes(x, 22, 60, B) + Tb(`M${x - 44} 606L${x - 52} 646M${x + 44} 606L${x + 52} 646`, 13, B) + Fr(x - 52, 652, 11, R) + Fr(x + 52, 652, 11, R) + Fq(x - 46, 584, 92, 78, R, 10) + Fq(x - 36, 508, 72, 62, A, 12) + Fq(x - 10, 568, 20, 16, B, 2) + Tb(`M${x} 508V490`, 5, B) + Fr(x, 484, 8, OR, '#ffffff', 3.4) + oeil(x - 15, 534, 11, .4, -.8) + oeil(x + 15, 534, 11, .4, -.8) + D(`M${x - 14} 556h28`, 4) + D(`M${x - 28} 518l18 4M${x + 28} 518l-18 4`, 4); }
      { const x = X[1]; g += jambes(x, 12, 76, B) + Tb(`M${x - 24} 580C${x - 48} 590 ${x - 44} 620 ${x - 30} 622M${x + 24} 580C${x + 48} 590 ${x + 44} 620 ${x + 30} 622`, 11, B) + F(boite(x - 26, 560, 52, 84, 16), BL, '#d4d4d4') + F(`M${x - 24} 548V506C${x - 24} 472 ${x + 24} 472 ${x + 24} 506V548Z`, A) + Fq(x - 8, 548, 16, 12, B, 2) + K.p(`M${x - 24} 500h48v12h-48Z`, R, K.o(3)) + oeil(x - 9, 524, 9, 0, -.9) + oeil(x + 9, 524, 9, 0, -.9) + D(`M${x - 8} 539q8 6 16 0`, 3.6); }
      { const x = X[2]; g += jambes(x, 18, 44, B) + Tb(`M${x - 46} 622L${x - 54} 596M${x + 46} 622L${x + 54} 596`, 13, B) + Fr(x - 54, 590, 11, OR) + Fr(x + 54, 590, 11, OR) + Fr(x, 630, 47, OR) + F(`M${x - 40} 586C${x - 40} 528 ${x + 40} 528 ${x + 40} 586Z`, A) + Fv(x, 586, 44, 8, B, '#d0d0d0', 3.4) + [-1, 1].map(k => Tb(`M${x + k * 22} 548L${x + k * 32} 528`, 4, B) + Fr(x + k * 33, 524, 6, R, '#ffffff', 3)).join('') + oeil(x - 13, 562, 10, -.4, -.8) + oeil(x + 13, 562, 10, -.4, -.8) + D(`M${x - 7} 577q7 5 14 0`, 3.4); }
      ['a', 'b', 'c'].forEach((l, i) => { const y = [623, 602, 634][i]; g += Fr(X[i], y, 21, '#ffffff', '#ffffff', 3.4) + K.t(X[i], y - 1, l, 32, { F: O, w: 700 }); });
      // Le socle, et la phrase à finir.
      g += Fq(626, 764, 368, 106, R, 10) + K.r(636, 774, 348, 86, '#ffffff', 5, K.o(3)) + K.t(810, 797, 'À la fin, m est le plus', 30, { F: O, w: 700 }) + D('M654 848H822', 3, nb ? '#111' : E, '#111', 'stroke-dasharray="2 8"') + K.t(906, 837, 'des trois.', 30, { F: O, w: 700 }) + K.corr(K.t(738, 834, 'grand', 34, { F: O, w: 700, f: K.ROUGE }));
      return g; } },
  etapes: ['Le programme garde dans m le plus grand de a, b et c.', 'Ligne 1 : a = 4, b = −12, c = 10 − (−4) = 14 ; m = 14 (N). Ligne 2 : 10, 6 et 8, donc 10 (T). Ligne 3 : 14, 18 et 4, donc 18 (R). Ligne 4 : 12, 12 et 6, donc 12 (E).', 'Ligne 5 : avec 8, b = 3 × 8 = 24 dépasse a = 16 et c = 2 (C). Ligne 6 : avec −14, c = 10 − (−14) = 24 dépasse a = −6 et b = −42 (A). Avec −16 (CORNET), c vaudrait 26, pas 24. Dans l’ordre des cases, on lit CARNET.'] };

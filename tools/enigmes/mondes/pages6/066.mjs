// LE GUIDE-ÂNE — un réseau de lignes à égale distance coupe n'importe quel trait en parts égales : c'est le « guide-âne » des vieux maîtres. L'élève trace cinq traits à la règle ; le nombre d'intervalles traversés donne le dénominateur.
// Le piège : compter la ligne de départ pour 1 (on s'arrête une ligne trop tôt), ou partir du bas. Chaque croisement porte une lettre, et sur les 720 choix possibles, un seul autre mot (SMALA), à trois erreurs du bon.
// Unicité : verifier() recalcule les croisements des traits DESSINÉS avec les lignes, trouve la lettre à la fraction demandée, et exige que toutes les autres soient à plus de 62.
import { FR, crayon, doux, dist2, exige, frac, loinDe, pastille, RIEN, seul, suite, titre } from '../outils-6-07.mjs';
const Y0 = 522, PAS = 81, LIGNES = 8;
// Chaque trait : son image, son abscisse en haut, celle du bas, le nombre de parts, la part demandée, les lettres de haut en bas.
const TRAITS = [['carrot', 944, 428, 5, 2, 'SCRU'], ['bell', 114, 696, 7, 3, 'TIRMUS'], ['green-apple', 309, 606, 4, 3, 'SMA'], ['brown-mushroom', 723, 189, 6, 5, 'AOPLI'], ['four-leaf-clover', 531, 289, 3, 2, 'AE']];
// Des lettres perdues, sur les lignes mais sur aucun trait : sans règle, on ne sait pas lesquelles se suivent.
const PERDUES = [['E', 172, 4], ['T', 944, 6], ['L', 730, 4], ['A', 831, 5], ['I', 833, 3], ['N', 886, 2], ['R', 105, 2], ['N', 789, 6]];
const en = ([, a, b, n], k) => [a + (b - a) * k / n, Y0 + k * PAS], LETTRES = TRAITS.flatMap((t, i) => [...t[5]].map((l, j) => ({ l, i, p: en(t, j + 1) }))).concat(PERDUES.map(([l, x, k]) => ({ l, i: -1, p: [x, Y0 + k * PAS] })));
const lue = (t) => { const n = t[3], P = en(t, t[4]); exige(Math.abs((en(t, n)[1] - Y0) / PAS - n) < 1e-9 && n < LIGNES, 'le trait ne finit pas sur une ligne'); const r = seul(LETTRES, q => dist2(q.p, P) < 1, 'la lettre du croisement'); exige(LETTRES.every(q => q === r || dist2(q.p, P) > 62), 'deux lettres trop proches'); return r; };
export default { nom: 'Le guide-âne', reponse: 'CRAIE', dur: 2, maths: ['partager un segment en parts égales'], mecanisme: 'tracer cinq traits sur un réseau', monde: 'une salle de classe jaune, un âne maître d’école et sa grande feuille rayée', source: '6e, chapitre 7',
  police: 'quicksand', polices: ['playwrite-fr-moderne'], C: { encre: '#231a1e', jaune: '#f8cd4f', ane: '#9a8b86', museau: '#f1e4d8', rouge: '#c9382e', bleu: '#2f6491', corr: '#c4123f' }, NB: { jaune: '#ffffff', ane: '#d8d8d8', museau: '#ffffff', rouge: '#bbbbbb', bleu: '#777777' },
  consigne: 'Relie à la règle les images pareilles : ton trait a des parts égales. Depuis le haut, écris la lettre placée à cette fraction du trait.', pouce: 'Combien d’intervalles ton trait traverse-t-il ? C’est le nombre du bas de la fraction.',
  verifier: () => { TRAITS.forEach((t, i) => LETTRES.forEach(q => q.i !== i && exige(loinDe(q.p, en(t, 0), en(t, t[3])) > 45, 'un trait frôle la lettre d’un autre'))); return TRAITS.map(t => lue(t).l).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, PW = 'playwrite-fr-moderne', { A, F, Fr, Fv, Fq, T, D, C } = crayon(K, 4), n1 = K.n1, ico = (n, x, y, z) => K.ico(n, x, y, z, { cerne: E, ce: 3 });
    let s = K.fond(c('jaune')) + C(K.r(-30, 1160, 1110, 480, '#eebb35', 0, RIEN) + suite(12, i => K.p(`M${-10 + i * 96} -30V1160`, 'none', K.o(3, 'opacity=".55"', '#eebb35'))).join(''));
    // ── Le maître, derrière sa grande feuille. ──
    s += ane(K, 168, 446);
    s += titre(K, 372, 116, 'Le guide-âne', 70, { F: PW, w: 400, a: 'start', f: c('rouge') });
    s += K.consigne(378, 188, 602, 244, { z: 42, w: 700, lh: 1.14, v: 'center' });
    s += K.ro(934, 76, 44, nb ? '#fff' : '#ffffff', K.o(4)) + K.t(934, 78, K.n, 50, { w: 700 }) + K.points(906, 138, { pas: 28, signe: (x, y, p) => K.p(`M${x - 9} ${y + 9}L${x - 9} ${y - 5}Q${x} ${y - 16} ${x + 9} ${y - 5}L${x + 9} ${y + 9}Z`, p ? (nb ? '#111' : c('rouge')) : '#fff', K.o(3)) });
    // ── La feuille et ses huit lignes. ──
    s += Fq(34, 440, 982, 728, '#ffffff', 10) + suite(LIGNES, k => D(`M66 ${Y0 + k * PAS}H984`, 3.6, '#2f6491', '#555555')).join('');
    s += TRAITS.map(t => { const [x, y] = en(t, 0), [u, v] = en(t, t[3]); return K.corr(K.p(`M${n1(x)} ${y}L${n1(u)} ${v}`, 'none', K.o(6, '', K.ROUGE))); }).join('');
    s += LETTRES.map(({ l, p: [x, y] }) => pastille(K, x, y, l, 25, { z: 40, e: 3 }) + (TRAITS.some(t => lue(t).p[0] === x) ? K.corr(K.ro(x, y, 31, 'none', K.o(7, '', K.ROUGE))) : '')).join('');
    s += TRAITS.map(t => { const [x, y] = en(t, 0), [u, v] = en(t, t[3]); return ico(t[0], x, y - 42, 56) + ico(t[0], u, v + 41, 56) + K.ro(x, y, 8.5, E, RIEN) + K.ro(u, v, 8.5, E, RIEN); }).join('');
    // ── Cinq étiquettes : une image, une fraction. Puis les cases. ──
    s += TRAITS.map((t, i) => { const x = 157 + i * 184; return Fq(x - 80, 1184, 160, 116, '#ffffff', 12) + ico(t[0], x - 38, 1242, 68) + frac(K, x + 38, 1242, t[4], t[3], 46, { w: 700 }); }).join('');
    s += C(K.grain(.06, '#7a4a00')) + K.cases(1330, { cote: 112, jeu: 72, z: 86, dessin: (x, y, k) => K.r(x - 8, y - 8, k + 16, k + 16, c('rouge'), 10, K.o(4)) + K.r(x, y, k, k, '#fff', 4, K.o(4)) });
    return s + K.pied({ z: 18, w: 700 }); },
  etapes: [`Je compte les intervalles, pas les lignes. La carotte en traverse 5 : au bout de 2, j’ai fait ${FR(2, 5)} du trait ; lettre C.`, `La cloche en traverse 7, je m’arrête à 3 (R). La pomme 4, je m’arrête à 3 (A). Le champignon 6, je m’arrête à 5 (I). Le trèfle 3, je m’arrête à 2 (E).`, `Les anciens appelaient ce réseau un guide-âne. Le maître, lui, ne quitte jamais sa CRAIE.`] };
/** Le maître : le haut de la feuille en (0, 0), haut de 420. Lunettes, robe noire, rabat blanc, et l'exemple sur son ardoise. */
function ane(K, X, Y) { const nb = K.nb, c = K.c, E = K.encre, { F, Fr, Fv, Fq, D, T } = crayon(K, 4), P = c('ane'), M = c('museau'), O = nb ? '#ffffff' : '#e9b7a4';
  // Les oreilles, dont une se penche.
  let s = F('M-50 -262C-92 -310 -104 -372 -84 -410C-50 -392 -26 -334 -20 -274Z', P) + F('M-50 -276C-76 -312 -86 -356 -78 -386C-56 -368 -38 -324 -32 -282Z', O, '#ffffff', 3) + F('M34 -270C44 -330 70 -378 104 -392C136 -396 142 -366 122 -350C110 -340 86 -300 62 -258Z', P) + F('M46 -276C56 -322 76 -358 100 -374C104 -350 80 -308 62 -272Z', O, '#ffffff', 3);
  // La robe, le rabat.
  s += F('M-132 0C-138 -78 -104 -124 -52 -132H52C104 -124 138 -78 132 0Z', nb ? '#555' : '#2b2530', '#555555');
  // La tête : le front, la frange, le long museau clair.
  s += F('M-66 -238C-72 -290 -36 -304 0 -304S72 -290 66 -238C62 -196 54 -176 50 -150H-50C-54 -176 -62 -196 -66 -238Z', P) + F('M-26 -300C-34 -330 -8 -342 -2 -326C8 -344 32 -334 26 -304C30 -284 14 -268 6 -258C2 -272 -10 -264 -14 -250C-26 -262 -32 -280 -26 -300Z', nb ? '#777' : '#4a3d3e', '#777777') + F('M-54 -176C-64 -132 -46 -100 0 -100S64 -132 54 -176C44 -200 -44 -200 -54 -176Z', M) + D('M-22 -164q4 -8 10 -2M22 -164q-4 -8 -10 -2', 5) + D('M-30 -132Q0 -110 30 -132M-30 -132l-6 -6M30 -132l6 -6', 4);
  s += [-1, 1].map(g => K.ro(g * 34, -224, 25, '#ffffff', K.o(5, '', nb ? '#111' : '#c9382e')) + K.ro(g * 34 + 4, -218, 9, E, RIEN) + K.ro(g * 34 + 1, -222, 3, '#fff', RIEN)).join('') + D('M-9 -228Q0 -238 9 -228', 5, '#c9382e') + D('M-60 -256Q-40 -266 -20 -256M20 -256Q40 -266 60 -256', 4);
  s += F('M-30 -100L-40 -52L-6 -60L0 -96L6 -60L40 -52L30 -100Z', '#ffffff');
  // L'ardoise : trois lignes, un trait, ses deux intervalles NUMÉROTÉS, sa moitié. Sans ces numéros, on comptait les lignes, et l'on écrivait SIMLA.
  s += K.g(116, -72, Fq(-86, -68, 172, 138, nb ? '#fff' : '#b5723c', 10) + Fq(-77, -59, 154, 120, nb ? '#fff' : '#fffdf6', 4, '#ffffff', 3) + suite(3, i => D(`M-70 ${-44 + i * 45}H70`, 3, '#2f6491', '#777777')).join('') + D('M-38 -44L-10 46', 5, '#c9382e') + K.ro(-38, -44, 6, E, RIEN) + K.ro(-10, 46, 6, E, RIEN) + K.ro(-24, 1, 8, E, RIEN) + K.t(-58, -21, 1, 37, { w: 700, f: nb ? '#666' : '#2f6491' }) + K.t(-54, 25, 2, 37, { w: 700, f: nb ? '#666' : '#2f6491' }) + K.r(16, -50, 44, 102, nb ? '#fff' : '#fffdf6', 4, RIEN) + frac(K, 38, 1, 1, 2, 42, { w: 700 }));
  s += F('M14 -84C-2 -78 -4 -50 14 -44C28 -42 44 -48 46 -64C46 -80 30 -88 14 -84Z', P) + D('M42 -64H22', 3.4);
  return K.g(X, Y, s); }

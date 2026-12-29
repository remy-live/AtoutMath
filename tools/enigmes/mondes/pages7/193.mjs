// METTRE OU AJOUTER ? — cinq commandes de deux blocs, presque pareilles deux à deux ; chacune part du modèle (2 yeux, 3 pieds) et fabrique une peluche. Dix peluches sur les deux tapis : on compte leurs yeux et leurs pieds.
// Les pièges : « mettre » lu « ajouter », et l'inverse. La commande 1 lue de travers donne la peluche de la commande 2, et réciproquement ; de même pour 3 et 4. Toutes les autres confusions ont leur peluche aussi.
// Unicité : verifier() exécute les deux blocs dessinés à partir du modèle et exige une seule peluche qui ait ces yeux et ces pieds. Les 512 suites d'erreurs ont été passées au dictionnaire : TRONC est le seul mot.
import { RIEN, crayon, dessine, etoile, exige, joue, lis, n1, pastille, seul, signes, suite, titre } from '../outils-7-20.mjs';
const MODELE = { yeux: 2, pieds: 3 }, COMMANDES = [`mettre yeux à 3
ajouter 1 à pieds`, `ajouter 3 à yeux
mettre pieds à 1`, `ajouter 1 à yeux
mettre pieds à 2`, `mettre yeux à 1
ajouter 2 à pieds`, `mettre yeux à 4
ajouter -1 à pieds`].map(lis);
const PELUCHES = [[4, 4, 'I'], [4, 2, 'C'], [3, 5, 'P'], [3, 4, 'T'], [5, 1, 'R'], [5, 4, 'E'], [3, 1, 'B'], [1, 5, 'N'], [1, 2, 'A'], [3, 2, 'O']];
const sort = (P) => { const { V } = joue(P, { vars: MODELE }); return PELUCHES.indexOf(seul(PELUCHES, ([y, p]) => y === V.yeux && p === V.pieds, `${V.yeux} yeux, ${V.pieds} pieds`)); };
export default { nom: 'Mettre ou ajouter ?', reponse: 'TRONC', dur: 1, maths: ['distinguer « mettre à » et « ajouter à » une variable'], mecanisme: 'reconnaître la peluche fabriquée', monde: 'une usine de peluches jaune citron, deux tapis roulants et des modèles un peu ratés', source: '4e, chapitre 20',
  police: 'fredoka', polices: ['bagel-fat-one', 'overpass'], C: { encre: '#242038', mur: '#ffdc57', mur2: '#ffe683', tuyau: '#6fc6c1', tuyau2: '#4aa8a4', acier: '#5a5f86', tapis: '#363a5c', rouge: '#ef5b4c', rose: '#f79ab4', bleu: '#6fb1ec', vert: '#8fd07b', violet: '#ad8ce6', orange: '#f7934a', creme: '#fffaf0', corr: '#d1106a' },
  NB: { mur: '#ffffff', mur2: '#ffffff', tuyau: '#ffffff', tuyau2: '#d8d8d8', acier: '#d8d8d8', tapis: '#8a8a8a', rouge: '#ffffff', rose: '#ffffff', bleu: '#ffffff', vert: '#ffffff', violet: '#ffffff', orange: '#ffffff', creme: '#ffffff' },
  consigne: 'Chaque commande repart du modèle : 2 yeux, 3 pieds. Exécute ses deux blocs. Quelle peluche sort de l’usine ? Écris sa lettre.',
  pouce: '« Mettre yeux à 3 », c’est 3 yeux en tout. « Ajouter 3 à yeux », c’est 3 de plus.',
  verifier: () => { exige(new Set(PELUCHES.map(p => p[0] + '-' + p[1])).size === 10, 'deux peluches pareilles'); return COMMANDES.map(P => PELUCHES[sort(P)][2]).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, T = 'bagel-fat-one', { F, Fr, Fv, Fq, C, D, T: Tb, oeil } = crayon(K, 4.4);
    let s = K.fond(c('mur'));
    // ── Le mur, un soleil d'engrenages, la tuyauterie. ──
    const roue = (x, y, r, n, f) => F('M' + suite(n * 4, i => { const t = (i + .5) * Math.PI / (2 * n), q = i % 4 < 2 ? r * 1.14 : r; return `${n1(x + q * Math.cos(t))} ${n1(y + q * Math.sin(t))}`; }).join('L') + 'Z', f) + Fr(x, y, r * .4, c('mur'));
    s += C(K.p('M-30 330L1080 60V-30H-30ZM-30 900L1080 600V330L-30 640Z', c('mur2'), RIEN)) + roue(1004, 46, 78, 12, c('tuyau'));
    s += titre(K, 66, 106, 'Mettre ou ajouter ?', 88, { F: T, a: 'start', f: c('rouge'), bord: '#ffffff', be: 15, ombre: '#242038', dx: 6, dy: 8 }) + Fr(930, 112, 48, c('creme')) + K.t(930, 115, K.n, 45, { w: 700 });
    s += K.consigne(66, 164, 918, 162, { z: 43, w: 500, lh: 1.22, v: 'center' });
    // ── Le modèle, puis les cinq commandes. ──
    const w = 462, h = 140, at = (i) => [i % 2 ? 532 : 56, 338 + (i / 2 | 0) * 152];
    { const [x, y] = at(0); s += K.r(x, y, w, h, c('creme'), 16, K.o(4.6, 'stroke-dasharray="16 11"')) + K.g(x + 76, y + h - 9, peluche(2, 3, c('rose'), ''), .76) + K.t(x + 298, y + 33, 'modèle', 42, { w: 600 }) + [['yeux', 2], ['pieds', 3]].map(([n, v], j) => { const X = x + 146 + j * 156, W = 146; return K.r(X, y + 64, W, 60, '#ffffff', 10, K.o(3.4)) + K.t(X + 52, y + 95, n, 37, { w: 500 }) + K.r(X + W - 43, y + 71, 35, 46, nb ? '#cfcfcf' : '#ff9d6e', 8, K.o(3)) + K.t(X + W - 25.5, y + 95, v, 38, { w: 700 }); }).join(''); }
    COMMANDES.forEach((P, i) => { const [x, y] = at(i + 1); s += C(K.r(x + 6, y + 8, w, h, '#242038', 16, `${RIEN} opacity=".2"`)) + Fq(x, y, w, h, c('creme'), 16) + dessine(K, P, x + 61, y + 12, 36).svg + pastille(K, x + 31, y + h / 2, i + 1, 25, { f: E, t: '#ffffff', z: 38 }); });
    // ── Les deux chaînes : dix peluches, dans un ordre qui ne dit rien. ──
    const TEINTES = ['bleu', 'rouge', 'vert', 'violet', 'orange', 'violet', 'orange', 'rose', 'bleu', 'vert'], X = (i) => 118 + (i % 5) * 203.5, Y = (i) => i < 5 ? 1016 : 1254, bons = COMMANDES.map(sort);
    s += [1016, 1254].map((y) => Fq(-40, y, 1130, 32, c('tapis'), 0) + suite(16, i => Fr(12 + i * 70, y + 16, 9.5, c('acier'))).join('')).join('');
    PELUCHES.forEach(([y, p, l], i) => { const k = bons.indexOf(i); s += K.g(X(i), Y(i), peluche(y, p, c(TEINTES[i]), l), 1.04) + (k >= 0 ? K.corr(K.ov(X(i), Y(i) - 100, 90, 110, 'none', K.o(8, '', K.ROUGE)) + K.ro(X(i) + (i % 5 === 4 ? -74 : 74), Y(i) - 172, 25, K.ROUGE, RIEN) + K.t(X(i) + (i % 5 === 4 ? -74 : 74), Y(i) - 170, k + 1, 38, { w: 700, f: '#ffffff' })) : ''); });
    // ── Le bas : cinq caisses d'expédition. ──
    s += C(K.r(-30, 1288, 1110, 340, c('tuyau'), 0, RIEN));
    s += K.cases(1344, { cote: 116, jeu: 58, x: 512, z: 86, rx: 10, dessin: (x, y, q, i) => C(K.r(x + 7, y + 9, q, q, '#1c5f5c', 10, `${RIEN} opacity=".4"`)) + K.r(x, y, q, q, '#ffffff', 10, K.o(5)) + pastille(K, x, y + 2, i + 1, 27, { f: E, t: '#ffffff', z: 38 }) });
    s += signes(K, 962, 1356, 46, (p) => Fr(0, 0, 18, p ? c(nb ? 'tapis' : 'rouge') : '#ffffff', p ? '#777777' : '#ffffff', 3.6) + [[-6, -6], [6, -6], [-6, 6], [6, 6]].map(([a, b]) => K.ro(a, b, 2.6, p ? '#ffffff' : E, RIEN)).join(''), true);
    return s + K.pied({ z: 20, w: 500 });
    /** Une peluche debout, ses pieds en y = 0, sans bras (on les compterait) : y yeux, p pieds, sa lettre sur le ventre. */
    function peluche(y, p, f, l) { let g = suite(p, i => { const x = (i - (p - 1) / 2) * 25; return Tb(`M${n1(x)} -52V-15`, 11, f) + Fv(x + 1.5, -9, 11, 8.5, '#ffffff', '#ffffff', 3.6); }).join('');
      g += [-1, 1].map(k => F(`M${k * 34} -160C${k * 32} -190 ${k * 62} -194 ${k * 62} -168C${k * 62} -152 ${k * 52} -146 ${k * 46} -142Z`, f)).join('') + F('M-66 -58C-74 -142 -52 -178 0 -178C52 -178 74 -142 66 -58C56 -40 -56 -40 -66 -58Z', f);
      g += D('M0 -178v14M-5 -174h10M-5 -167h10', 2.8) + (l ? Fr(0, -74, 28, '#ffffff') + K.t(0, -72, l, 42, { w: 700 }) : Fr(0, -74, 24, '#ffffff'));
      const R = { 1: 20, 2: 17, 3: 15, 4: 13.4, 5: 12.6 }[y], O = { 1: [[0, -138]], 2: [[-22, -138], [22, -138]], 3: [[-34, -136], [0, -143], [34, -136]], 4: [[-43, -132], [-15, -143], [15, -143], [43, -132]], 5: [[-31, -128], [0, -133], [31, -128], [-16, -157], [16, -157]] }[y];
      g += O.map(([a, b], i) => oeil(a, b, R, i % 2 ? .5 : -.3, .3)).join('') + D('M-14 -112Q0 -101 14 -112', 4) + F('M-7 -109h9v8h-9Z', '#ffffff', '#ffffff', 2.4); return g; } },
  etapes: ['On part toujours de 2 yeux et 3 pieds. « Mettre à » remplace le nombre, « ajouter » part de lui.', 'Commande 1 : 3 yeux, puis 3 + 1 = 4 pieds (T). Commande 2 : 2 + 3 = 5 yeux et 1 pied (R). Commande 3 : 2 + 1 = 3 yeux et 2 pieds (O). Commande 4 : 1 œil, puis 3 + 2 = 5 pieds (N). Commande 5 : 4 yeux ; ajouter −1, c’est enlever 1, donc 3 − 1 = 2 pieds (C). Le mot : TRONC.'] };

// LE CRYPTOGRAMME — un signe, une lettre. Quatre mots-images donnent L, U, N, E, A, S, V ; les six autres lettres se déduisent mot après mot. Un mur et non un livre : le mot se devinait.
// CANDIDATS : pour chaque mot encore troué, TOUS les mots de cette forme dans un dictionnaire de 336 000 formes, une fois les sept lettres connues. verifier() les accorde entre eux :
// il reste deux phrases (« encre » ou « entre »), et un seul dernier mot. Le piège : croire que « entre » va aussi bien ; la phrase dit non.
const PHRASE = 'LE MOINE A RENVERSE SON ENCRE SUR LE GRIMOIRE'.split(' '), IMAGES = [['LUNE', 'crescent-moon'], ['VASE', null], ['SEAU', 'bucket'], ['ANANAS', 'pineapple']], CONNUES = new Set(IMAGES.map(q => q[0]).join(''));
const CANDIDATS = { RENVERSE: 'RENVERSE', SON: 'SON', SUR: 'SUC SUD SUR SUT', ENCRE: 'ENCRE ENTRE', MOINE: 'BORNE CHINE COGNE CORNE CYGNE DIGNE HYDNE HYMNE ICONE IRONE KOINE MOINE MORNE OPINE OZONE PHONE PIGNE POGNE PRONE ROGNE TRINE TRONE',
  GRIMOIRE: 'BOYCOTTE CHOROIDE COCCIDIE COMPORTE COMPRIME CORICIDE CORROMPE CYPRIOTE DIFFORME DIMORPHE DIOPTRIE DIZYGOTE FORTICHE FORTIFIE FRIGORIE GRIBICHE GRIMOIRE HOMICIDE HORRIFIE IMPROPRE MODICITE MORTIFIE OCTOPODE OPPROBRE PORPHYRE PORRIDGE PRIORITE PROCTITE PRODROME RIGIDITE THYROIDE TIGRIDIE TIMIDITE TOXICITE TRICHITE TRICHOME TRIOMPHE TRIPODIE TYPHOIDE XIPHOIDE' };
/** Le texte tel qu'il est gravé : des numéros de signes, dans l'ordre où ils apparaissent. */
const ALPHA = [...new Set(PHRASE.join(''))], graver = (m) => [...m].map(c => ALPHA.indexOf(c));
const dechiffrer = () => { const C = {}; for (const [m] of IMAGES) graver(m).forEach((s, i) => { C[s] = m[i]; }); const R = [], M = Object.keys(CANDIDATS), va = (i, D) => { if (i === M.length) { R.push(PHRASE.map(m => graver(m).map(s => D[s]).join(''))); return; } const g = graver(M[i]); for (const d of CANDIDATS[M[i]].split(' ')) { const E = { ...D }; if (g.every((s, j) => { if (E[s]) return E[s] === d[j]; if (Object.values(E).includes(d[j])) return false; E[s] = d[j]; return true; })) va(i + 1, E); } }; va(0, C); return R; };
// Les treize signes, dans un carré de 24 : aucun n'est l'image retournée d'un autre.
const SIGNES = [
  (K, o) => K.p('M5 -11C-14 -10 -14 10 5 11C-4 5 -4 -5 5 -11Z', 'none', o),
  (K, o) => K.ro(0, 0, 10.5, 'none', o) + K.ro(0, 0, 3, K.encre, ''),
  (K, o) => K.p('M0 -11L12 10H-12ZM0 -2V4', 'none', o),
  (K, o) => K.p('M1 0q3 -3 -1 -4q-6 0 -5 5q2 6 8 4q7 -3 5 -10q-4 -8 -12 -6q-8 3 -8 11q1 9 9 11', 'none', o),
  (K, o) => K.p('M0 11V-11M-10 -10V-5Q-10 3 0 3Q10 3 10 -5V-10', 'none', o),
  (K, o) => K.p('M-12 -4q6 -8 12 0t12 0M-12 6q6 -8 12 0t12 0', 'none', o),
  (K, o) => K.p('M0 -12L11 0L0 12L-11 0ZM-5.500 -6L5.500 6M5.500 -6L-5.500 6', 'none', o),
  (K, o) => K.p('M-9 -11H9L-9 11H9Z', 'none', o),
  (K, o) => K.ro(0, -6, 5.5, 'none', o) + K.p('M0 0V12M-8 5H8', 'none', o),
  (K, o) => K.p('M5 -12L-8 2H7L-5 12', 'none', o),
  (K, o) => K.p('M-12 0Q0 -13 12 0Q0 13 -12 0Z', 'none', o) + K.ro(0, 0, 3.4, K.encre, ''),
  (K, o) => K.p('M0 11V-11M-8 -3L0 -11L8 -3M-7 5H7', 'none', o),
  (K, o) => K.p('M0 -12V12M-10.400 -6L10.400 6M10.400 -6L-10.400 6', 'none', o)];
const signe = (K, i, x, y, k = 1.35, e = 3.4) => K.g(x, y, SIGNES[i](K, K.o(e / k)), k);
const vase = (K) => K.p('M-13 -34H13C13 -22 8 -20 10 -14C26 -6 28 20 12 34H-12C-28 20 -26 -6 -10 -14C-8 -20 -13 -22 -13 -34Z', K.c('rouge'), K.o(3)) + K.p('M-21 4L-14 -3L-7 4L0 -3L7 4L14 -3L21 4M-20 14H20M-10 -14H10', 'none', K.o(2.4)) + K.p('M-13 -34H13', 'none', K.o(4));
export default { nom: 'Le mur qui parle', reponse: 'GRIMOIRE', dur: 5, maths: ['décoder', 'logique'], mecanisme: 'la substitution (cryptogramme)', h: 590, source: 'nouveau',
  intro: 'Au fond du souterrain, une phrase est gravée. Un signe y vaut toujours la même lettre. Quatre dessins portent leur nom ; le reste se gagne mot après mot.', pouce: 'Les mots presque complets d’abord. Trois signes, dont deux connus : cela suffit souvent.',
  verifier: () => { const R = dechiffrer(), F = [...new Set(R.map(r => r.at(-1)))]; if (F.length !== 1) throw new Error('derniers mots : ' + F); return F[0]; }, marque: (K, i) => signe(K, graver(PHRASE.at(-1))[i], 0, -2, 1.18, 3.2),
  image: (K) => K.p('M-34 -44H30Q38 -44 38 -36V32H-26Q-38 32 -38 40V-34Q-38 -44 -34 -44Z', K.c('rouge'), K.o(4)) + K.p('M38 32H-26Q-38 32 -38 39Q-38 46 -26 46H38M36 32V46', '#fff', K.o(4)) + K.p('M-26 -44V32', 'none', K.o(3)) + K.p('M7 -28l5 12l13 1l-10 8l3 13l-11 -7l-11 7l3 -13l-10 -8l13 -1Z', K.c('jaune'), K.o(3)) + K.r(28, -12, 18, 14, K.c('jaune'), 3, K.o(3.4)),
  decor: (K) => { const o = K.o(4), b = '#fff', P = K.suite(9, i => { const a = Math.PI * (1 - i / 8); return [a, a - Math.PI / 8]; }).slice(0, 8); // l'entrée du souterrain, et la lanterne
    return K.p('M-104 0V-124A104 104 0 0 1 104 -124V0Z', b, o) + P.map(([a, c]) => K.p(`M${104 * Math.cos(a)} ${-124 - 104 * Math.sin(a)}L${74 * Math.cos(a)} ${-124 - 74 * Math.sin(a)}`, 'none', K.o(3))).join('') + [-124, -83, -42].map(y => K.p(`M-104 ${y}H-74M104 ${y}H74`, 'none', K.o(3))).join('') + K.p('M-74 0V-124A74 74 0 0 1 74 -124V0Z', K.encre, o)
      + K.suite(4, i => K.p(`M${-60 + i * 9} ${-6 - i * 17}H${60 - i * 9}v${-13 + i}H${-60 + i * 9}Z`, b, K.o(2.6))).join('') + K.p('M0 -198V-172', 'none', `stroke="${K.nb ? '#fff' : K.c('jaune')}" stroke-width="3"`) + K.ro(0, -132, 42, K.c('paille'), 'stroke="none"') + K.p('M-15 -152Q0 -176 15 -152Z', K.c('jaune'), K.o(3)) + K.r(-17, -152, 34, 38, b, 3, K.o(3)) + K.p('M0 -146C9 -136 8 -124 0 -120C-8 -124 -9 -136 0 -146Z', K.c('rouge'), K.o(2.6)) + K.r(-21, -114, 42, 8, K.c('jaune'), 3, K.o(3))
      + K.p('M-140 0C-142 -20 -130 -30 -118 -26M-132 -2q-10 -14 -20 -12M126 0q-2 -22 12 -26M132 -2q8 -12 18 -10', 'none', K.o(3)); },
  dessin: (K) => { const D = dechiffrer()[0], cle = {}; PHRASE.forEach((m, i) => graver(m).forEach((s, j) => { cle[s] = D[i][j]; })); let s = '';
    IMAGES.forEach(([m, ic], i) => { const w = i === 3 ? 202 : 138, x = i * 146 + w / 2, p = i === 3 ? 30 : 27; s += K.r(x - w / 2, 4, w, 118, '#fff', 12, K.o(3.2)) + (ic ? K.ico(ic, x, 44, 66) : K.g(x, 44, vase(K), .84)) + graver(m).map((q, j) => signe(K, q, x + (j - (m.length - 1) / 2) * p + (i === 3 ? 0 : (j - 1.5) * 4), 100, .92, 3)).join(''); });
    // la dalle : quatre lignes gravées, une place sous chaque signe
    s += K.p('M14 136H602Q628 136 632 152L638 300L630 452Q628 474 606 474H40Q8 474 6 448L2 330L8 160Q8 138 14 136Z', '#fff', K.o(4)) + K.p('M632 200l-22 8l-8 -12l-14 10M4 400l20 -8l6 14l18 -6M560 474l-8 -16l12 -10', 'none', K.o(2.2)) + K.hach([[600, 137], [630, 142], [628, 470], [606, 473]], 3, 1.4);
    const L = [PHRASE.slice(0, 3), PHRASE.slice(3, 5), PHRASE.slice(5, 8), PHRASE.slice(8)], p = 44, e = 30; let i0 = 0; L.forEach((l, r) => { const w = l.reduce((a, m) => a + m.length * p, 0) + (l.length - 1) * e; let x = 316 - w / 2 + p / 2; const y = 166 + r * 80; for (const m of l) { if (r === 3) s += K.r(x - p / 2 - 9, y - 23, m.length * p + 18, 74, K.c('paille'), 10, K.o(2.6)); const d = D[i0++]; graver(m).forEach((q, j) => { s += signe(K, q, x + j * p, y) + K.li(x + j * p - 15, y + 43, x + j * p + 15, y + 43, 2) + K.corr(K.t(x + j * p, y + 31, d[j], 25, { w: 800, f: K.ROUGE })); }); x += m.length * p + e; } });
    const w = 640 / ALPHA.length; s += K.p('M0 490H640M0 536H640M0 588H640' + K.suite(ALPHA.length - 1, i => `M${K.n1(w * (i + 1))} 490V588`).join(''), 'none', K.o(1.8)) + ORDRE.map((q, i) => signe(K, q, w * (i + .5), 513, 1.12, 3.2) + K.corr(K.t(w * (i + .5), 563, cle[q], 30, { w: 800, f: K.ROUGE }))).join('');
    return s; },
  etapes: ['Lune, vase, seau et ananas donnent L, U, N, E, V, A et S. Le mot S _ N est SON, et SU _ est SUR : voici O et R.', '« RENVERSE » se complète tout seul, puis EN _ RE : avec un moine maladroit, c’est ENCRE.', 'La phrase dit : « Le moine a renversé son encre sur le grimoire. »'] };
// Le tableau du bas range les signes dans un ordre à lui : celui de la phrase aiderait trop.
const ORDRE = [6, 11, 2, 8, 0, 12, 5, 3, 9, 1, 10, 4, 7];

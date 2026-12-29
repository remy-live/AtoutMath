// L'EMMENTAL DE SIERPIŃSKI — un fromage carré exposé au musée ; chaque nuit, une souris coupe chaque carré en neuf et mange celui du centre. Elle prend un neuvième DE CE QUI RESTE : il en reste huit neuvièmes, puis huit neuvièmes de huit neuvièmes, et ainsi de suite.
// Les deux premières nuits sont dessinées au carreau près (189 de côté, soit 27 fois 7) : on peut y compter les carreaux et vérifier son calcul ; la troisième est cachée par un drap, il faut multiplier.
// Pièges, tous sur les étiquettes : retirer un neuvième du fromage entier chaque nuit (sept neuvièmes, deux tiers), oublier qu'il y a huit carrés (un quatre-vingt-unième), confondre ce qu'elle mange cette nuit-là et le total. Unicité : verifier() creuse le fromage carreau par carreau, compte, et compare aux produits.
import { FR, RIEN, casesA, cherche, colonne, crayon, exige, fois, irr, pareil, pastille, reduite, signes, suite, titre } from '../outils-7-04.mjs';
const ETIQ = [[['1', '81'], 'A'], [['64', '729'], 'O'], [['7', '9'], 'E'], [['8', '9'], 'Y'], [['665', '729'], 'M'], [['64', '81'], 'H'], [['2', '3'], 'I'], [['8', '81'], 'P'], [['1', '729'], 'S'], [['512', '729'], 'N'], [['73', '81'], 'L'], [['1', '9'], 'T'], [['80', '81'], 'R'], [['8', '729'], 'U']];
/** Le petit carreau (x, y) d'un fromage de côté 27 est-il encore là après n nuits ? */
const plein = (x, y, n) => { for (let k = 0, t = 9; k < n; k++, t /= 3) if (Math.floor(x / t) % 3 === 1 && Math.floor(y / t) % 3 === 1) return false; return true; };
const nuits = () => { let r = [1, 1], avant = 729; return [1, 2, 3].map(n => { const m = fois([1, 9], r); r = fois([8, 9], r); let reste = 0; for (let x = 0; x < 27; x++) for (let y = 0; y < 27; y++) if (plein(x, y, n)) reste++; exige(pareil(irr([reste, 729]), r) && pareil(irr([avant - reste, 729]), m), 'le dessin contredit le calcul'); avant = reste; return [m, r]; }); };
export default { nom: 'L’emmental de Sierpiński', reponse: 'TYPHON', dur: 3, maths: ['prendre une fraction de ce qui reste, plusieurs fois : produits de fractions en chaîne'], mecanisme: 'un fromage troué, un tableau à remplir', monde: 'un musée d’art moderne, un fromage carré accroché au mur et une souris très méthodique', source: '4e, chapitre 4',
  police: 'space-grotesk', polices: ['archivo-black'], C: { encre: '#101a4d', mur: '#2f4fd0', mur2: '#2743b8', jaune: '#ffd23e', jaune2: '#f0a81e', creme: '#fffbea', sol: '#e6ecff', gris: '#b9c1cf', rose: '#ffb3bd', rouge: '#e8453c', corr: '#d1122f' },
  NB: { mur: '#ffffff', mur2: '#ffffff', jaune: '#dddddd', jaune2: '#bbbbbb', creme: '#ffffff', sol: '#ffffff', gris: '#ffffff', rose: '#eeeeee', rouge: '#dddddd' },
  consigne: 'Chaque nuit, la souris coupe chaque carré en neuf carrés égaux et mange celui du centre : un neuvième de ce qui reste. Remplis le tableau en fractions du fromage ENTIER, puis écris les six lettres.',
  pouce: 'La nuit 2, elle mange un neuvième… de huit neuvièmes.',
  verifier: () => { exige(ETIQ.every(([f]) => reduite(f)), 'une étiquette se simplifie'); return nuits().flat().map(f => cherche(ETIQ, f)).join(''); },
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, T = 'archivo-black', { F, Fr, Fv, Fq, C, D, T: Tb } = crayon(K, 4), N = nuits(), CL = nb ? '#111' : c('creme');
    let s = K.fond(nb ? '#fff' : c('mur'));
    // Les spots du musée.
    s += C(suite(4, i => K.p(`M${173 + i * 235} -30L${66 + i * 235} 640H${281 + i * 235}Z`, '#ffffff', `${RIEN} opacity=".09"`)).join(''));
    s += titre(K, 66, 94, 'L’emmental', 78, { F: T, a: 'start', f: c('jaune'), bord: E, be: 12, ombre: E, dx: 3, dy: 6 }) + titre(K, 66, 176, 'de Sierpiński', 78, { F: T, a: 'start', f: c('creme'), bord: E, be: 12, ombre: E, dx: 3, dy: 6 });
    s += K.g(916, 104, F('M-58 40L52 40V-8L-34 -46Q-58 -30 -58 -2Z', c('jaune'), '#ffffff', 4.6) + D('M-58 -4H52', 4) + K.t(-2, 19, K.n, 32, { F: T })) + signes(K, 740, 116, 44, (p) => K.r(-15, -15, 30, 30, p ? (nb ? '#111' : c('jaune')) : 'none', 2, K.o(3.6, '', nb ? '#111' : c('jaune'))) + (p ? K.r(-5, -5, 10, 10, nb ? '#fff' : c('mur'), 0, RIEN) : ''));
    s += K.consigne(66, 218, 918, 164, { z: 33, w: 600, lh: 1.2, v: 'center', f: CL });
    // ── Quatre cadres dorés : au départ, la nuit 1, la nuit 2, et un drap. ──
    s += suite(4, i => K.g(66 + i * 235, 390, cadre(i))).join('');
    // ── Le parquet clair, le tableau à remplir. ──
    s += F('M-40 684H1090V1640H-40Z', nb ? '#fff' : c('sol'), '#ffffff', 5) + D('M-40 696H1090', 3);
    s += K.g(66, 712, tableau()) + affiche() + K.g(846, 1040, souris(), .92);
    // ── Les étiquettes : quatorze fractions, quatorze lettres. ──
    s += ETIQ.map(([f, l], i) => { const x = 66 + (i % 7) * 132, y = 1052 + Math.floor(i / 7) * 86, bon = N.flat().some(v => pareil(v, f)); return Fq(x, y, 126, 80, c('creme'), 8, '#ffffff', 3.4) + colonne(K, x + 42, y + 40, f[0], f[1], 30, { w: 700, k: 1.04 }) + K.t(x + 103, y + 42, l, 40, { w: 700 }) + (bon ? K.corr(K.ro(x + 102, y + 40, 23, 'none', K.o(6, '', K.ROUGE))) : ''); }).join('');
    // ── Un peu de place pour compter, puis les cases. ──
    s += Fq(66, 1230, 918, 146, nb ? '#fff' : '#ffffff', 10, '#ffffff', 3.4) + K.t(84, 1252, 'brouillon', 28, { a: 'start', w: 500, f: nb ? '#555' : '#54639c' });
    s += suite(6, i => pastille(K, 98 + i * 154, 1434, i + 1, 23, { f: c('jaune'), z: 32, w: 700, dy: 1 })).join('') + casesA(K, suite(6, i => [128 + i * 154, 1391]), { cote: 84, rx: 6, z: 64 });
    return s + K.pied({ z: 20, w: 600, f: E });
    /** Un cadre de 213, son fromage de 189, et son cartel. */
    function cadre(i) { const q = 7; let g = C(K.r(8, 10, 213, 213, '#101a4d', 4, `${RIEN} opacity=".35"`)) + Fq(0, 0, 213, 213, nb ? '#fff' : '#e8b84a', 3, '#ffffff', 5) + D('M6 6L12 12M207 6L201 12M6 207L12 201M207 207L201 201', 3);
      if (i < 3) { g += K.g(12, 12, K.r(0, 0, 189, 189, c('jaune'), 0, K.o(3.4)) + (i ? suite(2, k => K.p(`M${63 * (k + 1)} 0V189M0 ${63 * (k + 1)}H189`, 'none', K.o(2, '', nb ? '#777' : '#c98a10'))).join('') : '') + (i > 1 ? suite(8, k => K.p(`M${21 * (k + 1)} 0V189M0 ${21 * (k + 1)}H189`, 'none', K.o(1, '', nb ? '#888' : '#d99a1c'))).join('') : ''));
        const trou = (x, y, t) => K.r(12 + x * q, 12 + y * q, t * q, t * q, nb ? '#fff' : E, 0, K.o(2.6)) + C(K.p(`M${12 + x * q} ${12 + y * q}h${t * q}l${-t * 1.2} ${t * 1.2}h${-t * q + t * 1.2}z`, '#f0a81e', RIEN));
        if (i) g += trou(9, 9, 9); if (i > 1) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if (a !== 1 || b !== 1) g += trou(a * 9 + 3, b * 9 + 3, 3); }
      else g += F('M-8 -10H221V20C226 90 214 150 224 214C206 226 192 204 172 218C150 230 134 206 110 220C88 230 66 206 46 220C26 228 8 212 -12 220C-2 150 -14 80 -8 20Z', c('creme'), '#ffffff', 4.6) + D('M30 -6C36 60 22 120 32 190M178 -6C170 70 186 130 176 188M70 0C64 40 76 60 68 96', 3, nb ? '#999' : '#d8cfa8', '#999999') + K.t(106, 104, '?', 120, { F: T });
      return g + K.g(106, 252, Fq(-106, -23, 212, 44, c('creme'), 4, '#ffffff', 3.4) + K.t(0, 0, ['au départ', 'après la nuit 1', 'après la nuit 2', 'après la nuit 3'][i], 28, { w: 600, ls: -.4 })) ; }
    function tableau() { let g = Fq(0, 0, 574, 326, nb ? '#fff' : '#ffffff', 12, '#ffffff', 4.6) + F('M0 12Q0 0 12 0H562Q574 0 574 12V50H0Z', c('jaune'), '#ffffff', 4.6) + K.t(228, 27, 'elle mange', 32, { w: 700 }) + K.t(452, 27, 'il reste', 32, { w: 700 });
      N.forEach(([m, r], i) => { const y = 50 + i * 92; g += (i ? D(`M10 ${y}H564`, 2.4) : '') + K.t(66, y + 47, 'nuit ' + (i + 1), 34, { w: 700 }); [m, r].forEach((v, k) => { const x = 164 + k * 224; g += K.r(x, y + 6, 128, 80, '#ffffff', 8, K.o(3.6)) + pastille(K, x - 2, y + 22, i * 2 + k + 1, 21, { f: c('jaune'), z: 29, w: 700, dy: 1, e: 3.2 }) + K.corr(colonne(K, x + 72, y + 46, v[0], v[1], 31, { w: 700, f: K.ROUGE })); }); }); return g; }
    function affiche() { return D('M814 696V716', 6) + Fq(664, 714, 320, 92, nb ? '#fff' : c('rouge'), 8, '#ffffff', 4.6) + K.t(824, 744, 'Merci de ne pas', 30, { w: 700, f: nb ? '#111' : '#ffffff' }) + K.t(824, 780, 'grignoter l’œuvre', 30, { w: 700, f: nb ? '#111' : '#ffffff' }); }
    /** La souris : serviette au cou, équerre dans une patte, fourchette dans l'autre. Les pieds en (0, 0), haute de 250. */
    function souris() { const G = c('gris'), R = c('rose'); let g = C(K.ov(6, 0, 110, 14, '#9aa8dd', `${RIEN} opacity=".5"`));
      g += Tb('M44 -20C100 -6 130 -30 116 -64C108 -84 128 -94 136 -86', 7, R, '#ffffff', 3.6) + [-1, 1].map(q => F(`M${q * 24 - 24} 0C${q * 24 - 26} -16 ${q * 24 + 26} -16 ${q * 24 + 24} 0Z`, R, '#eeeeee', 3.8)).join('');
      g += F('M-44 -128C-74 -90 -74 -10 0 -8C74 -10 74 -90 44 -128Z', G, '#ffffff', 4.6) + Fv(0, -52, 36, 38, '#eef1f7', '#ffffff', 3);
      g += [-1, 1].map(q => Fr(q * 54, -212, 34, G, '#ffffff', 4.6) + Fr(q * 54, -210, 21, R, '#eeeeee', 3)).join('') + F('M-58 -172C-58 -214 -30 -226 0 -226S58 -214 58 -172C56 -140 26 -122 0 -122S-56 -140 -58 -172Z', G, '#ffffff', 4.6);
      g += [-1, 1].map(q => K.ro(q * 23, -180, 12, '#ffffff', K.o(3.4)) + K.ro(q * 23 - 3, -183, 5.5, E, RIEN) + D(`M${q * 20} -152l${q * 40} -6M${q * 20} -146l${q * 40} 4`, 2.4)).join('') + Fv(0, -160, 9, 7, R, '#777777', 3.2) + D('M-16 -146Q0 -132 16 -146', 3.8) + F('M-6 -140H6V-128H-6Z', '#ffffff', '#ffffff', 2.6);
      // La serviette à carreaux, l'équerre, la fourchette.
      g += F('M-34 -126Q0 -110 34 -126L24 -74Q0 -64 -24 -74Z', '#ffffff', '#ffffff', 4) + D('M-16 -118L-12 -72M14 -118L11 -72M-30 -102Q0 -90 30 -102M-27 -86Q0 -76 27 -86', 3, nb ? '#999' : c('rouge'), '#999999');
      g += F('M-128 -34L-68 -34L-128 -138Z', c('jaune'), '#ffffff', 4) + F('M-117 -46H-90L-117 -92Z', nb ? '#fff' : c('sol'), '#ffffff', 3.2) + Tb('M-48 -108C-78 -104 -88 -86 -88 -66', 18, G, '#ffffff', 4) + Tb('M48 -108C70 -96 82 -92 92 -106', 18, G, '#ffffff', 4) + D('M96 -92V-150', 8) + D('M82 -186V-164Q82 -150 96 -150Q110 -150 110 -164V-186M96 -186V-152', 5);
      return g; } },
  etapes: [`Chaque nuit, elle mange ${FR(1, 9)} du reste ; il en demeure ${FR(8, 9)}. Nuit 1 : ${FR(1, 9)} (T) et ${FR(8, 9)} (Y). Nuit 2 : ${FR(1, 9)} × ${FR(8, 9)} = ${FR(8, 81)} (P) et ${FR(8, 9)} × ${FR(8, 9)} = ${FR(64, 81)} (H). Nuit 3 : ${FR(1, 9)} × ${FR(64, 81)} = ${FR(64, 729)} (O) et ${FR(8, 9)} × ${FR(64, 81)} = ${FR(512, 729)} (N).`, `Contrôle : ${FR(64, 729)} + ${FR(512, 729)} = ${FR(576, 729)} = ${FR(64, 81)}, le reste de la veille. Le mot est TYPHON.`] };

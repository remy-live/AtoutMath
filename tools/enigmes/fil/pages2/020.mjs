// LES BÊTES EMBOÎTÉES — la fin d'une bête est le début d'un objet : MOUTON + TONNEAU = MOUTONNEAU. L'accolade du dessus couvre le nom de la bête, celle du dessous celui de l'objet. Le piège : un
// canapé se dit aussi sofa, une gondole barque ou drakkar ; mais eux ne s'emboîtent pas. verifier() essaie tous les noms qu'un enfant donnerait aux deux moitiés, et n'en trouve qu'une paire par dessin.
import { DESSINS, cases, ecrit } from '../outils2-C.mjs';
const mots = (s) => s.split(' '), BETES = [ // [dessin, noms possibles de la bête, noms possibles de l'objet, lettres de la bête, lettres de l'objet, lettres en tout, case à garder (0 : la première)]
  ['PELICANAPE', mots('CIGOGNE CANARD PELICAN MOUETTE OISEAU'), mots('SOFA FAUTEUIL CANAPE DIVAN LIT'), 7, 6, 10, 8], ['CHEVALISE', mots('PONEY CHEVAL JUMENT ANE'), mots('BAGAGE MALLETTE VALISE CARTABLE SAC'), 6, 6, 9, 6],
  ['GIRAFENETRE', mots('GIRAFE CHAMEAU'), mots('VOLET FENETRE VITRE RIDEAU BALCON'), 6, 7, 11, 6], ['VACHEMINEE', mots('TAUREAU VACHE BOEUF VEAU'), mots('BRIQUE FOUR CHEMINEE FUMEE'), 5, 8, 10, 2],
  ['HIBOUTEILLE', mots('CHOUETTE HIBOU OISEAU'), mots('FLACON CARAFE BOUTEILLE BOUCHON'), 5, 9, 11, 6], ['DRAGONDOLE', mots('SERPENT MONSTRE DRAGON DINOSAURE'), mots('BATEAU BARQUE CANOE DRAKKAR GONDOLE NAVIRE'), 6, 7, 10, 2],
  ['KANGOUROUE', mots('SOURIS KANGOUROU LAPIN'), mots('VELO CERCEAU ROUE ROULETTE'), 9, 4, 10, 8]], EX = ['MOUTONNEAU', 'MOUTON', 'TONNEAU'];
/** Emboîter a et b : la fin de a est le début de b (deux lettres au moins). */
const emboites = (a, b) => { const R = []; for (let k = 2; k < Math.min(a.length, b.length); k++) if (a.endsWith(b.slice(0, k))) R.push(a + b.slice(k)); return R; };
const noms = () => BETES.map(([d, A, O, la, lo, n]) => { const L = A.filter(a => a.length === la).flatMap(a => O.filter(o => o.length === lo).flatMap(o => emboites(a, o))).filter(m => m.length === n); if (L.length !== 1) throw new Error(d + ' : ' + L); return L[0]; });
export default { nom: 'Les bêtes emboîtées', reponse: 'PINCEAU', dur: 3, maths: ['vocabulaire', 'logique'], mecanisme: 'les mots-valises', h: 590, source: 'nouveau',
  intro: 'Dans ce zoo, la fin d’une bête est le début d’un objet : MOUTON et TONNEAU s’emboîtent en MOUTONNEAU. Trouve les sept noms, et garde les lettres des cases au bord épais.', pouce: 'Le trait du dessus compte les lettres de la bête, celui du dessous celles de l’objet.',
  verifier: () => noms().map((m, i) => m[BETES[i][6]]).join(''), marque: (K, i) => K.g(0, -1, K.ro(0, 0, 16, K.c('jaune'), K.o(2.4)) + K.t(0, 1, i + 1, 22, { w: 800 })),
  image: (K) => { const o = K.o(4), R = K.c('rouge'); return K.g(4, 0, K.p('M-7 -8H7L5 48Q0 54 -5 48Z', K.c('jaune'), o) + K.r(-9, -22, 18, 16, '#fff', 2, o) + K.p('M-11 -20C-16 -34 -8 -42 2 -54C6 -42 16 -34 11 -20Z', R, o) + K.p('M-2 -24L0 -42M4 -24L4 -36', 'none', K.o(2.6)) + K.p('M-9 -14H9', 'none', K.o(2.4)), .96, 38); },
  decor: (K) => { const o = K.o(4), B = '#fff', R = K.c('rouge'), J = K.c('jaune'); // l'entrée du zoo : deux piliers, une arche, une patte
    return K.ro(0, -120, 104, K.c('rose'), 'stroke="none"') + [-110, 78].map((x, i) => K.r(x, -150, 32, 150, B, 0, o) + K.p(`M${x} -118h32M${x} -84h32M${x} -50h32M${x} -18h32`, 'none', K.o(2)) + K.r(x - 7, -162, 46, 14, J, 3, o) + (i ? K.hach([[x + 20, -146], [x + 30, -146], [x + 30, -4], [x + 20, -4]], 3, 1.5) : '')).join('') + K.p('M-110 -162C-110 -262 110 -262 110 -162H82C82 -224 -82 -224 -82 -162Z', R, o)
      + K.g(0, -196, K.ro(0, 0, 33, B, o) + K.p('M0 1C10 1 16 9 14 15C11 21 4 18 0 18S-11 21 -14 15C-16 9 -10 1 0 1Z', K.encre, K.o(1.6)) + [[-15, -3], [-6, -13], [6, -13], [15, -3]].map(([x, y]) => K.ov(x, y, 4.4, 6, K.encre, '')).join(''))
      + K.p('M-78 -118Q-40 -98 0 -98T78 -118M-78 -10H78', 'none', o) + K.suite(8, i => { const x = -66 + i * 18.9; return K.p(`M${K.n1(x)} -10V${K.n1(-98 - Math.abs(x) * .16)}`, 'none', K.o(4)); }).join('') + K.r(-9, -62, 18, 24, J, 4, o) + K.ro(0, -52, 3, K.encre, '') + K.li(0, -51, 0, -44, 3); },
  dessin: (K) => { const N = noms(); let s = '';
    const accolade = (x, X, y, h) => K.p(`M${K.n1(x + 1.5)} ${y + h}V${y}H${K.n1(X - 1.5)}V${y + h}`, 'none', K.o(2.6));
    const fiche = (x, y, d, n, la, lo, jaune, mot, f) => { const l = Math.min(26, 286 / n), a = x + 156 - n * l / 2, Y = y + 125; return K.tache(x + 156, y + 98, 108, d.length % 2, 8) + K.g(x + 156, y + (d === 'KANGOUROUE' ? 62.5 : 59.5), DESSINS[d](K), d === 'KANGOUROUE' ? .76 : d === 'DRAGONDOLE' ? .8 : .83) + cases(K, n, a, Y, l, 27, { jaune, mot, z: 22, f }) + accolade(a, a + la * l, Y - 20, 5) + accolade(a + (n - lo) * l, a + n * l, Y + 20, -5); };
    const place = (i) => [((i % 2) * 328), 2 + ((i / 2) | 0) * 147.5];
    s += K.exemple(3, 5, 306, 146, '') + fiche(...place(0), EX[0], EX[0].length, EX[1].length, EX[2].length, -1, EX[0], K.encre);
    BETES.forEach(([d, , , la, lo, n, j], i) => { const [x, y] = place(i + 1); s += fiche(x, y, d, n, la, lo, j, K.sol ? N[i] : '', K.ROUGE) + K.ro(x + 15, y + 22, 16, K.c('jaune'), K.o(2.8)) + K.t(x + 15, y + 23, i + 1, 22, { w: 800 }); });
    return s; },
  etapes: [noms().map((m, i) => { const [, , , la, lo] = BETES[i]; return `${ecrit(m)} (${ecrit(m.slice(0, la)).toLowerCase()} et ${ecrit(m.slice(-lo)).toLowerCase()})`; }).join(', ') + '.', 'Les cases au bord épais, de 1 à 7 : P, I, N, C, E, A, U.'] };

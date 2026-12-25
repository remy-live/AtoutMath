// LE BANQUET — la proportionnalité : une recette pour 6, quinze convives. Les pièges : doubler, tripler, ou ajouter neuf partout.
import * as K from '../kit.mjs'; import * as D from './decor.mjs'; const { t, li, rr, ro, ov, p, suite, hasard, lin, rouge, mele, n1 } = K;
const BASE = 6, FETE = 15, nb = v => K.nb(v).replace(/\u00a0/g, '');
// la recette, dans l'ordre où elle est écrite ; q : la quantité pour six, u : l'unité
const RECETTE = [['farine', 'sheaf-of-rice', 300, ' g'], ['œufs', 'egg', 4, ''], ['lait', 'glass-of-milk', .8, ' L'], ['pommes', 'red-apple', 8, ''], ['beurre', 'butter', 120, ' g'], ['miel', 'honey-pot', 90, ' g']];
const CASES = ['egg', 'sheaf-of-rice', 'glass-of-milk', 'red-apple', 'butter', 'honey-pot']; // l'ordre des lettres
const PLATS = [['180 g', 'I'], ['16', 'M'], ['750 g', 'A'], ['10', 'L'], ['300 g', 'U'], ['9,8 L', 'B'], ['600 g', 'E'], ['2 L', 'T'], ['12', 'S'], ['225 g', 'R'], ['13', 'D'], ['240 g', 'C'], ['1,6 L', 'P'], ['129 g', 'N'], ['20', 'O'], ['360 g', 'E'], ['24', 'V'], ['309 g', 'S']];
const pour = ([, , q, u], n) => nb(q * n / BASE) + u;
export default { n: 4, cle: 'p04', nom: 'Le banquet', reponse: 'LA TOUR', teinte: '#8f2f3f', dur: 2, niveau: '4', geste: 'calculer', materiel: 'un brouillon, une calculatrice',
  maths: ['proportionnalité', 'agrandir une recette'],
  phrase: 'La recette est pour 6, et il faut en servir 15. Calcule chaque quantité : l\'assiette qui la porte donne la lettre.',
  verifier() { const l = (s) => { const q = PLATS.filter(p => p[0] === s); if (q.length !== 1) throw Error('assiette « ' + s + ' » : ' + q.length); return q[0][1]; }; if (new Set(PLATS.map(q => q[0])).size !== PLATS.length) throw Error('deux assiettes pareilles');
    const m = CASES.map(c => { const R = RECETTE.find(q => q[1] === c), L = l(pour(R, FETE)); for (const faux of [nb(R[2] * 2) + R[3], nb(R[2] + 9) + R[3]]) { const q = PLATS.find(p => p[0] === faux); if (q && q[1] === L) throw Error('une erreur mène à la bonne lettre'); } return L; }).join(''); return m.slice(0, 2) + ' ' + m.slice(2); },
  dessin() { const B = K.billet(this), P = K.planche(this, { hm: 62, marque: (i, x, y) => ({ fond: K.f('ombreP', ro(x, y, 28, '#fff8e2', '#8a6232', 2.4)) + K.ico(CASES[i], x, y, 40, { ombre: false }) }) }), r = hasard(7); let T = '';
    // la grande salle, un soir de fête
    let F = D.mur(0, 0, 1050, 700, { c: ['#c9a878', '#bb9968', '#d4b688', '#ad8b5c', '#c4a272'], a: 34, gr: 6 }) + K.f('flou30', rr(-60, 60, 1170, 130, 0, '#1f0f08', '', 0, 'opacity=".65"'));
    F += [[170, 1], [525, 2], [880, 3]].map(([x, i]) => D.lancette(x, 480, i === 2 ? 118 : 96, i === 2 ? 300 : 250, { gr: i, v: ['#b8402f', '#d9a441', '#3b7fd0', '#6b4a8a', '#3f9a58'], dens: .42, n: i === 2 ? 5 : 4 })).join('');
    F += [348, 702].map((x, i) => D.colonnette(x, 640, 480)).join('') + D.banniere(262, 236, 54, 170, '#8f2f3f', { emb: 'crown' }) + D.banniere(788, 236, 54, 170, '#8f2f3f', { emb: 'crown' }) + D.banniere(66, 236, 54, 170, '#35608f', { emb: 'fleur-de-lis' }) + D.banniere(984, 236, 54, 170, '#35608f', { emb: 'fleur-de-lis' });
    F += D.poutre(-10, 126, 1070, 34, '#5b3a22', 4) + D.torche(348, 404, .8, { R: 230 }) + D.torche(702, 404, .8, { R: 230 });
    F += D.dalles(640, 1485, 420, { c: ['#b89468', '#a8845a', '#c4a074', '#9c784e'], n: 6, l: 260, gr: 5 });
    // les convives, le trône au milieu
    const Q = [['woman-elf', 138], ['man-mage', 298], ['prince', 462], ['princess', 618], ['man-elf', 776], ['woman-mage', 926]]; F += Q.map(([, x], i) => D.dossier(x, 700, i === 2 || i === 3 ? 122 : 104, i === 2 || i === 3 ? 236 : 178, '#6b4226', i === 2 || i === 3 ? 'crown' : '')).join('') + Q.map(([n, x], i) => K.ico(n, x, i === 2 || i === 3 ? 586 : 598, 112)).join('');
    F += D.lustre(170, 250, 74, { haut: 140 }) + D.lustre(880, 250, 74, { haut: 140 }) + D.lustre(525, 236, 92, { haut: 140 });
    // la table : ses planches fuient, un chemin de lin au fond, le festin dessus
    const Y0 = 650, tab = `M-60 1500L52 ${Y0}Q525 ${Y0 - 10} 998 ${Y0}L1110 1500Z`, [E, v] = lin([[0, '#d59a5c'], [.2, '#b87a42'], [1, '#8a5428']]); F += K.f('ombre', E + p(tab, v, '#3a1f0e', 3)) + K.rogne(tab, suite(9, i => { const y = Y0 + 900 * ((i + 1) / 9) ** 1.35; return rr(-60, y, 1170, 1.6 + i * .3, 0, '#4a2812', '', 0, 'opacity=".7"') + rr(-60, y + 2.6, 1170, 1.4, 0, '#f0c48a', '', 0, 'opacity=".45"'); }).join('')) + K.texture(tab, 'bois', .55);
    F += K.f('ombreP', p(`M44 ${Y0 + 8}Q525 ${Y0 - 4} 1006 ${Y0 + 8}L1014 ${Y0 + 66}Q525 ${Y0 + 52} 36 ${Y0 + 66}Z`, '#fbf5e6', '#c9b58c', 1.6)) + p(`M38 ${Y0 + 56}Q525 ${Y0 + 42} 1012 ${Y0 + 56}`, 'none', '#8f2f3f', 4, 'opacity=".8"') + p(`M39 ${Y0 + 49}Q525 ${Y0 + 35} 1011 ${Y0 + 49}`, 'none', '#d9a441', 1.8);
    F += [['pie', 120, 74, 668], ['bread', 208, 62, 672], ['grapes', 392, 60, 670], ['pot-of-food', 540, 88, 660], ['poultry-leg', 612, 54, 678], ['cheese-wedge', 700, 62, 672], ['pie', 838, 74, 668], ['pear', 924, 46, 676], ['red-apple', 960, 44, 682], ['baguette-bread', 268, 70, 676], ['cherries', 650, 40, 688]].map(([n, x, s, y]) => K.ico(n, x, y, s)).join('') + [[330, 696], [438, 698], [756, 696], [80, 700], [1000, 700]].map(([x, y]) => D.gobelet(x, y, 46)).join('') + [[172, 698], [476, 696], [884, 698]].map(([x, y]) => D.bougie(x, y, 13, 40, { gr: x, halo: 4 })).join('');
    F += D.lueur(525, 820, 640, '#ffd48a', .75);
    // la recette, sur son parchemin
    const X = 34, Y = 732, W = 404, H = 530; F += D.parchemin(X, Y, W, H, { clous: false }) + K.f('ombreP', ro(X + W - 40, Y + H - 4, 23, '#a8262f', '#6b1219', 2)) + K.ico('crown', X + W - 40, Y + H - 4, 26, { ombre: false }); T += t(X + 26, Y + 40, 'Tarte du roi', 30, '#8f2f3f', 800, 'start') + t(X + 218, Y + 82, 'pour 6', 23, K.ENC, 800) + t(X + 332, Y + 82, 'pour 15', 23, K.ENC, 800); F += rr(X + 24, Y + 101, W - 48, 2.4, 0, '#8f2f3f');
    RECETTE.forEach((R, i) => { const y = Y + 140 + i * 67; if (i) F += li(X + 24, y - 33, X + W - 24, y - 33, '#c9a96a', 2, 'stroke-dasharray="3 9"'); F += K.ico(R[1], X + 46, y, 46) + K.f('ombreP', rr(X + 280, y - 24, 104, 48, 8, '#fffdf6', '#8a6232', 2.2)); T += t(X + 76, y, R[0], 21, '#5b3a1b', 700, 'start') + t(X + 218, y, pour(R, BASE), 26, K.ENC, 800) + rouge(t(X + 332, y, pour(R, FETE), 26, K.ROUGE, 800)); });
    // les dix-huit assiettes
    PLATS.forEach(([q, L], i) => { const x = 552 + (i % 3) * 184, y = 778 + Math.floor(i / 3) * 89, bon = RECETTE.some(R => pour(R, FETE) === q); F += D.assiette(x, y, 86, 42); T += t(x - 22, y + 2, q, 25, '#5b3a1b', 800) + t(x + 46, y + 2, L, 34, K.ENC, 800) + (bon ? rouge(ro(x + 46, y + 2, 22, 'none', K.ROUGE, 4.5)) : ''); });
    return { fond: D.brun(F + B.fond + P.fond), trait: T + B.trait + P.trait }; },
  voir: ['La recette ne suit pas l\'ordre des cases : le dessin au-dessus de chaque case dit quel ingrédient va là.', 'De 6 à 15, on multiplie par 2,5.', 'Doubler, tripler ou ajouter 9 mène à d\'autres assiettes, ou à aucune.'],
  solution: '15 ÷ 6 = 2,5 : on multiplie tout par 2,5. Donc ' + CASES.map(c => { const R = RECETTE.find(q => q[1] === c); return `${R[0]} : ${pour(R, FETE)}, ${PLATS.find(q => q[0] === pour(R, FETE))[1]}`; }).join(' ; ') + '.',
  pouces: ['Combien faudrait-il de farine pour 3 convives ? Et pour 12 ?', '15 convives, c\'est 12 et encore 3 : deux recettes, et une demi-recette.', 'Tu peux aussi multiplier chaque quantité par 15 ÷ 6, c\'est-à-dire 2,5.'] };

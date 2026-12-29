// LA PRIORITÉ DES ÉTAGES — un grand magasin dont les étages portent des fractions, et un liftier rhinocéros. Quatre calculs à plusieurs opérations : le résultat est l'étage où descendre.
// Les pièges ont leur étage, eux aussi : calculer de gauche à droite sans priorité (cinq sixièmes, cinq quarts), oublier les parenthèses (deux tiers) ou s'arrêter à elles (trois quarts), croire que la moitié de la moitié fait 1 (étage 2), oublier d'ajouter 1 (un quart).
// Unicité : verifier() calcule chaque bouton DESSINÉ, priorités comprises, et cherche le seul étage de cette valeur ; il exige aussi que l'erreur « de gauche à droite » mène ailleurs. Toutes les suites d'erreurs ont été passées au dictionnaire, et la tour a été lue de haut en bas et de bas en haut.
import { FR, RIEN, cherche, colonne, compare, crayon, exige, ligne, lu, n1, pareil, pastille, signes, suite, vaut } from '../outils-7-04.mjs';
const BOUTONS = [[['1', '2'], '+', ['3', '4'], '×', ['2', '3']], ['(', ['1', '2'], '+', ['1', '4'], ')', '×', ['2', '3']], [['1', '2'], '+', '2', '×', ['1', '2']], [['1', '2'], ':', '2', '+', '1']];
// Du bas vers le haut : le numéro de l'étage, sa lettre, son rayon.
const ETAGES = [[['1', '4'], 'D', 'umbrella'], [['1', '2'], 'U', 'teapot'], [['2', '3'], 'B', 'top-hat'], [['3', '4'], 'S', 'violin'], [['5', '6'], 'V', 'teddy-bear'], ['1', 'L', 'cactus'], [['5', '4'], 'E', 'high-heeled-shoe'], [['4', '3'], 'M', 'telephone'], [['3', '2'], 'G', 'trumpet'], ['2', 'I', 'candle']];
export default { nom: 'La priorité des étages', reponse: 'LUGE', dur: 2, maths: ['expressions à plusieurs opérations avec des fractions : priorités et parenthèses'], mecanisme: 'un étage par résultat', monde: 'un grand magasin art déco, un rhinocéros liftier qui remplit tout l’ascenseur', source: '4e, chapitre 4',
  police: 'dm-sans', polices: ['federo'], C: { encre: '#17130f', menthe: '#bfe5d6', menthe2: '#a4d6c4', or: '#e5b34c', or2: '#b9862a', creme: '#fff5dd', rouge: '#cf3b2c', rouge2: '#a92c20', noir: '#241d18', peau: '#a9aebf', peau2: '#c9cddb', corr: '#d1123f' },
  NB: { menthe: '#ffffff', menthe2: '#ffffff', or: '#ffffff', or2: '#dddddd', creme: '#ffffff', rouge: '#ffffff', rouge2: '#dddddd', noir: '#ffffff', peau: '#ffffff', peau2: '#ffffff' },
  consigne: 'Chaque calcul donne le numéro d’un étage. Attention aux priorités ! Écris la lettre de cet étage.',
  pouce: 'Dans le calcul 1, quelle opération passe d’abord : l’addition ou la multiplication ?',
  verifier: () => { exige(ETAGES.every((e, i) => !i || compare(lu(e[0]), lu(ETAGES[i - 1][0])) > 0), 'les étages ne montent pas'); return BOUTONS.map((B, i) => { const v = vaut(B); exige([1, 3].includes(i) || !pareil(v, vaut(B, { gauche: true })), 'sans priorités, on trouve pareil'); return cherche(ETAGES.map(([n, l]) => [n, l]), v); }).join(''); },
  marque: (K, i) => K.ro(0, 0, 25, K.nb ? '#fff' : K.c('or'), K.o(3.8)) + K.t(0, 1, i + 1, 37, { w: 700 }),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, T = 'federo', { F, Fr, Fv, Fq, C, D, T: Tb } = crayon(K, 4.4), CL = nb ? '#111' : c('creme');
    let s = K.fond(nb ? '#fff' : c('menthe'));
    // Le ciel : un éventail de rayons derrière la tour.
    s += C(suite(36, i => { const a = Math.PI + i * Math.PI / 18, p = (t) => `${n1(772 + 1500 * Math.cos(t))} ${n1(330 + 1500 * Math.sin(t))}`; return i % 2 ? '' : K.p(`M772 330L${p(a)}L${p(a + Math.PI / 18)}Z`, '#a4d6c4', RIEN); }).join(''));
    s += K.t(66, 104, 'La priorité', 98, { F: T, a: 'start' }) + K.t(66, 204, 'des étages', 98, { F: T, a: 'start' }) + D('M68 264H520', 6) + D('M68 276H520', 3);
    s += K.consigne(66, 290, 470, 240, { z: 42, w: 600, lh: 1.12, v: 'top', f: E });
    // ── La tour : la flèche, les gradins, dix étages. ──
    const X = 562, W = 422, H = 94, B = 1296, haut = B - 10 * H; 
    s += D('M772 60V130', 9) + Fr(772, 58, 9, c('or'), '#ffffff', 4) + F(`M742 176L760 116H784L802 176Z`, c('or'), '#ffffff', 5) + Fq(712, 172, 120, 96, nb ? '#fff' : c('noir'), 4, '#ffffff', 5) + K.t(772, 222, K.n, 66, { F: T, f: nb ? '#111' : c('or') });
    s += F(`M${X + 40} ${haut - 6}V310H690V262H854V310H${X + W - 40}V${haut - 6}Z`, nb ? '#fff' : c('noir'), '#ffffff', 5) + signes(K, 728, 298, 44, (p) => K.p('M-14 14V0A14 14 0 0 1 14 0V14Z', p ? (nb ? '#111' : c('or')) : 'none', K.o(3.6, '', nb ? '#111' : c('or')))) + [0, 1].map(k => D(k ? `M${X + 58} 326V346M${X + 72} 326V346` : `M${X + W - 58} 326V346M${X + W - 72} 326V346`, 4, c('or'), '#111111')).join('');
    s += Fq(X - 6, haut - 8, W + 12, 10 * H + 14, nb ? '#fff' : c('noir'), 3, '#ffffff', 6);
    ETAGES.forEach(([n, l, ico], i) => { const y = B - (i + 1) * H, bon = BOUTONS.some(b => pareil(vaut(b), lu(n))); s += Fq(X + 6, y + 3, 88, H - 6, c('or'), 4, '#ffffff', 3) + (Array.isArray(n) ? colonne(K, X + 50, y + H / 2 - 1, n[0], n[1], 36, { w: 700, ec: .53 }) : K.t(X + 50, y + H / 2 + 2, n, 54, { w: 700 }));
      s += Fq(X + 102, y + 5, 214, H - 10, i % 2 ? c('creme') : '#ffe3b3', 4, '#ffffff', 3.4) + D(`M${X + 104} ${y + 77}H${X + 314}`, 3, '#d9a95a', '#bbbbbb') + suite(3, k => K.ico('noir:' + ico, X + 142 + k * 67, y + 47, 52, { f: nb ? '#555' : c('noir') })).join('');
      s += Fq(X + 324, y + 5, 92, H - 10, '#ffffff', 4, '#ffffff', 3.4) + K.t(X + 370, y + H / 2 + 3, l, 60, { w: 700 }) + (bon ? K.corr(K.r(X + 326, y + 7, 88, H - 14, 'none', 4, K.o(9, '', K.ROUGE))) : ''); });
    // ── Les quatre boutons du tableau de cuivre. ──
    BOUTONS.forEach((L, i) => { const y = 594 + i * 119; s += Fq(66, y - 52, 462, 104, c('creme'), 52, '#ffffff', 4.6) + pastille(K, 119, y, i + 1, 35, { f: c('or'), z: 48, w: 700, dy: 1 }) + ligne(K, 336, y - 1, L, 43, { w: 700, k: .98, e: .34 }).svg; });
    // ── La cabine, et le liftier. ──
    s += cabine() + K.cases(1384, { cote: 106, jeu: 76, z: 78, rx: 6, marque: 32 });
    return s + K.pied({ z: 20, w: 600, f: E });
    /** La cabine de cuivre et son rhinocéros en livrée rouge : il n'y a de place pour personne d'autre. */
    function cabine() { const x = 66, y = 1040, w = 462, h = 256, P = c('peau'), P2 = c('peau2'), R = c('rouge'); let g = Fq(x, y, w, h, nb ? '#fff' : '#3a2f26', 10, '#ffffff', 6) + C(suite(9, i => K.p(`M${x + 26 + i * 51} ${y + 6}V${y + h}`, 'none', K.o(3, 'opacity=".5"', '#8d6a2c'))).join(''));
      const cx = x + w / 2; let r = '';
      // Les épaules, la livrée, les boutons.
      r += F(`M${cx - 214} ${y + h}C${cx - 214} ${y + 150} ${cx - 130} ${y + 132} ${cx - 60} ${y + 130}H${cx + 60}C${cx + 130} ${y + 132} ${cx + 214} ${y + 150} ${cx + 214} ${y + h}Z`, R, '#ffffff', 5) + [-1, 1].map(q => F(`M${cx + q * 206} ${y + 176}C${cx + q * 190} ${y + 142} ${cx + q * 130} ${y + 132} ${cx + q * 118} ${y + 142}L${cx + q * 132} ${y + 172}Z`, c('or'), '#dddddd', 4) + suite(3, i => K.ro(cx + q * (92 - i * 10), y + 178 + i * 28, 8, c('or'), K.o(3))).join('')).join('');
      // La tête : large du museau, petits yeux, deux cornes, la toque à jugulaire.
      r += [-1, 1].map(q => F(`M${cx + q * 60} ${y + 66}C${cx + q * 74} ${y + 24} ${cx + q * 112} ${y + 22} ${cx + q * 104} ${y + 54}C${cx + q * 100} ${y + 78} ${cx + q * 82} ${y + 88} ${cx + q * 66} ${y + 90}Z`, P, '#ffffff', 4.6) + F(`M${cx + q * 76} ${y + 68}C${cx + q * 82} ${y + 46} ${cx + q * 96} ${y + 40} ${cx + q * 94} ${y + 56}Z`, '#e9a9a4', '#dddddd', 3)).join('');
      r += F(`M${cx - 66} ${y + 74}C${cx - 66} ${y + 44} ${cx + 66} ${y + 44} ${cx + 66} ${y + 74}C${cx + 66} ${y + 120} ${cx + 92} ${y + 130} ${cx + 92} ${y + 176}C${cx + 92} ${y + 222} ${cx + 50} ${y + 238} ${cx} ${y + 238}S${cx - 92} ${y + 222} ${cx - 92} ${y + 176}C${cx - 92} ${y + 130} ${cx - 66} ${y + 120} ${cx - 66} ${y + 74}Z`, P, '#ffffff', 5) + F(`M${cx - 76} ${y + 172}C${cx - 74} ${y + 142} ${cx + 74} ${y + 142} ${cx + 76} ${y + 172}C${cx + 78} ${y + 210} ${cx + 44} ${y + 226} ${cx} ${y + 226}S${cx - 78} ${y + 210} ${cx - 76} ${y + 172}Z`, P2, '#ffffff', 3.6);
      r += [-1, 1].map(q => K.ro(cx + q * 50, y + 104, 11, '#ffffff', K.o(3.6)) + K.ro(cx + q * 50 + 2, y + 106, 5.5, E, RIEN) + D(`M${cx + q * 36} ${y + 90}Q${cx + q * 50} ${y + 82} ${cx + q * 64} ${y + 92}`, 4.4) + K.ov(cx + q * 44, y + 184, 8, 6, E, RIEN)).join('') + D(`M${cx - 34} ${y + 208}Q${cx} ${y + 218} ${cx + 34} ${y + 208}`, 4.6);
      r += F(`M${cx - 26} ${y + 174}C${cx - 22} ${y + 130} ${cx - 8} ${y + 108} ${cx + 2} ${y + 86}C${cx + 14} ${y + 116} ${cx + 24} ${y + 140} ${cx + 26} ${y + 174}Q${cx} ${y + 186} ${cx - 26} ${y + 174}Z`, c('creme'), '#ffffff', 4.6) + D(`M${cx - 14} ${y + 160}q14 6 28 0M${cx - 9} ${y + 142}q10 5 20 0`, 3, '#c9b48a', '#aaaaaa');
      r += F(`M${cx - 52} ${y + 60}L${cx - 46} ${y + 14}H${cx + 46}L${cx + 52} ${y + 60}Q${cx} ${y + 74} ${cx - 52} ${y + 60}Z`, R, '#dddddd', 4.6) + D(`M${cx - 50} ${y + 48}Q${cx} ${y + 61} ${cx + 50} ${y + 48}`, 6, c('or'), '#111111') + Fv(cx, y + 14, 46, 9, c('rouge2'), '#ffffff', 4);
      g += K.dans('cab', `<rect x="${x + 3}" y="${y - 40}" width="${w - 6}" height="${h + 37}"/>`, r);
      // La grille en accordéon, à moitié tirée : elle ne se fermera pas.
      g += [0, 1].map(k => { const a = k ? x + w - 58 : x; return K.dans('gri' + k, `<rect x="${a}" y="${y}" width="58" height="${h}"/>`, suite(9, i => D(`M${a} ${y - 20 + i * 36}L${a + 58} ${y + 16 + i * 36}M${a + 58} ${y - 20 + i * 36}L${a} ${y + 16 + i * 36}`, 5, c('or2'), '#999999')).join('')); }).join('');
      return g + K.r(x, y, w, h, 'none', 10, K.o(6)); } },
  etapes: [`Produits et quotients d’abord, sauf parenthèses. 1 : ${FR(1, 2)} + ${FR(1, 2)} = 1 (L). 2 : ${FR(3, 4)} × ${FR(2, 3)} = ${FR(1, 2)} (U). 3 : ${FR(1, 2)} + 1 = ${FR(3, 2)} (G). 4 : ${FR(1, 2)} : 2 + 1 = ${FR(1, 4)} + 1 = ${FR(5, 4)} (E).`, 'Le mot est LUGE.'] };

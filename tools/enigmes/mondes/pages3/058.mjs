// UN DE CHAQUE — six cageots de neuf fruits. Dans chaque ligne et dans chaque colonne, il y a une pomme, une poire et une banane ; un trou : quel fruit manque ? L'étiquette du cageot le change en lettre.
// Le piège : prendre la lettre d'un autre cageot (chacun a les siennes), ou choisir au hasard : les deux autres lettres sont fausses. Le premier cageot est déjà fait, et sa lettre n'est pas dans le mot.
// L'unicité : verifier() essaie les trois fruits dans le trou de chaque cageot DESSINÉ et ne garde que ceux qui font un carré « un de chaque » : un seul à chaque fois.
import { feuille, oeil, tache, versQuoi } from '../outils-3F.mjs';
const FRUITS = ['pomme', 'poire', 'banane'], CAGEOTS = [ // la grille (0 pomme, 1 poire, 2 banane, . le trou) et ses trois lettres ; le premier est l'exemple
  ['0.2/201/120', 'FBG'], ['012/12./201', 'AES'], ['10./021/210', 'RTV'], ['201/0.2/120', 'LIU'], ['210/102/.21', 'OMC'], ['120/012/20.', 'PND']];
const manque = ([g, l]) => { const S = [0, 1, 2].filter(f => { const m = g.replace('.', f).split('/'), bon = (s) => new Set(s).size === 3; return m.every(bon) && [0, 1, 2].every(i => bon(m.map(r => r[i]).join(''))); }); if (S.length !== 1) throw new Error(g + ' : ' + S.length + ' fruits'); return S[0]; };
export default { nom: 'Un de chaque', reponse: 'AVION', dur: 3, maths: ['logique', 'carré latin'], mecanisme: 'trouver le fruit qui manque', monde: 'un verger à la récolte, des étiquettes de primeur', source: 'petits 58', quoi: ['anchor', 'airplane', 'rocket'], quoiBon: 'airplane',
  police: 'nunito', polices: ['alfa-slab-one'], C: { encre: '#1c2f4f', bleu: '#1f5a96', ciel: '#8fd0e6', rouge: '#e03a2b', jaune: '#ffc93c', vert: '#3f8f45', vert2: '#7dbb4f', vert3: '#2a6b3c', bois: '#e0ac6a', bois2: '#c48745', bois3: '#99602c', creme: '#fff6dd', poire: '#b7cf4a', corr: '#d3123c' },
  NB: { bleu: '#c9c9c9', ciel: '#ffffff', rouge: '#d6d6d6', jaune: '#ffffff', vert: '#d9d9d9', vert2: '#f2f2f2', vert3: '#c4c4c4', bois: '#ffffff', bois2: '#efefef', bois3: '#bdbdbd', creme: '#ffffff', poire: '#ffffff' },
  consigne: 'Chaque ligne a ses trois fruits. Lequel manque ? Écris sa lettre.', pouce: 'Regarde la ligne du trou : deux fruits sont là. C’est le troisième !',
  verifier: () => { const L = CAGEOTS.map(k => k[1][manque(k)]); if (L.slice(1).includes(L[0])) throw new Error('l’exemple donne une lettre'); for (const [, l] of CAGEOTS) if (new Set(l).size !== 3) throw new Error('deux fruits pour une lettre'); return L.slice(1).join(''); },
  // Les trois fruits, centrés, dans une boîte de 80.
  fruit(K, f, e = 4) { const c = K.c, o = K.o(e), W = '#ffffff'; return [
    K.p('M0 -20C-12 -34 -38 -30 -38 0C-38 26 -18 40 0 34C18 40 38 26 38 0C38 -30 12 -34 0 -20Z', c('rouge'), o) + K.p('M0 -20Q-2 -34 8 -42', 'none', K.o(e * 1.3)) + K.p('M6 -32Q20 -48 34 -36Q22 -22 6 -32Z', c('vert'), K.o(e * .8)) + K.p('M-26 -4Q-26 -16 -16 -18', 'none', K.o(e * 1.4, '', W)),
    K.p('M-2 -34C-16 -34 -16 -14 -22 -2C-30 8 -34 38 0 38S30 8 20 -2C14 -14 14 -34 -2 -34Z', c('poire'), o) + K.p('M-1 -33Q0 -42 8 -46', 'none', K.o(e * 1.3)) + K.p('M-18 14Q-18 4 -12 0', 'none', K.o(e * 1.4, '', W)) + K.ro(8, 18, 2.4, K.encre, '') + K.ro(14, 8, 2, K.encre, '') + K.ro(2, 26, 2, K.encre, ''),
    K.g(0, 3, K.p('M-38 -26C-38 14 -8 34 30 24C38 22 40 14 34 11C10 14 -14 2 -24 -30C-26 -38 -38 -36 -38 -26Z', c('jaune'), o) + K.p('M-32 -22C-28 8 -4 24 26 18', 'none', K.o(e * .7)) + K.p('M-38 -26L-24 -30L-27 -42H-36Z', K.nb ? '#777' : c('bois3'), K.o(e * .8)), 1, 8)][f]; },
  etiquette: (K, n) => K.p('M-40 -30H24L44 0L24 30H-40Z', K.c('creme'), K.o(4.4)) + K.ro(25, 0, 4.6, K.encre, '') + K.t(-11, 2, n, 41, { F: 'alfa-slab-one' }),
  marque: (K, i) => K.P.etiquette(K, i + 1),
  feuille(K) { const nb = K.nb, c = K.c, E = K.encre, S = K.suite, n1 = K.n1, q = K.alea(58), T = 'alfa-slab-one', O = (e = 5) => K.o(e), o = (e = 4) => nb ? K.o(e) : '', W = '#ffffff';
    // ── Le ciel d'une étiquette de primeur : des rayons, et un verger à perte de vue.
    let s = K.fond(nb ? '#fff' : '#ffe7a3'); if (!nb) s += S(22, i => { const a = i * Math.PI / 11; return K.p(`M880 150L${n1(880 + 1500 * Math.cos(a))} ${n1(150 + 1500 * Math.sin(a))}L${n1(880 + 1500 * Math.cos(a + .142))} ${n1(150 + 1500 * Math.sin(a + .142))}Z`, '#ffd467', ''); }).join('');
    const arbre = (x, y, r, g) => K.r(x - r * .12, y, r * .24, r * 1.1, c('bois3'), 0, O(3)) + K.p(tache(x, y - r * .3, r, g, { s: r * .82, v: .08 }), c(g % 2 ? 'vert' : 'vert2'), O(4)) + S(4, i => K.ro(x + (i - 1.5) * r * .42, y - r * .3 + [-.3, .24, -.36, .16][i] * r, r * .1, c('rouge'), O(2.4))).join('');
    s += K.p('M-30 380C200 300 420 330 620 350S920 300 1080 340V700H-30Z', c('vert2'), O(4)) + S(8, i => arbre(30 + i * 142, 332 + 12 * Math.sin(i * 1.7), 40, i + 1)).join('') + K.p('M-30 440C300 380 700 420 1080 400V1620H-30Z', c('vert'), o());
    if (!nb) s += S(16, i => K.p(`M${n1(525 + (-1425 + i * 190) * .13)} 430L${-900 + i * 190} 1240`, 'none', 'stroke="#358040" stroke-width="16" opacity=".5"')).join('');
    // ── Les cageots. Une planche en haut avec le numéro, neuf places, et l'étiquette qui change les fruits en lettres.
    const w = 290, U = 86, cageot = ([g, l], n) => { const m = g.split('/'), t = manque([g, l]), ex = n === 0; let r = '';
      r += (nb ? '' : K.r(8, 12, w, 436, '#173a22', 8, 'opacity=".4"')) + K.r(0, 0, w, 436, c('bois2'), 8, O(5));
      r += S(3, j => K.r(4, 40 + j * U + 3, w - 8, U - 6, c('bois3'), 4, nb ? K.o(2, '', '#999') : '')).join('') + K.r(16, 40, 3 * U, 3 * U, nb ? '#fff' : '#f3d7a4', 6, O(4));
      r += K.p(S(2, i => `M${16 + (i + 1) * U} 46V${34 + 3 * U}M22 ${40 + (i + 1) * U}H${10 + 3 * U}`).join(''), 'none', K.o(3, '', nb ? '#aaa' : '#c99a5a'));
      r += m.map((L, j) => [...L].map((f, i) => { const x = 16 + (i + .5) * U, y = 40 + (j + .5) * U; if (f !== '.') return K.g(x, y, K.P.fruit(K, +f, 4.4), .92, [-5, 4, 0, 6, -3][(i + j * 2) % 5]); return K.r(x - 39, y - 39, 78, 78, W, 10, K.o(4.6, 'stroke-dasharray="9 8"')) + (ex ? K.g(x, y, K.P.fruit(K, t, 4.4), .92) : K.corr(K.g(x, y, K.P.fruit(K, t, 4.4), .92)) + (K.sol ? '' : K.t(x, y + 3, '?', 58, { F: T, f: nb ? '#999' : c('bois2') }))) + (ex ? K.ro(x, y, 45, 'none', K.o(6, '', nb ? '#555' : c('rouge'))) : ''); }).join('')).join('');
      // La planche du haut, ses clous, son étiquette.
      r += K.r(-6, -8, w + 12, 42, c('bois'), 6, O(5)) + K.p(`M60 6H150M190 18H${w - 26}M90 24H140`, 'none', K.o(3, 'opacity=".5"', nb ? '#999' : c('bois3'))) + K.ro(6, 13, 4, E, '') + K.ro(w - 6, 13, 4, E, '');
      // L'étiquette imprimée : le fruit, et sa lettre dessous.
      const EY = 306; r += K.r(8, EY, w - 16, 122, c('creme'), 8, O(5)) + K.r(8, EY, w - 16, 46, c(['vert', 'bleu', 'rouge', 'bleu', 'rouge', 'bleu'][n]), 8, O(5)) + K.p(`M12 ${EY + 40}H${w - 12}V${EY + 54}H12Z`, c('creme'), '') + K.p(`M8 ${EY + 46}H${w - 8}`, 'none', O(4));
      r += [0, 1, 2].map(i => { const x = 16 + (i + .5) * U; return K.ro(x, EY + 23, 20, c('creme'), O(3)) + K.g(x, EY + 24, K.P.fruit(K, i, 7), .37) + K.t(x, EY + 85, l[i], 54, { w: 900 }) + (ex && i === t ? K.ro(x, EY + 84, 31, 'none', K.o(6, '', nb ? '#555' : c('rouge'))) : '') + (!ex && i === t ? K.entoure(x, EY + 84, 31, 6) : ''); }).join('');
      if (n) r += K.g(w / 2 - 2, 8, K.P.etiquette(K, n), 1, -3); return r; };
    s += CAGEOTS.map((k, n) => K.g(68 + (n % 3) * 312, 336 + Math.floor(n / 3) * 450, cageot(k, n), 1)).join('');
    // ── En bas, une grande étiquette de papier.
    s += K.p('M-30 1236H1080V1620H-30Z', c('creme'), O(5)) + (nb ? '' : K.r(-30, 1236, 1110, 14, c('rouge'), 0, '')) + K.p('M-30 1250H1080', 'none', O(4)) + K.cases(1352, { x: 326, cote: 96, jeu: 11, rx: 10, z: 84, marque: 40 });
    s += versQuoi(K, 600, 1400, 28, 7) + K.quoi(696, 1400, { r: 53, pas: 113, z: 78 });
    // Un hérisson fait son marché.
    const pic = nb ? '#cfcfcf' : '#7a5236'; s += K.g(812, 1326, K.p('M-22 -4l-4 14M26 -4l4 14', 'none', O(11)) + K.p('M-88 0' + S(9, i => { const a = Math.PI - i * Math.PI / 8.6, b = a - Math.PI / 17; return `L${n1(-14 + 92 * Math.cos(a))} ${n1(-4 - 84 * Math.sin(a))}L${n1(-14 + 72 * Math.cos(b))} ${n1(-4 - 64 * Math.sin(b))}`; }).join('') + 'L62 0Z', pic, O(5)) + K.p('M22 -44C50 -52 74 -36 102 -14C108 -6 100 2 88 2H18C6 -14 8 -36 22 -44Z', nb ? '#fff' : '#f2cf9f', O(5)) + K.ro(104, -12, 9, E, '') + oeil(K, 58, -26, 9, .3, -.5, 3) + K.p('M66 -8Q76 -2 86 -8', 'none', O(4)) + K.ro(28, -44, 11, nb ? '#fff' : '#f2cf9f', O(4)) + K.g(-38, -92, K.P.fruit(K, 0, 5), .72, -16) + K.g(10, -100, K.P.fruit(K, 1, 5), .66, 14), .74);
    // ── Le titre, comme sur une caisse d'oranges ; un numéro dans une pomme.
    const TI = (dx, dy, f, h) => K.t(70 + dx, 112 + dy, 'Un de chaque', 90, { F: T, a: 'start', f, halo: h, he: 14, q: dx ? 'class="decor"' : '' }); s += (nb ? '' : TI(7, 8, c('bleu'), c('bleu'))) + TI(0, 0, nb ? '#111' : c('rouge'), nb ? '#fff' : c('creme'));
    s += K.r(64, 184, 690, 108, c('creme'), 14, O(5)) + K.consigne(88, 184, 650, 108, { z: 36, w: 800, v: 'center', lh: 1.16 });
    s += K.g(884, 164, K.p('M0 -20C-12 -34 -38 -30 -38 0C-38 26 -18 40 0 34C18 40 38 26 38 0C38 -30 12 -34 0 -20Z', c('rouge'), K.o(2.4)) + K.p('M0 -20Q-2 -34 8 -42', 'none', K.o(3.6)) + K.p('M6 -32Q20 -48 34 -36Q22 -22 6 -32Z', c('vert'), K.o(2)), 2.7) + K.ro(884, 176, 54, c('creme'), O(5)) + K.t(884, 180, K.n, 62, { F: T });
    s += K.points(616, 262, { pas: 44, signe: (x, y, p) => K.p(feuille(36, 13), p ? (nb ? '#111' : c('vert')) : W, O(4)).replace('<path', `<path transform="translate(${x} ${y + 14}) rotate(18)"`) });
    return s + K.pied({ z: 21, w: 700 }); },
  etapes: ['Il manque la pomme (A), la banane (V), la poire (I), la pomme (O), la poire (N).', 'Tout le monde à bord, les fruits aussi : AVION !'] };

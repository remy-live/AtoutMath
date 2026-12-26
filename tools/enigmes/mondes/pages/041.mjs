// LE VER DANS LA BIBLIOTHÈQUE — un livre debout, dos vers nous, a sa première page à droite et la dernière à gauche. De la première page du tome 1 à la dernière du tome 3, le ver ne troue donc que le tome 2.
// Le piège : compter les tomes nommés sur l'étiquette (aucun n'est troué), et, en bas, oublier qu'un livre la tête en bas a changé de côté.
// L'unicité : verifier() place les bords de chaque livre DESSINÉ, tend le trajet, et exige UN seul livre aux pages toutes trouées par étagère. Aucun autre choix de lettres ne donne un mot (essayé : 4096).
// Une étagère : les livres de gauche à droite [tome, lettre, tête en bas ?], puis le trajet : [page de départ, tome, page d'arrivée, tome].
const R = [[[[1, 'B'], [2, 'F'], [3, 'L'], [4, 'A']], ['première', 1, 'dernière', 3]], [[[1, 'R'], [2, 'P'], [3, 'O'], [4, 'E']], ['première', 3, 'première', 4]], [[[1, 'S'], [2, 'M'], [3, 'A'], [4, 'D']], ['dernière', 1, 'dernière', 2]],
  [[[3, 'R'], [1, 'T'], [4, 'L'], [2, 'C']], ['première', 3, 'dernière', 4]], [[[1, 'A'], [2, 'U', true], [3, 'I'], [4, 'L']], ['dernière', 2, 'dernière', 4]], [[[2, 'D'], [1, 'G'], [3, 'N', true], [4, 'E']], ['première', 1, 'dernière', 3]]];
/** Où est cette page ? Le livre i va de 2i à 2i + 1 ; debout, la première page est au bord droit ; la tête en bas, au bord gauche. */
const place = (L, page, tome) => { const i = L.findIndex(b => b[0] === tome); return 2 * i + ((page === 'première') !== !!L[i][2] ? 1 : 0); };
const troues = ([L, [p, a, q, b]]) => { const x = place(L, p, a), y = place(L, q, b); return L.map((_, i) => i).filter(i => Math.min(x, y) <= 2 * i && 2 * i + 1 <= Math.max(x, y)); };
export default { nom: 'Le ver dans la bibliothèque', reponse: 'FESTIN', dur: 3, maths: ['repérage', 'logique'], mecanisme: 'première page à droite, dernière à gauche', monde: 'ex-libris gravé sur bois : un dos de livre rouge, des rayons noirs', source: 'idée 114',
  police: 'gravitas-one', polices: ['im-fell-english'], C: { encre: '#17120f', papier: '#f5efdf', noir: '#17120f', rouge: '#c81f2b', ivoire: '#fbf7ea', corr: '#c81f2b' }, NB: { papier: '#ffffff', noir: '#ffffff', rouge: '#ffffff', ivoire: '#ffffff' },
  consigne: 'Sur chaque étagère, le ver a mangé tout droit, d’une page à une autre. Un seul livre a toutes ses pages trouées : garde sa lettre. Mais de quel côté commence un livre rangé ?', pouce: 'Un livre rangé la tête en bas a sa première page de l’autre côté.',
  verifier: () => { if (troues([[[1], [2]], ['première', 1, 'dernière', 2]]).length) throw new Error('l’exemple est faux'); return R.map(r => { const T = troues(r); if (T.length !== 1) throw new Error('étagère : ' + T.length + ' livres troués'); return r[0][T[0]][1]; }).join(''); },
  marque: (K, i) => K.t(0, 0, i + 1, 27, {}),
  feuille(K) { const e = K.encre, c = K.c, G = 'gravitas-one', B = 'im-fell-english', iv = c('ivoire'), blanc = K.nb ? '#111' : iv, n = K.n1, g = (t) => `<b style="font:400 23px 'Gravitas One'">${t}</b>`, rug = K.fx.rugueux(4, .05), bl = (w, q = '') => K.o(w, q, blanc);
    let s = K.fond(c('papier')) + K.grain(.08, '#5a4632', { fin: .7 });
    // Le grand dos rouge, à gauche : nerfs, filets et feuillages gravés.
    s += K.avec(rug, K.r(-40, 24, 312, 1476, c('rouge'), 0, K.o(9)) + [150, 1236].map(y => K.r(-40, y, 322, 30, K.nb ? '#fff' : c('noir'), 0, K.o(5)) + K.p(`M-40 ${y + 15}H278`, 'none', bl(4, 'stroke-dasharray="2 12"'))).join('') + K.p('M-40 132H272M-40 198H272M-40 1218H272M-40 1284H272', 'none', bl(5)));
    s += K.decor(K.g(148, 88, K.p('M0 34C-6 10 -6 -10 0 -34C6 -10 6 10 0 34M0 20C-20 18 -40 4 -44 -20C-20 -18 -4 -4 0 20C4 -4 20 -18 44 -20C40 4 20 18 0 20M0 34C-24 40 -56 34 -76 12C-48 6 -20 14 0 34C20 14 48 6 76 12C56 34 24 40 0 34', 'none', bl(4))));
    // Le titre court le long du dos, de bas en haut ; le ver le traverse.
    // (« Le ver » est en « décor » : la police a de si grands talus que le contrôle le croit hors de la page ; ses lettres vont de 70 à 176.)
    s += `<g transform="translate(124 1196) rotate(-90)">${K.decor(K.t(0, 0, 'Le ver', 148, { a: 'start', f: blanc, ls: 49 }))}</g><g transform="translate(230 1196) rotate(-90)">${K.t(4, 0, 'dans la bibliothèque', 59, { a: 'start', f: blanc })}</g>`;
    // L'étiquette de rangement : le numéro, et cinq trous de ver.
    s += K.avec(rug, K.r(50, 1312, 196, 166, iv, 0, K.o(6))) + K.t(148, 1364, K.n, 56, {}) + K.points(88, 1438, { pas: 30, signe: (x, y, p) => K.ov(x, y, 10, 12.5, p ? e : 'none', K.o(3.4)) });
    // Le ver : un corps d'anneaux et une tête à lunettes. d : le chemin.
    const ver = (P, tete, z = 1) => K.p(K.courbe(P), 'none', K.o(38 * z)) + K.p(K.courbe(P), 'none', K.o(28 * z, '', K.nb ? '#fff' : iv)) + K.p(K.courbe(P), 'none', `stroke="${e}" stroke-width="${28 * z}" stroke-dasharray="2.6 ${n(13 * z)}"`) + K.g(...tete.slice(0, 2), K.ro(0, 0, 25, K.nb ? '#fff' : iv, K.o(5)) + K.ro(-8, -6, 9, '#fff', K.o(3.4)) + K.ro(12, -6, 9, '#fff', K.o(3.4)) + K.ro(-6, -5, 3.4, e, '') + K.ro(14, -5, 3.4, e, '') + K.p('M-4 11Q6 19 15 9', 'none', K.o(3.4)) + K.p('M-12 -24Q-16 -38 -26 -40M8 -25Q10 -38 20 -42', 'none', K.o(3.4)), z);
    const trou = (x, y, z = 1) => K.ov(x, y, 25 * z, 21 * z, K.nb ? '#222' : '#0c0908', K.o(3));
    s += trou(214, 250) + ver([[214, 250], [236, 226], [272, 224], [292, 250], [300, 288], [332, 298]], [344, 292]);
    // La consigne et l'exemple, vus d'en haut.
    s += K.consigne(312, 46, 672, 158, { F: B, z: 31, lh: 1.22 });
    const haut = (x, t, w) => K.r(x - 76, 238, 152, 92, iv, 0, '') + K.p(K.suite(17, i => `M${n(x - 64 + i * 8)} 240V326`).join(''), 'none', K.o(1.1)) + K.p(`M${x - 76} 236V328Q${x} 358 ${x + 76} 328V236`, 'none', K.o(9)) + K.r(x - 66, 262, 56, 34, iv, 4, '') + K.t(x - 38, 279, 'fin', 28, { F: B }) + K.r(x - 10, 262, 78, 34, iv, 4, '') + K.t(x + 29, 279, 'début', 28, { F: B }) + K.t(x, 377, t, 28, {});
    s += K.g(66, 0, haut(394, 1) + haut(552, 2) + K.p('M462 312H485', 'none', K.o(13, '', K.nb ? '#111' : c('rouge'))) + K.p('M462 312H485', 'none', K.o(4, 'stroke-dasharray="1 8"', iv)));
    s += K.txt(716, 222, 268, 172, `Vus d’en haut, dos vers toi. Du début du ${g(1)} à la fin du ${g(2)}, il n’a percé que deux couvertures !`, { F: B, z: 27, lh: 1.18, v: 'center' });
    // Le meuble noir, et ses six rayons.
    const X = 306, W = 678, Y = 412, H = 152; s += K.avec(rug, K.r(X, Y, W, 6 * H + 18, c('noir'), 0, K.o(8)));
    const taille = [[60, 118], [55, 106], [64, 124], [57, 112], [62, 121], [54, 102], [59, 115]];
    const livre = (w, h, [t, l, inv], k) => K.g(0, 0, K.r(-w / 2, -h / 2, w, h, iv, 0, K.o(3.4)) + (k % 3 === 0 ? K.p(`M${-w / 2} ${-h / 2 + 9}h${w}M${-w / 2} ${-h / 2 + 15}h${w}`, 'none', K.o(3)) : k % 3 === 1 ? K.p(`M${-w / 2 + 8} ${-h / 2 + 10}h${w - 16}`, 'none', K.o(5, 'stroke-dasharray="1 9"')) : K.p(K.suite(6, i => `M${-w / 2 + 4 + i * (w - 8) / 5} ${-h / 2 + 3}v11`).join(''), 'none', K.o(3))) + K.t(0, h / 2 - 58 - (h - 100) * .3, l, 43, {}) + K.p(`M${-w / 2 + 8} ${h / 2 - 34}h${w - 16}`, 'none', K.o(2.4)) + K.t(0, h / 2 - 18, t, 24, { F: G }), 1, inv ? 180 : 0);
    s += R.map(([L, [p, a, q, b]], r) => { const y = Y + r * H + 138; let x = X + 74; const Q = L.map((l, i) => { const [w, h] = taille[(r * 4 + i * 3) % 7]; x += w + 4; return [x - w / 2, w, h]; }), T = troues(R[r])[0];
      return K.r(X, y, W, 14, K.nb ? '#fff' : iv, 0, K.o(3)) + K.p(`M${X + 8} ${y + 7}H${X + W - 8}`, 'none', K.o(1.6, 'stroke-dasharray="46 9 20 12"')) + K.ro(X + 38, y - 66, 24, K.nb ? '#111' : c('rouge'), '') + K.t(X + 38, y - 65, r + 1, 28, { f: iv }) + Q.map(([u, w, h], i) => K.g(u, y - 2 - h / 2, livre(w, h, L[i], r + i))).join('')
        + K.g(X + 356, y - 112, K.p('M0 0H308V92H0L-13 46Z', iv, K.o(3)) + K.txt(8, 0, 300, 92, `de la ${p} page du <b style="font:400 25px 'Gravitas One'">${a}</b><br>à la ${q} page du <b style="font:400 25px 'Gravitas One'">${b}</b>`, { F: B, z: 28, lh: 1.32, v: 'center' }))
        + K.corr((() => { const pos = (k) => { const i = k >> 1; return Q[i][0] + (k % 2 ? 1 : -1) * (Q[i][1] / 2 - 5); }, u = pos(place(L, p, a)), v = pos(place(L, q, b)); return K.p(`M${n(u)} ${y - 38}H${n(v)}`, 'none', K.o(9, '', K.nb ? '#555' : K.ROUGE)) + K.ro(v, y - 38, 8, K.nb ? '#555' : K.ROUGE, '') + K.r(Q[T][0] - Q[T][1] / 2, y - 2 - Q[T][2], Q[T][1], Q[T][2], 'none', 0, K.rouge); })()); }).join('');
    // Les cases : six ex-libris.
    s += K.cases(1394, { x: 645, cote: 88, jeu: 28, rx: 0, marque: 26, dessin: (x, y, t) => K.r(x, y, t, t, iv, 0, K.o(6)) + K.r(x + 7, y + 7, t - 14, t - 14, 'none', 0, K.o(1.6)), z: 52 });
    return s + K.pied({ F: B, z: 21 }); },
  etapes: ['Un livre debout, dos vers toi, finit à gauche et commence à droite. De la première page du 1 à la dernière du 3, il n’y a donc que le tome 2 : F.', 'Étagères 5 et 6 : le livre à l’envers commence à gauche et finit à droite. Le ver part de la fin du 2 et ne troue que le 3 ; puis, parti du 1, il traverse tout le 3.', 'Deux cents pages d’un coup : un vrai festin.'] };

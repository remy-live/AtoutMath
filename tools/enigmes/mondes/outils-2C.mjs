// LES TRACÉS QUE PLUSIEURS PAGES DU LOT 2C PARTAGENT (3, 9, 15… 57). Rien qui ait un air à soi : le décor reste dans chaque page.
/** Des aplats sans contour ; sur la photocopie, où presque tout devient blanc, c'est le contour qui les dessine. e : son épaisseur ; g : le gris de la photocopie. */
export const aplats = (K, e = 3) => { const nb = K.nb, r = 'stroke="none"', t = nb ? K.o(e) : r; return { rien: r,
  F: (d, f, g = '#ffffff', q = '') => K.p(d, nb ? g : f, nb ? t : r + ' ' + q), R: (x, y, z, f, g = '#ffffff', q = '') => K.ro(x, y, z, nb ? g : f, nb ? t : r + ' ' + q), V: (x, y, a, b, f, g = '#ffffff', q = '') => K.ov(x, y, a, b, nb ? g : f, nb ? t : r + ' ' + q),
  T: (d, z, f, g = '#ffffff') => (nb ? K.p(d, 'none', K.o(z + e * 2)) : '') + K.p(d, 'none', K.o(z, '', nb ? g : f)), Q: (x, y, w, h, f, rx = 0, g = '#ffffff') => K.r(x, y, w, h, nb ? g : f, rx, t),
  /** Un détail au trait : la couleur donnée, ou l'encre sur la photocopie. */
  D: (d, z, f, g = '#111111', q = '') => K.p(d, 'none', K.o(z, q, nb ? g : f)) }; };
/** Une spirale : n tours, du centre jusqu'au rayon r. */
export const spirale = (r, n, a0 = 0, r0 = 0) => { const P = []; for (let a = 0; a <= n * 2 * Math.PI; a += .22) { const q = r0 + (r - r0) * a / (n * 2 * Math.PI); P.push([(q * Math.cos(a + a0)).toFixed(1), (q * Math.sin(a + a0)).toFixed(1)]); } return 'M' + P.map(p => p.join(' ')).join('L'); };
/** Tourner ou déplacer un seul tracé : l'attribut à glisser dans la balise. */
export const pose = (s, t) => `<g transform="${t}">${s}</g>`;

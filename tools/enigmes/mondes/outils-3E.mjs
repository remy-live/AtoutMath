// LES TRACÉS DU LOT 3E (pages 42 à 51 du livre dès 5 ans). Rien ici qui ait un air à soi : le décor et les personnages restent dans chaque page.
/** Des formes cernées d'un trait. e : son épaisseur ; g : le gris de la photocopie (blanc d'ordinaire). */
export const traits = (K, e = 5, enc = null) => { const nb = K.nb, E = nb ? '#111111' : enc || K.encre, o = (q = '', z = e) => K.o(z, q, E), c = (f, g = '#ffffff') => nb ? g : f; return { rien: 'stroke="none"', o,
  F: (d, f, g, q = '') => K.p(d, c(f, g), o(q)), R: (x, y, r, f, g) => K.ro(x, y, r, c(f, g), o()), V: (x, y, a, b, f, g) => K.ov(x, y, a, b, c(f, g), o()), Q: (x, y, w, h, f, rx = 0, g) => K.r(x, y, w, h, c(f, g), rx, o()),
  /** Un boudin : un trait épais, cerné. */
  T: (d, z, f, g) => K.p(d, 'none', K.o(z + 2 * e, '', E)) + K.p(d, 'none', K.o(z, '', c(f, g))),
  /** Un détail au trait. */
  D: (d, z = e, f = E, g = '#111111', q = '') => K.p(d, 'none', K.o(z, q, c(f, g))),
  /** Une tache de couleur, sans cerne : elle disparaît de la photocopie. */
  S: (d, f, q = '') => nb ? '' : K.p(d, f, 'stroke="none" ' + q) }; };
/** Des aplats sans contour ; sur la photocopie, c'est le contour qui les dessine. */
export const aplats = (K, e = 3) => { const nb = K.nb, r = 'stroke="none"', t = nb ? K.o(e) : r, c = (f, g = '#ffffff') => nb ? g : f; return { rien: r,
  F: (d, f, g, q = '') => K.p(d, c(f, g), nb ? t : r + ' ' + q), R: (x, y, z, f, g) => K.ro(x, y, z, c(f, g), t), V: (x, y, a, b, f, g) => K.ov(x, y, a, b, c(f, g), t), Q: (x, y, w, h, f, rx = 0, g) => K.r(x, y, w, h, c(f, g), rx, t),
  T: (d, z, f, g = '#ffffff') => (nb ? K.p(d, 'none', K.o(z + e * 2)) : '') + K.p(d, 'none', K.o(z, '', nb ? g : f)), D: (d, z, f, g = '#111111', q = '') => K.p(d, 'none', K.o(z, q, nb ? g : f)), S: (d, f, q = '') => nb ? '' : K.p(d, f, r + ' ' + q) }; };
/** La flèche qui mène des cases aux trois petits dessins : elle dit « et alors, c'est quoi ? » */
export const versQuoi = (K, x, y, l = 40, f = K.encre, e = 8) => K.p(`M${x} ${y}h${l}m-${l * .38} ${-l * .38}l${l * .38} ${l * .38}l${-l * .38} ${l * .38}`, 'none', K.o(e, '', f));
/** Celui à qui il faut exactement une réponse. */
export const seul = (L, quoi) => { if (L.length !== 1) throw new Error(L.length + ' réponses pour ' + quoi); return L[0]; };

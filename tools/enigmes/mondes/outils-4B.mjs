// LES OUTILS DU LOT 4-B (pages 13 à 24 des pages de classe) : l'aplat qui se cerne tout seul sur la photocopie, et trois tracés que plusieurs pages emploient.
export { boucle, boules, caillou, doux, oval, piste, rect } from './outils-2F.mjs';
const RIEN = 'stroke="none"';
/** Les aplats d'une page. En couleurs : la forme, avec ou sans trait (o.trait) ; sur la photocopie : blanche (ou le gris donné), toujours cernée d'encre.
 *  F un tracé, R un rond, V un ovale, Q un rectangle, T un tube (un trait épais, cerné), L un trait à l'encre, D ce qui ne paraît qu'en couleurs. */
export const aplats = (K, o = {}) => { const nb = K.nb, t = (e) => nb ? K.o(e ?? o.nb ?? 3.4) : o.trait ? K.o(e ?? o.trait) : e ? K.o(e) : RIEN, f = (c, g) => nb ? g : c;
  return { rien: RIEN, F: (d, c, g = '#ffffff', e) => K.p(d, f(c, g), t(e)), R: (x, y, r, c, g = '#ffffff', e) => K.ro(x, y, r, f(c, g), t(e)), V: (x, y, a, b, c, g = '#ffffff', e) => K.ov(x, y, a, b, f(c, g), t(e)), Q: (x, y, w, h, c, rx = 0, g = '#ffffff', e) => K.r(x, y, w, h, f(c, g), rx, t(e)),
    T: (d, e, c, g = '#ffffff') => (nb || o.trait ? K.p(d, 'none', K.o(e + 2 * (nb ? o.nb ?? 3.4 : o.trait))) : '') + K.p(d, 'none', K.o(e, '', f(c, g))), L: (d, e = 4, c = K.encre, g = '#111111', q = '') => K.p(d, 'none', K.o(e, q, f(c, g))), D: (s) => nb ? '' : s }; };
/** Des lettres une à une, chacune penchée et haussée à sa façon. L : [[lettre, x, y, angle, taille?], …] ; o : comme K.t, plus dessous: { f, e, dx, dy } une ombre franche. */
export const semees = (K, L, z, o = {}) => (o.dessous ? K.decor(L.map(([c, x, y, a, k]) => K.g(x + (o.dessous.dx ?? 6), y + (o.dessous.dy ?? 7), K.t(0, 0, c, z * (k || 1), { ...o, f: o.dessous.f, halo: o.dessous.f, he: o.dessous.e ?? o.he }), 1, a)).join('')) : '') + L.map(([c, x, y, a, k]) => K.g(x, y, K.t(0, 0, c, z * (k || 1), o), 1, a)).join('');
/** Un texte posé sur une courbe. nom : unique dans la page ; d : le tracé ; o : comme K.t. */
export const courbe = (K, nom, d, s, z, o = {}) => { const id = K.def(nom, i => `<path id="${i}" d="${d}"/>`), t = K.t(0, 0, '@', z, o); return t.replace(/ x="0" y="0"/, '').replace('dominant-baseline="central"', '').replace('>@<', `><textPath href="#${id}" startOffset="${o.de ?? '50%'}">${s}</textPath><`); };

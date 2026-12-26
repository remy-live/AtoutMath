// LA FAMILLE B de la suite : ses dessins qui peuvent resservir (page 28).
/** Un tube blanc cerné : une branche, un os, un tuyau. e : son épaisseur ; c : le trait. */
export const tube = (K, d, e = 12, c = 3) => K.p(d, 'none', K.o(e)) + `<path d="${d}" fill="none" stroke="#fff" stroke-width="${e - 2 * c}" stroke-linecap="round" stroke-linejoin="round"/>`;
/** Le crocodile, de profil : le museau plein de dents, les yeux en bosse, la crête. Celui des petits dessins, vu d'en haut, passait pour un lézard. (0, 0) au milieu, 96 de large, 48 de haut. */
export const crocodile = (K) => K.p('M-48 6C-42 -2 -32 -3 -22 -5C-20 -18 -6 -19 -3 -8L4 -15L9 -7L16 -14L21 -6L28 -11L31 -3C40 0 46 8 48 18C40 18 34 17 28 16V28H16V19H0V28H-12V18C-24 17 -36 18 -46 14Z', '#fff', K.o(3)) + K.p('M-46 9H-18M-42 9l3.5 6l3.5 -6l3.5 6l3.5 -6l3.5 6l3.5 -6', 'none', K.o(2.2)) + K.ro(-13, -9, 2.6, K.encre, '') + K.ro(-43, 2, 1.4, K.encre, '') + K.p('M2 2h4M14 4h4M26 6h4M8 9h4M20 11h4', 'none', K.o(2.4));

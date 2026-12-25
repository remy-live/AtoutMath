// CE QUE PARTAGENT LES PAGES 63 À 72 : les signes d'un exemple (oui, non, une flèche ronde), et un trait de couleur qui reste lisible à la photocopie.
/** Oui ou non : une coche ou une croix dans un rond. Jamais de vert ni de rouge pour le dire. */
export const signe = (K, x, y, oui, r = 19) => K.g(x, y, K.ro(0, 0, r, '#fff', K.o(2.8)) + (oui ? K.p(`M${-r * .44} ${r * .04}l${r * .3} ${r * .38}l${r * .58} ${-r * .78}`, 'none', K.o(4.2)) : K.p(`M${-r * .38} ${-r * .38}l${r * .76} ${r * .76}M${r * .38} ${-r * .38}l${-r * .76} ${r * .76}`, 'none', K.o(4.2))));
/** Le corail d'un trait qui montre (noir sur la photocopie). */
export const vif = (K, e = 4, q = '') => `stroke="${K.nb ? '#111' : '#e8503b'}" stroke-width="${e}" stroke-linejoin="round" stroke-linecap="round" ${q}`;
/** Un trait, un arc, terminé par une pointe : d est le chemin, (x, y) la pointe, a sa direction en degrés (0 : vers la droite). */
export const pointe = (K, x, y, a, z = 12, c = null) => { const q = b => [x - z * Math.cos((a + b) * Math.PI / 180), y - z * Math.sin((a + b) * Math.PI / 180)]; return K.poly([[x, y], q(28), q(-28)], c || K.encre, `stroke="${c || K.encre}" stroke-width="1.5" stroke-linejoin="round"`); };
/** Une grande flèche creuse, de gauche à droite : « devient ». */
export const devient = (K, x, y, l = 46, h = 30) => K.poly([[x, y - h * .22], [x + l * .55, y - h * .22], [x + l * .55, y - h * .5], [x + l, y], [x + l * .55, y + h * .5], [x + l * .55, y + h * .22], [x, y + h * .22]], '#fff', K.o(2.8));
export const pt = (x, y, r, a) => [x + r * Math.cos(a * Math.PI / 180), y + r * Math.sin(a * Math.PI / 180)];

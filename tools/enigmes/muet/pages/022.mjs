// CEUX QUI VOLENT — trier, puis lire dans l’ordre. Le piège : le manchot a des ailes, le kangourou saute, l’hélicoptère n’est pas un animal.
const PASSAGERS = [['turtle', 'R', 0], ['airplane', 'P', 1], ['bicycle', 'A', 0], ['penguin', 'O', 0], ['butterfly', 'L', 1], ['kangaroo', 'I', 0], ['snail', 'S', 0], ['bat', 'U', 1], ['automobile', 'T', 0], ['honeybee', 'M', 1], ['crab', 'N', 0], ['helicopter', 'E', 1]]; // dessin, lettre, vole ?
const NOMS = { airplane: 'l’avion', butterfly: 'le papillon', bat: 'la chauve-souris', honeybee: 'l’abeille', helicopter: 'l’hélicoptère' }, L = 200, H = 124;
const nuage = (K, x, y, k, o) => K.g(x, y, K.p('M-86 0C-118 0 -118 -42 -84 -42C-82 -82 -28 -88 -14 -60C8 -84 58 -74 58 -40C94 -42 98 0 70 0Z', '#fff', o), k);
// un billet : l’image à gauche, la lettre sur le talon, deux encoches à la pliure
const billet = (K, x, y, i) => K.tache(x + L / 2, y + H - 3, 88, i, 10) + K.p(`M${x + 12} ${y}H${x + 124}a10 10 0 0 0 20 0H${x + L - 12}q12 0 12 12V${y + H - 12}q0 12 -12 12H${x + 144}a10 10 0 0 0 -20 0H${x + 12}q-12 0 -12 -12V${y + 12}q0 -12 12 -12Z`, '#fff', K.o(3.2)) + K.li(x + 134, y + 19, x + 134, y + H - 19, 2.2, 'stroke-dasharray="1 8"');
export default { nom: 'La salle d’embarquement', reponse: 'PLUME', dur: 2, maths: ['trier', 'ordre de lecture'], h: 556, source: 'enfants 23',
  intro: 'Grand départ, au bout de la piste. Certains passagers vont pourtant rester au sol.', pouce: 'Le manchot a de jolies ailes. S’envole-t-il pour autant ?',
  verifier: () => { const V = PASSAGERS.filter(q => q[2]); if (V.length !== 5 || V.some(q => !NOMS[q[0]])) throw new Error('cinq cases, cinq qui volent'); return V.map(q => q[1]).join(''); },
  marque: (K) => nuage(K, 2, 15, .27, K.o(2.4 / .27)),
  decor: (K) => K.ro(52, -206, 78, K.c('jaune'), 'stroke="none"') + nuage(K, 92, -236, .62, K.o(3.4 / .62))
    // la tour de contrôle
    + K.poly([[-74, 0], [-58, -168], [-8, -168], [8, 0]], '#fff', K.o(4)) + K.hach([[-26, -168], [-8, -168], [8, 0], [-18, 0]], 5) + K.poly([[-64.7, -98], [-61.4, -132], [-4.6, -132], [-1.4, -98]], K.c('rouge'), K.o(3.4)) + K.p('M-46 0V-36A13 13 0 0 1 -20 -36V0', '#fff', K.o(3.4))
    + K.poly([[-78, -168], [12, -168], [30, -222], [-96, -222]], '#fff', K.o(4)) + K.p('M-55 -168L-64 -222M-33 -168V-222M-11 -168L-2 -222', 'none', K.o(3)) + K.r(-104, -236, 142, 14, '#fff', 4, K.o(4)) + K.p('M-76 -236C-70 -256 4 -256 10 -236Z', '#fff', K.o(4)) + K.p('M-33 -251V-290M-45 -278H-21M-41 -266H-25', 'none', K.o(3)) + K.ro(-33, -293, 5, K.c('rouge'), K.o(2.6))
    // la manche à air
    + K.li(112, 0, 112, -128, 4) + K.p('M112 -128L112 -96L158 -106V-120Z', '#fff', K.o(3.4)) + K.poly([[126, -125.6], [126, -99], [142, -102.6], [142, -123]], K.c('rouge'), K.o(2.6)) + K.touffe(74, 0) + K.touffe(142, 0),
  dessin: (K) => PASSAGERS.map(([n, l, v], i) => { const x = (i % 3) * 220, y = 6 + Math.floor(i / 3) * 142; return billet(K, x, y, i) + K.ico(n, x + 68, y + (n === 'turtle' ? 52 : 62), 96) + K.t(x + 168, y + 66, l, 44, { w: 800 }) + (v ? K.entoure(x + 168, y + 64, 29) : K.corr(K.p(`M${x + 146} ${y + 86}L${x + 190} ${y + 42}`, 'none', `stroke="${K.ROUGE}" stroke-width="4" stroke-linecap="round" opacity=".55"`))); }).join(''),
  etapes: ['On barre les billets de ceux qui ne volent pas. Le manchot a des ailes, mais il nage ; le kangourou saute, puis il retombe.', `Il en reste cinq, à lire comme un texte : ${PASSAGERS.filter(q => q[2]).map(q => `${NOMS[q[0]]} (${q[1]})`).join(', ')}.`] };

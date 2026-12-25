// LES CUBES À LETTRES — chercher avec méthode, et les mots des mathématiques. Aucune case ne sert deux fois : il reste trois cubes, pas un de plus.
import { planche } from './outils.mjs';
const G = ['SDIZAINE', 'CTIERSLC', 'URAYONIE', 'BUDEMITR', 'EANGLERC', 'RSOMMEEL', 'LOSANGEE'], MOTS = ['ANGLE', 'CERCLE', 'CUBE', 'DEMI', 'DIZAINE', 'LITRE', 'LOSANGE', 'RAYON', 'SOMME', 'TIERS'], NX = 8, NY = 7;
const TOUS = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];
/** Un mot ne doit être qu'à un seul endroit, dans les huit sens ; et il va vers la droite ou vers le bas. */
const ou = (m) => { const o = []; for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) for (const [a, b] of TOUS) if ([...m].every((c, i) => G[y + b * i]?.[x + a * i] === c)) o.push([x, y, a, b]); if (o.length !== 1 || o[0][2] < 0 || o[0][3] < 0 || o[0][2] + o[0][3] > 1) throw new Error(m + ' : ' + JSON.stringify(o)); return o[0]; };
const barre = () => { const B = new Set(); for (const m of MOTS) { const [x, y, a, b] = ou(m); [...m].forEach((_, i) => { const c = (x + a * i) + ',' + (y + b * i); if (B.has(c)) throw new Error('case prise deux fois'); B.add(c); }); } return B; };
export default { nom: 'Les cubes à lettres', reponse: 'SUR', etoiles: 2, niveau: 'CM1', maths: ['chercher avec méthode', 'vocabulaire des maths'], h: 590,
  phrase: 'Barre les dix mots de la liste : ils vont vers la droite ou vers le bas. Lis, de haut en bas, les trois lettres qui restent.', pouce: 'Commence par les plus longs, DIZAINE et LOSANGE, et par la lettre rare : le Z.',
  verifier: () => { const B = barre(); return G.map((l, y) => [...l].filter((_, x) => !B.has(x + ',' + y)).join('')).join(''); },
  dessin: (K) => { const a = 57, x0 = 16, y0 = 16, B = barre(), P = (x, y) => [x0 + (x + .5) * a, y0 + (y + .5) * a];
    const cube = (c, x, y) => { const [X, Y] = P(x, y), u = a / 2 - 2; return K.r(X - u, Y - u, 2 * u, 2 * u, K.ci((x * 2 + y * 3) % 7), 8, K.o(2.6)) + K.r(X - u + 7, Y - u + 7, 2 * u - 14, 2 * u - 14, '#fff', 5, K.o(1.8)); };
    const boite = K.r(2, 2, NX * a + 28, NY * a + 28, K.c('bois2'), 10, K.o(3.6)) + K.r(x0 - 3, y0 - 3, NX * a + 6, NY * a + 6, K.c('bois'), 4, K.o(2.4));
    const xl = 496, liste = K.p(`M${xl} 14Q${xl + 70} 6 636 14L634 412Q${xl + 70} 420 ${xl + 2} 412Z`, K.c('creme'), K.o(3)) + K.ro(567, 22, 6, K.c('rouge'), K.o(2.4)) + MOTS.map((m, i) => K.t(xl + 15, 58 + i * 37, m, 24, { a: 'start', w: 700 }) + K.corr(K.li(xl + 10, 58 + i * 37, 628, 58 + i * 37, 3))).join('');
    return boite + G.map((l, y) => [...l].map((c, x) => cube(c, x, y)).join('')).join('') + K.corr(MOTS.map(m => { const [x, y, dx, dy] = ou(m), n = m.length - 1; return `<path d="M${P(x, y).join(' ')}L${P(x + dx * n, y + dy * n).join(' ')}" stroke="${K.nb ? '#b5b5b5' : '#ffd95e'}" stroke-width="32" stroke-linecap="round" fill="none"/>`; }).join('')) + G.map((l, y) => [...l].map((c, x) => K.t(P(x, y)[0], P(x, y)[1] + 1, c, 34, { w: 800 }) + (B.has(x + ',' + y) ? '' : K.entoure(...P(x, y), 25, 7))).join('')).join('') + liste
      // l'étagère aux jouets, sous la boîte
      + planche(K, 2, 556, 636, 24, 5, 'bois2') + K.ico('nesting-dolls', 70, 503, 112) + K.ico('teddy-bear', 190, 498, 122) + K.ico('locomotive', 325, 504, 116) + K.ico('sailboat', 452, 500, 112) + K.ico('robot', 572, 501, 112); },
  etapes: ['On cherche d’abord les mots longs : DIZAINE est sur la première ligne, LOSANGE sur la dernière.', 'CUBE, LITRE et CERCLE descendent ; les autres mots vont vers la droite.', 'Quand les dix mots sont barrés, il reste trois cubes : S, puis U, puis R.'] };

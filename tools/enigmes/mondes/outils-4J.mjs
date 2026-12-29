// LES OUTILS DU LOT J des pages de classe (109 à 120) : le pinceau et les tracés des lots voisins, réunis ici, et deux ou trois gestes à nous. Le décor et les personnages restent dans chaque page.
import { alea, n1, suite } from './kit.mjs'; import { boules } from './outils-2F.mjs';
export { alea, n1, suite }; export { boucle, boules, caillou, doux, oval, piste, rect } from './outils-2F.mjs'; export { feuille, souple, tache } from './outils-2A.mjs'; export { coeur } from './outils-3D.mjs';
export { RIEN, etoile, festons, pinceau, semis, surCourbe } from './outils-4F.mjs'; export { brins, casesA, oeil } from './outils-4G.mjs';
/** Un nuage de boules d'un seul contour : l'union cernée, puis son aplat (sinon on voit chaque rond). f : son aplat ; e : son trait. */
export const nuage = (K, B, f, e = 4, trait = K.encre) => K.p(boules(B), trait, K.o(2 * e, '', trait)) + K.p(boules(B), f, 'stroke="none"');
/** Une flèche simple, de (x, y) à (X, Y). */
export const fleche = (K, x, y, X, Y, e = 5, k = 13, f = K.encre) => { const a = Math.atan2(Y - y, X - x), q = (b) => `${n1(X - k * Math.cos(a + b))} ${n1(Y - k * Math.sin(a + b))}`; return K.p(`M${n1(x)} ${n1(y)}L${n1(X)} ${n1(Y)}M${q(.62)}L${n1(X)} ${n1(Y)}L${q(-.62)}`, 'none', K.o(e, '', f)); };

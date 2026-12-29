// LES OUTILS DU CHAPITRE 20 DU LIVRE DE SIXIÈME, « Motifs et programmes » (pages 191 à 200) : les trois instructions de base (avancer, tourner à droite, tourner à gauche), leur dessin et leur exécution, et le crayon des dix pages.
// UN PROGRAMME est une chaîne de signes : « A » avance d'une case, « D » tourne à droite, « G » tourne à gauche ; « A3 » avance de trois. C'est la même chaîne qu'on dessine et qu'on exécute : verifier() fait marcher ce que l'élève a sous les yeux.
import { n1, suite } from './kit.mjs';
export { RIEN, crayon, signes } from './outils-5-12.mjs'; export { boucle, boules, caillou, doux, oval, rect } from './outils-2F.mjs'; export { coeur, etoile, semis } from './outils-3D.mjs';
import { RIEN } from './outils-5-12.mjs';
export { n1, suite };
/** Le seul élément de L qui vérifie f ; sinon, l'énigme est fausse. */
export const seul = (L, f, quoi = 'réponse') => { const R = L.filter(f); if (R.length !== 1) throw new Error(`${quoi} : ${R.length} possibles`); return R[0]; };
/** Une chaîne d'instructions, une par une : « A3DAG » → ['A3', 'D', 'A', 'G']. */
export const pas = (s) => s.replace(/\s/g, '').match(/[ADG]\d*/g) || [];
/** Les quatre sens : 0 vers le haut, puis dans le sens des aiguilles. */
export const SENS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
/** Fait marcher un programme sur un quadrillage (y descend). Rend { x, y, d, cases : toutes les cases traversées, départ compris, tours : l'état après chaque instruction }. libre(x, y, X, Y) : peut-on passer de la première case à la seconde ? Sinon, { bute: vrai }. */
export const marche = (prog, dep, libre = () => true) => { let { x, y, d } = dep; const cases = [[x, y]], tours = []; for (const p of Array.isArray(prog) ? prog : pas(prog)) { if (p[0] === 'D') d = (d + 1) % 4; else if (p[0] === 'G') d = (d + 3) % 4; else for (let i = 0; i < +(p.slice(1) || 1); i++) { const X = x + SENS[d][0], Y = y + SENS[d][1]; if (!libre(x, y, X, Y)) return { x, y, d, cases, tours, bute: true }; x = X; y = Y; cases.push([x, y]); } tours.push([x, y, d]); } return { x, y, d, cases, tours, bute: false }; };
/** Une instruction, dessinée autour de (0, 0) dans un carré de côté c. AVANCER : une flèche droite (et son nombre). TOURNER : un pivot, un quart de cercle et sa pointe : on tourne sur place, d'un quart de tour, et l'on n'avance pas. */
export const instruction = (K, p, c = 76, f = K.encre) => { const e = c * .115, o = K.o(e, '', f); if (p[0] === 'A') { const n = p.slice(1), X = n ? -c * .2 : 0, q = c * .17; return K.p(`M${n1(X)} ${n1(c * .3)}V${n1(-c * .27)}M${n1(X - q)} ${n1(-c * .08)}L${n1(X)} ${n1(-c * .29)}L${n1(X + q)} ${n1(-c * .08)}`, 'none', o) + (n ? K.t(c * .2, c * .02, n, c * .66, { w: 800, f, F: K.P.chiffre }) : ''); }
  const m = p[0] === 'D' ? 1 : -1, R = c * .46, x = -m * c * .22, y = c * .24, q = c * .16; return K.ro(x, y, c * .1, f, RIEN) + K.p(`M${n1(x)} ${n1(y - R)}A${n1(R)} ${n1(R)} 0 0 ${m > 0 ? 1 : 0} ${n1(x + m * R)} ${n1(y)}`, 'none', o) + K.p(`M${n1(x + m * (R - q))} ${n1(y - q * .75)}L${n1(x + m * R)} ${n1(y + q * .28)}L${n1(x + m * (R + q))} ${n1(y - q * .95)}`, 'none', o); };
/** Une pastille : un rond, une lettre ou un numéro. */
export const pastille = (K, x, y, s, r = 27, z = 40, o = {}) => K.ro(x, y, r, o.f || '#ffffff', K.o(o.e || 4, '', o.c || K.encre)) + K.t(x, y + (o.dy ?? 1), s, z, { w: o.w || 700, F: o.F, f: o.ft });

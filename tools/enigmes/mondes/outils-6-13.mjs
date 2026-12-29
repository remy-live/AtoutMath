// LES OUTILS DU CHAPITRE 13 DU LIVRE DE SIXIÈME, « Horaires et durées » (pages 121 à 130) : compter le temps en minutes entières, l'écrire à la française, et dessiner un cadran dont les aiguilles disent vrai.
// TOUT Y EST EN MINUTES DEPUIS MINUIT : jamais « 1,30 » ni « 2,75 » dans un calcul, c'est l'erreur que le chapitre combat. Une durée et un horaire sont le même nombre ; seule leur écriture change.
import { n1, suite } from './kit.mjs'; import { RIEN } from './outils-5-16.mjs';
export { alea, n1, suite } from './kit.mjs'; export { RIEN, boucle, boules, caillou, casesA, courbe, crayon, doux, etoile, oval, part, rect, semis, seul, vers } from './outils-5-16.mjs';
/** Une heure et des minutes en minutes : H(9, 50) = 590. */
export const H = (h, m = 0) => h * 60 + m;
const E2 = (n) => String(n).padStart(2, '0'), I = '\u00a0';
/** Un horaire : « 9 h 05 », « 14 h ». `plein` : « 14 h 00 ». Après minuit, on repart de 0. */
export const horaire = (t, plein) => { const T = ((t % 1440) + 1440) % 1440, h = Math.floor(T / 60), m = T % 60; return `${h}${I}h${m || plein ? I + E2(m) : ''}`; };
/** Une durée : « 25 min », « 1 h 20 min », « 2 h ». */
export const duree = (d) => { const h = Math.floor(d / 60), m = d % 60; return [h ? `${h}${I}h` : '', m || !h ? `${m}${I}min` : ''].filter(Boolean).join(I); };
/** Un afficheur à chiffres : « 07:40 ». */
export const affiche = (t) => `${E2(Math.floor(t / 60) % 24)}:${E2(t % 60)}`;
/** Les deux aiguilles d'une heure, en degrés depuis le haut ; et l'heure (sur douze heures) qu'un élève y lit : la petite doit s'accorder avec la grande, sinon l'horloge est fausse. */
export const aiguilles = (t) => ({ petite: (t % 720) / 2, grande: (t % 60) * 6 });
export const lire = ({ petite, grande }) => { const m = Math.round(grande / 6) % 60, h = Math.round((petite - m / 2) / 30); if (Math.abs(petite - m / 2 - h * 30) > .01) throw new Error('la petite aiguille ne suit pas la grande'); return H((h + 12) % 12, m); };
/** Un cadran, centré en (x, y). o : { fond, bord, eb: son épaisseur, F, z: le corps des chiffres 12, 3, 6, 9, chiffres: false pour aucun, fn: leur couleur, f: les aiguilles, petites: les traits des minutes, lp: la longueur de la petite, libre: pas de trait sous les quatre chiffres, qu'on peut alors pousser au bord (k) } */
export const cadran = (K, x, y, r, t, o = {}) => { const { petite, grande } = aiguilles(t), f = o.f || K.encre, P = (a, k) => { const u = (a - 90) * Math.PI / 180; return `${n1(x + r * k * Math.cos(u))} ${n1(y + r * k * Math.sin(u))}`; }, z = o.z || 36;
  let s = K.ro(x, y, r, o.fond || '#ffffff', K.o(o.eb || 5, '', o.bord || K.encre));
  if (o.petites) s += K.p(suite(60, i => i % 5 ? `M${P(i * 6, .94)}L${P(i * 6, .89)}` : '').join(''), 'none', K.o(1.8, '', f));
  s += K.p(suite(12, i => o.libre && i % 3 === 0 ? '' : `M${P(i * 30, .94)}L${P(i * 30, i % 3 ? .82 : .87)}`).join(''), 'none', K.o(o.et || 4, '', f));
  if (o.chiffres !== false) s += [[12, 0], [3, 90], [6, 180], [9, 270]].map(([n, a]) => { const u = (a - 90) * Math.PI / 180, k = o.k || .64; return K.t(x + r * k * Math.cos(u), y + r * k * Math.sin(u) + z * .04, n, z, { F: o.F, w: o.w || 700, f: o.fn || f }); }).join('');
  return s + K.p(`M${P(grande + 180, .16)}L${P(grande, .8)}`, 'none', K.o(o.eg || 5.4, '', o.fg || f)) + K.p(`M${P(petite + 180, .14)}L${P(petite, o.lp || .47)}`, 'none', K.o(o.ep || 10, '', o.fp || f)) + K.ro(x, y, o.axe || r * .085, o.fp || f, RIEN); };
/** Une lettre dans un rond clair. */
export const jeton = (K, x, y, s, r = 30, o = {}) => K.ro(x, y, r, o.fond || '#ffffff', K.o(o.e || 4, '', o.bord || K.encre)) + K.t(x, y + (o.dy ?? r * .05), s, o.z || r * 1.45, { w: o.w || 700, F: o.F, f: o.f });
/** Trois signes de difficulté, dessinés par la page : dessin(plein). */
export const signes = (K, x, y, pas, dessin, vertical) => suite(3, i => K.g(x + (vertical ? 0 : i * pas), y + (vertical ? i * pas : 0), dessin(i < K.dur, i))).join('');
/** L'étiquette qui porte cette valeur, et elle seule : L = [[valeur, lettre], …]. */
export const lettreDe = (L, v, quoi = 'valeur') => { const R = L.filter(q => q[0] === v); if (R.length !== 1) throw new Error(`${quoi} ${v} : ${R.length} étiquettes`); return R[0][1]; };
export const exige = (c, m) => { if (!c) throw new Error(m); };

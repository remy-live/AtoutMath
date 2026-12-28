// LES OUTILS DU LOT 2A (pages 1, 7, 13… 55 du livre plus facile) : des courbes souples, des bords de timbre. Le décor, lui, reste dans chaque page.
import { alea, n1 } from './kit.mjs';
/** Une courbe souple qui passe par tous les points. ferme : elle revient au départ. t : la tension (0 = des droites, 1 = très ronde). */
export const souple = (P, ferme = false, t = 1) => { const n = P.length, a = (i) => ferme ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))]; let d = `M${n1(P[0][0])} ${n1(P[0][1])}`;
  for (let i = 0; i < (ferme ? n : n - 1); i++) { const [p, q, r, s] = [a(i - 1), a(i), a(i + 1), a(i + 2)]; d += `C${n1(q[0] + (r[0] - p[0]) / 6 * t)} ${n1(q[1] + (r[1] - p[1]) / 6 * t)} ${n1(r[0] - (s[0] - q[0]) / 6 * t)} ${n1(r[1] - (s[1] - q[1]) / 6 * t)} ${n1(r[0])} ${n1(r[1])}`; } return d + (ferme ? 'Z' : ''); };
/** Une tache : un rond de rayon r (ou une ellipse r × s) qui ondule. */
export const tache = (x, y, r, g = 1, o = {}) => { const q = alea(g), n = o.n || 9, v = o.v ?? .14; return souple(Array.from({ length: n }, (_, i) => { const a = (i + q(-.2, .2)) * 2 * Math.PI / n, k = 1 + q(-v, v); return [x + r * k * Math.cos(a), y + (o.s || r) * k * Math.sin(a)]; }), true); };
/** Le bord dentelé d'un timbre : des demi-ronds mangés tout autour de la boîte. */
export const timbre = (x, y, w, h, r = 6) => { const nx = Math.round(w / (r * 3)), ny = Math.round(h / (r * 3)), px = w / nx, py = h / ny, L = (n, p, dx, dy) => Array.from({ length: n }, () => `l${n1(dx * (p / 2 - r))} ${n1(dy * (p / 2 - r))}a${r} ${r} 0 0 0 ${n1(dx * 2 * r)} ${n1(dy * 2 * r)}l${n1(dx * (p / 2 - r))} ${n1(dy * (p / 2 - r))}`).join(''); return `M${n1(x)} ${n1(y)}${L(nx, px, 1, 0)}${L(ny, py, 0, 1)}${L(nx, px, -1, 0)}${L(ny, py, 0, -1)}Z`; };
/** Une feuille en amande, sa pointe en haut, de longueur l et de demi-largeur w, le pied en (0, 0). */
export const feuille = (l, w, k = .45) => `M0 0C${n1(-w * 1.3)} ${n1(-l * k * .6)} ${n1(-w)} ${n1(-l * .75)} 0 ${n1(-l)}C${n1(w)} ${n1(-l * .75)} ${n1(w * 1.3)} ${n1(-l * k * .6)} 0 0Z`;

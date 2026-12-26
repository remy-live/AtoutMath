// Des tracés partagés par les pages 111 à 120 : les cubes en perspective (112, 117) et les points d'un dé (115, 120).
const n = v => Math.round(v * 10) / 10, R3 = Math.sqrt(3) / 2;
/** Un point de l'espace, sur la feuille : x descend vers la droite, y vers la gauche, z monte ; c : le côté d'un cube. */
export const iso = (x, y, z, c) => [n((x - y) * c * R3), n((x + y) * c / 2 - z * c)];
/** Une face : la liste de ses coins → un chemin. */
export const face = (Q, c) => 'M' + Q.map(q => iso(...q, c).join(' ')).join('L') + 'Z';
/** Un cube posé en (x, y, z). F : [dessus, gauche, droite] ; t : l'attribut du trait. */
export const cube = (x, y, z, c, F, t) => `<path d="${face([[x, y + 1, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]], c)}" fill="${F[1]}" ${t}/><path d="${face([[x + 1, y, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x + 1, y, z + 1]], c)}" fill="${F[2]}" ${t}/><path d="${face([[x, y, z + 1], [x + 1, y, z + 1], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]], c)}" fill="${F[0]}" ${t}/>`;
/** Les cubes d'un tas, du plus loin au plus près. */
export const range = (T) => [...T].sort((a, b) => a[2] - b[2] || a[0] + a[1] - b[0] - b[1]);
/** Les points d'une face de dé, dans un carré de −1 à 1. t : tourner le 2, le 3 et le 6 d'un quart de tour. */
export const POINTS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]] };
export const points = (v, t = false) => t ? POINTS[v].map(([x, y]) => [-y, x]) : POINTS[v];
/** Un vrai dé ? (dessus, face avant gauche, face avant droite) : celles d'en face font 7, et 1, 2, 3 tournent à l'envers des aiguilles d'une montre, comme sur les dés du commerce. Un dé en miroir est refusé. */
export const vraiDe = (() => { const V = new Set(), va = (h, f, d) => { const k = `${h}${f}${d}`; if (V.has(k)) return; V.add(k); va(7 - d, f, h); va(7 - f, h, d); }; va(1, 2, 3); return (h, f, d) => V.has(`${h}${f}${d}`); })();

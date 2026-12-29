// LES OUTILS DU CHAPITRE 18 DU LIVRE DE SIXIÈME, « Cubes, solides et volumes » (pages 171 à 180) : les solides ronds, l'ombre d'un solide, les assemblages de cubes quelconques (une girafe, une arche, un morceau qui flotte), le pavé qu'on déplie, les trois vues.
// La perspective cavalière et les piles viennent du chapitre 14 de cinquième ; le crayon, du chapitre 16. Le décor reste dans chaque page.
import { n1, suite } from './kit.mjs'; import { poly } from './outils-5-14.mjs';
export { alea, lum, mele, n1, suite } from './kit.mjs'; export { nb } from './maths.mjs';
export { RIEN, boucle, boules, caillou, casesA, courbe, crayon, doux, etoile, oval, part, rect, semis, seul } from './outils-5-16.mjs';
export { aretes, cav, compte, cote, couche, debout, exige, lisible, pave, poly, pyramide, regulier, solide, somme, troisVues, unique } from './outils-5-14.mjs';
export { jeton, oeil, signes } from './outils-6-15.mjs';

// ─── L'ombre d'un solide ───
/** Un disque de rayon r, en 72 points, dans le plan qu'on veut : f(cosinus, sinus) → [x, y, z]. */
export const disque = (r, f) => suite(72, i => { const t = i * Math.PI / 36; return f(r * Math.cos(t), r * Math.sin(t)); });
/** L'enveloppe convexe de points du plan, sans les points alignés. */
export const enveloppe = (P) => { const L = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]), x = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), demi = (M) => { const R = []; for (const p of M) { while (R.length > 1 && x(R.at(-2), R.at(-1), p) <= 1e-7) R.pop(); R.push(p); } R.pop(); return R; }; return [...demi(L), ...demi(L.reverse())]; };
/** L'ombre d'un nuage de points [x vers la droite, y vers le haut, z vers le fond] : « mur » (la lampe est devant : on perd z) ou « sol » (la lampe est au-dessus : on perd y). */
export const ombre = (V, ou) => enveloppe(V.map(([x, y, z]) => ou === 'mur' ? [x, y] : [x, z]));
/** Le nom d'une ombre : « disque », « triangle », « carré », « rectangle ». */
export const forme = (Q) => { const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]); if (Q.length === 72) { const m = Q.map(q => d(q, [Q.reduce((s, p) => s + p[0], 0) / 72, Q.reduce((s, p) => s + p[1], 0) / 72])); if (Math.max(...m) - Math.min(...m) < 1e-6) return 'disque'; } if (Q.length === 3) return 'triangle'; if (Q.length === 4) { const c = suite(4, i => d(Q[i], Q[(i + 1) % 4])); if (Math.abs(d(Q[0], Q[2]) - d(Q[1], Q[3])) > 1e-6) throw new Error('ni carré ni rectangle'); if (Math.abs(c[0] - c[1]) < 1e-6) return 'carré'; if (Math.max(c[0], c[1]) / Math.min(c[0], c[1]) < 1.3) throw new Error('un rectangle trop près du carré'); return 'rectangle'; } throw new Error('ombre sans nom : ' + Q.length); };

// ─── Les solides ronds, dessinés : o.f le ton clair, o.g le ton de l'ombre, o.d le dessus, o.e le trait, o.cache false : pas de pointillés ───
const P2 = (x, y) => `${n1(x)} ${n1(y)}`;
const tiret = (K, o) => K.o((o.e || 4) * .7, 'stroke-dasharray="3 9"');
/** Un cylindre debout : (x, y) le milieu du disque du bas. */
export const cylindre = (K, x, y, r, h, o = {}) => { const q = r * (o.k ?? .3), e = K.o(o.e || 4), c = `M${P2(x - r, y - h)}V${n1(y)}A${n1(r)} ${n1(q)} 0 0 0 ${P2(x + r, y)}V${n1(y - h)}Z`; return K.p(c, o.f, '') + (o.g ? K.p(`M${P2(x + r * .35, y - h)}V${n1(y + q * .93)}A${n1(r)} ${n1(q)} 0 0 0 ${P2(x + r, y)}V${n1(y - h)}Z`, o.g, '') : '') + (o.deco || '') + (o.cache === false ? '' : K.p(`M${P2(x - r, y)}A${n1(r)} ${n1(q)} 0 0 1 ${P2(x + r, y)}`, 'none', tiret(K, o))) + K.p(c, 'none', e) + K.ov(x, y - h, r, q, o.d || o.f, e); };
/** Un cylindre couché vers le fond, son disque face à nous : (x, y) le centre du disque ; (u, v) le décalage du disque du fond. */
export const tuyau = (K, x, y, r, u, v, o = {}) => { const l = Math.hypot(u, v), a = [-v / l * r, u / l * r], e = K.o(o.e || 4), c = `M${P2(x + a[0], y + a[1])}l${P2(u, v)}A${n1(r)} ${n1(r)} 0 0 ${o.sens ?? 0} ${P2(x - a[0] + u, y - a[1] + v)}L${P2(x - a[0], y - a[1])}Z`; return K.p(c, o.g || o.f, '') + (o.cache === false ? '' : K.p(`M${P2(x + a[0] + u, y + a[1] + v)}A${n1(r)} ${n1(r)} 0 0 1 ${P2(x - a[0] + u, y - a[1] + v)}`, 'none', tiret(K, o))) + K.p(c, 'none', e) + K.ro(x, y, r, o.f, e); };
/** Un cône debout : (x, y) le milieu de son disque. */
export const cone = (K, x, y, r, h, o = {}) => { const q = r * (o.k ?? .3), e = K.o(o.e || 4), c = `M${P2(x, y - h)}L${P2(x - r, y)}A${n1(r)} ${n1(q)} 0 0 0 ${P2(x + r, y)}Z`; return K.p(c, o.f, '') + (o.g ? K.p(`M${P2(x, y - h)}L${P2(x + r * .35, y + q * .93)}A${n1(r)} ${n1(q)} 0 0 0 ${P2(x + r, y)}Z`, o.g, '') : '') + (o.deco || '') + (o.cache === false ? '' : K.p(`M${P2(x - r, y)}A${n1(r)} ${n1(q)} 0 0 1 ${P2(x + r, y)}`, 'none', tiret(K, o))) + K.p(c, 'none', e); };
/** Une boule de centre (x, y) : son croissant d'ombre, son cercle du milieu. */
export const boule = (K, x, y, r, o = {}) => { const e = K.o(o.e || 4), q = r * (o.k ?? .3), a = r * .72; return K.ro(x, y, r, o.f, '') + (o.g ? K.p(`M${P2(x + r * Math.cos(-.75), y + r * Math.sin(-.75))}A${n1(r)} ${n1(r)} 0 0 1 ${P2(x + r * Math.cos(2.5), y + r * Math.sin(2.5))}A${n1(r * 1.25)} ${n1(r * 1.25)} 0 0 0 ${P2(x + r * Math.cos(-.75), y + r * Math.sin(-.75))}Z`, o.g, '') : '') + (o.deco || '') + (o.cache === false ? '' : K.p(`M${P2(x - r, y)}A${n1(r)} ${n1(q)} 0 0 0 ${P2(x + r, y)}`, 'none', K.o((o.e || 4) * .7)) + K.p(`M${P2(x - r, y)}A${n1(r)} ${n1(q)} 0 0 1 ${P2(x + r, y)}`, 'none', tiret(K, o))) + (K.nb ? '' : K.ov(x - r * .38, y - a * .62, r * .2, r * .12, '#ffffff', 'opacity=".7"')) + K.ro(x, y, r, 'none', e); };

// ─── Les assemblages de cubes quelconques : V = [[x vers la droite, y vers le haut, z vers le fond, bloc?], …] ───
const cle = (x, y, z) => `${x},${y},${z}`;
/** Les faces à peindre, du fond vers nous. (X, Y) : l'image du coin bas gauche avant du cube 0, 0, 0 ; c : le côté ; k : la fuyante. Chaque face dit quels côtés sont de vrais bords : entre deux cubes d'un même bloc, pas de trait. */
export const facesV = (X, Y, c, V, k = .42) => { const M = new Map(V.map(v => [cle(...v), v[3] ?? cle(...v)])), a = (x, y, z) => M.has(cle(x, y, z)), pt = (x, y, z) => [X + (x + z * k) * c, Y - (y + z * k) * c], L = [];
  const bord = (x, y, z, d, n) => { const q = [x + d[0], y + d[1], z + d[2]]; return !(M.get(cle(...q)) === M.get(cle(x, y, z)) && !a(q[0] + n[0], q[1] + n[1], q[2] + n[2])); };
  for (const [x, y, z] of [...V].sort((p, q) => q[2] - p[2] || p[0] - q[0] || p[1] - q[1])) { const f = (t, n, Q, D) => { if (!a(x + n[0], y + n[1], z + n[2])) L.push({ x, y, z, t, Q, B: D.map(d => bord(x, y, z, d, n)) }); };
    f('cote', [1, 0, 0], [pt(x + 1, y, z), pt(x + 1, y + 1, z), pt(x + 1, y + 1, z + 1), pt(x + 1, y, z + 1)], [[0, 0, -1], [0, 1, 0], [0, 0, 1], [0, -1, 0]]);
    f('dessus', [0, 1, 0], [pt(x, y + 1, z), pt(x + 1, y + 1, z), pt(x + 1, y + 1, z + 1), pt(x, y + 1, z + 1)], [[0, 0, -1], [1, 0, 0], [0, 0, 1], [-1, 0, 0]]);
    f('face', [0, 0, -1], [pt(x, y, z), pt(x + 1, y, z), pt(x + 1, y + 1, z), pt(x, y + 1, z)], [[0, -1, 0], [1, 0, 0], [0, 1, 0], [-1, 0, 0]]); }
  return L; };
/** L'assemblage dessiné. o : { f, d, c : les tons de la face, du dessus, du côté (ou des fonctions face → ton), e, k, deco(face) → un dessin posé dessus, trait } */
export const cubesV = (K, X, Y, c, V, o = {}) => { const T = { face: o.f || '#fff', dessus: o.d || '#eee', cote: o.c || '#ccc' }, tr = K.o(o.e || 3.6, '', o.trait || K.encre); return facesV(X, Y, c, V, o.k).map(f => { const t = T[f.t], q = typeof t === 'function' ? t(f) : t, S = suite(4, i => f.B[i] ? `M${P2(...f.Q[i])}L${P2(...f.Q[(i + 1) % 4])}` : '').join(''); return `<path d="${poly(f.Q)}" fill="${q}" stroke="${q}" stroke-width="1"/>` + (o.deco ? o.deco(f, c) : '') + (S ? K.p(S, 'none', tr) : ''); }).join(''); };
const dedans = (Q, x, y) => { let s = 0; for (let i = 0; i < Q.length; i++) { const [a, b] = Q[i], [c, d] = Q[(i + 1) % Q.length], v = (c - a) * (y - b) - (d - b) * (x - a); if (Math.abs(v) < 1e-9) return false; if (!s) s = Math.sign(v); else if (Math.sign(v) !== s) return false; } return true; };
/** Ce qu'on voit de chaque cube, en carrés de côté 1 : { « x,y,z » : surface }, et « sig », l'image entière sous forme de texte (deux assemblages de même sig se dessinent pareil). */
export const vuV = (V, k = .42) => { const L = facesV(0, 0, 1, V, k), pas = .05, S = {}; let sig = ''; for (let x = -.02; x < 8; x += pas) for (let y = -9; y < .02; y += pas) { let g = null; for (const f of L) if (dedans(f.Q, x, y)) g = f; if (g) { const c = cle(g.x, g.y, g.z); S[c] = (S[c] || 0) + pas * pas; sig += g.t[0] + c; } else sig += '.'; } return { S, sig }; };
/** Une pile H[rang][colonne] (rang 0 au fond) en liste de cubes. */
export const enCubes = (H) => { const R = H.length; return H.flatMap((L, r) => L.flatMap((h, x) => suite(h, y => [x, y, R - 1 - r]))); };
/** Combien de cubes on voit VRAIMENT (au moins un vingtième de face : au-dessous, c'est un point tombé sur une arête). */
export const vus = (V, k = .42) => Object.values(vuV(V, k).S).filter(s => s > .05).length;
/** L'image dit-elle tout ? Ôter un cube, ou en ajouter un seul dans la boîte qui entoure l'assemblage, changerait le dessin (un bloc compte pour un). Sinon, erreur. */
export const sansDoute = (V, k = .42) => { const s = vuV(V, k).sig, la = new Set(V.map(v => cle(...v))), D = [0, 1, 2].map(i => Math.max(...V.map(v => v[i]))); for (const v of V) if (v[3] === undefined && vuV(V.filter(w => w !== v), k).sig === s) throw new Error('cube invisible : ' + v); for (let x = 0; x <= D[0]; x++) for (let y = 0; y <= D[1]; y++) for (let z = 0; z <= D[2]; z++) if (!la.has(cle(x, y, z)) && vuV([...V, [x, y, z]], k).sig === s) throw new Error(`un cube caché en ${x},${y},${z} ne se verrait pas`); return V.length; };
/** Un gros cube de côté n, en petits cubes d'un même bloc : [x, y, z] son coin. */
export const gros = (x, y, z, n, nom) => suite(n ** 3, i => [x + i % n, y + Math.floor(i / n) % n, z + Math.floor(i / n / n), nom]);
/** La boîte qui entoure le dessin : [largeur, hauteur] en côtés de cube. */
export const taille = (V, k = .42) => { const m = (i) => Math.max(...V.map(v => v[i])) + 1; return [m(0) + m(2) * k, m(1) + m(2) * k]; };

// ─── Le pavé qu'on déplie ───
const croix = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** Plie un patron de rectangles R = [[x, y, l, h], …] : chaque face pivote d'un quart de tour autour du côté qui la tient. Rend les trois dimensions du pavé si les six faces le ferment juste, sinon null. */
export const plier = (R) => { const F = [], ou = (i, j) => { const [a, b, c, d] = R[i], [x, y, l, h] = R[j], vx = Math.min(a + c, x + l) - Math.max(a, x), vy = Math.min(b + d, y + h) - Math.max(b, y); return x === a + c && vy > 0 ? 'E' : x + l === a && vy > 0 ? 'O' : y === b + d && vx > 0 ? 'S' : y + h === b && vx > 0 ? 'N' : ''; };
  F[0] = { O: [0, 0, 0], U: [1, 0, 0], V: [0, 1, 0] }; const pt = (i, X, Y) => [0, 1, 2].map(k => F[i].O[k] + (X - R[i][0]) * F[i].U[k] + (Y - R[i][1]) * F[i].V[k]), file = [0];
  while (file.length) { const i = file.shift(); R.forEach((r, j) => { if (F[j]) return; const c = ou(i, j); if (!c) return; const { U, V } = F[i], N = croix(U, V), m = N.map(v => -v || 0), [a, b, l, h] = R[i], [x, y, w, t] = r; F[j] = c === 'E' ? { U: N, V, O: pt(i, a + l, y) } : c === 'O' ? { U: m, V, O: pt(i, a, y).map((v, k) => v + w * N[k]) } : c === 'S' ? { U, V: N, O: pt(i, x, b + h) } : { U, V: m, O: pt(i, x, b).map((v, k) => v + t * N[k]) }; file.push(j); }); }
  if (F.filter(Boolean).length !== R.length) throw new Error('patron en morceaux'); if (R.length !== 6) return null;
  const B = R.map(([x, y, w, h], i) => { const P = [pt(i, x, y), pt(i, x + w, y + h)]; return [0, 1, 2].map(k => [Math.min(P[0][k], P[1][k]), Math.max(P[0][k], P[1][k])]); }), G = [0, 1, 2].map(k => [Math.min(...B.map(b => b[k][0])), Math.max(...B.map(b => b[k][1]))]), vus = new Set();
  for (const b of B) { const k = [0, 1, 2].find(k => b[k][0] === b[k][1]); if (![0, 1, 2].every(j => j === k || b[j][0] === G[j][0] && b[j][1] === G[j][1])) return null; if (b[k][0] !== G[k][0] && b[k][0] !== G[k][1]) return null; vus.add(k + ':' + b[k][0]); } return vus.size === 6 ? G.map(g => g[1] - g[0]).sort((a, b) => a - b) : null; };

// ─── Trois vues, un seul empilement ───
/** Tous les plans de hauteurs R × C (0 à h) qui donnent ces trois photos : face [hauteurs de gauche à droite], cote [hauteurs du DEVANT vers le fond], dessus [[0 ou 1]] (rang 0 au fond). */
export const parVues = ({ face, cote, dessus }, h = 3) => { const R = dessus.length, C = dessus[0].length, G = suite(R, () => Array(C).fill(0)), T = [], va = (n) => { if (n === R * C) { if (face.every((v, x) => Math.max(...G.map(l => l[x])) === v) && cote.every((v, z) => Math.max(...G[R - 1 - z]) === v)) T.push(G.map(l => [...l])); return; } const r = Math.floor(n / C), x = n % C; if (!dessus[r][x]) { G[r][x] = 0; return va(n + 1); } for (let v = 1; v <= Math.min(h, face[x], cote[R - 1 - r]); v++) { G[r][x] = v; va(n + 1); } G[r][x] = 0; }; va(0); return T; };
/** Les trois photos d'un empilement H. */
export const photos = (H) => ({ face: H[0].map((_, x) => Math.max(...H.map(l => l[x]))), cote: suite(H.length, z => Math.max(...H[H.length - 1 - z])), dessus: H.map(l => l.map(v => +(v > 0))) });

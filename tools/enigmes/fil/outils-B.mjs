// LES GRILLES DE NOMBRES (famille B) — un seul chercheur pour toutes : des cases, leurs valeurs possibles, des contraintes. Chaque page lui donne ce qu'elle
// DESSINE, et il rend toutes les solutions. Une contrainte, c'est { v: les cases, ok: (valeurs) => vrai tant que rien n'est faux } ; une case vide vaut undefined.
/** Toutes les solutions, `max` au plus. On remplit toujours la case qui a le moins de choix : c'est aussi ce que fait l'enfant. */
export const chercher = (D, C, max = 2, limite = 4e5) => { const n = D.length, V = Array(n).fill(undefined), S = [], par = D.map(() => []); C.forEach(c => c.v.forEach(i => par[i].push(c))); let pas = 0;
  const tient = (i, x) => { V[i] = x; const b = par[i].every(c => c.ok(c.v.map(j => V[j]))); V[i] = undefined; return b; };
  const va = () => { if (S.length >= max) return; if (++pas > limite) throw new Error('recherche trop longue'); let m = -1, M = null; for (let i = 0; i < n && (!M || M.length > 1); i++) if (V[i] === undefined) { const L = D[i].filter(x => tient(i, x)); if (!L.length) return; if (!M || L.length < M.length) { m = i; M = L; } } if (m < 0) { S.push([...V]); return; } for (const x of M) { V[m] = x; va(); } V[m] = undefined; };
  va(); return S; };
/** La seule solution ; jette s'il y en a zéro ou deux. */
export const seule = (D, C) => { const S = chercher(D, C); if (S.length !== 1) throw new Error((S.length ? 'plusieurs' : 'aucune') + ' solution' + (S.length ? 's' : '')); return S[0]; };
/** Tous différents. */
export const differents = (v) => ({ v, ok: (L) => { const W = L.filter(x => x !== undefined); return new Set(W).size === W.length; } });
/** Leur somme vaut s ; o.max : le plus grand chiffre permis ; tous différents, sauf o.libre. */
export const somme = (v, s, o = {}) => { const M = o.max || 9; return { v, ok: (L) => { const W = L.filter(x => x !== undefined); if (!o.libre && new Set(W).size !== W.length) return false; const t = W.reduce((a, b) => a + b, 0); let k = L.length - W.length, bas = 0, haut = 0; if (!k) return t === s; if (o.libre) { bas = k; haut = k * M; } else for (let i = 1, a = 0, b = 0; i <= M; i++) { if (a < k && !W.includes(i)) { bas += i; a++; } if (b < k && !W.includes(M + 1 - i)) { haut += M + 1 - i; b++; } } return t + bas <= s && t + haut >= s; } }; };
/** Une règle entre deux cases, vraie ou fausse dès que les deux sont remplies. */
export const entre = (a, b, f) => ({ v: [a, b], ok: ([x, y]) => x === undefined || y === undefined || f(x, y) });
/** Les rangées et les colonnes d'un carré de n, et ses blocs de h rangées sur l colonnes s'il en a. */
export const carre = (n, h = 0, l = 0) => { const R = [], i = [...Array(n).keys()]; for (const a of i) R.push(differents(i.map(b => a * n + b)), differents(i.map(b => b * n + a))); if (h) for (const a of i) { const y = Math.floor(a / (n / l)) * h, x = (a % (n / l)) * l; R.push(differents(i.map(b => (y + Math.floor(b / l)) * n + x + b % l))); } return R; };
/** Les valeurs possibles d'une grille écrite en lignes : un chiffre est donné, tout le reste est à trouver. */
export const cases = (G, n) => [...G.join('')].map(c => /[1-9]/.test(c) ? [+c] : [...Array(n).keys()].map(i => i + 1));
/** Le contour arrondi d'un groupe de cases : Z = [[x, y]…], u : le côté d'une case, e : le retrait vers l'intérieur, r : l'arrondi. Un tracé fermé, coins rentrants compris. */
export const contour = (Z, u, e = 5, r = 12) => { const a = (x, y) => Z.some(([X, Y]) => X === x && Y === y), A = new Map(), cle = (x, y, d) => `${x},${y},${d}`; // les côtés du bord, dans le sens des aiguilles : 0 →, 1 ↓, 2 ←, 3 ↑
  for (const [x, y] of Z) { if (!a(x, y - 1)) A.set(cle(x, y, 0), 1); if (!a(x + 1, y)) A.set(cle(x + 1, y, 1), 1); if (!a(x, y + 1)) A.set(cle(x + 1, y + 1, 2), 1); if (!a(x - 1, y)) A.set(cle(x, y + 1, 3), 1); }
  const D = [[1, 0], [0, 1], [-1, 0], [0, -1]]; let s = ''; while (A.size) { let [x, y, d] = [...A.keys()][0].split(',').map(Number); const P = [], k0 = cle(x, y, d); do { A.delete(cle(x, y, d)); x += D[d][0]; y += D[d][1]; const q = [(d + 1) % 4, d, (d + 3) % 4].find(q => A.has(cle(x, y, q)) || cle(x, y, q) === k0); if (q !== d) P.push([x, y, d, q]); d = q; } while (cle(x, y, d) !== k0);
    const Q = P.map(([x, y, d, q]) => { const n = D[(d + 1) % 4], m = D[(q + 1) % 4], X = x * u + e * (n[0] + m[0]), Y = y * u + e * (n[1] + m[1]); return [X - D[d][0] * r, Y - D[d][1] * r, X, Y, X + D[q][0] * r, Y + D[q][1] * r].map(v => Math.round(v * 10) / 10); }); s += Q.map((q, i) => `${i ? 'L' : 'M'}${q[0]} ${q[1]}Q${q[2]} ${q[3]} ${q[4]} ${q[5]}`).join('') + 'Z'; } return s; };
/** Les groupes d'une grille écrite en lettres : { a: [[x, y]…], … }. */
export const groupes = (Z) => { const R = {}; Z.forEach((l, y) => [...l].forEach((c, x) => (R[c] ||= []).push([x, y]))); return R; };
/** Les séparations à l'intérieur d'un groupe : d'une case à sa voisine, en laissant m de chaque côté. */
export const cloisons = (Z, u, m = 9) => { const a = (x, y) => Z.some(([X, Y]) => X === x && Y === y); return Z.map(([x, y]) => (a(x + 1, y) ? `M${(x + 1) * u} ${y * u + m}V${(y + 1) * u - m}` : '') + (a(x, y + 1) ? `M${x * u + m} ${(y + 1) * u}H${(x + 1) * u - m}` : '')).join(''); };

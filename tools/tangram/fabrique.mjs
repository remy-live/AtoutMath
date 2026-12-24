// FABRIQUER js/core/tangramFigures.js : node tools/tangram/fabrique.mjs [--voir]
// Des croquis (croquis.mjs) et des treize polygones convexes, on tire les
// placements exacts des sept pièces, le contour, et la difficulté.
// --voir : n'écrit rien au logiciel, range tools/tmp/tangram.json pour planche.mjs.
import { writeFileSync } from 'node:fs';
import { proches, resoudre, dessinA, dessinB, tournerFigure, place } from './noyau.mjs';
import { CROQUIS, POSEES, CONVEXES } from './croquis.mjs';

const pgcd = (a, b) => (b ? pgcd(b, a % b) : Math.abs(a));
/** LE CONTOUR : on retire toute arête commune à deux pièces, il reste le bord. */
export function contours(polys) {
    const pas = new Map();
    for (let P of polys) {
        P = P.map(p => p.map(Math.round));
        let s = 0; P.forEach(([x, y], i) => { const [X, Y] = P[(i + 1) % P.length]; s += x * Y - X * y; });
        if (s < 0) P = [...P].reverse();
        P.forEach(([x, y], i) => { const [X, Y] = P[(i + 1) % P.length]; const n = pgcd(X - x, Y - y) / 2; const u = (X - x) / n, v = (Y - y) / n;
            for (let k = 0; k < n; k++) { const a = `${x + k * u},${y + k * v}`, b = `${x + (k + 1) * u},${y + (k + 1) * v}`; const inv = `${b}|${a}`; if (pas.has(inv)) pas.delete(inv); else pas.set(`${a}|${b}`, [a, b]); } });
    }
    const suite = new Map(); for (const [a, b] of pas.values()) suite.set(a, [...(suite.get(a) || []), b]);
    const N = (t) => t.split(',').map(Number); const out = [];
    while (suite.size) {
        const depart = [...suite.keys()][0]; let a = depart, avant = null; const l = [];
        do { const L = suite.get(a); let b = L[0];
            if (L.length > 1 && avant) { // pincement : on tourne au plus serré, la boucle se referme sur son morceau
                const [x, y] = N(a), [px, py] = N(avant); const ang = (t) => { const [X, Y] = N(t); let d = Math.atan2(Y - y, X - x) - Math.atan2(y - py, x - px); while (d <= -Math.PI) d += 2 * Math.PI; while (d > Math.PI) d -= 2 * Math.PI; return d; };
                b = [...L].sort((p, q) => ang(q) - ang(p))[0]; }
            const R = L.filter(t => t !== b); if (R.length) suite.set(a, R); else suite.delete(a);
            l.push(N(a)); avant = a; a = b;
        } while (a !== depart);
        out.push(l.filter(([x, y], i) => { const [px, py] = l[(i + l.length - 1) % l.length], [X, Y] = l[(i + 1) % l.length]; return (x - px) * (Y - y) !== (y - py) * (X - x); }));
    }
    return out;
}

// --- LES TREIZE POLYGONES CONVEXES --------------------------------------------
// Un convexe à côtés de 45° est un rectangle dont on rabote les quatre coins.
function convexes() {
    const vus = new Set(), out = [];
    for (let a = 1; a <= 16; a++) for (let b = 1; b <= a; b++) for (let p = 0; p <= b; p++) for (let q = 0; q + p <= a && q <= b; q++) for (let r = 0; r + q <= b && r <= a; r++) for (let s = 0; s + r <= a && s + p <= b; s++) {
        if (a * b - (p * p + q * q + r * r + s * s) / 2 !== 16) continue;
        const poly = [[p, 0], [a - q, 0], [a, q], [a, b - r], [a - r, b], [s, b], [0, b - s], [0, p]].filter((v, i, L) => { const w = L[(i + 1) % 8]; return v[0] !== w[0] || v[1] !== w[1]; });
        const cote = poly.map((v, i) => { const w = poly[(i + 1) % poly.length], x = poly[(i + 2) % poly.length]; const u = [w[0] - v[0], w[1] - v[1]], z = [x[0] - w[0], x[1] - w[1]]; return `${(u[0] ** 2 + u[1] ** 2)}/${u[0] * z[0] + u[1] * z[1]}`; });
        const cote2 = poly.map((v, i) => { const n = poly.length; const w = poly[(n - i) % n], y = poly[(n - i - 1 + n) % n], x = poly[(2 * n - i - 2) % n]; const u = [y[0] - w[0], y[1] - w[1]], z = [x[0] - y[0], x[1] - y[1]]; return `${(u[0] ** 2 + u[1] ** 2)}/${u[0] * z[0] + u[1] * z[1]}`; });
        const cle = [cote, cote2].flatMap(c => c.map((_, i) => [...c.slice(i), ...c.slice(0, i)].join(' '))).sort()[0];
        if (vus.has(cle)) continue; vus.add(cle);
        const dans = (x, y) => poly.every(([X, Y], i) => { const [U, V] = poly[(i + 1) % poly.length]; return (U - X) * (y - Y) - (V - Y) * (x - X) > 0; });
        const I = new Set(); for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) [[.5, 1 / 6], [5 / 6, .5], [.5, 5 / 6], [1 / 6, .5]].forEach(([x, y], k) => { if (dans(i + x, j + y)) I.add(`${i},${j},${k}`); });
        const res = resoudre(I); if (res.n) out.push({ poly, placements: res.sol, n: res.n });
    }
    return out;
}

export function toutes() {
    const F = [];
    const pose = (o, placements) => {
        const P = placements.map(p => place(...p)); const all = P.flat(); const x0 = Math.min(...all.map(p => Math.round(p[0]))), y0 = Math.min(...all.map(p => Math.round(p[1])));
        const pl = placements.map(([id, h, f, x, y]) => [id, h / 2, f, Math.round(x) - x0, Math.round(y) - y0]);
        const c = contours(pl.map(([id, q, f, x, y]) => place(id, q * 2, f, x, y)));
        F.push({ ...o, contours: c, placements: pl, coins: c.reduce((s, l) => s + l.length, 0) });
        // LA DIFFICULTÉ SE LIT AU CONTOUR : beaucoup de coins, et les pièces se
        // devinent ; un polygone convexe ne montre plus rien.
        const f = F[F.length - 1]; f.niveau = f.coins >= 13 ? 1 : f.coins >= 9 ? 2 : 3;
    };
    const trouves = convexes(); if (trouves.length !== 13) throw new Error(`il y a treize convexes, pas ${trouves.length}`);
    trouves.forEach((c, i) => { const { placements, ...o } = CONVEXES[i]; pose({ ...o, famille: 'convexes' }, placements ? placements.map(([id, q, ...r]) => [id, q * 2, ...r]) : c.placements); });
    POSEES.forEach(({ placements, ...o }) => pose({ ...o, tour: 0 }, placements.map(([id, q, ...r]) => [id, q * 2, ...r])));
    for (const c of CROQUIS) { const I = (c.grille === 'B' ? dessinB : dessinA)(c.dessin); const r = proches(I, { max: 4, ms: 60000 })[c.rang]; if (!r) { console.log('RIEN pour', c.id); continue; }
        pose({ id: c.id, nom: c.nom, famille: c.famille, indice: c.indice, tour: c.grille === 'B' ? 1 : 0 }, r.poses); }
    return F;
}
if (process.argv.includes('--voir')) {
    const F = toutes(); console.log(F.length, 'figures');
    F.forEach(f => { const a = f.contours.reduce((s, l) => s + l.reduce((t, [x, y], i) => { const [X, Y] = l[(i + 1) % l.length]; return t + x * Y - X * y; }, 0) / 2, 0); if (a !== 64) console.log(f.id, 'aire', a); });
    console.log(F.filter(f => f.famille === 'convexes').map(f => `${f.id} ${f.n} sol. ${JSON.stringify(f.contours)}`).join('\n'));
    console.log(F.map(f => `${f.id}:${f.contours.length}b${f.coins}`).join(' '));
    writeFileSync('tools/tmp/tangram.json', JSON.stringify(Object.fromEntries(F.map(f => [f.id + ' ' + f.coins, tournerFigure(f.placements.map(([i, q, r, x, y]) => [i, q * 2, r, x, y]), f.tour)]))));
}
else {
    const FAM = ['animaux', 'personnages', 'objets', 'signes', 'convexes'];
    const F = toutes().sort((a, b) => FAM.indexOf(a.famille) - FAM.indexOf(b.famille));
    // Le carré d'abord : c'est la figure de départ, et celle qu'on découpe.
    F.sort((a, b) => (b.id === 'carre') - (a.id === 'carre'));
    const j = (v) => JSON.stringify(v).replace(/"/g, "'");
    const txt = (t) => `'${t.replace(/'/g, "\\'")}'`;
    writeFileSync('js/core/tangramFigures.js', `// LES FIGURES DU TANGRAM — fichier FABRIQUÉ : node tools/tangram/fabrique.mjs
// On ne le retouche pas à la main : on change un croquis dans
// tools/tangram/croquis.mjs, on regarde la planche, on relance.
//
//   contours    les bords de la silhouette (plusieurs boucles quand deux pièces
//               ne se touchent que par un point, ou qu'il y a un trou) ;
//   placements  [pièce, quarts de tour, retournée, dx, dy], une solution ;
//   tour        huitièmes de tour de TOUTE la figure à l'affichage : une maison
//               est droite, mais ses pièces vivent sur la même grille ;
//   niveau      1 facile, 2 moyen, 3 difficile (lu au nombre de coins).

export const FIGURES = [
${F.map(f => `    { id: '${f.id}', nom: ${txt(f.nom)}, famille: '${f.famille}', niveau: ${f.niveau}, tour: ${f.tour},
        indice: ${txt(f.indice)},
        contours: ${j(f.contours)},
        placements: ${j(f.placements)} }`).join(',\n')}
];
`);
    console.log(`${F.length} figures : ` + FAM.map(n => `${n} ${F.filter(f => f.famille === n).length}`).join(', ') + ' ; niveaux ' + [1, 2, 3].map(n => F.filter(f => f.niveau === n).length).join('/'));
}

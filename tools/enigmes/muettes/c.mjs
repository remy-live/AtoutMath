import { ABC, ENC, cable, ciel, colline, degrade, etat, etoile, etoiles, fil, fleche, g, halo, hasard, ico, li, lune, maison, melange, n1, nuage, ov, p, papierPeint, parquet, phrase, pince, poli, poly, rad, rangee, ro, rogne, rouge, rr, sapin, secteur, serrure, signe, soleil, suite, t, ROUGE } from '../outils.mjs';

// ─── M3. LES PHOTOGRAPHES ───────────────────────────────────────────────────
// La ville vue en plan : HAUT[y][x] étages (y vers nous à gauche, x vers nous à droite), STY[y][x] la façade.
const HAUT = [[3, 1, 4], [1, 2, 1], [2, 1, 1]], STY = [[0, 3, 2], [2, 1, 0], [3, 2, 1]];
const FAC = [['#e4572e', '#b8431f', '#f07a55'], ['#f4c430', '#c79a17', '#f9d96b'], ['#3f7fe0', '#2b5fb0', '#6b9df0'], ['#f7f1e3', '#cfc6b0', '#fffaf0']]; // quatre façades : points, rayures, croisillons, unie
const motif = (k, x, y, w, h) => k === 0 ? suite(2, j => suite(3, i => ro(x + (i + .5) * w / 3, y + (j + .5) * h / 2, w * .06, '#1d2430')).join('')).join('') : k === 1 ? suite(3, i => li(x + (i + .5) * w / 3, y + 3, x + (i + .5) * w / 3, y + h - 3, '#1d2430', w * .035)).join('') : k === 2 ? li(x + 3, y + 3, x + w - 3, y + h - 3, '#1d2430', w * .035) + li(x + w - 3, y + 3, x + 3, y + h - 3, '#1d2430', w * .035) : '';
/** Les trois colonnes vues d'un côté : dans chacune, les tours de la plus proche à la plus lointaine. */
const vue = (cote) => suite(3, i => suite(3, k => { const [x, y] = { S: [i, 2 - k], E: [2 - k, 2 - i], N: [2 - i, k], O: [k, i] }[cote]; return [HAUT[y][x], STY[y][x]]; }));
const elevation = (V, x, y, u) => V.map((col, i) => [...col].reverse().map(([h, k]) => suite(h, j => rr(x + i * u, y - (j + 1) * u, u, u, 0, FAC[k][0], ENC, 2) + motif(k, x + i * u, y - (j + 1) * u, u, u)).join('')).join('')).join('');
const dessus = (x, y, u, tour = 0) => suite(3, j => suite(3, i => { const [a, b] = [[i, j], [j, 2 - i], [2 - i, 2 - j], [2 - j, i], [2 - i, j]][tour], k = STY[b][a]; return rr(x + i * u, y + j * u, u, u, 0, FAC[k][2], ENC, 2) + motif(k, x + i * u, y + j * u, u, u); }).join('')).join('');
const miroir = (V) => [...V].reverse();
const CLICHES = [['I', 'S'], ['M', 'E'], ['A', 'N'], ['G', 'O'], ['E', 'haut']]; // la lettre et le côté, dans l'ordre des merles, de 1 à 5
const MUR3 = [['G', vue('O')], ['T', miroir(vue('S'))], ['E', 'haut'], ['M', vue('E')], ['R', miroir(vue('N'))], ['I', vue('S')], ['A', vue('N')], ['S', 'haut-miroir']];
const pigeon = (x, y, z = 26) => ico('blackbird', x, y, z);
const M3 = {
    n: 3, nom: 'Les photographes', niveau: 5, maths: ['vues d\'un solide', 'se repérer dans l\'espace'], teinte: '#4a3f8c', reponse: 'IMAGE',
    phrase: 'Cinq photographes, une seule petite ville… et le vent a mélangé leurs photos sur le fil.',
    dessin() {
        let s = ciel([[0, '#8fd0f5'], [.5, '#dff2fb'], [1, '#e8f4dc']]) + nuage(120, 170, .9) + nuage(900, 160, .8) + rr(0, 450, 1050, 1035, 0, '#cfe3b4') + p('M0 450H1050V490Q525 450 0 494Z', '#bcd79c', '');
        // la place et la ville en volume
        const u = 78, cx = 525, cy = 622, P = (x, y, z = 0) => [cx + (x - y) * u * .866, cy + (x + y) * u * .5 - z * u];
        s += poly([P(-1.6, -1.6), P(4.6, -1.6), P(4.6, 4.6), P(-1.6, 4.6)], '#e9dcc0', '#b9a77f', 4) + suite(6, i => li(...P(-1.6 + i * 1.24, -1.6), ...P(-1.6 + i * 1.24, 4.6), '#d8c8a4', 2) + li(...P(-1.6, -1.6 + i * 1.24), ...P(4.6, -1.6 + i * 1.24), '#d8c8a4', 2)).join('');
        const face = (A, B, h, k, c) => suite(h, j => { const [x0, y0] = A, [x1, y1] = B, q = (a, b) => [x0 + (x1 - x0) * a, y0 + (y1 - y0) * a - (j + b) * u]; const m = (a, b) => q(a, b); let d = poly([q(0, 0), q(1, 0), q(1, 1), q(0, 1)], c, ENC, 2.5); if (k === 0) d += suite(6, i => { const [X, Y] = m((i % 3 + .5) / 3, i < 3 ? .27 : .73); return ro(X, Y, 4.4, ENC); }).join(''); if (k === 1) d += suite(3, i => li(...m((i + .5) / 3, .05), ...m((i + .5) / 3, .95), ENC, 3)).join(''); if (k === 2) d += li(...m(.05, .05), ...m(.95, .95), ENC, 3) + li(...m(.95, .05), ...m(.05, .95), ENC, 3); return d; }).join('');
        for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) { const h = HAUT[y][x], k = STY[y][x]; s += face(P(x, y + 1), P(x + 1, y + 1), h, k, FAC[k][0]) + face(P(x + 1, y + 1), P(x + 1, y), h, k, FAC[k][1]) + poly([P(x, y, h), P(x + 1, y, h), P(x + 1, y + 1, h), P(x, y + 1, h)], FAC[k][2], ENC, 2.5); if (k === 0) s += suite(6, i => { const [X, Y] = P(x + (i % 3 + .5) / 3, y + (i < 3 ? .27 : .73), h); return ro(X, Y, 3.6, ENC); }).join(''); if (k === 1) s += suite(3, i => li(...P(x + (i + .5) / 3, y + .06, h), ...P(x + (i + .5) / 3, y + .94, h), ENC, 2.6)).join(''); if (k === 2) s += li(...P(x + .05, y + .05, h), ...P(x + .95, y + .95, h), ENC, 2.6) + li(...P(x + .95, y + .05, h), ...P(x + .05, y + .95, h), ENC, 2.6); }
        // les photographes et leurs pigeons (1 à 5)
        const gens = { S: [P(1.5, 4.9), 'person-standing', 0], E: [P(4.9, 1.5), 'woman-standing', 1], N: [P(1.5, -2.3), 'man-standing', 2], O: [P(-2.3, 1.5), 'person-blonde-hair', 3] };
        const cible = P(1.5, 1.5); Object.entries(gens).forEach(([c, [[X, Y], ic]], i) => { const z = ['person', 'woman', 'man', 'older-person'][i], dx = Math.sign(cible[0] - X); s += ov(X, Y + 46, 34, 9, '#000', '', 0, 'opacity=".18"') + ico(z, X, Y - 4, 92) + ico('camera-with-flash', X + dx * 34, Y + 20, 46) + rangee(i + 1, X - dx * (34 + i * 16), Y + 56, 35, (a, b) => pigeon(a, b, 38)); });
        s += ico('helicopter', 525, 218, 118) + ico('camera-with-flash', 525, 272, 44) + rangee(5, 716, 218, 38, (a, b) => pigeon(a, b, 40)) + li(525, 296, 525, 328, '#5b6579', 3, 'stroke-dasharray="4 7"');
        // les photos sur le fil
        const C = [cable(-10, 1006, 1060, 1006, 18)]; s += fil(C[0], '#5b4a35', 4.5); MUR3.forEach(([L, V], i) => { const q = C[0].at((i + .5) / 8), w = 126, h = 188, a = [-2, 1.5, -1, 2, -1.8, 1.2, -1.4, 2][i], uu = 31; s += g(q.x, q.y, rr(-w / 2 + 4, 8, w, h, 4, '#000', '', 0, 'opacity=".2"') + rr(-w / 2, 0, w, h, 4, '#fff', '#a9b2bf', 2) + rr(-w / 2 + 9, 14, w - 18, 134, 2, typeof V === 'string' ? '#e9dcc0' : '#cfeaf8', ENC, 2) + (typeof V === 'string' ? dessus(-46.5, 34, uu, V === 'haut' ? 0 : 4) : elevation(V, -46.5, 148, uu)) + t(0, 168, L, 28, ENC, 800) + pince(0, -2), 1, a); });
        s += rouge(MUR3.map(([L], i) => { const n = CLICHES.findIndex(c => c[0] === L); return n < 0 ? '' : ro(C[0].at((i + .5) / 8).x, 1244, 20, '#fff', ROUGE, 4) + t(C[0].at((i + .5) / 8).x, 1244, n + 1, 24, ROUGE, 800); }).join(''));
        return s + phrase(this) + serrure(this, { cote: 96, bande: '#fffdf6', hm: 42, marque: (i, x, y) => rangee(i + 1, x, y, 19.5, (a, b) => pigeon(a, b, 25)) });
    },
    verifier() { const J = (V) => JSON.stringify(typeof V === 'string' ? V : V.map(col => { const vus = []; let m = 0; for (const [h, k] of col) { if (h > m) { vus.push([m, h, k]); m = h; } } return vus; })), tous = MUR3.map(m => J(m[1])); if (new Set(tous).size !== 8) throw Error('deux photos pareilles'); return CLICHES.map(([, c]) => { const k = tous.indexOf(J(c === 'haut' ? 'haut' : vue(c))); return MUR3[k][0]; }).join(''); },
    voir: ['Chaque photographe a des merles à ses pieds : de 1 à 5, comme sous le cadenas. Le cinquième est dans l\'hélicoptère.', 'Il faut se mettre à la place de chacun : qu\'est-ce qui est à sa gauche, qu\'est-ce qui cache quoi ? Deux des photographes sont derrière la ville : ils voient les façades qu\'on ne voit pas, mais chaque tour a le même motif sur toutes ses faces.', 'Trois photos sont des pièges, prises dans un miroir : la gauche et la droite y sont échangées. Il y en a une vue d\'en haut.'],
    solution: 'Un merle, devant à gauche : I. Deux, devant à droite : M. Trois, derrière à droite : A. Quatre, derrière à gauche : G. Cinq, dans l\'hélicoptère : E. On lit IMAGE.',
    pouces: ['Qui a pris une photo vue d\'en haut ? Il y en a deux : laquelle est la bonne ?', 'Mets-toi à la place du photographe au seul merle : quelle tour est à ta gauche ?', 'Une tour basse peut être cachée. Une tour haute, jamais tout à fait.']
};
export default [M3];

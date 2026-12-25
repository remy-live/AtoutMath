// LES SCHÉMAS DES PROBLÈMES TYPE BREVET — un par question, ouvert par « Un indice ».
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY, 25 décembre : « n'hésite pas à proposer des schémas pour aider », puis,
// devant l'idée de simples barres : « fais des choses jolies quand même ». Ce
// sont donc de petites scènes — le mur et ses pots, la cuve au jardin, l'arbre au
// soleil —, et le raisonnement se lit dedans.
//
// CE QU'UN SCHÉMA MONTRE : la SITUATION, et pourquoi l'opération est la bonne.
// Jamais la réponse : deux pots puis des points de suite, un arbre qui tombe sans
// qu'on voie où il arrive. Ce qu'on cherche est une pastille orange avec un « ? » :
// le « ? » suffit à qui ne distingue pas les couleurs.
//
// LA SCÈNE A SON PROPRE FOND, clair, dans les deux thèmes : une illustration ne se
// retourne pas. Pas de dégradé ni de « clipPath » : leurs identifiants se
// voleraient d'un dessin à l'autre (la carte d'indice et l'énoncé montrent le même).
//
// Module pur : des chaînes, pas de DOM.
import { fr, euros } from './problemesEnchaines.js';

const NUIT = '#24304f', BLANC = '#fff', GRIS = '#7b879f', PALE = '#cfd8e8';
const CIEL = '#dff0ff', CREME = '#fff5e3', LILAS = '#efeaff', LAGON = '#e0f5fa';
const HERBE = '#9ad58b', HERBE2 = '#74bd6b', VERT = '#58b873', VERT2 = '#3d9459', VERT3 = '#8fd69a';
const BOIS = '#c58a4f', BOIS2 = '#9c6636', BOIS3 = '#e6bd88';
const EAU = '#6cc1f5', EAU2 = '#3f9fe6', EAU3 = '#b4e0fb';
const OR = '#f0851c', OR2 = '#ffc062', JAUNE = '#ffd35c', ROUGE = '#ee6a5f', ROUGE2 = '#cb4a42';
const MUR = '#a9c7f7', MUR2 = '#8fb3ef';

const L = 320;
const n1 = (v) => Math.round(v * 10) / 10;
const T = (x, y, s, o = {}) => `<text x="${n1(x)}" y="${n1(y)}" font-size="${o.t || 13}" font-weight="${o.g || 700}" text-anchor="${o.a || 'middle'}" fill="${o.c || NUIT}">${s}</text>`;
const R = (x, y, w, h, f, o = {}) => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" rx="${o.r ?? 0}" fill="${f}"${o.s ? ` stroke="${o.s}" stroke-width="${o.e || 1.6}"` : ''}${o.d ? ` stroke-dasharray="${o.d}"` : ''}${o.o ? ` opacity="${o.o}"` : ''}/>`;
const P = (d, f = 'none', s = '', e = 1.6, o = {}) => `<path d="${d}" fill="${f}"${s ? ` stroke="${s}" stroke-width="${e}" stroke-linecap="round" stroke-linejoin="round"` : ''}${o.d ? ` stroke-dasharray="${o.d}"` : ''}${o.o ? ` opacity="${o.o}"` : ''}/>`;
const O = (x, y, r, f, o = {}) => `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(r)}" ry="${n1(o.ry || r)}" fill="${f}"${o.s ? ` stroke="${o.s}" stroke-width="${o.e || 1.6}"` : ''}${o.o ? ` opacity="${o.o}"` : ''}/>`;

/** L'étiquette : une pastille blanche, lisible par-dessus n'importe quel décor. */
const large = (s, t) => String(s).replace(/<[^>]+>/g, '').length * t * 0.56 + 14;
function E(x, y, s, o = {}) {
    const t = o.t || 12.5, w = Math.max(26, large(s, t)), h = t + 9, g = o.a === 'start' ? x : o.a === 'end' ? x - w : x - w / 2;
    return R(g, y - h / 2, w, h, o.f || BLANC, { r: h / 2, s: o.s || NUIT, e: 1.4 }) + T(g + w / 2, y + t * 0.36, s, { t, c: o.c });
}
/** Ce qu'on cherche. */
const Q = (x, y, r = 14) => O(x, y, r, OR, { s: BLANC, e: 2.4 }) + T(x, y + r * 0.42, '?', { t: r * 1.3, g: 800, c: BLANC });
/** Une cote : le trait, ses butées, sa pastille au milieu. */
const cote = (x1, x2, y, s) => P(`M${n1(x1)} ${y - 5}v10M${n1(x1)} ${y}H${n1(x2)}M${n1(x2)} ${y - 5}v10`, 'none', NUIT, 1.5) + (s ? E((x1 + x2) / 2, y, s) : '');
const coteV = (x, y1, y2, s) => P(`M${x - 5} ${n1(y1)}h10M${x} ${n1(y1)}V${n1(y2)}M${x - 5} ${n1(y2)}h10`, 'none', NUIT, 1.5) + E(x, (y1 + y2) / 2, s, { t: 12 });
function fleche(x1, y1, x2, y2, c = NUIT, e = 2.2, d = '') {
    const a = Math.atan2(y2 - y1, x2 - x1), p = (k) => `${n1(x2 - 7 * Math.cos(a + k))} ${n1(y2 - 7 * Math.sin(a + k))}`;
    return P(`M${n1(x1)} ${n1(y1)}L${n1(x2)} ${n1(y2)}`, 'none', c, e, { d }) + P(`M${p(0.55)}L${n1(x2)} ${n1(y2)}L${p(-0.55)}`, 'none', c, e);
}
const svg = (h, fond, corps, dit) => `<svg class="pbe-dessin" viewBox="0 0 ${L} ${n1(h)}" role="img" aria-label="${dit}" font-family="inherit">${R(0, 0, L, h, fond)}${corps}</svg>`;

// ── LES OBJETS ─────────────────────────────────────────────────────────────
const nuage = (x, y, k = 1) => `<g opacity=".95">${O(x, y, 13 * k, BLANC, { ry: 7 * k })}${O(x - 8 * k, y + 2 * k, 9 * k, BLANC, { ry: 5.5 * k })}${O(x + 9 * k, y + 2.5 * k, 9 * k, BLANC, { ry: 5 * k })}</g>`;
const soleil = (x, y, r = 13) => Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5; return P(`M${n1(x + (r + 4) * Math.cos(a))} ${n1(y + (r + 4) * Math.sin(a))}L${n1(x + (r + 9) * Math.cos(a))} ${n1(y + (r + 9) * Math.sin(a))}`, 'none', JAUNE, 2.6); }).join('') + O(x, y, r, JAUNE) + O(x - r * 0.3, y - r * 0.3, r * 0.45, '#ffe89c');
const fleur = (x, y, c = ROUGE) => P(`M${x} ${y}v-9`, 'none', VERT2, 1.8) + [0, 1, 2, 3, 4].map((i) => O(x + 3.2 * Math.cos(i * 1.257), y - 12 + 3.2 * Math.sin(i * 1.257), 2.4, c)).join('') + O(x, y - 12, 1.8, JAUNE);
const collines = (y, h) => P(`M0 ${y}Q40 ${y - 22} 92 ${y - 6}T190 ${y - 10}T320 ${y - 4}V${h}H0Z`, '#bfe6ad') + P(`M0 ${y + 6}Q70 ${y - 8} 150 ${y + 4}T320 ${y}V${h}H0Z`, HERBE);
/** Un arbre de hauteur h, le pied en (x, sol). */
function unArbre(x, sol, h) {
    const r = h * 0.27, c = sol - h + r;
    return O(x + 2, sol + 1, h * 0.16, '#000', { ry: 2.5, o: 0.12 }) + P(`M${n1(x - h * 0.05)} ${sol}L${n1(x - h * 0.03)} ${n1(c)}H${n1(x + h * 0.03)}L${n1(x + h * 0.055)} ${sol}Z`, BOIS2) + P(`M${n1(x - h * 0.05)} ${sol}L${n1(x - h * 0.03)} ${n1(c)}H${n1(x)}L${n1(x - h * 0.005)} ${sol}Z`, BOIS)
        + O(x - r * 0.62, c + r * 0.5, r * 0.72, VERT2) + O(x + r * 0.68, c + r * 0.45, r * 0.7, VERT2) + O(x, c, r, VERT2) + O(x - r * 0.55, c + r * 0.36, r * 0.6, VERT) + O(x + r * 0.5, c + r * 0.3, r * 0.55, VERT) + O(x - r * 0.08, c - r * 0.1, r * 0.82, VERT) + O(x - r * 0.35, c - r * 0.35, r * 0.34, VERT3);
}
const maison = (x, sol) => R(x + 34, sol - 60, 9, 18, ROUGE2) + R(x, sol - 34, 52, 34, '#fff1d6') + R(x + 40, sol - 34, 12, 34, '#f0dcb6') + P(`M${x - 7} ${sol - 33}L${x + 26} ${sol - 62}L${x + 59} ${sol - 33}Z`, ROUGE) + P(`M${x + 26} ${sol - 62}L${x + 59} ${sol - 33}H${x + 40}Z`, ROUGE2)
    + R(x + 8, sol - 20, 12, 20, BOIS, { r: 2 }) + O(x + 17, sol - 10, 1.2, JAUNE) + R(x + 27, sol - 24, 15, 12, EAU3, { s: BLANC, e: 2 }) + P(`M${x + 34.5} ${sol - 24}v12M${x + 27} ${sol - 18}h15`, 'none', BLANC, 1.6);
const voiture = (x, y, c = ROUGE) => O(x + 19, y + 1, 21, '#000', { ry: 2, o: 0.15 }) + P(`M${x} ${y - 3}v-8q1 -4 6 -4l5 -8q2 -3 6 -3h9q4 0 6 3l4 8q5 1 5 5v7z`, c) + P(`M${x + 9} ${y - 15}l4 -6.5q1 -1.5 3 -1.5h2v8zM${x + 20} ${y - 23}h5q2 0 3 1.6l3.4 6.4h-11.4z`, '#dff3ff') + R(x + 1, y - 7, 39, 2, ROUGE2)
    + [9, 31].map((d) => O(x + d, y - 2, 4.6, NUIT) + O(x + d, y - 2, 2, PALE)).join('');
const pot = (x, y, o = 1) => `<g opacity="${o}">${P(`M${x - 13} ${y - 27}q13 -17 26 0`, 'none', GRIS, 1.6)}${P(`M${x - 14} ${y - 25}V${y - 4}a14 4.4 0 0 0 28 0V${y - 25}z`, '#eef2fa', NUIT, 1.4)}${P(`M${x + 5} ${y - 25}V${y - 0.6}a14 4.4 0 0 0 9 -3.4V${y - 25}z`, '#d5deed')}${P(`M${x - 14} ${y - 18}a14 4.4 0 0 0 28 0v9a14 4.4 0 0 1 -28 0z`, MUR2)}${O(x, y - 25, 14, MUR, { ry: 4.4, s: NUIT, e: 1.4 })}${P(`M${x - 9} ${y - 22}q1 9 3 9t3 -8z`, MUR)}</g>`;
const rouleau = (x, y) => P(`M${x + 14} ${y + 5}h6v9h-11v7`, 'none', GRIS, 2.2) + R(x + 6, y + 19, 6, 17, ROUGE, { r: 3 }) + R(x - 13, y, 27, 11, MUR, { r: 4, s: NUIT, e: 1.3 }) + R(x - 11, y + 2, 23, 2.6, '#d5e4fd', { r: 1.3 });
const piece = (x, y, r = 14) => O(x, y + 1.5, r, '#c98d17') + O(x, y, r, JAUNE, { s: '#c98d17', e: 1.3 }) + O(x, y, r * 0.74, '#ffe08a') + T(x, y + r * 0.4, '€', { t: r * 1.15, g: 800, c: '#a56d06' });
const cubeEau = (x, y, k = 1) => P(`M${x - 11 * k} ${y - 5 * k}l5 ${-6 * k}h${17 * k}l${-4 * k} ${6 * k}z`, EAU3) + P(`M${x + 7 * k} ${y - 5 * k}l${4 * k} ${-6 * k}v${17 * k}l${-4 * k} ${6 * k}z`, EAU2) + R(x - 11 * k, y - 5 * k, 18 * k, 17 * k, EAU) + P(`M${x - 8 * k} ${y - 2 * k}v${7 * k}`, 'none', BLANC, 2, { o: 0.8 });
const bidon = (x, y) => P(`M${x - 11} ${y + 12}v-17l6 -7h16v24z`, ROUGE) + P(`M${x + 5} ${y - 12}h6v24h-6z`, ROUGE2) + P(`M${x - 5} ${y - 12}l-5 -4`, 'none', NUIT, 3) + R(x - 1, y - 9, 8, 4, BLANC, { r: 2 }) + P(`M${x - 6} ${y + 8}L${x + 5} ${y - 2}M${x - 6} ${y - 2}L${x + 5} ${y + 8}`, 'none', BLANC, 1.8, { o: 0.75 });
const borne = (x, y) => P(`M${x - 13} ${y + 13}L${x - 4} ${y - 13}H${x + 4}L${x + 13} ${y + 13}Z`, '#5d6883') + P(`M${x} ${y - 10}v4M${x} ${y - 2}v5M${x} ${y + 7}v5`, 'none', BLANC, 2.2);
const rondin = (x, y) => R(x - 12, y - 8, 20, 17, BOIS) + R(x - 12, y + 3, 20, 6, BOIS2) + O(x - 12, y + 0.5, 5, BOIS2, { ry: 8.5 }) + O(x + 8, y + 0.5, 5, BOIS3, { ry: 8.5, s: BOIS2, e: 1.2 }) + O(x + 8, y + 0.5, 2.4, 'none', { ry: 4.4, s: BOIS2, e: 1 });

/** DEUX GRANDEURS QUI VONT ENSEMBLE : on sait pour l'une, on cherche pour l'autre. */
function tableau(l1, l2, dit) {
    const ligne = ([icone, nom, a, b], y) => R(8, y, 304, 46, BLANC, { r: 12, o: 0.75 }) + icone(30, y + 23) + T(50, y + 27.5, nom, { a: 'start', t: 12.5 })
        + E(150, y + 23, a, { t: 14 }) + fleche(182, y + 23, 197, y + 23, GRIS, 2) + (b === '?' ? Q(256, y + 23, 16) : E(256, y + 23, b, { t: 14 }));
    return svg(118, CREME, ligne(l1, 9) + ligne(l2, 63), dit);
}

// ── LA CHAMBRE ─────────────────────────────────────────────────────────────
/** Les quatre murs dépliés, à l'échelle, dans l'ordre où l'on fait le tour. */
function murs(d, y, trous) {
    const x0 = 60, k = 250 / (2 * (d.L + d.l)), h = d.h * k;
    let x = x0, out = R(x0 - 5, y + h, 260, 9, BOIS3) + R(x0 - 5, y + h + 6, 260, 3, BOIS);
    [d.L, d.l, d.L, d.l].forEach((c, i) => {
        const w = c * k;
        out += R(x, y, w, h, i % 2 ? MUR2 : MUR);
        for (let r = 4; r < w - 1; r += 9) out += R(x + r, y, 2.4, h - 4, BLANC, { o: 0.28 });
        out += R(x, y + h - 4, w, 4, BLANC) + (i ? P(`M${n1(x)} ${y}V${n1(y + h)}`, 'none', '#5f83c4', 1.2) : '') + E(x + w / 2, y - 14, `${fr(c)} m`);
        if (trous && i === 0) { const u = 0.95 * k, v = 2.1 * k; out += R(x + 10, y + h - v, u, v, BOIS, { r: 1.5, s: BOIS2, e: 1.6 }) + R(x + 12.5, y + h - v + 3, u - 5, v * 0.36, BOIS3, { r: 1 }) + O(x + 10 + u - 3, y + h - v * 0.45, 1.2, JAUNE); }
        if (trous && i === 2) { const u = Math.sqrt(d.fen) * 1.15 * k, v = d.fen * k * k / u, gx = x + 12, gy = y + 0.5 * k; out += R(gx, gy, u, v, '#d8f0ff', { s: BLANC, e: 2.6 }) + P(`M${n1(gx + u / 2)} ${n1(gy)}v${n1(v)}M${n1(gx)} ${n1(gy + v / 2)}h${n1(u)}`, 'none', BLANC, 1.6) + R(gx - 3, gy + v, u + 6, 2.6, BLANC); }
        x += w;
    });
    return { corps: out + R(x0, y, 250, h, 'none', { s: NUIT, e: 1.4 }) + coteV(28, y, y + h, '2,50 m'), h, k, x0 };
}
const chambre = [
    (d) => { const m = murs(d, 32, false), b = 32 + m.h; return svg(b + 54, CREME, m.corps + pot(24, b + 47) + cote(m.x0, m.x0 + 250, b + 29, 'le tour de la chambre'), 'Les quatre murs dépliés font un grand rectangle.'); },
    (d) => { const m = murs(d, 32, true), b = 32 + m.h, xp = m.x0 + 10 + m.k * 0.5, xf = m.x0 + (d.L + d.l) * m.k + 12 + Math.sqrt(d.fen) * 0.58 * m.k;
        return svg(b + 46, CREME, m.corps + P(`M${n1(xp)} ${n1(b + 22)}V${n1(b - 3)}M${n1(xf)} ${n1(b + 22)}V${n1(b - m.h + 0.5 * m.k + d.fen * m.k / (Math.sqrt(d.fen) * 1.15) + 3)}`, 'none', NUIT, 1.4, { d: '3 3' })
            + E(m.x0 - 6, b + 29, `porte ${fr(d.porte)} m²`, { a: 'start' }) + E(xf + 8, b + 29, `fenêtre ${fr(d.fen)} m²`), 'On enlève la porte et la fenêtre de l’aire des murs.'); },
    (d) => { const k = 292 / d.net, p = d.couvre * k, deux = 2 * p < 288;
        let bandes = ''; for (let r = 6; r < 288; r += 9) bandes += R(14 + r, 12, 2.4, 30, BLANC, { o: 0.28 });
        const lot = (i, o) => pot(14 + (i + 0.5) * p, 100, o) + E(14 + (i + 0.5) * p, 118, `${fr(d.couvre)} m²`) + P(`M${n1(14 + i * p + 3)} 53v6h${n1(p - 6)}v-6`, 'none', NUIT, 1.6, { o, d: o < 1 ? '4 3' : '' });
        return svg(134, CREME, R(14, 12, 292, 30, MUR, { r: 3 }) + bandes + R(14, 38, 292, 4, BLANC) + R(14, 12, 292, 30, 'none', { r: 3, s: NUIT, e: 1.4 }) + E(160, 26, `${fr(d.net)} m² à peindre`)
            + lot(0, 1) + (deux ? lot(1, 0.55) : '') + T(22 + (deux ? 2 : 1) * p, 90, '…', { a: 'start', t: 26 }), 'On met des pots bout à bout jusqu’à couvrir tout le mur.'); },
    (d) => { const w = 262 * (1 - d.remise / 100), x = 44;
        return svg(134, CREME, P(`M${x - 4} 62Q18 40 8 14`, 'none', ROUGE2, 2) + P(`M${x - 18} 62L${x} 40H${x + w}V84H${x}Z`, OR2, NUIT, 1.5) + O(x - 4, 62, 4, CREME, { s: NUIT, e: 1.4 }) + P(`M${n1(x + w)} 40H${x + 262}V84H${n1(x + w)}`, '#f3ead8', NUIT, 1.5, { d: '5 4' })
            + P(`M${n1(x + w)} 34V92`, 'none', ROUGE2, 1.8, { d: '4 4' }) + O(x + w - 5, 98, 4, 'none', { s: ROUGE2, e: 2.2 }) + O(x + w + 5, 98, 4, 'none', { s: ROUGE2, e: 2.2 }) + P(`M${n1(x + w - 3)} 94L${n1(x + w + 4)} 80M${n1(x + w + 3)} 94L${n1(x + w - 4)} 80`, 'none', GRIS, 2)
            + Q(x + w / 2, 62, 16) + cote(x, x + 262, 20, `${d.pots} pots à ${fr(d.prix)} €`) + E(x + w / 2 - 14, 102, 'ce qu’elle paie') + E(312, 118, `− ${d.remise} %`, { a: 'end', f: '#ffe1dd' }), 'Le prix entier, dont on coupe la remise.'); }
];

// ── LA CUVE ────────────────────────────────────────────────────────────────
const cuve = [
    (d) => { const w = d.L * 46, p = d.l * 19, H = 92, e = H * d.e / 1.8, x = 92, b = 136;
        const v = (a, q, t) => `${n1(x + a + q)} ${n1(b - t - q * 0.55)}`;
        return svg(170, CIEL, soleil(292, 24, 11) + nuage(46, 24) + nuage(214, 16, 0.8) + collines(96, 170) + fleur(24, 152) + fleur(40, 160, JAUNE) + fleur(292, 150, '#b083e8') + fleur(278, 161)
            + P(`M${v(-3, 0, -3)}L${v(w + 3, 0, -3)}L${v(w + 3, p, -3)}L${v(w, p, 0)}H${x}Z`, '#5da058', '', 0, { o: 0.5 })
            + P(`M${v(0, 0, 0)}L${v(w, 0, 0)}L${v(w, 0, H)}L${v(0, 0, H)}Z M${v(w, 0, 0)}L${v(w, p, 0)}L${v(w, p, H)}L${v(w, 0, H)}Z`, BLANC, '', 0, { o: 0.45 })
            + P(`M${v(0, 0, 0)}L${v(w, 0, 0)}L${v(w, 0, e)}L${v(0, 0, e)}Z`, EAU, '', 0, { o: 0.92 }) + P(`M${v(w, 0, 0)}L${v(w, p, 0)}L${v(w, p, e)}L${v(w, 0, e)}Z`, EAU2) + P(`M${v(0, 0, e)}L${v(w, 0, e)}L${v(w, p, e)}L${v(0, p, e)}Z`, EAU3)
            + P(`M${v(w * 0.3, p * 0.5, e)}q6 -3 12 0M${v(w * 0.6, p * 0.3, e)}q5 -3 10 0`, 'none', BLANC, 1.8) + P(`M${n1(x + 7)} ${n1(b - e + 8)}v${n1(e * 0.45)}`, 'none', BLANC, 3, { o: 0.7 })
            + P(`M${v(0, 0, 0)}L${v(w, 0, 0)}L${v(w, p, 0)}V${n1(b - H - p * 0.55)}L${v(0, p, H)}L${v(0, 0, H)}ZM${v(w, 0, 0)}V${b - H}M${v(0, 0, H)}L${v(w, 0, H)}L${v(w, p, H)}`, 'none', NUIT, 1.6)
            + coteV(62, b - e, b, `${euros(d.e)} m`) + E(x + w / 2, b + 14, `${fr(d.L)} m`) + E(x + w + p / 2 + 16, b - p * 0.27 + 8, `${fr(d.l)} m`), 'L’eau dans la cuve est un pavé droit, moins haut que la cuve.'); },
    () => { const x = 26, y = 44, c = 90, p = 36, u = c / 10; let g = '', h = '', s = '';
        for (let i = 1; i < 10; i++) { g += `M${n1(x + i * u)} ${y}v${c}M${x} ${n1(y + i * u)}h${c}`; h += `M${n1(x + i * u)} ${y}l${p} ${-p * 0.7}M${n1(x + i * p / 10)} ${n1(y - i * p * 0.07)}h${c}`; s += `M${x + c} ${n1(y + i * u)}l${p} ${-p * 0.7}M${n1(x + c + i * p / 10)} ${n1(y - i * p * 0.07)}v${c}`; }
        return svg(164, LAGON, O(x + 66, y + c + 4, 68, '#000', { ry: 5, o: 0.08 }) + R(x, y, c, c, EAU) + P(`M${x} ${y}l${p} ${-p * 0.7}h${c}l${-p} ${p * 0.7}z`, EAU3) + P(`M${x + c} ${y}l${p} ${-p * 0.7}v${c}l${-p} ${p * 0.7}z`, EAU2) + P(g + h + s, 'none', BLANC, 0.8, { o: 0.85 })
            + R(x, y + c - u, u, u, OR2, { s: NUIT, e: 1.3 }) + E(x + c / 2, y + c + 13, '1 m = 10 dm')
            + R(212, 78, 26, 26, OR2, { s: NUIT, e: 1.5, r: 2 }) + P('M212 78l7 -7h26l-7 7zM238 78l7 -7v26l-7 7z', '#ffd999', NUIT, 1.3) + T(256, 98, '=', { t: 20 })
            + R(278, 50, 10, 7, ROUGE, { r: 1.5 }) + P('M279 57h8v7q8 4 8 11v28q0 4 -4 4h-16q-4 0 -4 -4v-28q0 -7 8 -11z', EAU3, NUIT, 1.4) + R(271.6, 78, 23, 14, BLANC) + T(283, 89.5, '1 L', { t: 11, g: 800 }) + T(246, 124, 'un petit cube', { t: 11.5, g: 600 }) + T(246, 138, 'de 1 dm', { t: 11.5, g: 600 }), 'Un cube d’un mètre de côté, découpé en petits cubes d’un litre.'); },
    (d) => { let carreaux = ''; for (let i = 0; i < 9; i++) carreaux += `M${i * 40} 0V100`; for (let j = 1; j < 4; j++) carreaux += `M0 ${j * 28}H320`;
        const rob = (x, c, l) => R(x - 40, 22, 30, 11, '#c9d3e3') + P(`M${x - 14} 22h8q12 0 12 14v6h-12v-5q0 -4 -5 -4h-3z`, '#dbe3ef', NUIT, 1.3) + R(x - 26, 12, 5, 11, '#aebbd0') + R(x - 35, 7, 23, 7, c, { r: 3.5, s: NUIT, e: 1.3 })
            + P(`M${x} 44V104`, 'none', EAU, 7) + P(`M${x - 1.6} 46V100`, 'none', BLANC, 1.8, { o: 0.8 }) + [-11, 11, -6, 7].map((q, i) => O(x + q, 99 - i % 2 * 5, 2.2, EAU)).join('') + E(x + 52, 56, `${l} L`, { t: 14 }) + T(x + 52, 78, 'chaque minute', { t: 11.5, g: 600 });
        return svg(156, LAGON, P(carreaux, 'none', BLANC, 2) + rob(72, EAU2, d.ra) + rob(214, ROUGE, d.rb) + P('M22 106q12 -6 24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t12 0V146H22Z', EAU) + P('M22 112q12 -6 24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t12 0', 'none', EAU3, 2)
            + P('M20 92V146H300V92', 'none', NUIT, 4) + E(160, 130, `il faut ${fr(d.litres)} L en tout`), 'Les deux robinets versent en même temps dans la même cuve.'); },
    (d) => tableau([cubeEau, 'volume', '1 m³', `${fr(d.vol)} m³`], [piece, 'prix', `${euros(d.prix)} €`, '?'], 'Le prix d’un mètre cube, puis celui de toute l’eau.')
];

// ── LA ROUTE ───────────────────────────────────────────────────────────────
const sapin = (x, y, k = 1) => R(x - 1.5 * k, y - 4 * k, 3 * k, 5 * k, BOIS2) + P(`M${x} ${y - 24 * k}l${8 * k} ${11 * k}h${-4 * k}l${6 * k} ${9 * k}h${-20 * k}l${6 * k} ${-9 * k}h${-4 * k}z`, VERT2);
const chaussee = (x1, x2, y) => R(x1, y, x2 - x1, 20, '#5d6883') + R(x1, y, x2 - x1, 2, '#8d98b3') + P(`M${n1(x1 + 6)} ${y + 11}H${n1(x2 - 4)}`, 'none', BLANC, 2, { d: '9 8' });
const panneau = (x, y, s, pied) => R(x - 1.5, y, 3, pied - y, GRIS) + R(x - 27, y - 10, 54, 19, '#2f6fd0', { r: 4, s: BLANC, e: 1.6 }) + T(x, y + 4, s, { t: 12, c: BLANC });
const trajet = [
    (d) => { const x0 = 34, k = 244 / d.d1, xa = x0 + d.v1 * k, xb = x0 + 244, pres = xb - xa < 60;
        return svg(150, CIEL, soleil(28, 24, 10) + nuage(92, 20) + collines(76, 150) + O(300, 84, 30, EAU, { ry: 9 }) + O(296, 82, 18, EAU3, { ry: 4 }) + sapin(120, 80, 0.8) + sapin(136, 82, 1.05) + sapin(214, 78, 0.7) + chaussee(0, 320, 90)
            + panneau(xa, pres ? 58 : 44, `${d.v1} km`, 92) + panneau(xb, pres ? 26 : 44, `${d.d1} km`, 92) + voiture(x0 - 26, 107)
            + P(`M${x0} 114V124M${n1(xa)} 114V124M${n1(xb)} 114V124`, 'none', NUIT, 1.6) + E(x0, 134, '0 min') + E(xa - (pres ? 8 : 0), 134, '60 min') + Q(xb, 134, 12), 'En 60 minutes, ils font la distance que dit la vitesse.'); },
    (d) => { const k = 296 / d.duree, a = d.t1 * k, p = d.pause * k, b = d.t2 * k, x = 12, y = 66;
        return svg(142, CIEL, nuage(60, 30, 0.8) + collines(62, 142) + chaussee(x, x + a, y) + R(x + a, y, p, 20, BOIS3) + R(x + a, y, p, 3, BLANC, { o: 0.6 }) + P(`M${n1(x + a + p)} ${y + 10}h${n1(b)}`, 'none', '#8a93a8', 20) + P(`M${n1(x + a + p + 4)} ${y + 10}h${n1(b - 6)}`, 'none', JAUNE, 1.6, { d: '6 5' }) + sapin(x + a + p + b - 6, y + 1, 0.8) + sapin(x + a + p + 10, y + 1, 0.6)
            + voiture(x + a / 2 - 20, y + 16) + P(`M${n1(x + a + p / 2 - 5)} ${y - 13}h10v7q0 5 -5 5t-5 -5zM${n1(x + a + p / 2 + 5)} ${y - 11}q5 0 5 3t-5 3`, BLANC, NUIT, 1.3) + P(`M${n1(x + a + p / 2 - 2)} ${y - 17}q-2 -3 0 -5M${n1(x + a + p / 2 + 2)} ${y - 17}q-2 -3 0 -5`, 'none', NUIT, 1.2)
            + P(`M${x} 14v10M${x} 19H${x + 296}M${x + 296} 14v10`, 'none', NUIT, 1.5) + E(146, 19, 'tout le voyage') + Q(217, 19, 11)
            + E(x + a / 2, 101, `${fr(d.t1)} min`) + E(x + a + p / 2, 101, d.pause) + Q(x + a + p + b / 2, 101, 12) + E(308, 127, `${d.d2} km à ${d.v2} km/h`, { a: 'end', t: 11.5 }) + T(x + 2, 131, 'autoroute, pause, petite route', { a: 'start', t: 11, g: 600 }), 'Trois durées bout à bout : l’autoroute, la pause, la petite route.'); },
    (d) => tableau([borne, 'distance', '100 km', `${d.d1} + ${d.d2} km`], [bidon, 'essence', `${d.conso} L`, '?'], 'L’essence pour 100 km, puis pour tout le trajet.'),
    (d) => tableau([bidon, 'essence', '1 L', `${fr(d.essence)} L`], [piece, 'prix', `${euros(d.litre)} €`, '?'], 'Le prix d’un litre, puis celui de toute l’essence.')
];

// ── L'ENQUÊTE ──────────────────────────────────────────────────────────────
const HEURES = [1, 2, 3, 5];
const PEAU = ['#f8d3ab', '#dba06d', '#a96c41', '#fce3c8'], CHEV = ['#4a2f1b', '#26201d', '#c4712b', '#e4b94f'], PULL = ['#7fb2f0', '#8fd0a4', '#c1a6ee', '#f3b3c8'];
function eleve(x, y, i, c) {
    const p = PEAU[(i * 3 + 1) % 4], h = CHEV[(i * 5 + 2) % 4], t = c || PULL[(i * 7 + i % 3) % 4];
    return P(`M${x - 8} ${y}v-5q0 -7 8 -7t8 7v5z`, t) + P(`M${x + 3} ${y - 11.6}q5 1 5 6.6v5h-4z`, '#000', '', 0, { o: 0.1 }) + O(x, y - 17, 5.6, p) + (i % 2 ? P(`M${x - 6} ${y - 16}q-1 -8 6 -8t6 8q-2 -4 -6 -4t-6 4z`, h) : P(`M${x - 6.4} ${y - 12}q-2 -12 6.4 -12t6.4 12q-1 -7 -4 -8q-5 2 -8.8 8z`, h))
        + R(x - 3, y - 7.5, 6, 7, NUIT, { r: 1.2 }) + R(x - 2, y - 6.6, 4, 4.8, '#aee3ff');
}
/** Un élève par élève, rangés par durée ; chacun son téléphone. */
function foule(d, dehors) {
    let out = '', rang = 0;
    d.e.forEach((n, i) => {
        const x0 = 10 + i * 77, rangs = Math.ceil(n / 3);
        for (let r = rangs - 1; r >= 0; r--) for (let j = r * 3; j < Math.min(n, (r + 1) * 3); j++) out += eleve(x0 + 13 + (j % 3) * 21 + (r % 2 ? 2 : 0), 92 - r * 25, rang + j, dehors ? (i > 1 ? OR : '#9db9de') : '');
        rang += n;
        out += R(x0, 92, 68, 9, '#d9c9ff', { r: 3 }) + R(x0, 97, 68, 4, '#bda7f2', { r: 2 }) + E(x0 + 34, 114, `${HEURES[i]} h`, { t: 13 });
    });
    return out;
}
const ecrans = [
    (d) => svg(130, LILAS, foule(d), 'Un personnage par élève, rangés par durée d’écran.'),
    (d) => svg(146, LILAS, foule(d) + T(160, 139, 'chacun apporte ses heures, puis on partage', { t: 11.5, g: 600 }), 'Un personnage par élève : chacun apporte ses heures.'),
    (d) => svg(148, LILAS, R(161, 0, 159, 148, '#ffe3cf') + foule(d, true) + P('M161 6V126', 'none', ROUGE2, 2, { d: '6 5' }) + E(82, 136, 'conseillé', { f: '#dff3e2' }) + E(240, 136, 'trop', { f: '#ffd2b0' }), 'À droite du trait, les élèves qui dépassent deux heures.'),
    (d) => { const w = 250 * d.pct / 100, x = 56;
        const barre = (y, dedans) => R(x, y, 250, 24, BLANC, { r: 12, s: NUIT, e: 1.5 }) + P(`M${x + 12} ${y + 1}H${n1(x + w)}V${y + 23}H${x + 12}a11 11 0 0 1 0 -22z`, OR2) + P(`M${n1(x + w)} ${y}V${y + 24}`, 'none', NUIT, 1.5) + dedans;
        return svg(126, LILAS, R(12, 14, 30, 38, BLANC, { r: 4, s: NUIT, e: 1.4 }) + R(20, 10, 14, 7, OR2, { r: 2, s: NUIT, e: 1.2 }) + P('M18 26h18M18 33h18M18 40h11', 'none', GRIS, 2)
            + R(8, 90, 38, 22, '#fff1d6', { s: NUIT, e: 1.3 }) + P('M4 91L27 72L50 91Z', ROUGE, NUIT, 1.3) + R(23, 99, 8, 13, BOIS) + R(12, 97, 7, 6, EAU3) + R(35, 97, 7, 6, EAU3)
            + T(x + 4, 16, `l’enquête : ${d.N} élèves`, { a: 'start', t: 12 }) + barre(26, E(x + w / 2, 38, `${fr(d.pct)} %`, { t: 12 })) + T(x + 4, 76, `le collège : ${d.college} élèves`, { a: 'start', t: 12 }) + barre(86, Q(x + w / 2, 98, 13)), 'La même part, dans l’enquête et dans tout le collège.'); }
];

// ── LA PISCINE ─────────────────────────────────────────────────────────────
const vagues = (h) => P(`M0 ${h - 12}q10 -7 20 0${'t20 0'.repeat(15)}V${h}H0Z`, EAU3) + P(`M-8 ${h - 5}q10 -6 20 0${'t20 0'.repeat(16)}V${h}H0Z`, EAU);
const ticket = (x, y, s) => P(`M${x} ${y + 2}h46v7a4 4 0 0 0 0 8v8h-46v-8a4 4 0 0 0 0 -8z`, '#000', '', 0, { o: 0.1 }) + P(`M${x} ${y}h46v7a4 4 0 0 0 0 8v8h-46v-8a4 4 0 0 0 0 -8z`, '#fff8e2', '#d99a2b', 1.4) + P(`M${x + 7} ${y + 4}v15`, 'none', '#d99a2b', 1.2, { d: '2 2' }) + T(x + 26, y + 16, s, { t: 13 });
const tickets = (n, x, y, s, par = 6) => Array.from({ length: n }, (_, i) => ticket(x + (i % par) * 50, y + Math.floor(i / par) * 29, s)).join('');
const carteP = (x, y, prix) => R(x, y + 3, 92, 56, '#000', { r: 9, o: 0.12 }) + R(x, y, 92, 56, EAU2, { r: 9 }) + P(`M${x} ${y + 38}q8 -6 16 0t16 0t16 0t16 0t16 0t12 0v9q0 9 -9 9h-74q-9 0 -9 -9z`, EAU3) + O(x + 66, y + 27, 5, '#f8d3ab') + P(`M${x + 61} ${y + 25}q5 -7 10 0z`, ROUGE) + P(`M${x + 60} ${y + 34}q-9 -9 -18 -2`, 'none', '#f8d3ab', 3.4) + T(x + 24, y + 17, 'CARTE', { t: 10, c: BLANC, g: 800 }) + E(x + 26, y + 32, `${prix} €`);
const piscine = [
    (d) => { const h = 24 + Math.ceil(d.n / 6) * 29; return svg(h + 14, LAGON, vagues(h + 14) + tickets(d.n, 12, 12, `${d.a} €`), 'Un ticket à payer pour chaque séance.'); },
    (d) => { const h = 26 + Math.max(2, Math.ceil(d.n / 4)) * 29; return svg(h + 14, LAGON, vagues(h + 14) + carteP(8, 14, d.carte) + T(108, 48, '+', { t: 20 }) + tickets(d.n, 118, 12, `${d.b} €`, 4), 'La carte se paie une fois, puis un ticket pour chaque séance.'); },
    (d) => { const w = 296 * d.b / d.a, g = Math.max(18, (d.a - d.b) * 296 / d.carte);
        return svg(158, LAGON, vagues(158) + T(12, 18, `une séance sans carte : ${d.a} €`, { a: 'start', t: 12 }) + R(12, 26, 296, 26, OR2, { r: 6, s: NUIT, e: 1.4 }) + P(`M18 26h${n1(w - 6)}v26h${n1(6 - w)}a6 6 0 0 1 -6 -6v-14a6 6 0 0 1 6 -6z`, EAU, NUIT, 1.4) + E(12 + w / 2, 39, `${d.b} € avec la carte`, { t: 11.5 }) + E(12 + (w + 296) / 2, 39, `${d.a - d.b} €`, { t: 11.5 }) + T(12 + (w + 296) / 2, 66, 'gagnés', { t: 12 })
            + T(12, 88, `la carte : ${d.carte} € à regagner`, { a: 'start', t: 12 }) + R(12, 96, 296, 26, BLANC, { r: 6, s: NUIT, e: 1.4 }) + [0, 1].map((i) => R(13 + i * g, 97, g - 1, 24, OR2) + P(`M${n1(12 + (i + 1) * g)} 96v26`, 'none', NUIT, 1.2) + T(12 + (i + 0.5) * g, 113, d.a - d.b, { t: 12 })).join('')
            + E(300, 109, `combien de fois ${d.a - d.b} € ?`, { a: 'end', f: '#ffe9cf', s: OR, t: 11.5 }), 'Chaque séance fait regagner un peu du prix de la carte.'); },
    (d) => { const k = 296 / d.budget, c = d.carte * k, s = Math.max(23, d.b * k);
        return svg(122, LAGON, vagues(122) + P('M12 14v10M12 19H308M308 14v10', 'none', NUIT, 1.5) + E(160, 19, `les ${d.budget} € de sa grand-mère`) + R(12, 38, 296, 34, BLANC, { r: 6, s: NUIT, e: 1.4 }) + P(`M18 38H${n1(12 + c)}V72H18a6 6 0 0 1 -6 -6V44a6 6 0 0 1 6 -6z`, EAU2, NUIT, 1.4) + E(12 + c / 2, 55, `${d.carte} €`)
            + [0, 1].map((i) => R(12 + c + i * s, 38, s, 34, '#fff1c9', { s: '#d99a2b', e: 1.4 }) + T(12 + c + (i + 0.5) * s, 59.5, d.b, { t: 12 })).join('') + T(18 + c + 2 * s, 59, '…', { a: 'start', t: 20 }) + Q(270, 55, 13) + T(12 + c / 2, 88, 'la carte', { t: 12 }) + T(308, 88, `des séances à ${d.b} €`, { t: 12, a: 'end' }), 'La carte d’abord, puis des séances avec ce qui reste.'); }
];

// ── L'ARBRE ────────────────────────────────────────────────────────────────
const arbre = [
    (d) => { const p = d.bat / d.ombreBat, sol = 134, ob = 42, oa = 134, hb = ob * p, ha = oa * p, xb = 64, xa = 172;
        return svg(168, CIEL, soleil(22, 22, 11) + nuage(250, 26) + collines(108, 168) + P(`M${xb} ${sol}l${ob} -2v5l${-ob} 0z`, '#4e8f4a', '', 0, { o: 0.55 }) + P(`M${xa} ${sol - 3}L${xa + oa * 0.6} ${sol - 5}Q${xa + oa + 6} ${sol} ${xa + oa * 0.6} ${sol + 6}L${xa} ${sol + 4}Z`, '#4e8f4a', '', 0, { o: 0.55 })
            + P(`M${xb} ${sol}V${n1(sol - hb)}`, 'none', NUIT, 7) + P(`M${xb} ${sol}V${n1(sol - hb)}`, 'none', BOIS3, 4) + unArbre(xa, sol, ha)
            + P(`M${n1(xb - 16)} ${n1(sol - hb - 16 * p)}L${xb + ob} ${sol}M${n1(xa - 30)} ${n1(sol - ha - 30 * p)}L${xa + oa} ${sol}`, 'none', OR, 2, { d: '6 5' })
            + E(29, sol - hb / 2 + 2, `${euros(d.bat)} m`) + E(xb + ob / 2, sol + 19, `${euros(d.ombreBat)} m`) + Q(xa - 34, sol - ha / 2 + 16, 14) + E(xa + oa / 2, sol + 19, `ombre : ${d.ombre} m`), 'Les rayons du soleil sont parallèles : les deux triangles ont la même forme.'); },
    (d) => { const sol = 128, x = 88;
        return svg(164, CIEL, nuage(150, 20) + nuage(280, 34, 0.8) + collines(104, 164) + maison(236, sol) + unArbre(x, sol, 106) + P('M118 28A110 110 0 0 1 164 62', 'none', OR, 3, { d: '8 6' }) + fleche(158, 55, 169, 69, OR, 3)
            + coteV(28, sol - 106, sol, `${fr(d.haut)} m`) + cote(x, 236, sol + 18, `${d.maison} m`), 'L’arbre tombe vers la maison ; le dessin n’est pas à l’échelle.'); },
    (d) => { const x = 160, r = 46, y1 = 30, y2 = 130; let ecorce = '';
        [-34, -20, -6, 9, 22, 35].forEach((q, i) => { const c = Math.sqrt(1 - (q / r) ** 2) * 13; ecorce += `M${x + q} ${n1(y1 + c + 6 + i * 3)}v${20 + (i % 3) * 14}M${x + q + 3} ${n1(y1 + c + 58 - i * 2)}v${16 + (i % 2) * 10}`; });
        return svg(168, CIEL, nuage(50, 26) + collines(110, 168) + O(x + 4, y2 + 8, r + 8, '#000', { ry: 13, o: 0.14 }) + P(`M${x - r} ${y1}V${y2}a${r} 13 0 0 0 ${2 * r} 0V${y1}z`, BOIS) + P(`M${x + 14} ${y1}V${y2 + 12.3}a${r} 13 0 0 0 ${r - 14} -12.3V${y1}z`, BOIS2, '', 0, { o: 0.65 }) + P(ecorce, 'none', BOIS2, 2)
            + O(x, y1, r, BOIS3, { ry: 13, s: BOIS2, e: 2 }) + O(x, y1, r * 0.7, 'none', { ry: 9, s: BOIS, e: 1.2 }) + O(x, y1, r * 0.38, 'none', { ry: 5, s: BOIS, e: 1.2 }) + P(`M${x} ${y1}h${r}`, 'none', NUIT, 2.4) + O(x, y1, 2.6, NUIT)
            + E(216, y1, `${fr(d.ray * 100)} cm`, { a: 'start' }) + T(218, y1 + 26, 'c’est', { a: 'start', t: 12, g: 600 }) + Q(262, y1 + 22, 11) + T(278, y1 + 26, 'm', { a: 'start', t: 13 }) + coteV(90, y1, y2, `${d.coupe} m`), 'Le tronc coupé est un cylindre : un rayon, une hauteur.'); },
    (d) => tableau([rondin, 'volume', '1 m³', `${fr(d.vol)} m³`], [piece, 'prix', `${d.prix} €`, '?'], 'Le prix d’un mètre cube, puis celui de tout le tronc.')
];

// ── LE PROGRAMME ───────────────────────────────────────────────────────────
/** Quatre jetons sur un tapis roulant, trois machines. */
function chaine(d, cases, dit, retour) {
    const ops = [`× ${d.m}`, `+ ${d.p}`, `× ${d.k}`], teintes = [['#7fb2f0', '#5a90d6'], ['#8fd0a4', '#62ac7c'], ['#f3a6bd', '#d67f99']], y = 62, pas = 88, x0 = 28;
    let out = R(0, y + 20, L, 12, '#6a7590') + R(0, y + 20, L, 3, '#8d98b3');
    for (let i = 0; i < 17; i++) out += O(10 + i * 19, y + 28, 2.6, PALE);
    ops.forEach((o, i) => {
        const x = x0 + i * pas + 44, [c, c2] = teintes[i];
        out += P(`M${x - 11} ${y - 42}h22l-6 11h-10z`, c2, NUIT, 1.4) + R(x - 23, y - 31, 46, 51, c, { r: 8, s: NUIT, e: 1.5 }) + P(`M${x + 14} ${y - 30}h2q6 0 6 7v36q0 6 -6 6h-2z`, c2) + O(x - 14, y + 11, 2.4, JAUNE) + O(x - 6, y + 11, 2.4, ROUGE) + R(x - 18, y - 24, 36, 23, BLANC, { r: 5, s: NUIT, e: 1.2 }) + T(x, y - 7.5, o, { t: 14, g: 800 });
    });
    cases.forEach((c, i) => {
        const x = x0 + i * pas;
        out += c === '?' ? Q(x, y + 4, 16) : c === '' ? O(x, y + 4, 14, BLANC, { s: GRIS, e: 1.8 }).replace('/>', ' stroke-dasharray="4 3"/>') : O(x, y + 6, 16, '#d99a2b') + O(x, y + 4, 16, JAUNE, { s: NUIT, e: 1.5 }) + T(x, y + 9, c, { t: String(c).length > 2 ? 12.5 : 16, g: 800 });
    });
    if (retour) out += [2, 1, 0].map((i) => fleche(x0 + (i + 1) * pas - 14, y + 44, x0 + i * pas + 14, y + 44, OR, 2.6)).join('') + T(160, y + 64, 'pour remonter, on défait, en partant de la fin', { t: 11.5, g: 600 });
    return svg(retour ? y + 74 : y + 42, LILAS, out, dit);
}
const programme = [
    (d) => chaine(d, [d.x1, '', '', '?'], 'Le nombre de départ passe dans trois machines.'),
    (d) => chaine(d, [fr(d.x2), '', '', '?'], 'Le même chemin, avec un nombre négatif.'),
    (d) => chaine(d, ['x', '', '', '?'], 'Le même chemin, en partant de x.'),
    (d) => chaine(d, ['?', '', '', d.but], 'On connaît l’arrivée, on cherche le départ.', true)
];

const TOUS = { chambre, cuve, trajet, ecrans, piscine, arbre, programme };
/** Le schéma de la question `k` du problème `id`, avec les nombres de l'élève. */
export const schemaBrevet = (id, d, k) => TOUS[id][k](d);

// LES SOLIDES EN TROIS DIMENSIONS, QUI TOURNENT : le modèle et la projection.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// Rémy, 15 décembre : « Pour les sections ce serait bien d'avoir des animations
// 3D avec rotation autour. »
//
// ── POURQUOI UN DESSIN QUI TOURNE ────────────────────────────────────────────
//
// Une perspective cavalière est une CONVENTION : l'élève de 3e doit déjà savoir
// la lire pour voir qu'une ellipse teintée est un disque horizontal. Le solide
// qui tourne lève l'ambiguïté sans un mot — la coupe garde sa forme pendant
// que tout le reste bouge, et c'est précisément ce qu'on veut lui faire voir.
//
// LA LIGNE ROUGE EST RESPECTÉE : l'élève REGARDE, il ne construit rien. On
// fait tourner un objet comme on le ferait tourner dans la main ; aucun tracé
// ne se fait à la souris.
//
// ── CE QUE FAIT CE MODULE, ET CE QU'IL NE FAIT PAS ───────────────────────────
//
// Il est SANS DOM (il se teste sous Node) :
//   - `modeleDe(recette)` bâtit le solide : sommets, faces orientées vers
//     l'extérieur, arêtes, et le plan de coupe ;
//   - la SECTION n'est pas dessinée à la main : c'est l'intersection exacte du
//     plan avec les arêtes du solide. Elle est donc toujours juste, à tout
//     angle, et un cylindre coupé parallèlement à son axe donne un rectangle
//     parce que la géométrie le dit, pas parce qu'on l'a écrit ;
//   - `rendreSolide(recette, angle)` rend le SVG d'une image.
//
// Les solides ronds sont des polyèdres à 48 côtés. Leurs arêtes « lisses »
// (entre deux facettes presque coplanaires) ne se tracent pas, sauf quand
// elles forment la SILHOUETTE : c'est ainsi que les génératrices du bord d'un
// cylindre apparaissent, et elles seulement.
//
// Les conventions des volumes tiennent (`core/volumes.js`) : arête vue en
// trait plein, arête cachée en pointillés. On les calcule, image par image :
// une arête est vue si l'une de ses deux faces regarde l'élève.
//
// La boule n'a ni face ni arête : on la dessine à part — son contour, son
// équateur et le cercle de la coupe, vus ou cachés selon le côté de la sphère
// où passe chaque morceau.

const COTES = 48;
/** Inclinaison du regard, en radians : on voit le solide un peu par-dessus. */
const INCLINAISON = 0.42;

const sous = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const vect = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const scal = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norme = (a) => Math.hypot(a[0], a[1], a[2]);
const unit = (a) => { const n = norme(a) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };

/* ── LES SOLIDES ─────────────────────────────────────────────────────────── */
//
// Repère : y vers le HAUT, le solide posé sur y = 0 (la boule, centrée en 0).

function prisme(base, h) {
    const n = base.length;
    const sommets = [...base.map(([x, z]) => [x, 0, z]), ...base.map(([x, z]) => [x, h, z])];
    const faces = [base.map((_, i) => i), base.map((_, i) => n + i)];
    for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        faces.push([i, j, n + j, n + i]);
    }
    return { sommets, faces };
}

function pointe(base, h) {
    const n = base.length;
    const sommets = [...base.map(([x, z]) => [x, 0, z]), [0, h, 0]];
    const faces = [base.map((_, i) => i)];
    for (let i = 0; i < n; i++) faces.push([i, (i + 1) % n, n]);
    return { sommets, faces };
}

const cercle = (r, n = COTES) => Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 2 * Math.PI;
    return [r * Math.cos(a), r * Math.sin(a)];
});

/**
 * Le solide d'une recette.
 *
 * recette = { solide: 'pave'|'cylindre'|'cone'|'pyramide'|'boule',
 *             L, l, h (pavé), R, H (ronds, pyramide : R = demi-côté),
 *             plan: { axe: 'x'|'y'|'z', a } }  — le plan d'équation axe = a.
 */
export function modeleDe(recette) {
    const r = recette;
    let m;
    if (r.solide === 'pave') {
        const x = r.L / 2, z = r.l / 2;
        m = prisme([[-x, -z], [x, -z], [x, z], [-x, z]], r.h);
    } else if (r.solide === 'cylindre') m = prisme(cercle(r.R), r.H);
    else if (r.solide === 'cone') m = pointe(cercle(r.R), r.H);
    else if (r.solide === 'pyramide') m = pointe([[-r.R, -r.R], [r.R, -r.R], [r.R, r.R], [-r.R, r.R]], r.H);
    else return { boule: true, R: r.R, plan: r.plan };
    return orienter(m, r.plan);
}

/** Faces tournées vers l'extérieur, normales, arêtes et la section. */
function orienter(m, plan) {
    const { sommets } = m;
    const centre = sommets.reduce((s, p) => [s[0] + p[0], s[1] + p[1], s[2] + p[2]], [0, 0, 0])
        .map(c => c / sommets.length);
    const faces = m.faces.map(f => {
        let n = unit(vect(sous(sommets[f[1]], sommets[f[0]]), sous(sommets[f[2]], sommets[f[0]])));
        // Une face dont la normale rentre est retournée : le test « vue ou
        // cachée » ne vaut que pour des normales qui sortent.
        if (scal(n, sous(sommets[f[0]], centre)) < 0) { f = [...f].reverse(); n = n.map(c => -c); }
        return { s: f, n, d: scal(n, sommets[f[0]]) };
    });
    const parCle = new Map();
    faces.forEach((f, fi) => f.s.forEach((a, k) => {
        const b = f.s[(k + 1) % f.s.length];
        const cle = a < b ? `${a}-${b}` : `${b}-${a}`;
        if (!parCle.has(cle)) parCle.set(cle, { a: Math.min(a, b), b: Math.max(a, b), faces: [] });
        parCle.get(cle).faces.push(fi);
    }));
    const aretes = [...parCle.values()].map(e => ({
        ...e,
        // LISSE : deux facettes presque dans le même plan (le flanc d'un
        // cylindre). Vive : l'arête d'un pavé, le bord d'une base.
        lisse: scal(faces[e.faces[0]].n, faces[e.faces[1]].n) > Math.cos(Math.PI / 9)
    }));
    return { sommets, faces, aretes, centre, plan, section: plan ? sectionDe(sommets, aretes, plan) : [] };
}

/**
 * La section : les points où le plan coupe les arêtes, rangés en tournant.
 * Le solide est convexe, donc la section est un polygone convexe.
 */
export function sectionDe(sommets, aretes, plan) {
    const i = { x: 0, y: 1, z: 2 }[plan.axe];
    const pts = [];
    for (const e of aretes) {
        const p = sommets[e.a], q = sommets[e.b];
        const u = p[i] - plan.a, v = q[i] - plan.a;
        if (u === 0 && v === 0) continue;
        if (u * v > 0) continue;
        const t = u / (u - v);
        pts.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]);
    }
    // Deux arêtes qui se rejoignent au même sommet donnent deux fois le point.
    const uniques = pts.filter((p, k) => pts.findIndex(q => norme(sous(p, q)) < 1e-6) === k);
    if (uniques.length < 3) return [];
    const c = uniques.reduce((s, p) => [s[0] + p[0], s[1] + p[1], s[2] + p[2]], [0, 0, 0]).map(v => v / uniques.length);
    const [j, k] = [0, 1, 2].filter(x => x !== i);
    return uniques.sort((p, q) => Math.atan2(p[k] - c[k], p[j] - c[j]) - Math.atan2(q[k] - c[k], q[j] - c[j]));
}

/* ── LA PROJECTION ───────────────────────────────────────────────────────── */

/** Tourne autour de l'axe vertical, puis incline le regard. */
export function tourner(p, angle, incl = INCLINAISON) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const x = p[0] * c + p[2] * s, z = -p[0] * s + p[2] * c;
    const ci = Math.cos(incl), si = Math.sin(incl);
    return [x, p[1] * ci - z * si, p[1] * si + z * ci];
}

/** La face regarde-t-elle l'élève ? (z vers lui, après rotation). */
const regarde = (n, angle) => tourner(n, angle)[2] > 1e-9;

const TRAIT = 'stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round" stroke-linecap="round"';
const CACHE = 'stroke="currentColor" stroke-width="1.4" stroke-dasharray="5 4" fill="none" opacity=".7"';
const COUPE = 'fill="var(--primary, #4f46e5)" fill-opacity=".32" stroke="none"';
const BORD_VU = 'stroke="var(--primary, #4f46e5)" stroke-width="2.4" fill="none" stroke-linecap="round"';
const BORD_CACHE = 'stroke="var(--primary, #4f46e5)" stroke-width="1.6" stroke-dasharray="4 3" fill="none"';
const PLAN = 'fill="var(--primary, #4f46e5)" fill-opacity=".07" stroke="var(--primary, #4f46e5)" stroke-opacity=".35" stroke-width="1"';

const f1 = (v) => (Math.round(v * 10) / 10).toString();

/** Le carré du plan de coupe, un peu plus grand que le solide. */
function coinsDuPlan(plan, bornes) {
    const i = { x: 0, y: 1, z: 2 }[plan.axe];
    const [j, k] = [0, 1, 2].filter(x => x !== i);
    const marge = 0.12 * Math.max(bornes.max[j] - bornes.min[j], bornes.max[k] - bornes.min[k]);
    const coin = (u, v) => { const p = [0, 0, 0]; p[i] = plan.a; p[j] = u; p[k] = v; return p; };
    const [a, b, c, d] = [bornes.min[j] - marge, bornes.max[j] + marge, bornes.min[k] - marge, bornes.max[k] + marge];
    return [coin(a, c), coin(b, c), coin(b, d), coin(a, d)];
}

/**
 * L'échelle et le centre, FIXES pendant la rotation : le dessin ne respire pas.
 *
 * LE CADRE EST L'ENCOMBREMENT EXACT D'UN TOUR AUTOUR DE L'AXE VERTICAL, pas la
 * sphère qui contient le solide. La sphère était trop prudente : MESURÉ au
 * téléphone, le cylindre de la première question occupait le tiers de son
 * cadre. Pendant un tour, un point à la distance ρ de l'axe ne s'écarte jamais
 * de plus de ρ à l'horizontale, et de |y|·cos i + ρ·sin i à la verticale.
 */
function cadrage(points, largeur, hauteur, incl = INCLINAISON) {
    const ys = points.map(p => p[1]);
    const c = [0, (Math.min(...ys) + Math.max(...ys)) / 2, 0];
    const rho = (p) => Math.hypot(p[0], p[2]);
    const demiL = Math.max(...points.map(rho));
    const demiH = Math.max(...points.map(p => Math.abs(p[1] - c[1]) * Math.cos(incl) + rho(p) * Math.sin(incl)));
    const echelle = Math.min((largeur / 2 - 6) / demiL, (hauteur / 2 - 6) / demiH);
    return { c, echelle };
}

/**
 * Le SVG (contenu seulement) d'une image du solide, vu sous l'angle donné.
 */
export function rendreSolide(recette, angle = 0.6, largeur = 260, hauteur = 220) {
    const m = modeleDe(recette);
    if (m.boule) return rendreBoule(m, angle, largeur, hauteur);
    const bornes = {
        min: [0, 1, 2].map(i => Math.min(...m.sommets.map(p => p[i]))),
        max: [0, 1, 2].map(i => Math.max(...m.sommets.map(p => p[i])))
    };
    const plan = m.plan ? coinsDuPlan(m.plan, bornes) : [];
    const { c, echelle } = cadrage([...m.sommets, ...plan], largeur, hauteur);
    const ecran = (p) => {
        const q = tourner(sous(p, c), angle);
        return [largeur / 2 + q[0] * echelle, hauteur / 2 - q[1] * echelle];
    };
    const pt = (p) => { const [x, y] = ecran(p); return `${f1(x)},${f1(y)}`; };
    const vue = m.faces.map(f => regarde(f.n, angle));

    const pleins = [], caches = [];
    for (const e of m.aretes) {
        const [v1, v2] = e.faces.map(fi => vue[fi]);
        const seg = `M${pt(m.sommets[e.a])}L${pt(m.sommets[e.b])}`;
        if (e.lisse) {
            if (v1 !== v2) pleins.push(seg);         // la silhouette d'un flanc rond
        } else if (v1 || v2) pleins.push(seg);
        else caches.push(seg);
    }

    let coupe = '';
    if (m.section.length >= 3) {
        const s = m.section;
        // LE BORD DE LA COUPE, VU OU CACHÉ : chaque morceau court sur une face
        // du solide, et il est vu si cette face regarde l'élève.
        const bordVu = [], bordCache = [];
        for (let k = 0; k < s.length; k++) {
            const p = s[k], q = s[(k + 1) % s.length];
            const mil = p.map((v, i) => (v + q[i]) / 2);
            const fi = m.faces.findIndex(f => Math.abs(scal(f.n, mil) - f.d) < 1e-5 && f.n[{ x: 0, y: 1, z: 2 }[m.plan.axe]] !== 1 && f.n[{ x: 0, y: 1, z: 2 }[m.plan.axe]] !== -1);
            const seg = `M${pt(p)}L${pt(q)}`;
            (fi >= 0 && vue[fi] ? bordVu : bordCache).push(seg);
        }
        coupe = `<polygon points="${s.map(pt).join(' ')}" ${COUPE}/>`
            + (bordCache.length ? `<path d="${bordCache.join('')}" ${BORD_CACHE}/>` : '')
            + (bordVu.length ? `<path d="${bordVu.join('')}" ${BORD_VU}/>` : '');
    }
    return (plan.length ? `<polygon points="${plan.map(pt).join(' ')}" ${PLAN}/>` : '')
        + (caches.length ? `<path d="${caches.join('')}" ${CACHE}/>` : '')
        + coupe
        + (pleins.length ? `<path d="${pleins.join('')}" ${TRAIT}/>` : '');
}

/** La boule : contour, équateur, cercle de coupe, centre. */
function rendreBoule(m, angle, largeur, hauteur) {
    const R = m.R;
    const plan = m.plan ? coinsDuPlan(m.plan, { min: [-R, -R, -R], max: [R, R, R] }) : [];
    // LA BOULE RESTE CENTRÉE (le plan est reflété pour que le milieu reste 0), et
    // son contour est un cercle de rayon R sous tout angle : l'échelle le loge.
    const miroir = plan.map(p => [p[0], -p[1], p[2]]);
    const { echelle: e0 } = cadrage([[R, 0, 0], [0, R, 0], [0, -R, 0], ...plan, ...miroir], largeur, hauteur);
    const echelle = Math.min(e0, (Math.min(largeur, hauteur) / 2 - 6) / R);
    const ecran = (p) => { const q = tourner(p, angle); return [largeur / 2 + q[0] * echelle, hauteur / 2 - q[1] * echelle]; };
    const pt = (p) => { const [x, y] = ecran(p); return `${f1(x)},${f1(y)}`; };
    // Un cercle horizontal à la hauteur y : le morceau est vu si le point de
    // la sphère regarde l'élève (sa normale, c'est lui-même).
    const parallele = (y, attrVu, attrCache) => {
        const r = Math.sqrt(Math.max(0, R * R - y * y)), n = 96;
        const vu = [], cache = [];
        for (let k = 0; k < n; k++) {
            const a = (k / n) * 2 * Math.PI, b = ((k + 1) / n) * 2 * Math.PI;
            const p = [r * Math.cos(a), y, r * Math.sin(a)], q = [r * Math.cos(b), y, r * Math.sin(b)];
            const mil = [(p[0] + q[0]) / 2, y, (p[2] + q[2]) / 2];
            (tourner(mil, angle)[2] >= 0 ? vu : cache).push(`M${pt(p)}L${pt(q)}`);
        }
        return { vu, cache, r, attrVu, attrCache };
    };
    const eq = parallele(0);
    let coupe = '';
    if (m.plan) {
        const y = m.plan.a, c = parallele(y);
        const n = 96;
        const disque = Array.from({ length: n }, (_, k) => {
            const a = (k / n) * 2 * Math.PI;
            return pt([c.r * Math.cos(a), y, c.r * Math.sin(a)]);
        });
        coupe = `<polygon points="${disque.join(' ')}" ${COUPE}/>`
            + `<path d="${c.cache.join('')}" ${BORD_CACHE}/><path d="${c.vu.join('')}" ${BORD_VU}/>`;
    }
    const [cx, cy] = ecran([0, 0, 0]);
    return (plan.length ? `<polygon points="${plan.map(pt).join(' ')}" ${PLAN}/>` : '')
        + `<path d="${eq.cache.join('')}" ${CACHE}/>`
        + coupe
        + `<path d="${eq.vu.join('')}" ${TRAIT}/>`
        + `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(R * echelle)}" ${TRAIT}/>`
        + `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="2.6" fill="currentColor"/>`;
}

/**
 * Le `<svg>` complet, prêt pour l'énoncé : la première image, et la recette
 * que `ui/solides3d.js` relit pour le faire tourner.
 *
 * LA RECETTE VA DANS UN ATTRIBUT ENTRE APOSTROPHES : du JSON de nombres et de
 * mots sans apostrophe, donc rien à échapper.
 */
export function solide3dSvg(recette, aria, largeur = 260, hauteur = 220) {
    return `<svg class="fig-svg ss-svg ss-3d" viewBox="0 0 ${largeur} ${hauteur}" role="img" aria-label="${aria}"`
        + ` data-solide3d='${JSON.stringify(recette)}'>${rendreSolide(recette, ANGLE_DEPART, largeur, hauteur)}</svg>`;
}

/** L'angle de la première image : ni de face, ni de profil. */
export const ANGLE_DEPART = 0.6;

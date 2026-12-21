// MICRO MATH — NOTRE QUARTIER.
//
// Rémy, 21 décembre : « J'aimerai bien un mode dans le paramètre où on peut
// avoir notre quartier. »
//
// LE PROFESSEUR CHOISIT, L'ÉLÈVE ROULE. La recherche d'adresse et le plan
// viennent d'OpenStreetMap, et seul le professeur les interroge, une fois, dans
// les réglages de l'étape (`ui/choisirQuartier.js`). Ce qui en sort est un PLAN
// COMPACT, en mètres entiers, rangé dans l'étape comme n'importe quel réglage :
// l'élève n'appelle personne — ni réseau, ni adresse qui sorte de la classe —
// et la balade marche hors ligne.
//
// TROIS CHOIX, MESURÉS SUR LA TAILLE DU CANEVAS. La ville est cuite d'un seul
// tenant dans un canevas, et un iPad refuse au-delà de 16 777 216 pixels.
// À 10 pixels par mètre, un carré de 380 m fait 3 800 px de côté (14,4 M) :
// c'est 180 m autour du collège, de quoi faire trente calculs sans repasser
// deux fois par la même rue. Les rues ont 22 m de large (110 px de chaque
// côté de l'axe, trois voies de portique) ; une maison qui avance à moins de
// 8,5 m de l'axe est RÉTRÉCIE vers son centre, ou retirée si cela ne suffit
// pas — sinon une rue de centre-ville serait un mur.
//
// Ce module est PUR : ni document, ni réseau. Il convertit (`planDepuisOverpass`),
// relit (`lirePlan`) et construit la ville où l'on roule (`villeDepuisPlan`).

export const ECHELLE = 10;            // pixels par mètre
export const RAYON = 180;             // mètres, du centre au bord du plan
const MARGE = 10;                     // mètres de plus, pour ne pas couper une rue au ras du bord
export const COTE = 2 * (RAYON + MARGE);   // le côté du carré, en mètres (380)
export const DEMI_QUARTIER = 110;     // demi-largeur d'une rue, en pixels
const DEGAGEMENT = 8.5;               // mètres libres entre l'axe d'une rue et une maison
const MAX_MAISONS = 320;
const MAX_POINTS_MAISON = 8;

/** Les voies où l'on roule. Ni sentiers, ni pistes cyclables, ni escaliers. */
const VOIES = new Set(['primary', 'secondary', 'tertiary', 'unclassified', 'residential', 'living_street',
    'pedestrian', 'service', 'primary_link', 'secondary_link', 'tertiary_link', 'trunk', 'trunk_link']);
const PARCS = new Set(['park', 'garden', 'playground', 'pitch', 'recreation_ground']);
const VERTS = new Set(['grass', 'recreation_ground', 'meadow', 'village_green']);

/**
 * LA REQUÊTE OVERPASS. `around` est un CERCLE : son rayon est la demi-diagonale
 * du carré, sans quoi les coins du plan resteraient vides.
 */
export function requeteOverpass(lat, lon) {
    const r = Math.ceil((RAYON + MARGE) * Math.SQRT2);
    const a = `(around:${r},${lat.toFixed(6)},${lon.toFixed(6)})`;
    return `[out:json][timeout:25];(`
        + `way["highway"]${a};`
        + `way["building"]${a};`
        // Les seuls verts qu'on dessine : un `landuse` résidentiel couvre tout
        // le quartier et alourdirait la réponse pour rien.
        + `way["leisure"~"^(park|garden|playground|pitch|recreation_ground)$"]${a};`
        + `way["landuse"~"^(grass|recreation_ground|meadow|village_green)$"]${a};`
        + `way["natural"="water"]${a};`
        + `);out body;>;out skel qt;`;
}

// ── Géométrie ────────────────────────────────────────────────────────────

const dist2PointSegment = (px, py, ax, ay, bx, by) => {
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy;
    let t = l2 ? ((px - ax) * dx + (py - ay) * dy) / l2 : 0;
    t = Math.max(0, Math.min(1, t));
    const qx = ax + t * dx - px, qy = ay + t * dy - py;
    return qx * qx + qy * qy;
};

function segmentsSeCoupent(a, b, c, d) {
    const o = (p, q, r) => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x));
    return o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b);
}

function distSegments(a, b, c, d) {
    if (segmentsSeCoupent(a, b, c, d)) return 0;
    return Math.sqrt(Math.min(
        dist2PointSegment(a.x, a.y, c.x, c.y, d.x, d.y), dist2PointSegment(b.x, b.y, c.x, c.y, d.x, d.y),
        dist2PointSegment(c.x, c.y, a.x, a.y, b.x, b.y), dist2PointSegment(d.x, d.y, a.x, a.y, b.x, b.y)));
}

export function dansLePolygone(points, x, y) {
    let dedans = false;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
        const a = points[i], b = points[j];
        if ((a.y > y) !== (b.y > y) && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) dedans = !dedans;
    }
    return dedans;
}

function aire(points) {
    let s = 0;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) s += (points[j].x + points[i].x) * (points[j].y - points[i].y);
    return Math.abs(s) / 2;
}

function centre(points) {
    let x = 0, y = 0;
    for (const p of points) { x += p.x; y += p.y; }
    return { x: x / points.length, y: y / points.length };
}

/** Douglas-Peucker : on garde la forme, on jette les points qui n'y changent rien. */
function simplifier(points, tolerance) {
    if (points.length <= 2) return points.slice();
    const t2 = tolerance * tolerance;
    const garder = new Uint8Array(points.length);
    garder[0] = garder[points.length - 1] = 1;
    const pile = [[0, points.length - 1]];
    while (pile.length) {
        const [i, j] = pile.pop();
        let max = 0, k = -1;
        for (let m = i + 1; m < j; m++) {
            const d = dist2PointSegment(points[m].x, points[m].y, points[i].x, points[i].y, points[j].x, points[j].y);
            if (d > max) { max = d; k = m; }
        }
        if (k >= 0 && max > t2) { garder[k] = 1; pile.push([i, k], [k, j]); }
    }
    return points.filter((_, i) => garder[i]);
}

/** Un contour fermé, réduit à `max` points au plus. */
function contourReduit(points, max, tolerance = 0.8) {
    let p = points.slice();
    if (p.length > 1 && p[0].x === p[p.length - 1].x && p[0].y === p[p.length - 1].y) p.pop();
    let t = tolerance;
    while (p.length > max && t < 12) { p = simplifier([...p, p[0]], t).slice(0, -1); t *= 1.6; }
    if (p.length > max) {
        const pas = p.length / max;
        p = Array.from({ length: max }, (_, i) => p[Math.floor(i * pas)]);
    }
    return p;
}

/** Une ligne coupée au carré [0, cote] : elle peut en sortir et y revenir. */
function couperAuCarre(points, cote) {
    const morceaux = [];
    let cours = [];
    const dedans = (p) => p.x >= 0 && p.x <= cote && p.y >= 0 && p.y <= cote;
    for (let i = 0; i < points.length - 1; i++) {
        const a = points[i], b = points[i + 1];
        // Liang-Barsky.
        let t0 = 0, t1 = 1;
        const dx = b.x - a.x, dy = b.y - a.y;
        const bords = [[-dx, a.x], [dx, cote - a.x], [-dy, a.y], [dy, cote - a.y]];
        let rejete = false;
        for (const [p, q] of bords) {
            if (p === 0) { if (q < 0) { rejete = true; break; } continue; }
            const r = q / p;
            if (p < 0) { if (r > t1) { rejete = true; break; } if (r > t0) t0 = r; }
            else { if (r < t0) { rejete = true; break; } if (r < t1) t1 = r; }
        }
        if (rejete) { if (cours.length > 1) morceaux.push(cours); cours = []; continue; }
        const pa = { x: a.x + t0 * dx, y: a.y + t0 * dy };
        const pb = { x: a.x + t1 * dx, y: a.y + t1 * dy };
        if (!cours.length) cours.push(pa);
        cours.push(pb);
        if (t1 < 1 || !dedans(b)) { if (cours.length > 1) morceaux.push(cours); cours = []; }
    }
    if (cours.length > 1) morceaux.push(cours);
    return morceaux;
}

/** Une grille de segments : on ne regarde que les cases voisines. */
function grilleDeSegments(segments, cellule) {
    const cases = new Map();
    const cle = (i, j) => i * 100003 + j;
    for (const s of segments) {
        const i0 = Math.floor(Math.min(s.a.x, s.b.x) / cellule), i1 = Math.floor(Math.max(s.a.x, s.b.x) / cellule);
        const j0 = Math.floor(Math.min(s.a.y, s.b.y) / cellule), j1 = Math.floor(Math.max(s.a.y, s.b.y) / cellule);
        for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
            const k = cle(i, j);
            if (!cases.has(k)) cases.set(k, []);
            cases.get(k).push(s);
        }
    }
    return {
        pres(x0, y0, x1, y1) {
            const vus = new Set();
            const out = [];
            for (let i = Math.floor(x0 / cellule); i <= Math.floor(x1 / cellule); i++) {
                for (let j = Math.floor(y0 / cellule); j <= Math.floor(y1 / cellule); j++) {
                    for (const s of cases.get(cle(i, j)) || []) if (!vus.has(s)) { vus.add(s); out.push(s); }
                }
            }
            return out;
        }
    };
}

const segmentsDe = (rues) => rues.flatMap((r, ir) => r.points.slice(1).map((b, i) => ({ a: r.points[i], b, rue: ir })));

// ── OpenStreetMap → plan compact ────────────────────────────────────────

/**
 * LE PLAN COMPACT, à partir de la réponse d'Overpass.
 *
 * @param {object} osm   la réponse JSON (`elements` : nœuds et voies)
 * @param {{lat:number, lon:number, titre?:string}} lieu  le centre choisi
 * @returns {object|null} `{ v, t, c, s, r, m, p, e }`, en mètres entiers ;
 *          null s'il n'y a pas assez de rues pour rouler.
 */
export function planDepuisOverpass(osm, lieu) {
    const elements = (osm && Array.isArray(osm.elements)) ? osm.elements : [];
    const noeuds = new Map();
    for (const el of elements) if (el.type === 'node') noeuds.set(el.id, el);
    const lat0 = Number(lieu.lat), lon0 = Number(lieu.lon);
    const kx = 111320 * Math.cos((lat0 * Math.PI) / 180);
    const ky = 110574;
    const decal = RAYON + MARGE;
    const versPlan = (n) => ({ x: (n.lon - lon0) * kx + decal, y: (lat0 - n.lat) * ky + decal });
    const ligne = (w) => (w.nodes || []).map((id) => noeuds.get(id)).filter(Boolean).map(versPlan);

    const rues = [];
    const maisons = [];
    const parcs = [];
    const eau = [];
    for (const w of elements) {
        if (w.type !== 'way') continue;
        const t = w.tags || {};
        if (t.highway && VOIES.has(t.highway)) {
            // LES ALLÉES DE PARKING et les entrées de garage ne sont pas des
            // rues : une cour d'immeuble en devenait une toile d'araignée.
            if (t.highway === 'service' && t.service && t.service !== 'alley') continue;
            if (t.area === 'yes') continue;
            for (const m of couperAuCarre(ligne(w), COTE)) {
                const p = simplifier(m, 1.5);
                if (p.length >= 2) rues.push({ nom: (t.name || '').slice(0, 40), points: p });
            }
        } else if (t.building && t.building !== 'no') {
            const p = ligne(w);
            if (p.length < 4) continue;
            const c = centre(p);
            if (c.x < 0 || c.x > COTE || c.y < 0 || c.y > COTE) continue;
            if (aire(p) < 20) continue;      // les abris de jardin
            maisons.push({ points: contourReduit(p, MAX_POINTS_MAISON), c });
        } else if (PARCS.has(t.leisure) || VERTS.has(t.landuse)) {
            const p = ligne(w);
            if (p.length >= 4) parcs.push(contourReduit(p.map(bornerAuCarre), 16, 1.5));
        } else if (t.natural === 'water') {
            const p = ligne(w);
            if (p.length >= 4) eau.push(contourReduit(p.map(bornerAuCarre), 24, 1.5));
        }
    }
    if (!rues.length) return null;

    // LES MAISONS QUI MANGENT LA RUE : rétrécies, ou retirées.
    const grille = grilleDeSegments(segmentsDe(rues), 20);
    const libre = (pts) => {
        const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
        const pres = grille.pres(Math.min(...xs) - DEGAGEMENT, Math.min(...ys) - DEGAGEMENT, Math.max(...xs) + DEGAGEMENT, Math.max(...ys) + DEGAGEMENT);
        for (const s of pres) {
            if (dansLePolygone(pts, s.a.x, s.a.y)) return false;
            for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
                if (distSegments(pts[j], pts[i], s.a, s.b) < DEGAGEMENT) return false;
            }
        }
        return true;
    };
    const gardees = [];
    for (const m of maisons) {
        for (const f of [1, 0.85, 0.7, 0.55]) {
            const pts = f === 1 ? m.points : m.points.map((p) => ({ x: m.c.x + (p.x - m.c.x) * f, y: m.c.y + (p.y - m.c.y) * f }));
            if (aire(pts) < 20) break;
            if (libre(pts)) { gardees.push({ points: pts, c: m.c }); break; }
        }
    }
    // Les plus proches du centre d'abord, si le quartier est très dense.
    gardees.sort((a, b) => Math.hypot(a.c.x - decal, a.c.y - decal) - Math.hypot(b.c.x - decal, b.c.y - decal));

    const plat = (pts) => pts.flatMap((p) => [Math.round(p.x), Math.round(p.y)]);
    return {
        v: 1,
        t: String(lieu.titre || 'Notre quartier').slice(0, 60),
        c: [Number(lat0.toFixed(5)), Number(lon0.toFixed(5))],
        s: COTE,
        r: rues.map((r) => [r.nom, plat(r.points)]),
        m: gardees.slice(0, MAX_MAISONS).map((m) => plat(m.points)),
        p: parcs.slice(0, 40).map(plat),
        e: eau.slice(0, 12).map(plat)
    };
}

function bornerAuCarre(p) {
    return { x: Math.max(0, Math.min(COTE, p.x)), y: Math.max(0, Math.min(COTE, p.y)) };
}

/**
 * RELIRE UN PLAN rangé dans l'étape : une chaîne JSON (ou l'objet), vérifié
 * pièce par pièce. Un plan abîmé rend null, et l'étape roule dans la ville.
 */
export function lirePlan(brut) {
    let p = brut;
    if (typeof p === 'string') {
        if (!p.trim()) return null;
        try { p = JSON.parse(p); } catch { return null; }
    }
    if (!p || typeof p !== 'object' || p.v !== 1) return null;
    const s = Number(p.s);
    if (!Number.isFinite(s) || s < 50 || s > COTE) return null;
    const nombres = (a) => Array.isArray(a) && a.length % 2 === 0 && a.every((n) => Number.isFinite(n) && n >= -1 && n <= s + 1);
    const rues = (Array.isArray(p.r) ? p.r : []).filter((r) => Array.isArray(r) && typeof r[0] === 'string' && nombres(r[1]) && r[1].length >= 4);
    if (!rues.length) return null;
    const polys = (a, min) => (Array.isArray(a) ? a : []).filter((x) => nombres(x) && x.length >= min);
    return {
        v: 1,
        t: typeof p.t === 'string' && p.t.trim() ? p.t.slice(0, 60) : 'Notre quartier',
        c: Array.isArray(p.c) ? p.c.slice(0, 2).map(Number) : null,
        s,
        r: rues,
        m: polys(p.m, 6),
        p: polys(p.p, 6),
        e: polys(p.e, 6)
    };
}

/** Ce que le panneau dit du plan, sans l'ouvrir. */
export function resumePlan(plan) {
    if (!plan) return '';
    const noms = new Set(plan.r.map((r) => r[0]).filter(Boolean));
    return `${plan.t} — ${noms.size} rue${noms.size > 1 ? 's' : ''}, ${plan.m.length} bâtiment${plan.m.length > 1 ? 's' : ''}`;
}

// ── Plan compact → ville où l'on roule ──────────────────────────────────

const enPoints = (plat) => {
    const out = [];
    for (let i = 0; i < plat.length; i += 2) out.push({ x: plat[i] * ECHELLE, y: plat[i + 1] * ECHELLE });
    return out;
};

const polygone = (points) => {
    const xs = points.map((p) => p.x), ys = points.map((p) => p.y);
    return { points, x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys), poly: true };
};

function porte(id, x, y, angle) {
    const tx = Math.cos(angle), ty = Math.sin(angle);
    return { id, sampleIndex: 0, x, y, angle, tx, ty, nx: -ty, ny: tx, droit: true };
}

/**
 * LA VILLE DU QUARTIER, au format de `construireVille()` : mêmes clés, et
 * `quartier: true` pour que la route, l'eau et les maisons se testent sur des
 * segments et des polygones au lieu d'un quadrillage.
 */
export function villeDepuisPlan(plan) {
    if (!plan) return null;
    const cote = plan.s * ECHELLE;
    const roads = plan.r.map(([nom, pts]) => ({ name: nom, width: DEMI_QUARTIER * 2, points: enPoints(pts) }));
    const segments = segmentsDe(roads.map((r) => ({ points: r.points })));
    const grille = grilleDeSegments(segments, 200);
    const pres = (x, y, r) => grille.pres(x - r, y - r, x + r, y + r);

    // LES PORTIQUES : le long de chaque rue, tous les 450 px, loin des bouts
    // et des carrefours (un portique en travers d'un carrefour se lit mal et
    // se prend de travers).
    const portiques = [];
    roads.forEach((road, ir) => {
        let cumul = 0;
        let prochain = 220;
        const longueur = road.points.slice(1).reduce((s, p, k) => s + Math.hypot(p.x - road.points[k].x, p.y - road.points[k].y), 0);
        for (let i = 0; i < road.points.length - 1; i++) {
            const a = road.points[i], b = road.points[i + 1];
            const l = Math.hypot(b.x - a.x, b.y - a.y);
            while (prochain <= cumul + l) {
                const t = (prochain - cumul) / l;
                const x = a.x + t * (b.x - a.x), y = a.y + t * (b.y - a.y);
                const carrefour = pres(x, y, DEMI_QUARTIER * 2.4).some((s) => s.rue !== ir
                    && dist2PointSegment(x, y, s.a.x, s.a.y, s.b.x, s.b.y) < (DEMI_QUARTIER * 2.2) ** 2);
                if (!carrefour && prochain <= longueur - 220) portiques.push(porte(portiques.length, x, y, Math.atan2(b.y - a.y, b.x - a.x)));
                prochain += 450;
            }
            cumul += l;
        }
    });
    if (!portiques.length) {
        // Un quartier de rues très courtes : le milieu de chaque tronçon.
        for (const s of segments) {
            if (Math.hypot(s.b.x - s.a.x, s.b.y - s.a.y) < 160) continue;
            portiques.push(porte(portiques.length, (s.a.x + s.b.x) / 2, (s.a.y + s.b.y) / 2, Math.atan2(s.b.y - s.a.y, s.b.x - s.a.x)));
        }
    }
    if (!portiques.length) return null;

    // LE DÉPART : la rue la plus proche du centre (le lieu choisi), sur un
    // tronçon assez long pour démarrer, tourné vers le côté le plus long.
    const cx = cote / 2, cy = cote / 2;
    let depart = null, meilleur = Infinity;
    for (const s of segments) {
        const dx = s.b.x - s.a.x, dy = s.b.y - s.a.y;
        const l = Math.hypot(dx, dy);
        if (l < 120) continue;
        let t = ((cx - s.a.x) * dx + (cy - s.a.y) * dy) / (l * l);
        t = Math.max(60 / l, Math.min(1 - 60 / l, t));
        const x = s.a.x + t * dx, y = s.a.y + t * dy;
        const d = Math.hypot(x - cx, y - cy);
        if (d < meilleur) {
            meilleur = d;
            const versB = t < 0.5;
            depart = { x, y, angle: versB ? Math.atan2(dy, dx) : Math.atan2(-dy, -dx) };
        }
    }
    if (!depart) {
        const s = segments[0];
        depart = { x: (s.a.x + s.b.x) / 2, y: (s.a.y + s.b.y) / 2, angle: Math.atan2(s.b.y - s.a.y, s.b.x - s.a.x) };
    }

    // LES NOMS DE RUES : un par rue, sur son plus long tronçon, au bord de la
    // chaussée, jamais la tête en bas.
    const meilleursTroncons = new Map();
    roads.forEach((road) => {
        if (!road.name) return;
        for (let i = 0; i < road.points.length - 1; i++) {
            const a = road.points[i], b = road.points[i + 1];
            const l = Math.hypot(b.x - a.x, b.y - a.y);
            const deja = meilleursTroncons.get(road.name);
            if (l >= 260 && (!deja || l > deja.l)) meilleursTroncons.set(road.name, { a, b, l });
        }
    });
    const labels = [...meilleursTroncons.entries()].map(([text, { a, b }]) => {
        let angle = Math.atan2(b.y - a.y, b.x - a.x);
        if (angle > Math.PI / 2) angle -= Math.PI;
        if (angle < -Math.PI / 2) angle += Math.PI;
        const nx = -Math.sin(angle), ny = Math.cos(angle);
        const d = DEMI_QUARTIER + 18;
        return { text, x: (a.x + b.x) / 2 - nx * d, y: (a.y + b.y) / 2 - ny * d, angle };
    });

    const buildings = plan.m.map((m) => polygone(enPoints(m)));
    const parks = plan.p.map((m) => polygone(enPoints(m)));
    const water = plan.e.map((m) => polygone(enPoints(m)));
    return {
        libre: true,
        quartier: true,
        largeur: cote,
        hauteur: cote,
        depart,
        portiques,
        segments,
        presDe: pres,
        streetMap: { placeTitle: plan.t, roads, parks, water, buildings, labels, streetCount: meilleursTroncons.size }
    };
}

/** Le point est-il sur une rue du quartier ? */
export function surLaRueDuQuartier(ville, x, y) {
    const r2 = DEMI_QUARTIER * DEMI_QUARTIER;
    return ville.presDe(x, y, DEMI_QUARTIER).some((s) => dist2PointSegment(x, y, s.a.x, s.a.y, s.b.x, s.b.y) <= r2);
}

/** Le point le plus proche sur le contour d'un polygone. */
function plusProcheSurLeContour(points, x, y) {
    let best = null, bd = Infinity;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
        const a = points[j], b = points[i];
        const dx = b.x - a.x, dy = b.y - a.y;
        const l2 = dx * dx + dy * dy;
        let t = l2 ? ((x - a.x) * dx + (y - a.y) * dy) / l2 : 0;
        t = Math.max(0, Math.min(1, t));
        const qx = a.x + t * dx, qy = a.y + t * dy;
        const d = (qx - x) ** 2 + (qy - y) ** 2;
        if (d < bd) { bd = d; best = { x: qx, y: qy }; }
    }
    return { q: best, d: Math.sqrt(bd) };
}

/**
 * LES MAISONS DU QUARTIER ARRÊTENT LA VOITURE, comme celles de la ville, mais
 * ce sont des polygones : on la pousse hors du contour par le point le plus
 * proche, et l'on rend la vitesse qui allait dans le mur.
 */
export function heurterLesPolygones(batiments, voiture) {
    const r = voiture.radius || 22;
    let choc = 0;
    for (const b of batiments) {
        if (voiture.x < b.x0 - r || voiture.x > b.x1 + r || voiture.y < b.y0 - r || voiture.y > b.y1 + r) continue;
        const dedans = dansLePolygone(b.points, voiture.x, voiture.y);
        const { q, d } = plusProcheSurLeContour(b.points, voiture.x, voiture.y);
        if (!q || (!dedans && d >= r)) continue;
        let nx, ny;
        if (d < 0.001) continue;
        if (dedans) { nx = (q.x - voiture.x) / d; ny = (q.y - voiture.y) / d; }
        else { nx = (voiture.x - q.x) / d; ny = (voiture.y - q.y) / d; }
        voiture.x = q.x + nx * r;
        voiture.y = q.y + ny * r;
        const vers = voiture.vx * nx + voiture.vy * ny;
        if (vers < 0) {
            choc = Math.max(choc, Math.min(1, -vers / 260));
            voiture.vx -= nx * vers * 1.45;
            voiture.vy -= ny * vers * 1.45;
            voiture.vx *= 0.84;
            voiture.vy *= 0.84;
        }
    }
    return choc;
}

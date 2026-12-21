import { construireVille, DEMI_RUE } from './ville.js';
import { villeDepuisPlan, DEMI_QUARTIER } from './quartier.js';
export const TRACK_THEMES = {
    bureau: {
        id: 'bureau',
        name: 'Bureau de Maths',
        shortDesc: 'Chêne clair, crayons & règles',
        deskColor: '#c99b68',
        deskAccent: '#b4824f',
        roadColor: '#3a3f47',
        roadEdgeColor: '#ede3d1',
        curbA: '#dc453b',
        curbB: '#f7f1e3',
        centerLineColor: 'rgba(247, 241, 227, 0.55)',
        pattern: 'wood',
    },
    geometrie: {
        id: 'geometrie',
        name: 'Atelier Géométrie',
        shortDesc: 'Tapis de découpe & équerres',
        deskColor: '#1f5e4e',
        deskAccent: '#184b3e',
        roadColor: '#333b44',
        roadEdgeColor: '#e9f2ee',
        curbA: '#f2b705',
        curbB: '#222b33',
        centerLineColor: 'rgba(233, 242, 238, 0.5)',
        pattern: 'mat',
    },
    cahier: {
        id: 'cahier',
        name: 'Cahier d’Été',
        shortDesc: 'Grandes courbes rapides',
        deskColor: '#e5d4b7',
        deskAccent: '#d6c19e',
        roadColor: '#454a54',
        roadEdgeColor: '#fff9ee',
        curbA: '#2563eb',
        curbB: '#fff9ee',
        centerLineColor: 'rgba(255, 249, 238, 0.6)',
        pattern: 'craft',
    },
    // LA COUR DE RÉCRÉ — Rémy : « il faut que le terrain soit gros ». Deux
    // fois et demie la piste du bureau (16 400 px de ligne médiane contre
    // 6 500), six portiques au lieu de quatre, et deux tours au lieu de trois
    // (`tours`) : la course pose douze calculs, comme les autres, mais on a
    // plus de temps entre deux.
    cour: {
        id: 'cour',
        name: 'La cour de récré',
        shortDesc: 'Grande boucle sur l’herbe',
        deskColor: '#6da85b',
        deskAccent: '#5f9a4e',
        roadColor: '#474c55',
        roadEdgeColor: '#f8fafc',
        curbA: '#f97316',
        curbB: '#fffbeb',
        centerLineColor: 'rgba(248, 250, 252, 0.55)',
        pattern: 'herbe',
    },
    // LA VILLE : on s'y BALADE, sans boucle ni rivaux (voir ville.js).
    ville: {
        id: 'ville',
        name: 'La ville',
        shortDesc: 'Balade libre dans les rues',
        deskColor: '#e8e0cf',
        deskAccent: '#d6ccb8',
        roadColor: '#3b424c',
        roadEdgeColor: '#fffdf7',
        curbA: '#dc453b',
        curbB: '#fffdf7',
        centerLineColor: 'rgba(255, 253, 247, 0.56)',
        pattern: 'street',
    },
    // NOTRE QUARTIER : la ville du professeur, tirée d'OpenStreetMap (lot 4).
    quartier: {
        id: 'quartier',
        name: 'Notre quartier',
        shortDesc: 'Balade dans nos rues',
        deskColor: '#e8e0cf',
        deskAccent: '#d6ccb8',
        roadColor: '#3b424c',
        roadEdgeColor: '#fffdf7',
        curbA: '#dc453b',
        curbB: '#fffdf7',
        centerLineColor: 'rgba(255, 253, 247, 0.56)',
        pattern: 'street',
    },
    rue: {
        id: 'rue',
        name: 'Ma rue',
        shortDesc: 'Votre quartier',
        deskColor: '#e8e0cf',
        deskAccent: '#d6ccb8',
        roadColor: '#3b424c',
        roadEdgeColor: '#fffdf7',
        curbA: '#dc453b',
        curbB: '#fffdf7',
        centerLineColor: 'rgba(255, 253, 247, 0.56)',
        pattern: 'street',
    },
};
export const TRACK_ORDER = ['bureau', 'geometrie', 'cahier', 'cour', 'ville'];

/**
 * LA VILLE, AU FORMAT D'UN CIRCUIT. Le moteur et le dessin attendent une
 * ligne médiane (`points`) : on leur donne la rue du départ, tout droit, pour
 * placer la voiture ; `libre` leur dit que la piste s'arrête là — pas de
 * murs, pas de tours, et la ville (`ville`, `streetMap`) pour le reste.
 */
function construirePisteLibre() {
    const v = construireVille();
    const y = v.depart.y;
    const x0 = v.xs[0] - DEMI_RUE;
    const x1 = v.xs[v.xs.length - 1] + DEMI_RUE;
    const n = 240;
    const points = Array.from({ length: n }, (_, i) => ({ x: x0 + ((x1 - x0) * i) / n, y, angle: 0, tx: 1, ty: 0, nx: 0, ny: 1 }));
    // La voiture part près de la gauche : on fait tourner la liste pour que
    // le dernier point (d'où createInitialCars recule) soit au départ.
    const k = Math.round(((v.depart.x - x0) / (x1 - x0)) * n);
    return { ...pisteLibreDe(v, TRACK_THEMES.ville, DEMI_RUE), points: [...points.slice(k), ...points.slice(0, k)] };
}

/**
 * UNE VILLE (la nôtre ou celle du quartier) au format d'un circuit. La ligne
 * médiane passe par le départ, dans l'axe de la voiture : elle ne sert qu'à
 * la poser.
 */
function pisteLibreDe(v, theme, demi) {
    const n = 240;
    const ux = Math.cos(v.depart.angle), uy = Math.sin(v.depart.angle);
    const L = 2400;
    const points = Array.from({ length: n }, (_, i) => {
        const t = -L / 2 + (L * i) / n;
        return { x: v.depart.x + ux * t, y: v.depart.y + uy * t, angle: v.depart.angle, tx: ux, ty: uy, nx: -uy, ny: ux };
    });
    // Le dernier point (d'où createInitialCars recule) est au départ.
    const k = n / 2 + 1;
    const tournes = [...points.slice(k), ...points.slice(0, k)];
    return {
        theme,
        libre: true,
        ville: v,
        streetMap: v.streetMap,
        worldWidth: v.largeur,
        worldHeight: v.hauteur,
        roadHalfWidth: demi,
        outerHalfWidth: demi + 40,
        totalLength: 6000,
        points: tournes,
        gates: [],
        props: [],
    };
}

/**
 * POSER LE QUARTIER du professeur (un plan relu par `lirePlan`) : il devient
 * le circuit « quartier ». Rend false si le plan ne donne pas de quoi rouler.
 */
export function poserLeQuartier(plan) {
    const v = plan ? villeDepuisPlan(plan) : null;
    if (!v) { delete TRACK_CACHE.quartier; return false; }
    TRACK_CACHE.quartier = { ...pisteLibreDe(v, TRACK_THEMES.quartier, DEMI_QUARTIER), cle: JSON.stringify(plan.c) + plan.r.length + ':' + plan.m.length };
    return true;
}

/** Les circuits qu'on peut choisir : les cinq, et le quartier s'il est posé. */
export function circuitsDisponibles() {
    return TRACK_CACHE.quartier ? [...TRACK_ORDER, 'quartier'] : TRACK_ORDER.slice();
}
let customStreetTrack = null;
export function setCustomStreetTrackData(track) {
    customStreetTrack = track;
}
export function getCustomStreetTrackData() {
    return customStreetTrack;
}
function catmullRom(p0, p1, p2, p3, t) {
    const t2 = t * t;
    const t3 = t2 * t;
    return {
        x: 0.5 *
            (2 * p1.x +
                (-p0.x + p2.x) * t +
                (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
                (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
        y: 0.5 *
            (2 * p1.y +
                (-p0.y + p2.y) * t +
                (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
                (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
    };
}
function sampleClosedSpline(controlPoints, samplesPerSegment = 24) {
    const n = controlPoints.length;
    const raw = [];
    for (let i = 0; i < n; i++) {
        const p0 = controlPoints[(i - 1 + n) % n];
        const p1 = controlPoints[i];
        const p2 = controlPoints[(i + 1) % n];
        const p3 = controlPoints[(i + 2) % n];
        for (let s = 0; s < samplesPerSegment; s++) {
            raw.push(catmullRom(p0, p1, p2, p3, s / samplesPerSegment));
        }
    }
    // Re-sample roughly uniformly by arc length
    const cumLen = [0];
    let total = 0;
    for (let i = 1; i <= raw.length; i++) {
        const a = raw[i - 1];
        const b = raw[i % raw.length];
        total += Math.hypot(b.x - a.x, b.y - a.y);
        cumLen.push(total);
    }
    const targetCount = 240;
    const uniform = [];
    let j = 0;
    for (let i = 0; i < targetCount; i++) {
        const targetDist = (i / targetCount) * total;
        while (j < cumLen.length - 2 && cumLen[j + 1] < targetDist) {
            j++;
        }
        const segStart = cumLen[j];
        const segEnd = cumLen[j + 1];
        const frac = segEnd > segStart ? (targetDist - segStart) / (segEnd - segStart) : 0;
        const a = raw[j];
        const b = raw[(j + 1) % raw.length];
        uniform.push({
            x: a.x + (b.x - a.x) * frac,
            y: a.y + (b.y - a.y) * frac,
        });
    }
    const points = [];
    let runningDist = 0;
    for (let i = 0; i < targetCount; i++) {
        const prev = uniform[(i - 1 + targetCount) % targetCount];
        const curr = uniform[i];
        const next = uniform[(i + 1) % targetCount];
        if (i > 0) {
            runningDist += Math.hypot(curr.x - prev.x, curr.y - prev.y);
        }
        const dx = next.x - prev.x;
        const dy = next.y - prev.y;
        const len = Math.hypot(dx, dy) || 1;
        const tx = dx / len;
        const ty = dy / len;
        // Right-hand normal (in canvas y-down coords, (-ty, tx) points to the right of travel direction)
        const nx = -ty;
        const ny = tx;
        points.push({
            x: curr.x,
            y: curr.y,
            tx,
            ty,
            nx,
            ny,
            angle: Math.atan2(ty, tx),
            dist: runningDist,
        });
    }
    return { points, totalLength: total };
}
function minDistToTrack(x, y, points) {
    let minD = Infinity;
    for (let i = 0; i < points.length; i += 2) {
        const d = Math.hypot(x - points[i].x, y - points[i].y);
        if (d < minD)
            minD = d;
    }
    return minD;
}
function buildGates(points, fractions) {
    return fractions.map((frac, idx) => {
        const sampleIndex = Math.floor(frac * points.length) % points.length;
        const p = points[sampleIndex];
        return {
            id: idx,
            sampleIndex,
            x: p.x,
            y: p.y,
            angle: p.angle,
            nx: p.nx,
            ny: p.ny,
            tx: p.tx,
            ty: p.ty,
        };
    });
}
function filterSafeProps(candidates, points, safeClearance) {
    return candidates.filter((p) => {
        const extra = p.kind === 'notebook'
            ? 145
            : p.kind === 'ruler'
                ? 125
                : p.kind === 'pencil'
                    ? 92
                    : p.kind === 'calculator' || p.kind === 'protractor' || p.kind === 'setSquare'
                        ? 88
                        : p.kind === 'mug' || p.kind === 'tape' || p.kind === 'plant'
                            ? 82
                            : 64;
        return minDistToTrack(p.x, p.y, points) >= safeClearance + extra;
    });
}
function scatterPerimeterProps(points, worldWidth, worldHeight, roadHalfWidth, seed, herbe = false) {
    const out = [];
    let s = seed >>> 0;
    const rand = () => {
        s = (1664525 * s + 1013904223) >>> 0;
        return s / 0xffffffff;
    };
    const palette = [
        { kind: 'coin', color: '#eab308', accent: '#fef08a', scale: 0.95 },
        { kind: 'dice', color: '#fffdf7', accent: '#1e293b', scale: 0.95, label: '6' },
        { kind: 'dice', color: '#ef4444', accent: '#fff7ed', scale: 0.9, label: '4' },
        { kind: 'paperclip', color: '#cbd5e1', scale: 1.0 },
        { kind: 'pushpin', color: '#dc2626', scale: 0.95 },
        { kind: 'pushpin', color: '#2563eb', scale: 0.95 },
        { kind: 'pushpin', color: '#16a34a', scale: 0.95 },
        { kind: 'cookie', color: '#d49a5a', accent: '#4a2c18', scale: 0.92 },
        { kind: 'sharpener', color: '#64748b', accent: '#e2e8f0', scale: 0.95 },
        { kind: 'block', color: '#f59e0b', accent: '#fffbeb', scale: 0.72, label: '−' },
        { kind: 'block', color: '#10b981', accent: '#ecfdf5', scale: 0.72, label: '÷' },
        { kind: 'domino', color: '#fffdf7', accent: '#0f172a', scale: 0.8 },
        // PLUS DE DÉCOR (Rémy : « Rajoute plein de décor ») : la pomme et les
        // livres sur tous les circuits ; l'arbre et le ballon, sur l'herbe.
        { kind: 'pomme', color: '#dc2626', accent: '#16a34a', scale: 0.9 },
        { kind: 'pomme', color: '#84cc16', accent: '#15803d', scale: 0.85 },
        { kind: 'livres', color: '#2563eb', accent: '#f59e0b', scale: 0.85 },
    ];
    if (herbe) {
        palette.push(
            { kind: 'arbre', color: '#2f7d3a', accent: '#5fb05a', scale: 1.0 },
            { kind: 'arbre', color: '#2c6e34', accent: '#7cc46c', scale: 1.15 },
            { kind: 'ballon', color: '#fff', accent: '#111827', scale: 0.9 },
            { kind: 'arbre', color: '#3b8a3f', accent: '#a3d977', scale: 0.9 });
    }
    // Try placing charming small props along both outer and inner banks of the track
    for (let i = 6; i < points.length; i += 9) {
        const pt = points[i];
        for (const side of [-1, 1]) {
            // Un peu plus serré qu'avant (0,56 → 0,7 des places tentées).
            if (rand() > 0.7)
                continue;
            const offset = roadHalfWidth + 135 + rand() * 145;
            const x = pt.x + pt.nx * side * offset;
            const y = pt.y + pt.ny * side * offset;
            if (x < 95 || x > worldWidth - 95 || y < 95 || y > worldHeight - 95)
                continue;
            const pick = palette[Math.floor(rand() * palette.length)];
            out.push({
                kind: pick.kind,
                x,
                y,
                angle: (rand() - 0.5) * Math.PI * 2,
                scale: pick.scale * (0.88 + rand() * 0.24),
                color: pick.color,
                accent: pick.accent,
                label: pick.label,
            });
        }
    }
    return out;
}
function buildTrack(id, controlPoints, gateFractions, worldWidth, worldHeight, roadHalfWidth, rawProps) {
    const { points, totalLength } = sampleClosedSpline(controlPoints);
    const outerHalfWidth = roadHalfWidth + 68;
    const gates = buildGates(points, gateFractions);
    const seed = id === 'bureau' ? 101 : id === 'geometrie' ? 202 : id === 'cour' ? 404 : 303;
    const scattered = scatterPerimeterProps(points, worldWidth, worldHeight, roadHalfWidth, seed, TRACK_THEMES[id].pattern === 'herbe');
    // Keep scattered props from overlapping handcrafted hero props
    const dedupedScatter = scattered.filter((sp) => rawProps.every((hp) => Math.hypot(sp.x - hp.x, sp.y - hp.y) > 155));
    const props = filterSafeProps([...rawProps, ...dedupedScatter], points, roadHalfWidth + 24);
    return {
        theme: TRACK_THEMES[id],
        worldWidth,
        worldHeight,
        roadHalfWidth,
        outerHalfWidth,
        totalLength,
        points,
        gates,
        props,
    };
}
const TRACK_CACHE = {};
export function getTrackData(id) {
    if (id === 'rue' && customStreetTrack)
        return customStreetTrack;
    if (id === 'rue')
        return getTrackData('bureau');
    if (TRACK_CACHE[id])
        return TRACK_CACHE[id];
    if (id === 'quartier')
        return getTrackData('ville');
    if (id === 'ville') {
        TRACK_CACHE[id] = construirePisteLibre();
        return TRACK_CACHE[id];
    }
    let data;
    if (id === 'bureau') {
        const w = 3200;
        const h = 2200;
        // Clockwise desk circuit with generous straightaways for reading math gates
        const ctrl = [
            { x: 960, y: 1740 },
            { x: 1600, y: 1740 },
            { x: 2300, y: 1720 },
            { x: 2740, y: 1420 },
            { x: 2660, y: 860 },
            { x: 2220, y: 500 },
            { x: 1680, y: 540 },
            { x: 1320, y: 920 },
            { x: 880, y: 540 },
            { x: 460, y: 860 },
            { x: 480, y: 1480 },
        ];
        const props = [
            { kind: 'notebook', x: 1640, y: 1220, angle: -0.06, scale: 1.05, color: '#fdfaf3', accent: '#6fa4d8', width: 340, height: 240, label: 'Cahier' },
            { kind: 'calculator', x: 2140, y: 1260, angle: 0.14, scale: 1.05, color: '#334155', accent: '#94a3b8' },
            { kind: 'mug', x: 2250, y: 960, angle: 0.5, scale: 1.0, color: '#fff8ec', accent: '#5c341a' },
            { kind: 'cookie', x: 2040, y: 940, angle: 0.2, scale: 1.0, color: '#d49a5a', accent: '#4a2c18' },
            { kind: 'coffee', x: 1390, y: 1400, angle: 0, scale: 0.9, color: '#6b4226' },
            { kind: 'eraser', x: 1120, y: 1260, angle: 0.3, scale: 1.0, color: '#e85d5d', accent: '#3d74c7' },
            { kind: 'sharpener', x: 960, y: 1100, angle: -0.45, scale: 1.05, color: '#64748b', accent: '#e2e8f0' },
            { kind: 'tape', x: 1920, y: 1380, angle: -0.25, scale: 0.95, color: '#e63946', accent: '#f8e6b4' },
            { kind: 'pencil', x: 1600, y: 2040, angle: 0.04, scale: 1.15, color: '#f3b700', accent: '#e07a9c' },
            { kind: 'pencil', x: 1580, y: 220, angle: -0.05, scale: 1.05, color: '#2b8a3e', accent: '#d98a5f' },
            { kind: 'pencil', x: 2300, y: 2020, angle: -0.03, scale: 0.95, color: '#2563eb', accent: '#fbbf24' },
            { kind: 'ruler', x: 220, y: 1180, angle: Math.PI / 2 - 0.04, scale: 1.0, color: '#ecd59a' },
            { kind: 'plant', x: 2940, y: 260, angle: 0, scale: 1.1, color: '#d97757', accent: '#2f855a' },
            { kind: 'plant', x: 220, y: 1960, angle: 0.8, scale: 1.05, color: '#c87d55', accent: '#15803d' },
            { kind: 'sticky', x: 2880, y: 460, angle: 0.22, scale: 1.0, color: '#ffe066' },
            { kind: 'sticky', x: 380, y: 1920, angle: -0.18, scale: 0.95, color: '#ffadad' },
            { kind: 'sticky', x: 1260, y: 310, angle: 0.1, scale: 0.95, color: '#a0e7a0' },
            { kind: 'pushpin', x: 2840, y: 1900, angle: 0, scale: 1.0, color: '#dc2626' },
            { kind: 'pushpin', x: 280, y: 310, angle: 0, scale: 1.0, color: '#2563eb' },
            { kind: 'paperclip', x: 1960, y: 1160, angle: 0.8, scale: 1.15, color: '#cbd5e1' },
            { kind: 'paperclip', x: 760, y: 1260, angle: -0.6, scale: 1.1, color: '#cbd5e1' },
            { kind: 'eraser', x: 2940, y: 1160, angle: 1.4, scale: 0.95, color: '#f4f1ea', accent: '#e63946' },
            { kind: 'dice', x: 860, y: 1410, angle: 0.35, scale: 1.0, color: '#fffdf7', accent: '#1e293b', label: '5' },
            { kind: 'coin', x: 1280, y: 1080, angle: 0, scale: 1.05, color: '#eab308', accent: '#fef08a' },
            { kind: 'protractor', x: 2880, y: 1680, angle: -0.6, scale: 0.95, color: 'rgba(147, 197, 253, 0.7)', accent: '#1e3a8a' },
        ];
        data = buildTrack('bureau', ctrl, [0.16, 0.38, 0.63, 0.87], w, h, 148, props);
    }
    else if (id === 'geometrie') {
        const w = 3200;
        const h = 2300;
        const ctrl = [
            { x: 960, y: 1840 },
            { x: 1700, y: 1840 },
            { x: 2520, y: 1800 },
            { x: 2780, y: 1320 },
            { x: 2440, y: 980 },
            { x: 2040, y: 1180 },
            { x: 1800, y: 580 },
            { x: 1180, y: 480 },
            { x: 640, y: 660 },
            { x: 460, y: 1180 },
            { x: 540, y: 1620 },
        ];
        const props = [
            { kind: 'setSquare', x: 1180, y: 1220, angle: -0.25, scale: 1.05, color: 'rgba(241, 245, 249, 0.85)', accent: '#0f172a' },
            { kind: 'protractor', x: 1460, y: 1000, angle: 0.15, scale: 1.08, color: 'rgba(186, 230, 253, 0.72)', accent: '#0c4a6e' },
            { kind: 'compass', x: 1580, y: 1380, angle: 0.4, scale: 1.05, color: '#d4af37', accent: '#334155' },
            { kind: 'calculator', x: 980, y: 1490, angle: -0.18, scale: 0.98, color: '#1e293b', accent: '#64748b' },
            { kind: 'tape', x: 1820, y: 1520, angle: 0.3, scale: 0.98, color: '#0ea5e9', accent: '#f8e6b4' },
            { kind: 'ruler', x: 1650, y: 2140, angle: 0.02, scale: 1.1, color: '#e2e8f0' },
            { kind: 'pencil', x: 2660, y: 460, angle: 0.55, scale: 1.1, color: '#f59e0b', accent: '#f472b6' },
            { kind: 'pencil', x: 240, y: 640, angle: 1.48, scale: 1.0, color: '#ec4899', accent: '#fde68a' },
            { kind: 'eraser', x: 840, y: 1240, angle: 0.6, scale: 0.95, color: '#e11d48', accent: '#f8fafc' },
            { kind: 'sharpener', x: 1280, y: 1520, angle: 0.4, scale: 1.0, color: '#94a3b8', accent: '#0f172a' },
            { kind: 'notebook', x: 2480, y: 420, angle: 0.14, scale: 0.85, color: '#f8fafc', accent: '#10b981', width: 280, height: 200, label: 'Angles' },
            { kind: 'plant', x: 2940, y: 320, angle: 0.2, scale: 1.1, color: '#e5e7eb', accent: '#16a34a' },
            { kind: 'mug', x: 2920, y: 1860, angle: -0.6, scale: 0.98, color: '#fef3c7', accent: '#4a2c18' },
            { kind: 'sticky', x: 300, y: 340, angle: -0.18, scale: 0.95, color: '#fde047' },
            { kind: 'sticky', x: 1480, y: 200, angle: 0.08, scale: 0.9, color: '#6ee7b7' },
            { kind: 'pushpin', x: 2880, y: 2080, angle: 0, scale: 1.0, color: '#f59e0b' },
            { kind: 'paperclip', x: 2920, y: 1560, angle: 0.9, scale: 1.2, color: '#e2e8f0' },
            { kind: 'pushpin', x: 260, y: 2020, angle: 0, scale: 1.0, color: '#38bdf8' },
            { kind: 'dice', x: 2150, y: 780, angle: -0.25, scale: 0.95, color: '#fffdf7', accent: '#0f172a', label: '3' },
            { kind: 'coin', x: 2300, y: 1440, angle: 0, scale: 1.05, color: '#eab308', accent: '#fef08a' },
        ];
        data = buildTrack('geometrie', ctrl, [0.15, 0.39, 0.64, 0.88], w, h, 146, props);
    }
    else if (id === 'cour') {
        // 4 400 × 3 000 : sous les 16,7 millions de pixels qu'un iPad accepte
        // pour un canevas (la piste est dessinée une fois, en entier). Écart
        // le plus serré entre deux portions : 466 px (murs : 436), mesuré.
        const w = 4400;
        const h = 3000;
        const ctrl = [
            { x: 700, y: 2550 }, { x: 1600, y: 2620 }, { x: 2500, y: 2500 }, { x: 3300, y: 2600 },
            { x: 3950, y: 2250 }, { x: 4000, y: 1600 }, { x: 3500, y: 1400 }, { x: 2900, y: 1550 },
            { x: 2300, y: 1300 }, { x: 2450, y: 850 }, { x: 3150, y: 800 }, { x: 3950, y: 800 },
            { x: 3900, y: 330 }, { x: 2700, y: 330 }, { x: 1500, y: 300 }, { x: 650, y: 450 },
            { x: 420, y: 1050 }, { x: 900, y: 1450 }, { x: 1550, y: 1300 }, { x: 1750, y: 1850 },
            { x: 1150, y: 2100 }, { x: 480, y: 1950 },
        ];
        const props = [
            { kind: 'arbre', x: 1250, y: 820, angle: 0.2, scale: 1.6, color: '#2f7d3a', accent: '#6cbf5e' },
            { kind: 'arbre', x: 1900, y: 760, angle: 1.1, scale: 1.3, color: '#2c6e34', accent: '#86cf6f' },
            { kind: 'arbre', x: 3250, y: 1250, angle: 0.4, scale: 1.2, color: '#357f3b', accent: '#9ad77a' },
            { kind: 'arbre', x: 2900, y: 2050, angle: 2.0, scale: 1.5, color: '#2f7d3a', accent: '#6cbf5e' },
            { kind: 'arbre', x: 300, y: 2750, angle: 0.7, scale: 1.4, color: '#2c6e34', accent: '#7cc46c' },
            { kind: 'arbre', x: 4200, y: 2800, angle: 0.1, scale: 1.3, color: '#2f7d3a', accent: '#a3d977' },
            { kind: 'ballon', x: 2150, y: 2050, angle: 0.5, scale: 1.2, color: '#fff', accent: '#111827' },
            { kind: 'livres', x: 1450, y: 1900, angle: -0.3, scale: 1.2, color: '#dc2626', accent: '#2563eb' },
            { kind: 'pomme', x: 1050, y: 1750, angle: 0.4, scale: 1.1, color: '#dc2626', accent: '#16a34a' },
            { kind: 'plant', x: 4150, y: 1250, angle: 0.3, scale: 1.1, color: '#d97757', accent: '#2f855a' },
            { kind: 'block', x: 2700, y: 1950, angle: 0.15, scale: 1.1, color: '#f59e0b', accent: '#fffbeb', label: '+' },
            { kind: 'block', x: 2850, y: 1850, angle: -0.2, scale: 1.0, color: '#2563eb', accent: '#eff6ff', label: '×' },
            { kind: 'dice', x: 3300, y: 1900, angle: 0.5, scale: 1.1, color: '#fffdf7', accent: '#dc2626', label: '5' },
            { kind: 'compass', x: 3550, y: 2000, angle: -0.6, scale: 1.0, color: '#94a3b8', accent: '#1e293b' },
        ];
        data = buildTrack('cour', ctrl, [0.08, 0.24, 0.4, 0.56, 0.72, 0.88], w, h, 150, props);
        data.tours = 2;
    }
    else {
        const w = 3100;
        const h = 2100;
        // Fast wide oval-with-chicane for accessible joyful racing
        const ctrl = [
            { x: 960, y: 1640 },
            { x: 1650, y: 1640 },
            { x: 2320, y: 1600 },
            { x: 2660, y: 1200 },
            { x: 2560, y: 660 },
            { x: 2050, y: 450 },
            { x: 1450, y: 500 },
            { x: 860, y: 470 },
            { x: 460, y: 800 },
            { x: 460, y: 1320 },
        ];
        const props = [
            { kind: 'domino', x: 1260, y: 1060, angle: 0.32, scale: 1.0, color: '#fffdf7', accent: '#1e293b' },
            { kind: 'domino', x: 1840, y: 1060, angle: -0.22, scale: 1.0, color: '#fffdf7', accent: '#dc2626' },
            { kind: 'block', x: 1550, y: 1020, angle: 0.14, scale: 1.0, color: '#ef4444', accent: '#fef2f2', label: '+' },
            { kind: 'block', x: 1560, y: 1180, angle: -0.1, scale: 0.9, color: '#2563eb', accent: '#eff6ff', label: '×' },
            { kind: 'block', x: 1380, y: 1240, angle: 0.22, scale: 0.85, color: '#16a34a', accent: '#f0fdf4', label: '=' },
            { kind: 'calculator', x: 1120, y: 860, angle: -0.12, scale: 0.96, color: '#334155', accent: '#e2e8f0' },
            { kind: 'mug', x: 2150, y: 1040, angle: 0.3, scale: 1.0, color: '#fff9ec', accent: '#5c341a' },
            { kind: 'cookie', x: 1960, y: 840, angle: -0.15, scale: 1.05, color: '#d49a5a', accent: '#4a2c18' },
            { kind: 'coffee', x: 2140, y: 1280, angle: 0, scale: 0.82, color: '#7c4a2d' },
            { kind: 'tape', x: 1760, y: 820, angle: 0.4, scale: 0.95, color: '#f59e0b', accent: '#fef3c7' },
            { kind: 'dice', x: 1410, y: 850, angle: 0.4, scale: 1.0, color: '#fffdf7', accent: '#dc2626', label: '6' },
            { kind: 'dice', x: 1690, y: 1280, angle: -0.35, scale: 0.95, color: '#2563eb', accent: '#fff', label: '2' },
            { kind: 'pencil', x: 1620, y: 1940, angle: -0.02, scale: 1.2, color: '#2563eb', accent: '#f59e0b' },
            { kind: 'pencil', x: 1480, y: 170, angle: 0.03, scale: 1.15, color: '#dc2626', accent: '#fcd34d' },
            { kind: 'eraser', x: 960, y: 1070, angle: -0.3, scale: 1.0, color: '#f97316', accent: '#1d4ed8' },
            { kind: 'plant', x: 2880, y: 260, angle: 0.3, scale: 1.12, color: '#d97757', accent: '#2f855a' },
            { kind: 'plant', x: 240, y: 1840, angle: -0.5, scale: 1.05, color: '#cbd5e1', accent: '#15803d' },
            { kind: 'sticky', x: 2820, y: 1820, angle: 0.18, scale: 1.0, color: '#fef08a' },
            { kind: 'sticky', x: 280, y: 1820, angle: -0.2, scale: 0.95, color: '#bfdbfe' },
            { kind: 'pushpin', x: 2840, y: 260, angle: 0, scale: 1.0, color: '#16a34a' },
            { kind: 'pushpin', x: 260, y: 260, angle: 0, scale: 1.0, color: '#e11d48' },
            { kind: 'protractor', x: 860, y: 1320, angle: 0.25, scale: 0.92, color: 'rgba(147, 197, 253, 0.72)', accent: '#1e3a8a' },
            { kind: 'coin', x: 1940, y: 1260, angle: 0, scale: 1.05, color: '#eab308', accent: '#fef08a' },
        ];
        data = buildTrack('cahier', ctrl, [0.16, 0.4, 0.65, 0.89], w, h, 158, props);
    }
    TRACK_CACHE[id] = data;
    return data;
}

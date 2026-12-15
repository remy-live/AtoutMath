// SE REPÉRER SUR LA SPHÈRE (3e) : latitude, longitude, et leur vocabulaire.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// Rémy, 15 décembre : « commence par les trous du collège ». Le bilan du
// 16 novembre (docs/couverture-programme.md, § 2.10) : « Repérage sur la
// sphère : latitude, longitude » — aucun exercice. C'est au programme de 3e
// (« se repérer sur une sphère »), et c'est aussi la géographie de l'élève.
//
// ── UN GLOBE VU D'UN PEU AU-DESSUS ───────────────────────────────────────────
//
// Projection orthographique, regard posé à 20° de latitude nord sur le
// méridien de Greenwich : les parallèles deviennent des ellipses (on voit
// qu'ils tournent autour de l'axe), et le pôle Nord se voit. On ne trace que
// la moitié VISIBLE de chaque ligne : la moitié cachée, sur un globe, ne
// s'imagine pas, elle encombre. Méridiens et parallèles tous les 30°.
//
// L'OUEST EST À GAUCHE, comme sur toutes les cartes de l'élève. Les points sont
// posés sur des croisements de lignes, sans quoi la lecture deviendrait une
// estimation.
//
// ── LES LEURRES SONT LES TROIS CONFUSIONS DU CHAPITRE ────────────────────────
//
//   · latitude et longitude échangées ;
//   · Nord et Sud inversés (on compte depuis l'équateur, pas depuis le haut) ;
//   · Est et Ouest inversés.
//
// Module sans DOM : il se teste sous Node.

import { makeItem } from '../items.js';
import {
    paramMarches, marchesCochees, marcheAuRang, conseilProgression, totalDe
} from '../progression.js';
import { figure } from '../figures.js';

export const MARCHES_SPHERE = [
    { id: 'vocabulaire', nom: '1. Équateur, méridien, parallèle' },
    { id: 'hemisphere', nom: '2. Nord ou Sud, Est ou Ouest' },
    { id: 'lire', nom: '3. Lire les coordonnées d\'un point' },
    { id: 'trouver', nom: '4. Trouver le point' }
];

const SKILL = 'geo.espace.sphere';

const PHI0 = 20 * Math.PI / 180;   // la latitude d'où l'on regarde
const R = 110, CX = 130, CY = 125;
const rad = (d) => d * Math.PI / 180;

/** Un point du globe → l'écran, et s'il est sur la face visible. */
export function projeter(lat, lon) {
    const f = rad(lat), l = rad(lon);
    const x = CX + R * Math.cos(f) * Math.sin(l);
    const y = CY - R * (Math.cos(PHI0) * Math.sin(f) - Math.sin(PHI0) * Math.cos(f) * Math.cos(l));
    const z = Math.sin(PHI0) * Math.sin(f) + Math.cos(PHI0) * Math.cos(f) * Math.cos(l);
    return { x, y, z, visible: z > 0.02 };
}

/** Une ligne du globe, échantillonnée, réduite à ses morceaux visibles. */
function morceaux(points) {
    const out = [];
    let cur = [];
    for (const q of points) {
        if (q.visible) cur.push(q);
        else if (cur.length) { out.push(cur); cur = []; }
    }
    if (cur.length) out.push(cur);
    return out.filter(c => c.length > 1)
        .map(c => 'M ' + c.map(q => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(' L '));
}
const parallele = (lat) => morceaux(Array.from({ length: 121 }, (_, i) => projeter(lat, -180 + i * 3)));
const meridien = (lon) => morceaux(Array.from({ length: 61 }, (_, i) => projeter(-90 + i * 3, lon)));

/** « 30° N », « 60° O », « 0° » : l'écriture de l'élève. */
export const ecrireLat = (lat) => (lat === 0 ? '0°' : `${Math.abs(lat)}° ${lat > 0 ? 'N' : 'S'}`);
export const ecrireLon = (lon) => (lon === 0 ? '0°' : `${Math.abs(lon)}° ${lon > 0 ? 'E' : 'O'}`);
export const ecrireCoord = (lat, lon) => `(${ecrireLat(lat)} ; ${ecrireLon(lon)})`;

/**
 * LE GLOBE. `en` désigne la ligne mise en valeur (vocabulaire) ; `points` les
 * points nommés. Les teintes sont dans le dessin (une ligne SVG sans couleur
 * est invisible) : la grille en gris, l'équateur et Greenwich un peu plus
 * marqués, la ligne interrogée en couleur.
 */
export function globeSvg({ points = [], en = null } = {}) {
    const GRILLE = 'stroke="var(--text-soft, #94a3b8)" stroke-width="1" fill="none"';
    const REPERE = 'stroke="currentColor" stroke-width="1.8" fill="none"';
    const FORT = 'stroke="var(--primary, #4f46e5)" stroke-width="4" fill="none" stroke-linecap="round"';
    let lignes = '';
    for (const lat of [-60, -30, 30, 60]) for (const d of parallele(lat)) lignes += `<path d="${d}" ${GRILLE}/>`;
    for (const lon of [-150, -120, -90, -60, -30, 30, 60, 90, 120, 150, 180]) for (const d of meridien(lon)) lignes += `<path d="${d}" ${GRILLE}/>`;
    for (const d of parallele(0)) lignes += `<path d="${d}" ${REPERE}/>`;
    for (const d of meridien(0)) lignes += `<path d="${d}" ${REPERE}/>`;
    let fort = '';
    if (en) {
        const ds = en.type === 'parallele' ? parallele(en.valeur) : meridien(en.valeur);
        for (const d of ds) fort += `<path d="${d}" ${FORT}/>`;
    }
    const nord = projeter(90, 0);
    let pts = '';
    for (const q of points) {
        const s = projeter(q.lat, q.lon);
        pts += `<circle cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" r="4.5" fill="var(--danger, #dc2626)"/>`
            + `<text x="${(s.x + 6).toFixed(1)}" y="${(s.y - 6).toFixed(1)}" font-size="16" font-weight="800" fill="currentColor"
                font-family="system-ui, sans-serif">${q.nom}</text>`;
    }
    return `<svg class="fig-svg rs-globe" viewBox="0 0 260 250" role="img" aria-label="Un globe avec ses méridiens et ses parallèles">
        <circle cx="${CX}" cy="${CY}" r="${R}" fill="var(--bg-hover, #eef2ff)" stroke="currentColor" stroke-width="2"/>
        ${lignes}${fort}
        <circle cx="${nord.x.toFixed(1)}" cy="${nord.y.toFixed(1)}" r="3" fill="currentColor"/>
        <text x="${nord.x.toFixed(1)}" y="${(nord.y - 8).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="700"
            fill="currentColor" font-family="system-ui, sans-serif">N</text>
        <text x="6" y="${CY + 4}" font-size="12" font-weight="700" fill="currentColor" font-family="system-ui, sans-serif">O</text>
        <text x="254" y="${CY + 4}" text-anchor="end" font-size="12" font-weight="700" fill="currentColor" font-family="system-ui, sans-serif">E</text>
        ${pts}</svg>`;
}

export const VOCABULAIRE = [
    { en: { type: 'parallele', valeur: 0 }, nom: 'L\'équateur' },
    { en: { type: 'meridien', valeur: 0 }, nom: 'Le méridien de Greenwich' },
    { en: { type: 'parallele', valeur: 30 }, nom: 'Un parallèle' },
    { en: { type: 'parallele', valeur: -60 }, nom: 'Un parallèle' },
    { en: { type: 'meridien', valeur: 60 }, nom: 'Un méridien' },
    { en: { type: 'meridien', valeur: -30 }, nom: 'Un méridien' }
];
export const NOMS_LIGNES = ['L\'équateur', 'Le méridien de Greenwich', 'Un parallèle', 'Un méridien'];

/** Les croisements lisibles : latitudes ±30, ±60 et 0, longitudes visibles et pas trop au bord. */
const LATS = [-60, -30, 30, 60];
const LONS = [-60, -30, 30, 60];

/**
 * UN POINT SE LIT S'IL EST BIEN EN FACE. Vu d'au-dessus de l'équateur, le
 * grand Sud est fuyant : à 60° S, un point tombait au ras du bord, presque
 * caché — vu sur la planche des globes. On ne garde que les croisements dont
 * la profondeur dépasse 0,3.
 */
export const lisible = (lat, lon) => projeter(lat, lon).z > 0.3;

export function tirerSphere(rng, marche) {
    const choisir = (l) => l[rng.int(0, l.length - 1)];
    if (marche === 'vocabulaire') return { marche, ...choisir(VOCABULAIRE) };
    const places = LATS.flatMap(la => LONS.map(lo => [la, lo])).filter(([la, lo]) => lisible(la, lo));
    const [lat, lon] = choisir(places);
    if (marche === 'hemisphere') return { marche, lat, lon };
    if (marche === 'lire') return { marche, lat, lon };
    // TROUVER : le point juste et trois points pièges, chacun une confusion.
    const pieges = [
        { lat: -lat, lon, why: 'Nord et Sud sont inversés : on compte depuis l\'équateur.' },
        { lat, lon: -lon, why: 'Est et Ouest sont inversés : l\'Est est à droite de Greenwich.' },
        { lat: lon, lon: lat, why: 'La latitude et la longitude sont échangées.' },
        { lat: -lat, lon: -lon, why: 'Nord et Sud, Est et Ouest : tout est inversé.' }
    ].filter(q => !(q.lat === lat && q.lon === lon) && LATS.includes(q.lat) && LONS.includes(q.lon) && lisible(q.lat, q.lon));
    const vus = new Set();
    const tous = [{ lat, lon, juste: true }, ...pieges]
        .filter(q => { const k = `${q.lat},${q.lon}`; if (vus.has(k)) return false; vus.add(k); return true; });
    // QUATRE POINTS TOUJOURS : quand les pièges tombent hors de la face
    // visible, on complète par d'autres croisements lisibles.
    for (const [la, lo] of places) {
        if (tous.length >= 4) break;
        if (vus.has(`${la},${lo}`) || rng.int(0, 2) === 0) continue;
        vus.add(`${la},${lo}`);
        tous.push({ lat: la, lon: lo, why: 'Ce point n\'a pas ces coordonnées : lis d\'abord la latitude, puis la longitude.' });
    }
    for (const [la, lo] of places) {
        if (tous.length >= 4) break;
        if (vus.has(`${la},${lo}`)) continue;
        vus.add(`${la},${lo}`);
        tous.push({ lat: la, lon: lo, why: 'Ce point n\'a pas ces coordonnées : lis d\'abord la latitude, puis la longitude.' });
    }
    tous.splice(4);
    return { marche, lat, lon, tous };
}

export function enonceSphere(t) {
    if (t.marche === 'vocabulaire') return 'Comment s\'appelle la ligne en couleur ?';
    if (t.marche === 'hemisphere') return `Un point a pour coordonnées ${ecrireCoord(t.lat, t.lon)}. Dans quels hémisphères est-il ?`;
    if (t.marche === 'lire') return 'Quelles sont les coordonnées du point A (latitude ; longitude) ?';
    return `Quel point a pour coordonnées ${ecrireCoord(t.lat, t.lon)} ?`;
}

export function expliquerSphere(t) {
    if (t.marche === 'vocabulaire') {
        return {
            'L\'équateur': 'L\'équateur fait le tour du globe à égale distance des deux pôles : c\'est la latitude 0°.',
            'Le méridien de Greenwich': 'Le méridien de Greenwich va d\'un pôle à l\'autre en passant par Londres : c\'est la longitude 0°.',
            'Un parallèle': 'Un parallèle fait le tour du globe parallèlement à l\'équateur : tous ses points ont la même latitude.',
            'Un méridien': 'Un méridien va d\'un pôle à l\'autre : tous ses points ont la même longitude.'
        }[t.nom];
    }
    const lat = `${t.lat > 0 ? 'au-dessus' : 'au-dessous'} de l'équateur : ${Math.abs(t.lat)}° ${t.lat > 0 ? 'Nord' : 'Sud'}`;
    const lon = `${t.lon > 0 ? 'à droite (à l\'Est)' : 'à gauche (à l\'Ouest)'} du méridien de Greenwich : ${Math.abs(t.lon)}° ${t.lon > 0 ? 'Est' : 'Ouest'}`;
    return `La latitude se compte depuis l'équateur, la longitude depuis le méridien de Greenwich. Le point est ${lat}, et ${lon}. `
        + `Coordonnées : ${ecrireCoord(t.lat, t.lon)}.`;
}

function indicesDe(t) {
    if (t.marche === 'vocabulaire') return ['Un parallèle fait le tour du globe ; un méridien va d\'un pôle à l\'autre.', 'L\'équateur et Greenwich sont les deux lignes « zéro ».'];
    return ['D\'abord la latitude : au-dessus ou au-dessous de l\'équateur, et de combien de lignes (30° chacune).',
        'Puis la longitude : à droite ou à gauche de Greenwich, et de combien de lignes.',
        'L\'Ouest est à gauche, l\'Est à droite.'];
}

export const reperageSphereGenerator = {
    id: 'geo.sphere',
    label: 'Se repérer sur la sphère',
    skills: [SKILL],
    answerKinds: ['choice'],
    conseil: (p) => conseilProgression(marchesCochees(p, MARCHES_SPHERE).length),
    params: [paramMarches({ marches: MARCHES_SPHERE, mot: 'étape' })],

    generate(params, ctx) {
        const rng = ctx.rng;
        const id = marcheAuRang(ctx.index ?? 0, marchesCochees(params, MARCHES_SPHERE),
            totalDe(ctx, params), params);
        const t = tirerSphere(rng, id);
        const enonce = enonceSphere(t);
        const titre = (MARCHES_SPHERE.find(m => m.id === id) || {}).nom;
        const melanger = (l) => {
            const a = [...l];
            for (let i = a.length - 1; i > 0; i--) { const j = rng.int(0, i); [a[i], a[j]] = [a[j], a[i]]; }
            return a;
        };
        let svg, choix, juste, papier;
        if (id === 'vocabulaire') {
            svg = globeSvg({ en: t.en });
            juste = t.nom;
            choix = NOMS_LIGNES.map(n => ({ value: n, label: n, correct: n === juste }));
            // UNE QUESTION PAR LIGNE, ET NON LA MÊME CINQ FOIS : vu sur la
            // feuille, la première version répétait une seule phrase.
            papier = {
                'L\'équateur': 'Comment s\'appelle la ligne du globe de latitude 0° ?',
                'Le méridien de Greenwich': 'Comment s\'appelle la ligne du globe de longitude 0° ?',
                'Un parallèle': 'Comment appelle-t-on une ligne du globe dont tous les points ont la même latitude ?',
                'Un méridien': 'Comment appelle-t-on une ligne du globe qui va d\'un pôle à l\'autre ?'
            }[juste];
        } else if (id === 'hemisphere') {
            svg = globeSvg();
            const ns = t.lat > 0 ? 'Nord' : 'Sud', eo = t.lon > 0 ? 'Est' : 'Ouest';
            juste = `${ns} et ${eo}`;
            choix = ['Nord et Est', 'Nord et Ouest', 'Sud et Est', 'Sud et Ouest']
                .map(v => ({ value: v, label: v, correct: v === juste }));
        } else if (id === 'lire') {
            svg = globeSvg({ points: [{ lat: t.lat, lon: t.lon, nom: 'A' }] });
            juste = ecrireCoord(t.lat, t.lon);
            const faux = [
                { v: ecrireCoord(-t.lat, t.lon), why: 'Nord et Sud sont inversés : regarde si A est au-dessus ou au-dessous de l\'équateur.' },
                { v: ecrireCoord(t.lat, -t.lon), why: 'Est et Ouest sont inversés : l\'Est est à droite de Greenwich.' },
                { v: ecrireCoord(t.lon, t.lat), why: 'La latitude et la longitude sont échangées.' }
            ].filter(f => f.v !== juste);
            choix = melanger([{ value: juste, label: juste, correct: true },
                ...faux.map(f => ({ value: f.v, label: f.v, correct: false, why: f.why }))]);
            // SUR LA FEUILLE, PAS DE GLOBE : la position se dit en mots, et
            // l'élève écrit les coordonnées — le même geste, à l'envers du dessin.
            papier = `Un point est ${Math.abs(t.lat)}° ${t.lat > 0 ? 'au-dessus' : 'au-dessous'} de l'équateur et `
                + `${Math.abs(t.lon)}° ${t.lon > 0 ? 'à l\'Est' : 'à l\'Ouest'} du méridien de Greenwich. Écris ses coordonnées.`;
        } else {
            const nommes = melanger(t.tous).map((q, i) => ({ ...q, nom: 'ABCD'[i] }));
            svg = globeSvg({ points: nommes });
            juste = nommes.find(q => q.juste).nom;
            choix = nommes.map(q => ({ value: q.nom, label: q.nom, correct: !!q.juste, why: q.why }));
            papier = `Le point ${ecrireCoord(t.lat, t.lon)} est-il au-dessus ou au-dessous de l'équateur ? `
                + 'À l\'Est ou à l\'Ouest du méridien de Greenwich ? De combien de degrés ?';
        }
        return makeItem({
            seed: rng.seed, generatorId: 'geo.sphere', skillId: SKILL,
            answerKind: 'choice',
            prompt: {
                text: enonce,
                html: `<div class="game-question">${enonce}</div>${figure(svg, 'fig-volume')}`,
                ...(papier ? { papier } : {})
            },
            answer: juste,
            choices: choix,
            hints: indicesDe(t),
            explanation: expliquerSphere(t),
            difficulty: { vocabulaire: 1, hemisphere: 2, lire: 3, trouver: 3 }[id] || 2,
            meta: { marche: id, titre }
        });
    }
};

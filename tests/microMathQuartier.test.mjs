// MICRO MATH — NOTRE QUARTIER (lot 4).
//
// Rémy : « J'aimerai bien un mode dans le paramètre où on peut avoir notre
// quartier. » Le professeur choisit le plan (OpenStreetMap), l'élève roule
// dedans sans appeler personne. Voir js/games/microMath/quartier.js.
//
// LE QUARTIER EST FACTICE (tools/quartierFactice.mjs) : ce conteneur n'a pas
// accès à OpenStreetMap. Il a la forme exacte d'une réponse d'Overpass, et
// les pièges d'une vraie ville.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import { osmFactice, LIEU_FACTICE } from '../tools/quartierFactice.mjs';
import {
    planDepuisOverpass, lirePlan, villeDepuisPlan, requeteOverpass, resumePlan, dansLePolygone,
    COTE, ECHELLE, DEMI_QUARTIER
} from '../js/games/microMath/quartier.js';
import { surLaRoute, heurterLesMaisons } from '../js/games/microMath/ville.js';

const lire = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const PLAN = planDepuisOverpass(osmFactice(), { ...LIEU_FACTICE, titre: LIEU_FACTICE.nom });

const distSeg = (px, py, a, b) => {
    const dx = b.x - a.x, dy = b.y - a.y;
    const t = Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(a.x + t * dx - px, a.y + t * dy - py);
};
const paires = (plat) => Array.from({ length: plat.length / 2 }, (_, i) => ({ x: plat[2 * i], y: plat[2 * i + 1] }));

test('la requête couvre les coins du carré, et demande rues, maisons, parcs et eau', () => {
    const q = requeteOverpass(45.764, 4.8357);
    const r = Number(q.match(/around:(\d+)/)[1]);
    assert.ok(r >= (COTE / 2) * Math.SQRT2, `un cercle de ${r} m laisse les coins du plan vides`);
    for (const motif of ['"highway"', '"building"', '"leisure"', '"natural"="water"', 'out skel'])
        assert.ok(q.includes(motif), `il manque ${motif}`);
});

test('le plan garde les rues, coupées au bord, et jette sentiers et allées de parking', () => {
    assert.ok(PLAN, 'pas de plan');
    const noms = PLAN.r.map((r) => r[0]);
    for (const n of ['Rue des Tilleuls', 'Avenue du Collège', 'Boulevard Monge', 'Chemin de Traverse'])
        assert.ok(noms.includes(n), `la rue « ${n} » a disparu`);
    assert.ok(!noms.includes('Sentier'), 'un sentier devenu rue');
    assert.equal(PLAN.r.length, 7, 'l\'allée de parking est devenue une rue');
    for (const [, pts] of PLAN.r) for (const v of pts) assert.ok(v >= 0 && v <= COTE, `point hors du carré : ${v}`);
    assert.equal(PLAN.t, 'Collège des Essais');
    assert.match(resumePlan(PLAN), /7 rues, \d+ bâtiments/);
});

test('aucune maison ne mange la rue : rétrécie, ou retirée', () => {
    const rues = PLAN.r.map(([, pts]) => paires(pts));
    assert.ok(PLAN.m.length >= 6, `presque toutes les maisons ont disparu (${PLAN.m.length})`);
    for (const m of PLAN.m) {
        const pts = paires(m);
        for (const rue of rues) {
            for (let i = 0; i < rue.length - 1; i++) {
                // Les sommets arrondis au mètre : 1 m de jeu.
                for (const p of pts) assert.ok(distSeg(p.x, p.y, rue[i], rue[i + 1]) >= 7.5, `maison à ${distSeg(p.x, p.y, rue[i], rue[i + 1]).toFixed(1)} m d'un axe`);
                assert.ok(!dansLePolygone(pts, rue[i].x, rue[i].y), 'une rue traverse une maison');
            }
        }
    }
    // Le collège posé à cheval sur le boulevard ne bloque pas la rue.
    // L'abri de jardin (12 m²) est jeté.
    assert.ok(PLAN.m.every((m) => m.length <= 16), 'une maison de plus de huit sommets');
});

test('le plan se range en JSON et se relit ; un plan abîmé rend null', () => {
    const json = JSON.stringify(PLAN);
    assert.ok(json.length < 30_000, `un plan de ${json.length} octets dans une étape`);
    assert.deepEqual(lirePlan(json).r, PLAN.r);
    assert.equal(lirePlan(''), null);
    assert.equal(lirePlan('{pas du json'), null);
    assert.equal(lirePlan({ v: 2, s: 380, r: [] }), null);
    assert.equal(lirePlan({ ...PLAN, r: [] }), null, 'un plan sans rue');
    // Un nombre hors du carré : la pièce est écartée, pas le plan.
    const abime = lirePlan({ ...PLAN, m: [...PLAN.m, [0, 0, 9999, 0, 9999, 9999]] });
    assert.equal(abime.m.length, PLAN.m.length);
});

test('le quartier se dessine sur un iPad, et l\'on y part sur une rue', () => {
    const v = villeDepuisPlan(lirePlan(JSON.stringify(PLAN)));
    assert.equal(v.largeur, COTE * ECHELLE);
    assert.ok(v.largeur * v.hauteur <= 16_777_216, 'un canevas trop grand pour un iPad');
    assert.ok(surLaRoute(v, v.depart.x, v.depart.y), 'le départ n\'est pas sur une rue');
    assert.ok(Math.hypot(v.depart.x - v.largeur / 2, v.depart.y - v.hauteur / 2) < 400, 'le départ est loin du lieu choisi');
    assert.ok(v.streetMap.labels.some((l) => l.text === 'Boulevard Monge'), 'les noms de rues manquent');
    for (const l of v.streetMap.labels) assert.ok(Math.abs(l.angle) <= Math.PI / 2 + 1e-9, `« ${l.text} » la tête en bas`);
});

test('les portiques sont dans les rues, en travers, et leurs trois voies aussi', () => {
    const v = villeDepuisPlan(PLAN);
    assert.ok(v.portiques.length >= 12, `${v.portiques.length} portiques seulement`);
    for (const p of v.portiques) {
        assert.ok(p.droit);
        for (const k of [-1, 0, 1]) {
            const x = p.x + p.nx * k * (DEMI_QUARTIER - 10), y = p.y + p.ny * k * (DEMI_QUARTIER - 10);
            assert.ok(surLaRoute(v, x, y), `portique ${p.id} : la voie ${k} sort de la rue`);
            assert.ok(!v.streetMap.buildings.some((b) => dansLePolygone(b.points, x, y)), `portique ${p.id} dans une maison`);
        }
    }
});

test('une maison du quartier arrête la voiture, et la renvoie', () => {
    const v = villeDepuisPlan(PLAN);
    const b = v.streetMap.buildings[0];
    const cx = b.points.reduce((s, p) => s + p.x, 0) / b.points.length;
    const cy = b.points.reduce((s, p) => s + p.y, 0) / b.points.length;
    // Lancée depuis la gauche vers le centre de la maison.
    const voiture = { x: b.x0 - 15, y: cy, vx: 320, vy: 0, radius: 22 };
    let choc = 0;
    for (let k = 0; k < 40; k++) {
        voiture.x += voiture.vx / 60;
        voiture.y += voiture.vy / 60;
        choc = Math.max(choc, heurterLesMaisons(v, voiture));
        assert.ok(!dansLePolygone(b.points, voiture.x, voiture.y), `la voiture est entrée dans la maison (pas ${k})`);
    }
    assert.ok(choc > 0, 'pas de choc');
    assert.ok(voiture.x < cx, 'la voiture a traversé');
    // UNE MAISON EN BIAIS N'EST PAS SON RECTANGLE : une voiture posée dans le
    // coin vide de la boîte d'un triangle ne doit pas être poussée.
    const tri = villeDepuisPlan({ ...PLAN, m: [[200, 200, 260, 200, 200, 260]] });
    const libre = { x: 255 * 10, y: 255 * 10, vx: 0, vy: 0, radius: 22 };
    heurterLesMaisons(tri, libre);
    assert.deepEqual([libre.x, libre.y], [2550, 2550], 'la voiture heurte un mur qui n\'existe pas');
});

test('le circuit « quartier » se pose, se choisit, et s\'enlève', async () => {
    const { poserLeQuartier, circuitsDisponibles, getTrackData } = await import('../js/games/microMath/tracks.js');
    assert.ok(poserLeQuartier(lirePlan(JSON.stringify(PLAN))));
    assert.ok(circuitsDisponibles().includes('quartier'));
    const t = getTrackData('quartier');
    assert.ok(t.libre && t.ville.quartier, 'le quartier n\'est pas une balade');
    assert.equal(t.roadHalfWidth, DEMI_QUARTIER);
    assert.equal(t.streetMap.placeTitle, 'Collège des Essais');
    assert.notEqual(t.theme.id, 'ville', 'le dessin de la ville resservirait pour le quartier');
    assert.equal(poserLeQuartier(null), false);
    assert.ok(!circuitsDisponibles().includes('quartier'));
    assert.ok(getTrackData('quartier').ville && !getTrackData('quartier').ville.quartier, 'sans plan, « quartier » roule dans la ville');
});

test('l\'élève n\'appelle personne : seule la fenêtre du professeur va chez OpenStreetMap', () => {
    for (const f of ['js/games/microMath.js', 'js/games/microMath/engine.js', 'js/games/microMath/quartier.js',
        'js/games/microMath/tracks.js', 'js/games/microMath/interface.js']) {
        const src = sansCommentaires(lire(f));
        assert.ok(!/fetch\(|XMLHttpRequest|openstreetmap\.org|overpass-api/.test(src), `${f} appelle le réseau`);
    }
    const fen = sansCommentaires(lire('js/ui/choisirQuartier.js'));
    assert.match(fen, /OpenStreetMap/, 'la fenêtre ne dit pas d\'où vient le plan');
    // LE QUARTIER EST RETIRÉ DES RÉGLAGES (Rémy : « pour l'instant on
    // désactive le quartier ») : la politique du site ne laisse donc plus
    // sortir vers OpenStreetMap. À rouvrir le jour où il revient.
    const csp = lire('.htaccess');
    assert.match(csp, /connect-src 'self' wss:\/\/\*\.workers\.dev;/);
    assert.ok(!/openstreetmap|overpass/.test(csp), 'une porte ouverte vers OpenStreetMap sans rien qui l\'appelle');
    // La licence : le plan cite ses auteurs dans le jeu.
    assert.match(sansCommentaires(lire('js/games/microMath/interface.js')), /contributeurs d'OpenStreetMap/);
});

test('pour l\'instant, « Notre quartier » n\'est pas proposé ; son champ sait toujours porter un plan', async () => {
    // Rémy : « et pour l'instant on désactive le quartier ».
    const { calculExercises } = await import('../js/data/calcul.js');
    const ex = calculExercises.find((e) => e.id === 'calc-micro-math');
    const circuit = ex.paramSchema.find((p) => p.id === 'circuit');
    assert.ok(!circuit.options.some((o) => o.value === 'quartier'), 'le circuit « quartier » est proposé');
    assert.ok(!ex.paramSchema.some((p) => p.id === 'quartier'), 'le champ du plan est proposé');
    assert.ok(!/QUARTIER/.test(ex.instruction), 'la consigne parle d\'un quartier que personne ne peut choisir');
    // Le jour où il revient, le champ est prêt.
    const q = { id: 'quartier', type: 'quartier', label: 'Notre quartier', default: '' };
    const { fieldHtml } = await import('../js/games/configUI.js');
    assert.match(fieldHtml(q, ''), /Choisir sur la carte/);
    const plein = fieldHtml(q, JSON.stringify(PLAN));
    assert.match(plein, /Collège des Essais — 7 rues/);
    const valeur = plein.match(/data-kind="quartier"\s+value="([^"]*)"/);
    assert.ok(valeur && valeur[1].includes('&quot;r&quot;'), 'le plan n\'est pas dans le champ caché');
});

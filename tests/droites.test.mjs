// PARALLÈLES, PERPENDICULAIRES, SÉCANTES — ET LA DROITE ROUGE.
//
// Rémy, 28 novembre : « Je ne veux pas de tracé. […] je veux bien qu'on
// apprenne à écrire les notations à dire, la droite en rouge est la
// perpendiculaire à (d) passant par A. » Regardé à l'écran
// (`tools/sondeDroites.mjs`, en 1280 et en 390) et sur la feuille
// (`ficheEnPdf`) ; ce fichier garde les règles qui l'ont été.
//
// LA RÈGLE QUI LES PORTE TOUTES : une figure ne doit admettre QU'UNE réponse
// juste. Une réponse comptée fausse alors qu'elle est vraie apprend à l'élève
// à se méfier de ce qu'il voit — c'est l'inverse de l'exercice.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import './helpers.mjs';
import { makeRng } from '../js/core/ids.js';
import {
    deuxDroitesSurGrille, deuxDroitesLibres, angleEntre, intersection, CADRE,
    figureRouge, jugerPhrase, CAS_ROUGE, MARCHES_DROITES, planDuQuartier
} from '../js/core/droites.js';
import { droitesGenerator as G, droiteRougeGenerator as R } from '../js/core/generators/droites.js';

const GRAINES = Array.from({ length: 250 }, (_, i) => i * 17 + 5);
const dirDe = (t) => { const [a, b] = t.pts; return { x: b.x - a.x, y: b.y - a.y }; };
const distDroite = (q, t) => {
    const [a, b] = t.pts; const u = dirDe(t); const n = Math.hypot(u.x, u.y);
    return Math.abs((q.x - a.x) * u.y - (q.y - a.y) * u.x) / n;
};
const distSegment = (q, t) => {
    const [a, b] = t.pts; const ab = { x: b.x - a.x, y: b.y - a.y };
    const k = Math.max(0, Math.min(1, ((q.x - a.x) * ab.x + (q.y - a.y) * ab.y) / (ab.x ** 2 + ab.y ** 2)));
    return Math.hypot(q.x - a.x - ab.x * k, q.y - a.y - ab.y * k);
};
/** Les droites d'une figure, dans l'ordre où elles ont été tracées. */
const droitesDe = (traces) => traces.filter(t => t.k === 'ligne' && !t.pale && !t.codage && !t.rue);

test('LES CINQ MARCHES QUE RÉMY A ACCEPTÉES SONT LÀ', () => {
    assert.deepEqual(MARCHES_DROITES.map(m => m.id), ['mot', 'codage', 'notation', 'raisonner', 'plan']);
});

test('UNE SEULE PROPOSITION JUSTE, ET AUCUN DOUBLON, À CHAQUE MARCHE', () => {
    for (const m of MARCHES_DROITES) {
        for (const g of GRAINES.slice(0, 120)) {
            const it = G.generate({ marches: [m.id] }, { rng: makeRng(g), index: 0 });
            assert.equal(it.choices.filter(c => c.correct).length, 1, `${m.id} graine ${g}`);
            const labels = it.choices.map(c => c.label);
            assert.equal(new Set(labels).size, labels.length, `doublon à ${m.id} : ${labels}`);
            assert.ok(!/undefined|NaN/.test(JSON.stringify(it)), `${m.id} graine ${g}`);
        }
    }
});

test('SUR QUADRILLAGE, DES SÉCANTES NE SONT JAMAIS PERPENDICULAIRES PAR LA PENTE', () => {
    // Sinon, sans carré, l'élève qui dirait « perpendiculaires » aurait
    // raison, et la règle « seulement si un carré le code » se contredirait.
    for (const g of GRAINES) {
        const f = deuxDroitesSurGrille(makeRng(g), 'secantes');
        const [a, b] = [f.pente1, f.pente2];
        assert.notEqual(a[0] * b[0] + a[1] * b[1], 0, `pentes ${a} et ${b}`);
        const ang = angleEntre(f.d1.u, f.d2.u);
        assert.ok(ang >= 25 && ang <= 70, `angle ${ang}`);
    }
});

test('LE PIÈGE DU CODAGE : PRESQUE DROIT N\'EST JAMAIS DROIT, ET « LOIN » SE COUPE HORS DU DESSIN', () => {
    for (const g of GRAINES) {
        const p = deuxDroitesLibres(makeRng(g), 'presque');
        const a = angleEntre(p.d1.u, p.d2.u);
        assert.ok(a >= 83.5 && a <= 88.5, `presque droit : ${a}°`);
        const l = deuxDroitesLibres(makeRng(g), 'loin');
        const I = intersection(l.d1.p, l.d1.u, l.d2.p, l.d2.u);
        assert.ok(I && (I.x < CADRE.min || I.x > CADRE.max || I.y < CADRE.min || I.y > CADRE.max),
            'les deux droites « loin » se coupent dans le dessin');
    }
});

test('LE PETIT CARRÉ N\'APPARAÎT QUE LÀ OÙ LA RÉPONSE EST « PERPENDICULAIRES »', () => {
    for (const marche of ['mot', 'codage']) {
        for (const g of GRAINES.slice(0, 150)) {
            const it = G.generate({ marches: [marche] }, { rng: makeRng(g), index: 0 });
            const carre = it.meta.traces.some(t => t.codage);
            assert.equal(carre, it.answer === 'perpendiculaires', `${marche} graine ${g} : ${it.prompt.text}`);
        }
    }
});

test('LA DROITE ROUGE : AUCUNE AUTRE PHRASE NE DOIT ÊTRE VRAIE', () => {
    for (const cas of CAS_ROUGE) {
        for (const g of GRAINES.slice(0, 120)) {
            const { traces, juste } = figureRouge(makeRng(g), cas);
            const lignes = droitesDe(traces);
            const rouge = lignes.find(t => t.rouge);
            assert.ok(rouge, 'pas de droite rouge');
            const croix = traces.filter(t => t.k === 'croix');
            const [A, B] = croix;
            if (juste.nature === 'mediatrice') {
                for (const P of [A, B]) assert.ok(distDroite(P, rouge) > 3, 'la médiatrice passe par A ou B');
                continue;
            }
            const [d, d2] = lignes;
            // (d') n'est ni parallèle ni perpendiculaire à (d) : sinon la
            // perpendiculaire rouge à l'une serait aussi la parallèle à l'autre.
            const a = angleEntre(dirDe(d), dirDe(d2));
            assert.ok(a > 5 && a < 85, `(d) et (d') à ${a}°`);
            // Elle ne passe que par SON point.
            const [P, Q] = juste.point === 'A' ? [A, B] : [B, A];
            assert.ok(distDroite(P, rouge) < 0.5, 'la droite rouge ne passe pas par son point');
            assert.ok(distDroite(Q, rouge) > 5, 'la droite rouge passe aussi par l\'autre point');
            // Elle ne passe pas par le croisement de (d) et (d') : le carré y
            // serait posé à un croisement triple, et ne dirait plus à qui.
            const ud = dirDe(d), ud2 = dirDe(d2);
            const I = intersection(d.pts[0], { x: ud.x, y: ud.y }, d2.pts[0], { x: ud2.x, y: ud2.y });
            assert.ok(distDroite(I, rouge) > 8, `${cas} graine ${g} : la droite rouge passe par le croisement de (d) et (d')`);
            const ref = juste.ref === 'd' ? d : d2;
            const ang = angleEntre(dirDe(rouge), dirDe(ref));
            if (juste.nature === 'parallele') assert.ok(ang < 0.5, 'la parallèle n\'a pas la pente de sa droite');
            else {
                assert.ok(Math.abs(ang - 90) < 0.5, 'la perpendiculaire n\'est pas à angle droit');
                assert.ok(traces.some(t => t.codage), 'la perpendiculaire sans petit carré');
            }
        }
    }
});

test('CHAQUE NOM DE DROITE EST PLUS PRÈS DE SA DROITE QUE DE TOUTE AUTRE', () => {
    // REGARDÉ SUR LA FICHE : posé à un bout fixe, « (d') » tombait contre une
    // autre droite, et l'on ne savait plus qui s'appelait comment.
    for (const cas of CAS_ROUGE.filter(c => c !== 'mediatrice')) {
        for (const g of GRAINES.slice(0, 100)) {
            const { traces } = figureRouge(makeRng(g), cas);
            const [d, d2] = droitesDe(traces);
            for (const [nom, sienne, autre] of [['(d)', d, d2], ["(d')", d2, d]]) {
                const t = traces.find(x => x.k === 'texte' && x.t === nom);
                const autres = droitesDe(traces).filter(l => l !== sienne);
                const plusPres = Math.min(...autres.map(l => distSegment(t, l)));
                assert.ok(distSegment(t, sienne) < plusPres,
                    `${cas} graine ${g} : ${nom} est plus près d'une autre droite`);
                void autre;
            }
        }
    }
});

test('LA PHRASE SE JUGE MORCEAU PAR MORCEAU, ET LE PREMIER FAUX EST NOMMÉ', () => {
    const j = { nature: 'perpendiculaire', ref: 'd', point: 'A' };
    assert.deepEqual(jugerPhrase(j, { ...j }).juste, true);
    assert.equal(jugerPhrase(j, { ...j, nature: 'parallele' }).faux, 'nature');
    assert.equal(jugerPhrase(j, { ...j, ref: 'd2' }).faux, 'ref');
    assert.equal(jugerPhrase(j, { ...j, point: 'B' }).faux, 'point');
    // « LA perpendiculaire » exige son point : sans lui, il y en a une infinité.
    assert.match(jugerPhrase(j, { ...j, point: 'rien' }).pourquoi, /infinité/);
});

test('LA DROITE ROUGE SUR LE PAPIER EST « EN GRAS », ET LA RÉPONSE EST LA PHRASE', () => {
    for (const g of GRAINES.slice(0, 40)) {
        const it = R.generate({}, { rng: makeRng(g), index: 0 });
        assert.match(it.meta.enoncePapier, /en gras/);
        assert.equal(it.answer, `${it.meta.juste.nature}|${it.meta.juste.ref}|${it.meta.juste.point}`);
        assert.match(it.meta.reponse, /^la (parallèle|perpendiculaire|médiatrice) /);
    }
});

test('LE RÉGLAGE « MÉDIATRICE » SE DÉCOCHE POUR LA SIXIÈME', () => {
    for (const g of GRAINES.slice(0, 60)) {
        const it = R.generate({ natures: ['perpendiculaire', 'parallele'] }, { rng: makeRng(g), index: 0 });
        assert.notEqual(it.meta.juste.nature, 'mediatrice');
    }
});

// ── LE PLAN DU QUARTIER ─────────────────────────────────────────────────────
// Rémy : « fais qqch de plus réaliste et joli ! », puis « l'angle droit là
// est bizarre non peut faire les lignes de milieu de route ».

test('LE PETIT CARRÉ DU PLAN EST AU CROISEMENT DES LIGNES DU MILIEU, ET TIENT DANS LE CARREFOUR', () => {
    for (const g of GRAINES.slice(0, 150)) {
        const { traces } = planDuQuartier(makeRng(g));
        const axes = traces.filter(t => t.k === 'axe');
        assert.equal(axes.length, 4, 'chaque rue a sa ligne du milieu');
        const coin = traces.find(t => t.k === 'coin');
        const angle = traces.find(t => t.k === 'ligne' && t.codage);
        assert.ok(coin && angle, 'pas de petit carré');
        const I = coin.pts[0];
        // Le sommet du carré est sur deux lignes du milieu.
        const sur = axes.filter(a => distDroite(I, a) < 0.05);
        assert.equal(sur.length, 2, `graine ${g} : le sommet du carré n'est pas au croisement de deux axes`);
        // Et ses trois autres coins restent DANS le carrefour, pas au trottoir.
        // Les deux rues DU CARREFOUR, et non la plus étroite du plan.
        const duCarrefour = traces.filter(t => t.k === 'route' && distDroite(I, t) < 0.05);
        const plusEtroite = Math.min(...duCarrefour.map(r => r.l));
        for (const p of angle.pts) {
            assert.ok(Math.hypot(p.x - I.x, p.y - I.y) <= plusEtroite * 1.45,
                `graine ${g} : le carré déborde du carrefour`);
        }
    }
});

test('AUCUNE MAISON, AUCUN ARBRE NE MORD SUR UNE RUE', () => {
    for (const g of GRAINES.slice(0, 120)) {
        const { traces } = planDuQuartier(makeRng(g));
        const routes = traces.filter(t => t.k === 'route');
        for (const t of traces.filter(x => x.k === 'bati' || x.k === 'arbre')) {
            const pts = t.k === 'bati' ? t.pts : [{ x: t.x, y: t.y }];
            const marge = t.k === 'arbre' ? t.r : 0;
            for (const r of routes) {
                for (const p of pts) {
                    assert.ok(distDroite(p, r) - marge > r.l + 0.7,
                        `graine ${g} : un ${t.k === 'bati' ? 'bâtiment' : 'arbre'} est sur une rue`);
                }
            }
        }
    }
});

test('LA RÈGLE GÉNÉRALE DES FIGURES NE VIDE PAS LE PLAN', async () => {
    // VU DANS L'APPLICATION, PAS SUR LA PAGE D'ESSAI : `.dr-svg path { fill:
    // none }`, plus précise qu'une classe seule, vidait les maisons, le square
    // et la flèche du nord. Elle doit laisser le plan de côté.
    const { readFileSync } = await import('node:fs');
    const { sansCommentaires } = await import('./helpers.mjs');
    const css = sansCommentaires(readFileSync(new URL('../css/modules.css', import.meta.url), 'utf8'));
    const regle = css.match(/([^{}]*)\{[^}]*fill:\s*none[^}]*\}/g).map(r => r.split('{')[0].trim())
        .filter(sel => /\.dr-svg\b[^,]*\bpath\b/.test(sel));
    assert.ok(regle.length, 'la règle des traits de droites a disparu');
    for (const sel of regle) assert.match(sel, /:not\(\.dr-plan\)/, `« ${sel} » s'applique aussi au plan`);
});

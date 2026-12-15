// LES TROUS DU COLLÈGE, version 1412 : inégalité triangulaire, échelles des
// plans et cartes, quotient de deux relatifs.
//
// Rémy, 15 décembre : « commence par les trous du collège puis tous les trous
// du lycée ». Voir docs/couverture-programme.md.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import './helpers.mjs';
import { makeRng } from '../js/core/ids.js';
import {
    MARCHES_INEGALITE, tirerInegalite, reponseInegalite, verdictDe, expliquerInegalite,
    leurresInegalite, inegaliteTriangulaireGenerator, VERDICTS
} from '../js/core/generators/inegaliteTriangulaire.js';
import {
    MARCHES_ECHELLES, tirerEchelle, reponseEchelle, leurresEchelle, enonceEchelle,
    echellesPlansGenerator
} from '../js/core/generators/echellesPlans.js';
import {
    MARCHES_QUOTIENT, tirerQuotient, reponseQuotient, leurresQuotient, relatifsQuotientGenerator,
    POSITIF, NEGATIF
} from '../js/core/generators/relatifsQuotient.js';
import { porteUneFractionEnLigne } from '../js/core/maths/fractionColonne.js';

const generer = (g, marche, graine) => g.generate({ marches: [marche] }, { rng: makeRng(graine), index: 0, total: 1 });

/* ── L'INÉGALITÉ TRIANGULAIRE ─────────────────────────────────────────── */

test('LES TROIS VERDICTS TOMBENT, ET CHACUN EST CELUI DES LONGUEURS', () => {
    // Le cas aplati est la moitié du chapitre : s'il ne tombait jamais, la
    // marche apprendrait « plus petit ou égal », qui est faux.
    const vus = { oui: 0, plat: 0, non: 0 };
    for (let k = 0; k < 300; k++) {
        const t = tirerInegalite(makeRng(`it-${k}`), 'existe');
        assert.equal(verdictDe(t.cotes), t.cas, JSON.stringify(t));
        assert.equal(reponseInegalite(t), VERDICTS[t.cas]);
        vus[t.cas]++;
    }
    assert.ok(vus.oui > 50 && vus.plat > 50 && vus.non > 50, JSON.stringify(vus));
});

test('LE PLUS GRAND CÔTÉ EST UNIQUE, ET IL N\'EST PAS TOUJOURS À LA MÊME PLACE', () => {
    const places = new Set();
    for (let k = 0; k < 200; k++) {
        const t = tirerInegalite(makeRng(`pg-${k}`), 'plus-grand');
        const max = Math.max(...t.cotes);
        assert.equal(t.cotes.filter(c => c === max).length, 1, JSON.stringify(t.cotes));
        places.add(t.cotes.indexOf(max));
    }
    assert.equal(places.size, 3);
});

test('LES BORNES DU TROISIÈME CÔTÉ : a + b − 1 AU PLUS, b − a + 1 AU MOINS', () => {
    for (let k = 0; k < 100; k++) {
        const t = tirerInegalite(makeRng(`b-${k}`), 'maximum');
        assert.equal(reponseInegalite(t), t.a + t.b - 1);
        assert.equal(verdictDe([t.a, t.b, reponseInegalite(t)]), 'oui');
        assert.equal(verdictDe([t.a, t.b, reponseInegalite(t) + 1]), 'plat');
        const u = { ...t, marche: 'minimum' };
        assert.equal(verdictDe([u.a, u.b, reponseInegalite(u)]), 'oui');
        assert.equal(verdictDe([u.a, u.b, reponseInegalite(u) - 1]), 'plat');
        for (const m of [t, u]) {
            assert.ok(leurresInegalite(m).every(l => l.value !== reponseInegalite(m) && l.why));
        }
    }
});

test('CHAQUE MARCHE DE L\'INÉGALITÉ SE GÉNÈRE, AVEC SON EXPLICATION', () => {
    for (const m of MARCHES_INEGALITE) {
        for (let k = 0; k < 30; k++) {
            const it = generer(inegaliteTriangulaireGenerator, m.id, `g-${m.id}-${k}`);
            assert.equal(it.meta.marche, m.id);
            assert.ok(it.explanation.length > 20 && it.hints.length >= 2);
            if (it.choices) assert.equal(it.choices.filter(c => c.correct).length, 1);
        }
    }
});

/* ── LES ÉCHELLES ─────────────────────────────────────────────────────── */

test('LA DISTANCE RÉELLE, PUIS LE PLAN : LE MÊME TABLEAU DANS LES DEUX SENS', () => {
    const DANS = { m: 100, km: 100000 };
    for (let k = 0; k < 200; k++) {
        const t = tirerEchelle(makeRng(`e-${k}`), 'reelle');
        assert.equal(Math.round(reponseEchelle(t) * DANS[t.unite]), Math.round(t.d * t.n));
        const p = { ...t, marche: 'plan' };
        assert.equal(reponseEchelle(p), t.d);
        const r = { ...t, marche: 'trouver' };
        assert.equal(reponseEchelle(r), t.n);
    }
});

test('LE PREMIER LEURRE D\'UNE DISTANCE RÉELLE EST L\'OUBLI DE LA CONVERSION', () => {
    for (let k = 0; k < 100; k++) {
        const t = tirerEchelle(makeRng(`c-${k}`), 'reelle');
        assert.equal(leurresEchelle(t)[0].value, t.reelCm);
    }
});

test('L\'ÉCHELLE EST MONTRÉE EN COLONNES, JAMAIS À PLAT', () => {
    // Rémy, quatre fois : « je ne veux que des fractions en colonnes ».
    for (const m of MARCHES_ECHELLES) {
        const it = generer(echellesPlansGenerator, m.id, `col-${m.id}`);
        assert.ok(!porteUneFractionEnLigne(it.prompt.html.replace(/<[^>]+>/g, '')), it.prompt.html);
        assert.ok(enonceEchelle(tirerEchelle(makeRng(`q-${m.id}`), m.id)).includes('?'));
    }
});

test('LES LEURRES DES ÉCHELLES SONT DISTINCTS, POSITIFS, ET DISENT POURQUOI', () => {
    for (const m of MARCHES_ECHELLES) {
        for (let k = 0; k < 100; k++) {
            const t = tirerEchelle(makeRng(`l-${m.id}-${k}`), m.id);
            const l = leurresEchelle(t);
            assert.ok(l.length >= 2, `${m.id} : ${l.length}`);
            assert.equal(new Set(l.map(x => x.value)).size, l.length);
            assert.ok(l.every(x => x.value > 0 && x.value !== reponseEchelle(t) && x.why));
        }
    }
});

/* ── LE QUOTIENT DE DEUX RELATIFS ─────────────────────────────────────── */

test('LE SIGNE DU QUOTIENT SUIT LA RÈGLE DU PRODUIT, ET LES QUATRE CAS TOMBENT', () => {
    const cas = new Set();
    for (let k = 0; k < 200; k++) {
        const t = tirerQuotient(makeRng(`s-${k}`), 'signe');
        assert.equal(reponseQuotient(t), (t.a < 0) === (t.b < 0) ? POSITIF : NEGATIF);
        cas.add(`${Math.sign(t.a)}${Math.sign(t.b)}`);
    }
    assert.equal(cas.size, 4);
});

test('LE QUOTIENT EST ENTIER OU DÉCIMAL EXACT, ET LE PREMIER LEURRE EST LE MAUVAIS SIGNE', () => {
    for (const m of ['quotient', 'fraction', 'decimal']) {
        for (let k = 0; k < 150; k++) {
            const t = tirerQuotient(makeRng(`q-${m}-${k}`), m);
            const r = reponseQuotient(t);
            assert.ok(Number.isInteger(Math.round(r * 1e6) / 1e4), `${m} : ${r}`);
            assert.equal(Math.round(r * t.b * 1e6) / 1e6, t.a);
            const l = leurresQuotient(t);
            assert.equal(l[0].value, -r);
            assert.ok(l.every(x => Number.isInteger(Math.round(x.value * 1e6) / 1e4)), JSON.stringify(l));
        }
    }
});

test('LA PLACE DU SIGNE MOINS : une seule écriture juste, montrée en colonnes', () => {
    for (let k = 0; k < 60; k++) {
        const it = generer(relatifsQuotientGenerator, 'meme-nombre', `mn-${k}`);
        assert.equal(it.choices.filter(c => c.correct).length, 1);
        assert.ok(!porteUneFractionEnLigne(it.prompt.html.replace(/<[^>]+>/g, '')), it.prompt.html);
    }
});

test('LE PAVÉ DU QUOTIENT A SA TOUCHE MOINS', () => {
    const it = generer(relatifsQuotientGenerator, 'quotient', 'pave');
    assert.equal(it.meta.signe, true);
    for (const m of MARCHES_QUOTIENT) generer(relatifsQuotientGenerator, m.id, `tout-${m.id}`);
});

test('SUR LA FEUILLE, LA PLACE DU SIGNE MOINS SE FAIT SANS PROPOSITIONS', () => {
    // La feuille n'imprime pas les propositions : « quelle écriture est
    // égale ? » y serait sans réponse possible.
    const it = generer(relatifsQuotientGenerator, 'meme-nombre', 'papier');
    assert.match(it.prompt.papier, /Écris/);
});

test('LE PAPIER EMPILE « 1/10 000 » ET « (−50)/(−5) » EN ENTIER', async () => {
    // VU SUR LA FEUILLE : « 1/10 000 » s'imprimait « 1 sur 10 » suivi de
    // « 000 », une échelle fausse de mille fois ; « (−50)/(−5) » restait à plat.
    const { RE_FRACTION } = await import('../js/core/fiche.js');
    const etages = (t) => [...t.matchAll(RE_FRACTION())].map(m => `${m[1]}|${m[2]}`);
    assert.deepEqual(etages('à l\'échelle 1/10 000.'), ['1|10 000']);
    assert.deepEqual(etages('Calcule : (−50)/(−5)'), ['(−50)|(−5)']);
    assert.deepEqual(etages('3/4 et 12/5'), ['3|4', '12|5']);
});

/* ── v1413 : HOMOTHÉTIE, SECTIONS, SPHÈRE ─────────────────────────────── */

import {
    MARCHES_HOMOTHETIE, tirerHomothetie, homothetieGenerator, COLONNES, RANGEES
} from '../js/core/generators/homothetie.js';
import {
    MARCHES_SECTIONS, tirerSection, reponseSection, leurresSection, sectionsSolidesGenerator, dessinSection
} from '../js/core/generators/sectionsSolides.js';
import {
    MARCHES_SPHERE, tirerSphere, reperageSphereGenerator, lisible, ecrireCoord
} from '../js/core/generators/reperageSphere.js';

test('L\'IMAGE PAR L\'HOMOTHÉTIE EST O + k·OA, DANS LE QUADRILLAGE, ET LES LEURRES SONT AILLEURS', () => {
    const dans = ([x, y]) => x >= 0 && x < COLONNES && y >= 0 && y < RANGEES;
    for (const m of ['positif', 'negatif', 'reduction']) {
        for (let k = 0; k < 150; k++) {
            const t = tirerHomothetie(makeRng(`h-${m}-${k}`), m);
            assert.deepEqual(t.image, [t.O[0] + t.k * (t.A[0] - t.O[0]), t.O[1] + t.k * (t.A[1] - t.O[1])]);
            assert.ok([t.O, t.A, t.image, ...t.leurres.map(l => l.p)].every(dans));
            assert.ok(t.leurres.length >= 2 && t.leurres.every(l => l.why && !(l.p[0] === t.image[0] && l.p[1] === t.image[1])));
            if (m === 'negatif') assert.ok(t.k < 0);
            if (m === 'reduction') assert.ok(Math.abs(t.k) < 1);
            // UN TRAJET D'UN SEUL CARREAU NE S'EXERCE PAS.
            assert.ok(Math.abs(t.A[0] - t.O[0]) + Math.abs(t.A[1] - t.O[1]) >= 2);
        }
    }
});

test('CHAQUE MARCHE DE L\'HOMOTHÉTIE SE GÉNÈRE, UNE SEULE BONNE RÉPONSE, ET LE PAPIER A UNE QUESTION FAISABLE', () => {
    for (const m of MARCHES_HOMOTHETIE) {
        for (let k = 0; k < 40; k++) {
            const it = generer(homothetieGenerator, m.id, `hg-${m.id}-${k}`);
            if (it.choices) assert.equal(it.choices.filter(c => c.correct).length, 1);
            if (['positif', 'negatif', 'reduction'].includes(m.id)) {
                assert.match(it.prompt.papier, /coordonnées/);
                assert.match(it.reponsePapier, /^\(-?\d+ ; -?\d+\)$/);
            }
        }
    }
});

test('LES SECTIONS : des réponses entières, au moins deux leurres, et un dessin pour chaque question', () => {
    for (const m of MARCHES_SECTIONS) {
        for (let k = 0; k < 200; k++) {
            const t = tirerSection(makeRng(`s-${m.id}-${k}`), m.id);
            assert.ok(dessinSection(t).startsWith('<svg'));
            if (m.id === 'forme') continue;
            const r = reponseSection(t);
            assert.ok(Number.isInteger(r) && r > 0, `${m.id} : ${r}`);
            const l = leurresSection(t);
            assert.ok(l.length >= 2 && l.every(x => x.value !== r && x.why), `${m.id} : ${JSON.stringify(l)}`);
        }
    }
});

test('LA SECTION D\'UNE BOULE SUIT PYTHAGORE, CELLE D\'UN CÔNE EST UNE RÉDUCTION', () => {
    for (let k = 0; k < 100; k++) {
        const b = tirerSection(makeRng(`b-${k}`), 'boule');
        assert.equal(reponseSection(b) ** 2 + b.d ** 2, b.R ** 2);
        const c = tirerSection(makeRng(`c-${k}`), 'reduction');
        assert.equal(reponseSection(c) * c.h, c.dim * c.hp);
    }
    for (let k = 0; k < 20; k++) generer(sectionsSolidesGenerator, 'forme', `f-${k}`);
});

test('SUR LE GLOBE, CHAQUE POINT EST BIEN EN FACE, ET « TROUVER » EN MONTRE QUATRE', () => {
    for (let k = 0; k < 200; k++) {
        const t = tirerSphere(makeRng(`g-${k}`), 'trouver');
        assert.equal(t.tous.length, 4);
        assert.equal(t.tous.filter(q => q.juste).length, 1);
        assert.ok(t.tous.every(q => lisible(q.lat, q.lon)));
        const l = tirerSphere(makeRng(`l-${k}`), 'lire');
        assert.ok(lisible(l.lat, l.lon));
    }
});

test('LES COORDONNÉES S\'ÉCRIVENT (LATITUDE ; LONGITUDE), N/S PUIS E/O', () => {
    assert.equal(ecrireCoord(30, -60), '(30° N ; 60° O)');
    assert.equal(ecrireCoord(-30, 60), '(30° S ; 60° E)');
    for (const m of MARCHES_SPHERE) {
        for (let k = 0; k < 30; k++) {
            const it = generer(reperageSphereGenerator, m.id, `sg-${m.id}-${k}`);
            assert.equal(it.choices.filter(c => c.correct).length, 1);
            assert.equal(new Set(it.choices.map(c => c.value)).size, it.choices.length);
        }
    }
});

// LES ESCALIERS « COMMENCER À… » SE COCHENT (remarque 145, suite).
//
// Rémy : « je peux avoir envie de faire la marche 4 et 6 », puis « tu as
// regardé les exercices qui se présentaient de la même façon que
// Pythagore ? ». Quatre jeux n'offraient que « Commencer à… » : par où l'on
// entre, et le jeu montait jusqu'au bout. Le geste vérifié dans le jeu lui-même
// (le serpent qui saute du terrain 4 au 6) est dans tools/marchesEscaliers.mjs ;
// ici, ce que le catalogue offre et comment les anciens parcours se relisent.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import './helpers.mjs';
import { exercices, getExerciseById, paramSchemaOf } from '../js/data/catalog.js';
import { marchesCochees } from '../js/core/progression.js';
import { MARCHES_SERPENT, ANCIEN_SERPENT } from '../js/core/serpent.js';
import { MARCHES_SKWEEK, ANCIEN_SKWEEK } from '../js/core/skweek.js';
import { MARCHES_TABLEUR, ANCIEN_TABLEUR } from '../js/core/generators/tableurFiche.js';
import { MARCHES_PROGRAMME, ANCIEN_PROGRAMME } from '../js/core/programmeConstruction.js';

const ESCALIERS = {
    'num-serpent': { n: 6, ancien: 'depuis', label: 'Les terrains travaillés' },
    'don-tableur': { n: 9, ancien: 'startLevel', label: 'Les leçons travaillées' },
    'calc-skweek': { n: 6, ancien: 'niveau', label: 'Les niveaux travaillés' },
    'geo-programme-construction': { n: 13, ancien: 'depuis', label: 'Les figures travaillées' }
};

test('les quatre escaliers offrent des CASES, plus « Commencer à… »', () => {
    for (const [id, attendu] of Object.entries(ESCALIERS)) {
        const schema = paramSchemaOf(getExerciseById(id));
        const p = schema.find(x => x && x.type === 'marches');
        assert.ok(p, `${id} : pas de liste à cocher`);
        assert.equal(p.marches.length, attendu.n, `${id} : ${p.marches.length} cases`);
        assert.equal(p.label, attendu.label, `${id} : l'accord du titre`);
        assert.ok(!schema.some(x => x && x.id === attendu.ancien), `${id} : le menu « ${attendu.ancien} » est encore là`);
        // CES JEUX MONTENT PAR LEURS RÉUSSITES : pas de barre de partage, et
        // l'élève garde le réglage, comme il avait le menu.
        assert.equal(p.partage, false, `${id} : une barre de partage de questions mentirait`);
        assert.equal(p.prof, false, `${id} : l'élève perdrait le choix qu'il avait`);
    }
});

test('les anciens parcours se relisent « celui-là et la suite »', () => {
    const ids = (params, liste, ancien) => marchesCochees(params, liste, ancien).map(m => m.id);
    assert.deepEqual(ids({ depuis: 3 }, MARCHES_SERPENT, ANCIEN_SERPENT), ['3', '4', '5']);
    assert.deepEqual(ids({ depuis: 0 }, MARCHES_SERPENT, ANCIEN_SERPENT).length, 6);
    assert.deepEqual(ids({ startLevel: 5 }, MARCHES_TABLEUR, ANCIEN_TABLEUR), ['5', '6', '7', '8', '9']);
    assert.deepEqual(ids({ niveau: 4 }, MARCHES_SKWEEK, ANCIEN_SKWEEK), ['4', '5', '6']);
    assert.deepEqual(ids({ depuis: 10 }, MARCHES_PROGRAMME, ANCIEN_PROGRAMME), ['10', '11', '12']);
    // Et les cases l'emportent : la 4 et la 6, rien d'autre, dans l'ordre de l'escalier.
    assert.deepEqual(ids({ marches: ['5', '3'], depuis: 0 }, MARCHES_SERPENT, ANCIEN_SERPENT), ['3', '5']);
});

test('AUCUN escalier du catalogue ne s\'offre encore en « Commencer à… »', () => {
    // La forme exacte du menu qu'on a retiré : « Commencer au … » ou « … de
    // départ », et au moins trois niveaux NUMÉROTÉS. Restent, nommément, les
    // casse-tête — cent grilles de Chantier, cinquante entrepôts, les
    // embouteillages — où l'on choisit une grille de départ, pas une notion.
    const CASSE_TETE = new Set(['calc-chantier', 'defi-pousseur', 'defi-embouteillage']);
    const menus = [];
    for (const exo of exercices) {
        if (CASSE_TETE.has(exo.id)) continue;
        for (const p of paramSchemaOf(exo) || []) {
            if (!p || p.type !== 'select' || !/^commencer|de départ$/i.test(String(p.label))) continue;
            const numerotes = (p.options || []).filter(o => /^(niveau )?\d+\s*[—·.-]/i.test(String(o && o.label)));
            if (numerotes.length >= 3) menus.push(`${exo.id} → « ${p.label} »`);
        }
    }
    assert.deepEqual(menus, []);
});

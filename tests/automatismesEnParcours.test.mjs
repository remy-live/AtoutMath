// L'ÉPREUVE D'AUTOMATISMES COMME ÉTAPE D'UN PARCOURS.
//
// Rémy : « est-ce qu'on peut intégrer les automatismes dans un parcours avec
// 10 questions et après on passe à la suite du parcours ? » MESURÉ avant
// (tools/tmp/mesureAutoParcours.mjs) : posée comme étape ordinaire, l'épreuve
// recevait le seuil de 7 sur 10 ; un élève à 0/10 lisait « Presque… il en faut
// 7 » et « Recommencer avec le robot ». Et dans l'atelier, sous « Niveau :
// 6ème », Pythagore et Thalès étaient cochés.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../js/core/activities/index.js';
import { makeStep, makePath, hydratePath } from '../js/core/path.js';
import { seuilRequis } from '../js/core/seuilEtape.js';
import {
    automatismesGenerator as G, themesDesParams, themesDuNiveau, champDesThemes, NIVEAUX
} from '../js/core/automatismes.js';
import { getExerciseById } from '../js/data/catalog.js';
import { estimerEtape } from '../js/core/dureeParcours.js';
import { natureDe } from '../js/core/duree.js';

test('à la création : une question par thème, aucun seuil, une graine pour la classe', () => {
    const pas = makeStep('auto-epreuve', { niveau: '6ème', themes6: ['calcul', 'arrondi', 'angles'] });
    assert.equal(pas.nbItems, 3);
    assert.equal(pas.threshold, 0);
    assert.ok(pas.overrides.graine, 'une graine tirée à la création');
});

test('au lancement, un parcours retouché ne peut pas défaire la forme de l\'épreuve', () => {
    // Le pire cas : quinze questions, sept exigées, et pas de graine.
    const abime = { stepId: 's_auto', exerciseId: 'auto-epreuve', overrides: { niveau: '5ème' }, nbItems: 15, threshold: 7 };
    const p = makePath('Séance', [abime]);
    const un = hydratePath(p).steps[0];
    assert.equal(un.nbItems, themesDesParams({ niveau: '5ème' }).length);
    assert.equal(seuilRequis(un), 0, 'aucune note exigée pour passer à la suite');
    // DEUX APPAREILS, LE MÊME SUJET : la graine déduite ne dépend que du
    // parcours et de l'étape.
    const deux = hydratePath(JSON.parse(JSON.stringify(p))).steps[0];
    assert.ok(un.params.graine);
    assert.equal(un.params.graine, deux.params.graine);
});

test('une étape ordinaire garde son seuil', () => {
    const pas = makeStep('calc-sub', {});
    assert.ok(pas.threshold > 0);
    assert.ok(seuilRequis(hydratePath(makePath('x', [pas])).steps[0]) > 0);
});

test('les thèmes suivent le niveau : jamais Pythagore en sixième', () => {
    const six = themesDesParams({ niveau: '6ème' });
    assert.ok(!six.includes('pythagore') && six.length === 10, six.join(', '));
    // Un réglage resté d'un autre niveau est filtré, pas obéi.
    assert.ok(!themesDesParams({ niveau: '6ème', themes: ['pythagore', 'thales'] }).includes('pythagore'));
    for (let i = 0; i < 10; i++) {
        const it = G.generate({ niveau: '6ème', graine: 'g' }, { index: i });
        assert.ok(themesDuNiveau('6ème').some(t => t.id === it.meta.automatisme.theme));
    }
});

test('le panneau de l\'étape montre UNE liste de thèmes : celle du niveau choisi', () => {
    for (const n of NIVEAUX) {
        const visibles = G.params.filter(p => p.visibleSi && p.visibleSi({ niveau: n }));
        assert.deepEqual(visibles.map(p => p.id), [champDesThemes(n)]);
        const liste = G.params.find(p => p.id === champDesThemes(n));
        assert.deepEqual(liste.options.map(o => o.value), themesDuNiveau(n).map(t => t.id));
    }
});

test('l\'épreuve est marquée au catalogue, et sa durée est celle de la copie', () => {
    const exo = getExerciseById('auto-epreuve');
    assert.equal(exo.epreuve, true);
    const d = estimerEtape({ nature: natureDe(exo), questions: 10 });
    assert.ok(d.min >= 8 * 60 && d.max >= 18 * 60, `${d.min} à ${d.max} s`);
});

// LES TRIANGLES PARTICULIERS, DANS LES DEUX SENS (remarque 238).
// Rémy : « on n'a pas d'exercice de codage de triangle particulier ou
// réciproquement si ? », puis « les 2 ». Mesuré au navigateur par
// tools/sondeTriangles.mjs ; ici, les règles qui gardent les deux exercices justes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeRng } from '../js/core/ids.js';
import {
    construireFigure, verifierCodage, marquesAttendues, anglesDroitsDe, canoniser,
    COTES_TRIANGLE, POINTS_TRIANGLE, codageAttendu, ORDRE_SEGMENTS, POINTS_ANGLE
} from '../js/core/codage.js';
import { codageSvg } from '../js/core/codageSvg.js';
import { codageTriangleGenerator, natureTriangleGenerator } from '../js/core/generators/codageTriangle.js';
import { sansCommentaires, sansCommentairesCss } from './helpers.mjs';

const figDe = (it) => construireFigure(it.meta.type, it.meta.dims, it.meta.rotation);

test('« CODE LE TRIANGLE » : LE CODAGE ATTENDU EST JUSTE, ET LA BASE D\'UN ISOCÈLE RESTE NUE', () => {
    const sommets = new Set();
    for (let k = 0; k < 300; k++) {
        const it = codageTriangleGenerator.generate({}, { rng: makeRng('t' + k), index: k });
        const fig = figDe(it);
        const pose = { marques: marquesAttendues(fig, COTES_TRIANGLE), angles: {} };
        anglesDroitsDe(fig, POINTS_TRIANGLE).forEach(n => { pose.angles[n] = true; });
        assert.ok(verifierCodage(fig, pose, COTES_TRIANGLE, POINTS_TRIANGLE).correct, it.prompt.text);
        assert.equal(canoniser(pose, COTES_TRIANGLE, POINTS_TRIANGLE), it.answer);
        const s = it.meta.sommet;
        if (it.meta.type === 'tri-isocele' || it.meta.type === 'tri-rectangle-isocele') {
            sommets.add(s);
            const base = COTES_TRIANGLE.find(id => !id.includes(s));
            assert.equal(pose.marques[base], undefined, `la base ${base} est codée : ${it.prompt.text}`);
            assert.ok(it.prompt.text.includes(`isocèle en ${s}`), 'la consigne nomme le sommet principal');
        }
        if (it.meta.type === 'tri-isocele') {
            assert.equal(anglesDroitsDe(fig, POINTS_TRIANGLE).length, 0, 'un « isocèle » rectangle');
            assert.equal(Object.keys(pose.marques).length, 2, 'un « isocèle » équilatéral');
        }
    }
    // Le sommet principal n'est pas toujours A : on apprend une propriété, pas une place.
    assert.deepEqual([...sommets].sort(), ['A', 'B', 'C']);
});

test('CODER LA BASE EST UNE FAUTE, ET LA CORRECTION DIT POURQUOI', () => {
    const it = codageTriangleGenerator.generate({ familles: ['tri-isocele'] }, { rng: makeRng('base'), index: 0 });
    const fig = figDe(it);
    const marques = marquesAttendues(fig, COTES_TRIANGLE);
    const base = COTES_TRIANGLE.find(id => !marques[id]);
    const bilan = verifierCodage(fig, { marques: { ...marques, [base]: 2 }, angles: {} }, COTES_TRIANGLE, POINTS_TRIANGLE);
    assert.equal(bilan.correct, false);
    assert.equal(bilan.problemes[0].genre, 'marque-seule');
    assert.match(bilan.problemes[0].message, /qu'aucun autre côté : on ne le code pas/);
});

test('LES QUADRILATÈRES NE CHANGENT PAS : tout y va par paires, aucun segment seul', () => {
    const carre = construireFigure('carre', { cote: 10 }, 0);
    assert.equal(codageAttendu(carre, ORDRE_SEGMENTS, POINTS_ANGLE), '11112222/ABCDO');
    const para = construireFigure('parallelogramme', { base: 12, hauteur: 6, decalage: 4 }, 0);
    // AB = CD, BC = DA, puis AO = OC et BO = OD (ordre AB BC CD DA AO OC BO OD).
    assert.equal(codageAttendu(para, ORDRE_SEGMENTS, POINTS_ANGLE), '12123344/');
});

test('« QUEL EST CE TRIANGLE ? » : UNE SEULE BONNE RÉPONSE, ET LE PIÈGE N\'A RIEN DE CODÉ', () => {
    const vus = new Set();
    for (let k = 0; k < 250; k++) {
        const it = natureTriangleGenerator.generate({}, { rng: makeRng('n' + k), index: k });
        vus.add(it.meta.type);
        const bonnes = it.choices.filter(c => c.correct);
        assert.equal(bonnes.length, 1);
        assert.equal(bonnes[0].value, it.answer);
        assert.equal(new Set(it.choices.map(c => c.value)).size, it.choices.length, 'deux propositions identiques');
        it.choices.filter(c => !c.correct).forEach(c => assert.ok(c.why, `le leurre « ${c.value} » ne dit pas pourquoi`));
        if (it.meta.type === 'tri-quelconque') {
            const fig = figDe(it);
            assert.equal(Object.keys(marquesAttendues(fig, COTES_TRIANGLE)).length, 0);
            assert.equal(anglesDroitsDe(fig, POINTS_TRIANGLE).length, 0, 'un « quelconque » rectangle');
        }
    }
    assert.equal(vus.size, 5);
});

test('LA FIGURE D\'ÉNONCÉ A SON VIEWBOX, ET SA BORNE DANS LES DEUX DISPOSITIONS', () => {
    // MESURÉ : un guillemet en trop (viewBox=""0 0 …) laissait le navigateur
    // sans viewBox, et la figure tombait à 150 px de haut.
    const fig = construireFigure('tri-equilateral', { A: { x: 0, y: 0 }, B: { x: 6, y: 0 }, C: { x: 3, y: 5.2 } }, 0);
    assert.match(codageSvg(fig, { segments: COTES_TRIANGLE, points: POINTS_TRIANGLE, classe: 'fig-svg' }),
        /<svg class="cg-svg fig-svg" viewBox="0 0 \d+ \d+"/);
    // MESURÉ : sans la borne propre à la disposition en deux colonnes, un
    // triangle haut montait à 832 px et la question passait sous l'en-tête.
    // (`sansCommentaires` lit du JavaScript ; une feuille se lit par sa sœur.)
    const css = sansCommentairesCss(readFileSync(new URL('../css/modules.css', import.meta.url), 'utf8'));
    assert.match(css, /#game-layer \.canvas-area > \.figure-wrap > svg\.cg-svg\.fig-svg \{ max-height: 56cqh; \}/);
    assert.match(sansCommentaires(readFileSync(new URL('../js/core/generators/codageTriangle.js', import.meta.url), 'utf8')),
        /classe: 'fig-svg'/);
});

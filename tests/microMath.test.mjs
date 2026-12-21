// MICRO MATH — le jeu de Rémy (21 décembre), ses calculs pris au catalogue.
//
// « J'aimerai que tu intègres ce jeu », « A côté de multi kart », « Je suis ta
// proposition » (les calculs du catalogue), « Appelle le Micro Math ».
// Voir js/games/microMath.js et js/games/microMath/questions.js.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import {
    FAMILLES_MCM, ORDRE_FAMILLES_MCM, famillesCochees, fournisseurDeQuestions, texteDuChoix,
    expressionDe, corrigeDe, justesseMcm, courseReussieMcm, LONGUEUR_QUESTION_MAX, LONGUEUR_REPONSE_MAX
} from '../js/games/microMath/questions.js';
import { calculExercises as CALCUL } from '../js/data/calcul.js';
import { SKILLS } from '../js/data/skills.js';

const lire = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('chaque famille pose des portiques à trois réponses distinctes, la bonne à sa place', () => {
    for (const f of ORDRE_FAMILLES_MCM) {
        for (const graine of ['a', 'b', 'c']) {
            const suivante = fournisseurDeQuestions({ familles: [f], graine });
            for (let k = 0; k < 25; k++) {
                const q = suivante();
                assert.equal(q.famille, f);
                assert.equal(q.choices.length, 3, `${f} : ${q.expression}`);
                assert.equal(new Set(q.choices).size, 3, `${f} : réponses en double ${q.choices}`);
                assert.equal(q.choices[q.correctIndex], q.displayAnswer, `${f} : ${q.expression}`);
                assert.ok(q.concept, `${f} : pas de compétence pour ${q.expression}`);
            }
        }
    }
});

test('ce qui s\'écrit se lit en roulant, et à la française', () => {
    for (const f of ORDRE_FAMILLES_MCM) {
        const suivante = fournisseurDeQuestions({ familles: [f], graine: `lecture-${f}` });
        let tenus = 0;
        for (let k = 0; k < 40; k++) {
            const q = suivante();
            if (q.expression.length <= LONGUEUR_QUESTION_MAX && q.choices.every((c) => c.length <= LONGUEUR_REPONSE_MAX)) tenus++;
            for (const t of [q.expression, q.corrige, ...q.choices]) {
                // LE VRAI SIGNE MOINS, et la virgule décimale.
                assert.ok(!/(^|[\s(=+×÷])-\d/.test(t), `trait d'union pris pour un moins : « ${t} »`);
                assert.ok(!/\d\.\d/.test(t), `point décimal : « ${t} »`);
                assert.ok(!t.includes('<'), `du HTML resté dans « ${t} »`);
            }
        }
        assert.ok(tenus >= 36, `${f} : ${tenus} portiques lisibles sur 40`);
    }
});

test('deux portiques proches ne posent pas le même calcul', () => {
    const suivante = fournisseurDeQuestions({ familles: ['tables'], graine: 'repete' });
    const vus = [];
    for (let k = 0; k < 60; k++) {
        const q = suivante();
        assert.ok(!vus.slice(-6).includes(q.expression), `« ${q.expression} » revient au portique ${k}`);
        vus.push(q.expression);
    }
});

test('les familles tournent : chacune une fois avant de recommencer', () => {
    const familles = ['tables', 'fractions', 'relatifs'];
    const suivante = fournisseurDeQuestions({ familles, graine: 'tour' });
    for (let tour = 0; tour < 5; tour++) {
        const vues = new Set([suivante().famille, suivante().famille, suivante().famille]);
        assert.equal(vues.size, 3, `tour ${tour} : ${[...vues]}`);
    }
    assert.deepEqual(famillesCochees(['inconnue']), ['tables']);
    assert.deepEqual(famillesCochees('fractions'), ['fractions']);
});

test('une fraction arrive en HTML et repart en « a/b », que l\'écran remonte en colonnes', () => {
    const html = '<span class="fraction"><span class="fraction-num">11</span><span class="fraction-den">9</span></span>';
    assert.equal(texteDuChoix({ label: html }), '11/9');
    assert.equal(texteDuChoix({ label: -9.4 }), '−9,4');
    assert.equal(expressionDe('Combien vaut 3⁴ ?'), '3⁴ = ?');
    assert.equal(corrigeDe('9 + ? = 10', '1'), '9 + 1 = 10');
    assert.equal(corrigeDe('7 × 8 = ?', '56'), '7 × 8 = 56');
    assert.equal(corrigeDe('9 998 ≈ ?', '10 000'), '9 998 ≈ 10 000');
});

test('la course se juge sur la justesse, pas sur la place', () => {
    assert.equal(justesseMcm({ justes: 9, repondues: 12 }), 75);
    assert.ok(courseReussieMcm({ justes: 9, repondues: 12 }, 70));
    assert.ok(!courseReussieMcm({ justes: 8, repondues: 12 }, 70));
    assert.ok(!courseReussieMcm({ justes: 0, repondues: 0 }, 0), 'une course sans réponse ne réussit pas');
});

test('les compétences des familles existent, et l\'exercice est à côté de MultiKart', () => {
    const ids = new Set(Object.keys(SKILLS));
    const exo = CALCUL.find((e) => e.id === 'calc-micro-math');
    assert.ok(exo, 'Micro Math absent du catalogue');
    assert.equal(exo.title, 'Micro Math');
    const i = CALCUL.findIndex((e) => e.id === 'calc-multikart');
    assert.equal(CALCUL[i + 1].id, 'calc-micro-math', 'Micro Math doit suivre MultiKart');
    const options = exo.paramSchema.find((p) => p.id === 'calculs').options.map((o) => o.value);
    assert.deepEqual(options, ORDRE_FAMILLES_MCM, 'le réglage et les familles divergent');
    for (const f of ORDRE_FAMILLES_MCM) {
        const q = fournisseurDeQuestions({ familles: [f], graine: 'c' })();
        assert.ok(ids.has(q.concept), `${f} : compétence ${q.concept} inconnue`);
        assert.ok(FAMILLES_MCM[f].gen.id, f);
    }
});

test('le moteur porté ne garde rien du monde d\'où il vient', () => {
    const SRC = sansCommentaires(lire('js/games/microMath/engine.js'));
    assert.ok(!/mathGen|storage|saveRecords|tryPurchaseVehicle|bankPoints/.test(SRC), 'reste du générateur, de l\'enregistrement ou de l\'achat maison');
    assert.ok(!/document\.body\.dataset/.test(SRC), 'le moteur touche encore à document.body');
    // LE CLAVIER N'AGIT QUE JEU À L'ÉCRAN : un exercice caché garde ses écouteurs.
    const touche = SRC.slice(SRC.indexOf('handleKeyDown = '), SRC.indexOf('handleKeyUp = '));
    assert.ok(/estALEcran\(\)/.test(touche), 'le clavier agit même jeu caché');
    // L'ÉCRAN DE DÉPART EST CELUI DE L'INTERFACE : Entrée ne part plus dessous.
    assert.ok(!/phase === 'title'[^}]*startRace/.test(touche), 'Entrée relance la course sous l\'écran de départ');
    for (const f of ['engine.js', 'renderer.js', 'interface.js']) {
        assert.ok(!/Micro Machines/.test(lire(`js/games/microMath/${f}`)), `${f} cite encore la marque`);
    }
});

test('le calcul et les réponses s\'écrivent en colonnes, sur la page comme sur la piste', () => {
    const IHM = sansCommentaires(lire('js/games/microMath/interface.js'));
    assert.match(IHM, /m\('question'\)\.innerHTML = afficherEnColonnes\(q\.expression\)/);
    assert.match(IHM, /afficherEnColonnes\(ch\)/);
    const R = sansCommentaires(lire('js/games/microMath/renderer.js'));
    assert.ok(!/fillText\(question\.choices/.test(R), 'une réponse de voie écrite à plat');
    assert.match(R, /dessinerTexteMaths\(ctx, question\.choices\[i\]/);
    assert.match(R, /dessinerTexteMaths\(ctx, c\.text/);
    // « hidden » doit gagner contre les règles qui posent display.
    assert.match(lire('js/games/microMath/interface.js'), /\[hidden\] \{ display: none !important; \}/);
});

test('l\'activité est enregistrée, comptée en courses, et sans note', () => {
    const SRC = sansCommentaires(lire('js/core/activities/index.js'));
    assert.match(SRC, /\['micro-math', 'Micro Math', 'microMath', 'engineMicroMath', 'course', 1\]/);
    const sansNote = SRC.slice(SRC.indexOf('const SANS_NOTE'), SRC.indexOf('SANS_NOTE.forEach'));
    assert.ok(sansNote.includes("'micro-math'"), 'Micro Math serait noté 20 ou 0');
    assert.match(lire('js/data/codesExercices.js'), /'calc-micro-math':\s+'MX'/);
});

test('une voiture qui roule boucle ses tours : la course peut finir', async () => {
    // LE JEU REÇU NE COMPTAIT AUCUN TOUR (voir physics.js) : on fait rouler
    // le pilote des rivaux une minute, sur chaque circuit, sans navigateur.
    const { getTrackData, TRACK_ORDER } = await import('../js/games/microMath/tracks.js');
    const { createInitialCars, stepCarPhysics, computeAiInput } = await import('../js/games/microMath/physics.js');
    for (const id of TRACK_ORDER) {
        const piste = getTrackData(id);
        const voiture = createInitialCars(piste, 3, 'classique')[1];
        for (let f = 0; f < 60 * 60; f++) stepCarPhysics(voiture, computeAiInput(voiture, 0, piste, 1 / 60, false), piste, 1 / 60);
        assert.ok(voiture.lap >= 4, `${id} : tour ${voiture.lap} après une minute`);
    }
});

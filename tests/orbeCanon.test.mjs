// ORBE-CANON — les billes à calculs, et ce que le portage garantit.
//
// Rémy, 15 décembre : « tu peux me l'inclure en tant que jeu », puis « le A
// et le C, ce serait un réglage » — des billes à calculs, ou ses couleurs
// seules. Voir js/games/orbeCanonRegles.js et js/games/orbeCanonMoteur.js.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import { ecrituresDe, valeurDe, tirerValeurs, etiquette, OPERATIONS_OC } from '../js/games/orbeCanonRegles.js';
import { makeRng } from '../js/core/ids.js';

const lire = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('chaque écriture vaut bien la valeur de sa famille', () => {
    for (const op of Object.keys(OPERATIONS_OC)) {
        for (let v = 6; v <= 40; v++) {
            for (const e of ecrituresDe(v, op)) assert.equal(valeurDe(e), v, `${op} : ${e} ≠ ${v}`);
        }
    }
});

test('les tables restent dans les tables : facteurs de 2 à 10, jamais « 1× »', () => {
    for (let v = 6; v <= 40; v++) {
        for (const e of ecrituresDe(v, 'tables').filter(x => x.includes('×'))) {
            const [a, b] = e.split('×').map(Number);
            assert.ok(a >= 2 && a <= 10 && b >= 2 && b <= 10, e);
        }
    }
});

test('une partie tire cinq valeurs DIFFÉRENTES, chacune avec au moins deux calculs', () => {
    for (const op of Object.keys(OPERATIONS_OC)) {
        for (let k = 0; k < 40; k++) {
            const rng = makeRng(`oc-${op}-${k}`);
            const vals = tirerValeurs(() => rng.next(), op, 5);
            assert.equal(vals.length, 5, `${op} : ${vals}`);
            assert.equal(new Set(vals).size, 5, `${op} : ${vals}`);
            for (const v of vals) assert.ok(ecrituresDe(v, op).length >= 3, `${op} : ${v}`);
        }
    }
});

test('une étiquette tirée vaut toujours la valeur demandée', () => {
    const rng = makeRng('etiq');
    for (let k = 0; k < 300; k++) {
        const v = [12, 18, 24, 36, 40][k % 5];
        assert.equal(valeurDe(etiquette(() => rng.next(), v, 'tables')), v);
    }
});

const MOTEUR = sansCommentaires(lire('js/games/orbeCanonMoteur.js'));

test('en mode calcul, la couleur et le halo ne donnent pas la réponse', () => {
    assert.match(MOTEUR, /const isDuo = !enCalcul\(\) &&/, 'le halo des billes voisines égales s\'allume en mode calcul');
    assert.match(MOTEUR, /enCalcul\(\) \? teinteCalcul\(world\) : palette/, 'les billes à calculs gardent la couleur de leur valeur');
});

test('le jeu ne touche ni la fenêtre ni un CDN, et il s\'arrête en quittant', () => {
    assert.doesNotMatch(MOTEUR, /window\.inner(Width|Height)|window\.onload|document\./);
    assert.doesNotMatch(MOTEUR, /cdn\.tailwindcss|fonts\.googleapis/);
    assert.match(MOTEUR, /cancelAnimationFrame\(idBoucle\)/);
    assert.match(MOTEUR, /if \(!clavierPourNous\(e\)\) return;/);
});

test('l\'exercice est au catalogue, déclaré sans note, et compté en éclats', () => {
    const index = sansCommentaires(lire('js/core/activities/index.js'));
    assert.match(index, /\['orbe-canon', 'Orbe-Canon', 'orbeCanon', 'engineOrbeCanon', 'éclat', 12\]/);
    const sansNote = index.slice(index.indexOf('const SANS_NOTE'), index.indexOf('SANS_NOTE.forEach'));
    assert.match(sansNote, /'orbe-canon'/);
    assert.match(lire('js/data/calcul.js'), /id: 'calc-orbe-canon'/);
});

test('en mode calcul, moins de billes et plus grosses (Rémy : « il faut que les calculs rentrent »)', () => {
    assert.match(MOTEUR, /START_BALL_COUNT = calcul \? 16 : 22;/);
    assert.match(MOTEUR, /Math\.max\(18, Math\.min\(28, Math\.round\(minDim \* 0\.042\)\)\)/);
});

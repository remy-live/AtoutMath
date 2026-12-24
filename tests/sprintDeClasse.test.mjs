// LE SPRINT NUMÉRIQUE COURU PAR LA CLASSE — ce que l'ardoise envoie et range.
//
// RÉMY, 16 décembre : « qu'on puisse courir en groupe et qu'on voie les
// joueurs ». La course se mesure en vrai par `tools/sprintEnClasse.mjs` ; ici,
// les petites règles dont elle dépend, et qu'une retouche casserait sans bruit.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import { couloirsDe, etatPourLeServeur, distanceDuSprint } from '../js/ui/sprintDeClasseUI.js';

test('les couloirs sont les mêmes sur toutes les ardoises, quel que soit l\'ordre reçu', () => {
    const a = couloirsDe(['zoe', 'tom', 'lea']);
    const b = couloirsDe(['lea', 'zoe', 'tom', 'zoe']);
    assert.deepEqual([...a], [...b]);
    assert.equal(new Set(a.values()).size, 3);
    // AU-DELÀ DE HUIT, ON REVIENT AU PREMIER COULOIR.
    const neuf = couloirsDe(Array.from({ length: 9 }, (_, i) => `e${i}`));
    assert.equal(Math.max(...neuf.values()), 7);
});

test('mes mètres partent en centaines, et 400 m tiennent dans la colonne du serveur', () => {
    const e = etatPourLeServeur({ metres: 400, resolus: 12, arrive: true, tempsArrivee: 41.237 });
    assert.equal(e.x, 4);
    assert.equal(e.points, 12);
    assert.equal(e.temps, 41237, 'le temps d\'arrivée part en millièmes de seconde');
    assert.equal(etatPourLeServeur({ metres: 57.3 }).x, 0.573);
    assert.equal(etatPourLeServeur({ metres: 80, arrive: false, tempsArrivee: 9 }).temps, 0,
        'pas d\'arrivée, pas de temps');
    assert.ok(etatPourLeServeur({ metres: 5000 }).x <= 10);
});

test('la distance de la course ne prend que 100, 200 ou 400', () => {
    assert.equal(distanceDuSprint({ distance: 100 }), 100);
    assert.equal(distanceDuSprint({ distance: '400' }), 400);
    assert.equal(distanceDuSprint({ distance: 150 }), 200);
    assert.equal(distanceDuSprint({}), 200);
});

test('le serveur range le sprint comme une course, et ses positions passent par le relais', () => {
    const jeu = sansCommentaires(readFileSync(new URL('../api/lib/jeu.php', import.meta.url), 'utf8'));
    const relais = sansCommentaires(readFileSync(new URL('../api/lib/relais.php', import.meta.url), 'utf8'));
    assert.match(jeu, /JEUX_DE_CLASSE = \[[^\]]*'sprint'/);
    assert.match(jeu, /JEUX_DE_COURSE = \['kart', 'sprint'(, 'micro')?(, 'mot')?\]/);
    assert.match(relais, /JEUX_PAR_LE_RELAIS = \['plateau', 'sprint'(, 'micro')?\]/);
});

test('l\'ardoise sait jouer le sprint en réseau, et le professeur le trouve dans la galerie', () => {
    const ardoise = sansCommentaires(readFileSync(new URL('../js/ui/jeuDeClasseUI.js', import.meta.url), 'utf8'));
    assert.match(ardoise, /const EN_RESEAU = \[[^\]]*'sprint'/);
    assert.match(ardoise, /if \(j\.type === 'sprint'\) return lancerLeSprint\(j\);/);
    const prof = readFileSync(new URL('../js/ui/espaceClasses.js', import.meta.url), 'utf8');
    assert.match(prof, /outil: 'sprint', nom: 'Sprint numérique'/);
    assert.ok(readFileSync(new URL('../img/jeux/calc-sprint-numerique.jpg', import.meta.url)).length > 10000,
        'la carte a sa photo');
});

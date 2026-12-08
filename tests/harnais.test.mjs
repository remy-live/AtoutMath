// LES TROIS HARNAIS D'UNE COMMANDE — ce que `tools/harnais.mjs` lit (remarque 111).
//
// Il lance `npm test`, `php tools/testApi.php` et `node tools/boutEnBout.mjs`
// et en lit le verdict : s'il lisait mal, il dirait « tout passe » sur un
// échec, ce qui est pire que pas d'outil. On éprouve donc sa lecture sur les
// formes RÉELLES des trois sorties, réussite et échec, et la comparaison
// d'empreintes qui dit qu'un verdict est périmé.
//
// MESURÉ, le 8 décembre : `--seul api` → « API 750 », empreinte notée ;
// `--dire` → « VALABLE » ; une ligne ajoutée à un fichier suivi → « PÉRIMÉ —
// l'arbre a changé depuis : tools/frictions.mjs » ; la ligne retirée →
// « VALABLE » de nouveau ; un fichier dans tools/tmp/ ne change rien.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lireLaSortie, fichiersQuiOntBouge } from '../tools/harnais.mjs';

test('NPM : le compte final, et les épreuves tombées nommées', () => {
    const vert = 'ok 1 - a\n# tests 6712\n# suites 0\n# pass 6712\n# fail 0\n';
    assert.deepEqual(lireLaSortie('npm', vert), { ok: true, dit: 'npm 6712/6712', echecs: [] });
    const rouge = 'ok 1 - a\nnot ok 2 - CHAQUE CROCHET EST ÉCOUTÉ\n# tests 2\n# pass 1\n# fail 1\n';
    const r = lireLaSortie('npm', rouge);
    assert.equal(r.ok, false);
    assert.equal(r.dit, 'npm 1/2');
    assert.deepEqual(r.echecs, ['CHAQUE CROCHET EST ÉCOUTÉ']);
    // UNE SORTIE COUPÉE (npm tué avant la fin) n'est pas un succès.
    assert.equal(lireLaSortie('npm', 'ok 1 - a\nok 2 - b\n').ok, false);
});

test('API : « Tout passe — N vérifications », ou les échecs nommés', () => {
    const vert = '  \x1b[32m✓\x1b[0m truc\n\x1b[32mTout passe\x1b[0m — 750 vérifications.\n';
    assert.deepEqual(lireLaSortie('api', vert), { ok: true, dit: 'API 750', echecs: [] });
    const rouge = '\x1b[31m1 échec(s)\x1b[0m sur 742 vérifications :\n  · ni par une autre classe du même professeur — {"error":"x"}\n';
    const r = lireLaSortie('api', rouge);
    assert.equal(r.ok, false);
    assert.equal(r.dit, 'API 1 échec(s) sur 742');
    assert.match(r.echecs[0], /^ni par une autre classe/);
});

test('BOUT EN BOUT : propre ET synchronisé, les deux', () => {
    const vert = 'fenêtres natives et erreurs de page : 0\n\nTOUT SE SYNCHRONISE.\n';
    assert.equal(lireLaSortie('bout', vert).ok, true);
    assert.equal(lireLaSortie('bout', 'fenêtres natives et erreurs de page : 0\n').ok, false, 'sans synchronisation');
    assert.equal(lireLaSortie('bout', 'fenêtres natives et erreurs de page : 2\n\nTOUT SE SYNCHRONISE.\n').ok, false);
});

test('UN VERDICT PÉRIMÉ SE DIT : le fichier qui a bougé, ou le commit qui a changé', () => {
    const a = { tete: 'aaaaaaa1', fichiers: { 'js/a.js': '111', 'js/b.js': '222' } };
    assert.deepEqual(fichiersQuiOntBouge(a, a), []);
    assert.deepEqual(fichiersQuiOntBouge(a, { ...a, fichiers: { 'js/a.js': '111', 'js/b.js': '333' } }), ['js/b.js']);
    assert.deepEqual(fichiersQuiOntBouge(a, { ...a, fichiers: { 'js/a.js': '111' } }), ['js/b.js'], 'un fichier rendu à HEAD');
    assert.match(fichiersQuiOntBouge(a, { ...a, tete: 'bbbbbbb2' })[0], /commit aaaaaaa → bbbbbbb/);
});

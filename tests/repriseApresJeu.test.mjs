// REMARQUE 230 — « quand on fait un jeu de classe, il faut que l'élève
// reprenne à l'endroit dans l'exercice ». La question attend sous le jeu
// (mesuré) ; son chrono aussi, et la partie finie se quitte sans question.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './helpers.mjs';
import { sansCommentaires } from './helpers.mjs';

const lire = (f) => sansCommentaires(readFileSync(new URL('../' + f, import.meta.url), 'utf8'));

test('LE CHRONO DE L\'EXERCICE NE DÉCOMPTE PAS sous un jeu de classe ni pendant son annonce', () => {
    const r = lire('js/core/runner.js');
    const i = r.indexOf('runTimerCycle(seconds) {');
    const corps = r.slice(i, r.indexOf('paintTimer(total) {', i));
    const garde = corps.indexOf("document.querySelector('[data-jdc-sortie], .jdc-voile, [data-accueil-seance]')");
    assert.ok(garde > 0, 'la garde du chrono');
    assert.ok(garde < corps.indexOf('this.timeLeft--'), 'la garde passe AVANT le décompte');
});

test('LA PARTIE FINIE SE QUITTE SANS QUESTION : « ✓ Reprendre mon travail »', () => {
    const s = lire('js/ui/sortieDuJeu.js');
    assert.match(s, /finir\(nouveau = 'Reprendre mon travail'\)/);
    assert.match(s, /sansQuestion = true/);
    assert.match(lire('js/ui/jeuDeClasseUI.js'), /if \(sortiePlateau\) sortiePlateau\.finir\(\)/);
    for (const f of ['js/ui/kartDeClasseUI.js', 'js/ui/escadronDeClasseUI.js', 'js/ui/sprintDeClasseUI.js']) {
        assert.match(lire(f), /sortie\.finir\(\)/, f);
    }
});

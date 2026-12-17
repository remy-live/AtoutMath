// LES SORTIES DE PAGE (remarque 225). Rémy : « L'élève est prévenu dès le
// départ : s'il change d'onglet ou quitte la page, son enseignant le verra.
// C'est possible ça ? », puis « tu le mets en option ».
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './helpers.mjs';
import { sortir, revenir, etatDesSorties, direLesSorties, SEUIL_MS } from '../js/core/sortiesDePage.js';
import { defaultPolicy, evaluationPolicy, apprentissagePolicy, describePolicy } from '../js/core/policy.js';
import { computeRuns } from '../js/core/projections.js';
import { sansCommentaires } from './helpers.mjs';

const lire = (f) => sansCommentaires(readFileSync(new URL('../' + f, import.meta.url), 'utf8'));

test('UNE SORTIE SE COMPTE AU RETOUR, avec sa durée ; deux secondes au moins', () => {
    let e = sortir(etatDesSorties(), 1000);
    e = sortir(e, 1500);                          // déjà sorti : la même sortie
    const r = revenir(e, 4200);
    assert.equal(r.ms, 3200);
    assert.equal(r.etat.depuis, null);
    const court = revenir(sortir(etatDesSorties(), 0), SEUIL_MS - 1);
    assert.equal(court.ms, 0, 'une notification d’une seconde n’est pas une sortie');
    assert.equal(revenir(etatDesSorties(), 9999).ms, 0, 'revenir sans être parti ne compte rien');
});

test('CE QUE LE PROFESSEUR LIT', () => {
    assert.equal(direLesSorties(0, 0), null);
    assert.equal(direLesSorties(1, 3), '1 sortie · 3 s hors de la page');
    assert.equal(direLesSorties(3, 100), '3 sorties · 1 min 40 hors de la page');
    assert.equal(direLesSorties(2, 120), '2 sorties · 2 min hors de la page');
});

test('UNE OPTION, ÉTEINTE DANS LES TROIS MODES ; annoncée dès qu’elle est allumée', () => {
    for (const p of [defaultPolicy(), evaluationPolicy(), apprentissagePolicy()]) assert.equal(p.surveillerOnglet, false);
    assert.doesNotMatch(describePolicy(defaultPolicy()), /signalé/);
    assert.match(describePolicy({ ...defaultPolicy(), surveillerOnglet: true }), /Quitter la page ou changer d'onglet est signalé au professeur\.$/);
    assert.match(describePolicy({ ...evaluationPolicy(), surveillerOnglet: true }), /^Évaluation .* signalé au professeur\.$/);
});

test('LE JOURNAL LES PORTE JUSQU’AU RUN (JS) — et le serveur fait de même (PHP)', () => {
    const ev = [
        { type: 'run_started', ts: 1, payload: { runId: 'r1', pathId: 'p' } },
        { type: 'sortie_page', ts: 5, payload: { runId: 'r1', pathId: 'p', ms: 3200 } },
        { type: 'sortie_page', ts: 9, payload: { runId: 'r1', pathId: 'p', ms: 61000 } }
    ];
    const [run] = computeRuns(ev);
    assert.deepEqual(run.sorties, [3200, 61000]);
    const php = readFileSync(new URL('../api/lib/projections.php', import.meta.url), 'utf8');
    assert.match(php, /case 'sortie_page':[\s\S]{0,300}\$runs\[\$runId\]\['sorties'\]\[\] = max\(0, \(int\) \(\$p\['ms'\] \?\? 0\)\);/);
    assert.match(php, /'sorties'\s*=> count\(\$run\['sorties'\] \?\? \[\]\),/);
    assert.match(php, /'horsPage'\s*=> \(int\) round\(array_sum\(\$run\['sorties'\] \?\? \[\]\) \/ 1000\),/);
    const av = lire('js/core/avancement.js');
    assert.match(av, /sorties: \(run\.sorties \|\| \[\]\)\.length,/);
    assert.match(av, /horsPage: Math\.round\(/);
});

test('LE MENEUR N’ARME QUE POUR UN ÉLÈVE, SUR UNE SÉANCE QUI LE DEMANDE, et désarme à la fin', () => {
    const src = lire('js/core/runner.js');
    assert.match(src, /if \(!this\.sansTrace && this\.isStudentPath && this\.policy\.surveillerOnglet\) \{\s*surveillerLesSorties\(/);
    assert.match(src, /noter: \(p\) => journal\.emit\(EventTypes\.SORTIE_PAGE, p\)/);
    assert.match(src, /this\.prevenirDesSorties\(\);/);
    const fin = src.slice(src.indexOf('    finish(aborted = false'));
    assert.match(fin.slice(0, 400), /arreterLesSorties\(\);/);
});

test('LE RÉGLAGE EST DANS « MODE & BARÈME », et le direct le dit à côté du prénom', () => {
    const cfg = lire('js/games/configUI.js');
    assert.match(cfg, /id="cfg-sorties" \$\{p\.surveillerOnglet \? 'checked' : ''\}/);
    assert.match(cfg, /surveillerOnglet: !!\(document\.getElementById\('cfg-sorties'\) \|\| \{\}\)\.checked,/);
    const ec = lire('js/ui/espaceClasses.js');
    assert.equal((ec.match(/\$\{marqueHasard\(e, maintenant\)\}\$\{marqueSorties\(e\)\}/g) || []).length, 2,
        'la marque est dans la liste ET dans la grille du direct');
    assert.match(lire('js/core/shortcodes.js'), /surveillerOnglet: 'so'/);
});

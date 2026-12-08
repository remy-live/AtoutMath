// LE CHRONO PAR QUESTION ET LE TEMPS MAJORÉ (remarques 106 et 107).
//
// Rémy : « On peut aussi proposer un chrono par question avec temps
// supplémentaire pour certains élèves si dys », puis « Oui tu peux y aller et
// donc on peut configurer dans les classes en rajoutant un temps majoré pour
// certains élèves ».
//
// Puis, remarque 108 : « Il faut que le réglage temps soit plus souple qu'on
// puisse le régler finement » — les crans tout faits deviennent la seconde
// (de 5 s à 10 min) et le pour-cent (de + 1 % à + 300 %).
//
// LE CALCUL DES SECONDES EST AU SERVEUR, et c'est là qu'il est éprouvé
// (tools/testApi.php : 15 s deviennent 20 à + 33 %, 23 à + 50 %, 30 à + 100 %,
// 17 à + 7 %, 0 « sans chrono » ; l'élève ne reçoit que des secondes). Ici : que les deux côtés parlent la même langue, et que la copie
// de l'élève fasse ce qu'on a mesuré dans le navigateur — une question à la
// fois, pas de retour, la question qui passe à zéro, le rechargement qui ne
// remet pas le chrono à zéro, la copie qui part après la dernière.
//
// MESURÉ dans Chromium, au téléphone : Léa 15 s, Tom (tiers-temps) 20 s ; la
// barre passe de 85 % à 50 % en cinq secondes ; la question 2 laissée vide
// passe seule au bout de 15 s et compte 0 ; rechargée à 68 %, la question 3
// reprend à 34 % ; la note, 2 / 3, et les trois questions revenues.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './helpers.mjs';
import { sansCommentaires } from './helpers.mjs';
import { CHRONO_MIN, CHRONO_MAX, chronoValide, reglagesDuQcm, reglagesNeufs } from '../js/core/qcm.js';

const lire = (f) => sansCommentaires(readFileSync(f, 'utf8'));
const PHP = readFileSync('api/lib/qcm.php', 'utf8');

test('LE TEMPS PAR QUESTION SE RÈGLE À LA SECONDE, dans les mêmes bornes au serveur et à l\'écran ; « sans chrono » par défaut', () => {
    const borne = (nom) => Number((PHP.match(new RegExp(`const ${nom} = (\\d+);`)) || [])[1]);
    assert.equal(borne('QCM_CHRONO_MIN'), CHRONO_MIN);
    assert.equal(borne('QCM_CHRONO_MAX'), CHRONO_MAX);
    assert.equal(reglagesNeufs().chrono, 0);
    assert.equal(reglagesDuQcm({ chrono: 17 }, []).chrono, 17, 'à la seconde près (remarque 108)');
    assert.equal(reglagesDuQcm({ chrono: 75 }, []).chrono, 75);
    assert.equal(reglagesDuQcm({}, []).chrono, 0);
    assert.deepEqual([chronoValide(3), chronoValide(900), chronoValide(-4), chronoValide('x'), chronoValide('42')], [5, 600, 0, 0, 42]);
});

test('LE TEMPS MAJORÉ SE RÈGLE AU POUR-CENT, jusqu\'à la borne que le serveur accepte — et « sans chrono » à part', () => {
    const max = Number((PHP.match(/const TEMPS_MAJORE_MAX = (\d+);/) || [])[1]);
    assert.equal(max, 300);
    const classes = lire('js/ui/espaceClasses.js');
    const champ = classes.slice(classes.indexOf('<span class="ec-temps-majore"'), classes.indexOf('</span>', classes.indexOf('<span class="ec-temps-majore"')));
    assert.match(champ, /type="number"[^>]*min="0" max="300" step="1"/, 'le champ ne va pas au pour-cent, ou pas jusqu\'à la borne du serveur');
    assert.match(champ, /data-temps-sans=/);
    assert.match(classes, /Math\.min\(300, Math\.round\(Number\(nombre\.value\)\) \|\| 0\)/);
});

test('LE TEMPS MAJORÉ SE RÈGLE DANS LE PANNEAU « GÉRER », PAS SUR LA LIGNE D\'UN ÉLÈVE (une liste se projette)', () => {
    const src = lire('js/ui/espaceClasses.js');
    const gestes = src.indexOf('class="ec-tr-gestes"');
    const usages = [...src.matchAll(/e\.tempsMajore/g)].map(m => m.index);
    assert.ok(gestes > 0 && usages.length >= 1, 'le temps majoré n\'est lu nulle part');
    assert.ok(usages.every(i => i > gestes && i < src.indexOf('</td></tr>', gestes)),
        'le temps majoré se lit ailleurs que dans le panneau déplié');
    assert.match(src, /tempsMajore\(vue\.classe && vue\.classe\.id, sid, code\)/);
});

test('LA COPIE CHRONOMÉTRÉE : une question à la fois, pas de retour, la question passe à zéro', () => {
    const src = lire('js/core/activities/qcmCopie.js');
    assert.match(src, /temps = Math\.max\(0, Number\(sujet\.chrono\) \|\| 0\)/, 'les secondes viennent du serveur');
    assert.match(src, /s\.hidden = Number\(s\.dataset\.q\) !== i/, 'une seule question montrée');
    assert.match(src, /\.qc-q\[hidden\][^{]*\{ display: none; \}/, 'sans cette règle, « display: flex » montre la question cachée');
    assert.match(src, /for \(let k = 0; k < i; k\+\+\) container\.querySelectorAll\(`\[data-q="\$\{k\}"\] input`\)\.forEach\(x => \{ x\.disabled = true; \}\)/,
        'les questions passées se ferment');
    assert.match(src, /if \(enChrono\(\)\) return;\s*const carte/, 'les pastilles ne ramènent pas en arrière');
    assert.match(src, /if \(reste <= 0\) passer\(\);/);
});

test('LA COPIE CHRONOMÉTRÉE : un rechargement ne remet pas le chrono à zéro, et la copie part après la dernière', () => {
    const src = lire('js/core/activities/qcmCopie.js');
    assert.match(src, /chrono: \{ i, debut \}/, 'la question en cours et son début sont gardés');
    assert.match(src, /debut = garde && Number\(garde\.debut\) > 0 \? Number\(garde\.debut\) : Date\.now\(\)/);
    assert.match(src, /if \(Date\.now\(\) - debut >= temps \* 1000\) \{ enCours\+\+; debut = Date\.now\(\); \}/);
    const fin = src.slice(src.indexOf('function finirLeChrono'), src.indexOf('function finirLeChrono') + 900);
    assert.match(fin, /rendre\(\);/, 'après la dernière, la copie part toute seule');
    assert.match(src, /container\.querySelectorAll\('\.qc-q\[hidden\]'\)\.forEach\(\(x\) => \{ x\.hidden = false; \}\)/,
        'la correction se lit en entier');
});

test('LA FENÊTRE DU QCM PROPOSE LE TEMPS PAR QUESTION, et le résumé le dit', () => {
    const src = lire('js/ui/fenetreQcm.js');
    assert.match(src, /type="number" class="qf-champ qf-secondes" data-qf-chrono/);
    assert.match(src, /etat\.reglages\.chrono = chronoValide\(t\.value\)/);
    assert.match(src, /par question<\/b>/);
});

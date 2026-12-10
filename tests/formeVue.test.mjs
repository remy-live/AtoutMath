// LA GRILLE DIT VRAI EN SÉANCE NOTÉE ; LA FORME VUE PART AVEC CHAQUE RÉPONSE
// (remarque 153).
//
// Rémy, devant quatre idées : « Quel est ton avis ? », puis « ok, ça
// n'alourdit pas l'ergonomie ? ». En évaluation, l'exercice ne s'adapte pas :
// la grille du mode « L'exercice s'adapte » montrait pourtant le déroulé
// adaptatif. Et pour relire un jour une séance sur cette grille, il faut que
// chaque réponse garde ce que l'élève avait sous les yeux — « 2 », « 3 »,
// « 4 » propositions, ou « k » au clavier —, ce que le serveur ne savait pas.
// Le parcours réel d'un professeur et d'un élève est mesuré dans
// tools/grilleAide.mjs (partie 8).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import '../js/core/activities/index.js';
import { getGenerator, getActivity } from '../js/core/registry.js';
import { getExerciseById, paramSchemaOf } from '../js/data/catalog.js';
import { ItemSession } from '../js/core/itemSession.js';
import { state } from '../js/core/state.js';
import { journal } from '../js/core/journal.js';
import { deroulePremierCoup } from '../js/core/aide.js';
import { zoneDeMarche } from '../js/core/progression.js';
import { apercuAideHtml, porteeDuJeu, marchesDuJeu } from '../js/games/configUI.js';

const forme = (a) => (a.clavier ? 'k' : String(a.propositions));
const PRIO = getExerciseById('calc-prio-resultat');
const MARCHES = paramSchemaOf(PRIO).find(p => p.type === 'marches');
const marcheDe = (p) => (r) => zoneDeMarche(MARCHES, p, r, 12);
const cles = (html) => [...html.matchAll(/class="cfg-g-col[^"]*"\s+data-q="\d+" data-cle="(\w?)"/g)]
    .map(m => m[1] || '·').join(' ');

test('EN SÉANCE NOTÉE, LE DÉROULÉ EST LE CALENDRIER, LE MÊME POUR TOUS', () => {
    const p = { marches: ['1', '2'] };
    assert.equal(deroulePremierCoup(p, 12, marcheDe(p)).map(forme).join(' '), '2 2 4 4 k k 2 2 4 4 k k');
    assert.equal(deroulePremierCoup(p, 12, marcheDe(p), { evaluation: true }).map(forme).join(' '),
        '2 2 4 4 4 k 2 2 4 4 4 k');
});

/** Le panneau d'une étape de Prio-Bot, douze questions, deux marches. */
function panneau(params, evaluation) {
    const lues = marchesDuJeu(PRIO, 12, { marches: ['1', '2'], repartitionMarches: '' });
    const portee = porteeDuJeu(PRIO, 12, lues, params.frise, params.repartition);
    return apercuAideHtml(params, portee.editable.n, PRIO.id, 0, true, { portee, evaluation });
}

test('EN ÉVALUATION, LA GRILLE DE L\'ADAPTATIF MONTRE LE CALENDRIER, SANS COULOIR', () => {
    const notee = panneau({ repartition: 'auto' }, true);
    assert.equal(cles(notee), '2 2 3 3 3 k 2 2 3 3 3 k');
    assert.doesNotMatch(notee, /cfg-g-couloir|au plus tôt/, 'en séance notée, rien ne s\'adapte');
    // La phrase sous les onglets est REMPLACÉE, pas doublée d'un bandeau.
    assert.match(notee, /En séance notée, il ne s’adapte pas/);
    assert.doesNotMatch(notee, /Il monte d’un cran/);
    // En entraînement, rien ne change.
    const entr = panneau({ repartition: 'auto' }, false);
    assert.equal(cles(entr), '2 2 3 3 k k 2 2 3 3 k k');
    assert.match(entr, /cfg-g-couloir/);
    assert.match(entr, /Il monte d’un cran/);
});

test('PYTHAGORE : « ICI LA 7 » DANS LA BULLE, « PAS DE QCM » SUR LES COLONNES HACHURÉES', () => {
    const py = getExerciseById('geo-pythagore');
    const lues = marchesDuJeu(py, 12, { marches: ['1', '2', '3'], repartitionMarches: '3,3,6' });
    const portee = porteeDuJeu(py, 12, lues, undefined, '1:2,4:4,1:k');
    const html = apercuAideHtml({ repartition: '1:2,4:4,1:k', marches: ['1', '2', '3'] },
        portee.editable.n, py.id, 0, true, { portee });
    // « DE CETTE MARCHE » depuis la remarque 157 : chacune a sa frise.
    assert.match(html, /Question 1 de cette marche <i class="cfg-bulle-ici">· ici la 7<\/i>/);
    assert.equal((html.match(/<b>pas de QCM<\/b>/g) || []).length, 1, 'les marches 1 et 2, d\'un seul tenant');
    // DEUX COLONNES SUR DOUZE NE SUFFISENT PAS : au téléphone, on lisait
    // « ıs de QC » (remarque 154). La 6 seule, en deux questions, se tait.
    const lues2 = marchesDuJeu(py, 12, { marches: ['3', '6'], repartitionMarches: '10,2' });
    const portee2 = porteeDuJeu(py, 12, lues2, undefined, '1:2,4:4,1:k');
    const html2 = apercuAideHtml({ repartition: '1:2,4:4,1:k', marches: ['3', '6'] },
        portee2.editable.n, py.id, 0, true, { portee: portee2 });
    assert.equal((html2.match(/<b>pas de QCM<\/b>/g) || []).length, 0, 'écrit sur deux colonnes, il est coupé');
});

test('LA FORME VUE PART AVEC LA RÉPONSE, JUSQU\'AU JOURNAL', () => {
    const g = getGenerator(PRIO.generatorId);
    const s = new ItemSession({ generator: g, params: { ...(PRIO.params || {}) }, preferredKind: getActivity(PRIO.activityId).accepts[0] });
    const item = s.next();
    assert.equal(s.formeVue, null, 'une question neuve oublie la forme de la précédente');
    s.formeVue = '3';                    // ce que dit activities/choice.js en posant la question
    const bonne = item.choices.find(c => c.correct).value;
    const emis = [];
    const emit = journal.emit.bind(journal);
    journal.emit = (type, payload) => { emis.push(payload); };
    try { s.submit(bonne); } finally { journal.emit = emit; }
    assert.equal(emis.length, 1);
    assert.equal(emis[0].forme, '3');
    // Une activité qui ne dit pas la forme n'en enregistre pas.
    s.next();
    journal.emit = (type, payload) => { emis.push(payload); };
    try { s.submit(s.item.choices.find(c => c.correct).value); } finally { journal.emit = emit; }
    assert.ok(!('forme' in emis[1]), 'une forme héritée de la question d\'avant');
});

test('LE QCM DIT LA FORME QU\'IL MONTRE : LE NOMBRE DE PROPOSITIONS, OU « k » AU CLAVIER', () => {
    const src = sansCommentaires(readFileSync('js/core/activities/choice.js', 'utf8'));
    const rendu = src.slice(src.indexOf('function render(item)'));
    assert.match(rendu.slice(0, 300), /session\.formeVue = String\(choices\.length\)/);
    const main = src.slice(src.indexOf('async function passerALaMain'));
    assert.match(main.slice(0, 200), /session\.formeVue = 'k'/);
    assert.match(src, /if \(voulu === moduleEnCours\) \{ session\.formeVue = 'k'; return false; \}/);
});

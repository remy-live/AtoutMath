// REMARQUE 235 — le message de séance, la fenêtre d'accueil, le décompte.
// Rémy : « un petit message du genre Bonjour Jade et une phrase sympa et ou
// mathématique et ce qu'il faut revoir et les forces mais en très court »,
// « Tes points forts et À revoir », « par défaut c'est activé », « un message
// global », et « l'élève ne le lit pas, il faudrait […] qu'on ait un décompte ».
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './helpers.mjs';
import { sansCommentaires } from './helpers.mjs';
import { accueilDe, forcesEtRevoir, phraseDuJour, PHRASES, contenuDeLAccueil } from '../js/core/accueilSeance.js';
import { dureeDeLecture } from '../js/ui/decompteLecture.js';
import { appliquer, meriteUnApercu } from '../js/ui/barreEcriture.js';
import { messageEnHtml } from '../js/core/messageEtape.js';
import { makePath, makeStep } from '../js/core/path.js';
import { identiteDeParcours } from '../js/core/shortcodes.js';
import { nomCompetence } from '../js/core/bilan.js';

const lire = (f) => sansCommentaires(readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
let n = 0;
const essai = (skillId, correct) => ({ id: 'ev' + (++n), type: 'attempt', ts: Date.now(),
    payload: { skillId, correct, attemptIndex: 0, given: '?', expected: '!', questionText: 'Q ' + skillId + n, msElapsed: 4000, exerciseId: 'ex-' + skillId } });
const suite = (skillId, k, ok) => Array.from({ length: k }, () => essai(skillId, ok));

test('LA FENÊTRE D\'ACCUEIL EST ALLUMÉE PAR DÉFAUT, Y COMPRIS POUR LES PARCOURS DÉJÀ ENREGISTRÉS', () => {
    assert.deepEqual(accueilDe({}), { actif: true, message: '' });
    assert.deepEqual(accueilDe(makePath('x')), { actif: true, message: '' });
    assert.equal(accueilDe({ accueil: { actif: false } }).actif, false);
});

test('LE MESSAGE NE CHANGE PAS L\'IDENTITÉ DE LA SÉANCE (son bilan ne se coupe pas en deux)', () => {
    const p = makePath('Relatifs', [makeStep('calc-add', {}, { stepId: 'a' })]);
    const avec = { ...p, accueil: { actif: true, message: 'Prends ton temps.' } };
    assert.equal(identiteDeParcours(avec), identiteDeParcours(p));
});

test('TES POINTS FORTS ET À REVOIR VIENNENT DE SES RÉSULTATS, ET SEULEMENT DES NOTIONS MESURÉES', () => {
    const journal = [...suite('num.add.entiers', 12, true), ...suite('num.sub.entiers', 12, false), ...suite('num.mult.sens', 2, false)];
    const r = forcesEtRevoir(journal, ['num.sub.entiers']);
    assert.deepEqual(r.forts, [nomCompetence('num.add.entiers')]);
    assert.deepEqual(r.revoir, [nomCompetence('num.sub.entiers')], 'une notion vue deux fois ne s\'affiche pas');
    assert.equal(r.aujourdhui, true, 'la notion fragile est dans la séance : « À revoir aujourd\'hui »');
    assert.equal(forcesEtRevoir(journal, []).aujourdhui, false);
    const vide = contenuDeLAccueil({ prenom: 'Jade', path: {}, evenements: [] });
    assert.deepEqual([vide.bonjour, vide.forts, vide.revoir], ['Bonjour Jade', [], []], 'sans résultats, pas de cases');
});

test('LA PHRASE N\'EST JAMAIS DEUX FOIS DE SUITE LA MÊME, ET AUCUNE FRACTION N\'Y EST À PLAT', () => {
    for (let g = 0; g < PHRASES.length * 2; g++) {
        const d = phraseDuJour(g).indice;
        assert.notEqual(phraseDuJour(g, d).indice, d);
    }
    for (const p of PHRASES) assert.doesNotMatch(p, /\d\s*\/\s*\d/, p);
});

test('LE DÉCOMPTE SUIT LA LONGUEUR : 2 s + 1 s PAR 4 MOTS, ENTRE 4 ET 15 s', () => {
    assert.equal(dureeDeLecture(''), 4);
    assert.equal(dureeDeLecture('un deux trois quatre cinq six sept huit neuf dix onze douze'), 5);
    assert.equal(dureeDeLecture('mot '.repeat(200)), 15);
    assert.equal(dureeDeLecture('un deux', 2), 5, 'le bonus de l\'accueil s\'ajoute');
});

test('LE DÉCOMPTE EST BRANCHÉ SUR LE MOT DU PARCOURS ET SUR L\'ACCUEIL', () => {
    const r = lire('js/core/runner.js');
    const mot = r.slice(r.indexOf('montrerLeMot(step) {'), r.indexOf('montrerLaRecompense(step) {'));
    assert.match(mot, /armerLeDecompte\(btn, dureeDeLecture\(/);
    assert.match(r, /effacerLeMot\(\) \{\s*if \(this\._arreterDecompte\)/);
    assert.match(lire('js/ui/accueilSeanceUI.js'), /armerLeDecompte\(go, dureeDeLecture\(texteALire\(c\), 2\)\)/);
    assert.match(lire('js/ui/pathView.js'), /m\.accueillirSiBesoin\(\)/);
});

test('LA BARRE ÉCRIT CE QUE LE RENDU SAIT LIRE, ET LES FRACTIONS DES MOTS SONT EN COLONNES', () => {
    assert.deepEqual(appliquer('gras', 'un mot ici', 3, 6), { texte: 'un *mot* ici', debut: 4, fin: 7 });
    assert.deepEqual(appliquer('frac', 'x ', 2, 2), { texte: 'x a/b', debut: 2, fin: 3 });
    assert.equal(appliquer('racine', '', 0, 0).texte, '√');
    assert.equal(meriteUnApercu('rien à mettre en forme'), false);
    assert.equal(meriteUnApercu('les 3/4'), true);
    const html = messageEnHtml('il faut *3/4* de « la classe »');
    assert.match(html, /<b><span class="fraction"><span class="fraction-num">3<\/span><span class="fraction-den">4<\/span><\/span><\/b>/);
    assert.doesNotMatch(html, /3\/4/);
});

test('« 💬 UN MESSAGE » EST EN HAUT, À CÔTÉ DE DONNER, ET UN MOT NE PREND PAS DE NUMÉRO', () => {
    const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
    const bouton = html.indexOf('id="btn-ajouter-mot"');
    assert.ok(bouton > html.indexOf('id="btn-donner-plus"'), 'après « Donner ▾ »');
    assert.ok(bouton < html.indexOf('id="path-collapsible-wrapper"'), 'avant la liste, donc en haut');
    const b = lire('js/ui/builder.js');
    assert.match(b, /function numeroDExercice\(index\) \{[\s\S]*?filter\(s => !estUnMessage\(s\)\)/);
    assert.match(b, /<span class="path-step-name">\$\{numeroDExercice\(index\)\}\./);
});

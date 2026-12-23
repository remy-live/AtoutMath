// LE COUP DE MAIN, LE RÉSULTAT PAR QR CODE, ET LA BOÎTE QUI FINIT — remarque 254.
//
// RÉMY, aux idées pour les parcours donnés par un code : « Oui 1 et 2 » — le QR
// code de résultat, et l'aide après une étape ratée. Les écrans se regardent
// avec `tools/sondeCoupDeMain.mjs` et `tools/sondeResultatQr.mjs` ; ici, les
// règles qui ne se voient pas à l'œil.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import { reglagesPlusFaciles, etapeDuCoup } from '../js/core/coupDeMain.js';
import { paramMarches } from '../js/core/progression.js';
import { PARAMS_AIDE } from '../js/core/aide.js';
import { ItemSession } from '../js/core/itemSession.js';
import { serrer, desserrer } from '../js/core/codeDense.js';
import { additionGenerator } from '../js/core/generators/calcul.js';
import {
    resultatDuBilan, coderLeResultat, lireLeResultat, resultatDansLeTexte, aTravailler, pointsForts
} from '../js/core/resultat.js';

const lire = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const six = (o = {}) => paramMarches({ marches: Array.from({ length: 6 }, (_, i) => ({
    id: `m${i + 1}`, nom: `${i + 1}`, ...(o.groupes ? { groupe: i < 3 ? 'A' : 'B' } : {}),
    ...(i + 1 === o.facultative ? { facultative: true } : {}) })), ...(o.mot ? { mot: o.mot } : {}) });

// ── Plus facile, vraiment ───────────────────────────────────────────────────

test('LA MARCHE D\'EN DESSOUS DE CELLE QU\'IL A RATÉE', () => {
    // Douze questions sur six marches : le rang 9 tombe sur la cinquième.
    const r = reglagesPlusFaciles([six()], {}, [[9, 12], [11, 12]]);
    assert.deepEqual(r.params.marches, ['m4']);
    assert.equal(r.plusFacile, true);
});

test('MÊME SI LE PROFESSEUR NE L\'AVAIT PAS COCHÉE', () => {
    // « 4 et 6 » cochées, ratées dès la 4 : l'élève a besoin de la 3.
    const r = reglagesPlusFaciles([six()], { marches: ['m4', 'm6'], repartitionMarches: '5' }, [[0, 10]]);
    assert.deepEqual(r.params.marches, ['m3']);
    assert.equal(r.params.repartitionMarches, undefined, 'un partage de deux marches ne veut plus rien dire');
});

test('SANS CHANGER DE SUJET : ni un autre groupe, ni une marche facultative, ni une autre famille', () => {
    assert.deepEqual(reglagesPlusFaciles([six({ groupes: true })], { marches: ['m4', 'm5'] }, [[0, 4]]).params.marches, ['m4']);
    assert.deepEqual(reglagesPlusFaciles([six({ facultative: 2 })], { marches: ['m3', 'm5'] }, [[0, 4]]).params.marches, ['m1']);
    const f = reglagesPlusFaciles([six({ mot: 'famille' })], { marches: ['m4', 'm5'] }, [[0, 4]]);
    assert.deepEqual(f.params.marches, ['m4']);
    assert.equal(f.plusFacile, false);
});

test('DES NOMBRES PLUS PETITS, DEUX PROPOSITIONS, ET PAS DE CHRONOMÈTRE', () => {
    const r = reglagesPlusFaciles([...additionGenerator.params, ...PARAMS_AIDE],
        { max: 100, retenue: 'avec', timeLimit: 30, aide: 'clavier', repartition: '2-3' });
    assert.equal(r.params.max, 50);
    assert.equal(r.params.retenue, 'avec', 'le reste ne bouge pas');
    assert.equal(r.params.aide, 'deux');
    assert.equal(r.params.repartition, 'auto', 'une frise écrite l\'emporterait sur « deux »');
    assert.equal(r.params.timeLimit, undefined);
});

test('ET QUAND IL N\'Y A RIEN À BAISSER, ON NE LE PRÉTEND PAS', () => {
    assert.equal(reglagesPlusFaciles([], { a: 1 }).plusFacile, false);
    assert.equal(reglagesPlusFaciles([{ id: 'difficulte', type: 'select', default: 'facile',
        options: ['facile', 'moyen'] }], {}).plusFacile, false);
    const dur = reglagesPlusFaciles([{ id: 'difficulte', type: 'select', default: 'facile',
        options: [{ value: 'facile' }, { value: 'moyen' }] }], { difficulte: 'moyen' });
    assert.equal(dur.params.difficulte, 'facile');
    assert.equal(dur.plusFacile, true);
});

test('LES TROIS QUESTIONS NE VALENT RIEN, et n\'abîment pas l\'étape', () => {
    const vraie = { stepId: 'a', params: { max: 100 }, nbItems: 10, threshold: 7, weight: 2, timeLimit: 60, title: 'x' };
    const c = etapeDuCoup(vraie, additionGenerator.params, []);
    assert.equal(c.nbItems, 3);
    assert.equal(c.threshold, 0);
    assert.notEqual(c.stepId, 'a', 'jamais l\'identifiant de l\'étape : elle passerait pour validée');
    assert.equal(vraie.params.max, 100);
});

test('ET RIEN NE S\'ÉCRIT PENDANT CE TEMPS-LÀ, quelle que soit la porte de sortie', () => {
    const R = sansCommentaires(lire('js/core/runner.js'));
    assert.match(R, /this\.coup = \{ step: facile, sansTrace: this\.sansTrace \};\s*this\.sansTrace = true;/);
    // Fermer, être envoyé ailleurs, passer, finir : chaque porte rend la trace
    // AVANT d'écrire quoi que ce soit.
    const finish = R.slice(R.indexOf('finish(aborted = false'));
    assert.ok(finish.indexOf('this.quitterLeCoup()') < finish.indexOf('EventTypes.RUN_FINISHED'));
    assert.match(R, /if \(this\.step && this\.isStudentPath && !this\.coup\)/, 'fermer ne valide pas l\'étape');
    assert.equal((R.match(/this\.quitterLeCoup\(\)/g) || []).length, 5);
});

// ── La boîte à jeux finit ───────────────────────────────────────────────────

test('SANS TRACE, LA SESSION PRÉVIENT QUAND MÊME LE MENEUR', () => {
    // MESURÉ dans une boîte : quatre bonnes réponses sur trois demandées, et
    // « 0 / 3 » à l'écran. C'est l'écriture au journal qui faisait le compte.
    const s = new ItemSession({ generator: additionGenerator, params: { max: 10 }, sansTrace: true, nbItems: 3 });
    const recu = [];
    s.on('reponse', p => recu.push(p));
    const item = s.next();
    s.submit(item.answer);
    assert.equal(recu.length, 1);
    assert.equal(recu[0].correct, true);
    assert.equal(recu[0].itemSeed, item.seed);
    const R = sansCommentaires(lire('js/core/runner.js'));
    assert.match(R, /if \(this\.sansTrace && !this\.essai\) this\.session\.on\('reponse'/);
    assert.match(R, /if \(this\.sansBilan\) return this\.exit\(\);/, 'et pas de bilan à 0 % derrière');
});

// ── Le résultat ─────────────────────────────────────────────────────────────

const bilan = (o = {}) => ({
    runId: 'run_x', pathName: 'Avant le contrôle', tempsTotal: 125, totalQuestions: 8, premierEssai: 5, totalReussies: 8,
    note: null, parCompetence: [
        { skillId: 'num.add.entiers', label: 'Additionner', questions: 4, premierEssai: 4, reussies: 4, taux: 1 },
        { skillId: 'num.div.quotient', label: 'Diviser', questions: 4, premierEssai: 1, reussies: 4, taux: 0.25 }], ...o
});

test('CE QUE L\'ÉLÈVE MONTRE EST CE QUE LE PROFESSEUR LIT', async () => {
    const quand = Date.UTC(2026, 11, 23, 16, 42);
    const code = await coderLeResultat(resultatDuBilan(bilan(), { prenom: 'Léa-Rose', quand, avancement: { faites: 2, total: 5 } }));
    const r = await lireLeResultat(`Bonjour, voici https://atout-math.fr/#${code} merci`);
    assert.equal(r.prenom, 'Léa-Rose');
    assert.equal(r.parcours, 'Avant le contrôle');
    assert.deepEqual([r.premier, r.questions, r.secondes, r.quand], [5, 8, 125, quand]);
    assert.deepEqual([r.faites, r.total], [2, 5], 'arrêté en route, cela se dit');
    assert.deepEqual(aTravailler(r).map(n => n.skillId), ['num.div.quotient']);
    assert.deepEqual(pointsForts(r).map(n => n.skillId), ['num.add.entiers']);
});

test('UN LIEN ABÎMÉ EST REFUSÉ, il n\'invente rien', async () => {
    const code = await coderLeResultat(resultatDuBilan(bilan(), { prenom: 'Tom' }));
    assert.equal(await lireLeResultat(code.slice(0, -4)), null);
    assert.equal(await lireLeResultat(code.slice(0, 12) + (code[12] === 'A' ? 'B' : 'A') + code.slice(13)), null);
    assert.equal(await lireLeResultat('https://atout-math.fr/KXRT'), null);
    assert.equal(resultatDansLeTexte('un texte ordinaire'), '');
    // LES DEUX OCTETS DE CONTRÔLE : sans eux, la presse rend toujours un texte,
    // et une lettre changée en cours de route donnerait un résultat inventé.
    const serre = await serrer('Léa a tout juste, 12 sur 12');
    assert.equal(await desserrer(serre), 'Léa a tout juste, 12 sur 12');
    for (let i = 4; i < serre.length - 1; i++) {
        assert.equal(await desserrer(serre.slice(0, i) + (serre[i] === 'A' ? 'B' : 'A') + serre.slice(i + 1)), '', `signe ${i}`);
    }
});

test('UN PRÉNOM BIZARRE NE CASSE PAS LA SUITE', async () => {
    const r = await lireLeResultat(await coderLeResultat(resultatDuBilan(bilan(), { prenom: ' Léa | B., *\n<b>' })));
    assert.equal(r.prenom, 'Léa B. <b>', 'les séparateurs partent ; l\'échappement est l\'affaire de l\'écran');
    assert.equal(r.questions, 8);
});

test('LA NOTE QUE LE PROFESSEUR CACHE NE PART PAS DANS LE LIEN', async () => {
    const lu = async (o) => lireLeResultat(await coderLeResultat(resultatDuBilan(bilan(o), { prenom: 'A' })));
    assert.equal((await lu({ note: 12.5, sur: 20, noteCachee: true })).note, null);
    // ET AVANT L'ENVOI : c'est le lien qui ne doit pas la porter.
    assert.equal(resultatDuBilan(bilan({ note: 12.5, sur: 20, noteCachee: true })).note, null);
    assert.deepEqual([(await lu({ note: 12.5, sur: 20 })).note, (await lu({ note: 12.5, sur: 20 })).sur], [12.5, 20]);
});

test('LE PRÉNOM NE VA PAS AU SERVEUR', () => {
    // Après un « # », le navigateur garde l'adresse pour lui.
    assert.match(lire('js/core/resultat.js'), /\+ '#' \+ code;/);
    for (const f of ['js/ui/monResultat.js', 'js/ui/resultatsRecus.js', 'js/core/resultat.js']) {
        assert.doesNotMatch(sansCommentaires(lire(f)), /fetch\(|sendBeacon|journal\.emit/, f);
    }
    // Et l'élève qui a un compte n'a pas ce bouton : on voit déjà tout de lui.
    assert.match(lire('js/ui/reportUI.js'), /if \(!bilan\.totalQuestions \|\| estRattache\(\)\) return '';/);
});

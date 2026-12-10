// UNE FRISE PAR MARCHE, ET L'APERÇU QUI ENTRE DANS LA MARCHE QU'IL ANNONCE —
// remarque 157.
//
// Rémy, devant la grille de Pythagore (marches 1 à 4, « Je définis ») : « Quand
// je clique sur appliquer un modèle (au clavier), il met TOUTES les étapes au
// clavier et après je ne peux plus cliquer sur les autres marches ». Puis :
// « dans l'aperçu de l'exercice (quand on est dans les paramètres), l'aperçu ne
// correspond pas aux marches ni aux étapes ».
//
// Le geste du professeur et l'élève qui joue deux marches à deux frises sont
// mesurés au téléphone dans tools/pythagoreQcm.mjs (parties 1 bis et 3 ter) ;
// ici, les règles.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
// LE REGISTRE DES ACTIVITÉS D'ABORD : sans lui, le schéma d'un exercice n'a
// que ses propres réglages — ni les marches, ni ceux de l'aide.
import '../js/core/activities/index.js';
import {
    lireFrisesMarches, ecrireFrisesMarches, friseDeLaMarche, deroulePremierCoup, PARAMS_AIDE
} from '../js/core/aide.js';
import { escalierPythagore } from '../js/core/pythagore.js';
import { zoneDeMarche } from '../js/core/progression.js';
import { getExerciseById, paramSchemaOf } from '../js/data/catalog.js';
import { apercuAideHtml, porteeDuJeu, marchesDuJeu } from '../js/games/configUI.js';

const forme = (f) => (!f ? '·' : (f.clavier ? 'k' : String(f.propositions)));

// ── LE NOYAU ─────────────────────────────────────────────────────────────────

test('LA TABLE DES FRISES se lit et s\'écrit ; ce qui ne se lit pas ne compte pas', () => {
    assert.deepEqual(lireFrisesMarches('3=1:2,2:4/2,1:k;4=4:k'), { 3: '1:2,2:4/2,1:k', 4: '4:k' });
    assert.equal(ecrireFrisesMarches({ 3: '4:k', 4: '1:2,3:4' }), '3=4:k;4=1:2,3:4');
    assert.deepEqual(lireFrisesMarches(''), {});
    assert.deepEqual(lireFrisesMarches(undefined), {});
    assert.deepEqual(lireFrisesMarches('=4:k;3=;x'), {}, 'ni marche sans nom, ni frise vide');
    const p = PARAMS_AIDE.find(x => x.id === 'frisesMarches');
    assert.ok(p, 'le réglage « frisesMarches » manque');
    assert.equal(p.cache, true, 'pas de champ à lui : c\'est la grille qui l\'écrit');
    assert.equal(p.default, '', 'vide d\'usine : chaque marche reprend la frise commune');
});

test('LA FRISE D\'UNE MARCHE : la sienne si on l\'a retouchée, la commune sinon, aucune en « s\'adapte »', () => {
    const p = { repartition: '1:2,2:4,1:k', frisesMarches: '4=4:k' };
    assert.equal(friseDeLaMarche(p, '4'), '4:k');
    assert.equal(friseDeLaMarche(p, 4), '4:k', 'l\'identifiant se compare en texte');
    assert.equal(friseDeLaMarche(p, '3'), '1:2,2:4,1:k');
    assert.equal(friseDeLaMarche(p, null), '1:2,2:4,1:k', 'sans marche, la commune');
    assert.equal(friseDeLaMarche({ ...p, repartition: 'auto' }, '4'), 'auto',
        'en « s\'adapte », une frise de marche restée écrite ne réveille rien');
});

// ── LE JEU ───────────────────────────────────────────────────────────────────

/** Ce que l'élève voit à chaque question de Pythagore, s'il réussit tout. */
function escalier(params, n = 16) {
    const e = escalierPythagore(params, n);
    return Array.from({ length: n }, (_, i) => {
        const f = e.forme(i + 1);
        e.apres(true);
        return forme(f);
    }).join('');
}
const PY = { marches: ['1', '2', '3', '4'] };

test('PYTHAGORE : « Clavier » réglé dans la marche 3 ne met pas la 4 au clavier', () => {
    const commune = { ...PY, repartition: '1:2,2:4,1:k' };
    assert.equal(escalier(commune), '········244k244k');
    assert.equal(escalier({ ...commune, frisesMarches: '3=4:k' }), '········kkkk244k');
    assert.equal(escalier({ ...commune, frisesMarches: '4=4:4' }), '········244k4444');
    assert.equal(escalier({ ...commune, frisesMarches: '3=4:k;4=4:4' }), '········kkkk4444');
    assert.equal(escalier({ ...PY, repartition: 'auto', frisesMarches: '3=4:k' }),
        escalier({ ...PY, repartition: 'auto' }), 'en « s\'adapte », rien ne change');
});

test('AILLEURS AUSSI, « DANS CHAQUE MARCHE » : chacune peut avoir la sienne', () => {
    const PRIO = getExerciseById('calc-prio-resultat');
    const param = paramSchemaOf(PRIO).find(p => p.type === 'marches');
    const p = { marches: ['1', '2'], repartition: '2:2,3:4,1:k', frise: 'marche', frisesMarches: '2=6:k' };
    const d = deroulePremierCoup(p, 12, r => zoneDeMarche(param, p, r, 12));
    assert.equal(d.map(forme).join(' '), '2 2 4 4 4 k k k k k k k');
});

// ── LE PANNEAU ───────────────────────────────────────────────────────────────

/** Le panneau du professeur sur Pythagore, marches 1 à 4, seize questions. */
function panneau(params, ici) {
    const py = getExerciseById('geo-pythagore');
    const lues = marchesDuJeu(py, 16, { ...PY, repartitionMarches: '' });
    const portee = porteeDuJeu(py, 16, lues, undefined, params.repartition, ici);
    return {
        portee,
        html: apercuAideHtml({ ...params, ...PY }, portee.editable.n, py.id, 0, true, { portee })
    };
}
const cles = (html) => [...html.matchAll(/class="cfg-g-col[^"]*"\s+data-q="\d+" data-cle="(\w?)"/g)]
    .map(m => m[1] || '·').join('');
/** La zone que touche chaque colonne de la marche, de `de` à `a` : celle de SA frise. */
const zonesDe = (html, de, a) => [...html.matchAll(/data-q="(\d+)"[^>]*?data-zone="(\d+)"/g)]
    .filter(m => Number(m[1]) >= de && Number(m[1]) <= a).map(m => m[2]).join('');

test('LE PANNEAU : chaque marche montre SA frise, et une autre marche se touche pour se régler', () => {
    const p = { aide: 'progressive', repartition: '1:2,2:4,1:k', frisesMarches: '3=4:k' };
    const a = panneau(p);
    assert.equal(a.portee.editable.id, '3', 'sans choix, la plus longue — la première à longueur égale');
    assert.equal(cles(a.html), '········kkkk244k', 'la 4 garde la frise commune');
    // TOUCHER UNE COLONNE DE LA 4 CHOISIT UNE ZONE DE SA FRISE à elle (2 · 4 4 · k),
    // et non la zone unique de la marche qu'on règle.
    assert.equal(zonesDe(a.html, 9, 12), '0000');
    assert.equal(zonesDe(a.html, 13, 16), '0112');
    assert.match(a.html, /dans la marche « 3\. [^»]+ » \(4 questions\)/, 'le titre nomme la marche qu\'on règle');
    assert.match(a.html, /data-choisir-marche="4"/, 'la bande de la 4 se touche');
    assert.doesNotMatch(a.html, /data-choisir-marche="[123]"/, 'ni la marche réglée, ni celles sans QCM');
    assert.match(a.html, /data-zone="0" data-marche="4"/, 'ses colonnes aussi');
    assert.match(a.html, /touche une autre marche pour la régler/);

    const b = panneau(p, '4');
    assert.equal(b.portee.editable.id, '4');
    assert.equal(cles(b.html), '········kkkk244k', 'la choisir ne change aucune frise');
    assert.match(b.html, /dans la marche « 4\./);
    assert.match(b.html, /Question 1 de cette marche/);
    assert.match(b.html, /data-choisir-marche="3"/);
    assert.equal(panneau(p, '6').portee.editable.id, '3', 'décochée depuis : on revient à la plus longue');
});

test('LE PANNEAU : tout geste de la grille n\'écrit que dans la marche qu\'on règle', () => {
    const SRC = sansCommentaires(readFileSync('js/games/configUI.js', 'utf8'));
    const debut = SRC.indexOf('function ecrireZonesSansSauter(');
    const corps = SRC.slice(debut, SRC.indexOf('\n}\n', debut));
    assert.match(corps, /lireFrisesMarches\(champFrises\.value\)/);
    assert.match(corps, /table\[String\(id\)\] = ecrireZones\(zones\)/);
    // LE MODÈLE PASSE PAR LÀ, et non par le champ de la frise commune.
    const modele = SRC.slice(SRC.indexOf('[data-modele]'), SRC.indexOf('[data-modele]') + 1200);
    assert.match(modele, /ecrireZonesSansSauter\(hote,/);
    assert.doesNotMatch(modele, /\[data-param="repartition"\]/);
});

// ── L'APERÇU DES RÉGLAGES ────────────────────────────────────────────────────

test('L\'APERÇU DES RÉGLAGES : un jeu à marches reçoit le rang d\'entrée et le nombre de questions', () => {
    // MESURÉ : le pied disait « Question 9 sur 16 · 3. Écrire l'égalité », le
    // jeu posait « Clique le côté qui est l'hypoténuse » — la marche 1.
    const ENGINE = sansCommentaires(readFileSync('js/games/engine.js', 'utf8'));
    const debut = ENGINE.indexOf('export function launchPreview(');
    const fin = ENGINE.indexOf('\nexport function', debut + 10);
    const lp = ENGINE.slice(debut, fin);
    const autonome = lp.slice(lp.indexOf('activity.supports.autonomous'), lp.indexOf('getGenerator('));
    assert.match(autonome, /nbQuestions: opts\.nbItems/);
    assert.match(autonome, /depuis: /);
    assert.match(autonome, /fn\(container, true, pourLeJeu\)/);

    const JEU = sansCommentaires(readFileSync('js/games/pythagore_theoreme.js', 'utf8'));
    const ctor = JEU.slice(JEU.indexOf('constructor(container, isDemo, params)'), JEU.indexOf('get qcm()'));
    assert.match(ctor, /this\.rang = [^;]*this\.params\.depuis/, 'Pythagore entre au rang qu\'on lui donne');
});

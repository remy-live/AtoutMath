// « OUVRIR TOUTES LES ÉTAPES » EN FIN D'HEURE — ce que l'ardoise en conclut.
//
// Rémy, 27 novembre : « quand on est en direct, les élèves font leur exercice
// et j'aimerais par exemple 10 minutes avant la fin ouvrir tous les
// exercices ». Je l'avais compris « tout le catalogue ». Rémy, 1er décembre,
// après l'avoir essayé en classe : « ca ne fonctionne pas chez les élèves »,
// puis « en fait le tout ouvrir ca voulait dire autoriser tous les exercices
// du parcours pas rouvrir leur session (qui peut être à part du coup) ».
//
// Le chemin des deux navigateurs est gardé par `node tools/toutOuvrir.mjs`, le
// serveur par `php tools/testApi.php` ; ce fichier garde :
//   · la règle de l'ardoise — la porte se referme À L'HEURE, même sans réseau,
//     et même quand l'horloge de la tablette est fausse ;
//   · le SENS du bouton — il lève l'ordre des étapes, et rien d'autre : ni le
//     catalogue, ni la séance qui retient l'élève ;
//   · la fin d'une étape prise hors de l'ordre — la dernière de la liste n'est
//     pas la dernière à faire.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import {
    appliquerEtat, resteOuvert, toutOuvert, ceQueVoitLEleve, ordreLibreMaintenant
} from '../js/core/seanceDistante.js';
import { statutEtape } from '../js/core/recompenses.js';
import { Runner } from '../js/core/runner.js';

const lire = (chemin) => fs.readFileSync(new URL(`../${chemin}`, import.meta.url), 'utf8');

test('OUVERT DIX MINUTES : L\'ARDOISE COMPTE, ET REFERME TOUTE SEULE', () => {
    // L'HEURE D'AUJOURD'HUI : `ceQueVoitLEleve` lit la vraie horloge.
    const t0 = Math.floor(Date.now() / 1000);
    appliquerEtat({ toutOuvertJusqua: t0 + 600, maintenant: t0 }, t0);
    assert.equal(resteOuvert(t0), 600);
    assert.equal(toutOuvert(t0 + 599), true);
    assert.equal(toutOuvert(t0 + 600), false, 'à l\'heure dite, la porte doit se refermer sans attendre le réseau');
    assert.ok(Math.abs(ceQueVoitLEleve().toutOuvert - 600) <= 1);
    assert.equal(ceQueVoitLEleve({ professeur: true }).toutOuvert, 0,
        'le professeur qui repasse côté élève ne s\'annonce pas sa propre ouverture');
});

test('UNE TABLETTE EN AVANCE DE DIX MINUTES NE REFERME PAS DÈS L\'OUVERTURE', () => {
    const serveur = 1_800_000_000;
    const tablette = serveur + 600; // son horloge avance de dix minutes
    appliquerEtat({ toutOuvertJusqua: serveur + 600, maintenant: serveur }, tablette);
    assert.equal(resteOuvert(tablette), 600, 'l\'écart des horloges doit être corrigé');
});

test('FERMÉ, C\'EST FERMÉ', () => {
    appliquerEtat({ toutOuvertJusqua: null, maintenant: 1_800_000_000 }, 1_800_000_000);
    assert.equal(toutOuvert(1_800_000_000), false);
    assert.equal(resteOuvert(1_800_000_000), 0);
});

// ── LE SENS DU BOUTON : LES ÉTAPES DU PARCOURS, ET RIEN D'AUTRE ─────────────

test('OUVERT, L\'ORDRE DES ÉTAPES EST LIBRE — MÊME DANS UNE SÉANCE EN ORDRE IMPOSÉ', () => {
    const t0 = 1_800_000_000;
    appliquerEtat({ toutOuvertJusqua: null, maintenant: t0 }, t0);
    assert.equal(ordreLibreMaintenant({ ordreLibre: false }, t0), false, 'fermé, la séance garde son ordre');
    assert.equal(ordreLibreMaintenant({ ordreLibre: true }, t0), true, 'une séance à ordre libre le reste');
    appliquerEtat({ toutOuvertJusqua: t0 + 600, maintenant: t0 }, t0);
    assert.equal(ordreLibreMaintenant({ ordreLibre: false }, t0 + 1), true,
        'le professeur a ouvert : l\'ordre imposé est levé');
    assert.equal(ordreLibreMaintenant({ ordreLibre: false }, t0 + 600), false,
        'et il revient à l\'heure dite, sans attendre le réseau');
    appliquerEtat({ toutOuvertJusqua: null, maintenant: t0 }, t0);
});

test('UNE ÉTAPE À VENIR PERD SON CADENAS, UN JEU DE RÉCOMPENSE GARDE LE SIEN', () => {
    const etapes = [{ stepId: 'a' }, { stepId: 'b' }, { stepId: 'c' }, { stepId: 'jeu', bonus: true }];
    const base = { doneIds: new Set(), currentIndex: 0, steps: etapes };
    assert.equal(statutEtape(etapes[2], 2, base), 'locked', 'en ordre imposé, la troisième attend');
    assert.equal(statutEtape(etapes[2], 2, { ...base, ordreLibre: true }), 'open');
    // UN JEU SE GAGNE : « ouvrir les étapes » n'est pas « offrir les jeux ».
    assert.equal(statutEtape(etapes[3], 3, { ...base, ordreLibre: true }), 'cadeau-ferme');
});

test('LA CARTE DE L\'ACCUEIL ET CELLE DE LA SÉANCE LISENT LA MÊME RÈGLE', () => {
    for (const fichier of ['js/ui/pathView.js', 'js/core/runner.js']) {
        const src = sansCommentaires(lire(fichier));
        assert.match(src, /ordreLibre: ordreLibreMaintenant\(/, `${fichier} doit demander ordreLibreMaintenant`);
        assert.doesNotMatch(src, /ordreLibre: !!\(?(this\.)?policy\b/,
            `${fichier} : lire policy.ordreLibre seul laisse les cadenas quand le professeur ouvre`);
    }
});

test('IL N\'OUVRE PLUS LE CATALOGUE', () => {
    // Du 27 novembre au 1er décembre, « Tout ouvrir » rendait le mode libre à
    // la classe. Ce n'était pas la demande, et cela vidait la séance imposée.
    const src = sansCommentaires(lire('js/core/portail.js'));
    assert.doesNotMatch(src, /toutOuvert/, 'le portail ne doit plus rien savoir de « tout ouvert »');
});

test('AU SERVEUR, IL NE LÈVE NI LE VERROU NI LA SÉANCE QUI RETIENT L\'ÉLÈVE', () => {
    const php = lire('api/lib/seance.php')
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/^\s*\/\/.*$/gm, '');
    assert.doesNotMatch(php, /!\s*\$toutOuvert\b/,
        'aucune règle de la séance ne doit plus céder devant $toutOuvert');
    assert.match(php, /'toutOuvertJusqua'\s*=>/, 'il ne porte plus que l\'heure');
});

test('LE BOUTON DIT CE QU\'IL OUVRE : LES ÉTAPES', () => {
    const src = sansCommentaires(lire('js/ui/espaceClasses.js'));
    assert.match(src, /Ouvrir toutes les étapes/);
    assert.match(src, /Étapes ouvertes jusqu'à \$\{heure\} · Refermer/);
    assert.doesNotMatch(src, />\s*Tout ouvrir\s*</, '« Tout ouvrir » ne dit pas quoi');
});

// ── LA FIN D'UNE ÉTAPE PRISE HORS DE L'ORDRE ────────────────────────────────
//
// Mesuré dans deux navigateurs avant la correction : l'élève qui finissait
// d'abord la troisième étape sur trois lisait « Voir mon bilan », puis son
// bilan, deux étapes non faites derrière lui.

/** Un meneur réduit à ce que la méthode lit. */
const meneur = (o) => ({
    policy: {},
    ordreLibreVu: false,
    steps: [{ stepId: 'a' }, { stepId: 'b' }, { stepId: 'c' }],
    etapesFaites() { return new Set(o.faites); },
    ...o
});
const revenir = (m) => { Runner.prototype.revenirSurCeQuiReste.call(m); return m.index; };

test('LA TROISIÈME FINIE D\'ABORD, LA SUIVANTE EST LA PREMIÈRE — PAS LE BILAN', () => {
    assert.equal(revenir(meneur({ index: 3, faites: ['c'], ordreLibreVu: true })), 0);
});

test('LA FENÊTRE REFERMÉE PENDANT QU\'IL TRAVAILLAIT, ON S\'EN SOUVIENT', () => {
    const t0 = 1_800_000_000;
    appliquerEtat({ toutOuvertJusqua: null, maintenant: t0 }, t0);
    // Lancée pendant l'ouverture (ordreLibreVu), finie après : l'ordre n'est
    // plus libre à cet instant, et il reste pourtant deux étapes.
    assert.equal(revenir(meneur({ index: 3, faites: ['c'], ordreLibreVu: true })), 0);
});

test('LA DEUXIÈME PUIS LA PREMIÈRE : ON NE REJOUE PAS LA DEUXIÈME', () => {
    assert.equal(revenir(meneur({ index: 1, faites: ['a', 'b'], ordreLibreVu: true })), 2);
});

test('TOUT EST FAIT : C\'EST BIEN LA FIN', () => {
    assert.equal(revenir(meneur({ index: 3, faites: ['a', 'b', 'c'], ordreLibreVu: true })), 3);
});

test('EN ORDRE IMPOSÉ, ON NE REVIENT JAMAIS SUR UNE ÉTAPE RATÉE', () => {
    // En évaluation, une étape ratée fait avancer quand même : y revenir après
    // la dernière la ferait repasser.
    const t0 = 1_800_000_000;
    appliquerEtat({ toutOuvertJusqua: null, maintenant: t0 }, t0);
    assert.equal(revenir(meneur({ index: 3, faites: ['b', 'c'] })), 3);
});

test('LE MENEUR Y PASSE APRÈS CHAQUE ÉTAPE VALIDÉE, ET RETIENT L\'OUVERTURE', () => {
    const src = sansCommentaires(lire('js/core/runner.js'));
    assert.match(src, /if \(passed\) this\.revenirSurCeQuiReste\(\);/);
    assert.match(src, /if \(ordreLibreMaintenant\(this\.policy\)\) this\.ordreLibreVu = true;/);
});

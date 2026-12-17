// LA REMARQUE 92 — Rémy, 7 décembre : « j'ai fait une séance avec une classe
// (que j'ai modifié après) mais je n'ai eu aucun bilan et aussi les séances
// déjà faite (donc faite au moins par un élève) dans la rubrique les séances
// dans une classe, il faut les signaler et peut etre les présenter en une
// ligne non ? »
//
// Trois choses mesurées (`tools/seanceRetouchee.mjs`), trois gardes :
//   · le tableau « Par séance » gardait les colonnes de la séance TELLE QU'ELLE
//     EST — le travail fait sur un exercice retiré ensuite n'avait plus de place ;
//   · l'identité d'une séance donnée était calculée sur l'ENVELOPPE d'un
//     parcours de bibliothèque : la même pour toutes, et le travail de l'une
//     rangé sous l'autre ;
//   · les séances déjà faites se replient sur une ligne, avec leur bilan.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { tableauDesExercices, colonnesRetirees } from '../js/core/tableauDesExercices.js';
import { makePath, makeStep, normalizePath } from '../js/core/path.js';
import { identiteDeParcours } from '../js/core/shortcodes.js';
import { sansCommentaires } from './helpers.mjs';

const lire = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('une séance modifiée après coup garde la colonne de ce qui a été fait', () => {
    // L'élève a fait l'addition ; le professeur a ensuite remplacé les deux
    // exercices. C'est exactement la sonde.
    const seance = { pathId: 'p1', nom: 'Ordre et graduation', exercices: ['calc-mult-flash', 'calc-division'] };
    const lignes = [
        { studentId: 'a', firstName: 'Tom', parSeance: { p1: { 'calc-add': { posees: 20, justes: 18, reprises: 1 } } } },
        { studentId: 'b', firstName: 'Léa', parSeance: { p1: { 'calc-add': { posees: 4, justes: 4 }, 'calc-sub': { posees: 0 } } } },
        // Le travail d'une AUTRE séance ne déborde pas sur celle-ci.
        { studentId: 'c', firstName: 'Sam', parSeance: { p2: { 'calc-prio': { posees: 9, justes: 9 } } } }
    ];
    assert.deepEqual(colonnesRetirees(lignes, seance), ['calc-add'],
        'une colonne pour ce qui a été fait, aucune pour ce qui a été ouvert sans réponse');
    const t = tableauDesExercices(lignes, seance);
    assert.deepEqual(t.exercices, ['calc-mult-flash', 'calc-division', 'calc-add'],
        'le plan d\'abord, dans son ordre ; ce qui a été retiré après');
    assert.deepEqual(t.retirees, ['calc-add']);
    const tom = t.rangs.find(r => r.firstName === 'Tom');
    assert.equal(tom.cases[2].vide, false);
    assert.equal(tom.cases[2].justes, 18);
    assert.equal(t.rangs.find(r => r.firstName === 'Sam').commences, 0);
    // Une séance qu'on n'a pas modifiée n'a pas de colonne de plus.
    assert.deepEqual(tableauDesExercices(lignes, { ...seance, exercices: ['calc-add'] }).retirees, []);
});

test('l\'écran dit qu\'une colonne est retirée, et pourquoi', () => {
    const SRC = sansCommentaires(lire('js/ui/espaceClasses.js'));
    assert.match(SRC, /const retiree = new Set\(t\.retirees \|\| \[\]\);/);
    assert.match(SRC, /ec-th-exo--retire/);
    assert.match(SRC, /data-colonnes-retirees/);
});

test('l\'identité d\'une séance donnée se calcule sur son contenu, même reçue dans son enveloppe', () => {
    // CE QUE FAIT `donnerAuServeur` : on le reproduit ici, le module ne
    // s'importe pas sans document. La source est épinglée juste après.
    const contenuDe = (p) => (p && p.data && typeof p.data === 'object'
        && Array.isArray(p.data.steps) ? p.data : p);
    const entree = (nom, exos) => {
        const p = makePath(nom, exos.map((e, i) => makeStep(e, {}, { stepId: 'e' + i, nbItems: 2, threshold: 0 })));
        return { id: 'path_' + nom.length, name: p.name, data: p, folderId: 'root' };
    };
    const a = entree('Ordre et graduation', ['calc-add', 'calc-sub']);
    const b = entree('Jamais ouverte', ['calc-division']);
    const ident = (x) => identiteDeParcours(normalizePath(contenuDe(x), x.name));
    // LE DÉFAUT, TEL QU'IL ÉTAIT : sur l'enveloppe, deux séances sans rien de
    // commun avaient la même identité.
    assert.equal(identiteDeParcours(normalizePath(a, a.name)), identiteDeParcours(normalizePath(b, b.name)));
    assert.notEqual(ident(a), ident(b));
    // ET LE PARCOURS LUI-MÊME — ce que passe l'écran de Rémy — donne la même
    // identité que son enveloppe : rien ne change pour les séances déjà données.
    assert.equal(ident(a), ident(a.data));

    const SRC = sansCommentaires(lire('js/core/parcoursServeur.js'));
    assert.match(SRC, /pathIdentity: identiteDeParcours\(normalizePath\(contenuDe\(parcours\), parcours\.name\)\)/);
    assert.match(SRC, /export const contenuDe = \(p\) => \(p && p\.data && typeof p\.data === 'object'\s*&& Array\.isArray\(p\.data\.steps\) \? p\.data : p\);/);
});

test('toutes les séances se replient sur une ligne — sauf celle en cours', () => {
    const SRC = sansCommentaires(lire('js/ui/espaceClasses.js'));
    assert.match(SRC, /const estFaite = \(s\) => !!\(s && s\.faite && s\.faite\.eleves > 0\);/);
    // « MÊME LES SÉANCES NON FAITES, REPLIE LES » : seule celle en cours
    // garde sa carte — c'est sur elle qu'on règle l'heure.
    assert.match(SRC, /const enCoursCarte = liste\.filter\(s => s\.pathId === impose && !s\.pour\);/);
    // DEPUIS LA REMARQUE 218, sa carte est dans le bloc « En direct », sous
    // « Modifier cette séance » : un seul endroit pour la séance du jour.
    assert.match(SRC, /<summary>Modifier cette séance<\/summary>\$\{carteDeSeance\(enCours, impose\)\}/);
    assert.match(SRC, /aFaire\.map\(s => ligneDeSeance\(s, impose\)\)/);
    assert.match(SRC, /faites\.map\(s => ligneDeSeance\(s, impose\)\)/);
    assert.doesNotMatch(SRC, /aFaire\.map\(s => carteDeSeance/, 'une séance à faire ne reprend pas sa carte');
    // REPLIÉE, PAS RETIRÉE : la ligne se déplie sur la carte entière.
    const i = SRC.indexOf('function ligneDeSeance(s, impose)');
    const corps = SRC.slice(i, SRC.indexOf('\n}', i));
    assert.match(corps, /<details class="ec-faite-plis">/);
    assert.match(corps, /\$\{carteDeSeance\(s, impose\)\}/);
    // « BILAN » MÈNE AU TABLEAU DE CETTE SÉANCE.
    assert.match(corps, /data-onglet="bilans" data-voir-seance=/);
    // « bilan » seulement pour une séance faite : ailleurs, le tableau serait vide.
    assert.match(corps, /\$\{estFaite\(s\) && \(s\.exercices \|\| \[\]\)\.length \?/);
    assert.match(SRC, /if \(d\.voirSeance\) \{ vue\.sousBilan = 'seance'; vue\.seanceDetail = d\.voirSeance; \}/);
    // Et le serveur le dit : la liste porte `faite`.
    const API = lire('api/index.php');
    assert.match(API, /'faite'\s*=> quiAFaitLaSeance\(\$travaux,/);
});

test('dépliée, la carte garde « mettre en cours »', () => {
    const CSS = lire('css/ui.css');
    assert.doesNotMatch(CSS, /\.ec-faite-plis \.ec-seance-haut \{ display: none; \}/,
        'cacher toute la tête cacherait « mettre en cours », qui y vit');
    assert.match(CSS, /\.ec-faite-plis \.ec-seance-haut > b,/);
});

// REMARQUE 219 — Rémy, devant la v1448 : « c'est pas clair et la mise en page
// se casse, fais mieux en maquette d'abord », puis « oui » à la maquette v2.
test('les réglages de la séance en direct sont des pastilles qui disent leur état, en bulles par-dessus', () => {
    const SRC = sansCommentaires(lire('js/ui/espaceClasses.js'));
    const i = SRC.indexOf('function seancesHtml(');
    const corps = SRC.slice(i, SRC.indexOf('\nfunction ', i + 10));
    assert.ok(!/Réglages ▾/.test(corps), 'plus de « Réglages ▾ » qui repousse tout le bloc');
    assert.match(corps, /bulle\('ecran',\s*`Plein écran chez les élèves : <b data-etat-ecran>/);
    assert.match(corps, /bulle\('profil',\s*`Profil fermé : <b data-etat-profil>/);
    assert.match(corps, /type="radio" name="profil-heure" value="1" data-profil-heure/);
    const CSS = lire('css/ui.css');
    assert.match(CSS, /\.ec-reglage-bulle \{\s*position: absolute;/, 'la bulle passe PAR-DESSUS, elle ne décale rien');
});

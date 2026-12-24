// STAR MULTI 3D — le jeu de Rémy, intégré, et sa mission de classe.
//
// Rémy, 4 décembre : « intègre moi cela et permet le multi joueur, toujours
// sur du calcul ».
//
// Ce que ces épreuves gardent :
//   · les calculs du jeu sont justes : un vaisseau « égal » vaut la cible, un
//     autre ne la vaut pas, une porte n'a qu'un bon résultat ;
//   · le jeu porté ne touche la page que par ce qu'il saura rendre (écouteurs,
//     boucle, son), et n'ouvre aucune fenêtre native ;
//   · chaque calcul remonte au carnet — une seule fois par erreur ;
//   · la mission de classe bat comme la course (quatre secondes), compte des
//     calculs justes, et rattrape les derniers points après la fin.
//
// Le chemin entier — le professeur lance, trois élèves volent, le même
// vainqueur à la fin — est mesuré par tools/sondeStarDeClasse.mjs.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import { MultiplicationMissionFactory } from '../js/games/starMultiMoteur.js';
import { getExerciseById } from '../js/data/catalog.js';
import { CODES_EXERCICES as CODES } from '../js/data/codesExercices.js';

const lire = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const MOTEUR = sansCommentaires(lire('js/games/starMultiMoteur.js'));
const ENVELOPPE = sansCommentaires(lire('js/games/starMulti.js'));
const methode = (src, debut) => {
    const i = src.indexOf(debut);
    assert.ok(i >= 0, `introuvable : ${debut}`);
    const j = src.indexOf('\n  }\n', i);
    return src.slice(i, j);
};

test('LES CALCULS DU JEU SONT JUSTES : trois cents escadrons et trois cents portes', () => {
    for (const tables of [[2, 3, 4, 5], [6, 7, 8, 9], [7], [2, 3, 4, 5, 6, 7, 8, 9, 10]]) {
        for (let i = 0; i < 300; i++) {
            const w = MultiplicationMissionFactory.createSquadronWave(tables, null, i % 5 === 0, i % 2 === 0);
            const p = w.targetValue;
            assert.ok(tables.includes(w.primaryFact.a), `table ${w.primaryFact.a} hors de ${tables}`);
            assert.ok(w.units.some((u) => u.isEqual), 'un escadron sans aucun vaisseau à abattre');
            for (const u of w.units) {
                const [a, b] = u.label.split(' × ').map(Number);
                assert.equal(a * b, u.value, `« ${u.label} » ne vaut pas ${u.value}`);
                assert.equal(u.isEqual, u.value === p, `« ${u.label} » = ${u.value}, cible ${p}, isEqual ${u.isEqual}`);
            }
            assert.equal(new Set(w.units.map((u) => u.label)).size, w.units.length, 'deux vaisseaux portent le même calcul');
            const g = MultiplicationMissionFactory.createGateWave(tables, null);
            assert.equal(g.portals.filter((x) => x.isCorrect).length, 1, 'une porte doit avoir un seul bon portail');
            assert.equal(g.portals.find((x) => x.isCorrect).value, g.primaryFact.a * g.primaryFact.b);
            assert.equal(new Set(g.portals.map((x) => x.value)).size, 3, 'deux portails portent le même nombre');
        }
    }
});

test('LE JEU PORTÉ NE TOUCHE LA PAGE QUE PAR CE QU\'IL SAIT RENDRE', () => {
    assert.doesNotMatch(MOTEUR, /\b(alert|confirm|prompt)\(/, 'une fenêtre native');
    assert.doesNotMatch(MOTEUR, /document\.(getElementById|querySelector)/, 'le jeu doit chercher dans SA racine, pas dans la page');
    assert.doesNotMatch(MOTEUR, /window\.addEventListener\(/, 'un écouteur de fenêtre qu\'on ne saura pas retirer');
    const arreter = methode(MOTEUR, '  arreter() {');
    assert.match(arreter, /cancelAnimationFrame\(this\.raf\)/);
    assert.match(arreter, /this\.detacheurs\.forEach/);
    assert.match(MOTEUR, /if \(!this\.arrete\) this\.raf = requestAnimationFrame\(step\);/, 'la boucle ne s\'arrête plus');
    // L'ENVELOPPE ARRÊTE LE MOTEUR EN PARTANT.
    assert.match(methode(ENVELOPPE.replace(/\n {4}/g, '\n  '), '  pause() {'), /this\.app\.arreter\(\)/);
    assert.match(ENVELOPPE, /attachShadow\(\{ mode: 'open' \}\)/, 'sans racine d\'ombre, les styles du jeu débordent sur le logiciel');
});

test('CHAQUE CALCUL REMONTE : vaisseau juste, vaisseau faux, porte juste et fausse, vaisseau laissé passer', () => {
    const dits = MOTEUR.match(/this\.dire\(\{ juste: (true|false), quoi: '(vaisseau|porte|manque)'/g) || [];
    assert.deepEqual(dits.map((d) => d.replace(/this\.dire\(\{ juste: /, '').replace(/, quoi: /, ' ')).sort(),
        ["false 'manque'", "false 'porte'", "false 'vaisseau'", "true 'porte'", "true 'vaisseau'"]);
    // LA NOVA PASSE LA PORTE TOUTE SEULE : ce n'est pas un calcul de l'élève.
    assert.match(MOTEUR, /if \(!viaNova\) \{\s*this\.dire\(\{ juste: true, quoi: 'porte'/);
    const rapporter = methode(ENVELOPPE.replace(/\n {4}/g, '\n  '), '  rapporter(r) {');
    assert.match(rapporter, /if \(this\.dejaDits\.has\(cle\)\) return;/, 'une rafale sur un faux vaisseau écrirait trois fois la même erreur');
    assert.match(rapporter, /if \(this\.classe\) return;/, 'la mission de classe ne s\'écrit pas au carnet');
    assert.match(rapporter, /silencieux: true/);
});

test('LE JEU EST AU CATALOGUE, AVEC SON CODE ET SON UNITÉ', () => {
    const e = getExerciseById('calc-star-multi');
    assert.ok(e, 'calc-star-multi absent du catalogue');
    assert.equal(e.activityId, 'star-multi');
    assert.equal(CODES['calc-star-multi'], 'XS');
    assert.match(lire('js/core/activities/index.js'), /\['star-multi', 'Star Multi 3D', 'starMulti', 'engineStarMulti', 'calcul', 20\]/);
});

test('LA DÉMONSTRATION NE TIRE QUE SUR LE VAISSEAU QU\'ELLE VISE', () => {
    assert.match(methode(MOTEUR, '  piloterSeul(dt) {'), /this\.lockedEnemyId === cible\.id/);
});

test('SUR UN TÉLÉPHONE, LA FOCALE SUIT LA LARGEUR, et la barre du bas passe sur deux lignes', () => {
    assert.match(MOTEUR, /FOV = 450 \* Math\.max\(0\.72, Math\.min\(1, this\.width \/ 820\)\);/);
    assert.match(lire('js/games/starMulti.js'), /@media \(max-width: 560px\) \{[\s\S]*#bottomDock \{ height: auto; max-height: none; flex-wrap: wrap;/);
});

test('LA MISSION DE CLASSE : le serveur la connaît, et rattrape les derniers points après la fin', () => {
    const jeu = lire('api/lib/jeu.php');
    assert.match(jeu, /const JEUX_DE_CLASSE = \['plateau', 'chat', 'ruee', 'pluie', 'kart', 'star'(, 'sprint')?(, 'micro')?(, 'lecon')?(, 'mot')?\];/);
    assert.match(jeu, /const JEUX_A_RATTRAPAGE = \['kart', 'star'(, 'sprint')?(, 'micro')?(, 'mot')?\];/);
    assert.match(jeu, /in_array\(\(\$classe\['jeu_type'\] \?\? ''\), JEUX_A_RATTRAPAGE, true\)/);
    assert.match(lire('api/index.php'), /'encore' => true, 'pions' => \$monde\['pions'\],\s*'scores' => \$monde\['scores'\],/,
        'sans les scores finals, deux tablettes ne liraient pas le même vainqueur');
});

test('LA MISSION BAT COMME LA COURSE : une seconde avant le départ, quatre ensuite', () => {
    const ui = sansCommentaires(lire('js/ui/jeuDeClasseUI.js'));
    assert.match(ui, /const EN_RESEAU = \['plateau', 'kart', 'star'(, 'sprint')?(, 'micro')?(, 'lecon')?(, 'mot')?\];/);
    const i = ui.indexOf('async function lancerLEscadron(j) {');
    const corps = ui.slice(i, ui.indexOf('\n}\n', i));
    assert.match(corps, /pasMs: \(\) => \(maPartie\.auDepart\(\) \? PAS_AUX_FEUX_MS : PAS_EN_COURSE_MS\)/);
    assert.match(corps, /surLaFin: \(\) => \{ if \(leFil\) leFil\.pousser\(\); \}/, 'les derniers points doivent partir sans attendre');
    assert.match(corps, /if \(!monde\.encore \|\| lectures >= 2 \|\| !ouverte\) clore\(\);/, 'après la fin, deux lectures et pas plus');
    assert.match(ENVELOPPE, /etatDeClasse\(\) \{\s*return \{ x: 0, y: 0, nombre: 0, points: this\.justes, malus: 0 \};/,
        'les points envoyés sont les calculs justes, rien d\'autre');
});

test('LE PUPITRE DU PROFESSEUR : l\'onglet, ses réglages, et ses deux boutons écoutés', () => {
    const src = sansCommentaires(lire('js/ui/espaceClasses.js'));
    // SA CARTE DANS LA GALERIE « JEUX DE CLASSE » (remarque 173) : depuis le
    // 14 décembre, Star Multi n'a plus d'onglet à lui.
    assert.match(src, /\{ outil: 'star', nom: 'Star Multi'/);
    assert.match(src, /\+ '\[data-star-go\], \[data-star-stop\],'/, 'un bouton dessiné que personne n\'écoute ne fait rien');
    assert.match(src, /lancerUnJeuDeClasse\(cid, 'star', Number\(lu\('\[data-star-duree\]', '180'\)\) \|\| 180,/);
});

test('LE BILAN DE CLASSE COMPTE LA PRÉCISION SUR LES DÉCISIONS, pas sur les tirs', () => {
    const fin = methode(ENVELOPPE.replace(/\n {4}/g, '\n  '), '  finDeLaClasse() {');
    assert.match(fin, /const decisions = this\.justes \+ this\.fautes;/);
    assert.match(fin, /q\('repAcc'\)\.textContent = decisions \?/);
});

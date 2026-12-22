// UNE ÉTAPE TIENT SUR UNE LIGNE, ET CELLE QU'ON CLIQUE S'OUVRE SUR PLACE.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY, 1er décembre, devant la liste de « Préparer » : « pareil pour le
// parcours on pourrait revoir les lignes qui sont hautes et toutes les infos ne
// sont pas utiles, tu me fais une maquette ». Devant les trois maquettes :
// « le B ». Et sur ce qu'il lit vraiment dans la liste — le niveau, le chapitre
// et la bande ; puis la durée de chaque étape — : « 2 non », « 3 non plus ».
//
// MESURÉ AVANT (tools/sondeLignesDuParcours.mjs, 1500 px) : 86 px par étape,
// 96 de l'une à la suivante, dix étapes en 960 px. APRÈS : 46 et 52.
//
// CE QUE CES ÉPREUVES GARDENT, et que la sonde ne peut pas garder à chaque
// commit : la ligne fermée ne porte que le titre, ce qu'on y a réglé, la règle,
// l'œil, la roue et le chevron ; le reste est dans le détail ; le clic sur la
// ligne ouvre l'étape et NON la fenêtre des réglages ; la case à cocher
// n'existe que pendant « Régler plusieurs étapes à la fois ».

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';

const lire = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const css = (p) => lire(p).replace(/\/\*[\s\S]*?\*\//g, '');
const B = sansCommentaires(lire('js/ui/builder.js'));

/** Le corps de `stepRow`, de sa déclaration à la fonction suivante du fichier. */
const LIGNE = (() => {
    const debut = B.indexOf('function stepRow(');
    const fin = B.indexOf('\nfunction ', debut + 10);
    assert.ok(debut > 0 && fin > debut, '`stepRow` est introuvable dans builder.js');
    return B.slice(debut, fin);
})();

test('LE CLIC SUR LA LIGNE OUVRE L\'ÉTAPE, PAS LA FENÊTRE DES RÉGLAGES', () => {
    assert.match(LIGNE, /row\.classList\.add\('path-step--exo'\);/);
    assert.match(LIGNE, /row\.onclick = \(\) => ouvrirEtape\(step\.stepId\);/);
    // La roue, elle, ouvre toujours les réglages — sur la ligne seulement
    // (remarque 215 : « y a pas un doublon dans les réglages »).
    assert.match(LIGNE, /props\.onclick = \(e\) => \{ e\.stopPropagation\(\); selectStep\(step\.stepId\); \};/);
});

test('LA LIGNE FERMÉE NE PORTE QUE L\'ŒIL, LA ROUE ET LE CHEVRON', () => {
    assert.match(LIGNE, /\[preview, props, toggle\]\.forEach\(b => head\.appendChild\(b\)\);/);
    // Ni corbeille, ni copie, ni flèches en icônes : ils sont ÉCRITS, dans le
    // détail. On ne lit que la partie de `stepRow` qui fait une étape
    // d'EXERCICE : le mot du professeur et l'étape introuvable, plus haut dans
    // la même fonction, gardent leur corbeille — ils n'ont pas de détail.
    const EXO = LIGNE.slice(LIGNE.indexOf("row.classList.add('path-step--exo');"));
    assert.deepEqual([...EXO.matchAll(/iconButton\([^,]+, ICONS\.(\w+)/g)].map(m => m[1]),
        ['eye', 'gear', 'chevron']);
});

test('LES GESTES SONT ÉCRITS, SANS REDIRE L\'ŒIL NI LA ROUE DE LA LIGNE — SAUF AU TÉLÉPHONE', () => {
    const mots = [...LIGNE.matchAll(/geste\('([^']+)'/g)].map(m => m[1]);
    assert.deepEqual(mots, ['Monter', 'Descendre', 'Aperçu', 'Réglages', 'Dupliquer', 'Lien', 'Supprimer']);
    // « Aperçu » et « Réglages » écrits ne se montrent QUE sous 820 px, là où
    // la ligne cache l'œil et la roue. Retirés des deux côtés le 17 décembre,
    // ils manquaient au téléphone : plus moyen de régler une étape (mesuré le
    // 21 décembre, tools/sondeMicroMathQuartier.mjs 390).
    assert.match(LIGNE, /apercuEcrit\.classList\.add\('path-geste--etroit'\);/);
    assert.match(LIGNE, /reglagesEcrits\.classList\.add\('path-geste--etroit'\);/);
    const M = css('css/modules.css');
    assert.match(M, /^\.path-geste--etroit \{ display: none; \}/m, 'au poste, le doublon reviendrait');
    const etroit = M.slice(M.indexOf('@media (max-width: 820px)', M.indexOf('.path-geste--etroit')));
    const bloc = etroit.slice(0, etroit.indexOf('\n}'));
    assert.match(bloc, /\.path-step-head > \.btn-icon:not\(\.path-step-toggle\) \{ display: none; \}/);
    assert.match(bloc, /\.path-geste--etroit \{ display: inline-flex; \}/, 'au téléphone, ni roue ni « Réglages »');
    assert.ok(!/pstep-duree/.test(LIGNE), 'la durée est déjà sur la ligne, à côté du ✔');
    // `data-sens` : `deplacerEtape` rend le clavier à la flèche qu'on vient d'employer.
    assert.match(LIGNE, /monter\.dataset\.sens = 'haut';/);
    assert.match(LIGNE, /descendre\.dataset\.sens = 'bas';/);
    assert.match(B, /rangee\.querySelector\(`\[data-sens="\$\{sens < 0 \? 'haut' : 'bas'\}"\]`\)/);
});

test('NIVEAU, CHAPITRE, DURÉE ET BANDE SONT DANS LE DÉTAIL', () => {
    // « 2 non », « 3 non plus » : la seconde ligne d'hier est le détail d'aujourd'hui.
    assert.match(LIGNE, /detail\.appendChild\(dessous\);/);
    assert.match(LIGNE, /row\.appendChild\(head\);\s*row\.appendChild\(detail\);/);
    assert.ok(!/row\.appendChild\(dessous\)/.test(LIGNE), 'la seconde ligne est revenue sous chaque étape');
    const M = css('css/modules.css');
    assert.match(M, /\.path-step-detail \{ display: none; \}/);
    assert.match(M, /\.path-step--ouvert > \.path-step-detail \{\s*display: flex;/);
});

test('CE QU\'ON A RÉGLÉ RESTE SUR LA LIGNE', () => {
    // C'est la seule chose de la ligne que le professeur a décidée lui-même :
    // mesuré en octobre, une étape réglée et une étape intacte se lisaient
    // caractère pour caractère pareil.
    assert.match(LIGNE, /pastille\.className = 'pstep-regle';/);
    // Entre le titre et la durée depuis la remarque 224 : la durée garde sa
    // colonne, la pastille prend la place libre.
    assert.match(LIGNE, /head\.insertBefore\(pastille, temps\.parentNode === head \? temps : rule\);/);
});

test('UNE SEULE ÉTAPE OUVERTE, ET ELLE LE RESTE QUAND LA LISTE SE REDESSINE', () => {
    const debut = B.indexOf('function ouvrirEtape(');
    const corps = B.slice(debut, B.indexOf('\n}\n', debut));
    assert.match(corps, /etapeOuverte = etapeOuverte === stepId \? null : stepId;/);
    assert.match(corps, /el\.classList\.toggle\('path-step--ouvert', ouvert\);/);
    assert.match(corps, /chevron\.setAttribute\('aria-expanded', String\(ouvert\)\);/);
    // Redessinée (on vient de la monter d'un cran), la ligne se rouvre.
    assert.match(LIGNE, /if \(step\.stepId === etapeOuverte\) row\.classList\.add\('path-step--ouvert'\);/);
    // Supprimée, elle ne laisse pas une étape fantôme ouverte.
    assert.match(B, /if \(etapeOuverte === stepId\) etapeOuverte = null;/);
});

test('LA CASE À COCHER N\'EXISTE QUE PENDANT « Régler plusieurs étapes à la fois »', () => {
    const M = css('css/modules.css');
    assert.match(M, /\.path-step-case \{ display: none; \}/);
    assert.match(M, /\.path-container--cocher \.path-step-case \{ display: block; \}/);
    assert.match(B, /pathBox\.classList\.toggle\('path-container--cocher', modeCocher\);/);
    assert.match(B, /armer\.onclick = \(\) => \{ modeCocher = true; majBarreSelection\(\); \};/);
    // Une case cochée arme le mode ; la dernière décochée ne le désarme pas.
    assert.match(B, /if \(coches\.size\) modeCocher = true;/);
    assert.match(B, /finir\.onclick = \(\) => \{ modeCocher = false;/);
});

test('LA LIGNE EST BASSE, ET SES CIBLES RESTENT À PORTÉE DE DOIGT', () => {
    const M = css('css/modules.css');
    assert.match(M, /\.path-step--exo \{ padding: 2px 6px 2px 12px;/);
    assert.match(M, /\.path-step--exo \.path-step-head > \.btn-icon \{\s*width: 40px; height: 40px;/);
    assert.match(M, /\.path-geste \{[^}]*min-height: 40px;/);
    // Sur un écran étroit, l'œil et la roue rendent leur place au titre : le
    // détail les porte écrits.
    assert.match(M, /\.path-step--exo \.path-step-head > \.btn-icon:not\(\.path-step-toggle\) \{ display: none; \}/);
});

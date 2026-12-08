// LES ZÉROS AJOUTÉS ET LA LOUPE QU'ON SORT (remarques 122 et 127).
//
// Rémy, 8 décembre : « Pour graduer un axe, les élèves galèrent. Par exemple
// pour le 0,01 entre 6,5 et 6,6, on peut leur dire de rajouter un 0. […] après
// une erreur ou une longue attente rajouter les 0 (en rouge clignotant) » ;
// « Pour l'axe au centième, ce serait cool de pouvoir sortir une loupe ».
//
// La mesure en jouant, au téléphone et au poste : `node tools/axesZerosEtLoupe.mjs`.
// Cette épreuve garde les règles : où sont les zéros, quand ils sortent, ce
// que dit l'indice, et les crochets de la loupe.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires, sansCommentairesCss } from './helpers.mjs';
import { makeRng } from '../js/core/ids.js';
import { nombreAvecZeros } from '../js/core/figures.js';
import { graduerAxeGenerator } from '../js/core/generators/graduerAxe.js';
import { lireAuCentiemeGenerator } from '../js/core/generators/lireAuCentieme.js';
import { graduationsGenerator } from '../js/core/generators/graduations.js';
import { armerLesZeros, ATTENTE_ZEROS, CLASSE_ZEROS } from '../js/core/activities/zerosAjoutes.js';

const lire = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const zerosDe = (html) => [...String(html).matchAll(/<tspan class="ax-zero" display="none">([^<]*)<\/tspan>/g)].map(m => m[1]);
const dormir = (ms) => new Promise(r => setTimeout(r, ms));

test('LE ZÉRO QUI MANQUE, ET RIEN DE PLUS', () => {
    assert.deepEqual(zerosDe(nombreAvecZeros('6,5', 2)), ['0'], '6,5 → 6,50');
    assert.deepEqual(zerosDe(nombreAvecZeros('8', 2)), [',00'], '8 → 8,00');
    assert.deepEqual(zerosDe(nombreAvecZeros('3,5', 3)), ['00']);
    assert.equal(nombreAvecZeros('4,1', 1), '4,1', 'rien ne manque');
    assert.equal(nombreAvecZeros('7', 0), '7', 'une réponse entière');
    assert.equal(nombreAvecZeros('A', 2), 'A', 'une lettre n\'est pas un nombre');
    // LE NOMBRE COURT RESTE DEVANT : c'est lui qu'on lit tant que l'élève va bien.
    assert.ok(nombreAvecZeros('6,5', 2).startsWith('6,5<tspan'));
});

test('« GRADUER UN AXE » PORTE SES ZÉROS, CACHÉS, À TOUTES LES MARCHES', () => {
    for (const [marche, attendu] of [['dixiemes', ',0'], ['centiemes', '0'], ['milliemes', '0']]) {
        for (let i = 0; i < 12; i++) {
            const it = graduerAxeGenerator.generate({ marches: [marche] },
                { rng: makeRng(`za-${marche}-${i}`), index: 0, total: 3 });
            const z = zerosDe(it.prompt.html);
            assert.equal(z.length, 2, `${marche} : les deux bouts`);
            // Un bout entier des centièmes (« 9 » après 8,9) en prend deux.
            assert.ok(z.every(x => x.endsWith(attendu.slice(-1))), `${marche} : ${z}`);
        }
    }
});

test('L\'INDICE DIT LE GESTE DU ZÉRO, SANS REMPLIR UNE CASE', () => {
    for (let i = 0; i < 40; i++) {
        const it = graduerAxeGenerator.generate({ marches: ['centiemes'] },
            { rng: makeRng(`zi-${i}`), index: 0, total: 3 });
        const h = it.hints[0];
        const long = (v) => v.toFixed(2).replace('.', ',');
        assert.match(h, /deux chiffres après la virgule/);
        assert.ok(h.includes(long(it.meta.debut)) && h.includes(long(it.meta.fin)), h);
        // UNE CASE PEUT TOMBER AU DEUXIÈME CRAN : l'indice ne liste donc pas
        // les premiers nombres de l'axe.
        for (const v of it.meta.valeurs) {
            assert.ok(!h.includes(long(v)), `l'indice donne une case : ${long(v)} — ${h}`);
        }
    }
});

test('LES AUTRES AXES DÉCIMAUX AUSSI : la loupe sur la droite, l\'axe au centième', () => {
    const g = graduationsGenerator.generate({ marches: ['centiemes'] }, { rng: makeRng('zg'), index: 0, total: 3 });
    assert.equal(zerosDe(g.prompt.html).length, 2, 'La Loupe sur la Droite');
    const c = lireAuCentiemeGenerator.generate({ marches: ['reperes'] }, { rng: makeRng('zc'), index: 0, total: 3 });
    assert.equal(zerosDe(c.prompt.html).length, 2, 'L\'Axe au Centième : les deux bouts');
    // ET L'INDICE QUI ÉCRIT LES DIXIÈMES : 8,4 → 8,40, là où l'on compte.
    assert.equal(zerosDe(c.schemas[0]).length, 11, 'les neuf dixièmes et les deux bouts');
    const pose = sansCommentaires(lire('js/core/activities/poserLaLoupe.js'));
    assert.match(pose, /nombre: \(c\) => fr\(e \+ c \/ 100, 1\),\s*rang: 2/, 'Pose la Loupe');
});

test('QUAND : UNE ERREUR, TOUT DE SUITE ; TRENTE SECONDES, TOUTES SEULES', async () => {
    assert.equal(ATTENTE_ZEROS, 30000);
    const faux = (connecte = true) => {
        const classes = new Set();
        return { isConnected: connecte, querySelector: () => ({}),
            classList: { add: (c) => classes.add(c), contains: (c) => classes.has(c) }, classes };
    };
    const a = faux();
    const za = armerLesZeros(a, { attente: 20 });
    assert.equal(za.montres(), false, 'pas avant');
    za.erreur();
    assert.ok(a.classes.has(CLASSE_ZEROS), 'une erreur les montre');

    const b = faux();
    armerLesZeros(b, { attente: 20 });
    await dormir(60);
    assert.ok(b.classes.has(CLASSE_ZEROS), 'l\'attente les montre');

    // LA QUESTION D'AVANT NE MONTRE PAS LES ZÉROS DE LA SUIVANTE.
    const c = faux(false);
    armerLesZeros(c, { attente: 20 });
    await dormir(60);
    assert.equal(c.classes.size, 0, 'une question partie ne reçoit rien');

    // SANS ZÉRO À AJOUTER, RIEN N'EST ARMÉ.
    const d = { ...faux(), querySelector: () => null };
    assert.equal(armerLesZeros(d, { attente: 20 }).montres(), false);
});

test('LES ACTIVITÉS LES BRANCHENT : le pavé (deux façons de répondre) et Pose la Loupe', () => {
    const pave = sansCommentaires(lire('js/core/activities/numeric.js'));
    assert.equal((pave.match(/if \(!result\.correct && zeros\) zeros\.erreur\(\);/g) || []).length, 2,
        'les propositions ET le pavé');
    assert.match(pave, /zeros = session\.isDemo \? null : armerLesZeros\(container\.querySelector\('\.numpad-layout'\)\)/);
    const pose = sansCommentaires(lire('js/core/activities/poserLaLoupe.js'));
    // APRÈS le premier dessin : c'est lui qui pose les zéros sous le verre.
    assert.match(pose, /peindre\(\);\s*zeros = armerLesZeros\(container\.querySelector\('\.lp-layout'\)\);/);
    assert.match(pose, /if \(!result\.correct && zeros\) zeros\.erreur\(\);/);
});

test('EN ROUGE, TROIS CLIGNOTEMENTS, ET RIEN POUR QUI A COUPÉ LES ANIMATIONS', () => {
    const css = sansCommentairesCss(lire('css/modules.css'));
    const i = css.indexOf('.ax-zeros-montres .ax-zero {');
    assert.ok(i > 0);
    const regle = css.slice(i, css.indexOf('}', i));
    assert.match(regle, /display: inline/);
    assert.match(regle, /fill: var\(--danger-texte\)/);
    assert.match(regle, /animation: ax-zero-clignote [^;]* 3;/);
    assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{ \.ax-zeros-montres \.ax-zero \{ animation: none; \} \}/);
});

test('LE VERRE DE « POSE LA LOUPE » GARDE SES ZÉROS DEDANS', () => {
    // MESURÉ : « 6,2 » devenu « 6,20 » se recentrait et sortait du verre.
    const f = sansCommentaires(lire('js/core/figures.js'));
    assert.match(f, /rang > 0 && LARGE \/ 2 - Math\.abs\(place\) < 40/);
});

test('LA LOUPE QU\'ON SORT : déclarée par l\'axe au centième, posée sur le dessin', () => {
    const it = lireAuCentiemeGenerator.generate({ marches: ['reperes'] }, { rng: makeRng('zl'), index: 0, total: 3 });
    assert.deepEqual(it.meta.outils.map(o => [o.id, !!o.loupe]), [['loupe', true]]);
    const outils = sansCommentaires(lire('js/core/activities/outils.js'));
    assert.match(outils, /if \(outils\[Number\(btn\.dataset\.outilI\)\]\.loupe\) \{ brancherLaLoupe\(container, btn\); return; \}/);
    const loupe = sansCommentaires(lire('js/core/activities/loupeVolante.js'));
    // LA COPIE NE DOUBLE PAS LES CASES : le pavé compte les [data-trou].
    assert.match(loupe, /querySelectorAll\('\[data-trou\]'\)\.forEach\(t => t\.removeAttribute\('data-trou'\)\)/);
    // LA TAILLE EN STYLE : les règles des figures battent les attributs.
    assert.match(loupe, /copie\.style\.width = /);
    // LE VERRE RESTE DANS L'ÉCRAN, ET SE REPLACE QUAND LA PAGE BOUGE.
    assert.match(loupe, /document\.documentElement\.clientWidth/);
    assert.match(loupe, /new ResizeObserver/);
    // UNE LOUPE SORTIE LE RESTE À LA QUESTION SUIVANTE.
    assert.match(loupe, /if \(sorties\.has\(container\) && !poser\(container\)\) sorties\.delete\(container\);/);
});

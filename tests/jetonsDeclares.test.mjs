// UN JETON DE COULEUR EMPLOYÉ DOIT ÊTRE DÉCLARÉ.
//
// Balayage de décembre (docs/audit-2026-12.md, ligne E1) : vingt-deux jetons
// étaient employés sans être déclarés nulle part. Un `var(--x)` inconnu ne
// lève aucune erreur, il vaut RIEN — les traits de cote des aires et des
// volumes (`stroke: var(--text-soft)`) étaient invisibles dans les cinq thèmes.
// Et un jeton inconnu muni d'un repli écrit pour le thème clair restait clair
// en sombre : `var(--primary-soft, #eceafd)` donnait 1,69 de contraste.
//
// Cette épreuve recense tout `var(--x)` des feuilles, des jeux et de la page,
// et tout `--x:` déclaré, et exige que les deux listes se recouvrent — sauf
// les JETONS LOCAUX ci-dessous, crochets qu'un composant offre à son propre
// code, toujours munis d'un repli.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const LOCAUX = {
    '--bulle-fond': 'la bulle du robot, qu\'un écran peut teinter ; repli sur --text-main',
    '--bulle-texte': 'idem, l\'encre de la bulle ; repli sur --bg-panel',
    '--cd-marge': 'la marge de la Chute des Décimaux, réglable par l\'écran qui la monte',
    '--cfg-part': 'la part d\'un palier dans la barre des réglages, posée en ligne par le code',
    '--fb-retard': 'le délai d\'apparition d\'une carte, posé carte par carte',
    '--fort-text-main': 'une teinte d\'un style foncée par le curseur de contraste, posée par js/ui/affichage.js ; repli sur celle du style',
    '--fort-text-muted': 'une teinte d\'un style foncée par le curseur de contraste, posée par js/ui/affichage.js ; repli sur celle du style',
    '--fort-text-sidebar': 'une teinte d\'un style foncée par le curseur de contraste, posée par js/ui/affichage.js ; repli sur celle du style',
    '--fort-text-sidebar-muted': 'une teinte d\'un style foncée par le curseur de contraste, posée par js/ui/affichage.js ; repli sur celle du style',
    '--fort-border': 'une teinte d\'un style foncée par le curseur de contraste, posée par js/ui/affichage.js ; repli sur celle du style',
    '--fort-border-sidebar': 'une teinte d\'un style foncée par le curseur de contraste, posée par js/ui/affichage.js ; repli sur celle du style',
    '--qd-bande': 'la bande des quadrilatères, teinte propre au jeu',
    '--tu-liquide': 'l\'eau des tuyaux, teinte propre au jeu',
    '--vp-haut': 'la hauteur d\'une figure d\'aperçu, posée par l\'écran qui la montre'
};

function fichiers() {
    const out = [];
    const parcourir = (d) => {
        for (const f of readdirSync(d)) {
            const p = join(d, f);
            if (statSync(p).isDirectory()) { if (!/vendor|tmp/.test(p)) parcourir(p); }
            else if (/\.(css|js|html)$/.test(f)) out.push(p);
        }
    };
    parcourir('css'); parcourir('js');
    out.push('index.html');
    return out;
}

test('E1 — tout jeton employé est déclaré (sauf les crochets locaux, nommés)', () => {
    const emplois = new Map(), declares = new Set();
    for (const f of fichiers()) {
        const s = readFileSync(f, 'utf8');
        for (const m of s.matchAll(/var\(\s*(--[\w-]+)/g)) {
            if (!emplois.has(m[1])) emplois.set(m[1], f);
        }
        for (const m of s.matchAll(/(--[\w-]+)\s*:/g)) declares.add(m[1]);
        for (const m of s.matchAll(/setProperty\(\s*['"`](--[\w-]+)/g)) declares.add(m[1]);
    }
    const manquants = [...emplois.keys()].filter(k => !declares.has(k) && !LOCAUX[k])
        .map(k => `${k} (dans ${emplois.get(k)})`);
    assert.deepEqual(manquants, [], 'jetons employés sans être déclarés');
});

test('E1 — les deux jetons qui se voyaient : --text-soft et --primary-soft suivent le thème', () => {
    const base = readFileSync('css/base.css', 'utf8');
    assert.match(base, /--text-soft:\s*var\(--text-muted\)/);
    assert.match(base, /--primary-soft:\s*color-mix\(in srgb, var\(--primary\)/);
});

test('E2 — le nom de la barre garde sa graisse : le bouton n\'hérite que de la famille', () => {
    // `font: inherit` sur `#top-navbar button.title` remettait « AtoutMath »
    // en 400 / 16 px (balayage de décembre, ligne E2).
    const ui = readFileSync('css/ui.css', 'utf8');
    const i = ui.indexOf('#top-navbar button.title {');
    assert.ok(i > 0, 'la règle du bouton-titre a disparu');
    const regle = ui.slice(i, ui.indexOf('}', i));
    assert.doesNotMatch(regle, /font:\s*inherit/, 'le bouton-titre écrase encore la graisse et la taille');
    assert.match(regle, /font-family:\s*inherit/);
});

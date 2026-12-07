// LES DÉFAUTS « MINEUR » DU BALAYAGE DE DÉCEMBRE (docs/audit-2026-12.md).
//
// Rémy, 7 décembre : « tu corriges tous les mineurs » (remarque 100).
// Chaque épreuve garde un défaut vu au navigateur par un auditeur, rejoué par
// un vérificateur, remesuré après correction, et a été vue tomber avec ce
// défaut remis.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentairesCss as sansCommentaires } from './helpers.mjs';
// UNE FEUILLE DE STYLE SE LIT AVEC SON OUTIL : voir `sansCommentairesCss`,
// l'autre jette toutes les règles écrites sur un `#identifiant`.

const lire = (f) => readFileSync(f, 'utf8');
/** Le corps d'une règle CSS, à son sélecteur exact (le premier trouvé). */
const regle = (css, selecteur) => {
    const i = css.indexOf(`${selecteur} {`);
    return i < 0 ? null : css.slice(i, css.indexOf('}', i) + 1);
};

test('E10 — le thème sombre prévient le navigateur : les cases à cocher ne restent pas blanches', () => {
    const css = sansCommentaires(lire('css/base.css'));
    assert.match(regle(css, ':root[data-theme="dark"]') || '', /color-scheme: dark;/);
});

test('E11 — un seul anneau de foyer par défaut, et aucun autour du plateau entier', () => {
    const css = sansCommentaires(lire('css/base.css'));
    assert.match(css, /:where\(:focus-visible\) \{ outline: 3px solid var\(--primary\); outline-offset: 2px; \}/);
    assert.match(css, /\.canvas-area\[tabindex="-1"\]:focus \{ outline: none; \}/,
        'le plateau reprend l\'anneau noir du navigateur après une frappe');
});

test('E12 — au téléphone, quatre rangées tiennent', () => {
    const ui = sansCommentaires(lire('css/ui.css'));
    // Le bloc du téléphone de l'espace de classe : celui qui pose les marges
    // de 15 px (la feuille a huit blocs « max-width: 560px »).
    const i = ui.indexOf('.ec-tete, .ec-onglets, .ec-corps, .ec-grille, .ec-pied, .ec-alerte {');
    assert.ok(i > 0);
    const tel = ui.slice(i, i + 900);
    assert.match(tel, /\.ec-onglet \{ padding-left: 9px; padding-right: 9px; \}/, '« Les élèves » recoupé au bord');
    assert.match(tel, /\.ec-sous \.ec-code--petit \+ \.ec-sous-sep \{ display: none; \}/, 'un « · » ouvre la ligne');
    assert.doesNotMatch(ui, /\.ec-code, \.ec-alarme-qui \{ min-height: 44px; \}/, 'le code, qui n\'est plus un bouton, reprend 44 px');
    const comp = sansCommentaires(lire('css/components.css'));
    assert.match(comp, /@media \(max-width: 520px\) \{\s*\.prof-onglets \{ display: grid; grid-template-columns: 1fr 1fr; \}/,
        '« Badges » seul sous trois onglets');
    assert.match(comp, /@media \(max-width: 420px\) \{\s*#btn-new-path \{ margin-left: 4px; \}/,
        '« Donner ce parcours » seul sur sa rangée');
});

test('E13 — au téléphone, un calcul mental n\'est plus plus petit que ses réponses', () => {
    const css = sansCommentaires(lire('css/games.css'));
    const base = regle(css, '.game-question') || '';
    assert.match(base, /font-size: clamp\(1\.3rem, min\(10cqw, 9cqh, 5\.4vw \+ 14px\), 2\.9rem\)/);
});

test('D13 — le direct écrit le nom de l\'exercice dans la police de tout le reste', () => {
    const css = sansCommentaires(lire('css/ui.css'));
    assert.doesNotMatch(regle(css, '.ec-exo') || 'absente', /monospace/);
});

test('E8 (suite) — « Nouveau profil » porte un dessin, pas ➕', () => {
    const html = lire('index.html').replace(/<!--[\s\S]*?-->/g, '');
    assert.doesNotMatch(html, /➕/u);
});

test('F4 — une case de fraction marquée fausse se réécrit à la touche suivante', async () => {
    const { sansCommentaires: sansCommentairesJs } = await import('./helpers.mjs');
    const src = sansCommentairesJs(lire('js/core/activities/fractionsPose.js'));
    const debut = src.indexOf('function taper(k)');
    const corps = src.slice(debut, src.indexOf('\n    }', debut));
    assert.match(corps, /classList\.contains\('fa-case--faux'\)/, 'la touche ne regarde plus si la case est marquée fausse');
    assert.match(corps, /else if \(marqueeFausse\) poser\(choisie, k\);/, '« 16 » puis 8 redonne « 168 »');
});

test('F5 — la copie d\'automatismes porte des pastilles qui mènent aux questions', async () => {
    const { sansCommentaires: sansCommentairesJs } = await import('./helpers.mjs');
    const src = sansCommentairesJs(lire('js/core/activities/epreuveAutomatismes.js'));
    const tete = src.slice(src.indexOf('<div class="au-tete">'), src.indexOf('<div class="au-feuille">'));
    assert.match(tete, /data-aller="\$\{i\}"/, 'plus de pastilles dans l\'en-tête qui reste en haut');
    assert.match(src, /querySelectorAll\('\[data-aller\]'\)\.forEach\(p => \{\s*p\.addEventListener\('click'/,
        'les pastilles ne mènent plus nulle part');
    assert.match(src, /classList\.toggle\('au-pastille--faite', remplie\(i\)\)/, 'les pastilles ne disent plus ce qui est rempli');
});

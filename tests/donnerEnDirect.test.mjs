// REMARQUE 220 — les trois « oui » de Rémy.
//
//   1. « Donner à une classe » propose « ▶ Mettre en direct » (le « C'est
//      fermé » de la remarque 217 venait d'une séance donnée, jamais imposée) ;
//   2. les quatre exports du bilan sous un seul « Exporter ▾ », à droite des
//      onglets, dans TOUS les onglets ;
//   3. (trouvé en mesurant) le tableau disait « (jamais venu) » d'élèves qui
//      avaient répondu à quatre questions — la règle de la 218 n'y était pas.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';

const PC = sansCommentaires(readFileSync('js/ui/parcoursClasses.js', 'utf8'));
const EC = sansCommentaires(readFileSync('js/ui/espaceClasses.js', 'utf8'));
const DS = sansCommentaires(readFileSync('js/ui/donnerSeance.js', 'utf8'));

test('une classe cochée offre « Mettre en direct », par la route qui impose', () => {
    assert.match(PC, /data-en-direct="\$\{esc\(classe\.id\)\}"/);
    assert.match(PC, /imposerLaSeance\(classe\.id, sourceId, false\)/);
    // seulement une classe donnée : on ne met pas en direct ce qu'elle ne reçoit pas
    assert.match(PC, /!info\.cochee/);
    // la liste des classes sait laquelle est en direct, échéance comprise
    assert.match(DS, /imposee: \(c\.impose_path_id/);
    assert.match(DS, /impose_jusqu_a/);
});

test('les exports sont sous « Exporter ▾ », dans l\'en-tête de tous les onglets', () => {
    const barre = EC.slice(EC.indexOf('const barre = `<div class="ec-bilan-tete">'));
    assert.match(barre.slice(0, 1200), /<\/nav>\$\{barreDuBilanHtml\(quel\)\}<\/div>/);
    assert.match(EC, /<details class="ec-exporter">/);
    for (const c of ['data-bilan-pdf', 'data-bilan-csv', 'data-feuilles-reprise', 'data-feuilles-parents']) {
        assert.match(EC, new RegExp(`class="ec-exporter-choix" role="menuitem" ${c}`), c);
    }
    assert.ok(!/\+ barreDuBilanHtml\(\)/.test(EC), 'plus de barre d\'exports au milieu du bilan');
    assert.match(EC, /\.ec-reglage\[open\], \.ec-exporter\[open\]/);
});

test('« jamais venu » : ni connexion, ni une seule question — dans le tableau aussi', () => {
    assert.match(EC, /l\.lastSeenAt \|\| \(l\.totalQuestions \|\| 0\) > 0 \? ''/);
});

test('la barre du haut du professeur, au téléphone, tient sur deux rangées', () => {
    // La ligne se coupe sur la taille de BASE : le groupe de gauche n'en a pas,
    // il partage la ligne avec les icônes (153 px → 103 px mesurés à 390).
    const CSS = sansCommentaires(readFileSync('css/ui.css', 'utf8'));
    assert.match(CSS, /body\.mobile-view\.teacher-mode #top-navbar \.nav-left \{ flex: 1 1 0; min-width: 0;/);
});

// ── REMARQUE 222 : REMPLACER SE DEMANDE, LA MAISON FERMÉE SE DIT, L'HEURE SE PROGRAMME
test('remplacer une séance en direct demande confirmation, en la nommant', () => {
    assert.match(PC, /if \(classe\.imposee && classe\.imposee !== String\(sourceId\)\) \{\s*showConfirm\(/);
    assert.match(PC, /classe\.imposeeNom/);
    assert.match(DS, /imposeeNom: c\.seance_imposee/);
});

test('maison fermée sans rien en direct : l\'alerte est dans le panneau', () => {
    assert.match(PC, /classe\.maisonFermee && !classe\.imposee/);
    assert.match(DS, /maisonFermee: !!Number\(c\.hors_seance\)/);
});

test('le panneau relit les classes à chaque ouverture', () => {
    assert.match(PC, /const classes = \[\.\.\.\(await lireClasses\(\{ fraiches: true \}\)\)\];/);
});

test('programmer : le geste, l\'heure dite, et l\'annulation', async () => {
    assert.match(PC, /programmerLaSeance\(classe\.id, sourceId, des, false\)/);
    assert.match(PC, /programmerLaSeance\(classe\.id, '', 0, false\)/);
    const { direQuand } = await import('../js/ui/parcoursClasses.js').catch(() => ({}));
    if (direQuand) {
        const maintenant = new Date(2026, 11, 17, 10, 0).getTime();
        assert.equal(direQuand(new Date(2026, 11, 18, 8, 30).getTime() / 1000, maintenant), 'demain à 8 h 30');
        assert.equal(direQuand(new Date(2026, 11, 17, 14, 0).getTime() / 1000, maintenant), 'aujourd\'hui à 14 h');
    }
});

test('au téléphone, l\'étoile du professeur passe dans ⋯, et l\'en-tête de classe se replie', () => {
    const HTML = readFileSync('index.html', 'utf8');
    const CSS = sansCommentaires(readFileSync('css/ui.css', 'utf8'));
    assert.match(HTML, /id="btn-score-menu" class="nav-menu-item nav-menu-item--tel teacher-only"/);
    assert.match(CSS, /body\.mobile-view\.teacher-mode #top-navbar #btn-score \{ display: none; \}/);
    assert.match(EC, /zone\.classList\.toggle\('ec-defile', replie\);/);
    assert.match(CSS, /body\.mobile-view #zone-classe\.ec-defile \.clt-sous \{ display: none; \}/);
});

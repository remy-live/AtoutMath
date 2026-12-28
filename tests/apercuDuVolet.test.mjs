// L'APERÇU VIVANT DU VOLET « L'ÉTAPE » (remarque 220).
//
// Rémy, capture de l'aperçu épinglé du catalogue : « tu as déjà qqch qui donne
// l'aperçu, c'est ça que je veux voir à droite quand on clique sur l'exercice
// mais en petit et on peut passer les questions ». L'épreuve garde :
//   · le MÊME moteur que l'aperçu du catalogue et des réglages (`launchPreview`),
//     avec les réglages de l'étape, `depuis` et `nbItems` ;
//   · un VRAI écran (1024 × 640, `.canvas-area`) réduit d'un bloc — « comme si
//     on voyait en petit un écran plus grand » ;
//   · la forme de CHAQUE question (QCM 2, QCM 4, clavier) que dit la grille
//     des réglages — « que ça respecte les réglages » ;
//   · ‹ et « Question suivante » qui changent de question ;
//   · un cadre qui survit au redessin du volet tant que l'étape ne change pas ;
//   · un jeu qu'on arrête quand on replie le volet.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { regleCss, sansCommentaires } from './helpers.mjs';

const B = sansCommentaires(readFileSync('js/ui/builder.js', 'utf8'));
const corps = (nom) => {
    const i = B.indexOf(`function ${nom}(`);
    assert.ok(i >= 0, nom);
    return B.slice(i, B.indexOf('\nfunction ', i + 10));
};

test('le volet monte l\'exercice par launchPreview, à la question choisie', () => {
    const m = corps('monterLApercuDuVolet');
    assert.match(m, /launchPreview\(exo, toile, pourLApercu,\s*\{ muet: true, depuis: rang, nbItems: total \}\)/);
    // la forme de la question, imposée pour elle seule, comme l'onglet Aperçu
    assert.match(m, /grilleDeLApercu\(exo, params, total/);
    assert.match(m, /const pourLApercu = col && col\.cle\s*\? \{ \.\.\.params, repartition: `\$\{total\}:\$\{col\.cle\}`, frise: 'exercice'/);
    // un écran de vraie taille, réduit d'UN facteur
    assert.match(m, /toile\.style\.width = `\$\{e\.l\}px`/);
    assert.match(m, /scale\(\$\{ech\}\)/);
    assert.match(B, /<div class="vap-toile canvas-area"><\/div>/);
});

test('‹ et « Question suivante » changent de question', () => {
    assert.match(B, /data-vap-suivante>\$\{escapeHtml\(motDeRelance\(exo\)\)\}/);
    assert.match(B, /apercuVolet\.rang \+= d\.vapSuivante !== undefined \? 1 : -1;/);
});

test('le cadre survit au redessin, et s\'arrête quand on replie', () => {
    const d = corps('dessinerLeVolet');
    assert.match(d, /neuf\.replaceWith\(ancien\)/);
    assert.equal((B.match(/fermerProprietes\(oublierLApercu\);/g) || []).length, 2, 'les deux gestes qui replient (« › » et le bouton) doivent arrêter le jeu');
    assert.match(corps('oublierLApercu'), /arreterLApercuDuVolet\(\); apercuVolet\.cle = null;/);
});

test('LE TIROIR DE DROITE S\'EN VA EN GLISSANT, ET AVEC SON CONTENU', () => {
    // Rémy : « tu peux aussi rendre le tiroir de droite refermable progressivement ». Il passait de flex à none, et se vidait à la première image du trajet.
    const css = readFileSync('css/layout.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''), large = css.slice(css.indexOf('#builder-view { overflow-x: clip; }')), ferme = regleCss(large, 'body:not(.mobile-view) #builder-properties-panel');
    assert.ok(ferme, 'la règle du volet fermé, sur grand écran, a disparu'); assert.doesNotMatch(ferme, /display:\s*none/); assert.match(ferme, /margin-right:\s*calc\(-1 \* var\(--volet\)\)/); assert.match(ferme, /transition:\s*margin-right/); assert.match(ferme, /visibility:\s*hidden/, 'fermé, la touche Tab ne doit plus y passer');
    const f = corps('fermerProprietes'); assert.match(f, /setTimeout\(vider, DUREE_DU_VOLET\)/, 'il doit se vider APRÈS le trajet'); assert.ok(+B.match(/DUREE_DU_VOLET = (\d+)/)[1] >= 300, 'vidé avant la fin du trajet'); assert.match(f, /if \(!rouvert\) panel\.innerHTML = '';/, 'rouvert en route, son contenu neuf ne doit pas être effacé');
});

test('en petit, le contour de l\'appareil ; un clic, c\'est « Voir comme l\'élève »', () => {
    // Rémy : « en petit, on met bien le device mais en grand pas besoin de
    // voir le contour, au final c'est comme si on appuyait sur voir comme l'élève ».
    assert.match(B, /<div class="vap-cadre" data-volet-voir="\$\{rang\}"/);
    assert.match(corps('monterLApercuDuVolet'), /cadre\.dataset\.appareil = appareilDuVolet\(\);/);
    const CSS = readFileSync('css/modules.css', 'utf8');
    for (const a of ['desktop', 'tablet', 'mobile']) {
        assert.match(CSS, new RegExp(`\\.vap-cadre\\[data-appareil="${a}"\\] \\{ border:`), a);
    }
});

// RÉMY, 25 décembre, capture de sa tablette : « Je ne peux replier sur tablette ». Le volet restait dessiné par-dessus l'exercice,
// endormi avec la page de derrière : il cachait le jeu et son « › » ne répondait plus (remarque 270, tools/sondeVolet.mjs).
test('un exercice ouvert, le volet s\'efface : endormi, il ne doit plus se dessiner', () => {
    const css = readFileSync('css/layout.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''), regle = css.match(/#app-body\[inert\] #builder-properties-panel\s*\{([^}]*)\}/);
    assert.ok(regle, 'la règle a disparu'); assert.match(regle[1], /visibility:\s*hidden/);
    // l'attribut sur lequel elle s'appuie est bien celui que la couche de jeu pose, et sur le même élément
    const couche = sansCommentaires(readFileSync('js/ui/coucheDeJeu.js', 'utf8')); assert.match(couche, /DERRIERE = \[[^\]]*'#app-body'/); assert.match(couche, /setAttribute\('inert'/);
    const page = readFileSync('index.html', 'utf8'), a = page.indexOf('id="app-body"'), v = page.indexOf('id="builder-properties-panel"'); assert.ok(a > 0 && v > a, 'le volet n\'est plus dans #app-body : la règle ne le touche plus');
});

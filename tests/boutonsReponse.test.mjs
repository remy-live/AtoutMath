// LE DESSIN DES BOUTONS DE RÉPONSE — remarque 139.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY : « par défaut je suis ton conseil mais on pourrait mettre le réglage
// dans le mode prof au final ».
//
// CINQ RÈGLES, ET CHACUNE SE DÉFAIT SANS QUE PERSONNE LE VOIE :
//
//   1. LES DEUX LISTES — navigateur et serveur — DISENT LA MÊME CHOSE. Onze
//      décors ajoutés d'un seul côté ont déjà disparu sans un mot (journal du
//      13 novembre) : le serveur répondait `ok` et rangeait une chaîne vide.
//   2. LE CONSEIL EST CE QU'ON VOIT QUAND ON NE SAIT RIEN — hors ligne, site
//      neuf, valeur inconnue, et même sans l'attribut sur la page.
//   3. LA FAUTE SE VOIT SUR LA BULLE, dans tous les dessins. C'était le défaut
//      mesuré d'un vrai clic : la couleur posée en ligne ne pouvait rien contre
//      le dégradé en `!important`, et la bulle fausse restait bleue.
//   4. LA CIBLE DU ROBOT GARDE SON HABIT : chaque règle de couleur l'exclut,
//      sans quoi la démonstration ne montre plus rien.
//   5. LE CHOIX DU PROFESSEUR ARRIVE JUSQU'À L'ÉCRAN : écrit au serveur, rangé
//      dans le cache, appliqué au démarrage ET quand les réglages changent.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires, sansCommentairesCss } from './helpers.mjs';
import { DESSINS_BOUTONS, dessinDesBoutons } from '../js/ui/boutonsReponse.js';

const lire = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const CSS = sansCommentairesCss(lire('css/games.css'));
const PHP = lire('api/index.php');
const APP = sansCommentaires(lire('js/app.js'));
const EC = sansCommentaires(lire('js/ui/espaceClasses.js'));
const RPD = sansCommentaires(lire('js/ui/reglagesParDefaut.js'));
const BUILDER = sansCommentaires(lire('js/ui/builder.js'));
const INDEX = lire('index.html');

/** Toutes les règles du fichier, @media compris : { selecteur, corps }. */
function regles(css) {
    const out = [];
    const re = /([^{}]+)\{([^{}]*)\}/g;
    let m;
    while ((m = re.exec(css))) out.push({ selecteur: m[1].trim(), corps: m[2] });
    return out;
}
const REGLES = regles(CSS);

/** Les sélecteurs d'une liste, coupés aux virgules du DEHORS : `:is(a, b)` en reste un. */
function selecteursDe(liste) {
    const out = [];
    let prof = 0, debut = 0;
    for (let k = 0; k < liste.length; k++) {
        if (liste[k] === '(') prof++;
        else if (liste[k] === ')') prof--;
        else if (liste[k] === ',' && prof === 0) { out.push(liste.slice(debut, k).trim()); debut = k + 1; }
    }
    out.push(liste.slice(debut).trim());
    return out;
}

// ── 1 · LES DEUX LISTES ─────────────────────────────────────────────────────

test('la liste des dessins est la même des deux côtés du réseau', () => {
    const i = PHP.indexOf("ecrireReglage('site.boutonsReponse'");
    assert.ok(i > 0, 'le serveur n\'écrit plus le réglage `site.boutonsReponse`');
    const ligne = PHP.slice(i, PHP.indexOf('\n', i));
    const m = ligne.match(/in_array\(\$b, \[([^\]]*)\], true\)/);
    assert.ok(m, `la liste blanche du serveur ne se lit plus : ${ligne}`);
    const auServeur = [...m[1].matchAll(/'([^']+)'/g)].map(x => x[1]).sort();
    const auNavigateur = DESSINS_BOUTONS.map(d => d.valeur).filter(Boolean).sort();
    assert.deepEqual(auServeur, auNavigateur,
        'un dessin proposé au professeur serait refusé par le serveur (ou l\'inverse) — et sans un mot');
});

test('le serveur rend le réglage au public ET au professeur qui vient de l\'écrire', () => {
    const n = PHP.split("'boutonsReponse' => lireReglage('site.boutonsReponse', '')").length - 1;
    assert.equal(n, 2, `deux réponses le portent (la lecture publique, la réponse à l'écriture) — ${n} trouvée(s)`);
});

// ── 2 · LE CONSEIL PAR DÉFAUT ───────────────────────────────────────────────

test('le conseil est le dessin de tout ce qu\'on ne sait pas', () => {
    assert.equal(DESSINS_BOUTONS[0].valeur, '', 'la valeur vide — celle d\'un site neuf — doit être le conseil');
    for (const v of [null, undefined, '', 'arc-en-ciel']) {
        assert.equal(dessinDesBoutons(v), 'conseil', `« ${v} » doit donner le conseil`);
    }
    assert.equal(dessinDesBoutons('encre'), 'encre');
    assert.equal(dessinDesBoutons('classique'), 'classique');
});

test('la feuille de style montre le conseil même SANS attribut sur la page', () => {
    // UNE NÉGATION, ET PAS `[data-boutons="conseil"]` : une page qui n'a pas
    // chargé `boutonsReponse.js` — ou qui ne l'a pas encore fait — n'a pas
    // l'attribut, et c'est le conseil qu'elle doit montrer.
    assert.ok(!CSS.includes('[data-boutons="conseil"]'),
        'le conseil ne doit pas dépendre d\'un attribut que la page n\'a peut-être pas encore');
    const forme = REGLES.find(r => r.selecteur
        === ':root:not([data-boutons="classique"]):not([data-boutons="encre"]) .bubble');
    assert.ok(forme && /border-radius:\s*12px\s*!important/.test(forme.corps),
        'la bulle conseillée (coins de 12 px) a disparu');
});

// ── 3 · LA FAUTE SE VOIT SUR LA BULLE ───────────────────────────────────────

test('dans le dessin d\'avant, la bulle fausse devient rouge — le dégradé ne la recouvre plus', () => {
    for (const [etat, rouge] of [['ko', /#dc2626|#f87171/], ['ok', /#16a34a|#34d399/]]) {
        const r = REGLES.find(x => x.selecteur === `.bubble.choice--${etat}:not(.demo-target)`);
        assert.ok(r, `la règle de la bulle « choice--${etat} » a disparu : la couleur en ligne ne peut rien contre le dégradé`);
        assert.match(r.corps, /background:[^;]*!important/,
            `sans !important, le dégradé de \`.bubble\` gagne et la bulle « ${etat} » reste bleue`);
        assert.match(r.corps, rouge);
    }
});

test('dans le conseil, l\'erreur se distingue par la FORME, pas seulement par la couleur', () => {
    const ko = REGLES.find(r => r.selecteur.includes('data-boutons') && r.selecteur.includes('choice--ko')
        && /border-color/.test(r.corps));
    assert.ok(ko, 'la règle de l\'erreur du conseil a disparu');
    assert.match(ko.corps, /border-style:\s*dashed\s*!important/,
        'des pointillés, pour l\'élève qui ne distingue pas le rouge');
});

// ── 4 · LA CIBLE DU ROBOT ───────────────────────────────────────────────────

test('chaque règle de COULEUR des dessins laisse la cible du robot tranquille', () => {
    const couleur = /(^|;|\s)(background|color|border-color|box-shadow)\s*:/;
    const fautives = REGLES
        .filter(r => r.selecteur.includes('data-boutons') && couleur.test(r.corps))
        .filter(r => selecteursDe(r.selecteur).some(s => !s.includes('demo-target')));
    assert.deepEqual(fautives.map(r => r.selecteur), [],
        'une règle plus précise que `.bubble.demo-target` effacerait ce que le robot montre');
});

// ── 5 · DU MENU DU PROFESSEUR JUSQU'À L'ÉCRAN ───────────────────────────────

test('le choix du professeur va au serveur, puis au cache, puis à la page', () => {
    // DANS LA FENÊTRE « Réglages par défaut » (remarque 140), par le seul
    // chemin d'écriture des trois menus.
    assert.match(RPD, /enregistrer\(\{ boutonsReponse: boutons\.value \}\)/,
        'le menu n\'écrit plus le réglage au serveur');
    const i = RPD.indexOf('const enregistrer = async (changement) => {');
    assert.ok(i > 0, 'le chemin d\'écriture commun a disparu');
    const fonction = RPD.slice(i, RPD.indexOf('\n    };', i));
    assert.match(fonction, /reglagesDuSite\(changement\)/);
    assert.match(fonction, /noterReglagesSite\(reglages\)/,
        'sans le cache, `reglageSite` relit l\'ancienne valeur sur ce poste');
    assert.match(RPD, /<select class="cfg-input" data-boutons-reponse/);
});

test('les réglages par défaut s\'ouvrent depuis Préparer → Réglages, et depuis « Mes classes »', () => {
    // Rémy, remarque 140 : « J'aurais mis aussi les réglages par défaut dans
    // réglage sur la fenetre professeur ».
    assert.match(BUILDER, /const OUTILS = \['btn-reglages-defaut',/,
        'la ligne « Réglages par défaut » manque au menu Réglages (ou n\'est plus en tête)');
    assert.match(INDEX, /<button id="btn-reglages-defaut"[^>]*title="Réglages par défaut : /);
    assert.match(BUILDER, /import\('\.\/reglagesParDefaut\.js'\)\s*\n?\s*\.then\(m => m\.ouvrirReglagesParDefaut\(\)\)/);
    // ET LE RENVOI DE « Mes classes » OUVRE LA MÊME : un crochet absent de la
    // liste du répartiteur désigne un bouton qui se clique et ne fait rien.
    assert.match(EC, /\[data-reglages-defaut\]/);
    assert.match(EC, /if \(d\.reglagesDefaut !== undefined\) \{\s*\n\s*import\('\.\/reglagesParDefaut\.js'\)/);
    assert.ok(!/data-boutons-reponse|data-decor-moment|data-ecran-eleve/.test(EC),
        'un second menu dans « Mes classes » ferait deux façons d\'écrire le même réglage');
});

test('l\'écran applique le dessin au démarrage ET quand les réglages du site changent', () => {
    assert.match(APP, /import \{ appliquerBoutonsReponse \} from '\.\/ui\/boutonsReponse\.js';/,
        'un import dynamique dessinerait la première bulle dans l\'ancien style, puis la retoucherait');
    const j = APP.indexOf("document.addEventListener('reglages_site'");
    assert.ok(j > 0);
    const ecouteur = APP.slice(j, APP.indexOf('});', j));
    assert.match(ecouteur, /appliquerBoutonsReponse\(\)/,
        'le choix du professeur n\'arriverait qu\'au rechargement suivant');
    assert.ok(APP.slice(0, j).includes('appliquerBoutonsReponse();'),
        'et rien ne le pose avant le premier exercice');
});

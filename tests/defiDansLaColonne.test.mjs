// LE DÉFI, DANS LA COLONNE DU DIRECT : CE QU'IL RÈGLE TIENT, LA COLONNE NE
// REMONTE PAS, ET SON BAS S'ATTEINT.
//
// RÉMY, 1er décembre, sur une vraie classe au travail :
//   « les marches ne sont pas sélectionnables »
//   « je n'arrive pas à accéder là où je montre la flèche, le scrolling
//     vertical s'arrête »
//   « et aussi quand je regarde en bas, ca remonte tout seul »
//
// MESURÉ AVANT (tools/sondeDefiDansLaColonne.mjs, page de 632 px, un défi
// lancé) : marche « 5. Le quotient » et « 2 min » choisis, puis « toutes les
// marches » et « 1 min » au premier redessin ; colonne défilée de 100 px,
// 0 px après un redessin ; colonne bornée à 608 px dans un bloc de 572.
//
// UNE SEULE CAUSE POUR LES DEUX PREMIERS ET LE DERNIER : la colonne se réécrit
// en entier dès que sa forme change, et pendant un défi elle change sans
// arrêt. Sur une classe d'essai, où personne ne joue, rien de cela ne se voit.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';

const lire = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const EC = sansCommentaires(lire('js/ui/espaceClasses.js'));
const UI = lire('css/ui.css').replace(/\/\*[\s\S]*?\*\//g, '');
/** Le corps d'une fonction du fichier, de son nom à la fonction suivante. */
const corps = (nom) => {
    const i = EC.indexOf(`function ${nom}(`);
    assert.ok(i >= 0, `${nom} est introuvable`);
    return EC.slice(i, EC.indexOf('\nfunction ', i + 10));
};

test('TOUT REDESSIN ENTIER PASSE PAR LA MÊME PORTE', () => {
    assert.match(EC, /const redessiner = \(\) => redessinerSurPlace\(racine, \(\) => \{ racine\.innerHTML = ecranHtml\(\); \}\);/);
    const battement = corps('rafraichirLeDirect');
    assert.equal(battement.split('redessinerSurPlace(zone, () => { zone.innerHTML = directHtml(); });').length - 1, 2,
        'un redessin du direct ne garde plus ni les réglages du défi ni le défilement');
    // Et plus aucun redessin entier « nu » dans le battement.
    assert.ok(!/zone\.innerHTML = directHtml\(\); return;/.test(battement));
});

test('« ÇA REMONTE TOUT SEUL » — la colonne retrouve l\'endroit où elle était défilée', () => {
    const f = corps('redessinerSurPlace');
    assert.match(f, /const defile = avant \? avant\.scrollTop : 0;/);
    assert.match(f, /if \(apres && defile\) apres\.scrollTop = defile;/);
    // Dans cet ordre : dessiner, reposer les réglages, mesurer la hauteur — et
    // SEULEMENT ensuite le défilement, qui dépend de la hauteur.
    const rang = (m) => { const i = f.indexOf(m); assert.ok(i >= 0, m); return i; };
    assert.ok(rang('dessiner();') < rang('reposerLeDefi(racine);'));
    assert.ok(rang('reposerLeDefi(racine);') < rang('mesurerLaVue(racine);'));
    assert.ok(rang('mesurerLaVue(racine);') < rang('apres.scrollTop = defile;'));
});

test('« LES MARCHES NE SONT PAS SÉLECTIONNABLES » — ce qu\'il règle se retient', () => {
    // DEUX CHAMPS DE PLUS depuis le 2 décembre — le niveau qui filtre la liste,
    // et le seuil de l'or des paliers : ils se retiennent comme les autres,
    // puisque la colonne se redessine toutes les dix secondes sous leur doigt.
    assert.match(EC, /const CHAMPS_DU_DEFI = \['niveau', 'exo', 'marche', 'duree', 'mode', 'manches', 'malus', 'ensemble', 'or'\];/);
    // Écouté AVANT toute autre branche du « change », qui en compte plusieurs
    // qui rendent la main.
    const i = EC.indexOf("racine.addEventListener('change', (e) => {");
    assert.ok(i >= 0);
    assert.match(EC.slice(i, i + 160), /retenirLeDefi\(e\.target\);/);
    const retenir = corps('retenirLeDefi');
    assert.match(retenir, /tout\[cle\] = \{ \.\.\.\(tout\[cle\] \|\| \{\}\), \[champ\]: el\.value \};/);
    // Changer d'exercice oublie la marche : celle d'un autre n'existe pas ici.
    assert.match(retenir, /if \(champ === 'exo'\) delete tout\[cle\]\.marche;/);
    // PAR CLASSE, et la clé est l'identifiant : `vue.classe` est un objet.
    assert.match(EC, /const classeDuDefi = \(\) => String\(\(vue && vue\.classe && vue\.classe\.id\) \|\| ''\);/);
});

test('ET SE REPOSE : l\'exercice d\'abord, ses marches ensuite', () => {
    const reposer = corps('reposerLeDefi');
    const rang = (m) => { const i = reposer.indexOf(m); assert.ok(i >= 0, m); return i; };
    assert.ok(rang("poser('exo');") < rang('marchesPourLeDefi(exo.value, voulu.marche'));
    assert.ok(rang('marche.innerHTML = options;') < rang("CHAMPS_DU_DEFI.filter(c => c !== 'exo' && c !== 'niveau').forEach(poser);"));
    // Une valeur qui n'est plus offerte ne se pose pas : le menu s'afficherait vide.
    assert.match(reposer, /if \(el\.options && !\[\.\.\.el\.options\]\.some\(o => o\.value === voulu\[champ\]\)\) return;/);
});

test('« LE SCROLLING VERTICAL S\'ARRÊTE » — la colonne a la hauteur qu\'on voit', () => {
    assert.match(UI, /max-height: calc\(var\(--ec-vue, 100vh\) - 24px\); overflow-y: auto;/);
    const mesurer = corps('mesurerLaVue');
    assert.match(mesurer, /direct\.style\.setProperty\('--ec-vue', `\$\{Math\.round\(vue_\)\}px`\);/);
    assert.match(mesurer, /!\/auto\|scroll\/\.test\(getComputedStyle\(bloc\)\.overflowY\)/);
    // Et quand la fenêtre change de taille.
    assert.match(EC, /window\.addEventListener\('resize', surTaille\);/);
    assert.match(EC, /if \(!racine\.isConnected\) \{ window\.removeEventListener\('resize', surTaille\); return; \}/);
});

test('UN SEUL ASCENSEUR DANS LA COLONNE : le classement n\'a plus le sien', () => {
    assert.match(UI, /\.ec-direct:not\(\.ec-direct--tuiles\) > \.ec-pilote \.ec-defi-classement \{\s*max-height: none; overflow: visible;\s*\}/);
});

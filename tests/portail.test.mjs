// LA PORTE D'ENTRÉE — quand s'ouvre-t-elle, et qu'est-ce qu'elle laisse voir ?
//
// Rémy : « quand on va sur le site, il faut un espace d'identification et une
// zone code. Pour le moment, je ne veux pas encore mettre de mode libre. »
//
// Trois règles à tenir, et toutes trois se trompent en silence si on les casse :
// le professeur ne doit pas buter sur sa propre porte, l'élève qui a déjà sa
// séance ne doit pas la revoir chaque matin, et le catalogue ne doit pas
// reparaître par une porte dérobée.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import './helpers.mjs';
import { state } from '../js/core/state.js';
import { MODE_LIBRE, modeLibre, portailNecessaire, aUneSeance } from '../js/core/portail.js';

test('LE MODE LIBRE EST ÉTEINT — c\'est ce que Rémy a demandé', () => {
    assert.equal(MODE_LIBRE, false);
    assert.equal(modeLibre(), false);
});

test('LA PORTE S\'OUVRE POUR UN ÉLÈVE QUI N\'A RIEN', () => {
    state.isTeacherMode = false;
    assert.equal(aUneSeance(), false, 'le décor de test n\'a pas de parcours assigné');
    assert.equal(portailNecessaire(), true);
});

test('ELLE NE S\'OUVRE PAS DEVANT LE PROFESSEUR', () => {
    // Son navigateur ne se souvient pas d'un chargement à l'autre qu'il est
    // professeur ; mais dès qu'il l'est, la porte n'a plus lieu d'être.
    state.isTeacherMode = true;
    assert.equal(portailNecessaire(), false);
    state.isTeacherMode = false;
});

test('LA PORTE NE DEMANDE PAS L\'ADRESSE DU SERVEUR', () => {
    // C'était la marche de trop : « http://… » à taper sans faute sur une
    // tablette, dicté à trente élèves. L'adresse se déduit de celle de la page.
    const src = fs.readFileSync('js/ui/portailUI.js', 'utf8');
    assert.match(src, /adresseApiDeduite/, 'l\'adresse doit se déduire');
    const formulaire = src.slice(src.indexOf('portail-portes'), src.indexOf('portail-pied'));
    assert.ok(!/type="url"|placeholder="http/.test(formulaire),
        'la porte redemande une adresse de serveur');
    // Les deux portes de connexion, plus celle du code de séance.
    assert.match(formulaire, /id="portail-login"/);
    assert.match(formulaire, /id="portail-code-eleve"/);
    assert.match(formulaire, /id="portail-classe"/);
    assert.match(formulaire, /id="portail-prenom"/);
    assert.match(formulaire, /id="portail-code"/);
});

test('LA CONNEXION PAR IDENTIFIANT PASSE DEVANT — le code de classe est replié', () => {
    // Les deux marchent, mais elles ne se valent pas : la liste dit QUI
    // travaille, le code de classe laisse chacun se déclarer. La bonne porte
    // doit donc être celle qu'on voit en premier.
    const src = fs.readFileSync('js/ui/portailUI.js', 'utf8');
    const i = src.indexOf('id="portail-login"');
    const j = src.indexOf('id="portail-classe"');
    assert.ok(i > 0 && j > i, 'l\'identifiant doit venir avant le code de classe');
    const entre = src.slice(i, j);
    assert.match(entre, /<details/, 'le code de classe doit être replié');
});

test('SANS MODE LIBRE, LE CATALOGUE DISPARAÎT — ET LE CODE RESTE', () => {
    // Le même raisonnement que pour le verrou de classe : on ferme l'atelier,
    // on laisse la porte par laquelle le travail arrive.
    const css = fs.readFileSync('css/ui.css', 'utf8');
    const bloc = css.slice(css.indexOf('body.sans-mode-libre'),
        css.indexOf('body.sans-mode-libre') + 700);
    for (const ferme of ['#top-btn-grid', '#mob-btn-grid', '#sidebar', '#debug-toolbar']) {
        assert.ok(bloc.includes(ferme), `${ferme} devrait être fermé`);
    }
    for (const ouvert of ['#top-btn-code', '#top-btn-path', '#top-btn-profile']) {
        assert.ok(!bloc.includes(ouvert), `${ouvert} doit rester ouvert`);
    }
});

test('LE MODE LIBRE ET LE VERROU DE CLASSE SONT DEUX CHOSES', () => {
    // Le verrou est une consigne du PROFESSEUR, posée et levée depuis sa
    // console. Le mode libre est un choix de l'APPLICATION. Les confondre — une
    // seule classe CSS pour les deux — ferait rouvrir le catalogue au premier
    // déverrouillage, alors que Rémy n'en veut pas encore.
    const css = fs.readFileSync('css/ui.css', 'utf8');
    assert.match(css, /body\.classe-verrouillee #top-btn-grid/,
        'le verrou de classe doit fermer le catalogue');
    assert.match(css, /body\.sans-mode-libre #top-btn-grid/,
        'et le mode libre éteint aussi, indépendamment');
    const ui = fs.readFileSync('js/ui/portailUI.js', 'utf8');
    assert.match(ui, /classList\.toggle\('sans-mode-libre'/,
        'la classe du mode libre se pose ailleurs que celle du verrou');
    const seance = fs.readFileSync('js/ui/seanceDistanteUI.js', 'utf8');
    assert.ok(!seance.includes('sans-mode-libre'),
        'le verrou de classe ne doit pas toucher à la classe du mode libre');
});

test('L\'APPLICATION N\'OUVRE PLUS SUR LE CATALOGUE', () => {
    // Il serait masqué dans la barre et affiché dans la page : deux
    // affirmations contraires sur le même écran.
    const app = fs.readFileSync('js/app.js', 'utf8');
    assert.match(app, /setTopNavMode\(modeLibre\(\) \|\| state\.isTeacherMode \? 'grid' : 'path'\)/);
});

test('UN CODE DE SÉANCE DANS LA CASE DU BILLET EST RECONNU, PAS REFUSÉ', () => {
    // Rémy s'y est pris lui-même : « ALX-BAB-SPV-… » collé dans la case du
    // billet. Le serveur aurait répondu « Identifiant ou code incorrect » —
    // une phrase vraie et parfaitement inutile, qui envoie vérifier le billet
    // alors que c'est de case qu'on s'est trompé.
    const src = fs.readFileSync(new URL('../js/ui/portailUI.js', import.meta.url), 'utf8');
    assert.match(src, /ressembleAUneSeance/, 'la forme du code doit être reconnue');

    // La règle, telle qu'elle est écrite : un tiret, ou plus de douze signes.
    // Un code de billet ne peut être ni l'un ni l'autre — quatre signes pris
    // dans un alphabet qui n'a pas de tiret.
    const ressemble = (code) => /-/.test(code) || code.length > 12;
    ['ALX-BAB-SPV-', 'M2-abcdefghijklmnop', 'K7QP-2'].forEach(c =>
        assert.ok(ressemble(c), `« ${c} » est un code de séance`));
    ['4KP2', 'ABCD', 'X7Y9', '23456789ABCD'].forEach(c =>
        assert.ok(!ressemble(c), `« ${c} » est un code de billet`));

    // ET ON LE DÉPLACE, on ne se contente pas de le dire : rester devant une
    // case qu'on vient de nous dire fausse, c'est encore du travail pour
    // l'élève — et c'est nous qui avons mal rangé les cases.
    assert.match(src, /portail-code'\)\.value = code/,
        'le code doit être recopié dans la bonne case');
});

test('CHAQUE CASE DIT LA FORME DU CODE QU\'ELLE ATTEND', () => {
    // Les deux portes demandaient « un code », sans jamais dire lequel.
    const src = fs.readFileSync(new URL('../js/ui/portailUI.js', import.meta.url), 'utf8');
    assert.match(src, /4 signes/, 'la case du billet doit annoncer sa forme');
    // Quatre lettres depuis la remarque 250 : « long, avec des tirets » aurait
    // fait douter l'élève d'un code juste.
    assert.match(src, /4 lettres, par exemple KXRT/, 'celle de la séance aussi');
    assert.doesNotMatch(src, /long, avec des tirets/);
});

// ─────────────── LA PORTE DU PROFESSEUR EST UNE PORTE ───────────────────────
//
// RÉMY, devant la copie d'essai en ligne : « mais comment j'entre sur github en
// tant que prof ? »
//
// MESURÉ. La porte existait — « Je suis le professeur », sous les deux cartes —
// mais c'était un lien souligné gris de 26 PX DE HAUT sur ordinateur : sous le
// seuil des 44 px qu'on tient partout ailleurs, et de la couleur qu'on réserve
// aux textes secondaires. Elle se lisait comme une note de bas de page, et l'on
// ne cherche pas une porte dans les mentions légales.
//
// Après : 44 px sur les deux appareils, contraste 17,85, et le clic ouvre le
// mode professeur (sur la copie d'essai, sans mot de passe — ailleurs, la
// fenêtre d'identification s'ouvre, ce qui est le même geste).
//
// ELLE RESTE DISCRÈTE, et c'est voulu : c'est l'écran des élèves, ils sont
// trente pour un professeur. Discret n'est pas illisible.

test('LA PORTE DU PROFESSEUR SE VOIT ET SE CLIQUE', () => {
    const src = fs.readFileSync(new URL('../js/ui/portailUI.js', import.meta.url), 'utf8');
    const css = fs.readFileSync(new URL('../css/ui.css', import.meta.url), 'utf8');
    assert.match(src, /class="portail-lien portail-lien--porte">Je suis le professeur</);
    assert.match(css, /\.portail-lien--porte \{\s*\n\s*min-height: 44px;/);
    // Un cadre, pour qu'elle dise qu'on peut cliquer — mais pas de fond plein :
    // les deux portes des élèves gardent le premier rôle.
    assert.match(css, /\.portail-lien--porte \{[\s\S]{0,300}border: 1px solid var\(--border\)/);
    assert.ok(!/\.portail-lien--porte \{[\s\S]{0,300}background: var\(--primary\)/.test(css));
    // Et « Explorer les exercices » est une porte au même titre : elle avait
    // exactement le même défaut, pour exactement la même raison.
    assert.match(src, /id="portail-libre" class="portail-lien portail-lien--porte">'\s*\n\s*\+ 'Explorer les exercices/);
});

test('LE SOUS-TITRE NE COMPTE PLUS LES PORTES', () => {
    // Il annonçait « l'une des deux portes » alors qu'il y en avait trois — la
    // troisième étant justement celle du professeur. Et le compte change avec
    // le mode libre : une phrase qui dépend d'un décompte finit par mentir.
    const src = fs.readFileSync(new URL('../js/ui/portailUI.js', import.meta.url), 'utf8');
    const sansCommentaires = src.replace(/<!--[\s\S]*?-->/g, '')
        .replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    assert.ok(!/portail-sous">Entre par l'une des deux portes/.test(sansCommentaires));
    assert.match(sansCommentaires, /<p class="portail-sous">Choisis par où tu entres\.<\/p>/);
});

test('L\'ÉCRAN D\'ACCUEIL DIT QUELLE VERSION IL EST', () => {
    // La question a coûté deux échanges : Rémy voyait un écran, je décrivais un
    // bouton, et le bouton n'y était pas — son navigateur lui servait une
    // version d'avant. Le numéro était déjà lisible dans la zone professeur ;
    // il ne l'était pas ICI, sur le premier écran, celui qu'on a sous les yeux
    // quand on se demande si la mise à jour est arrivée.
    const src = fs.readFileSync(new URL('../js/ui/portailUI.js', import.meta.url), 'utf8');
    assert.match(src, /import \{ versionLisible \} from '\.\.\/core\/versionDuSite\.js';/);
    assert.match(src, /<p class="portail-version">\$\{versionLisible\(\)\}/);
    // Et il dit AUSSI que c'est une copie d'essai, quand c'en est une.
    assert.match(src, /copieDEssai\(\) \? ' · copie d\\'essai' : ''/);
});

// ─────────────────────────────────────────────────────────────────────────────
//
// L'EXEMPLE EST DANS L'ÉTIQUETTE, PAS DANS LE CHAMP.
//
// RÉMY : « dans l'écran d'accueil ou on tape son identifiant, quand on clique
// sur le champ qui affiche un exemple ca efface le champ exemple ».
//
// MESURÉ, PHOTO À L'APPUI, portail ouvert à 390 px de large : « lea.durand »
// s'affichait en gras sombre dans la police du champ, et « 4KP2 » en monospace
// espacé — c'est-à-dire exactement la typographie d'un code réellement saisi.
// Rien ne distinguait l'exemple d'une valeur déjà tapée. L'élève voit son champ
// rempli, pose le doigt, tape : de son point de vue, le logiciel vient
// d'effacer quelque chose.
//
// ET CE N'ÉTAIT PAS UN DÉFAUT DE CONTRASTE. Le fort contraste des indices a été
// posé exprès et mesuré, parce que dans les fenêtres sans retour l'indice PORTE
// LE MOT À RECOPIER (EFFACER, REFAIRE, RETIRER). L'affaiblir aurait défait une
// correction juste pour en faire une autre. Le défaut était l'ENDROIT.

test('AUCUN EXEMPLE NE SE CACHE DANS UN CHAMP DE LA PORTE D\'ENTRÉE', () => {
    const src = fs.readFileSync('js/ui/portailUI.js', 'utf8');
    const formulaire = src.slice(src.indexOf('portail-portes'), src.indexOf('portail-pied'));
    assert.ok(formulaire.length > 500, 'tranche vide : le test ne vérifierait rien');

    // LES QUATRE QU'ON A DÉPLACÉS, nommément : chacun ressemblait à une valeur.
    ['lea.durand', '4KP2', 'ABC123', 'Léa'].forEach(exemple => {
        assert.ok(!new RegExp(`placeholder="${exemple}"`).test(formulaire),
            `« ${exemple} » est redescendu dans le champ : il y ressemble à une saisie`);
    });

    // ET ILS SONT DANS L'ÉTIQUETTE, où ils restent visibles PENDANT la frappe —
    // ce qu'un indice de champ ne fait jamais, et c'est précisément quand on
    // tape qu'on a besoin de l'avoir sous les yeux.
    assert.match(formulaire, /<label>Identifiant <span class="portail-forme">par exemple lea\.durand<\/span>/);
    assert.match(formulaire, /<label>Code <span class="portail-forme">4 signes, par exemple 4KP2<\/span>/);
    assert.match(formulaire, /<label>Code de la classe <span class="portail-forme">par exemple ABC123<\/span>/);
});

test('UNE CONSIGNE RESTE DANS SON CHAMP — ce n\'est pas un exemple', () => {
    // « colle le code ici » n'est pas une valeur : personne ne la prend pour un
    // code déjà entré, et elle disparaît au bon moment, quand on colle. La
    // retirer aussi aurait été appliquer la règle sans la comprendre.
    const src = fs.readFileSync('js/ui/portailUI.js', 'utf8');
    assert.match(src, /placeholder="colle le code ici"/);
});

test('LE CONTRASTE DES INDICES N\'A PAS ÉTÉ TOUCHÉ', () => {
    // Le témoin du correctif. `::placeholder` porte `--text-muted` à pleine
    // opacité — mesuré 5,48 en clair, 9,47 en sombre — parce que dans les
    // fenêtres sans retour l'indice porte le mot à recopier. Si une prochaine
    // main « corrige » l'exemple en pâlissant tous les indices, elle casse
    // EFFACER, REFAIRE et RETIRER du même geste.
    const css = fs.readFileSync('css/ui.css', 'utf8');
    assert.match(css, /::placeholder \{ color: var\(--text-muted\); opacity: 1; \}/);
});

// LES APERÇUS DE LA CLASSE : regarder avant de lancer chez tout le monde.
//
// RÉMY, 1er décembre : « on pourrait avoir des apercus pour automatisme et
// session express ».
//
// LA MESURE VIT DANS tools/sondeApercusDeClasse.mjs — un vrai navigateur, une
// vraie classe au serveur. Ces épreuves gardent les QUATRE choses qui, perdues,
// rendraient l'aperçu faux sans qu'aucun écran ne rougisse :
//   · l'aperçu et le lancement sortent de la MÊME fabrique — sinon l'on montre
//     une liste et l'on en lance une autre ;
//   · l'aperçu ne laisse AUCUNE trace, et ce n'est pas un essai de professeur
//     (qui saute la carte de la séance : on verrait autre chose que l'élève) ;
//   · on en revient quelle que soit la porte — la croix rouge n'appelle pas
//     `exit()`, donc `onExit` seul ne suffit pas ;
//   · le bouton est connu du répartiteur de clics — un crochet absent de sa
//     liste désigne un bouton qui se dessine, se clique, et ne fait rien.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sansCommentaires } from './helpers.mjs';

const RACINE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const lire = (f) => sansCommentaires(fs.readFileSync(path.join(RACINE, f), 'utf8'));
const CLASSE = lire('js/ui/espaceClasses.js');
const FENETRE = lire('js/ui/fenetreAutomatismes.js');

/** Le corps d'une fonction, de son en-tête à l'accolade qui la ferme. */
function corpsDe(source, entete) {
    const debut = source.indexOf(entete);
    assert.ok(debut >= 0, `« ${entete} » a disparu`);
    let i = source.indexOf('{', debut + entete.length - 1), n = 0;
    for (; i < source.length; i++) {
        if (source[i] === '{') n++;
        if (source[i] === '}' && --n === 0) break;
    }
    return source.slice(debut, i + 1);
}

test('L\'APERÇU ET LE LANCEMENT SORTENT DE LA MÊME FABRIQUE', () => {
    const apercu = corpsDe(CLASSE, 'if (d.expressApercu !== undefined) {');
    const lancement = corpsDe(CLASSE, 'if (d.sessionExpress !== undefined) {');
    assert.match(apercu, /sessionExpressDeLaClasse\(minutes\)/);
    assert.match(lancement, /sessionExpressDeLaClasse\(minutes\)/);
    // Et personne ne la refabrique à côté.
    assert.equal(CLASSE.split('faireUneSessionExpress(').length - 1, 1, 'la session express se fabrique à deux endroits');
    // L'aperçu ne donne rien au serveur.
    assert.ok(!/donnerAuServeur|imposerLaSeance/.test(apercu), 'ouvrir l\'aperçu donne la séance à la classe');
});

test('VOIR COMME UN ÉLÈVE : sans trace, et pas un essai de professeur', () => {
    const voir = corpsDe(CLASSE, 'async function voirCommeUnEleve(');
    assert.match(voir, /sansTrace: true/, 'l\'aperçu écrirait au journal du professeur');
    assert.ok(!/essai: true|allowStepNavigation/.test(voir), 'un essai de professeur saute la carte de la séance : ce n\'est plus l\'écran de l\'élève');
});

test('ON REVIENT DE L\'APERÇU QUELLE QUE SOIT LA PORTE', () => {
    const voir = corpsDe(CLASSE, 'async function voirCommeUnEleve(');
    assert.match(voir, /new MutationObserver\(/, 'la croix rouge n\'appelle pas exit() : sans l\'observateur, on ne revient nulle part');
    assert.match(voir, /if \(revenu\) return;/, 'le retour se jouerait deux fois (onExit ET l\'observateur)');
});

test('LES BOUTONS SONT BRANCHÉS', () => {
    assert.match(CLASSE, /data-express-apercu="\$\{MINUTES_PAR_DEFAUT\}"/, 'le bandeau n\'offre plus l\'aperçu');
    assert.ok(CLASSE.includes('[data-express-apercu],'), 'le répartiteur de clics ne connaît pas le bouton d\'aperçu');
    assert.match(FENETRE, /data-epreuve-auto-apercu/, 'la fenêtre des automatismes n\'offre plus « Voir comme un élève »');
    assert.match(CLASSE, /apercu: \(\{ niveau, themes, clefs, graine \}, retour\) =>\s*voirCommeUnEleve\(faireUneEpreuve\(\{ niveau, themes, clefs, graine \}\), retour\)/,
        'l\'aperçu de l\'épreuve ne joue plus le MÊME sujet que la fenêtre');
    // La fenêtre se cache, elle ne se ferme pas : le sujet réglé doit être là au retour.
    const clic = FENETRE.slice(FENETRE.indexOf('[data-epreuve-auto-apercu]\')'), FENETRE.indexOf('[data-epreuve-auto-go]\').onclick'));
    assert.match(clic, /style\.display = 'none'/);
    assert.ok(!/m\.close\(\)/.test(clic), 'fermer la fenêtre perdrait le sujet qu\'on vient de régler');
});

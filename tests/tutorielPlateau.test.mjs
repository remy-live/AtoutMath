// REMARQUE 228 — « si je lance le plateau tel quel, il n'y a pas
// d'entraînement », puis : « tu me rajoutes juste une option lancer le
// tutoriel pour le jeu ». La leçon pas à pas (remarque 194) part aux trente
// ardoises par le rail des jeux de classe ; « Lancer à la classe » la referme.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './helpers.mjs';
import { sansCommentaires } from './helpers.mjs';

const lire = (f) => sansCommentaires(readFileSync(new URL('../' + f, import.meta.url), 'utf8'));

test('LE SERVEUR ACCEPTE LA LEÇON comme un jeu de classe', () => {
    assert.match(lire('api/lib/jeu.php'), /const JEUX_DE_CLASSE = \[[^\]]*'lecon'/);
});

test('« LANCER LE TUTORIEL » est dans le pilotage du Plateau, et aiguillé', () => {
    const ec = lire('js/ui/espaceClasses.js');
    assert.match(ec, /data-plateau-lecon\s/);
    assert.match(ec, /closest\([^)]*\[data-plateau-lecon\]/, 'le crochet doit être dans l\'aiguillage des clics');
    assert.match(ec, /lancerUnJeuDeClasse\(cid, 'lecon', 600/);
});

test('L\'ÉLÈVE OUVRE LA LEÇON, et la referme quand la partie (un autre départ) arrive', () => {
    const j = lire('js/ui/jeuDeClasseUI.js');
    assert.match(j, /const EN_RESEAU = \[[^\]]*'lecon'/);
    assert.match(j, /if \(j\.type === 'lecon'\) return ouvrirLaLecon\(j\)/);
    assert.match(j, /lecon && \(!j \|\| j\.debut !== lecon\.debut\)/, 'sans cela, la partie ne s\'ouvrirait jamais');
    assert.match(j, /ouvrirLEntrainement\(/);
});

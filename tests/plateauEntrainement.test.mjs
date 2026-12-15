// LE PLATEAU DES NOMBRES EN ENTRAÎNEMENT — Rémy : « il faut un mode
// entrainement où l'élève s'entraine tout seul et ou on explique, étape par
// étape car ils n'ont pas compris ». Voir core/plateauEntrainement.js.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import { expliquer, partenaire, tirerUneManche, tableJusqua } from '../js/core/plateauEntrainement.js';
import { prendLaCible, NOMBRES } from '../js/core/plateau.js';
import { makeRng } from '../js/core/ids.js';

const lire = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('le 8 est le partenaire du 7 sur le 56, et le 45 n\'en a pas', () => {
    assert.equal(partenaire(7, 56), 8);
    assert.equal(partenaire(7, 45), null);
    assert.equal(partenaire(7, 70), null, '7 × 10 : 10 n\'est pas un nombre de rond');
    assert.equal(partenaire(7, 15, '+'), 8);
});

test('l\'explication passe par la table, et encadre un nombre qui n\'y est pas', () => {
    const oui = expliquer(7, 56);
    assert.equal(oui.possible, true);
    assert.match(oui.etapes.join(' '), /7 × \? = 56/);
    assert.match(oui.etapes.join(' '), /56 = 7 × 8 : il te faut un 8/);
    const non = expliquer(7, 45);
    assert.equal(non.possible, false);
    assert.match(non.etapes.at(-1), /7 × 6 = 42 et 7 × 7 = 49 : 45 n'est pas dans la table de 7/);
    assert.deepEqual(tableJusqua(7, 45).map(t => t.valeur), [7, 14, 21, 28, 35, 42, 49]);
    assert.match(expliquer(3, 15, '+').etapes.join(' '), /15 − 3 = 12/, 'le vrai signe moins');
    assert.match(expliquer(7, 70).etapes.at(-1), /70 = 7 × 10, mais un rond porte un nombre de 2 à 9/);
});

test('chaque manche a UNE case qui se prend, avec UN seul des ronds', () => {
    for (const [op, quoi] of [['×', {}], ['×', { tables: [7, 8] }], ['×', { mini: 50 }], ['+', {}]]) {
        const rng = makeRng(`manches-${op}-${JSON.stringify(quoi)}`);
        for (let k = 0; k < 200; k++) {
            const m = tirerUneManche(rng, op, quoi);
            const prenables = m.cibles.filter(v => m.robots.some(r => prendLaCible(v, [m.moi, r], op)));
            assert.deepEqual(prenables, [m.bonne], JSON.stringify(m));
            assert.equal(m.robots.filter(r => prendLaCible(m.bonne, [m.moi, r], op)).length, 1, JSON.stringify(m));
            assert.equal(new Set(m.cibles).size, 3);
            assert.ok(m.robots.every(r => NOMBRES.includes(r)));
            if (quoi.tables) assert.ok(quoi.tables.includes(m.moi), 'mon nombre vient des tables cochées');
            if (quoi.mini) assert.ok(m.cibles.every(v => v >= quoi.mini), JSON.stringify(m));
        }
    }
});

test('au catalogue : un réglage « À l\'ouverture », et l\'élève choisit par défaut', () => {
    const cat = lire('js/data/calcul.js');
    const i = cat.indexOf("id: 'calc-plateau-nombres', title: 'Le Plateau des Nombres',\n        cree");
    const fiche = cat.slice(i, cat.indexOf('instruction:', i));
    assert.match(fiche, /id: 'mode', label: 'À l’ouverture', type: 'select', default: 'choix'/);
    assert.match(fiche, /params: \{ mode: 'choix'/);
    const pont = sansCommentaires(lire('js/games/jeuxDeClasse.js'));
    assert.match(pont, /const mode = this\.isDemo \? 'partie' : \(this\.params\?\.mode \|\| 'choix'\);/);
});

test('l\'entraînement se voit au direct : chaque essai noté, et les huit manches closent l\'étape', () => {
    const pont = sansCommentaires(lire('js/games/jeuxDeClasse.js'));
    assert.match(pont, /surEssai: \(e\) => \{/);
    assert.match(pont, /partiel: true \}\);/, 'un essai ne fait pas avancer le compteur');
    assert.match(pont, /surBilan: \(\{ prises, aCote \}\) => this\.terminerPartie\(\{/);
    assert.match(sansCommentaires(lire('js/ui/plateauEntrainement.js')),
        /if \(o\.surEssai\) o\.surEssai\(\{ juste: !!avec, question, attendu, donne: String\(ci\.valeur\) \}\);/);
});

test('le professeur voit la partie : une route qui lit sans poser, et un spectateur qui ne bouge pas', () => {
    assert.match(lire('api/index.php'), /if \(\$action === 'jeuVoir'\) \{[\s\S]{0,200}mondeDuJeu\(\$classe, ''\)/);
    const ui = sansCommentaires(lire('js/ui/plateauUI.js'));
    assert.match(ui, /if \(spectateur\) \{ moi\.id = '__professeur__'; moi\.x = -50; moi\.y = -50; \}/);
    assert.match(ui, /if \(!spectateur && !question && !jeSuisFige\)/);
    const ec = lire('js/ui/espaceClasses.js');
    assert.match(ec, /\[data-plateau-voir\],'/, 'sans le crochet dans la liste, le bouton ne fait rien');
    assert.match(ec, /spectateur: true,/);
});

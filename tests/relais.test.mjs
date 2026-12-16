// LE RELAIS CLOUDFLARE — ce qui laisse entrer une tablette, et ce qui passe.
//
// RÉMY a mesuré les deux le 16 décembre, d'un poste du collège : OVH médiane
// 46 à 120 ms, une réponse sur vingt au-delà de 946 ms ; le relais 28 ms,
// 40 ms au pire. Il a dit « oui », puis demandé ce qu'il faudrait le jour où
// il ouvrirait AtoutMath aux collègues. Ces épreuves gardent les deux.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import { apiAutorisee } from '../relais/cloudflare/worker.js';
import { adresseDeLaSalle, corrigerParLeRelais } from '../js/core/jeuDistant.js';
import { rythmeTenu, verdictDuServeur } from '../js/ui/essaiChargeUI.js';

const SITES = 'https://atout-math.fr,https://www.atout-math.fr';

test('le relais ne demande qu\'aux sites de sa liste', () => {
    assert.equal(apiAutorisee('https://atout-math.fr/api', SITES), 'https://atout-math.fr/api');
    assert.equal(apiAutorisee('https://www.atout-math.fr/api/', SITES), 'https://www.atout-math.fr/api');
    // UN AUTRE SITE MONTERAIT SON PROPRE « VÉRIFICATEUR » QUI DIT OUI À TOUT.
    assert.equal(apiAutorisee('https://atout-math.fr.pirate.example/api', SITES), '');
    assert.equal(apiAutorisee('https://pirate.example/api?x=https://atout-math.fr', SITES), '');
    assert.equal(apiAutorisee('http://atout-math.fr/api', SITES), '');
    assert.equal(apiAutorisee('javascript:alert(1)', SITES), '');
    assert.equal(apiAutorisee('', SITES), '');
});

test('la liste du relais porte le site de Rémy', () => {
    const toml = readFileSync(new URL('../relais/cloudflare/wrangler.toml', import.meta.url), 'utf8');
    assert.match(toml, /SITES = "https:\/\/atout-math\.fr/);
});

test('la place est tamponnée par le relais, jamais lue dans le message', () => {
    const src = sansCommentaires(readFileSync(new URL('../relais/cloudflare/worker.js', import.meta.url), 'utf8'));
    // CE QUE LA SALLE RENVOIE : `de` vient de la ligne, pas du corps.
    assert.match(src, /JSON\.stringify\(\{ de: place, m: corps \}\)/);
    assert.match(src, /deserializeAttachment\(\)/);
    // UNE SALLE DE PARTIE EXIGE UNE CLÉ VÉRIFIÉE AVANT D'ENTRER.
    assert.match(src, /verifierLaCle\(api, jeton, salle\)/);
});

test('l\'adresse de la salle ne part que vers un relais workers.dev', () => {
    const cle = { adresse: 'wss://atoutmath-relais.devoddere-remy.workers.dev', salle: 'p-abc',
                  jeton: 'p-abc.12345678.99.sig', api: 'https://atout-math.fr/api' };
    const a = adresseDeLaSalle(cle);
    assert.ok(a.startsWith('wss://atoutmath-relais.devoddere-remy.workers.dev/?salle=p-abc&jeton='));
    assert.ok(a.includes('api=https%3A%2F%2Fatout-math.fr%2Fapi'));
    assert.equal(adresseDeLaSalle({ ...cle, adresse: 'wss://pirate.example' }), '');
    assert.equal(adresseDeLaSalle({ ...cle, adresse: 'ws://x.workers.dev' }), '');
    assert.equal(adresseDeLaSalle(null), '');
});

test('une position d\'OVH ne ramène pas en arrière un rond que le relais a déjà avancé', () => {
    const maintenant = 100000;
    const frais = new Map([['zoe', { x: 5, y: 2, nombre: 7, t: maintenant - 200 }],
                           ['tom', { x: 9, y: 9, nombre: 3, t: maintenant - 5000 }]]);
    const pions = [{ id: 'zoe', x: 4, y: 2, nombre: 7, equipe: 0 },
                   { id: 'tom', x: 1, y: 1, nombre: 3, equipe: 1 },
                   { id: 'lea', x: 2, y: 2, nombre: 4, equipe: 0 }];
    const c = corrigerParLeRelais(pions, frais, maintenant);
    assert.deepEqual([c[0].x, c[0].equipe], [5, 0], 'la position fraîche du relais gagne');
    assert.equal(c[1].x, 1, 'une position du relais vieille de cinq secondes ne gagne pas');
    assert.equal(c[2].x, 2, 'un rond que le relais n\'a pas vu reste tel qu\'OVH le dit');
});

test('l\'essai du serveur compare ce qu\'il a obtenu à ce qu\'il a demandé', () => {
    // LE RELEVÉ DE RÉMY, palier 6 : 1 161 envoyées en 15 s par 25 tablettes.
    assert.equal(rythmeTenu(1161, 25, 15000), 3.1);
    const dit = verdictDuServeur(6, 3.1);
    assert.match(dit, /n'a pu en faire que 3,1/);
    assert.doesNotMatch(dit, /tient 6/);
    assert.match(verdictDuServeur(6, 5.8), /tient 6 échanges/);
    assert.match(verdictDuServeur(0, 0), /peine dès 1/);
});

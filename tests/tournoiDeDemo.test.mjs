// LE TOURNOI DE LA VISITE GUIDÉE — remarque 167.
//
// Rémy : « que tout le monde joue tout le temps », et, pour la visite :
// « Vrais écrans simulés ». La simulation rejoue la règle du serveur ; elle
// doit en tenir la promesse.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { jouerLeTournoi, arbreAuTour, ardoiseAuTour, placesFinales, ELEVES_DE_DEMO } from '../js/core/tournoiDeDemo.js';

const T = jouerLeTournoi();

test('à chaque tour, les seize élèves jouent, et jamais deux fois le même duel', () => {
    const vus = new Set();
    for (const r of T.rondes) {
        const joueurs = r.paires.flat().filter(Boolean);
        assert.equal(new Set(joueurs).size, 16, `tour ${r.tour} : quelqu'un ne joue pas`);
        assert.ok(r.paires.every(p => p[1] !== null), `tour ${r.tour} : un exempt dans une classe paire`);
        for (const [a, b] of r.paires) {
            const k = [a, b].sort().join('-');
            assert.ok(!vus.has(k), `revanche : ${k}`);
            vus.add(k);
        }
        assert.equal(r.gagnants.length, 8, `tour ${r.tour} : un nul s'est glissé dans l'arbre`);
    }
});

test('le mur voit l\'arbre se partager, sans un prénom', () => {
    const a = arbreAuTour(T, 2);
    assert.deepEqual(a.branches.map(t => t.branches.length), [1, 2, 4]);
    assert.deepEqual(a.branches.map(t => t.juge), [true, true, false]);
    const texte = JSON.stringify(a);
    assert.ok(!ELEVES_DE_DEMO.some(n => texte.includes(n)), 'un prénom est entré dans l\'arbre du mur');
});

test('l\'ardoise d\'Inès dit son chemin et son adversaire ; les places sont toutes différentes', () => {
    const d = ardoiseAuTour(T, 2, 'Inès');
    assert.equal(d.chemin.length, 2);
    assert.equal(d.tour, 3);
    assert.ok(ELEVES_DE_DEMO.includes(d.adversaire));
    const places = placesFinales(T);
    assert.equal(new Set(places).size, 16);
});

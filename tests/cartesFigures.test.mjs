// LES CARTES DE FIGURES — remarque 166.
//
// Rémy : « chaque élève a une collection. Et on peut donner la carte à un ami
// de la classe et ça fonctionne par famille, solide, quadrilatères,
// triangles », « ok pour le nombre de cartes » (dix-huit).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CARTES, FAMILLES, TOTAL, album, peutDonner, peutRecevoir, dessinDe } from '../js/core/cartesFigures.js';

test('dix-huit cartes : 5 triangles, 6 quadrilatères, 7 solides', () => {
    assert.equal(TOTAL, 18);
    const n = (f) => CARTES.filter(c => c.famille === f).length;
    assert.deepEqual([n('triangles'), n('quadrilateres'), n('solides')], [5, 6, 7]);
    assert.equal(new Set(CARTES.map(c => c.id)).size, 18, 'deux cartes portent le même identifiant');
    assert.deepEqual(FAMILLES.map(f => f.id), ['triangles', 'quadrilateres', 'solides']);
});

test('chaque carte a son dessin et ses propriétés', () => {
    for (const c of CARTES) {
        assert.match(dessinDe(c.id), /<svg[^>]*viewBox="0 0 160 120"[\s\S]*class="p1"/, `${c.id} sans dessin`);
        assert.ok(c.props.length >= 2, `${c.id} : trop peu de propriétés`);
    }
});

test('LE SERVEUR TIRE DANS LA MÊME LISTE, AVEC LES MÊMES RARETÉS', () => {
    // Une carte que le serveur tirerait sans que l'album la connaisse
    // n'apparaîtrait nulle part ; une rareté différente fausserait le tirage.
    const php = readFileSync(new URL('../api/lib/cartes.php', import.meta.url), 'utf8');
    const bloc = php.slice(php.indexOf('const CARTES_FIGURES = ['), php.indexOf('];', php.indexOf('const CARTES_FIGURES')));
    const cotePhp = Object.fromEntries([...bloc.matchAll(/'([a-z-]+)' => '(commune|rare)'/g)].map(m => [m[1], m[2]]));
    const coteJs = Object.fromEntries(CARTES.map(c => [c.id, c.rarete]));
    assert.deepEqual(cotePhp, coteJs);
});

test('l\'album : par famille, les doublons brillent, la famille complète est dorée', () => {
    const a = album({ 'tri-q': 1, 'tri-iso': 2, 'tri-equi': 1, 'tri-rect': 1, 'tri-isorect': 1, cube: 3 });
    assert.equal(a.obtenues, 6);
    assert.equal(a.total, 18);
    const tri = a.familles.find(f => f.id === 'triangles');
    assert.equal(tri.doree, true);
    assert.equal(tri.cartes.find(x => x.carte.id === 'tri-iso').brillante, true);
    assert.equal(tri.cartes.find(x => x.carte.id === 'tri-q').brillante, false);
    const sol = a.familles.find(f => f.id === 'solides');
    assert.equal(sol.doree, false);
    assert.equal(sol.obtenues, 1);
});

test('on ne donne qu\'un doublon, et seulement à qui elle manque', () => {
    assert.equal(peutDonner({ cube: 1 }, 'cube'), false, 'sa seule carte');
    assert.equal(peutDonner({ cube: 2 }, 'cube'), true);
    assert.equal(peutDonner({ cube: 5 }, 'inconnue'), false);
    assert.equal(peutRecevoir({ cube: 1 }, 'cube'), false);
    assert.equal(peutRecevoir({}, 'cube'), true);
});

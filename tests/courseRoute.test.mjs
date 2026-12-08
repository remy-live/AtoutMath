// LA COURSE A UNE VRAIE ROUTE (remarque 135, jeu 10/30).
//
// La route était le fond lui-même, un crème presque blanc. Chaque biome a
// maintenant sa chaussée, et ses marquages doivent s'y lire : l'épreuve
// CALCULE, biome par biome, le contraste des pointillés sur la chaussée. La
// mesure au navigateur : `tools/sondeCourse.mjs`.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';

const JEU = sansCommentaires(readFileSync(new URL('../js/games/course.js', import.meta.url), 'utf8'));
const bloc = JEU.slice(JEU.indexOf('const biomes = ['), JEU.indexOf('];', JEU.indexOf('const biomes = [')));
const BIOMES = [...bloc.matchAll(/route: \[(\d+), (\d+), (\d+)\],\s*line: \[(\d+), (\d+), (\d+)\]/g)]
    .map((m) => ({ route: m.slice(1, 4).map(Number), ligne: m.slice(4, 7).map(Number) }));
const lum = (c) => { const v = c.map((x) => x / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
const contraste = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

test('DIX BIOMES, CHACUN AVEC SA CHAUSSÉE', () => {
    assert.equal(BIOMES.length, 10, `on n'a lu que ${BIOMES.length} biome(s) avec une chaussée`);
});

test('LES POINTILLÉS SE LISENT SUR LA CHAUSSÉE DANS LES DIX BIOMES (3 AU MOINS)', () => {
    const faibles = BIOMES.map((b, i) => ({ i, k: contraste(b.route, b.ligne) })).filter((x) => x.k < 3)
        .map((x) => `biome ${x.i} : ${x.k.toFixed(2)}`);
    assert.deepEqual(faibles, []);
});

test('LA CHAUSSÉE EST PEINTE, ET LA COULEUR SUIT LE CHANGEMENT DE BIOME', () => {
    assert.match(JEU, /this\.col\.route = lerpColor\(this\.col\.route, tgt\.route, ease\);/);
    assert.match(JEU, /c\.fillRect\(bordG, 0, bordD - bordG, h\);/);
});

// LE CARNET DU DÉTECTIVE LAPATATE — remarque 275 : trente feuilles, trois ou quatre étapes qui s'enchaînent, un mot, une chute.
//
// RÉMY : « fais moi aussi 30 énigmes facon carnet avec plusieurs étapes par feuille d'énigmes et un peu d'humour et pour tous âges ».
// Un livre imprimé ne se corrige plus : on garde ici ce qui le rendrait faux.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { affaires, feuille } from '../tools/enigmes/carnet/kit.mjs';

const nu = (s) => s.normalize('NFD').replace(/[^A-Za-z0-9]/g, '').toUpperCase();
const TOUT = await affaires(), nom = (P) => `affaire ${P.n} (${P.titre})`;

test('TRENTE AFFAIRES, et chacune se résout : le solveur enchaîne les étapes sur les données dessinées', () => {
    assert.deepEqual(TOUT.map(P => P.n), Array.from({ length: 30 }, (_, i) => i + 1));
    for (const P of TOUT) assert.equal(nu(P.verifier()), nu(P.reponse), nom(P));
});

test('LE MOT N’EST ÉCRIT NULLE PART SUR LA FEUILLE, et deux affaires ne finissent pas par le même', () => {
    assert.equal(new Set(TOUT.map(P => nu(P.reponse))).size, 30);
    for (const P of TOUT) for (const s of [P.titre, P.intro, P.final, P.pouce, ...P.etapes.flatMap(E => [E.titre, E.texte])]) assert.ok(!s.split(/[^\p{L}]+/u).some(m => nu(m) === nu(P.reponse)), `${nom(P)} : « ${s} »`);
});

test('CHAQUE FEUILLE A TROIS OU QUATRE ÉTAPES EXPLIQUÉES, une chute, un coup de pouce ; aucune fraction à plat', () => {
    for (const P of TOUT) {
        assert.ok(P.etapes.length >= 3 && P.etapes.length <= 4, nom(P)); assert.ok(P.chute && P.pouce && P.intro && P.final, nom(P));
        for (const s of [P.intro, P.final, P.pouce, P.chute, ...P.etapes.flatMap(E => [E.texte, E.explique])]) { assert.ok(s, nom(P)); assert.doesNotMatch(s, /\d\s*\/\s*\d/, nom(P) + ' : fraction à plat'); assert.doesNotMatch(s, /\d - \d/, nom(P) + ' : un tiret pour un signe moins'); }
    }
});

test('LA SOLUTION MONTRE PLUS QUE LA FEUILLE, et le dessin ne contient rien d’indéfini', () => {
    for (const P of TOUT) { const a = feuille(P), b = feuille(P, { sol: true }); assert.notEqual(a, b, nom(P)); for (const s of [a, b]) assert.doesNotMatch(s, /undefined|NaN/, nom(P)); }
});

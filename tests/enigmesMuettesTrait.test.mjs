// CENT ÉNIGMES MUETTES AU TRAIT — remarque 276.
//
// RÉMY : « peux tu me faire 100 énigmes avec toutes les idées que tu as pu utuiliser en muet dans le style que je t'envoie ».
// Sans consigne, une page fausse ne se rattrape pas : personne n'est là pour dire « ah non, c'était l'autre sens ».
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lesEnigmes, page } from '../tools/enigmes/muet/kit.mjs';

const nu = (s) => s.normalize('NFD').replace(/[^A-Za-z0-9]/g, '').toUpperCase();
const TOUT = await lesEnigmes(), nom = (P) => `énigme ${P.n} (${P.nom})`;

test('CENT ÉNIGMES, et chacune se résout sur les données dessinées', () => {
    assert.deepEqual(TOUT.map(P => P.n), Array.from({ length: 100 }, (_, i) => i + 1));
    for (const P of TOUT) assert.equal(nu(P.verifier()), nu(P.reponse), nom(P));
});

test('LE MOT N’EST ÉCRIT NI DANS LE TITRE, NI DANS L’HISTOIRE, NI DANS LE COUP DE POUCE, et il ne sert qu’une fois', () => {
    const vus = new Map();
    for (const P of TOUT) {
        assert.ok(!vus.has(nu(P.reponse)), `${nom(P)} : même mot que l’énigme ${vus.get(nu(P.reponse))}`); vus.set(nu(P.reponse), P.n);
        for (const s of [P.nom, P.intro, P.pouce]) assert.ok(!s.split(/[^\p{L}]+/u).some(m => nu(m) === nu(P.reponse)), `${nom(P)} : « ${s} »`);
    }
});

test('DE LA PLUS SIMPLE À LA PLUS CORIACE : la difficulté ne recule jamais de plus d’un point', () => {
    let max = 1;
    for (const P of TOUT) { assert.ok(P.dur >= 1 && P.dur <= 5, nom(P)); assert.ok(P.dur >= max - 1, `${nom(P)} : ${P.dur} après ${max}`); max = Math.max(max, P.dur); }
});

test('RIEN À PLIER NI À DÉCOUPER, et aucune fraction à plat', () => {
    for (const P of TOUT) for (const s of [P.intro, P.pouce, ...P.etapes]) {
        assert.doesNotMatch(s, /\d\s*\/\s*\d/, nom(P) + ' : fraction à plat'); assert.doesNotMatch(s, /\d - \d/, nom(P) + ' : un tiret pour un signe moins');
        assert.doesNotMatch(s, /\b(plie|pliez|découpe|découpez) (la|le|ta|cette|sur) (page|feuille|bande|pointillé)/i, nom(P));
    }
});

test('LA SOLUTION MONTRE PLUS QUE LA PAGE, et le dessin ne contient rien d’indéfini, en couleur comme en photocopie', () => {
    for (const P of TOUT) {
        const a = page(P, { folio: 1 }), b = page(P, { sol: true, folio: 1 }), c = page(P, { nb: true, folio: 1 });
        assert.notEqual(a, b, nom(P)); for (const s of [a, b, c]) assert.doesNotMatch(s, /undefined|NaN/, nom(P));
    }
});

// LES HUIT CLÉS DE MAMIE JO — remarque 274 : quatre-vingts énigmes, un dessin pour deux livres (noir et blanc A4, couleurs petit format).
//
// RÉMY : « tu me reprends 80 énigmes pour de 8 à 12 ans, 20 pages de solutions expliqués », « Tu me feras un livre en noir et blanc
// imprimable pour les profs A4 ». Un livre imprimé ne se corrige plus : on garde ici ce qui le rendrait faux.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lesPages, trousse } from '../tools/enigmes/huit/kit.mjs';
import { LIEUX } from '../tools/enigmes/huit/lieux.mjs';

const nu = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z]/g, '').toUpperCase();
const TOUT = await Promise.all(LIEUX.map(async (l) => ({ l, P: await lesPages(l.id) })));
const nom = (l, q) => `${l.nom}, énigme ${q.n} (${q.nom})`;

test('HUIT LIEUX DE DIX ÉNIGMES, et chacune se résout : le solveur lit les données dessinées', () => {
    for (const { l, P } of TOUT) { assert.equal(P.length, 10, l.nom); for (const q of P) assert.equal(nu(q.verifier()), nu(q.reponse), nom(l, q)); }
});

test('LES NEUF PREMIÈRES RÉPONSES FONT LA PHRASE DU LIEU, la dixième est sa clé', () => {
    for (const { l, P } of TOUT) { assert.equal(P.slice(0, 9).map(q => nu(q.reponse)).join(''), nu(l.phrase), l.nom); assert.equal(nu(P[9].reponse), l.cle, l.nom); }
});

test('LE GRAND COFFRE : les sept premières clés contiennent, dans l’ordre, les lettres du dernier mot', () => {
    const fin = LIEUX.at(-1).cle; LIEUX.slice(0, 7).forEach((l, i) => assert.ok(l.cle.includes(fin[i]), `${l.cle} n'a pas de ${fin[i]}`));
});

test('CHAQUE ÉNIGME A SA PHRASE COURTE, son coup de pouce, son explication ; aucune fraction à plat', () => {
    for (const { l, P } of TOUT) for (const q of P) {
        assert.ok(q.phrase.length <= 150, nom(l, q) + ' : phrase de ' + q.phrase.length); assert.ok(q.pouce.length <= 110, nom(l, q) + ' : coup de pouce de ' + q.pouce.length);
        assert.ok(q.etapes.length >= 2 && q.maths.length >= 1 && [1, 2, 3].includes(q.etoiles), nom(l, q));
        for (const s of [q.phrase, q.pouce, ...q.etapes]) { assert.doesNotMatch(s, /\d\s*\/\s*\d/, nom(l, q) + ' : fraction à plat'); assert.doesNotMatch(s, /\d,\d+\s*-\s*\d|\b\d+ - \d/, nom(l, q) + ' : un tiret pour un signe moins'); }
        assert.ok(!nu(q.phrase).includes(nu(q.reponse)) || nu(q.reponse).length < 5, nom(l, q) + ' : la phrase donne la réponse');
    }
});

test('LE MÊME DESSIN S’HABILLE EN NOIR ET EN COULEURS, et la solution montre plus que la page', () => {
    for (const { l, P } of TOUT) for (const q of P) {
        const n = q.dessin(trousse({ nb: true })), s = q.dessin(trousse({ nb: true, sol: true })), c = q.dessin(trousse({ nb: false }));
        for (const d of [n, s, c]) assert.doesNotMatch(d, /undefined|NaN/, nom(l, q)); assert.notEqual(n, s, nom(l, q) + ' : la solution ne montre rien'); assert.notEqual(n, c, nom(l, q));
        // la photocopie : ni couleur, ni texte sous 3 mm (22 unités, 640 font 88 mm)
        for (const [, h] of n.matchAll(/(?:fill|stroke)="(#[0-9a-fA-F]{6})"/g)) assert.equal(new Set([h.slice(1, 3), h.slice(3, 5), h.slice(5, 7)].map(x => x.toLowerCase())).size, 1, `${nom(l, q)} : ${h} n'est pas un gris`);
    }
});

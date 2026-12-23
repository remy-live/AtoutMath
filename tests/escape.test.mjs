// LA SALLE DE SCIENCES — l'escape game à part (dossier `escape/`).
//
// Rémy : « fais en un seul, je le testerai avec les élèves ». Le professeur aura la
// liste des codes à la main pendant l'heure : elle doit dire vrai, et chaque code
// doit être le SEUL possible avec ce qui se lit dans la salle.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { enigmeDe, codesDuTiroir, messageDuCode, coupsDePouce, lecteurDe, ROLES, NOMBRE_DE_GROUPES, HAUT } from '../escape/js/enigme.js';
import { indices, scene } from '../escape/js/salle.js';

const RACINE = new URL('..', import.meta.url).pathname;
const TOUS = Array.from({ length: NOMBRE_DE_GROUPES }, (_, i) => enigmeDe(i + 1));
const nu = (h) => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

test('CHAQUE TIROIR N\'A QU\'UN CODE POSSIBLE AVEC LES DEUX INDICES', () => {
    for (const e of TOUS) {
        assert.equal(codesDuTiroir(e.diviseur, e.r).length, 1, `groupe ${e.groupe}`);
        // Et il faut les DEUX : le tableau seul en laisse plusieurs.
        assert.ok(90 / e.diviseur > 5);
        assert.match(e.tiroir, /^\d{2}$/);
    }
});

test('CHAQUE PORTE : trois chiffres, une durée entière, un volume entier de litres', () => {
    for (const e of TOUS) {
        assert.match(e.porte, /^\d{3}$/, `groupe ${e.groupe}`);
        assert.ok(Number.isInteger(e.volume) && Number.isInteger(e.volume / e.litres));
        assert.equal(Number(e.porte), e.L * e.l * (e.trait - e.eau) / 1000 / e.litres * e.minutes);
        // Les poissons ont de quoi nager, et le trait est sous le bord.
        assert.ok(e.eau >= 15 && e.eau < e.trait && e.trait < HAUT);
    }
});

test('AUCUNE ERREUR HABITUELLE N\'OUVRE LA PORTE, et chacune a son message', () => {
    for (const e of TOUS) {
        for (const [nom, v] of Object.entries(e.pieges)) assert.ok(Math.abs(v - Number(e.porte)) >= 1, `groupe ${e.groupe} : ${nom}`);
        assert.match(messageDuCode(e, 'porte', String(Math.round(e.pieges.vide))), /pas vide/);
        assert.match(messageDuCode(e, 'porte', String(e.volume).padStart(3, '0')), /minutes/);
    }
});

test('LE CODE DU VOISIN NE SERT À RIEN, et l\'élève l\'apprend', () => {
    assert.equal(new Set(TOUS.map((e) => e.porte)).size, NOMBRE_DE_GROUPES);
    assert.equal(new Set(TOUS.map((e) => e.tiroir)).size, NOMBRE_DE_GROUPES);
    assert.match(messageDuCode(TOUS[0], 'porte', TOUS[1].porte), /autre groupe/);
});

test('NI LES INDICES NI LES COUPS DE POUCE NE DONNENT UN CODE OU UNE HAUTEUR', () => {
    for (const e of TOUS) {
        const I = indices(e);
        for (const [id, x] of Object.entries(I)) {
            const t = nu(x.h);
            assert.ok(!new RegExp(`\\b(${e.porte}|${e.tiroir})\\b`).test(t), `groupe ${e.groupe}, ${id} : « ${t} »`);
        }
        // Les deux hauteurs se LISENT sur la règle : seules les dizaines y sont écrites.
        assert.ok(!new RegExp(`\\b(${e.eau}|${e.trait})\\b`).test(nu(I.aquarium.h)));
        for (const ouvert of [false, true]) for (const p of coupsDePouce(e, ouvert)) {
            // La largeur vaut parfois 30 cm, comme la hauteur à trouver : elle est écrite
            // sur l'aquarium, la redire n'apprend rien.
            const secrets = [e.porte, e.tiroir, e.volume, e.ajout].filter((x) => Number(x) !== e.L && Number(x) !== e.l);
            assert.ok(!new RegExp(`\\b(${secrets.join('|')})\\b`).test(p), p);
        }
    }
});

test('TOUT CE QU\'ON PEUT TOUCHER DANS LA SALLE A SON INDICE, et l\'inverse', () => {
    const dessin = scene(TOUS[0]);
    const objets = [...dessin.matchAll(/data-o="(\w+)"/g)].map((m) => m[1]).sort();
    assert.deepEqual(objets, Object.keys(indices(TOUS[0])).sort());
    assert.equal(objets.length, 10);
});

test('LE DOSSIER EST À PART, ET SES ADRESSES PORTENT TOUTES LE MÊME NUMÉRO', () => {
    for (const f of ['index.html', 'sw.js']) assert.ok(!readFileSync(RACINE + f, 'utf8').includes('escape/'));
    const numeros = new Set();
    for (const f of ['index.html', ...readdirSync(`${RACINE}escape/js`).map((x) => `js/${x}`)]) {
        for (const m of readFileSync(`${RACINE}escape/${f}`, 'utf8').matchAll(/(?:from |href=|src=)["'](?!\.\.\/vendor)([^"']+\.(?:js|css))(\?e=\d+)?["']/g)) {
            assert.ok(m[2], `${f} : ${m[1]} sans numéro resterait dans le cache du site`);
            numeros.add(m[2]);
        }
    }
    assert.equal(numeros.size, 1);
});

test('ÊTRE TROIS SERT À QUELQUE CHOSE : personne ne sort sans les deux autres', () => {
    // Rémy : « quel intérêt d'être en groupe du coup ? »
    const INUTILES = ['horloge', 'flocons', 'squelette'];
    const objets = Object.keys(indices(TOUS[0]));
    assert.deepEqual(Object.values(ROLES).flat().sort(), [...objets].sort(), 'chaque objet a un lecteur, et un seul');
    assert.notEqual(lecteurDe('tableau'), lecteurDe('microscope'), 'les deux indices du tiroir sont chez deux élèves');
    const porte = ['porte', 'aquarium', 'affiche', 'tiroir'];
    assert.equal(new Set(porte.map(lecteurDe)).size, 3, 'la porte demande les trois');
    for (const [r, l] of Object.entries(ROLES)) {
        assert.ok(l.some((o) => ['tableau', 'microscope', ...porte].includes(o)), `élève ${r} : rien d'indispensable`);
        assert.equal(l.filter((o) => INUTILES.includes(o)).length, 1, `élève ${r} : un objet inutile, pour qu'il ait à trier`);
    }
});

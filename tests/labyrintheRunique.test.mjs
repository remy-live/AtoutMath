// LE LABYRINTHE DES CLÉS RUNIQUES — ce que le portage et le lot 1 garantissent.
//
// Rémy, 15 décembre : « Dans atout math tu mets ce jeu (peut être en cachant
// l'éditeur) et en ajoutant ces améliorations ». Voir
// js/games/labyrintheRuniqueMoteur.js et js/games/labyrintheRunique.js.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';

const lire = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const BRUT = lire('js/games/labyrintheRuniqueMoteur.js');
// Le style est un gabarit : sansCommentaires y prend les apostrophes des
// commentaires CSS pour des chaînes. Les règles de style se lisent donc brutes.
const MOTEUR = sansCommentaires(BRUT);

test('l\'atelier est caché, et Tab n\'y mène plus', () => {
    assert.match(BRUT, /#editor-sidebar, #btn-open-sidebar \{ display: none !important; \}/);
    assert.doesNotMatch(MOTEUR, /e\.code === 'Tab' \|\| e\.code === 'KeyM'/);
    assert.doesNotMatch(MOTEUR, /btn-share-level'\)\.addEventListener/);
});

test('le jeu ne touche pas la page hors de sa boîte, et s\'arrête en quittant', () => {
    assert.doesNotMatch(MOTEUR, /document\.(getElementById|querySelector|body|execCommand)|window\.onload/);
    assert.match(MOTEUR, /if \(!clavierPourNous\(e\)\) return;/);
    assert.match(MOTEUR, /cancelAnimationFrame\(idBoucle\)/);
});

test('au doigt, une croix et un bouton Action', () => {
    assert.match(BRUT, /data-lr-dir="haut"/);
    assert.match(BRUT, /@media \(pointer: coarse\) \{\s*\.lr-pad \{ display: grid; \}/);
});

test('une recette à trois clés calcule de gauche à droite, une opération par clé', () => {
    assert.match(MOTEUR, /const ops = caul\.ops \|\| \[caul\.op\];/);
    assert.match(MOTEUR, /if \(caul\.ingredients\.length < ops\.length \+ 1\)/);
    assert.match(MOTEUR, /const ops = rank === 'apprentice' \? \['\+', '\+'\] : \['\+', '×'\];/);
    assert.match(MOTEUR, /\(a \+ b\) \* c/);
});

test('une clé forgée sans indice rend un cœur', () => {
    assert.match(MOTEUR, /if \(brassee && !STATE\.indiceUtilise\)/);
    assert.match(MOTEUR, /STATE\.indiceUtilise = true;/);
    assert.match(MOTEUR, /STATE\.indiceUtilise = false;/);
});

test('douze lettres de clé : un Grand Donjon en demande neuf', () => {
    const m = MOTEUR.match(/const keyChars = \[([^\]]*)\]/);
    assert.ok(m);
    const lettres = m[1].split(',').map(x => x.trim());
    assert.ok(lettres.length >= 9, lettres.join(' '));
    assert.equal(new Set(lettres).size, lettres.length);
});

test('au catalogue, compté en portes, sans note', () => {
    const index = sansCommentaires(lire('js/core/activities/index.js'));
    assert.match(index, /\['labyrinthe-runique', 'Le Labyrinthe des Clés Runiques', 'labyrintheRunique', 'engineLabyrintheRunique', 'porte', 6\]/);
    const sansNote = index.slice(index.indexOf('const SANS_NOTE'), index.indexOf('SANS_NOTE.forEach'));
    assert.match(sansNote, /'labyrinthe-runique'/);
    assert.match(lire('js/data/calcul.js'), /id: 'calc-labyrinthe-runique'/);
});

// ---------------------------------------------------------------- lot 2
import { choisirReliques, glisser, RELIQUES, sallesDuDonjon, herseVoulueOuverte, JOKER } from '../js/games/labyrintheRuniqueMoteur.js';

test('trois reliques au choix, jamais une qu\'on possède, et le Cœur quand tout est pris', () => {
    const toutes = new Set(RELIQUES.map(r => r.id));
    assert.equal(toutes.size, 6);
    for (let k = 0; k < 40; k++) {
        const prises = new Set(['boots', 'mirror']);
        const offre = choisirReliques(prises, Math.random);
        assert.equal(offre.length, 3);
        assert.ok(offre.every(r => !prises.has(r.id)), offre.map(r => r.id).join(' '));
    }
    assert.deepEqual(choisirReliques(toutes).map(r => r.id), ['heart']);
});

test('la glace fait glisser, la plume presque plus', () => {
    assert.deepEqual(glisser(3, 0, 0, 0, 0.1, false, false), { vx: 0, vy: 0 });
    const sans = glisser(3, 0, 0, 0, 0.1, true, false).vx;
    const avec = glisser(3, 0, 0, 0, 0.1, true, true).vx;
    assert.ok(sans > 2 && avec < 1, `${sans} / ${avec}`);
});

test('le Sapeur ne pousse jamais une caisse : il la renvoie à sa place de départ', () => {
    const i = MOTEUR.indexOf('function iaSapeur');
    const corps = MOTEUR.slice(i, MOTEUR.indexOf('function advanceToNextFloor'));
    assert.doesNotMatch(corps, /tryPushCrateAt/);
    assert.match(corps, /cible\.x = cible\.rx = cible\.x0;/);
    assert.match(MOTEUR, /x0: x, y0: y, sunk: false/);
});

test('le Gardien tourne autour de la clé, prépare, charge, puis souffle', () => {
    for (const m of ["'prepare'", "'charge'", "'souffle'", "'patrouille'"]) assert.ok(MOTEUR.includes(`en.mode = ${m}`) || MOTEUR.includes(`mode: ${m}`), m);
    assert.match(MOTEUR, /enemies\.push\(\{ type: 'guardian', x: ax \+ 1\.2, y: ay \+ 1, ax, ay \}\)/);
});

// ---------------------------------------------------------------- lot 3

test('un mur, et un seul, sépare deux salles : les portes ne se contournent plus', () => {
    for (const n of [4, 5]) {
        const { W, rooms } = sallesDuDonjon(n);
        for (let i = 0; i + 1 < rooms.length; i++) {
            assert.equal(rooms[i + 1].x - (rooms[i].x + rooms[i].w), 1, `salles ${i} et ${i + 1}`);
        }
        const der = rooms.at(-1);
        assert.equal(W - (der.x + der.w), 1, 'le mur du bord');
        assert.ok(rooms.every(r => r.w >= 4), 'quatre cases de large : la recette pose trois clés distinctes');
    }
});

test('la herse s\'ouvre par une caisse sur la dalle, le chevalier dessus, ou un levier', () => {
    const dalles = [{ x: 3, y: 8 }];
    assert.equal(herseVoulueOuverte(dalles, [], [], { x: 1.5, y: 6.5 }), false);
    assert.equal(herseVoulueOuverte(dalles, [], [{ x: 3, y: 8, sunk: false }], null), true);
    assert.equal(herseVoulueOuverte(dalles, [], [{ x: 3, y: 8, sunk: true }], null), false);
    assert.equal(herseVoulueOuverte(dalles, [], [], { x: 3.4, y: 8.6 }), true);
    assert.equal(herseVoulueOuverte([], [{ actif: true }], [], null), true);
});

test('la herse fermée arrête le chevalier ET les caisses', () => {
    for (const f of ['canPlayerOccupy', 'isCellFreeForCrate']) {
        const i = MOTEUR.indexOf(`function ${f}`);
        assert.match(MOTEUR.slice(i, MOTEUR.indexOf('return true;', i)), /herseFermeeEn\(gx, gy\)/, f);
    }
});

test('la clé joker ouvre une porte sans rien envoyer au carnet, et ne se verse pas', () => {
    assert.ok(JOKER < 0, 'aucune porte ne vaut un nombre négatif');
    assert.match(MOTEUR, /if \(options\.surPorte && !joker\)/);
    assert.match(MOTEUR, /if \(p\.heldKey\.value === JOKER\) \{\s*showBanner\('La clé joker ne se verse pas/);
});

test('« Sans erreur » : une mauvaise porte ou un cœur perdu suffit à perdre le bonus', () => {
    const blesse = MOTEUR.slice(MOTEUR.indexOf('function hurtPlayer'), MOTEUR.indexOf('function deplacerEnnemi'));
    assert.match(blesse, /noterFaute\(\);/);
    assert.match(MOTEUR, /sfx\.playWrongKey\(\);\s*noterFaute\(\);/);
    assert.match(MOTEUR, /const sansErreur = !STATE\.fautesEtage;/);
    assert.match(MOTEUR, /STATE\.fautesEtage = 0;/);
});

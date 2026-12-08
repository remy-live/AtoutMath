// `tools/remplacer.mjs` DIT POURQUOI IL REFUSE — remarque 111, outil 4.
//
// Douze entrées du journal, et une friction close en septembre qui est
// revenue. Le refus était juste ; c'est son silence qui coûtait : « 0
// occurrence » ne disait pas l'espace insécable, le retrait de douze espaces au
// lieu de vingt, l'apostrophe courbe. On retapait le texte trois fois avant de
// relire le fichier.
//
// LES FONCTIONS DU DIAGNOSTIC s'éprouvent sans disque. LE RESTE — tout ou
// rien sur plusieurs fichiers, pas de « ok » sur une paire non écrite, le
// refus d'une séquence « ’ » en six signes, le gros effacement — ne se
// voit qu'en lançant l'outil : on le lance, sur des fichiers temporaires.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { candidatLePlusProche, nommerSigne, lignesOu } from '../tools/remplacer.mjs';

const OUTIL = fileURLToPath(new URL('../tools/remplacer.mjs', import.meta.url));

test('une espace INSÉCABLE dans le fichier est nommée, à sa place', () => {
    const c = candidatLePlusProche('// Durée : 4 h de travail\nautre\n', 'Durée : 4 h de');
    assert.ok(c, 'un candidat doit être trouvé');
    assert.equal(c.ligne, 1);
    assert.equal(c.demande, ' ');
    assert.equal(c.trouve, ' ');
    assert.match(nommerSigne(c.trouve), /INSÉCABLE/);
});

test('un retrait trop long se COMPTE des deux côtés', () => {
    const c = candidatLePlusProche('function f() {\n            return 1;\n}\n', '                    return 1;');
    assert.ok(c);
    assert.equal(c.ligne, 2);
    assert.match(c.repetition || '', /20 espace\(s\).*en a 12/);
});

test('une apostrophe courbe se trouve même dans un morceau court d\'une ligne longue', () => {
    // MESURÉ : avec le coefficient de Dice, ce morceau tombait à 27 % et
    // l'outil répondait « rien de ressemblant ».
    const c = candidatLePlusProche('const a = 1;\n            return \'l’élève\';\n', '\'l\'élève\'');
    assert.ok(c, 'le morceau court doit trouver sa ligne');
    assert.equal(c.ligne, 2);
    assert.equal(c.demande, '\'');
    assert.equal(c.trouve, '’');
});

test('les occurrences en trop sont situées', () => {
    assert.deepEqual(lignesOu('const x = 1;\nconst x2;\nautre\nconst x3;\n', 'const x'), [1, 2, 4]);
});

// ── L'OUTIL, LANCÉ ────────────────────────────────────────────────────────

function dossier() {
    const d = mkdtempSync(join(tmpdir(), 'remplacer-'));
    // UN PAQUET « type: module », COMME LE DÉPÔT. Mesuré : hors d'un tel
    // paquet, `node --check` rend 0 sur un `.js` à la syntaxe cassée
    // (« export const b = ; »), et l'épreuve de la remise accusait l'outil.
    writeFileSync(join(d, 'package.json'), '{ "type": "module" }\n');
    writeFileSync(join(d, 'a.js'), 'function f() { return 1; }\n');
    writeFileSync(join(d, 'b.js'), 'export const b = 2;\n');
    return d;
}
const lancer = (args) => spawnSync('node', [OUTIL, ...args], { encoding: 'utf8' });
const paires = (d, p) => { const f = join(d, 'paires.json'); writeFileSync(f, JSON.stringify(p)); return f; };

test('plusieurs fichiers : un seul texte manque, AUCUN fichier n\'est écrit, et aucun « ok » n\'est dit', () => {
    const d = dossier();
    try {
        const r = lancer(['--depuis', paires(d, [
            { fichier: join(d, 'a.js'), ancien: 'function f', nouveau: 'function g' },
            { fichier: join(d, 'b.js'), ancien: 'export const c', nouveau: 'x' }
        ])]);
        assert.equal(r.status, 1);
        assert.equal(readFileSync(join(d, 'a.js'), 'utf8'), 'function f() { return 1; }\n', 'a.js ne doit pas bouger');
        assert.ok(!/^\s+ok\s/m.test(r.stdout), 'un « ok » sur une paire non écrite est un vert qui ment');
        assert.match(r.stdout, /PAS écrite/);
    } finally { rmSync(d, { recursive: true, force: true }); }
});

test('plusieurs fichiers : la syntaxe cassée dans l\'un remet les DEUX', () => {
    const d = dossier();
    try {
        const r = lancer(['--depuis', paires(d, [
            { fichier: join(d, 'a.js'), ancien: 'function f', nouveau: 'function g' },
            { fichier: join(d, 'b.js'), ancien: 'export const b = 2;', nouveau: 'export const b = ;' }
        ])]);
        assert.equal(r.status, 1);
        assert.equal(readFileSync(join(d, 'a.js'), 'utf8'), 'function f() { return 1; }\n');
        assert.equal(readFileSync(join(d, 'b.js'), 'utf8'), 'export const b = 2;\n');
    } finally { rmSync(d, { recursive: true, force: true }); }
});

test('plusieurs fichiers : tout passe, tout est écrit', () => {
    const d = dossier();
    try {
        const r = lancer(['--depuis', paires(d, [
            { fichier: join(d, 'a.js'), ancien: 'function f', nouveau: 'function g' },
            { fichier: join(d, 'b.js'), ancien: 'b = 2', nouveau: 'b = 3' }
        ])]);
        assert.equal(r.status, 0, r.stdout + r.stderr);
        assert.match(readFileSync(join(d, 'a.js'), 'utf8'), /function g/);
        assert.match(readFileSync(join(d, 'b.js'), 'utf8'), /b = 3/);
    } finally { rmSync(d, { recursive: true, force: true }); }
});

test('« \\u2019 » écrit en six signes est refusé — sauf --echappements', () => {
    const d = dossier();
    try {
        const p = paires(d, [{ ancien: 'return 1', nouveau: 'return \'l\\u2019élève\'' }]);
        const r = lancer([join(d, 'a.js'), '--depuis', p]);
        assert.equal(r.status, 1);
        assert.match(r.stdout, /SIX SIGNES/);
        assert.equal(lancer([join(d, 'a.js'), '--depuis', p, '--echappements']).status, 0);
    } finally { rmSync(d, { recursive: true, force: true }); }
});

test('« combien » exige le nombre annoncé, ni plus ni moins', () => {
    const d = dossier();
    try {
        writeFileSync(join(d, 'c.txt'), 'x\nx\nx\n');
        assert.equal(lancer([join(d, 'c.txt'), '--depuis', paires(d, [{ ancien: 'x', nouveau: 'y', combien: 2 }])]).status, 1);
        assert.equal(lancer([join(d, 'c.txt'), '--depuis', paires(d, [{ ancien: 'x', nouveau: 'y', combien: 3 }])]).status, 0);
        assert.equal(readFileSync(join(d, 'c.txt'), 'utf8'), 'y\ny\ny\n');
    } finally { rmSync(d, { recursive: true, force: true }); }
});

test('effacer beaucoup se dit, et se demande', () => {
    const d = dossier();
    try {
        const long = Array.from({ length: 50 }, (_, i) => `// ligne ${i}`).join('\n') + '\n';
        writeFileSync(join(d, 'l.js'), long + 'const z = 1;\n');
        const p = paires(d, [{ ancien: long, nouveau: '// fini\n' }]);
        const r = lancer([join(d, 'l.js'), '--depuis', p]);
        assert.equal(r.status, 1);
        assert.match(r.stdout, /efface 50 ligne/);
        assert.equal(lancer([join(d, 'l.js'), '--depuis', p, '--gros']).status, 0);
    } finally { rmSync(d, { recursive: true, force: true }); }
});

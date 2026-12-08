// `tools/avantApres.mjs` — la même mesure sur le code d'avant puis sur celui
// d'aujourd'hui (remarque 112, outil 6 de la distillation).
//
// CE QU'ON GARDE, et que le journal a payé :
//   · l'AVANT est la version de la révision, et les fichiers reviennent tels
//     qu'ils étaient — un `git checkout` à la main avait emporté dix-huit
//     lignes non committées (13 novembre) ;
//   · un fichier NON NOMMÉ ne bouge pas, même modifié ;
//   · un fichier identique à sa révision n'a pas d'avant : refus ;
//   · une mesure qui rend le même relevé des deux côtés le DIT — une sonde
//     lancée sur le code intact avait rendu un verdict rassurant (22 octobre).
//
// On le lance pour de vrai, dans un petit dépôt git temporaire.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync, execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lignesPropres, sansBruit } from '../tools/avantApres.mjs';

const OUTIL = fileURLToPath(new URL('../tools/avantApres.mjs', import.meta.url));

function depot() {
    const d = mkdtempSync(join(tmpdir(), 'avant-apres-'));
    const git = (...a) => execFileSync('git', ['-c', 'user.email=essai@essai.test', '-c', 'user.name=essai', ...a], { cwd: d, stdio: 'ignore' });
    git('init', '-q');
    writeFileSync(join(d, 'f.txt'), 'ancien\n');
    writeFileSync(join(d, 'g.txt'), 'g committé\n');
    git('add', '.');
    git('commit', '-q', '-m', 'départ');
    writeFileSync(join(d, 'f.txt'), 'nouveau\n');
    // NON NOMMÉ et modifié : il ne doit pas bouger.
    writeFileSync(join(d, 'g.txt'), 'g en cours, pas committé\n');
    return d;
}
const lancer = (d, args) => spawnSync('node', [OUTIL, ...args], { cwd: d, encoding: 'utf8' });

test('l\'avant est la révision, l\'après est aujourd\'hui, et rien d\'autre ne bouge', () => {
    const d = depot();
    try {
        const r = lancer(d, ['cat f.txt', '--', 'f.txt']);
        assert.equal(r.status, 0, r.stdout + r.stderr);
        assert.match(r.stdout, /SEULEMENT AVANT \(1\)[\s\S]*− ancien/);
        assert.match(r.stdout, /SEULEMENT APRÈS \(1\)[\s\S]*\+ nouveau/);
        assert.match(r.stdout, /DISTINGUE LES DEUX CODES/);
        assert.equal(readFileSync(join(d, 'f.txt'), 'utf8'), 'nouveau\n', 'le fichier nommé revient');
        assert.equal(readFileSync(join(d, 'g.txt'), 'utf8'), 'g en cours, pas committé\n', 'le fichier non nommé ne bouge pas');
    } finally { rmSync(d, { recursive: true, force: true }); }
});

test('le fichier revient même quand la commande échoue', () => {
    const d = depot();
    try {
        const r = lancer(d, ['cat f.txt; exit 3', '--', 'f.txt']);
        assert.match(r.stdout, /code 3/);
        assert.equal(readFileSync(join(d, 'f.txt'), 'utf8'), 'nouveau\n');
    } finally { rmSync(d, { recursive: true, force: true }); }
});

test('pas d\'avant : refus', () => {
    const d = depot();
    try {
        const r = lancer(d, ['cat g.txt', '--', 'inexistant.txt']);
        assert.equal(r.status, 2);
        assert.match(r.stderr, /pas d'AVANT/);
    } finally { rmSync(d, { recursive: true, force: true }); }
});

test('une mesure aveugle le dit, et rend un code d\'échec', () => {
    const d = depot();
    try {
        const r = lancer(d, ['echo toujours pareil', '--', 'f.txt']);
        assert.equal(r.status, 1);
        assert.match(r.stdout, /NE DISTINGUE PAS/);
        assert.equal(readFileSync(join(d, 'f.txt'), 'utf8'), 'nouveau\n');
    } finally { rmSync(d, { recursive: true, force: true }); }
});

test('les lignes propres à chaque relevé, et le bruit qui ne dit rien du code', () => {
    assert.deepEqual(lignesPropres(['a', 'b', 'b', 'c'], ['b', 'c', 'd']), ['a', 'b']);
    assert.equal(sansBruit('[12.3 s] tom.b : fin en 11 s sur 127.0.0.1:9123'), '[‹durée›] tom.b : fin en ‹durée› sur 127.0.0.1:‹port›');
});

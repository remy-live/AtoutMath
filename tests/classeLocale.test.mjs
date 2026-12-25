// ATOUTMATH SUR LE MAC DU PROFESSEUR, SANS INTERNET — remarque 269.
//
// Le serveur intégré de PHP ne lit pas `.htaccess` : ce que l'hébergeur refuse, tools/classe/routeur.php doit le refuser. Ces
// épreuves le démarrent pour de vrai, sur une base neuve, et demandent ce qu'une tablette curieuse demanderait.

import { sansCommentaires } from './helpers.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import http from 'node:http';

const R = new URL('..', import.meta.url).pathname, lire = (f) => readFileSync(R + f, 'utf8');
const demander = (port, path, headers = {}) => new Promise((ok, non) => { http.get({ port, path, headers, agent: false }, r => { const b = []; r.on('data', d => b.push(d)); r.on('end', () => ok({ code: r.statusCode, h: r.headers, corps: Buffer.concat(b) })); }).on('error', non); });

test('LE SITE DE LA CLASSE : ce qu\'il sert, et ce qu\'il refuse', async () => {
    const D = mkdtempSync(join(tmpdir(), 'classe-')), port = 20000 + process.pid % 20000;
    execFileSync('php', [R + 'tools/classe/preparer.php', D]); const compte = JSON.parse(readFileSync(D + '/compte.json', 'utf8'));
    execFileSync('php', [R + 'tools/classe/preparer.php', D]); assert.deepEqual(JSON.parse(readFileSync(D + '/compte.json', 'utf8')), compte, 'une seconde préparation ne change rien');
    assert.match(compte.mdp, /^[a-z]+-[a-z]+-\d{4}$/); for (const f of ['config.php', 'compte.json']) assert.equal(statSync(`${D}/${f}`).mode & 0o077, 0, `${f} se lit par d'autres que le professeur`);
    const php = spawn('php', ['-S', `127.0.0.1:${port}`, '-t', R, R + 'tools/classe/routeur.php'], { env: { ...process.env, ATOUTMATH_CONFIG: D + '/config.php', ATOUTMATH_DONNEES: D }, stdio: 'ignore' });
    try {
        for (let i = 0; i < 50; i++) { try { await demander(port, '/manifest.webmanifest'); break; } catch (e) { await new Promise(ok => setTimeout(ok, 100)); } }
        for (const u of ['/api/config.php', '/api/data/', '/api/lib/db.php', '/API/config.php', '/.git/config', '/.htaccess', '/tools/version.mjs', '/tools/classe/page.php', '/tests/helpers.mjs', '/docs/architecture.md', '/CLAUDE.md', '/AtoutMath-classe.command', '/package.json', '/deposer.php', '/api/%64ata/x', '/js/../api/config.php', '/..%2f..%2f..%2fetc/passwd', '/nexistepas.js'])
            assert.equal((await demander(port, u)).code, 404, u);
        const page = await demander(port, '/'); assert.equal(page.code, 200); assert.match(page.corps.toString(), /AtoutMath/); assert.match(page.h['content-security-policy'], /default-src 'self'/);
        const js = await demander(port, '/js/app.js', { 'Accept-Encoding': 'gzip' }); assert.equal(js.h['content-encoding'], 'gzip'); assert.match(js.h['content-type'], /javascript/); assert.ok(js.corps.length < statSync(R + 'js/app.js').size / 2);
        assert.equal((await demander(port, '/js/app.js', { 'If-None-Match': js.h.etag })).code, 304); assert.equal((await demander(port, '/KXRT')).code, 200, 'un lien court');
        assert.match((await demander(port, '/api/teacher/classes')).h['content-type'], /json/); const classe = await demander(port, '/classe'); assert.equal(classe.code, 200); assert.ok(classe.corps.toString().includes(compte.mdp));
    } finally { php.kill('SIGKILL'); rmSync(D, { recursive: true, force: true }); }
});

test('LE MOT DE PASSE NE SE MONTRE QU\'À L\'ORDINATEUR LUI-MÊME', () => {
    assert.match(sansCommentaires(lire('tools/classe/routeur.php')), /if \(\$chemin === '\/classe'\) \{\s*if \(!\$ici\) \{ http_response_code\(404\); return true; \}/);
});

test('ON NE LANCE QUE LE PHP QU\'ON A VÉRIFIÉ : une empreinte par Mac, comparée avant d\'ouvrir', () => {
    const s = lire('AtoutMath-classe.command'); assert.equal((s.match(/EMPREINTE=[0-9a-f]{64}\b/g) || []).length, 3); assert.ok(s.indexOf('= "$EMPREINTE" ] ||') > 0 && s.indexOf('= "$EMPREINTE" ] ||') < s.indexOf('tar -xzf')); assert.ok(statSync(R + 'AtoutMath-classe.command').mode & 0o100, 'le fichier doit pouvoir se double-cliquer');
    for (const f of ['AtoutMath.command', 'AtoutMath-classe.command']) assert.ok(lire('.deployignore').split('\n').includes(f)); assert.match(lire('.htaccess'), /\.\*\\\.command/);
});

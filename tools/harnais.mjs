#!/usr/bin/env node
// LES TROIS HARNAIS, D'UNE COMMANDE — et un verdict qui sait de QUEL code il parle.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// POURQUOI CE FICHIER EXISTE (remarque 111, `/distill` du 8 décembre).
//
// Avant chaque commit, la même ligne de shell, recopiée à la main — six fois
// le seul 8 décembre — pour lancer `npm test`, `php tools/testApi.php` et
// `node tools/boutEnBout.mjs` à la suite, chacun dans son fichier, puis trois
// `grep` pour en lire le verdict. Et deux pièges du journal des frictions :
//
//   · « Un verdict de harnais PÉRIMÉ se lit comme un verdict frais » (1er
//     décembre) : un commit poussé sur le verdict d'un code qui n'était plus
//     celui du commit ;
//   · « Retoucher un fichier pendant que le harnais tourne invalide la
//     mesure » (26 septembre).
//
// D'OÙ L'EMPREINTE : au départ, l'outil note le commit et le contenu de chaque
// fichier modifié ou nouveau ; à l'arrivée, il la recalcule. Un fichier touché
// PENDANT la mesure est nommé, et le verdict est dit périmé. `--dire`, plus
// tard, dit si le dernier verdict vaut encore pour l'arbre tel qu'il est.
//
//   node tools/harnais.mjs                 les trois, à la suite (≈ 10 min) ; une ligne de verdict à la fin
//   node tools/harnais.mjs --seul npm      un seul : npm, api ou bout
//   node tools/harnais.mjs --dire          le dernier verdict, et s'il vaut pour l'arbre actuel
//
// Les sorties complètes restent où on les lisait : tools/tmp/npm-test.txt,
// tools/tmp/api.txt, tools/tmp/bout.txt. Le verdict est dans tools/tmp/harnais.json.
// Code de sortie : 0 si tout passe ET que l'arbre n'a pas bougé, 1 sinon.

import { spawn, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync, unlinkSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..');
const TMP = join(RACINE, 'tools', 'tmp');
const VERDICT = join(TMP, 'harnais.json');
const VERROU = join(TMP, 'harnais.verrou');

const HARNAIS = {
    npm: { nom: 'npm test', commande: 'npm test', sortie: 'npm-test.txt', duree: '≈ 4 min' },
    api: { nom: 'testApi', commande: 'php tools/testApi.php', sortie: 'api.txt', duree: '≈ 30 s' },
    bout: { nom: 'bout en bout', commande: 'node tools/boutEnBout.mjs', sortie: 'bout.txt', duree: '≈ 5 min' }
};

const git = (...args) => execFileSync('git', args, { cwd: RACINE, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

/**
 * L'EMPREINTE DE L'ARBRE : le commit, et l'empreinte du contenu de chaque
 * fichier modifié, supprimé ou nouveau (hors de ce que .gitignore écarte —
 * tools/tmp/ compris, donc les sorties du harnais ne la font pas bouger).
 */
export function empreinteDeLArbre() {
    const tete = git('rev-parse', 'HEAD').trim();
    const changes = git('diff', 'HEAD', '--name-only', '-z').split('\0').filter(Boolean);
    const nouveaux = git('ls-files', '--others', '--exclude-standard', '-z').split('\0').filter(Boolean);
    const fichiers = {};
    for (const f of [...new Set([...changes, ...nouveaux])].sort()) {
        const chemin = join(RACINE, f);
        // UN DOSSIER N'A PAS DE CONTENU À EMPREINTER : une copie de travail
        // d'agent (.claude/worktrees/…) apparaît comme un dossier non suivi,
        // et sa lecture faisait planter le harnais APRÈS dix minutes de mesure
        // réussie, sans verdict (journal, 15 décembre).
        if (existsSync(chemin) && statSync(chemin).isDirectory()) { fichiers[f] = 'dossier'; continue; }
        fichiers[f] = existsSync(chemin) ? createHash('sha256').update(readFileSync(chemin)).digest('hex').slice(0, 16) : 'supprimé';
    }
    const tout = createHash('sha256').update(tete + JSON.stringify(fichiers)).digest('hex').slice(0, 12);
    return { tete, fichiers, empreinte: tout };
}

/** Les fichiers dont le contenu diffère d'une empreinte à l'autre. */
export function fichiersQuiOntBouge(a, b) {
    const noms = new Set([...Object.keys(a.fichiers), ...Object.keys(b.fichiers)]);
    const bouges = [...noms].filter(f => a.fichiers[f] !== b.fichiers[f]).sort();
    if (a.tete !== b.tete) bouges.unshift(`(commit ${a.tete.slice(0, 7)} → ${b.tete.slice(0, 7)})`);
    return bouges;
}

/** Lire le verdict d'un harnais dans sa sortie. */
export function lireLaSortie(cle, texte) {
    if (cle === 'npm') {
        const n = (motif) => Number((texte.match(motif) || [])[1] ?? NaN);
        const echecs = [...texte.matchAll(/^not ok \d+ - (.+)$/gm)].map(m => m[1]);
        const tests = n(/^# tests (\d+)/m), pass = n(/^# pass (\d+)/m), fail = n(/^# fail (\d+)/m);
        const ok = Number.isFinite(tests) && fail === 0;
        return { ok, dit: Number.isFinite(tests) ? `npm ${pass}/${tests}` : 'npm : pas de compte final', echecs };
    }
    if (cle === 'api') {
        const tout = texte.match(/Tout passe\S*\s+—\s+(\d+) vérifications/);
        const echecs = [...texte.matchAll(/^\s*·\s+(.+)$/gm)].map(m => m[1].slice(0, 160));
        const n = texte.match(/(\d+) échec\(s\)\S* sur (\d+) vérifications/);
        return { ok: !!tout, dit: tout ? `API ${tout[1]}` : n ? `API ${n[1]} échec(s) sur ${n[2]}` : 'API : pas de verdict', echecs };
    }
    const propre = /fenêtres natives et erreurs de page : 0/.test(texte);
    const synchro = /TOUT SE SYNCHRONISE\./.test(texte);
    const echecs = [...texte.matchAll(/^\s*(?:✗|ÉCHEC|échec)\s*(.+)$/gm)].map(m => m[1].slice(0, 160));
    return { ok: propre && synchro, dit: propre && synchro ? 'bout en bout propre' : `bout en bout : ${propre ? '' : 'fenêtres natives ou erreurs de page ; '}${synchro ? '' : 'ne se synchronise pas'}`, echecs };
}

function lancer(cle) {
    const h = HARNAIS[cle];
    return new Promise((ok) => {
        const debut = Date.now();
        const p = spawn('bash', ['-c', `${h.commande} > "${join(TMP, h.sortie)}" 2>&1`], { cwd: RACINE, stdio: 'ignore' });
        p.on('close', (code) => {
            const texte = existsSync(join(TMP, h.sortie)) ? readFileSync(join(TMP, h.sortie), 'utf8') : '';
            ok({ cle, code, secondes: Math.round((Date.now() - debut) / 1000), ...lireLaSortie(cle, texte) });
        });
    });
}

function navigateursDeSonde() {
    try { return Number(execFileSync('pgrep', ['-f', '-c', '/opt/pw-browsers/'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()) || 0; }
    catch (e) { return 0; }   // pgrep rend 1 quand il ne trouve rien
}

const vivant = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return false; } };

function dire() {
    if (!existsSync(VERDICT)) {
        const pid = existsSync(VERROU) ? Number(readFileSync(VERROU, 'utf8')) : 0;
        console.log(pid && vivant(pid) ? `Aucun verdict : un harnais tourne (processus ${pid}), attendre sa fin.` : 'Aucun verdict : lancer `node tools/harnais.mjs`.');
        process.exit(1);
    }
    const v = JSON.parse(readFileSync(VERDICT, 'utf8'));
    const maintenant = empreinteDeLArbre();
    const bouges = fichiersQuiOntBouge({ tete: v.tete, fichiers: v.fichiers }, maintenant);
    console.log(`Verdict du ${new Date(v.fin).toLocaleString('fr-FR')} : ${v.ligne}`);
    if (v.bougePendant && v.bougePendant.length) console.log(`  DÉJÀ PÉRIMÉ À LA FIN — touchés pendant la mesure : ${v.bougePendant.join(', ')}`);
    if (!bouges.length) console.log(`  VALABLE pour l'arbre actuel (empreinte ${maintenant.empreinte}).`);
    else console.log(`  PÉRIMÉ — l'arbre a changé depuis : ${bouges.slice(0, 12).join(', ')}${bouges.length > 12 ? ` … (${bouges.length})` : ''}`);
    process.exit(v.ok && !bouges.length && !(v.bougePendant || []).length ? 0 : 1);
}

async function principal() {
    const args = process.argv.slice(2);
    if (args[0] === '--dire') return dire();
    const cles = args[0] === '--seul' ? [args[1]] : ['npm', 'api', 'bout'];
    if (cles.some(c => !HARNAIS[c])) { console.error('--seul npm | api | bout'); process.exit(2); }
    mkdirSync(TMP, { recursive: true });
    // UN SEUL HARNAIS À LA FOIS : deux en même temps se volent les ports et le
    // processeur, et le second tombe sur un délai (journal, 30 novembre).
    if (existsSync(VERROU)) {
        const pid = Number(readFileSync(VERROU, 'utf8'));
        if (vivant(pid)) { console.error(`Un harnais tourne déjà (processus ${pid}). Attendre sa fin.`); process.exit(2); }
    }
    writeFileSync(VERROU, String(process.pid));
    // L'ANCIEN VERDICT S'EFFACE EN PARTANT : un harnais interrompu ne doit pas
    // laisser derrière lui le verdict vert d'une course précédente, qu'on lirait
    // comme le sien (journal, 1er décembre).
    try { unlinkSync(VERDICT); } catch (e) { /* aucun */ }
    const nettoyer = () => { try { unlinkSync(VERROU); } catch (e) { /* déjà parti */ } };
    process.on('exit', nettoyer);
    for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => { nettoyer(); process.exit(130); });

    // UN NAVIGATEUR DE SONDE DÉJÀ LANCÉ vole le processeur à « bout en bout »,
    // qui tombe alors sur un délai sans rapport avec le code (journal, 30
    // novembre). On ne refuse pas — une sonde peut finir avant lui — mais on le
    // DIT en tête, pour qu'un délai se lise tout de suite.
    const navigateurs = navigateursDeSonde();
    if (navigateurs) console.log(`  ATTENTION : un navigateur de sonde tourne déjà (${navigateurs} processus) — un délai viendra peut-être de lui.`);
    const avant = empreinteDeLArbre();
    const debut = new Date().toISOString();
    console.log(`Harnais sur ${avant.tete.slice(0, 7)} + ${Object.keys(avant.fichiers).length} fichier(s) modifié(s) — empreinte ${avant.empreinte}`);
    const resultats = [];
    for (const c of cles) {
        console.log(`  ${HARNAIS[c].nom}… (${HARNAIS[c].duree})`);
        const r = await lancer(c);
        resultats.push(r);
        console.log(`    ${r.ok ? 'ok' : 'ÉCHEC'} — ${r.dit} (${r.secondes} s)${r.echecs.length ? `\n      · ${r.echecs.slice(0, 8).join('\n      · ')}` : ''}`);
    }
    const apres = empreinteDeLArbre();
    const bougePendant = fichiersQuiOntBouge(avant, apres);
    const ok = resultats.every(r => r.ok);
    const ligne = `${resultats.map(r => r.dit).join(' · ')} — empreinte ${avant.empreinte}`;
    writeFileSync(VERDICT, JSON.stringify({ debut, fin: new Date().toISOString(), ok, ligne, cles,
        tete: avant.tete, fichiers: avant.fichiers, empreinte: avant.empreinte, bougePendant, resultats }, null, 1));
    console.log(`\nHARNAIS : ${ok ? 'TOUT PASSE' : 'ÉCHEC'} — ${ligne}`);
    if (bougePendant.length) console.log(`PÉRIMÉ PENDANT LA MESURE — touchés : ${bougePendant.join(', ')}. Relancer.`);
    process.exit(ok && !bougePendant.length ? 0 : 1);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) principal();

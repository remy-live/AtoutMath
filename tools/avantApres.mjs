// MESURER AVANT, MESURER APRÈS — la même commande, sur le code d'avant puis sur
// celui d'aujourd'hui, et les deux relevés côte à côte.
//
//   node tools/avantApres.mjs <commande …> -- <fichier …>
//   node tools/avantApres.mjs --depuis <révision> <commande …> -- <fichier …>
//   node tools/avantApres.mjs … --lignes "✓|✗"        (ne compare que ces lignes)
//
// Rémy, remarque 111 : « oui go » ; remarque 112 : « 4 et 6 alors ». C'est
// l'outil 6 de la distillation, et deux entrées du journal l'avaient écrit
// presque mot pour mot :
//
//   · 13 novembre — « `git checkout css/modules.css` a emporté TOUT ce que le
//     fichier portait de non committé — dix-huit lignes de CSS de l'exercice
//     en cours, pas seulement ma retouche. » Il manquait « un avantApres qui
//     remise les fichiers nommés, lance la sonde, imprime son relevé sous
//     AVANT, remet les fichiers quoi qu'il arrive, relance, imprime sous APRÈS.
//     Jamais de checkout à la main. »
//   · 22 octobre — une commande refusée au milieu d'une chaîne, et la sonde a
//     mesuré le code INTACT en croyant mesurer l'ancien : « un faux verdict, et
//     il était rassurant ». `epreuveTombe` fait cela pour une ÉPREUVE ; rien ne
//     le faisait pour une SONDE, qui veut un serveur et un navigateur.
//
// CE QU'IL GARANTIT :
//   · L'AVANT EST LA VERSION DE LA RÉVISION (HEAD par défaut), lue par
//     `git show` et ÉCRITE par l'outil — jamais `git checkout`, jamais `git
//     stash`. Rien d'autre que les fichiers nommés ne bouge.
//   · LES FICHIERS SONT REMIS QUOI QU'IL ARRIVE — commande qui plante, délai,
//     Ctrl-C —, depuis la mémoire ET depuis une copie sur le disque
//     (`tools/tmp/avantApres/`), et l'outil RELIT le disque pour vérifier
//     qu'ils sont revenus octet pour octet.
//   · IL REFUSE DE MESURER RIEN : un fichier identique à sa révision n'a pas
//     d'avant ; et si les deux relevés sont les mêmes, il le dit en toutes
//     lettres — une mesure qui ne distingue pas les deux codes ne mesure pas
//     ce qu'on croit.

import { spawn, execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const empreinte = (t) => (t === null ? 'absent' : createHash('sha1').update(t).digest('hex').slice(0, 12));

/** Les lignes d'un relevé que l'autre n'a pas, dans l'ordre. */
export function lignesPropres(a, b) {
    const reste = new Map();
    for (const l of b) reste.set(l, (reste.get(l) || 0) + 1);
    const out = [];
    for (const l of a) {
        const n = reste.get(l) || 0;
        if (n) reste.set(l, n - 1); else out.push(l);
    }
    return out;
}

/** Ce qui varie d'un passage à l'autre sans rien dire du code : durées, ports, heures. */
export function sansBruit(ligne) {
    return ligne
        .replace(/\b\d+(?:[.,]\d+)?\s?(ms|s)\b/g, '‹durée›')
        .replace(/\[\d+(?:[.,]\d+)? s\]/g, '[‹durée›]')
        .replace(/\b\d{1,2}:\d{2}(:\d{2})?\b/g, '‹heure›')
        .replace(/127\.0\.0\.1:\d+/g, '127.0.0.1:‹port›')
        .replace(/path_[A-Za-z0-9_]+/g, 'path_‹id›');
}

/** La commande en cours : un Ctrl-C l'emporte avec nous (mesuré : un `sleep` survivait à l'outil). */
let enCours = null;

function lancer(commande, racine) {
    return new Promise((ok) => {
        const debut = Date.now();
        // SON PROPRE GROUPE DE PROCESSUS, pour emporter aussi ce qu'elle lance
        // (un site d'essai, un navigateur) — la leçon de `sonde.mjs`.
        const p = commande.length === 1
            ? spawn('bash', ['-c', commande[0]], { cwd: racine, detached: true })
            : spawn(commande[0], commande.slice(1), { cwd: racine, detached: true });
        enCours = p;
        let sortie = '';
        p.stdout.on('data', d => { sortie += d; });
        p.stderr.on('data', d => { sortie += d; });
        p.on('close', (code) => { enCours = null; ok({ code, sortie, secondes: Math.round((Date.now() - debut) / 1000) }); });
        p.on('error', (e) => ok({ code: 127, sortie: String(e.message), secondes: 0 }));
    });
}

async function principal() {
    const args = process.argv.slice(2);
    const iSep = args.indexOf('--');
    if (iSep < 0) {
        console.error('emploi : node tools/avantApres.mjs [--depuis <révision>] [--lignes <motif>] <commande …> -- <fichier …>');
        process.exit(2);
    }
    let avantSep = args.slice(0, iSep);
    const fichiers = args.slice(iSep + 1);
    let revision = 'HEAD', motif = null;
    const prendre = (nom) => {
        const i = avantSep.indexOf(nom);
        if (i < 0) return null;
        const v = avantSep[i + 1];
        avantSep = avantSep.filter((_, k) => k !== i && k !== i + 1);
        return v;
    };
    revision = prendre('--depuis') || revision;
    const m = prendre('--lignes');
    if (m) motif = new RegExp(m);
    const commande = avantSep;
    if (!commande.length || !fichiers.length) {
        console.error('Il faut une commande ET au moins un fichier, séparés par « -- ».');
        process.exit(2);
    }
    // UNE SONDE NOMMÉE SANS `node` N'EST PAS UNE COMMANDE. Le 9 décembre,
    // `avantApres.mjs tools/marchesPythagore.mjs -- …` a rendu « code 126 »
    // des deux côtés — le fichier n'est pas exécutable — puis conclu « LA
    // MESURE NE DISTINGUE PAS LES DEUX CODES », ce qui envoie chercher le
    // défaut dans la retouche. On la lance donc par node, et on le dit.
    if (/\.(mjs|cjs|js)$/.test(commande[0])) {
        console.log(`  (« ${commande[0]} » n'est pas une commande : on la lance par node.)`);
        commande.unshift('node');
    }
    const racine = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();

    // PAS PENDANT UN HARNAIS : il note l'empreinte des fichiers, et ceux-ci
    // vont changer sous lui (voir tools/harnais.mjs).
    const verrou = join(racine, 'tools/tmp/harnais.verrou');
    if (existsSync(verrou)) {
        const pid = Number(readFileSync(verrou, 'utf8'));
        let vivant = false;
        try { process.kill(pid, 0); vivant = true; } catch (e) { /* mort */ }
        if (vivant) { console.error(`Un harnais tourne (processus ${pid}) : changer des fichiers sous lui fausserait SON verdict.`); process.exit(2); }
    }

    // --- 1. LES DEUX VERSIONS DE CHAQUE FICHIER, EN MÉMOIRE -----------------
    const versions = fichiers.map((f) => {
        const chemin = join(racine, f);
        const apres = existsSync(chemin) ? readFileSync(chemin, 'utf8') : null;
        let avant = null;
        try { avant = execFileSync('git', ['show', `${revision}:${f}`], { cwd: racine, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024 }); }
        catch (e) { avant = null; /* absent de la révision : l'avant est « pas de fichier » */ }
        return { f, chemin, avant, apres };
    });
    const pareils = versions.filter(v => v.avant === v.apres);
    if (pareils.length === versions.length) {
        console.error(`Aucun de ces fichiers ne diffère de ${revision} : il n'y a pas d'AVANT à mesurer.`);
        console.error('  (Pour l\'état d\'un commit plus ancien : --depuis <révision>.)');
        process.exit(2);
    }
    for (const v of pareils) console.log(`  (${v.f} est le même dans ${revision} et aujourd'hui : il ne change rien à la comparaison.)`);

    // UNE COPIE SUR LE DISQUE, en plus de la mémoire : si ce processus meurt
    // d'un signal qu'on ne peut pas attraper, la version d'aujourd'hui reste
    // là, et l'on sait où.
    const abri = join(racine, 'tools/tmp/avantApres');
    mkdirSync(abri, { recursive: true });
    for (const v of versions) {
        if (v.apres !== null) writeFileSync(join(abri, v.f.replace(/[\\/]/g, '__')), v.apres);
    }

    const poser = (quoi) => {
        for (const v of versions) {
            const t = v[quoi];
            if (t === null) { if (existsSync(v.chemin)) unlinkSync(v.chemin); }
            else { mkdirSync(dirname(v.chemin), { recursive: true }); writeFileSync(v.chemin, t); }
        }
    };
    let remis = false;
    const remettre = () => {
        if (enCours) { try { process.kill(-enCours.pid, 'SIGTERM'); } catch (e) { /* déjà parti */ } }
        if (remis) return;
        poser('apres');
        remis = true;
        const faux = versions.filter(v => empreinte(existsSync(v.chemin) ? readFileSync(v.chemin, 'utf8') : null) !== empreinte(v.apres));
        if (faux.length) {
            console.error(`\nLES FICHIERS NE SONT PAS REVENUS : ${faux.map(v => v.f).join(', ')}.`);
            console.error(`  Leur version d'aujourd'hui est dans ${abri}/.`);
            process.exitCode = 3;
        }
    };
    process.on('exit', remettre);
    for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => { remettre(); process.exit(130); });
    process.on('uncaughtException', (e) => { remettre(); console.error(e); process.exit(1); });

    // --- 2. AVANT --------------------------------------------------------------
    console.log(`AVANT — ${versions.map(v => `${v.f} de ${revision}${v.avant === null ? ' (absent)' : ''}`).join(', ')}`);
    poser('avant');
    const a = await lancer(commande, racine);
    remettre();
    console.log(`  code ${a.code}, ${a.secondes} s`);

    // --- 3. APRÈS --------------------------------------------------------------
    console.log('APRÈS — les fichiers d\'aujourd\'hui, remis et vérifiés octet pour octet');
    const b = await lancer(commande, racine);
    console.log(`  code ${b.code}, ${b.secondes} s`);

    // --- 4. CÔTE À CÔTE --------------------------------------------------------
    const garder = (t) => t.split('\n').map(l => l.replace(/\s+$/, '')).filter(Boolean)
        .filter(l => !motif || motif.test(l)).map(sansBruit);
    const la = garder(a.sortie), lb = garder(b.sortie);
    const seulAvant = lignesPropres(la, lb), seulApres = lignesPropres(lb, la);
    writeFileSync(join(abri, 'avant.txt'), a.sortie);
    writeFileSync(join(abri, 'apres.txt'), b.sortie);
    console.log(`\nSEULEMENT AVANT (${seulAvant.length}) :`);
    seulAvant.slice(0, 30).forEach(l => console.log(`  − ${l.slice(0, 200)}`));
    console.log(`SEULEMENT APRÈS (${seulApres.length}) :`);
    seulApres.slice(0, 30).forEach(l => console.log(`  + ${l.slice(0, 200)}`));
    console.log(`(Relevés entiers : ${abri}/avant.txt et apres.txt.)`);
    // 126 : pas exécutable ; 127 : introuvable. Le shell n'a rien lancé, donc
    // rien n'a été mesuré — et deux relevés vides se ressemblent toujours.
    const muets = [a, b].filter(r => r.code === 126 || r.code === 127);
    if (muets.length) {
        console.log(`\nLA COMMANDE NE S'EST PAS LANCÉE (code ${muets[0].code}) : rien n'a été mesuré.`);
        console.log(`  « ${commande.join(' ')} » — le fichier existe-t-il, et faut-il « node » devant ?`);
        process.exitCode = 2;
    } else if (!seulAvant.length && !seulApres.length && a.code === b.code) {
        console.log('\nLA MESURE NE DISTINGUE PAS LES DEUX CODES : même relevé, même code de sortie.');
        console.log('Elle ne mesure pas ce que la retouche change — ou la retouche ne change rien de ce qu\'elle regarde.');
        process.exitCode = 1;
    } else {
        console.log(`\nLA MESURE DISTINGUE LES DEUX CODES${a.code !== b.code ? ` (code ${a.code} → ${b.code})` : ''}.`);
    }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) principal();

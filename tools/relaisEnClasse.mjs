// LE RELAIS CLOUDFLARE, MESURÉ PAR LE CHEMIN DES ÉLÈVES.
//
//   node tools/relaisEnClasse.mjs
//
// RÉMY a mesuré OVH et Cloudflare le 16 décembre et dit « oui » au relais. Ce
// qui suit vérifie, dans de vrais navigateurs, ce qu'il en attend :
//
//   1. deux élèves entrent par leur porte, le professeur lance le Plateau ;
//   2. leurs tablettes ouvrent la ligne vers le relais avec la clé d'OVH, et le
//      relais (le VRAI code du Worker, servi par `wrangler dev`) fait vérifier
//      la clé par le site d'essai ;
//   3. Zoé bouge : on chronomètre le temps qu'il faut pour que son rond bouge
//      sur l'écran de l'autre ;
//   4. on recommence en COUPANT le relais : le rond doit toujours bouger, par
//      OVH, à la seconde — c'est la retombée promise à Rémy.
//
// LE NAVIGATEUR CROIT PARLER À `wss://atoutmath-relais….workers.dev` : la sonde
// détourne cette ligne vers le Worker local. C'est la seule entorse, et elle
// est nécessaire — la politique de sécurité des pages n'ouvre que
// `wss://*.workers.dev`, et c'est très bien ainsi.

import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { setTimeout as dormir } from 'node:timers/promises';

const WRANGLER = process.env.WRANGLER
    || '/tmp/claude-0/-home-user-AtoutMath/c6f13149-d2cf-58fc-b989-0fe8ce4406d6/scratchpad/wr/node_modules/.bin/wrangler';
if (!existsSync(WRANGLER)) {
    console.error(`wrangler introuvable (${WRANGLER}) : npm install wrangler dans un dossier à part, puis WRANGLER=<chemin>.`);
    process.exit(2);
}

let ratés = 0;
const ok = (q, bon, d = '') => {
    if (!bon) ratés++;
    console.log(`  ${bon ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} ${q}${d ? ` \x1b[2m— ${d}\x1b[0m` : ''}`);
};
const dit = (q, d) => console.log(`  \x1b[2m·\x1b[0m ${q} \x1b[2m— ${d}\x1b[0m`);

function attendreLaLigne(proc, motif, delai, quoi) {
    return new Promise((pret, rate) => {
        const m = setTimeout(() => rate(new Error(`${quoi} n'a pas démarré`)), delai);
        const lire = (d) => { const t = String(d); if (motif.test(t)) { clearTimeout(m); pret(t); } };
        proc.stdout.on('data', lire);
        proc.stderr.on('data', lire);
    });
}

const PORT = String(8600 + Math.floor(Math.random() * 300));
const PORT_RELAIS = String(9100 + Math.floor(Math.random() * 300));
const serveur = spawn('php', ['tools/siteEssai.php', PORT], { stdio: ['ignore', 'pipe', 'pipe'] });
const texte = await attendreLaLigne(serveur, /"port"/, 30000, 'le site d\'essai');
const info = JSON.parse(texte.trim().split('\n').filter(l => l.includes('"port"')).pop());
const BASE = `http://127.0.0.1:${PORT}`;

const relais = spawn(WRANGLER, ['dev', '--port', PORT_RELAIS, '--ip', '127.0.0.1',
    '--var', `SITES:${BASE}`], {
    cwd: 'relais/cloudflare', stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, WRANGLER_SEND_METRICS: 'false', CI: '1' }
});
await attendreLaLigne(relais, /Ready on|127\.0\.0\.1:\d+/, 60000, 'le relais local');

const nav = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const erreurs = [];
const fenetres = [];
// LE RELAIS EST-IL BRANCHÉ ? La sonde le coupe pour la seconde mesure.
let relaisCoupe = false;
const compte = { ouvertes: 0, refusees: 0, montees: 0 };

async function ouvrirUnePage(qui) {
    const ctx = await nav.newContext({ viewport: { width: 1100, height: 820 } });
    await ctx.routeWebSocket(/^wss:\/\/[a-z0-9.-]+\.workers\.dev\//, (ws) => {
        if (relaisCoupe) { ws.close({ code: 1011, reason: 'coupé par la sonde' }); return; }
        const u = new URL(ws.url());
        const local = new WebSocket(`ws://127.0.0.1:${PORT_RELAIS}${u.pathname}${u.search}`);
        const enAttente = [];
        local.onopen = () => { compte.ouvertes++; for (const m of enAttente.splice(0)) local.send(m); };
        local.onmessage = (ev) => { try { ws.send(String(ev.data)); } catch (e) { /* fermée */ } };
        local.onclose = () => { try { ws.close(); } catch (e) { /* déjà */ } };
        local.onerror = () => { compte.refusees++; };
        ws.onMessage((m) => {
            compte.montees++;
            if (local.readyState === 1) local.send(String(m)); else enAttente.push(String(m));
        });
        ws.onClose(() => { try { local.close(); } catch (e) { /* déjà */ } });
    });
    const page = await ctx.newPage();
    page.on('pageerror', e => erreurs.push(`${qui}: ${String(e).slice(0, 170)}`));
    page.on('dialog', async (d) => { fenetres.push(`${qui}: ${d.type()}`); await d.dismiss(); });
    await page.goto(`${BASE}/index.html`);
    await page.waitForFunction(() => window.__atoutmathPret === true, { timeout: 30000 });
    return page;
}

/** Le temps qu'il faut pour que le rond de l'autre bouge chez `qui`, après que `bouge` a bougé. */
async function chronometrer(bouge, regarde, touche) {
    // ON ATTEND QUE LE ROND SOIT IMMOBILE CHEZ L'AUTRE : un rond qui glisse
    // encore vers sa place précédente se mesurerait « vu en 0 ms ».
    await regarde.waitForFunction(() => {
        const a = [...document.querySelectorAll('.pdn-pion')].find(d => !d.className.includes('pdn-pion--moi'));
        const l = a ? a.style.left : '';
        const stable = window.__dernierLeft === l;
        window.__dernierLeft = l;
        return stable;
    }, { polling: 700, timeout: 10000 }).catch(() => {});
    await regarde.evaluate(() => {
        const autre = [...document.querySelectorAll('.pdn-pion')].find(d => !d.className.includes('pdn-pion--moi'));
        window.__depart = autre ? autre.style.left : null;
        window.__vuLe = 0;
        const guetter = () => {
            const a = [...document.querySelectorAll('.pdn-pion')].find(d => !d.className.includes('pdn-pion--moi'));
            if (a && a.style.left !== window.__depart) { window.__vuLe = Date.now(); return; }
            requestAnimationFrame(guetter);
        };
        requestAnimationFrame(guetter);
    });
    const parti = Date.now();
    await bouge.bringToFront();
    await bouge.keyboard.down(touche);
    await dormir(350);
    await bouge.keyboard.up(touche);
    await regarde.waitForFunction(() => window.__vuLe > 0, { timeout: 8000 }).catch(() => {});
    const vu = await regarde.evaluate(() => window.__vuLe);
    return vu ? vu - parti : null;
}

try {
    console.log('\nLE RELAIS CLOUDFLARE, PAR LE CHEMIN DES ÉLÈVES');
    console.log('─'.repeat(70));
    const prof = await ouvrirUnePage('prof');
    await prof.evaluate(async ([e, m]) => {
        const { identifierProf } = await import('./js/core/verrouProf.js');
        await identifierProf(e, m);
    }, [info.email, info.mdp]);
    await prof.reload();
    await prof.waitForFunction(() => window.__atoutmathPret === true, { timeout: 30000 });
    const classe = await prof.evaluate(async () => {
        const { creerClasse, apercuDeListe, importerListe, listeDeClasse } = await import('./js/core/espaceProf.js');
        const c = await creerClasse('6R', '6e');
        const ap = await apercuDeListe(c.id, 'Zoé Relais\nTom Relais\n', '');
        await importerListe(c.id, ap.apercu.texte);
        const l = await listeDeClasse(c.id);
        return { id: c.id, eleves: (l.eleves || []).map(e => ({ login: e.login, code: e.code })) };
    });
    const ardoises = [];
    for (const e of classe.eleves) {
        const page = await ouvrirUnePage(e.login);
        await page.evaluate(async ({ e, base }) => {
            const { loginEleve } = await import('./js/core/sync.js');
            await loginEleve({ apiUrl: base + '/api', login: e.login, code: e.code });
        }, { e, base: BASE });
        await page.reload();
        await page.waitForFunction(() => window.__atoutmathPret === true, { timeout: 30000 });
        ardoises.push(page);
    }

    for (const [i, coupe] of [[1, false], [2, true]]) {
        relaisCoupe = coupe;
        const avant = { ...compte };
        const lance = await prof.evaluate(async ([cid]) => {
            const { lancerUnJeuDeClasse } = await import('./js/core/espaceProf.js');
            return lancerUnJeuDeClasse(cid, 'plateau', 120, {
                operation: '×', style: 'libre', quoi: {}, noms: true, penalite: 'fige', joueurs: 4 });
        }, [classe.id]);
        ok(`PARTIE ${i} ${coupe ? '(RELAIS COUPÉ)' : '(RELAIS BRANCHÉ)'} : LANCÉE`, !!(lance && lance.ok));
        for (const p of ardoises) await p.waitForSelector('.pdn-voile', { timeout: 30000 });
        await dormir(3500);
        const ronds = await ardoises[1].evaluate(() => document.querySelectorAll('.pdn-pion').length);
        ok('CHAQUE ARDOISE VOIT LES DEUX RONDS', ronds === 2, `${ronds}`);
        if (!coupe) {
            ok('LES DEUX TABLETTES ONT OUVERT LEUR LIGNE VERS LE RELAIS, CLÉ VÉRIFIÉE PAR LE SITE',
                compte.ouvertes - avant.ouvertes >= 2, `${compte.ouvertes - avant.ouvertes} ligne(s)`);
        }
        const temps = [];
        for (let k = 0; k < 5; k++) {
            // GAUCHE, DROITE, GAUCHE… : toujours vers la droite, le rond finit
            // contre le bord et ne bouge plus — la première sonde l'a payé.
            const t = await chronometrer(ardoises[0], ardoises[1], k % 2 ? 'ArrowLeft' : 'ArrowRight');
            temps.push(t);
        }
        const vus = temps.filter(t => t !== null).sort((a, b) => a - b);
        const med = vus.length ? vus[Math.floor(vus.length / 2)] : null;
        dit(`délais mesurés (ms)`, temps.join(', '));
        if (!coupe) {
            ok('PAR LE RELAIS, LE ROND DE ZOÉ BOUGE CHEZ TOM EN MOINS DE 400 MS (médiane)',
                med !== null && med < 400, `médiane ${med} ms`);
            ok('ET CE SONT BIEN LES POSITIONS QUI MONTENT AU RELAIS',
                compte.montees - avant.montees > 5, `${compte.montees - avant.montees} message(s)`);
        } else {
            ok('RELAIS COUPÉ, LE ROND BOUGE QUAND MÊME, PAR OVH', vus.length === temps.length,
                `médiane ${med} ms`);
        }
        await prof.evaluate(async ([cid]) => {
            const { arreterLeJeuDeClasse } = await import('./js/core/espaceProf.js');
            if (arreterLeJeuDeClasse) await arreterLeJeuDeClasse(cid);
        }, [classe.id]).catch(() => {});
        for (const p of ardoises) { await p.reload(); await p.waitForFunction(() => window.__atoutmathPret === true); }
    }
    // SANS CLÉ, OU AVEC UNE CLÉ INVENTÉE, LA SALLE D'UNE PARTIE NE S'OUVRE PAS.
    const tenter = (q) => new Promise((fin) => {
        const w = new WebSocket(`ws://127.0.0.1:${PORT_RELAIS}/?${q}`);
        const m = setTimeout(() => { try { w.close(); } catch (e) { /* */ } fin('rien'); }, 5000);
        w.onopen = () => { clearTimeout(m); w.close(); fin('ouverte'); };
        w.onerror = () => { clearTimeout(m); fin('refusée'); };
    });
    const salleX = 'p-' + '0'.repeat(24);
    const api = encodeURIComponent(`${BASE}/api`);
    ok('SANS CLÉ, LE RELAIS REFUSE LA SALLE D\'UNE PARTIE',
        (await tenter(`salle=${salleX}&api=${api}`)) === 'refusée');
    ok('AVEC UNE CLÉ INVENTÉE AUSSI : LE SITE A DIT NON',
        (await tenter(`salle=${salleX}&jeton=${salleX}.12345678.9999999999.${'a'.repeat(32)}&api=${api}`)) === 'refusée');
    ok('ET UN AUTRE SITE NE PEUT PAS SE PORTER GARANT',
        (await tenter(`salle=${salleX}&jeton=x&api=${encodeURIComponent('https://pirate.example/api')}`)) === 'refusée');
    ok('fenêtres natives et erreurs de page : 0', !erreurs.length && !fenetres.length,
        [...erreurs, ...fenetres].join(' | ').slice(0, 300));
} catch (e) {
    ratés++;
    console.log(`  \x1b[31m✗ la sonde s'est arrêtée : ${String(e.message || e).slice(0, 300)}\x1b[0m`);
} finally {
    await nav.close().catch(() => {});
    relais.kill('SIGTERM');
    serveur.kill('SIGTERM');
}
console.log(ratés ? `\n${ratés} point(s) en défaut.` : '\nTOUT TIENT.');
process.exit(ratés ? 1 : 0);

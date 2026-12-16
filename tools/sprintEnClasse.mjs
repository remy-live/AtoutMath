// LE SPRINT NUMÉRIQUE COURU PAR UNE CLASSE — trois élèves, le tableau, le relais.
//
//   node tools/sprintEnClasse.mjs
//
// RÉMY, 16 décembre : « qu'on puisse courir en groupe et qu'on voie les
// joueurs ». On mesure : le départ commun, ce que chaque ardoise voit des
// autres (et avec quel retard), les arrivées écrites au serveur, le tableau.
//
// (La tête de ce fichier — site d'essai, relais local, détournement de la
// ligne — vient de `tools/relaisEnClasse.mjs`.)
//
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

async function ouvrirUnePage(qui, vue) {
    const ctx = await nav.newContext({ viewport: vue || { width: 1100, height: 820 } });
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


async function courir(page, faux) {
    // L'ÉLÈVE JOUE : il lit le calcul que le moteur lui montre et tape la
    // réponse ; `faux` sur cinq, il se trompe exprès.
    return page.evaluate(async (faux) => {
        const hote = document.querySelector('.sdc-hote');
        const api = hote && hote.sprintDeClasse;
        if (!api) return { erreur: 'pas de course' };
        let n = 0;
        const t0 = Date.now();
        while (Date.now() - t0 < 90000) {
            const e = api.etat();
            if (e.arrive) return { arrive: true, temps: e.tempsArrivee, justes: e.justes, erreurs: e.erreurs };
            if (e.phase === 'course' && e.calcul) {
                n++;
                const r = e.calcul.reponse;
                api.taper(faux && n % 5 === 0 ? (r + 1) % 10 : r);
            }
            await new Promise(ok => setTimeout(ok, 320));
        }
        return { arrive: false, metres: api.etat().metres };
    }, faux);
}

try {
    console.log('\nLE SPRINT NUMÉRIQUE, COURU PAR UNE CLASSE');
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
        const c = await creerClasse('6S', '6e');
        const ap = await apercuDeListe(c.id, 'Zoé Sprint\nTom Sprint\nLéa Sprint\n', '');
        await importerListe(c.id, ap.apercu.texte);
        const l = await listeDeClasse(c.id);
        return { id: c.id, eleves: (l.eleves || []).map(e => ({ login: e.login, code: e.code, prenom: e.prenom })) };
    });
    const ardoises = [];
    for (const [i, e] of classe.eleves.entries()) {
        const page = await ouvrirUnePage(e.login, i === 2 ? { width: 390, height: 844 } : undefined);
        await page.evaluate(async ({ e, base }) => {
            const { loginEleve } = await import('./js/core/sync.js');
            await loginEleve({ apiUrl: base + '/api', login: e.login, code: e.code });
        }, { e, base: BASE });
        await page.reload();
        await page.waitForFunction(() => window.__atoutmathPret === true, { timeout: 30000 });
        ardoises.push({ page, prenom: e.prenom });
    }

    const lance = await prof.evaluate(async ([cid]) => {
        const { lancerUnJeuDeClasse } = await import('./js/core/espaceProf.js');
        const r = await lancerUnJeuDeClasse(cid, 'sprint', 90, { themes: ['muldiv', 'addsub'], distance: 100, noms: true });
        const { ouvrirLeSprintProjete } = await import('./js/ui/sprintProjeteUI.js');
        ouvrirLeSprintProjete(cid);
        return r;
    }, [classe.id]);
    ok('LE PROFESSEUR LANCE LE SPRINT, ET LE TABLEAU S\'OUVRE', !!(lance && lance.ok));
    for (const a of ardoises) await a.page.waitForSelector('.sdc-voile', { timeout: 40000 });
    ok('LA COURSE S\'OUVRE TOUTE SEULE SUR LES TROIS ARDOISES', true);
    await dormir(2500);
    const departs = await Promise.all(ardoises.map(a => a.page.evaluate(() =>
        document.querySelector('.sdc-hote').sprintDeClasse.etat().departA)));
    const ecart = Math.max(...departs) - Math.min(...departs);
    ok('LE MÊME DÉPART POUR TOUS, À UNE DEMI-SECONDE PRÈS', ecart < 500, `écart ${ecart} ms`);
    ok('LES TROIS TABLETTES ONT OUVERT LEUR LIGNE VERS LE RELAIS', compte.ouvertes >= 3, `${compte.ouvertes}`);

    // ON COURT. Pendant ce temps, on regarde ce que Zoé voit de Tom.
    const courses = ardoises.map((a, i) => courir(a.page, i === 1));
    const retards = [];
    let photoPrise = false;
    for (let k = 0; k < 24; k++) {
        await dormir(500);
        const [vu, vrai] = await Promise.all([
            ardoises[0].page.evaluate((p) => {
                const a = document.querySelector('.sdc-hote').sprintDeClasse.etat().autres;
                const t = a.find(c => c.prenom === p);
                return t ? t.metres : null;
            }, ardoises[1].prenom),
            ardoises[1].page.evaluate(() => document.querySelector('.sdc-hote').sprintDeClasse.etat().metres)
        ]);
        if (vu !== null && vrai > 5) retards.push(vrai - vu);
        if (!photoPrise && vrai > 30) {
            photoPrise = true;
            await ardoises[0].page.screenshot({ path: 'tools/tmp/sprint-classe-zoe.png' });
            dit('ce que la première ardoise voit des autres', JSON.stringify(await ardoises[0].page.evaluate(() =>
                document.querySelector('.sdc-hote').sprintDeClasse.etat().autres.map(c => [c.prenom, Math.round(c.metres), c.couloir]))));
            dit('qui est la première ardoise', ardoises[0].prenom);
            await ardoises[2].page.screenshot({ path: 'tools/tmp/sprint-classe-lea-390.png' });
            await prof.screenshot({ path: 'tools/tmp/sprint-classe-tableau.png' });
        }
    }
    retards.sort((a, b) => a - b);
    const med = retards.length ? retards[Math.floor(retards.length / 2)] : null;
    dit('écart entre les mètres d\'un coureur et ce qu\'un autre en voit (m)', retards.map(r => r.toFixed(1)).join(', '));
    ok(`${ardoises[0].prenom} VOIT ${ardoises[1].prenom} COURIR, À MOINS DE 3 M DE SA VRAIE PLACE (médiane)`, med !== null && med < 3,
        `médiane ${med === null ? '—' : med.toFixed(2)} m, ${compte.montees} message(s) montés au relais`);

    const fins = await Promise.all(courses);
    dit('arrivées', fins.map((f, i) => `${ardoises[i].prenom} ${f.arrive ? f.temps.toFixed(2) + ' s' : 'non'}`).join(' · '));
    ok('LES TROIS FRANCHISSENT LA LIGNE', fins.every(f => f.arrive));
    await dormir(5000);
    const serveur = await prof.evaluate(async ([cid]) => {
        const { auServeur } = await import('./js/core/espaceProf.js');
        return auServeur('/teacher/class', { classId: cid, action: 'course' });
    }, [classe.id]);
    const temps = (serveur.karts || []).map(k => k.temps);
    ok('LE SERVEUR A ÉCRIT LES TROIS TEMPS D\'ARRIVÉE', temps.length === 3 && temps.every(t => t > 0), JSON.stringify(temps));
    const tableau = await prof.evaluate(() => document.querySelector('.sdc-hote').sprintProjete.etat().autres);
    ok('LE TABLEAU MONTRE LES TROIS COUREURS', tableau.length === 3, tableau.map(c => `${c.prenom} ${Math.round(c.metres)} m`).join(', '));
    await prof.screenshot({ path: 'tools/tmp/sprint-classe-tableau-fin.png' });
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

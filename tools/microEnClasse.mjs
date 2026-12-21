// MICRO MATH COURU PAR UNE CLASSE — trois élèves, le tableau, le relais.
//
//   node tools/microEnClasse.mjs
//
// RÉMY, 21 décembre : « on peut jouer façon jeu de plateau comme le kart ? »,
// puis : chacun son calcul, les camarades en voitures fantômes, au tableau
// toute la piste vue d'en haut. On mesure, dans de vrais navigateurs et par
// le vrai relais (`wrangler dev`) : le lancement depuis « Le direct », le
// départ commun, des calculs différents au même portique, la place des
// fantômes chez un camarade, les arrivées écrites au serveur, le tableau, et
// le classement quand le professeur arrête.
//
// (La tête de ce fichier — site d'essai, relais local, détournement de la
// ligne — vient de `tools/sprintEnClasse.mjs`, qui la tient de
// `tools/relaisEnClasse.mjs`.) Le volant est confié au pilote des rivaux
// (`computeAiInput`) : la sonde ne sait pas conduire.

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


/** Le volant confié au pilote des rivaux : la sonde ne sait pas conduire, mais tout le reste est le vrai jeu. */
async function piloter(page) {
    await page.evaluate(async () => {
        const { computeAiInput } = await import('./js/games/microMath/physics.js');
        const m = document.querySelector('.sdc-voile .mcm-hote').jeuMicroMath.jeu.moteur;
        m.getPlayerInput = () => computeAiInput(m.cars[0], m.cars[0].progress, m.track, 1 / 60, false);
    });
}
const etat = (page) => page.evaluate(() => {
    const h = document.querySelector('.sdc-voile .mcm-hote');
    if (!h) return null;
    const m = h.jeuMicroMath.jeu.moteur;
    return { ...h.microDeClasse.etat(), depart: m.departClasse, question: m.activeQuestion && m.activeQuestion.expression };
});

try {
    console.log('\nMICRO MATH, COURU PAR UNE CLASSE');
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
        const c = await creerClasse('5M', '5e');
        const ap = await apercuDeListe(c.id, 'Zoé Micro\nTom Micro\nLéa Micro\n', '');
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

    // ── LE PROFESSEUR LANCE, PAR LE DIRECT ──────────────────────────────
    await prof.evaluate(async () => { const m = await import('./js/ui/espaceClasses.js'); await m.ouvrirEspaceClasses(); });
    await prof.click(`[data-ouvrir="${classe.id}"]`);
    await prof.click('[data-onglet="direct"]');
    await prof.click('[data-outil="jeux"]');
    await prof.click('.gjc-carte[data-outil="micro"]');
    await prof.waitForSelector('[data-micro-go]', { timeout: 10000 });
    await prof.selectOption('[data-micro-circuit]', 'bureau');
    await prof.selectOption('[data-micro-calculs]', 'tables');
    await prof.screenshot({ path: 'tools/tmp/micro-classe-panneau.png' });
    await prof.click('[data-micro-go]');
    await prof.waitForSelector('.mpj-voile', { timeout: 15000 });
    ok('LE PROFESSEUR LANCE MICRO MATH DEPUIS LE DIRECT, ET LE TABLEAU S\'OUVRE', true);
    for (const a of ardoises) await a.page.waitForSelector('.sdc-voile .mcm-hote', { timeout: 40000 });
    ok('LA COURSE S\'OUVRE TOUTE SEULE SUR LES TROIS ARDOISES', true);
    await dormir(2500);
    const attente = await ardoises[0].page.evaluate(() => document.querySelector('.sdc-voile .mcm-hote').shadowRoot.querySelector('[data-mcm="depart"]').innerText.replace(/\s+/g, ' '));
    dit('la carte d\'attente', attente.slice(0, 160));
    ok('LA CARTE D\'ATTENTE DIT LE CIRCUIT ET « chacun a son calcul »', /Le bureau/.test(attente) && /Chacun a son calcul/i.test(attente));
    await ardoises[2].page.screenshot({ path: 'tools/tmp/micro-classe-attente-390.png' });
    const e0 = await Promise.all(ardoises.map(a => etat(a.page)));
    const ecart = Math.max(...e0.map(e => e.depart)) - Math.min(...e0.map(e => e.depart));
    ok('LE MÊME DÉPART POUR TOUS, À UNE DEMI-SECONDE PRÈS', e0.every(e => e.depart > 0) && ecart < 500, `écart ${ecart} ms`);
    ok('LES TROIS TABLETTES ONT OUVERT LEUR LIGNE VERS LE RELAIS', compte.ouvertes >= 3, `${compte.ouvertes}`);

    // ── ON ROULE ─────────────────────────────────────────────────────────
    for (const a of ardoises) await piloter(a.page);
    await ardoises[0].page.waitForFunction(() => document.querySelector('.sdc-voile .mcm-hote').jeuMicroMath.jeu.moteur.countdownTimer === 0
        && document.querySelector('.sdc-voile .mcm-hote').jeuMicroMath.jeu.moteur.phase === 'playing', null, { timeout: 40000 });
    const qs = await Promise.all(ardoises.map(a => etat(a.page)));
    dit('les premiers calculs', qs.map((e, i) => `${ardoises[i].prenom} : ${e.question}`).join(' · '));
    ok('CHACUN A SON CALCUL AU MÊME PORTIQUE', new Set(qs.map(e => e.question)).size >= 2);
    const ecarts = [];
    let photo = false;
    const t0 = Date.now();
    while (Date.now() - t0 < 120000) {
        await dormir(600);
        const [z, t] = await Promise.all([etat(ardoises[0].page), etat(ardoises[1].page)]);
        if (!z || !t) break;
        const vu = (z.autres || []).find(f => f.prenom === ardoises[1].prenom);
        if (vu && t.phase === 'playing' && !t.fini) ecarts.push(Math.hypot(vu.x - t.x, vu.y - t.y));
        if (!photo && z.portiques >= 3) {
            photo = true;
            await ardoises[0].page.screenshot({ path: 'tools/tmp/micro-classe-zoe.png' });
            await ardoises[2].page.screenshot({ path: 'tools/tmp/micro-classe-lea-390.png' });
            await prof.screenshot({ path: 'tools/tmp/micro-classe-tableau.png' });
            dit('ce que Zoé voit des autres', JSON.stringify(z.autres.map(f => [f.prenom, Math.round(f.x), Math.round(f.y)])));
        }
        const tous = await Promise.all(ardoises.map(a => etat(a.page)));
        if (tous.every(e => e && e.fini)) break;
    }
    ecarts.sort((a, b) => a - b);
    const med = ecarts.length ? ecarts[Math.floor(ecarts.length / 2)] : null;
    ok(`${ardoises[0].prenom} VOIT LA VOITURE DE ${ardoises[1].prenom}, À MOINS DE 120 PX DE SA VRAIE PLACE (médiane)`, med !== null && med < 120,
        `médiane ${med === null ? '—' : Math.round(med)} px sur ${ecarts.length} relevés, ${compte.montees} message(s) montés au relais`);
    const fins = await Promise.all(ardoises.map(a => etat(a.page)));
    dit('arrivées', fins.map((f, i) => `${ardoises[i].prenom} ${f.temps ? (f.temps / 1000).toFixed(1) + ' s' : 'non'} (${f.justes}/${f.portiques})`).join(' · '));
    ok('LES TROIS FRANCHISSENT LA LIGNE', fins.every(f => f.fini && f.temps > 0));
    await dormir(5000);
    const serveur = await prof.evaluate(async ([cid]) => {
        const { auServeur } = await import('./js/core/espaceProf.js');
        return auServeur('/teacher/class', { classId: cid, action: 'course' });
    }, [classe.id]);
    const temps = (serveur.karts || []).map(k => k.temps);
    ok('LE SERVEUR A ÉCRIT LES TROIS TEMPS D\'ARRIVÉE', temps.length === 3 && temps.every(t => t > 0), JSON.stringify(temps));
    const tableau = await prof.evaluate(() => document.querySelector('.mpj-voile').microProjete.etat().karts);
    ok('LE TABLEAU MONTRE LES TROIS VOITURES', tableau.length === 3, tableau.map(c => `${c.prenom} ${c.portiques}/12 ${c.temps}`).join(', '));
    const lignes = await prof.evaluate(() => [...document.querySelectorAll('[data-mpj-classement] li')].map(l => l.innerText.replace(/\s+/g, ' ')));
    dit('le classement au tableau', lignes.join(' | '));
    await prof.screenshot({ path: 'tools/tmp/micro-classe-tableau-fin.png' });

    // ── LE PROFESSEUR ARRÊTE : LE CLASSEMENT S'ÉCRIT SUR LES ARDOISES ───
    await prof.evaluate(async ([cid]) => {
        const { lancerUnJeuDeClasse } = await import('./js/core/espaceProf.js');
        await lancerUnJeuDeClasse(cid, 'micro', 0);
    }, [classe.id]);
    await ardoises[0].page.waitForSelector('.sdc-voile [data-sdc-fin]:not([hidden])', { timeout: 30000 });
    const classement = await ardoises[0].page.evaluate(() => [...document.querySelectorAll('.sdc-classement li')].map(l => l.innerText.replace(/\s+/g, ' ')));
    dit('le classement sur l\'ardoise de Zoé', classement.join(' | '));
    ok('LE CLASSEMENT DE LA CLASSE S\'ÉCRIT SUR L\'ARDOISE', classement.length === 3);
    await ardoises[0].page.screenshot({ path: 'tools/tmp/micro-classe-fin.png' });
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

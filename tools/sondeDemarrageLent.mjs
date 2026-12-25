// UN WI-FI LENT N'EST PAS UNE PANNE — que dit la page pendant qu'elle charge ?
//
//   node tools/sondeDemarrageLent.mjs            (~ 25 s)
//
// Un fichier de l'application est retenu neuf secondes : c'est un collège dont
// le réseau peine. Le garde-fou de index.html, lui, conclut au bout de six.
// MESURÉ le 25 décembre, avant sa réparation : à 7 s, « L'application n'a pas
// démarré » ; et à 15 s, l'application tournait DERRIÈRE le message, qui ne
// partait plus. Le second cas est celui pour lequel le garde-fou existe : un
// fichier vraiment absent. Il doit continuer à le dire.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
const PORT = 8300 + Math.floor(Math.random() * 300);
const php = spawn('php', ['tools/siteEssai.php', String(PORT)], { stdio: ['ignore', 'pipe', 'inherit'] });
await new Promise(r => php.stdout.once('data', r));
const nav = await chromium.launch();
let faute = 0;
const voir = (page) => page.evaluate(() => ({ demarre: window.__atoutmathDemarre === true, panneau: /pas démarré/.test(document.body.innerText) }));
async function cas(nom, faire, instants, attendu) {
    const ctx = await nav.newContext({ serviceWorkers: 'block' }), page = await ctx.newPage();
    await page.route('**/js/core/registry.js*', faire);
    const t0 = Date.now();
    page.goto(`http://127.0.0.1:${PORT}/index.html`).catch(() => {});
    for (const [i, s] of instants.entries()) {
        await new Promise(r => setTimeout(r, s * 1000 - (Date.now() - t0)));
        const v = await voir(page), ok = v.panneau === attendu[i].panneau && v.demarre === attendu[i].demarre;
        if (!ok) faute++;
        console.log(`${ok ? '  ok ' : ' NON '} ${nom}, à ${s} s : application ${v.demarre ? 'démarrée' : 'pas encore là'}, message de panne ${v.panneau ? 'AFFICHÉ' : 'absent'}`);
    }
    await ctx.close();
}
await Promise.all([
    cas('réseau lent', async (r) => { await new Promise(f => setTimeout(f, 9000)); await r.continue(); }, [8, 17],
        [{ demarre: false, panneau: false }, { demarre: true, panneau: false }]),
    cas('fichier absent', (r) => r.fulfill({ status: 404, body: '' }), [14], [{ demarre: false, panneau: true }])
]);
await nav.close(); php.kill();
console.log(faute ? `${faute} mesure(s) fausse(s)` : 'le message ne paraît que pour une vraie panne');
process.exit(faute ? 1 : 0);

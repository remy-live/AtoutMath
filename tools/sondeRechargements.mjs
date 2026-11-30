// LE RECHARGEMENT SOUS SERVICE WORKER — combien de fois la page ne démarre-t-elle pas ?
//
//   node tools/sondeRechargements.mjs [combien] [prive|disque]
//
// MESURÉ le 30 novembre, avant la réparation de sw.js : 6 à 9 rechargements
// sur 40 finissaient sur « L'application n'a pas démarré » dans un profil
// privé (le cache y vit en mémoire : c'est le profil de toutes nos sondes), 2
// sur 40 dans un profil sur disque (celui d'un vrai navigateur) — et 0 sur 60
// sans service worker. Après : 0 sur 170.
//
// ELLE EST NUE EXPRÈS : un onglet, aucun écouteur, aucun protocole. La panne
// est une course — « la même sonde munie d'écouteurs n'a JAMAIS échoué », notait
// boutEnBout le 27 novembre — et l'on ne mesure une course qu'en la laissant
// courir. On attend neuf secondes après la première page : c'est le temps que
// met le garnissage tardif à remplir le cache, et la panne ne se voit que
// lorsque TOUT sort du cache.
//
// ELLE DIT AUSSI CE QUE LA RÉPARATION COÛTE : le temps que met la page à être
// prête (575 ms de médiane avant, 830 après).
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
const PORT = 8600 + Math.floor(Math.random() * 300);
const php = spawn('php', ['tools/siteEssai.php', String(PORT)], { stdio: ['ignore', 'pipe', 'inherit'] });
await new Promise(r => php.stdout.once('data', r));
const adresse = `http://127.0.0.1:${PORT}/index.html`;
const N = Number(process.argv[2] || 40);
async function mesurer(nom, page) {
    await page.goto(adresse); await page.waitForFunction(() => window.__atoutmathPret === true);
    await page.waitForTimeout(9000);      // le garnissage tardif a eu lieu
    let rates = 0; const temps = [];
    for (let k = 0; k < N; k++) {
        const t0 = Date.now();
        await page.reload();
        try { await page.waitForFunction(() => window.__atoutmathPret === true, { timeout: 12000 }); temps.push(Date.now() - t0); } catch (e) { rates++; }
    }
    const etat = await page.evaluate(async () => ({ sw: !!navigator.serviceWorker.controller, entrees: (await (await caches.open((await caches.keys())[0])).keys()).length }));
    temps.sort((a, b) => a - b);
    console.log(`${nom} : ${rates} en suspens sur ${N} ; prêt en ${temps[0]}–${temps[temps.length - 1]} ms, médiane ${temps[temps.length >> 1]} ms —`, JSON.stringify(etat));
}
const quoi = process.argv[3] || 'les-deux';
if (quoi !== 'disque') {
    const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
    await mesurer('profil privé', await (await b.newContext()).newPage()); await b.close();
}
if (quoi !== 'prive') {
    const c = await chromium.launchPersistentContext(mkdtempSync(tmpdir() + '/profil-'), { executablePath: '/opt/pw-browsers/chromium' });
    await mesurer('profil sur disque', c.pages()[0] || await c.newPage()); await c.close();
}
php.kill();

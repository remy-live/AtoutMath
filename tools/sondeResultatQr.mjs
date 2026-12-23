// LE RÉSULTAT D'UN ÉLÈVE SANS COMPTE, DE SON TÉLÉPHONE À LA TABLETTE DU PROFESSEUR.
//
// Remarque 254. Rémy : « à la fin, l'élève tape son prénom et un QR code
// s'affiche. Tu le scannes avec ta tablette ». La sonde fait les deux gestes,
// chacun dans son navigateur : l'élève joue, réseau COUPÉ, montre son QR code ;
// on en fait une caméra de papier ; le professeur, identifié, scanne.
//
//   node tools/sondeResultatQr.mjs
import { ouvrirSonde } from './sonde.mjs';
import { execFileSync } from 'node:child_process';
import { rmSync } from 'node:fs';

let rates = 0;
const dire = (q, ok, d = '') => { if (!ok) rates++; console.log(`  ${ok ? '✓' : '✗'} ${q}${d ? ' — ' + d : ''}`); };
const CAM = 'tools/tmp/resultat.y4m';

console.log('L’ÉLÈVE, au téléphone, sans internet');
const e = await ouvrirSonde({ largeur: 390, hauteur: 844 });
const code = await e.page.evaluate(async () => {
    const { Shortcodes } = await import('./js/core/shortcodes.js');
    const { makePath, makeStep } = await import('./js/core/path.js');
    const { defaultPolicy } = await import('./js/core/policy.js');
    return Shortcodes.codeComplet(makePath('Avant le contrôle', [
        makeStep('num-rang', {}, { nbItems: 4 }), makeStep('frac-produit', {}, { nbItems: 4, threshold: 1 })
    ], defaultPolicy()));
});
await e.page.goto(`http://127.0.0.1:${e.port}/?preparer`);
await e.page.waitForFunction(() => /est prête à travailler sans internet/.test(document.body.innerText), null, { timeout: 60000 });
await e.ctx.setOffline(true);
await e.page.goto(`http://127.0.0.1:${e.port}/`);
await e.page.waitForTimeout(1200);
await e.page.evaluate(async (c) => { (await import('./js/ui/studentCodeUI.js')).ouvrirUnCode(c); }, code);
await e.page.waitForTimeout(1200);
const r = await e.faireLaSeance({ juste: (i) => i < 4 || i === 6, plafondMs: 45000 });
await e.page.waitForTimeout(700);
dire('le bilan propose « Mon résultat »', await e.seVoit('[data-mon-resultat]'), r.fin);
await e.page.screenshot({ path: 'tools/tmp/resultat-bilan-390.png' });
await e.page.click('[data-mon-resultat]');
await e.page.waitForSelector('#resq-prenom');
await e.page.waitForTimeout(400);
await e.page.screenshot({ path: 'tools/tmp/resultat-prenom-390.png' });
await e.page.fill('#resq-prenom', 'Léa | B.');
await e.page.keyboard.press('Enter');
await e.page.waitForSelector('.resq-qr svg', { timeout: 8000 });
await e.page.waitForTimeout(400);
await e.page.screenshot({ path: 'tools/tmp/resultat-qr-390.png' });
const lien = await e.page.evaluate(async () => {
    // Le lien, tel que le bouton le copie quand le téléphone ne sait pas partager.
    let copie = '';
    Object.defineProperty(navigator, 'share', { value: undefined, configurable: true });
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => { copie = t; } }, configurable: true });
    document.querySelector('[data-resq-envoyer]').click();
    await new Promise(ok => setTimeout(ok, 500));
    return copie;
});
dire('le lien part après un « # » : le site ne le reçoit pas', /\/#R1-/.test(lien), `${lien.length} caractères`);
dire('aucune erreur de page', !e.erreurs.length && !e.fenetresNatives.length, [...e.erreurs, ...e.fenetresNatives].join(' | '));
await e.fermer();

console.log('\nLE PROFESSEUR scanne');
execFileSync('node', ['tools/qrEnCamera.mjs', lien, CAM]);
const p = await ouvrirSonde({ largeur: 1280, hauteur: 850,
    args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', `--use-file-for-fake-video-capture=${CAM}`] });
await p.identifier();
await p.page.evaluate(async () => (await import('./js/ui/espaceClasses.js')).ouvrirEspaceClasses());
await p.page.waitForSelector('[data-resultats-scanner]', { timeout: 8000 });
await p.page.waitForTimeout(600);
await p.page.screenshot({ path: 'tools/tmp/resultat-classes.png' });
await p.page.click('[data-resultats-scanner]');
await p.page.waitForFunction(() => /✓ Léa/.test((document.querySelector('#scan-mot') || {}).textContent || ''), null, { timeout: 15000 });
const mot = await p.page.evaluate(() => document.querySelector('#scan-mot').textContent);
await p.page.waitForTimeout(800);
dire('le scanner annonce l’élève et reste ouvert', await p.page.evaluate(() => !!document.querySelector('#scan-video')), mot.trim());
await p.page.screenshot({ path: 'tools/tmp/resultat-scan.png' });
await p.page.evaluate(() => [...document.querySelectorAll('.modal-overlay')].find(m => m.querySelector('#scan-video')).querySelector('.modal-close-btn').click());
await p.page.waitForTimeout(500);
const liste = () => p.page.evaluate(() => [...document.querySelectorAll('.resq-ligne')].map(l => l.innerText.replace(/\s+/g, ' ')));
const l1 = await liste();
dire('la liste derrière s’est remplie, une seule fois', l1.length === 1 && /Léa B\./.test(l1[0]) && /À travailler : Multiplier deux fractions/.test(l1[0]), JSON.stringify(l1));
await p.page.click('.resq-tete');
await p.page.waitForTimeout(300);
await p.page.screenshot({ path: 'tools/tmp/resultat-liste.png' });

// UN LIEN ENVOYÉ : par la case, puis ouvert tel quel.
await p.page.fill('.resq-coller input', `Bonjour monsieur, voilà : ${lien}`);
await p.page.click('.resq-coller button');
await p.page.waitForTimeout(500);
dire('le même lien collé ne fait pas de doublon', (await liste()).length === 1);
await p.page.fill('.resq-coller input', lien.slice(0, -4));
await p.page.click('.resq-coller button');
await p.page.waitForTimeout(400);
dire('un lien coupé est refusé avec un mot', (await liste()).length === 1 && /il en manque un morceau/.test(await p.page.evaluate(() => document.body.innerText)));
const rechargee = p.page.waitForEvent('load');
await p.page.goto(lien.replace(/^http:\/\/[^/]+/, `http://127.0.0.1:${p.port}`));
await p.page.reload().catch(() => {}); await rechargee.catch(() => {});
await p.page.waitForTimeout(600);
await p.page.goto('about:blank');
await p.page.goto(lien.replace(/^http:\/\/[^/]+/, `http://127.0.0.1:${p.port}`));
await p.page.waitForSelector('.resq-fiche', { timeout: 10000 });
await p.page.waitForTimeout(500);
await p.page.screenshot({ path: 'tools/tmp/resultat-lien.png' });
dire('le lien ouvert montre la fiche, et s’efface de l’adresse', await p.page.evaluate(() => !location.hash), await p.page.evaluate(() => document.querySelector('.resq-score').innerText.replace(/\s+/g, ' ')));
// LE MÊME LIEN, CHEZ QUELQU'UN QUI N'EST PAS CONNECTÉ : on montre, on ne garde pas.
const autre = await p.nav.newContext({ viewport: { width: 390, height: 844 } });
const t = await autre.newPage();
await t.goto(lien.replace(/^http:\/\/[^/]+/, `http://127.0.0.1:${p.port}`));
await t.waitForSelector('.resq-fiche', { timeout: 10000 });
await t.waitForTimeout(600);
dire('sans être connecté : la fiche se voit devant la porte, et rien n’est gardé', await t.evaluate(() => {
    const f = document.querySelector('.resq-fiche').getBoundingClientRect();
    const e = document.elementFromPoint(f.x + f.width / 2, f.y + 20);
    return !!(e && e.closest('.resq-fiche')) && !localStorage.getItem('atoutmath-resultats');
}));
await t.screenshot({ path: 'tools/tmp/resultat-porte-390.png' });
dire('aucune erreur de page', !p.erreurs.length && !p.fenetresNatives.length, [...p.erreurs, ...p.fenetresNatives].join(' | '));
await p.fermer();
rmSync(CAM, { force: true });
console.log(rates ? `✗ ${rates} défaut(s)` : '✓ TOUT Y EST');
process.exit(rates ? 1 : 0);

// QUINZE EXERCICES RÉGLÉS, UN QR CODE, ET PERSONNE N'A INTERNET.
//
// Rémy, 22 décembre : « les élèves ont une tablette avec le logiciel sans
// internet, je veux envoyer vite fait deux exercices avec qqs paramètres
// changés », puis « si je mets genre 15 exercices modifiés […] trop long pour
// un QR code ».
//
//   node tools/sondeQrSansInternet.mjs        ≈ 40 s
//
// La tablette est préparée par SA page de préparation, puis son réseau est
// coupé pour de bon (`setOffline`, service worker compris) : si le vocabulaire
// des liens manque à sa réserve, c'est ici que cela se voit.

import { resolve } from 'node:path';
import { attendreVrai, ouvrirSonde } from './sonde.mjs';
import { cameraBlanche, cameraQr } from './qrEnCamera.mjs';

const CAMERA = 'tools/tmp/camera-sans-internet.y4m';
cameraBlanche(CAMERA);
const s = await ouvrirSonde({ largeur: 1280, args: ['--use-fake-ui-for-media-stream',
    '--use-fake-device-for-media-stream', `--use-file-for-fake-video-capture=${resolve(CAMERA)}`] });
let mal = 0;
const dit = (ok, quoi, detail = '') => {
    if (!ok) mal++;
    console.log(`  ${ok ? 'ok  ' : 'RATÉ'}  ${quoi}${detail ? '  — ' + detail : ''}`);
};
const site = `http://127.0.0.1:${s.port}/`;

// LA TABLETTE, PRÉPARÉE LA VEILLE.
const ctx = await s.nav.newContext({ viewport: { width: 820, height: 1100 }, hasTouch: true });
const t = await ctx.newPage();
const erreurs = [];
t.on('pageerror', e => erreurs.push(String(e).slice(0, 160)));
const preparer = (async () => {
    await t.goto(site + '?preparer');
    await t.waitForFunction(() => /est prête à travailler sans internet/.test(document.body.innerText), null, { timeout: 60000 });
})();

// LE PROFESSEUR, SANS INTERNET LUI NON PLUS, règle ses exercices.
await s.identifier();
await s.page.evaluate(async () => {
    (await import('./js/ui/navigation.js')).setTopNavMode('teacher');
    await import('./js/ui/partagerParcours.js');
    await (await import('./js/core/codeDense.js')).mettreEnReserve();
});
await s.ctx.setOffline(true);
const partager = async (combien) => {
    const etapes = await s.page.evaluate(async (n) => {
        const { exercices, paramSchemaOf } = await import('./js/data/catalog.js');
        const bons = exercices.filter(e => (paramSchemaOf(e) || []).some(p => p.type === 'select' && p.options.length > 1));
        return Array.from({ length: n }, (_, i) => {
            const e = bons[Math.floor(i * bons.length / n)], o = {};
            for (const p of paramSchemaOf(e).filter(x => x.type === 'select').slice(0, 2)) {
                o[p.id] = p.options.map(x => x.value).find(v => v !== p.default);
            }
            return [e.id, { ...o, nbItems: 6 + i }];
        });
    }, combien);
    await s.poserParcours(etapes, { nom: 'Révisions sans internet' });
    await s.page.evaluate(() => document.getElementById('btn-generate-code').click());
    await s.page.waitForSelector('#partage-lien', { timeout: 15000 });
    const r = await s.page.evaluate(() => ({ lien: document.querySelector('#partage-lien').value,
        qr: !!document.querySelector('#partage-corps svg') }));
    await s.page.screenshot({ path: `tools/tmp/sans-internet-prof-${combien}.png` });
    await s.page.click('#partage-fermer');
    await s.page.waitForSelector('#partage-lien', { state: 'detached' });
    return { ...r, etapes };
};
const deux = await partager(2), quinze = await partager(15);
console.log('\nLE PROFESSEUR, sans internet');
dit(deux.qr && deux.lien.length < 120, 'deux exercices réglés', `lien de ${deux.lien.length} caractères`);
dit(quinze.qr && quinze.lien.length < 300, 'quinze exercices réglés', `lien de ${quinze.lien.length} caractères`);

console.log('\nLA TABLETTE');
await preparer.then(() => dit(true, 'préparée avec internet'), e => dit(false, 'préparée avec internet', String(e).split('\n')[0]));
await ctx.setOffline(true);
for (const [nom, p] of [['deux', deux], ['quinze', quinze]]) {
    const c = cameraQr(p.lien, CAMERA);
    await t.evaluate(() => { try { localStorage.clear(); } catch (e) { /* rien */ } }).catch(() => {});
    await t.goto(site);
    await t.waitForFunction(() => window.__atoutmathPret === true, null, { timeout: 20000 });
    const t0 = Date.now();
    // Hors ligne, la porte ouvre le scanner d'elle-même ; après un premier
    // parcours, c'est le bouton « Une autre séance ? » de l'écran de l'élève.
    await t.waitForSelector('#scan-video, .path-scanner-code', { timeout: 8000 });
    if (!(await t.locator('#scan-video').count())) await t.click('.path-scanner-code');
    const lu = await attendreVrai(t, async (n) => {
        const { state } = await import('./js/core/state.js');
        const l = state.studentPath && state.studentPath.steps;
        return l && l.length === n ? l.map(x => [x.exerciseId, { ...x.overrides, nbItems: x.nbItems }]) : false;
    }, p.etapes.length, 12000);
    dit(JSON.stringify(lu) === JSON.stringify(p.etapes), `${nom} exercices : le QR scanné rend tous les réglages`,
        lu ? `${c.taille} × ${c.taille} carreaux, ${Date.now() - t0} ms` : 'rien n\'est arrivé');
    await t.waitForTimeout(800);
    await t.screenshot({ path: `tools/tmp/sans-internet-tablette-${nom}.png` });
}
dit(!erreurs.length && !s.erreurs.length && !s.fenetresNatives.length, 'erreurs de page et fenêtres natives : 0', [...erreurs, ...s.erreurs].slice(0, 2).join(' | '));
await s.fermer();
console.log(mal ? `\n${mal} RATÉ(S)` : '\nTOUT TIENT');
process.exit(mal ? 1 : 0);

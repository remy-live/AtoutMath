// LA SALLE DE SCIENCES, RÉSOLUE PAR CE QUI SE LIT À L'ÉCRAN.
//
//     node tools/sondeEscape.mjs [--photos]
//
// Pour chacun des douze groupes, la sonde ouvre les objets avec ses doigts, LIT
// les textes et la règle graduée comme un élève, calcule avec ce qu'elle a lu, et
// tape les codes. Elle n'importe rien de `escape/js/` : si le dessin et la réponse
// se contredisaient, c'est ici que ça se verrait.

import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const RACINE = new URL('..', import.meta.url).pathname;
const PORT = 8900 + Math.floor(Math.random() * 90);
const photos = process.argv.includes('--photos');
const TMP = `${RACINE}tools/tmp/escape`;
if (photos) mkdirSync(TMP, { recursive: true });
let rates = 0;
const dire = (ok, quoi, plus = '') => { if (!ok) rates++; console.log(`${ok ? '  ✓' : '  ✗'} ${quoi}${plus ? ` — ${plus}` : ''}`); };

const serveur = spawn('php', ['-S', `127.0.0.1:${PORT}`, '-t', RACINE], { env: { ...process.env, PHP_CLI_SERVER_WORKERS: '6' }, stdio: 'ignore', detached: true });
await new Promise((r) => { setTimeout(r, 700); });
const URL_ = `http://127.0.0.1:${PORT}/escape/`;
const navigateur = await chromium.launch();
const erreurs = new Set();

async function page(l, h, adresse = '') {
    const c = await navigateur.newContext({ viewport: { width: l, height: h }, hasTouch: l < 1100, serviceWorkers: 'block' });
    const p = await c.newPage();
    p.on('pageerror', (e) => erreurs.add(e.message));
    p.on('response', (r) => { if (r.status() >= 400) erreurs.add(`${r.status()} ${r.url()}`); });
    p.on('dialog', (d) => { erreurs.add('fenêtre native'); d.dismiss(); });
    await p.clock.install();
    await p.goto(URL_ + adresse);
    return p;
}
const voir = async (p, objet) => {
    await p.locator(`[data-o="${objet}"] .zone`).click();
    return (await p.locator('.vue').innerText()).replace(/\s+/g, ' ');
};
const fermer = (p) => p.click('#fermer');
const taper = async (p, code) => { for (const c of code) await p.click(`#t-${c}`); await p.click('#t-Ouvrir'); };
const nombres = (t) => (t.match(/\d+/g) || []).map(Number);

async function resoudre(p, groupe) {
    await p.click(`#g-${groupe}`);
    const but = await voir(p, 'porte'); await fermer(p);
    const m = nombres((await voir(p, 'tableau')).split('multiple de')[1])[0]; await fermer(p);
    const lu = await voir(p, 'microscope'); await fermer(p);
    const [un, deux] = lu.match(/dizaines|unités/g);
    const plus = lu.includes('dépasse') ? nombres(lu)[0] : 0;
    const fois = lu.includes('triple') ? 3 : lu.includes('double') ? 2 : 1;
    const val = (n, quoi) => (quoi === 'dizaines' ? Math.floor(n / 10) : n % 10);
    const possibles = Array.from({ length: 90 }, (_, i) => i + 10).filter((n) => n % m === 0 && val(n, un) === val(n, deux) * fois + plus);
    if (possibles.length !== 1) return { erreur: `tiroir : ${possibles.join(', ') || 'aucun code'}` };
    await voir(p, 'tiroir');
    await taper(p, String(possibles[0]));
    const [litres, minutes] = nombres((await p.locator('.vue .grand').innerText()).split('verse')[1]);
    await fermer(p);
    // LA RÈGLE SE LIT SUR LE DESSIN : la graduation en face de l'eau, puis du trait.
    await voir(p, 'aquarium');
    const a = await p.evaluate(() => {
        const s = document.querySelector('.vue svg');
                const zero = [...s.querySelectorAll('text')].filter((t) => /^\d+$/.test(t.textContent)).map((t) => ({ v: Number(t.textContent), y: Number(t.getAttribute('y')) - 5 }));
        const pente = (zero[0].y - zero.at(-1).y) / (zero.at(-1).v - zero[0].v);
        const cm = (py) => (zero[0].y - py) / pente;
        return { eau: cm(s.querySelector('.eau').getBBox().y), trait: cm(s.querySelector('.trait').getBBox().y), fond: s.querySelector('.fond').textContent };
    });
    await fermer(p);
    const [L, l] = nombres(a.fond);
    const cube = nombres(await voir(p, 'affiche'))[0]; await fermer(p);
    const rep = L * l * (Math.round(a.trait) - Math.round(a.eau)) / cube ** 3 / litres * minutes;
    await voir(p, 'porte');
    await taper(p, String(rep));
    const fin = await p.locator('.fin').innerText().catch(() => '');
    return { but, code: possibles[0], rep, fin, lu: `${L}×${l}, eau ${a.eau.toFixed(1)}, trait ${a.trait.toFixed(1)}, ${litres} L en ${minutes} min` };
}

try {
    const formes = [[1180, 820], [390, 844], [820, 1180], [1366, 768], [360, 740]];
    const R = await Promise.all(Array.from({ length: 12 }, async (_, i) => {
        const p = await page(...formes[i % formes.length]);
        const r = await resoudre(p, i + 1);
        await fermer(p); await voir(p, 'porte');
        const redit = (await p.locator('.fin').innerText().catch(() => '')).includes('Codes faux');
        const deb = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        dire(!!r.fin && r.fin.includes('La porte s\'ouvre') && redit && deb <= 0, `groupe ${i + 1} sort en lisant l'écran`, r.erreur || `${r.lu} → tiroir ${r.code}, porte ${r.rep}`);
        if (photos && i < 3) await p.screenshot({ path: `${TMP}/fin-${i + 1}.png` });
        await p.context().close();
        return r;
    }));
    dire(new Set(R.map((r) => r.rep)).size === 12 && new Set(R.map((r) => r.code)).size === 12, 'douze codes de porte et douze codes de tiroir différents');

    const p = await page(390, 844);
    if (photos) await p.screenshot({ path: `${TMP}/entree.png` });
    await p.click('#g-1');
    await voir(p, 'porte');
    const mots = {};
    for (const c of ['180', '140', '100']) { await taper(p, c); mots[c] = await p.locator('.dit').innerText(); if (c === '140') await p.clock.runFor(100); }
    dire(/pas vide/.test(mots[180]) && /Jusqu'où/.test(mots[140]), 'un code faux renvoie vers l\'objet à mieux regarder');
    dire(/bloque/.test(mots[100]) && await p.locator('#t-1').isDisabled(), 'au troisième code faux, le cadenas se bloque');
    await p.clock.runFor(21000);
    await taper(p, '100');
    dire(/autre groupe/.test(await p.locator('.dit').innerText()), 'le code du voisin est reconnu');
    await fermer(p);
    dire(await p.locator('#pouce').isHidden(), 'pas de coup de pouce au début');
    await p.clock.runFor(4 * 60 * 1000 + 6000);
    dire(await p.locator('#pouce').isVisible(), 'après quatre minutes sans rien ouvrir, il apparaît');
    await p.click('#pouce');
    dire(await p.locator('.pouces li').count() === 1 && await p.locator('#pouce').isHidden(), 'un seul à la fois');
    await voir(p, 'tiroir'); await taper(p, '63'); await fermer(p);
    await p.reload();
    await voir(p, 'tiroir');
    dire(/litres en/.test(await p.locator('.vue').innerText()), 'la page rechargée, le tiroir reste ouvert');
    await fermer(p);
    dire(await p.locator('.carnet').count() === 0, 'aucun carnet à l\'écran pour la classe');
    if (photos) await p.screenshot({ path: `${TMP}/salle.png`, fullPage: true });
    await p.click('#sortir'); await p.click('[data-quitter]');
    dire(await p.locator('.groupes .b').count() === 12, 'on change de groupe sans fenêtre native');
    const q = await page(1180, 820, '?carnet');
    await q.click('#g-5'); await voir(q, 'horloge'); await fermer(q);
    dire(/17 h 12/.test(await q.locator('.carnet').innerText()), 'le carnet s\'ouvre par l\'adresse « ?carnet »');
    if (photos) await q.screenshot({ path: `${TMP}/carnet.png`, fullPage: true });
} catch (e) { dire(false, 'la sonde s\'est arrêtée', e.message.split('\n').slice(0, 2).join(' ')); }
dire(erreurs.size === 0, 'erreurs de page et fenêtres natives', [...erreurs].join(' | ') || '0');
await navigateur.close();
try { process.kill(-serveur.pid); } catch { /* déjà arrêté */ }
console.log(rates ? `LA SALLE DE SCIENCES : ${rates} point(s) à revoir` : 'LA SALLE DE SCIENCES : TOUT PASSE');
process.exit(rates ? 1 : 0);

// LA CLASSE ENTIÈRE JOUE « PROBLÈMES EN ÉQUIPE », PAR LES ÉCRANS.
//
//     node tools/sondeEquipe.mjs [--solo] [--classe] [--photos]
//
// Un professeur, quinze élèves, chacun dans son onglet, contre le vrai
// `serveur.php`. Les élèves de la sonde lisent les MÊMES réponses que leur
// tablette, décident comme les équipiers de l'ordinateur, et agissent en
// TOUCHANT LES BOUTONS : c'est le chemin de l'élève, pas un appel direct.
//
// Ce qu'elle vérifie : les équipes automatiques, l'échange, le départ d'un élève,
// la pause, le signe, l'indice, le classement, l'effacement — et que rien nulle
// part ne permet d'écrire un message.

import { spawn } from 'node:child_process';
import { mkdirSync, rmSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { nouvellePartie, appliquer, gesteDuRobot, calculateur } from '../equipe/js/partie.js';
import { PROBLEMES } from '../equipe/js/problemes.js';
import { fr } from '../equipe/js/calcul.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const RACINE = new URL('..', import.meta.url).pathname;
const TMP = `${RACINE}tools/tmp/equipe-${process.pid}`;   // deux sondes en même temps ne s'effacent pas
const PORT = 8400 + Math.floor(Math.random() * 500);
const tout = !process.argv.includes('--solo') && !process.argv.includes('--classe');
const photos = process.argv.includes('--photos');
const NB = 15;

let rates = 0;
const dire = (ok, quoi, plus = '') => { if (!ok) rates++; console.log(`${ok ? '  ✓' : '  ✗'} ${quoi}${plus === '' ? '' : ` — ${plus}`}`); };
const pause = (ms) => new Promise((r) => { setTimeout(r, ms); });

rmSync(TMP, { recursive: true, force: true });
mkdirSync(`${TMP}/data`, { recursive: true });
const serveur = spawn('php', ['-S', `127.0.0.1:${PORT}`, '-t', RACINE], {
    env: { ...process.env, EQUIPE_DATA: `${TMP}/data`, EQUIPE_ABSENT: '8', PHP_CLI_SERVER_WORKERS: '8' }, stdio: 'ignore', detached: true
});
await pause(700);
const URL_ = `http://127.0.0.1:${PORT}/equipe/`;
const navigateur = await chromium.launch();
const erreurs = new Set();

async function onglet(contexte) {
    const p = await contexte.newPage();
    p.on('pageerror', (e) => erreurs.add(e.message));
    p.on('console', (m) => { if (m.type() === 'error' && !/40[34]|409/.test(m.text())) erreurs.add(m.text()); });
    p.on('dialog', (d) => { erreurs.add(`fenêtre native : ${d.message()}`); d.dismiss(); });
    return p;
}
const photo = (p, nom) => (photos ? p.screenshot({ path: `${TMP}/${nom}.png`, fullPage: true }) : null);
const debord = (p) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);

/** Fait UN geste par les boutons, comme un doigt. */
async function toucher(p, [quoi, a], S) {
    const clic = (sel) => p.click(sel, { timeout: 2500 });
    if (quoi === 'poser') await clic(`#c-${a}`);
    else if (quoi === 'demander') await clic(`#d${a}`);
    else if (quoi === 'oui') await clic('#oui');
    else if (quoi === 'non') { await clic('#non'); await clic(`#r${a[1]}`); }
    else if (quoi === 'proposer') {
        const TOUCHES = ['7', '8', '9', '÷', '(', '4', '5', '6', '×', ')', '1', '2', '3', '−', '⌫', '0', ',', 'C', '+'];
        await clic('#champ-calc');
        await clic('#k17');
        for (const t of a[0]) await clic(`#k${TOUCHES.indexOf(t)}`);
        const lu = (await p.locator('#champ-rep').innerText()).split('\n').pop().replace(` ${S.questions[S.q].u}`, '').trim();
        if (lu !== a[1]) { await clic('#champ-rep'); await clic('#k17'); for (const t of a[1]) await clic(`#k${TOUCHES.indexOf(t)}`); }
        await clic('#proposer');
    }
}

async function solo() {
    console.log('— Seul, les cinq problèmes, jusqu\'au bout');
    const formes = [[1180, 820], [820, 1180], [390, 844], [1366, 768], [360, 740]];
    await Promise.all(PROBLEMES.map(async (pb, i) => {
        const c = await navigateur.newContext({ viewport: { width: formes[i][0], height: formes[i][1] }, hasTouch: i !== 3, colorScheme: i === 1 ? 'dark' : 'light', serviceWorkers: 'block' });
        const p = await onglet(c);
        await p.goto(`${URL_}#solo`);
        await p.click(`#pb-${pb.id}`);
        let pire = 0;
        for (let t = 0; t < 130 && !(await p.locator('.corrige').count()); t++) {
            // La partie vit dans la page : on y décide avec les mêmes règles, puis on touche.
            const g = await p.evaluate(async () => {
                const m = await import('./js/partie.js?e=1');
                const S = document.querySelector('#ecran').partie;
                const geste = m.gesteDuRobot(S, 'moi', () => 0.5);
                return geste && { geste, u: S.questions[S.q].u };
            });
            if (g) await toucher(p, g.geste, { q: 0, questions: [{ u: g.u }] }).catch(() => {});
            if (t === 6) await photo(p, `solo-${pb.id}`);
            pire = Math.max(pire, await debord(p));
            await pause(250);
        }
        const fini = await p.locator('.corrige li').count();
        await photo(p, `solo-${pb.id}-fin`);
        dire(fini === 4 && pire <= 0, `${pb.titre} (${formes[i].join('×')})`, `${fini} corrigés, débordement ${pire} px`);
        await c.close();
    }));
}

async function classe() {
    console.log(`— ${NB} élèves et un professeur`);
    const cp = await navigateur.newContext({ viewport: { width: 1366, height: 820 }, serviceWorkers: 'block' });
    const prof = await onglet(cp);
    await prof.goto(URL_);
    await prof.click('[data-creer]');
    await prof.waitForSelector('.adresse > div > b', { timeout: 5000 });
    const code = (await prof.locator('.adresse > div > b').innerText()).trim();
    dire(/^[B-DF-HJ-NPR-TV-XZ]{4}$/.test(code), 'le code a quatre consonnes', code);
    await prof.waitForSelector('#qr svg', { timeout: 4000 }).catch(() => {});
    dire(await prof.locator('#qr svg').count() === 1, 'le QR code est là');

    const ce = await navigateur.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, serviceWorkers: 'block' });
    const NOMS = ['Manon', 'Hugo', 'Léa', 'Adam', 'Jade', 'Nora', 'Paul', 'Tom', 'Zoé', 'Malik', 'Sami', 'Lina', 'Inès', 'Nolan', '<b>Élise'];
    const E = await Promise.all(NOMS.slice(0, NB).map(async (nom) => {
        const p = await onglet(ce);
        const e = { p, nom, S: null, n: 0, manche: -1, moi: '' };
        // LA MÊME LECTURE QUE LA TABLETTE : on rejoue ce que le serveur lui répond.
        p.on('response', async (r) => {
            if (!r.url().endsWith('serveur.php')) return;
            const v = await r.json().catch(() => null);
            if (!v || !v.moi) return;
            e.moi = v.moi.id;
            e.phase = v.phase;
            if (!v.equipe) return;
            if (v.manche !== e.manche) { e.manche = v.manche; e.n = 0; e.S = nouvellePartie({ pb: v.equipe.pb, graine: v.equipe.graine, membres: v.equipe.membres }); }
            v.equipe.gestes.forEach((g, j) => { if (v.equipe.depuis + j === e.n) { appliquer(e.S, g); e.n++; } });
        });
        await p.goto(`${URL_}#${code}`);
        await p.fill('#f-prenom', nom);
        await p.click('.entree .b.p');
        await p.waitForSelector('text=Tu es dans la partie', { timeout: 8000 });
        return e;
    }));
    await prof.waitForFunction((n) => document.querySelectorAll('.puce:not(.loin)').length === n, NB, { timeout: 8000 });
    dire(await prof.locator('.puce b').count() === 0, 'un prénom ne devient jamais du HTML');
    await photo(prof, 'prof-salon');

    await prof.locator('[data-niv]').first().click();
    await prof.waitForFunction(() => document.querySelector('[data-niv]').innerText.includes('fragile'), null, { timeout: 4000 });
    dire(true, 'le niveau d\'un élève se change');
    await prof.click('#s-trajet');
    await prof.click('#faire');
    dire((await prof.locator('h2').first().innerText()) === '5 équipes de 3', 'quinze élèves font', await prof.locator('h2').first().innerText());
    const avant = await prof.locator('.eq').first().locator('.b').first().innerText();
    await prof.locator('.eq').first().locator('.b').first().click();
    await prof.locator('.eq').nth(1).locator('.b').first().click();
    dire(await prof.locator('.eq').nth(1).locator('.b').first().innerText() === avant, 'deux élèves s\'échangent');
    await photo(prof, 'prof-equipes');
    await prof.click('#lancer');
    await prof.waitForSelector('.piste');

    await Promise.all(E.map(async (e) => { await e.p.waitForSelector('[data-vu]', { timeout: 8000 }); }));
    await photo(E[0].p, 'eleve-equipe');
    await Promise.all(E.map(async (e) => { await e.p.click('[data-vu]'); await e.p.waitForSelector('.el', { timeout: 5000 }); }));
    const champs = await Promise.all(E.map((e) => e.p.locator('input,textarea,[contenteditable]').count()));
    dire(champs.every((x) => x === 0), 'aucun champ où écrire, chez aucun élève');
    const graines = new Set(E.map((e) => fr(e.S.questions[0].v) + fr(e.S.questions[1].v)));
    dire(graines.size >= 4, 'les équipes ont des nombres différents', `${graines.size} énoncés pour 5 équipes`);

    // ─── Pause ───
    await prof.click('#pause');
    await E[3].p.waitForSelector('text=On écoute le professeur', { timeout: 5000 });
    await prof.click('#pause');
    await E[3].p.waitForSelector('.pave, .act', { timeout: 5000 });
    dire(true, 'la pause arrive chez les élèves, et repart');

    // ─── La partie, avec un élève qui s'en va ───
    const parti = E.find((e) => e.moi !== calculateur(e.S));
    await parti.p.close();
    const reste = E.filter((e) => e !== parti);
    const fin = Date.now() + 55000;
    let gestes = 0;
    let manques = 0;
    let vuParti = false;
    await Promise.all(reste.map(async (e, i) => {
        await pause(i * 40);
        while (Date.now() < fin && !e.S.finie) {
            const g = gesteDuRobot(e.S, e.moi);
            if (g) { try { await toucher(e.p, g, e.S); gestes++; } catch { manques++; } }
            if (e.S.absents.length) vuParti = true;
            await pause(420);
        }
    }));
    dire(vuParti, 'le départ d\'un élève est vu par son équipe');
    const finies = reste.filter((e) => e.S.finie).length;
    dire(finies === reste.length, 'toutes les équipes vont au bout', `${finies} élèves sur ${reste.length}, ${gestes} gestes au doigt, ${manques} arrivés trop tard`);
    await photo(reste[0].p, 'eleve-fin');
    // Tous les membres d'une équipe ont LA MÊME partie : c'est tout le principe.
    const memes = reste.every((e) => reste.filter((x) => x.S.membres.map((m) => m.id).join() === e.S.membres.map((m) => m.id).join()).every((x) => x.S.points === e.S.points && x.S.q === e.S.q));
    dire(memes, 'les trois tablettes d\'une équipe racontent la même partie');

    await prof.waitForFunction(() => [...document.querySelectorAll('.l em')].every((x) => x.innerText.includes('Terminé')), null, { timeout: 6000 });
    await photo(prof, 'prof-course');
    await prof.click('#tableau');
    dire(await prof.locator('text=À regarder').count() === 0, 'la vue du tableau ne montre aucun nom d\'élève');
    await photo(prof, 'prof-tableau');
    await prof.click('#tableau');
    await prof.click('#finir');
    await prof.waitForSelector('text=Classement');
    await photo(prof, 'prof-fin');
    await prof.click('#encore');
    await prof.click('#pb-cuve');
    await Promise.all(reste.map((e) => e.p.waitForSelector('[data-vu]', { timeout: 8000 })));
    dire(reste.every((e) => e.S.probleme.id === 'cuve'), 'un autre problème repart avec les mêmes équipes');
    await prof.click('#effacer');
    await prof.click('#ef-oui');
    await reste[0].p.waitForSelector('text=Cette partie est terminée', { timeout: 8000 });
    dire(readdirSync(`${TMP}/data`).filter((f) => /^[A-Z]{4}\.php$/.test(f)).length === 0, '« Tout effacer » efface le fichier');
    await Promise.all([ce.close(), cp.close()]);
}

try {
    await Promise.all([tout || process.argv.includes('--solo') ? solo() : null, tout || process.argv.includes('--classe') ? classe() : null]);
} catch (e) {
    dire(false, 'la sonde s\'est arrêtée', e.message.split('\n').slice(0, 3).join(' '));
} finally {
    dire(erreurs.size === 0, 'erreurs de page et fenêtres natives', [...erreurs].slice(0, 5).join(' | ') || '0');
    await navigateur.close();
    try { process.kill(-serveur.pid); } catch { /* déjà arrêté */ }
}
if (photos) console.log(`photos : ${TMP}`); else rmSync(TMP, { recursive: true, force: true });
console.log(rates ? `PROBLÈMES EN ÉQUIPE : ${rates} point(s) à revoir` : 'PROBLÈMES EN ÉQUIPE : TOUT PASSE');
process.exit(rates ? 1 : 0);

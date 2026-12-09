// LES JEUX DE CLASSE : LEURS RÉGLAGES ARRIVENT, ET ILS SE COCHENT (remarque 145).
//
// Deux choses à mesurer, et la première est un défaut qu'on n'avait pas vu :
//
// 1 · LES RÉGLAGES ARRIVENT AU JEU. Ils étaient déclarés `key:`, que le panneau
//     ne lit pas : « table de 7 » s'enregistrait `{ undefined: "t7" }`. On règle
//     dans Préparer, et l'on lit ce que l'étape garde.
// 2 · ILS SE COCHENT. Rémy : « je peux avoir envie de faire la marche 4 et 6 ».
//     Le plateau réglé sur la 7 et la 8 ne pose que leurs multiples ; le chat
//     perché réglé sur « les nombres premiers » ne crie que cela.
//
//   node tools/casesJeuxDeClasse.mjs

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

let rouges = 0;
const dire = (ok, quoi, detail = '') => {
    console.log(`  ${ok ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
    if (!ok) rouges++;
};

const s = await ouvrirSonde({ largeur: 1280, hauteur: 900 });
try {
    await s.identifier();

    // ── 1 · LE PANNEAU DU PLATEAU ───────────────────────────────────────────
    console.log('\n── 1 · DANS PRÉPARER, LE PLATEAU DES NOMBRES ──');
    await s.poserParcours(['calc-plateau-nombres']);
    await dormir(500);
    await s.cliquer('.path-step', 'la rangée du Plateau');
    await s.page.locator('.path-step button', { hasText: 'Réglages' }).first().click();
    await s.page.waitForSelector('.cfg-field', { state: 'attached', timeout: 10000 });
    await dormir(500);
    const panneau = await s.page.evaluate(() => ({
        tables: document.querySelectorAll('input[data-param="tables"]').length,
        perdus: document.querySelectorAll('[data-param="undefined"]').length
    }));
    dire(panneau.perdus === 0, 'aucun réglage ne s\'écrit sous « undefined »', `${panneau.perdus}`);
    dire(panneau.tables === 8, 'huit tables à cocher', `${panneau.tables}`);
    // On ne garde que la 7 et la 8 — par le libellé, comme un doigt.
    for (const t of [2, 3, 4, 5, 6, 9]) {
        await s.page.locator(`label:has(input[data-param="tables"][value="${t}"])`).first().click().catch(() => {});
        await dormir(120);
    }
    await dormir(600);
    const garde = await s.page.evaluate(async () => {
        const { state } = await import('/js/core/state.js');
        const p = state.currentPath || state.parcours || null;
        return ((p && p.steps) || []).map(x => x.overrides || {});
    });
    console.log('   l\'étape garde :', JSON.stringify(garde));
    const t = garde[0] && garde[0].tables;
    dire(Array.isArray(t) && t.map(Number).join(',') === '7,8', 'l\'étape garde la 7 et la 8, sous leur nom');

    // ── 2 · DANS LES JEUX ───────────────────────────────────────────────────
    console.log('\n── 2 · DANS LES JEUX ──');
    const valeurs = async (params) => {
        const rate = await s.ouvrirExercice('calc-plateau-nombres', params, { questions: 1 });
        if (rate) throw new Error(`plateau : ${rate}`);
        await s.page.waitForSelector('.pdn-valeur', { timeout: 15000 });
        await dormir(600);
        return s.page.$$eval('.pdn-valeur', els => els.map(e => Number(e.textContent)));
    };
    const v78 = await valeurs({ tables: [7, 8] });
    const hors = v78.filter(v => v % 7 && v % 8);
    dire(v78.length > 0 && !hors.length, `la 7 et la 8 : ${v78.length} nombres posés, tous de leurs tables`,
        hors.length ? `hors table : ${hors.join(', ')}` : v78.slice(0, 12).join(' '));
    const vTout = await valeurs({});
    const ailleurs = vTout.filter(v => v % 7 && v % 8);
    dire(ailleurs.length > 0, 'témoin : sans réglage, le plateau pose aussi d\'autres nombres',
        ailleurs.slice(0, 8).join(' '));

    const consigne = async (params) => {
        const rate = await s.ouvrirExercice('num-chat-perche', params, { questions: 1 });
        if (rate) throw new Error(`chat perché : ${rate}`);
        await s.page.waitForFunction(() => {
            const c = document.querySelector('[data-consigne]');
            return c && c.textContent.trim();
        }, null, { timeout: 15000 });
        return s.page.$eval('[data-consigne]', c => c.textContent.trim());
    };
    const premiers = await consigne({ familles: ['premiers'] });
    dire(premiers === 'LES NOMBRES PREMIERS', 'le chat perché réglé sur les premiers les crie', premiers);
    const carres = await consigne({ familles: ['carres'] });
    dire(carres === 'LES CARRÉS PARFAITS', 'réglé sur les carrés, il crie les carrés', carres);

    // ── 3 · LE VOCABULAIRE : DEUX THÈMES ENSEMBLE ───────────────────────────
    // Le menu disait « tout » ou UN chapitre. Les angles ET la géométrie, qu'on
    // révise ensemble, ne se disaient pas. On lit les mots que la grille de
    // mots cachés demande de trouver, et l'on demande au lexique d'où ils
    // viennent.
    console.log('\n── 3 · LE VOCABULAIRE ──');
    const mots = async (theme) => {
        const rate = await s.ouvrirExercice('voc-mots-caches', { theme }, { questions: 1 });
        if (rate) throw new Error(`mots cachés : ${rate}`);
        await s.page.waitForSelector('.mc-mot', { timeout: 15000 });
        await dormir(400);
        return s.page.evaluate(async () => {
            const { LEXIQUE } = await import('/js/core/motsCaches.js');
            const par = new Map(LEXIQUE.map(m => [m.mot, [m.theme, ...(m.aussi || [])]]));
            return {
                titre: (document.querySelector('[data-theme]') || {}).textContent || '',
                mots: [...document.querySelectorAll('.mc-mot')].map(e => ({ mot: e.dataset.mot, themes: par.get(e.dataset.mot) || [] }))
            };
        });
    };
    const ag = await mots(['angles', 'geometrie']);
    const etrangers = ag.mots.filter(m => !m.themes.some(t => t === 'angles' || t === 'geometrie'));
    dire(ag.mots.length > 0 && !etrangers.length,
        `mots cachés, angles + géométrie : ${ag.mots.length} mots, tous de ces deux chapitres`,
        etrangers.length ? `hors chapitre : ${etrangers.map(m => m.mot).join(', ')}` : ag.mots.map(m => m.mot).slice(0, 6).join(' '));
    dire(/angles/i.test(ag.titre) && /Géométrie/.test(ag.titre), 'la grille nomme les deux chapitres', ag.titre);
    const panneauVoc = await (async () => {
        // LE JEU RESTE OUVERT PAR-DESSUS « Préparer » : on recharge.
        await s.page.reload();
        await dormir(1500);
        await s.poserParcours(['voc-mots-caches']);
        await dormir(500);
        await s.cliquer('.path-step', 'la rangée des Mots cachés');
        await s.page.locator('.path-step button', { hasText: 'Réglages' }).first().click();
        await s.page.waitForSelector('.cfg-field', { state: 'attached', timeout: 10000 });
        await dormir(400);
        return s.page.$$eval('input[data-param="theme"]', bs => bs.length);
    })();
    dire(panneauVoc === 6, 'le panneau des mots cachés offre six thèmes à cocher', `${panneauVoc}`);

    console.log(`\nerreurs de page : ${s.erreurs.length} · fenêtres natives : ${s.fenetresNatives.length}`);
    rouges += s.erreurs.length + s.fenetresNatives.length;
    for (const e of s.erreurs.slice(0, 3)) console.log('  !', e);
} finally {
    await s.fermer();
}
console.log(rouges === 0 ? '\nLES JEUX DE CLASSE SE RÈGLENT, ET SE COCHENT.' : `\n${rouges} POINT(S) ROUGE(S).`);
process.exit(rouges === 0 ? 0 : 1);

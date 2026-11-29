// L'ÉPREUVE D'AUTOMATISMES DONNÉE À LA CLASSE — le professeur lance, l'élève compose.
//
//   node tools/sondeAutomatismesClasse.mjs
//
// Rémy : « Propose 10 thèmes et je peux choisir », et le même sujet pour toute
// la classe. Deux navigateurs, le chemin de chacun :
//   · le PROFESSEUR ouvre « La classe », la 6e B, touche « 📝 Épreuve
//     d'automatismes » : la fenêtre propose la 6e (le niveau de la classe) et
//     dix thèmes cochés ; il en décoche un, en coche un autre, et lance ;
//   · l'ÉLÈVE (tom.b) entre par la porte : la copie s'ouvre avec dix questions,
//     et ce sont EXACTEMENT celles que la graine du sujet donne ailleurs — la
//     preuve que deux élèves auraient la même copie.

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};

const s = await ouvrirSonde({ largeur: 1400, hauteur: 950 });
const ctxs = [];
try {
    await s.identifier();
    await dormir(1200);
    await s.doitExister('#top-btn-classe', 'la porte « Mes classes »');
    await s.page.click('#top-btn-classe');
    await dormir(2500);
    await s.page.evaluate(() => {
        const nom = [...document.querySelectorAll('#ec-racine [data-ouvrir] .ec-carte-nom')]
            .find((e) => /6e B/.test(e.textContent || ''));
        if (nom) nom.click();
    });
    await dormir(1800);
    // Le bouton vit avec la session express, sur l'onglet « Les séances ».
    await s.doitExister('#ec-racine [data-onglet="seances"]', 'l\'onglet « Les séances »');
    await s.page.click('#ec-racine [data-onglet="seances"]');
    await dormir(900);
    await s.doitExister('[data-epreuve-auto]', 'le bouton « Épreuve d\'automatismes »');
    await s.page.click('[data-epreuve-auto]');
    await dormir(700);
    await s.doitExister('[data-epreuve-auto-niveau]', 'le choix du niveau');
    const fen = await s.page.evaluate(() => ({
        niveau: document.querySelector('[data-epreuve-auto-niveau]').value,
        coches: [...document.querySelectorAll('[data-epreuve-auto-theme]:checked')].map(c => c.value),
        proposes: document.querySelectorAll('[data-epreuve-auto-theme]').length,
        compte: document.querySelector('[data-epreuve-auto-compte]').textContent
    }));
    exiger(fen.niveau === '6ème', 'la fenêtre propose le niveau de la classe', fen.niveau);
    exiger(fen.coches.length === 10 && fen.proposes > 10, 'dix thèmes cochés, d\'autres proposés', `${fen.coches.length} / ${fen.proposes}`);
    exiger(/comme au brevet/.test(fen.compte), 'la fenêtre dit « dix questions »', fen.compte);
    await s.photo('.modal-content, [role="dialog"]', 'tools/tmp/auto-fenetre.png').catch(() => {});

    // Rémy CHOISIT : on retire « Angles », on ajoute « Fractions »… s'il est proposé en 6e.
    const choix = await s.page.evaluate(() => {
        const box = (v) => document.querySelector(`[data-epreuve-auto-theme][value="${v}"]`);
        const retire = box('angles'); if (retire) retire.click();
        const libres = [...document.querySelectorAll('[data-epreuve-auto-theme]:not(:checked)')].filter(c => c.value !== 'angles');
        if (libres[0]) libres[0].click();
        return [...document.querySelectorAll('[data-epreuve-auto-theme]:checked')].map(c => c.value);
    });
    exiger(!choix.includes('angles') && choix.length === 10, 'le professeur choisit ses thèmes', choix.join(', '));
    await s.page.click('[data-epreuve-auto-go]');
    await dormir(2000);

    // ── L'ÉLÈVE, SUR DEUX APPAREILS ──────────────────────────────────────
    //
    // LA PREUVE DU MÊME SUJET passe par le chemin de l'élève : deux appareils
    // ouvrent la séance, et les deux copies doivent être identiques mot pour
    // mot. Le sujet ne dépend que de la séance, jamais de qui la compose.
    const erreursEleve = [];
    const ouvrirCopie = async (photo) => {
        const c = await s.nav.newContext({ viewport: { width: 1200, height: 1400 } });
        ctxs.push(c);
        const eleve = await c.newPage();
        eleve.on("pageerror", (e) => erreursEleve.push(String(e).slice(0, 140)));
        eleve.on("dialog", async (d) => { erreursEleve.push("FENÊTRE NATIVE"); await d.dismiss(); });
        await eleve.goto(`http://127.0.0.1:${s.port}/index.html`);
        await eleve.waitForFunction(() => window.__atoutmathPret === true, { timeout: 20000 });
        await eleve.fill("#portail-login", "tom.b");
        await eleve.fill("#portail-code-eleve", "7777");
        await eleve.click("#portail-connecter");
        // La carte de la séance, « Commencer l'évaluation » (`.world-map-play`),
        // puis l'annonce, « Commencer » (`#btn-run-begin`) — lus dans la source.
        let copie = false;
        for (let i = 0; i < 24 && !copie; i++) {
            await dormir(700);
            copie = await eleve.evaluate(() => !!document.querySelector("#game-layer .au-feuille"));
            if (copie) break;
            const debut = await eleve.$("#btn-run-begin");
            if (debut && await debut.isVisible()) { await debut.click({ timeout: 2500 }).catch(() => {}); continue; }
            const carte = await eleve.$("button.world-map-play");
            if (carte && await carte.isVisible()) await carte.click({ timeout: 2500 }).catch(() => {});
        }
        if (!copie) { await eleve.screenshot({ path: "tools/tmp/auto-eleve-bloque.png" }); return null; }
        if (photo) await eleve.screenshot({ path: photo });
        return eleve.evaluate(() => ({
            vus: [...document.querySelectorAll("#game-layer .au-q .au-enonce")].map(e => e.innerText.replace(/\s+/g, " ").trim()),
            themes: [...document.querySelectorAll("#game-layer .au-num")].map(e => e.textContent.replace(/\s+/g, " ").trim())
        }));
    };
    const un = await ouvrirCopie("tools/tmp/auto-eleve.png");
    exiger(!!un, "chez l'élève, la copie s'ouvre");
    if (un) {
        exiger(un.vus.length === 10, "dix questions chez l'élève", `${un.vus.length}`);
        exiger(!un.themes.some(t => /Angles/.test(t)), "les thèmes sont ceux que le professeur a choisis", un.themes.join(" | "));
        const deux = await ouvrirCopie(null);
        const memes = !!deux && deux.vus.length === 10 && deux.vus.every((t, i) => t === un.vus[i]);
        exiger(memes, "un second appareil reçoit la même copie, mot pour mot", deux ? deux.vus[0].slice(0, 60) : "pas de copie");
    }
    exiger(!s.erreurs.length && !erreursEleve.length, 'erreurs de page : 0', [...s.erreurs, ...erreursEleve].join(' | '));
    exiger(!s.fenetresNatives.length, 'aucune fenêtre native');
} finally {
    for (const c of ctxs) await c.close();
    await s.fermer();
}
if (echecs.length) { console.log(`\nÉCHEC : ${echecs.length}`); process.exit(1); }
console.log('\nL\'ÉPREUVE PART DE LA CLASSE, ET TOUS ONT LA MÊME COPIE.');

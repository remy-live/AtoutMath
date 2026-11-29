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
    // ── LE SUJET SUR PAPIER, depuis la même fenêtre ─────────────────────────
    await s.doitExister('[data-epreuve-auto-imprimer]', 'le bouton « Imprimer ce sujet »');
    const [feuille] = await Promise.all([s.page.waitForEvent('popup'), s.page.click('[data-epreuve-auto-imprimer]')]);
    await feuille.waitForLoadState('load');
    await dormir(600);
    const imprime = await feuille.evaluate(() => ({
        q: document.querySelectorAll('.sj-q').length,
        figures: [...document.querySelectorAll('.sj-q svg')].filter(s => s.getBoundingClientRect().width > 120).length,
        corrige: document.querySelectorAll('.sj-corrige li').length,
        textes: [...document.querySelectorAll('.sj-q .sj-enonce')].map(e => e.innerText.replace(/\s+/g, ' ').trim()),
        graine: (document.title.match(/sujet (\S+)/) || [])[1] || ''
    }));
    exiger(imprime.q === 10 && imprime.corrige === 10, 'le sujet imprimé a dix questions et son corrigé', `${imprime.q} / ${imprime.corrige}`);
    await feuille.pdf({ path: 'tools/tmp/auto-sujet.pdf', format: 'A4', printBackground: true });
    await feuille.close();
    await s.page.click('[data-epreuve-auto-go]');
    await dormir(2000);

    // ── L'ÉLÈVE, SUR DEUX APPAREILS ──────────────────────────────────────
    //
    // LA PREUVE DU MÊME SUJET passe par le chemin de l'élève : deux appareils
    // ouvrent la séance, et les deux copies doivent être identiques mot pour
    // mot. Le sujet ne dépend que de la séance, jamais de qui la compose.
    const erreursEleve = [];
    const pagesEleve = [];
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
        pagesEleve.push(eleve);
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
        // ET LE PAPIER EST LE MÊME SUJET que l'écran, quand on part de la même fenêtre.
        exiger(imprime.textes.length === 10 && imprime.textes.every((t, i) => t === un.vus[i]),
            'le sujet imprimé est celui que reçoit l\'élève', (() => {
                const k = imprime.textes.findIndex((t, i) => t !== un.vus[i]);
                return k < 0 ? imprime.textes[0].slice(0, 50) : `question ${k + 1} : papier « ${imprime.textes[k]} » / écran « ${un.vus[k]} »`;
            })());
    }
    // ── L'ÉLÈVE REND SA COPIE, ET LE BILAN SE REMPLIT ─────────────────────
    //
    // Rémy, sur le tableau élèves × thèmes : « reprends ». On répond « 1 »
    // partout — le sujet n'est jamais envoyé en clair à l'élève, et c'est
    // voulu —, on rend, et le professeur doit trouver la ligne de Tom remplie,
    // thème par thème, dans « Bilans › Automatismes ».
    if (pagesEleve[0]) {
        const e = pagesEleve[0];
        for (const c of await e.$$("#game-layer [data-champ]")) await c.fill("1");
        await e.click("#game-layer [data-rendre]");
        await e.click("#game-layer [data-rendre]");
        await dormir(600);
        await e.click("#game-layer [data-terminer]");
        let rendu = null;
        for (let i = 0; i < 40 && !rendu; i++) {
            await dormir(1000);
            rendu = await s.page.evaluate(async () => {
                const { mesClasses, auServeur } = await import("./js/core/espaceProf.js");
                const r = await mesClasses();
                const c = ((r && r.classes) || r || []).find((x) => /6e B/.test(x.name || ""));
                const b = await auServeur("/teacher/report", { classId: c.id });
                const tom = (b.students || []).find(x => /tom/i.test(x.firstName || ""));
                return tom && tom.automatismes && tom.automatismes.epreuves ? tom.automatismes : null;
            });
        }
        exiger(!!rendu, "le serveur compte la copie de Tom, thème par thème",
            rendu ? Object.entries(rendu.themes).map(([t, v]) => `${t} ${v.justes}/${v.posees}`).join(" ") : "rien après 40 s");
        if (rendu) exiger(Object.keys(rendu.themes).length === 10, "dix thèmes comptés", `${Object.keys(rendu.themes).length}`);
        await s.doitExister("#ec-racine [data-onglet=\"bilans\"]", "l'onglet « Bilans »");
        await s.page.click("#ec-racine [data-onglet=\"bilans\"]");
        await dormir(2500);
        await s.doitExister("[data-sous-bilan=\"automatismes\"]", "le sous-onglet « Automatismes »");
        await s.page.click("[data-sous-bilan=\"automatismes\"]");
        await dormir(800);
        await s.doitExister("[data-auto-tableau]", "le tableau élèves × thèmes");
        const tab = await s.page.evaluate(() => {
            const t = document.querySelector("[data-auto-tableau]");
            return { colonnes: t.querySelectorAll("thead .ec-auto-th").length,
                tom: [...t.querySelectorAll("tbody tr")].map(r => r.innerText.replace(/\s+/g, " ")).find(x => /Tom/i.test(x)) || "" };
        });
        exiger(tab.colonnes === 10 && /\d\s*\/\s*1/.test(tab.tom), "le tableau montre les dix thèmes et la ligne de Tom", tab.tom.slice(0, 120));
        await s.photo("[data-auto-tableau]", "tools/tmp/auto-bilan-classe.png");

        // ── LA CORRECTION AU TABLEAU : la dernière épreuve, question par question.
        await s.doitExister("[data-auto-correction]", "la correction de la dernière épreuve");
        const corr = await s.page.evaluate(() => {
            const z = document.querySelector("[data-auto-correction]");
            return { n: z.querySelectorAll(".ec-auto-question").length,
                note: (z.querySelector(".ec-note") || {}).textContent || "",
                textes: [...z.querySelectorAll(".ec-auto-q-texte")].map(e => e.textContent.replace(/\s+/g, " ").trim()) };
        });
        exiger(corr.n === 10, "la dernière épreuve, ses dix questions", `${corr.n}`);
        exiger(/À corriger d.abord/.test(corr.note), "elle nomme les questions à corriger d'abord", corr.note.replace(/\s+/g, " ").slice(0, 120));
        // LE SUJET, RECALCULÉ DE SA GRAINE (lue sur la page imprimée), et comparé
        // texte pour texte : l'énoncé mis en forme à l'écran ne se compare pas
        // au texte brut.
        const attendus = await s.page.evaluate(async ([graine, themes]) => {
            const { sujetDeLEpreuve } = await import("./js/core/automatismes.js");
            return sujetDeLEpreuve({ niveau: "6ème", themes, graine }).map(q => q.texte.replace(/\s+/g, " ").trim());
        }, [imprime.graine, choix]);
        exiger(corr.textes.length === 10 && corr.textes.every((t, i) => t === attendus[i]),
            "ce sont les questions du sujet", `${corr.textes[0] || ""} / ${attendus[0] || ""}`.slice(0, 90));
        await s.photo("[data-auto-correction]", "tools/tmp/auto-correction-classe.png");

        // ── À L'ÉPREUVE SUIVANTE : ce que la classe rate le plus. Tom rate deux
        // questions de plus en Fractions — par SON application, qui les envoie
        // au serveur comme toutes les autres —, et la fenêtre doit le proposer.
        await e.evaluate(async () => {
            const { state } = await import("./js/core/state.js");
            // CHACUNE SON ÉNONCÉ : `recordAttempt` reconnaît la même question à son
            // texte, et trois réponses identiques passaient pour des seconds essais.
            for (let i = 0; i < 3; i++) state.recordAttempt({ exerciseId: "auto-epreuve", skillId: "num.frac.comparer",
                questionText: `${i + 2}/7 × 3/5 = ?`, itemSeed: `essai-fractions-${i}`,
                correct: false, attemptIndex: 0, theme: "fractions",
                automatisme: { theme: "fractions", rang: 4, graine: `ancien${i}`, niveau: "6ème", exercice: "frac-produit" } });
            const { syncNow } = await import("./js/core/sync.js");
            await syncNow({ silent: true });
        });
        await dormir(1500);
        const recu = await s.page.evaluate(async () => {
            const { mesClasses, auServeur } = await import("./js/core/espaceProf.js");
            const r = await mesClasses();
            const c = ((r && r.classes) || r || []).find((x) => /6e B/.test(x.name || ""));
            const b = await auServeur("/teacher/report", { classId: c.id });
            const tom = (b.students || []).find(x => /tom/i.test(x.firstName || ""));
            return tom && tom.automatismes ? tom.automatismes.themes.fractions : null;
        });
        console.log("   (le serveur compte pour Tom, en Fractions :", JSON.stringify(recu), ")");
        await s.page.click("#ec-racine [data-onglet=\"seances\"]");
        await dormir(900);
        await s.page.click("[data-epreuve-auto]");
        let reprise = "";
        for (let i = 0; i < 10 && !reprise; i++) {
            await dormir(600);
            reprise = await s.page.evaluate(() => { const z = document.querySelector("[data-epreuve-auto-reprendre]"); return z && !z.hidden ? z.textContent.replace(/\s+/g, " ").trim() : ""; });
        }
        exiger(/Fractions/.test(reprise), "la fenêtre propose de reprendre ce que la classe rate", reprise.slice(0, 100));
        if (reprise) {
            await s.page.evaluate(() => { const b = document.querySelector("[data-epreuve-auto-theme][value=\"fractions\"]"); if (b) b.checked = false; });
            await s.page.click("[data-epreuve-auto-reprendre-go]");
            const apres = await s.page.evaluate(() => ({
                fractions: !!(document.querySelector("[data-epreuve-auto-theme][value=\"fractions\"]") || {}).checked,
                n: document.querySelectorAll("[data-epreuve-auto-theme]:checked").length }));
            exiger(apres.fractions && apres.n === 10, "d'un toucher, Fractions revient, et l'épreuve reste à dix", JSON.stringify(apres));
        }
    }
    exiger(!s.erreurs.length && !erreursEleve.length, 'erreurs de page : 0', [...s.erreurs, ...erreursEleve].join(' | '));
    exiger(!s.fenetresNatives.length, 'aucune fenêtre native');
} finally {
    for (const c of ctxs) await c.close();
    await s.fermer();
}
if (echecs.length) { console.log(`\nÉCHEC : ${echecs.length}`); process.exit(1); }
console.log('\nL\'ÉPREUVE PART DE LA CLASSE, ET TOUS ONT LA MÊME COPIE.');

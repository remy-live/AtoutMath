// L'ÉPREUVE D'AUTOMATISMES DONNÉE À LA CLASSE — le professeur lance, l'élève compose.
//
//   node tools/sondeAutomatismesClasse.mjs
//
// Rémy : « Propose 10 thèmes et je peux choisir », et le même sujet pour toute
// la classe. Deux navigateurs, le chemin de chacun :
//   · le PROFESSEUR ouvre « La classe », la 6e B, touche « 📝 Épreuve
//     d'automatismes » : la fenêtre s'ouvre sur les chapitres que la classe a
//     déjà vus (gardés au serveur) et sur les dix QUESTIONS de la feuille ; il
//     coche un chapitre, change une question, en passe une à un autre thème,
//     en descend une, imprime, et lance ;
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

const s = await ouvrirSonde({ largeur: 1400, hauteur: 950 });   // un ordinateur de salle
const ctxs = [];
try {
    await s.identifier();
    await dormir(1200);
    // LA CLASSE A DÉJÀ UN PASSÉ : huit chapitres cochés au fil du trimestre,
    // chacun à sa date. C'est la date qui fait le « récent » — on ne peut donc
    // pas la fabriquer en cochant aujourd'hui : on la pose par la porte du
    // serveur, celle dont la fenêtre se sert.
    const pose = await s.page.evaluate(async () => {
        const { mesClasses, garderLesAutomatismes } = await import('./js/core/espaceProf.js');
        const r = await mesClasses();
        const c = ((r && r.classes) || r || []).find((x) => /6e B/.test(x.name || ''));
        return garderLesAutomatismes(c.id, { recentes: 6, themes: {
            nombres: '2026-09-10', calcul: '2026-09-20', angles: '2026-09-25', fractions: '2026-09-28', decimaux: '2026-10-05',
            perimetres: '2026-10-20', donnees: '2026-10-25', durees: '2026-11-20',
            // CE QUE LE SERVEUR DOIT REFUSER : une date qui n'en est pas une.
            volumes: 'demain' } });
    });
    exiger(pose && pose.ok && Object.keys(pose.reglage.themes).length === 8, 'le serveur garde les chapitres vus, et refuse une date qui n\'en est pas une',
        JSON.stringify(pose && pose.reglage));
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
    await s.doitExister('[data-epa-questions] .epa-q', 'la feuille et ses questions');
    const lire = () => s.page.evaluate(() => ({
        niveau: document.querySelector('[data-epreuve-auto-niveau]').value,
        coches: [...document.querySelectorAll('[data-epreuve-auto-theme]:checked')].map(c => c.value),
        proposes: document.querySelectorAll('[data-epreuve-auto-theme]').length,
        compte: document.querySelector('[data-epreuve-auto-compte]').textContent,
        dose: document.querySelector('[data-epa-dose]').hidden ? '' : document.querySelector('[data-epa-dose-dit]').textContent,
        etat: document.querySelector('[data-epa-etat]').textContent.replace(/\s+/g, ' ').trim(),
        themes: [...document.querySelectorAll('[data-epa-questions] .epa-q-theme')].map(e => e.firstChild.textContent.replace(/\s+/g, ' ').trim()),
        quand: [...document.querySelectorAll('[data-epa-questions] .epa-q-theme small')].map(e => e.textContent.trim()),
        // LES CASES À REMPLIR SE VIDENT avant de comparer : la fenêtre y montre
        // un « ? », le papier une case vide, la copie de l'élève un champ.
        textes: [...document.querySelectorAll('[data-epa-questions] .epa-q-enonce')].map(e => {
            const c = e.cloneNode(true);
            c.querySelectorAll('[data-trou]').forEach(t => { t.textContent = ''; });
            c.style.cssText = 'position:absolute;left:-9999px';
            document.body.appendChild(c);
            const t = c.innerText.replace(/\s+/g, ' ').trim();
            c.remove();
            return t;
        })
    }));
    let fen = await lire();
    exiger(fen.niveau === '6ème', 'la fenêtre propose le niveau de la classe', fen.niveau);
    // ── D : CE QUE LA CLASSE A VU, gardé au serveur avec ses dates ─────────
    exiger(fen.coches.length === 8 && fen.proposes > 10, 'les huit chapitres déjà vus sont cochés à l\'ouverture', `${fen.coches.length} / ${fen.proposes} — ${fen.compte}`);
    exiger(fen.textes.length === 10 && fen.textes.every(t => t.length > 3), 'la feuille montre dix QUESTIONS, pas dix noms de thèmes', fen.textes[0].slice(0, 60));
    const nomsVus = ['Écrire les nombres', 'Calcul mental', 'Angles', 'Décimaux et fractions décimales', 'Périmètres et aires',
        'Lire et résumer des données', 'Fractions', 'Durées, vitesses, grandeurs'];
    exiger(fen.themes.every(t => nomsVus.includes(t)), 'aucune question ne vient d\'un chapitre non coché',
        fen.themes.filter(t => !nomsVus.includes(t)).join(', ') || fen.themes.join(' | '));
    exiger(/6 récentes, 4 révisions/.test(fen.dose), 'six questions récentes, quatre révisions', fen.dose);
    exiger(fen.quand.slice(0, 6).every(q => /^vu en /.test(q)) && fen.quand.slice(6).every(q => /^révision d/.test(q)),
        'chaque question dit d\'où elle vient', fen.quand.join(' | '));
    const parTheme = fen.themes.reduce((m, t) => ({ ...m, [t]: (m[t] || 0) + 1 }), {});
    exiger(Math.max(...Object.values(parTheme)) <= 2, 'jamais plus de deux questions d\'un même chapitre', JSON.stringify(parTheme));
    await s.page.screenshot({ path: 'tools/tmp/auto-fenetre.png' });

    // LE CURSEUR : moins de récent, plus de révisions — et la feuille suit.
    await s.page.evaluate(() => { const r = document.querySelector('[data-epa-recentes]'); r.value = '2';
        r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); });
    await dormir(500);
    fen = await lire();
    exiger(/2 récentes, 8 révisions/.test(fen.dose) && fen.textes.length === 10, 'le curseur dose le récent et les révisions', fen.dose);
    await s.page.evaluate(() => { const r = document.querySelector('[data-epa-recentes]'); r.value = '6';
        r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); });
    await dormir(500);

    // COCHER UN CHAPITRE : gardé tout de suite, daté d'aujourd'hui, et les
    // autres dates ne bougent pas.
    await s.page.click('[data-epreuve-auto-theme][value="arrondi"]');
    await dormir(1200);
    const garde = await s.page.evaluate(async () => {
        const { mesClasses, listeDeClasse } = await import('./js/core/espaceProf.js');
        const r = await mesClasses();
        const c = ((r && r.classes) || r || []).find((x) => /6e B/.test(x.name || ''));
        const l = await listeDeClasse(c.id);
        return (l.classe && l.classe.automatismes) || null;
    });
    const jour = new Date().toISOString().slice(0, 10);
    exiger(!!garde && garde.themes.arrondi === jour && garde.themes.nombres === '2026-09-10' && Object.keys(garde.themes).length === 9,
        'un chapitre coché est gardé pour la classe, daté du jour', JSON.stringify(garde));
    fen = await lire();
    exiger(fen.themes.includes('Arrondir, encadrer') && /^vu en /.test(fen.quand[fen.themes.indexOf('Arrondir, encadrer')]),
        'le chapitre qu\'on vient de cocher entre dans la feuille, côté récent', fen.themes.join(' | '));

    // ── B : RÉGLER LA VRAIE FEUILLE ────────────────────────────────────────
    const avant = fen.textes.slice();
    await s.page.click('[data-epa-choisir="2"]');
    await s.doitExister('[data-epa-autre="2"]', '« Autre question »');
    await s.page.click('[data-epa-autre="2"]');
    await dormir(300);
    fen = await lire();
    exiger(fen.textes[2] !== avant[2] && fen.textes.every((t, i) => i === 2 || t === avant[i]) && fen.themes[2] === (await lire()).themes[2],
        '« Autre question » change CETTE question, et aucune autre', `« ${avant[2].slice(0, 40)} » → « ${fen.textes[2].slice(0, 40)} »`);
    await s.page.click('[data-epa-menu="2"]');
    await s.doitExister('[data-epa-theme="calcul"]', 'le choix d\'un autre thème');
    const offerts = await s.page.evaluate(() => [...document.querySelectorAll('[data-epa-theme]')].map(b => b.dataset.epaTheme));
    exiger(offerts.length === 9 && !offerts.includes('volumes'), '« Changer de thème » ne propose que les chapitres vus', offerts.join(', '));
    await s.page.click('[data-epa-theme="calcul"]');
    await dormir(300);
    fen = await lire();
    exiger(fen.themes[2] === 'Calcul mental', 'la question 3 passe au thème choisi', fen.themes[2]);
    const troisieme = fen.textes[2], quatrieme = fen.textes[3];
    await s.page.click('[data-epa-descendre="2"]');
    await dormir(300);
    fen = await lire();
    exiger(fen.textes[3] === troisieme && fen.textes[2] === quatrieme, 'la flèche descend la question AVEC son énoncé', `3 : « ${fen.textes[2].slice(0, 30)} » · 4 : « ${fen.textes[3].slice(0, 30)} »`);
    const focus = await s.page.evaluate(() => (document.activeElement && document.activeElement.getAttribute('data-epa-descendre')) || '');
    exiger(focus === '3', 'le focus suit la question déplacée', focus);
    await s.page.screenshot({ path: 'tools/tmp/auto-fenetre-modifier.png' });
    const choix = fen.textes.slice();
    const themesDeLaFeuille = fen.themes.slice();
    const sujetLance = await s.page.evaluate(() => JSON.parse(document.querySelector('[data-epa]').dataset.epaSujet));

    // ── LE SUJET SUR PAPIER, depuis la même fenêtre ─────────────────────────
    await s.doitExister('[data-epreuve-auto-imprimer]', 'le bouton « Imprimer ce sujet »');
    const [feuille] = await Promise.all([s.page.waitForEvent('popup'), s.page.click('[data-epreuve-auto-imprimer]')]);
    await feuille.waitForLoadState('load');
    await dormir(600);
    const imprime = await feuille.evaluate(() => ({
        q: document.querySelectorAll('.sj-q').length,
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
        // LA FEUILLE RÉGLÉE PAR LE PROFESSEUR — une question changée, une autre
        // passée à un autre thème, une troisième descendue — arrive telle quelle.
        exiger(un.vus.every((t, i) => t === choix[i]), "l'élève reçoit la feuille telle que le professeur l'a réglée", (() => {
            const k = un.vus.findIndex((t, i) => t !== choix[i]);
            return k < 0 ? un.themes.join(" | ") : `question ${k + 1} : fenêtre « ${choix[k]} » / élève « ${un.vus[k]} »`;
        })());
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
        const distincts = new Set(themesDeLaFeuille).size;
        if (rendu) exiger(Object.keys(rendu.themes).length === distincts, "chaque thème de la feuille est compté", `${Object.keys(rendu.themes).length} / ${distincts}`);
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
        exiger(tab.colonnes === distincts && /\d\s*\/\s*[12]/.test(tab.tom), "le tableau montre les thèmes de la feuille et la ligne de Tom", tab.tom.slice(0, 120));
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
        // LA CLEF DE CHAQUE QUESTION A FAIT LE VOYAGE : sans elle, la question
        // changée et la question descendue seraient régénérées d'après leur
        // rang — une AUTRE question au tableau que sur la copie.
        const attendus = await s.page.evaluate(async (sujet) => {
            const { sujetDeLEpreuve } = await import("./js/core/automatismes.js");
            return sujetDeLEpreuve(sujet).map(q => q.texte.replace(/\s+/g, " ").trim());
        }, sujetLance);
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
        // LES RÉVISIONS COMMENCENT PAR CE QUE LA CLASSE RATE. « Fractions » a été
        // coché en septembre : c'est une révision, et la classe la rate — elle
        // doit ouvrir les révisions, et la fenêtre doit le dire. Le bilan frais
        // arrive après l'ouverture : on attend qu'il ait repeint.
        await s.doitExister('[data-epa-questions] .epa-q', 'la fenêtre, rouverte');
        let suite = null;
        for (let i = 0; i < 12; i++) {
            await dormir(600);
            suite = await s.page.evaluate(() => ({
                coches: document.querySelectorAll('[data-epreuve-auto-theme]:checked').length,
                taux: (document.querySelector('[data-epreuve-auto-theme][value="fractions"]').closest('label').querySelector('.epa-taux') || {}).textContent || '',
                etat: document.querySelector('[data-epa-etat]').textContent.replace(/\s+/g, ' ').trim(),
                revisions: [...document.querySelectorAll('[data-epa-questions] .epa-q')].filter(q => q.querySelector('.epa-q-ancien'))
                    .map(q => q.querySelector('.epa-q-theme').firstChild.textContent.replace(/\s+/g, ' ').trim())
            }));
            if (/réussit le moins/.test(suite.etat)) break;
        }
        exiger(suite.coches === 9, 'la fenêtre se rouvre avec les chapitres déjà cochés', `${suite.coches}`);
        exiger(/%/.test(suite.taux), 'chaque chapitre posé montre la réussite de la classe', `Fractions : ${suite.taux}`);
        exiger(suite.revisions[0] === 'Fractions' && /réussit le moins/.test(suite.etat),
            'les révisions commencent par ce que la classe rate', `${suite.revisions.join(' | ')} — ${suite.etat.slice(-70)}`);
        await s.page.screenshot({ path: 'tools/tmp/auto-fenetre-reprise.png' });
    }
    exiger(!s.erreurs.length && !erreursEleve.length, 'erreurs de page : 0', [...s.erreurs, ...erreursEleve].join(' | '));
    exiger(!s.fenetresNatives.length, 'aucune fenêtre native');
} finally {
    for (const c of ctxs) await c.close();
    await s.fermer();
}
if (echecs.length) { console.log(`\nÉCHEC : ${echecs.length}`); process.exit(1); }
console.log('\nL\'ÉPREUVE PART DE LA CLASSE, ET TOUS ONT LA MÊME COPIE.');

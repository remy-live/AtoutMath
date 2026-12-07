// SONDE — PRISMA 6ÈME, JOUÉ POUR DE VRAI.
//
// On ouvre l'exercice du catalogue comme un élève, on clique « Campagne »,
// le premier sanctuaire, et l'on joue : chaque pas se fait en CLIQUANT LA
// DALLE à l'écran (sa position est projetée depuis la scène 3D), chaque calcul
// en cliquant une proposition — une fausse d'abord, pour voir l'erreur partir
// au carnet, puis la bonne. Deux portails, puisque l'étape en demande deux —
// et, entre les deux, « Rejouer » sur le premier : un niveau rejoué est un
// second essai de la même question, pas un portail de plus. Sans quoi trois
// « Rejouer » du niveau 1 finissaient une étape de trois portails.
//
// Ce qu'elle mesure : que le jeu s'ouvre (three.js chargé, WebGL), que les
// calculs arrivent au carnet en MORCEAUX (partiel) et les portails en
// QUESTIONS, que l'étape se ferme sur le bon compte, et qu'aucune erreur de
// page ni fenêtre native n'apparaît.
//
//   node tools/sondePrisma.mjs [largeur] [hauteur]      → tools/tmp/prisma-*.png
//
// La dalle à viser est donnée par le bouton « Indice » du jeu (deux appuis :
// le conseil, puis la case optimale éclairée). C'est le seul raccourci : il
// choisit OÙ aller, le clic, lui, emprunte le chemin de l'élève.

import { ouvrirSonde } from './sonde.mjs';

const largeur = Number(process.argv[2]) || 1280;
const hauteur = Number(process.argv[3]) || 820;
const suffixe = largeur < 768 ? '-tel' : '';
const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms));

const s = await ouvrirSonde({ largeur, hauteur });
const page = s.page;

// PAS « s.photo » ICI. Sur cette page, le rendu 3D se fait au processeur
// (5 images par seconde sur le serveur d'essai, sans carte graphique), et
// la sonde restait trente secondes sur « waiting for locator » devant un
// élément qui existait — MESURÉ, trois fois de suite, alors que le même
// rectangle demandé seul répondait en une seconde. Le défilement qui précède
// dans « s.photo » est le suspect (voir docs/frictions.md). On lit le
// rectangle dans la page et l'on découpe.
const photo = async (selecteur, chemin) => {
    const r = await page.evaluate((sel) => {
        const el = document.querySelector(sel);
        if (!el) return null;
        const b = el.getBoundingClientRect();
        return { x: Math.max(0, b.x), y: Math.max(0, b.y), width: b.width, height: b.height };
    }, selecteur);
    if (!r || r.width < 2 || r.height < 2) return null;
    const t = page.viewportSize();
    await page.screenshot({ path: chemin, clip: {
        x: r.x, y: r.y, width: Math.min(r.width, t.width - r.x), height: Math.min(r.height, t.height - r.y) } });
    return chemin;
};
const verdicts = [];
const dire = (ok, phrase) => { verdicts.push(ok); console.log(`${ok ? '✔' : '✘'} ${phrase}`); };

try {
    await s.identifier();
    // LES TENTATIVES, TELLES QUE LE LOGICIEL LES ÉCRIT.
    await page.evaluate(async () => {
        const { state } = await import('/js/core/state.js');
        window.__tentatives = [];
        const avant = state.recordAttempt.bind(state);
        state.recordAttempt = (a) => { const p = avant(a); window.__tentatives.push(JSON.parse(JSON.stringify(p))); return p; };
    });
    const rate = await s.ouvrirExercice('calc-prisma', {}, { questions: 2 });
    if (rate) throw new Error(`ouverture : ${rate}`);

    const pret = await page.waitForFunction(() => {
        const h = document.querySelector('.pr-hote');
        return !!(h && h.jeuPrisma && h.jeuPrisma.app);
    }, null, { timeout: 30000 }).then(() => true).catch(() => false);
    dire(pret, 'le jeu s\'ouvre : three.js chargé, scène construite');
    if (!pret) throw new Error('jeu absent');
    await dormir(900);
    await s.doitExister('.pr-hote', 'la boîte du jeu');
    await photo('.pr-hote', `tools/tmp/prisma-menu${suffixe}.png`);

    const libreCache = await page.evaluate(() => {
        const r = document.querySelector('.pr-hote').shadowRoot;
        const b = r.getElementById('btn-mode-free');
        return !b || b.getBoundingClientRect().width === 0;
    });
    dire(libreCache, 'le « Mode Libre » n\'est pas proposé');

    await page.locator('#btn-open-campaign').click();
    await dormir(500);
    await photo('.pr-hote', `tools/tmp/prisma-niveaux${suffixe}.png`);
    await page.locator('#levels-grid button').first().click();
    await dormir(2200);

    const etat = () => page.evaluate(() => {
        const a = document.querySelector('.pr-hote').jeuPrisma.app;
        return {
            victoire: !!a.isVictory, calc: !!a.pendingAstralMove, virgule: !!a.pendingCommaMove,
            pont: !!a.pendingBridgeMove,
            attendu: a.pendingAstralMove ? a.pendingAstralMove.simResult.newValue
                : (a.pendingCommaMove ? a.pendingCommaMove.simResult.newValue : null),
            choix: a.astralChoices ? [...a.astralChoices] : [],
            elimines: [...(a.eliminatedChoices || [])],
            virguleVaut: a.commaState ? a.evaluateCommaModel(a.commaState).fixedVal : null,
            bonPont: (a.bridgeOptions || []).findIndex((o) => o.correct),
            niveau: a.levelData ? a.levelData.id : null
        };
    });

    /** Un clic de l'élève ; si l'élément bouge sans cesse (les gemmes tournent), un clic direct. */
    // UN GESTE D'ÉLÈVE : le doigt au téléphone, la souris ailleurs — au CENTRE
    // de ce qu'on vise, là où il est à cet instant. La première version
    // cliquait à la souris partout, et un clic s'est perdu sur l'Astrolabe
    // sans qu'on sache si un doigt s'y perdrait aussi (il ne s'y perd pas :
    // tools/tmp/prisma/toucherPetale.mjs). On COMPTE donc les gestes qui ne
    // produisent aucune réponse : c'est ce qu'un élève vivrait comme « ça ne
    // marche pas ».
    let gestesPerdus = 0;
    const fantomes = [];
    const nbTentatives = () => page.evaluate(() => (window.__tentatives || []).length);
    const appuyer = async (selecteur, n) => {
        const avant = await nbTentatives();
        for (let essai = 0; essai < 2; essai++) {
            const pt = await page.evaluate(([sel, i]) => {
                const R = document.querySelector('.pr-hote').shadowRoot;
                const el = R.querySelectorAll(sel)[i];
                if (!el) return null;
                const r = el.getBoundingClientRect();
                const x = r.left + r.width / 2, y = r.top + r.height / 2;
                const dessous = R.elementFromPoint(x, y);
                return { x, y, vise: el.textContent.trim(), dessous: dessous ? dessous.textContent.trim().slice(0, 30) : null };
            }, [selecteur, n]);
            if (!pt) return;
            if (largeur < 768) await page.touchscreen.tap(pt.x, pt.y); else await page.mouse.click(pt.x, pt.y);
            await dormir(450);
            if (process.env.SONDE_BAVARDE) {
                const der = await page.evaluate(() => (window.__tentatives || []).slice(-1)[0]);
                console.log(`  geste : vise « ${pt.vise} », sous le doigt « ${pt.dessous} » → ${der ? `${der.correct ? 'juste' : 'faux'} ${der.given}` : 'rien'}`);
            }
            if (await nbTentatives() > avant) return;
            gestesPerdus++;
        }
    };

    const pas = { dalle: 0, croix: 0 };
    // L'ÉCRAN AU PREMIER CALCUL (remarque 94, « Oui carrément ») : la part du
    // bandeau permanent, la présentation des propositions, l'angle et le recul
    // de la caméra, et les propositions qui sortent du cadre.
    let ecran = null;
    const mesurerLEcran = () => page.evaluate(() => {
        const h = document.querySelector('.pr-hote');
        const a = h.jeuPrisma.app;
        const b = h.getBoundingClientRect();
        const sous = h.shadowRoot.querySelector('.pr-sous');
        const dehors = [...h.shadowRoot.querySelectorAll('#astral-orbs-container .astral-choice-btn')]
            .filter((o) => o.offsetWidth > 0).filter((o) => {
                const r = o.getBoundingClientRect();
                return r.left < b.left || r.right > b.right || r.top < b.top || r.bottom > b.bottom;
            }).length;
        return { bandeau: sous ? Math.round((100 * (sous.getBoundingClientRect().bottom - b.top)) / b.height) : -1,
            style: a.answerDisplayStyle, fov: a.camera.fov, recul: a.recul || 1, dehors };
    });
    let fautePosee = false;
    let photoCalcul = false;
    let portails = 0;
    let victoires = 0;
    let resolusApresRejeu = -1;
    for (let tour = 0; tour < 120 && victoires < 3; tour++) {
        const e = await etat();
        if (e.victoire) {
            victoires++;
            await dormir(700);
            if (victoires === 1) {
                portails++;
                await photo('.pr-hote', `tools/tmp/prisma-portail1${suffixe}.png`);
                await page.locator('#btn-victory-replay').click();   // le même niveau
                await dormir(2200);
            } else if (victoires === 2) {
                resolusApresRejeu = await page.evaluate(() => window.__sondeRunner.itemsResolved.size);
                await page.locator('#btn-victory-next').click();
                await dormir(2200);
            } else {
                portails++;
                await photo('.pr-hote', `tools/tmp/prisma-portail2${suffixe}.png`);
            }
            continue;
        }
        if (e.calc) {
            if (!photoCalcul) {
                photoCalcul = true;
                await dormir(600);
                ecran = await mesurerLEcran();
                await photo('.pr-hote', `tools/tmp/prisma-calcul${suffixe}.png`);
            }
            const bon = e.choix.indexOf(e.attendu);
            let cible = bon;
            if (!fautePosee) {
                const faux = e.choix.findIndex((v, i) => i !== bon && !e.elimines.includes(i));
                if (faux >= 0) { cible = faux; fautePosee = true; }
            }
            await appuyer('#astral-orbs-container .astral-choice-btn', cible);
            await dormir(cible === bon ? 900 : 500);
            continue;
        }
        if (e.virgule) {
            if (e.virguleVaut === e.attendu) { await page.locator('#btn-comma-validate').click(); await dormir(900); continue; }
            // On cherche le bon cran avec les boutons du jeu : à droite d'abord.
            let trouve = false;
            for (const sens of ['#btn-comma-right', '#btn-comma-left', '#btn-comma-left']) {
                for (let k = 0; k < 6 && !trouve; k++) {
                    await page.locator(sens).click();
                    await dormir(120);
                    const v = await etat();
                    if (v.virguleVaut === v.attendu) trouve = true;
                }
                if (trouve) break;
            }
            await page.locator('#btn-comma-validate').click();
            await dormir(900);
            continue;
        }
        if (e.pont) {
            await appuyer('#bridge-choices-list button', Math.max(0, e.bonPont));
            await dormir(900);
            continue;
        }
        // UN PAS : l'indice éclaire la dalle, on clique la dalle.
        await page.locator('#btn-hint').click();
        await dormir(150);
        let ou = await page.evaluate(() => document.querySelector('.pr-hote').jeuPrisma.app.hintHighlightKey || null);
        if (!ou) {
            await page.locator('#btn-hint').click();
            await dormir(150);
            ou = await page.evaluate(() => document.querySelector('.pr-hote').jeuPrisma.app.hintHighlightKey || null);
        }
        if (!ou) { console.log('  (aucune case éclairée)'); break; }
        // LA DALLE SE TOUCHE SI ON LA VOIT ; SINON, LA CROIX. Au téléphone,
        // le bandeau du haut et l'indice couvrent la moitié du plateau : la
        // case éclairée tombe souvent dessous, et le doigt toucherait le
        // bandeau. MESURÉ à 390 px : zéro pas en quatre-vingts essais. Le jeu
        // de Rémy a une croix pour le doigt (sous 640 px) ; c'est elle que
        // prend l'élève, et c'est elle que prend la sonde.
        const pt = await page.evaluate((cle) => {
            const h = document.querySelector('.pr-hote');
            const a = h.jeuPrisma.app;
            const t = a.tileMeshes.get(cle);
            const sc = a.projectWorldToScreen(t.group.position);
            const moi = a.projectWorldToScreen(a.guardianGroup.position);
            const b = h.getBoundingClientRect();
            const x = b.left + sc.x, y = b.top + sc.y;
            const dessus = h.shadowRoot.elementFromPoint(x, y);
            const vx = sc.x - moi.x, vy = sc.y - moi.y;
            const sens = Math.abs(vx) > Math.abs(vy) ? (vx > 0 ? 'right' : 'left') : (vy > 0 ? 'down' : 'up');
            const croix = h.shadowRoot.querySelector(`.dpad-btn[data-dir="${sens}"]`);
            return { x, y, visible: !!dessus && dessus.tagName === 'CANVAS',
                sens, croix: !!croix && croix.getBoundingClientRect().width > 0 };
        }, ou);
        if (pt.visible) {
            const avantLePas = await page.evaluate(() => (window.__tentatives || []).length);
            if (largeur < 768) await page.touchscreen.tap(pt.x, pt.y); else await page.mouse.click(pt.x, pt.y);
            pas.dalle++;
            // LE TOUCHER D'UNE DALLE NE RÉPOND À RIEN. Il ouvre un calcul ; si
            // une réponse part dans la foulée, c'est le clic fantôme du
            // toucher, tombé sur la proposition apparue sous le doigt.
            await dormir(700);
            const parties = await page.evaluate((n) => (window.__tentatives || []).slice(n)
                .filter((x) => x.partiel).map((x) => `${x.questionText} → ${x.given}`), avantLePas);
            if (parties.length) { fantomes.push(...parties); }
        } else if (pt.croix) {
            await page.locator(`.dpad-btn[data-dir="${pt.sens}"]`).click();
            pas.croix++;
        } else {
            console.log(`  (dalle ${ou} cachée, et pas de croix)`);
            break;
        }
        await dormir(800);
        const apres = await etat();
        if (!apres.calc && !apres.virgule && !apres.pont && !apres.victoire) {
            // La dalle vient peut-être d'être franchie sans calcul (dalle neutre).
            await dormir(300);
        }
    }
    dire(portails === 2, `deux portails franchis en jouant (${portails}), plus un rejeu — ${pas.dalle} pas en touchant la dalle, ${pas.croix} par la croix`);
    console.log(`  écran au premier calcul : ${JSON.stringify(ecran)}`);
    if (largeur < 640) {
        dire(!!ecran && ecran.bandeau <= 25, `au téléphone, le bandeau tient dans le quart du haut (${ecran && ecran.bandeau} %, 38 % avant)`);
        dire(!!ecran && ecran.style === 'astrolabe', `au téléphone, les propositions viennent en Astrolabe (${ecran && ecran.style})`);
        dire(!!ecran && ecran.recul > 1 && ecran.fov > 44, `au téléphone, la caméra s'ouvre et recule (${ecran && ecran.fov}°, ×${ecran && ecran.recul})`);
    } else {
        dire(!!ecran && ecran.style === 'linked3d' && ecran.fov === 44 && ecran.recul === 1,
            `en paysage, le jeu de Rémy est inchangé : Rayons 3D, 44°, sans recul (${JSON.stringify(ecran)})`);
    }
    dire(!!ecran && ecran.dehors === 0, `aucune proposition ne sort du cadre (${ecran && ecran.dehors})`);
    dire(fantomes.length === 0, `aucune réponse ne part au simple ${largeur < 768 ? 'toucher' : 'clic'} d'une dalle (${fantomes.length}${fantomes.length ? ` : ${fantomes.join(' | ')}` : ''})`);
    dire(gestesPerdus === 0, `aucun ${largeur < 768 ? 'toucher' : 'clic'} sur une proposition ne se perd (${gestesPerdus})`);
    dire(resolusApresRejeu === 1, `le niveau 1 rejoué ne compte pas un portail de plus (résolus après le rejeu : ${resolusApresRejeu})`);

    await dormir(2200);
    const bilan = await page.evaluate(() => {
        const r = window.__sondeRunner;
        const t = window.__tentatives || [];
        return {
            resolus: r ? r.itemsResolved.size : -1,
            premierCoup: r ? r.itemsPremierCoup.size : -1,
            close: r ? !!r.etapeClose : false,
            calculs: t.filter((x) => x.partiel).length,
            calculsFaux: t.filter((x) => x.partiel && !x.correct).map((x) => `${x.questionText} → ${x.given} (attendu ${x.expected}) [${x.skillId}]`),
            portails: t.filter((x) => !x.partiel).map((x) => `${x.questionText} — ${x.given} (essai ${x.attemptIndex}) [${x.skillId}]`),
            sansCompetence: t.filter((x) => !x.skillId).length,
            // LA REPRISE D'UN CALCUL RATÉ, numérotée par l'entonnoir (core/state.js) :
            // même énoncé, même graine, second essai.
            reprise: (() => {
                // LA BONNE RÉPONSE QUI SUIT LA FAUTE, et non la première de la
                // partie qui porte le même énoncé : « 2 + 2 » revient au rejeu.
                const i = t.findIndex((x) => x.partiel && !x.correct);
                const f = t[i];
                const j = f && t.slice(i + 1).find((x) => x.partiel && x.correct && x.questionText === f.questionText);
                return f && j ? { faux: f.attemptIndex, juste: j.attemptIndex, memeGraine: f.itemSeed === j.itemSeed } : null;
            })(),
            exercice: [...new Set(t.map((x) => x.exerciseId))],
            suite: t.map((x) => `${x.partiel ? '·' : 'P'} ${x.correct ? 'juste' : 'faux '} #${x.attemptIndex} ${x.questionText} → ${x.given} [${String(x.itemSeed).slice(0, 14)}]`)
        };
    });
    console.log(JSON.stringify(bilan, null, 2));
    dire(bilan.calculs >= 3, `les calculs vont au carnet, en morceaux (${bilan.calculs})`);
    dire(bilan.calculsFaux.length >= 1, 'la fausse proposition y est, avec la réponse donnée et l\'attendue');
    dire(!!bilan.reprise && bilan.reprise.faux === 0 && bilan.reprise.juste === 1 && bilan.reprise.memeGraine,
        `la bonne réponse qui suit est le second essai de la même question (${JSON.stringify(bilan.reprise)})`);
    dire(bilan.portails.length === 3, `trois traversées au carnet, dont un rejeu (${bilan.portails.length})`);
    dire(bilan.resolus === 2 && bilan.close, `l'étape se ferme sur deux portails (résolus ${bilan.resolus})`);
    dire(bilan.premierCoup === 1, `ni le portail franchi après une faute, ni son rejeu sans faute, ne comptent « du premier coup » (${bilan.premierCoup} sur 2)`);
    dire(bilan.exercice.length === 1 && bilan.exercice[0] === 'calc-prisma', 'les tentatives portent l\'exercice calc-prisma');
    await photo('#game-layer', `tools/tmp/prisma-fin${suffixe}.png`).catch(() => null);

    // EN QUITTANT, LA BOUCLE S'ARRÊTE : plus une image dessinée.
    const arret = await page.evaluate(async () => {
        const h = document.querySelector('.pr-hote');
        const jeu = h && h.jeuPrisma;
        if (window.__sondeRunner) window.__sondeRunner.exit();
        await new Promise((ok) => setTimeout(ok, 400));
        return !jeu || !jeu.app || jeu.app.arrete;
    });
    dire(arret, 'en quittant, la boucle 3D et les écouteurs s\'arrêtent');
} catch (e) {
    dire(false, `la sonde a buté : ${e.message}`);
} finally {
    dire(s.erreurs.length === 0, `erreurs de page : ${s.erreurs.length}${s.erreurs.length ? ` — ${s.erreurs.slice(0, 3).join(' | ')}` : ''}`);
    dire(s.fenetresNatives.length === 0, `fenêtres natives : ${s.fenetresNatives.length}`);
    await s.fermer();
    const bons = verdicts.filter(Boolean).length;
    console.log(`\n${bons} / ${verdicts.length} ${bons === verdicts.length ? '— TOUT TIENT' : '— À REPRENDRE'}`);
    process.exit(bons === verdicts.length ? 0 : 1);
}

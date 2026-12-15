// LA LIGUE DE LA CLASSE, DE BOUT EN BOUT — le professeur l'ouvre, deux élèves
// s'affrontent, le perdant mérite sa revanche, le mur le dit.
//
//   node tools/ligueEnClasse.mjs
//
// Rémy : « je sens que les élèves adorent s'affronter », « Si un élève se
// plante, on lui explique comment se corriger ».
//
// TROIS NAVIGATEURS, le chemin de chacun :
//   · le PROFESSEUR ouvre « Le direct », l'onglet « La Ligue », coche deux
//     notions (une de tables, une de relatifs) et ouvre la ligue ;
//   · TOM (poste, 1366 × 768) entre par sa porte, trouve l'onglet « ⚔ La
//     Ligue » de son profil, défie son premier adversaire et se trompe UNE fois ;
//   · CET ADVERSAIRE (téléphone, 390 × 844, au doigt) joue le même duel et se
//     trompe DEUX fois : il perd, lit l'explication, voit la revanche
//     verrouillée, s'entraîne (une erreur, puis trois de suite), et joue sa
//     revanche.
// Puis le professeur projette le mur.
//
// CE QU'ON EXIGE : les deux voient la même série ; le duel tient à 390 × 844
// sans défiler ; l'explication est à l'écran ; la revanche est verrouillée puis
// ouverte ; les cotes ont bougé ; le mur montre le duel du jour ; aucune
// fenêtre native, aucune erreur de page. Photos dans tools/tmp/ligue/.

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';
import { mkdirSync } from 'node:fs';

mkdirSync('tools/tmp/ligue', { recursive: true });
const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};
const photo = (s, sel, nom) => s.photo(sel, `tools/tmp/ligue/${nom}.png`).catch((e) => console.log('   (photo ratée)', nom, e.message));

const s = await ouvrirSonde({ largeur: 1366, hauteur: 900 });
const eleves = [];
try {
    await s.identifier();
    await dormir(800);

    // ── LE PROFESSEUR OUVRE LA LIGUE ─────────────────────────────────────────
    await s.cliquer('#top-btn-classe', 'la porte « Mes classes »');
    await dormir(2200);
    await s.page.evaluate(() => {
        const nom = [...document.querySelectorAll('#ec-racine [data-ouvrir] .ec-carte-nom')]
            .find((x) => /6e B/.test(x.textContent || ''));
        if (nom) nom.click();
    });
    await dormir(1600);
    await s.cliquer('#ec-racine [data-onglet="direct"]', 'l\'onglet « Le direct »');
    await dormir(1600);
    await s.cliquer('[data-outil="ligue"]', 'l\'onglet « La Ligue »');
    await s.page.waitForSelector('[data-ligue-cherche]', { timeout: 8000 });
    for (const [mot, id] of [['flash mult', 'calc-mult-flash'], ['calcul express relatifs', 'num-relatifs-melange-calcul']]) {
        await s.page.fill('[data-ligue-cherche]', mot);
        await dormir(300);
        await s.doitExister(`[data-ligue-notion][value="${id}"]`, `la case de ${id}`);
        await s.page.check(`[data-ligue-notion][value="${id}"]`);
        await dormir(700);
    }
    await s.page.fill('[data-ligue-cherche]', '');
    await dormir(300);
    await s.page.check('[data-ligue-active]');
    await dormir(1200);
    const onglet = await s.page.evaluate(() => (document.querySelector('.ec-pilote-onglet[data-outil="ligue"]') || {}).textContent || '');
    exiger(/ouverte/.test(onglet), 'l\'onglet du professeur dit « La Ligue · ouverte »', onglet.trim());
    const puces = await s.page.evaluate(() => [...document.querySelectorAll('.ligue-puce')].map((b) => b.textContent.trim()));
    exiger(puces.length === 2, 'deux notions choisies, nommées par leur titre', puces.join(' | '));
    await photo(s, '.ec-pilote', 'prof-onglet-1366');

    // ── TOM ENTRE, ET TROUVE L'ONGLET ────────────────────────────────────────
    const tom = await s.entrerCommeEleve({ login: 'tom.b', largeur: 1366, hauteur: 768 });
    eleves.push(tom);
    const versLaLigue = async (e) => {
        const bouton = (await e.seVoit('#top-btn-profile')) ? '#top-btn-profile' : '#mob-btn-profile';
        await e.cliquer(bouton, 'le profil');
        let vu = false;
        for (let i = 0; i < 30 && !vu; i++) {
            vu = await e.seVoit('[data-onglet="ligue"]');
            if (!vu) {
                await e.page.evaluate(async () => { const m = await import('./js/core/sync.js'); await m.rafraichirSeance(); }).catch(() => {});
                await dormir(800);
            }
        }
        exiger(vu, `l'onglet « ⚔ La Ligue » paraît chez ${e.eleve || 'l\'élève'}`);
        await e.cliquer('[data-onglet="ligue"]', 'l\'onglet « ⚔ La Ligue »');
        await e.page.waitForSelector('.ligue-ma', { timeout: 10000 });
        await dormir(400);
    };
    await versLaLigue(tom);
    const advTom = await tom.page.evaluate(() => [...document.querySelectorAll('.ligue-adv')].map((a) => ({
        prenom: (a.querySelector('.ligue-adv-qui b') || {}).textContent, id: (a.querySelector('[data-ligue-defier]') || { dataset: {} }).dataset.ligueDefier })));
    exiger(advTom.length === 3 && advTom.every((a) => a.id), 'trois adversaires à sa mesure, chacun avec « Défier »', advTom.map((a) => a.prenom).join(', '));
    await tom.page.evaluate(() => document.querySelector('#ligue-panneau').scrollIntoView({ block: 'start' }));
    await photo(tom, '#ligue-panneau', 'ma-ligue-1366');

    // ── LE DUEL DE TOM : UNE ERREUR, EXPRÈS ──────────────────────────────────
    const enonces = { tom: [], adv: [] };
    const jouer = async (e, fautes, photoQ = null, cle = null) => {
        const reponses = [];
        for (let q = 0; q < 5; q++) {
            let m = null;
            for (let i = 0; i < 60; i++) {
                m = await e.page.evaluate(() => { const v = document.querySelector('.ligue-voile--duel'); return v && v.mesure ? v.mesure() : null; });
                if (m && m.phase === 'question' && m.rang === q) break;
                await dormir(150);
            }
            if (!m || m.phase !== 'question') { reponses.push('?'); continue; }
            // L'ÉNONCÉ, LU AVANT DE RÉPONDRE : c'est lui qu'on compare d'une
            // tablette à l'autre.
            if (cle) enonces[cle][q] = await e.page.evaluate(() => (document.querySelector('.ligue-voile--duel .ligue-question') || {}).textContent.trim());
            if (photoQ && q === photoQ.rang) {
                await photo(e, '.ligue-ecran', photoQ.nom);
                photoQ.mesure = await e.page.evaluate(() => {
                    const ecran = document.querySelector('.ligue-ecran');
                    const r = ecran.getBoundingClientRect();
                    return { defile: ecran.scrollHeight > ecran.clientHeight + 1,
                        page: document.documentElement.scrollHeight > innerHeight + 1,
                        bas: Math.round(r.bottom), haut: innerHeight,
                        choix: [...document.querySelectorAll('.ligue-choix-btn')].map((b) => Math.round(b.getBoundingClientRect().bottom)) };
                });
            }
            const faux = fautes.includes(q);
            const k = faux ? (m.bonne + 1) % 4 : m.bonne;
            // UNE ERREUR LENTE, pour ne pas déclencher la pause de lecture (on
            // la mesure à part) : 1,4 s de « réflexion ».
            if (faux) await dormir(1400);
            await e.page.click(`.ligue-voile--duel [data-k="${k}"]`);
            reponses.push(faux ? '✗' : '✓');
        }
        await e.page.waitForSelector('.ligue-voile--resultat', { timeout: 15000 });
        await dormir(400);
        return reponses.join('');
    };
    await tom.cliquer('[data-ligue-defier]', '« Défier » le premier adversaire');
    await tom.page.waitForSelector('.ligue-voile--duel', { timeout: 10000 });
    const adversaire = advTom[0].prenom;
    const jouerEnRelevant = (e, cle, fautes, photoQ) => jouer(e, fautes, photoQ, cle);
    const photoTom = { rang: 1, nom: 'duel-1366' };
    const rTom = await jouerEnRelevant(tom, 'tom', [2], photoTom);
    const mt = photoTom.mesure || {};
    exiger(mt.defile === false && mt.page === false && mt.choix && mt.choix.every((y) => y <= 768),
        'le duel tient au poste 1366 × 768 sans défiler', JSON.stringify(mt));
    exiger(rTom === '✓✓✗✓✓', 'Tom joue son duel, une erreur à la 3ᵉ', rTom);
    const resTom = await tom.page.evaluate(() => ({
        titre: (document.querySelector('[data-ligue-titre]') || {}).textContent,
        erreurs: [...document.querySelectorAll('.ligue-voile--resultat .ligue-erreur')].map((c) => c.textContent.replace(/\s+/g, ' ').trim())
    }));
    exiger(/4 sur 5/.test(resTom.titre || '') , 'son résultat dit « 4 sur 5 », en attente de l\'adversaire', resTom.titre);
    exiger(resTom.erreurs.length === 1 && /Tu as répondu .+ la réponse est/.test(resTom.erreurs[0]),
        'la question ratée est montrée : ce qu\'il a répondu, la bonne réponse', resTom.erreurs[0]);
    await photo(tom, '.ligue-ecran', 'resultat-tom-1366');
    await tom.cliquer('[data-ligue-fermer]', '« Retour à ma ligue »');

    // ── L'ADVERSAIRE, AU TÉLÉPHONE ───────────────────────────────────────────
    const billets = await s.billets();
    const b = billets.find((x) => x.prenom === adversaire || x.prenom.startsWith(adversaire));
    exiger(!!b, `on trouve le billet de ${adversaire}`, b ? b.login : billets.map((x) => x.prenom).join(','));
    const adv = await s.entrerCommeEleve({ login: b.login, code: b.code, largeur: 390, hauteur: 844 });
    eleves.push(adv);
    await versLaLigue(adv);
    await photo(adv, '#ligue-panneau', 'ma-ligue-390-a-jouer');
    await adv.cliquer('[data-ligue-jouer]', '« Jouer » le duel qui l\'attend');
    await adv.page.waitForSelector('.ligue-voile--duel', { timeout: 10000 });
    const fantome = await adv.page.evaluate(() => (document.querySelector('[data-fantome]') || {}).textContent || '');
    exiger(/a déjà joué : 4 sur 5/.test(fantome), 'le fantôme : « Tom a déjà joué : 4 sur 5 »', fantome.trim());
    const photoQ = { rang: 2, nom: 'duel-390' };
    const rAdv = await jouerEnRelevant(adv, 'adv', [0, 3], photoQ);
    exiger(rAdv === '✗✓✓✗✓', `${adversaire} joue le même duel, deux erreurs`, rAdv);
    exiger(enonces.tom.length === 5 && enonces.tom.join('|') === enonces.adv.join('|'),
        'LES DEUX ONT EU LA MÊME SÉRIE, question pour question', enonces.tom.join(' | '));
    const m = photoQ.mesure || {};
    exiger(m.defile === false && m.page === false && m.choix && m.choix.every((y) => y <= 844),
        'le duel tient à 390 × 844 sans défiler, les quatre réponses à l\'écran', JSON.stringify(m));

    const resAdv = await adv.page.evaluate(() => ({
        titre: (document.querySelector('[data-ligue-titre]') || {}).textContent,
        delta: (document.querySelector('.ligue-delta') || {}).textContent,
        erreurs: [...document.querySelectorAll('.ligue-voile--resultat .ligue-erreur')].map((c) => c.textContent.replace(/\s+/g, ' ').trim()),
        expl: [...document.querySelectorAll('.ligue-voile--resultat .ligue-expl')].map((c) => c.textContent.trim()),
        verrou: [...document.querySelectorAll('.ligue-voile--resultat button[disabled]')].map((x) => x.textContent.trim()),
        entr: (document.querySelector('[data-ligue-entr]') || {}).textContent
    }));
    exiger(/gagne 4 à 3/.test(resAdv.titre || ''), 'le perdant lit « Tom gagne 4 à 3 »', `${resAdv.titre} ${resAdv.delta}`);
    exiger(resAdv.delta === '−12 pts', 'et ce que ça lui coûte : −12 pts', resAdv.delta);
    exiger(resAdv.erreurs.length === 2 && resAdv.expl.every((t) => t.length > 5),
        'chaque question ratée avec son EXPLICATION', resAdv.expl.join(' ¦ '));
    exiger(resAdv.verrou.some((t) => /🔒 Revanche contre/.test(t)) && /S'entraîner \(0 \/ 3\)/.test(resAdv.entr || ''),
        'la revanche est verrouillée, l\'entraînement proposé', `${resAdv.verrou.join('/')} · ${resAdv.entr}`);
    await photo(adv, '.ligue-ecran', 'resultat-perdu-390');

    // ── L'ENTRAÎNEMENT : une erreur, puis trois de suite ─────────────────────
    await adv.cliquer('[data-ligue-entr]', '« S\'entraîner »');
    await adv.page.waitForSelector('.ligue-voile--entrainement', { timeout: 8000 });
    const repondreEntr = async (juste) => {
        let mm = null;
        for (let i = 0; i < 60; i++) {
            mm = await adv.page.evaluate(() => { const v = document.querySelector('.ligue-voile--entrainement'); return v && v.mesure ? v.mesure() : null; });
            if (mm && mm.phase === 'entrainement') break;
            await dormir(150);
        }
        await dormir(500);
        await adv.page.click(`.ligue-voile--entrainement [data-k="${juste ? mm.bonne : (mm.bonne + 1) % 4}"]`);
        await dormir(1700);
    };
    await repondreEntr(false);
    const apresErreur = await adv.page.evaluate(() => ({
        expl: (document.querySelector('.ligue-voile--entrainement .ligue-expl') || {}).textContent || '',
        faites: document.querySelectorAll('.ligue-voile--entrainement .ligue-etape--faite').length
    }));
    exiger(apresErreur.expl.length > 5 && apresErreur.faites === 0,
        'une erreur à l\'entraînement : l\'explication tout de suite, la série à zéro', apresErreur.expl);
    await photo(adv, '.ligue-ecran', 'entrainement-erreur-390');
    await adv.cliquer('[data-ligue-suite]', '« J\'ai compris, question suivante »');
    for (let i = 0; i < 3; i++) await repondreEntr(true);
    await adv.page.waitForSelector('[data-ligue-go]', { timeout: 8000 });
    const ouvert = await adv.page.evaluate(() => (document.querySelector('.ligue-voile--entrainement .ligue-corps') || {}).textContent.replace(/\s+/g, ' '));
    exiger(/Revanche débloquée/.test(ouvert) && /\+6 points/.test(ouvert), 'trois de suite : la revanche s\'ouvre, +6 points', ouvert.slice(0, 120));
    await photo(adv, '.ligue-ecran', 'revanche-ouverte-390');

    // ── LA REVANCHE SE JOUE ──────────────────────────────────────────────────
    await adv.cliquer('[data-ligue-go]', '« Revanche contre Tom »');
    await adv.page.waitForSelector('.ligue-voile--duel', { timeout: 10000 });
    const rRev = await jouer(adv, []);
    exiger(rRev === '✓✓✓✓✓', 'la revanche se joue contre le même adversaire', rRev);
    await adv.cliquer('[data-ligue-fermer]', '« Retour à ma ligue »');
    await dormir(1200);
    const coteAdv = await adv.page.evaluate(() => (document.querySelector('.ligue-div .ligue-petit') || {}).textContent || '');
    exiger(/Cote 994/.test(coteAdv), 'sa cote a bougé : 1 000 − 12 + 6 = 994', coteAdv);
    await photo(adv, '#ligue-panneau', 'ma-ligue-390-apres');
    await tom.page.reload();
    await tom.page.waitForFunction(() => window.__atoutmathPret === true, null, { timeout: 30000 });
    await dormir(800);
    await versLaLigue(tom);
    const coteTom = await tom.page.evaluate(() => (document.querySelector('.ligue-div .ligue-petit') || {}).textContent || '');
    exiger(/Cote 1\s?012/.test(coteTom.replace(/ /g, ' ')), 'celle de Tom aussi : 1 012', coteTom);
    const rappelTom = await tom.page.evaluate(() => (document.querySelector('.ligue-rappel') || {}).textContent.replace(/\s+/g, ' '));
    exiger(/1 question ratée reviendra/.test(rappelTom), 'son rappel l\'attend : 1 question ratée', rappelTom);

    // ── TOM JOUE LA REVANCHE QUI L'ATTEND, ET LA PERD ────────────────────────
    await tom.cliquer('[data-ligue-jouer]', '« Jouer » la revanche qui attend Tom');
    await tom.page.waitForSelector('.ligue-voile--duel', { timeout: 10000 });
    const rTomRev = await jouer(tom, [0, 1, 4]);
    const finRev = await tom.page.evaluate(() => (document.querySelector('[data-ligue-titre]') || {}).textContent);
    exiger(rTomRev === '✗✗✓✓✗' && /gagne 5 à 2/.test(finRev || ''), 'Tom perd la revanche 2 à 5', `${rTomRev} · ${finRev}`);
    await tom.cliquer('[data-ligue-fermer]', '« Retour à ma ligue »');

    // ── LE MUR ───────────────────────────────────────────────────────────────
    await s.cliquer('[data-ligue-mur]', '« Projeter le mur »');
    await s.page.waitForSelector('.ligue-mur-col', { timeout: 8000 });
    await dormir(800);
    const mur = await s.page.evaluate(() => ({
        cols: [...document.querySelectorAll('[data-mur-division]')].map((c) => `${c.dataset.murDivision}:${c.querySelectorAll('.ligue-mur-l').length}`),
        fil: [...document.querySelectorAll('.ligue-mur-fil .ligue-mur-l')].map((l) => l.textContent.replace(/\s+/g, ' ').trim())
    }));
    exiger(mur.cols.join(' ') === 'or:0 argent:0 bronze:2', 'le mur : les deux joueurs en Bronze, rien en Or ni en Argent', mur.cols.join(' '));
    exiger(mur.fil.some((l) => /Tom bat .+ 4–3/.test(l)) && mur.fil.some((l) => /a gagné sa revanche 5–/.test(l)),
        'Aujourd\'hui : « Tom bat … 4–3 » et la revanche gagnée', mur.fil.join(' | '));
    await photo(s, '.ligue-mur', 'mur-1366');
    await s.page.keyboard.press('Escape');

    const erreurs = [...s.erreurs, ...tom.erreurs, ...adv.erreurs];
    const fenetres = [...s.fenetresNatives, ...tom.fenetresNatives, ...adv.fenetresNatives];
    exiger(erreurs.length === 0, 'erreurs de page : 0', erreurs.slice(0, 3).join(' | '));
    exiger(fenetres.length === 0, 'fenêtres natives : 0', fenetres.join(' | '));
} catch (e) {
    echecs.push('la sonde s\'est arrêtée : ' + e.message);
    console.log('  ✗ ' + e.stack);
} finally {
    for (const e of eleves) await e.fermer().catch(() => {});
    await s.fermer();
}
console.log(echecs.length ? `\n${echecs.length} échec(s) :\n  · ${echecs.join('\n  · ')}` : '\nLA LIGUE TIENT DE BOUT EN BOUT.');
process.exit(echecs.length ? 1 : 0);

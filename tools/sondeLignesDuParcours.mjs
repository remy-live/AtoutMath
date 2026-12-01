// LES LIGNES D'ÉTAPES DE « PRÉPARER », MESURÉES DANS LE VRAI ÉCRAN.
//
// Rémy : « on pourrait revoir les lignes qui sont hautes et toutes les infos
// ne sont pas utiles » ; devant les maquettes : « le B » ; et sur ce qu'il lit
// dans la liste (niveau, chapitre, bande ; durée) : « 2 non », « 3 non plus ».
//
//   node tools/sondeLignesDuParcours.mjs
//
// Avant (mesuré le 1er décembre, 1500 px) : 86 px par étape, 96 de l'une à la
// suivante, six boutons sur chaque ligne.
//
// Elle charge une séance de huit étapes, sur grand écran puis sur téléphone,
// et dit : la hauteur d'une ligne, ce qu'elle porte, ce que le clic ouvre,
// qu'une seule étape est ouverte à la fois, que les six gestes agissent, que
// la roue ouvre toujours les réglages, et que les cases n'existent que
// pendant « Régler plusieurs étapes à la fois ».

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

let rates = 0;
const dire = (quoi, ok, detail = '') => {
    if (!ok) rates++;
    console.log(`  ${ok ? '✔' : '✘'} ${quoi}${detail ? ' — ' + detail : ''}`);
};

const SEANCE = [
    { exerciseId: 'num-lettres', nbItems: 6, threshold: 1 },
    { exerciseId: 'calc-add', nbItems: 6, threshold: 1 },
    { exerciseId: 'frac-egalite', nbItems: 10, threshold: 7 },
    { exerciseId: 'frac-add', nbItems: 10, threshold: 8, timeLimit: 90 },
    { exerciseId: 'calc-sub', nbItems: 8, threshold: 6, facultatif: true },
    { exerciseId: 'frac-probleme', nbItems: 4, threshold: 3 },
    { exerciseId: 'frac-compare', nbItems: 10, threshold: 8 },
    { exerciseId: 'logi-pentaminos', nbItems: 1, bonus: true, facultatif: true }
// UN `stepId` À CHAQUE ÉTAPE, comme en pose `makeStep`. Sans lui la ligne porte
// `data-step-id="undefined"` et rien ne peut la désigner : la première écriture
// de cette sonde concluait « le clic n'ouvre pas l'étape » sur un logiciel sain.
].map((e, i) => ({ stepId: 'etape_' + (i + 1), ...e }));

const lire = (page) => page.evaluate(() => {
    const r = (e) => e.getBoundingClientRect();
    const vu = (e) => !!e && r(e).width > 0 && r(e).height > 0;
    const lignes = [...document.querySelectorAll('.path-step')];
    return {
        n: lignes.length,
        hauteurs: lignes.map(l => Math.round(r(l).height)),
        pas: lignes.length > 1 ? Math.round(r(lignes[1]).top - r(lignes[0]).top) : 0,
        ouvertes: lignes.filter(l => l.classList.contains('path-step--ouvert')).length,
        titres: lignes.map(l => (l.querySelector('.path-step-name') || {}).textContent || ''),
        coupes: lignes.filter(l => { const t = l.querySelector('.path-step-name'); return t && t.scrollWidth > t.clientWidth + 1; }).length,
        surLaLigne: lignes[0] ? [...lignes[0].querySelectorAll('.path-step-head > *')].filter(vu)
            .map(e => e.getAttribute('aria-label') || e.className.split(' ')[0]) : [],
        metaVue: lignes.filter(l => vu(l.querySelector('.path-step-meta'))).length,
        gestes: lignes.map(l => [...l.querySelectorAll('.path-geste')].filter(vu).map(b => b.textContent.trim())).find(g => g.length) || [],
        cases: lignes.filter(l => vu(l.querySelector('.path-step-case'))).length,
        deborde: document.documentElement.scrollWidth - innerWidth
    };
});

for (const [largeur, hauteur, nom] of [[1500, 950, 'GRAND ÉCRAN'], [390, 844, 'TÉLÉPHONE']]) {
    const s = await ouvrirSonde({ largeur, hauteur });
    try {
        await s.identifier();
        console.log(`\n${nom} (${largeur} px)`);
        await s.page.evaluate(async (steps) => {
            const { state } = await import('./js/core/state.js');
            state.currentPathId = null;
            state.currentPath = { id: 'path_essai_lignes', version: 2, name: 'Fractions — séance 3', policy: {}, steps };
            const { renderTeacherPath } = await import('./js/ui/builder.js');
            renderTeacherPath();
        }, SEANCE);
        await dormir(700);
        // `nth` de Playwright, et non `:nth-of-type` : la liste porte aussi la
        // barre de sélection et le message de liste vide, qui sont des `div`.
        const etape = (i) => s.page.locator('.path-step').nth(i);
        await s.doitExister('.path-step .path-step-toggle', 'le chevron d\'une étape');
        let m = await lire(s.page);
        const haut = Math.max(...m.hauteurs);
        dire('huit étapes, toutes fermées', m.n === 8 && m.ouvertes === 0);
        dire('une étape tient sur une ligne', haut <= 50, `${haut} px au plus haut, ${m.pas} px de l'une à la suivante (avant : 86 et 96)`);
        dire('ni niveau, ni chapitre, ni durée, ni bande sur les lignes fermées', m.metaVue === 0);
        dire('aucune case à cocher tant qu\'on ne règle pas plusieurs étapes', m.cases === 0);
        dire('la page ne défile pas de côté', m.deborde <= 0, `${m.deborde} px`);
        console.log(`    sur la ligne : ${m.surLaLigne.join(' · ')}`);
        if (largeur >= 1000) dire('aucun titre coupé', m.coupes === 0, `${m.coupes} coupé(s)`);
        else console.log(`    titres coupés : ${m.coupes} sur ${m.n}`);
        await s.page.screenshot({ path: `tools/tmp/lignes-b-${largeur}-fermees.png` });

        // UN CLIC SUR LA LIGNE L'OUVRE.
        await etape(3).locator('.path-step-name').click();
        await dormir(250);
        m = await lire(s.page);
        dire('un clic sur la ligne l\'ouvre, avec son détail', m.ouvertes === 1 && m.metaVue === 1);
        dire('les six gestes sont écrits', m.gestes.join('|') === 'Monter|Descendre|Aperçu|Réglages|Dupliquer|Supprimer', m.gestes.join(' · '));
        dire('et la fenêtre des réglages ne s\'est PAS ouverte', !(await s.page.evaluate(() => !!document.querySelector('.modal-overlay.active, .reglages-etape, #reglages-etape'))));
        await s.page.screenshot({ path: `tools/tmp/lignes-b-${largeur}-ouverte.png` });

        // UNE SEULE À LA FOIS.
        await etape(1).locator('.path-step-toggle').click();
        await dormir(250);
        m = await lire(s.page);
        const laquelle = await s.page.evaluate(() => [...document.querySelectorAll('.path-step')].findIndex(l => l.classList.contains('path-step--ouvert')));
        dire('ouvrir une autre étape referme la première', m.ouvertes === 1 && laquelle === 1, `étape ouverte : n° ${laquelle + 1}`);

        // « DESCENDRE » DÉPLACE, ET L'ÉTAPE RESTE OUVERTE.
        const avant = m.titres[1];
        await s.page.click('.path-step--ouvert .path-geste[data-sens="bas"]');
        await dormir(400);
        m = await lire(s.page);
        const ou = await s.page.evaluate(() => [...document.querySelectorAll('.path-step')].findIndex(l => l.classList.contains('path-step--ouvert')));
        dire('« Descendre » déplace l\'étape, qui reste ouverte', ou === 2 && m.titres[2].replace(/^\d+\. /, '') === avant.replace(/^\d+\. /, ''), `« ${avant} » est maintenant n° ${ou + 1}`);

        // « DUPLIQUER » ET « SUPPRIMER ».
        await s.page.click('.path-step--ouvert .path-geste:has-text("Dupliquer")');
        await dormir(400);
        dire('« Dupliquer » ajoute une étape', (await lire(s.page)).n === 9);
        await s.page.click('.path-step--ouvert .path-geste:has-text("Supprimer")');
        await dormir(400);
        m = await lire(s.page);
        dire('« Supprimer » la retire, et plus rien n\'est ouvert', m.n === 8 && m.ouvertes === 0);

        // LES CASES, SEULEMENT QUAND ON LES DEMANDE.
        await s.doitExister('.path-selection-armer', 'le bouton « Régler plusieurs étapes à la fois »');
        await s.page.click('.path-selection-armer');
        await dormir(250);
        m = await lire(s.page);
        dire('« Régler plusieurs étapes à la fois » montre les cases', m.cases === 8);
        await etape(0).locator('.path-step-case').check();
        await dormir(250);
        dire('cocher une case ouvre la barre d\'actions, sans ouvrir l\'étape',
            (await lire(s.page)).ouvertes === 0 && (await s.page.textContent('.path-selection-compte')).includes('1 étape'));
        await etape(0).locator('.path-step-case').uncheck();
        await dormir(250);
        dire('décocher la dernière garde les cases', (await lire(s.page)).cases === 8);
        await s.page.click('.path-selection-btn:has-text("Terminer")');
        await dormir(250);
        dire('« Terminer » les range', (await lire(s.page)).cases === 0);

        // LA ROUE OUVRE TOUJOURS LES RÉGLAGES (sur la ligne, ou dans le détail au doigt).
        if (largeur >= 1000) await etape(2).locator('.path-step-head [aria-label="Réglages"]').click();
        else {
            await etape(2).locator('.path-step-toggle').click();
            await dormir(200);
            await s.page.click('.path-step--ouvert .path-geste:has-text("Réglages")');
        }
        await dormir(900);
        const fenetre = await s.page.evaluate(() => {
            const t = [...document.querySelectorAll('h2, h3, .modal-title, [role="dialog"] *')].find(e => /Réglages/.test(e.textContent || '') && e.getBoundingClientRect().height > 0);
            return !!t && document.querySelectorAll('.path-step--selected').length === 1;
        });
        dire('la roue ouvre les réglages de l\'étape', fenetre);
        dire('aucune erreur de page, aucune fenêtre native', s.erreurs.length === 0 && s.fenetresNatives.length === 0, `${s.erreurs.length} / ${s.fenetresNatives.length}`);
        if (s.erreurs.length) console.log(s.erreurs.slice(0, 3));
    } finally { await s.fermer(); }
}
console.log(rates ? `\n${rates} MESURE(S) NE PASSE(NT) PAS.` : '\nTOUT PASSE.');
process.exit(rates ? 1 : 0);

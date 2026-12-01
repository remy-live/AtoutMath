// LES APERÇUS DE LA CLASSE : voir la session express et l'épreuve d'automatismes
// comme un élève, AVANT de les lancer chez tout le monde.
//
//   node tools/sondeApercusDeClasse.mjs
//
// RÉMY, 1er décembre, capture du bandeau de « La classe » : « on pourrait
// avoir des apercus pour automatisme et session express ».
//
// AVANT : « ⚡ Session express » lançait chez toute la classe en un clic, et
// l'on ne savait quels jeux partaient qu'une fois partis ; la fenêtre des
// automatismes montrait les dix QUESTIONS, pas l'écran que l'élève aura.
//
// Ce que la sonde exige :
//   · un bouton « Aperçu » à côté de la session express, à l'écran ;
//   · il ouvre la liste des jeux qui partiront — sans RIEN donner à la classe ;
//   · « Voir comme un élève » ouvre la séance, tous les jeux ouverts ; un jeu
//     s'ouvre ; en quittant on revient à l'aperçu, et la classe n'a toujours
//     rien reçu ;
//   · la liste montrée est celle que « Lancer pour la classe » impose ;
//   · dans la fenêtre des automatismes, « Voir comme un élève » ouvre la copie
//     du MÊME sujet ; en quittant, la fenêtre revient avec son sujet intact ;
//   · rien de ce qu'on a regardé n'est écrit au journal du professeur ;
//   · zéro erreur de page, zéro fenêtre native.

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};

const s = await ouvrirSonde({ largeur: 1400, hauteur: 950 });
try {
    await s.identifier();
    await dormir(1200);

    /** Ce que la classe a d'imposé, lu AU SERVEUR — pas dans la mémoire de l'écran. */
    const imposee = () => s.page.evaluate(async () => {
        const { mesClasses } = await import('./js/core/espaceProf.js');
        const r = await mesClasses();
        const c = ((r && r.classes) || r || []).find((x) => /6e B/.test(x.name || ''));
        return c ? (c.impose_path_id || '') : 'classe introuvable';
    });
    const journal = () => s.page.evaluate(async () => {
        const { journal } = await import('./js/core/journal.js').catch(() => ({}));
        const { state } = await import('./js/core/state.js');
        return { tentatives: (state.attempts || []).length, evenements: journal && journal.all ? journal.all().length : -1 };
    });

    await s.doitExister('#top-btn-classe', 'la porte « La classe »');
    await s.page.click('#top-btn-classe');
    await dormir(2500);
    await s.page.evaluate(() => {
        const nom = [...document.querySelectorAll('#ec-racine [data-ouvrir] .ec-carte-nom')].find((e) => /6e B/.test(e.textContent || ''));
        if (nom) nom.click();
    });
    await dormir(1800);
    await s.doitExister('#ec-racine [data-onglet="seances"]', 'l\'onglet « Les séances »');
    await s.page.click('#ec-racine [data-onglet="seances"]');
    await dormir(900);
    const avant = await imposee();
    const traceAvant = await journal();

    console.log('── La session express');
    await s.doitExister('[data-session-express]');
    await s.doitExister('[data-express-apercu]');
    const place = await s.page.evaluate(() => {
        const a = document.querySelector('[data-express-apercu]').getBoundingClientRect();
        const l = document.querySelector('[data-session-express]').getBoundingClientRect();
        return { vu: a.width > 0 && a.top >= 0 && a.bottom <= innerHeight, h: Math.round(a.height), ecart: Math.round(a.left - l.right), memeLigne: Math.abs(a.top - l.top) < 30 };
    });
    exiger(place.vu && place.h >= 40, 'un bouton « Aperçu » est à l\'écran', `${place.h} px de haut`);
    exiger(place.memeLigne && place.ecart >= 0 && place.ecart < 40, 'il est collé à « Session express »', `${place.ecart} px à sa droite`);
    await s.photo('.ec-bandeau, [data-session-express]', 'tools/tmp/apercus-bandeau.png').catch(() => {});

    await s.page.click('[data-express-apercu]');
    await dormir(500);
    await s.doitExister('.ec-express-jeux');
    const liste = await s.page.evaluate(() => [...document.querySelectorAll('.ec-express-jeux li b')].map(b => b.textContent.trim()));
    exiger(liste.length >= 2 && liste.length <= 6, 'il montre les jeux qui partiront', liste.join(' · '));
    exiger((await imposee()) === avant, 'ouvrir l\'aperçu ne donne RIEN à la classe');
    await s.page.screenshot({ path: 'tools/tmp/apercu-express.png' });

    await s.doitExister('[data-apercu-voir]');
    await s.page.click('[data-apercu-voir]');
    await dormir(2200);
    await s.doitExister('#game-layer .run-carte');
    const carte = await s.page.evaluate(() => {
        const g = document.getElementById('game-layer');
        const noeuds = [...g.querySelectorAll('.world-node, .duo-node, .path-timeline-step, .card')].filter(e => e.getBoundingClientRect().width);
        return { visible: getComputedStyle(g).display !== 'none', texte: g.innerText.replace(/\s+/g, ' ').slice(0, 900),
            fermes: g.querySelectorAll('.world-node--locked, .duo-node--locked, .card--locked').length, noeuds: noeuds.length };
    });
    exiger(carte.visible && liste.every(t => carte.texte.includes(t.slice(0, 12))), '« Voir comme un élève » ouvre la séance, avec ces jeux-là', carte.texte.slice(0, 110));
    exiger(carte.fermes === 0, 'tous les jeux sont ouverts dès le départ', `${carte.fermes} fermé(s)`);
    await s.page.screenshot({ path: 'tools/tmp/apercu-express-eleve.png' });
    // Un jeu s'ouvre vraiment : on appuie sur le bouton de départ.
    await s.doitExister('#btn-run-carte');
    await s.page.click('#btn-run-carte');
    await dormir(2500);
    const jeu = await s.page.evaluate(() => {
        const g = document.getElementById('game-layer');
        return { carte: !!g.querySelector('.run-carte'), quelqueChose: g.querySelectorAll('canvas, .game-area, .game-question, button').length };
    });
    exiger(!jeu.carte && jeu.quelqueChose > 0, 'un jeu s\'ouvre');
    await s.doitExister('#btn-close-game');
    await s.page.click('#btn-close-game');
    await dormir(900);
    // Quitter peut demander confirmation, par une fenêtre de l'application.
    await s.page.evaluate(() => {
        const oui = [...document.querySelectorAll('.modal-overlay button, #universal-confirm-modal button')]
            .filter(b => b.getBoundingClientRect().width).find(b => /quitter|oui|confirmer|arrêter/i.test(b.textContent));
        if (oui) oui.click();
    });
    await dormir(1500);
    const retour = await s.page.evaluate(() => ({ jeu: getComputedStyle(document.getElementById('game-layer')).display !== 'none', apercu: !!document.querySelector('.ec-express-jeux'), classe: !!document.querySelector('[data-session-express]') }));
    exiger(!retour.jeu && retour.apercu, 'en quittant, on revient à l\'aperçu', JSON.stringify(retour));
    exiger(retour.classe, 'et l\'écran de la classe est toujours dessous');
    exiger((await imposee()) === avant, 'la classe n\'a toujours rien reçu');
    const traceApres = await journal();
    exiger(traceApres.tentatives === traceAvant.tentatives, 'rien de ce qu\'on a regardé n\'est écrit', `${traceAvant.tentatives} → ${traceApres.tentatives} tentative(s)`);

    // « Lancer pour la classe » impose bien CETTE liste-là.
    await s.doitExister('[data-apercu-lancer]');
    await s.page.click('[data-apercu-lancer]');
    await s.page.waitForSelector('.ec-express-code', { timeout: 15000 }).catch(() => {});
    await dormir(600);
    const lancee = await s.page.evaluate(async () => {
        const { mesClasses } = await import('./js/core/espaceProf.js');
        const { state } = await import('./js/core/state.js');
        const { getExerciseById } = await import('./js/data/catalog.js');
        const r = await mesClasses();
        const c = ((r && r.classes) || r || []).find((x) => /6e B/.test(x.name || ''));
        const p = (state.paths || []).find(x => x.id === c.impose_path_id) || (state.customPaths || []).find(x => x.id === c.impose_path_id);
        return { id: c.impose_path_id || '', code: !!document.querySelector('.ec-express-code'),
            titres: p ? p.steps.map(st => (getExerciseById(st.exerciseId) || {}).title) : null };
    });
    exiger(lancee.code && lancee.id && lancee.id !== avant, '« Lancer pour la classe » lance, et montre le code', lancee.id);
    if (lancee.titres) exiger(JSON.stringify(lancee.titres) === JSON.stringify(liste), 'avec exactement les jeux de l\'aperçu', lancee.titres.join(' · '));
    await s.page.evaluate(() => { const x = [...document.querySelectorAll('.modal-close-btn')].pop(); if (x) x.click(); });
    await dormir(500);

    console.log('── L\'épreuve d\'automatismes');
    await s.doitExister('[data-epreuve-auto]');
    await s.page.click('[data-epreuve-auto]');
    await dormir(900);
    await s.doitExister('[data-epa]');
    await s.doitExister('[data-epreuve-auto-apercu]');
    const sujetAvant = await s.page.evaluate(() => ({ sujet: document.querySelector('[data-epa]').dataset.epaSujet || '', questions: [...document.querySelectorAll('[data-epa-questions] li')].length,
        premiere: (document.querySelector('[data-epa-questions] li') || {}).textContent.replace(/\s+/g, ' ').slice(0, 60) }));
    exiger(sujetAvant.questions === 10, 'la fenêtre propose ses dix questions', sujetAvant.premiere);
    const imposeeAvantEpreuve = await imposee();
    await s.page.click('[data-epreuve-auto-apercu]');
    await dormir(2500);
    const copie = await s.page.evaluate(() => {
        const g = document.getElementById('game-layer');
        const voile = document.querySelector('[data-epa]').closest('.modal-overlay');
        return { jeu: getComputedStyle(g).display !== 'none', fenetreCachee: getComputedStyle(voile).display === 'none', texte: g.innerText.replace(/\s+/g, ' ').slice(0, 260),
            champs: g.querySelectorAll('input, [data-trou], .numpad, [class*="pave"]').length };
    });
    exiger(copie.jeu && copie.fenetreCachee, '« Voir comme un élève » ouvre l\'épreuve, et la fenêtre s\'efface', copie.texte.slice(0, 110));
    await s.page.screenshot({ path: 'tools/tmp/apercu-automatismes-eleve.png' });
    // S'il y a un écran de départ, on le passe pour voir la copie elle-même.
    // L'ÉCRAN DE DÉPART DE L'ÉLÈVE — « Automatismes 6ème · Noté sur 10 · Commencer » —
    // fait partie de ce qu'on vient voir. On le passe comme lui, par son bouton.
    const depart = await s.page.evaluate(() => {
        const g = document.getElementById('game-layer');
        const b = [...g.querySelectorAll('button')].filter(x => x.getBoundingClientRect().width).find(x => /^\s*(Commencer|C'est parti)/.test(x.textContent));
        const dit = g.innerText.replace(/\s+/g, ' ');
        if (b) b.click();
        return { bouton: !!b, note: /Noté sur 10/.test(dit), dixQuestions: /10 questions/.test(dit) };
    });
    exiger(depart.bouton && depart.note && depart.dixQuestions, 'on voit son écran de départ : dix questions, noté sur 10, « Commencer »');
    await dormir(2200);
    const dedans = await s.page.evaluate(() => { const g = document.getElementById('game-layer'); return { texte: g.innerText.replace(/\s+/g, ' ').slice(0, 260),
        champs: g.querySelectorAll('input, [data-trou], [contenteditable], .numpad-key, [class*="pave"] button').length, classes: [...new Set([...g.querySelectorAll('[class]')].map(e => e.className.toString().split(' ')[0]))].slice(0, 40).join(' ') }; });
    exiger(dedans.champs > 0 && !/Commencer/.test(dedans.texte.slice(0, 200)), 'puis sa copie, avec de quoi répondre', `${dedans.champs} champ(s) ou touche(s) — ${dedans.texte.slice(0, 90)}`);
    if (!dedans.champs) console.log('    classes vues :', dedans.classes);
    await s.page.screenshot({ path: 'tools/tmp/apercu-automatismes-copie.png' });
    await s.doitExister('#btn-close-game');
    await s.page.click('#btn-close-game');
    await dormir(900);
    await s.page.evaluate(() => {
        const oui = [...document.querySelectorAll('.modal-overlay button, #universal-confirm-modal button')]
            .filter(b => b.getBoundingClientRect().width && !b.closest('[data-epa]')).find(b => /quitter|oui|confirmer|arrêter/i.test(b.textContent));
        if (oui) oui.click();
    });
    await dormir(1500);
    const revenu = await s.page.evaluate(() => {
        const e = document.querySelector('[data-epa]');
        const voile = e && e.closest('.modal-overlay');
        return { fenetre: !!voile && getComputedStyle(voile).display !== 'none', sujet: e ? (e.dataset.epaSujet || '') : null,
            premiere: e ? (e.querySelector('[data-epa-questions] li') || {}).textContent.replace(/\s+/g, ' ').slice(0, 60) : '', jeu: getComputedStyle(document.getElementById('game-layer')).display !== 'none',
            lancer: !!(e && e.querySelector('[data-epreuve-auto-go]')) };
    });
    exiger(revenu.fenetre && !revenu.jeu && revenu.lancer, 'en quittant, la fenêtre revient, « Lancer » sous la main');
    exiger(revenu.sujet === sujetAvant.sujet && revenu.premiere === sujetAvant.premiere, 'avec le MÊME sujet qu\'avant l\'aperçu', revenu.premiere);
    exiger((await imposee()) === imposeeAvantEpreuve, 'regarder l\'épreuve ne la donne pas à la classe');
    const traceFin = await journal();
    exiger(traceFin.tentatives === traceAvant.tentatives, 'et n\'écrit rien au journal du professeur', `${traceAvant.tentatives} → ${traceFin.tentatives} tentative(s)`);

    exiger(s.erreurs.length === 0, 'erreurs de page : 0', s.erreurs.slice(0, 2).join(' | '));
    exiger(s.fenetresNatives.length === 0, 'aucune fenêtre native');
} finally { await s.fermer(); }

console.log(echecs.length ? `\nÉCHEC : ${echecs.length}\n  ${echecs.join('\n  ')}` : '\nTOUT PASSE.');
process.exitCode = echecs.length ? 1 : 0;

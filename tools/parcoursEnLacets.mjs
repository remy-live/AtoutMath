// LE PARCOURS EN LACETS ET LE BONJOUR — mesurés comme un élève, et comme le professeur.
//
//   node tools/parcoursEnLacets.mjs
//
// Remarques 125 et 126 (Rémy, 8 décembre). Pour des séances de 3, 8 et 15
// étapes, sur l'écran d'une salle (1366 × 768) : la vue « Parcours » et la
// carte du meneur entre deux étapes doivent tenir DANS l'écran, pastilles en
// rangées ; au téléphone (390 × 844), le serpentin vertical reste ; le bonjour
// est là chez l'élève (son prénom) et chez le professeur (« Mes classes »).
// Photos : tools/tmp/lacets-*.png

import { ouvrirSonde } from './sonde.mjs';

const dormir = (ms) => new Promise(r => setTimeout(r, ms));
const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};
/** Où sont les pastilles, et la carte tient-elle dans l'écran ? */
const relever = (e, carteSel) => e.page.evaluate((sel) => {
    const carte = document.querySelector(sel);
    if (!carte) return null;
    const boutons = [...carte.querySelectorAll('.world-node-btn')].map(b => b.getBoundingClientRect());
    // PAR LE CENTRE, pas par le haut : la pastille « C'est ici ! » est plus
    // grande que les autres, et son haut seul faisait compter une rangée de plus.
    // Et PAR ÉCART entre centres triés, pas par case d'arrondi : deux centres
    // à 3 px l'un de l'autre tombaient de part et d'autre d'une frontière.
    const centres = boutons.map(b => b.top + b.height / 2).sort((a, b) => a - b);
    const lignes = { size: centres.length ? 1 + centres.slice(1).filter((c, i) => c - centres[i] > 24).length : 0 };
    const k = carte.getBoundingClientRect();
    return {
        affichage: getComputedStyle(carte).display, etapes: boutons.length, rangees: lignes.size,
        taille: boutons.length ? Math.round(boutons[0].width) : 0,
        bas: Math.round(k.bottom), ecran: innerHeight, largeur: Math.round(k.width), fenetre: innerWidth,
        sentier: (carte.querySelector('.path-trail-reste, .path-trail-fait') || {}).getAttribute
            ? carte.querySelector('.path-trail-reste').getAttribute('d') || '' : ''
    };
}, carteSel);

const s = await ouvrirSonde({ largeur: 1360, hauteur: 900 });
try {
    await s.identifier();
    const ids = await s.page.evaluate(async () => {
        const { exercices } = await import('./js/data/catalog.js');
        return exercices.filter(e => e.tags && (e.tags.niveaux || []).some(x => /6/.test(String(x)))
            && !e.jeu && e.generatorId && !/^qcm|^algo/.test(e.id)).slice(3, 18).map(e => e.id);
    });
    for (const n of [3, 8, 15]) {
        console.log(`\nSéance de ${n} étapes, 1366 × 768 :`);
        await s.donnerUneSeance(ids.slice(0, n).map(id => [id, { nbItems: 2, threshold: 1 }]),
            { nom: `Séance de ${n} étapes`, imposer: true, ecran: false });
        const e = await s.entrerCommeEleve({ largeur: 1366, hauteur: 768 });
        await dormir(2500);
        const bonjour = await e.page.evaluate(() => {
            const b = document.querySelector('.bonjour-eleve');
            return b ? b.textContent.replace(/\s+/g, ' ').trim() : '';
        });
        // « Bernard Tom » au registre (NOM Prénom) : c'est « Tom » qu'on lui dit.
        if (n === 3) exiger(/^Bon(jour|soir) Tom ! \S/.test(bonjour), 'le bonjour de l\'élève, avec son prénom et une phrase', bonjour);
        const p = await relever(e, '#student-path-container .duo-path');
        const attendu = n <= 5 ? 1 : n <= 8 ? 2 : 3;
        exiger(p && p.affichage === 'grid' && p.rangees === attendu && p.bas <= p.ecran,
            `Parcours : ${attendu} rangée(s), toute la séance dans l'écran`, JSON.stringify({ ...p, sentier: undefined }));
        exiger(p && /C /.test(p.sentier), 'le sentier relie les pastilles', (p && p.sentier.slice(0, 50)) || '');
        await e.page.screenshot({ path: `tools/tmp/lacets-${n}-parcours.png` });
        // LA CARTE DU MENEUR, comme entre deux étapes.
        await e.page.evaluate(() => { const b = [...document.querySelectorAll('.world-map-play, .path-ouvrir-seance')].find(x => x.getClientRects().length); if (b) b.click(); });
        await dormir(2500);
        await e.page.evaluate(async () => {
            const { state } = await import('./js/core/state.js');
            if (state.activeSequenceRunner) await state.activeSequenceRunner.showPathMap();
        });
        await dormir(900);
        const m = await relever(e, '.run-carte .duo-path');
        const bouton = await e.page.evaluate(() => {
            const b = document.querySelector('.run-carte > .run-screen-btn');
            return b ? Math.round(b.getBoundingClientRect().bottom) : null;
        });
        exiger(m && m.affichage === 'grid' && m.rangees === attendu && m.largeur > 900 && bouton !== null && bouton <= m.ecran,
            `Carte de séance : ${attendu} rangée(s), plus large que 900 px, « C'est parti » dans l'écran`,
            JSON.stringify({ ...(m || {}), sentier: undefined, bouton }));
        await e.page.screenshot({ path: `tools/tmp/lacets-${n}-seance.png` });
        await e.fermer();
    }

    console.log('\nAu téléphone, 390 × 844 :');
    const t = await s.entrerCommeEleve({ largeur: 390, hauteur: 844 });
    await dormir(2500);
    const p = await relever(t, '#student-path-container .duo-path');
    exiger(p && p.affichage !== 'grid' && p.rangees === p.etapes, 'debout, le serpentin vertical reste (une pastille par rangée)', JSON.stringify({ ...p, sentier: undefined }));
    const deborde = await t.page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    exiger(deborde <= 0, 'rien ne déborde au téléphone', `${deborde} px`);
    await t.page.screenshot({ path: 'tools/tmp/lacets-telephone.png' });
    await t.fermer();

    console.log('\nLe professeur, « Mes classes » :');
    await s.cliquer('#top-btn-classe');
    await s.doitExister('.bonjour-prof', 'le bonjour du professeur');
    const bp = await s.page.$eval('.bonjour-prof', el => el.textContent.replace(/\s+/g, ' ').trim());
    exiger(/^Bon(jour|soir) \S+ ! \S/.test(bp) && /vous|Vos|vos|Belle|Prenez|Une séance|Chaque exercice|Les erreurs|Un regard|Ce que vous/.test(bp),
        'le bonjour du professeur, vouvoyé', bp);
    // ALIGNÉ SUR LES CARTES DES CLASSES, pas collé aux bords de la fenêtre.
    const bords = await s.page.evaluate(() => {
        const b = document.querySelector('.bonjour-prof').getBoundingClientRect();
        const c = document.querySelector('.ec-carte');
        return { gauche: Math.round(b.left), carte: c ? Math.round(c.getBoundingClientRect().left) : null,
            droite: Math.round(innerWidth - b.right) };
    });
    exiger(bords.gauche === bords.carte && bords.droite === bords.gauche, 'le bonjour s\'aligne sur les cartes des classes', JSON.stringify(bords));
    await s.photo('.bonjour-prof', 'tools/tmp/lacets-prof.png');
    exiger(!s.erreurs.length, 'erreurs de page : 0', s.erreurs.join(' | '));
    exiger(!s.fenetresNatives.length, 'aucune fenêtre native');
} finally {
    await s.fermer();
}
if (echecs.length) { console.log(`\nÉCHEC : ${echecs.length}`); process.exit(1); }
console.log('\nLE PARCOURS TIENT DANS L\'ÉCRAN.');

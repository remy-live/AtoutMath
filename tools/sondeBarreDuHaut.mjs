// LA BARRE DU HAUT : UNE SEULE ROUE, et chaque réglage se retrouve.
//
//   node tools/sondeBarreDuHaut.mjs
//
// RÉMY, capture de son écran : « je ne trouve pas et aussi un autre point , il
// y a deux roues de paramètres en haut ».
//
// MESURÉ AVANT (2000 × 990, professeur) : deux boutons au même dessin —
// « Affichage : contraste et couleurs » à 1763 px, « Paramètres d'affichage » à
// 1881 px. Et « Les notions en images », que j'avais dit sous ☰, est sous
// « ⋯ » : ☰ replie le tiroir de gauche et n'ouvre aucun menu.
//
// Ce que la sonde exige :
//   · une seule roue dans la barre, pour le professeur comme pour l'élève ;
//   · son panneau offre « autres réglages », qui ouvre la fenêtre des
//     notations (marque des points, signe ×) — rien n'est perdu ;
//   · pendant un exercice, la roue de l'en-tête ne l'offre pas ;
//   · « ⋯ » montre bien « Les notions en images » au professeur, et la galerie
//     s'ouvre ;
//   · zéro erreur de page, zéro fenêtre native.

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};

/** Les boutons visibles de la barre du haut, et ceux qui portent une roue dentée. */
const barre = (s) => s.page.evaluate(() => {
    const vus = [...document.querySelectorAll('button')].filter(b => {
        const r = b.getBoundingClientRect();
        return r.width > 0 && r.top >= 0 && r.bottom <= 76 && !b.closest('#game-layer, .debug-bar, #debug-bar');
    });
    // La roue dentée se reconnaît à son moyeu : un cercle de rayon 3 au centre.
    const roues = vus.filter(b => b.querySelector('svg circle[cx="12"][cy="12"][r="3"]'));
    return { boutons: vus.length, roues: roues.map(b => `${b.id} « ${b.title || b.getAttribute('aria-label') || ''} »`) };
});

for (const [largeur, hauteur] of [[1440, 900], [390, 844]]) {
    console.log(`── Le professeur, ${largeur} × ${hauteur}`);
    const s = await ouvrirSonde({ largeur, hauteur });
    try {
        await s.identifier();
        await dormir(600);
        await s.doitExister('#btn-affichage');
        const b = await barre(s);
        exiger(b.roues.length === 1 && /btn-affichage/.test(b.roues[0]), 'une seule roue dans la barre du haut', b.roues.join(' · '));
        exiger(await s.page.evaluate(() => !document.getElementById('btn-open-config')), 'la seconde roue n\'existe plus dans la page');

        await s.page.click('#btn-affichage');
        await dormir(400);
        await s.doitExister('#affichage-panneau');
        await s.doitExister('[data-aff-reglages]');
        const pied = await s.page.evaluate(() => {
            const p = document.getElementById('affichage-panneau').getBoundingClientRect();
            const a = document.querySelector('[data-aff-reglages]').getBoundingClientRect();
            return { mot: document.querySelector('[data-aff-reglages]').textContent.trim(), dedans: a.left >= p.left - 1 && a.right <= p.right + 1 && a.bottom <= innerHeight, h: Math.round(a.height) };
        });
        exiger(pied.dedans, 'son panneau offre « autres réglages », à l\'écran', `« ${pied.mot} », ${pied.h} px de haut`);
        await s.page.screenshot({ path: `tools/tmp/roue-panneau-${largeur}.png` });
        await s.page.click('[data-aff-reglages]');
        await dormir(500);
        const fen = await s.page.evaluate(() => {
            const m = document.getElementById('config-modal');
            return { ouverte: !!m && getComputedStyle(m).display !== 'none' && m.getBoundingClientRect().width > 0,
                texte: (m ? m.innerText : '').replace(/\s+/g, ' ').slice(0, 900), panneauFerme: document.getElementById('affichage-panneau').hidden };
        });
        exiger(fen.ouverte && /Marque des points/.test(fen.texte) && /Signe de multiplication/.test(fen.texte), 'il ouvre la fenêtre des notations', fen.texte.slice(0, 70));
        exiger(fen.panneauFerme, 'et le panneau de la roue s\'est refermé');
        await s.page.screenshot({ path: `tools/tmp/roue-reglages-${largeur}.png` });
        await s.page.click('#btn-config-cancel').catch(() => {});
        await dormir(300);

        // « ⋯ » : la galerie des notions y est, et elle s'ouvre.
        await s.doitExister('#btn-nav-plus');
        await s.page.click('#btn-nav-plus');
        await dormir(400);
        const menu = await s.page.evaluate(() => [...document.querySelectorAll('.nav-menu-item')].filter(e => e.getBoundingClientRect().width).map(e => e.textContent.trim()));
        exiger(menu.includes('Les notions en images'), '« ⋯ » montre « Les notions en images »', menu.join(' · '));
        await s.page.screenshot({ path: `tools/tmp/menu-plus-${largeur}.png` });
        await s.page.click('#btn-notions-images');
        await s.page.waitForSelector('[data-gd-suite]', { timeout: 8000 }).catch(() => {});
        exiger(await s.page.evaluate(() => !!document.querySelector('[data-gd-suite]')), 'et la galerie s\'ouvre');

        exiger(s.erreurs.length === 0, 'erreurs de page : 0', s.erreurs.slice(0, 2).join(' | '));
        exiger(s.fenetresNatives.length === 0, 'aucune fenêtre native');
    } finally { await s.fermer(); }
}

console.log('── Pendant un exercice : la roue de l\'en-tête ne propose pas les notations');
{
    const s = await ouvrirSonde({ largeur: 1280, hauteur: 800 });
    try {
        await s.identifier();
        await s.ouvrirExercice('calc-add', {}, { questions: 3 });
        await s.doitExister('#btn-game-affichage');
        await s.page.click('#btn-game-affichage');
        await dormir(400);
        await s.doitExister('#affichage-panneau');
        const v = await s.page.evaluate(() => ({ ouvert: !document.getElementById('affichage-panneau').hidden, autres: !!document.querySelector('[data-aff-reglages]'), remettre: !!document.querySelector('[data-aff-remettre]') }));
        exiger(v.ouvert && v.remettre, 'la roue de l\'exercice ouvre toujours son panneau');
        exiger(!v.autres, 'sans « autres réglages » par-dessus la question');
        exiger(s.erreurs.length === 0, 'erreurs de page : 0', s.erreurs.slice(0, 2).join(' | '));
    } finally { await s.fermer(); }
}

console.log(echecs.length ? `\nÉCHEC : ${echecs.length}\n  ${echecs.join('\n  ')}` : '\nTOUT PASSE.');
process.exitCode = echecs.length ? 1 : 0;

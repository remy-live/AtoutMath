// LES JEUX DE LA VISITE GUIDÉE, AU POSTE ET AU DOIGT.
//
//   node tools/sondeJeuxVisite.mjs
//
// Rémy : « il y a des jeux hyper cools et visuels, il faut les intégrer aussi
// dans la visite ». On entre à l'étape des jeux comme le bouton de la page de
// découverte (`?visite=1&etape=…`), et l'on exige :
//   · chaque jeu a sa carte, et sa photo est CHARGÉE (une image cassée a la
//     même boîte qu'une image juste) ;
//   · « Jouer » ouvre le vrai jeu, et c'est LUI qu'on voit au centre — pas la
//     page de la visite par-dessus ;
//   · on ferme le jeu : la page et la bande de la visite reviennent ;
//   · rien ne déborde à 390 px ; zéro erreur, zéro fenêtre native.

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';
import { VISITE, JEUX_DE_LA_VISITE } from '../js/core/decouverte.js';

const etape = VISITE.findIndex(e => e.id === 'jeux');
let rates = 0;
const dire = (q, ok, d = '') => {
    if (!ok) rates++;
    console.log(`  ${ok ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} ${q}${d ? ` \x1b[2m— ${d}\x1b[0m` : ''}`);
};

for (const t of [{ nom: 'poste', largeur: 1280, hauteur: 900 }, { nom: 'doigt', largeur: 390, hauteur: 844 }]) {
    console.log(`\n\x1b[1m${t.nom} (${t.largeur} px)\x1b[0m`);
    const s = await ouvrirSonde({ largeur: t.largeur, hauteur: t.hauteur });
    try {
        await s.page.goto(`http://127.0.0.1:${s.port}/index.html?visite=1&etape=${etape}`);
        await s.page.waitForFunction(() => window.__visitePrete === true, null, { timeout: 30000 });
        await dormir(800);
        // Les images sont en `loading="lazy"` : on fait défiler jusqu'au bout.
        await s.page.evaluate(async () => {
            const p = document.getElementById('vs-ecran');
            for (let y = 0; y < p.scrollHeight; y += 400) { p.scrollTop = y; await new Promise(r => setTimeout(r, 120)); }
            p.scrollTop = 0;
        });
        await dormir(1200);
        const g = await s.page.evaluate(() => ({
            cartes: document.querySelectorAll('.jdv-carte').length,
            chargees: [...document.querySelectorAll('.jdv-photo')].filter(i => i.complete && i.naturalWidth > 0).length,
            large: document.documentElement.scrollWidth
        }));
        dire(`${JEUX_DE_LA_VISITE.length} cartes, et toutes leurs photos chargées`,
            g.cartes === JEUX_DE_LA_VISITE.length && g.chargees === g.cartes, `${g.chargees}/${g.cartes}`);
        dire('rien ne déborde sur le côté', g.large <= t.largeur + 1, `${g.large} px`);
        if (t.nom === 'poste') await s.page.screenshot({ path: 'tools/tmp/jdv-poste.png' });

        // Au doigt, la carte est sous la bande : on fait défiler, comme le doigt.
        await s.page.evaluate(() => document.querySelector('[data-jdv-jouer="calc-multikart"]').scrollIntoView({ block: 'center' }));
        await dormir(300);
        await s.cliquer('[data-jdv-jouer="calc-multikart"]', '« Jouer » sous MultiKart');
        await dormir(2500);
        const enJeu = await s.vu('#game-layer');
        dire('« Jouer » ouvre le vrai jeu, et c\'est lui qu\'on voit', enJeu.voit, enJeu.pourquoi);
        dire('… la bande de la visite s\'est écartée', !(await s.seVoit('.vs-bande')));
        await s.cliquer('#btn-close-game', 'la croix du jeu');
        await dormir(1500);
        // Une fermeture peut demander confirmation : on la donne si elle vient.
        const ok = s.page.locator('.modal-overlay button:visible').filter({ hasText: /quitter|oui|confirmer|fermer/i }).first();
        if (await ok.count()) { await ok.click().catch(() => {}); await dormir(1200); }
        // LA CARTE QU'ON VIENT DE TOUCHER, et non le titre : au doigt, on a fait
        // défiler, et le titre est simplement plus haut.
        const bande = await s.vu('.vs-bande');
        const carte = await s.vu('[data-jdv-jouer="calc-multikart"]');
        dire('le jeu fermé, la page et la bande de la visite reviennent',
            bande.voit && carte.voit, `bande : ${bande.pourquoi || 'vue'} ; carte : ${carte.pourquoi || 'vue'}`);
        dire('erreurs de page et fenêtres natives : 0', !s.erreurs.length && !s.fenetresNatives.length, s.erreurs.join(' | '));
    } finally {
        await s.fermer();
    }
}
console.log(rates ? `\n\x1b[31m${rates} exigence(s) non tenue(s)\x1b[0m` : '\n\x1b[32mTOUT TIENT\x1b[0m');
process.exit(rates ? 1 : 0);

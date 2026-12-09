// LES APERÇUS DES PRÉSENTATIONS DE PRISMA — une photo par présentation (remarque 144).
//
// Rémy : « et aussi le mode (pont calcul, arc celeste...) avec un apercu ».
//
//   node tools/apercusPrisma.mjs        → icones/prisma/<style>.jpg (9 photos)
//
// LE MÊME CALCUL POUR LES NEUF : on ouvre le premier sanctuaire, on fait éclairer
// la dalle par l'indice, on la touche — le calcul s'ouvre —, puis on change la
// présentation EN DIRECT (setAnswerDisplayStyle, le chemin des boutons du jeu)
// et l'on photographie. Le professeur compare donc des dessins, pas des
// calculs différents. À relancer si le jeu change une présentation.

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';
import { mkdirSync, statSync } from 'node:fs';

const STYLES = ['linked3d', 'constellation', 'bridges', 'prism', 'arc', 'scale', 'astrolabe', 'gems3d', 'target'];
mkdirSync('icones/prisma', { recursive: true });

// 820 × 600 : l'aperçu se montre en 300 px de large dans le panneau ; une
// photo de 1100 px pesait 55 Kio pour rien.
const s = await ouvrirSonde({ largeur: 820, hauteur: 600 });
const { page } = s;
try {
    await s.identifier();
    const rate = await s.ouvrirExercice('calc-prisma', { depart: 'campagne', chapitre: '1', propositions: '4' }, { questions: 2 });
    if (rate) throw new Error(`ouverture : ${rate}`);
    await page.waitForFunction(() => {
        const h = document.querySelector('.pr-hote');
        return !!(h && h.jeuPrisma && h.jeuPrisma.app);
    }, null, { timeout: 30000 });
    await dormir(1200);
    // Le premier sanctuaire (la campagne est déjà ouverte par le réglage).
    const premier = page.locator('#levels-grid button').first();
    if (await premier.count()) await premier.click();
    await dormir(2200);
    // L'indice éclaire une dalle ; on la touche : le calcul s'ouvre.
    let ouvert = false;
    for (let essai = 0; essai < 4 && !ouvert; essai++) {
        await page.locator('#btn-hint').click();
        await dormir(200);
        const pt = await page.evaluate(() => {
            const h = document.querySelector('.pr-hote');
            const a = h.jeuPrisma.app;
            const cle = a.hintHighlightKey;
            if (!cle) return null;
            const sc = a.projectWorldToScreen(a.tileMeshes.get(cle).group.position);
            const b = h.getBoundingClientRect();
            return { x: b.left + sc.x, y: b.top + sc.y };
        });
        if (pt) { await page.mouse.click(pt.x, pt.y); await dormir(900); }
        ouvert = await page.evaluate(() => !!document.querySelector('.pr-hote').jeuPrisma.app.pendingAstralMove);
    }
    if (!ouvert) throw new Error('aucun calcul ne s\'ouvre : pas de photo possible');
    // QUATRE PROPOSITIONS : au chapitre 1, le « progressif » n'en met que deux,
    // et une présentation se juge mal sur deux. La souris s'écarte (la bulle
    // de la dalle survolée encombrait la photo), et l'avis de l'indice s'efface.
    await page.evaluate(() => {
        const h = document.querySelector('.pr-hote');
        h.jeuPrisma.app.setChoiceCountMode('4');
        // POUR LA PHOTO SEULEMENT : l'avis de l'indice et l'étiquette de la
        // dalle éclairée restent posés tant que l'indice vaut ; ils couvraient
        // le tiers des propositions. L'élève, lui, les voit — mais c'est la
        // présentation que le professeur choisit ici, pas l'indice.
        const st = document.createElement('style');
        st.textContent = '#hint-banner, #tile-tooltip { display: none !important; }';
        h.shadowRoot.appendChild(st);
    });
    await page.mouse.move(2, 2);
    await dormir(1500);
    for (const style of STYLES) {
        await page.evaluate((st) => document.querySelector('.pr-hote').jeuPrisma.app.setAnswerDisplayStyle(st), style);
        await dormir(1400);
        const chemin = `icones/prisma/${style}.jpg`;
        // LE CADRE : le milieu du jeu, là où les propositions se posent autour
        // du gardien — sans le bandeau du haut ni la légende du bas.
        const b = await page.locator('.pr-hote').boundingBox();
        const boite = { x: b.x + b.width * 0.12, y: b.y + b.height * 0.13, width: b.width * 0.76, height: b.height * 0.62 };
        await page.screenshot({ path: chemin, type: 'jpeg', quality: 70, clip: boite, scale: 'css' });
        console.log(`  ${chemin}  ${Math.round(statSync(chemin).size / 1024)} Kio`);
    }
    console.log(`erreurs de page : ${s.erreurs.length}`);
} finally {
    await s.fermer();
}

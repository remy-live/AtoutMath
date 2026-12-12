// LES PHOTOS DES JEUX DE LA VISITE — prises sur le vrai jeu, en train de jouer.
//
//   node tools/photosDesJeux.mjs [identifiant …]      # sans argument : tous
//
// RÉMY, 12 décembre : « il y a des jeux hyper cools et visuels, il faut les
// intégrer aussi dans la visite d'AtoutMath ».
//
// POURQUOI DES PHOTOS, alors que la vitrine refuse les captures (« une capture
// vieillit dès la retouche suivante ») : un jeu n'a pas d'énoncé à tirer, et
// la vitrine lui donnait une face muette, « Ça se joue ». Une figure ne dit
// rien d'un kart qui file ou d'une galaxie en 3D. La photo vieillira, c'est
// vrai — c'est pourquoi elle se REPREND par cet outil, en une commande, et une
// épreuve exige qu'elle existe pour chaque jeu de la visite.
//
// LE CHEMIN EST CELUI DU VISITEUR : l'essai du catalogue (`essayerUnExercice`),
// puis le bouton de départ du jeu, puis quelques secondes de jeu. On photographie
// la scène, sans la barre du haut (elle est la même pour tous).

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';
import { statSync } from 'node:fs';
import { JEUX_DE_LA_VISITE } from '../js/core/decouverte.js';

const voulus = process.argv.slice(2);
const jeux = JEUX_DE_LA_VISITE.filter(j => !voulus.length || voulus.includes(j.id));
const DEPART = /^\s*(▶\s*)?(jouer|départ|décoller|commencer|c'est parti|lancer|go)\b/i;

const s = await ouvrirSonde({ largeur: 1100, hauteur: 700 });
let rates = 0;
try {
    await s.identifier();
    for (const j of jeux) {
        await s.page.reload();
        await s.page.waitForFunction(() => window.__atoutmathPret === true, null, { timeout: 30000 });
        await dormir(800);
        await s.page.evaluate(async (id) => { (await import('./js/ui/nouveautesUI.js')).essayerUnExercice(id); }, j.id);
        await dormir(j.avant ?? 2500);
        // LE BOUTON DE DÉPART, s'il y en a un. Le localisateur de Playwright
        // traverse les racines d'ombre, où vivent plusieurs jeux.
        // UNE AIDE QUI S'OUVRE D'ELLE-MÊME (le Chat Géomètre) cache la scène :
        // on la ferme comme le ferait l'élève.
        // `:visible` : le document porte d'autres « Compris » dans des fenêtres
        // cachées, et le premier trouvé était l'un d'eux — la photo montrait
        // encore l'aide.
        const aide = s.page.locator('button:visible').filter({ hasText: /^\s*(compris|j'ai compris|c'est parti|ok)\s*!?\s*$/i }).first();
        if (await aide.count() && await aide.isVisible().catch(() => false)) { await aide.click().catch(() => {}); await dormir(500); }
        const depart = s.page.locator('#game-layer button').filter({ hasText: j.depart ? new RegExp(j.depart, 'i') : DEPART }).first();
        const aDepart = await depart.count() && await depart.isVisible().catch(() => false);
        if (aDepart) await depart.click().catch(() => {});
        // UN SECOND GESTE, quand le départ ouvre un choix (la carte des
        // niveaux de PRISMA) : on prend le premier qui correspond.
        if (j.puis) {
            await dormir(1200);
            const puis = s.page.locator('#game-layer button, #game-layer [role="button"], #game-layer .card, #game-layer [class*="niveau"]')
                .filter({ hasText: new RegExp(j.puis, 'i') }).first();
            if (await puis.count()) await puis.click().catch(() => {});
        }
        // L'AIDE PEUT ARRIVER APRÈS LE DÉPART : on regarde encore une fois.
        if (await aide.count() && await aide.isVisible().catch(() => false)) { await aide.click().catch(() => {}); await dormir(500); }
        await dormir(j.pendant ?? 3500);
        const zone = await s.page.evaluate(() => {
            const gl = document.getElementById('game-layer');
            const tete = gl && gl.querySelector('.game-header, header');
            const r = gl ? gl.getBoundingClientRect() : null;
            const h = tete ? tete.getBoundingClientRect().bottom : 70;
            return r ? { x: r.x, y: Math.max(r.y, h), width: r.width, height: r.bottom - Math.max(r.y, h) } : null;
        });
        if (!zone || zone.height < 200) { console.log(`  ✗ ${j.id} : pas de scène à photographier`); rates++; continue; }
        await s.page.screenshot({ path: j.image, clip: zone, type: 'jpeg', quality: 72 });
        const ko = Math.round(statSync(j.image).size / 1024);
        console.log(`  ✓ ${j.id} → ${j.image} (${ko} Ko${aDepart ? ', après le départ' : ', écran de titre'})`);
    }
} finally {
    await s.fermer();
}
process.exit(rates ? 1 : 0);

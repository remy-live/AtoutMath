// LES PHOTOS DE LA GALERIE « JEUX DE CLASSE », PRISES EN TRAIN DE JOUER.
//
// Rémy, 14 décembre : il a choisi la maquette B, où les jeux du direct sont
// rangés en cartes avec image. MultiKart et Star Multi ont déjà la leur
// (`tools/photosDesJeux.mjs`, pour la visite) ; ici, les cinq autres, par le
// chemin du professeur : le direct, la carte, « Essayer en démo » — et, pour
// le défi, l'étape « Un tournoi en classe » de la visite, où seize élèves
// fictifs jouent tout seuls.
//
//   node tools/photosJeuxDeClasse.mjs [chat|ruee|pluie|plateau|defi …]
//
// → img/jeux/classe-<id>.jpg, 16/9, en JPEG 72 comme les photos de la visite.

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const QUOI = process.argv.slice(2).length ? process.argv.slice(2) : ['chat', 'ruee', 'pluie', 'plateau', 'defi'];
const L = 1100, H = 619;
let rouges = 0;

for (const id of QUOI) {
    const s = await ouvrirSonde({ largeur: L, hauteur: H });
    try {
        if (id === 'defi') {
            await s.page.goto(`http://127.0.0.1:${s.port}/index.html?visite=1&etape=5`);
            await dormir(2500);
            const bouton = s.page.locator('button:visible', { hasText: 'Voir le tournoi' }).first();
            if (await bouton.count()) await bouton.click();
            await dormir(9000);
        } else {
            await s.identifier();
            await s.page.evaluate(async () => { const m = await import('./js/ui/espaceClasses.js'); await m.ouvrirEspaceClasses(); });
            await s.cliquer(`[data-ouvrir="${s.info.classe}"]`, 'la carte de la classe');
            await s.cliquer('[data-onglet="direct"]', 'le direct');
            await s.cliquer('[data-outil="jeux"]', 'l\'onglet « Jeux de classe »');
            if (id === 'plateau') {
                await s.cliquer('.gjc-carte[data-outil="plateau"]', 'la carte du plateau');
                await s.cliquer('[data-plateau-demo]', 'la démo du plateau');
            } else {
                await s.cliquer(`.gjc-carte[data-vif-choix="${id}"]`, `la carte ${id}`);
                await s.cliquer('[data-vif-demo]', 'la démo du jeu vif');
            }
            await dormir(6000);
        }
        // LE DÉFI SANS LA BANDE DE LA VISITE, qui occupe le bas de l'écran :
        // on garde le haut, toujours en 16/9.
        const clip = id === 'defi' ? { x: 0, y: 0, width: 860, height: 484 } : { x: 0, y: 0, width: L, height: H };
        await s.page.screenshot({ path: `img/jeux/classe-${id}.jpg`, type: 'jpeg', quality: 72, clip });
        console.log(`  ✓ img/jeux/classe-${id}.jpg`);
    } catch (err) {
        rouges++;
        console.log(`  ✗ ${id} : ${err.message}`);
    } finally {
        await s.fermer();
    }
}
process.exit(rouges ? 1 : 0);

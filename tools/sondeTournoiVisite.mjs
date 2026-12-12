// LE TOURNOI DE LA VISITE GUIDÉE, AU POSTE ET AU DOIGT.
//
//   node tools/sondeTournoiVisite.mjs [--photos]
//
// Rémy : « Dans le mode démo on a pas mis les tournois », « Vrais écrans
// simulés ». On entre à l'étape du tournoi comme le fait le bouton de la page
// de découverte (`?visite=1&etape=…`), et l'on exige :
//   · l'arbre au tableau, sans un prénom, et qui avance tout seul ;
//   · la tablette d'Inès : son adversaire et « Ton chemin » ;
//   · les sept façons de compter, chacune avec son dessin ;
//   · rien ne déborde à 390 px ; zéro erreur, zéro fenêtre native.

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';
import { VISITE } from '../js/core/decouverte.js';
import { ELEVES_DE_DEMO } from '../js/core/tournoiDeDemo.js';

const photos = process.argv.includes('--photos');
const etape = VISITE.findIndex(e => e.id === 'tournoi');
let rates = 0;
const dire = (q, ok, d = '') => {
    if (!ok) rates++;
    console.log(`  ${ok ? '\x1b[32m✓\x1b[0m' : '\x1b[31m✗\x1b[0m'} ${q}${d ? ` \x1b[2m— ${d}\x1b[0m` : ''}`);
};

for (const t of [{ nom: 'poste', largeur: 1280, hauteur: 950 }, { nom: 'doigt', largeur: 390, hauteur: 844 }]) {
    console.log(`\n\x1b[1m${t.nom} (${t.largeur} px)\x1b[0m`);
    const s = await ouvrirSonde({ largeur: t.largeur, hauteur: t.hauteur });
    try {
        await s.page.goto(`http://127.0.0.1:${s.port}/index.html?visite=1&etape=${etape}`);
        await s.page.waitForFunction(() => window.__visitePrete === true, null, { timeout: 30000 });
        await dormir(800);
        dire('l\'étape du tournoi s\'ouvre, et l\'arbre se voit', await s.seVoit('[data-tdm] .arbt'));
        const lire = () => s.page.evaluate(() => ({
            joues: document.querySelectorAll('[data-tdm-arbre] .arbt-col--joue').length,
            mur: (document.querySelector('[data-tdm-arbre]') || {}).innerText || '',
            ardoise: (document.querySelector('[data-tdm-ardoise]') || {}).innerText || '',
            pas: document.querySelectorAll('[data-tdm-ardoise] .arbt-pas').length,
            modes: document.querySelectorAll('.tdm-modes .dmode svg').length,
            large: document.documentElement.scrollWidth, page: (document.getElementById('vs-ecran') || {}).scrollWidth || 0
        }));
        const a = await lire();
        dire('au départ, aucun tour joué ; la tablette d\'Inès dit son adversaire et son chemin',
            a.joues === 0 && /Tu affrontes/.test(a.ardoise) && /Ton chemin/.test(a.ardoise) && a.pas === 4, a.ardoise.replace(/\s+/g, ' ').slice(0, 70));
        dire('aucun prénom au tableau', !ELEVES_DE_DEMO.some(n => a.mur.includes(n)));
        dire('les sept façons de compter, chacune avec son dessin', a.modes === 7, `${a.modes}`);
        if (photos) await s.page.screenshot({ path: `tools/tmp/tdm-${t.nom}-1.png`, fullPage: false });
        await dormir(4600);
        const b = await lire();
        dire('quatre secondes plus tard, le tour 1 est joué', b.joues === 1, `${b.joues} tour(s)`);
        dire('rien ne déborde sur le côté', b.large <= t.largeur + 1 && b.page <= t.largeur + 1, `${b.large} / ${b.page} px`);
        await dormir(13000);
        const c = await lire();
        dire('à la fin, la place d\'Inès', /Toi : \d+/.test(c.ardoise), c.ardoise.replace(/\s+/g, ' ').slice(0, 60));
        if (photos) await s.page.screenshot({ path: `tools/tmp/tdm-${t.nom}-fin.png`, fullPage: false });
        dire('erreurs de page et fenêtres natives : 0', !s.erreurs.length && !s.fenetresNatives.length, s.erreurs.join(' | '));
    } finally {
        await s.fermer();
    }
}
console.log(rates ? `\n\x1b[31m${rates} exigence(s) non tenue(s)\x1b[0m` : '\n\x1b[32mTOUT TIENT\x1b[0m');
process.exit(rates ? 1 : 0);

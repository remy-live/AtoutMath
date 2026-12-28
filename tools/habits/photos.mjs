// LES HUIT DESSINS, PHOTOGRAPHIÉS DANS LE VRAI LOGICIEL, pour la page de comparaison.
//   node tools/habits/photos.mjs [dossier]      → <dossier>/<lettre>-<1 à 4>.jpg
// 1 Préparer, 2 Mes classes, 3 Le direct, 4 Un exercice. Les lettres sont celles
// de la page : 0 pour aujourd'hui, U pour « Mac uni ».
import { mkdirSync } from 'node:fs';
import { ouvrirSonde } from '../sonde.mjs';
const D = process.argv[2] || 'tools/tmp/design/page/h'; mkdirSync(D, { recursive: true });
const QUI = { 0: '', A: 'papier', B: 'cabane', C: 'cahier', E: 'epure', G: 'mac', U: 'mac-uni', J: 'geometrie' };
const s = await ouvrirSonde({ largeur: 1366, hauteur: 820 }), p = s.page;
const serie = async (n) => {
    await p.mouse.move(1362, 816);
    for (const [l, id] of Object.entries(QUI)) {
        await p.evaluate(async (v) => { localStorage.setItem('atoutmath-style-prof', v); (await import('./js/ui/affichage.js')).appliquerAffichage(); const f = document.getElementById('feuille-styles'); if (f && !f.sheet) await new Promise(ok => { f.onload = ok; }); document.querySelectorAll('.ec-qui').forEach(q => { q.textContent = 'Rémy'; }); await document.fonts.ready; }, id);
        await p.waitForTimeout(500); await p.screenshot({ path: `${D}/${l}-${n}.jpg`, type: 'jpeg', quality: 84 });
    }
    await p.evaluate(async () => { localStorage.setItem('atoutmath-style-prof', ''); (await import('./js/ui/affichage.js')).appliquerAffichage(); });
};
try {
    await s.identifier();
    await s.poserParcours(['calc-add', ['num-rang', { nbItems: 3 }], 'geo-cubes-compter', 'mes-perimetre', 'geo-trigo-calcul'], { nom: 'Révisions du lundi' }); await p.waitForTimeout(700); await serie(1);
    await s.donnerUneSeance(['calc-add', 'num-rang', 'mes-perimetre'], { imposer: true, nom: 'Révisions du lundi' });
    const e = await s.entrerCommeEleve(); await e.faireLaSeance({ questions: 6 });
    await p.click('#top-btn-classe'); await p.waitForTimeout(900); await serie(2);
    await p.click('#top-btn-direct'); await p.waitForSelector('.grd-cadre', { timeout: 20000 }); await p.waitForTimeout(500); await serie(3); await e.fermer();
    await s.ouvrirExercice('mes-perimetre'); await p.waitForTimeout(600); await serie(4);
    console.log(`32 photos dans ${D}, erreurs de page : ${s.erreurs.length}`);
} finally { await s.fermer(); }

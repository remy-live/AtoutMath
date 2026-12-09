// DIVI-BULLES : L'APPUI LONG CHOISIT, L'APPUI COURT TIRE — à la souris (remarque 143).
//
// Rémy : « pour le divi bulle, l'appui long avec la souris propose les choix,
// on choisit et l'appui court, fait le tir et on voit évidemment ce que l'on a
// sélectionné comme diviseur ».
//
//   node tools/diviBullesGestes.mjs [largeur hauteur]
//
// Trois gestes, au vrai pointeur de la souris, sur le canevas du jeu :
//   1 · un clic COURT tire (un harpon part) et ne change pas le diviseur ;
//   2 · un appui LONG ouvre la roue ; glisser à droite (÷3), relâcher :
//       ÷3 est choisi, et AUCUN harpon ne part ;
//   3 · un nouveau clic court tire un harpon ÷3.
// Et le diviseur choisi est PEINT au-dessus du héros (chaque fillText est lu).
// Photo : tools/tmp/divi-gestes-<largeur>.png
//
// AVANT / APRÈS : node tools/avantApres.mjs "node tools/diviBullesGestes.mjs" -- js/games/arcadeLabMoteur.js

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const [L = '1430', H = '732'] = process.argv.slice(2);
let rouges = 0;
const dire = (ok, quoi, detail = '') => {
    console.log(`  ${ok ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
    if (!ok) rouges++;
};

const s = await ouvrirSonde({ largeur: Number(L), hauteur: Number(H) });
await s.page.addInitScript(() => {
    window.__peint = [];
    const f = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (t) {
        if (window.__peint.length > 4000) window.__peint.splice(0, 2000);
        window.__peint.push(String(t));
        return f.apply(this, arguments);
    };
});
const jeu = (code) => s.page.evaluate((c) => {
    const h = document.querySelector('#game-layer .aml-hote');
    // eslint-disable-next-line no-new-func
    return new Function('g', c)(h.jeuArcadeLab.jeu.jeu());
}, code);
try {
    await s.identifier();
    await s.ouvrirExercice('calc-divi-bulles', { mode: 'arith', rythme: 'pose' }, { questions: 3 });
    await dormir(1500);
    // LE HÉROS NE MEURT PAS PENDANT LA MESURE, et les harpons ne s'usent pas
    // en touchant une bulle avant qu'on les compte : on compte ceux qui PARTENT.
    await jeu(`g.invuln = 999; g.lives = 9; g.__tirs = []; const f = g.fireHarpoon.bind(g);
        g.fireHarpoon = function () { g.__tirs.push(g.divisors[g.selectedIdx]); return f(); }; return true;`);
    const zone = await s.page.evaluate(() => {
        const c = document.querySelector('#game-layer .aml-hote').shadowRoot.getElementById('gameCanvas').getBoundingClientRect();
        return { x: c.left + c.width * 0.3, y: c.top + c.height * 0.55 };
    });
    const etat = () => jeu(`return { div: g.divisors[g.selectedIdx], tirs: g.__tirs.slice(), roue: g.aimLock.active };`);

    // 1 · UN CLIC COURT
    const e0 = await etat();
    await s.page.mouse.move(zone.x, zone.y);
    await s.page.mouse.down(); await dormir(90); await s.page.mouse.up();
    await dormir(200);
    const e1 = await etat();
    console.log('1 · clic court :', JSON.stringify({ avant: e0, apres: e1 }));
    dire(e1.tirs.length === e0.tirs.length + 1, 'un clic court TIRE un harpon');
    dire(e1.div === e0.div, 'et ne change pas le diviseur');

    // 2 · UN APPUI LONG, GLISSER À DROITE, RELÂCHER
    await s.page.mouse.move(zone.x + 60, zone.y);
    await s.page.mouse.down();
    await dormir(520);
    const pendant = await etat();
    await s.page.mouse.move(zone.x + 60 + 24, zone.y, { steps: 3 });
    await s.page.mouse.move(zone.x + 60 + 48, zone.y, { steps: 3 });
    await dormir(80);
    await s.page.mouse.up();
    await dormir(200);
    const e2 = await etat();
    console.log('2 · appui long :', JSON.stringify({ pendant, apres: e2 }));
    dire(pendant.roue === true, 'l\'appui long OUVRE la roue des diviseurs');
    dire(e2.div === 3, 'glisser à droite et relâcher CHOISIT ÷3', `÷${e2.div}`);
    dire(e2.tirs.length === e1.tirs.length, 'et AUCUN harpon ne part au relâché');
    dire(e2.roue === false, 'la roue se referme');

    // 3 · UN NOUVEAU CLIC COURT
    await s.page.evaluate(() => { window.__peint = []; });
    await s.page.mouse.move(zone.x + 120, zone.y);
    await s.page.mouse.down(); await dormir(90); await s.page.mouse.up();
    await dormir(300);
    const e3 = await etat();
    dire(e3.tirs.length === e2.tirs.length + 1 && e3.tirs[e3.tirs.length - 1] === 3,
        'le clic court suivant tire avec ÷3', JSON.stringify(e3.tirs));

    // ET LE DIVISEUR CHOISI SE VOIT : peint au-dessus du héros, image après image.
    const peint = await s.page.evaluate(() => window.__peint.filter(t => t === '÷3').length);
    dire(peint > 0, 'le diviseur choisi est peint au-dessus du héros', `${peint} fois « ÷3 »`);
    await s.photo('#game-layer .aml-hote', `tools/tmp/divi-gestes-${L}.png`).catch(() => {});

    console.log(`\nerreurs de page : ${s.erreurs.length} · fenêtres natives : ${s.fenetresNatives.length}`);
    rouges += s.erreurs.length + s.fenetresNatives.length;
} finally {
    await s.fermer();
}
console.log(rouges === 0 ? '\nL\'APPUI LONG CHOISIT, L\'APPUI COURT TIRE.' : `\n${rouges} POINT(S) ROUGE(S).`);
process.exit(rouges === 0 ? 0 : 1);

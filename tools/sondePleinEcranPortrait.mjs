// LE PLEIN ÉCRAN DU PROFESSEUR EN PRÉSENTATION « TÉLÉPHONE » (remarque 240).
// Retiré sur le téléphone (390 px : la barre passait sur trois rangées), il
// revient sur la tablette en portrait (625 px). Rémy : « il faut tester ».
//
//   node tools/sondePleinEcranPortrait.mjs
import { ouvrirSonde } from './sonde.mjs';
const ok = (c, m, d = '') => console.log(`  ${c ? '✓' : '✗'} ${m}${d ? ' — ' + d : ''}`);
for (const [largeur, hauteur, attendu, nom] of [[390, 844, false, 'téléphone'], [625, 930, true, 'tablette en portrait']]) {
    const s = await ouvrirSonde({ largeur, hauteur, doigt: true });
    const p = s.page;
    try {
        await s.identifier();
        await new Promise(r => setTimeout(r, 1500));
        const v = await s.vu('#btn-fullscreen');
        const barre = await p.evaluate(() => {
            const b = document.getElementById('top-navbar').getBoundingClientRect();
            return { haut: Math.round(b.height), deborde: document.documentElement.scrollWidth > innerWidth,
                mobile: document.body.classList.contains('mobile-view') };
        });
        ok(barre.mobile, `${nom} (${largeur} px) : présentation téléphone`);
        ok(v.voit === attendu, `${nom} : le plein écran ${attendu ? 'est là' : 'reste retiré'}`, v.pourquoi || 'visible');
        ok(!barre.deborde && barre.haut < 140, `${nom} : la barre tient (deux rangées, rien ne déborde)`, `${barre.haut} px`);
        await p.screenshot({ path: `tools/tmp/plein-ecran-${largeur}.png`, clip: { x: 0, y: 0, width: largeur, height: 200 } });
        console.log('  erreurs', s.erreurs.length, '| fenêtres', s.fenetresNatives.length);
    } finally { await s.fermer(); }
}

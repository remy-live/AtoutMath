// « 48 CM² », « 48 CM », « 38° » DANS UNE COPIE D'AUTOMATISMES.
//
//   node tools/sondeUniteAutomatismes.mjs        ≈ 15 s
//
// L'élève tape dans les vrais champs, rend sa copie, et l'on lit la correction.

import { ouvrirSonde } from './sonde.mjs';

const s = await ouvrirSonde({ largeur: 900, hauteur: 1000 });
let mal = 0;
const dit = (ok, quoi, detail = '') => { if (!ok) mal++; console.log(`  ${ok ? 'ok  ' : 'RATÉ'}  ${quoi}${detail ? '  — ' + detail : ''}`); };
// UNE FEUILLE OÙ IL Y A CE QU'ON VEUT MESURER : deux aires en cm² et un angle.
const f = await s.page.evaluate(async () => {
    const { faireUneEpreuve, sujetDeLEpreuve } = await import('./js/core/automatismes.js');
    const { Shortcodes } = await import('./js/core/shortcodes.js');
    const themes = ['perimetres', 'perimetres', 'angles', 'volumes', 'durees', 'pourcentages'];
    for (let graine = 1; graine < 4000; graine++) {
        const q = sujetDeLEpreuve({ niveau: '5ème', themes, graine });
        const aires = q.filter(x => x.cases === 1 && /^\d+\s*cm²$/.test(x.reponse));
        if (aires.length < 2 || !q.some(x => x.cases === 1 && /°$/.test(x.reponse))) continue;
        return { lien: Shortcodes.shareUrl(faireUneEpreuve({ niveau: '5ème', themes, graine })),
            q: q.map(x => ({ cases: x.cases, reponse: x.reponse })) };
    }
    return null;
});
dit(!!f, 'une feuille avec deux aires et un angle', f && f.q.map(x => x.reponse).join(' | '));
await s.page.goto(f.lien);
await s.page.click('#btn-run-begin', { timeout: 15000 });
await s.page.waitForSelector('#game-layer .au-feuille', { timeout: 15000 });
const aires = f.q.map((x, i) => i).filter(i => /cm²$/.test(f.q[i].reponse) && f.q[i].cases === 1);
const angle = f.q.findIndex(x => /°$/.test(x.reponse) && x.cases === 1);
const nombre = (i) => f.q[i].reponse.replace(/[^\d,]/g, '');
const taper = (i, t) => s.page.fill(`#game-layer [data-champ="${i}"]`, t);
await taper(aires[0], `${nombre(aires[0])} cm2`);
await taper(aires[1], `${nombre(aires[1])} cm`);
await taper(angle, `${nombre(angle)}°`);
await s.page.click('#game-layer [data-rendre]');
await s.page.click('#game-layer [data-rendre]');
await s.page.waitForSelector('#game-layer .au-corrige--faux', { timeout: 8000 });
const lu = (i) => s.page.$eval(`#game-layer [data-corrige="${i}"]`, e => e.innerText.replace(/\s+/g, ' '));
dit(/Juste/.test(await lu(aires[0])), `« ${nombre(aires[0])} cm2 » pour une aire est juste`, await lu(aires[0]));
dit(/^✗/.test(await lu(aires[1])) && /pas l'unité/.test(await lu(aires[1])), `« ${nombre(aires[1])} cm » pour une aire est refusé, et l'on dit pourquoi`, await lu(aires[1]));
dit(/Juste/.test(await lu(angle)), `« ${nombre(angle)}° » pour un angle est juste`, await lu(angle));
await s.page.locator(`#game-layer [data-q="${aires[1]}"]`).scrollIntoViewIfNeeded();
await s.page.screenshot({ path: 'tools/tmp/unite-automatismes.png' });
dit(!s.erreurs.length && !s.fenetresNatives.length, 'erreurs de page et fenêtres natives : 0', s.erreurs.slice(0, 2).join(' | '));
await s.fermer();
console.log(mal ? `\n${mal} RATÉ(S)` : '\nTOUT TIENT');
process.exit(mal ? 1 : 0);

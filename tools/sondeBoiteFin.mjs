// UNE PARTIE DE BOÎTE À JEUX FINIT, ET SON SCORE SE GARDE — remarque 254.
//
// Trouvé en route, le 23 décembre : dans une boîte, un exercice à questions
// restait à « 0 / 3 » après quatre bonnes réponses, ne finissait jamais, et son
// meilleur score valait zéro. La sonde ouvre une vraie boîte par son lien, joue
// et lit ce que la tuile annonce.
//
//   node tools/sondeBoiteFin.mjs
import { ouvrirSonde } from './sonde.mjs';

const s = await ouvrirSonde({ largeur: 1000, hauteur: 900 });
let rates = 0;
const dire = (q, ok, d = '') => { if (!ok) rates++; console.log(`  ${ok ? '✓' : '✗'} ${q}${d ? ' — ' + d : ''}`); };
await s.page.goto(await s.page.evaluate(async () => {
    const { Shortcodes } = await import('./js/core/shortcodes.js');
    const { faireUneBoite } = await import('./js/core/boite.js');
    return Shortcodes.shareUrl(faireUneBoite({ nom: 'Mes jeux', exercices: [{ id: 'calc-add', nbItems: 3 }, { id: 'num-rang', nbItems: 3 }] }));
}));
await s.page.waitForSelector('[data-jouer]', { timeout: 10000 });
// Au second jeu, une erreur au milieu : la boîte laisse recommencer la question,
// donc une réponse de plus pour trois questions.
for (const [rang, erreur] of [[0, -1], [1, 1]]) {
    await s.page.locator('[data-jouer]').nth(rang).click();
    await s.page.waitForTimeout(1200);
    const r = await s.faireLaSeance({ juste: (i) => i !== erreur, plafondMs: 12000 });
    const traverses = Object.keys(r.ecrans).join(', ');
    dire(`jeu ${rang + 1} : la partie finit, et ramène à la boîte`, /Terminer/.test(traverses) && !/Réessayer/.test(traverses) && await s.seVoit('[data-jouer]'), traverses);
    dire('… sans passer par un bilan', !/bilan/i.test(traverses));
}
const tuiles = await s.page.evaluate(() => (document.querySelector('#boite-layer') || document.body).innerText.replace(/\s+/g, ' '));
dire('le meilleur score est sur chaque tuile', /meilleur 3 sur 3/.test(tuiles) && /meilleur 2 sur 3/.test(tuiles), tuiles.slice(80, 260));
dire('aucune erreur de page', !s.erreurs.length && !s.fenetresNatives.length, [...s.erreurs, ...s.fenetresNatives].join(' | '));
await s.fermer();
console.log(rates ? `✗ ${rates} défaut(s)` : '✓ TOUT Y EST');
process.exit(rates ? 1 : 0);

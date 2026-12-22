// LE MÊME EXERCICE DEUX FOIS DANS UNE BOÎTE À JEUX, chacun avec ses réglages.
//
//   node tools/sondeBoiteDoublons.mjs [largeur]      ≈ 20 s
//
// Avant la remarque 252, les deux tuiles lançaient la première.

import { attendreVrai, ouvrirSonde } from './sonde.mjs';

const L = Number(process.argv[2]) || 1280;
const s = await ouvrirSonde({ largeur: L, hauteur: 900 });
let mal = 0;
const dit = (ok, quoi, detail = '') => { if (!ok) mal++; console.log(`  ${ok ? 'ok  ' : 'RATÉ'}  ${quoi}${detail ? '  — ' + detail : ''}`); };
const lien = await s.page.evaluate(async () => {
    const { faireUneBoite } = await import('./js/core/boite.js');
    const { Shortcodes } = await import('./js/core/shortcodes.js');
    const P = (marche, nbItems) => ({ id: 'geo-pythagore', overrides: { marches: [marche] }, nbItems });
    return Shortcodes.shareUrl(faireUneBoite({ nom: 'Pythagore à la carte', exercices: [P('1', 4), P('3', 6), 'calc-add',
        { id: 'calc-sudoku', overrides: { taille: 4 } }, { id: 'calc-sudoku', overrides: { taille: 9 } }] }));
});
await s.page.goto(lien);
await s.page.waitForSelector('.bj-jeu');
const tuiles = await s.page.$$eval('.bj-jeu', l => l.map(t => [t.dataset.exo, (t.querySelector('.bj-jeu-distinction') || {}).textContent || '']));
dit(JSON.stringify(tuiles.map(t => t[1])) === JSON.stringify(['Montrer l’hypoténuse', 'Écrire l’égalité', '', '4 × 4', '9 × 9']), 'chaque tuile dit ce qui la distingue', tuiles.map(t => t[1] || '·').join(' | '));
await s.page.screenshot({ path: `tools/tmp/boite-doublons-${L}.png` });

// ON ATTEND LE NOMBRE DE QUESTIONS DU BON JEU : la couche garde l'ancien
// dessin quelques instants, et l'on fermait la partie avant qu'elle commence.
const jouer = async (clef, n, mot) => {
    await s.page.click(`[data-jouer="${clef}"]`);
    const vu = await attendreVrai(s.page, ([n, mot]) => {
        const t = document.getElementById('game-layer').innerText.replace(/\s+/g, ' ');
        // Au téléphone, le compteur dit « 0 / 4 » tout court.
        return t.includes(`0 / ${n}`) && t.includes(mot) ? t.slice(0, 160) : '';
    }, [n, mot], 12000);
    await s.page.evaluate(() => document.getElementById('btn-close-game').click());
    await s.page.waitForSelector('.bj-jeu', { timeout: 8000 });
    return vu || '';
};
const a = await jouer('geo-pythagore', 4, 'hypoténuse'), b = await jouer('geo-pythagore#2', 6, 'égalité');
dit(!!a, 'la première lance ses 4 questions sur l\'hypoténuse', a.slice(0, 90));
dit(!!b, 'la seconde lance LES SIENNES, 6 sur l\'égalité', b.slice(0, 90));

// LA ROUE DE LA SECONDE NE TOUCHE PAS LA PREMIÈRE.
await s.page.click('[data-roue="calc-sudoku#2"]');
dit(/9 × 9/.test(await s.page.textContent('.bj-feuille .bj-jeu-distinction')), 'la roue dit de quelle tuile elle parle');
await s.page.locator('.bj-feuille .bj-choix', { hasText: 'Courte' }).click();
await s.page.locator('.bj-feuille .bj-choix', { hasText: '6 × 6' }).click();
await s.page.click('.bj-feuille-fermer');
const apres = await s.page.$$eval('.bj-jeu[data-exo^="calc-sudoku"]', l => l.map(t => t.querySelector('.bj-jeu-corps').innerText.replace(/\s+/g, ' ')));
dit(/4 × 4/.test(apres[0]) && /6 × 6/.test(apres[1]) && !/9 × 9/.test(apres[1]) && apres[1].split('6 × 6').length === 2,
    'la tuile suit la taille choisie, et ne la dit qu\'une fois', apres.join(' | '));
const m = await s.page.evaluate(() => {
    const k = Object.keys(localStorage).find(x => x.startsWith('mathbox-boite-'));
    return JSON.parse(localStorage.getItem(k)).jeux;
});
dit(m['calc-sudoku#2'] && m['calc-sudoku#2'].reglages.__longueur === 'courte' && !m['calc-sudoku'], 'un réglage changé reste à sa tuile', Object.keys(m).join(', '));
dit(m['geo-pythagore'].parties === 1 && m['geo-pythagore#2'].parties === 1, 'et chacune compte ses parties');
dit(!s.erreurs.length && !s.fenetresNatives.length, 'erreurs de page et fenêtres natives : 0', s.erreurs.slice(0, 2).join(' | '));
await s.fermer();
console.log(mal ? `\n${mal} RATÉ(S)` : '\nTOUT TIENT');
process.exit(mal ? 1 : 0);

// PRISMA : LA PRÉSENTATION ET LE NOMBRE DE PROPOSITIONS, RÉGLÉS PAR LE PROFESSEUR (remarque 144).
//
// Rémy : « il faudrait pour prima que je puisse définir le nombre de
// possibilités le nombre de gems dans les paramètres », « et aussi le mode
// (pont calcul, arc celeste...) avec un apercu ».
//
//   node tools/reglagesPrisma.mjs
//
// 1 · CHEZ LE PROFESSEUR, dans Préparer : l'étape PRISMA ouverte, le menu
//     « Présentation des propositions » montre un aperçu qui SUIT le choix ;
//     « L'élève choisit » le cache.
// 2 · DANS LE JEU, présentation « Arc Céleste » et 4 propositions imposées : le
//     jeu les prend, et l'élève ne voit plus les sélecteurs.

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

let rouges = 0;
const dire = (ok, quoi, detail = '') => {
    console.log(`  ${ok ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
    if (!ok) rouges++;
};

const s = await ouvrirSonde({ largeur: 1280, hauteur: 860 });
try {
    await s.identifier();

    // ── 1 · LE PANNEAU DE L'ÉTAPE ──────────────────────────────────────────
    console.log('\n── 1 · DANS PRÉPARER, L\'ÉTAPE PRISMA ──');
    await s.poserParcours(['calc-prisma']);
    await dormir(600);
    await s.cliquer('.path-step', 'la rangée de l\'étape PRISMA');
    // LA RANGÉE DÉPLIE SES GESTES ; C'EST « Réglages » QUI OUVRE LE PANNEAU.
    await s.page.locator('.path-step button', { hasText: 'Réglages' }).first().click();
    await s.page.waitForSelector('select[data-param="presentation"]', { timeout: 10000 });
    await s.doitEtreUnique('select[data-param="presentation"]', 'le menu de la présentation');
    const apercu = () => s.page.evaluate(() => {
        const img = document.querySelector('img.cfg-vignette[data-apercu-de="presentation"]');
        return img ? { cache: img.hidden, src: (img.getAttribute('src') || '').split('/').pop(),
            charge: img.complete && img.naturalWidth > 0, large: Math.round(img.getBoundingClientRect().width) } : null;
    });
    const a0 = await apercu();
    console.log('   au départ :', JSON.stringify(a0));
    dire(!!a0 && a0.cache, 'sur « L\'élève choisit », pas d\'aperçu');
    await s.page.selectOption('select[data-param="presentation"]', 'arc');
    await dormir(700);
    const a1 = await apercu();
    console.log('   « Arc Céleste » :', JSON.stringify(a1));
    dire(!!a1 && !a1.cache && a1.src === 'arc.jpg' && a1.charge, 'l\'aperçu montre l\'Arc Céleste, et l\'image est chargée');
    await s.page.selectOption('select[data-param="presentation"]', 'bridges');
    await dormir(700);
    const a2 = await apercu();
    dire(!!a2 && a2.src === 'bridges.jpg' && a2.charge, 'il suit le menu : Ponts Calcul', JSON.stringify(a2));
    dire(await s.page.$('select[data-param="propositions"]') !== null, 'le nombre de propositions est réglable aussi');
    await s.photo('.cfg-field:has(select[data-param="presentation"])', 'tools/tmp/prisma-reglage.png', 8).catch(() => {});

    // ── 2 · DANS LE JEU, RÉGLÉ ─────────────────────────────────────────────
    console.log('\n── 2 · LE JEU, « Arc Céleste » ET 4 PROPOSITIONS IMPOSÉS ──');
    const rate = await s.ouvrirExercice('calc-prisma', { presentation: 'arc', propositions: '4' }, { questions: 2 });
    if (rate) throw new Error(`ouverture : ${rate}`);
    await s.page.waitForFunction(() => {
        const h = document.querySelector('.pr-hote');
        return !!(h && h.jeuPrisma && h.jeuPrisma.app);
    }, null, { timeout: 30000 });
    await dormir(1500);
    const jeu = await s.page.evaluate(() => {
        const h = document.querySelector('.pr-hote');
        const a = h.jeuPrisma.app;
        const r = h.shadowRoot;
        const vu = (sel) => { const e = r.querySelector(sel); if (!e) return null; const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
        return { style: a.answerDisplayStyle, nombre: a.choiceCountMode,
            selecteurStyle: vu('#menu-style-selector'), selecteurNombre: vu('#menu-count-selector') };
    });
    console.log('   ', JSON.stringify(jeu));
    dire(jeu.style === 'arc', 'le jeu prend l\'Arc Céleste');
    dire(jeu.nombre === '4', 'et 4 propositions');
    dire(jeu.selecteurStyle === false && jeu.selecteurNombre === false, 'l\'élève ne voit plus les sélecteurs sur l\'accueil');

    console.log(`\nerreurs de page : ${s.erreurs.length} · fenêtres natives : ${s.fenetresNatives.length}`);
    rouges += s.erreurs.length + s.fenetresNatives.length;
    for (const e of s.erreurs.slice(0, 3)) console.log('  !', e);
} finally {
    await s.fermer();
}
console.log(rouges === 0 ? '\nPRISMA SE RÈGLE, ET L\'APERÇU SUIT.' : `\n${rouges} POINT(S) ROUGE(S).`);
process.exit(rouges === 0 ? 0 : 1);

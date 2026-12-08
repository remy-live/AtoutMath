// LES ZÉROS AJOUTÉS ET LA LOUPE QU'ON SORT — mesurés en jouant.
//
//   node tools/axesZerosEtLoupe.mjs
//
// Remarques 122 et 127 (Rémy, 8 décembre). Ce qui est exigé :
//   · « Graduer un axe » aux centièmes : les zéros sont dans le dessin mais
//     cachés ; une erreur les montre (« 3,5 » → « 3,50 ») ; une question
//     neuve les recache ; trente secondes d'attente les montrent seules ;
//   · « Pose la Loupe » : les zéros du verre apparaissent après une erreur ;
//   · « L'Axe au Centième », au téléphone et au poste : la loupe sort, se
//     centre sur la droite, grossit (24 px entre deux petits traits), ne
//     double pas les cases du pavé, se tire, va où l'on touche la droite,
//     montre l'axe qu'on fait glisser dessous, RESTE SORTIE à la question
//     suivante, et se range.
// Photos : tools/tmp/zl-*.png

import { ouvrirSonde } from './sonde.mjs';

const dormir = (ms) => new Promise(r => setTimeout(r, ms));
const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};
const zeros = (s) => s.page.evaluate(() => {
    const z = [...document.querySelectorAll('#game-layer .ax-zero')].filter(x => !x.closest('.lv-verre'));
    return { tous: z.length, vus: z.filter(x => getComputedStyle(x).display !== 'none').length,
        textes: [...document.querySelectorAll('#game-layer .ax-nb')].map(t => t.textContent) };
});
/** Remplit toutes les cases de « 1 » et valide : une réponse fausse. */
const repondreFaux = async (s) => {
    const n = await s.page.evaluate(() => Math.max(1, document.querySelectorAll('#game-layer [data-trou]').length));
    for (let k = 0; k < n; k++) {
        await s.page.click('#game-layer .numpad-key[data-key="1"]');
        await s.page.click('#game-layer [data-validate]');
    }
    await dormir(600);
};
const fermerLaCorrection = async (s) => {
    const b = await s.page.$('.fb-close');
    if (b) { await b.click(); await dormir(500); }
};
const verre = (s) => s.page.evaluate(() => {
    const v = document.querySelector('.lv-verre');
    if (!v) return null;
    const b = v.getBoundingClientRect();
    const ax = document.querySelector('.figure-wrap--cent .ax-axe').getBoundingClientRect();
    const petits = [...v.querySelectorAll('.cent-petit')].map(x => x.getBoundingClientRect().left)
        .filter(x => x > b.left && x < b.right).sort((a, c) => a - c);
    const copie = v.querySelector('.lv-copie');
    return { gauche: Math.round(b.left), milieu: Math.round(b.top + b.height / 2),
        axe: Math.round(ax.top + ax.height / 2),
        ecart: petits.length > 1 ? +(petits[1] - petits[0]).toFixed(1) : 0,
        decalage: copie ? copie.style.transform : '',
        trous: document.querySelectorAll('#game-layer [data-trou]').length,
        bouton: (document.querySelector('[data-loupe]') || {}).textContent };
});

const s = await ouvrirSonde({ largeur: 390, hauteur: 844 });
try {
    await s.identifier();

    console.log('\n« Graduer un axe », aux centièmes (390 × 844) :');
    await s.ouvrirExercice('num-graduer-axe', { marches: ['centiemes'] });
    let z = await zeros(s);
    exiger(z.tous === 2 && z.vus === 0, 'au départ, les zéros sont là et cachés', JSON.stringify(z));
    await repondreFaux(s);
    z = await zeros(s);
    exiger(z.vus === 2 && z.textes.every(t => /,\d{2}$/.test(t)), 'après une erreur, « 3,5 » devient « 3,50 »', JSON.stringify(z.textes));
    const indice = await s.page.evaluate(() => (document.querySelector('.fb-message') || {}).textContent || '');
    exiger(/deux chiffres après la virgule/.test(indice), 'la correction dit le même geste', indice.replace(/\s+/g, ' ').slice(0, 140));
    await s.page.screenshot({ path: 'tools/tmp/zl-graduer-erreur.png' });
    await s.ouvrirExercice('num-graduer-axe', { marches: ['centiemes'] });
    z = await zeros(s);
    exiger(z.vus === 0, 'une question neuve les recache', JSON.stringify(z));
    await dormir(31000);
    z = await zeros(s);
    exiger(z.vus === 2, 'trente secondes sans réponse les montrent', JSON.stringify(z.textes));

    console.log('\n« Pose la Loupe » :');
    await s.ouvrirExercice('num-poser-la-loupe', {});
    z = await zeros(s);
    const lp = await s.page.evaluate(() => [...document.querySelectorAll('.lp-vue-nb .ax-zero, .lp-bout .ax-zero')].length);
    exiger(lp > 0, 'les nombres du verre portent leurs zéros cachés', `${lp}`);
    for (const c of ['1', ',', '1']) await s.page.click(`[data-touche="${c}"]`);
    await s.page.click('[data-valider]');
    await dormir(600);
    const lpVus = await s.page.evaluate(() => [...document.querySelectorAll('.lp-vue-nb .ax-zero, .lp-bout .ax-zero')]
        .filter(x => getComputedStyle(x).display !== 'none').length);
    exiger(lpVus === lp, 'après une erreur, ils apparaissent', `${lpVus}/${lp}`);
    await s.page.screenshot({ path: 'tools/tmp/zl-pose-la-loupe.png' });
    await fermerLaCorrection(s);

    for (const [l, h] of [[390, 844], [1366, 768]]) {
        console.log(`\n« L'Axe au Centième », la loupe (${l} × ${h}) :`);
        await s.page.setViewportSize({ width: l, height: h });
        await s.ouvrirExercice('num-lire-au-centieme', { marches: ['reperes'] });
        await s.doitExister('[data-loupe]');
        const trousAvant = await s.page.evaluate(() => document.querySelectorAll('#game-layer [data-trou]').length);
        await s.page.click('[data-loupe]');
        await dormir(300);
        let v = await verre(s);
        exiger(v && Math.abs(v.milieu - v.axe) <= 2, 'elle sort, centrée sur la droite', JSON.stringify(v));
        exiger(v && v.ecart >= 20 && v.ecart <= 28, 'deux petits traits à environ 24 px sous le verre', `${v && v.ecart} px`);
        exiger(v && v.trous === trousAvant, 'elle ne double pas les cases du pavé', `${v && v.trous} / ${trousAvant}`);
        exiger(v && v.bouton === 'Ranger la loupe', 'le bouton dit ce qu\'il fera', v && v.bouton);
        await s.page.screenshot({ path: `tools/tmp/zl-loupe-${l}.png` });

        const bb = await (await s.page.$('.lv-verre')).boundingBox();
        await s.page.mouse.move(bb.x + 60, bb.y + 60);
        await s.page.mouse.down();
        await s.page.mouse.move(bb.x + 120, bb.y + 60, { steps: 6 });
        await s.page.mouse.up();
        const tiree = await verre(s);
        exiger(tiree && tiree.gauche - v.gauche >= 55, 'on la tire', `${v.gauche} → ${tiree && tiree.gauche}`);

        // TOUCHER LA DROITE À CÔTÉ : le verre s'y rend.
        const cible = await s.page.evaluate(() => {
            const z = document.querySelector('.figure-wrap--cent').getBoundingClientRect();
            const ax = document.querySelector('.figure-wrap--cent .ax-axe').getBoundingClientRect();
            return { x: z.left + 30, y: ax.top + ax.height / 2 };
        });
        await s.page.mouse.click(cible.x, cible.y);
        await dormir(500);
        const touchee = await verre(s);
        exiger(touchee && touchee.gauche < tiree.gauche - 40, 'toucher la droite l\'y envoie', `${tiree.gauche} → ${touchee && touchee.gauche}`);
        // MESURÉ AVANT : touché au bord, le verre partait à −51 px, à moitié
        // hors de l'écran.
        exiger(touchee && touchee.gauche >= 0, 'même touché au bord, le verre reste dans l\'écran', `${touchee && touchee.gauche}`);

        if (l < 768) {
            // L'AXE GLISSE SOUS LE VERRE : le verre ne bouge pas, ce qu'il
            // montre change.
            await s.page.evaluate(() => { document.querySelector('.figure-wrap--cent').scrollLeft += 200; });
            await dormir(300);
            const glisse = await verre(s);
            exiger(glisse && glisse.gauche === touchee.gauche && glisse.decalage !== touchee.decalage,
                'au téléphone, l\'axe glisse sous le verre', `${touchee.decalage} → ${glisse && glisse.decalage}`);
        }

        // LA QUESTION SUIVANTE : elle reste sortie.
        await repondreFaux(s);
        await fermerLaCorrection(s);
        await repondreFaux(s);
        await fermerLaCorrection(s);
        await dormir(2200);
        const suivante = await verre(s);
        exiger(suivante && suivante.bouton === 'Ranger la loupe', 'à la question suivante, elle est encore sortie', JSON.stringify(suivante));
        // MESURÉ AVANT : au poste, posée avant la fin de la mise en page, elle
        // tombait 32 px sous la droite.
        exiger(suivante && Math.abs(suivante.milieu - suivante.axe) <= 2, '… et encore centrée sur la droite', `${suivante && suivante.milieu} / ${suivante && suivante.axe}`);

        await s.page.click('.lv-ranger');
        await dormir(200);
        const rangee = await s.page.evaluate(() => ({ verres: document.querySelectorAll('.lv-verre').length,
            bouton: (document.querySelector('[data-loupe]') || {}).textContent }));
        exiger(rangee.verres === 0 && /Sortir/.test(rangee.bouton), 'le ✕ la range', JSON.stringify(rangee));
        const deborde = await s.page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        exiger(deborde <= 0, 'la page ne déborde pas', `${deborde} px`);
    }
    exiger(!s.erreurs.length, 'erreurs de page : 0', s.erreurs.join(' | '));
    exiger(!s.fenetresNatives.length, 'aucune fenêtre native');
} finally {
    await s.fermer();
}
if (echecs.length) { console.log(`\nÉCHEC : ${echecs.length}`); process.exit(1); }
console.log('\nLES ZÉROS ET LA LOUPE SONT LÀ OÙ ON LES ATTEND.');

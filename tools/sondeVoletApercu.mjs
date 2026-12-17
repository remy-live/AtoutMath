// LE VOLET D'APERÇU DE « PRÉPARER », AU NAVIGATEUR (remarque 211)
// node tools/sondeVoletApercu.mjs [1440|768|390]
// « Aperçu » ouvre « Le parcours » (la frise de ce que l'élève vivra) ; ouvrir
// une étape bascule sur « L'étape » ; « Voir cette étape » lance l'aperçu ;
// « Mode et barème » et « Fiche PDF » ouvrent leurs fenêtres ; la croix referme.
import { ouvrirSonde } from './sonde.mjs';
const largeur = Number(process.argv[2] || 1440);
const s = await ouvrirSonde({ largeur, hauteur: largeur < 500 ? 844 : 900 });
const p = s.page;
const fenetre = () => [...document.querySelectorAll('.modal-overlay')]
    .filter(m => getComputedStyle(m).display !== 'none' && m.getBoundingClientRect().width > 0)
    .map(m => (m.querySelector('h2, h3') || m).textContent.trim().replace(/\s+/g, ' ').slice(0, 40));
try {
    await s.identifier();
    await s.poserParcours(['calc-add', 'num-rang', 'calc-sub']);
    await p.click('#btn-test-sequence');
    await p.waitForTimeout(450);   // le volet glisse en 0,3 s sous 1 024 px
    await s.doitSeVoir('[data-volet-jouer]');
    console.log('le parcours :', (await p.textContent('.volet-corps')).replace(/\s+/g, ' ').trim().slice(0, 160));
    await p.screenshot({ path: `tools/tmp/volet-parcours-${largeur}.png` });
    await p.click('[data-volet-clic="btn-path-policy"]');
    await p.waitForFunction(() => [...document.querySelectorAll('.modal-overlay')].some(m => getComputedStyle(m).display !== 'none' && m.getBoundingClientRect().width > 0), null, { timeout: 8000 });
    console.log('Mode et barème →', (await p.evaluate(fenetre)).join(' | '));
    await p.keyboard.press('Escape'); await p.waitForTimeout(500);
    const ouvert = await p.evaluate(() => document.getElementById('builder-properties-panel').classList.contains('mob-open'));
    if (!ouvert) { await p.click('#btn-test-sequence'); await p.waitForTimeout(450); }
    await p.click('[data-volet-clic="btn-fiche-parcours"]');
    await p.waitForFunction(() => [...document.querySelectorAll('.modal-overlay')].some(m => getComputedStyle(m).display !== 'none' && m.getBoundingClientRect().width > 0), null, { timeout: 8000 });
    console.log('Fiche PDF →', (await p.evaluate(fenetre)).join(' | '));
    await p.keyboard.press('Escape'); await p.waitForTimeout(500);
    // Ouvrir une étape dans la liste : le volet passe sur « L'étape ».
    if (!(await p.evaluate(() => document.getElementById('builder-properties-panel').classList.contains('mob-open')))) { await p.click('#btn-test-sequence'); await p.waitForTimeout(450); }
    if (largeur < 1024) {
        // Sur tablette et téléphone le volet recouvre la liste : on passe par son onglet.
        await p.click('[data-volet-fermer]');
        await p.waitForTimeout(450);
    }
    await p.click('.path-step .path-step-name');
    if (largeur < 1024) await p.click('#btn-test-sequence');
    if (largeur < 1024) { await p.waitForTimeout(450); await p.click('[data-volet-onglet="etape"]'); }
    await s.doitSeVoir('[data-volet-voir]');
    console.log("l'étape :", (await p.textContent('.volet-corps')).replace(/\s+/g, ' ').trim().slice(0, 120));
    await p.screenshot({ path: `tools/tmp/volet-etape-${largeur}.png` });
    await p.click('[data-volet-appareil="mobile"]');
    console.log('appareil choisi :', await p.evaluate(() => document.querySelector('.preview-mode-btn.active')?.id));
    await p.click('[data-volet-voir]');
    await p.waitForSelector('#game-layer', { state: 'visible', timeout: 10000 });
    console.log("aperçu de l'étape lancé : oui");
    // LA TÊTE DU VOLET : le carré « › » sur la même ligne que les onglets.
    console.log('tête du volet :', JSON.stringify(await p.evaluate(() => {
        const b = document.querySelector('.volet-replier').getBoundingClientRect();
        const o = document.querySelector('.volet-onglet').getBoundingClientRect();
        const cs = getComputedStyle(document.querySelector('.volet-replier'));
        return { carre: [Math.round(b.width), Math.round(b.height)], rayon: cs.borderRadius,
            memeLigne: Math.abs((b.top + b.bottom) / 2 - (o.top + o.bottom) / 2) < 4 };
    })));
    console.log('erreurs', s.erreurs.length, s.erreurs.slice(0, 3), 'fenêtres natives', s.fenetresNatives.length);
} finally { await s.fermer(); }

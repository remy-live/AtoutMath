// LA BARRE DE PRÉPARER, AU NAVIGATEUR (remarque 210) — node tools/sondePreparerBarre.mjs [1440|390]
// Des boutons nommés ; « Donner ▾ » ouvre le lien Code Élève et la fiche PDF ;
// le menu se referme d'un clic ailleurs ; Tester lance le parcours.
import { ouvrirSonde } from './sonde.mjs';
const largeur = Number(process.argv[2] || 1440);
const s = await ouvrirSonde({ largeur, hauteur: largeur < 500 ? 844 : 900 });
const p = s.page;
try {
    await s.identifier();
    await s.poserParcours(['calc-add', 'num-rang']);
    await s.doitSeVoir('#btn-test-sequence');
    console.log('Tester dit :', (await p.textContent('#btn-test-sequence')).trim());
    console.log('cachés (doublons) :', await p.evaluate(() => ['btn-aide-outils', 'btn-open-path-browser']
        .map(id => id + '=' + document.getElementById(id).hidden).join(' ')));
    await p.click('#btn-donner-plus');
    await s.doitSeVoir('#btn-generate-code');
    await s.doitSeVoir('#btn-fiche-parcours');
    await p.screenshot({ path: `tools/tmp/preparer-donner-${largeur}.png` });
    await p.click('#btn-fiche-parcours');
    // NEUF FENÊTRES CACHÉES VIVENT DANS LA PAGE : on cherche celle qui se VOIT.
    const visible = () => [...document.querySelectorAll('.modal-overlay')]
        .filter(m => getComputedStyle(m).display !== 'none' && m.getBoundingClientRect().width > 0)
        .map(m => (m.querySelector('h2, h3') || m).textContent.trim().replace(/\s+/g, ' ').slice(0, 50));
    // UNE FONCTION, PAS UNE CHAÎNE : la CSP du site refuse d'évaluer une chaîne.
    await p.waitForFunction(() => [...document.querySelectorAll('.modal-overlay')]
        .some(m => getComputedStyle(m).display !== 'none' && m.getBoundingClientRect().width > 0), null, { timeout: 8000 });
    console.log('fiche PDF : fenêtre ouverte —', (await p.evaluate(visible)).join(' | '));
    console.log('menu refermé :', await p.evaluate(() => document.getElementById('donner-menu').hidden));
    await p.keyboard.press('Escape');
    await p.waitForTimeout(400);
    await p.click('#btn-donner-plus');
    await p.click('#btn-generate-code');
    await p.waitForTimeout(1200);
    console.log('lien Code Élève : fenêtre ouverte —', (await p.evaluate(visible)).join(' | '));
    await p.keyboard.press('Escape');
    await p.waitForTimeout(400);
    await p.click('#btn-donner-plus');
    await p.mouse.click(10, largeur < 500 ? 700 : 850);
    console.log('clic ailleurs, menu refermé :', await p.evaluate(() => document.getElementById('donner-menu').hidden));
    console.log('erreurs', s.erreurs.length, s.erreurs.slice(0, 3), 'fenêtres natives', s.fenetresNatives.length);
} finally { await s.fermer(); }

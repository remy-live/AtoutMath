// LA TABLETTE DE RÉMY, TOURNÉE, PUIS PASSÉE EN ÉLÈVE (remarque 239).
//
// Rémy, tablette en paysage : « est-ce bien pertinent d'avoir le tiroir en
// bas ? et aussi il n'y a pas la possibilité de passer en plein écran » —
// puis « je pense qu'il y a un bug lorsque je passe du mode prof au mode
// élève ».
//
// LE CHEMIN DE L'APPAREIL : ouverte en portrait (625 px, au doigt) avec un
// choix « ordinateur » mémorisé, puis tournée (1000 × 478, sa page une fois la
// barre du navigateur retirée), puis « Mes classes », puis la pastille Prof.
//
//   node tools/sondeTabletteRotation.mjs
import { ouvrirSonde } from './sonde.mjs';

const s = await ouvrirSonde({ largeur: 625, hauteur: 900, doigt: true });
const p = s.page;
const ok = (c, m, d = '') => console.log(`  ${c ? '✓' : '✗'} ${m}${d ? ' — ' + d : ''}`);
const dormir = (ms) => new Promise(r => setTimeout(r, ms));
const presentation = () => p.evaluate(() => document.body.classList.contains('mobile-view') ? 'téléphone' : 'ordinateur');

try {
    await s.identifier();
    await p.evaluate(() => localStorage.setItem('mathbox-device', 'desktop'));
    await p.reload();
    await dormir(2000);
    const portrait = await presentation();
    ok(portrait === 'téléphone', 'EN PORTRAIT (625 px), LA PRÉSENTATION TÉLÉPHONE', portrait);

    await p.setViewportSize({ width: 1000, height: 478 });
    await dormir(1500);
    const paysage = await presentation();
    ok(paysage === 'ordinateur', 'TOURNÉE EN PAYSAGE (1000 × 478) : LA PRÉSENTATION SUIT', paysage);
    const plein = await s.vu('#btn-fullscreen');
    // `s.vu` répond { voit, pourquoi, atteignable, boite } — une première
    // version lisait `visible`, et passait au vert sur un bouton caché.
    ok(plein && plein.voit === true, 'LE BOUTON PLEIN ÉCRAN EST LÀ', plein && (plein.pourquoi || 'visible'));
    await p.screenshot({ path: 'tools/tmp/tablette-tournee.png' });

    // « Mes classes », puis la pastille : l'élève ne doit plus voir la pièce du professeur.
    await s.doitEtreUnique('#top-btn-classe');
    await p.click('#top-btn-classe');
    await dormir(1500);
    const avant = await p.evaluate(() => ({ ouverte: document.body.classList.contains('classe-ouverte'),
        zone: !(document.getElementById('zone-classe') || {}).hidden }));
    ok(avant.ouverte && avant.zone, 'TÉMOIN : « MES CLASSES » EST OUVERT', JSON.stringify(avant));
    await s.doitEtreUnique('#btn-role');
    await p.click('#btn-role');
    await dormir(1500);
    const apres = await p.evaluate(() => ({ ouverte: document.body.classList.contains('classe-ouverte'),
        zone: !(document.getElementById('zone-classe') || {}).hidden,
        prof: document.body.classList.contains('teacher-mode') }));
    ok(!apres.prof && !apres.ouverte && !apres.zone,
        'PASSÉ EN ÉLÈVE : LA PIÈCE DU PROFESSEUR EST REFERMÉE', JSON.stringify(apres));

    // ET LE CHOIX « TÉLÉPHONE » MÉMORISÉ (remarque 241). Rémy, v1470 installée :
    // « il y a tjs le tiroir du bas en paysage pour la tablette ». La pastille
    // de la palette, et son 📱, sont sur l'écran de sa tablette.
    await p.evaluate(() => localStorage.setItem('mathbox-device', 'mobile'));
    await p.reload();
    await dormir(2000);
    const epingle = await presentation();
    ok(epingle === 'ordinateur', 'CHOIX « TÉLÉPHONE » MÉMORISÉ, AU DOIGT, EN PAYSAGE : DEUX COLONNES', epingle);
    await p.screenshot({ path: 'tools/tmp/tablette-mobile-memorise.png' });

    console.log('erreurs', s.erreurs.length, s.erreurs.slice(0, 3), '| fenêtres', s.fenetresNatives.length);
} finally { await s.fermer(); }

// MES CLASSES, AU NAVIGATEUR (remarque 212) — node tools/sondeMesClasses.mjs [1440|390]
// Une séance donnée, un élève qui entre : la carte de sa classe doit dire
// « ● 1 en ligne » et nommer la séance.
import { ouvrirSonde } from './sonde.mjs';
const largeur = Number(process.argv[2] || 1440);
const s = await ouvrirSonde({ largeur, hauteur: largeur < 500 ? 844 : 900 });
const p = s.page;
try {
    await s.identifier();
    console.log('avant :');
    await p.click('#top-btn-classe');
    await p.waitForSelector('.ec-carte', { timeout: 15000 });
    console.log('  ', (await p.$$eval('.ec-carte-seance', els => els.map(e => e.textContent.replace(/\s+/g, ' ').trim()))).join(' | '));
    await s.donnerUneSeance(['calc-add', 'num-rang'], { imposer: true });
    const e = await s.entrerCommeEleve();
    await p.click('#top-btn-preparer'); await p.waitForTimeout(400);
    await p.click('#top-btn-classe');
    await p.waitForSelector('.ec-carte', { timeout: 15000 });
    await p.waitForTimeout(800);
    console.log('après :');
    console.log('  ', (await p.$$eval('.ec-carte-seance', els => els.map(e => e.textContent.replace(/\s+/g, ' ').trim()))).join(' | '));
    await p.screenshot({ path: `tools/tmp/mes-classes-${largeur}.png` });
    await e.fermer();
    console.log('erreurs', s.erreurs.length, s.erreurs.slice(0, 3), 'fenêtres natives', s.fenetresNatives.length);
} finally { await s.fermer(); }

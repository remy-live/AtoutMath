// « DONNER À UNE CLASSE… ET LA METTRE EN DIRECT » (remarque 220) — node tools/sondeDonnerEnDirect.mjs
// Rémy, à la question : « oui ». On rejoue la scène qui a coûté le « C'est fermé » :
// maison fermée, rien d'imposé ; le professeur pose un parcours dans Préparer, ouvre
// « Donner à une classe », coche la classe, clique « ▶ Mettre en direct ». L'élève qui
// entre doit tomber DANS la séance.
import { ouvrirSonde } from './sonde.mjs';
const largeur = Number(process.argv[2] || 1440);
const s = await ouvrirSonde({ largeur, hauteur: 1000 });
const p = s.page;
try {
  await s.identifier();
  await p.evaluate(async () => {
    const m = await import('./js/core/espaceProf.js');
    const classes = await m.mesClasses?.();
    const id = (classes && (classes.classes || classes)[0] || {}).id;
    await m.imposerLaSeance(id, '');
    await m.fermerHorsSeance(id, true);
  });
  const e = await s.entrerCommeEleve();
  await e.page.waitForTimeout(3000);
  console.log('élève avant :', ((await e.page.textContent('body')).match(/C'est fermé pour le moment/) || ['ouvert ?'])[0]);
  await s.poserParcours(['calc-add', 'num-rang']);
  await s.doitExister('#btn-donner-classe');
  await p.evaluate(() => document.getElementById('btn-donner-classe').click());
  await p.waitForSelector('[data-donner]', { timeout: 15000 });
  await p.locator('[data-donner]').first().check();
  await p.waitForSelector('[data-en-direct]', { timeout: 15000 });
  await s.doitSeVoir('[data-en-direct]');
  console.log('toast :', await p.evaluate(() => [...document.querySelectorAll('.toast, [class*=toast]')].map(t => t.textContent.trim()).filter(Boolean).slice(-1)[0] || ''));
  await s.photo('#builder-properties-panel', `tools/tmp/donner-en-direct-${largeur}.png`);
  await p.click('[data-en-direct]');
  await p.waitForSelector('.pc-direct', { timeout: 15000 });
  console.log("ligne après :", (await p.locator(".pc-classe").first().innerText()).replace(/\s+/g, ' '));
  await s.photo('#builder-properties-panel', `tools/tmp/donner-en-direct-apres-${largeur}.png`);
  await e.page.reload(); await e.page.waitForTimeout(5000);
  const corps = await e.page.textContent('body');
  console.log('écran élève :', (await e.page.innerText('body')).replace(/\s+/g, ' ').slice(0, 200));
  console.log('élève après :', /C'est fermé pour le moment/.test(corps) ? 'C\'EST FERMÉ' : 'entre',
    '| question :', await e.page.locator('.game-question').count());
  await e.fermer();
  console.log('erreurs', s.erreurs.length, s.erreurs.slice(0, 3), 'fenêtres', s.fenetresNatives.length);
} finally { await s.fermer(); }

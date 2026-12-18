// LE TUTORIEL DU PLATEAU ENVOYÉ À LA CLASSE (remarque 228). Rémy : « tu me
// rajoutes juste une option lancer le tutoriel pour le jeu ». Le professeur
// clique « 📘 Lancer le tutoriel » ; l'élève, entré par sa porte, reçoit la
// leçon pas à pas ; puis « Lancer à la classe » la referme et ouvre la partie.
import { ouvrirSonde } from './sonde.mjs';
const s = await ouvrirSonde({ largeur: 1440, hauteur: 900 });
const p = s.page;
const pilote = async () => {
  await p.click('#top-btn-classe');
  await p.waitForSelector('.ec-carte[data-ouvrir]', { timeout: 20000 });
  await p.locator('.ec-carte[data-ouvrir]').first().click();
  await p.locator('[data-outil="jeux"]').first().click();
  await p.locator('[data-outil="plateau"]').first().click();
  await p.waitForSelector('[data-plateau-go]', { timeout: 15000 });
};
try {
  await s.identifier();
  await s.donnerUneSeance(['calc-add'], { imposer: true });
  const e = await s.entrerCommeEleve();
  await pilote();
  await s.doitEtreUnique('[data-plateau-lecon]');
  await p.click('[data-plateau-lecon]');
  await p.waitForTimeout(1500);
  console.log('professeur lit :', (await p.locator('[data-plateau-go]').locator('xpath=ancestor::*[contains(@class,"ec-pilote")][1]').innerText()).replace(/\s+/g, ' ').match(/Tutoriel[^.]*\./)?.[0]);
  await p.screenshot({ path: 'tools/tmp/tuto-prof.png' });
  const t0 = Date.now();
  await e.page.waitForSelector('.pde-voile', { timeout: 45000 });
  console.log('l\'élève a la leçon après', Math.round((Date.now() - t0) / 1000), 's :',
    (await e.page.locator('.pde-voile').innerText()).replace(/\s+/g, ' ').slice(0, 110));
  await e.page.screenshot({ path: 'tools/tmp/tuto-eleve.png' });
  await p.waitForSelector('[data-plateau-lecon-stop]', { timeout: 20000 });
  console.log('bouton « Fermer le tutoriel » chez le professeur : oui');
  await p.click('[data-plateau-go]');
  const t1 = Date.now();
  await e.page.waitForSelector('.pdn-voile:not(.pde-voile)', { timeout: 60000 });
  console.log('la partie s\'ouvre après', Math.round((Date.now() - t1) / 1000), 's ; leçon encore là :', await e.page.locator('.pde-voile').count());
  await e.page.screenshot({ path: 'tools/tmp/tuto-partie.png' });
  console.log('erreurs prof', s.erreurs.length, s.erreurs.slice(0, 3), '| fenêtres', s.fenetresNatives.length);
  await e.fermer();
} finally { await s.fermer(); }

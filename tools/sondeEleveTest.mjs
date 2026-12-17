// L'ÉLÈVE TEST (remarque 227), par le geste du professeur : « 👁 Voir comme un
// élève » → écran flottant, plein écran, fenêtre. On regarde ce que voit
// l'élève test, que l'écran flottant se déplace et RESTE quand on change de
// page, que le professeur reste professeur, et que le direct marque l'élève
// test sans le compter.
import { ouvrirSonde } from './sonde.mjs';
const s = await ouvrirSonde({ largeur: 1440, hauteur: 900 });
const p = s.page;
const role = (page) => page.evaluate(async () => {
  const { jetonProf } = await import('./js/core/verrouProf.js');
  return !!jetonProf();
});
const dansLeCadre = async () => {
  const f = p.frameLocator('#evt .evt-cadre');
  await p.waitForTimeout(6500);
  return (await f.locator('body').innerText().catch(() => '?')).replace(/\s+/g, ' ').slice(0, 120);
};
try {
  await s.identifier();
  await s.donnerUneSeance(['calc-add'], { imposer: true, nom: 'Les relatifs' });
  await p.click('#top-btn-classe');
  await p.waitForSelector('.ec-carte[data-ouvrir]', { timeout: 20000 });
  await p.locator('.ec-carte[data-ouvrir]').first().click();
  await p.waitForSelector('.ec-voir-eleve > summary', { timeout: 20000 });
  await s.doitEtreUnique('.ec-voir-eleve > summary');
  await p.click('.ec-voir-eleve > summary');
  await p.click('[data-eleve-test="flottant"]');
  await p.waitForSelector('#evt .evt-cadre', { timeout: 15000 });
  console.log('flottant — l\'élève voit :', await dansLeCadre());
  const avant = await p.locator('#evt').boundingBox();
  const tete = await p.locator('#evt .evt-titre').boundingBox();
  await p.mouse.move(tete.x + 20, tete.y + 10); await p.mouse.down();
  await p.mouse.move(tete.x - 380, tete.y + 60, { steps: 8 }); await p.mouse.up();
  const apres = await p.locator('#evt').boundingBox();
  console.log('déplacé :', Math.round(avant.x), '→', Math.round(apres.x), '| taille', Math.round(apres.width), '×', Math.round(apres.height));
  await s.photo('body', 'tools/tmp/eleve-test-flottant.png').catch(() => {});
  // IL RESTE QUAND ON CHANGE DE PAGE
  await p.click('#top-btn-preparer');
  await p.waitForTimeout(1000);
  console.log('dans Préparer, l\'écran est toujours là :', await s.seVoit('#evt'));
  // PLEIN ÉCRAN
  await p.click('#evt [data-evt="plein"]');
  await p.waitForSelector('#evt.evt--plein', { timeout: 10000 });
  const pl = await p.locator('#evt').boundingBox();
  console.log('plein écran :', Math.round(pl.width), '×', Math.round(pl.height), '| l\'élève voit :', (await dansLeCadre()).slice(0, 60));
  await p.click('#evt [data-evt="fermer"]');
  console.log('fermé :', await p.locator('#evt').count() === 0);
  // NOUVELLE FENÊTRE
  await p.click('#top-btn-classe');
  await p.waitForSelector('.ec-voir-eleve > summary', { timeout: 20000 }).catch(() => {});
  if (!(await p.locator('.ec-voir-eleve > summary').count())) { await p.locator('.ec-carte[data-ouvrir]').first().click(); await p.waitForSelector('.ec-voir-eleve > summary'); }
  await p.click('.ec-voir-eleve > summary');
  const [fen] = await Promise.all([p.context().waitForEvent('page'), p.click('[data-eleve-test="fenetre"]')]);
  await fen.waitForTimeout(7000);
  console.log('fenêtre — adresse :', fen.url().replace(/^.*index\.html/, ''), '| voit :', (await fen.innerText('body')).replace(/\s+/g, ' ').slice(0, 60));
  await p.reload(); await p.waitForFunction(() => window.__atoutmathPret === true, { timeout: 30000 });
  console.log('le professeur après tout cela, rechargé :', (await role(p)) ? 'professeur' : 'PLUS PROFESSEUR');
  console.log('erreurs', s.erreurs.length, s.erreurs.slice(0, 4), 'fenêtres', s.fenetresNatives.length);
} finally { await s.fermer(); }

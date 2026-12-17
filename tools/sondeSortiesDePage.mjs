// LES SORTIES DE PAGE (remarque 225), de bout en bout : le professeur donne une
// séance avec « Me prévenir quand l'élève change d'onglet », l'élève entre par
// sa porte, est prévenu, quitte l'onglet trois secondes, revient — et le direct
// du professeur le dit. Puis la même séance SANS l'option : rien ne s'écrit.
import { ouvrirSonde } from './sonde.mjs';
const s = await ouvrirSonde({ largeur: 1440, hauteur: 900 });
const p = s.page;
async function essai(avecOption) {
  await s.donnerUneSeance(['calc-add'], { imposer: true, nom: avecOption ? 'Surveillée' : 'Libre',
    politique: { mode: 'entrainement', surveillerOnglet: avecOption } });
  const e = await s.entrerCommeEleve();
  const ep = e.page;
  await ep.waitForTimeout(3000);
  const carte = (await ep.innerText('body')).replace(/\s+/g, ' ');
  console.log(avecOption ? 'AVEC' : 'SANS', '— la carte de la séance le dit :', /signalé au professeur/.test(carte) ? 'oui' : 'non');
  await ep.click('.world-map-play');
  await ep.waitForTimeout(2500);
  const avis = await ep.locator('[data-sorties-compris]').count();
  console.log('   avertissement au départ :', avis ? '« ' + (await ep.locator('.sorties-avis').innerText()) + ' »' : 'aucun');
  if (avis && avecOption) await ep.screenshot({ path: 'tools/tmp/sorties-avis.png' });
  if (avis) await ep.click('[data-sorties-compris]');
  // UNE SORTIE, COMME LA DIT LE NAVIGATEUR D'UNE TABLETTE. Mesuré : sans
  // écran, un autre onglet passé devant laisse celui-ci « visible » — le
  // navigateur ne cache rien. On annonce donc ce qu'il annoncerait.
  const cacher = (h) => ep.evaluate((h) => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (h ? 'hidden' : 'visible') });
    document.dispatchEvent(new Event('visibilitychange'));
  }, h);
  await cacher(true); await ep.waitForTimeout(3200); await cacher(false);
  // et une trop courte, qui ne compte pas
  await cacher(true); await ep.waitForTimeout(600); await cacher(false);
  // le journal part au serveur
  await ep.evaluate(async () => { const m = await import('./js/core/sync.js'); await m.syncNow({ silent: true }); });
  await ep.waitForTimeout(6000);
  const evts = await ep.evaluate(async () => { const { journal } = await import('./js/core/journal.js'); return journal.all().filter(x => x.type === 'sortie_page').map(x => x.payload.ms); });
  console.log('   sorties au journal (ms) :', evts);
  // le direct
  await p.click('#top-btn-classe');
  await p.waitForSelector('[data-ouvrir]', { timeout: 20000 });
  await p.locator('[data-ouvrir]').first().click();
  await p.waitForSelector('[data-onglet="direct"]', { timeout: 20000 });
  await p.click('[data-onglet="direct"]');
  await p.waitForTimeout(4000);
  const marques = await p.locator('.ec-sorties').evaluateAll(xs => xs.map(x => `${x.textContent.trim()} | ${x.title}`));
  console.log('   le direct :', marques.length ? marques : 'aucune marque');
  if (avecOption && marques.length) {
    const rang = p.locator('.ec-sorties').first().locator('xpath=ancestor::*[contains(@class,"ec-rang") or self::tr][1]');
    await rang.screenshot({ path: 'tools/tmp/sorties-marque.png' }).catch(() => {});
  }
  await p.click('[data-retour]').catch(() => {});
  await e.fermer();
}
try {
  await s.identifier();
  await essai(true);
  await essai(false);
  console.log('erreurs', s.erreurs.length, s.erreurs.slice(0, 3), 'fenêtres', s.fenetresNatives.length);
} finally { await s.fermer(); }

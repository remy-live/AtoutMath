// LA GRILLE RÉDUITE DE LA TABLETTE (remarque 214) — node tools/sondeGrilleReduite.mjs [768]
// Une séance de six étapes ; un élève commence ; le professeur ouvre le direct
// à 768 px : trois colonnes seulement, « Étapes 1 à 3 sur 6 », et « › » fait
// glisser d'une étape. Au poste (1440), les six.
import { ouvrirSonde } from './sonde.mjs';
const largeur = Number(process.argv[2] || 768);
const s = await ouvrirSonde({ largeur, hauteur: 900 });
const p = s.page;
try {
  await s.identifier();
  await s.donnerUneSeance(['calc-add', 'num-rang', 'calc-sub', 'calc-prio', 'calc-division'], { imposer: true });
  const e = await s.entrerCommeEleve();
  console.log('élève :', JSON.stringify((({ fin, questions, ecran }) => ({ fin, questions, ecran }))(await e.faireLaSeance({ questions: 2 }))));
  await p.waitForFunction(() => !document.getElementById('top-btn-direct').hidden, null, { timeout: 25000 });
  await p.click('#top-btn-direct');
  await p.waitForSelector('.grd-cadre', { timeout: 30000 }).catch(async () => { console.log('PAS DE GRILLE :', (await p.textContent('#zone-classe')).replace(/\s+/g, ' ').slice(0, 600)); throw new Error('pas de grille'); });
  const lire = () => p.evaluate(() => ({
      colonnes: document.querySelectorAll('.grd-table thead .grd-col').length,
      glisse: (document.querySelector('.grd-glisse span') || {}).textContent || '(pas de flèches)',
      tetes: [...document.querySelectorAll('.grd-table thead .grd-col b')].map(b => b.textContent).join(',') }));
  console.log('au départ :', JSON.stringify(await lire()));
  await p.screenshot({ path: `tools/tmp/grille-reduite-${largeur}.png` });
  if (await p.$('[data-grd-glisser="1"]')) {
    await p.click('[data-grd-glisser="1"]');
    await p.waitForTimeout(600);
    console.log('après › :', JSON.stringify(await lire()));
  }
  await e.fermer();
  console.log('erreurs', s.erreurs.length, s.erreurs.slice(0, 3), 'fenêtres', s.fenetresNatives.length);
} finally { await s.fermer(); }

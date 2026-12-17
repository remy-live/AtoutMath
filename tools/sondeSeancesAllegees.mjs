// LES SÉANCES, ALLÉGÉES (remarque 218) — node tools/sondeSeancesAllegees.mjs [1440|390]
// Une séance donnée et imposée, deux autres données : l'onglet « Les séances » montre un bloc
// « En direct » à trois gestes, « Réglages ▾ » replié (écran de séance, profil), les lanceurs
// sans paragraphe, les séances à faire avec « ▶ Mettre en direct », « Déjà faites » replié.
import { ouvrirSonde } from './sonde.mjs';
const largeur = Number(process.argv[2] || 1440);
const s = await ouvrirSonde({ largeur, hauteur: largeur < 500 ? 844 : 900 });
const p = s.page;
try {
  await s.identifier();
  await s.donnerUneSeance(['num-rang'], { nom: 'Révisions' });
  await s.donnerUneSeance(['calc-add', 'num-rang'], { imposer: true });
  await p.click('#top-btn-classe');
  await p.waitForSelector('[data-ouvrir]', { timeout: 15000 });
  await p.click('[data-ouvrir]');
  await p.waitForSelector('[data-onglet="seances"]', { timeout: 15000 });
  await p.click('.ec-onglets [data-onglet="seances"]');
  await p.waitForSelector('.ec-encours', { timeout: 15000 });
  const lire = () => p.evaluate(() => ({
    bloc: document.querySelector('.ec-encours').className,
    tete: (document.querySelector('.ec-encours-tete') || {}).textContent?.replace(/\s+/g, ' ').trim(),
    gestes: [...document.querySelectorAll('.ec-encours-gestes > button, .ec-encours-gestes > details > summary')].map(b => b.textContent.trim()),
    reglagesOuverts: !!document.querySelector('.ec-encours-reglages[open]'),
    lanceurs: [...document.querySelectorAll('.ec-lanceur button')].map(b => b.textContent.trim()),
    phrasesSousLanceurs: document.querySelectorAll('.ec-lanceur-dit').length,
    aFaire: [...document.querySelectorAll('.ec-faite--a-faire')].map(l => l.textContent.replace(/\s+/g, ' ').trim().slice(0, 80)),
    hauteur: Math.round(document.querySelector('.ec-corps, #zone-classe').scrollHeight)
  }));
  console.log(JSON.stringify(await lire(), null, 1));
  await p.screenshot({ path: `tools/tmp/seances-allegees-${largeur}.png`, fullPage: false });
  await s.deplier('.ec-encours-reglages');
  await s.doitSeVoir('[data-ecran-seance]');
  console.log('Réglages ▾ ouvert : écran de séance et profil visibles');
  await p.screenshot({ path: `tools/tmp/seances-reglages-${largeur}.png` });
  console.log('erreurs', s.erreurs.length, s.erreurs.slice(0, 3), 'fenêtres', s.fenetresNatives.length);
} finally { await s.fermer(); }

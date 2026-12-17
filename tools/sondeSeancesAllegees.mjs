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
    tete: (document.querySelector('.ec-encours-tete') || {}).textContent?.replace(/\s+/g, ' ').trim(),
    gestes: [...document.querySelectorAll('.ec-encours-ligne > button')].map(b => b.textContent.trim()),
    pastilles: [...document.querySelectorAll('.ec-encours-reglages .ec-reglage-pastille')].map(b => b.textContent.replace(/\s+/g, ' ').trim()),
    lanceurs: (document.querySelector('.ec-lanceurs-ligne') || {}).textContent?.replace(/\s+/g, ' ').trim(),
    lignes: [...document.querySelectorAll('.ec-faite--a-faire')].map(l => l.querySelector('.ec-faite-ligne').textContent.replace(/\s+/g, ' ').trim()),
  }));
  const hautDeLaListe = () => p.evaluate(() => Math.round(document.querySelector('.ec-lanceurs-ligne').getBoundingClientRect().top));
  console.log(JSON.stringify(await lire(), null, 1));
  await p.screenshot({ path: `tools/tmp/seances-v2-${largeur}.png` });
  // UNE BULLE S'OUVRE PAR-DESSUS : ce qui est dessous ne bouge pas d'un pixel.
  const avant = await hautDeLaListe();
  await p.click('[data-reglage="profil"] > summary');
  await s.doitSeVoir('[data-reglage="profil"] [data-profil-heure][value="0"]');
  const apres = await hautDeLaListe();
  console.log('bulle « profil » ouverte ; la ligne du dessous a bougé de', apres - avant, 'px');
  await p.screenshot({ path: `tools/tmp/seances-v2-bulle-${largeur}.png` });
  await p.click('[data-reglage="profil"] [data-profil-heure][value="0"]');
  await p.waitForFunction(() => (document.querySelector('[data-etat-profil]') || {}).textContent === 'jusqu\'à une étape finie', null, { timeout: 8000 });
  console.log('choix « dès une étape » : la pastille dit', await p.textContent('[data-etat-profil]'));
  await p.mouse.click(5, 5);
  console.log('clic ailleurs : bulle fermée =', await p.evaluate(() => !document.querySelector('.ec-reglage[open]')));
  console.log('erreurs', s.erreurs.length, s.erreurs.slice(0, 3), 'fenêtres', s.fenetresNatives.length);
} finally { await s.fermer(); }

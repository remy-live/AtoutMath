// UN JEU DE CLASSE PENDANT UN EXERCICE (remarque 230). Rémy : « quand on fait
// un jeu de classe, il faut que l'élève reprenne à l'endroit dans l'exercice ».
// L'élève répond à trois questions, le professeur lance le Plateau, l'élève
// joue (ou quitte), puis revient : où en est son exercice ?
import { ouvrirSonde } from './sonde.mjs';
const s = await ouvrirSonde({ largeur: 1366, hauteur: 900 });
const p = s.page;
const etat = (page) => page.evaluate(() => ({
  progres: (document.getElementById('game-progress-text') || {}).textContent || '—',
  chrono: (document.getElementById('game-timer-value') || {}).textContent || '—',
  question: ((document.querySelector('.game-question') || {}).textContent || '—').replace(/\s+/g, ' ').trim().slice(0, 60),
  ecran: document.querySelector('.game-question') ? 'exercice' : (document.querySelector('.world-map-play') ? 'carte' : (document.body.innerText.slice(0, 60).replace(/\s+/g, ' ')))
}));
try {
  await s.identifier();
  await s.donnerUneSeance([['calc-add', { nbItems: 10, timeLimit: 40, timerScope: 'question' }]], { imposer: true });
  const e = await s.entrerCommeEleve();
  await e.page.click('.world-map-play');
  await e.page.waitForSelector('.game-question', { timeout: 20000 });
  for (let i = 0; i < 3; i++) await e.repondre({ juste: true });
  await e.page.waitForTimeout(1500);
  const avant = await etat(e.page);
  console.log('AVANT le jeu  :', JSON.stringify(avant));
  // le professeur lance le Plateau (le plus court : 30 s)
  await p.click('#top-btn-classe');
  await p.waitForSelector('.ec-carte[data-ouvrir]', { timeout: 20000 });
  await p.locator('.ec-carte[data-ouvrir]').first().click();
  await p.locator('[data-outil="jeux"]:visible').first().click();
  await p.locator('.gjc-carte[data-outil="plateau"]:visible').first().click();
  await p.waitForSelector('[data-plateau-go]');
  await p.click('[data-plateau-go]');
  await e.page.waitForSelector('.pdn-voile', { timeout: 45000 });
  console.log('PENDANT       : le jeu est ouvert chez l\'élève');
  await e.page.waitForTimeout(2000);
  const c1 = await etat(e.page); await e.page.waitForTimeout(8000); const c2 = await etat(e.page);
  console.log('CHRONO sous le jeu : ' + c1.chrono + ' s puis, 8 s plus tard, ' + c2.chrono + ' s');
  // le professeur arrête le jeu
  await p.click('[data-plateau-stop]').catch(async () => { await p.locator('.gjc-carte[data-outil="plateau"]:visible').first().click(); await p.click('[data-plateau-stop]'); });
  await e.page.waitForTimeout(15000);
  // l'écran de fin : l'élève le ferme
  const fermer = e.page.locator('.pdn-voile button:visible', { hasText: /Fermer|Retour|Continuer|OK|×|Quitter|Reprendre/ });
  const nb = await fermer.count();
  console.log('écran de fin, boutons :', nb ? await fermer.allInnerTexts() : 'aucun');
  if (nb) await fermer.first().click();
  await e.page.waitForTimeout(2000);
  if (await e.page.locator('[data-jdc-oui]').count()) await e.page.click('[data-jdc-oui]');
  await e.page.waitForTimeout(1500);
  const apres = await etat(e.page);
  const c3 = apres.chrono; await e.page.waitForTimeout(3000);
  console.log('CHRONO repart : ' + c3 + ' s puis ' + (await etat(e.page)).chrono + ' s');
  console.log('APRÈS le jeu  :', JSON.stringify(apres));
  await e.page.screenshot({ path: 'tools/tmp/apres-jeu.png' });
  console.log('erreurs élève', (e.erreurs || []).length, (e.erreurs || []).slice(0, 3), '| prof', s.erreurs.length);
  await e.fermer();
} finally { await s.fermer(); }

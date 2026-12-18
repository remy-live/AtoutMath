// LA SCÈNE « 🎮 JEU » DU DIRECT (remarque 231). Le professeur lance le
// Plateau : le direct bascule sur les équipes ; l'interrupteur ramène la
// liste ; un élève qui ferme sa page apparaît « décroché » ; à l'arrêt, le
// résultat, puis « maintenant » ramène la liste.
import { ouvrirSonde } from './sonde.mjs';
//   node tools/sondeSceneDuJeu.mjs [plateau|star]
const JEU = process.argv[2] === 'star' ? 'star' : 'plateau';
const VOILE = JEU === 'star' ? '.kdc-voile' : '.pdn-voile';
const s = await ouvrirSonde({ largeur: 1440, hauteur: 900 });
const p = s.page;
const lire = (sel) => p.locator(sel).first().innerText().then(t => t.replace(/\s+/g, ' ').trim()).catch(() => '—');
try {
  await s.identifier();
  await s.donnerUneSeance(['calc-add'], { imposer: true });
  const e = await s.entrerCommeEleve();
  await p.click('#top-btn-classe');
  await p.waitForSelector('.ec-carte[data-ouvrir]', { timeout: 20000 });
  await p.locator('.ec-carte[data-ouvrir]').first().click();
  await p.locator('[data-outil="jeux"]:visible').first().click();
  await p.locator(`.gjc-carte[data-outil="${JEU}"]:visible`).first().click();
  await p.click(`[data-${JEU}-go]`);
  await p.waitForTimeout(1500);
  for (const croix of ['[data-kpj-fermer]']) if (await p.locator(`${croix}:visible`).count()) await p.click(croix);
  await e.page.waitForSelector(VOILE, { timeout: 45000 });
  await p.waitForSelector('.dsj-eq', { timeout: 30000 });
  await p.waitForTimeout(12000);
  console.log('SCÈNE JEU    :', await lire('.dsj-equipes'));
  console.log('interrupteur :', await lire('.dsj-bascule'));
  await p.screenshot({ path: `tools/tmp/scene-jeu-${JEU}.png` });
  await p.click('[data-scene="eleves"]');
  await p.waitForTimeout(800);
  console.log('→ Élèves     : liste =', await p.locator('.ec-rangs:not(.ec-rangs--jeu)').count(), '| équipes =', await p.locator('.dsj-eq').count());
  await p.click('[data-scene="jeu"]');
  await p.waitForTimeout(800);
  console.log('→ Jeu        : équipes =', await p.locator('.dsj-eq').count());
  // l'élève ferme sa page : il décroche
  await e.page.goto('about:blank');
  await p.waitForTimeout(30000);
  console.log('DÉCROCHÉ     :', await lire('.dsj-alerte'), '| pastille :', await lire('.dsj-pastille'));
  await p.screenshot({ path: `tools/tmp/scene-decroche-${JEU}.png` });
  if (!(await p.locator(`[data-${JEU}-stop]:visible`).count())) await p.locator(`.gjc-carte[data-outil="${JEU}"]:visible`).first().click().catch(() => {});
  await p.click(`[data-${JEU}-stop]`);
  await p.waitForSelector('.dsj-fin', { timeout: 25000 });
  console.log('FIN          :', await lire('.dsj-fin'));
  await p.screenshot({ path: `tools/tmp/scene-fin-${JEU}.png` });
  await p.click('.dsj-fin [data-scene="eleves"]');
  await p.waitForTimeout(800);
  console.log('→ maintenant : fin =', await p.locator('.dsj-fin').count(), '| interrupteur =', await p.locator('.dsj-bascule').count(), '| liste =', await p.locator('.ec-rangs:not(.ec-rangs--jeu)').count());
  console.log('erreurs', s.erreurs.length, s.erreurs.slice(0, 3), '| fenêtres', s.fenetresNatives.length);
  await e.fermer();
} finally { await s.fermer(); }

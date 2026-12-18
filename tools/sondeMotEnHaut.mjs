import { ouvrirSonde } from './sonde.mjs';
const s = await ouvrirSonde({ largeur: 1440, hauteur: 900 });
const p = s.page;
try {
  await s.identifier();
  await p.locator('text=Préparer').first().click();
  await p.waitForTimeout(1500);
  await s.poserParcours(['calc-add', 'num-rang']);
  await p.waitForTimeout(600);
  await s.doitEtreUnique('#btn-ajouter-mot');
  await p.click('#btn-ajouter-mot');
  await p.waitForTimeout(800);
  const ordre = await p.evaluate(async () => { const { state } = await import('./js/core/state.js'); return state.currentPath.steps.map(x => x.kind || x.exerciseId || '?'); });
  console.log('ORDRE :', ordre.join(' | '));
  const champ = await p.evaluate(() => document.activeElement && (document.activeElement.tagName + '.' + document.activeElement.className));
  console.log('BANDEAU :', await p.locator('#path-summary').innerText());
  console.log('le curseur est dans :', champ);
  await p.screenshot({ path: 'tools/tmp/mot-en-haut.png' });
  console.log('erreurs', s.erreurs.length, '| fenêtres', s.fenetresNatives.length);
} finally { await s.fermer(); }

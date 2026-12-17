import { ouvrirSonde } from './sonde.mjs';
const s = await ouvrirSonde({ largeur: 1440, hauteur: 900 });
const p = s.page;
const lireListe = () => p.evaluate(() => [...document.querySelectorAll('.path-browser-name')].map(x => x.textContent.trim().slice(0, 16)));
const dates = () => p.evaluate(async () => { const { state } = await import('./js/core/state.js');
  return state.teacherPaths.map(e => `${String(e.name).slice(0, 8)}@${new Date(e.timestamp || 0).toISOString().slice(14, 19)}`).join(', '); });
try {
  await s.identifier();
  for (const n of ['Alpha', 'Beta', 'Gamma']) { await s.poserParcours(['calc-add'], { nom: n }); await p.waitForTimeout(2200); }
  await p.reload(); await p.waitForTimeout(4000);
  await p.click('[data-tab="paths"], #tab-paths, button:has-text("Mes parcours")').catch(() => {});
  await p.waitForTimeout(800);
  console.log('ordre affiché :', await lireListe(), '| tri :', await p.inputValue('#pb-ordre').catch(() => '?'));
  console.log('dates :', await dates());
  await p.locator('.path-browser-name', { hasText: 'Alpha' }).first().click();
  await p.waitForTimeout(3000);
  console.log('après avoir OUVERT Alpha :', await lireListe());
  console.log('dates :', await dates());
  await p.selectOption('#pb-ordre', 'ancien'); await p.waitForTimeout(500);
  console.log('du plus ancien :', await lireListe());
  await p.selectOption('#pb-ordre', 'recent'); await p.waitForTimeout(500);
  console.log('du plus récent :', await lireListe());
} finally { await s.fermer(); }

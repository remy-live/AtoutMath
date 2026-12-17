// « DONNER » : REMPLACER SE DEMANDE, MAISON FERMÉE SE DIT, ET LA MISE EN DIRECT
// SE PROGRAMME (remarque 222) — node tools/sondeDonnerProgrammer.mjs
import { ouvrirSonde } from './sonde.mjs';
const s = await ouvrirSonde({ largeur: 1440, hauteur: 1000 });
const p = s.page;
const api = (fn, ...a) => p.evaluate(async ([fn, a]) => {
  const m = await import('./js/core/espaceProf.js');
  const cl = await m.mesClasses();
  const id = (cl && (cl.classes || cl)[0] || {}).id;
  return m[fn](id, ...a);
}, [fn, a]);
const ouvrirDonner = async () => {
  await p.evaluate(() => document.getElementById('btn-donner-classe').click());
  await p.waitForSelector('[data-donner]', { timeout: 15000 });
  await p.waitForTimeout(600);
};
const ligne = async () => (await p.locator('.pc-classe').first().innerText()).replace(/\s+/g, ' ');
try {
  await s.identifier();
  // 1. Une AUTRE séance est en direct : « Relatifs »
  await s.donnerUneSeance(['calc-add'], { imposer: true, nom: 'Relatifs' });
  await s.poserParcours(['num-rang']);
  await ouvrirDonner();
  await p.locator('[data-donner]').first().check();
  await p.waitForSelector('[data-en-direct]', { timeout: 15000 });
  await p.click('[data-en-direct]');
  await p.waitForSelector('.confirm-ok-btn', { timeout: 5000 });
  console.log('1. confirmation :', (await p.locator('.modal-overlay, .modal').last().innerText()).replace(/\s+/g, ' ').slice(0, 160));
  await p.screenshot({ path: 'tools/tmp/donner-remplacer.png' });
  await p.click('.confirm-ok-btn');
  await p.waitForSelector('.pc-direct', { timeout: 10000 });
  console.log('   après « Remplacer » :', await ligne());
  // 2. Maison fermée, rien en direct
  await api('imposerLaSeance', '');
  await api('fermerHorsSeance', true);
  await ouvrirDonner();
  await s.doitSeVoir('.pc-alerte-fermee');
  console.log('2. alerte :', await p.locator('.pc-alerte-fermee').innerText());
  // 3. Programmer à l'heure proposée, puis annuler
  await p.click('[data-programmer]');
  await p.waitForSelector('#pc-prog-quand');
  console.log('3. heure proposée :', await p.inputValue('#pc-prog-quand'));
  await p.click('[data-prog-ok]');
  await p.waitForSelector('.pc-programmee', { timeout: 10000 });
  console.log('   programmée :', await p.locator('.pc-programmee').innerText());
  await s.photo('#builder-properties-panel', 'tools/tmp/donner-programmee.png');
  await p.click('[data-deprogrammer]');
  await p.waitForSelector('[data-programmer]', { timeout: 10000 });
  console.log('   annulée : bouton « à une heure… » revenu');
  // 4. Programmée à +4 s : l'élève entre
  const pathId = await p.evaluate(async () => (await import('./js/core/state.js')).state.currentPath.id);
  const e = await s.entrerCommeEleve();
  await e.page.waitForTimeout(2500);
  console.log('4. élève avant :', /C'est fermé pour le moment/.test(await e.page.textContent('body')) ? 'C\'EST FERMÉ' : 'ouvert');
  const r = await api('programmerLaSeance', pathId, Math.round(Date.now() / 1000) + 4, false);
  console.log('   programmer :', JSON.stringify(r).slice(0, 120));
  await e.page.waitForTimeout(6000);
  await e.page.reload(); await e.page.waitForTimeout(5000);
  const t = (await e.page.innerText('body')).replace(/\s+/g, ' ');
  console.log('   élève après l\'heure :', /C'est fermé pour le moment/.test(t) ? 'C\'EST FERMÉ' : 'entre — ' + t.slice(0, 120));
  await e.fermer();
  console.log('erreurs', s.erreurs.length, s.erreurs.slice(0, 3), 'fenêtres', s.fenetresNatives.length);
} finally { await s.fermer(); }

// LE DIRECT PROGRAMMÉ SE VOIT (remarque 226). Rémy : « ce serait bien que dans
// le direct, si un direct est planifié, on puisse le voir ». On programme une
// séance pour demain 8 h 30, sans rien en direct, puis on regarde la carte de
// la classe, ses Séances, son direct, et l'écran « Rien en direct ».
import { ouvrirSonde } from './sonde.mjs';
const s = await ouvrirSonde({ largeur: 1440, hauteur: 900 });
const p = s.page;
const texte = async (sel) => (await p.locator(sel).first().innerText().catch(() => '— introuvable —')).replace(/\s+/g, ' ').trim();
try {
  await s.identifier();
  const r = await s.donnerUneSeance(['calc-add'], { nom: 'Les relatifs' });
  const dit = await p.evaluate(async (pathId) => {
    const { lireClasses } = await import('./js/ui/donnerSeance.js');
    const { programmerLaSeance, imposerLaSeance } = await import('./js/core/espaceProf.js');
    const classes = await lireClasses({ fraiches: true });
    const c = [...(classes.values ? classes.values() : classes)][0];
    const id = c.id || c.classId;
    try { await imposerLaSeance(id, null); } catch (e) { /* rien en direct */ }
    const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(8, 30, 0, 0);
    return { id, r: await programmerLaSeance(id, pathId, Math.floor(d.getTime() / 1000), false) };
  }, r.pathId);
  console.log('programmée :', JSON.stringify(dit).slice(0, 120));
  await p.click('#top-btn-classe');
  await p.waitForSelector('[data-ouvrir]', { timeout: 20000 }); await p.waitForTimeout(800);
  console.log('carte de la classe :', await texte(`.ec-carte[data-ouvrir="${dit.id}"] .ec-carte-seance`));
  await s.photo(`.ec-carte[data-ouvrir="${dit.id}"]`, 'tools/tmp/programme-carte.png').catch(() => {});
  await p.click(`.ec-carte[data-ouvrir="${dit.id}"]`);
  await p.waitForSelector('[data-onglet="seances"]', { timeout: 20000 });
  await p.click('[data-onglet="seances"]'); await p.waitForTimeout(1200);
  console.log('les séances :', await texte('.ec-encours-tete'));
  await p.click('[data-onglet="direct"]'); await p.waitForTimeout(2500);
  console.log('le direct :', await texte('.dir-bande-quoi'));
  await s.photo('.dir-bande', 'tools/tmp/programme-direct.png').catch(() => {});
  console.log('erreurs', s.erreurs.length, s.erreurs.slice(0, 3), 'fenêtres', s.fenetresNatives.length);
} finally { await s.fermer(); }

// UN PARCOURS SUPPRIMÉ SUR UN POSTE REVIENT-IL PAR UN AUTRE ? (remarque 226)
//
// Rémy : « certains parcours que j'avais supprimé sur un autre poste
// reviennent ici ». Deux postes ont le même parcours ; le collège le jette et
// VIDE sa corbeille ; la maison se rouvre plus tard avec sa copie.
import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';
const s = await ouvrirSonde({ largeur: 1300, hauteur: 900 });
const noms = (page) => page.evaluate(async () => {
  const { auServeur } = await import('./js/core/espaceProf.js');
  const r = await auServeur('/teacher/paths', { action: 'list' });
  return (r.paths || []).map(x => (x.data || {}).name || x.name);
});
const locaux = (page) => page.evaluate(async () => (await import('./js/core/state.js')).state.teacherPaths.map(p => p.name));
try {
  await s.identifier(); await dormir(1200);
  const id = await s.page.evaluate(async () => {
    const { state } = await import('./js/core/state.js');
    const { makeStep, makePath } = await import('./js/core/path.js');
    // UN AUTRE QUI RESTE : la bibliothèque de Rémy n'est jamais vide, et une
    // liste vide au serveur ne prouve rien (voir ramenerLaBibliotheque).
    state.saveTeacherPath('À garder', makePath('À garder', [makeStep('calc-add', {}, { stepId: 'a' })]));
    return state.saveTeacherPath('À jeter', makePath('À jeter', [makeStep('calc-add', {}, { stepId: 'a' })])).id;
  });
  await dormir(4000);
  console.log('collège — au serveur :', (await noms(s.page)).includes('À jeter'));
  // LA MAISON, qui récupère le parcours
  const ctx = await s.nav.newContext({ viewport: { width: 1300, height: 900 } });
  const mac = await ctx.newPage();
  await mac.goto(`http://127.0.0.1:${s.port}/index.html`);
  await mac.waitForFunction(() => window.__atoutmathPret === true, { timeout: 30000 });
  await mac.evaluate(async ([e, m]) => (await import('./js/core/verrouProf.js')).identifierProf(e, m),
    [s.info.email || 'remy@essai.test', s.info.mdp || 'motdepassetreslong']);
  await mac.reload(); await mac.waitForFunction(() => window.__atoutmathPret === true, { timeout: 30000 });
  await dormir(6000);
  console.log('maison — l\'a reçu :', (await locaux(mac)).includes('À jeter'));
  // LE COLLÈGE JETTE, PUIS VIDE LA CORBEILLE
  console.log('collège — jeté :', JSON.stringify(await s.page.evaluate(async (id) => {
    const m = await import('./js/core/parcoursServeur.js');
    const a = await m.jeterALaCorbeille([id]); const b = await m.viderLaCorbeille(); return [a.combien, b.combien];
  }, id)));
  console.log('   au serveur après vidage :', (await noms(s.page)).includes('À jeter'));
  // LA MAISON SE ROUVRE
  await mac.reload(); await mac.waitForFunction(() => window.__atoutmathPret === true, { timeout: 30000 });
  await dormir(7000);
  console.log('maison rouverte — encore chez elle :', (await locaux(mac)).includes('À jeter'),
    '| « À garder » toujours là :', (await locaux(mac)).includes('À garder'),
    '| au serveur :', (await noms(mac)).includes('À jeter'));
  await s.page.reload(); await s.page.waitForFunction(() => window.__atoutmathPret === true, { timeout: 30000 });
  await dormir(6000);
  console.log('collège rouvert — revenu chez lui :', (await locaux(s.page)).includes('À jeter'));
  await ctx.close();
} finally { await s.fermer(); }

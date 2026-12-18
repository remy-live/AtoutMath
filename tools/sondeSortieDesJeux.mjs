// LA SORTIE DE CHAQUE JEU DE CLASSE (remarque 229). Rémy : « on ne peut pas
// quitter la course », « je n'ai pas vu le bouton », « revérifie pour les
// jeux ». Pour chacun : le professeur lance, l'élève (par sa porte) voit la
// pastille « ✕ Quitter », appuie, lit la question, quitte — et le jeu ne se
// rouvre pas au battement suivant.
//   node tools/sondeSortieDesJeux.mjs [largeur hauteur]
import { ouvrirSonde } from './sonde.mjs';
const [L, H] = [Number(process.argv[2]) || 1366, Number(process.argv[3]) || 900];
const s = await ouvrirSonde({ largeur: 1366, hauteur: 900 });
const p = s.page;
const JEUX = [
  { outil: 'plateau', go: '[data-plateau-go]', voile: '.pdn-voile' },
  { outil: 'plateau', go: '[data-plateau-lecon]', voile: '.pde-voile', nom: 'tutoriel', sansQuestion: true },
  { outil: 'kart', go: '[data-kart-go]', voile: '.kdc-voile' },
  { outil: 'star', go: '[data-star-go]', voile: '.kdc-voile' },
  { outil: 'sprint', go: '[data-sprint-go]', voile: '.sdc-voile' },
];
const centreVisible = (page, sel) => page.evaluate((sel) => {
  const b = document.querySelector(sel); if (!b) return 'absent';
  const r = b.getBoundingClientRect(); if (!r.width) return '0×0';
  const qui = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return b.contains(qui) ? `vu ${Math.round(r.width)}×${Math.round(r.height)} en (${Math.round(r.left)},${Math.round(r.top)})` : 'recouvert par ' + (qui && qui.className);
}, sel);
try {
  await s.identifier();
  await s.donnerUneSeance(['calc-add'], { imposer: true });
  const e = await s.entrerCommeEleve();
  await e.page.setViewportSize({ width: L, height: H });
  await p.click('#top-btn-classe');
  await p.waitForSelector('.ec-carte[data-ouvrir]', { timeout: 20000 });
  await p.locator('.ec-carte[data-ouvrir]').first().click();
  for (const j of JEUX) {
    const nom = j.nom || j.outil;
    // LA GALERIE : « Jeux de classe » est un interrupteur, on ne clique que
    // si la carte du jeu n'est pas déjà à l'écran.
    // LA CARTE DE LA GALERIE, et non la pastille « 🎮 … en jeu » du bandeau,
    // qui porte le même crochet et REFERME le panneau.
    const carte = `.gjc-carte[data-outil="${j.outil}"]`;
    for (let k = 0; k < 3 && !(await p.locator(`${carte}:visible`).count()); k++) {
      const retour = p.locator('.gjc-retour:visible');
      if (await retour.count()) await retour.first().click(); else await p.locator('[data-outil="jeux"]:visible').first().click();
      await p.waitForTimeout(400);
    }
    try { await p.locator(`${carte}:visible`).first().click({ timeout: 8000 }); }
    catch (err) { await p.screenshot({ path: `tools/tmp/sortie-prof-${nom}.png` }); console.log(nom, 'carte introuvable :', JSON.stringify(await s.vu(carte))); continue; }
    await p.waitForSelector(j.go, { timeout: 15000 });
    await p.click(j.go);
    // LA COURSE PROJETÉE s'ouvre chez le professeur au lancement ; il la
    // referme (Échap, ou sa croix ✕) pour revenir à la galerie.
    await p.waitForTimeout(1500);
    for (const croix of ['[data-kpj-fermer]', '[data-spj-fermer]']) {
      if (await p.locator(`${croix}:visible`).count()) await p.click(croix);
    }
    try { await e.page.waitForSelector(`${j.voile} [data-jdc-quitter]`, { timeout: 45000 }); }
    catch (err) { console.log(`${nom.padEnd(9)} AUCUNE SORTIE vue (${await e.page.locator(j.voile).count()} voile)`); continue; }
    await e.page.waitForTimeout(j.outil === 'kart' || j.outil === 'star' ? 3000 : 1200);
    const vu = await centreVisible(e.page, `${j.voile} [data-jdc-quitter]`);
    await e.page.screenshot({ path: `tools/tmp/sortie-${nom}-${L}.png` });
    await e.page.click(`${j.voile} [data-jdc-quitter]`);
    let question = '—';
    if (!j.sansQuestion) {
      question = (await e.page.locator('.jdc-sortie-question').innerText().catch(() => '?')).trim();
      await e.page.screenshot({ path: `tools/tmp/sortie-${nom}-question-${L}.png` });
      await e.page.click('[data-jdc-oui]');
    }
    await e.page.waitForTimeout(600);
    const parti = await e.page.locator(j.voile).count() === 0;
    await e.page.waitForTimeout(12000);
    const revenu = await e.page.locator(j.voile).count();
    console.log(`${nom.padEnd(9)} ${vu} | question : ${question} | fermé : ${parti} | rouvert 12 s après : ${revenu}`);
  }
  console.log('erreurs prof', s.erreurs.length, s.erreurs.slice(0, 3), '| élève', (e.erreurs || []).length, (e.erreurs || []).slice(0, 3), '| fenêtres', s.fenetresNatives.length);
  await e.fermer();
} finally { await s.fermer(); }

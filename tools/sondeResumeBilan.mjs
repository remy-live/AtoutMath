// LE RÉSUMÉ DU BILAN (remarque 218) — node tools/sondeResumeBilan.mjs [1440|390]
// Un élève fait quelques questions (une sur deux fausse) ; le professeur ouvre Les bilans
// et « ✦ Résumé » : la fenêtre dit quoi réviser, ce qui est bien, qui suivre ; « Imprimer
// le bilan » ferme la fenêtre et passe par le vrai bouton du bilan.
import { ouvrirSonde } from './sonde.mjs';
const largeur = Number(process.argv[2] || 1440);
const s = await ouvrirSonde({ largeur, hauteur: largeur < 500 ? 844 : 900 });
const p = s.page;
const fenetre = () => p.evaluate(() => {
  const m = [...document.querySelectorAll('.modal-overlay')].find(x => getComputedStyle(x).display !== 'none' && x.getBoundingClientRect().width > 0);
  return m ? m.textContent.replace(/\s+/g, ' ').trim().slice(0, 600) : null;
});
try {
  await s.identifier();
  await s.donnerUneSeance(['calc-add', 'num-rang'], { imposer: true });
  const e = await s.entrerCommeEleve();
  const r = await e.faireLaSeance({ questions: 10, juste: (rang) => rang % 2 === 0 });
  console.log('l\'élève :', r.fin, r.questions, 'questions');
  await e.fermer();
  await p.click('#top-btn-classe');
  await p.waitForSelector('[data-ouvrir]', { timeout: 15000 });
  await p.click('[data-ouvrir]');
  await p.waitForSelector('.ec-onglets [data-onglet="bilans"]', { timeout: 15000 });
  await p.click('.ec-onglets [data-onglet="bilans"]');
  await p.waitForSelector('[data-bilan-resume]', { timeout: 20000 });
  await s.doitEtreUnique('[data-bilan-resume]');
  await p.screenshot({ path: `tools/tmp/bilans-tete-${largeur}.png` });
  await p.click('[data-bilan-resume]');
  await p.waitForSelector('.bres', { timeout: 8000 });
  console.log('fenêtre :', await fenetre());
  await p.screenshot({ path: `tools/tmp/bilan-resume-${largeur}.png` });
  await p.click('.bres [data-bres="data-bilan-pdf"]');
  await p.waitForTimeout(1500);
  console.log('après « Imprimer » : fenêtre ouverte =', JSON.stringify(await fenetre()));
  console.log('erreurs', s.erreurs.length, s.erreurs.slice(0, 3), 'fenêtres natives', s.fenetresNatives.length);
} finally { await s.fermer(); }

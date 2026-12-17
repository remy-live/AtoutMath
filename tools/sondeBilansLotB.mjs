// LES BILANS, LOT B (remarque 222) — node tools/sondeBilansLotB.mjs
// Exporter ▾ suit l'onglet ; ⚡ « La réviser maintenant » ; « jamais venu » juste.
import { ouvrirSonde } from './sonde.mjs';
const s = await ouvrirSonde({ largeur: 1440, hauteur: 900 });
const p = s.page;
try {
  await s.identifier();
  await s.donnerUneSeance(['calc-add'], { imposer: true });
  // TROIS ÉLÈVES QUI RATENT : une notion « à réviser en classe » demande au
  // moins trois élèves fragiles (`resumeDuBilan`).
  const billets = (await s.billets()).slice(0, 3);
  for (const b of billets) {
    const e = await s.entrerCommeEleve({ login: b.login, code: b.code });
    await e.faireLaSeance({ questions: 6, juste: () => false });
    await e.fermer();
  }
  await p.click('#top-btn-classe');
  await p.waitForSelector('[data-ouvrir]', { timeout: 20000 });
  await p.locator('[data-ouvrir]').first().click();
  await p.waitForSelector('[data-onglet="bilans"]', { timeout: 20000 });
  await p.click('[data-onglet="bilans"]');
  await p.waitForSelector('.ec-exporter-bouton', { timeout: 20000 });
  const tableau = (await p.locator('.ec-tr-bilan').allInnerTexts()).map(t => t.replace(/\s+/g, ' '));
  console.log('« jamais venu » à côté de questions :', tableau.filter(t => /jamais venu/.test(t) && !/jamais venu\)\s*0\b/.test(t)).length,
    '|', tableau.slice(0, 6).join(' / '));
  for (const onglet of ['seance', 'automatismes', 'connexions', 'qcm', 'ensemble']) {
    await p.click(`[data-sous-bilan="${onglet}"]`);
    await p.waitForTimeout(900);
    await p.click('.ec-exporter-bouton');
    const menu = (await p.locator('.ec-exporter-menu').innerText()).replace(/\n+/g, ' | ');
    console.log(onglet.padEnd(13), '→', menu);
    if (onglet === 'connexions') {
      const dl = p.waitForEvent('download', { timeout: 15000 }).catch(() => null);
      await p.click('[data-bilan-csv-onglet]');
      const f = await dl;
      console.log('   CSV de l\'onglet :', f ? f.suggestedFilename() : 'AUCUN');
    } else {
      await p.click('.ec-exporter-bouton');
    }
  }
  await p.click('[data-bilan-resume]');
  await p.waitForTimeout(600);
  const n = await p.locator('[data-bres-reviser]').count();
  console.log('notions à réviser avec ⚡ :', n);
  if (n) {
    await p.locator('[data-bres-reviser]').first().click();
    await p.waitForTimeout(2500);
    console.log('après ⚡ :', await p.evaluate(() => [...document.querySelectorAll('.toast, [class*=toast]')].map(t => t.textContent.trim()).filter(Boolean).slice(-1)[0] || ''));
    const e2 = await s.entrerCommeEleve();
    await e2.page.waitForTimeout(3000);
    console.log('l\'élève voit :', (await e2.page.innerText('body')).replace(/\s+/g, ' ').slice(0, 140));
    await e2.fermer();
  }
  console.log('erreurs', s.erreurs.length, s.erreurs.slice(0, 3), 'fenêtres', s.fenetresNatives.length);
} finally { await s.fermer(); }

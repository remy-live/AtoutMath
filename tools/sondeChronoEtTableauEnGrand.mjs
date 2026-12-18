// LE COMPTE À REBOURS ET LE MOT AU TABLEAU EN GRAND (remarque 232, lot 3).
// Le professeur lance un chrono : le direct bascule dessus ; « +1 min » et
// « −1 min » déplacent la fin sans relancer ; « 👥 Élèves » ramène la liste ;
// « Arrêter » la rend pour de bon. Puis « Le mot au tableau » s'ouvre en grand,
// et le mot affiché s'y lit en gros.
import { ouvrirSonde } from './sonde.mjs';
//   node tools/sondeChronoEtTableauEnGrand.mjs [tel]
const TEL = process.argv[2] === 'tel';
const s = await ouvrirSonde(TEL ? { largeur: 390, hauteur: 844 } : { largeur: 1440, hauteur: 900 });
const p = s.page;
const lire = (sel) => p.locator(sel).first().innerText({ timeout: 3000 }).then(t => t.replace(/\s+/g, ' ').trim()).catch(() => '—');
const enSec = (t) => { const m = String(t).match(/(\d+):(\d\d)/); return m ? Number(m[1]) * 60 + Number(m[2]) : NaN; };
const ouvrirOutil = async (cle) => {
  if (!(await p.locator(`[data-outil="${cle}"]:visible`).count())) await p.locator('[data-dir-menu]:visible, .dir-geste:has-text("Outils"):visible').first().click().catch(() => {});
  await p.locator(`[data-outil="${cle}"]:visible`).first().click();
  await p.waitForTimeout(600);
};
try {
  await s.identifier();
  await s.donnerUneSeance(['calc-add'], { imposer: true });
  const e = await s.entrerCommeEleve();
  const reseau = [];
  p.on('request', (r) => { if (r.url().includes('/teacher/class')) reseau.push('→ ' + (r.postData() || '').slice(0, 120)); });
  p.on('response', async (r) => { if (r.url().includes('/teacher/class')) reseau.push('← ' + r.status() + ' ' + (await r.text().catch(() => '')).slice(0, 120)); });
  await p.click('#top-btn-classe');
  await p.waitForSelector('.ec-carte[data-ouvrir]', { timeout: 20000 });
  await p.locator('.ec-carte[data-ouvrir]').first().click();
  await p.waitForSelector('.ec-rangs', { timeout: 20000 });
  console.log('AVANT        : liste =', await p.locator('.ec-rangs:not(.ec-rangs--jeu)').count(), '| interrupteur =', await p.locator('.dsj-bascule').count());
  await ouvrirOutil('chrono');
  await p.fill('#ec-chrono-min', '5');
  await p.selectOption('#ec-chrono-quoi', 'pause');
  await p.click('[data-chrono]');
  await p.waitForSelector('.dgr-chrono', { timeout: 15000 });
  await p.waitForTimeout(1500);
  console.log('CHRONO       :', await lire('.dgr-chrono'));
  console.log('interrupteur :', await lire('.dsj-bascule'), '| panneau petit dit :', await lire('.ec-pilote-panneau .ec-pilote-mot-liant'));
  await p.screenshot({ path: `tools/tmp/chrono-en-grand${TEL ? '-tel' : ''}.png` });
  const t0 = enSec(await lire('.dgr-chiffres'));
  await p.click('[data-chrono-plus="60"]'); await p.waitForTimeout(1500);
  const t1 = enSec(await lire('.dgr-chiffres'));
  await p.click('[data-chrono-plus="-60"]'); await p.waitForTimeout(1500);
  const t2 = enSec(await lire('.dgr-chiffres'));
  console.log(`+1 MIN / −1  : ${t0} s → ${t1} s → ${t2} s (attendu ≈ +60 puis −60, moins les secondes écoulées)`);
  console.log('RÉSEAU :', JSON.stringify(reseau.filter(x => /chrono|ajouter/.test(x))));
  console.log('élève voit   :', await e.page.locator('body').innerText().then(t => (t.match(/\d{1,2}:\d\d/) || ['—'])[0]));
  await p.click('[data-scene="eleves"]'); await p.waitForTimeout(800);
  console.log('→ Élèves     : liste =', await p.locator('.ec-rangs:not(.ec-rangs--jeu)').count(), '| grand chrono =', await p.locator('.dgr-chrono').count());
  await p.click('[data-scene="jeu"]'); await p.waitForTimeout(800);
  console.log('→ ⏱ Chrono   : grand chrono =', await p.locator('.dgr-chrono').count());
  await p.click('.dgr-chrono [data-chrono-off]'); await p.waitForTimeout(2500);
  console.log('ARRÊTÉ       : liste =', await p.locator('.ec-rangs:not(.ec-rangs--jeu)').count(), '| grand chrono =', await p.locator('.dgr-chrono').count(), '| interrupteur =', await p.locator('.dsj-bascule').count());
  // le mot au tableau
  await ouvrirOutil('tableau');
  console.log('TABLEAU      : scène =', await p.locator('.dir--scene-jeu').count() ? 'en grand' : 'petite', '|', await lire('.ec-rangs--jeu'));
  await p.fill('#ec-consigne', 'Exercice 3 page 42, en binôme');
  await p.click('[data-consigne]'); await p.waitForTimeout(2000);
  console.log('AFFICHÉ      :', await lire('.dgr-tableau'));
  await p.screenshot({ path: `tools/tmp/tableau-en-grand${TEL ? '-tel' : ''}.png` });
  await p.locator('.dgr-tableau [data-chrono-projeter]').click();
  await p.waitForTimeout(800);
  console.log('PROJETÉ      :', await p.evaluate(() => document.fullscreenElement ? document.fullscreenElement.className : 'pas de plein écran'));
  await p.screenshot({ path: `tools/tmp/tableau-projete${TEL ? '-tel' : ''}.png` });
  await p.evaluate(() => document.exitFullscreen && document.fullscreenElement && document.exitFullscreen());
  const panneau = await p.locator('.ec-pilote-panneau').first().boundingBox().catch(() => null);
  console.log('panneau      :', panneau ? `${Math.round(panneau.width)} px de large sur 1440` : '—');
  console.log('erreurs', s.erreurs.length, s.erreurs.slice(0, 3), '| fenêtres', s.fenetresNatives.length);
  await e.fermer();
} finally { await s.fermer(); }

// MAISON FERMÉE ET AUCUNE SÉANCE IMPOSÉE (remarque 217) — node tools/sondeMaisonSansSeance.mjs
// Rémy : « TRUC HYPER GRAVE. J'ai mis une séance en direct pourtant l'élève a eu ce message »
// (« C'est fermé pour le moment »). On rejoue la scène : un élève travaille sur la séance, le
// professeur ôte l'imposition et ferme la maison. Le direct doit le DIRE en rouge et offrir
// « ▶ Mettre … en direct » ; un clic, et l'élève qui recharge entre.
import { ouvrirSonde } from './sonde.mjs';
const s = await ouvrirSonde({ largeur: 1440, hauteur: 900 });
const p = s.page;
try {
  await s.identifier();
  await s.donnerUneSeance(['calc-add', 'num-rang'], { imposer: true });
  const e = await s.entrerCommeEleve();
  await e.faireLaSeance({ questions: 2 });
  await p.waitForFunction(() => !document.getElementById('top-btn-direct').hidden, null, { timeout: 25000 });
  await p.click('#top-btn-direct');
  await p.waitForSelector('.dir-bande', { timeout: 15000 });
  const cid = await p.evaluate(() => [...document.querySelectorAll('[data-ouvrir]')].map(b => b.dataset.ouvrir)[0] || null);
  await p.evaluate(async () => {
    const m = await import('./js/core/espaceProf.js');
    const classes = await m.mesClasses?.();
    const id = (classes && (classes.classes || classes)[0] || {}).id;
    window.__cid = id;
    await m.imposerLaSeance(id, '');
    await m.fermerHorsSeance(id, true);
  });
  await p.reload();
  await s.identifier?.().catch(() => {});
  await p.waitForFunction(() => !document.getElementById('top-btn-direct').hidden, null, { timeout: 25000 });
  await p.click('#top-btn-direct');
  await p.waitForSelector('.dir-alerte-fermee', { timeout: 20000 });
  console.log('alerte :', (await p.textContent('.dir-alerte-fermee')).replace(/\s+/g, ' ').trim());
  console.log('bandeau :', (await p.textContent('.dir-bande-quoi')).replace(/\s+/g, ' ').trim());
  await s.doitSeVoir('.dir-bande [data-mettre-en-cours]');
  console.log('bouton :', (await p.textContent('.dir-bande [data-mettre-en-cours]')).trim());
  await p.screenshot({ path: 'tools/tmp/maison-sans-seance.png' });
  // L'ÉLÈVE, AVANT : la porte est-elle close ?
  const ep = e.page;
  await ep.reload(); await ep.waitForTimeout(4000);
  console.log('élève avant :', ((await ep.textContent('body')).match(/C'est fermé pour le moment/) || ['ouvert'])[0]);
  const vus = []; p.on('request', r => { if (/api/.test(r.url())) vus.push(r.method() + ' ' + new URL(r.url()).pathname + new URL(r.url()).search); });
  p.on('console', m => vus.push('console: ' + m.text().slice(0, 160)));
  await p.click('.dir-bande [data-mettre-en-cours]');
  await p.waitForTimeout(3000);
  console.log('après le clic, réseau et console :', JSON.stringify(vus.filter(v => !/live|en-ligne/.test(v)).slice(0, 8)));
  console.log('3 s après le clic :', JSON.stringify(await p.evaluate(() => ({
    alerte: !!document.querySelector('.dir-alerte-fermee'),
    toast: [...document.querySelectorAll('.toast, [class*=toast]')].map(t => t.textContent.trim()).filter(Boolean).slice(-2),
    fenetre: [...document.querySelectorAll('.modal-overlay')].filter(m => m.getBoundingClientRect().width > 0).map(m => m.textContent.trim().slice(0, 120)) }))));
  await p.waitForFunction(() => !document.querySelector('.dir-alerte-fermee'), null, { timeout: 15000 });
  console.log('après le clic : alerte partie ; bandeau :', (await p.textContent('.dir-bande-quoi')).replace(/\s+/g, ' ').trim());
  await ep.reload(); await ep.waitForTimeout(5000);
  console.log('élève après :', ((await ep.textContent('body')).match(/C'est fermé pour le moment/) || ['entre'])[0]);
  await e.fermer();
  console.log('erreurs', s.erreurs.length, s.erreurs.slice(0, 3), 'fenêtres', s.fenetresNatives.length);
} finally { await s.fermer(); }

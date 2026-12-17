// COMBIEN DE REQUÊTES PART LE SITE, PAR MINUTE — professeur sur le direct, un élève en séance.
// node tools/compteRequetes.mjs. Écrit le 17 décembre, après le bannissement d OVH : 64 appels
// par minute d un seul bouton étaient passés inaperçus pendant six versions. À relancer après
// toute retouche d un battement, d un minuteur ou d un observateur.
import { ouvrirSonde } from './sonde.mjs';
const s = await ouvrirSonde({ largeur: 1440, hauteur: 900 });
const p = s.page;
try {
  await s.identifier();
  await s.donnerUneSeance(['calc-add', 'num-rang'], { imposer: true });
  const e = await s.entrerCommeEleve();
  const ep = e.page || e.p;
  const compte = (page, nom) => { const t = {}; page.on('request', r => { const u = new URL(r.url()); if (/api|\.php/.test(u.pathname)) { const k = u.pathname.replace(/\/api\/?(index\.php)?/, '') + (u.search.match(/route=[^&]*/) || [''])[0]; t[k] = (t[k] || 0) + 1; } }); return t; };
  await p.waitForFunction(() => !document.getElementById('top-btn-direct').hidden, null, { timeout: 25000 });
  await p.click('#top-btn-direct');
  await p.waitForSelector('.dir-bande', { timeout: 15000 });
  const tp = compte(p, 'prof');
  const te = ep ? compte(ep, 'élève') : null;
  await p.waitForTimeout(60000);
  console.log('PROF en 60 s :', JSON.stringify(tp), 'total', Object.values(tp).reduce((a, b) => a + b, 0));
  if (te) console.log('ÉLÈVE en 60 s :', JSON.stringify(te), 'total', Object.values(te).reduce((a, b) => a + b, 0));
  else console.log('page élève introuvable :', Object.keys(e));
  await e.fermer();
} finally { await s.fermer(); }

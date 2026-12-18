// LE SUIVI DE COURSE ET LA BULLE « ENCOURAGER » (remarque 232).
// Le professeur lance MultiKart ou le Sprint : le direct montre le classement
// de la course ; un clic sur un coureur ouvre la bulle ; un mot tout fait part ;
// l'élève, DANS son jeu, voit le bandeau du mot (et non une fenêtre cachée
// sous le voile du jeu).
//   node tools/sondeCourseEtEncourager.mjs [kart|sprint]
import { ouvrirSonde } from './sonde.mjs';
const JEU = process.argv[2] === 'sprint' ? 'sprint' : 'kart';
const VOILE = JEU === 'sprint' ? '.sdc-voile' : '.kdc-voile';
const s = await ouvrirSonde({ largeur: 1440, hauteur: 900 });
const p = s.page;
const lire = (pg, sel) => pg.locator(sel).first().innerText({ timeout: 3000 }).then(t => t.replace(/\s+/g, ' ').trim()).catch(() => '—');
try {
  await s.identifier();
  await s.donnerUneSeance(['calc-add'], { imposer: true });
  const e = await s.entrerCommeEleve();
  const reseau = [];
  e.page.on('pageerror', (x) => reseau.push('ERREUR élève : ' + x.message.slice(0, 200)));
  e.page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') reseau.push('console élève : ' + m.text().slice(0, 160)); });
  p.on('console', (m) => { if (/mot|bulle|message/i.test(m.text())) reseau.push('console prof : ' + m.text().slice(0, 160)); });
  p.on('request', (r) => { if (r.method() === 'POST') reseau.push('POST ' + r.url().replace(/^.*?\/api/, '/api')); });
  p.on('response', async (r) => { if (r.url().includes('/teacher/message')) reseau.push('prof → ' + r.status() + ' ' + (await r.text().catch(() => '')).slice(0, 160)); });
  e.page.on('response', async (r) => { if (r.url().endsWith('/session')) { const t = await r.text().catch(() => ''); const m = t.match(/"messages":\[[^\]]*\]/); if (m && m[0].length > 14) reseau.push('élève ← ' + m[0].slice(0, 160)); } });
  await p.click('#top-btn-classe');
  await p.waitForSelector('.ec-carte[data-ouvrir]', { timeout: 20000 });
  await p.locator('.ec-carte[data-ouvrir]').first().click();
  await p.locator('[data-outil="jeux"]:visible').first().click();
  await p.locator(`.gjc-carte[data-outil="${JEU}"]:visible`).first().click();
  await p.click(`[data-${JEU}-go]`);
  await p.waitForTimeout(1500);
  for (const croix of ['[data-kpj-fermer]', '[data-sdc-quitter]']) if (await p.locator(`${croix}:visible`).count()) await p.click(croix);
  await e.page.waitForSelector(VOILE, { timeout: 45000 });
  await e.page.evaluate(() => {
    window.__journal = [];
    document.addEventListener('seance_distante', (ev) => window.__journal.push('seance: mots=' + ((ev.detail.messages || []).length) + ' sortie=' + !!document.querySelector('[data-jdc-sortie]')));
    new MutationObserver((ms) => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1 && (n.matches('[data-mot-en-jeu]') || n.id === 'mot-du-prof' || n.querySelector?.('#mot-du-prof'))) window.__journal.push('ajouté: ' + (n.className || n.id) + ' ' + Date.now()); }))).observe(document.body, { childList: true, subtree: true });
  });
  console.log('élève dans le jeu :', await e.page.locator('[data-jdc-sortie]').count() ? 'oui (pastille de sortie)' : 'NON');
  await p.waitForSelector('.dsj-course', { timeout: 30000 });
  await p.waitForSelector('.dsj-cl', { timeout: 30000 });
  console.log('SUIVI COURSE :', await lire(p, '.dsj-course'));
  await p.screenshot({ path: `tools/tmp/course-${JEU}.png` });
  await s.doitEtreUnique('.dsj-cl[data-encourager]');
  await p.click('.dsj-cl[data-encourager]');
  await p.waitForSelector('.dsj-bulle', { timeout: 5000 });
  console.log('BULLE        :', await lire(p, '.dsj-bulle'));
  await p.screenshot({ path: `tools/tmp/bulle-${JEU}.png` });
  const attente = e.page.waitForSelector('[data-mot-en-jeu]', { timeout: 40000 }).then(async () => {
    const texte = await lire(e.page, '[data-mot-en-jeu]');
    await e.page.screenshot({ path: `tools/tmp/mot-en-jeu-${JEU}.png` });
    const qui = await e.page.evaluate(() => {
      const b = document.querySelector('[data-mot-en-jeu]').getBoundingClientRect();
      const el = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
      return el && el.closest('[data-mot-en-jeu]') ? 'le bandeau (au-dessus du jeu)' : (el ? String(el.className) : 'rien');
    });
    return { texte, qui };
  }, () => null);
  const mot = await p.locator('.dsj-bulle [data-bulle-mot]').first().getAttribute('data-bulle-mot');
  await p.locator('.dsj-bulle [data-bulle-mot]').first().click();
  await p.waitForTimeout(1200);
  console.log('bulle fermée :', (await p.locator('.dsj-bulle').count()) === 0, '| toast :', await lire(p, '#toast-container'));
  const t0 = Date.now();
  const vu = await attente;
  console.log('ÉLÈVE        : bandeau', vu ? `vu en ${Math.round((Date.now() - t0) / 1000)} s au plus : « ${vu.texte} » | au centre : ${vu.qui} | envoyé : ${mot}` : 'JAMAIS VU');
  console.log('RÉSEAU :', JSON.stringify([...new Set(reseau)].filter(x => !/live|session|jeu/.test(x)).slice(0, 12)));
  console.log('JOURNAL ÉLÈVE :', JSON.stringify(await e.page.evaluate(() => window.__journal)));
  console.log('fenêtre « Message » sous le jeu :', await e.page.locator('#mot-du-prof').count());
  await p.locator(`.gjc-carte[data-outil="${JEU}"]:visible`).first().click().catch(() => {});
  if (await p.locator(`[data-${JEU}-stop]:visible`).count()) {
    await p.click(`[data-${JEU}-stop]`);
    await p.waitForSelector('.dsj-fin', { timeout: 25000 }).catch(() => {});
    console.log('FIN          :', await lire(p, '.dsj-fin'));
  }
  console.log('erreurs prof', s.erreurs.length, s.erreurs.slice(0, 3), '| fenêtres', s.fenetresNatives.length);
  await e.fermer();
} finally { await s.fermer(); }

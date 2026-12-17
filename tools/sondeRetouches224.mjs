// LES DOUZE RETOUCHES DE LA REMARQUE 224, dans le navigateur : Préparer (la
// pastille dite en mots, les titres entiers, le nom du parcours, l'étape de
// l'aperçu en vue), Mes classes (● En direct, l'ordre, la maison, la pause,
// le bonjour), la fiche d'une classe (Modifier, Voir ses jeux, Les élèves).
import { ouvrirSonde } from './sonde.mjs';
const s = await ouvrirSonde({ largeur: 1440, hauteur: 760 });
const p = s.page;
try {
  await s.identifier();
  // ── PRÉPARER ──
  const etapes = ['calc-add', ['num-divisibilite', { repartition: '5:2,7:4/2,3:k/42' }],
    'calc-sub', 'calc-add', 'calc-sub', 'calc-add', 'calc-sub', ['num-divisibilite', { repartition: '3-5' }]];
  await s.poserParcours(etapes, { nom: 'Séance 6 ème avant les vacances' });
  await p.waitForTimeout(800);
  const pastilles = await p.locator('.pstep-regle').allInnerTexts();
  console.log('pastilles :', pastilles);
  const titres = await p.evaluate(() => [...document.querySelectorAll('.path-step--exo .path-step-title > :last-child')]
    .map(t => `${t.textContent.trim()}${t.scrollWidth > t.clientWidth + 1 ? ' [COUPÉ]' : ''}`));
  console.log('titres :', titres);
  const nom = await p.evaluate(() => { const i = document.getElementById('path-name-input'); return { large: i.clientWidth, texte: i.scrollWidth }; });
  console.log('nom du parcours : largeur', nom.large, '/ texte', nom.texte, nom.texte > nom.large + 2 ? 'COUPÉ' : 'entier');
  await s.photo('#builder-center-col', 'tools/tmp/r224-preparer.png');
  // L'étape 8 montrée dans l'aperçu : se voit-elle dans la liste ?
  if (!(await p.locator('.vap-vivant').count())) { await p.click('#btn-volet-apercu').catch(() => {}); await p.waitForTimeout(500); }
  await p.evaluate(() => { const l = document.querySelector('#path-container'); const c = l && l.closest('[style*=overflow], #builder-center-col'); });
  await p.evaluate(async () => { const { selectStep } = await import('./js/ui/builder.js'); });
  await p.locator('.path-step').nth(7).click({ position: { x: 160, y: 18 } });
  await p.waitForTimeout(400);
  await p.evaluate(() => { const c = document.querySelector('#builder-center-col .builder-scroll, #builder-center-col'); (document.scrollingElement).scrollTop = 0; document.querySelectorAll('*').forEach(e => { if (e.scrollTop > 0 && e.closest('#builder-center-col')) e.scrollTop = 0; }); });
  await p.waitForTimeout(300);
  // l'aperçu est redessiné (autre étape puis retour) pour déclencher la mise en vue
  await p.locator('.path-step').nth(0).click({ position: { x: 160, y: 18 } }).catch(() => {});
  await p.evaluate(() => document.querySelectorAll('*').forEach(e => { if (e.scrollTop > 0 && e.closest('#builder-center-col')) e.scrollTop = 0; }));
  await p.evaluate(async () => { document.querySelector('.path-step:nth-of-type(8)'); });
  console.log('étape 8 en vue après un tour par l\'aperçu :', await s.seVoit('.path-step[data-step-id="e8"]'));
  // ── MES CLASSES ──
  await s.donnerUneSeance(['calc-add'], { imposer: true, nom: 'Relatifs' });
  await p.click('#top-btn-classe');
  await p.waitForSelector('[data-ouvrir]', { timeout: 20000 });
  await p.waitForTimeout(800);
  console.log('cartes :', (await p.locator('.ec-carte-nom').allInnerTexts()).join(', '));
  console.log('bonjour :', (await p.locator('.ec-bonjour, [class*=bonjour]').first().innerText().catch(() => '?')).split('\n')[0]);
  console.log('séance de la carte :', (await p.locator('.ec-carte-seance').first().innerText()).replace(/\s+/g, ' '));
  console.log('maison :', await p.locator('.ec-maison-btn').first().evaluate(b => `${b.textContent.trim()} · ${b.className} · ${getComputedStyle(b).color}`));
  await s.photo('#zone-classe', 'tools/tmp/r224-classes.png');
  // ── LA CLASSE ──
  await p.locator('[data-ouvrir]').first().click();
  await p.waitForSelector('[data-onglet="seances"]', { timeout: 20000 });
  await p.click('[data-onglet="seances"]');
  await p.waitForSelector('.ec-encours', { timeout: 20000 });
  await p.waitForTimeout(500);
  console.log('Modifier dans la rangée des réglages :', await p.locator('.ec-encours-reglages > .ec-encours-gerer').count());
  console.log('opacité de « Les élèves » :', await p.locator('.ec-onglet--apart').evaluate(b => getComputedStyle(b).opacity));
  await s.photo('#zone-classe', 'tools/tmp/r224-classe.png');
  console.log('erreurs', s.erreurs.length, s.erreurs.slice(0, 3), 'fenêtres', s.fenetresNatives.length);
} finally { await s.fermer(); }

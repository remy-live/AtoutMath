// LE DIRECT SIMPLIFIÉ, AU NAVIGATEUR (remarque 208) — node tools/sondeDirectSimplifie.mjs [1440|390]
// Un élève entre ; le professeur ouvre le direct par « Le direct » de la barre du haut, puis
// passe chaque geste : Outils ▾, le panneau et sa croix, le mot à tous, le catalogue, la fiche
// d'un élève, la barre des cochés, Ranger ▾, Montrer ▾. Remplace tools/piloteAuDoigt.mjs,
// qui mesurait l'ancienne colonne de commandes.
import { ouvrirSonde } from './sonde.mjs';
const largeur = Number(process.argv[2] || 1440);
const s = await ouvrirSonde({ largeur, hauteur: largeur < 500 ? 844 : 900 });
const p = s.page;
try {
  await s.identifier();
  await s.donnerUneSeance(['calc-add', 'num-rang'], { imposer: true });
  const e = await s.entrerCommeEleve();
  // L'ÉLÈVE COMMENCE : la grille n'a de colonnes qu'une fois la séance ouverte.
  console.log('élève :', JSON.stringify((({ fin, questions }) => ({ fin, questions }))(await e.faireLaSeance({ questions: 2 }))));
  await p.waitForFunction(() => !document.getElementById('top-btn-direct').hidden, null, { timeout: 25000 });
  await p.click('#top-btn-direct');
  await p.waitForSelector('.dir-bande', { timeout: 15000 });
  // 1. Outils ▾ → Compte à rebours
  await s.doitEtreUnique('.dir-bande [data-dir-menu]');
  await p.click('.dir-bande [data-dir-menu]');
  await s.doitSeVoir('.dir-bande .dir-menu [data-outil="chrono"]');
  await p.click('.dir-bande .dir-menu [data-outil="chrono"]');
  await p.waitForSelector('.ec-pilote-panneau');
  const panneau = await p.evaluate(() => { const r = document.querySelector('.ec-pilote-panneau').getBoundingClientRect(); return { x: Math.round(r.x), w: Math.round(r.width), titre: document.querySelector('.dir-panneau-tete b').textContent }; });
  console.log('panneau', JSON.stringify(panneau));
  await p.screenshot({ path: `tools/tmp/direct-panneau-${largeur}.png` });
  await p.click('[data-outil-fermer]');
  await p.waitForTimeout(300);
  console.log('fermé :', await p.evaluate(() => !document.querySelector('.ec-pilote-panneau')));
  // 2. Un mot à tous
  // AU TÉLÉPHONE, LE MOT À TOUS EST DANS « OUTILS ▾ » (remarque 215).
  if (largeur < 768) { await p.click('.dir-bande [data-dir-menu]'); await p.click('.dir-menu .dir-menu-tel[data-outil="mot"]'); }
  else await p.click('.dir-bande > .dir-bande-gestes > [data-outil="mot"]');
  await s.doitSeVoir('#ec-mot');
  await p.fill('#ec-mot', 'Prenez le cahier rouge');
  await p.click('[data-mot-classe]');
  await p.waitForTimeout(800);
  // 3. PASTILLES : rien d'inhabituel → pas de rangée ; « Outils ▾ » dit l'état
  // du catalogue et le ferme ; fermé, la pastille paraît ; rouvert, elle part.
  const pastilles = () => p.evaluate(() => [...document.querySelectorAll('.dir-etats .dir-etat')].map(b => b.textContent.trim().replace(/\s+/g, ' ')));
  console.log('pastilles au départ :', JSON.stringify(await pastilles()));
  await p.click('.dir-bande [data-dir-menu]');
  await s.doitSeVoir('.dir-bande .dir-menu [data-pause]');
  console.log('menu, catalogue :', (await p.textContent('.dir-bande .dir-menu [data-pause]')).trim().replace(/\s+/g, ' '));
  await p.click('.dir-bande .dir-menu [data-pause]');
  await p.waitForSelector('.dir-etats [data-pause]', { timeout: 8000 });
  console.log('fermé → pastilles :', JSON.stringify(await pastilles()));
  await p.click('.dir-etats [data-pause]');
  await p.waitForFunction(() => !document.querySelector('.dir-etats [data-pause]'), null, { timeout: 8000 });
  console.log('rouvert → pastilles :', JSON.stringify(await pastilles()));
  // 3 bis. Séance imposée : la grille par défaut, un signe dans chaque case.
  if (largeur < 768) {
    await p.waitForSelector('.ec-rang', { timeout: 30000 });
    console.log('téléphone : lignes ; signes :', JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('.ec-rang .ec-signe')].map(x => x.textContent))));
    await p.click('.dir-ranger .dir-menu-hote:nth-child(2) [data-dir-menu]');
    await p.click('.dir-ranger [data-forme-direct="grille"]');
  }
  await p.waitForSelector('.grd-cadre', { timeout: 30000 });
  console.log('grille ; cases :', JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('.grd-ligne .grd-case')].map(b => b.textContent.trim().replace(/\s+/g, ' ')))));
  console.log('en-tête :', JSON.stringify(await p.evaluate(() => { const t = document.querySelector('.clt-ligne'); return { h: Math.round(t.getBoundingClientRect().height), texte: t.textContent.trim().replace(/\s+/g, ' ').slice(0, 120) }; })));
  await p.screenshot({ path: `tools/tmp/direct-grille-${largeur}.png` });
  await p.click('.dir-ranger .dir-menu-hote:nth-child(2) [data-dir-menu]');
  await p.click('.dir-ranger [data-forme-direct="lignes"]');
  await p.waitForSelector('.ec-rang', { timeout: 8000 });
  // 4. Clic élève → fiche ; cocher → barre
  await p.click('.ec-rang .ec-rang-qui');
  await s.doitSeVoir('.ec-fiche', 'la fiche, sous la ligne', { defiler: true });
  if (largeur < 768) {
    console.log('feuille du bas :', JSON.stringify(await p.evaluate(() => { const r = document.querySelector('.ec-fiche').getBoundingClientRect(); return { bas: Math.round(innerHeight - r.bottom), haut: Math.round(r.top), position: getComputedStyle(document.querySelector('.ec-fiche')).position }; })));
    await p.screenshot({ path: `tools/tmp/direct-fiche-${largeur}.png` });
    await p.click('.ec-fiche-fermer');
    await p.waitForFunction(() => !document.querySelector('.ec-fiche'), null, { timeout: 5000 });
    console.log('la croix referme : oui');
    console.log('bandeau :', await p.evaluate(() => [...document.querySelectorAll('.dir-bande-gestes > .dir-geste, .dir-bande-gestes .dir-menu-hote > .dir-geste')].filter(b => b.offsetWidth > 0).map(b => b.textContent.trim()).join(' | ')));
  }
  console.log('fiche gestes :', await p.evaluate(() => [...document.querySelectorAll('.ec-fiche-gestes button')].map(b => b.textContent.trim().replace(/\s+/g,' ')).join(' | ')));
  console.log('barre cachée avant :', await p.evaluate(() => document.querySelector('.dir-choisis').hidden));
  await p.click('.ec-rang [data-choix]');
  await s.doitSeVoir('.dir-choisis');
  console.log('barre :', (await p.textContent('.dir-choisis')).trim().replace(/\s+/g, ' '));
  await p.screenshot({ path: `tools/tmp/direct-coche-${largeur}.png` });
  await p.click('[data-choisis-rien]');
  console.log('barre cachée après :', await p.evaluate(() => document.querySelector('.dir-choisis').hidden));
  // 5. Ranger ▾
  await p.click('.dir-ranger [data-dir-menu]');
  await p.click('[data-ordre-direct="urgence"]');
  console.log('ranger :', (await p.textContent('[data-dir-libelle-ordre]')).trim(), 'menu fermé :', await p.evaluate(() => [...document.querySelectorAll('.dir-menu')].every(m => m.hidden)));
  // 6. Montrer ▾ grille
  await p.click('.dir-ranger .dir-menu-hote:nth-child(2) [data-dir-menu]');
  await p.click('.dir-ranger [data-forme-direct="grille"]');
  await p.waitForSelector('.grd-cadre', { timeout: 8000 });
  console.log('grille : ok');
  await p.click('.dir-ranger .dir-menu-hote:nth-child(2) [data-dir-menu]');
  await p.click('.dir-ranger [data-forme-direct="lignes"]');
  await p.waitForTimeout(500);
  await e.fermer();
  console.log('erreurs', s.erreurs.length, s.erreurs.slice(0, 3), 'fenêtres', s.fenetresNatives.length);
} finally { await s.fermer(); }

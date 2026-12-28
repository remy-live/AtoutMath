// LE RÉGLAGE « STYLE DE TES ÉCRANS », AU CLIC — et l'élève qui n'en voit rien.
//
//   node tools/sondeStyles.mjs
//
// Rémy : « il faut que cela ne soit pas imposé […] que ce soit un paramètre mais
// que du côté prof ». `tools/stylesDuProf.mjs` dit si un style casse un écran ;
// celle-ci dit si le CHOIX se comporte comme promis : rien au départ, le style
// au toucher, gardé au rechargement, quitté en touchant une couleur, retiré dès
// qu'on n'est plus professeur — et jamais téléchargé par un élève.
import { ouvrirSonde } from './sonde.mjs';
import { CLES } from '../js/core/affichage.js';

const echecs = [], exiger = (v, quoi) => { if (!v) echecs.push(quoi); console.log(`  ${v ? '✓' : '✗'} ${quoi}`); };
const etat = (p) => p.evaluate(() => { const c = getComputedStyle(document.body); return { style: document.documentElement.getAttribute('data-style'), theme: document.documentElement.getAttribute('data-theme'), bord: c.getPropertyValue('--border').trim(), action: c.getPropertyValue('--primary').trim(), police: getComputedStyle(document.querySelector('#top-navbar button')).fontFamily.split(',')[0], feuille: !!document.getElementById('feuille-styles') }; });
const s = await ouvrirSonde({ largeur: 1280, hauteur: 860 }), p = s.page;
const roue = async () => { if (!await p.isVisible('#affichage-panneau')) await p.click('#btn-affichage'); await p.waitForSelector('#affichage-panneau:not([hidden])'); };
const toucher = async (sel) => { await roue(); await p.click(sel); await p.waitForTimeout(500); };
try {
    await s.identifier();
    const depart = await etat(p);
    exiger(!depart.style && !depart.feuille, 'au départ : aucun style, et la feuille n\'est pas téléchargée');
    await roue();
    exiger(await p.locator('[data-aff-style]').count() === 8, 'la roue propose « Aujourd\'hui » et sept styles');
    await s.photo('#affichage-panneau', 'tools/tmp/styles-panneau.png');
    // Huit vignettes allongent le panneau : sur l'écran bas d'un portable, le
    // dernier bouton doit rester atteignable.
    await p.setViewportSize({ width: 1366, height: 640 }); const bas = await p.evaluate(() => { const b = document.querySelector('[data-aff-remettre]'); b.scrollIntoView({ block: 'nearest' }); const r = b.getBoundingClientRect(); return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === b; });
    exiger(bas, 'sur un écran de 640 px de haut, « Remettre comme avant » se touche encore'); await p.setViewportSize({ width: 1280, height: 860 });
    await toucher('[data-aff-theme="ocean"]');
    await toucher('[data-aff-style="cabane"]');
    const c = await etat(p);
    exiger(c.style === 'cabane' && c.action === '#23305c', `« La cabane » se pose tout de suite (${c.style}, ${c.action})`);
    exiger(c.theme === 'light', 'sur le thème clair, sans mélange avec Océan');
    exiger(await p.getAttribute('[data-aff-style="cabane"]', 'aria-pressed') === 'true' && await p.locator('.aff-pastilles [aria-pressed="true"]').count() === 0, 'la roue montre le style choisi, et plus aucune couleur');
    await p.focus('#aff-contraste'); await p.keyboard.press('End'); await p.waitForTimeout(300);
    const fort = await etat(p);
    exiger(fort.bord !== c.bord, `le curseur de contraste agit aussi sur un style (${c.bord} → ${fort.bord})`);
    await p.keyboard.press('Home'); await p.waitForTimeout(200);
    await p.reload(); await p.waitForFunction(() => window.__atoutmathPret === true, null, { timeout: 30000 }); await p.waitForTimeout(600);
    const recharge = await etat(p);
    exiger(recharge.style === 'cabane', 'la page rechargée garde le style');
    // LA VUE ÉLÈVE DU PROFESSEUR : le mode change, le style s'en va, et revient.
    // (La sonde repose SON thème à chaque chargement ; on range le nôtre à nouveau.)
    await p.evaluate((k) => localStorage.setItem(k, 'ocean'), CLES.theme);
    await p.click('#btn-role'); await p.waitForFunction(() => !document.body.classList.contains('teacher-mode'), null, { timeout: 8000 }); await p.waitForTimeout(300);
    const eleve = await etat(p);
    exiger(!eleve.style && eleve.theme === 'ocean', `en vue élève, plus de style, et la couleur d'avant revient (${eleve.theme})`);
    // La porte de l'élève recouvre la barre : on appelle les boutons, on ne les vise pas.
    await p.evaluate(() => document.getElementById('btn-affichage').click()); await p.waitForTimeout(300);
    exiger(await p.locator('[data-aff-theme]').count() === 5 && await p.locator('[data-aff-style]').count() === 0, 'et la roue n\'y propose plus les styles');
    await p.keyboard.press('Escape'); await p.evaluate(() => document.getElementById('btn-role').click()); await p.waitForFunction(() => document.body.classList.contains('teacher-mode'), null, { timeout: 8000 }); await p.waitForTimeout(300);
    exiger((await etat(p)).style === 'cabane', 'de retour professeur, le style revient');
    await toucher('[data-aff-theme="forest"]');
    const foret = await etat(p);
    exiger(!foret.style && foret.theme === 'forest', 'toucher une couleur quitte le style');
    await toucher('[data-aff-style="cahier"]'); await toucher('[data-aff-remettre]');
    const remis = await etat(p);
    exiger(!remis.style && remis.theme === 'light' && remis.action === depart.action, '« Remettre comme avant » rend le dessin d\'aujourd\'hui');
    await p.keyboard.press('Escape');
    // LE COMPTE GARDE LE STYLE. Rémy : « il faut que ça se sauvegarde ». Un autre
    // navigateur, vide, où le même professeur s'identifie : c'est le PC du collège.
    const autre = async (avant) => { const c = await p.context().browser().newContext({ viewport: { width: 1280, height: 860 } }), q = await c.newPage(); await q.goto(p.url()); await q.waitForFunction(() => window.__atoutmathPret === true, null, { timeout: 30000 }); await q.evaluate(async () => (await import('./js/core/verrouProf.js')).identifierProf('remy@essai.test', 'motdepassetreslong')); if (avant) await avant(q); await q.reload(); await q.waitForFunction(() => window.__atoutmathPret === true, null, { timeout: 30000 }); await q.waitForTimeout(900); return { q, c }; };
    await toucher('[data-aff-style="mac-uni"]');
    exiger(/avec ton compte/.test(await p.textContent('[data-aff-compte]')), 'la roue dit : « gardé avec ton compte »');
    const college = await autre();
    exiger((await etat(college.q)).style === 'mac-uni', 'sur un autre appareil, le même compte retrouve son style');
    await college.q.click('#btn-affichage'); await college.q.click('[data-aff-style="geometrie"]'); await college.q.waitForTimeout(700); await college.c.close();
    await p.reload(); await p.waitForFunction(() => window.__atoutmathPret === true, null, { timeout: 30000 }); await p.waitForTimeout(900);
    exiger((await etat(p)).style === 'geometrie', 'et le choix fait là-bas revient ici');
    // SANS RÉSEAU : le choix tient sur l'appareil, et part à l'ouverture suivante.
    await p.route('**/teacher/style', r => r.abort()); await toucher('[data-aff-style="epure"]');
    exiger(/prochaine ouverture/.test(await p.textContent('[data-aff-compte]')) && (await etat(p)).style === 'epure', 'serveur muet : le style se pose, et la roue ne dit pas qu\'il est enregistré');
    await p.unroute('**/teacher/style'); await p.reload(); await p.waitForFunction(() => window.__atoutmathPret === true, null, { timeout: 30000 }); await p.waitForTimeout(900);
    const rattrape = await autre();
    exiger((await etat(p)).style === 'epure' && (await etat(rattrape.q)).style === 'epure', 'au retour du serveur, le choix fait hors ligne gagne, partout'); await rattrape.c.close();
    await toucher('[data-aff-style=""]'); const rendu = await autre();
    exiger(!(await etat(p)).style && !(await etat(rendu.q)).style, '« Aujourd\'hui » se choisit comme les autres, et se garde aussi'); await rendu.c.close();
    await p.keyboard.press('Escape');
    // UN VRAI ÉLÈVE, par sa porte, avec un style rangé sur son poste (poste prêté).
    const e = await s.entrerCommeEleve(); const demandes = [];
    e.page.on('request', r => { if (/css\/styles|polices-styles/.test(r.url())) demandes.push(r.url()); });
    await e.page.evaluate((k) => localStorage.setItem(k, 'cahier'), CLES.style); await e.page.reload(); await e.page.waitForFunction(() => window.__atoutmathPret === true, null, { timeout: 30000 }); await e.page.waitForTimeout(800);
    const vu = await etat(e.page);
    exiger(!vu.style && !demandes.length, `chez l'élève : aucun style, et rien de téléchargé (${demandes.length} demande)`);
    await e.fermer();
    exiger(!s.erreurs.length, `erreurs de page : ${s.erreurs.slice(0, 2).join(' | ').slice(0, 200) || 0}`);
    exiger(!s.fenetresNatives.length, 'aucune fenêtre native');
} catch (x) { exiger(false, 'la sonde va au bout — ' + x.message.split('\n')[0]); }
await s.fermer();
if (echecs.length) { console.log(`\nÉCHEC : ${echecs.length}`); process.exit(1); }
console.log('\nLE STYLE EST UN CHOIX, ET SEULEMENT CELUI DU PROFESSEUR.');

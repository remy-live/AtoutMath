// L'ATELIER DES FIGURES DU CHAT GÉOMÈTRE, PAR LES GESTES.
//
//     node tools/sondeChatBoucle.mjs            à la souris, 1366 × 768
//     node tools/sondeChatBoucle.mjs 390        au doigt, 390 × 844
//
// D'ABORD LA REMARQUE 164, qui lui a donné son nom. Rémy : « un élève met des
// blocs dans une boucle, le jette ça plante. Ça a planté que lors des boucles ».
// MESURÉ AVANT CORRECTION : on sortait un bloc d'une boucle pour le poser juste
// dessous — « geste : FIGÉE », « page : NE RÉPOND PLUS ».
//
// PUIS LA REMARQUE 259 : « qu'il n'y ait aucun bug et que l'on puisse bien
// serrer les blocs ». MESURÉ AVANT, sur ces mêmes figures : 80 tapé puis Entrée
// laissait 50 ; « répéter » se posait vide au-dessus de la pile ; rien
// n'arrêtait le chat ; huit blocs sur vingt restaient sous le cadre ; au
// téléphone, la palette ne défilait pas.
import { ouvrirSonde } from './sonde.mjs';

const largeur = Number(process.argv[2]) || 1366, TEL = largeur < 768, dormir = (ms) => new Promise(ok => setTimeout(ok, ms));
const echecs = [], exiger = (vrai, dit, detail = '') => { if (!vrai) echecs.push(dit); console.log(`  ${vrai ? '✓' : '✗'} ${dit}${detail !== '' ? ` — ${detail}` : ''}`); };
const s = await ouvrirSonde({ largeur, hauteur: TEL ? 844 : 768 }), p = s.page;
try {
    await s.identifier(); p.setDefaultTimeout(6000);
    await p.evaluate(() => { for (const k of ['atoutmath-chat-mode-emploi', 'atoutmath-chat-stylo']) localStorage.setItem(k, '1'); });
    const ouvrir = async () => { const r = await s.ouvrirExercice('geo-chat-geometre', { marches: ['10'] }, { questions: 1 }); if (r) throw new Error(r); await dormir(400); await p.evaluate(() => { const b = document.querySelector('[data-emploi-ok]'); if (b) b.click(); }); await dormir(300); };
    await ouvrir();
    let cdp = null; const doigt = async (type, l) => { cdp ||= await p.context().newCDPSession(p); await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: l.map(([x, y]) => ({ x, y })) }); };
    const glisser = async (de, a, o = {}) => {
        const via = o.via || de, pas = [...(o.via ? [o.via] : []), ...Array.from({ length: 10 }, (_, i) => [via[0] + (a[0] - via[0]) * (i + 1) / 10, via[1] + (a[1] - via[1]) * (i + 1) / 10])];
        if (TEL) { await doigt('touchStart', [de]); for (const q of pas) { await doigt('touchMove', [q]); await dormir(12); } if (o.tenir) return; await dormir(40); await doigt('touchEnd', []); await dormir(450); } else { await p.mouse.move(...de); await p.mouse.down(); for (const q of pas) await p.mouse.move(...q); if (o.tenir) return; await p.mouse.up(); await dormir(120); }
        await dormir(230);
    };
    const toucher = async (x, y) => { if (TEL) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); await dormir(120); };
    /** Les pièces de l'atelier, dans l'ordre où elles sont dessinées. */
    const pieces = () => p.evaluate(() => [...document.querySelectorAll('.sc-atelier .sc-piece--vive')].map(g => { const r = g.querySelector('.sc-piece-forme').getBoundingClientRect(); return { t: [...g.children[1].querySelectorAll('text')].map(x => x.textContent).join(' '), x: r.x, y: r.y, w: r.width, h: r.height, dans: g.parentElement.closest('.sc-piece--vive') ? 1 : 0 }; }));
    const dire = async () => (await pieces()).map(x => (x.dans ? '·' : '') + x.t).join(' / ');
    const piece = async (mot, n = 0) => (await pieces()).filter(x => x.t.startsWith(mot))[n];
    const modele = async (mot) => { const h = p.locator('.sc-pal-piece', { hasText: mot }).first(); await h.scrollIntoViewIfNeeded(); await dormir(60); const r = await h.boundingBox(); return [r.x + 8, r.y + 12]; };
    const tirer = async (mot, x, y, o) => { const m = await modele(mot); await glisser(m, [x + 8, y + 12], { ...o, via: [m[0] + 24, m[1] + 2] }); };
    const cadre = async () => p.locator('.sc-atelier').boundingBox();

    // LA PALETTE : un appui ajoute, une seule fois.
    const av = await modele('avancer'); await toucher(...av); exiger((await dire()).split('avancer').length === 2, 'un appui sur la palette ajoute le bloc', await dire());
    const dr = await modele('tourner'); await toucher(...dr);
    // LE NOMBRE
    const champ = async (mot) => p.evaluate((m) => { const g = [...document.querySelectorAll('.sc-atelier .sc-piece--vive')].find(x => x.children[1].textContent.startsWith(m)).querySelector('.sc-piece-champ').getBoundingClientRect(); return [g.x + g.width / 2, g.y + g.height / 2, g.width, g.height]; }, mot);
    const taper = async (t) => { await dormir(60); for (const c of t) await p.keyboard.press(c); };
    let c = await champ('avancer'); await toucher(c[0], c[1]); await taper('80'); await p.keyboard.press('Enter'); await dormir(80); exiger((await dire()).includes('avancer de 80') && !await p.locator('.sc-pop').count(), 'cliquer le nombre, taper 80, Entrée', await dire());
    c = await champ('avancer'); await toucher(TEL ? c[0] - c[2] / 2 - 7 : c[0], c[1]); await taper('120'); const lancer = await p.locator('[data-run]').boundingBox(); await toucher(lancer.x + lancer.width / 2, lancer.y + lancer.height / 2); exiger((await dire()).includes('avancer de 120'), TEL ? 'un doigt à côté de la case l\'ouvre ; 120 puis Lancer sans OK : gardé' : '120 puis Lancer sans OK : gardé', await dire());
    await dormir(2600); exiger((await p.locator('[data-verdict]').innerText()).includes('Pas encore'), 'il dit « Pas encore »'); c = await champ('avancer'); await toucher(c[0], c[1]); await p.locator('.sc-pop [data-signe]').click(); await p.locator('.sc-pop-ok').click(); await dormir(100); exiger((await dire()).includes('avancer de −120') && !(await p.locator('[data-verdict]').innerText()), 'le signe se change, et « Pas encore » s\'efface', await dire());
    // ENVELOPPER
    const t0 = await piece('avancer'); await tirer('répéter', t0.x, t0.y, { tenir: true }); const ombre = await p.evaluate(() => { const f = document.querySelector('.sc-fantome .sc-piece-forme'); return f && f.closest('.sc-fantome').style.display !== 'none' ? f.getBoundingClientRect().height : 0; }); await p.screenshot({ path: `tools/tmp/chat-ombre-${largeur}.png` }); if (TEL) { await doigt('touchEnd', []); await dormir(450); } else await p.mouse.up(); await dormir(250);
    exiger(ombre > 80, 'l\'ombre du « répéter » s\'ouvre autour de la pile', `${ombre.toFixed(0)} px`); exiger((await pieces()).filter(x => x.dans).length === 2, 'lâché, il enveloppe les deux blocs', await dire());
    // SERRER : aucun jour entre deux blocs
    const deux = (await pieces()).filter(x => x.dans), jour = deux[1].y - (deux[0].y + deux[0].h); exiger(jour < .6 && jour > -12, 'les blocs se touchent', `${jour.toFixed(1)} px (le tenon entre dans l'encoche)`);
    // SORTIR UN BLOC DE LA BOUCLE, POSÉ JUSTE DESSOUS — remarque 164
    const b = await piece('répéter'), q = (await pieces()).filter(x => x.dans)[1];
    const geste = await Promise.race([glisser([q.x + 12, q.y + 8], [b.x + 14, b.y + b.h + 6]).then(() => 'ok'), new Promise(ok => setTimeout(() => ok('FIGÉE'), 8000))]); exiger(geste === 'ok' && await Promise.race([p.evaluate(() => 1), new Promise(ok => setTimeout(() => ok(0), 4000))]), 'sortir un bloc de la boucle ne fige rien', geste); exiger((await pieces()).filter(x => x.dans).length === 1, 'il est sous la boucle', await dire());
    // ANNULER
    const avant = await dire(); await p.locator('[data-defaire]').click(); await dormir(80); exiger((await pieces()).filter(x => x.dans).length === 2, 'annuler le remet dedans', await dire()); await p.locator('[data-vider]').click(); await dormir(100); exiger((await pieces()).length === 1, 'tout enlever'); await p.locator('[data-defaire]').click(); await dormir(100); exiger((await pieces()).length === 4, 'annuler rend tout le programme', `${avant} → ${await dire()}`);
    // COIFFER UNE PILE POSÉE TOUT EN HAUT : elle reste dans le cadre
    await p.locator('[data-vider]').click(); await dormir(80); const K = await cadre(), px = K.x + (TEL ? 60 : 320); await tirer('avancer', px, K.y + 3); const libre = await piece('avancer'); await tirer('répéter', libre.x - 14, libre.y - 24); const r0 = await piece('répéter'); exiger(r0.y >= K.y - 1 && (await pieces()).filter(x => x.dans).length === 1, 'coiffée d\'un « répéter », la pile reste visible', `${(r0.y - K.y).toFixed(0)} px sous le bord`);
    // UN LONG PROGRAMME : il se fait défiler
    await p.locator('[data-vider]').click(); await dormir(80); await p.evaluate(() => document.querySelector('.sc-pal-piece').focus()); for (let i = 0; i < 20; i++) await p.keyboard.press('Enter'); await dormir(100); let l = await pieces(); const K2 = await cadre(); exiger(l.length === 21, 'au clavier, Entrée ajoute (vingt blocs)', l.length - 1); exiger(l.at(-1).y + l.at(-1).h < K2.y + K2.height, 'le dernier ajouté est sous les yeux', `${Math.round(K2.y + K2.height - l.at(-1).y - l.at(-1).h)} px avant le bord`);
    await glisser([K2.x + K2.width - 30, K2.y + 30], [K2.x + K2.width - 30, K2.y + 330]); await glisser([K2.x + K2.width - 30, K2.y + 30], [K2.x + K2.width - 30, K2.y + 630]); await glisser([K2.x + K2.width - 30, K2.y + 30], [K2.x + K2.width - 30, K2.y + 630]); l = await pieces(); exiger(l[0].y >= K2.y && l[0].y < K2.y + 40, 'tirer le fond ramène au début', `${Math.round(l[0].y - K2.y)} px`);
    if (!TEL) { await p.mouse.move(K2.x + 400, K2.y + 200); for (let i = 0; i < 12; i++) await p.mouse.wheel(0, 400); await dormir(200); l = await pieces(); exiger(l.at(-1).y < K2.y + K2.height, 'la molette mène au bout'); }
    // ARRÊTER, PUIS EFFACER EN COURS DE ROUTE
    const poser = (x) => p.evaluate((q) => window.__sondeRunner.handle.poserLeProgramme(q), x); const longue = [{ type: 'repeter', valeur: 360, corps: [{ type: 'avancer', valeur: 1 }, { type: 'droite', valeur: 1 }] }];
    if (await p.evaluate(() => !!(window.__sondeRunner.handle && window.__sondeRunner.handle.poserLeProgramme))) {
        await poser(longue); await p.locator('[data-run]').click(); await dormir(500); exiger((await p.locator('[data-run]').innerText()).includes('Arrêter'), '« Lancer » devient « Arrêter »'); await p.locator('[data-run]').click(); await dormir(120); exiger((await p.locator('[data-run]').innerText()).includes('Lancer') && !(await p.locator('[data-verdict]').innerText()), 'arrêté net, sans être jugé');
        const t = Date.now(); await p.locator('[data-run]').click(); await p.waitForFunction(() => document.querySelector('[data-run]').textContent.includes('Lancer'), null, { timeout: 15000 }); const d = (Date.now() - t) / 1000; exiger(d < 5.5, '« répéter 360 » tient dans les quatre secondes promises', `${d.toFixed(1)} s`);
        await poser(longue); await p.locator('[data-run]').click(); await dormir(400); await p.locator('[data-clear]').click(); await dormir(200); exiger((await p.locator('[data-run]').innerText()).includes('Lancer'), 'effacer en cours de route arrête le chat');
    } else exiger(false, 'le jeu se laisse poser un programme');
    if (TEL) { const P = await p.locator('.sc-palette').boundingBox(), y0 = await p.evaluate(() => document.querySelector('.sc-palette').scrollTop = 0), n = (await pieces()).length; await glisser([P.x + 30, P.y + P.height - 40], [P.x + 32, P.y + 20]); const y1 = await p.evaluate(() => document.querySelector('.sc-palette').scrollTop); const deb = await p.evaluate(() => { const e = document.querySelector('.sc-palette'); return e.scrollHeight - e.clientHeight; }); exiger((y1 > y0 || deb < 4) && (await pieces()).length === n, 'la palette défile sous le doigt, sans rien poser', `${y0} → ${Math.round(y1)} sur ${deb}`); }
    else { const m = await modele('avancer'), n = (await pieces()).length; await p.mouse.click(...m, { button: 'right' }); await dormir(100); exiger((await pieces()).length === n, 'le clic droit n\'ajoute rien'); }
    const O = await p.locator('.sc-outils').boundingBox(), KK = await cadre(); exiger(O.x >= KK.x && O.x + O.width <= KK.x + KK.width + 1, 'la barre d\'outils tient dans l\'atelier', `${Math.round(O.width)} px pour ${Math.round(KK.width)}`);
    await p.screenshot({ path: `tools/tmp/chat-atelier-${largeur}.png` });
    exiger(!s.erreurs.length && !s.fenetresNatives.length, 'aucune erreur de page', s.erreurs.join(' | '));
} catch (e) { echecs.push('arrêt'); console.log(`  ✗ ARRÊT : ${e.message.split('\n')[0]}\n${(e.stack || '').split('\n').filter(l => l.includes('sondeChat')).slice(0, 2).join('\n')}`); await p.screenshot({ path: `tools/tmp/chat-arret-${largeur}.png` }).catch(() => { }); } finally { await s.fermer(); }
console.log(echecs.length ? `CHAT ${largeur} : ${echecs.length} ÉCHEC(S) — ${echecs.join(' ; ')}` : `CHAT ${largeur} : TOUT PASSE`); process.exit(echecs.length ? 1 : 0);

// LE STUDIO SCRATCH, PAR LES GESTES — à la souris, au doigt, puis en parcours.
//
//     node tools/sondeStudioScratch.mjs souris       assembler, taper, annuler (1366)
//     node tools/sondeStudioScratch.mjs doigt        le même au téléphone (390), au doigt
//     node tools/sondeStudioScratch.mjs outils       menus, listes, mes blocs, lutins, fichiers
//     node tools/sondeStudioScratch.mjs programmes   des programmes sur la vraie scène
//     node tools/sondeStudioScratch.mjs eleve        dans un parcours, « J'ai fini »
//     node tools/sondeStudioScratch.mjs robot        l'aperçu du catalogue, et le projet retrouvé
//     node tools/sondeStudioScratch.mjs creux        aucun blanc sous un « répéter indéfiniment »
//
// RÉMY : « qu'il n'y ait aucun bug et que l'on puisse bien serrer les blocs ».
// La sonde prend les blocs là où un élève les prend et les lâche à côté, exprès.
// Chaque mode dure moins d'une minute ; ils se lancent ensemble.

import { readFileSync } from 'node:fs';
import { ouvrirSonde } from './sonde.mjs';

const quoi = process.argv[2] || 'souris', TEL = quoi === 'doigt', DEPART = .72;
const dormir = (ms) => new Promise(ok => setTimeout(ok, ms));
const echecs = [];
const exiger = (vrai, dit, detail = '') => { if (!vrai) echecs.push(dit); console.log(`  ${vrai ? '✓' : '✗'} ${dit}${detail !== '' ? ` — ${detail}` : ''}`); };

// ── CE QU'ON LIT ET CE QU'ON FAIT ────────────────────────────────────────────
function mains(page) {
    let cdp = null;
    const J = (f, a) => page.evaluate(`(${f})(document.querySelector('.studio-hote').studio.jeu, ${JSON.stringify(a ?? null)}, document.querySelector('.studio-hote').shadowRoot)`);
    const doigt = async (type, l) => { cdp ||= await page.context().newCDPSession(page); await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: l.map(([x, y], id) => ({ x, y, id })) }); };
    const M = {
        J,
        /** Les scripts du lutin choisi, en une ligne. */
        lire: () => J(`(j) => { const t = b => b.op + (b.a && Object.keys(b.a).length ? '(' + Object.values(b.a).map(x => x && x.op ? t(x) : x).join(',') + ')' : '') + (b.d ? '[' + b.d.map(t).join(' ') + ']' : '') + (b.e ? '{' + b.e.map(t).join(' ') + '}' : ''); return j.objet().scripts.map(s => s.blocs.map(t).join(' ')).join(' | '); }`),
        boite: (op, n = 0) => J(`(j, [op, n], r) => { const f = [], w = l => { for (const b of l) { f.push(b); for (const x of Object.values(b.a || {})) if (x && x.op) w([x]); w(b.d || []); w(b.e || []); } }; for (const s of j.objet().scripts) w(s.blocs); const c = f.filter(b => b.op === op)[n]; if (!c) return null; const g = r.querySelector('.st-svg [data-b="' + c.id + '"] > path').getBoundingClientRect(); return { x: g.x, y: g.y, w: g.width, h: g.height, id: c.id }; }`, [op, n]),
        case: (op, k = 0) => J(`(j, [op, k], r) => { const f = [], w = l => { for (const b of l) { f.push(b); for (const x of Object.values(b.a || {})) if (x && x.op) w([x]); w(b.d || []); w(b.e || []); } }; for (const s of j.objet().scripts) w(s.blocs); const c = f.find(b => b.op === op), g = [...r.querySelectorAll('.st-svg .st-case')].filter(x => x.closest('[data-b]').dataset.b === c.id)[k].getBoundingClientRect(); return [g.x + g.width / 2, g.y + g.height / 2]; }`, [op, k]),
        famille: async (f) => { const b = page.locator(`.st-familles [data-f="${f}"]`); await (TEL ? b.tap() : b.click()); await dormir(70); },
        modele: async (f, op) => {
            await M.famille(f);
            const i = await J(`(j, [f, op], r) => [...r.querySelectorAll('.st-palette section[data-f="' + f + '"] .st-modele')].findIndex(m => m.getAttribute('aria-label') === op)`, [f, op]);
            if (i < 0) throw new Error(`pas de bloc « ${op} » dans ${f}`);
            const m = page.locator(`.st-palette section[data-f="${f}"] .st-modele`).nth(i); await m.scrollIntoViewIfNeeded(); return m;
        },
        /** Tire un bloc de la palette et le lâche, son coin haut-gauche en (x, y). */
        poser: async (f, op, x, y, o = {}) => {
            const r = await (await M.modele(f, op)).boundingBox(), gx = 6, gy = r.height * .5;
            await M.glisser([r.x + gx, r.y + gy], [x + gx, y + gy], { ...o, vers: TEL ? [r.x + gx + 2, r.y + gy - 40] : [r.x + gx + 30, r.y + gy + 5] });
        },
        glisser: async (de, a, o = {}) => {
            const pas = [...(o.vers ? [o.vers] : []), ...Array.from({ length: 8 }, (_, i) => { const d = o.vers || de; return [d[0] + (a[0] - d[0]) * (i + 1) / 8, d[1] + (a[1] - d[1]) * (i + 1) / 8]; })];
            if (TEL) { await doigt('touchStart', [de]); for (const p of pas) { await doigt('touchMove', [p]); await dormir(12); } if (o.tenir) return; await dormir(40); await doigt('touchEnd', []); /* Chrome avale l'appui qui suit de trop près un geste vif */ await dormir(420); } else { await page.mouse.move(...de); await page.mouse.down(); for (const p of pas) await page.mouse.move(...p); if (o.tenir) return; await dormir(40); await page.mouse.up(); }
            await dormir(70);
        },
        doigt, toucher: async (p) => { if (TEL) await page.touchscreen.tap(...p); else await page.mouse.click(...p); await dormir(90); },
        bouton: async (sel) => { const b = page.locator(sel); await (TEL ? b.tap() : b.click()); await dormir(90); },
        /** Remplace le projet par ces scripts-là. `b(op, a, c, d, e)` y est un bloc neuf. */
        ecrire: (scripts, prep = '') => page.evaluate(`(async () => { const j = document.querySelector('.studio-hote').studio.jeu, P = await import('/js/core/studio/projet.js'); const b = (op, a, c, d, e) => { const x = P.blocNeuf(op, { ...(a ? { a } : {}), ...(c ? { c } : {}) }); if (d) x.d = d; if (e) x.e = e; return x; }, v = (V) => b('variable', null, { V }); const p = P.projetNeuf(), chat = p.lutins[0]; p.scene.vars = [{ id: 'r', nom: 'r', v: 0 }]; ${prep}; chat.scripts = (${scripts}).map((blocs, i) => ({ x: 40, y: 40 + 260 * i, blocs })); await j.ouvrir(p); })()`),
        r: () => J(`(j) => j.machine().scene.vars.get('r')`),
        fini: async (ms = 6000) => { const t = Date.now(); while (Date.now() - t < ms) { if (!await J(`(j) => j.machine().tourne`)) return true; await dormir(40); } return false; },
        lancer: async (ms) => { await M.bouton('[data-a="drapeau"]'); return M.fini(ms); }
    };
    return M;
}

async function ouvrirLeStudio(page) { await page.waitForFunction(() => { const h = document.querySelector('.studio-hote'); return h && h.studio.jeu && h.studio.jeu.projet(); }, null, { timeout: 15000 }); await dormir(300); }

// ── ASSEMBLER ────────────────────────────────────────────────────────────────
async function assembler(s) {
    const { page } = s, M = mains(page), Z = DEPART;
    let B = await M.boite('drapeau');
    await M.poser('mouvement', 'avancer de … pas', B.x + 14, B.y + B.h + 12); exiger(await M.lire() === 'drapeau avancer(10)', 'lâché à côté, le bloc se serre sous le chapeau', await M.lire());
    const c1 = await M.boite('drapeau'), c2 = await M.boite('avancer'); exiger(Math.abs(c2.y - (c1.y + c1.h - 8 * Z)) < 1 && Math.abs(c2.x - c1.x) < 1, 'l\'écart entre les deux est nul', `${Math.abs(c2.y - (c1.y + c1.h - 8 * Z)).toFixed(2)} px`);
    await M.poser('mouvement', 'tourner ↻ de … degrés', c2.x + 8, c2.y + 5); exiger(await M.lire() === 'drapeau droite(15) avancer(10)', 'un bloc s\'insère au milieu', await M.lire());
    const dr = await M.boite('droite'); await M.poser('controle', 'répéter … fois', dr.x + 6, dr.y + 6); exiger(await M.lire() === 'drapeau repeter(10)[droite(15) avancer(10)]', 'un « répéter » vide enveloppe la suite', await M.lire());
    await M.bouton('[data-a="annuler"]'); exiger(await M.lire() === 'drapeau droite(15) avancer(10)', 'annuler'); await M.bouton('[data-a="retablir"]'); exiger((await M.lire()).includes('repeter(10)['), 'rétablir');
    // LE NOMBRE : la touche, puis Lancer sans valider.
    await M.toucher(await M.case('avancer'));
    if (TEL) { for (const t of ['8', '0']) await page.locator(`.st-pave [data-t="${t}"]`).tap(); } else await page.keyboard.type('80');
    await M.bouton('[data-a="drapeau"]'); exiger((await M.lire()).includes('avancer(80)'), 'le nombre tapé est gardé, même sans valider', await M.lire()); await M.bouton('[data-a="stop"]');
    if (!TEL) { await M.toucher(await M.case('avancer')); await page.keyboard.type('7'); await page.keyboard.press('Escape'); exiger((await M.lire()).includes('avancer(80)'), 'Échap garde l\'ancien'); }
    else { await M.toucher(await M.case('avancer')); for (const t of ['−', '2', ',', '5', 'ok']) await page.locator(`.st-pave [data-t="${t}"]`).tap(); exiger((await M.lire()).includes('avancer(-2.5)'), 'le pavé écrit −2,5', await M.lire()); }
    const a0 = await M.boite('avancer'), [cx, cy] = await M.case('avancer'); await M.poser('operateurs', '… + …', cx - 12, a0.y + 2); exiger(/avancer\(plus/.test(await M.lire()), 'un opérateur entre dans la case', await M.lire());
    const pl = await M.boite('plus'); await M.glisser([pl.x + pl.w / 2, pl.y + pl.h / 2], TEL ? [250, pl.y + 110] : [pl.x + 300, pl.y + 200]); exiger(/avancer\((80|-2.5)\)\]/.test(await M.lire()) && (await M.lire()).includes('| plus'), 'retiré, la case retrouve son nombre', await M.lire());
    // JETER : ramené sur la palette (au téléphone, tout en bas).
    const p2 = await M.boite('plus'), pal = await page.locator(TEL ? '.st-familles' : '.st-palette').boundingBox(); await M.glisser([p2.x + p2.w / 2, p2.y + p2.h / 2], [pal.x + 100, pal.y + pal.height / 2]); exiger(!(await M.lire()).includes('plus'), 'ramené sur la palette, il est jeté', await M.lire());
    // PRENDRE AU MILIEU emporte la suite.
    const d3 = await M.boite('droite'); await M.glisser([d3.x + 8, d3.y + d3.h / 2], TEL ? [180, d3.y + 190] : [d3.x + 330, d3.y + 60]); exiger(/^drapeau repeter\(10\)\[\] \| droite\(15\) avancer/.test(await M.lire()), 'pris au milieu, il emporte ceux du dessous', await M.lire());
    if (TEL) {
        await page.screenshot({ path: 'tools/tmp/studio-doigt.png' });
        // LA PALETTE DÉFILE DE GAUCHE À DROITE au téléphone, et n'emporte pas de bloc.
        await M.famille('mouvement'); const P = await page.locator('.st-palette').boundingBox(), av = await M.lire(), g0 = await M.J('(j, a, r) => { const p = r.querySelector(".st-palette"); return p.scrollLeft + p.scrollTop; }');
        await M.glisser([P.x + 300, P.y + 40], [P.x + 40, P.y + 44]); await dormir(300); const g1 = await M.J('(j, a, r) => { const p = r.querySelector(".st-palette"); return p.scrollLeft + p.scrollTop; }'); exiger(await M.lire() === av && g1 !== g0, 'la palette défile au doigt sans emporter de bloc', `${Math.round(g0)} → ${Math.round(g1)}`);
        await page.locator('.st-carte-b').tap(); await dormir(120); exiger(await page.locator('.st-infos [data-p="x"]').isVisible() && await page.locator('[data-a="costume+"]').isVisible(), 'toucher le lutin choisi ouvre sa fiche'); await page.screenshot({ path: 'tools/tmp/studio-doigt-fiche.png' }); await page.locator('.st-carte-b').tap(); await dormir(120);
        const deb = await M.J('(j, a, r) => [...r.querySelectorAll(".st-barre > *")].filter(e => { const q = e.getBoundingClientRect(); return q.width && q.right > innerWidth; }).length'); exiger(!deb, 'la barre tient dans l\'écran');
        // PINCER, TIRER LE FOND, APPUYER LONGTEMPS.
        const e = await page.locator('.st-espace').boundingBox(), v0 = await M.J('(j) => j.espace.vue()'), my = e.y + e.height * .8;
        await M.doigt('touchStart', [[150, my], [230, my]]); for (let i = 1; i < 8; i++) await M.doigt('touchMove', [[150 - 6 * i, my], [230 + 6 * i, my]]); await M.doigt('touchEnd', []); const v1 = await M.J('(j) => j.espace.vue()'); exiger(v1.z > v0.z * 1.5, 'deux doigts agrandissent', `${v0.z.toFixed(2)} → ${v1.z.toFixed(2)}`);
        await M.bouton('[data-a="zoom="]'); const v2 = await M.J('(j) => j.espace.vue()'); exiger(Math.abs(v2.z - DEPART) < .01, 'le bouton « = » remet la taille');
        const rb = await M.boite('repeter'); await M.doigt('touchStart', [[rb.x + 14, rb.y + 14]]); await dormir(750); await M.doigt('touchEnd', []); await dormir(100); exiger((await page.locator('.st-menu').innerText().catch(() => '')).includes('Dupliquer'), 'l\'appui long ouvre le menu'); await page.locator('.st-menu button', { hasText: 'Dupliquer' }).tap(); exiger((await M.lire()).split('repeter').length === 3, 'dupliquer', await M.lire());
    } else {
        await M.poser('controle', 'si … alors', 820, 560); const si = await M.boite('si'); await M.poser('operateurs', '… > …', si.x + 22, si.y + 8); exiger(/si\(superieur/.test(await M.lire()), 'l\'hexagone entre dans « si »', await M.lire());
        const av = await M.lire(), si2 = await M.boite('si'); await M.poser('mouvement', 'abscisse x', si2.x + si2.w + 40, si2.y + 4); exiger((await M.lire()).endsWith('| x'), 'un rond n\'entre pas dans une condition pleine', (await M.lire()).slice(av.length));
        // CLIC DROIT sur le fond et sur un bloc
        const rb = await M.boite('repeter'); await page.mouse.click(rb.x + 14, rb.y + 14, { button: 'right' }); await dormir(80); await page.locator('.st-menu button', { hasText: 'Dupliquer' }).click(); exiger((await M.lire()).split('repeter').length === 3, 'clic droit, dupliquer');
        const e = await page.locator('.st-espace').boundingBox(); await page.mouse.click(e.x + e.width - 40, e.y + 30, { button: 'right' }); await page.locator('.st-menu button', { hasText: 'Ranger' }).click(); await dormir(80);
        const chevauche = await M.J(`(j) => { const l = j.objet().scripts.map(s => j.espace.boite(s.blocs[0].id)); return l.some((a, i) => l.some((b, k) => k > i && a.y < b.y + b.h && b.y < a.y + a.h)); }`); exiger(!chevauche, 'ranger les blocs : plus rien ne se recouvre');
        await page.mouse.move(e.x + 300, e.y + 300); await page.keyboard.down('Control'); await page.mouse.wheel(0, -300); await page.keyboard.up('Control'); await dormir(60); exiger((await M.J('(j) => j.espace.vue()')).z > 1, 'Ctrl + molette agrandit'); const z = await M.J('(j) => j.espace.vue()'); await dormir(200); await page.mouse.wheel(0, 120); await dormir(200); const z2 = await M.J('(j) => j.espace.vue()'); exiger(z2.y < z.y - 40, 'la molette fait défiler', `${z.y.toFixed(0)} → ${z2.y.toFixed(0)}, zoom ${z.z.toFixed(2)} → ${z2.z.toFixed(2)}`);
        await page.locator('.st').focus(); const n = (await M.lire()).length; for (let i = 0; i < 40; i++) await page.keyboard.press('Control+z'); exiger(await M.lire() === 'drapeau', 'Ctrl + Z, jusqu\'au premier geste', await M.lire()); for (let i = 0; i < 40; i++) await page.keyboard.press('Control+y'); exiger((await M.lire()).length === n, 'Ctrl + Y, jusqu\'au dernier'); await page.screenshot({ path: 'tools/tmp/studio-souris.png' });
    }
}

// ── LES CREUX ────────────────────────────────────────────────────────────────
// RÉMY, 24 décembre : « petit bug, tu vois le blanc en dessous ». Trois boucles
// l'une dans l'autre, posées à la souris comme il l'a fait, et l'on lit les POINTS
// de l'écran sous chaque bloc qui finit : du blanc, c'est le fond qu'on voit.
async function creux(s) {
    const { page } = s, M = mains(page), Z = DEPART;
    const dans = async (op, n) => { const q = await M.boite(op, n); return [q.x + 16 * Z + 6, q.y + 48 * Z + 4]; };
    const D = await M.boite('drapeau'); await M.poser('controle', 'répéter … fois', D.x + 10, D.y + D.h + 6);
    await M.poser('controle', 'répéter indéfiniment', ...await dans('repeter', 0)); await M.poser('controle', 'répéter indéfiniment', ...await dans('indefiniment', 0));
    exiger(await M.lire() === 'drapeau repeter(10)[indefiniment[indefiniment[]]]', 'trois boucles emboîtées à la souris', await M.lire());
    await page.mouse.move(5, 5); await dormir(120); const B = [await M.boite('indefiniment', 0), await M.boite('indefiniment', 1)], R = await M.boite('repeter');
    const image = (await page.screenshot({ path: 'tools/tmp/studio-creux.png' })).toString('base64');
    const lus = await page.evaluate(async ([src, B]) => { const i = new Image(); i.src = 'data:image/png;base64,' + src; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); const k = i.width / innerWidth; return B.map(q => { let blancs = 0; for (let dx = 12; dx < 48; dx++) for (let dy = 2; dy < 8; dy++) { const p = x.getImageData(Math.round((q.x + dx * .72) * k), Math.round((q.y + q.h + dy * .72) * k), 1, 1).data; if (p[0] > 235 && p[1] > 235 && p[2] > 235) blancs++; } return blancs; }); }, [image, B]);
    exiger(lus.every(n => n === 0), 'aucun point blanc sous « répéter indéfiniment »', `${lus.join(' et ')} points blancs sur 216`);
    exiger(R.h > 0 && (await page.locator('.st-bloc').count()) >= 4, 'les quatre blocs sont dessinés');
}

// ── LES OUTILS ───────────────────────────────────────────────────────────────
async function outils(s) {
    const { page } = s, M = mains(page), B = await M.boite('drapeau'), dialogue = page.locator('.st-dialogue form'), valider = async () => { await page.locator('.st-dialogue button[type="submit"]').click(); await dormir(100); };
    // UNE VARIABLE, UNE LISTE
    await M.famille('variables'); await M.bouton('[data-a="variable+"]'); await valider(); exiger((await dialogue.innerText()).includes('Il faut un nom'), 'sans nom, pas de variable'); await page.fill('.st-dialogue [name="nom"]', 'score'); await valider(); exiger((await page.locator('.st-temoin').innerText()).replace(/\s+/g, ' ') === 'score 0', 'la variable est créée, et se voit sur la scène');
    await M.bouton('[data-a="variable+"]'); await page.fill('.st-dialogue [name="nom"]', 'score'); await valider(); exiger((await dialogue.innerText()).includes('existe déjà'), 'deux fois le même nom : refusé'); await page.keyboard.press('Escape'); await dormir(60);
    await M.poser('variables', 'mettre … à …', B.x + 10, B.y + B.h); exiger((await page.locator('.st-svg').textContent()).includes('score'), 'le bloc « mettre » connaît la variable');
    await M.famille('listes'); await M.bouton('[data-a="liste+"]'); await page.fill('.st-dialogue [name="nom"]', 'notes'); await valider(); const m = await M.boite('metVar'); await M.poser('listes', 'ajouter … à …', m.x + 8, m.y + m.h); await M.toucher(await M.case('ajListe')); await page.keyboard.type('Léa'); await page.keyboard.press('Enter'); await dormir(60); await M.lancer(); await dormir(150); exiger((await page.locator('.st-temoin--liste').innerText()).replace(/\s+/g, ' ').includes('1 Léa longueur 1'), 'la liste se remplit sous les yeux', (await page.locator('.st-temoin--liste').innerText()).replace(/\s+/g, ' '));
    // RENOMMER par le menu du bloc
    await M.toucher(await M.case('metVar', 0)); await page.locator('.st-menu button', { hasText: 'Renommer' }).click(); await page.fill('.st-dialogue [name="nom"]', 'points'); await valider(); exiger((await page.locator('.st-svg').textContent()).includes('points') && (await page.locator('.st-temoin').first().innerText()).includes('points'), 'renommée, partout');
    // LE CADRAN et LA COULEUR
    const al = await M.boite('ajListe'); await M.poser('mouvement', 's\'orienter à …', al.x + 8, al.y + al.h); await M.toucher(await M.case('orienter')); const cad = await page.locator('.st-cadran').boundingBox(); await page.mouse.click(cad.x + cad.width / 2 + 2, cad.y + cad.height - 14); await M.bouton('[data-a="drapeau"]'); exiger((await M.lire()).includes('orienter(180)'), 'le cadran vise vers le bas : 180', await M.lire()); await M.fini();
    const or = await M.boite('orienter'); await M.poser('stylo', 'mettre la couleur du stylo à …', or.x + 8, or.y + or.h); await M.toucher(await M.case('styloCouleur')); await page.locator('.st-nuancier [data-c="#2f9e5b"]').click(); await dormir(60); exiger((await M.lire()).includes('styloCouleur(#2f9e5b)'), 'le nuancier'); await M.toucher(await M.case('styloCouleur')); await page.locator('[data-pipette]').click(); await dormir(80); const sc = await page.locator('.st-toile').boundingBox(); await page.mouse.click(sc.x + 5, sc.y + sc.height - 5); await dormir(80); exiger((await M.lire()).includes('styloCouleur(#ffffff)'), 'la pipette lit la scène', await M.lire());
    // MES BLOCS
    await M.famille('mesblocs'); await M.bouton('[data-a="bloc+"]'); await page.locator('.st-pieces input').first().fill('carré de'); await page.locator('[data-plus="s"]').click(); await page.locator('.st-pieces input').nth(1).fill('côté'); await valider(); exiger((await M.lire()).includes('definition'), 'un bloc créé, sa définition posée', await M.lire());
    await page.locator('.st').focus(); await page.keyboard.press('Control+z'); await dormir(80); exiger(!(await M.lire()).includes('definition') && await page.locator('.st-palette section[data-f="mesblocs"] .st-modele').count() === 0, 'annuler retire la définition ET le bloc de la palette'); await page.keyboard.press('Control+y'); await dormir(80); exiger(await page.locator('.st-palette section[data-f="mesblocs"] .st-modele').count() === 1, 'rétablir les rend');
    const par = await page.locator('.st-svg [data-param]').first().boundingBox(), sty = await M.boite('styloCouleur'); await M.poser('mouvement', 'avancer de … pas', sty.x + 8, sty.y + sty.h); const cav = await M.case('avancer'); await M.glisser([par.x + par.width / 2, par.y + par.height / 2], [cav[0], cav[1]]); exiger(/avancer\(param/.test(await M.lire()), 'le paramètre se tire de la définition', await M.lire());
    const av = await M.boite('avancer'), pal = await page.locator('.st-palette').boundingBox(); await M.poser('mesblocs', 'bloc', av.x + 8, av.y + av.h).catch(async () => { const n = await page.locator('.st-palette section[data-f="mesblocs"] .st-modele').first().boundingBox(); await M.glisser([n.x + 6, n.y + n.height / 2], [av.x + 14, av.y + av.h + 14], { vers: [n.x + 40, n.y + 10] }); }); exiger((await M.lire()).includes('appel('), 'le bloc fabriqué se pose', await M.lire());
    const def = await M.boite('definition'); await M.glisser([def.x + 14, def.y + def.h - 16], [pal.x + 100, pal.y + 300]); exiger((await M.lire()).includes('definition') && (await page.locator('.st-garde').innerText()).includes('sert encore'), 'une définition qui sert ne se jette pas', await page.locator('.st-garde').innerText());
    // UN DEUXIÈME LUTIN : la bibliothèque, puis un script lâché sur sa carte.
    await M.bouton('[data-a="lutin+"]'); const vides = await dormir(900).then(() => page.locator('.st-biblio img').evaluateAll(l => l.filter(i => !i.naturalWidth).map(i => i.dataset.d))); exiger(!vides.length, 'chaque lutin de la bibliothèque se voit', vides.join() || `${await page.locator('.st-biblio img').count()} dessins`); await page.screenshot({ path: 'tools/tmp/studio-biblio.png' }); await page.locator('.st-biblio button[data-d="fox"]').click(); await dormir(500); exiger(await M.lire() === '' && await page.locator('.st-carte.on').innerText().then(t => t.includes('Renard')), 'le renard arrive, choisi, sans bloc');
    await page.locator('.st-carte-b', { hasText: 'Chat' }).click(); await dormir(120); const dra = await M.boite('drapeau'), car = await page.locator('.st-carte-b', { hasText: 'Renard' }).boundingBox(), avant = await M.lire(); await M.glisser([dra.x + 10, dra.y + dra.h - 14], [car.x + 30, car.y + 30]); exiger(await M.lire() === avant, 'lâché sur une autre carte, le script reste chez le chat'); await page.locator('.st-carte-b', { hasText: 'Renard' }).click(); await dormir(120); const chez = await M.lire(); exiger(chez.includes('definition') && chez.includes('drapeau metVar') && !(await page.locator('.st-svg').textContent()).includes('?'), 'et le renard en a la copie, son bloc fabriqué avec', chez);
    await page.screenshot({ path: 'tools/tmp/studio-outils.png' });
    await M.bouton('[data-a="lutin2"]'); exiger(await page.locator('.st-carte.on').innerText().then(t => t.includes('Renard 2')) && await M.lire() === chez, 'dupliquer le renard : un second, ses blocs avec'); await page.locator('[data-oter]').click(); await valider(); await page.locator('.st-carte-b', { hasText: 'Renard' }).click(); await dormir(100);
    // COSTUMES, DÉCORS, NOM, SUPPRIMER
    await M.bouton('[data-a="costume+"]'); await page.locator('.st-biblio button[data-d="balle"]').click(); await dormir(300); exiger(await page.locator('.st-costume [data-costume]').count() === 2, 'un deuxième costume'); await page.fill('.st-infos [data-p="nom"]', 'Chat'); await page.keyboard.press('Enter'); await dormir(60); exiger(await page.inputValue('.st-infos [data-p="nom"]') === 'Renard', 'deux lutins n\'ont pas le même nom'); await page.fill('.st-infos [data-p="x"]', '-120'); await page.keyboard.press('Enter'); await dormir(60); exiger(await M.J('(j) => j.machine().acteurs.find(a => a.nom === "Renard").x') === -120, 'x se tape');
    await page.locator('.st-carte--scene').click(); await dormir(100); await M.bouton('[data-a="costume+"]'); await page.locator('.st-biblio button[data-d="fond-repere"]').click(); await dormir(300); exiger((await page.locator('.st-palette').innerText()).includes('La scène est sélectionnée'), 'la scène a sa palette à elle'); await page.locator('.st-carte-b', { hasText: 'Renard' }).click();
    await page.locator('[data-oter]').click(); await valider(); exiger(await page.locator('.st-carte-b').count() === 1, 'le renard s\'en va');
    // LE FICHIER : ce qu'on met dedans ressort pareil.
    const plein = await M.lire(); await page.fill('.st-nom', 'Essai'); await page.keyboard.press('Enter'); await M.bouton('[data-a="projet"]'); const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('.st-menu button', { hasText: 'Mettre dans un fichier' }).click()]); const f = await dl.path(); exiger(dl.suggestedFilename() === 'Essai.studio.json' && JSON.parse(readFileSync(f, 'utf8')).nom === 'Essai', 'le fichier porte le nom du projet', dl.suggestedFilename());
    await M.bouton('[data-a="projet"]'); await page.locator('.st-menu button', { hasText: 'Nouveau projet' }).click(); await dormir(400); exiger(await M.lire() === 'drapeau', 'un projet neuf'); await M.bouton('[data-a="projet"]'); const [ch] = await Promise.all([page.waitForEvent('filechooser'), page.locator('.st-menu button', { hasText: 'Ouvrir un fichier' }).click()]); await ch.setFiles({ name: 'Essai.studio.json', mimeType: 'application/json', buffer: readFileSync(f) }); await dormir(600); exiger(await M.lire() === plein && await page.inputValue('.st-nom') === 'Essai', 'rouvert, il est le même');
    await M.bouton('[data-a="projet"]'); await page.locator('.st-menu button', { hasText: 'Mes projets' }).click(); await dormir(100); exiger(await page.locator('.st-projets li').count() >= 3, 'mes projets les liste tous', await page.locator('.st-projets li').count()); await page.keyboard.press('Escape');
    await M.bouton('[data-a="aide"]'); exiger((await dialogue.innerText()).includes('Serrer deux blocs'), 'l\'aide'); await page.screenshot({ path: 'tools/tmp/studio-aide.png' });
}

// ── DES PROGRAMMES, SUR LA VRAIE SCÈNE ───────────────────────────────────────
async function programmes(s) {
    const { page } = s, M = mains(page), D = `b('drapeau')`, met = (x) => `b('metVar', { N: ${x} }, { V: 'r' })`, balle = `p.lutins.push(P.lutinNeuf('Balle', 'balle', { x: 100, y: 0 }))`;
    await M.ecrire(`[[${D}, b('jusqua', { C: b('toucheObjet', { QUI: 'Balle' }) }, null, [b('avancer', { N: 5 })]), ${met(`b('x')`)}]]`, balle); exiger(await M.lancer(), 'le chat s\'arrête'); const x = await M.r(); exiger(x > 20 && x < 90, 'il touche la balle par les pixels, pas de loin', x);
    await M.ecrire(`[[${D}, b('allerXY', { X: 0, Y: 100 }), ${met(`b('toucheObjet', { QUI: 'Balle' })`)}]]`, balle); await M.lancer(); exiger(String(await M.r()) === 'false', 'au-dessus, il ne la touche pas', await M.r());
    await M.ecrire(`[[${D}, b('effacerTout'), b('metTaille', { N: 30 }), b('styloCouleur', { C: '#e4483a' }), b('metTailleStylo', { N: 12 }), b('allerXY', { X: 80, Y: -60 }), b('styloBas'), b('allerXY', { X: 80, Y: 60 }), b('styloHaut'), b('allerXY', { X: -80, Y: 0 }), b('jusqua', { C: b('toucheCouleur', { C: '#e4483a' }) }, null, [b('avancer', { N: 4 })]), ${met(`b('x')`)}]]`); exiger(await M.lancer(), 'il avance jusqu\'au trait rouge'); const y = await M.r(); exiger(y > 40 && y < 82, 'il touche la couleur du trait', y); await page.locator('.st-scene').screenshot({ path: 'tools/tmp/studio-scene-couleur.png' });
    await M.ecrire(`[[${D}, b('indefiniment', null, null, [b('avancer', { N: 20 }), b('rebondir')])]]`); await M.bouton('[data-a="drapeau"]'); let hors = 0, vus = new Set(); for (let i = 0; i < 25; i++) { await dormir(70); const a = await M.J('(j) => { const a = j.machine().acteurs[1], q = j.scene.bornes(a); return [Math.round(a.x), a.dir, q.g, q.d]; }'); vus.add(a[1]); if (a[2] < -242 || a[3] > 242) hors++; } exiger(!hors && vus.size === 2, 'il rebondit d\'un bord à l\'autre sans sortir', `directions ${[...vus].join(' et ')}`); await M.bouton('[data-a="stop"]'); exiger(await M.fini(500), 'stop');
    await M.ecrire(`[[${D}, b('demander', { T: 'Combien font 7 × 8 ?' }), b('sinon', { C: b('egal', { A: b('reponse'), B: 56 }) }, null, [${met(`'juste'`)}, b('dire', { T: 'Bravo !' })], [${met(`'faux'`)}])]]`); await M.bouton('[data-a="drapeau"]'); await page.locator('.st-question input').waitFor({ state: 'visible', timeout: 3000 }); await page.keyboard.type('56'); await page.locator('.st-scene').screenshot({ path: 'tools/tmp/studio-scene-question.png' }); await page.keyboard.press('Enter'); await M.fini(); exiger(await M.r() === 'juste', 'il pose sa question et lit la réponse, tapée sans cliquer', await M.r());
    await M.ecrire(`[[${D}, b('repeter', { N: 5 }, null, [b('cloner', { QUI: '_moi' }), b('avancer', { N: 40 })])], [b('quandClone'), b('ajVar', { N: 1 }, { V: 'r' })]]`, `chat.x = -200`); await M.lancer(); exiger(await M.r() === 5 && await M.J('(j) => j.machine().acteurs.length') === 7, 'cinq clones', await M.r()); await page.locator('.st-scene').screenshot({ path: 'tools/tmp/studio-scene-clones.png' });
    await M.ecrire(`[[b('quandTouche', null, { T: 'droite' }), b('ajX', { N: 10 })], [b('quandClic'), ${met(`'clic'`)}]]`); for (let i = 0; i < 3; i++) { await page.keyboard.press('ArrowRight'); await dormir(80); } exiger(await M.J('(j) => j.machine().acteurs[1].x') === 30, 'la flèche du clavier le fait avancer', await M.J('(j) => j.machine().acteurs[1].x')); const c = await page.locator('.st-toile').boundingBox(); await page.mouse.click(c.x + c.width * (.5 + 30 / 480), c.y + c.height * .52); await dormir(120); exiger(await M.r() === 'clic', 'cliqué sur la scène, il répond'); await page.mouse.move(c.x + c.width * (.5 + 30 / 480), c.y + c.height * .52); await page.mouse.down(); await page.mouse.move(c.x + 40, c.y + 60, { steps: 5 }); await page.mouse.up(); exiger(await M.J('(j) => j.machine().acteurs[1].x') < -100, 'il se déplace à la souris');
    await M.ecrire(`[[${D}, b('metEffet', { N: 80 }, { E: 'couleur' }), b('allerXY', { X: -150, Y: 60 }), b('estampiller'), b('sansEffets'), b('metEffet', { N: 60 }, { E: 'fantome' }), b('allerXY', { X: -30, Y: 60 }), b('estampiller'), b('sansEffets'), b('metEffet', { N: 120 }, { E: 'tourbillon' }), b('allerXY', { X: 100, Y: 60 }), b('estampiller'), b('sansEffets'), b('metEffet', { N: 60 }, { E: 'pixel' }), b('allerXY', { X: -150, Y: -80 }), b('estampiller'), b('sansEffets'), b('metEffet', { N: 100 }, { E: 'oeil' }), b('allerXY', { X: -30, Y: -80 }), b('estampiller'), b('sansEffets'), b('metEffet', { N: 40 }, { E: 'luminosite' }), b('allerXY', { X: 100, Y: -80 }), b('penser', { T: 'Hmm… lequel ?' })]]`); exiger(await M.lancer(), 'les six effets'); await dormir(100); await page.locator('.st-scene').screenshot({ path: 'tools/tmp/studio-scene-effets.png' });
    await M.ecrire(`[[${D}, b('jouerJusque', { S: 'pop' }), b('jouer', { S: 'bip' }), b('metVolume', { N: 40 }), ${met(`b('volume')`)}]]`); exiger(await M.lancer() && await M.r() === 40, 'jouer un son jusqu\'au bout, puis le volume', await M.r());
    // UN GROS PROGRAMME : la page répond encore, trente images par seconde.
    await M.ecrire(`[[${D}, b('repeter', { N: 60 }, null, [b('cloner', { QUI: '_moi' })]), ], [b('quandClone'), b('allerXY', { X: b('hasard', { A: -200, B: 200 }), Y: b('hasard', { A: -150, B: 150 }) }), b('orienter', { N: b('hasard', { A: 1, B: 360 }) }), b('indefiniment', null, null, [b('avancer', { N: 4 }), b('rebondir'), b('si', { C: b('toucheObjet', { QUI: 'Balle' }) }, null, [b('ajVar', { N: 1 }, { V: 'r' })])])]]`, balle + `; chat.taille = 40`); await M.bouton('[data-a="drapeau"]'); await dormir(2600); const im = await page.evaluate(() => new Promise(ok => { const m = document.querySelector('.studio-hote').studio.jeu.machine(), f = m.image.bind(m); let n = 0, t = performance.now(); m.image = () => { n++; return f(); }; setTimeout(() => { m.image = f; ok(n / (performance.now() - t) * 1000); }, 1500); })); exiger(im > 20, 'soixante clones qui se cognent : la scène suit', `${im.toFixed(0)} images par seconde`); await M.bouton('[data-a="stop"]');
    // PLEIN ÉCRAN
    await M.bouton('[data-a="plein"]'); const g = await page.locator('.st-toile').boundingBox(); exiger(g.width > 700, 'plein écran', `${Math.round(g.width)} px`); await page.screenshot({ path: 'tools/tmp/studio-plein.png' }); await M.bouton('[data-a="plein"]');
}

// ── DANS UN PARCOURS, PAR LA PORTE DE L'ÉLÈVE ────────────────────────────────
async function eleve(prof) {
    await prof.donnerUneSeance([['geo-chat-libre', { depart: 'rosace' }], ['calc-add', { nbItems: 1 }]], { imposer: true });
    const e = await prof.entrerCommeEleve({ largeur: 1024, hauteur: 768, doigt: true }), { page } = e;
    await page.evaluate(() => { const b = [...document.querySelectorAll('button')].filter(x => x.getBoundingClientRect().width > 0).find(x => /^(commencer|c'est parti|continuer|reprendre|jouer|j'ai lu)/i.test(x.textContent.trim())); if (b) b.click(); });
    for (let i = 0; i < 20 && !await page.locator('.studio-hote').count(); i++) { await dormir(500); await page.evaluate(() => { const b = [...document.querySelectorAll('button')].filter(x => x.getBoundingClientRect().width > 0 && !x.disabled).find(x => /^(commencer|c'est parti|continuer|reprendre|jouer|j'ai lu)/i.test(x.textContent.trim())); if (b) b.click(); }); }
    page.setDefaultTimeout(6000); await ouvrirLeStudio(page);
    // LA FENÊTRE D'ACCUEIL couvre l'écran, son bouton s'ouvre après quelques secondes : on la lit comme un élève.
    for (let i = 0; i < 30 && await page.locator('[data-accueil-go]').count(); i++) { await page.locator('[data-accueil-go]:not([disabled])').tap({ timeout: 600 }).catch(() => { }); await dormir(400); }
    const M = mains(page); await page.screenshot({ path: 'tools/tmp/studio-eleve.png' });
    exiger((await M.lire()).startsWith('drapeau effacerTout'), 'le programme de départ choisi par le professeur est là', (await M.lire()).slice(0, 60)); exiger(await M.lancer(9000), 'il tourne'); exiger(await page.locator('[data-a="fini"]').isVisible(), '« J\'ai fini » se voit'); await page.locator('[data-a="fini"]').tap(); await dormir(2500);
    const fin = await page.evaluate(() => { const h = document.querySelector('.studio-hote'), l = document.querySelector('#game-layer'); return { studio: !!(h && h.getBoundingClientRect().width), dit: (l ? l.innerText : document.body.innerText).replace(/\s+/g, ' ').slice(0, 160) }; }); exiger(!fin.studio || /bravo|suivant|étape|réussi/i.test(fin.dit), 'et l\'étape se termine', fin.dit); await page.screenshot({ path: 'tools/tmp/studio-eleve-fin.png' });
    exiger(!e.erreurs.length, 'aucune erreur chez l\'élève', e.erreurs.join(' | ')); await e.fermer();
}

// ── LE ROBOT, PUIS LE PROJET RETROUVÉ ────────────────────────────────────────
async function robot(s) {
    const { page } = s;
    await page.evaluate(async () => {
        const d = document.createElement('div'); d.id = 'essai-robot'; d.style.cssText = 'position:fixed;left:0;top:0;width:900px;height:620px;z-index:99999;background:#fff'; document.body.appendChild(d);
        const { engineStudioScratch } = await import('/js/games/studioScratch.js'); window.__r = engineStudioScratch(d, true, {});
    });
    await ouvrirLeStudio(page); const M = mains(page); await dormir(5500); await page.screenshot({ path: 'tools/tmp/studio-robot.png' });
    const encre = await page.evaluate(() => { const c = document.querySelector('.studio-hote').shadowRoot.querySelector('.st-toile'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 240 || d[i + 1] < 240 || d[i + 2] < 240) n++; return n; }); exiger(encre > 4000, 'le robot trace la rosace', `${encre} points d'encre`);
    await page.evaluate(() => { window.__r.pause(); document.getElementById('essai-robot').remove(); }); exiger(!await page.evaluate(() => Object.keys(localStorage).some(k => k.startsWith('atoutmath.studio'))), 'le robot n\'enregistre rien chez l\'élève');
    // FERMER, RECHARGER LA PAGE, ROUVRIR : tout y est — le programme, la variable, la place du chat.
    await s.ouvrirExercice('geo-chat-libre', {}, { questions: 1 }); await ouvrirLeStudio(page); const B = await M.boite('drapeau'); await M.poser('mouvement', 'aller à x: … y: …', B.x + 8, B.y + B.h); await M.toucher(await M.case('allerXY')); await page.keyboard.type('70'); await page.keyboard.press('Enter');
    await M.famille('variables'); await M.bouton('[data-a="variable+"]'); await page.fill('.st-dialogue [name="nom"]', 'vies'); await page.locator('.st-dialogue button[type="submit"]').click(); await M.lancer(); await dormir(200); const avant = await M.lire();
    await s.fermerExercice(); await page.reload(); await dormir(1500); await s.ouvrirExercice('geo-chat-libre', {}, { questions: 1 }); await ouvrirLeStudio(page);
    exiger(await M.lire() === avant && avant.includes('allerXY(70,0)'), 'fermé, rechargé, rouvert : le programme est là', await M.lire()); exiger(await M.J('(j) => j.machine().acteurs[1].x') === 70 && (await page.locator('.st-temoin').innerText()).includes('vies'), 'et le chat est où il s\'était arrêté, avec sa variable');
    // UN EXEMPLE CHOISI PAR LE PROFESSEUR ne l'efface pas.
    await s.fermerExercice(); await s.ouvrirExercice('geo-chat-libre', { depart: 'balle' }, { questions: 1 }); await ouvrirLeStudio(page); await M.bouton('[data-a="projet"]'); await page.locator('.st-menu button', { hasText: 'Mes projets' }).click(); await dormir(120); exiger(await page.locator('.st-projets li').count() === 2, 'un exemple de départ s\'ajoute, sans effacer son projet', (await page.locator('.st-projets').innerText()).replace(/\s+/g, ' '));
}

const s = await ouvrirSonde(TEL ? { largeur: 390, hauteur: 844 } : { largeur: 1366, hauteur: 768 });
try {
    await s.identifier(); s.page.setDefaultTimeout(6000);
    if (quoi === 'eleve') await eleve(s);
    else if (quoi === 'robot') await robot(s);
    else { const r = await s.ouvrirExercice('geo-chat-libre', {}, { questions: 1 }); if (r) throw new Error(r); await ouvrirLeStudio(s.page); await (quoi === 'outils' ? outils : quoi === 'programmes' ? programmes : quoi === 'creux' ? creux : assembler)(s); }
    exiger(!s.erreurs.length && !s.fenetresNatives.length, 'aucune erreur de page, aucune fenêtre native', [...s.erreurs, ...s.fenetresNatives].join(' | '));
} catch (e) { echecs.push('arrêt'); console.log(`  ✗ ARRÊT : ${e.message.split('\n')[0]}\n${(e.stack || '').split('\n').filter(l => l.includes('sondeStudio')).slice(0, 3).join('\n')}`); await s.page.screenshot({ path: `tools/tmp/studio-arret-${quoi}.png` }).catch(() => { }); if (s.erreurs.length) console.log('  erreurs :', s.erreurs.join(' | ')); } finally { await s.fermer(); }
console.log(echecs.length ? `STUDIO ${quoi} : ${echecs.length} ÉCHEC(S) — ${echecs.join(' ; ')}` : `STUDIO ${quoi} : TOUT PASSE`); process.exit(echecs.length ? 1 : 0);

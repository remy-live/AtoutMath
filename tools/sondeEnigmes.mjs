// LES ÉNIGMES SUR FEUILLE, JOUÉES POUR DE VRAI.
//
//     node tools/sondeEnigmes.mjs jeu 1366      au poste : le T, les cases, le cadenas au clavier
//     node tools/sondeEnigmes.mjs jeu 820       tablette debout, au doigt
//     node tools/sondeEnigmes.mjs jeu 390       téléphone, au doigt
//     node tools/sondeEnigmes.mjs choix 1366    le professeur choisit, feuillette, essaie, garde
//     node tools/sondeEnigmes.mjs eleve         un parcours de deux énigmes, par la porte de l'élève, avec un rechargement
//     node tools/sondeEnigmes.mjs evaluation    la même chose en évaluation
//     node tools/sondeEnigmes.mjs toutes        les 126 pages : autant de cases que de lettres, et la feuille se lit
//     node tools/sondeEnigmes.mjs papier        trois énigmes en PDF, avec leurs corrigés
//
// La sonde ne lit la réponse que pour savoir QUOI taper ; tout passe par des clics, des doigts et des touches.

import { ouvrirSonde } from './sonde.mjs';
import { writeFileSync } from 'node:fs';
import { ENIGMES } from '../js/core/enigmes/liste.js';

const quoi = process.argv[2] || 'jeu', largeur = Number(process.argv[3]) || 1366, HOTE = '.enigme-hote';
const dormir = (ms) => new Promise(ok => setTimeout(ok, ms)), echecs = [];
const exiger = (vrai, dit, detail = '') => { if (!vrai) echecs.push(dit); console.log(`  ${vrai ? '✓' : '✗'} ${dit}${detail ? ` — ${detail}` : ''}`); };
const etat = (p) => p.evaluate(() => { const h = document.querySelector('.enigme-hote'); return h && h.jeuEnigme.jeu ? { ...h.jeuEnigme.jeu.etat(), rang: h.jeuEnigme.rang } : null; });
const prete = async (p) => { for (let i = 0; i < 60; i++) { const v = await etat(p); if (v && v.page) return v; await dormir(100); } throw new Error('la feuille n\'est pas arrivée'); };
const photo = (p, nom) => p.screenshot({ path: `tools/tmp/enigmes-${quoi}-${nom}.png` });
/** Un point de la feuille (dans son repère), à l'écran. */
const aLEcran = (p, x, y) => p.evaluate(([x, y]) => { const b = document.querySelector('.enigme-hote').shadowRoot.querySelector('.ef-feuille').getBoundingClientRect(); return { x: b.left + x * b.width / 1050, y: b.top + y * b.height / 1485 }; }, [x, y]);
/** Un trait au doigt, par le protocole du navigateur : Playwright ne sait que taper. */
async function doigts(p, etapes) {
    const c = await p.context().newCDPSession(p);
    for (let i = 0; i < etapes.length; i++) await c.send('Input.dispatchTouchEvent', { type: i ? 'touchMove' : 'touchStart', touchPoints: etapes[i].map(([x, y], id) => ({ x, y, id })) });
    await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await c.detach();
}

/** De l'accueil de l'élève à la feuille : on appuie sur le bouton de départ qui est vraiment devant. */
async function entrer(p) {
    for (let i = 0; i < 40 && !(await p.locator(HOTE).count()); i++) {
        await p.evaluate(() => {
            const dessus = (x) => { const r = x.getBoundingClientRect(), t = r.width && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return t && (t === x || x.contains(t)); };
            const b = [...document.querySelectorAll('button')].filter(dessus).find(x => /^(c'est parti|jouer|commencer|reprendre|continuer|démarrer)/i.test((x.textContent || '').trim().replace(/^[^\p{L}]+/u, '')));
            if (b) b.click();
        });
        await dormir(400);
    }
}
const hauteur = largeur < 600 ? 844 : largeur < 1100 ? 1180 : 768, doigt = largeur < 1100;
const s = await ouvrirSonde({ largeur: ['jeu', 'choix'].includes(quoi) ? largeur : 1366, hauteur: ['jeu', 'choix'].includes(quoi) ? hauteur : 768, ...(doigt ? { doigt: true } : {}) });
let e = null;
try {
    await s.identifier(); const p = s.page; p.setDefaultTimeout(9000);
    const cliquer = async (q) => { const l = p.locator(`${HOTE} ${q}`).first(); if (doigt) await l.tap(); else await l.click(); };
    const ecrire = async (mot) => { if (doigt) { await cliquer('[data-ef-l="0"]'); for (const c of mot) await cliquer(`[data-ef-t="${c}"]`); } else for (const c of mot) await p.keyboard.press(c.toLowerCase()); };
    if (quoi === 'jeu') {
        const rate = await s.ouvrirExercice('logi-enigme-feuille', { feuilles: 'd1,m1', corrige: true }, { questions: 2 }); if (rate) throw new Error(rate);
        await s.doitExister(HOTE); let v = await prete(p); await photo(p, `${largeur}-depart`);
        exiger(v.outil === (doigt ? 'crayon' : 'texte'), doigt ? 'au doigt, le crayon est déjà en main' : 'à la souris, le T est déjà en main', v.outil);
        const lisible = await p.evaluate(() => { const r = document.querySelector('.enigme-hote').shadowRoot; return Math.min(...[...r.querySelectorAll('.ef-page text')].slice(0, 60).map(t => t.getBoundingClientRect().height)); });
        console.log(`    la feuille : ${Math.round(v.k * 1050)} px de large ; le plus petit texte ${lisible.toFixed(1)} px de haut`);
        const c0 = v.cadre.filter(b => b.s === 'case').sort((a, b) => a.y - b.y)[0], q = await aLEcran(p, c0.x + c0.w / 2, c0.y + c0.h / 2);
        if (doigt) await p.touchscreen.tap(q.x, q.y); else await p.mouse.click(q.x, q.y);
        await dormir(80); await p.keyboard.type('7'); await p.keyboard.press('Enter'); await dormir(80);
        v = await etat(p); exiger(v.cases[c0.i] === '7', 'on tape dans une case de la feuille, et Entrée passe à la suivante', JSON.stringify(v.cases));
        exiger(await p.evaluate(() => !!document.querySelector('.enigme-hote').shadowRoot.querySelector('.ef-plume--case')), 'la case suivante est ouverte'); await p.keyboard.press('Escape');
        if (!doigt) { await p.mouse.move(q.x, q.y); await p.mouse.wheel(0, -3000); } await dormir(120);
        const a = await aLEcran(p, 500, 330), b = await aLEcran(p, 640, 420);
        if (doigt) {
            await doigts(p, [[[a.x, a.y]], [[(a.x + b.x) / 2, a.y + 6]], [[b.x, b.y]]]); await dormir(80); v = await etat(p);
            exiger(v.encre.length === 1 && v.encre[0].p.length > 3, 'un doigt trace', `${v.encre.length} trait`); const k = v.k, vue = await p.evaluate(() => { const b = document.querySelector('.enigme-hote').shadowRoot.querySelector('.ef-vue').getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; });
            await doigts(p, [[[vue[0] - 40, vue[1]]], [[vue[0] - 40, vue[1]], [vue[0] + 40, vue[1]]], [[vue[0] - 80, vue[1]], [vue[0] + 80, vue[1]]], [[vue[0] - 110, vue[1]], [vue[0] + 110, vue[1]]]]); await dormir(120); v = await etat(p);
            exiger(v.k > k * 1.8 && v.encre.length === 1, 'deux doigts zooment sans laisser de trait', `× ${(v.k / k).toFixed(2)}`); await photo(p, `${largeur}-zoom`); await cliquer('[data-ef-a="entiere"]');
        } else {
            await p.mouse.click(a.x, a.y); await dormir(60); await p.keyboard.type('motif : N A R U I E T'); await p.keyboard.press('Enter'); await dormir(60); v = await etat(p);
            exiger(v.encre.length === 1 && /motif/.test(v.encre[0].t), 'le T écrit là où l\'on clique'); await p.mouse.click(a.x + 20, a.y - 2); await dormir(60); await p.keyboard.type('N A R'); await p.keyboard.press('Enter'); v = await etat(p);
            exiger(v.encre.length === 1 && v.encre[0].t === 'N A R', 'recliquer sur un texte le corrige', v.encre.map(x => x.t).join('|'));
            await cliquer('[data-ef-a="o-crayon"]'); await p.mouse.move(a.x, a.y + 60); await p.mouse.down(); await p.mouse.move(b.x, b.y + 30, { steps: 6 }); await p.mouse.up(); await cliquer('[data-ef-a="o-fluo"]'); await p.mouse.move(a.x, a.y + 120); await p.mouse.down(); await p.mouse.move(b.x, a.y + 121, { steps: 6 }); await p.mouse.up(); v = await etat(p);
            exiger(v.encre.length === 3, 'le crayon et le surligneur tracent'); await p.keyboard.press('Control+z'); exiger((await etat(p)).encre.length === 2, 'Ctrl+Z annule');
            await cliquer('[data-ef-a="o-gomme"]'); await p.mouse.click(a.x, a.y + 60); exiger((await etat(p)).encre.length === 1, 'la gomme efface un trait');
            await cliquer('[data-ef-a="o-texte"]'); const c = await p.evaluate(() => { const b = document.querySelector('.enigme-hote').shadowRoot.querySelector('.ef-carreaux').getBoundingClientRect(); return [b.left + 40, b.top + 50]; }); await p.mouse.click(...c); await dormir(60); await p.keyboard.type('56 = 7 × 8 + 0'); await p.keyboard.press('Enter');
            exiger((await etat(p)).encre.some(t => t.s === 'B'), 'on tape aussi au brouillon');
        }
        for (let i = 0; i < 3; i++) await cliquer('[data-ef-a="pouce"]'); await photo(p, `${largeur}-pouces`); exiger((await etat(p)).pouces === 3, 'trois coups de pouce');
        await ecrire('TRAINEUA'); await photo(p, `${largeur}-ecrit`); await cliquer('[data-ef-a="ouvrir"]'); v = await etat(p); exiger(!v.fini && /résiste/.test(v.dit) && v.essais === 1, 'un mot faux : le cadenas résiste', v.dit);
        for (let i = 0; i < 2; i++) if (doigt) { if (!i) await cliquer('[data-ef-l="7"]'); await cliquer('[data-ef-t="Backspace"]'); } else await p.keyboard.press('Backspace'); await dormir(50);
        if (doigt) for (const c of 'AU') await cliquer(`[data-ef-t="${c}"]`); else await p.keyboard.type('au'); v = await etat(p); console.log('    écrit :', v.rep.join(''));
        if (doigt) await cliquer('[data-ef-a="ouvrir"]'); else await p.keyboard.press('Enter'); await dormir(400); v = await etat(p); exiger(v.fini && v.juste, 'le mot juste ouvre le cadenas', v.dit); await photo(p, `${largeur}-ouvert`);
        await cliquer('[data-ef-a="lu"]'); await dormir(500); const n = await p.locator(`${HOTE} [data-ef-a="suite"]`).count(); exiger(n === 1, 'après la solution, l\'énigme suivante'); if (n) { await cliquer('[data-ef-a="suite"]'); await dormir(700); v = await prete(p); exiger(v.id === 'm1' && !v.fini, 'la seconde énigme arrive', v.id); await photo(p, `${largeur}-seconde`); }
    }
    if (quoi === 'toutes') {
        const rate = await s.ouvrirExercice('logi-enigme-feuille', { feuilles: 'd1' }, { questions: 1 }); if (rate) throw new Error(rate); await prete(p); const mal = [];
        for (const f of ENIGMES) { await p.evaluate((f) => document.querySelector('.enigme-hote').jeuEnigme.jeu.changer({ fiche: f }), f); const v = await prete(p), n = f.reponse.replace(/ /g, '').length, r = v.cadre.filter(b => b.s === 'rep'); if (r.length !== n || r.some((b, i) => i && b.x <= r[i - 1].x) || r.some(b => b.w < 30 || b.y < 1100)) mal.push(`${f.id} : ${r.length} cases pour ${n}`); }
        exiger(!mal.length, '126 pages : autant de cases que de lettres, de gauche à droite', mal.join(', '));
    }
    if (quoi === 'eleve' || quoi === 'evaluation') {
        const note = quoi === 'evaluation';
        await s.donnerUneSeance([['logi-enigme-feuille', { feuilles: 'd15,e5', nbItems: 2 }], ['calc-add', { nbItems: 3 }]], { imposer: true, ...(note ? { politique: { mode: 'evaluation' } } : {}) });
        e = await s.entrerCommeEleve(); const q = e.page; q.setDefaultTimeout(9000);
        await entrer(q);
        let v = await prete(q); await q.screenshot({ path: `tools/tmp/enigmes-${quoi}-1.png` }); exiger(v.id === 'd15', 'la première énigme choisie', v.id); exiger((await q.locator(`${HOTE} [data-ef-a="pouce"]`).count()) === (note ? 0 : 1), note ? 'pas de coup de pouce en évaluation' : 'le coup de pouce est là');
        await q.locator(`${HOTE} [data-ef-a="o-crayon"]`).click(); const a = await aLEcran(q, 500, 300); await q.mouse.move(a.x, a.y); await q.mouse.down(); await q.mouse.move(a.x + 80, a.y + 30, { steps: 5 }); await q.mouse.up(); await q.keyboard.type(note ? 'mairia' : 'mai'); await dormir(100);
        if (!note) {
            await q.reload(); await dormir(1500); await entrer(q);
            v = await prete(q); exiger(v.rep.join('') === 'MAI' && v.encre.length === 1, 'la page rechargée : les lettres et le trait sont encore là', `${v.rep.join('')}, ${v.encre.length} trait`); await q.keyboard.type('rie');
        }
        await q.keyboard.press('Enter'); await dormir(500); v = await etat(q); exiger(v && v.fini && (note ? /rendue/.test(v.dit) : v.juste), note ? 'la feuille est rendue, sans dire si c\'est juste' : 'le cadenas s\'ouvre', v && v.dit);
        await q.locator(`${HOTE} [data-ef-a="suite"]`).click(); await dormir(600); v = await prete(q); exiger(v.id === 'e5', 'puis la seconde', v.id); await q.keyboard.type('coq'); await q.keyboard.press('Enter'); await dormir(3500); await q.screenshot({ path: `tools/tmp/enigmes-${quoi}-2.png` });
        exiger(!(await q.locator(HOTE).count()), 'l\'étape est finie après deux énigmes, on passe à la suite'); const c = await q.evaluate(async () => { const { state } = await import('./js/core/state.js'); return (state.attempts || []).slice(-6).map(t => [t.correct, t.given, t.expected, !!t.partiel]); }).catch(() => null); console.log('    au carnet :', JSON.stringify(c));
        console.log('    erreurs chez l\'élève :', (e.erreurs || []).length);
    }
    if (quoi === 'mot') {
        const c = async (q) => { await p.locator(q).first().click(); await dormir(150); };
        await p.evaluate(async () => { const m = await import('./js/ui/choisirMotSecret.js'); window.__r = 'attend'; m.choisirMotSecret('niveau-6').then(r => { window.__r = r; }); }); await p.waitForSelector('[data-enigmes]'); await dormir(900); await photo(p, 'depart');
        await c('.enf-voir[data-voir="12"]'); await dormir(300); await photo(p, 'page12'); await c('[data-onglet="deroule"]'); await photo(p, 'deroule'); await c('[data-onglet="solution"]'); await dormir(300); await photo(p, 'solution'); await c('[data-essayer]'); await dormir(900); await photo(p, 'essai'); await c('.enf-essai > header button');
        await c('.enf-boutons [data-coche]'); await c('[data-ordre="page"]'); await c('[data-garder]'); await dormir(400); const r = await p.evaluate(() => window.__r); exiger(r === '12', 'la page 12 revient au menu', String(r));
        await s.ouvrirExercice('logi-mot-secret', { page: '1' }, { questions: 3 }); await dormir(800);
    }
    if (quoi === 'choix') {
        await p.evaluate(async () => { const m = await import('./js/ui/choisirEnigmes.js'); window.__r = 'attend'; m.choisirEnigmes('d1', 'suite').then(r => { window.__r = r; }); }); const F = '[data-enigmes]'; await p.waitForSelector(F); await dormir(900); await photo(p, `${largeur}-depart`); if (doigt) await p.evaluate(() => { document.querySelector('.enf').parentElement.scrollTop = 0; });
        const c = async (q) => { const l = p.locator(`${F} ${q}`).first(); if (doigt) await l.tap(); else await l.click(); await dormir(120); }, nb = () => p.evaluate(() => document.querySelector('[data-enigmes]').parentElement.parentElement.enigmes.liste().length);
        exiger(await nb() === 126, '126 énigmes au départ'); await c('[data-filtre="theme"][data-v="angles"]'); const n = await nb(); exiger(n === 4, 'le tiroir « Angles »', `${n} énigmes`); await dormir(500); await photo(p, `${largeur}-angles`);
        await c('[data-filtre="niveau"][data-v="5e"]'); exiger(await nb() < n, 'croisé avec la 5e', `${await nb()}`); await c('[data-filtre="niveau"][data-v="5e"]'); await c('[data-enf="theme"] [data-filtre="theme"][data-v="angles"]'); await p.fill(`${F} [data-enf="texte"]`, 'pythagore'); await dormir(400); exiger(await nb() >= 2, 'chercher « pythagore »', `${await nb()} énigmes`); await p.fill(`${F} [data-enf="texte"]`, ''); await dormir(400);
        await c('[data-onglet="deroule"]'); await photo(p, `${largeur}-deroule`); await c('[data-va="1"]'); await c('[data-onglet="solution"]'); await dormir(500); await photo(p, `${largeur}-solution`); await c('[data-coche="d3"]'); await c('.enf-boutons [data-coche]'); await dormir(100);
        await c('[data-essayer]'); await dormir(1200); await photo(p, `${largeur}-essai`); exiger(await p.evaluate(() => document.querySelector('.enf-fenetre').jeuEssai.etat().page), 'essayer ouvre l\'écran de l\'élève'); await p.locator('.enf-essai > header button').click(); await dormir(200);
        await c('[data-ordre="hasard"]'); await photo(p, `${largeur}-garde`); await c('[data-garder]'); await dormir(400); const r = await p.evaluate(() => window.__r); exiger(r && /^d1,d3,\w+$/.test(r.feuilles) && r.ordre === 'hasard', 'le choix revient, dans l\'ordre', JSON.stringify(r));
    }
    console.log(echecs.length ? `✗ ${echecs.length} point(s) : ${echecs.join(' ; ')}` : '✓ tout tient', '— erreurs de page :', s.erreurs.length, s.erreurs.slice(0, 3).join(' | '));
} catch (x) { console.log('✗ ARRÊT', x.message.slice(0, 400)); await s.page.screenshot({ path: `tools/tmp/enigmes-${quoi}-arret.png` }).catch(() => { }); process.exitCode = 1; } finally { if (e) await e.fermer(); await s.fermer(); }

// LE MOT SECRET, JOUÉ POUR DE VRAI — au poste et au doigt, seul puis en parcours.
//
//     node tools/sondeMotSecret.mjs jeu 1366        une page entière, au clavier
//     node tools/sondeMotSecret.mjs jeu 390         la même, au doigt sur le pavé
//     node tools/sondeMotSecret.mjs essais          l'Espace d'essais (engrenage)
//     node tools/sondeMotSecret.mjs eleve           un parcours, par la porte de l'élève
//     node tools/sondeMotSecret.mjs evaluation      le même, sans aide ni cadenas
//     node tools/sondeMotSecret.mjs crayon          écrire sur la page et au brouillon, au doigt
//     node tools/sondeMotSecret.mjs robot           « Voir le robot le faire »
//     node tools/sondeMotSecret.mjs classe          dans le direct : le professeur, trois élèves
//
// RÉMY : « inclus-le sous la forme d'exercice pour que je puisse l'inclure dans
// un parcours pour un élève évidemment ». La sonde clique les cases du carnet
// et tape ; elle ne lit la réponse attendue que pour savoir QUOI taper.

import { ouvrirSonde } from './sonde.mjs';

const quoi = process.argv[2] || 'jeu', largeur = Number(process.argv[3]) || 1366;
const dormir = (ms) => new Promise(ok => setTimeout(ok, ms));
const echecs = [];
const exiger = (vrai, dit, detail = '') => { if (!vrai) echecs.push(dit); console.log(`  ${vrai ? '✓' : '✗'} ${dit}${detail ? ` — ${detail}` : ''}`); };

const HOTE = '.mots-hote';
/** Ce qu'il faut écrire dans chaque case, dans l'ordre du carnet. */
const reponses = (page) => page.evaluate(() => {
    const j = document.querySelector('.mots-hote').jeuMotSecret.jeu, P = j.pageCourante();
    return { c: P.cl.map(String), n: P.ordre.map(i => String(P.T[i])), l: [...P.mot], etat: j.etat() };
});
const etat = (page) => page.evaluate(() => { const h = document.querySelector('.mots-hote'); return h && h.jeuMotSecret.jeu ? h.jeuMotSecret.jeu.etat() : null; });

/** Remplit une ligne par des gestes : la case, puis les touches. */
async function remplir(page, g, valeurs, doigt) {
    for (let i = 0; i < valeurs.length; i++) {
        const b = page.locator(`${HOTE} [data-champ="${g}${i}"]`);
        if (doigt) await b.tap(); else await b.click();
        const deja = (await etat(page))[g][i];
        const touches = [...Array(String(deja).length).fill('Backspace'), ...String(valeurs[i]).replace('−', '-')];
        for (const t of touches) {
            if (doigt) await page.locator(`${HOTE} [data-touche="${t}"]`).tap(); else await page.keyboard.press(t);
            // une case pleine d'un chiffre passe à la suivante : on revient si besoin
        }
    }
}
const photo = (page, nom) => page.screenshot({ path: `tools/tmp/mots-${quoi}-${nom}.png` });

const s = await ouvrirSonde({ largeur: quoi === 'jeu' ? largeur : 1366, hauteur: quoi === 'jeu' ? (largeur < 768 ? 844 : largeur < 1100 ? 1100 : 768) : 768 });
const doigt = quoi === 'jeu' && largeur < 768;
let fautes = s.erreurs, natives = s.fenetresNatives, e = null;
try {
    await s.identifier();
    s.page.setDefaultTimeout(8000);
    if (quoi === 'jeu') {
        const rate = await s.ouvrirExercice('logi-mot-secret', { page: '1' }, { questions: 3 });
        if (rate) throw new Error(rate);
        await s.doitExister(HOTE);
        await s.page.evaluate(() => { window.__t = 0; window.__e = 0; document.addEventListener('attempts_updated', () => window.__t++); document.addEventListener('errors_updated', () => window.__e++); });
        const r = await reponses(s.page);
        await photo(s.page, `${largeur}-depart`);
        // UNE LIGNE FAUSSE D'ABORD : le cadenas résiste et le dit, rien ne se ferme.
        const faux = [...r.c]; faux[1] = faux[1] === '2' ? '3' : '2';
        await remplir(s.page, 'c', faux, doigt);
        let v = await etat(s.page);
        exiger(!v.cadenas[0] && /résiste/.test(v.dit), 'une valeur fausse : le cadenas résiste', v.dit);
        await s.page.locator(`${HOTE} [data-champ="c1"]`)[doigt ? 'tap' : 'click']();
        if (doigt) await s.page.locator(`${HOTE} [data-touche="${r.c[1]}"]`).tap(); else await s.page.keyboard.press(r.c[1]);
        v = await etat(s.page);
        exiger(v.cadenas[0] && !v.cadenas[1], 'la valeur corrigée ouvre le premier cadenas', v.dit);
        // LE COUP DE POUCE, TROIS FOIS : la consigne, où regarder, une case donnée.
        const dits = [];
        for (let i = 0; i < 3; i++) { await s.page.locator(`${HOTE} [data-aide]`)[doigt ? 'tap' : 'click'](); await dormir(120); dits.push((await etat(s.page)).dit.replace(/<svg.*?<\/svg>/gs, '▢').replace(/<[^>]+>/g, '')); }
        exiger(new Set(dits).size === 3 && /donne/.test(dits[2]), 'trois coups de pouce : la consigne, le calcul, une case', dits.join(' | '));
        await photo(s.page, `${largeur}-pouce`);
        await remplir(s.page, 'n', r.n, doigt);
        v = await etat(s.page);
        exiger(v.cadenas[1], 'les calculs ouvrent le deuxième cadenas', v.n.join(' '));
        await photo(s.page, `${largeur}-calculs`);
        for (const L of r.l) { if (doigt) await s.page.locator(`${HOTE} [data-touche="${L}"]`).tap(); else await s.page.keyboard.press(L.toLowerCase()); }
        v = await etat(s.page);
        exiger(v.fini, 'le mot ouvre tout', v.mot);
        await dormir(1500);
        await photo(s.page, `${largeur}-fin`);
        const n = await s.page.evaluate(() => ({ t: window.__t, e: window.__e }));
        const essais = await s.page.evaluate(async () => { const { state } = await import('/js/core/state.js');
            return (state.attemptHistory || []).slice(-6).map(a => `${/dessins/.test(a.questionText) ? 'dessins' : /calculs/.test(a.questionText) ? 'calculs' : 'mot'}:${a.correct ?? a.isCorrect}:${a.attemptIndex}${a.partiel ? ':pas' : ''}`); });
        console.log('  au carnet :', essais.join(' '));
        exiger(n.t >= 3 && n.e === 1, 'trois réussites au carnet, et la seule erreur faite exprès', `${n.t} tentatives, ${n.e} erreurs`);
    }

    if (quoi === 'robot') {
        // LE ROBOT, LANCÉ COMME LA VIGNETTE DU CATALOGUE : il doit finir la page.
        await s.page.evaluate(async () => {
            const d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#fff'; document.body.appendChild(d);
            const { engineMotSecret } = await import('./js/games/motSecret.js'); window.__r = engineMotSecret(d, true, {});
        });
        await dormir(9000); await photo(s.page, 'milieu');
        const v = await etat(s.page);
        exiger(v.c.some(Boolean) && v.dit, 'le robot écrit et dit ce qu\'il fait', v.c.join(' '));
        for (let i = 0; i < 60 && !(await etat(s.page)).fini; i++) await dormir(700);
        exiger((await etat(s.page)).fini, 'le robot finit la page');
    }

    if (quoi === 'essais') {
        await s.page.click('#top-btn-preparer').catch(() => {});
        await dormir(800);
        await s.page.evaluate(() => document.getElementById('btn-espace-essais').click());
        await dormir(900);
        await s.page.locator('[data-ech-mot-secret]').click();
        const T = '[data-mot-secret-essais]';
        await s.page.locator(`${T} [data-remplir]`).waitFor({ timeout: 15000 });
        await dormir(500);
        await photo(s.page, 'ouvert');
        const lu = () => s.page.evaluate((q) => { const j = document.querySelector(q).jeuMotSecret.jeu; return { ...j.etat(), v: j.pageCourante().cl.join(' ') }; }, T);
        const a = await lu();
        await s.page.locator(`${T} [data-nombres]`).click();
        const b = await lu();
        exiger(a.page === b.page && a.mot === b.mot && a.v !== b.v, '« Autres nombres » : même page, même mot, d\'autres valeurs', `${a.v} → ${b.v}`);
        await s.page.locator(`${T} [data-mot]`).fill('vacances');
        await s.page.locator(`${T} [data-cacher]`).click();
        exiger((await lu()).mot === 'VACANCES', '« Cacher ce mot » cache le mot du professeur', (await lu()).mot);
        await s.page.locator(`${T} [data-page]`).selectOption('41');
        exiger((await lu()).page === 41, 'la liste ouvre la page 41');
        await s.page.locator(`${T} [data-corrige]`).click(); await dormir(300);
        await photo(s.page, 'corrige');
        await s.page.locator(`${T} [data-corrige]`).click();
        for (let i = 0; i < 3; i++) { await s.page.locator(`${T} [data-remplir]`).click(); await dormir(150); }
        exiger((await lu()).fini, '« Remplir une ligne », trois fois : la page est finie');
        await s.page.locator(`${T} [data-suite]`).click();
        exiger((await lu()).page !== 41, '« Page suivante » passe à une autre page', `page ${(await lu()).page}`);
        await s.page.locator(`${T} [data-fermer]`).click();
        exiger(!(await s.page.locator(T).count()), '« Fermer » rend la main');
    }

    if (quoi === 'eleve' || quoi === 'evaluation') {
        const ev = quoi === 'evaluation';
        await s.donnerUneSeance([['logi-mot-secret', { page: '9', nbItems: 3 }], ['calc-add', { nbItems: 2 }]],
            { imposer: true, politique: { mode: ev ? 'evaluation' : 'apprentissage' } });
        e = await s.entrerCommeEleve({ largeur: 1024, hauteur: 720, doigt: true });
        fautes = [...fautes]; const p = e.page;
        const entrer = async () => {
            for (let i = 0; i < 40 && !(await p.locator(HOTE).count()); i++) {
                await p.evaluate(() => {
                    const vus = [...document.querySelectorAll('button, .path-node, [data-jouer], a')].filter(b => b.getBoundingClientRect().width > 0 && !b.disabled);
                    const dessus = (x) => { const r = x.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return t && (t === x || x.contains(t)); };
                    const b = vus.filter(dessus).find(x => /^(c'est parti|j'ai lu|jouer|commencer|reprendre|continuer|je commence|démarrer)/i.test((x.textContent || '').trim().replace(/^[^\p{L}]+/u, '')));
                    if (b) b.click();
                });
                await dormir(500);
            }
        };
        await entrer();
        await photo(p, 'entree');
        exiger(!!(await p.locator(HOTE).count()), 'la page s\'ouvre dans le parcours de l\'élève');
        await dormir(800);
        const r = await reponses(p);
        exiger(r.etat.page === 9, 'c\'est la page choisie par le professeur', `page ${r.etat.page}`);
        await photo(p, 'depart');
        await remplir(p, 'c', r.c, true);
        await remplir(p, 'n', r.n.slice(0, 2), true);
        if (ev) {
            exiger(!(await p.locator(`${HOTE} [data-aide]`).count()), 'en évaluation, pas de coup de pouce');
            exiger(!(await p.locator(`${HOTE} .ms-verrou--ouvert`).count()), 'en évaluation, aucun cadenas ne répond');
        }
        // LA TABLETTE SE RECHARGE EN PLEINE PAGE.
        await p.reload(); await dormir(2500);
        await entrer(); await dormir(800);
        const apres = await etat(p);
        exiger(apres && apres.c.join() === r.c.join() && apres.n.slice(0, 2).join() === r.n.slice(0, 2).join() && apres.graine === r.etat.graine,
            'après rechargement, tout ce qui était écrit est là', apres ? `${apres.c.join(' ')} | ${apres.n.join(' ')}` : 'rien');
        await photo(p, 'reprise');
        await remplir(p, 'n', r.n, true);
        await photo(p, 'calculs');
        if (ev) {
            const mot = [...r.l]; mot[0] = 'Z';
            await remplir(p, 'l', mot, true);
            await p.locator(`${HOTE} [data-fini]`).tap(); await dormir(400);
            await photo(p, 'jai-fini');
            // la page peut demander une confirmation avant de rendre
            if (await p.locator(`${HOTE} [data-fini]`).count()) await p.locator(`${HOTE} [data-fini]`).tap().catch(() => {});
        } else await remplir(p, 'l', r.l, true).catch(() => {});
        await dormir(3500);
        await photo(p, 'fin');
        const c = await p.evaluate(async () => {
            const { state } = await import('/js/core/state.js');
            const l = (state.attemptHistory || []).filter(a => /Le chantier/.test(a.questionText || ''));
            return l.map(a => `${/dessins/.test(a.questionText) ? 'dessins' : /calculs/.test(a.questionText) ? 'calculs' : 'mot'}:${a.isCorrect ?? a.correct ?? a.success}`);
        });
        exiger(ev ? c.length === 3 : c.length >= 3, 'trois cadenas au carnet', c.join(' '));
        const suite = await p.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 260));
        console.log('  écran ensuite :', suite);
        fautes = [...s.erreurs, ...e.erreurs]; natives = [...s.fenetresNatives, ...e.fenetresNatives];
    }

    if (quoi === 'crayon') {
        await s.donnerUneSeance([['logi-mot-secret', { page: '9', nbItems: 3 }], ['calc-add', { nbItems: 2 }]], { imposer: true, politique: { mode: 'apprentissage' } });
        e = await s.entrerCommeEleve({ largeur: 1024, hauteur: 720, doigt: true });
        const p = e.page, cdp = await p.context().newCDPSession(p);
        const entrer = async () => {
            for (let i = 0; i < 40 && !(await p.locator(HOTE).count()); i++) {
                await p.evaluate(() => {
                    const dessus = (x) => { const r = x.getBoundingClientRect(), t = r.width && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return t && (t === x || x.contains(t)); };
                    const b = [...document.querySelectorAll('button')].filter(dessus).find(x => /^(c'est parti|jouer|commencer|reprendre|continuer|démarrer)/i.test((x.textContent || '').trim().replace(/^[^\p{L}]+/u, '')));
                    if (b) b.click();
                });
                await dormir(400);
            }
            await dormir(900);
        };
        await entrer();
        /** Un vrai geste au doigt : un ou deux doigts, par le protocole du navigateur. */
        const doigts = async (chemins) => {
            const pts = (i) => chemins.map((c, id) => ({ x: c[i][0], y: c[i][1], id }));
            await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pts(0) });
            for (let i = 1; i < chemins[0].length; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pts(i) }); await dormir(25); }
            await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await dormir(120);
        };
        const ligneDe = (a, b, n = 8) => Array.from({ length: n + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]);
        const vu = () => p.evaluate((q) => { const r = document.querySelector(q).shadowRoot, c = (x) => { const b = x.getBoundingClientRect(); return [b.left, b.top, b.width].map(Math.round); };
            const t = [...r.querySelectorAll('.ms-panneau .encre > *')], cartes = [...r.querySelectorAll('.ms-panneau svg')[0].children].filter(x => !x.classList.contains('encre'));
            return { page: t.length, feuille: r.querySelectorAll('.ms-carreaux .encre > *').length, y: r.querySelector('.ms-page').scrollTop, on: r.querySelectorAll('.cel.on').length,
                ecart: t[0] ? c(t[0]).slice(0, 2).map((v, i) => (v - c(cartes[1])[i]) / c(cartes[1])[2]) : null }; }, HOTE);
        const tap = (k) => p.locator(`${HOTE} [data-encre="${k}"]`).first().tap();
        exiger(!(await p.locator('#btn-game-brouillon:visible').count()), 'un seul brouillon à l\'écran : celui de la page');
        await tap('crayon');
        const carte = await p.evaluate((q) => { const b = document.querySelector(q).shadowRoot.querySelector('.ms-panneau svg').children[1].getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }, HOTE);
        const la = (fx, fy) => [carte[0] + carte[2] * fx, carte[1] + carte[3] * fy];
        await doigts([ligneDe(la(.2, .2), la(.8, .5))]);
        await doigts([ligneDe(la(.8, .2), la(.2, .5))]);
        let v = await vu();
        exiger(v.page === 2 && v.y === 0, 'un doigt écrit, et la page ne bouge pas', JSON.stringify(v));
        await doigts([ligneDe([300, 560], [300, 300]), ligneDe([420, 560], [420, 300])]);
        v = await vu();
        exiger(v.page === 2 && v.y > 150, 'deux doigts font défiler, sans rien écrire', `${v.y} points`);
        await photo(p, 'page');
        await tap('retour'); exiger((await vu()).page === 1, '« ↶ » rend l\'état d\'avant');
        await tap('retour'); await p.evaluate((q) => { document.querySelector(q).shadowRoot.querySelector('.ms-page').scrollTop = 0; }, HOTE);
        await doigts([ligneDe(la(.2, .2), la(.8, .5))]);
        await tap('feuille'); await dormir(200);
        const f = await p.locator(`${HOTE} .ms-carreaux`).boundingBox();
        await doigts([ligneDe([f.x + 60, f.y + 30], [f.x + 200, f.y + 90])]);
        await tap('texte'); await p.touchscreen.tap(f.x + 260, f.y + 60); await dormir(150);
        await p.keyboard.type('3 × 4 = 12'); await p.keyboard.press('Enter'); await dormir(150);
        v = await vu(); exiger(v.feuille === 2 && v.page === 1, 'le brouillon : un trait à la main, une ligne au clavier', JSON.stringify(v));
        await photo(p, 'brouillon');
        await tap('gomme'); await doigts([ligneDe([f.x + 130, f.y + 20], [f.x + 130, f.y + 100])]);
        exiger((await vu()).feuille === 1, 'la gomme enlève le trait qu\'elle touche, pas les autres');
        await tap('feuille');
        // LES CASES À COLORIER DE L'ÉTAPE 3 : au crayon, on écrit dessus ; sans lui, elles se colorient.
        await tap('c0');
        const cel = async () => { await p.locator(`${HOTE} .cel`).first().scrollIntoViewIfNeeded(); await dormir(200); const b = await p.locator(`${HOTE} .cel`).first().boundingBox(); await p.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); await dormir(200); };
        await cel(); exiger((await vu()).on === 0, 'crayon en main, une case ne se colorie pas');
        await tap('retour'); await tap('crayon');
        await cel(); exiger((await vu()).on === 1, 'crayon posé, elle se colorie');
        const avant = await vu();
        await p.setViewportSize({ width: 700, height: 1000 }); await dormir(600);
        const tourne = await vu();
        exiger(Math.hypot(tourne.ecart[0] - avant.ecart[0], tourne.ecart[1] - avant.ecart[1]) < .03, 'tablette tournée : ce qui est écrit reste sur sa carte', `${avant.ecart.map(x => x.toFixed(2))} → ${tourne.ecart.map(x => x.toFixed(2))}`);
        await photo(p, 'tournee');
        await p.setViewportSize({ width: 1024, height: 720 });
        await p.reload(); await dormir(2200); await entrer();
        await tap('feuille'); await dormir(200);
        v = await vu(); exiger(v.page === 1 && v.feuille === 1, 'après rechargement, la page et le brouillon sont comme on les a laissés', JSON.stringify(v));
        fautes = [...s.erreurs, ...e.erreurs]; natives = [...s.fenetresNatives, ...e.fenetresNatives];
    }

    if (quoi === 'classe') {
        await s.page.evaluate(async () => {
            const { mesClasses, importerListe } = await import('./js/core/espaceProf.js');
            const r = await mesClasses(), c = ((r && r.classes) || r || []).find((x) => /6e B/.test(x.name || ''));
            await importerListe(c.id, 'Durand Léa;lea.d;7778\nMoreau Sam;sam.m;7779');
        });
        const eleves = {}, V = '.msc-voile';
        const arriver = async (nom, login, code, largeurE, hauteurE) => {
            const x = await s.entrerCommeEleve({ login, code, largeur: largeurE, hauteur: hauteurE, doigt: true }); eleves[nom] = x; return x;
        };
        await Promise.all([arriver('tom', 'tom.b', '7777', 1024, 700), arriver('lea', 'lea.d', '7778', 820, 1100), arriver('sam', 'sam.m', '7779', 390, 844)]);
        const p = s.page;
        await p.click('#top-btn-classe');
        await p.locator('#ec-racine [data-ouvrir]', { hasText: '6e B' }).first().click();
        await p.locator('#ec-racine [data-onglet="direct"]').click();
        await dormir(1200);
        await p.locator('[data-outil="jeux"]:visible').first().click();
        await dormir(500); await photo(p, 'galerie');
        await p.locator('[data-outil="secret"]:visible').first().click();
        await p.locator('[data-mots-go]').waitFor({ timeout: 8000 });
        await p.selectOption('[data-mots-page]', '7');
        await p.fill('[data-mots-mot]', 'école');
        await dormir(200); await photo(p, 'reglages');
        await p.click('[data-mots-go]');
        const lire = (x) => x.page.evaluate((q) => { const v = document.querySelector(q); if (!v) return null; const j = v.jeuMotSecret.jeu, P = j.pageCourante();
            return { ...j.etat(), v: P.cl.map(String), rep: P.ordre.map(i => String(P.T[i])), reste: (v.querySelector('[data-msc-reste]') || {}).textContent || '', fin: (v.querySelector('.msc-fin') || {}).textContent || '' }; }, V);
        let a = {};
        const lireTous = async () => { a = Object.fromEntries(await Promise.all(Object.entries(eleves).map(async ([n, x]) => [n, await lire(x)]))); return a; };
        for (let i = 0; i < 60; i++) { await dormir(500); await lireTous(); if (Object.values(a).every(Boolean)) break; }
        await dormir(900); await lireTous();
        exiger(Object.values(a).every(x => x && x.page === 7), 'la page s\'ouvre seule chez les trois élèves', Object.entries(a).map(([n, x]) => `${n} : ${x ? x.page : 'rien'}`).join(', '));
        exiger(Object.values(a).every(x => x && x.mot === 'ECOLE'), 'le mot du professeur est caché', Object.values(a).map(x => x && x.mot).join(' '));
        exiger(new Set(Object.values(a).map(x => x.v.join())).size === 3, 'chacun ses nombres', Object.values(a).map(x => x.v.join('')).join(' / '));
        exiger(/\d+ min \d\d/.test(a.tom.reste), 'le temps qui reste se lit', a.tom.reste);
        // TOM FINIT, LÉA OUVRE UN CADENAS, SAM NE FAIT RIEN.
        const ecrire = (x, g, l) => x.page.evaluate(([q, g, l]) => { const j = document.querySelector(q).jeuMotSecret.jeu; l.forEach((v, i) => { j.choisir(g + i); for (const c of String(v)) j.taper(c); }); }, [V, g, l]);
        await ecrire(eleves.tom, 'c', a.tom.v); await ecrire(eleves.tom, 'n', a.tom.rep); await ecrire(eleves.tom, 'l', [...a.tom.mot]);
        await ecrire(eleves.lea, 'c', a.lea.v);
        await eleves.lea.page.screenshot({ path: 'tools/tmp/mots-classe-lea.png' });
        await eleves.sam.page.screenshot({ path: 'tools/tmp/mots-classe-sam.png' });
        // LÉA RECHARGE SA PAGE : elle retrouve la sienne, avec ce qu'elle avait écrit.
        await eleves.lea.page.reload(); let l2 = null;
        for (let i = 0; i < 60 && !l2; i++) { await dormir(500); l2 = await lire(eleves.lea).catch(() => null); }
        exiger(l2 && l2.v.join() === a.lea.v.join() && l2.cadenas[0], 'une page rechargée reprend où elle en était', l2 ? `${l2.c.join(' ')}, ${l2.cadenas}` : 'rien');
        await p.waitForFunction(() => /3 \/ 3|fini|1re|1er|3 cadenas/i.test((document.querySelector('.ec-pilote, #ec-racine') || {}).innerText || ''), null, { timeout: 15000 }).catch(() => {});
        await dormir(7500);
        await photo(p, 'suivi');
        // LE SUIVI SE PROJETTE TOUT SEUL au lancement ; on le referme par son bouton.
        if (!(await p.locator('.msp-voile').count())) await p.locator('[data-mots-projeter]').click();
        await dormir(5000); await photo(p, 'projete');
        const mur = await p.evaluate(() => { const v = [...document.querySelectorAll('[class*="msp-"]')][0]; return v ? (v.closest('[role=dialog]') || v).innerText.replace(/\s+/g, ' ') : ''; });
        exiger(/Tom/.test(mur) && /L[ée]a/.test(mur) && /Sam/.test(mur), 'le tableau montre les trois élèves', mur.slice(0, 200));
        await p.locator('.msp-voile button', { hasText: /fermer|quitter/i }).first().click();
        await dormir(500); await photo(p, 'direct');
        // LE PANNEAU « UN MOT À TOUS » N'EST PAS LE JEU : les deux ont porté le même nom.
        await p.locator('[data-outil="mot"]:visible').first().click();
        exiger(await p.locator('#ec-mot').count() === 1 && !(await p.locator('[data-mots-go]').count()), '« ✉ Un mot à tous » ouvre toujours l\'envoi d\'un mot');
        await p.locator('[data-outil="jeux"]:visible').first().click();
        await p.locator('[data-outil="secret"]:visible').last().click();
        await p.locator('[data-mots-stop]').first().click();
        for (let i = 0; i < 30; i++) { await dormir(700); await lireTous(); if (a.sam && a.sam.fin && a.lea && a.lea.fin) break; }
        exiger(a.sam && /finie/.test(a.sam.fin), '« Arrêter » arrive sur les tablettes, sans fermer la page', a.sam ? a.sam.fin : 'rien');
        await dormir(2500); await photo(p, 'resultat');
        await eleves.sam.page.screenshot({ path: 'tools/tmp/mots-classe-sam-fin.png' });
        fautes = [...s.erreurs, ...Object.values(eleves).flatMap(x => x.erreurs)]; natives = [...s.fenetresNatives, ...Object.values(eleves).flatMap(x => x.fenetresNatives)];
        for (const x of Object.values(eleves)) await x.fermer().catch(() => {});
    }
} finally {
    if (e) await e.fermer().catch(() => {});
    exiger(!fautes.length && !natives.length, 'aucune erreur de page, aucune fenêtre native', [...fautes, ...natives].slice(0, 3).join(' | '));
    await s.fermer();
}
console.log(echecs.length ? `✗ ${echecs.length} échec(s) : ${echecs.join(' ; ')}` : 'TOUT PASSE');
process.exit(echecs.length ? 1 : 0);

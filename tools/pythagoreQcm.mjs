// PYTHAGORE, MARCHES 3 À 5 : DEUX PROPOSITIONS, PUIS QUATRE, PUIS LE PAVÉ.
//
// Rémy, remarque 148 : « comment mettre sur le début du qcm puis clavier ? »
// On le mesure comme il le verra, au téléphone (390 px, au doigt) :
//
//   1. le PROFESSEUR ouvre les réglages de l'étape Pythagore : le réglage
//      « L'aide (marches 3, 4 et 5) » est là ;
//   2. l'ÉLÈVE entre par sa porte et fait la séance — marches 3, 4 et 5,
//      douze questions. Il répond par le geste de l'écran : il TOUCHE la bonne
//      proposition, ou il TAPE la ligne au pavé. Pour chaque question, on note
//      ce qu'il avait sous les yeux : « 2 », « 4 » ou « ⌨ ».
//   3. une fois, au début de la marche 5, il se trompe d'abord : la mauvaise
//      proposition s'éteint, la phrase dit son erreur, et l'escalier ne monte
//      pas sur cette question.
//
// La bonne réponse est lue dans le jeu (`handle.jeu`) ; le geste, lui, est
// celui de l'élève — un toucher, une touche du pavé.
//
// Usage :  node tools/pythagoreQcm.mjs      (photos dans tools/tmp/r148-*.png)

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

let rouges = 0;
const dire = (ok, quoi, detail = '') => {
    console.log(`  ${ok ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
    if (!ok) rouges++;
};

/** Ce que la question montre, et ce qu'il faut y répondre. */
const lireLeJeu = (page) => page.evaluate(async () => {
    const { state } = await import('./js/core/state.js');
    const py = await import('./js/core/pythagore.js');
    const h = state.activeSequenceRunner && state.activeSequenceRunner.handle;
    const jeu = h && h.jeu;
    if (!jeu || !jeu.t || !document.querySelector('[data-consigne]')) return null;
    const vu = (el) => { const b = el.getBoundingClientRect(); return b.width > 2 && b.height > 2; };
    const boutons = [...document.querySelectorAll('.py-choix-btn')].filter(vu);
    let attendu = null;
    if (jeu.niveau.id === 3) attendu = py.egaliteDe(jeu.t).texte;
    else if (jeu.calc) {
        const l = jeu.calc.lignes[jeu.ligneCourante];
        const m = l && l.morceaux.find(x => x.champ !== undefined);
        attendu = m ? (m.expression ? m.attendus[0] : String(m.champ)) : null;
    }
    return {
        rang: jeu.rang, total: jeu.total, marche: jeu.niveau.id, ligne: jeu.ligneCourante,
        propositions: boutons.length,
        ouvertes: boutons.filter(b => !b.disabled).map(b => b.textContent.trim()),
        pave: [...document.querySelectorAll('.pav-tactile')].some(vu),
        touches: [...document.querySelectorAll('.pav-tactile button')].map(b => b.getAttribute('aria-label')),
        attendu
    };
});

/** Ce que l'élève a vu : « 2 », « 4 » ou « ⌨ ». */
const forme = (q) => (q.pave ? '⌨' : String(q.propositions));

const ARIA = { '²': 'au carré', '−': 'moins' };

const s = await ouvrirSonde({ largeur: 390, hauteur: 844 });
try {
    await s.identifier();

    // `PARTIE=4` ne joue que la dernière mesure : c'est la seule que le code
    // d'avant le QCM sache passer (`node tools/avantApres.mjs`).
    if (process.env.PARTIE !== '4') {
    console.log('\n── 1 · LE PROFESSEUR : LE RÉGLAGE EST DANS L\'ÉTAPE ──');
    await s.poserParcours(['geo-pythagore']);
    await dormir(600);
    await s.cliquer('.path-step', 'la rangée de l\'étape Pythagore');
    await s.page.locator('.path-step button', { hasText: 'Réglages' }).first().click();
    await s.doitExister('[data-param="qcm"]', 'le réglage « L\'aide (marches 3, 4 et 5) »');
    const champ = s.page.locator('.cfg-field:has([data-param="qcm"])').first();
    await champ.scrollIntoViewIfNeeded();
    const libelle = (await champ.innerText()).replace(/\s+/g, ' ').trim();
    console.log(`   « ${libelle.slice(0, 120)} »`);
    dire(/L.aide \(marches 3, 4 et 5\)/.test(libelle), 'le réglage porte son nom');
    dire(/2, puis 4, puis le pavé/.test(libelle), 'il est sur « 2, puis 4, puis le pavé » par défaut');
    await s.photo('.cfg-field:has([data-param="qcm"])', 'tools/tmp/r148-reglage.png', 10)
        .catch(er => console.log('   (photo :', er.message, ')'));

    console.log('\n── 2 · L\'ÉLÈVE : MARCHES 3, 4 ET 5, DOUZE QUESTIONS ──');
    await s.donnerUneSeance([['geo-pythagore', { nbItems: 12, marches: ['3', '4', '5'] }]],
        { imposer: true, politique: { mode: 'apprentissage' } });
    // AU TÉLÉPHONE, comme Rémy : `entrerCommeEleve` ouvre sinon un poste de 1100 px.
    const e = await s.entrerCommeEleve({ largeur: 390, hauteur: 844 });
    const p = e.page;
    // Jusqu'au jeu : les écrans du meneur, que `faireLaSeance` sait traverser.
    // Devant Pythagore, il ne trouve plus rien à toucher et s'arrête.
    // AU TÉLÉPHONE, L'EXEMPLE ARRIVE PLUS TARD que trois secondes : on
    // retraverse, jusqu'à quatre fois, plutôt que d'allonger l'attente de
    // chaque écran.
    let q = null, entree = null;
    for (let k = 0; k < 4 && !q; k++) {
        entree = await e.faireLaSeance({ immobileMs: 3000, plafondMs: 90000 });
        for (const fin = Date.now() + 4000; !q && Date.now() < fin; await dormir(300)) q = await lireLeJeu(p);
    }
    dire(!!q, 'l\'élève est dans l\'exercice', q ? `question ${q.rang} sur ${q.total}` : JSON.stringify(entree).slice(0, 200));

    const vus = [];               // une entrée par question : « 3:2 »
    const photos = new Set();
    let erreurDite = null;
    let touchesEgalite = null;
    for (let garde = 0; q && garde < 200 && vus.length < 12; garde++) {
        const rang = q.rang;
        vus.push({ marche: q.marche, dit: forme(q) });
        if (q.marche === 3 && q.pave && !touchesEgalite) touchesEgalite = q.touches;
        const cle = `${q.marche}:${forme(q)}`;
        if (!photos.has(cle) && ['3:2', '4:4', '3:⌨', '5:2'].includes(cle)) {
            photos.add(cle);
            // LA PHOTO DE L'ÉLÈVE, sur SA page : `s.photo` photographiait celle
            // du professeur, et se taisait — aucune image, aucun mot.
            await e.photo('#game-layer', `tools/tmp/r148-${cle.replace(':', '-').replace('⌨', 'pave')}.png`, 0)
                .catch((er) => console.log('   (photo :', er.message.slice(0, 80), ')'));
        }
        // LA QUESTION SE RÉPOND JUSQU'AU BOUT : plusieurs lignes au calcul.
        for (let pas = 0; pas < 12; pas++) {
            q = await lireLeJeu(p);
            if (!q || q.rang !== rang) break;
            if (process.env.SONDE_DIRE) {
                console.log('     ', JSON.stringify({ r: q.rang, m: q.marche, l: q.ligne, f: forme(q), a: q.attendu,
                    note: await p.evaluate(() => (document.querySelector('.py-note') || {}).textContent || ''),
                    voile: await p.evaluate(() => !!document.querySelector('.fb-veil')) }));
            }
            if (q.pave) {
                const champs = await p.$$(`[data-l="${q.ligne}"] .py-saisie:not([disabled]), [data-egalite]:not([disabled])`);
                if (!champs.length) break;
                for (const c of q.attendu.replace(/\s+/g, '')) {
                    await p.locator(`.pav-tactile button[aria-label="${ARIA[c] || c}"]`).first().click();
                }
                await p.locator('.pav-tactile button[aria-label="Valider"]').first().click();
            } else if (q.propositions) {
                // TOUTES ÉTEINTES : la question est faite, la suivante arrive.
                if (!q.ouvertes.length) break;
                // UNE FOIS, au début de la marche 5 : d'abord la mauvaise.
                if (q.marche === 5 && !erreurDite && q.ouvertes.length > 1) {
                    const faux = q.ouvertes.find(t => t.replace(/\s/g, '') !== q.attendu.replace(/\s/g, ''));
                    await p.locator('.py-choix-btn', { hasText: faux }).first().click();
                    await dormir(200);
                    erreurDite = await p.evaluate((t) => ({
                        eteinte: [...document.querySelectorAll('.py-choix-btn')]
                            .some(b => b.textContent.trim() === t && b.disabled),
                        note: (document.querySelector('.py-note') || {}).textContent || ''
                    }), faux);
                    erreurDite.faux = faux;
                    // LA CORRECTION DE LA SÉANCE, par-dessus : l'élève la lit et
                    // la ferme, comme après toute réponse fausse.
                    const fermer = p.locator('.fb-card--blocking .fb-close').first();
                    await fermer.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
                    erreurDite.carte = await fermer.isVisible().catch(() => false);
                    if (erreurDite.carte) { await fermer.click(); await dormir(400); }
                    continue;
                }
                const bon = await p.$$('.py-choix-btn:not([disabled])');
                let clique = false;
                for (const b of bon) {
                    if ((await b.textContent()).replace(/\s/g, '') === q.attendu.replace(/\s/g, '')) {
                        await b.click(); clique = true; break;
                    }
                }
                if (!clique) { console.log('   ! la bonne proposition manque :', q.attendu, q.ouvertes); break; }
            }
            await dormir(250);
        }
        // La question suivante arrive après la félicitation (1,7 s).
        const depart = Date.now();
        while (Date.now() - depart < 6000) {
            q = await lireLeJeu(p);
            if (!q || q.rang !== rang) break;
            await dormir(200);
        }
        if (vus.length < 12 && (!q || q.rang === rang)) { console.log('   ! la question suivante n\'arrive pas'); break; }
    }

    const de = (m) => vus.filter(v => v.marche === m).map(v => v.dit);
    console.log('   ' + vus.map(v => `${v.marche}:${v.dit}`).join(' · '));
    dire(vus.length === 12, 'douze questions jouées', String(vus.length));
    dire(de(3).join(' ') === '2 4 4 ⌨', 'la marche 3 : 2, puis 4, puis le pavé', de(3).join(' '));
    dire(de(4)[0] === '2' && de(4).at(-1) === '⌨', 'la marche 4 REPART de deux propositions', de(4).join(' '));
    dire(de(5)[0] === '2', 'la marche 5 aussi', de(5).join(' '));
    dire(de(5)[1] === '2', 'une erreur à la première question de la 5 : la deuxième reste à 2', de(5).join(' '));
    dire(!!erreurDite && erreurDite.eteinte, 'la mauvaise proposition s\'éteint',
        erreurDite ? `« ${erreurDite.faux} »` : 'pas d\'erreur jouée');
    dire(!!erreurDite && /❌/.test(erreurDite.note) && erreurDite.note.length > 20,
        'et la phrase dit l\'erreur', erreurDite ? `« ${erreurDite.note.slice(0, 110)} »` : '');

    // LE PAVÉ DE L'ÉGALITÉ : les lettres du triangle, pas de chiffres.
    console.log('   pavé de l\'égalité :', (touchesEgalite || []).join(' '));
    dire(!!touchesEgalite && !touchesEgalite.some(k => /^[0-9]$/.test(k))
        && touchesEgalite.filter(k => /^[A-Z]$/.test(k)).length === 3
        && touchesEgalite.includes('au carré') && touchesEgalite.includes('='),
        'le pavé de l\'égalité porte les trois lettres, « ² » et « = », sans chiffres');
    console.log('\n── 3 · ET LA SÉANCE VA AU BILAN ──');
    const fin = await e.faireLaSeance({ plafondMs: 60000, immobileMs: 8000 });
    dire(fin.fin === 'bilan', 'l\'élève arrive au bilan', `${fin.fin} ${JSON.stringify(fin.derniers || []).slice(0, 160)}`);
    await e.fermer();

    }

    // ── 4 · DEUX FOIS « OK » SUR LA DERNIÈRE LIGNE ────────────────────────
    // Un doigt qui insiste, pendant les félicitations. Mesurable avec le code
    // d'avant le QCM aussi : la marche 4 au pavé y était la seule forme.
    console.log('\n── 4 · DEUX FOIS « OK » SUR LA DERNIÈRE LIGNE ──');
    const rate = await s.ouvrirExercice('geo-pythagore', { marches: ['4'], qcm: 'clavier' }, { questions: 3 });
    if (rate) throw new Error('ouverture : ' + rate);
    await s.page.waitForSelector('[data-consigne]', { timeout: 20000 });
    await dormir(500);
    for (let pas = 0; pas < 8; pas++) {
        const r = await lireLeJeu(s.page);
        if (!r || r.rang !== 1 || !r.attendu) break;
        for (const c of r.attendu.replace(/\s+/g, '')) {
            await s.page.locator(`.pav-tactile button[aria-label="${ARIA[c] || c}"]`).first().click();
        }
        const derniere = await s.page.evaluate(async () => {
            const { state } = await import('./js/core/state.js');
            const j = state.activeSequenceRunner.handle.jeu;
            return j.ligneCourante === j.calc.lignes.length - 1;
        });
        const ok = s.page.locator('.pav-tactile button[aria-label="Valider"]').first();
        await ok.click();
        if (derniere) { await ok.click().catch(() => {}); break; }
        await dormir(200);
    }
    await dormir(400);
    const compte = await s.page.evaluate(async () => {
        const { state } = await import('./js/core/state.js');
        const j = state.activeSequenceRunner.handle.jeu;
        return { reussis: j.reussis, rang: j.rang, note: (document.querySelector('.py-note') || {}).textContent || '' };
    });
    console.log(`   réussites comptées : ${compte.reussis} · « ${compte.note.slice(0, 70)} »`);
    dire(compte.reussis === 1 && /✅/.test(compte.note), 'un second « OK » ne compte rien de plus',
        `${compte.reussis} réussite(s)`);

    console.log(`\nerreurs de page : ${s.erreurs.length} · fenêtres natives : ${s.fenetresNatives.length}`);
    rouges += s.erreurs.length + s.fenetresNatives.length;
    for (const er of s.erreurs.slice(0, 3)) console.log('  !', er);
} finally {
    await s.fermer();
}
console.log(rouges === 0 ? '\nPYTHAGORE : 2, PUIS 4, PUIS LE PAVÉ, À CHAQUE MARCHE.' : `\n${rouges} POINT(S) ROUGE(S).`);
process.exit(rouges === 0 ? 0 : 1);

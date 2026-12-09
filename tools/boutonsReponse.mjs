// LE DESSIN DES BOUTONS DE RÉPONSE, MESURÉ PAR LE CHEMIN DES DEUX (remarque 139).
//
// Rémy : « par défaut je suis ton conseil mais on pourrait mettre le réglage
// dans le mode prof au final ».
//
// Ce que la sonde vérifie, dans l'ordre où cela arrive en classe :
//   1 · sur un site neuf, l'élève voit le dessin CONSEILLÉ sans que personne
//       ait rien réglé ;
//   2 · une bulle FAUSSE, cliquée pour de vrai, se voit fausse sur la bulle
//       elle-même (pointillés rouges) — c'était le défaut : elle restait bleue ;
//   3 · le professeur choisit « classique » DANS SA ZONE, au menu, et l'aperçu
//       change sous ses yeux ;
//   4 · l'élève, à sa prochaine ouverture, voit les bulles pleines — et la
//       faute, enfin, en rouge sur la bulle ;
//   5 · on remet le conseil.
//
//   node tools/boutonsReponse.mjs
//
// AVANT / APRÈS sur la seule feuille de style :
//   node tools/avantApres.mjs "node tools/boutonsReponse.mjs" -- css/games.css

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

let rouges = 0;
const dire = (ok, quoi) => { console.log(`  ${ok ? '✓' : '✗'} ${quoi}`); if (!ok) rouges++; };

// LES QUESTIONS SE TIRENT AU HASARD : on fige le hasard, pour que la fausse
// bulle cliquée soit la même d'une mesure à l'autre.
const graine = () => { let g = 20261209; Math.random = () => ((g = (g * 16807) % 2147483647) - 1) / 2147483646; };

/** Ce que peint une bulle, lu sur le style CALCULÉ (pas sur la classe). */
async function habitDe(sonde, selecteur) {
    await sonde.doitExister(selecteur);
    return sonde.page.$eval(selecteur, (el) => {
        const cs = getComputedStyle(el);
        const b = el.getBoundingClientRect();
        return {
            classe: el.className,
            degrade: cs.backgroundImage.includes('gradient'),
            image: cs.backgroundImage.slice(0, 90),
            fond: cs.backgroundColor,
            texte: cs.color,
            bord: `${cs.borderTopWidth} ${cs.borderTopStyle} ${cs.borderTopColor}`,
            coins: cs.borderTopLeftRadius,
            rapport: +(b.height / b.width).toFixed(2)
        };
    });
}

/** Ouvre un exercice à bulles et clique une FAUSSE bulle, d'un vrai clic. */
async function seTromper(sonde, nom) {
    await sonde.page.addInitScript(graine);
    await sonde.ouvrirExercice('frac-graduation', { aide: 'propositions' }, { questions: 3 });
    await dormir(800);
    const repos = await habitDe(sonde, '#game-layer .bubble');
    const fausse = await sonde.page.evaluate(() => {
        const bulles = [...document.querySelectorAll('#game-layer .bubble')];
        const it = window.__sondeRunner && window.__sondeRunner.session && window.__sondeRunner.session.item;
        const bonne = it && (it.choices || []).find(c => c.correct);
        const i = bulles.findIndex(b => !bonne || b.dataset.val !== String(bonne.value));
        return i;
    });
    if (fausse < 0) throw new Error('aucune bulle fausse à cliquer');
    await sonde.page.locator('#game-layer .bubble').nth(fausse).click();
    await dormir(150);
    const faute = await habitDe(sonde, '#game-layer .bubble.choice--ko');
    // LA CORRECTION SE FERME, ET LA BULLE ESSAYÉE RESTE : c'est elle qu'on
    // photographie, comme l'élève la voit en cherchant la suivante.
    const fermer = sonde.page.locator('.fb-card .fb-close').first();
    if (await fermer.count()) await fermer.click().catch(() => {});
    await dormir(500);
    await sonde.photo('#game-layer .bubble-container', `tools/tmp/boutons-${nom}.png`, 12).catch(() => {});
    await sonde.fermerExercice().catch(() => {});
    return { repos, faute };
}

const s = await ouvrirSonde({ largeur: 1280, hauteur: 900 });
try {
    await s.identifier();

    // ── 1 · SUR UN SITE NEUF ───────────────────────────────────────────────
    console.log('\n── 1 · UN SITE NEUF, RIEN DE RÉGLÉ ──');
    const e = await s.entrerCommeEleve();
    const attr0 = await e.page.evaluate(() => document.documentElement.dataset.boutons || '(aucun)');
    console.log('   data-boutons chez l\'élève :', attr0);
    dire(attr0 === 'conseil', 'l\'élève reçoit le dessin conseillé sans que personne ait rien réglé');
    const conseil = await seTromper(e, 'conseil');
    console.log('   au repos :', JSON.stringify(conseil.repos));
    console.log('   la faute :', JSON.stringify(conseil.faute));
    dire(!conseil.repos.degrade && conseil.repos.coins === '12px' && conseil.repos.rapport < 0.9,
        'au repos : une case à coins légers, sans dégradé, moins haute que large');

    // ── 2 · LA FAUTE SE VOIT SUR LA BULLE ──────────────────────────────────
    console.log('\n── 2 · UNE BULLE FAUSSE, CLIQUÉE POUR DE VRAI ──');
    dire(/dashed/.test(conseil.faute.bord), 'la bulle fausse passe en POINTILLÉS (la forme, pas seulement la couleur)');
    dire(conseil.faute.texte !== conseil.repos.texte, 'et son texte change de couleur');
    await e.fermer();

    // ── 3 · LE PROFESSEUR CHOISIT, DANS SES RÉGLAGES ───────────────────────
    //
    // PAR LE CHEMIN QUE RÉMY A NOMMÉ (remarque 140) : « J'aurais mis aussi les
    // réglages par défaut dans réglage sur la fenetre professeur ». Préparer →
    // le bouton « Réglages » → la ligne « Réglages par défaut », au vrai clic.
    console.log('\n── 3 · LE PROFESSEUR CHOISIT « classique », DANS PRÉPARER → RÉGLAGES ──');
    await s.poserParcours(['calc-add']);
    await dormir(500);
    await s.cliquer('#btn-outils-prof', 'le bouton Réglages de Préparer');
    await s.page.locator('#outils-menu .outils-item', { hasText: 'Réglages par défaut' }).click();
    await s.page.waitForSelector('.rpd [data-boutons-reponse]:not([disabled])', { timeout: 15000 });
    await s.doitEtreUnique('[data-boutons-reponse]', 'le menu du dessin des boutons');
    const apercuAvant = await habitDe(s, '.ec-boutons-apercu .bubble');
    await s.page.selectOption('[data-boutons-reponse]', 'classique');
    await s.page.waitForFunction(() => document.documentElement.dataset.boutons === 'classique', null, { timeout: 8000 })
        .catch(() => {});
    await dormir(400);
    const apercuApres = await habitDe(s, '.ec-boutons-apercu .bubble');
    const chezLeProf = await s.page.evaluate(() => ({
        attribut: document.documentElement.dataset.boutons,
        dit: (document.querySelector('[data-boutons-dit]') || {}).textContent || '',
        toast: ((document.getElementById('toast-container') || {}).textContent || '').trim()
    }));
    console.log('   chez le professeur :', JSON.stringify(chezLeProf));
    console.log('   aperçu avant / après :', apercuAvant.degrade, '→', apercuApres.degrade);
    dire(chezLeProf.attribut === 'classique', 'sa propre page prend le dessin aussitôt');
    dire(!apercuAvant.degrade && apercuApres.degrade, 'et l\'aperçu change sous ses yeux');
    dire(/Boutons de réponse/.test(chezLeProf.toast), 'un mot lui dit que c\'est pris');
    await s.photo('.rpd', 'tools/tmp/boutons-zone-prof.png', 8).catch(() => {});
    // ON REFERME LA FENÊTRE, puis on vérifie que « Mes classes » mène à la
    // MÊME : qui les cherchait là doit les y trouver encore.
    await s.page.locator('.modal-overlay:has(.rpd) .modal-close-btn').click();
    await dormir(400);
    await s.page.evaluate(async () => {
        const { ouvrirEspaceClasses } = await import('./js/ui/espaceClasses.js');
        await ouvrirEspaceClasses();
    });
    await s.cliquer('[data-reglages-defaut]', 'le renvoi de « Mes classes »');
    await s.page.waitForSelector('.rpd [data-boutons-reponse]:not([disabled])', { timeout: 15000 });
    const relu = await s.page.$eval('.rpd [data-boutons-reponse]', el => el.value);
    dire(relu === 'classique', '« Mes classes » ouvre la même fenêtre, et elle relit le choix au serveur');

    // ── 4 · L'ÉLÈVE, À SA PROCHAINE OUVERTURE ──────────────────────────────
    console.log('\n── 4 · L\'ÉLÈVE, À SA PROCHAINE OUVERTURE ──');
    const e2 = await s.entrerCommeEleve();
    await e2.page.waitForFunction(() => document.documentElement.dataset.boutons === 'classique', null, { timeout: 8000 })
        .catch(() => {});
    const classique = await seTromper(e2, 'classique');
    console.log('   au repos :', JSON.stringify(classique.repos));
    console.log('   la faute :', JSON.stringify(classique.faute));
    dire(classique.repos.degrade && classique.repos.coins === '50%', 'il voit les bulles pleines d\'avant');
    // LE DÉFAUT D'AVANT, DANS L'ANCIEN DESSIN : la faute restait sur le même
    // dégradé bleu que les autres. On lit les COULEURS du dégradé.
    dire(classique.faute.image !== classique.repos.image
        && /248, 113, 113|220, 38, 38/.test(classique.faute.image),
        'et la bulle fausse devient ROUGE — elle restait bleue, comme les autres');
    await e2.fermer();

    // ── 5 · ON REMET LE CONSEIL ────────────────────────────────────────────
    await s.page.selectOption('[data-boutons-reponse]', '');
    await s.page.waitForFunction(() => document.documentElement.dataset.boutons === 'conseil', null, { timeout: 8000 })
        .catch(() => {});
    dire(await s.page.evaluate(() => document.documentElement.dataset.boutons === 'conseil'),
        'et le conseil revient aussi bien qu\'il est parti');

    console.log(`\nerreurs de page : ${s.erreurs.length} · fenêtres natives : ${s.fenetresNatives.length}`);
    rouges += s.erreurs.length + s.fenetresNatives.length;
    for (const x of s.erreurs.slice(0, 4)) console.log('  !', x);
} finally {
    await s.fermer();
}
console.log(rouges === 0 ? '\nLES BOUTONS SUIVENT LE RÉGLAGE, ET LA FAUTE SE VOIT.' : `\n${rouges} POINT(S) ROUGE(S).`);
process.exit(rouges === 0 ? 0 : 1);

// « OUVRIR TOUTES LES ÉTAPES » DEPUIS LE DIRECT — le professeur appuie, l'élève voit.
//
//   node tools/toutOuvrir.mjs
//
// Rémy, 27 novembre : « quand on est en direct, les élèves font leur exercice
// et j'aimerais par exemple 10 minutes avant la fin ouvrir tous les
// exercices ». Je l'avais compris « tout le catalogue », et cette sonde le
// vérifiait. Rémy, 1er décembre, après l'avoir essayé en classe : « ca ne
// fonctionne pas chez les élèves », puis « en fait le tout ouvrir ca voulait
// dire autoriser tous les exercices du parcours pas rouvrir leur session (qui
// peut être à part du coup) ».
//
// Deux navigateurs, le chemin de chacun :
//   · le PROFESSEUR impose à la 6e B une séance de TROIS étapes, ouvre « Le
//     direct » et appuie sur « Ouvrir toutes les étapes » ;
//   · l'ÉLÈVE (tom.b) s'est connecté par la porte. Avant : deux étapes sur
//     trois portent un cadenas. Après le battement : plus aucune, un mot le
//     lui dit, et il peut lancer la troisième. Puis le professeur referme, et
//     les cadenas reviennent.
// La sonde exige aussi ce qui ne doit PLUS bouger : le catalogue reste caché,
// et la séance imposée retient toujours l'élève (plein écran, profil fermé).

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};

const s = await ouvrirSonde({ largeur: 1400, hauteur: 950 });
let ctx = null;
try {
    await s.identifier();
    await dormir(1200);

    // UNE VRAIE SÉANCE IMPOSÉE, AVEC L'ÉCRAN DE SÉANCE : c'est elle qui retient
    // l'élève, et c'est elle que « Tout ouvrir » doit relâcher. Sans elle, la
    // vérification plus bas comparerait des vides — vu au premier essai.
    const impose = await s.page.evaluate(async () => {
        const { mesClasses, auServeur, imposerLaSeance } = await import('./js/core/espaceProf.js');
        const { identiteDeParcours } = await import('./js/core/shortcodes.js');
        const { makePath, makeStep } = await import('./js/core/path.js');
        const { defaultPolicy } = await import('./js/core/policy.js');
        const r = await mesClasses();
        const c = ((r && r.classes) || r || []).find((x) => /6e B/.test(x.name || ''));
        // TROIS ÉTAPES, EN ORDRE IMPOSÉ : c'est la chronologie que le bouton lève.
        const p = makePath('Séance de l\'heure', [
            // LA TROISIÈME EST CELLE QUE LA SONDE JOUE JUSQU'AU BOUT : des
            // additions, dont la question se lit et la bulle juste se clique.
            makeStep('num-zeros', {}, { stepId: 'a', nbItems: 3, threshold: 1 }),
            makeStep('calc-sub', {}, { stepId: 'b', nbItems: 3, threshold: 1 }),
            makeStep('calc-add', {}, { stepId: 'c', nbItems: 3, threshold: 1 })
        ], defaultPolicy());
        const enr = await auServeur('/teacher/paths', { action: 'save', path: { ...p, id: identiteDeParcours(p) } });
        await auServeur('/teacher/assign', { pathId: enr.pathId, classId: c.id });
        const imp = await imposerLaSeance(c.id, enr.pathId, true);
        return { ok: !!(imp && !imp.erreur), erreur: (imp && imp.erreur) || '' };
    });
    exiger(impose.ok, 'une séance est imposée à la 6e B, avec l\'écran de séance', impose.erreur);

    // ── L'ÉLÈVE ARRIVE PAR LA PORTE ─────────────────────────────────────────
    ctx = await s.nav.newContext({ viewport: { width: 1100, height: 800 } });
    const eleve = await ctx.newPage();
    const erreursEleve = [];
    eleve.on('pageerror', (e) => erreursEleve.push(String(e).slice(0, 140)));
    eleve.on('dialog', async (d) => { erreursEleve.push('FENÊTRE NATIVE'); await d.dismiss(); });
    await eleve.goto(`http://127.0.0.1:${s.port}/index.html`);
    await eleve.waitForFunction(() => window.__atoutmathPret === true, { timeout: 20000 });
    await eleve.fill('#portail-login', 'tom.b');
    await eleve.fill('#portail-code-eleve', '7777');
    await eleve.click('#portail-connecter');
    await dormir(4000);
    // LA FENÊTRE DE DÉBUT DE SÉANCE, QU'UN ÉLÈVE FERME D'UN CLIC — et que la
    // première version de cette sonde enjambait en cliquant par le script.
    // Elle recouvre tout l'écran : sans ce clic-là, aucun vrai clic n'atteint
    // plus rien, et l'on mesure un élève qui n'existe pas.
    exiger(await eleve.evaluate(() => !!document.querySelector('#es-go')), 'la fenêtre de début de séance l\'attend');
    await eleve.click('#es-go');
    await dormir(600);
    const catalogueCache = () => eleve.evaluate(() => document.body.classList.contains('sans-mode-libre'));
    /** Les étapes de la carte de l'élève, par statut — là où il les voit. */
    const etapes = () => eleve.evaluate(() => {
        const vus = [...document.querySelectorAll('.world-node')].filter(n => n.getBoundingClientRect().height > 0);
        const compte = {};
        vus.forEach(n => { const m = /world-node--([a-z-]+)/.exec(n.className); const k = m ? m[1] : '?'; compte[k] = (compte[k] || 0) + 1; });
        return { total: vus.length, fermees: compte.locked || 0, compte };
    });
    const retenu = () => eleve.evaluate(async () => {
        const m = await import('./js/core/seanceDistante.js');
        const imp = m.seanceImposee();
        return imp ? { pleinEcran: imp.pleinEcran, profilFerme: imp.profilFerme } : null;
    });
    await eleve.waitForSelector('.world-node', { timeout: 15000 }).catch(() => {});
    let e = await etapes();
    exiger(e.total === 3 && e.fermees === 2, 'avant, deux étapes sur trois portent un cadenas', JSON.stringify(e.compte));
    let r0 = await retenu();
    exiger(!!r0 && r0.pleinEcran && r0.profilFerme, 'la séance imposée retient l\'élève (plein écran, profil fermé)', JSON.stringify(r0));
    exiger(await catalogueCache(), 'et le catalogue lui est caché');

    // ── LE PROFESSEUR, SUR SON DIRECT ───────────────────────────────────────
    await s.doitExister('#top-btn-classe', 'la porte « Mes classes »');
    await s.page.click('#top-btn-classe');
    await dormir(2500);
    await s.page.evaluate(() => {
        const nom = [...document.querySelectorAll('#ec-racine [data-ouvrir] .ec-carte-nom')]
            .find((x) => /6e B/.test(x.textContent || ''));
        if (nom) nom.click();
    });
    await dormir(1800);
    await s.doitExister('#ec-racine [data-onglet="direct"]', 'l\'onglet « Le direct »');
    await s.page.click('#ec-racine [data-onglet="direct"]');
    await dormir(1800);
    await s.doitExister('[data-tout-ouvrir="1"]', 'le bouton « Ouvrir toutes les étapes »');
    await s.doitExister('#ec-tout-minutes', 'la durée à côté du bouton');
    const nom = await s.page.evaluate(() => document.querySelector('[data-tout-ouvrir="1"]').textContent.replace(/\s+/g, ' ').trim());
    exiger(/étapes/i.test(nom) && !/tout ouvrir/i.test(nom), 'le bouton dit ce qu\'il ouvre : les étapes', nom);
    await s.page.selectOption('#ec-tout-minutes', '10');
    await s.page.click('[data-tout-ouvrir="1"]');
    await dormir(1500);
    const libelle = await s.page.evaluate(() =>
        (document.querySelector('[data-tout-ouvrir]') || {}).textContent || '');
    exiger(/Refermer/.test(libelle) && /jusqu'à \d+ h \d\d/.test(libelle),
        'allumé, il dit jusqu\'à quelle heure, et qu\'on peut refermer', libelle.replace(/\s+/g, ' ').trim());
    await s.photo('.ec-pilote-rangee', 'tools/tmp/tout-ouvrir-prof.png');

    // ── CHEZ L'ÉLÈVE, AU BATTEMENT SUIVANT (dix secondes au plus) ──────────
    let ouvert = false;
    for (let i = 0; i < 20 && !ouvert; i++) { await dormir(1000); e = await etapes(); ouvert = e.total === 3 && e.fermees === 0; }
    exiger(ouvert, 'chez l\'élève, plus aucune étape n\'a de cadenas', JSON.stringify(e.compte));
    const mot = await eleve.evaluate(() =>
        [...document.querySelectorAll('#toast-container *')].map(x => x.textContent).join(' '));
    exiger(/Toutes les étapes de ton parcours sont ouvertes pendant 10 minutes/.test(mot), 'un mot le dit à l\'élève', mot.slice(0, 110));
    exiger(await catalogueCache(), 'le catalogue, lui, reste caché');
    r0 = await retenu();
    exiger(!!r0 && r0.pleinEcran && r0.profilFerme, 'et la séance imposée le retient toujours', JSON.stringify(r0));
    await eleve.screenshot({ path: 'tools/tmp/tout-ouvrir-eleve.png' });

    // ── LE PROFESSEUR REFERME ─────────────────────────────────────────────
    await s.page.click('[data-tout-ouvrir="0"]');
    await dormir(1200);
    exiger(await s.page.evaluate(() => !!document.querySelector('[data-tout-ouvrir="1"]')),
        'le bouton redevient « Ouvrir toutes les étapes »');
    let referme = false;
    for (let i = 0; i < 20 && !referme; i++) { await dormir(1000); e = await etapes(); referme = e.fermees === 2; }
    exiger(referme, 'chez l\'élève, les deux cadenas reviennent', JSON.stringify(e.compte));

    // ── ET ROUVERT, IL LANCE LA TROISIÈME ÉTAPE SANS AVOIR FAIT LES DEUX AUTRES ──
    await s.page.click('[data-tout-ouvrir="1"]');
    ouvert = false;
    for (let i = 0; i < 20 && !ouvert; i++) { await dormir(1000); e = await etapes(); ouvert = e.fermees === 0; }
    await eleve.evaluate(() => {
        const n = [...document.querySelectorAll('.world-node')].filter(x => x.getBoundingClientRect().height > 0)[2];
        const b = n && (n.querySelector('.world-node-btn') || n);
        if (b) b.click();
    });
    let lancee = '';
    for (let i = 0; i < 12 && !/Additions/.test(lancee); i++) {
        await dormir(700);
        lancee = await eleve.evaluate(() => ((document.querySelector('#game-title') || {}).textContent || '') + ' | '
            + ((document.querySelector('#game-layer .game-question') || {}).textContent || '').replace(/\s+/g, ' ').slice(0, 50));
    }
    exiger(/Additions/.test(lancee), 'il lance la troisième étape sans avoir fait les deux premières', lancee);

    // ── IL LA FINIT : LA DERNIÈRE DE LA LISTE N'EST PAS LA DERNIÈRE À FAIRE ──
    //
    // Le meneur avançait d'un cran après chaque étape validée : parti de la
    // troisième, il tombait hors de la liste, lisait « c'était la dernière »
    // et proposait « Voir mon bilan » à un élève à qui il reste deux étapes.
    // Mesuré avant la correction : « Voir mon bilan ».
    let bouton = '';
    for (let i = 0; i < 40 && !bouton; i++) {
        await dormir(500);
        bouton = await eleve.evaluate(() => {
            const fin = document.querySelector('#btn-run-next');
            if (fin) return fin.textContent.trim();
            const voile = document.querySelector('.fb-veil');
            if (voile && voile.getBoundingClientRect().height > 0) return '';
            const q = ((document.querySelector('#game-layer .game-question') || {}).textContent || '');
            const m = q.match(/(\d+)\s*\+\s*(\d+)/);
            if (!m) return '';
            const somme = String(Number(m[1]) + Number(m[2]));
            const bulle = [...document.querySelectorAll('#game-layer .bubble-container *')]
                .find((x) => !x.children.length && x.textContent.trim() === somme);
            if (bulle) bulle.click();
            return '';
        });
    }
    exiger(/carte/i.test(bouton) && !/bilan/i.test(bouton),
        'la troisième finie d\'abord, on lui propose sa carte, pas son bilan', bouton || '(pas de bouton de fin)');
    exiger(await eleve.evaluate(() => !document.querySelector('#ecran-seance')),
        'la fenêtre de début de séance n\'est pas revenue pendant l\'ouverture');
    await eleve.click('#btn-run-next', { timeout: 5000 });
    await dormir(2500);
    const apres = await eleve.evaluate(() => ({
        carte: !!document.querySelector('#game-layer .run-carte'),
        legende: ((document.querySelector('#game-layer .run-carte-legende, #game-layer .run-carte p') || {}).textContent || '').replace(/\s+/g, ' ').trim().slice(0, 90),
        depart: ((document.querySelector('#btn-run-carte') || {}).textContent || '').trim()
    }));
    exiger(apres.carte && !/bilan/i.test(apres.depart),
        'et la carte lui montre ce qu\'il reste, sans annoncer la fin', JSON.stringify(apres));
    await s.page.click('[data-tout-ouvrir="0"]');
    await dormir(800);

    exiger(!s.erreurs.length && !erreursEleve.length, 'erreurs de page : 0',
        [...s.erreurs, ...erreursEleve].join(' | '));
    exiger(!s.fenetresNatives.length, 'aucune fenêtre native');
} finally {
    if (ctx) await ctx.close();
    await s.fermer();
}
if (echecs.length) { console.log(`\nÉCHEC : ${echecs.length}`); process.exit(1); }
console.log('\nLES ÉTAPES S\'OUVRENT ET SE REFERMENT DEPUIS LE DIRECT.');

// « LES NOTIONS EN IMAGES » — la planche, et la suite en plein écran.
//
//   node tools/sondeGalerieDiaporamas.mjs [largeur]      (390 : au doigt)
//
// Rémy : « il faudrait que tu me fasse un parcours diaporama pour que je puiss
// vérifier tout ce que tu as fait ». Son chemin : le menu « ⋯ », « Les notions
// en images », puis « ▶ Tout regarder à la suite ».
//
// Ce que la sonde exige :
//   · le menu du professeur offre la planche ; elle montre TOUTES les notions,
//     chacune avec une image FINIE (pas un cadre vide) et ses exercices ;
//   · la suite s'ouvre en plein écran sur « Notion 1 / n » ; à la dernière vue
//     le bouton dit « Notion suivante → » et mène à la première vue de la
//     suivante ; la flèche du clavier enchaîne, et revient en arrière sur la
//     DERNIÈRE vue de la précédente ;
//   · refermée, la planche marque ce qui a été regardé jusqu'au bout, et
//     propose de reprendre à la suivante ;
//   · toucher une notion ouvre la suite À PARTIR D'ELLE ;
//   · zéro erreur de page, zéro fenêtre native.

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const largeur = Number(process.argv[2]) || 1280;
const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};

const s = await ouvrirSonde({ largeur, hauteur: largeur < 768 ? 844 : 800 });
try {
    await s.identifier();
    await dormir(1000);
    await s.doitExister('#btn-nav-plus', 'le menu « ⋯ »');
    await s.page.click('#btn-nav-plus');
    await s.doitExister('#btn-notions-images', '« Les notions en images »');
    const visible = await s.page.evaluate(() => {
        const b = document.getElementById('btn-notions-images'), r = b.getBoundingClientRect();
        return r.width > 0 && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === b;
    });
    exiger(visible, 'le menu du professeur offre « Les notions en images »');
    await s.page.click('#btn-notions-images');
    // LA PLANCHE SE CHARGE AU PREMIER CLIC (un import à la demande) : on
    // l'attend, puis on exige — un crochet inventé resterait un échec net.
    await s.page.waitForSelector('[data-gd-planche]', { timeout: 8000 }).catch(() => {});
    await s.doitExister('[data-gd-planche] .gd-carte', 'la planche');
    await dormir(400);
    const total = await s.page.evaluate(async () => (await import('./js/core/diaporama.js')).DIAPORAMAS.length);
    const planche = await s.page.evaluate(() => {
        const cartes = [...document.querySelectorAll('[data-gd-planche] .gd-carte')];
        return {
            n: cartes.length,
            // UNE IMAGE FINIE : aucun morceau resté invisible faute d'animation.
            vides: cartes.filter(c => {
                const svg = c.querySelector('.gd-vignette svg');
                if (!svg || svg.getBoundingClientRect().height < 60) return true;
                return [...svg.querySelectorAll('.dp-app')].some(g => Number(getComputedStyle(g).opacity) < 0.99);
            }).length,
            sansExercice: cartes.filter(c => /Aucun exercice/.test(c.querySelector('.gd-sert').textContent)).length,
            bouton: document.querySelector('[data-gd-suite]').textContent.trim(),
            resume: document.querySelector('.gd-resume').textContent.replace(/\s+/g, ' ').trim(),
            petits: cartes.filter(c => c.querySelector('.gd-ouvrir').getBoundingClientRect().height < 44).length
        };
    });
    exiger(planche.n === total && total >= 23, 'la planche montre toutes les notions', `${planche.n} / ${total} — ${planche.resume}`);
    exiger(planche.vides === 0, 'chaque vignette est une image FINIE', `${planche.vides} vide(s)`);
    exiger(planche.sansExercice === 0, 'chaque notion dit les exercices qu\'elle sert');
    exiger(/Tout regarder à la suite/.test(planche.bouton), 'rien n\'est encore regardé : « Tout regarder à la suite »', planche.bouton);
    await s.page.screenshot({ path: `tools/tmp/galerie-${largeur}.png` });

    // ── LA SUITE ───────────────────────────────────────────────────────────
    await s.page.click('[data-gd-suite]');
    await s.doitExister('.dp-voile [data-diaporama]', 'le plein écran');
    const lire = () => s.page.evaluate(() => ({
        rang: (document.querySelector('.dp-voile [data-dp-rang]') || {}).textContent || '',
        compte: document.querySelector('.dp-voile [data-dp-compte]').textContent.trim(),
        suiv: document.querySelector('.dp-voile [data-dp-suiv]').textContent.trim(),
        id: document.querySelector('.dp-voile [data-diaporama]').dataset.diaporama
    }));
    let e = await lire();
    exiger(e.rang === `Notion 1 / ${total}` && /^1 \//.test(e.compte), 'la suite commence à la première notion', `${e.rang} · ${e.compte}`);
    const premiere = e.id;
    const vues = Number(e.compte.split('/')[1]);
    for (let k = 1; k < vues; k++) { await s.page.click('.dp-voile [data-dp-suiv]'); await dormir(120); }
    e = await lire();
    exiger(e.suiv === 'Notion suivante →', 'à la dernière vue, le bouton mène à la notion suivante', `${e.compte} — « ${e.suiv} »`);
    await s.page.click('.dp-voile [data-dp-suiv]');
    await dormir(200);
    e = await lire();
    exiger(e.rang === `Notion 2 / ${total}` && /^1 \//.test(e.compte) && e.id !== premiere, '« Notion suivante » ouvre la première vue de la suivante', `${e.rang} · ${e.compte}`);
    const dansLEcran = await s.page.evaluate(() => !document.fullscreenElement || document.fullscreenElement.classList.contains('dp-voile'));
    exiger(dansLEcran, 'on n\'est pas sorti du plein écran en changeant de notion');
    // LA FLÈCHE GAUCHE REVIENT À LA FIN DE LA PRÉCÉDENTE ; la droite enchaîne.
    await s.page.keyboard.press('ArrowLeft');
    await dormir(200);
    e = await lire();
    exiger(e.rang === `Notion 1 / ${total}` && e.compte === `${vues} / ${vues}`, 'la flèche gauche revient à la dernière vue de la notion d\'avant', `${e.rang} · ${e.compte}`);
    await s.page.keyboard.press('ArrowRight');
    await dormir(200);
    e = await lire();
    exiger(e.rang === `Notion 2 / ${total}` && /^1 \//.test(e.compte), 'la flèche droite enchaîne sur la notion suivante', `${e.rang} · ${e.compte}`);
    await s.page.screenshot({ path: `tools/tmp/galerie-suite-${largeur}.png` });
    await s.page.keyboard.press('Escape');
    await dormir(400);

    // ── CE QUI A ÉTÉ REGARDÉ ───────────────────────────────────────────────
    const apres = await s.page.evaluate(() => ({
        voile: !!document.querySelector('.dp-voile'),
        vues: [...document.querySelectorAll('[data-gd-planche] .gd-carte--vue')].length,
        premiere: !!document.querySelector('[data-gd-planche] .gd-carte:first-child.gd-carte--vue'),
        bouton: document.querySelector('[data-gd-suite]').textContent.trim()
    }));
    exiger(!apres.voile && apres.vues === 1 && apres.premiere, 'la notion regardée jusqu\'au bout est marquée, et elle seule', JSON.stringify(apres));
    exiger(/Reprendre à la notion 2/.test(apres.bouton), 'la planche propose de reprendre à la suivante', apres.bouton);

    // TOUCHER UNE NOTION OUVRE LA SUITE À PARTIR D'ELLE.
    await s.page.click('[data-gd-ouvrir="6"]');
    await s.doitExister('.dp-voile [data-diaporama]', 'le plein écran, depuis une notion');
    e = await lire();
    exiger(e.rang === `Notion 7 / ${total}`, 'toucher la septième notion ouvre la suite à partir d\'elle', e.rang);
    // LA DERNIÈRE NOTION SE TERMINE : pas de « suivante » après elle.
    await s.page.keyboard.press('Escape');
    await dormir(300);
    await s.page.click(`[data-gd-ouvrir="${total - 1}"]`);
    await dormir(300);
    e = await lire();
    const n = Number(e.compte.split('/')[1]);
    for (let k = 1; k < n; k++) { await s.page.click('.dp-voile [data-dp-suiv]'); await dormir(120); }
    e = await lire();
    exiger(e.suiv === 'Terminé', 'la dernière notion se termine', e.suiv);
    await s.page.click('.dp-voile [data-dp-suiv]');
    await dormir(400);
    exiger(await s.page.evaluate(() => !document.querySelector('.dp-voile') && !document.fullscreenElement), '« Terminé » referme et rend l\'écran');

    // ── LA PARTIE COURS, SUR PAPIER ───────────────────────────────────────
    //
    // Rémy : « je veux juste des parties cours bien illustrés ». Depuis la
    // planche : le cours d'UNE notion, puis de toutes ; depuis la fenêtre
    // d'une fiche : le cours de la notion de l'exercice, s'il en a une.
    const lireCours = async (clic) => {
        const [f] = await Promise.all([s.page.waitForEvent('popup'), clic()]);
        await f.waitForLoadState('load');
        await dormir(500);
        const vu = await f.evaluate(() => ({
            pages: document.querySelectorAll('.cdn-page').length,
            regles: [...document.querySelectorAll('.cdn-retenir p')].filter(p => p.textContent.trim().length > 40).length,
            etapes: document.querySelectorAll('.cdn-etape').length,
            // UNE IMAGE FINIE : rien n'est resté invisible faute d'animation.
            caches: [...document.querySelectorAll('.cdn-dessin .dp-app')].filter(g => Number(getComputedStyle(g).opacity) < 0.99).length,
            coule: getComputedStyle(document.body).display === 'block' && getComputedStyle(document.body).overflowY !== 'hidden',
            titre: (document.querySelector('.cdn-titre') || {}).textContent || '',
            // Chaque page tient-elle sur UNE feuille ? (277 mm utiles, à 96 px par pouce)
            hautes: [...document.querySelectorAll('.cdn-page')].filter(p => p.getBoundingClientRect().height > 275 / 25.4 * 96).length
        }));
        return { f, vu };
    };
    let c = await lireCours(() => s.page.click('[data-gd-poly="somme-fractions"]'));
    exiger(c.vu.pages === 1 && c.vu.regles === 1 && c.vu.etapes === 4 && /fractions/.test(c.vu.titre), 'la planche imprime le cours d\'une notion : sa règle et ses étapes', JSON.stringify(c.vu));
    exiger(c.vu.caches === 0 && c.vu.coule, 'les dessins sont finis, et la page coule');
    await c.f.pdf({ path: 'tools/tmp/cours-une-notion.pdf', format: 'A4', printBackground: true });
    await c.f.close();
    c = await lireCours(() => s.page.click('[data-gd-polys]'));
    exiger(c.vu.pages === total && c.vu.regles === total, '« Tous les cours » : une page par notion, chacune avec sa règle', `${c.vu.pages} pages, ${c.vu.regles} règles, ${c.vu.etapes} étapes`);
    exiger(c.vu.hautes === 0, 'chaque cours tient sur une feuille', `${c.vu.hautes} trop haute(s)`);
    await c.f.pdf({ path: 'tools/tmp/cours-toutes.pdf', format: 'A4', printBackground: true });
    await c.f.close();
    // LA FENÊTRE D'UNE FICHE : le bouton n'existe que si l'exercice a sa notion.
    await s.page.evaluate(() => { const x = document.querySelector('.modal-close-btn'); if (x) x.click(); });
    await dormir(400);
    const fiche = async (id) => {
        await s.page.evaluate(async (id) => {
            const { getExerciseById } = await import('./js/data/catalog.js');
            const { ouvrirFicheModal } = await import('./js/ui/printSheet.js');
            ouvrirFicheModal(getExerciseById(id), {});
        }, id);
        await s.page.waitForSelector('#fq-notion', { state: 'attached', timeout: 8000 }).catch(() => {});
        await dormir(700);
        return s.page.evaluate(() => { const b = document.getElementById('fq-notion'); return !!b && !b.hidden && b.getBoundingClientRect().width > 0; });
    };
    exiger(await fiche('frac-add'), 'la fiche d\'un exercice qui a sa notion offre « Le cours de la notion »');
    c = await lireCours(() => s.page.click('#fq-notion'));
    exiger(c.vu.pages === 1 && /Additionner deux fractions/.test(c.vu.titre), 'et c\'est le cours de SA notion', c.vu.titre);
    await c.f.close();
    // LE TÉMOIN ÉTAIT « calc-add », jusqu'à ce que le calcul de tête reçoive sa
    // notion (v1278) : la sonde est alors tombée ICI, sur un logiciel sain. Les
    // nombres des pharaons, eux, n'en ont pas.
    exiger(!(await fiche('num-egypte')), 'un exercice sans notion n\'a pas ce bouton');

    exiger(!s.erreurs.length, 'erreurs de page : 0', s.erreurs.join(' | '));
    exiger(!s.fenetresNatives.length, 'aucune fenêtre native');
} finally {
    await s.fermer();
}
if (echecs.length) { console.log(`\nÉCHEC : ${echecs.length}`); process.exit(1); }
console.log('\nLES NOTIONS SE RELISENT TOUTES, À LA SUITE.');

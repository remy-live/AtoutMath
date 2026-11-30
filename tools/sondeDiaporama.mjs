// LE DIAPORAMA DE NOTION, sur le chemin de l'élève puis en plein écran.
//
//   node tools/sondeDiaporama.mjs [largeur]      (390 : au doigt)
//
// Rémy : « une sorte de diaporama animé qui présente la notion. Il faut éviter
// trop de textes mais faire quelque chose de joli, sobre et qui explique. »
//
// Ce que la sonde exige :
//   · le « ? » d'un exercice qui a sa notion offre l'onglet « ▶ En images » ;
//     un exercice sans notion ne l'offre pas ;
//   · « Suivant » avance, le compteur suit, la phrase arrive APRÈS le dessin ;
//   · « ⛶ » ouvre le plein écran À LA MÊME VUE ; les flèches du clavier
//     avancent ; « Terminé » le referme ;
//   · aucun texte du dessin ne sort du cadre ;
//   · zéro erreur de page, zéro fenêtre native.
// Chaque vue de chaque diaporama est photographiée une fois FINIE :
// tools/tmp/diapo-<id>-<n>-<largeur>.png.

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

    console.log('── Dans l\'aide de l\'exercice');
    // LE TÉMOIN SANS NOTION ÉTAIT « calc-add », jusqu'à ce que le calcul de tête
    // reçoive son diaporama (troisième série). Les nombres des pharaons n'en
    // ont pas : la numération égyptienne n'est pas une notion du programme.
    await s.ouvrirExercice('num-egypte', {}, { questions: 3 });
    await s.page.click('#btn-show-instruction');
    await dormir(600);
    exiger(await s.page.evaluate(() => !document.querySelector('[data-onglet="notion"]')), 'un exercice sans notion n\'a pas l\'onglet');
    await s.page.click('#btn-instruction-close');

    await s.ouvrirExercice('num-arrondi-droite', {}, { questions: 3 });
    await s.page.click('#btn-show-instruction');
    await dormir(600);
    await s.doitExister('[data-onglet="notion"]', 'l\'onglet « En images »');
    await s.page.click('[data-onglet="notion"]');
    await dormir(700);
    await s.doitExister('#aide-corps [data-diaporama]', 'le diaporama dans l\'aide');
    // LA PHRASE ARRIVE APRÈS LE DESSIN : au début elle est invisible.
    const debut = await s.page.evaluate(() => Number(getComputedStyle(document.querySelector('[data-dp-legende]')).opacity));
    await dormir(3600);
    const fin = await s.page.evaluate(() => Number(getComputedStyle(document.querySelector('[data-dp-legende]')).opacity));
    exiger(debut < 0.2 && fin > 0.95, 'la phrase arrive après le dessin', `${debut} → ${fin}`);
    // « SUIVANT » EST VISIBLE SANS FAIRE DÉFILER : on demande qui est là, au
    // centre du bouton — un bouton sous le pli ne se touche pas.
    const dessus = await s.page.evaluate(() => {
        const b = document.querySelector('#aide-corps [data-dp-suiv]');
        const r = b.getBoundingClientRect();
        const c = document.querySelector('#aide-corps').getBoundingClientRect();
        const qui = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return { dedans: r.bottom <= c.bottom + 1 && r.top >= c.top - 1, touche: qui === b };
    });
    exiger(dessus.dedans && dessus.touche, '« Suivant » est visible sans faire défiler', JSON.stringify(dessus));
    await s.photo('.aide-panneau', `tools/tmp/diapo-aide-${largeur}.png`);
    await s.page.click('[data-dp-suiv]');
    await dormir(400);
    const compte = await s.page.evaluate(() => document.querySelector('[data-dp-compte]').textContent.trim());
    exiger(/^2 \/ \d$/.test(compte), '« Suivant » avance, et le compteur suit', compte);
    await s.page.click('[data-dp-grand]');
    await dormir(500);
    await s.doitExister('.dp-voile [data-diaporama]', 'le plein écran');
    const enGrand = await s.page.evaluate(() => document.querySelector('.dp-voile [data-dp-compte]').textContent.trim());
    exiger(enGrand === compte, 'le plein écran s\'ouvre à la même vue', enGrand);
    // LE VRAI PLEIN ÉCRAN, celui qui cache les barres du navigateur — demandé
    // sur le clic. (Un téléphone peut le refuser : le voile couvre alors la page.)
    const vrai = await s.page.evaluate(() => !!document.fullscreenElement && document.fullscreenElement.classList.contains('dp-voile'));
    exiger(vrai || largeur < 768, 'le navigateur passe en plein écran sur le diaporama', String(vrai));
    exiger(/Plein écran/.test(await s.page.evaluate(() => document.querySelector('#aide-corps [data-dp-grand]').textContent)), 'le bouton dit « Plein écran » en toutes lettres');
    await s.page.keyboard.press('ArrowRight');
    await dormir(300);
    exiger(/^3 \//.test(await s.page.evaluate(() => document.querySelector('.dp-voile [data-dp-compte]').textContent.trim())), 'la flèche du clavier avance');
    await s.page.keyboard.press('Escape');
    await dormir(300);
    exiger(await s.page.evaluate(() => !document.querySelector('.dp-voile') && !document.fullscreenElement), 'Échap referme le diaporama et rend l\'écran');
    await s.page.click('#btn-instruction-close');

    console.log('── Chaque vue, finie, en plein écran');
    const ids = await s.page.evaluate(async () => (await import('./js/core/diaporama.js')).DIAPORAMAS.map(d => d.id));
    for (const id of ids) {
        const n = await s.page.evaluate(async (id) => {
            const { diaporamaDe } = await import('./js/core/diaporama.js');
            const { ouvrirDiaporama } = await import('./js/ui/diaporamaUI.js');
            const d = diaporamaDe(id);
            ouvrirDiaporama(d);
            return d.vues.length;
        }, id);
        let dehors = [];
        for (let k = 0; k < n; k++) {
            await dormir(5200);
            // AUCUN TEXTE HORS DU CADRE : on compare chaque <text> au dessin.
            const d = await s.page.evaluate(() => {
                const svg = document.querySelector('.dp-voile .dp-svg');
                const b = svg.getBoundingClientRect();
                return [...svg.querySelectorAll('text')].filter(t => {
                    const r = t.getBoundingClientRect();
                    return r.left < b.left - 1 || r.right > b.right + 1 || r.top < b.top - 1 || r.bottom > b.bottom + 1;
                }).map(t => t.textContent);
            });
            dehors = dehors.concat(d.map(x => `vue ${k + 1} : ${x}`));
            await s.page.screenshot({ path: `tools/tmp/diapo-${id}-${k + 1}-${largeur}.png` });
            if (k < n - 1) await s.page.click('.dp-voile [data-dp-suiv]');
        }
        exiger(!dehors.length, `« ${id} » : ${n} vues, aucun texte hors du cadre`, dehors.join(' | '));
        await s.page.click('.dp-voile [data-dp-suiv]');   // « Terminé »
        await dormir(200);
        exiger(await s.page.evaluate(() => !document.querySelector('.dp-voile')), `« ${id} » : « Terminé » referme`);
    }
    exiger(!s.erreurs.length, 'erreurs de page : 0', s.erreurs.join(' | '));
    exiger(!s.fenetresNatives.length, 'aucune fenêtre native');
} finally {
    await s.fermer();
}
if (echecs.length) { console.log(`\nÉCHEC : ${echecs.length}`); process.exit(1); }
console.log('\nLA NOTION SE REGARDE, VUE APRÈS VUE.');

// LES ESCALIERS « COMMENCER À… » DEVENUS DES CASES (remarque 145, suite).
//
// Rémy : « je peux avoir envie de faire la marche 4 et 6 », puis « tu as
// regardé les exercices qui se présentaient de la même façon que
// Pythagore ? ». Quatre jeux n'offraient que « Commencer à… » : par où l'on
// entre, et le jeu montait jusqu'au bout.
//
//   node tools/marchesEscaliers.mjs
//
// 1 · DANS PRÉPARER : chaque étape montre la liste à cocher, plus le menu
//     « Commencer à… » ; et PAS de barre de partage — ces jeux montent par
//     leurs réussites, pas par un nombre de questions.
// 2 · DANS LE JEU : deux niveaux cochés sur six (ou neuf, ou treize), et le
//     jeu ne passe QUE par eux — on le lit dans son plan d'étapes, et l'on
//     saute d'une étape pour voir où il arrive. Puis un ancien réglage
//     « Commencer à » se relit « celui-là et la suite ».

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

let rouges = 0;
const dire = (ok, quoi, detail = '') => {
    console.log(`  ${ok ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
    if (!ok) rouges++;
};
const CASE = 'input[type="checkbox"][data-param="marches"]';

const s = await ouvrirSonde({ largeur: 1280, hauteur: 900 });
try {
    await s.identifier();

    // ── 1 · LES PANNEAUX ────────────────────────────────────────────────────
    console.log('\n── 1 · DANS PRÉPARER ──');
    for (const [exo, n, ancien] of [['num-serpent', 6, 'depuis'], ['don-tableur', 9, 'startLevel'],
        ['calc-skweek', 6, 'niveau'], ['geo-programme-construction', 13, 'depuis']]) {
        await s.poserParcours([exo]);
        await dormir(500);
        await s.cliquer('.path-step', `la rangée de ${exo}`);
        await s.page.locator('.path-step button', { hasText: 'Réglages' }).first().click();
        // On attend le panneau, PAS la liste : sur l'ancien code il n'y en a
        // pas, et la sonde doit le dire au lieu de s'arrêter.
        await s.page.waitForSelector('.cfg-field', { state: 'attached', timeout: 10000 });
        await dormir(400);
        const vu = await s.page.evaluate(([sel, ancien]) => ({
            cases: document.querySelectorAll(sel).length,
            barre: !!document.querySelector('[data-marches] [data-barre-marches]'),
            express: !!document.querySelector('[data-marches] [data-equitable]'),
            menu: !!document.querySelector(`select[data-param="${ancien}"]`),
            titre: ((document.querySelector('[data-marches]') || {}).closest
                ? (document.querySelector('[data-marches]').closest('.cfg-field').querySelector('.cfg-label') || {}).textContent
                : '').trim()
        }), [CASE, ancien]);
        dire(vu.cases === n && !vu.menu && !vu.barre && !vu.express,
            `${exo} : ${vu.cases} cases, « ${vu.titre} »`,
            `menu « ${ancien} » ${vu.menu ? 'ENCORE LÀ' : 'parti'}, barre ${vu.barre ? 'LÀ' : 'absente'}, `
            + `« à parts égales » ${vu.express ? 'LÀ' : 'absent'}`);
        // LE PANNEAU DE L'ÉTAPE RESTE OUVERT, et « Échap » ne le ferme pas :
        // le « Réglages » suivant visait alors un bouton caché. On recharge.
        await s.page.reload();
        await dormir(1500);
    }

    // ── 2 · LES JEUX ────────────────────────────────────────────────────────
    console.log('\n── 2 · DANS LES JEUX ──');
    const ouvrir = async (exo, params) => {
        const rate = await s.ouvrirExercice(exo, params, { questions: 10 });
        if (rate) throw new Error(`${exo} : ${rate}`);
        await dormir(1200);
    };
    const plan = () => s.page.evaluate(async () => {
        const { state } = await import('/js/core/state.js');
        const h = state.activeSequenceRunner && state.activeSequenceRunner.handle;
        return h && h.planEtapes ? h.planEtapes() : null;
    });
    const sauter = () => s.page.evaluate(async () => {
        const { state } = await import('/js/core/state.js');
        const h = state.activeSequenceRunner && state.activeSequenceRunner.handle;
        return h && h.sauterEtape ? h.sauterEtape() : null;
    });
    const texte = (sel) => s.page.$eval(sel, el => el.textContent.trim().replace(/\s+/g, ' ')).catch(() => '(absent)');

    // LE SERPENT : terrains 4 et 6.
    await ouvrir('num-serpent', { marches: ['3', '5'] });
    let p = await plan();
    dire(p && p.liste.join(' | ') === 'Carrés et cubes | Tout à la fois',
        'Serpent, 4 et 6 cochés : le plan ne porte que ces deux terrains', p && p.liste.join(' | '));
    dire((await texte('[data-bandeau] > span:first-child')) === 'Carrés et cubes', 'il commence au terrain 4', await texte('[data-bandeau] > span:first-child'));
    await sauter(); await sauter(); await dormir(300);
    dire((await texte('[data-bandeau] > span:first-child')) === 'Tout à la fois', 'et saute au 6, pas au 5', await texte('[data-bandeau] > span:first-child'));
    await ouvrir('num-serpent', { depuis: 3 });
    p = await plan();
    dire(p && p.liste.length === 3 && p.liste[0] === 'Carrés et cubes',
        'un ancien « Commencer au terrain 4 » se relit « le 4 et la suite »', p && p.liste.join(' | '));

    // LE PROGRAMME DE CONSTRUCTION : figures 4 et 11.
    await ouvrir('geo-programme-construction', { marches: ['3', '10'] });
    p = await plan();
    dire(p && p.liste.join(' | ') === 'Un segment | Deux droites perpendiculaires',
        'Programme de construction, 4 et 11 cochées : le plan ne porte qu\'elles', p && p.liste.join(' | '));
    const c = await texte('[data-consigne]');
    dire(/^Figure 1 sur 2\./.test(c), 'la consigne compte deux figures', c.slice(0, 40));

    // LE TABLEUR : leçons 4 et 6.
    await ouvrir('don-tableur', { marches: ['4', '6'] });
    const onglets = await s.page.$$eval('.tab-niv', bs => bs.map(b => b.textContent.trim()));
    dire(onglets.join(',') === '4,6', 'Tableur, 4 et 6 cochées : deux onglets, numérotés 4 et 6', onglets.join(','));
    dire((await texte('[data-titre]')) === '4. Saisie', 'il ouvre la leçon 4', await texte('[data-titre]'));
    await ouvrir('don-tableur', { startLevel: 5 });
    const onglets2 = await s.page.$$eval('.tab-niv', bs => bs.map(b => b.textContent.trim()));
    dire(onglets2.join(',') === '5,6,7,8,9', 'un ancien « Leçon de départ 5 » se relit « la 5 et la suite »', onglets2.join(','));

    // SKWEEK : niveaux 2 et 5.
    await ouvrir('calc-skweek', { marches: ['2', '5'] });
    const regle = await texte('[data-regle]');
    dire(/multiples de 3/.test(regle), 'Skweek, 2 et 5 cochés : il commence aux multiples de 3', regle);

    console.log(`\nerreurs de page : ${s.erreurs.length} · fenêtres natives : ${s.fenetresNatives.length}`);
    rouges += s.erreurs.length + s.fenetresNatives.length;
    for (const e of s.erreurs.slice(0, 3)) console.log('  !', e);
} finally {
    await s.fermer();
}
console.log(rouges === 0 ? '\nLES ESCALIERS SE COCHENT.' : `\n${rouges} POINT(S) ROUGE(S).`);
process.exit(rouges === 0 ? 0 : 1);

// « UN COUP DE MAIN » APRÈS UNE ÉTAPE RATÉE — remarque 254.
//
// L'élève sans compte rate sa première étape, prend le cours, joue les trois
// questions plus faciles, puis refait l'étape. La sonde regarde ce que chaque
// écran montre, et surtout que RIEN de ces trois questions n'entre au journal :
// ni la note ni le bilan ne doivent les compter.
//
//   node tools/sondeCoupDeMain.mjs [largeur]
import { ouvrirSonde } from './sonde.mjs';

const largeur = Number(process.argv[2]) || 1000;
const s = await ouvrirSonde({ largeur, hauteur: largeur < 768 ? 844 : 900 });
let rates = 0;
const dire = (q, ok, d = '') => { if (!ok) rates++; console.log(`  ${ok ? '✓' : '✗'} ${q}${d ? ' — ' + d : ''}`); };
const photo = (n) => s.page.screenshot({ path: `tools/tmp/coup-${n}-${largeur}.png` });

const lien = await s.page.evaluate(async () => {
    const { Shortcodes } = await import('./js/core/shortcodes.js');
    const { makePath, makeStep } = await import('./js/core/path.js');
    const { defaultPolicy } = await import('./js/core/policy.js');
    return Shortcodes.shareUrl(makePath('Révisions', [
        makeStep('calc-add', { max: 100, retenue: 'avec' }, { nbItems: 5 }),
        makeStep('num-rang', {}, { nbItems: 5 })
    ], defaultPolicy()));
});
await s.page.goto(lien);
await s.page.waitForTimeout(1500);
const essais = () => s.page.evaluate(async () => {
    const { journal, EventTypes } = await import('./js/core/journal.js');
    return journal.all().filter(e => e.type === EventTypes.ATTEMPT).length;
});
const fermer = async () => {
    await s.page.waitForTimeout(1000);
    await s.page.evaluate(() => {
        for (const f of document.querySelectorAll('.modal-overlay')) {
            const b = [...f.querySelectorAll('button')].find(x => x.checkVisibility() && /^(fermer|ok|super)/i.test(x.textContent.trim()));
            if (b) b.click();
        }
    });
    await s.page.waitForTimeout(300);
};

await s.faireLaSeance({ juste: (i) => i >= 3, questions: 5, plafondMs: 30000 });
await s.page.waitForSelector('#btn-run-next', { timeout: 8000 });
await fermer();
dire('étape ratée : « Un coup de main » est proposé', await s.seVoit('#btn-run-coup'), await s.page.evaluate(() => [...document.querySelectorAll('.run-screen button')].map(b => b.innerText.replace(/\s+/g, ' ')).join(' / ')));
await photo('ratee');

// 1 · LE COURS.
await s.page.click('#btn-run-coup');
await s.page.waitForSelector('#cdm-cours [data-dp-suiv]', { timeout: 8000 });
await s.page.waitForTimeout(900);
await photo('cours');
const vues = await s.page.evaluate(async () => {
    let n = 0;
    while (n < 20) {
        const b = document.querySelector('#cdm-cours [data-dp-suiv]');
        if (!b || /questions/.test(b.textContent)) return { n, dernier: b && b.textContent };
        b.click(); n++;
        await new Promise(r => setTimeout(r, 60));
    }
    return { n, dernier: '' };
});
dire('le cours en images mène aux trois questions', /3 questions plus faciles/.test(vues.dernier || ''), `${vues.n + 1} vues, puis « ${vues.dernier} »`);

// 2 · LES TROIS QUESTIONS.
const avant = await essais();
await s.page.click('#cdm-cours [data-dp-suiv]');
await s.page.waitForTimeout(900);
await photo('facile');
const pendant = await s.page.evaluate(async () => {
    const r = (await import('./js/core/state.js')).state.activeSequenceRunner;
    return { max: r.step.params.max, n: r.step.nbItems, cartes: document.querySelectorAll('.bubble, .choice-btn, [data-choix]').length, texte: document.querySelector('#game-board').innerText.slice(0, 60).replace(/\n/g, ' ') };
});
const ou = () => s.page.evaluate(() => (document.querySelector('.fil-ou') || {}).textContent || '');
dire('le bandeau dit toujours l’étape 1', /^Étape 1 sur 2/.test(await ou()), await ou());
dire('elles sont plus faciles', pendant.max === 50 && pendant.n === 3, JSON.stringify(pendant));
await s.faireLaSeance({ juste: () => true, questions: 3, plafondMs: 20000 });
await s.page.waitForSelector('#btn-cdm-encore', { timeout: 8000 });
await s.page.waitForTimeout(400);
await photo('fin');
dire('rien au journal pendant le coup de main', (await essais()) === avant, `${avant} avant, ${await essais()} après`);
dire('l’écran ramène à l’étape', /Refaire l'étape/.test(await s.page.evaluate(() => document.querySelector('.run-screen').innerText)));

// 3 · LA VRAIE ÉTAPE, puis le journal reprend.
await s.page.click('#btn-run-next');
await s.page.waitForTimeout(900);
const vraie = await s.page.evaluate(async () => {
    const r = (await import('./js/core/state.js')).state.activeSequenceRunner;
    return { max: r.step.params.max, n: r.step.nbItems, sansTrace: r.sansTrace };
});
dire('l’étape revient avec les réglages du professeur', vraie.max === 100 && vraie.n === 5 && !vraie.sansTrace, JSON.stringify(vraie));
await s.faireLaSeance({ juste: () => true, questions: 5, plafondMs: 30000 });
await s.page.waitForTimeout(2200);
dire('et le journal a repris', (await essais()) >= avant + 5, String(await essais()));
await fermer();
dire('l’étape est validée', /Sans faute|validée|Tout trouvé/.test(await s.page.evaluate(() => document.querySelector('#game-board').innerText)));

dire('aucune erreur de page', !s.erreurs.length && !s.fenetresNatives.length, [...s.erreurs, ...s.fenetresNatives].join(' | '));
await s.fermer();
console.log(rates ? `✗ ${rates} défaut(s)` : '✓ TOUT Y EST');
process.exit(rates ? 1 : 0);

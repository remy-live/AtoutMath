// PYTHAGORE : LES MARCHES SE COCHENT (remarque 145).
//
// Rémy : « dans les exercices avec les marches, on ne peut sélectionner les
// marches, alors que pour d'autres, on peut sélectionner (par exemple je peux
// avoir envie de faire la marche 4 et 6) ».
//
//   node tools/marchesPythagore.mjs
//
// 1 · CHEZ LE PROFESSEUR, dans Préparer : l'étape « Le Théorème de
//     Pythagore » ouverte, le panneau montre six cases (plus de menu
//     « Niveau ») ; on décoche 1, 2, 3 et 5, la barre ne montre plus que deux
//     marches.
// 2 · DANS LE JEU : la 4 et la 6 cochées, la première question est celle de
//     la marche 4 — et non « Clique le côté qui est l'hypoténuse », la
//     marche 1 ; la 6 seule commence par rédiger.

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

let rouges = 0;
const dire = (ok, quoi, detail = '') => {
    console.log(`  ${ok ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
    if (!ok) rouges++;
};

const CONSIGNES = {
    1: 'Clique le côté qui est l\'hypoténuse.',
    4: 'Calcule la longueur de l\'hypoténuse, étape par étape.',
    6: 'Rédige : Je sais que, Or, Donc — avec le calcul.'
};
const CASE = 'input[type="checkbox"][data-param="marches"]';

const s = await ouvrirSonde({ largeur: 1280, hauteur: 900 });
try {
    await s.identifier();

    // ── 1 · LE PANNEAU DE L'ÉTAPE ──────────────────────────────────────────
    console.log('\n── 1 · DANS PRÉPARER, L\'ÉTAPE PYTHAGORE ──');
    await s.poserParcours(['geo-pythagore']);
    await dormir(600);
    await s.cliquer('.path-step', 'la rangée de l\'étape Pythagore');
    // LA RANGÉE DÉPLIE SES GESTES ; C'EST « Réglages » QUI OUVRE LE PANNEAU.
    await s.page.locator('.path-step button', { hasText: 'Réglages' }).first().click();
    await s.page.waitForSelector(CASE, { timeout: 10000 });
    const lire = () => s.page.evaluate((sel) => ({
        cases: [...document.querySelectorAll(sel)].map(c => ({
            v: c.value, coche: c.checked,
            mot: ((c.closest('label') || {}).innerText || '').trim()
        })),
        menuNiveau: !!document.querySelector('select[data-param="niveau"]'),
        barre: [...document.querySelectorAll('[data-repartition-marches] [data-zone], [data-repartition-marches] .cfg-rep-zone')]
            .map(z => (z.innerText || '').trim()).filter(Boolean)
    }), CASE);
    const avant = await lire();
    console.log('   cases :', avant.cases.map(c => `${c.coche ? '☑' : '☐'} ${c.mot}`).join(' · '));
    // SEPT CASES depuis la remarque 154 : la marche 0 de l'eau, FACULTATIVE —
    // décochée au départ, pour que « progressif » dise toujours les six.
    // HUIT depuis la remarque 156 : et la marche 10 du pari, facultative aussi.
    const facultatives = ['0', '10'];
    dire(avant.cases.length === 8, 'huit cases, une par marche', `${avant.cases.length}`);
    dire(avant.cases.filter(c => !facultatives.includes(c.v)).every(c => c.coche)
        && avant.cases.filter(c => facultatives.includes(c.v)).every(c => !c.coche),
        'les six cochées au départ — l\'ancien « progressif » —, l\'eau et le pari non');
    dire(!avant.menuNiveau, 'plus de menu « Niveau »');

    // LA BULLE DE CHAQUE MARCHE DIT CE QUE L'ÉLÈVE FERA À L'ÉCRAN. Le
    // générateur de Pythagore n'écrit que des CALCULS (c'est celui de la
    // feuille) : interrogé pour la marche 1, il répondait « Calcule ST. »,
    // alors que l'élève y montre l'hypoténuse du doigt.
    const bulles = [];
    for (let k = 0; k < 6; k++) {
        await s.page.locator(`.cfg-leg[data-marche="${k}"]`).first().click();
        await dormir(250);
        bulles.push(await s.page.$eval('[data-scene-marches] .cfg-bulle-q', el => el.textContent.trim()));
    }
    bulles.forEach((b, k) => console.log(`   bulle de la marche ${k + 1} : « ${b.slice(0, 90)} »`));
    dire(!/calcule/i.test(bulles[0]) && /hypoténuse/i.test(bulles[0]),
        'la bulle de la marche 1 ne demande pas un calcul', `« ${bulles[0].slice(0, 60)} »`);
    dire(!/calcule/i.test(bulles[1]) && !/calcule/i.test(bulles[2]),
        'ni celles de la phrase et de l\'égalité');
    dire(/calcule/i.test(bulles[3]) && /calcule/i.test(bulles[4]), 'la 4 et la 5 montrent un vrai calcul');

    // On décoche 1, 2, 3 et 5 — par le LIBELLÉ, comme un doigt.
    for (const v of ['1', '2', '3', '5']) {
        await s.page.locator(`label:has(${CASE}[value="${v}"])`).first().click();
        await dormir(150);
    }
    await dormir(400);
    const apres = await lire();
    const cochees = apres.cases.filter(c => c.coche).map(c => c.v);
    console.log('   après :', apres.cases.map(c => `${c.coche ? '☑' : '☐'} ${c.v}`).join(' · '));
    dire(cochees.join(',') === '4,6', 'il reste la 4 et la 6', cochees.join(','));
    await s.photo('.cfg-field:has(' + CASE + ')', 'tools/tmp/r145-panneau.png', 8).catch(e => console.log('   (photo :', e.message, ')'));

    // ── 2 · DANS LE JEU ────────────────────────────────────────────────────
    console.log('\n── 2 · LE JEU, MARCHES COCHÉES ──');
    const consigne = async (params) => {
        const rate = await s.ouvrirExercice('geo-pythagore', params, { questions: 4 });
        if (rate) throw new Error(`ouverture : ${rate}`);
        await s.page.waitForSelector('[data-consigne]', { timeout: 20000 });
        await dormir(500);
        return s.page.$eval('[data-consigne]', el => el.textContent.trim());
    };
    const c46 = await consigne({ marches: ['4', '6'] });
    console.log(`   la 4 et la 6 : « ${c46} »`);
    dire(c46 === CONSIGNES[4], 'la première question est celle de la marche 4');
    const c6 = await consigne({ marches: ['6'] });
    console.log(`   la 6 seule : « ${c6} »`);
    dire(c6 === CONSIGNES[6], 'la 6 seule commence par rédiger');
    const c0 = await consigne({});
    console.log(`   rien de réglé : « ${c0} »`);
    dire(c0 === CONSIGNES[1], 'sans réglage, l\'escalier part de la marche 1');
    const cAncien = await consigne({ niveau: 4 });
    dire(cAncien === CONSIGNES[4], 'un parcours d\'avant les cases (« niveau 4 ») se relit la 4 seule', `« ${cAncien} »`);

    console.log(`\nerreurs de page : ${s.erreurs.length} · fenêtres natives : ${s.fenetresNatives.length}`);
    rouges += s.erreurs.length + s.fenetresNatives.length;
    for (const e of s.erreurs.slice(0, 3)) console.log('  !', e);
} finally {
    await s.fermer();
}
console.log(rouges === 0 ? '\nLES MARCHES DE PYTHAGORE SE COCHENT.' : `\n${rouges} POINT(S) ROUGE(S).`);
process.exit(rouges === 0 ? 0 : 1);

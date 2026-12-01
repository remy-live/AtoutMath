// LA FENÊTRE « FICHE DU PARCOURS », sur les feuilles que Rémy a relues le
// 1er décembre : le dessin des énigmes et sa case, l'encre, les cavaliers.
//
//   node tools/sondeFichesDuPoly.mjs
//
// Les épreuves (`tests/fichesDuPoly.test.mjs`) appellent les rendus un par un.
// Ici on passe par où passe le professeur : la fenêtre, sa case « Illustrer les
// énigmes », son menu « Impression » — parce qu'un rendu juste derrière une
// case qui ne le redessine pas est une feuille fausse.
//
// Ce que la sonde exige :
//   · la case existe quand la feuille porte une énigme, et elle est cochée ;
//   · la décocher retire les dessins de l'aperçu, la recocher les remet ;
//   · une feuille SANS énigme ne montre pas la case ;
//   · en « couleur », l'aperçu porte de vraies teintes ; en noir et blanc, aucune ;
//   · les cavaliers sont des silhouettes ;
//   · zéro erreur de page, zéro fenêtre native.

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};

async function ouvrir(s, ids) {
    await s.page.evaluate(async (ids) => {
        const { makeStep, makePath } = await import('./js/core/path.js');
        const { politiquePerso } = await import('./js/core/mesExercices.js');
        const pp = await import('./js/ui/printParcours.js');
        pp.ouvrirFicheParcours(makePath('Sonde du poly', ids.map((id, i) => makeStep(id, {}, { stepId: 'e' + i, nbItems: 2 })), politiquePerso()));
    }, ids);
    await dormir(3500);
    await s.doitExister('#pp-apercu');
}

/** Ce que l'aperçu montre : formes des dessins, silhouettes, teintes vraiment affichées. */
const lire = (s) => s.page.evaluate(() => {
    const a = document.querySelector('#pp-apercu');
    const dessins = [...a.querySelectorAll('[data-dessin-enigme]')];
    const formes = dessins.reduce((n, d) => n + d.querySelectorAll('rect, circle, polygon, polyline').length, 0);
    const teintes = new Set();
    for (const e of a.querySelectorAll('*')) {
        const st = getComputedStyle(e);
        for (const v of [st.backgroundColor, st.fill, st.stroke, st.borderTopColor, st.color]) {
            const m = /rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?/.exec(v || '');
            if (!m || m[4] === '0') continue;
            const c = [+m[1], +m[2], +m[3]];
            if (Math.max(...c) - Math.min(...c) >= 34) teintes.add(c.join(','));
        }
    }
    return { dessins: dessins.length, formes, teintes: teintes.size,
        cavaliers: a.querySelectorAll('[data-cavaliers] polygon').length,
        mots: (a.innerText.match(/aller →/g) || []).length };
});

const s = await ouvrirSonde({ largeur: 1500, hauteur: 1300 });
try {
    await s.identifier();
    console.log('── Une feuille avec deux énigmes, des cavaliers et des pentaminos');
    await ouvrir(s, ['logi-pont-lampe', 'logi-traversee', 'logi-cavaliers', 'logi-pentaminos']);
    await s.deplier('#pp-dessins');
    const caseVue = await s.page.evaluate(() => ({ cachee: document.querySelector('#pp-dessins-champ').hidden, cochee: document.querySelector('#pp-dessins').checked }));
    exiger(!caseVue.cachee && caseVue.cochee, 'la case « Illustrer les énigmes » est offerte, et cochée');
    await s.page.selectOption('#pp-couleur', 'nb');
    await dormir(1500);
    const nb = await lire(s);
    // HUIT, ET PAS QUATRE : le corrigé redessine chaque énigme avec sa solution.
    exiger(nb.dessins === 8 && nb.formes >= 80, 'quatre énigmes : quatre dessins sur la feuille, quatre au corrigé', `${nb.dessins} dessins, ${nb.formes} formes`);
    exiger(nb.mots >= 16, '« aller → » en toutes lettres sur chaque tableau', `${nb.mots} fois`);
    exiger(nb.cavaliers >= 8, 'les cavaliers sont des silhouettes', `${nb.cavaliers}`);
    exiger(nb.teintes === 0, 'en noir et blanc : aucune teinte', `${nb.teintes}`);
    await s.page.screenshot({ path: 'tools/tmp/poly-nb.png' });

    await s.page.setChecked('#pp-dessins', false);
    await dormir(1500);
    const sans = await lire(s);
    exiger(sans.formes === 0 && sans.mots >= 16, 'décochée : plus de dessin, les tableaux restent', `${sans.formes} formes, ${sans.mots} « aller »`);
    await s.page.screenshot({ path: 'tools/tmp/poly-sans-dessin.png' });
    await s.page.setChecked('#pp-dessins', true);
    await dormir(1500);
    exiger((await lire(s)).formes === nb.formes, 'recochée : les dessins reviennent');

    await s.page.selectOption('#pp-couleur', 'couleur');
    await dormir(1500);
    const coul = await lire(s);
    exiger(coul.teintes >= 12, 'en couleur : de vraies teintes', `${coul.teintes} teintes affichées (0 en noir et blanc)`);
    await s.page.screenshot({ path: 'tools/tmp/poly-couleur.png' });
    await s.page.selectOption('#pp-couleur', 'nb');
    await s.page.click('#pp-fermer');
    await dormir(400);

    console.log('── Une feuille sans énigme');
    await ouvrir(s, ['calc-add', 'num-relatifs-melange-sprint']);
    exiger(await s.page.evaluate(() => document.querySelector('#pp-dessins-champ').hidden), 'la case n\'est pas offerte');

    exiger(s.erreurs.length === 0, 'erreurs de page : 0', s.erreurs.slice(0, 2).join(' | '));
    exiger(s.fenetresNatives.length === 0, 'aucune fenêtre native');
} finally { await s.fermer(); }

console.log(echecs.length ? `\nÉCHEC : ${echecs.length}\n  ${echecs.join('\n  ')}` : '\nTOUT PASSE.');
process.exitCode = echecs.length ? 1 : 0;

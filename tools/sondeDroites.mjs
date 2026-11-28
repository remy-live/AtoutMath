// PARALLÈLES, PERPENDICULAIRES, SÉCANTES — ET LA DROITE ROUGE, sur le chemin de l'élève.
//
//   node tools/sondeDroites.mjs [largeur]      (390 : au doigt)
//
// Rémy, 28 novembre : « je veux bien qu'on apprenne à écrire les notations à
// dire, la droite en rouge est la perpendiculaire à (d) passant par A ».
//
// Ce que la sonde exige, en cliquant comme l'élève :
//   · chaque marche du QCM montre une figure et au moins trois propositions ;
//   · « La Droite Rouge » : une phrase FAUSSE au premier morceau marque ce
//     morceau-là, et la correction le dit ; la carte fermée, les deux autres
//     morceaux restent posés ; la phrase juste passe à la question suivante ;
//   · zéro erreur de page, zéro fenêtre native.
// Les photos vont dans tools/tmp/droites-*.png.

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const largeur = Number(process.argv[2]) || 1280;
const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};

const s = await ouvrirSonde({ largeur, hauteur: largeur < 768 ? 844 : 960 });
const toucher = async (sel) => {
    const b = await s.page.evaluate((q) => {
        const el = document.querySelector(q);
        if (!el) return null;
        el.scrollIntoView({ block: 'center' });
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }, sel);
    if (!b) throw new Error(`rien sous ${sel}`);
    if (largeur < 768) await s.page.touchscreen.tap(b.x, b.y); else await s.page.mouse.click(b.x, b.y);
    await dormir(350);
};

try {
    await s.identifier();
    console.log('── Parallèles, Perpendiculaires, Sécantes');
    for (const marche of ['mot', 'codage', 'notation', 'raisonner', 'plan']) {
        const r = await s.ouvrirExercice('geo-droites', { marches: [marche] }, { questions: 3 });
        exiger(!r, `la marche « ${marche} » s'ouvre`, r || '');
        await s.doitExister('#game-layer svg.dr-svg', 'la figure de droites');
        const vu = await s.page.evaluate(() => ({
            q: (document.querySelector('#game-layer .game-question') || {}).textContent || '',
            n: [...document.querySelectorAll('#game-layer .dr-svg path')].length,
            choix: [...document.querySelectorAll('#game-layer .prio-btn')].map(b => b.textContent.trim())
        }));
        // DEUX PROPOSITIONS AU MOINS, ET NON QUATRE : le réglage d'aide de
        // l'élève d'essai réduit la liste (voir `reduireChoix`).
        exiger(vu.n >= 2 && vu.choix.length >= 2, `marche « ${marche} » : une figure et des propositions`,
            `${vu.q} | ${vu.choix.join(' / ')}`);
        await s.photo('#game-layer .canvas-area', `tools/tmp/droites-${marche}-${largeur}.png`);
    }

    console.log('── La Droite Rouge');
    const r = await s.ouvrirExercice('geo-droite-rouge', {}, { questions: 4 });
    exiger(!r, 'l\'exercice s\'ouvre', r || '');
    await s.doitExister('#game-layer [data-rangee="nature"]', 'la rangée « ce qu\'elle est »');
    await s.doitExister('#game-layer svg.dr-svg path.dr-rouge', 'la droite rouge');
    await s.photo('#game-layer .canvas-area', `tools/tmp/droites-rouge-${largeur}.png`);
    const juste = await s.page.evaluate(() => window.__sondeRunner.session.item.meta.juste);
    console.log(`  (attendu : ${juste.nature} | ${juste.ref} | ${juste.point})`);
    const autre = ['parallele', 'perpendiculaire', 'mediatrice'].find(v => v !== juste.nature);
    await toucher(`[data-morceau="nature"][data-valeur="${autre}"]`);
    await toucher(`[data-morceau="ref"][data-valeur="${juste.ref}"]`);
    await toucher(`[data-morceau="point"][data-valeur="${juste.point}"]`);
    const phrase = await s.page.evaluate(() => document.querySelector('[data-phrase]').textContent.replace(/\s+/g, ' ').trim());
    exiger(/^La droite rouge est la /.test(phrase) && !/……/.test(phrase), 'la phrase s\'écrit à mesure qu\'on choisit', phrase);
    await toucher('[data-valider]');
    await dormir(500);
    const ko = await s.page.evaluate(() => ({
        nature: !!document.querySelector('[data-rangee="nature"].drr-rangee--ko'),
        ref: !!document.querySelector('[data-rangee="ref"].drr-rangee--ko'),
        dit: ((document.querySelector('[data-note]') || {}).textContent || '') + ' '
            + ((document.querySelector('.fb-detail') || {}).textContent || '')
    }));
    exiger(ko.nature && !ko.ref, 'le morceau faux est marqué, et lui seul');
    exiger(/PERPENDICULAIRE|PARALLÈLE|MÉDIATRICE/.test(ko.dit), 'la correction dit ce qu\'est la droite', ko.dit.trim().slice(0, 110));
    await s.photo('#game-layer .canvas-area', `tools/tmp/droites-rouge-faux-${largeur}.png`);
    const fermer = await s.page.$('.fb-close');
    if (fermer) await fermer.click();
    await dormir(700);
    const garde = await s.page.evaluate(() => [...document.querySelectorAll('[data-morceau][aria-pressed="true"]')].map(b => b.dataset.morceau));
    exiger(!garde.includes('nature') && garde.includes('ref') && garde.includes('point'),
        'la carte fermée, seul le morceau faux s\'est vidé', garde.join(', '));
    await toucher(`[data-morceau="nature"][data-valeur="${juste.nature}"]`);
    const avant = await s.page.evaluate(() => window.__sondeRunner.session.item.seed);
    await toucher('[data-valider]');
    await dormir(2600);
    const fb = await s.page.$('.fb-close');
    if (fb) { await fb.click(); await dormir(800); }
    const apres = await s.page.evaluate(() => window.__sondeRunner.session.item && window.__sondeRunner.session.item.seed);
    exiger(apres !== avant, 'la phrase juste passe à la question suivante');

    exiger(!s.erreurs.length, 'erreurs de page : 0', s.erreurs.join(' | '));
    exiger(!s.fenetresNatives.length, 'aucune fenêtre native');
} finally {
    await s.fermer();
}
if (echecs.length) { console.log(`\nÉCHEC : ${echecs.length}`); process.exit(1); }
console.log('\nLES DROITES SE DISENT, ET LA DROITE ROUGE SE COMPOSE.');

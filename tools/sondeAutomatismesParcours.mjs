// L'ÉPREUVE D'AUTOMATISMES AU MILIEU D'UN PARCOURS, sur le chemin de l'élève.
//
//   node tools/sondeAutomatismesParcours.mjs
//
// Rémy : « est-ce qu'on peut intégrer les automatismes dans un parcours avec
// 10 questions et après on passe à la suite du parcours ? »
//
// Un parcours d'ENTRAÎNEMENT ordinaire, deux étapes : l'épreuve (6ème, posée
// par `makeStep` comme le fait l'atelier), puis « Soustractions Éclair ». La
// sonde rend une copie BLANCHE — 0 / 10, le pire cas — et exige :
//   · dix questions sur la feuille, une graine posée ;
//   · aucune carte « Recommencer avec le robot », aucun « Refaire » ;
//   · la carte rouvre sur l'étape 2, et « Continuer » la lance ;
//   · zéro erreur de page, zéro fenêtre native.

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};
const cliquerTexte = async (s, mot) => {
    const b = s.page.getByText(mot, { exact: true });
    if (await b.count() && await b.first().isVisible()) { await b.first().click().catch(() => {}); await dormir(1800); return true; }
    return false;
};

const s = await ouvrirSonde({ largeur: 1280, hauteur: 960 });
try {
    await s.identifier();
    const pas = await s.page.evaluate(async () => {
        const { makeStep, makePath } = await import('./js/core/path.js');
        const { defaultPolicy } = await import('./js/core/policy.js');
        const { Runner } = await import('./js/core/runner.js');
        const a = makeStep('auto-epreuve', { niveau: '6ème' });
        const b = makeStep('calc-sub', {});
        window.__sondeRunner = new Runner({ path: makePath('Sonde', [a, b], defaultPolicy()), deviceMode: 'none' });
        window.__sondeRunner.start();
        return { nbItems: a.nbItems, threshold: a.threshold, graine: a.overrides.graine };
    });
    exiger(pas.nbItems === 10 && pas.threshold === 0 && !!pas.graine, 'l\'étape : dix questions, aucun seuil, une graine', JSON.stringify(pas));
    await dormir(2000);
    await cliquerTexte(s, 'C\'est parti !');
    await s.doitExister('#game-layer [data-rendre]', 'le bouton « Je rends ma copie »');
    const feuille = await s.page.evaluate(() => ({
        q: document.querySelectorAll('#game-layer .au-q').length,
        graine: window.__sondeRunner.session.params.graine
    }));
    exiger(feuille.q === 10 && feuille.graine === pas.graine, 'la feuille : dix questions, le sujet de l\'étape', `${feuille.q} — ${feuille.graine}`);
    await s.page.click('#game-layer [data-rendre]'); await dormir(300);
    await s.page.click('#game-layer [data-rendre]'); await dormir(1200);
    await s.page.click('#game-layer [data-terminer]'); await dormir(3000);
    const fin = await s.page.evaluate(() => [...document.querySelectorAll('button')]
        .filter(b => b.getBoundingClientRect().width > 0).map(b => b.textContent.trim()));
    exiger(!fin.includes('Recommencer avec le robot'), 'pas de « Recommencer avec le robot » après une épreuve');
    exiger(!fin.includes('Refaire pour m\'améliorer'), 'pas de « Refaire » : le sujet est celui de la classe');
    await cliquerTexte(s, 'Voir ma carte');
    const carte = await s.page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
    exiger(/Prochaine étape : Soustractions Éclair/.test(carte), 'à 0 / 10, la carte ouvre l\'étape suivante');
    await cliquerTexte(s, 'Continuer');
    await cliquerTexte(s, 'C\'est parti !');
    const etape = await s.page.evaluate(() => window.__sondeRunner.step && window.__sondeRunner.step.exerciseId);
    exiger(etape === 'calc-sub', '« Continuer » lance la suite du parcours', String(etape));
    exiger(!s.erreurs.length, 'erreurs de page : 0', s.erreurs.join(' | '));
    exiger(!s.fenetresNatives.length, 'aucune fenêtre native');
} finally {
    await s.fermer();
}
if (echecs.length) { console.log(`\nÉCHEC : ${echecs.length}`); process.exit(1); }
console.log('\nL\'ÉPREUVE SE REND, ET LE PARCOURS CONTINUE.');

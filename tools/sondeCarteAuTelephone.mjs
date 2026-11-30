// L'ÉCRAN D'ENTRE-DEUX ÉTAPES, AU TÉLÉPHONE — « Prochaine étape : … ».
//
//   node tools/sondeCarteAuTelephone.mjs
//
// RÉMY, capture de son téléphone, une séance ouverte par son code : « Sur
// téléphone on ne voit presque rien ». Sous la phrase, deux panneaux de
// pastilles — quatre décors de fête, dix-neuf mondes sur trois lignes — et,
// tout en bas, une bande de carte.
//
// MESURÉ AVANT, à 390 × 700 : les pastilles de décor prenaient 208 px, la carte
// 178. Le réglage qu'on fait une fois occupait la place de ce qu'on regarde à
// chaque étape.
//
// Ce que la sonde exige :
//   · au téléphone, le décor tient derrière UN bouton, et la carte reçoit la
//     place rendue ;
//   · le bouton ouvre les pastilles, toutes ; en choisir une change le décor
//     et referme ;
//   · « C'est parti ! » reste à l'écran, sans défiler ;
//   · sur un grand écran RIEN ne change : pas de bouton, les rangées à plat ;
//   · zéro erreur de page, zéro fenêtre native.

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};

/** Le parcours de la capture : deux étapes, aucune règle imposée. */
async function ouvrirLaCarte(s) {
    await s.identifier();
    await s.page.evaluate(async () => {
        const { state } = await import('./js/core/state.js');
        const { Runner } = await import('./js/core/runner.js');
        state.currentPathId = null;
        state.currentPath = {
            id: 'path_tel', version: 2, name: 'Nombres et calculs — 2 exercices', policy: {},
            steps: [{ exerciseId: 'num-arrondi-droite', nbItems: 5 }, { exerciseId: 'calc-add', nbItems: 5 }]
        };
        new Runner({ path: state.currentPath }).start();
    });
    await dormir(1800);
    await s.doitExister('.run-carte');
    await s.doitExister('.path-style-decor');
}

const mesurer = (s) => s.page.evaluate(() => {
    const r = (sel) => {
        const e = document.querySelector(sel);
        if (!e) return null;
        const b = e.getBoundingClientRect();
        return { y: Math.round(b.top), h: Math.round(b.height), bas: Math.round(b.bottom) };
    };
    const visibles = (sel) => [...document.querySelectorAll(sel)].filter(e => e.getBoundingClientRect().width > 0).length;
    return {
        ecran: innerHeight, habillage: r('.path-style-switcher'), scene: r('.run-carte-scene'),
        depart: r('#btn-run-carte'), bouton: visibles('.path-style-resume'), pastilles: visibles('.path-style-btn'),
        ouvert: (document.querySelector('.path-style-resume') || { getAttribute: () => null }).getAttribute('aria-expanded'),
        decor: (document.querySelector('.path-style-resume-icone') || {}).textContent || '',
        deborde: document.documentElement.scrollWidth > innerWidth
    };
});

for (const [largeur, hauteur] of [[390, 700], [390, 844]]) {
    console.log(`── Au téléphone, ${largeur} × ${hauteur}`);
    const s = await ouvrirSonde({ largeur, hauteur });
    try {
        await ouvrirLaCarte(s);
        const avant = await mesurer(s);
        exiger(avant.bouton === 1 && avant.pastilles === 0, 'le décor tient derrière un seul bouton', `${avant.bouton} bouton, ${avant.pastilles} pastille(s) visibles`);
        exiger(avant.habillage && avant.habillage.h <= 60, 'il ne prend plus qu\'une ligne', `${avant.habillage && avant.habillage.h} px (208 avant)`);
        // 300 px AUX DEUX HAUTEURS : la carte de ce parcours n'a que deux étapes,
        // elle ne grandit pas au-delà de ce qu'elle a à montrer (339 px à 844).
        exiger(avant.scene && avant.scene.h >= 300, 'la carte reçoit la place rendue', `${avant.scene && avant.scene.h} px (178 avant, à 700 de haut)`);
        exiger(avant.depart && avant.depart.bas <= avant.ecran, '« C\'est parti ! » est à l\'écran sans défiler', `bas à ${avant.depart && avant.depart.bas} sur ${avant.ecran}`);
        exiger(!avant.deborde, 'rien ne déborde en largeur');
        await s.page.screenshot({ path: `tools/tmp/carte-tel-${hauteur}-replie.png` });

        await s.page.click('.path-style-resume');
        await dormir(250);
        const ouvert = await mesurer(s);
        exiger(ouvert.ouvert === 'true' && ouvert.pastilles === 23, 'le bouton ouvre toutes les pastilles', `${ouvert.pastilles} pastilles`);
        exiger(!ouvert.deborde, 'ouvertes, elles ne débordent pas en largeur');
        await s.page.screenshot({ path: `tools/tmp/carte-tel-${hauteur}-ouvert.png` });

        // On choisit un monde : le décor change, et le tiroir se referme.
        await s.page.click('.path-style-groupe--mondes .path-style-btn:nth-child(3)');
        await dormir(900);
        const apres = await mesurer(s);
        exiger(apres.pastilles === 0 && apres.ouvert === 'false', 'choisir un décor referme le tiroir', `${apres.pastilles} pastille(s) visibles`);
        exiger(apres.decor && apres.decor !== avant.decor, 'et le bouton montre le décor choisi', `« ${avant.decor} » → « ${apres.decor} »`);
        await s.page.screenshot({ path: `tools/tmp/carte-tel-${hauteur}-choisi.png` });

        exiger(s.erreurs.length === 0, 'erreurs de page : 0', s.erreurs.slice(0, 2).join(' | '));
        exiger(s.fenetresNatives.length === 0, 'aucune fenêtre native');
    } finally { await s.fermer(); }
}

console.log('── Sur un grand écran, 1280 × 800 : rien ne change');
{
    const s = await ouvrirSonde({ largeur: 1280, hauteur: 800 });
    try {
        await ouvrirLaCarte(s);
        const m = await mesurer(s);
        exiger(m.bouton === 0, 'pas de bouton « Décor »');
        exiger(m.pastilles === 23, 'les vingt-trois pastilles sont à plat, comme avant', `${m.pastilles}`);
        exiger(m.habillage && m.habillage.h <= 60, 'sur une seule ligne', `${m.habillage && m.habillage.h} px`);
        await s.page.screenshot({ path: 'tools/tmp/carte-grand-ecran.png' });
        exiger(s.erreurs.length === 0, 'erreurs de page : 0');
    } finally { await s.fermer(); }
}

console.log(echecs.length ? `\nÉCHEC : ${echecs.length}\n  ${echecs.join('\n  ')}` : '\nTOUT PASSE.');
process.exitCode = echecs.length ? 1 : 0;

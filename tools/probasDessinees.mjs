// LES PROBABILITÉS À DEUX ÉPREUVES, DESSINÉES — mesurées en jouant.
//
//   node tools/probasDessinees.mjs
//
// Remarque 120 (Rémy, 8 décembre) : « Pour probabilités deux épreuves,
// illustre avec un arbre par exemple pour le lancer de deux dés ou un tableau,
// car c'est pas évident ». Pour chaque marche, au téléphone et au poste :
//   · « Valider » reste dans l'écran (pas plus bas qu'avant les dessins) ;
//   · l'outil gratuit (le tableau, l'arbre) s'ouvre et se ferme ;
//   · chaque indice apporte son dessin, et le second y colore ce qu'il faut :
//     les cases de la somme, la diagonale des doubles, le chemin cherché ;
//   · aucune fraction d'un arbre n'en chevauche une autre, rien ne sort du
//     dessin.
// Photos : tools/tmp/pd-*.png

import { ouvrirSonde } from './sonde.mjs';

const dormir = (ms) => new Promise(r => setTimeout(r, ms));
const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};

// « VALIDER » DANS L'ÉCRAN. Pas « pas plus bas qu'avant » : chaque marche
// tire une situation au hasard, et un énoncé plus long descend le pavé — la
// comparaison d'avant mesurait l'énoncé, pas la retouche. Les tirages avec et
// sans remise finissaient déjà sous le bord d'un téléphone AVANT ce lot (le
// dessin du sac, 1 026 à 1 058 px) : ils ne reçoivent ni outil ni dessin dans
// l'énoncé, ce que la sonde vérifie à la place.
const DEJA_SOUS_LE_BORD = ['avec-remise', 'sans-remise'];

/** Le dessin d'un indice, relevé dans la carte. */
const dessinDeLIndice = (s) => s.page.evaluate(() => {
    const svg = document.querySelector('.fb-card .hint-schema svg, .hint-schema svg');
    if (!svg) return null;
    const vb = svg.viewBox.baseVal;
    const fr = [...svg.querySelectorAll('.pdx-frac rect')].map(r => r.getBBox());
    let chevauchements = 0;
    for (let a = 0; a < fr.length; a++) for (let b = a + 1; b < fr.length; b++) {
        const A = fr[a], B = fr[b];
        if (A.x < B.x + B.width - 0.5 && B.x < A.x + A.width - 0.5
            && A.y < B.y + B.height - 0.5 && B.y < A.y + A.height - 0.5) chevauchements++;
    }
    // EN COORDONNÉES D'ÉCRAN, et non par `getBBox` : celui-ci ignore la
    // rotation du libellé « 1ᵉʳ dé », qu'il croyait à −8, hors du dessin.
    const cadre = svg.getBoundingClientRect();
    const horsCadre = [...svg.querySelectorAll('text, rect, line')].filter(el => {
        const b = el.getBoundingClientRect();
        return b.left < cadre.left - 1 || b.top < cadre.top - 1 || b.right > cadre.right + 1 || b.bottom > cadre.bottom + 1;
    });
    const dehors = horsCadre.length;
    const quoi = horsCadre.map(el => el.textContent || el.tagName).slice(0, 3);
    return {
        sorte: svg.classList.contains('pdx-tableau') ? 'tableau' : svg.classList.contains('pdx-arbre') ? 'arbre' : '?',
        casesMarquees: svg.querySelectorAll('.pdx-case--marquee').length,
        cheminsMarques: svg.querySelectorAll('.pdx-feuille.pdx-noeud--marque').length,
        sommes: svg.querySelectorAll('.pdx-nb').length,
        fractions: fr.length, chevauchements, dehors, quoi,
        largeur: Math.round(svg.getBoundingClientRect().width)
    };
});
const demanderUnIndice = async (s) => {
    await s.page.click('#game-layer [data-hint]');
    await dormir(700);
    const d = await dessinDeLIndice(s);
    const texte = await s.page.evaluate(() => (document.querySelector('.fb-message') || {}).textContent || '');
    const fermer = await s.page.$('.fb-close');
    if (fermer) { await fermer.click(); await dormir(400); }
    return { d, texte };
};

const s = await ouvrirSonde({ largeur: 390, hauteur: 844 });
try {
    await s.identifier();
    for (const [l, h] of [[390, 844], [1366, 768]]) {
        await s.page.setViewportSize({ width: l, height: h });
        for (const m of ['deux-des', 'piece-de', 'issues', 'avec-remise', 'sans-remise', 'au-moins-un']) {
            console.log(`\n${m} (${l} × ${h}) :`);
            await s.ouvrirExercice('don-probabilites-3e', { marches: [m] });
            const q = await s.page.evaluate(() => ({
                texte: (document.querySelector('#game-layer .ap-question') || {}).textContent || '',
                bas: Math.round(document.querySelector('#game-layer [data-validate]').getBoundingClientRect().bottom),
                outil: (document.querySelector('#game-layer .np-outil-btn') || {}).textContent || ''
            }));
            if (l < 768 && DEJA_SOUS_LE_BORD.includes(m)) console.log(`  · « Valider » à ${q.bas} px (déjà sous le bord avant ce lot)`);
            else exiger(q.bas <= h, '« Valider » dans l\'écran', `${q.bas} / ${h}`);

            if (m === 'deux-des' || m === 'piece-de') {
                exiger(/tableau|arbre/i.test(q.outil), 'l\'outil gratuit est là', q.outil.trim());
                await s.page.click('#game-layer .np-outil-btn');
                await dormir(300);
                const ouvert = await s.page.evaluate(() => {
                    const p = document.querySelector('#game-layer [data-outil]');
                    return { visible: !!p && !p.hidden, dessin: !!(p && p.querySelector('.pdx-svg')),
                        vide: !!(p && !p.querySelector('.pdx-nb, .pdx-frac')) };
                });
                exiger(ouvert.visible && ouvert.dessin && ouvert.vide, 'il s\'ouvre sur un dessin VIDE (sans sommes ni probabilités)', JSON.stringify(ouvert));
                if (l === 390) await s.page.screenshot({ path: `tools/tmp/pd-${m}-outil-${l}.png` });
                await s.page.click('#game-layer [data-outil-fermer]');
                await dormir(200);
            } else {
                exiger(!q.outil, 'pas d\'outil ici', q.outil);
            }

            const i1 = await demanderUnIndice(s);
            exiger(i1.d && i1.d.dehors === 0 && i1.d.chevauchements === 0,
                'le premier indice a son dessin, lisible', JSON.stringify(i1.d));
            await s.page.screenshot({ path: `tools/tmp/pd-${m}-indice-${l}.png` });
            if (m === 'issues') continue;
            const i2 = await demanderUnIndice(s);
            const d2 = i2.d || {};
            if (m === 'deux-des') {
                const somme = (q.texte.match(/égale à (\d+)/) || [])[1];
                const attendu = somme ? 6 - Math.abs(7 - Number(somme)) : 6;
                exiger(d2.casesMarquees === attendu, `le second indice colore ${attendu} case(s)`,
                    `${d2.casesMarquees}${somme ? ` pour la somme ${somme}` : ' (les doubles)'}`);
            } else {
                exiger(d2.cheminsMarques >= 1 && d2.chevauchements === 0, 'le second indice colore le chemin cherché',
                    JSON.stringify(d2));
            }
        }
    }
    exiger(!s.erreurs.length, 'erreurs de page : 0', s.erreurs.join(' | '));
    exiger(!s.fenetresNatives.length, 'aucune fenêtre native');
} finally {
    await s.fermer();
}
if (echecs.length) { console.log(`\nÉCHEC : ${echecs.length}`); process.exit(1); }
console.log('\nLES DEUX ÉPREUVES SONT DESSINÉES.');

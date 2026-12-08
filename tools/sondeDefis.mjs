// TROIS DÉFIS DE LOGIQUE, TELS QU'UN ÉLÈVE LES VOIT (remarque 135, jeux 13 à 15).
//
//   node tools/sondeDefis.mjs <tour|grenouilles|parking> [largeur hauteur]
//
// La Tour de Hanoï, les Grenouilles, le Parking : trois puzzles posés sur la
// page blanche. Elle photographie le plateau, demande « le bon coup » et le
// joue, et elle exige : un plateau qui a sa matière (la couleur dominante de
// la photo n'est plus le blanc ni le gris de la page), un coup joué qui
// change le compte, rien qui déborde. Photos : tools/tmp/<jeu>-<largeur>-*.png

import { ouvrirSonde, couleursDe } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const [JEU = 'tour', L = '1280', H = '800'] = process.argv.slice(2);
const largeur = Number(L), hauteur = Number(H);
const DEF = {
    tour: { exo: 'defi-tour-brahma', plateau: '.tb-socle', compte: '.tb-compte' },
    grenouilles: { exo: 'defi-grenouilles', plateau: '.gr-ruban', compte: '.gr-compte' },
    parking: { exo: 'defi-parking', plateau: '.pk-plateau', compte: '.pk-compte' },
}[JEU];
const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};
const nom = (q) => `tools/tmp/${JEU}-${largeur}-${q}.png`;

const s = await ouvrirSonde({ largeur, hauteur });
try {
    await s.identifier();
    const rate = await s.ouvrirExercice(DEF.exo, {}, { questions: 1 });
    exiger(!rate, `${JEU} s'ouvre`, rate || '');
    await s.doitExister(`#game-layer ${DEF.plateau}`, 'le plateau');
    await dormir(600);
    await s.photo(`#game-layer ${DEF.plateau}`, nom('plateau'), 0);
    const teintes = couleursDe(nom('plateau')).slice(0, 3).map((h) => h.c);
    const pale = (c) => Math.min(...c) > 200 && Math.max(...c) - Math.min(...c) < 25;
    const grisBleu = (c) => c[2] > c[0] && Math.max(...c) - Math.min(...c) < 60 && c[0] > 110;
    exiger(!pale(teintes[0]) && !grisBleu(teintes[0]), 'le plateau a sa matière (ni le blanc ni le gris-bleu de la page)',
        teintes.map((c) => `rgb(${c.join(', ')})`).join(' · '));

    const compte = async () => s.page.evaluate((sel) => document.querySelector(`#game-layer ${sel}`)?.textContent.replace(/\s+/g, ' ').trim() || '', DEF.compte);
    const avant = await compte();
    // LE BON COUP : l'indice montre la pièce à jouer ; on la touche, puis on
    // touche la case montrée — ou, pour la tour, le conduit montré.
    const indice = s.page.locator('#game-layer button', { hasText: /bon (coup|saut)/i }).first();
    if (await indice.count()) {
        await indice.click();
        await dormir(400);
        const montres = s.page.locator('#game-layer [class*="--montre"]');
        const n = await montres.count();
        for (let i = 0; i < n; i++) { await montres.nth(i).click(); await dormir(300); }
        // LA TOUR NE MONTRE RIEN : son indice est une PHRASE (« Joue la boule
        // 1 du conduit gauche vers droite »). Sans la lire, la sonde ne
        // jouait aucun coup — 0 → 0, sur l'ancien code comme sur le neuf.
        if (!n && JEU === 'tour') {
            const texte = await s.page.locator('#game-layer').innerText();
            const m = /conduit (gauche|milieu|droite) vers (gauche|milieu|droite)/.exec(texte);
            const rang = { gauche: 0, milieu: 1, droite: 2 };
            if (m) for (const cote of [m[1], m[2]]) {
                await s.page.click(`#game-layer .tb-conduit[data-p="${rang[cote]}"]`);
                await dormir(300);
            }
        }
    }
    await dormir(500);
    const apres = await compte();
    exiger(apres !== avant, 'le bon coup se joue, et le compte bouge', `${avant} → ${apres}`);
    await s.photo(`#game-layer ${DEF.plateau}`, nom('coup'), 0);
    const bord = await s.page.evaluate(() => ({ page: document.documentElement.scrollWidth - innerWidth }));
    exiger(bord.page <= 0, 'rien ne déborde de la page', JSON.stringify(bord));
    exiger(!s.erreurs.length, 'erreurs de page : 0', s.erreurs.join(' | '));
    exiger(!s.fenetresNatives.length, 'aucune fenêtre native');
} finally {
    await s.fermer();
}
if (echecs.length) { console.log(`\nÉCHEC : ${echecs.length}`); process.exit(1); }
console.log(`\n${JEU.toUpperCase()} A SA MATIÈRE.`);

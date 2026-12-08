// LA CHUTE DES NOMBRES (ex-« Math Tetris »), TELLE QU'UN ÉLÈVE LA VOIT.
//
//   node tools/sondeChuteDesNombres.mjs [largeur hauteur]
//
// Rémy l'a choisie en deuxième des trente jeux à redessiner (remarque 135),
// et lui a donné son nom (remarque 136). Elle photographie l'écran d'accueil
// et une partie en cours, et elle exige :
//   · le nom de Rémy à l'accueil, sans rien qui déborde ;
//   · un puits SOMBRE (le fond est lu sur les pixels du canevas) ;
//   · chaque chiffre d'une tuile peint en blanc, cerné (un strokeText juste
//     avant), et pas plus petit que 12 px ;
//   · une pièce posée au POSER du pavé tombe et reste dans la grille ;
//   · ni erreur de page, ni fenêtre native.
// Elle passe aussi sur l'ancien dessin (tools/avantApres.mjs).
// Photos : tools/tmp/chute-<largeur>-*.png

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const [L = '1280', H = '800'] = process.argv.slice(2);
const largeur = Number(L), hauteur = Number(H);
const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};
const nom = (q) => `tools/tmp/chute-${largeur}-${q}.png`;

const s = await ouvrirSonde({ largeur, hauteur });
// CHAQUE TEXTE PEINT SUR UN CANEVAS est relevé avec sa couleur, sa police,
// et ce qui a été tracé juste avant (le contour).
await s.page.addInitScript(() => {
    window.__peint = [];
    const P = CanvasRenderingContext2D.prototype;
    const f = P.fillText, st = P.strokeText;
    let dernierContour = null;
    P.strokeText = function (t) { dernierContour = String(t); return st.apply(this, arguments); };
    P.fillText = function (t) {
        if (window.__peint.length < 5000) window.__peint.push({ t: String(t), font: this.font, couleur: String(this.fillStyle), cerne: dernierContour === String(t) });
        dernierContour = null;
        return f.apply(this, arguments);
    };
});

try {
    await s.identifier();
    const rate = await s.ouvrirExercice('calc-tetris', {}, { questions: 3 });
    exiger(!rate, 'le jeu s\'ouvre', rate || '');
    await s.doitExister('#game-layer #tetris-start-screen', 'l\'écran d\'accueil');
    await dormir(500);
    const accueil = await s.page.evaluate(() => {
        const e = document.querySelector('#game-layer #tetris-start-screen');
        const h1 = e.querySelector('h1');
        const b = e.getBoundingClientRect(), t = h1.getBoundingClientRect();
        return { titre: h1.textContent.trim(), deborde: t.left < b.left - 1 || t.right > b.right + 1 };
    });
    exiger(accueil.titre === 'LA CHUTE DES NOMBRES' && !accueil.deborde, 'l\'accueil porte le nom de Rémy, sans déborder', JSON.stringify(accueil));
    await s.photo('#game-layer #tetris-wrapper', nom('accueil'));

    // DANS UNE SÉANCE, LA PARTIE DÉMARRE SEULE : l'accueil est déjà caché
    // (mesuré : `display: none`). On ne clique « Jouer » que s'il se voit.
    if ((await s.vu('#game-layer #tetris-btn-play')).voit) await s.page.click('#game-layer #tetris-btn-play');
    await dormir(900);
    // trois pièces posées, à trois endroits, pour une partie qui a l'air d'une partie
    for (const [cote, n] of [['left', 3], ['right', 2], ['left', 0]]) {
        for (let k = 0; k < n; k++) { await s.page.dispatchEvent(`#game-layer [data-pad="${cote}"]`, 'pointerdown'); await s.page.dispatchEvent(`#game-layer [data-pad="${cote}"]`, 'pointerup'); await dormir(60); }
        await s.page.dispatchEvent('#game-layer [data-pad="chute"]', 'pointerdown');
        await s.page.dispatchEvent('#game-layer [data-pad="chute"]', 'pointerup');
        await dormir(700);
    }
    await s.page.evaluate(() => { window.__peint = []; });
    await dormir(400);
    await s.photo('#game-layer #tetris-wrapper', nom('partie'));

    const etat = await s.page.evaluate(() => {
        const c = document.querySelector('#game-layer #tetris-cvs');
        const x = c.getContext('2d');
        // un pixel du fond, en haut à droite du puits (aucune pièce n'y est encore)
        const p = x.getImageData(Math.round(c.width * 0.94), Math.round(c.height * 0.06), 1, 1).data;
        // UN PIXEL TRANSPARENT N'EST PAS UN PIXEL NOIR : l'ancien puits ne
        // peignait rien, et la page claire se voyait au travers (mesuré : 0
        // de luminance, donc « sombre », sur un plateau blanc). Sous 80 %
        // d'opacité, c'est le fond de l'élément qui se voit.
        let rgb = [p[0], p[1], p[2]];
        if (p[3] < 204) rgb = (/rgba?\((\d+), (\d+), (\d+)/.exec(getComputedStyle(c).backgroundColor) || [0, 255, 255, 255]).slice(1).map(Number);
        const lum = Math.round(0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]);
        const chiffres = window.__peint.filter((e) => /^\d$/.test(e.t));
        const tailles = chiffres.map((e) => Number(/(\d+(?:\.\d+)?)px/.exec(e.font)[1]));
        return {
            lum,
            chiffres: chiffres.length,
            blancs: chiffres.filter((e) => /^(#fff(fff)?|white|rgb\(255, 255, 255\))$/i.test(e.couleur)).length,
            cernes: chiffres.filter((e) => e.cerne).length,
            plusPetit: tailles.length ? Math.min(...tailles) : 0,
        };
    });
    exiger(etat.lum < 70, 'le puits est sombre', `luminance ${etat.lum}`);
    exiger(etat.chiffres > 0 && etat.blancs === etat.chiffres && etat.cernes === etat.chiffres,
        'chaque chiffre est peint en blanc, cerné', JSON.stringify(etat));
    exiger(etat.plusPetit >= 12, 'aucun chiffre sous 12 px', `${etat.plusPetit} px`);
    // LES PIÈCES POSÉES SONT AU FOND : sur les deux rangées du bas, des cases
    // claires. Une seule suffit — deux tuiles associées disparaissent, et la
    // première version, qui en exigeait deux, tombait sur une partie réussie.
    const fondDuPuits = await s.page.evaluate(() => {
        const c = document.querySelector('#game-layer #tetris-cvs');
        const x = c.getContext('2d'), bs = c.width / 8;
        let claires = 0;
        for (const rang of [0.6, 1.6]) for (let col = 0; col < 8; col++) {
            const p = x.getImageData(Math.round((col + 0.5) * bs), Math.round(c.height - bs * rang), 1, 1).data;
            if (p[3] > 204 && 0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2] > 90) claires++;
        }
        return claires;
    });
    exiger(fondDuPuits >= 1, 'les pièces posées au pavé sont tombées au fond', `${fondDuPuits} case(s) claire(s) sur les deux rangées du bas`);
    const bord = await s.page.evaluate(() => ({ page: document.documentElement.scrollWidth - innerWidth }));
    exiger(bord.page <= 0, 'rien ne déborde de la page', JSON.stringify(bord));
    exiger(!s.erreurs.length, 'erreurs de page : 0', s.erreurs.join(' | '));
    exiger(!s.fenetresNatives.length, 'aucune fenêtre native');
} finally {
    await s.fermer();
}
if (echecs.length) { console.log(`\nÉCHEC : ${echecs.length}`); process.exit(1); }
console.log('\nLA CHUTE DES NOMBRES SE LIT ET SE JOUE.');

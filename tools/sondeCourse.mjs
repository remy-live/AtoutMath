// LA COURSE MATHÉMATIQUE, TELLE QU'UN ÉLÈVE LA VOIT (remarque 135, jeu 10/30).
//
//   node tools/sondeCourse.mjs [largeur hauteur]
//
// La route était le fond lui-même : un crème presque blanc. Elle lit les
// PIXELS de la chaussée, entre deux voies, et elle exige une route qui se
// voit (sombre dans la campagne), des bordures rouges sur ses bords, et le
// jeu qui roule. Photos : tools/tmp/course-<largeur>-*.png

import { ouvrirSonde } from './sonde.mjs';
import { setTimeout as dormir } from 'node:timers/promises';

const [L = '1280', H = '800'] = process.argv.slice(2);
const largeur = Number(L), hauteur = Number(H);
const echecs = [];
const exiger = (vrai, quoi, detail = '') => {
    if (!vrai) echecs.push(quoi);
    console.log(`  ${vrai ? '✓' : '✗'} ${quoi}${detail ? ` — ${detail}` : ''}`);
};
const nom = (q) => `tools/tmp/course-${largeur}-${q}.png`;

const s = await ouvrirSonde({ largeur, hauteur });
try {
    await s.identifier();
    const rate = await s.ouvrirExercice('calc-course', {}, { questions: 3 });
    exiger(!rate, 'la Course s\'ouvre', rate || '');
    await s.doitExister('#game-layer #course-cvs', 'la piste');
    // LA PARTIE DÉMARRE SEULE DANS UNE SÉANCE ; sinon, on clique le départ.
    for (const sel of ['#game-layer #course-btn-start', '#game-layer [data-start]']) {
        if ((await s.page.locator(sel).count()) && (await s.vu(sel)).voit) { await s.page.click(sel); break; }
    }
    await dormir(1800);
    await s.photo('#game-layer #course-wrapper', nom('route'), 0);
    const px = await s.page.evaluate(() => {
        const c = document.querySelector('#game-layer #course-cvs');
        const g = c.getContext('2d');
        const lire = (fx, fy) => { const p = g.getImageData(Math.round(c.width * fx), Math.round(c.height * fy), 1, 1).data; return [p[0], p[1], p[2], p[3]]; };
        // entre la voie du milieu et sa voisine, à mi-hauteur : la chaussée
        // (on évite le pointillé en lisant à trois hauteurs et en gardant la plus sombre)
        // NEUF POINTS, ET L'ON GARDE LA MÉDIANE : un seul point tombait sur
        // une porte verte (mesuré), le plus sombre de trois aussi.
        const pts = [];
        for (const fx of [0.36, 0.4, 0.44]) for (const fy of [0.3, 0.5, 0.7]) pts.push(lire(fx, fy));
        const chaussee = pts.sort((a, b) => (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2]))[4];
        // les deux bords de la route : on cherche, à mi-hauteur, un pixel rouge
        // franc. SUR 48 PIXELS DE HAUT, plus d'une période du pointillé (22
        // rouges, 22 blancs) : une fenêtre de 12 tombait parfois tout entière
        // dans un blanc — 0 colonne rouge une fois sur deux, sur la même route.
        let rouges = 0;
        for (let x = 0; x < c.width; x += 2) {
            const p = g.getImageData(x, Math.round(c.height * 0.5), 1, 48).data;
            for (let k = 0; k < p.length; k += 4) if (p[k] > 180 && p[k + 1] < 80 && p[k + 2] < 80) { rouges++; break; }
        }
        return { chaussee, rouges };
    });
    const lum = (0.2126 * px.chaussee[0] + 0.7152 * px.chaussee[1] + 0.0722 * px.chaussee[2]) / 255;
    exiger(px.chaussee[3] > 200 && lum < 0.45, 'la chaussée se voit : peinte, et sombre dans la campagne', `rgba(${px.chaussee.join(', ')}) — luminance ${lum.toFixed(2)}`);
    exiger(px.rouges >= 2, 'des bordures rouges sur les bords de la route', `${px.rouges} colonne(s) rouge(s)`);
    await s.page.keyboard.press('ArrowLeft');
    await dormir(700);
    await s.photo('#game-layer #course-wrapper', nom('virage'), 0);
    const bord = await s.page.evaluate(() => ({ page: document.documentElement.scrollWidth - innerWidth }));
    exiger(bord.page <= 0, 'rien ne déborde de la page', JSON.stringify(bord));
    exiger(!s.erreurs.length, 'erreurs de page : 0', s.erreurs.join(' | '));
    exiger(!s.fenetresNatives.length, 'aucune fenêtre native');
} finally {
    await s.fermer();
}
if (echecs.length) { console.log(`\nÉCHEC : ${echecs.length}`); process.exit(1); }
console.log('\nLA COURSE A SA ROUTE.');

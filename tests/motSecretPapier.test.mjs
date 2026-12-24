// LA FICHE PDF DU MOT SECRET — remarque 260.
//
// RÉMY : « au fait la fiche pdf du mot secret n'est pas fait ». Les gestes se
// mesurent dans un navigateur ; ici on garde ce sans quoi la feuille sortirait
// fausse : chaque page tient, chaque tracé se recopie, chacun a sa feuille.

import './helpers.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dessinerSvg, ordres, matrice, couleur } from '../js/core/svgVersPdf.js';
import { pageEleve, pagesCorrige, mettreEnPage } from '../js/core/motSecret/papier.js';
import { fabriquer, PAGES } from '../js/core/motSecret/pages.js';
import { motSecretFicheGenerator as G, CHOIX_DE_PAGE } from '../js/core/generators/motSecretFiche.js';
import { getExerciseById } from '../js/data/catalog.js';
import { generateurDeFiche } from '../js/core/registry.js';
import { makeRng } from '../js/core/ids.js';
import '../js/core/activities/index.js';

/** Un jsPDF de papier : il note les ordres reçus. */
function cahier() {
    const l = [], doc = { l, GState: class { constructor(o) { Object.assign(this, o); } } };
    for (const n of ['moveTo', 'lineTo', 'curveTo', 'close', 'fill', 'stroke', 'fillStroke', 'fillEvenOdd', 'fillStrokeEvenOdd', 'setFillColor', 'setDrawColor', 'setTextColor', 'setLineWidth', 'setLineCap', 'setLineJoin', 'setLineDashPattern', 'setFont', 'setFontSize', 'text', 'setGState', 'saveGraphicsState', 'restoreGraphicsState', 'clip', 'discardPath']) doc[n] = (...a) => { l.push([n, ...a]); return doc; };
    return doc;
}
const svg = (s) => `<svg viewBox="0 0 100 200">${s}</svg>`, trace = (s) => { const d = cahier(); dessinerSvg(d, svg(s), { x: 10, y: 20, largeur: 50 }); return d.l; }, des = (l, n) => l.filter(x => x[0] === n).map(x => x.slice(1));
const proche = (a, b) => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) < 1e-6);

test('UN DESSIN À L\'ÉCHELLE ET À SA PLACE : cent points font cinquante millimètres', () => {
    const l = trace('<g transform="translate(20 40) scale(2)"><rect x="0" y="0" width="10" height="5" fill="#ff8800"/></g>');
    // le premier « M » est celui du cadre qui rogne ; le rectangle vient ensuite.
    assert.ok(proche(des(l, 'moveTo')[1], [20, 40]), JSON.stringify(des(l, 'moveTo')));
    assert.ok(proche(des(l, 'lineTo')[3], [30, 40]) && proche(des(l, 'lineTo')[4], [30, 45]));
    assert.deepEqual(des(l, 'setFillColor'), [[255, 136, 0]]);
    assert.equal(des(l, 'clip').length, 1, 'rien ne dépasse le cadre'); assert.equal(des(l, 'restoreGraphicsState').length, 1);
});

test('LES TRACÉS : drapeaux d\'arc collés, relatifs, courbes abrégées', () => {
    // « 01.123 » : deux drapeaux et un nombre. Lu autrement, l'araignée perdait ses pattes.
    const a = ordres('M10 10a5 5 0 01.123.456'); assert.equal(a.length, 2); assert.ok(proche(a[1].slice(5), [10.123, 10.456]));
    assert.deepEqual(ordres('m5 5h10v10H5z').map(o => o[0]).join(''), 'MLLLZ');
    assert.ok(proche(ordres('M0 0Q3 6 6 0T12 0').at(-1).slice(1), [8, -4, 10, -4, 12, 0]), 'T reprend la tangente');
    assert.ok(proche(matrice('rotate(90 10 0)'), [0, 1, -1, 0, 10, -10]));
    assert.deepEqual(couleur('#1a2'), [17, 170, 34]); assert.equal(couleur('none'), null); assert.throws(() => couleur('bleu'), /inconnue/);
    assert.throws(() => ordres('M0 0X3'), /commande|illisible/);
});

test('UN TEXTE GARDE SA TAILLE, SA PLACE ET SA GRAISSE ; une opacité se pose et se retire', () => {
    const l = trace('<g opacity=".5"><text x="50" y="100" font-size="20" font-weight="800" text-anchor="middle" fill="#fff">L&amp;M</text></g><circle cx="5" cy="5" r="2" fill="#000"/>');
    const [t, x, y, o] = des(l, 'text')[0]; assert.equal(t, 'L&M'); assert.ok(proche([x, y], [35, 70])); assert.equal(o.align, 'center');
    assert.ok(Math.abs(des(l, 'setFontSize')[0][0] - 10 * 72 / 25.4) < 1e-6); assert.deepEqual(des(l, 'setFont')[0], ['helvetica', 'bold']);
    assert.deepEqual(des(l, 'setGState').map(([g]) => g.opacity), [.5, 1]);
});

test('LES CINQUANTE PAGES TIENNENT SUR LA FEUILLE, et se recopient sans une faute', () => {
    for (const p of PAGES) {
        const P = fabriquer(p.n, 'papier'), B = mettreEnPage(P); assert.ok(B, `page ${p.n}`);
        for (const b of B) assert.ok(b.y >= 0 && b.y + b.h <= 1185.5 && b.x + b.w <= 979, `page ${p.n} : un panneau sort de la feuille`);
        const s = pageEleve(P, 3), d = cahier(); dessinerSvg(d, s, { x: 0, y: 0, largeur: 210 });
        const dits = des(d.l, 'text').map(x => x[0]); assert.ok(dits.includes(p.titre) && dits.includes('feuille'), p.titre);
        // (les cases que l'élève remplit sont des textes VIDES : rien à recopier)
        assert.deepEqual(dits, [...s.matchAll(/<text[^>]*>([^<]+)<\/text>/g)].map(m => m[1].replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(n))), `page ${p.n} : un texte s'est perdu`);
        for (const c of d.l) for (const v of c.slice(1)) assert.ok(typeof v !== 'number' || Number.isFinite(v), `page ${p.n} : ${c[0]} reçoit ${v}`);
    }
    assert.ok(!/feuille/.test(pageEleve(fabriquer(1, 'x'))), 'seule, une feuille n\'a pas de numéro');
});

test('LES CORRIGÉS SE GROUPENT, dans l\'ordre, et portent le mot et le numéro', () => {
    const l = Array.from({ length: 30 }, (_, i) => fabriquer(5, `e${i}`, 'CAHIER')), pages = pagesCorrige(l);
    assert.ok(pages.length <= 10, `${pages.length} feuilles pour trente corrigés`);
    const tout = pages.join(''); for (let i = 1; i <= 30; i++) assert.ok(tout.includes(`feuille ${i}<`), `feuille ${i}`);
    assert.ok(tout.indexOf('feuille 2<') < tout.indexOf('feuille 30<')); assert.ok(!pagesCorrige([l[0]])[0].includes('feuille'));
});

test('TRENTE FEUILLES DE LA MÊME PAGE, trente jeux de nombres ; au hasard, des pages différentes', () => {
    const tirer = (params, n) => { const l = []; for (let i = 0; i < n; i++) l.push(G.generate(params, { rng: makeRng(), index: i, themesExclus: l.map(x => x.meta.theme) })); return l; };
    const meme = tirer({ page: '12' }, 30).map(x => x.meta.motSecret); assert.ok(meme.every(m => m.page === 12)); assert.equal(new Set(meme.map(m => m.graine)).size, 30);
    const quatre = PAGES.filter(p => p.niveau === 4).length, l = tirer({ page: 'niveau-4' }, quatre); assert.equal(new Set(l.map(x => x.meta.motSecret.page)).size, quatre); assert.ok(l.every(x => PAGES.find(p => p.n === x.meta.motSecret.page).niveau === 4));
    assert.equal(tirer({ page: '3', mot: 'forêt !' }, 1)[0].answer, 'FORET'); assert.equal(tirer({ page: '3', mot: 'ok' }, 1)[0].answer, PAGES[2].mot);
    assert.equal(CHOIX_DE_PAGE.length, 54);
});

test('L\'EXERCICE A SA FICHE, une page debout, et la police qu\'elle emploie', () => {
    const exo = getExerciseById('logi-mot-secret'); assert.equal(exo.printable, 'mot-secret'); assert.equal(generateurDeFiche(exo).id, G.id);
    const src = readFileSync(new URL('../js/ui/fiches/motSecret.js', import.meta.url), 'utf8'); assert.match(src, /pleinePage: true, portrait: true, plusieursPages: true, pagesMax: 35/); assert.match(src, /parDefaut: 1/, 'un parcours en imprimerait six');
    for (const g of [600, 700, 800]) { const f = new URL(`../vendor/outfit/outfit-${g}.ttf`, import.meta.url); assert.ok(existsSync(f)); assert.equal(readFileSync(f).readUInt32BE(0), 0x00010000, 'une vraie police TrueType'); }
    for (const p of exo.paramSchema.filter(x => ['guide', 'aide'].includes(x.id))) assert.equal(p.papier, false, `« ${p.label} » n'a pas de sens sur papier`);
});

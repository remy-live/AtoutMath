// LES SOLIDES QUI TOURNENT : la section est CALCULÉE, et les arêtes cachées
// le sont vraiment, à tout angle.
//
// Rémy, 15 décembre : « Pour les sections ce serait bien d'avoir des animations
// 3D avec rotation autour. » Un dessin qui tourne est un dessin qu'on regarde
// sous TOUS les angles : une arête mal classée à un angle sur douze se verrait
// clignoter. On ne peut pas regarder trois cents images à chaque version ; on
// mesure ce qui doit tenir sur toutes.

import test from 'node:test';
import assert from 'node:assert/strict';
import { modeleDe, rendreSolide } from '../js/core/solides3d.js';
import { sectionsSolidesGenerator, recetteSection, tirerSection } from '../js/core/generators/sectionsSolides.js';
import { makeRng } from '../js/core/ids.js';

/** Aire d'un polygone 3D plan (formule du vecteur aire). */
function aire(pts) {
    let s = [0, 0, 0];
    for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        s = [s[0] + p[1] * q[2] - p[2] * q[1], s[1] + p[2] * q[0] - p[0] * q[2], s[2] + p[0] * q[1] - p[1] * q[0]];
    }
    return Math.hypot(...s) / 2;
}

/** Les segments d'un tracé, pleins ou pointillés (repérés par la couleur et le tiret). */
function segments(svg, pointille) {
    const re = /<path d="([^"]*)" stroke="currentColor" stroke-width="[\d.]+"( stroke-dasharray)?/g;
    let n = 0, m;
    while ((m = re.exec(svg))) if (Boolean(m[2]) === pointille) n += (m[1].match(/M/g) || []).length;
    return n;
}

test('LA SECTION D\'UN PAVÉ PARALLÈLE À UNE FACE A L\'AIRE DE CETTE FACE', () => {
    const avant = modeleDe({ solide: 'pave', L: 12, l: 3, h: 5, plan: { axe: 'z', a: 0 } });
    assert.equal(avant.section.length, 4);
    assert.ok(Math.abs(aire(avant.section) - 60) < 1e-9, `aire ${aire(avant.section)}`);
    const dessus = modeleDe({ solide: 'pave', L: 12, l: 3, h: 5, plan: { axe: 'y', a: 2.5 } });
    assert.ok(Math.abs(aire(dessus.section) - 36) < 1e-9);
});

test('UN CYLINDRE COUPÉ PARALLÈLEMENT À SON AXE DONNE LE RECTANGLE DE PYTHAGORE', () => {
    // R = 13, à 5 cm de l'axe : demi-largeur 12. Le cylindre est un prisme à
    // 48 côtés, d'où la tolérance d'un pour cent.
    const m = modeleDe({ solide: 'cylindre', R: 13, H: 10, plan: { axe: 'x', a: 5 } });
    assert.equal(m.section.length, 4);
    const zs = m.section.map(p => p[2]);
    const largeur = Math.max(...zs) - Math.min(...zs);
    assert.ok(Math.abs(largeur - 24) / 24 < 0.01, `largeur ${largeur}`);
});

test('LA COUPE D\'UN CÔNE EST UNE RÉDUCTION DE RAPPORT « DISTANCE AU SOMMET ÷ HAUTEUR »', () => {
    // Hauteur 12, rayon 8, à 3 cm du sommet : rayon 2.
    const m = modeleDe({ solide: 'cone', R: 8, H: 12, plan: { axe: 'y', a: 9 } });
    const r = Math.max(...m.section.map(p => Math.hypot(p[0], p[2])));
    assert.ok(Math.abs(r - 2) < 1e-9, `rayon ${r}`);
});

test('UN PAVÉ VU EN BIAIS A TROIS ARÊTES CACHÉES ET NEUF VUES, SOUS TOUS LES ANGLES', () => {
    // Les quatre angles où une face se présente par la tranche sont évités :
    // là, une face n'est ni vue ni cachée, et le compte est légitimement autre.
    const recette = { solide: 'pave', L: 10, l: 6, h: 7 };
    for (let k = 0; k < 36; k++) {
        const angle = (k + 0.5) * (2 * Math.PI / 36);
        const svg = rendreSolide(recette, angle);
        assert.equal(segments(svg, true), 3, `angle ${angle.toFixed(2)} : cachées`);
        assert.equal(segments(svg, false), 9, `angle ${angle.toFixed(2)} : vues`);
    }
});

test('UN CYLINDRE N\'A QUE DEUX GÉNÉRATRICES DESSINÉES : SA SILHOUETTE', () => {
    // Ses 48 facettes ont 48 arêtes de flanc. N'en tracer que deux — celles du
    // bord — est ce qui fait un cylindre et pas une cage.
    const svg = rendreSolide({ solide: 'cylindre', R: 5, H: 10 }, 0.7);
    const vues = segments(svg, false), cachees = segments(svg, true);
    // 48 + 48 arêtes des deux bases, plus 2 génératrices.
    assert.equal(vues + cachees, 98);
});

test('LES SECTIONS DE L\'EXERCICE SONT DES SOLIDES QUI TOURNENT, ET LEUR COUPE EXISTE', () => {
    for (const { id } of [{ id: 'forme' }, { id: 'pave' }, { id: 'reduction' }, { id: 'cylindre' }, { id: 'boule' }]) {
        for (let k = 0; k < 12; k++) {
            const t = tirerSection(makeRng(`s3d-${id}-${k}`), id);
            const r = recetteSection(t);
            assert.ok(r, `${id} : pas de recette pour ${JSON.stringify(t)}`);
            const m = modeleDe(r);
            if (!m.boule) assert.ok(m.section.length >= 3, `${id} : le plan ne coupe pas ${JSON.stringify(r)}`);
        }
        const it = sectionsSolidesGenerator.generate({ marches: [id] }, { rng: makeRng(`gen-${id}`), index: 0, total: 1 });
        const m = it.prompt.html.match(/data-solide3d='([^']*)'/);
        assert.ok(m, `${id} : pas de solide qui tourne dans l'énoncé`);
        assert.doesNotThrow(() => JSON.parse(m[1]));
    }
});

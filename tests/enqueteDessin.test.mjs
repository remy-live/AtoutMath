// LES DESSINS DE L'ENQUÊTE — 13 décembre, le plan en volume.
//
// Rémy : « améliore les graphismes », puis « donne un peu un effet de volume ».
//
// CE QUE CETTE ÉPREUVE GARDE, et chaque ligne ferme un défaut qui ne se verrait
// QUE sur un écran, un jour, par hasard :
//
//   · TOUT CE QUE LE CATALOGUE NOMME A UN DESSIN — chaque meuble, chaque sol,
//     chaque visage. Un meuble ajouté demain sans dessin ferait jeter le plan
//     entier, et personne ne le saurait avant de l'ouvrir.
//   · DEUX PIÈCES VOISINES N'ONT JAMAIS LE MÊME SOL : deux carrelages jaunes
//     qui se touchent, c'est une seule pièce à l'œil.
//   · LE PLAN DESSINE CE QUE LA SCÈNE DÉCLARE : un meuble, une étiquette par
//     pièce, une porte entre deux pièces voisines, et rien d'« undefined ».

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SCENES, MEUBLES, PRENOMS, genererEnquete } from '../js/core/enquete.js';
import {
    SOLS, VISAGES, MEUBLES_DESSINES, planSvg, meubleSvg, portraitSvg, pionSvg,
    portesDuPlan, caseDeLEtiquette, teinteDuLieu
} from '../js/core/enqueteDessin.js';

test('TOUT CE QUE LE CATALOGUE NOMME A UN DESSIN', () => {
    for (const m of Object.keys(MEUBLES)) {
        assert.ok(MEUBLES_DESSINES.includes(m), `le meuble « ${m} » n'a pas de dessin`);
        assert.match(meubleSvg(m, 40), /<svg[\s\S]+<\/svg>/);
    }
    for (const sc of SCENES) {
        for (const nom of Object.values(sc.lieux)) {
            assert.ok(SOLS[nom], `${sc.id} : « ${nom} » n'a pas de sol`);
            assert.notEqual(teinteDuLieu(nom), '#e9eef5');
        }
    }
    for (const nom of PRENOMS) {
        assert.ok(VISAGES[nom], `« ${nom} » n'a pas de visage`);
        assert.ok(portraitSvg(nom).includes(nom));
        assert.ok(pionSvg(nom).includes('clip-path'));
    }
});

test('DEUX PIÈCES VOISINES N\'ONT JAMAIS LE MÊME SOL', () => {
    for (const sc of SCENES) {
        const n = sc.taille;
        for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
            for (const [r2, c2] of [[r, c + 1], [r + 1, c]]) {
                if (r2 >= n || c2 >= n) continue;
                const a = sc.plan[r][c], b = sc.plan[r2][c2];
                if (a === b) continue;
                assert.notEqual(SOLS[sc.lieux[a]], SOLS[sc.lieux[b]],
                    `${sc.id} : ${sc.lieux[a]} et ${sc.lieux[b]} ont le même sol`);
            }
        }
    }
});

test('LE PLAN DESSINE CE QUE LA SCÈNE DÉCLARE', () => {
    for (const sc of SCENES) {
        const svg = planSvg(sc);
        assert.equal((svg.match(/data-meuble="/g) || []).length, sc.meubles.length, sc.id);
        assert.equal((svg.match(/data-etiquette="/g) || []).length, Object.keys(sc.lieux).length, sc.id);
        assert.equal((svg.match(/data-fenetre="/g) || []).length, sc.fenetres.length, sc.id);
        assert.ok(!/undefined|NaN/.test(svg), `${sc.id} : « undefined » ou « NaN » dans le plan`);
        assert.ok(!svg.includes('data-objet'), `${sc.id} : l'objet se montre avant d'être trouvé`);
    }
});

test('UNE PORTE ENTRE DEUX PIÈCES VOISINES, et jamais dehors', () => {
    for (const sc of SCENES) {
        const dehors = new Set(sc.dehors || []);
        const paires = new Set();
        const n = sc.taille;
        for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
            for (const [r2, c2] of [[r, c + 1], [r + 1, c]]) {
                if (r2 >= n || c2 >= n) continue;
                const a = sc.plan[r][c], b = sc.plan[r2][c2];
                if (a !== b && !(dehors.has(a) && dehors.has(b))) paires.add([a, b].sort().join(''));
            }
        }
        assert.equal(portesDuPlan(sc).length, paires.size, `${sc.id} : portes`);
    }
});

test('LE NOM D\'UNE PIÈCE TOMBE DANS LA PIÈCE', () => {
    for (const sc of SCENES) {
        for (const L of Object.keys(sc.lieux)) {
            const p = caseDeLEtiquette(sc, L);
            assert.equal(sc.plan[p.r][p.c], L, `${sc.id} : ${sc.lieux[L]}`);
        }
    }
});

test('UNE FOIS TROUVÉ, L\'OBJET SE DESSINE ET SA PIÈCE S\'ENTOURE', () => {
    const e = genererEnquete({ niveau: 2, seed: 'dessin' });
    const svg = planSvg(e.scene, { surligner: e.lieuDeLObjet, objet: e.caseObjet });
    assert.ok(svg.includes('data-objet'));
    assert.ok(/stroke="#ea580c"/.test(svg));
});

test('AUCUN MEUBLE NE DÉPASSE LE HAUT DE SA CASE, où le mur le couvrirait', () => {
    // Rémy, sur une capture : « l'arbre est caché sous le buisson en haut ».
    // Sa couronne montait jusqu'au bord de la case ; dans un coin du plan, la
    // haie, dessinée par-dessus les meubles, la mangeait. Un mur intérieur
    // déborde de 7 unités dans la case, une haie de 9 : on garde 8.
    for (const m of MEUBLES_DESSINES) {
        const svg = meubleSvg(m, 100);
        const hauts = [
            ...[...svg.matchAll(/<circle cx="[^"]+" cy="([-\d.]+)" r="([\d.]+)"/g)].map(x => +x[1] - +x[2]),
            ...[...svg.matchAll(/<ellipse cx="[^"]+" cy="([-\d.]+)" rx="[\d.]+" ry="([\d.]+)"/g)].map(x => +x[1] - +x[2]),
            ...[...svg.matchAll(/<rect x="[^"]+" y="([-\d.]+)"/g)].map(x => +x[1]).filter(y => y > -6)
        ];
        const plusHaut = Math.min(...hauts);
        assert.ok(plusHaut >= 8, `${m} monte jusqu'à ${plusHaut} (le bord de la case est à 0)`);
    }
});

test('LES MEUBLES SE DESSINENT APRÈS LES MURS : un meuble contre un mur est devant lui', () => {
    // Rémy : « la bordure cache le décor, par exemple le sapin : il faut que le
    // sapin soit au-dessus, le mur est derrière ». Le dessus d'un mur est peint
    // en #f6f0e5, celui d'une haie en #73b04f ; aucun meuble ne doit venir
    // AVANT le dernier de ces traits dans le SVG.
    for (const sc of SCENES) {
        const svg = planSvg(sc);
        const dernierMur = Math.max(svg.lastIndexOf('stroke="#f6f0e5"'), svg.lastIndexOf('stroke="#73b04f"'));
        assert.ok(dernierMur > 0, sc.id);
        assert.ok(svg.indexOf('data-meuble=') > dernierMur, `${sc.id} : un meuble est peint sous un mur`);
    }
});

test('UN NOM DE PIÈCE N\'EST JAMAIS ÉCRASÉ À MOINS DE 80 % DE SA LARGEUR', () => {
    // Rémy, 14 décembre : « les dessins ne sont pas très clairs et un peu
    // brouillons ». « la salle de musique », tassée dans une seule case au bord
    // du plan, tombait à la moitié de sa largeur. Un nom long cherche
    // maintenant deux cases libres côte à côte, et sinon passe sur deux lignes.
    for (const sc of SCENES) {
        const svg = planSvg(sc);
        for (const [, fs, long, mot] of svg.matchAll(/<text [^>]*font-size="([\d.]+)"[^>]*textLength="([\d.]+)"[^>]*>([^<]+)<\/text>/g)) {
            const naturel = mot.length * 7 * fs / 12 + 6;
            assert.ok(+long >= 0.8 * naturel, `${sc.id} : « ${mot} » écrasé à ${Math.round(100 * long / naturel)} %`);
        }
    }
});

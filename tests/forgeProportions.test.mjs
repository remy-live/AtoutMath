// LA FORGE DES PROPORTIONS — ce que les règles garantissent.
//
// Maquette validée par Rémy (tools/tmp/maquette-4-forge.png) ; règles :
// js/core/forgeProportions.js, écran : js/games/forgeProportionsMoteur.js.
//
// Ce qu'on garde ici, sur des centaines de tirages par niveau :
//   · chaque valeur attendue est EXACTE — un dixième entier, jamais un
//     flottant qui s'afficherait « 2,9999 » ;
//   · le tableau est bien proportionnel (produits en croix égaux) ;
//   · chaque niveau fait SON geste et pas celui d'un autre ;
//   · la virgule est française, et l'explication refait le calcul juste.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import {
    NIVEAUX_FORGE, tirerCommande, casesARemplir, attendu, verifierCase, verifierFleche,
    ecrireDecimal, lireNombre, vautDixiemes, enDixiemes, lireOperation, appliquer, textes
} from '../js/core/forgeProportions.js';
import { makeRng } from '../js/core/ids.js';

const lire = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const TIRAGES = 400;

function tirages(niveau) {
    const rng = makeRng(`forge-${niveau}`);
    const out = [];
    for (let k = 0; k < TIRAGES; k++) out.push(tirerCommande(() => rng.next(), niveau));
    return out;
}

test('toutes les valeurs attendues sont des dixièmes ENTIERS, et le tableau est proportionnel', () => {
    for (const niveau of Object.keys(NIVEAUX_FORGE)) {
        for (const c of tirages(niveau)) {
            const r = c.recette;
            const quoi = `${niveau} ${JSON.stringify(c.chemin)} ${JSON.stringify(r)}`;
            for (const n of Object.values(r)) assert.ok(Number.isInteger(n) && n > 0, `recette ${quoi}`);
            for (const col of c.colonnes) {
                for (const l of ['boucliers', 'lingots', 'clous']) {
                    assert.ok(Number.isInteger(col[l]) && col[l] > 0, `${l} ${quoi} : ${col[l]}`);
                    // produits en croix avec la recette : col × B = recette × colB
                    assert.equal(col[l] * r.boucliers * 10, r[l] * 10 * col.boucliers, `proportion ${quoi}`);
                }
            }
            // La première colonne EST la recette, la dernière la commande.
            assert.deepEqual(c.colonnes[0], { boucliers: r.boucliers * 10, lingots: r.lingots * 10, clous: r.clous * 10 });
            assert.equal(c.colonnes.at(-1).boucliers, c.commande * 10, quoi);
            // Chaque flèche transforme EXACTEMENT les trois lignes de sa colonne.
            c.pas.forEach((p, j) => {
                for (const l of ['boucliers', 'lingots', 'clous']) {
                    assert.equal(appliquer(c.colonnes[j][l], p.op, p.facteur), c.colonnes[j + 1][l], `pas ${j} ${l} ${quoi}`);
                }
            });
            if (c.coefficients) {
                for (const l of ['lingots', 'clous']) {
                    const k = c.coefficients[l];
                    for (const col of c.colonnes) assert.equal(col.boucliers * k, col[l] * 10, `coef ${l} ${quoi}`);
                }
            }
            // Chaque case à remplir accepte sa propre écriture, et elle seule.
            for (const cas of casesARemplir(c)) {
                const v = attendu(c, cas);
                assert.equal(verifierCase(c, cas, ecrireDecimal(v)).juste, true, `case ${JSON.stringify(cas)} ${quoi}`);
                assert.equal(verifierCase(c, cas, ecrireDecimal(v + 10)).juste, false);
            }
        }
    }
});

test('hors coefficient, tout est ENTIER — les colonnes intermédiaires comprises', () => {
    for (const niveau of ['multiple', 'unite', 'intermediaire']) {
        for (const c of tirages(niveau)) {
            for (const col of c.colonnes) {
                for (const v of Object.values(col)) assert.equal(v % 10, 0, `${niveau} ${JSON.stringify(c.colonnes)}`);
            }
            for (const p of c.pas) assert.equal(p.facteur % 10, 0, `${niveau} flèche ${JSON.stringify(p)}`);
        }
    }
});

test('chaque niveau fait SON geste', () => {
    for (const c of tirages('multiple')) {
        assert.equal(c.chemin.length, 2);
        assert.equal(c.commande % c.recette.boucliers, 0);
        assert.ok(c.commande / c.recette.boucliers >= 2 && c.commande / c.recette.boucliers <= 5);
        assert.equal(c.pas[0].op, '×');
    }
    for (const c of tirages('unite')) {
        assert.deepEqual(c.chemin.slice(1, 2), [1], 'on passe par UN bouclier');
        assert.notEqual(c.commande % c.recette.boucliers, 0, 'la commande n\'est pas un multiple');
        assert.deepEqual(c.pas.map((p) => p.op), ['÷', '×']);
    }
    for (const c of tirages('intermediaire')) {
        const [B, g, N] = c.chemin;
        assert.ok(g > 1 && g < B && B % g === 0 && N % g === 0 && N % B !== 0 && N !== g, JSON.stringify(c.chemin));
        assert.deepEqual(c.pas.map((p) => p.op), ['÷', '×']);
    }
    let decimaux = 0;
    for (const c of tirages('coefficient')) {
        assert.equal(c.chemin.length, 2);
        assert.equal(c.pas.length, 0, 'pas de flèche entre colonnes au niveau coefficient');
        assert.notEqual(c.commande % c.recette.boucliers, 0);
        for (const k of Object.values(c.coefficients)) if (k % 10) decimaux++;
        // On ne forge pas un demi-clou : la commande tombe sur des entiers.
        for (const v of Object.values(c.colonnes.at(-1))) assert.equal(v % 10, 0);
    }
    assert.equal(decimaux, TIRAGES * 2, 'chaque coefficient est un vrai décimal');
});

test('les nombres s\'écrivent et se lisent à la française, sans flottant', () => {
    assert.equal(ecrireDecimal(15), '1,5');
    assert.equal(ecrireDecimal(90), '9');
    assert.equal(ecrireDecimal(5), '0,5');
    assert.equal(ecrireDecimal(1205), '120,5');
    assert.deepEqual(lireNombre('1,5'), { num: 15, puissance: 1 });
    assert.equal(lireNombre('1,5,2'), null);
    assert.equal(lireNombre('abc'), null);
    assert.equal(vautDixiemes('1,50', 15), true);
    assert.equal(vautDixiemes('1.5', 15), true, 'le point d\'un clavier d\'ordinateur');
    assert.equal(vautDixiemes('1,55', 15), false);
    assert.equal(enDixiemes('1,55'), null);
    assert.equal(enDixiemes('0,3') * 3, 9, '0,3 × 3 = 0,9 exactement — en dixièmes');
    assert.deepEqual(lireOperation('÷ 2'), { op: '÷', facteur: 20 });
    assert.deepEqual(lireOperation('x1,5'), { op: '×', facteur: 15 });
    assert.equal(lireOperation('2'), null, 'une flèche commence par son signe');
});

test('l\'explication refait le calcul : « 6 ÷ 2 = 3, pas 4 »', () => {
    // La recette de la maquette, construite à la main.
    const rng = makeRng('maquette');
    // BORNÉE : une boucle « jusqu'à la trouver » gèle l'épreuve quand un défaut
    // rend la maquette impossible — et une épreuve gelée ne mesure rien.
    let c = null;
    for (let k = 0; k < 50000 && !c; k++) {
        const x = tirerCommande(() => rng.next(), 'intermediaire');
        if (x.chemin.join() === '4,2,6' && x.recette.lingots === 6 && x.recette.clous === 10) c = x;
    }
    assert.ok(c, 'la commande de la maquette (4 → 2 → 6, 6 lingots, 10 clous) doit pouvoir sortir');
    const r = verifierCase(c, { col: 1, ligne: 'lingots' }, '4');
    assert.equal(r.juste, false);
    assert.match(r.explication, /^6 ÷ 2 = 3, pas 4/);
    assert.match(r.explication, /4 ÷ 2 = 2/, 'la même opération que sur les boucliers');
    // L'erreur additive : 4 → 2 boucliers, c'est − 2 ; 10 clous → 8.
    assert.match(verifierCase(c, { col: 1, ligne: 'clous' }, '8').explication, /n'ajoute pas l'écart/);
    assert.equal(verifierFleche(c, 0, '÷2').juste, true);
    assert.equal(verifierFleche(c, 0, '× 0,5').juste, true, '× 0,5 dit la même chose que ÷ 2');
    assert.match(verifierFleche(c, 0, '×2').explication, /^4 × 2 = 8, pas 2/);
    assert.equal(verifierFleche(c, 1, '× 3').juste, true);
    assert.deepEqual(textes(c), {
        recetteTitre: 'Recette pour 4 boucliers :', recette: '6 lingots, 10 clous', commande: 'Forge 6 boucliers'
    });
});

test('aucune fraction à plat, aucun point décimal dans ce que l\'élève lit', () => {
    for (const niveau of Object.keys(NIVEAUX_FORGE)) {
        for (const c of tirages(niveau).slice(0, 60)) {
            for (const cas of casesARemplir(c)) {
                const e = verifierCase(c, cas, '7').explication + verifierCase(c, cas, '0,1').explication;
                assert.doesNotMatch(e, /\d\s*\/\s*\d|\d\.\d/, e);
            }
        }
    }
});

const MOTEUR = sansCommentaires(lire('js/games/forgeProportionsMoteur.js'));
const PONT = sansCommentaires(lire('js/games/forgeProportions.js'));

test('l\'écran : pavé à soi, pas de champ de saisie, tout s\'arrête en quittant', () => {
    assert.doesNotMatch(MOTEUR, /<input|<textarea/, 'un champ ouvrirait le clavier du téléphone');
    assert.doesNotMatch(MOTEUR, /\balert\(|\bconfirm\(|\bprompt\(/);
    assert.doesNotMatch(MOTEUR, /document\./, 'le jeu vit dans sa racine d\'ombre');
    assert.match(MOTEUR, /minuteurs\.forEach\(clearTimeout\)/);
    assert.match(MOTEUR, /c\.removeEventListener\(t, f, o\)/);
    assert.doesNotMatch(PONT, /tempsReel\s*=\s*true/, 'un jeu au tour par tour attend l\'élève');
    // Une case fausse va au carnet, mais partielle et sans carte.
    assert.match(PONT, /silencieux: true, partiel: true/);
});

test('l\'exercice est au catalogue, sans note, compté en commandes', () => {
    const index = sansCommentaires(lire('js/core/activities/index.js'));
    assert.match(index, /\['forge-proportions', 'La Forge des proportions', 'forgeProportions', 'engineForgeProportions', 'commande', 5\]/);
    const sansNote = index.slice(index.indexOf('const SANS_NOTE'), index.indexOf('SANS_NOTE.forEach'));
    assert.match(sansNote, /'forge-proportions'/);
    assert.match(lire('js/data/calcul.js'), /id: 'calc-forge-proportions'/);
});

test('au niveau coefficient, aucune commande ne revient plus d\'une fois sur cinq', () => {
    // MESURÉ avant la retouche : « 10 → 15 » sortait 883 fois sur 2 000.
    const vus = {};
    for (const c of tirages('coefficient')) vus[c.chemin.join('→')] = (vus[c.chemin.join('→')] || 0) + 1;
    assert.ok(Object.keys(vus).length >= 10, JSON.stringify(vus));
    assert.ok(Math.max(...Object.values(vus)) <= TIRAGES / 5, JSON.stringify(vus));
});

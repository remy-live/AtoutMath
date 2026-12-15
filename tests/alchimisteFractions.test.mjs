// L'ALCHIMISTE DES FRACTIONS — les règles pures, et ce que l'écran garantit.
//
// La maquette validée par Rémy : verser des fioles (1/2, 1/4, 1/8…) jusqu'à un
// trait doré. Voir js/core/alchimisteFractions.js. Ce qu'on garde ici :
//   · TOUTE potion tirée est jouable avec les fioles offertes — sur des
//     centaines de tirages, à chaque niveau, avec et sans réutilisation ;
//   · ses fioles ont des dénominateurs multiples l'un de l'autre ;
//   · la somme est exacte (en entiers) et irréductible ;
//   · le débordement est détecté, et expliqué.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import {
    NIVEAUX_ALCHIMISTE, tirerPotion, solutions, sommeDe, ajouter, simplifier, comparer, verdict,
    etapesDuMelange, ecrireMelange, expliquerDebordement, pgcd, competenceDuMelange, fiolesDeLaFamille
} from '../js/core/alchimisteFractions.js';
import { makeRng } from '../js/core/ids.js';

const lire = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const F = (n, d) => ({ n, d });

test('toute potion tirée a au moins une solution avec les fioles offertes', () => {
    for (const niveau of Object.keys(NIVEAUX_ALCHIMISTE)) {
        for (const reutiliser of [false, true]) {
            for (let k = 0; k < 400; k++) {
                const rng = makeRng(`alc-${niveau}-${reutiliser}-${k}`);
                const p = tirerPotion(() => rng.next(), { niveau, reutiliser });
                const sols = solutions(p);
                assert.ok(sols.length > 0, `${niveau} ${reutiliser} : pas de solution pour ${JSON.stringify(p)}`);
                // LA PREUVE SE REFAIT À LA MAIN : chaque solution, additionnée
                // fraction par fraction, tombe exactement sur le trait.
                for (const s of sols) {
                    assert.equal(comparer(sommeDe(s.map(i => p.etagere[i])), p.cible), 0);
                    if (!reutiliser) assert.equal(new Set(s).size, s.length, 'une fiole servie deux fois sans réutilisation');
                }
            }
        }
    }
});

test('une potion demande une ADDITION : aucune fiole ne vaut à elle seule le trait', () => {
    for (const niveau of Object.keys(NIVEAUX_ALCHIMISTE)) {
        for (let k = 0; k < 300; k++) {
            const rng = makeRng(`alc-seule-${niveau}-${k}`);
            const p = tirerPotion(() => rng.next(), { niveau });
            for (const f of p.etagere) assert.notEqual(comparer(f, p.cible), 0, `${niveau} : ${f.n}/${f.d}`);
            assert.ok(comparer(p.cible, F(1, 1)) < 0, 'le trait est sous la fiole pleine');
            assert.ok(p.etagere.length >= 3, 'au moins trois fioles sur l\'étagère');
        }
    }
});

test('les dénominateurs d\'une potion sont multiples l\'un de l\'autre, et divisent la graduation', () => {
    const permis = { moities: [2, 4, 8], tiers: [3, 6, 12], melanges: [2, 3, 4, 5, 6, 8, 10, 12] };
    for (const niveau of Object.keys(NIVEAUX_ALCHIMISTE)) {
        for (let k = 0; k < 300; k++) {
            const rng = makeRng(`alc-den-${niveau}-${k}`);
            const p = tirerPotion(() => rng.next(), { niveau });
            // LES FIOLES, pas le trait : le trait est un RÉSULTAT, et 1/2 + 1/6
            // = 2/3 a le droit d'être un tiers sur une graduation en sixièmes.
            const ds = p.etagere.map(f => f.d);
            assert.equal(p.graduation % p.cible.d, 0, 'le trait tombe sur une graduation');
            for (const a of ds) {
                assert.ok(permis[niveau].includes(a) || a === p.graduation, `${niveau} : dénominateur ${a}`);
                assert.equal(p.graduation % a, 0, `${a} ne divise pas la graduation ${p.graduation}`);
                for (const b of ds) assert.ok(a % b === 0 || b % a === 0, `${a} et ${b} ne sont pas multiples`);
            }
            assert.ok([4, 6, 8, 10, 12].includes(p.graduation));
            for (const f of p.etagere) assert.equal(pgcd(f.n, f.d), 1, 'une fiole irréductible');
        }
    }
});

test('le réglage « mélangés » visite plusieurs graduations', () => {
    const vues = new Set();
    for (let k = 0; k < 400; k++) {
        const rng = makeRng(`alc-grad-${k}`);
        vues.add(tirerPotion(() => rng.next(), { niveau: 'melanges' }).graduation);
    }
    assert.deepEqual([...vues].sort((a, b) => a - b), [6, 8, 10, 12]);
});

test('la somme est exacte et irréductible — même là où les flottants se trompent', () => {
    // 1/10 + 2/10 : en flottants, 0,30000000000000004.
    assert.deepEqual(ajouter(F(1, 10), F(1, 5)), F(3, 10));
    assert.deepEqual(sommeDe([F(1, 2), F(1, 4)]), F(3, 4));
    assert.deepEqual(sommeDe([F(1, 4), F(1, 4)]), F(1, 2));
    assert.deepEqual(sommeDe([F(1, 3), F(1, 6), F(1, 12)]), F(7, 12));
    assert.deepEqual(sommeDe([]), F(0, 1));
    for (let a = 1; a <= 12; a++) for (let b = 1; b <= 12; b++) {
        for (const d of [2, 4, 8, 3, 6, 12, 5, 10]) {
            const s = ajouter(F(a, d), F(b, 12));
            assert.equal(pgcd(s.n, s.d), 1);
            assert.equal(s.n * d * 12, (a * 12 + b * d) * s.d);
        }
    }
    assert.deepEqual(simplifier(F(6, 8)), F(3, 4));
});

test('le verdict : vide, pas assez, exact, déborde', () => {
    const cible = F(3, 4);
    assert.equal(verdict(F(0, 1), cible), 'vide');
    assert.equal(verdict(F(1, 2), cible), 'pas-assez');
    assert.equal(verdict(F(6, 8), cible), 'exact');
    assert.equal(verdict(F(7, 8), cible), 'deborde');
    assert.equal(verdict(F(5, 4), cible), 'deborde');
});

test('le mélange s\'écrit comme au tableau, au plus petit dénominateur commun', () => {
    assert.equal(ecrireMelange([F(1, 2), F(1, 4)]), '1/2 + 1/4 = 2/4 + 1/4 = 3/4');
    assert.equal(ecrireMelange([F(1, 4), F(1, 4)]), '1/4 + 1/4 = 2/4 = 1/2');
    assert.equal(ecrireMelange([F(1, 2), F(1, 8), F(1, 4)]), '1/2 + 1/8 + 1/4 = 4/8 + 1/8 + 2/8 = 7/8');
    assert.equal(ecrireMelange([F(1, 2)]), '1/2');
    assert.deepEqual(etapesDuMelange([]), []);
});

test('le débordement s\'explique : au-delà de la fiole, ou au-delà du trait', () => {
    assert.equal(expliquerDebordement(F(3, 4), F(1, 2), F(3, 4)),
        '3/4 + 1/2 = 3/4 + 2/4 = 5/4 : plus d\'une fiole pleine (1 = 4/4). La potion déborde.');
    assert.equal(expliquerDebordement(F(1, 2), F(3, 8), F(3, 4)),
        '1/2 + 3/8 = 4/8 + 3/8 = 7/8 : le trait doré est à 3/4 = 6/8, et 7/8 dépasse 6/8. La potion déborde.');
    assert.equal(expliquerDebordement(F(0, 1), F(1, 2), F(3, 8)),
        '1/2 : le trait doré est à 3/8, et 1/2 = 4/8 dépasse 3/8. La potion déborde.');
});

test('aucune fiole ne passe les trois quarts : sinon elle se verserait seule', () => {
    for (const fam of [[2, 4, 8], [3, 6, 12], [2, 10], [5, 10]]) {
        for (const f of fiolesDeLaFamille(fam)) assert.ok(4 * f.n <= 3 * f.d, `${f.n}/${f.d}`);
    }
});

test('la compétence suit ce qu\'on a versé', () => {
    assert.equal(competenceDuMelange([F(1, 2), F(1, 4)]), 'num.frac.denominateur-commun');
    assert.equal(competenceDuMelange([F(1, 4), F(1, 4)]), 'num.frac.add-meme-denom');
});

// ── L'ÉCRAN ET LE PONT ──────────────────────────────────────────────────────

const MOTEUR = sansCommentaires(lire('js/games/alchimisteFractionsMoteur.js'));
const PONT = sansCommentaires(lire('js/games/alchimisteFractions.js'));

test('l\'écran montre ses fractions EN COLONNES, et pas une seule à plat', () => {
    // Tout ce qui part dans du HTML passe par afficherEnColonnes.
    for (const m of MOTEUR.matchAll(/innerHTML = ([^;]+);/g)) {
        if (/\becrire(Etape|Melange)?\(|expliquerDebordement|\(texte\)/.test(m[1])) {
            assert.match(m[1], /afficherEnColonnes/, `fraction posée sans colonnes : ${m[1].slice(0, 80)}`);
        }
    }
    assert.match(MOTEUR, /el\.message\.innerHTML = afficherEnColonnes\(texte\)/);
    // Le dessin SVG empile lui-même : un <text> par étage, une barre entre.
    assert.match(MOTEUR, /function fractionSvg\(/);
    assert.doesNotMatch(MOTEUR, /<text[^>]*>\$\{[^}]*\}\/\$\{/, 'une fraction à plat dans le SVG');
});

test('le jeu ne presse pas l\'élève et s\'arrête en quittant', () => {
    assert.doesNotMatch(PONT, /tempsReel = true/);
    assert.doesNotMatch(MOTEUR, /setInterval|alert\(|confirm\(|prompt\(/);
    assert.match(MOTEUR, /minuteries\.forEach\(id => clearTimeout\(id\)\)/);
    assert.match(MOTEUR, /if \(!clavierPourNous\(e\)/);
});

test('une potion ne remonte qu\'une fois, réussie', () => {
    assert.doesNotMatch(PONT, /onWrongAnswer/);
    const i = MOTEUR.indexOf('function juger(');
    const juger = MOTEUR.slice(i, MOTEUR.indexOf('function annuler('));
    assert.equal((juger.match(/options\.surPotion\(/g) || []).length, 1);
    assert.match(juger, /if \(v === 'exact'\) \{/);
});

test('l\'exercice est au catalogue, déclaré sans note, et compté en potions', () => {
    const index = sansCommentaires(lire('js/core/activities/index.js'));
    assert.match(index, /\['alchimiste-fractions', 'L\\'Alchimiste des fractions', 'alchimisteFractions', 'engineAlchimisteFractions', 'potion', 6\]/);
    const sansNote = index.slice(index.indexOf('const SANS_NOTE'), index.indexOf('SANS_NOTE.forEach'));
    assert.match(sansNote, /'alchimiste-fractions'/);
    assert.match(lire('js/data/fractions.js'), /id: 'frac-alchimiste'/);
    assert.match(lire('js/data/codesExercices.js'), /'frac-alchimiste': +'XC'/);
});

test('un total entier s\'écrit en entier, jamais « 1/1 »', () => {
    assert.equal(ecrireMelange([F(7, 12), F(5, 12)]), '7/12 + 5/12 = 12/12 = 1');
    assert.equal(expliquerDebordement(F(7, 12), F(5, 12), F(3, 4)),
        '7/12 + 5/12 = 12/12 = 1 : le trait doré est à 3/4, et 1 = 4/4 dépasse 3/4. La potion déborde.');
});

// L'ASCENSEUR DES RELATIFS — ce que les règles promettent.
//
// Maquette validée par Rémy (tools/tmp/maquette-3-ascenseur.png). Les règles
// sont dans js/core/ascenseurRelatifs.js, l'écran dans
// js/games/ascenseurRelatifsMoteur.js, le pont dans js/games/ascenseurRelatifs.js.
//
// LA PROMESSE CENTRALE : TOUT TRAJET TIRÉ A UNE SOLUTION. Un trajet sans
// solution, c'est un élève qui essaie les quatre boutons, rate quatre fois et
// conclut qu'il n'a rien compris. On la mesure sur des milliers de tirages,
// avec un hasard REJOUABLE (une graine par niveau) : un échec se reproduit.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import {
    MOINS, ETAGE_HAUT, ETAGE_BAS, tirerTrajet, solutions, effet, arrivee, terme,
    texteBouton, ecrireCalcul, etapes, expliquerEssai, expliquerPrevision, etage, nombre
} from '../js/core/ascenseurRelatifs.js';

const lire = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

/** Un hasard à graine (mulberry32) : le même tirage à chaque passage. */
function graine(s) {
    let a = s >>> 0;
    return () => {
        a = (a + 0x6D2B79F5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

const dans = (e) => e >= ETAGE_BAS && e <= ETAGE_HAUT;
const TIRAGES = 3000;

for (const niveau of ['un', 'soustraction', 'deux', 'prevoir']) {
    test(`« ${niveau} » : chaque trajet tiré a une solution, et la cage reste dans la coupe`, () => {
        const rng = graine(niveau.length * 7919);
        for (let k = 0; k < TIRAGES; k++) {
            // La moitié des tirages part d'un étage imposé, comme la clé
            // suivante part de là où la cage s'est arrêtée.
            const depart = k % 2 ? ETAGE_BAS + (k % 16) : undefined;
            const t = tirerTrajet(rng, niveau, { depart });
            const dit = JSON.stringify(t);
            assert.equal(t.niveau, niveau, `le filet de secours ne doit jamais servir : ${dit}`);
            assert.ok(dans(t.depart) && dans(t.cible), dit);
            assert.notEqual(t.depart, t.cible, dit);
            const sols = solutions(t);
            assert.ok(sols.length >= 1, `aucune solution : ${dit}`);
            // Chaque solution déclarée atteint VRAIMENT la clé.
            for (const s of sols) assert.equal(arrivee(t.depart, s.map(i => t.boutons[i])), t.cible, dit);
            if (niveau === 'deux') {
                assert.equal(t.boutons.length, 4);
                // AUCUN BOUTON NE SUFFIT SEUL — sinon ce n'est plus « deux boutons ».
                for (const b of t.boutons) assert.notEqual(t.depart + effet(b), t.cible, `un bouton suffit : ${dit}`);
                // Tout enchaînement que l'élève peut essayer reste dessinable.
                for (const a of t.boutons) {
                    assert.ok(dans(t.depart + effet(a)), dit);
                    for (const b of t.boutons) if (a !== b) assert.ok(dans(t.depart + effet(a) + effet(b)), dit);
                }
            } else if (niveau === 'prevoir') {
                assert.equal(t.boutons.length, 1);
                assert.equal(t.choix.length, 4);
                const etages = t.choix.map(c => c.etage);
                // LES LEURRES SONT DISTINCTS ENTRE EUX ET DE LA BONNE RÉPONSE.
                assert.equal(new Set(etages).size, 4, `deux choix identiques : ${dit}`);
                assert.equal(etages.filter(e => e === t.cible).length, 1, dit);
                assert.ok(etages.every(dans), dit);
                for (const c of t.choix) if (c.etage !== t.cible) assert.ok(c.pourquoi, `un leurre sans raison : ${dit}`);
            } else {
                assert.equal(t.boutons.length, 4);
                // UNE SEULE SOLUTION : les leurres sont des déplacements différents.
                assert.equal(sols.length, 1, `plusieurs bons boutons : ${dit}`);
                const effets = t.boutons.map(effet);
                assert.equal(new Set(effets).size, 4, dit);
                assert.ok(effets.every(v => v !== 0 && dans(t.depart + v)), dit);
                // DES DEUX SENS SUR LE TABLEAU : en soustraction, il y a donc
                // toujours au moins un « − (−x) », le piège du niveau.
                assert.ok(effets.some(v => v > 0) && effets.some(v => v < 0), `un seul sens : ${dit}`);
                if (niveau === 'soustraction') {
                    assert.ok(t.boutons.every(b => b.op === MOINS), dit);
                    assert.ok(t.boutons.some(b => b.n < 0), `aucun − (−x) : ${dit}`);
                }
            }
        }
    });
}

test('le calcul s\'écrit avec le vrai signe moins, et des parenthèses autour d\'un négatif ajouté', () => {
    const plus = (n) => ({ op: '+', n });
    const moins = (n) => ({ op: MOINS, n });
    assert.equal(ecrireCalcul(-2, [plus(-3)]), '−2 + (−3) = −5');
    assert.equal(ecrireCalcul(-2, [plus(4), plus(-7)]), '−2 + 4 + (−7) = −5');
    assert.equal(ecrireCalcul(3, [plus(-7)]), '3 + (−7) = −4');
    assert.equal(ecrireCalcul(-2, [moins(-3)]), '−2 − (−3) = 1');
    assert.equal(ecrireCalcul(-2, [moins(5)]), '−2 − 5 = −7');
    assert.equal(ecrireCalcul(-2, [plus(-3)], { avecResultat: false }), '−2 + (−3) = ?');
    assert.equal(texteBouton(plus(4)), '+4');
    assert.equal(texteBouton(plus(-7)), '−7');
    assert.equal(texteBouton(moins(-3)), '− (−3)');
    assert.equal(texteBouton(moins(5)), '− (+5)');
    assert.equal(terme(plus(-3)), '+ (−3)');
    assert.equal(etage(3), '+3');
    assert.equal(etage(0), '0');
    assert.equal(nombre(-10), '−10');
    // SOUSTRAIRE −3, C'EST AJOUTER 3 : la cage monte.
    assert.equal(effet(moins(-3)), 3);
    assert.deepEqual(etapes(-2, [plus(4), plus(-7)]), [[-1, 0, 1, 2], [1, 0, -1, -2, -3, -4, -5]]);
});

test('aucun trait d\'union ne se fait passer pour un signe moins, sur mille calculs tirés', () => {
    const rng = graine(42);
    for (let k = 0; k < 1000; k++) {
        const niveau = ['un', 'deux', 'prevoir', 'soustraction'][k % 4];
        const t = tirerTrajet(rng, niveau);
        const s = solutions(t)[0];
        const textes = [ecrireCalcul(t.depart, s.map(i => t.boutons[i])), ...t.boutons.map(texteBouton)];
        const ex = niveau === 'prevoir'
            ? expliquerPrevision(t, t.choix.find(c => c.etage !== t.cible).etage)
            : expliquerEssai(t, s);
        textes.push(ex.calcul, ...ex.lignes);
        // Et un essai FAUX, dont l'explication est la plus longue.
        if (niveau !== 'prevoir') {
            const autre = t.boutons.map((_, i) => i).filter(i => !s.includes(i)).slice(0, s.length);
            const f = expliquerEssai(t, autre);
            textes.push(f.calcul, ...f.lignes);
        }
        // Un trait d'union devant un chiffre, ou entre deux nombres : « au-dessus »
        // a le droit d'en porter un, « -3 » non.
        for (const x of textes) assert.doesNotMatch(x, /(^|[\s(])-\s?\d|\d\s-\s/, `trait d'union dans « ${x} »`);
    }
});

test('un essai faux s\'explique sur la coupe : d\'où l\'on part, où le bouton emmène, où est la clé', () => {
    const t = { niveau: 'un', depart: -2, cible: -5,
        boutons: [{ op: '+', n: 3 }, { op: '+', n: -3 }, { op: '+', n: -5 }, { op: '+', n: -7 }] };
    const faux = expliquerEssai(t, [0]);
    assert.equal(faux.juste, false);
    assert.equal(faux.arrivee, 1);
    assert.equal(faux.calcul, '−2 + 3 = 1');
    assert.equal(faux.lignes[0], 'Tu es parti de −2 : +3 t\'emmène à +1.');
    assert.match(faux.lignes.join(' '), /La clé est à l'étage −5, 3 étages plus bas que ton départ/);
    assert.match(faux.lignes.join(' '), /Tu es monté alors que la clé est en dessous/);
    // ON NE DONNE PAS LE BOUTON : traduire « 3 plus bas » en −3 est le travail.
    assert.doesNotMatch(faux.lignes.slice(1).join(' '), /−3\b/);
    const juste = expliquerEssai(t, [1]);
    assert.equal(juste.juste, true);
    assert.equal(juste.calcul, '−2 + (−3) = −5');

    const sous = { niveau: 'soustraction', depart: -2, cible: 2,
        boutons: [{ op: MOINS, n: -4 }, { op: MOINS, n: 4 }, { op: MOINS, n: -5 }, { op: MOINS, n: -1 }] };
    const ex = expliquerEssai(sous, [1]);
    assert.match(ex.lignes[0], /− \(\+4\), c'est retirer 4 : tu descends de −2 à −6/);
    assert.match(ex.lignes.join(' '), /Soustraire un nombre, c'est ajouter son opposé/);
});

test('une prévision fausse nomme l\'erreur typique qu\'on a choisie', () => {
    const t = { niveau: 'prevoir', depart: -2, cible: -5, boutons: [{ op: '+', n: -3 }],
        choix: [{ etage: -5, pourquoi: null }, { etage: 1, pourquoi: 'tu es parti dans le mauvais sens : −3 fait descendre' }] };
    const ex = expliquerPrevision(t, 1);
    assert.equal(ex.juste, false);
    assert.match(ex.lignes[0], /^Tu as dit \+1 : tu es parti dans le mauvais sens/);
    assert.match(ex.lignes.join(' '), /−3, −4, −5/);
    assert.equal(expliquerPrevision(t, -5).juste, true);
});

// ── CE QUE LA SOURCE DOIT GARDER ────────────────────────────────────────────

const MOTEUR_BRUT = lire('js/games/ascenseurRelatifsMoteur.js');
const MOTEUR = sansCommentaires(MOTEUR_BRUT);
const PONT = sansCommentaires(lire('js/games/ascenseurRelatifs.js'));

test('le jeu est au tour par tour, et un trajet raté est un PAS de la question, sans carte par-dessus', () => {
    assert.doesNotMatch(PONT, /this\.tempsReel = true/);
    const rate = PONT.slice(PONT.indexOf('rate(e) {'), PONT.indexOf('pause() {'));
    assert.match(rate, /partiel: true/);
    assert.match(rate, /silencieux: true/);
    assert.match(PONT, /this\.onCorrectAnswer\(null, COMPETENCE/);
});

test('le jeu ne touche pas la page hors de sa boîte, et s\'arrête en quittant', () => {
    assert.doesNotMatch(MOTEUR, /document\.(getElementById|querySelector|body)|window\.addEventListener/);
    assert.doesNotMatch(MOTEUR, /\balert\(|\bconfirm\(|\bprompt\(/);
    assert.match(MOTEUR, /minuteurs\.forEach\(id => clearTimeout\(id\)\)/);
    assert.match(MOTEUR, /observateur\.disconnect\(\)/);
});

test('les boutons de soustraction ne se colorent pas selon le sens où ils emmènent', () => {
    // Peindre « − (−3) » en vert parce qu'il monte donnerait la réponse.
    assert.match(MOTEUR, /bt\.op === MOINS \? 'asc-moins asc-sous-bouton'/);
});

test('au doigt : des cibles d\'au moins 44 px, et aucun survol hors de @media (hover: hover)', () => {
    assert.match(MOTEUR_BRUT, /\.asc-pri, \.asc-sec \{[^}]*min-height: 48px/);
    assert.match(MOTEUR_BRUT, /\.asc-etroit \.asc-bouton \{[^}]*height: 60px/);
    const sansMedia = MOTEUR_BRUT.replace(/@media \(hover: hover\) \{[\s\S]*?\n    \}/g, '');
    assert.doesNotMatch(sansMedia, /:hover/);
});

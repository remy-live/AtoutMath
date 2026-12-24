// MULTIKART EN CLASSE — le portique est commun, le calcul est personnel.
//
// Rémy, 1er décembre : « on pourrait jouer au multi kart à 15 ? », puis, à mes
// trois questions : « Ou bien on mets plusieurs arches (genre 5) et chacun a un
// calcul qui donne un des résultats de l'arche. Comme cela, il ne se se suive
// pas., Turbo est une bonne idée car elles n'engagent pas un autre joueur, pour
// le 3 l'écran projeté ».
//
// Ce fichier garde le CŒUR, celui qui tourne sans écran : les deux hasards qui
// ne se mélangent pas, le turbo pour seul bonus, l'élan qui récompense celui
// qui se décide tôt, et les karts des autres entre deux battements. Le chemin
// de plusieurs tablettes est gardé par `node tools/kartDeClasse.mjs`, le
// serveur par `php tools/testApi.php`.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import { makeRng } from '../js/core/ids.js';
import { ecartDHorloge, meilleurEcart } from '../js/core/jeuDistant.js';
import { fabriquerPortiquesDeClasse, ARCHES_DE_CLASSE } from '../js/core/multiKartCalculs.js';
import {
    Course, ARCHES, ELAN_DE_CLASSE, HABITS_DE_CLASSE, PILOTES, ARRIVEE_SUR_LE_FIL,
    kartVersLeFil, kartDuFil, habitDeClasse, dureeDeLaCourse, reperesDeLaPiste, classerLesKarts,
    PORTEE_DES_DISTANTS, ALLURES
} from '../js/core/multiKart.js';

const CLASSE = Array.from({ length: 15 }, (_, i) => `eleve-${i + 1}`);
const portiquesDe = (id, graine = 'g', reglages = { familles: ['mul'] }, combien = 12) =>
    fabriquerPortiquesDeClasse(reglages, combien, makeRng(`${graine}-commun`), makeRng(`${graine}-moi-${id}`));

test('TOUTE LA CLASSE VOIT LE MÊME PORTIQUE : CINQ ARCHES, CINQ RÉSULTATS DIFFÉRENTS', () => {
    const reference = portiquesDe(CLASSE[0]);
    assert.equal(ARCHES_DE_CLASSE, 5);
    assert.equal(reference.length, 12);
    for (const p of reference) {
        assert.equal(p.choix.length, 5);
        assert.equal(new Set(p.choix).size, 5, `portique ${p.index} : deux arches portent le même résultat`);
    }
    for (const id of CLASSE.slice(1)) {
        const les = portiquesDe(id);
        les.forEach((p, i) => assert.deepEqual(p.choix, reference[i].choix,
            `${id}, portique ${i} : ses arches ne sont pas celles de la classe`));
    }
});

test('CHACUN A SON CALCUL, ET SON RÉSULTAT EST SOUS L\'UNE DES CINQ ARCHES', () => {
    for (const id of CLASSE) {
        for (const p of portiquesDe(id)) {
            assert.equal(p.choix[p.voieJuste], p.juste);
            assert.equal(p.juste, p.fait.resultat);
            assert.equal(p.question, `${p.fait.calcul} = ?`);
            assert.equal(p.communs.length, 5);
            assert.ok(p.communs.includes(p.egalite), 'mon égalité est l\'une des cinq du portique');
        }
    }
});

test('« COMME CELA, ILS NE SE SUIVENT PAS » : À QUINZE, LES ARCHES SE PARTAGENT', () => {
    // À chaque portique, les quinze élèves ne vont pas sous la même arche —
    // suivre le kart de devant mène donc, quatre fois sur cinq, à la faute.
    const tous = CLASSE.map((id) => portiquesDe(id));
    let voiesPrises = 0;
    for (let i = 0; i < 12; i++) {
        const voies = new Set(tous.map((les) => les[i].voieJuste));
        assert.ok(voies.size >= 3, `portique ${i} : ${voies.size} arche(s) seulement pour quinze élèves`);
        voiesPrises += voies.size;
    }
    assert.ok(voiesPrises / 12 >= 4, `en moyenne ${(voiesPrises / 12).toFixed(1)} arches prises sur 5`);
    // Et deux voisins n'ont pas le même parcours d'arches.
    const chemin = (les) => les.map((p) => p.voieJuste).join('');
    assert.equal(new Set(tous.map(chemin)).size, 15, 'deux élèves ont exactement la même suite d\'arches');
});

test('LE VIVIER EST CELUI DU RÉGLAGE : UNE SEULE TABLE DONNE ENCORE CINQ ARCHES', () => {
    for (const p of portiquesDe('ana', 'h', { familles: ['mul'], tables: [7] })) {
        assert.equal(new Set(p.choix).size, 5);
        assert.ok(p.fait.a === 7 || p.fait.b === 7, `${p.fait.calcul} n'est pas dans la table de 7`);
    }
    for (const p of portiquesDe('ana', 'h', { familles: ['add', 'dix'] })) {
        assert.equal(new Set(p.choix).size, 5);
    }
});

/* ── LA COURSE ─────────────────────────────────────────────────────────── */

const course = (monId, plus = {}) => new Course({
    familles: ['mul'], portiques: 8, allure: 'tranquille', graine: 'classe', classe: { monId }, ...plus
});

/** Un pilote d'essai : il vise à telle part de l'approche, juste ou faux. */
function courir(k, quand = 0, juste = true, bonus = false) {
    k.demarrer();
    const vus = [];
    for (let garde = 0; k.etat !== 'arrivee' && garde < 400000; garde++) {
        const p = k.portiqueActif;
        if (p && k.approche >= quand) k.viser(juste ? p.voieJuste : (p.voieJuste + 1) % p.voies);
        if (bonus && k.bonus) k.utiliserBonus();
        for (const ev of k.avancer(1 / 60)) vus.push(ev);
    }
    return vus;
}

test('EN CLASSE : CINQ VOIES, PAS UN RIVAL D\'ORDINATEUR', () => {
    const k = course('ana');
    assert.equal(k.rivaux.length, 0, 'Léo, Mia et Sacha ne courent pas avec la classe');
    assert.equal(k.voiesIci, 5);
    assert.ok(k.segments.every((s) => s.voies === 5), 'la piste est tracée à cinq voies d\'un bout à l\'autre');
    assert.equal(ARCHES.length, 5, 'il faut une couleur par arche');
    // Seul, rien n'a changé.
    assert.equal(new Course({ graine: 'seul' }).rivaux.length, 3);
});

test('« TURBO […] ELLES N\'ENGAGENT PAS UN AUTRE JOUEUR » : AUCUN AUTRE BONUS', () => {
    for (const id of CLASSE.slice(0, 6)) {
        const k = course(id, { portiques: 12 });
        const vus = courir(k, 0, true, true);
        const bonus = vus.filter((e) => e.quoi === 'bonus' || e.quoi === 'usage').map((e) => e.id);
        assert.ok(bonus.length > 0, `${id} : une course sans faute doit donner au moins un bonus`);
        assert.deepEqual([...new Set(bonus)], ['turbo'], `${id} a reçu ${[...new Set(bonus)].join(', ')}`);
        assert.ok(!vus.some((e) => e.quoi === 'roulette'), 'la roulette n\'a plus rien à tirer');
        assert.equal(k.bananes.length + k.carapaces.length, 0);
    }
});

test('À JUSTESSE ÉGALE, CELUI QUI SE DÉCIDE TÔT ARRIVE AVANT', () => {
    const tot = course('ana'), tard = course('ana'), faux = course('ana');
    courir(tot, 0);
    courir(tard, 0.93);
    courir(faux, 0, false);
    assert.equal(tot.reussis.length, 8);
    assert.equal(tard.reussis.length, 8, 'le pilote tardif calcule juste, lui aussi');
    assert.ok(tot.temps < tard.temps - 1,
        `tôt ${tot.temps.toFixed(2)} s, tard ${tard.temps.toFixed(2)} s : il faut plus d'une seconde d'écart`);
    assert.ok(tard.temps < faux.temps, 'et se tromper coûte plus que tarder');
    assert.ok(ELAN_DE_CLASSE.MIN > 0, 'une bonne réponse tardive garde un élan : elle reste une bonne réponse');
});

test('L\'ARRIVÉE SE COMPTE EN TEMPS DE COURSE, PAS EN HEURE D\'ÉCRAN', () => {
    // Une tablette qui a ouvert l'écran cinq secondes plus tôt ne doit pas
    // se voir compter cinq secondes de plus.
    const a = course('ana'), b = course('ana');
    for (let i = 0; i < 300; i++) b.avancer(1 / 60); // cinq secondes devant les feux
    courir(a, 0);
    courir(b, 0);
    assert.ok(Math.abs(a.joueur.arrive - b.joueur.arrive) < 0.05,
        `${a.joueur.arrive.toFixed(2)} s contre ${b.joueur.arrive.toFixed(2)} s`);
    assert.equal(a.joueur.arrive, a.temps);
});

/* ── LES AUTRES KARTS ──────────────────────────────────────────────────── */

test('LES AUTRES ÉLÈVES PRENNENT LA PLACE DES RIVAUX — SANS MOI, ET SANS ROUGE', () => {
    const k = course('ana');
    k.recevoirLesDistants([
        { id: 'ana', nom: 'Ana', z: 5000, x: 0, temps: 0 },
        { id: 'bob', nom: 'Bob', z: 6000, x: -0.5, temps: 0 },
        { id: 'cyd', nom: 'Cyd', z: 4000, x: 0.5, temps: 0 }
    ]);
    assert.deepEqual(k.rivaux.map((r) => r.id), ['bob', 'cyd'], 'je ne suis pas mon propre rival');
    assert.equal(k.rivaux[0].nom, 'Bob');
    const autre = course('zoe');
    // Sur la tablette de Zoé, Bob n'arrive pas au même rang dans la liste :
    // sa couleur vient de SON identifiant, pas de sa place.
    autre.recevoirLesDistants([
        { id: 'dan', nom: 'Dan', z: 1, x: 0, temps: 0 }, { id: 'eve', nom: 'Eve', z: 1, x: 0, temps: 0 },
        { id: 'bob', nom: 'Bob', z: 1, x: 0, temps: 0 }]);
    assert.equal(autre.rivaux[2].coque, k.rivaux[0].coque, 'Bob a la même couleur sur toutes les tablettes');
    assert.ok(HABITS_DE_CLASSE.every((h) => h.coque !== PILOTES[0].coque), 'le rouge reste le nôtre');
    assert.ok(HABITS_DE_CLASSE.length >= 12);
});

test('ENTRE DEUX BATTEMENTS, UN KART CONTINUE À SON ALLURE — PUIS S\'ARRÊTE S\'IL SE TAIT', () => {
    const k = course('ana');
    k.demarrer();
    const un = (z) => [{ id: 'bob', nom: 'Bob', z, x: 0, temps: 0 }];
    k.recevoirLesDistants(un(10000));
    for (let i = 0; i < 60; i++) k.avancer(1 / 60);
    k.recevoirLesDistants(un(13000)); // 3 000 unités en une seconde
    for (let i = 0; i < 30; i++) k.avancer(1 / 60);
    const bob = k.rivaux[0];
    assert.ok(bob.z > 13500 && bob.z < 15000,
        `une demi-seconde après, on le dessine vers 14 500 (vu : ${Math.round(bob.z)})`);
    // La tablette de Bob s'est tue : vingt secondes plus tard, il n'a pas
    // traversé la piste tout seul. NEUF SECONDES AU PLUS — c'était une et
    // demie quand tout le monde battait à la seconde (voir
    // `PORTEE_DES_DISTANTS`) : quatre pour son battement, quatre pour le mien.
    assert.equal(PORTEE_DES_DISTANTS, 9);
    const allure = bob.allureVue;
    assert.ok(allure > 2700 && allure <= 3000, `son allure se lit sur ses deux positions (vue : ${Math.round(allure)})`);
    for (let i = 0; i < 1200; i++) k.avancer(1 / 60);
    assert.ok(bob.z <= 13000 + allure * PORTEE_DES_DISTANTS + 60,
        `prolongé de neuf secondes au plus (vu : ${Math.round(bob.z)})`);
    assert.ok(bob.z >= 13000 + allure * (PORTEE_DES_DISTANTS - 1),
        `et pas moins : entre deux nouvelles espacées de quatre secondes, il ne s'arrête pas (vu : ${Math.round(bob.z)})`);
});

test('UNE POSITION ARRIVE AVEC SON ÂGE : vieille de quatre secondes, elle est prolongée de quatre secondes', () => {
    const un = (z, age) => [{ id: 'bob', nom: 'Bob', z, x: 0, temps: 0, age }];
    const lire2 = (age) => {
        const k = course('ana');
        k.demarrer();
        for (let i = 0; i < 300; i++) k.avancer(1 / 60);          // cinq secondes de course
        k.recevoirLesDistants(un(10000, age));
        for (let i = 0; i < 240; i++) k.avancer(1 / 60);          // quatre secondes plus tard
        k.recevoirLesDistants(un(22000, age));                   // 12 000 unités en 4 s : 3 000 par seconde
        for (let i = 0; i < 60; i++) k.avancer(1 / 60);
        return k.rivaux[0];
    };
    const fraiche = lire2(0);
    const vieille = lire2(4);
    assert.ok(Math.abs(fraiche.allureVue - 3000) < 5, `la même allure dans les deux cas (${Math.round(fraiche.allureVue)})`);
    assert.ok(Math.abs(vieille.allureVue - 3000) < 5);
    // UNE SECONDE APRÈS LA LECTURE : la position fraîche a une seconde, la
    // vieille en a cinq — donc 12 000 unités de plus à cette allure.
    // LE KART SUIT SA CIBLE AVEC UN PEU DE RETARD (il s'en rapproche d'un
    // cinquième par cinquième de seconde, pour ne pas sauter) : on compare
    // donc les deux cas ENTRE EUX, et c'est l'écart qui dit l'âge.
    assert.ok(Math.abs(fraiche.z - (22000 + 3000 * 1)) < 800, `fraîche : vers 25 000 (vu ${Math.round(fraiche.z)})`);
    assert.ok(Math.abs((vieille.z - fraiche.z) - 3000 * 4) < 300,
        `vieille de 4 s : 12 000 unités plus loin (vu ${Math.round(vieille.z - fraiche.z)})`);
});

test('LA MÊME POSITION RELUE DEUX FOIS N\'APPREND RIEN : la tablette d\'en face n\'a pas battu', () => {
    const k = course('ana');
    k.demarrer();
    const un = (z, age) => [{ id: 'bob', nom: 'Bob', z, x: 0, temps: 0, age }];
    k.recevoirLesDistants(un(10000, 0));
    for (let i = 0; i < 240; i++) k.avancer(1 / 60);
    k.recevoirLesDistants(un(22000, 0));
    const allure = k.rivaux[0].allureVue;
    for (let i = 0; i < 240; i++) k.avancer(1 / 60);
    // Quatre secondes plus tard, le serveur rend la MÊME position, vieillie
    // d'autant. Sans l'âge, on lirait « il n'a pas bougé en quatre secondes »
    // et son allure tomberait à zéro : le kart pilerait sur place.
    k.recevoirLesDistants(un(22000, 4));
    assert.equal(k.rivaux[0].allureVue, allure, 'son allure n\'a pas bougé');
    assert.ok(k.rivaux[0].z > 22000 + allure * 3, 'et il a continué de rouler');
});

test('UN KART PROLONGÉ NE RECULE JAMAIS, ET NE FRANCHIT PAS LA LIGNE À LA PLACE DE SON ÉLÈVE', () => {
    const k = course('ana');
    k.demarrer();
    const un = (z, temps = 0) => [{ id: 'bob', nom: 'Bob', z, x: 0, temps, age: 0 }];
    k.recevoirLesDistants(un(10000));
    for (let i = 0; i < 240; i++) k.avancer(1 / 60);
    k.recevoirLesDistants(un(26000));                            // 4 000 par seconde
    for (let i = 0; i < 240; i++) k.avancer(1 / 60);              // on le prolonge jusque vers 42 000
    const avant = k.rivaux[0].z;
    assert.ok(avant > 40000);
    // IL A RATÉ UN PORTIQUE : sa vraie position est derrière notre estimation.
    k.recevoirLesDistants(un(34000));
    let recule = false;
    let z = k.rivaux[0].z;
    for (let i = 0; i < 180; i++) { k.avancer(1 / 60); if (k.rivaux[0].z < z - 1e-6) recule = true; z = k.rivaux[0].z; }
    assert.equal(recule, false, 'il attend que sa vraie position le rattrape');
    // ET PRÈS DE LA LIGNE : on ne la lui fait pas franchir par supposition.
    const fin = course('zoe');
    fin.demarrer();
    fin.recevoirLesDistants(un(fin.arriveeZ - 9000));
    for (let i = 0; i < 120; i++) fin.avancer(1 / 60);
    fin.recevoirLesDistants(un(fin.arriveeZ - 1000));             // 4 000 par seconde
    for (let i = 0; i < 300; i++) fin.avancer(1 / 60);
    assert.ok(fin.rivaux[0].z < fin.arriveeZ, 'cinq secondes sans nouvelles : il reste devant la ligne');
    assert.equal(fin.rivaux[0].arrive, null);
    // SON TEMPS ARRIVE : c'est lui, et lui seul, qui le fait passer.
    fin.recevoirLesDistants(un(fin.arriveeZ + 300, 41.2));
    for (let i = 0; i < 120; i++) fin.avancer(1 / 60);
    assert.ok(fin.rivaux[0].z >= fin.arriveeZ - 1, 'arrivé, il est la ligne passée');
    assert.equal(fin.rivaux[0].arrive, 41.2);
});

test('AU FEU VERT, LES AUTRES PARTENT AUSSI — on ne les laisse pas quatre secondes sur la grille', () => {
    const k = course('ana');
    // Pendant les feux, ils sont vus à l'arrêt sur la grille.
    k.recevoirLesDistants([{ id: 'bob', nom: 'Bob', z: 2400, x: 0, temps: 0, age: 0 }]);
    for (let i = 0; i < 120; i++) k.avancer(1 / 60);
    k.recevoirLesDistants([{ id: 'bob', nom: 'Bob', z: 2400, x: 0, temps: 0, age: 0 }]);
    assert.equal(k.rivaux[0].allureVue, 0);
    k.demarrer();
    for (let i = 0; i < 180; i++) k.avancer(1 / 60);              // trois secondes de course, aucune nouvelle
    const croisiere = ALLURES.tranquille.croisiere;
    assert.ok(k.rivaux[0].z > 2400 + croisiere * 2 && k.rivaux[0].z < 2400 + croisiere * 3.2,
        `supposé parti à l'allure de croisière (vu : ${Math.round(k.rivaux[0].z)})`);
    // LA PREMIÈRE VRAIE MESURE REMPLACE LA SUPPOSITION, elle ne se moyenne pas avec.
    for (let i = 0; i < 60; i++) k.avancer(1 / 60);
    k.recevoirLesDistants([{ id: 'bob', nom: 'Bob', z: 2400 + 4 * 4000, x: 0, temps: 0, age: 0 }]);
    assert.ok(Math.abs(k.rivaux[0].allureVue - 4000) < 5, `mesurée : 4 000 (vu ${Math.round(k.rivaux[0].allureVue)})`);
    // Et un kart vu pour la première fois en pleine course roule, lui aussi.
    k.recevoirLesDistants([{ id: 'bob', nom: 'Bob', z: 30000, x: 0, temps: 0, age: 0 },
        { id: 'cyd', nom: 'Cyd', z: 9000, x: 0, temps: 0, age: 0 }]);
    assert.equal(k.rivaux[1].allureVue, croisiere);
});

test('LE CLASSEMENT : LES ARRIVÉS AU TEMPS, LES AUTRES À LA DISTANCE — ET IL SE RELIT', () => {
    const k = course('ana');
    courir(k, 0);
    const mien = k.joueur.arrive;
    k.recevoirLesDistants([
        { id: 'bob', nom: 'Bob', z: k.arriveeZ + 500, x: 0, temps: mien + 4 },
        { id: 'cyd', nom: 'Cyd', z: k.arriveeZ - 9000, x: 0, temps: 0 }
    ]);
    assert.deepEqual(k.classement().map((p) => p.id), ['joueur', 'bob', 'cyd']);
    assert.equal(k.rang(), 1);
    // Le temps de Dan arrive un battement plus tard, et il est meilleur.
    k.recevoirLesDistants([
        { id: 'bob', nom: 'Bob', z: k.arriveeZ + 500, x: 0, temps: mien + 4 },
        { id: 'cyd', nom: 'Cyd', z: k.arriveeZ - 9000, x: 0, temps: 0 },
        { id: 'dan', nom: 'Dan', z: k.arriveeZ + 900, x: 0, temps: mien - 2 }
    ]);
    assert.equal(k.rang(), 2, 'le rang n\'est pas figé à l\'arrivée : il attend les temps des autres');
    assert.equal(k.bilan().rang, 2);
    assert.equal(k.bilan().classement.length, 4);
});

/* ── LE FIL, LA DURÉE, L'ÉCRAN PROJETÉ ─────────────────────────────────── */

test('SUR LE FIL : CE QUI PART D\'UNE TABLETTE REVIENT À LA MÊME PLACE SUR UNE AUTRE', () => {
    const k = course('ana');
    k.demarrer();
    for (let i = 0; i < 900; i++) { const p = k.portiqueActif; if (p) k.viser(p.voieJuste); k.avancer(1 / 60); }
    const part = kartVersLeFil(k);
    assert.ok(part.x >= 0 && part.x <= 1 && part.y >= 0 && part.y <= 30, 'dans le carré que le serveur accepte');
    assert.equal(part.temps, 0, 'pas de temps tant qu\'on n\'est pas arrivé');
    assert.equal(part.points, k.reussis.length);
    // Le serveur range en millièmes : on arrondit comme lui avant de relire.
    const pion = { id: 'ana', prenom: 'Ana', x: Math.round(part.x * 1000) / 1000, y: Math.round(part.y * 1000) / 1000, temps: 0 };
    const relu = kartDuFil(course('bob'), pion);
    assert.ok(Math.abs(relu.z - k.joueur.z) < k.arriveeZ / 20000 + 1, `distance : ${relu.z} contre ${k.joueur.z}`);
    assert.ok(Math.abs(relu.x - k.joueur.x) < 0.003);
    // À l'arrivée, le temps part en millièmes de seconde et revient en secondes.
    courir(k, 0);
    const fin = kartVersLeFil(k);
    assert.equal(fin.temps, Math.round(k.temps * 1000));
    assert.ok(fin.y >= ARRIVEE_SUR_LE_FIL, 'la ligne vaut vingt');
    assert.ok(Math.abs(kartDuFil(k, { id: 'x', y: 0, x: 0.5, temps: fin.temps }).temps - k.temps) < 0.001);
});

test('LA DURÉE LAISSE FINIR LE PLUS LENT — CELUI QUI SE TROMPE PARTOUT', () => {
    for (const allure of ['tranquille', 'normale', 'rapide']) {
        for (const portiques of [8, 12, 16]) {
            const k = course('ana', { portiques, allure });
            courir(k, 0.5, false);
            const duree = dureeDeLaCourse(portiques, allure);
            // Les feux (trois secondes) et l'ouverture de l'écran passent avant.
            assert.ok(k.temps + 6 < duree, `${portiques} portiques, ${allure} : ${k.temps.toFixed(0)} s de course, ${duree} s accordées`);
            assert.ok(duree >= 60 && duree <= 600, 'dans les bornes du serveur');
        }
    }
    assert.ok(dureeDeLaCourse(16, 'tranquille') > dureeDeLaCourse(8, 'tranquille'));
    assert.ok(dureeDeLaCourse(12, 'rapide') < dureeDeLaCourse(12, 'tranquille'));
});

test('L\'ÉCRAN PROJETÉ PLACE LES PORTIQUES OÙ LA PISTE LES A', () => {
    const k = course('ana', { portiques: 12 });
    const r = reperesDeLaPiste(12);
    assert.equal(r.portiques.length, 12);
    k.portiques.forEach((p, i) => assert.ok(Math.abs(r.portiques[i] - p.z / k.arriveeZ) < 1e-9, `portique ${i}`));
    assert.ok(r.depart > 0 && r.depart < r.portiques[0] && r.portiques[11] < 1);
});

test('À L\'ÉCRAN PROJETÉ : LES ARRIVÉS AU TEMPS, LES AUTRES À LA DISTANCE', () => {
    const ordre = classerLesKarts([
        // Bob a roulé plus loin qu'Ana APRÈS la ligne : c'est le temps qui
        // classe les arrivés, pas la distance du tour d'honneur.
        { prenom: 'Dan', temps: 0, y: 14 }, { prenom: 'Bob', temps: 21400, y: 21 },
        { prenom: 'Ana', temps: 17600, y: 20.4 }, { prenom: 'Cyd', temps: 0, y: 17.5 }]);
    assert.deepEqual(ordre.map((k) => k.prenom), ['Ana', 'Bob', 'Cyd', 'Dan']);
    assert.deepEqual(ordre.map((k) => k.rang), [1, 2, 3, 4]);
    assert.deepEqual(ordre.map((k) => k.arrive), [true, true, false, false]);
    assert.equal(ordre[0].part, 1, 'un kart qui a passé la ligne reste dessiné sur la ligne');
    assert.ok(Math.abs(ordre[3].part - 0.7) < 1e-9);
    assert.equal(habitDeClasse('bob').coque, habitDeClasse('bob').coque);
    assert.ok(HABITS_DE_CLASSE.includes(habitDeClasse('bob')));
});

/* ── LE FEU VERT, AU MÊME INSTANT POUR TOUTE LA CLASSE ─────────────────── */

// MESURÉ avec trois élèves connectés à quelques secondes d'intervalle
// (`tools/kartDeClasse.mjs`) : 830 ms puis 454 ms d'écart entre les départs
// quand chaque tablette comptait ses propres secondes ; 18 ms, 19 ms et 2 ms
// une fois le vert calé sur l'horloge du serveur.

test('L\'ÉCART D\'HORLOGE SE LIT AU MILIEU DE L\'ALLER-RETOUR', () => {
    // La tablette retarde de 1 250 ms ; la question met 40 ms à l'aller et
    // autant au retour.
    const parti = 100_000, revenu = 100_080;
    const serveur = parti + 40 + 1250;
    const m = ecartDHorloge(parti, revenu, serveur);
    assert.equal(m.ecart, 1250);
    assert.equal(m.allerRetour, 80);
    // L'heure du serveur, traduite ici : `debut − ecart`.
    assert.equal(500_000 - m.ecart, 498_750);
});

test('ON GARDE LA MESURE DU PLUS COURT ALLER-RETOUR', () => {
    const rapide = { ecart: 1250, allerRetour: 30 }, lente = { ecart: 1700, allerRetour: 900 };
    assert.equal(meilleurEcart(null, lente), lente);
    assert.equal(meilleurEcart(lente, rapide), rapide);
    assert.equal(meilleurEcart(rapide, lente), rapide, 'un battement qui a traîné ne déplace pas l\'heure');
});

const lire = (chemin) => fs.readFileSync(new URL(`../${chemin}`, import.meta.url), 'utf8');
const JEU = sansCommentaires(lire('js/games/multiKart.js'));

test('EN CLASSE, LES FEUX SUIVENT L\'HORLOGE — ILS NE COMPTENT PAS LEURS SECONDES', () => {
    assert.match(JEU, /if \(this\.classe && this\.vertA\) this\.feux = 2\.8 - \(this\.vertA - Date\.now\(\)\) \/ 1000;/);
    assert.match(sansCommentaires(lire('js/ui/jeuDeClasseUI.js')),
        /maPartie\.partirA\(monde\.jeu\.debut \* 1000 \+ VERT_APRES_MS - monde\.ecartMs\);/);
    assert.match(sansCommentaires(lire('js/core/jeuDistant.js')), /r\.ecartMs = horloge\.ecart;/);
    assert.match(lire('api/index.php'), /'ms' => \(int\) round\(microtime\(true\) \* 1000\)/);
});

test('L\'ÉLÈVE EN RETARD A SES TROIS FEUX, ET ON NE LES LUI REPREND PAS', () => {
    // On lit la MÉTHODE, de son nom à celui de la suivante — pas une fenêtre
    // de caractères, qui se périme au premier commentaire ajouté.
    const corps = JEU.slice(JEU.indexOf('    partirA(ms) {'), JEU.indexOf('    etatDeClasse() {'));
    assert.match(corps, /this\.phase !== 'feux' \|\| this\.vertTardif/, 'ni après le départ, ni deux fois pour un retardataire');
    assert.match(corps, /heure < Date\.now\(\) \+ 1200/);
    assert.match(corps, /this\.vertA = Date\.now\(\) \+ 2800;/);
});

/* ── CE QUI CHANGE À L'ÉCRAN DE L'ÉLÈVE, ET CE QUI NE CHANGE PAS SEUL ──── */

test('EN CLASSE : NI ÉCRAN DE DÉPART, NI « REJOUER », NI CARNET — ET CINQ TOUCHES', () => {
    assert.match(JEU, /classList\.toggle\('mk-voile--vu', !this\.isDemo && !this\.classe\)/);
    assert.match(JEU, /const sansRejouer = this\.enEvaluation \|\| !!this\.classe;/);
    const rapporter = JEU.slice(JEU.indexOf('    rapporter(p) {'), JEU.indexOf('    continuer() {'));
    assert.match(rapporter, /if \(this\.classe\) return;/, 'la course de classe n\'est l\'étape d\'aucun parcours');
    assert.match(JEU, /\/\^\[1-5\]\$\/\.test\(e\.key\)/, 'cinq arches, cinq touches');
    assert.doesNotMatch(JEU, /ta place peut changer/, 'la place d\'un arrivé est acquise : on ne dit pas le contraire');
    // Seul, le bilan dit toujours « sur 4 » : rien n'a bougé pour qui joue seul.
    assert.match(JEU, /Tu finis \$\{rangEcrit\(b\.rang\)\} sur 4\. /);
});

test('LE JEU DE CLASSE CONNAÎT LE KART, ET DIT LA RÈGLE PENDANT L\'ATTENTE', () => {
    const src = sansCommentaires(lire('js/ui/jeuDeClasseUI.js'));
    // Star Multi y est entré le 4 décembre, après le kart : voir tests/starMulti.test.mjs.
    // Et le sprint le 16 décembre : voir tests/sprintDeClasse.test.mjs.
    // Et Micro Math le 21 décembre : voir tests/microDeClasse.test.mjs.
    assert.match(src, /const EN_RESEAU = \['plateau', 'kart'(, 'star')?(, 'sprint')?(, 'micro')?(, 'lecon')?(, 'mot')?\];/);
    assert.match(src, /chacun a le sien/);
    assert.match(src, /if \(j\.type === 'kart'\) return lancerLaCourse\(j\);/);
    assert.match(lire('api/lib/jeu.php'), /const JEUX_DE_CLASSE = \[[^\]]*'kart'[^\]]*\];/);
});

/* ── LE PROFESSEUR : L'OUTIL DU DIRECT ET LE MUR ───────────────────────── */

test('L\'OUTIL DU DIRECT : SES BOUTONS SONT DANS LE RÉPARTITEUR, SES RÉGLAGES SONT RETENUS', () => {
    const src = sansCommentaires(lire('js/ui/espaceClasses.js'));
    // SA CARTE DANS LA GALERIE « JEUX DE CLASSE » (remarque 173).
    assert.match(src, /\{ outil: 'kart', nom: 'MultiKart'/);
    // Un crochet absent du répartiteur désigne un bouton qui se dessine et ne
    // fait rien — la leçon de `data-defi-tableau`.
    for (const crochet of ['data-kart-go', 'data-kart-stop', 'data-kart-projeter']) {
        assert.ok(src.split(`[${crochet}]`).length >= 2, `${crochet} n'est pas dans le répartiteur`);
        assert.ok(src.includes(` ${crochet}`), `${crochet} n'est sur aucun bouton`);
    }
    assert.match(src, /const CHAMPS_DU_KART = \['quoi', 'tables', 'portiques', 'allure', 'noms'\];/);
    assert.match(src, /retenirLaCourse\(e\.target\);/);
    assert.match(src, /reposerLaCourse\(racine\);/);
    assert.match(src, /dureeDeLaCourse\(portiques, allure\)/, 'la durée se déduit des portiques, elle ne se règle pas');
    assert.match(src, /if \(r\) ouvrirLaCourseProjetee\(cid\);/, 'lancée, la course s\'ouvre au mur sans autre clic');
});

test('AU MUR : LE PODIUM NOMME TROIS ÉLÈVES, LES AUTRES N\'ONT PAS DE RANG', () => {
    const src = sansCommentaires(lire('js/ui/kartProjeteUI.js'));
    assert.match(src, /arrives\.slice\(0, 3\)/, 'trois marches, pas trente lignes classées');
    assert.match(src, /const surLePodium = k\.arrive && k\.rang <= 3;/);
    assert.match(src, /\(k\.arrive \? '🏁' : ''\)/, 'un arrivé hors podium a un drapeau, pas un numéro');
    assert.match(src, /const nom = \(avecNoms \|\| surLePodium\) \? String\(k\.prenom \|\| ''\) : '';/);
    assert.match(src, /localeCompare\(String\(b\.prenom\), 'fr'\)/, 'les lignes sont rangées par prénom, pas par rang');
});

test('« hidden » CACHE VRAIMENT LE COMPTE À REBOURS ET LE PODIUM', () => {
    // Vu sur la première capture du mur : le « 1 » du compte à rebours restait
    // par-dessus toute la course, parce que la règle qui lui donne
    // « display: flex » l'emportait sur l'attribut.
    const css = lire('css/modules.css').replace(/\/\*[\s\S]*?\*\//g, '');
    assert.match(css, /\.kpj-compte\[hidden\], \.kpj-podium\[hidden\] \{ display: none; \}/);
});

/* ── QUAND LE SERVEUR NE RÉPOND PAS ────────────────────────────────────── */

test('SANS NOUVELLES DE LA CLASSE, LA TABLETTE NE S\'INVENTE PAS UNE PLACE', () => {
    // Rémy, 2 décembre : « Les jeux vifs dépendent trop du serveur et ca ne
    // fonctionne pas ». Mesuré en coupant la route du jeu (SERVEUR=muet node
    // tools/kartDeClasse.mjs) : les trois élèves finissaient leur course et
    // lisaient chacun « Tu es 1er sur 1 ». La course tient sans le serveur ; le
    // classement, non — et l'écran doit le dire.
    // ET DEPUIS QUE LA COURSE NE BAT PLUS À LA SECONDE (2 décembre), « reçu une
    // fois » ne suffit plus : arrivé, il faut que le serveur ait rangé notre
    // temps ; en route, des nouvelles de moins de douze secondes. REGARDÉ :
    // serveur coupé en pleine course, Léa lisait « 1er sur 15 », Tom était devant.
    const place = JEU.slice(JEU.indexOf('get placeConnue()'), JEU.indexOf('auxFeux()'));
    assert.match(place, /if \(!this\.classe\) return true;\s+if \(!this\.mondeRecu\) return false;/);
    assert.match(place, /if \(this\.course && this\.course\.joueur\.arrive !== null\) return !!this\.arriveeRangee;/);
    assert.match(place, /return Date\.now\(\) - \(this\.mondeRecuLe \|\| 0\) < FRAICHEUR_DU_MONDE_MS;/);
    assert.match(JEU, /const FRAICHEUR_DU_MONDE_MS = 12000;/);
    assert.match(JEU, /String\(p\.id\) === String\(this\.classe\.monId\) && Number\(p\.temps\) > 0\)\) \{\s+this\.arriveeRangee = true;/);
    const recevoir = JEU.slice(JEU.indexOf('    recevoirLeMonde(monde) {'), JEU.indexOf('    finDeLaClasse() {'));
    assert.match(recevoir, /this\.mondeRecu = true;/);
    const bilan = JEU.slice(JEU.indexOf('    montrerBilan() {'), JEU.indexOf('    gerbe(combien, couleurs) {'));
    assert.match(bilan, /!this\.placeConnue\s+\? `\$\{fini \? `Tu as fini en \$\{temps\}\.` : 'La course est finie\.'\} Le classement de la classe n'est pas arrivé jusqu'à ta tablette\.`/);
    // Le podium se cache par le style : il a un « display », que « hidden » ne bat pas.
    assert.match(bilan, /q\('mk-podium'\)\.style\.display = this\.placeConnue \? '' : 'none';/);
    // La pastille et l'annonce d'arrivée ne disent pas « 1er » non plus.
    assert.match(JEU, /const rang = this\.placeConnue \? \(k\.rangFinal \|\| k\.rang\(\)\) : 0;/);
    assert.match(JEU, /this\.placeConnue\s+\? `Arrivée ! \$\{rangEcrit\(ev\.rang\)\} sur \$\{this\.course\.rivaux\.length \+ 1\}` : 'Arrivée !'/);
});


/* ── LA COURSE SUR LE MODÈLE DU DÉFI : ELLE NE BAT PLUS À LA SECONDE ───── */
//
// RÉMY, 2 décembre : « Les jeux vifs dépendent trop du serveur et ca ne
// fonctionne pas ». Puis, à l'idée de bâtir la course sur le modèle du défi :
// « ok pour 2 ». MESURÉ avant (`tools/kartDeClasse.mjs`) : 55 appels par minute
// et par tablette. Après : 18.

test('LE FIL BAT VITE AUX FEUX, LENTEMENT EN COURSE — ET POUSSE L\'ARRIVÉE SANS ATTENDRE', async () => {
    const ui = sansCommentaires(lire('js/ui/jeuDeClasseUI.js'));
    assert.match(ui, /export const PAS_AUX_FEUX_MS = 1000;/);
    assert.match(ui, /export const PAS_EN_COURSE_MS = 4000;/);
    // LE RYTHME EST UNE FONCTION, relue à chaque tour : vite aux feux (on y
    // règle l'horloge), vite tant qu'une arrivée n'est pas rangée, lent sinon.
    assert.match(ui, /pasMs: \(\) => \(maPartie\.auxFeux\(\)\s+\|\| \(Number\(\(course\.dernierEtat \|\| \{\}\)\.temps\) > 0 && !course\.acquis\)\s+\? PAS_AUX_FEUX_MS : PAS_EN_COURSE_MS\),/);
    assert.match(ui, /surLArrivee: \(\) => \{ if \(leFil\) leFil\.pousser\(\); \}/);
    assert.match(JEU, /if \(this\.classe && this\.classe\.surLArrivee\) this\.classe\.surLArrivee\(\);/);
    assert.match(JEU, /auxFeux\(\) \{\s+return this\.phase === 'accueil' \|\| this\.phase === 'feux';/);
    const fil = sansCommentaires(lire('js/core/jeuDistant.js'));
    assert.match(fil, /const pas = typeof o\.pasMs === 'function' \? o\.pasMs\(\) : o\.pasMs;/);
    assert.match(fil, /pousser\(\) \{\s+if \(!vivant\) return;\s+dernier = enVol \? 0 : Date\.now\(\);\s+envoyer\(\);/);
    // LE PLATEAU, LUI, GARDE SA SECONDE : il n'a pas de rythme à lui.
    assert.match(fil, /Number\(pas\) > 0 \? Number\(pas\) : PAS_MS/);
    assert.match(fil, /const PAS_MS = 1000;/);
});

test('UNE ARRIVÉE SE LIVRE APRÈS LA FIN, ÉCRAN FERMÉ COMPRIS — et jamais dans la course suivante', () => {
    const ui = sansCommentaires(lire('js/ui/jeuDeClasseUI.js'));
    // La tablette dit de quelle course elle parle, et le serveur se tait si ce n'est plus celle-là.
    assert.match(ui, /course\.dernierEtat = \{ \.\.\.maPartie\.monEtat\(\), debut: course\.debut \};/);
    assert.match(sansCommentaires(lire('js/core/jeuDistant.js')),
        /if \(Number\(etat\.debut\) > 0\) corps\.debut = Math\.round\(Number\(etat\.debut\)\);/);
    const php = lire('api/lib/jeu.php');
    assert.match(php, /if \(isset\(\$corps\['debut'\]\) && \(int\) \$corps\['debut'\] !== \$debut\) \{\s+return;/);
    assert.match(php, /const KART_APRES_LA_FIN = 300;/);
    // LE PLANCHER DU TEMPS : deux secondes par portique, et plus « dix secondes avant maintenant ».
    assert.match(php, /\$temps = max\(1, min\(\$ecoule \+ 1000, max\(\$plancher, \$annonce\)\)\);/);
    // LE PLANCHER DU KART RESTE DEUX SECONDES PAR PORTIQUE ; le sprint a le sien.
    assert.match(php, /: 2000 \* \$portiques;/);
    assert.match(lire('api/index.php'), /if \(\$classe && courseEncoreOuverte\(\$classe\)\) \{\s+poserMonPion\(\$eleve, \$classe, \$corps\);/);
    // LE FIL NE SE LÂCHE QUE QUAND IL N'Y A PLUS RIEN À DIRE.
    assert.match(ui, /if \(!aLivrer \|\| !monde\.encore \|\| course\.essais > ESSAIS_APRES_LA_FIN\) clore\(\);/);
    // ET FERMER L'ÉCRAN NE LE COUPE PAS : il passe en fond — sans que le
    // rappel de `fermer` par l'écran lui-même le referme aussitôt.
    const fermer = ui.slice(ui.indexOf('function fermer() {'), ui.indexOf('function dejaJoue'));
    assert.match(fermer, /if \(!fil && !partie\) return;/);
    assert.match(fermer, /const reste = fil && aLivrer\(\) === fil \? fil : null;/);
    assert.match(fermer, /enFond = reste;\s+if \(fil && fil !== reste\) fil\.fermer\(\);/);
    // Sans écran, on n'insiste pas indéfiniment, et la course suivante le coupe.
    assert.match(ui, /else if \(\+\+course\.sansEcran > ESSAIS_APRES_LA_FIN\) setTimeout\(clore, 0\);/);
    assert.match(ui, /if \(enFond\) \{ enFond\.fermer\(\); enFond = null; \}/);
    assert.match(ui, /Number\(monde\.jeu\.debut\) !== Number\(course\.debut\)\) clore\(\);/);
});

test('LE KART VOYAGE AVEC SON ÂGE, DU SERVEUR À LA PISTE', () => {
    assert.match(lire('api/lib/jeu.php'), /\$pion\['age'\] = max\(0, \$maintenant - \(int\) \$l\['maj'\]\);/);
    const k = course('ana');
    assert.equal(kartDuFil(k, { id: 'bob', prenom: 'Bob', x: 0.5, y: 10, temps: 0, age: 3 }).age, 3);
    assert.equal(kartDuFil(k, { id: 'bob', prenom: 'Bob', x: 0.5, y: 10, temps: 0 }).age, 0, 'un serveur d\'avant ne le dit pas : zéro');
});

test('AU MUR : UNE LECTURE TOUTES LES DEUX SECONDES, ET LE KART GLISSE QUATRE SECONDES VERS SA NOUVELLE', () => {
    assert.match(sansCommentaires(lire('js/ui/kartProjeteUI.js')), /export const PAS_DU_MUR_DES_KARTS_MS = 2000;/);
    const css = lire('css/modules.css').replace(/\/\*[\s\S]*?\*\//g, '');
    const regle = css.match(/\.kpj-kart \{[^}]*\}/);
    assert.ok(regle, 'la règle du kart existe');
    // QUATRE SECONDES : l'écart entre deux nouvelles d'un même kart
    // (`PAS_EN_COURSE_MS`). Une seconde, et le kart s'arrêterait trois
    // secondes sur quatre.
    assert.match(regle[0], /transition: left 4s linear;/);
});

// LA GRILLE FINE, ET LA FRISE « DANS CHAQUE MARCHE » (remarque 150).
//
// Rémy : « comment pourrait-on bien lire sur un graphique les marches et
// l'adaptabilité », puis, entre trois maquettes, « je pense que 1, c'est
// bien » ; et, pour la frise de « Je définis » dans les autres exercices à
// marches : « je pense que le 3 c'est mieux » — un interrupteur. Le parcours
// d'un vrai professeur puis d'un vrai élève, au téléphone, est mesuré dans
// tools/grilleAide.mjs ; ici, les règles.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
// LE REGISTRE DES ACTIVITÉS D'ABORD : sans lui, le schéma d'un exercice n'a
// que ses propres réglages — ni les marches, ni ceux de l'aide.
import '../js/core/activities/index.js';
import {
    deroulePremierCoup, aideAuRang, friseParMarche, PARAMS_AIDE,
    etatDepart, etatDeMarche, escalierParMarche, aideSelonEtat, apresReponse, filetAuRang,
    lireZones, ecrireZones, filetPropre, MODELES_FRISE, zonesDuModele
} from '../js/core/aide.js';
import { zoneDeMarche } from '../js/core/progression.js';
import { getExerciseById, paramSchemaOf } from '../js/data/catalog.js';
import { apercuAideHtml, porteeDuJeu, marchesDuJeu, partageApresPoignee, filetParDefaut } from '../js/games/configUI.js';

const forme = (a) => (a.clavier ? 'k' : String(a.propositions));
const ligne = (liste) => liste.map(forme).join(' ');

/** Les marches de Prio-Bot Calcul, telles que la séance les découpe. */
const PRIO = getExerciseById('calc-prio-resultat');
const MARCHES_PRIO = paramSchemaOf(PRIO).find(p => p.type === 'marches');
const marcheDe = (params, total) => (r) => zoneDeMarche(MARCHES_PRIO, params, r, total);

// ── LE MOTEUR ────────────────────────────────────────────────────────────────

test('AU PLUS TÔT, C\'EST LA SÉANCE REJOUÉE : l\'escalier recommence dans chaque marche', () => {
    const p = { marches: ['1', '2'] };
    assert.equal(ligne(deroulePremierCoup(p, 12, marcheDe(p, 12))), '2 2 4 4 k k 2 2 4 4 k k');
    // Sans marches, l'escalier de l'exercice entier, celui d'avant la remarque 146.
    assert.equal(ligne(deroulePremierCoup({}, 12)), '2 2 2 4 4 k k k k k k k');
    // « Autoriser le clavier » décoché : on monte jusqu'aux propositions, et l'on s'y arrête.
    assert.equal(ligne(deroulePremierCoup({ ...p, clavier: false }, 12, marcheDe(p, 12))),
        '2 2 4 4 4 4 2 2 4 4 4 4');
});

test('« DANS CHAQUE MARCHE » : la frise d\'une marche, reprise par chacune à sa longueur', () => {
    const p = { marches: ['1', '2'], repartition: '2:2,3:4,1:k', frise: 'marche' };
    assert.equal(ligne(deroulePremierCoup(p, 12, marcheDe(p, 12))), '2 2 4 4 4 k 2 2 4 4 4 k');
    // Trois marches de quatre : les mêmes PROPORTIONS, au plus près.
    const quatre = (r) => ({ de: Math.floor((r - 1) / 4) * 4 + 1, n: 4 });
    assert.equal(ligne(deroulePremierCoup(p, 12, quatre)), '2 4 4 k 2 4 4 k 2 4 4 k');
    // Au rang 7, on est à la première question de la seconde marche.
    assert.equal(forme(aideAuRang(p, 7, 12, { de: 7, n: 6 })), '2');
    assert.equal(forme(aideAuRang(p, 12, 12, { de: 7, n: 6 })), 'k');
});

test('L\'ANCIEN SENS RESTE LE DÉFAUT : une étape d\'avant garde sa frise sur tout l\'exercice', () => {
    const avant = { marches: ['1', '2'], repartition: '2:2,3:4,1:k' };
    assert.equal(ligne(deroulePremierCoup(avant, 12, marcheDe(avant, 12))), '2 2 4 4 4 k k k k k k k');
    assert.equal(friseParMarche(avant, { de: 1, n: 6 }), false);
    const reglage = PARAMS_AIDE.find(x => x.id === 'frise');
    assert.ok(reglage, 'le réglage « frise » manque');
    assert.equal(reglage.default, 'exercice');
    assert.equal(reglage.cache, true, 'la portée se règle à l\'interrupteur, pas dans un champ à elle');
});

test('UNE SEULE MARCHE : l\'exercice est la marche, la frise s\'y pose à ses proportions', () => {
    const p = { repartition: '2:2,3:4,1:k', frise: 'marche' };
    // Comme le panneau la montre : douze questions, 4 · 6 · 2.
    assert.equal(ligne(deroulePremierCoup(p, 12)), '2 2 2 2 4 4 4 4 4 4 k k');
});

// ── LE PANNEAU ───────────────────────────────────────────────────────────────

/** Le panneau du professeur sur Prio-Bot Calcul, douze questions, deux marches. */
function panneau(params, frise) {
    const lues = marchesDuJeu(PRIO, 12, { marches: ['1', '2'], repartitionMarches: '' });
    const portee = porteeDuJeu(PRIO, 12, lues, frise, params.repartition);
    return {
        portee,
        html: apercuAideHtml({ ...params, frise }, portee.editable.n, PRIO.id, 0, true, { portee })
    };
}
const cles = (html) => [...html.matchAll(/class="cfg-g-col[^"]*"\s+data-q="\d+" data-cle="(\w?)"/g)]
    .map(m => m[1] || '·').join(' ');

test('EN ADAPTATIF, LA GRILLE : une colonne par question, les marches en tête, le couloir dessous', () => {
    const { html } = panneau({ repartition: 'auto' });
    assert.equal((html.match(/class="cfg-g-col[ "]/g) || []).length, 12);
    assert.equal((html.match(/class="cfg-g-marche /g) || []).length, 2, 'les deux marches en tête');
    // Prio-Bot ne fabrique que trois propositions : la grille montre ce que l'élève VERRA.
    assert.equal(cles(html), '2 2 3 3 k k 2 2 3 3 k k');
    assert.match(html, /cfg-g-couloir--2/, 'pas de couloir sous le plus rapide');
    assert.match(html, /au plus tôt/);
    assert.doesNotMatch(html, /data-zone=/, 'en adaptatif, on choisit une question, pas une zone');
    assert.doesNotMatch(html, /data-borne=/, 'rien à tirer en adaptatif');
    assert.doesNotMatch(html, /data-frise=/, 'l\'interrupteur n\'a de sens qu\'en « Je définis »');
});

test('« JE DÉFINIS » DANS CHAQUE MARCHE : l\'interrupteur, une marche franche, l\'autre qui la reprend', () => {
    const { html, portee } = panneau({ repartition: '2:2,3:4,1:k' }, 'marche');
    assert.deepEqual(portee.editable, { de: 1, n: 6, id: '1' });
    assert.match(html, /data-frise="marche"[^>]*aria-pressed="true"/);
    assert.equal(cles(html), '2 2 3 3 3 k 2 2 3 3 3 k');
    assert.equal((html.match(/cfg-g-col--echo/g) || []).length, 6, 'la seconde marche reprend la frise');
    assert.equal((html.match(/data-borne="/g) || []).length, 2, 'deux bornes, dans la marche qu\'on règle');
    // LA PLAGE DES BORNES COUVRE EXACTEMENT LA MARCHE : c'est elle que le geste mesure.
    assert.match(html, /data-bande style="left:0\.000%;width:50\.000%"/);
    // LE TITRE NOMME LA MARCHE QU'ON RÈGLE — remarque 157 : chacune a sa frise,
    // la seconde la reprend tant qu'on ne l'a pas touchée.
    assert.match(html, /dans la marche « [^»]+ » \(6 questions\)/);
    assert.match(html, /data-choisir-marche="2"/, 'la seconde se touche pour se régler');
});

test('« SUR TOUT L\'EXERCICE » : une seule frise traverse les marches', () => {
    const { html, portee } = panneau({ repartition: '6:2,4:4,2:k' }, 'exercice');
    assert.deepEqual(portee.editable, { de: 1, n: 12 });
    assert.match(html, /data-frise="exercice"[^>]*aria-pressed="true"/);
    assert.equal(cles(html), '2 2 2 2 2 2 3 3 3 3 k k');
    assert.doesNotMatch(html, /cfg-g-col--echo/);
    assert.match(html, /data-bande style="left:0\.000%;width:100\.000%"/);
});

test('CÔTÉ ÉLÈVE, L\'ADAPTATIF NE MONTRE RIEN ; SA FRISE, ELLE, SE VOIT SANS SE RÉGLER', () => {
    assert.equal(apercuAideHtml({ repartition: 'auto' }, 12, PRIO.id, 0, false), '');
    const vue = apercuAideHtml({ repartition: '2:2,3:4,1:k', frise: 'marche' }, 6, PRIO.id, 0, false);
    assert.match(vue, /Comment tu répondras, dans chaque marche \(6 questions\)/);
    assert.doesNotMatch(vue, /data-borne=|data-prog=|data-frise=/);
});

test('PYTHAGORE : pas d\'interrupteur, et les marches sans propositions sont grisées', () => {
    const py = getExerciseById('geo-pythagore');
    const lues = marchesDuJeu(py, 12, { marches: ['2', '3', '4'], repartitionMarches: '' });
    const portee = porteeDuJeu(py, 12, lues, undefined, 'auto');
    const html = apercuAideHtml({ repartition: 'auto', marches: ['2', '3', '4'] }, portee.editable.n,
        py.id, 0, true, { portee });
    assert.doesNotMatch(html, /data-frise=/);
    // Trois marches de quatre : la 2 (la phrase) n'a pas de QCM ; la 3 et la 4
    // montent 2, 4, 4, clavier — l'escalier réglé sur une marche de quatre.
    assert.equal(cles(html), '· · · · 2 4 4 k 2 4 4 k', 'la marche 2 (la phrase) n\'a pas de QCM');
});

// ── LES COULEURS ─────────────────────────────────────────────────────────────

test('LES MARCHES NE PRENNENT AUCUNE COULEUR DE L\'AIDE', () => {
    // Rémy : « on a un vert pour les étapes mais aussi vert pour QCM 2 ».
    const css = readFileSync('css/modules.css', 'utf8');
    const fond = (cle) => {
        const m = css.match(new RegExp(`\\.cfg-zone--${cle} \\{ background: (#[0-9a-f]{6})`));
        assert.ok(m, `pas de couleur pour .cfg-zone--${cle}`);
        return m[1];
    };
    const aide = ['2', '3', '4', '6', 't', 'k'].map(fond);
    const marches = [0, 1, 2, 3, 4, 5].map(k => fond(`m${k}`));
    for (const c of marches) assert.ok(!aide.includes(c), `la couleur ${c} sert aux marches ET à l'aide`);
    assert.equal(new Set(marches).size, 6, 'deux marches de la même couleur');
});

test('LA LISTE À COCHER PORTE UNE PASTILLE, COLORÉE COMME LA BANDE', () => {
    const src = sansCommentaires(readFileSync('js/games/configUI.js', 'utf8'));
    assert.match(src, /class="cfg-puce" data-puce="\$\{escapeAttr\(m\.id\)\}"/);
    // La pastille prend le rang de la barre (`k % 6`), recalculé quand on coche.
    const i = src.indexOf('export function rafraichirBarreMarches');
    const corps = src.slice(i, src.indexOf('\n}\n', i));
    assert.match(corps, /cfg-zone--m\$\{k\}/);
});

// ── LES POIGNÉES DES MARCHES, SUR LA GRILLE (remarque 151) ───────────────────

test('LA POIGNÉE D\'UNE MARCHE DÉPLACE DES QUESTIONS SANS TOUCHER AU TOTAL, ET NE VIDE JAMAIS UNE MARCHE', () => {
    assert.deepEqual(partageApresPoignee([6, 6], 0, 8), [8, 4]);
    assert.deepEqual(partageApresPoignee([5, 4, 3], 1, 7), [5, 2, 5]);
    // Tirée au bout : la voisine garde une question. La barre du dessus, elle,
    // peut vider une marche — elle la montre en creux ; la grille n'a pas de
    // colonne pour une marche vide.
    assert.deepEqual(partageApresPoignee([6, 6], 0, 12), [11, 1]);
    assert.deepEqual(partageApresPoignee([6, 6], 0, 0), [1, 11]);
    for (const c of [0, 3, 7, 12, 40]) {
        const p = partageApresPoignee([5, 4, 3], 1, c);
        assert.equal(p.reduce((s, n) => s + n, 0), 12, 'le total a bougé');
        assert.ok(p.every(n => n >= 1), `une marche vidée : ${p}`);
    }
});

/** Le panneau du professeur sur Prio-Bot, marches et partage au choix. */
function panneauMarches(marches, repartitionMarches) {
    const lues = marchesDuJeu(PRIO, 12, { marches, repartitionMarches });
    const portee = porteeDuJeu(PRIO, 12, lues, undefined, 'auto');
    return apercuAideHtml({ repartition: 'auto' }, portee.editable.n, PRIO.id, 0, true, { portee });
}

test('UNE POIGNÉE ENTRE DEUX MARCHES VOISINES, ET LE COMPTE SUR CHAQUE BANDE', () => {
    const html = panneauMarches(['1', '2'], '');
    assert.equal((html.match(/data-borne-grille="/g) || []).length, 1);
    assert.match(html, /data-borne-grille="0"\s+style="left:50\.000%"/);
    assert.equal((html.match(/<em>6 q\.<\/em>/g) || []).length, 2);
    const trois = panneauMarches(['1', '2', '3'], '5,4,3');
    assert.equal((trois.match(/data-borne-grille="/g) || []).length, 2);
});

test('PAS DE POIGNÉE PAR-DESSUS UNE MARCHE VIDE, NI CÔTÉ ÉLÈVE', () => {
    // La marche 2 est vide : elle n'a pas de colonne, et c'est la barre du
    // dessus, qui la montre en creux, qui sait la remplir.
    const html = panneauMarches(['1', '2', '3'], '6,0,6');
    assert.equal((html.match(/class="cfg-g-marche /g) || []).length, 2);
    assert.doesNotMatch(html, /data-borne-grille=/);
    const eleve = apercuAideHtml({ repartition: '2:2,3:4,1:k', frise: 'marche' }, 6, PRIO.id, 0, false);
    assert.doesNotMatch(eleve, /data-borne-grille=/);
});

// ── LE FILET DE « JE DÉFINIS » (remarque 152) ────────────────────────────────

/**
 * UNE SÉANCE REJOUÉE comme `itemSession` la mène : l'escalier et le filet
 * remis à zéro au début d'une marche, l'aide de `aideSelonEtat`, le verdict de
 * `apresReponse` avec le nombre de crans cochés. `rep` : 1 juste du premier
 * coup, 0 faux, 2 juste au deuxième essai. `etatNul` : une séance notée.
 */
function seance(params, total, marcheDe, rep, { etatNul = false } = {}) {
    let etat = etatDepart();
    const vus = [];
    for (let r = 1; r <= total; r++) {
        const m = marcheDe(r);
        if (escalierParMarche(params, m) && m.de === r) etat = etatDeMarche(m.n);
        if (m && m.de === r && etat.filet) etat = { ...etat, filet: null };
        vus.push(forme(aideSelonEtat(params, etatNul ? null : etat, r, total, m)));
        const crans = filetAuRang(params, r, total, m);
        const v = rep[r - 1] ?? 1;
        etat = apresReponse(etat, { reussi: v !== 0, duPremierCoup: v === 1, crans: crans ? crans.length - 1 : 0 });
    }
    return vus.join(' ');
}
const SIX = (r) => (r <= 6 ? { de: 1, n: 6 } : { de: 7, n: 6 });
const GALERE = [1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1];

test('LE FILET : DEUX FAUTES, UN CRAN PLUS BAS PARMI CE QUI EST COCHÉ ; DEUX RÉUSSITES, UN CRAN VERS LA FRISE', () => {
    const p = { repartition: '2:2,3:4/2,1:k/42', frise: 'marche' };
    // Questions 3 et 4 ratées : la 5 en deux propositions ; la 5 et la 6
    // réussies : il remonte, la 6 (clavier sur la frise) se voit en quatre.
    // La marche 2 repart de la frise.
    assert.equal(seance(p, 12, SIX, GALERE), '2 2 4 4 2 4 2 2 4 4 4 k');
    // Qui ne se trompe pas voit la frise, filet ou pas.
    assert.equal(seance(p, 12, SIX, []), '2 2 4 4 4 k 2 2 4 4 4 k');
    // Juste au deuxième essai, c'est une faute : « se trompe deux fois de suite ».
    assert.equal(seance(p, 12, SIX, [1, 1, 2, 2, 1, 1]), '2 2 4 4 2 4 2 2 4 4 4 k');
});

test('SANS FILET, LA FRISE STRICTE — LES ÉTAPES D\'AVANT, ET LES SÉANCES NOTÉES', () => {
    const avant = { repartition: '2:2,3:4,1:k', frise: 'marche' };
    assert.equal(seance(avant, 12, SIX, GALERE), '2 2 4 4 4 k 2 2 4 4 4 k');
    const p = { repartition: '2:2,3:4/2,1:k/42', frise: 'marche' };
    assert.equal(seance(p, 12, SIX, GALERE, { etatNul: true }), '2 2 4 4 4 k 2 2 4 4 4 k',
        'en évaluation, le filet joue — la note mesurerait l\'aide reçue');
});

test('LE FILET NE DESCEND PAS PLUS BAS QUE CE QUI EST COCHÉ', () => {
    // Au clavier, « 4 » coché et pas « 2 » : six fautes de suite, et il reste à 4.
    const p = { repartition: '2:k/4' };
    assert.equal(seance(p, 6, () => null, [0, 0, 0, 0, 0, 0]), 'k k 4 4 4 4');
    // Et il remonte après deux réussites, sans avoir à remonter des crans qui n'existent pas.
    assert.equal(seance(p, 8, () => null, [0, 0, 0, 0, 0, 0, 1, 1]), 'k k 4 4 4 4 4 4');
    assert.equal(seance({ repartition: '9:k/4' }, 9, () => null, [0, 0, 0, 0, 1, 1, 1]), 'k k 4 4 4 4 k k k');
});

test('LE FILET S\'ÉCRIT DANS LA ZONE, ET SE RELIT', () => {
    const z = lireZones({ repartition: '2:2,3:4/2,1:k/42' }, 6);
    assert.deepEqual(z, [{ n: 2, mode: '2' }, { n: 3, mode: '4', filet: ['2'] }, { n: 1, mode: 'k', filet: ['4', '2'] }]);
    assert.equal(ecrireZones(z), '2:2,3:4/2,1:k/42');
    // Une zone d'avant reste sans filet ; un filet vide se garde (strict, mais écrit).
    assert.equal(ecrireZones(lireZones({ repartition: '2:2,4:4/' }, 6)), '2:2,4:4/');
    // Rien au-dessus de la zone, ni le clavier, ni « toutes » : seulement des crans plus aidés.
    assert.deepEqual(filetPropre(['k', 't', '4', '6', '2'], '4'), ['2']);
    assert.deepEqual(filetPropre(['2', '4'], 'k'), ['4', '2']);
});

test('LES DEUX MODÈLES DEMANDÉS : « QCM 4, PUIS CLAVIER » ET « CLAVIER »', () => {
    // Rémy : « dans le modèle ajoute un QCM 4, clavier et un clavier ».
    assert.ok(MODELES_FRISE.some(m => m.nom === 'QCM 4, puis clavier'));
    assert.ok(MODELES_FRISE.some(m => m.nom === 'Clavier'));
    assert.equal(ecrireZones(zonesDuModele('q4k', 6)), '3:4,3:k');
    assert.equal(ecrireZones(zonesDuModele('k', 6)), '6:k');
});

test('LE PANNEAU : LES CASES DU FILET SOUS LA ZONE, ET LES HACHURES DE CE QUI EST COCHÉ', () => {
    const lues = marchesDuJeu(PRIO, 12, { marches: ['1', '2'], repartitionMarches: '' });
    const portee = porteeDuJeu(PRIO, 12, lues, 'marche', '2:2,3:3/2,1:k/3');
    const params = { repartition: '2:2,3:3/2,1:k/3', frise: 'marche' };
    // La zone du clavier choisie : « 3 » coché, « 2 » non.
    const html = apercuAideHtml(params, 6, PRIO.id, 2, true, { portee });
    assert.match(html, /data-zfilet="3"\s+aria-pressed="true"/);
    assert.match(html, /data-zfilet="2"\s+aria-pressed="false"/);
    // Sous la zone du clavier, seule la rangée 3 est hachurée ; sous la zone à 3, la rangée 2.
    assert.equal((html.match(/cfg-g-couloir--3/g) || []).length, 2, 'questions 6 et 12');
    assert.equal((html.match(/cfg-g-couloir--2/g) || []).length, 6, 'questions 3 à 5 et 9 à 11');
    assert.match(html, /où il peut redescendre/);
    // En évaluation : les cases grisées, et plus de hachures.
    const notee = apercuAideHtml(params, 6, PRIO.id, 2, true, { portee, evaluation: true });
    assert.match(notee, /Pas de filet en évaluation/);
    assert.match(notee, /data-zfilet="3"\s+aria-pressed="true" disabled/);
    assert.doesNotMatch(notee, /cfg-g-couloir/);
    // La zone à deux propositions n'a rien dessous.
    assert.match(apercuAideHtml(params, 6, PRIO.id, 0, true, { portee }), /c'est déjà le plus aidé/);
});

test('UNE FRISE NEUVE PART AVEC LE FILET DE L\'ESCALIER, SOUS CE QUE L\'ÉLÈVE VERRA', () => {
    // Prio-Bot ne fait que trois propositions : sous une zone « 4 » (vue en
    // trois), le filet ne propose pas « 3 », qui serait le même cran.
    assert.deepEqual(filetParDefaut('4', ['2', '3', 'k']), ['2']);
    assert.deepEqual(filetParDefaut('k', ['2', '3', 'k']), ['3', '2']);
    // Pythagore va jusqu'à quatre : au clavier, 4 puis 2 — les crans de l'escalier.
    assert.deepEqual(filetParDefaut('k', ['2', '3', '4', 'k']), ['4', '2']);
    assert.deepEqual(filetParDefaut('2', ['2', '3', '4', 'k']), []);
});

// LE DÉFI DE LA CLASSE, MIEUX RANGÉ ET CLASSÉ AUTREMENT.
//
// Rémy, 2 décembre : « Les défis de la classe ca cartonne, peut être améliorer
// ou mieux classer, ou penser encore à un autres système. » Puis, aux idées
// proposées : « ok pour 1,2,3,4,5 ».
//
// Ce fichier garde ce qui tourne SANS ÉCRAN :
//   · l'idée 1 — la liste des exercices du défi, rangée (`core/defiListe.js`) ;
//   · les idées 3 et 4 — au progrès et aux paliers (`core/defiClassement.js`),
//     et les charnières qui les branchent dans les deux écrans.
// Le serveur est gardé par `php tools/testApi.php` (qui monte sur le podium du
// progrès, aucun prénom aux paliers), et le chemin de trois postes par
// `node tools/defiAutrement.mjs`.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import { exercices as exercises } from '../js/data/catalog.js';
import {
    RECENTS_MONTRES, niveauDeLaClasse, niveauxCourts, niveauxDuDefi, rangerLesExercicesDuDefi
} from '../js/core/defiListe.js';
import {
    MEDAILLES, classementDe, ecrireLEcart, finAuProgres, finAuxPaliers, medailleDe,
    paliersPourOr, paliersSurs, persoDuDefi, prochainPalier, regleDuClassement
} from '../js/core/defiClassement.js';

const lire = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const echapper = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const plat = (html) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

/* ───────────────────────────── IDÉE 1 : LA LISTE RANGÉE ───────────────────── */

const exo = (id, title, niveaux, chemin, generatorId = 'g') =>
    ({ id, title, generatorId, tags: { niveaux, chemin } });
const PETIT = [
    exo('z-racines', 'Racines carrées', ['4ème', '3ème'], ['Nombres et calculs', 'Puissances']),
    exo('a-add', 'Additions', ['CM2', '6ème'], ['Nombres et calculs', 'Calcul mental']),
    exo('b-frac', 'Fractions', ['6ème', '5ème'], ['Nombres et calculs', 'Fractions']),
    exo('c-aires', 'Aires', ['6ème'], ['Grandeurs et mesures', 'Aires']),
    exo('d-zero', 'Calcul de tête', ['5ème'], ['Nombres et calculs', 'Calcul mental']),
    exo('e-sans', 'Sans niveau', [], ['Nombres et calculs', 'Calcul mental']),
    exo('f-fiche', 'Une fiche sans générateur', ['6ème'], ['Nombres et calculs', 'Calcul mental'], '')
];

test('LE NIVEAU D\'UNE CLASSE SE LIT DANS SON NOM, ET UNE CLASSE SANS NIVEAU VOIT TOUT', () => {
    assert.equal(niveauDeLaClasse('6e B'), '6ème');
    assert.equal(niveauDeLaClasse('6ème'), '6ème');
    assert.equal(niveauDeLaClasse('5E3'), '5ème');
    assert.equal(niveauDeLaClasse('Quatrième'), '4ème');
    assert.equal(niveauDeLaClasse('3 A'), '3ème');
    assert.equal(niveauDeLaClasse('CM2 de Mme Roux'), 'CM2');
    assert.equal(niveauDeLaClasse('Seconde 4'), '2nde');
    // '' ET NON UN NIVEAU PAR DÉFAUT : un « Club maths » doit voir tout le
    // catalogue, pas les exercices de sixième parce qu'il fallait bien choisir.
    assert.equal(niveauDeLaClasse('Club maths'), '');
    assert.equal(niveauDeLaClasse(''), '');
    assert.equal(niveauDeLaClasse(null), '');
});

test('LA SÉANCE EN COURS PASSE DEVANT, DANS SON ORDRE À ELLE — puis les derniers défis, puis les thèmes', () => {
    const g = rangerLesExercicesDuDefi(PETIT, {
        sousLaMain: [{ id: 'c-aires', titre: 'Les aires du jour' }, { id: 'a-add' }, { id: 'inconnu' }],
        recents: ['b-frac', 'duel:z-racines', 'a-add'],
        niveau: ''
    });
    assert.deepEqual(g.map(x => x.cle).slice(0, 2), ['seance', 'recents']);
    assert.deepEqual(g[0].exercices.map(e => e.id), ['c-aires', 'a-add'], 'l\'ordre de la séance, pas l\'alphabet');
    assert.equal(g[0].exercices[0].titre, 'Les aires du jour', 'le titre donné dans la séance est gardé');
    // LES DERNIERS DÉFIS NE REDISENT PAS LA SÉANCE, et un duel est le même
    // exercice qu'on relancera : son préfixe tombe.
    assert.deepEqual(g[1].exercices.map(e => e.id), ['b-frac', 'z-racines']);
    assert.ok(g.slice(2).every(x => x.cle.startsWith('theme:')));
});

test('LES THÈMES SONT COMPLETS : un exercice de la séance reste AUSSI à sa place dans son thème', () => {
    const g = rangerLesExercicesDuDefi(PETIT, { sousLaMain: [{ id: 'a-add' }], niveau: '' });
    const themes = g.filter(x => x.cle.startsWith('theme:')).flatMap(x => x.exercices.map(e => e.id));
    assert.ok(themes.includes('a-add'), 'on le trouve où on le cherche');
    assert.equal(new Set(themes).size, themes.length, 'mais jamais deux fois dans les thèmes');
    assert.ok(!themes.includes('f-fiche'), 'un exercice sans générateur ne se lance pas en défi');
});

test('LE NIVEAU FILTRE LES THÈMES, JAMAIS LA SÉANCE NI LES DERNIERS DÉFIS', () => {
    const g = rangerLesExercicesDuDefi(PETIT, {
        sousLaMain: [{ id: 'z-racines' }], recents: ['d-zero'], niveau: '6ème'
    });
    assert.deepEqual(g[0].exercices.map(e => e.id), ['z-racines'], 'la séance d\'une 6e peut porter un exercice de 4e');
    assert.deepEqual(g[1].exercices.map(e => e.id), ['d-zero']);
    const themes = g.filter(x => x.cle.startsWith('theme:')).flatMap(x => x.exercices.map(e => e.id));
    assert.deepEqual([...themes].sort(), ['a-add', 'b-frac', 'c-aires', 'e-sans'],
        'les 6e, plus l\'exercice sans niveau — qui vaut pour tous');
});

test('DANS UN THÈME : DU PLUS JEUNE AU PLUS ÂGÉ, PUIS PAR TITRE', () => {
    const g = rangerLesExercicesDuDefi(PETIT, { niveau: '' });
    const mental = g.find(x => /Calcul mental/.test(x.titre));
    assert.deepEqual(mental.exercices.map(e => e.id), ['a-add', 'd-zero', 'e-sans']);
    assert.equal(niveauxCourts(PETIT[0]), '4e–3e');
    assert.equal(niveauxCourts(PETIT[3]), '6e');
    assert.equal(niveauxCourts(PETIT[5]), '');
});

test('SUR LE VRAI CATALOGUE : une sixième voit nettement moins de lignes, et aucun exercice ne se perd', () => {
    const possibles = exercises.filter(e => e && e.id && e.generatorId);
    const tout = rangerLesExercicesDuDefi(exercises, { niveau: '' });
    const idsDeTout = tout.flatMap(x => x.exercices.map(e => e.id));
    assert.equal(idsDeTout.length, possibles.length, 'tous les niveaux = tout le catalogue, une fois chacun');
    assert.equal(new Set(idsDeTout).size, possibles.length);
    const six = rangerLesExercicesDuDefi(exercises, { niveau: '6ème' }).flatMap(x => x.exercices);
    assert.ok(six.length > 40 && six.length < possibles.length * 0.8,
        `${six.length} lignes pour une 6e, sur ${possibles.length}`);
    assert.ok(tout.every(x => x.titre && x.exercices.length), 'aucun groupe vide ni sans nom');
    assert.ok(niveauxDuDefi(exercises).some(n => n.valeur === '6ème' && n.court === '6e'));
    assert.ok(RECENTS_MONTRES >= 3 && RECENTS_MONTRES <= 10);
});

test('L\'ÉCRAN DU PROFESSEUR ÉCRIT DES GROUPES, et la liste des derniers défis vient du serveur', () => {
    const src = sansCommentaires(lire('js/ui/espaceClasses.js'));
    assert.match(src, /rangerLesExercicesDuDefi\(/);
    assert.match(src, /<optgroup label=/);
    assert.match(src, /data-defi-niveau/);
    assert.match(src, /defiRecents/);
    assert.match(lire('api/index.php'), /'defiRecents' => defisRecents\(\$classe\)/);
});

/* ─────────────────────── IDÉES 3 ET 4 : PROGRÈS ET PALIERS ────────────────── */

test('LES TROIS SEUILS : UN TIERS, DEUX TIERS, TOUT — arrondis vers le haut, comme au serveur', () => {
    assert.deepEqual(paliersPourOr(12), { bronze: 4, argent: 8, or: 12 });
    assert.deepEqual(paliersPourOr(10), { bronze: 4, argent: 7, or: 10 });
    assert.deepEqual(paliersPourOr(15), { bronze: 5, argent: 10, or: 15 });
    assert.deepEqual(paliersPourOr(1), { bronze: 1, argent: 2, or: 3 }, 'jamais un or sous trois points');
    // LA JUMELLE DU SERVEUR : la même formule, mot pour mot. Si l'une des deux
    // arrondit autrement, l'élève lit « argent » en jouant et reçoit le bronze.
    const php = lire('api/lib/seance.php');
    assert.match(php, /'bronze' => \(int\) ceil\(\$or \/ 3\), 'argent' => \(int\) ceil\(2 \* \$or \/ 3\), 'or' => \$or/);
    assert.match(php, /\$or = max\(3, min\(5000, \$or\)\);/);
});

test('LA MÉDAILLE SE PREND AU SEUIL, PILE — et le palier suivant dit ce qui manque', () => {
    const p = paliersPourOr(12);
    assert.equal(medailleDe(3, p), '');
    assert.equal(medailleDe(4, p), 'bronze');
    assert.equal(medailleDe(7, p), 'bronze');
    assert.equal(medailleDe(8, p), 'argent');
    assert.equal(medailleDe(12, p), 'or');
    assert.equal(medailleDe(40, p), 'or');
    assert.deepEqual(prochainPalier(3, p), { cle: 'bronze', signe: '🥉', article: 'le bronze', seuil: 4, manque: 1 });
    assert.equal(prochainPalier(9, p).cle, 'or');
    assert.equal(prochainPalier(9, p).manque, 3);
    assert.equal(prochainPalier(12, p), null, 'après l\'or, il ne manque plus rien');
    assert.equal(paliersSurs({ bronze: 5, argent: 3, or: 9 }), null, 'des seuils dans le désordre ne se dessinent pas');
    assert.equal(paliersSurs(null), null);
    assert.equal(medailleDe(99, null), '');
    assert.deepEqual(MEDAILLES.map(m => m.cle), ['or', 'argent', 'bronze']);
});

test('UN ÉCART S\'ÉCRIT « +5 », « −1 », « +0 » — avec le vrai signe moins', () => {
    assert.equal(ecrireLEcart(5), '+5');
    assert.equal(ecrireLEcart(0), '+0');
    assert.equal(ecrireLEcart(-1), '−1');
    assert.equal(classementDe({ classement: 'progres' }), 'progres');
    assert.equal(classementDe({ classement: 'paliers' }), 'paliers');
    assert.equal(classementDe({ classement: 'au-hasard' }), '');
    assert.equal(classementDe(null), '');
});

test('AU SCORE, RIEN DE NEUF À L\'ÉCRAN : ni règle, ni barre personnelle', () => {
    assert.equal(regleDuClassement({ classement: '' }), '');
    assert.equal(persoDuDefi({ classement: '' }, 7), '');
    assert.equal(persoDuDefi({}, 7), '');
});

test('AU PROGRÈS, PENDANT : la barre va vers SON record, et dit « battu » dès qu\'il l\'est', () => {
    const d = { classement: 'progres', monRecord: 8 };
    assert.match(plat(regleDuClassement(d)), /ton record est à 8/);
    const a = persoDuDefi(d, 4);
    assert.match(plat(a), /TON RECORD 4 \/ 8/);
    assert.match(a, /width:50\.0%/);
    assert.doesNotMatch(a, /defi-perso--battu/);
    // ÉGALER N'EST PAS BATTRE : à 8 sur 8 la barre est pleine, sans fanfare.
    assert.doesNotMatch(persoDuDefi(d, 8), /defi-perso--battu/);
    const b = persoDuDefi(d, 10);
    assert.match(b, /defi-perso--battu/);
    assert.match(plat(b), /RECORD BATTU : \+2 10 \/ 8/);
    assert.match(b, /width:100\.0%/, 'la barre ne déborde pas');
});

test('AU PROGRÈS, SANS RECORD : on le dit, et l\'on n\'invente pas une barre', () => {
    const d = { classement: 'progres', monRecord: null };
    assert.match(plat(regleDuClassement(d)), /poses ton record/);
    const h = persoDuDefi(d, 3);
    assert.match(plat(h), /TU POSES TON RECORD 3/);
    assert.doesNotMatch(h, /defi-jauge/);
    // ZÉRO EST UN RECORD : celui qui n'avait marqué aucun point la dernière
    // fois a bien quelque chose à battre.
    assert.match(plat(persoDuDefi({ classement: 'progres', monRecord: 0 }, 1)), /RECORD BATTU : \+1/);
});

test('AUX PALIERS, PENDANT : les trois seuils restent écrits, la barre a deux crans, et l\'on dit ce qui manque', () => {
    const d = { classement: 'paliers', paliers: paliersPourOr(12) };
    assert.match(plat(regleDuClassement(d)), /Pas de classement : trois paliers — 🥉 4 · 🥈 8 · 🥇 12/);
    const zero = persoDuDefi(d, 0);
    assert.match(plat(zero), /🥉 4 🥈 8 🥇 12 encore 4 pour 🥉/);
    assert.equal((zero.match(/class="defi-cran"/g) || []).length, 2);
    assert.match(zero, /left:33\.3%/);
    assert.match(zero, /left:66\.7%/);
    assert.equal((zero.match(/defi-palier--pris/g) || []).length, 0);
    const neuf = persoDuDefi(d, 9);
    assert.match(neuf, /defi-perso--argent/);
    assert.equal((neuf.match(/defi-palier--pris/g) || []).length, 2);
    assert.match(plat(neuf), /encore 3 pour 🥇/);
    const or = persoDuDefi(d, 14);
    assert.match(or, /defi-perso--or/);
    assert.match(plat(or), /L'OR !/);
    assert.match(or, /width:100\.0%/);
    assert.equal(persoDuDefi({ classement: 'paliers', paliers: null }, 5), '', 'sans seuils, pas de barre fausse');
});

test('LA FIN AU PROGRÈS : sa ligne d\'abord, puis le podium des ÉCARTS', () => {
    const t = {
        classement: 'progres', avecRecord: 5, participants: 6,
        podium: [{ prenom: 'Chloé', points: 9, progres: 5 }, { prenom: 'Dina <b>', points: 11, progres: 3 }],
        moi: { rang: 5, points: 9, bonnes: 9, record: 10, progres: -1 }
    };
    const h = finAuProgres(t, null, echapper);
    assert.match(plat(h), /−1 Ton record : 10 → aujourd'hui 9 Ton record tient toujours/);
    assert.match(plat(h), /LES PLUS GROS PROGRÈS 🥇 Chloé \+5 🥈 Dina &lt;b> \+3/);
    assert.doesNotMatch(h, /Dina <b>/, 'un prénom est échappé');
    assert.match(plat(h), /tu es n°&nbsp; 5 sur 5/);
    assert.doesNotMatch(h, /defi-progres--mieux/);
    const mieux = finAuProgres({ ...t, moi: { rang: 1, points: 9, record: 4, progres: 5 } }, null, echapper);
    assert.match(mieux, /defi-progres--mieux/);
    assert.match(plat(mieux), /\+5 Ton record : 4 → aujourd'hui 9 Record battu !/);
});

test('LA FIN AU PROGRÈS, PREMIER DÉFI : le record est posé, et le podium vide dit pourquoi', () => {
    const t = { classement: 'progres', avecRecord: 0, participants: 5, podium: [],
        moi: { rang: null, points: 6, record: null, progres: null } };
    const h = plat(finAuProgres(t, null, echapper));
    assert.match(h, /Ton record est posé : 6/);
    assert.match(h, /Ce défi pose le record de chacun/);
    assert.doesNotMatch(h, /tu es n°/);
    // PERSONNE N'A PROGRESSÉ ≠ PERSONNE N'AVAIT DE RECORD : deux phrases.
    const stagne = plat(finAuProgres({ ...t, avecRecord: 4, moi: { rang: 2, points: 6, record: 6, progres: 0 } }, null, echapper));
    assert.match(stagne, /Personne n'a battu son record cette fois/);
    assert.match(stagne, /\+0 .*Record égalé/);
    // SON SCORE N'EST PAS ARRIVÉ : on ne lui dit pas qu'il n'a pas joué.
    const perdu = plat(finAuProgres({ ...t, moi: null }, { points: 7, bonnes: 7 }, echapper));
    assert.match(perdu, /Ton score : 7/);
    assert.doesNotMatch(perdu, /pas participé/);
    assert.match(plat(finAuProgres({ ...t, moi: null }, null, echapper)), /Tu n'as pas participé/);
});

test('LA FIN AUX PALIERS : sa médaille, ce qui manquait, la classe en trois nombres — et aucun prénom', () => {
    const t = { classement: 'paliers', paliers: paliersPourOr(12), participants: 4,
        medailles: { or: 1, argent: 1, bronze: 1 }, podium: [],
        moi: { rang: null, points: 8, medaille: 'argent' } };
    const h = finAuxPaliers(t, null);
    assert.match(h, /defi-medaille-moi--argent/);
    assert.match(plat(h), /🥈 ARGENT 8 points Il manquait 4 points pour l'or\./);
    assert.match(plat(h), /LA CLASSE 🥇 1 🥈 1 🥉 1 sur 4 participants/);
    assert.doesNotMatch(h, /defi-prenom|defi-marche/);
    const or = plat(finAuxPaliers({ ...t, moi: { points: 12, medaille: 'or' } }, null));
    assert.match(or, /🥇 OR 12 points Le plus haut palier/);
    const rien = finAuxPaliers({ ...t, moi: { points: 3, medaille: '' } }, null);
    assert.match(plat(rien), /PAS ENCORE DE MÉDAILLE 3 points Il manquait 1 point pour le bronze\./);
    assert.doesNotMatch(rien, /defi-medaille-moi--/);
    // SON SCORE N'EST PAS ARRIVÉ : la médaille se calcule ici, sur ce que
    // l'ardoise a compté — les seuils, eux, sont dans le tableau.
    assert.match(plat(finAuxPaliers({ ...t, moi: null }, { points: 5 })), /🥉 BRONZE 5 points/);
});

test('L\'ÉCRAN DE L\'ÉLÈVE BRANCHE LES DEUX MODES : la règle à l\'annonce, la barre à la réponse, la fin à part', () => {
    const src = sansCommentaires(lire('js/ui/defiUI.js'));
    assert.match(src, /regleDuClassement\(defi\)/);
    assert.match(src, /data-perso hidden/);
    assert.match(src, /persoDuDefi\(defi, points\)/);
    // LA BARRE SE REPEINT DANS `enchainer` — le seul endroit par lequel
    // passent toutes les façons de répondre —, et non dans le `tic` du
    // battement : c'est ce qui la fait monter sans le serveur.
    const enchainer = src.slice(src.indexOf('const enchainer = '));
    assert.match(enchainer.slice(0, enchainer.indexOf('let fait = false')), /peindreLePerso\(\);/);
    assert.match(src, /finAuxPaliers\(t, monScoreLocal\)/);
    assert.match(src, /finAuProgres\(t, monScoreLocal, echapper\)/);
    assert.match(src, /enPoints \|\| malus > 0 \|\| !!classementDe\(defi\)/);
    const distant = sansCommentaires(lire('js/core/seanceDistante.js'));
    assert.match(distant, /classement: d\.classement === 'progres' \|\| d\.classement === 'paliers' \? d\.classement : ''/);
    assert.match(distant, /monRecord: \(d\.monRecord === null \|\| d\.monRecord === undefined\)/);
});

test('L\'ÉCRAN DU PROFESSEUR : deux choix de plus, l\'or qui ne paraît qu\'aux paliers, et la liste qui dit ce qui la range', () => {
    const src = sansCommentaires(lire('js/ui/espaceClasses.js'));
    assert.match(src, /<option value="progres">📈 Au progrès<\/option>/);
    assert.match(src, /<option value="paliers">🥇 Paliers<\/option>/);
    assert.match(src, /data-defi-or hidden/);
    assert.equal((src.match(/or\.hidden = \w+\.value !== 'paliers'/g) || []).length, 2,
        'au changement ET au redessin de la colonne');
    assert.match(src, /const CHAMPS_DU_DEFI = \[[^\]]*'ensemble', 'or'\]/);
    assert.match(src, /\(!ensemble \|\| equipes \|\| duel \|\| classement\) \? 0/,
        '« progres » n\'est pas un nombre de points à atteindre');
    assert.match(src, /direct\.defiClassement === 'progres'/);
    assert.match(src, /ecrireLEcart\(l\.progres\)/);
    const prof = sansCommentaires(lire('js/core/espaceProf.js'));
    assert.match(prof, /opts\.classement \? \{ classement: opts\.classement \} : \{\}/);
    assert.match(prof, /opts\.classement === 'paliers' \? \{ or: /);
});

test('LES COULEURS DES MÉDAILLES NE PORTENT JAMAIS DE TEXTE : la jauge et le cadre seulement', () => {
    const css = lire('css/modules.css').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const teinte of ['#b4703a', '#8b97a8', '#e0a800']) {
        const regles = css.match(new RegExp(`[^{}]*\\{[^{}]*${teinte}[^{}]*\\}`, 'g')) || [];
        assert.ok(regles.length >= 2, `${teinte} : la jauge et le cadre`);
        for (const r of regles) assert.doesNotMatch(r, /[;{\s]color:/, `${teinte} employée comme couleur de texte : ${r.trim().slice(0, 80)}`);
    }
    assert.match(css, /\.defi-barre--crans \{ position: relative;/);
});

// TOUS LES EXERCICES NE SONT PAS ÉVALUABLES, ET IL FAUT LE DIRE.
//
// ─────────────────────────────────────────────────────────────────────────────
//
// RÉMY : « comment juges-tu un exercice comme l'organigramme des quadrilatères
// en mode évaluation ? Ma question générale est : est-ce que tous les exercices
// sont vraiment évaluables ? »
//
// NON. Une note compte des questions ratées ; une activité qui ne peut RIEN
// rater rend 20 à qui la traverse, quoi qu'il fasse. MESURÉ en cherchant, dans
// chaque module, une tentative fausse qui ne soit pas marquée `partiel` :
// 31 exercices sur 172 sont dans ce cas.
//
// CE N'EST PAS UN DÉFAUT DE CES EXERCICES. Ce sont des constructions et des
// réflexions : l'organigramme se bâtit jusqu'à ce qu'il tienne, le pousseur se
// recommence, les mots croisés se remplissent. « Raté » n'y veut rien dire.
// On ne les interdit donc pas en évaluation — un organigramme dans une
// interrogation est un choix légitime — on PRÉVIENT que la note ne viendra pas
// de là.
//
// CE TEST REDÉRIVE LA LISTE DU CODE. Une liste écrite à la main dérive : on
// ajoute un jeu, on oublie de l'inscrire, et le garde-fou ment. Ici, c'est la
// source des modules qui tranche, et la déclaration doit lui correspondre.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import './helpers.mjs';
import { exercices, estNotable } from '../js/data/catalog.js';
import '../js/core/activities/index.js';
import { readFileSync, existsSync } from 'node:fs';

const chemin = (p) => new URL('../' + p, import.meta.url);
const lire = (p) => readFileSync(chemin(p), 'utf8');

// --- OÙ VIT LE CODE DE CHAQUE ACTIVITÉ --------------------------------------
// Par le REGISTRE et non par le nom du fichier : huit activités portent un
// identifiant qui ne ressemble pas au leur (`shooter` → `arcade_shooter.js`,
// `tableur` → `spreadsheet.js`), et ma première mesure les avait perdues — elle
// rendait « module introuvable » pour huit exercices, ce qui se lit comme zéro.
function modulesDesActivites() {
    const INDEX = lire('js/core/activities/index.js');
    const m = new Map();
    const legacy = INDEX.slice(INDEX.indexOf('const legacy = ['), INDEX.indexOf('legacy.forEach'));
    for (const l of legacy.matchAll(/\[\s*'([^']+)'\s*,\s*'(?:[^'\\]|\\.)*'\s*,\s*'([^']+)'/g)) {
        m.set(l[1], `js/games/${l[2]}.js`);
    }
    for (const b of INDEX.matchAll(/registerActivity\(\{([\s\S]*?)\n\}\);/g)) {
        const id = (b[1].match(/\bid:\s*'([^']+)'/) || [])[1];
        const imp = (b[1].match(/load:\s*\(\)\s*=>\s*import\('([^']+)'\)/) || [])[1];
        if (!id || !imp) continue;
        m.set(id, imp.startsWith('../../')
            ? 'js/' + imp.slice(6)
            : 'js/core/activities/' + imp.replace(/^\.\//, ''));
    }
    return m;
}

/** Les appels à `nom(...)`, parenthèses équilibrées — sinon deux appels n'en font qu'un. */
function appels(src, nom) {
    const out = [];
    let i = 0;
    while ((i = src.indexOf(nom + '(', i)) >= 0) {
        let p = 0, j = i + nom.length;
        do {
            if (src[j] === '(') p++; else if (src[j] === ')') p--;
            j++;
        } while (p > 0 && j < src.length);
        out.push(src.slice(i, j));
        i = j;
    }
    return out;
}

/**
 * LE TEXTE DU MODULE, ET CELUI DE CE QU'IL IMPORTE À CÔTÉ.
 *
 * Deux jeux qui partagent leur écran — Le Patchwork et Les Serpents partagent
 * `colorierMorceaux.js` — n'appellent plus `onWrongAnswer` eux-mêmes : c'est
 * l'écran commun qui le fait. Une mesure qui ne lit que le fichier de tête
 * conclut alors « ce jeu ne peut pas rater une question », ce qui est faux, et
 * la déclaration passe pour fautive.
 *
 * On suit donc les imports DU MÊME DOSSIER, sur un seul niveau : assez pour
 * voir l'écran qu'on vient d'extraire, trop peu pour ramasser le noyau.
 *
 * ET SURTOUT PAS `../core/BaseGame.js` : il DÉFINIT `onWrongAnswer(el, ...)`,
 * ce qui ressemble à un appel quand on lit le texte. Mesuré en suivant tous les
 * imports relatifs : dix jeux d'un coup sont devenus « notables », dont le
 * Tasuko et les mots croisés, qui ne le sont pas.
 */
function texteAvecSesVoisins(f) {
    const s = lire(f);
    const dossier = f.slice(0, f.lastIndexOf('/'));
    let tout = s;
    for (const m of s.matchAll(/from\s+'(\.\/[^']+)'/g)) {
        const rel = m[1];
        const parts = (dossier + '/' + rel).split('/');
        const pile = [];
        for (const p of parts) {
            if (p === '.' || p === '') continue;
            if (p === '..') pile.pop(); else pile.push(p);
        }
        const voisin = pile.join('/');
        if (existsSync(chemin(voisin))) tout += '\n' + lire(voisin);
    }
    return tout;
}

/** Ce module peut-il produire une QUESTION ratée — fausse, et pas `partiel` ? */
function peutRaterUneQuestion(f) {
    if (!f || !existsSync(chemin(f))) return null;
    const s = texteAvecSesVoisins(f);
    // Le moteur de questions juge chaque item : il rate par construction.
    if (/itemSession/.test(s)) return true;
    const faux = [...appels(s, 'onWrongAnswer'), ...appels(s, 'onGameAction')]
        .concat(appels(s, 'recordAttempt').filter(a => /correct:\s*false/.test(a)));
    return faux.some(a => !/partiel:\s*true/.test(a));
}

const MODULES = modulesDesActivites();

test('CHAQUE ACTIVITÉ DU CATALOGUE A UN MODULE QU\'ON SAIT RETROUVER', () => {
    // Sans quoi la mesure ci-dessous se tairait sur ceux qu'elle ne trouve pas,
    // et un silence se lit comme un « tout va bien ».
    const perdus = exercices
        .filter(e => !e.generatorId)
        .filter(e => peutRaterUneQuestion(MODULES.get(e.activityId)) === null)
        .map(e => `${e.id} (${e.activityId})`);
    assert.deepEqual(perdus, []);
});

test('LA DÉCLARATION CORRESPOND À CE QUE FONT LES MODULES', () => {
    const ecarts = [];
    for (const e of exercices) {
        if (e.generatorId) {
            assert.ok(estNotable(e), `${e.id} a un générateur : il note forcément`);
            continue;
        }
        const codePeut = peutRaterUneQuestion(MODULES.get(e.activityId));
        const declare = estNotable(e);
        // Les trois jeux de plateau notent selon leur réglage : leur module
        // SAIT rater (mode « mat en deux »), mais le catalogue les règle sur
        // « partie contre l'ordinateur ». L'écart est voulu, et il se vérifie
        // à part, dans le test suivant.
        if (['othello', 'dames', 'echecs'].includes(e.activityId)) continue;
        if (codePeut !== declare) ecarts.push(`${e.id} : code ${codePeut}, déclaré ${declare}`);
    }
    assert.deepEqual(ecarts, [],
        'la liste SANS_NOTE de core/activities/index.js a dérivé — remesure-la '
        + '(tools/tmp/notable3.mjs) avant de la corriger');
});

test('COMBIEN, EXACTEMENT', () => {
    // Ce chiffre n'est pas une règle, c'est un repère : s'il bouge beaucoup
    // sans qu'on l'ait voulu, c'est qu'un jeu entier a cessé de dire juste ou
    // faux — et ça, on veut le savoir.
    //
    // Le trente-deuxième est « Le Trèfle à Quatre Feuilles », ajouté le
    // 5 octobre : une pause où cliquer à côté n'est pas une faute de
    // mathématiques. Monter ce chiffre est donc un geste qu'on fait EN LE
    // SACHANT — c'est tout l'intérêt du repère.
    //
    // LE TRENTE-TROISIÈME EST BUMPY, 5 novembre. Rémy : « le A seulement »,
    // c'est-à-dire sans nombres sur les plateformes. Rater un rebond n'est pas
    // une faute de mathématiques, et lui accrocher une note remplirait le bilan
    // du professeur de lignes qui ne mesurent rien.
    //
    // LE TRENTE-QUATRIÈME EST BOULDER DASH, le même jour. Rémy : « B — la
    // partie », c'est-à-dire la récréation et non l'énigme. Se faire écraser
    // par un rocher n'est pas une faute de mathématiques non plus.
    //
    // LES TRENTE-CINQUIÈME À TRENTE-HUITIÈME SONT LES QUATRE JEUX DE CLASSE,
    // le 11 novembre. Rémy : « j'aimerai bien avoir les jeux plateaux
    // dispo/demo dans les derniers jeux » — ils entrent donc au catalogue.
    // Ils ne se notent pas, et la raison n'est pas celle des récréations : on
    // y marque des points en RENCONTRANT quelqu'un sur un nombre, donc le
    // score dépend d'autant de ses coéquipiers que de soi. Le compter comme
    // une réussite personnelle serait faux — c'est la décision déjà prise pour
    // le défi de la classe, et la notice la dit mot pour mot : « Pas de note.
    // C'est un jeu de classe, et il doit le rester. »
    //
    // LE TRENTE-NEUVIÈME EST PRISMA 6ÈME, le jeu de Rémy, 7 décembre. Un
    // portail ne se rate pas : chaque fausse proposition est retirée, et l'on
    // finit toujours par passer. Ses calculs sont jugés un par un et vont au
    // carnet ; c'est la note de l'étape qu'il ne fausse pas.
    //
    // LE QUARANTIÈME EST LA TRAVERSÉE PIÉGÉE, le jeu de Rémy, 8 décembre. Un
    // palier ne se rate pas, il s'atteint ou pas encore ; une chute fait
    // rejouer, et Rémy ne veut rien au carnet (remarque 115).
    //
    // LE QUARANTE ET UNIÈME EST MICRO-DÉFIS, le même jour et pour la même
    // raison : seules les manches GAGNÉES remontent — rien au carnet —, donc en
    // « ratio » tout élève qui joue aurait 20.
    //
    // LE QUARANTE-DEUXIÈME EST BOMBER-MATH, le troisième jeu de Rémy : un stage
    // se réussit ou pas encore, et rien ne va au carnet.
    //
    // LES QUARANTE-TROISIÈME ET QUARANTE-QUATRIÈME SONT DIVI-BULLES ET BUBBLE
    // MATH (remarque 130) : seules les vagues nettoyées et les associations
    // justes remontent.
    const sans = exercices.filter(e => !estNotable(e));
    // Le quarante-cinquième est Orbe-Canon (15 décembre) : seuls ses éclats
    // remontent, rien au carnet — en « ratio », tout élève qui joue aurait 20.
    // Le quarante-sixième est le Labyrinthe des Clés Runiques (même jour) :
    // seules les portes ouvertes remontent. Les quarante-septième à
    // quarante-neuvième sont l'Alchimiste des fractions, l'Ascenseur des
    // relatifs et la Forge des proportions : seules les potions, les clés et
    // les commandes réussies remontent.
    // Le cinquantième est Sprint numérique (16 décembre) : une étape est UNE
    // course, réussie ou à rejouer ; ses calculs vont au carnet un par un.
    // Le cinquante et unième est Micro Math (21 décembre), pour la même
    // raison : une course, et ses portiques au carnet un par un.
    // Le cinquante-deuxième est le studio Scratch (24 décembre) : l'atelier libre
    // du Chat Géomètre avait un générateur, donc passait pour notable sans rien
    // juger ; le studio dit ce qu'il est, un endroit où l'on crée.
    assert.equal(sans.length, 52, `${sans.length} exercices sans note : ${sans.map(e => e.id).join(', ')}`);
    assert.ok(sans.some(e => e.id === 'calc-micro-defis'), 'Micro-Défis doit être sans note');
    assert.ok(sans.some(e => e.id === 'calc-bomber-math'), 'Bomber-Math doit être sans note');
    assert.ok(sans.some(e => e.id === 'calc-divi-bulles'), 'Divi-Bulles doit être sans note');
    assert.ok(sans.some(e => e.id === 'calc-bubble-math'), 'Bubble Math doit être sans note');
    assert.ok(sans.some(e => e.id === 'calc-traversee-piegee'), 'La Traversée Piégée doit être sans note');
    assert.ok(sans.some(e => e.id === 'calc-prisma'), 'PRISMA 6ème doit être sans note');
    // ET LES QUATRE Y SONT NOMMÉS, pas seulement comptés : un repère qui ne
    // compte que des lignes ne dit pas LESQUELLES, et c'est la friction que ce
    // dépôt a payée deux fois sur le compte des onglets du pilote.
    for (const id of ['calc-plateau-nombres', 'num-chat-perche', 'num-la-ruee',
                      'num-pluie-nombres']) {
        assert.ok(sans.some(e => e.id === id), `${id} doit être sans note`);
    }
    assert.ok(sans.some(e => e.id === 'geo-quadrilateres'),
        'l\'organigramme de Rémy est bien du lot — c\'est de lui qu\'on est parti');
});

test('LES TROIS JEUX DE PLATEAU NOTENT SELON LEUR RÉGLAGE', () => {
    // Un coup faux dans « mat en deux » est un coup faux, et le module le
    // remonte comme tel. Dans une partie, il n'y a pas de bonne réponse : il y
    // a un vainqueur. C'est le même exercice, et le professeur tranche.
    for (const id of ['logi-echecs', 'logi-dames', 'logi-othello']) {
        assert.equal(estNotable(id), false, `${id} : une partie ne se note pas`);
        assert.equal(estNotable(id, { mode: 'exercice' }), true,
            `${id} : « mat en un, mat en deux » se note`);
        assert.equal(estNotable(id, { mode: 'deux' }), false);
    }
});

test('LES RÉGLAGES DE L\'ÉTAPE PASSENT AVANT CEUX DU CATALOGUE', () => {
    // C'est dans l'étape que le professeur a choisi ; le catalogue ne donne
    // que le défaut. Lire le catalogue seul, c'est ignorer son choix.
    const exo = exercices.find(e => e.id === 'logi-echecs');
    assert.equal(exo.params.mode, 'ia', 'le défaut du catalogue');
    assert.equal(estNotable(exo, { mode: 'exercice' }), true);
});

test('LE CONSTRUCTEUR PRÉVIENT, ET SEULEMENT QUAND LA SÉANCE NOTE', () => {
    // Vérifié au navigateur (`tools/tmp/sondeSansNote.mjs`) sur un parcours de
    // quatre étapes — organigramme, Flash Mult, Pousseur, Échecs :
    //   en entraînement : aucun avis, aucune marque ;
    //   en évaluation   : « 3 exercices ne comptent pas dans la note », et les
    //                     trois lignes portent « HORS NOTE ».
    // Ce test garde ce qui le permet ; la mise en page, elle, se remesure.
    const b = lire('js/ui/builder.js');
    assert.match(b, /const muets = isEvaluation\(policy\)/);
    assert.match(b, /const sansNote = isEvaluation\(policy\) && !estNotable\(exo, step\.overrides\);/);
    assert.match(b, /class="path-step-sansnote"/);
    // On PRÉVIENT, on n'interdit pas : aucun filtre ne doit retirer ces
    // exercices du catalogue ni du parcours.
    assert.ok(!/filter\([^)]*estNotable/.test(b),
        'un exercice hors note reste choisissable — c\'est un avis, pas une barrière');
});

test('UN EXERCICE SANS NOTE GARDE SON BILAN PAR COMPÉTENCE', () => {
    // C'est ce qui rend l'avis acceptable : on ne perd pas l'information, on
    // cesse seulement d'en tirer un chiffre sur 20. `grading.js` construit le
    // bilan par compétence sur TOUS les items, morceaux compris.
    const g = lire('js/core/grading.js');
    assert.match(g, /const bySkill = new Map\(\);\s*\n\s*for \(const it of tousLesItems\)/);
});

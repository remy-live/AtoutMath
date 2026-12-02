// LE MUR DE LA CLASSE — le défi coopératif qu'on voit au tableau.
//
// Rémy, 2 décembre : « Les défis de la classe ca cartonne, peut être améliorer
// ou mieux classer, ou penser encore à un autres système. » Puis « ok pour
// 1,2,3,4,5 » — ceci garde la 5. Et, le même jour : « Les jeux vifs dépendent
// trop du serveur et ca ne fonctionne pas » : le mur ne doit donc RIEN demander
// de plus aux ardoises.
//
// Ce fichier garde le PLAN du mur (`core/murDuDefi.js`), qui tourne sans
// écran, et les charnières de l'écran projeté. Le mur lui-même — sa taille, ses
// rangées décalées, son bouton « Lancer », ce qu'il coûte en requêtes — est
// regardé par `node tools/murDuDefi.mjs` ; le serveur par `php tools/testApi.php`.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { sansCommentaires } from './helpers.mjs';
import {
    RANG_ETROIT, RANG_LARGE, RANGS_MAXI, RANGS_MINI,
    briquesDuMur, ecrireLeTemps, phaseDuMur, phraseDuMur, planDuMur
} from '../js/core/murDuDefi.js';

const lire = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const compter = (rangs, etat) => rangs.flat().filter(e => e === etat).length;

test('LA CIBLE EST L\'OBJECTIF, À DÉFAUT LE RECORD — et sans l\'un ni l\'autre le mur monte librement', () => {
    assert.equal(planDuMur({ total: 0, but: 300, record: 214 }).nature, 'objectif');
    assert.equal(planDuMur({ total: 0, but: 300, record: 214 }).cible, 300);
    assert.equal(planDuMur({ total: 0, record: 214 }).nature, 'record');
    assert.equal(planDuMur({ total: 0, record: 214 }).cible, 214);
    const libre = planDuMur({ total: 12 });
    assert.equal(libre.nature, '');
    assert.equal(libre.aPoser, 0);
    assert.equal(libre.posees, 12);
    assert.equal(compter(briquesDuMur(libre), 'creux'), 0, 'pas de forme à remplir sans cible');
    assert.deepEqual(planDuMur(), planDuMur({ total: 0 }), 'rien du tout ne casse rien');
});

test('LE MUR À CONSTRUIRE EST EN CREUX, ET SE REMPLIT PAR LE BAS', () => {
    const plan = planDuMur({ total: 23, but: 100 });
    assert.equal(plan.parBrique, 1);
    assert.equal(plan.aPoser, 100);
    assert.equal(plan.posees, 23);
    const rangs = briquesDuMur(plan);
    assert.equal(rangs.length, plan.rangs);
    assert.ok(rangs.every(r => r.length === plan.parRang));
    assert.equal(compter(rangs, 'posee'), 23);
    assert.equal(compter(rangs, 'creux'), 77);
    assert.equal(compter(rangs, 'bonus'), 0);
    // LA RANGÉE DU BAS EST LA PREMIÈRE DU PLAN, et elle est pleine avant
    // qu'on commence la suivante.
    assert.ok(rangs[0].every(e => e === 'posee'));
    assert.equal(rangs[2].filter(e => e === 'posee').length, 3);
    assert.ok(rangs[plan.rangs - 1].every(e => e === ''), 'une rangée libre au-dessus de la cible, pour ce qui dépassera');
});

test('LA DERNIÈRE BRIQUE NE SE POSE QUE QUAND L\'OBJECTIF EST VRAIMENT ATTEINT', () => {
    // 299 sur 300, à deux points la brique : 149 briques et demie. On n'en
    // pose que 149 — un mur « fini » à un point de l'objectif mentirait.
    const presque = planDuMur({ total: 299, but: 300 });
    assert.equal(presque.parBrique, 2);
    assert.equal(presque.aPoser, 150);
    assert.equal(presque.posees, 149);
    assert.equal(presque.atteint, false);
    const pile = planDuMur({ total: 300, but: 300 });
    assert.equal(pile.posees, 150);
    assert.equal(pile.atteint, true);
    // ET UNE CIBLE IMPAIRE : 7 points à 1 la brique, puis 301 à 2 — la brique
    // de trop ne se pose pas à 300.
    assert.equal(planDuMur({ total: 300, but: 301 }).posees, 150);
    assert.equal(planDuMur({ total: 300, but: 301 }).aPoser, 151);
    assert.equal(planDuMur({ total: 301, but: 301 }).posees, 151);
});

test('CE QUI DÉPASSE SE POSE AU-DESSUS, EN OR', () => {
    const plan = planDuMur({ total: 47, but: 40 });
    assert.equal(plan.atteint, true);
    assert.equal(plan.bonus, 7);
    const rangs = briquesDuMur(plan);
    assert.equal(compter(rangs, 'posee'), 40);
    assert.equal(compter(rangs, 'bonus'), 7);
    assert.equal(compter(rangs, 'creux'), 0);
});

test('UNE BRIQUE VAUT UN NOMBRE ROND, le plus petit qui tienne en douze rangées', () => {
    assert.equal(planDuMur({ total: 0, but: 100 }).parBrique, 1);
    assert.equal(planDuMur({ total: 0, but: 300 }).parBrique, 2);
    assert.equal(planDuMur({ total: 0, but: 500 }).parBrique, 5);
    assert.equal(planDuMur({ total: 3000, but: 8000 }).parBrique, 50);
    assert.equal(planDuMur({ total: 0, but: 50000 }).parBrique, 500);
    for (const m of [{ but: 100 }, { but: 300 }, { but: 8000 }, { total: 900, but: 500 }, { total: 77 }, { but: 50000 }]) {
        const p = planDuMur(m);
        assert.ok(p.rangs >= RANGS_MINI && p.rangs <= RANGS_MAXI, `${JSON.stringify(m)} : ${p.rangs} rangées`);
        assert.ok(Math.max(p.aPoser, p.posees) <= p.rangs * p.parRang, `${JSON.stringify(m)} : tout doit tenir`);
    }
});

test('DIX BRIQUES PAR RANGÉE POUR UN PETIT MUR, VINGT POUR UN GRAND — et jamais de changement en cours de défi', () => {
    assert.equal(RANG_ETROIT, 10);
    assert.equal(RANG_LARGE, 20);
    assert.equal(planDuMur({ total: 0, but: 100 }).parRang, 10, 'cent briques : en rangées de dix, le mur remplit l\'écran');
    assert.equal(planDuMur({ total: 0, but: 300 }).parRang, 20);
    // LA LARGEUR SE DÉCIDE SUR LA CIBLE, PAS SUR LE TOTAL DU MOMENT : de 0 à
    // 120 % de l'objectif, le mur ne change pas de forme sous les yeux.
    for (const but of [40, 100, 300]) {
        const formes = new Set();
        for (let total = 0; total <= Math.ceil(but * 1.2); total++) {
            const p = planDuMur({ total, but });
            formes.add(`${p.parRang}|${p.parBrique}|${p.aPoser}|${p.rangs}`);
        }
        assert.equal(formes.size, 1, `objectif ${but} : ${[...formes].join(' puis ')}`);
    }
});

test('LE TEMPS SE LIT SUR L\'HORLOGE DU SERVEUR : annonce, jeu, pause entre deux manches, fin', () => {
    const d = { debut: 100, fin: 260, manches: 3, duree: 40, pause: 20 };
    assert.deepEqual(phaseDuMur(null, 50), { phase: 'attente', reste: 0, manche: 0, manches: 0 });
    assert.deepEqual(phaseDuMur(d, 92), { phase: 'annonce', reste: 8, manche: 1, manches: 3 });
    assert.deepEqual(phaseDuMur(d, 110), { phase: 'jeu', reste: 30, manche: 1, manches: 3 });
    assert.deepEqual(phaseDuMur(d, 145), { phase: 'pause', reste: 15, manche: 1, manches: 3 });
    assert.deepEqual(phaseDuMur(d, 161), { phase: 'jeu', reste: 39, manche: 2, manches: 3 });
    // LA DERNIÈRE MANCHE N'A PAS DE PAUSE DERRIÈRE ELLE : le défi finit.
    assert.equal(phaseDuMur(d, 259).phase, 'jeu');
    assert.equal(phaseDuMur(d, 260).phase, 'fini');
    // ET MÊME SI LA FIN TRAÎNE AU-DELÀ DES MANCHES — des instants qui ne se
    // tiendraient pas d'accord —, on n'annonce pas une « manche 4 ensuite ».
    assert.equal(phaseDuMur({ ...d, fin: 300 }, 285).phase, 'jeu');
    assert.equal(phaseDuMur({ ...d, fin: 300 }, 285).reste, 0);
    // UN DÉFI D'UNE SEULE MANCHE, sans `duree` : toute la durée, d'une traite.
    assert.deepEqual(phaseDuMur({ debut: 100, fin: 160 }, 130), { phase: 'jeu', reste: 30, manche: 1, manches: 1 });
    assert.equal(ecrireLeTemps(65), '1:05');
    assert.equal(ecrireLeTemps(42), '42');
    assert.equal(ecrireLeTemps(120), '2:00');
});

test('LA PHRASE DIT CE QUI MANQUE PENDANT, CE QU\'ON A FAIT À LA FIN — et jamais « perdu »', () => {
    const dit = (m, phase) => phraseDuMur(m, planDuMur(m), phase);
    assert.equal(dit({ total: 214, but: 300 }, 'jeu'), 'Encore 86 points pour finir le mur.');
    assert.equal(dit({ total: 299, but: 300 }, 'jeu'), 'Encore 1 point pour finir le mur.');
    assert.equal(dit({ total: 214, but: 300 }, 'fini'), '214 sur 300 : il manquait 86 points.');
    assert.match(dit({ total: 312, but: 300 }, 'jeu'), /Objectif atteint ! 12 points au-dessus/);
    assert.match(dit({ total: 312, but: 300 }, 'fini'), /Objectif atteint : 312 sur 300/);
    // LE RECORD SE BAT D'UN POINT : l'égaler n'est pas le battre.
    assert.equal(dit({ total: 80, record: 86 }, 'jeu'), 'Encore 7 points pour battre le record (86).');
    assert.match(dit({ total: 86, record: 86 }, 'jeu'), /Record égalé : 86/);
    assert.match(dit({ total: 90, record: 86 }, 'jeu'), /Record battu ! 90 — l'ancien était à 86/);
    assert.match(dit({ total: 90, record: 86 }, 'fini'), /Nouveau record de la classe : 90/);
    assert.match(dit({ total: 80, record: 86 }, 'fini'), /80 points — le record de la classe reste à 86/);
    assert.match(dit({ total: 31 }, 'fini'), /le record de la classe est posé à 31/);
    assert.match(dit({ total: 5 }, 'jeu'), /ce mur sera le record à battre/);
    for (const phase of ['jeu', 'fini']) {
        for (const m of [{ total: 0, but: 300 }, { total: 10, record: 86 }, { total: 0 }]) {
            assert.doesNotMatch(dit(m, phase), /perdu|raté|échec/i);
        }
    }
});

test('L\'ÉCRAN PROJETÉ NE DEMANDE RIEN AUX ARDOISES : une lecture du professeur, toutes les deux secondes et demie', () => {
    const src = sansCommentaires(lire('js/ui/murDuDefiUI.js'));
    assert.match(src, /export const PAS_DU_MUR_MS = 2500;/);
    assert.match(src, /auServeur\('\/teacher\/class', \{ classId, action: 'mur' \}\)/);
    assert.equal((src.match(/auServeur\(/g) || []).length, 1, 'une seule route, et c\'est celle du professeur');
    assert.doesNotMatch(src, /apiEleve|\/session|\/jeu'/);
    // LE TEMPS EST COMPTÉ ICI, sur l'heure du serveur reçue à la dernière
    // lecture : il continue de tomber quand le serveur se tait.
    assert.match(src, /ecart = Number\(r\.maintenant\) - Date\.now\(\) \/ 1000;/);
    assert.match(src, /setInterval\(peindreLeTemps, 250\)/);
    // ET UNE LECTURE MANQUÉE NE VIDE PAS LE MUR.
    const lireFn = src.slice(src.indexOf('const lire = async'), src.indexOf('const surTouche'));
    assert.match(lireFn, /muet = true;\s+if \(dernier\) dessiner\(dernier\);/);
    assert.match(src, /clearInterval\(lecture\);\s+clearInterval\(horloge\);/);
});

test('LE MUR NE PORTE AUCUN PRÉNOM : le serveur n\'en lit pas, l\'écran n\'en écrit pas', () => {
    const php = lire('api/lib/seance.php');
    const fn = php.slice(php.indexOf('function murDuDefi('), php.indexOf('« Je l\'ai lu. »'));
    assert.ok(fn.length > 400, 'la fonction se lit en entier');
    assert.doesNotMatch(fn, /first_name|dechiffrer|student_id|students/);
    assert.match(lire('api/index.php'), /if \(\$action === 'mur'\) \{\s+respond\(murDuDefi\(\$classe\)\);/);
    assert.doesNotMatch(sansCommentaires(lire('js/ui/murDuDefiUI.js')), /prenom|classement\b(?!')/);
});

test('LE BOUTON « 🧱 LE MUR » EST DANS LA COMMANDE DU DÉFI, répartiteur compris — et le mur lance par le VRAI bouton', () => {
    const src = sansCommentaires(lire('js/ui/espaceClasses.js'));
    assert.match(src, /data-defi-mur/);
    // UN CROCHET ABSENT DU RÉPARTITEUR désigne un bouton qui se clique et ne
    // fait rien : c'est arrivé à « Au tableau ».
    assert.match(src, /\[data-defi-rejouer\], \[data-defi-tableau\], \[data-defi-mur\]/);
    const geste = src.slice(src.indexOf('if (d.defiMur !== undefined)'));
    assert.match(geste.slice(0, 600), /ouvrirLeMurDuDefi\(cid, \{/);
    assert.match(geste.slice(0, 600), /querySelector\('\[data-defi-go\]'\)/);
    const css = lire('css/modules.css').replace(/\/\*[\s\S]*?\*\//g, '');
    assert.match(css, /\.mdd-lancer\[hidden\] \{ display: none; \}/);
    assert.match(css, /\.mdd-rang--decale \{ transform: translateX\(calc\(25% \/ var\(--mdd-par-rang, 20\)\)\); \}/);
});

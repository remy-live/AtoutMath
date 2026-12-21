// REMARQUE 232 — le suivi des courses (MultiKart, Sprint) dans le direct, et la
// bulle « Encourager ». Rémy : « si je clique sur un élève, je peux
// l'encourager », « et toujours la possibilité de voir la course en grand, le
// sprint etc ».
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './helpers.mjs';
import { sansCommentaires } from './helpers.mjs';
import { suiviEnCourse, suiviDuJeu, direLeResultat, distanceDuSprint, DECROCHE_S } from '../js/core/suiviDuJeu.js';
import { motsToutFaits } from '../js/ui/bulleEncourager.js';

const lire = (f) => sansCommentaires(readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const brut = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

test('MULTIKART : LES ARRIVÉS AU TEMPS, EN TÊTE ; LES AUTRES À LA DISTANCE (y sur 20)', () => {
    const s = suiviEnCourse({ type: 'kart', liste: [
        { id: 'a', prenom: 'Tom', y: 5, temps: 0, age: 1 },
        { id: 'b', prenom: 'Inès', y: 20, temps: 41200, age: 40 },
        { id: 'c', prenom: 'Emma', y: 15, temps: 0, age: DECROCHE_S + 5 },
        { id: 'd', prenom: 'Lucas', y: 20, temps: 38400, age: 50 }
    ] });
    assert.deepEqual(s.coureurs.map(c => c.prenom), ['Lucas', 'Inès', 'Emma', 'Tom']);
    assert.equal(s.arrives, 2);
    assert.equal(s.coureurs[0].mesure, '38,4 s');
    assert.equal(s.coureurs[2].mesure, '75 %');
    assert.deepEqual(s.decroches.map(c => c.prenom), ['Emma'], 'un arrivé qui ne bat plus n\'a pas décroché');
    assert.deepEqual(direLeResultat(s), { titre: 'Lucas gagne la course, en 38,4 s', meilleurs: 'Podium : 🥇 Lucas (38,4 s), 🥈 Inès (41,2 s)' });
});

test('SPRINT : LES MÈTRES SE LISENT DANS x (centaines), SUR LA DISTANCE RÉGLÉE', () => {
    assert.equal(distanceDuSprint({ distance: 400 }), 400);
    assert.equal(distanceDuSprint({ distance: 7 }), 200, 'une distance inconnue retombe sur 200 m');
    const s = suiviDuJeu({ type: 'sprint', reglages: { distance: 100 }, liste: [{ id: 'a', prenom: 'Tom', x: 0.5, temps: 0, age: 0 }] });
    assert.equal(s.forme, 'course');
    assert.equal(s.coureurs[0].mesure, '50 m');
    assert.equal(s.coureurs[0].part, 0.5);
    assert.equal(direLeResultat(suiviEnCourse({ type: 'sprint', liste: [] })).titre, 'Course terminée, personne à l\'arrivée');
});

test('LE SERVEUR REND LA DISTANCE DE MULTIKART (colonne y)', () => {
    const php = brut('api/lib/jeu.php');
    // (Et `nombre` depuis Micro Math : ses portiques passés.)
    assert.match(php, /SELECT student_id, points, malus, temps, x, y, nombre, maj FROM jeu_pions/);
    assert.match(php, /'y' => \(\(int\) \$l\['y'\]\) \/ 1000/);
});

test('LES MOTS TOUT FAITS CHANGENT AVEC CE QUI ARRIVE À L\'ÉLÈVE', () => {
    assert.equal(motsToutFaits('equipes').length, 4);
    assert.match(motsToutFaits('course', { arrive: true, premier: true })[0], /champion/);
    assert.match(motsToutFaits('course', { decroche: true })[0], /Reviens/);
    assert.notDeepEqual(motsToutFaits('course'), motsToutFaits('equipes'));
});

test('UN CLIC SUR UN JOUEUR OUVRE LA BULLE, QUI PREND L\'IDENTIFIANT DE LA CLASSE OUVERTE', () => {
    const src = lire('js/ui/espaceClasses.js');
    assert.match(src, /\[data-encourager\]/, 'le crochet est dans la liste du répartiteur');
    assert.match(src, /ouvrirLaBulle\(el, \{ classId: vue\.classe && vue\.classe\.id, id: d\.encourager/);
    const bulle = lire('js/ui/bulleEncourager.js');
    assert.match(bulle, /envoyerUnMot\(o\.classId, t, o\.id\)/, 'le mot part à UN élève');
    assert.match(bulle, /document\.body\.appendChild\(b\)/, 'la bulle vit hors du suivi que le battement réécrit');
});

test('PENDANT UN JEU DE CLASSE, L\'ÉLÈVE LIT LE MOT DANS LE JEU, PAS SOUS SON VOILE', () => {
    const src = lire('js/ui/seanceDistanteUI.js');
    const i = src.indexOf('function montrerLesMots');
    const corps = src.slice(i, src.indexOf('\n}\n', i));
    const jeu = corps.indexOf("document.querySelector('[data-jdc-sortie]')");
    assert.ok(jeu > 0, 'le jeu de classe est reconnu à sa pastille de sortie');
    assert.ok(jeu < corps.indexOf('showModal('), 'et AVANT d\'ouvrir la fenêtre ordinaire');
    assert.match(src, /function motDansLeJeu[\s\S]*?direLu\(\[mot\.id\]\)/);
    const css = lire('css/modules.css');
    const z = Number((css.match(/\.mdj-bandeau \{[^}]*z-index: (\d+)/) || [])[1]);
    assert.ok(z > 2147479000, `le bandeau passe au-dessus des voiles de jeu (${z})`);
});

test('LE « FERMER » DE LA PROJECTION DU SPRINT A RETROUVÉ SON STYLE', () => {
    assert.match(lire('js/ui/sprintProjeteUI.js'), /class="sdc-quitter"/);
    const regle = (lire('css/modules.css').match(/\.sdc-quitter \{([^}]*)\}/) || [])[1] || '';
    assert.match(regle, /position: absolute/, 'il a sa place');
    assert.match(regle, /background: rgba\(9,13,22,\.85\)/, 'et sa couleur, lisible au tableau');
});

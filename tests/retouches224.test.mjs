// LES RETOUCHES DE LA REMARQUE 224 — trois écrans relus par Rémy (Préparer,
// Mes classes, la fiche d'une classe), et « fais tout ».
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './helpers.mjs';
import '../js/core/activities/index.js';
import { direLaRepartition } from '../js/core/aide.js';
import { direLesReglages } from '../js/games/configUI.js';
import { prenomDuProf, salutation } from '../js/data/motsGentils.js';
import { sansCommentaires } from './helpers.mjs';

// UNE FEUILLE SE LIT BRUTE : `sansCommentaires` suit les chaînes du JavaScript,
// et l'apostrophe d'un commentaire CSS (« l'élève ») lui fait sauter des règles.
const brut = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const lire = (f) => (f.endsWith('.css') ? brut(f) : sansCommentaires(brut(f)));

test('LA RÉPARTITION SE DIT EN MOTS, JAMAIS EN CODE (« 5:2,7:4/2,3:k/42 » sur la ligne de Rémy)', () => {
    assert.equal(direLaRepartition('5:2,7:4/2,3:k/42'), 'QCM 2 → QCM 4 → clavier');
    assert.equal(direLaRepartition('3-5'), 'QCM 2 → QCM 4 → clavier');
    assert.equal(direLaRepartition('4:k'), 'clavier');
    assert.equal(direLaRepartition('auto'), null);
    const schema = [{ id: 'repartition', type: 'text', label: 'Répartition' }, { id: 'frisesMarches', type: 'text', label: 'Les frises des marches' }];
    const dit = direLesReglages({ repartition: '5:2,7:4/2,3:k/42', frisesMarches: '3=1:2' }, schema);
    assert.doesNotMatch(dit, /\d:\w|\//, `la pastille montre du code : ${dit}`);
    assert.match(dit, /^Aide : QCM 2 → QCM 4 → clavier · Aide réglée marche par marche$/);
});

test('LE TITRE DE L’ÉTAPE PASSE AVANT LA PASTILLE ; la pastille est posée avant la durée', () => {
    const css = lire('css/modules.css');
    assert.match(css, /\.path-step--exo \.path-step-head > \.pstep-regle \{[^}]*flex: 1 1 0/);
    assert.match(css, /\.path-step--exo \.path-step-head > \.path-step-title \{ flex: 0 1 auto; \}/);
    assert.match(lire('js/ui/builder.js'), /head\.insertBefore\(pastille, temps\.parentNode === head \? temps : rule\)/);
});

test('LE NOM DU PARCOURS PREND LA LARGEUR DE SON TEXTE', () => {
    assert.match(lire('css/components.css'), /#path-name-input \{ field-sizing: content;/);
});

test('L’ÉTAPE MONTRÉE DANS L’APERÇU SE MET EN VUE DANS LA LISTE', () => {
    const src = lire('js/ui/builder.js');
    const i = src.indexOf('function dessinerLeVolet() {');
    const corps = src.slice(i, src.indexOf('\n}', i));
    assert.match(corps, /ligne\.scrollIntoView\(\{ block: 'nearest'/);
});

test('LA PALETTE D’AUTEUR REPLIÉE S’EFFACE, et revient au survol', () => {
    const css = lire('css/ui.css');
    assert.match(css, /#debug-toolbar\.dbg--folded \{ opacity: \.35;/);
    assert.match(css, /#debug-toolbar\.dbg--folded:hover \{ opacity: 1; \}/);
});

test('MES CLASSES : « ● En direct », la maison en couleurs d’état, la pause expliquée, un ordre lisible', () => {
    const src = lire('js/ui/espaceClasses.js');
    assert.match(src, /● En direct\$\{n \? ` · \$\{n\} en ligne` : ''\}/);
    assert.doesNotMatch(src, /Séance en cours : <b>/);
    assert.match(src, /' ec-maison-btn--ferme' : ' ec-maison-btn--ouverte'/);
    assert.match(src, /'🔒 Maison fermée' : '🏠 Maison ouverte'/);
    assert.match(src, /title="Classe en pause : [^"]+">⏸ en pause/);
    assert.match(src, /\[\.\.\.vue\.classes\]\.sort\(ordreDesCartes\)/);
    const css = lire('css/ui.css');
    assert.match(css, /\.ec-maison-btn--ouverte \{[^}]*--success/);
    assert.match(css, /\.ec-maison-btn--ferme \{[^}]*--danger/);
});

test('L’ORDRE DES CARTES : en direct d’abord, puis 4A, 4C, 6A, 6B, 6E, Famille', async () => {
    const src = lire('js/ui/espaceClasses.js');
    const i = src.indexOf('export function ordreDesCartes');
    const fn = new Function(`${src.slice(i, src.indexOf('\n}', i) + 2).replace('export ', '')}; return ordreDesCartes;`)();
    const classes = ['Famille', '4C', '4A', '6E', '6B', '6A'].map(name => ({ name, seance_imposee: name === '6B' ? 'Relatifs' : null }));
    assert.deepEqual(classes.sort(fn).map(c => c.name), ['6B', '4A', '4C', '6A', '6E', 'Famille']);
});

test('« BONJOUR DEVODDERE ! » DEVIENT « Bonjour Devoddere ! », et le prénom passe devant le nom', () => {
    assert.equal(prenomDuProf('DEVODDERE'), 'Devoddere');
    assert.equal(prenomDuProf('DUPONT Marie'), 'Marie');
    assert.equal(prenomDuProf('JEAN-PIERRE'), 'Jean-Pierre');
    assert.equal(prenomDuProf('Professeur'), '');
    const { salut } = salutation({ nom: 'DEVODDERE', pour: 'prof', quand: new Date(2026, 11, 17, 10) });
    assert.equal(salut, 'Bonjour Devoddere !');
});

test('LA FICHE D’UNE CLASSE : « Modifier cette séance » au bout des réglages, « Voir ses jeux » à la même voix, « Les élèves » sans grisé', () => {
    const src = lire('js/ui/espaceClasses.js');
    assert.match(src, /<div class="ec-encours-reglages">\$\{caseEcran\}\$\{boutonProfils\}\$\{enCours\s*\? `<details class="ec-encours-gerer">/);
    const css = lire('css/ui.css');
    assert.match(css, /\.ec-encours \.ec-encours-reglages > \.ec-encours-gerer \{ margin-left: auto;/);
    assert.match(css, /\.ec-lanceur-boutons > \.ec-bouton--doux \{[^}]*border-color: var\(--primary\)/);
    const apart = css.match(/\.ec-onglet--apart \{[^}]*\}/)[0];
    assert.doesNotMatch(apart, /opacity/);
});

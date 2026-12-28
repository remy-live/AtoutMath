# AtoutMath — comment on travaille ici

Logiciel de mathématiques écrit pour et avec **Rémy**, professeur de mathématiques
au collège. Tout ce qui s'écrit ici — code, commentaires, messages de commit,
interface — est **en français**.

JavaScript à modules natifs, aucune étape de construction. PHP + SQLite au
serveur. On n'ajoute pas de dépendance sans une raison qu'on peut écrire.

## 0. La ligne rouge

> « Je ne veux pas de construction géométrique avec des outils virtuels. Rien ne
> remplace le geste. Ce sera ma ligne rouge pour ce logiciel. »

Un élève ne trace pas à la souris ce qu'il doit tracer à la règle et au compas.
Voir `docs/architecture.md` §0. Le reste du logiciel peut être discuté ; pas ça.

## 1. Ce qu'il ne faut jamais faire

- **Aucune fenêtre native.** Rémy : « tu utilises des alert et prompt, on
  évite ! ». `showModal`, `showAlert`, `showToast` — jamais `alert`, `confirm`,
  `prompt`.
- **Aucune fraction à plat.** Rémy, quatre fois : « je ne veux que des fractions
  en colonnes », puis « considère ce réglage par défaut ». Tout texte MONTRÉ à
  l'écran — indice, correction, réponse, exemple — passe par
  `afficherEnColonnes` (`js/core/maths/fractionColonne.js`), qui échappe le
  reste. Le texte lui-même reste du texte : il part aussi dans le PDF et la voix.
- **Ne jamais committer** `api/config.php`, `api/*.sqlite*`, `api/data/`,
  `api/.derniere-purge` : ils portent un secret et les données d'élèves réels.
  Ils sont dans `.gitignore`, qu'on ne contourne pas.
- **Ne jamais envoyer ses identifiants d'hébergement nulle part.** Ils vont dans
  les secrets GitHub, que lui seul remplit.
- **Ne jamais pousser sur une autre branche** que celle indiquée pour la tâche,
  et **ne pas ouvrir de pull request** sans qu'il le demande.

## 2. Le rituel de version, à chaque commit

Sans lui, le navigateur des élèves garde l'ancienne version et la correction
n'existe pas. **Une commande le fait en entier :**

```sh
node tools/version.mjs        # et `--dire` pour savoir où l'on en est
```

Elle monte `?v=NNN` dans `index.html` **et** `sw.js` (six occurrences chacun),
monte `const CACHE = 'atoutmath-vNNN'` dans `sw.js` (numérotation indépendante),
lance `node tools/csp.mjs --ecrire`, relit les fichiers sur le disque, et imprime
la ligne à recopier dans le message de commit. Elle **refuse de monter quoi que
ce soit** si elle ne trouve pas six occurrences par fichier ou si les deux
fichiers divergent : un rituel à moitié fait est pire que pas de rituel.

## 3. Mesurer, puis corriger

Deux phrases apprises à leurs dépens :

> **Une mesure qui n'emprunte pas le chemin de l'utilisateur ne mesure pas son
> problème.**
>
> **Une mesure qui ne regarde que ce qu'on a corrigé ne voit pas ce qu'on a
> cassé.**

Donc : on ouvre l'application dans un vrai navigateur, on se connecte comme le
professeur ou comme l'élève, et l'on clique. Playwright est là pour ça :

```js
chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })
```

**On n'écrit plus une sonde à la main :** `tools/sonde.mjs` porte tout ce qu'on
réécrivait à chaque fois, et chacune de ses lignes ferme une friction payée.

```js
import { ouvrirSonde } from './tools/sonde.mjs';
const s = await ouvrirSonde({ largeur: 390, hauteur: 844 });  // < 768 px → au doigt
//     … ouvrirSonde({ horsLigne: true })  // navigator.onLine ment, le site reste debout
await s.identifier();                       // s'identifie PUIS recharge
await s.ouvrirExercice('calc-add');         // monte le meneur, clique « JOUER »
await s.photo('.title', 'tools/tmp/t.png'); // découpe la page, dit si l'image est UNIE
await s.contrasteRendu('.title');           // sur les PIXELS, donc lit les color-mix
await s.doitExister('.game-question');      // JETTE si le crochet ne désigne rien
await s.doitEtreUnique('[data-qcm-papier]'); // JETTE s'il en désigne PLUSIEURS, et dit lesquels
await s.deplier('#pp-champs');              // ouvre le <details> qui cache un réglage
await s.seVoit('#sidebar-search-clear');    // la boîte ET le centre ; s.vu() dit POURQUOI non
await s.doitSeVoir('.title');               // JETTE en nommant la cause : <details>, hidden, recouvert…
await s.cachesQuiSeVoient();                // les [hidden] qu'une classe affiche quand même
await s.fermer();                           // ne tue que SON serveur
```

Et **comme un élève** — par sa porte, dans un autre contexte, avec la même
sonde que le professeur (`node tools/jouerCommeUnEleve.mjs` en est la preuve) :

```js
await s.donnerUneSeance(['calc-add', ['num-rang', { nbItems: 3 }]], { imposer: true });
//     … { ecran: true, politique: { mode: 'apprentissage', robot: false } }  // Mode & barème
const e = await s.entrerCommeEleve();       // tom.b ; { login } seul suffit, le code se lit
const r = await e.faireLaSeance();          // jusqu'au bilan ; r.fin dit POURQUOI il s'arrête
await e.repondre({ juste: false });         // une question, par le geste de son activité
await s.poserParcours(['calc-add']);        // dans « Préparer », étapes faites par makeStep
await e.fermer();                           // son contexte seulement
```

`doitExister` ferme la friction la plus chère du dépôt : **un sélecteur inventé
rend `false`, c'est-à-dire la même réponse qu'un logiciel cassé** — on cherche
alors le défaut dans le code pendant vingt minutes. Quinze occurrences avant
lui. On l'emploie sur tout crochet qu'on n'a pas LU dans la source. Et
`doitEtreUnique` ferme sa sœur : un crochet qui désigne DEUX éléments ne jette
rien, le clic prend le premier, et la sonde mesure un autre bouton (une heure
et quatre sondes pour un identifiant en double, journal du 23 octobre).

`deplier` ferme la deuxième : **un réglage dans un `<details>` fermé se mesure
« visible »** — 13 × 13, `display: block`, `visibility: visible` — pendant que
Playwright répète « element is not visible » trente secondes. L'outil a raison,
la mesure ment, et forcer le clic ne coche rien. Avant de douter de l'outil, on
demande `document.elementFromPoint` au centre : il nomme QUI est là — c'est ce
que fait `s.vu(sel)`, qui distingue aussi « caché » de « il faut défiler ».
**On n'écrit plus `.hidden` ni `getComputedStyle` à la main dans une sonde** :
`[hidden]` perd contre la moindre classe qui pose `display`, et l'élément reste
à l'écran pendant que la propriété dit « caché ». `boutEnBout` le demande
maintenant au navigateur, chez le professeur et chez l'élève.

`faireLaSeance` ferme la troisième : chaque sonde de classe recopiait sa
traversée et payait un piège — le « Jouer » de la carte cliqué SOUS le jeu, la
touche 7 du pavé prise pour la bulle « 7 », l'entrée de bibliothèque donnée à la
place du parcours. Quand il s'arrête avant le bilan, il dit ce que l'écran
montrait (`fin: 'immobile'`, `ecran`).

`s.page` reste la page Playwright pour tout le reste ; `s.erreurs` et
`s.fenetresNatives` se remplissent tout seuls.

Et pour **regarder** une feuille imprimée — compter les segments d'un PDF dit
qu'il n'est pas vide, jamais qu'il est juste :

```sh
node tools/pdfEnImage.mjs <fiche.pdf> <image.png> [échelle] [page]
```

Et pour **regarder** un diaporama de notion — toutes ses vues sur UNE image,
animations coupées, dix secondes au lieu de cinq par vue ; il dit aussi les
textes qui sortent du cadre ou se recouvrent :

```sh
node tools/planchesDiaporamas.mjs [id …]     # → tools/tmp/planche-<id>.png
```

Et quand on touche au CSS commun — un jeton, une carte, un bouton —, les **sept
styles** que Rémy peut choisir pour ses écrans (`css/styles/prof.css`) suivent,
ou cassent. La sonde les compare au dessin d'aujourd'hui, écran par écran :

```sh
node tools/stylesDuProf.mjs --ecrans=preparer,classes,direct   # ou --exercices=<id,…>
node tools/sondeStyles.mjs                                     # le choix, et sa sauvegarde
```

Et pour mesurer ce qui passe par la **caméra** — le scanner de QR code —, une
caméra de papier : un fichier que Chromium sert à la place de l'appareil.

```sh
node tools/qrEnCamera.mjs "https://atout-math.fr/?code=SUD" tools/tmp/cam.y4m
node tools/qrEnCamera.mjs --blanc tools/tmp/blanc.y4m   # pour mesurer l'écran d'AVANT
node tools/sondeTablette.mjs      # l'essai de Rémy en entier : hors ligne, au doigt
```

Le mur blanc n'est pas un luxe : **un QR est lu en moins de 300 ms**, et une
sonde qui veut regarder l'écran d'avant arrive toujours trop tard. La règle a
été payée trois fois, et elle dépasse les caméras :

> **Pour mesurer un écran, il faut une entrée qui ne le fasse pas changer.**

À la main, `php tools/siteEssai.php <PORT>` monte un site d'essai complet et
imprime une ligne JSON avec `port`, `email: 'remy@essai.test'`,
`mdp: 'motdepassetreslong'` — et une sonde doit alors **s'identifier puis
recharger la page**, sans quoi elle mesure le portail.

Les scripts jetables vivent dans `tools/tmp/` (ignoré par git). On garde ceux qui
mesurent quelque chose qu'on voudra remesurer.

## 4. Les trois harnais, avant chaque commit

**Une commande les lance tous, à la suite, et dit de quel code elle parle :**

```sh
node tools/harnais.mjs            # les trois (≈ 10 min) ; une ligne de verdict à la fin
node tools/harnais.mjs --seul api # un seul : npm, api ou bout
node tools/harnais.mjs --dire     # le dernier verdict vaut-il pour l'arbre actuel ?
```

Elle note au départ l'**empreinte de l'arbre** (le commit, et le contenu de
chaque fichier modifié) : un fichier touché pendant la mesure est nommé et le
verdict déclaré périmé ; `--dire`, juste avant le commit, répond « VALABLE »
ou nomme ce qui a changé depuis. Un commit poussé sur le verdict d'un autre
code est arrivé (journal, 1er décembre) ; c'est ce qu'elle empêche. Les
sorties restent dans `tools/tmp/npm-test.txt`, `api.txt`, `bout.txt`.

| Commande | Ce qu'elle dit |
| --- | --- |
| `npm test` | ~4 min. **Ne jamais la passer dans `tail`** : rediriger vers un fichier, puis `grep -E "^# (pass\|fail\|tests)"`. |
| `php tools/testApi.php` | L'API, de bout en bout, sur une base neuve. |
| `node tools/boutEnBout.mjs` | Le verdict doit finir par « fenêtres natives et erreurs de page : 0 » **et** « TOUT SE SYNCHRONISE ». |

**On lit le verdict AVANT de committer**, pas après.

### On n'écrit plus une aide d'épreuve à la main

`tests/helpers.mjs` porte ce qu'on réécrivait à chaque fois — au premier rang
**`sansCommentaires(source)`**, sans laquelle une épreuve qui cherche un motif
interdit le trouve **dans la phrase qui l'interdit** : ce dépôt explique chaque
règle à l'endroit où elle se prend, donc le mot proscrit est toujours écrit
juste au-dessus du code qui l'évite. Quatre épreuves sont tombées sur du code
sain pour cette seule raison, et je l'ai réécrite deux fois sans la voir.

```js
import { sansCommentaires } from './helpers.mjs';
const SRC = sansCommentaires(lire('js/core/activities/medianeAuDoigt.js'));
```

Et l'on **lit une fonction, pas une fenêtre de caractères** : `SRC.slice(i, i + 900)`
se périme au premier commentaire qu'on ajoute au-dessus.

### Une SONDE aussi : la même mesure avant, puis après

```sh
node tools/avantApres.mjs [--depuis <révision>] <sonde …> -- <fichier …>
```

Il pose la version de la révision (HEAD par défaut) des seuls fichiers nommés —
par `git show`, **jamais `checkout` ni `stash`**, qui ont emporté dix-huit
lignes non committées —, lance la sonde, remet les fichiers quoi qu'il arrive
et le vérifie octet pour octet, relance, et met les deux relevés côte à côte.
Un relevé identique des deux côtés se dit : **une mesure qui ne distingue pas
les deux codes ne mesure pas la retouche**.

### Une épreuve neuve se voit échouer avant qu'on la croie

Deux fois dans la même journée, une épreuve écrite pour garder une règle ne
gardait rien et passait au vert. Une épreuve verte qui ne garde rien donne une
assurance qui n'existe pas — c'est pire que pas d'épreuve.

```sh
node tools/epreuveTombe.mjs <essai> <source> <ancien> <nouveau>
node tools/epreuveTombe.mjs <essai> <source> --depuis <paires.json>   # multiligne
node tools/epreuveTombe.mjs <essai> <source> --retirer "<texte>"      # « cette ligne en moins »
```

Il remet le défaut dans le code, relance l'épreuve, **exige qu'elle tombe**, et
remet le fichier comme il était quoi qu'il arrive. Quand il voit moins
d'épreuves qu'avant, il le dit : le défaut remis ne compilait pas, et rien n'a
été mesuré.

**Et il répond à une seconde question, qu'on oublie de poser : ce défaut
existe-t-il ?** Quand on n'a pas vu le défaut de ses propres yeux — quand on
l'a DÉDUIT en lisant le code —, on le lance AVANT d'écrire la correction. Si
l'épreuve reste verte avec l'ancien code remis, c'est que le défaut n'était pas
là. Cela s'est produit : « les neuf mots servent de leurres, donc un élève de
sixième voit une tangente » était faux — `finalizeChoices` ne garde que les
quatre premiers leurres, et la tangente est l'avant-dernière du vocabulaire.

## 3 bis. Quand Rémy envoie une de ses séances

> « je peux te donner ma séance et tu vérifies si tout est ok. »

```sh
node tools/relireUneSeance.mjs <fichier.json>
```

Il accepte ce que le logiciel accepte (`lireLeFichier`) : enveloppe de
bibliothèque, parcours nu, fichier exporté par « Gérer ». Il dit les étapes
déclarées **et** celles réellement traversées — la différence est toujours
intéressante —, le total, le barème, la durée estimée, puis il avertit sur ce
qui se voit mal : un mot vide, un mot resté en dernière position, un seuil
au-dessus du nombre de questions, un exercice disparu du catalogue, une séance
qui déborde de l'heure. Il ne juge pas le CHOIX des exercices : c'est le métier
de Rémy.

C'est ainsi qu'on a trouvé, dans sa séance « Relatifs », un mot aux titre et
texte vides — invisible dans une liste de seize lignes.

## 4 bis. Avant d'ajouter un exercice au catalogue

```sh
node tools/nouvelExercice.mjs [identifiant]
```

Deux cents millisecondes, et il dit ce que `npm test` mettrait quatre minutes à
dire sans expliquer comment le corriger : la compétence citée existe-t-elle, le
code dicté tient-il dans l'alphabet à 23 lettres (**ni I, ni O, ni Q**), un
fichier de `js/data/` importe-t-il un module de `js/games/` (ce qui fait tomber
TOUS les tests sur « document is not defined »), et les jetons de couleur
employés sont-ils déclarés quelque part.

## 4 ter. Avant d'écrire la première règle d'un écran neuf

```sh
node tools/prefixeLibre.mjs <préfixe> [préfixe …]     # sans le tiret
```

Il dit si un préfixe de classe est déjà pris — dans `css/` et dans les
gabarits de `js/` — et par qui. Deux fois le même jour, une règle d'une autre
feuille (`.ea-corps`, celle de l'atelier d'échecs ; `pn-`, celle du pavé
numérique) gagnait sur une règle neuve : rien n'est « cassé » dans ce cas-là,
l'écran est seulement faux, et l'on cherche le défaut dans son propre CSS.

## 5. Les commentaires sont la moitié du travail

Ce dépôt explique chaque décision non évidente, à la place où elle se prend. Un
bon commentaire dit **pourquoi**, cite Rémy mot pour mot quand c'est lui qui a
tranché, et annonce ce qui a été **mesuré** — pas ce qu'on suppose.

```js
// ON NE DIT PLUS « attendu : 17 » SOUS UNE QUESTION QUI DEMANDE UNE FORMULE :
// l'élève lirait qu'il faut écrire 17, ce que ce niveau existe précisément
// pour empêcher. Rémy : « la bonne réponse est =A1+B1 pas 17 ».
```

Les messages de commit suivent la même règle : ce qui a été demandé, ce qui a
été mesuré avant, ce qui l'a été après.

## 6. Deux pièges qui ont coûté des heures

- **Le piège de l'accent grave.** Un accent grave (`` ` ``) dans un commentaire
  CSS ou HTML **à l'intérieur d'un gabarit** ferme le gabarit. Le message
  d'erreur désigne alors une ligne sans rapport. **Un `hook` s'en charge
  maintenant** : `tools/hooks/verifierSyntaxe.sh` passe `node --check` sur tout
  fichier JavaScript écrit, se tait quand tout va bien, et rend la piste quand
  l'erreur désigne une ligne qui n'a rien à voir. Sept occurrences avant lui.
- **On écrit les caractères français DIRECTEMENT**, jamais en séquences
  d'échappement : l'outil d'écriture transforme `\u2019` en apostrophe au moment
  d'écrire, et le script de retouche qui cherche la séquence littérale ne trouve
  alors plus rien. Dans le doute, relire le fichier avant de le retoucher.
- **L'outil `Edit` ne sait pas remplacer** un texte contenant `«` `»` ou une
  espace insécable. On ne réécrit plus le script Python de cinq lignes :

  ```sh
  node tools/remplacer.mjs <fichier> <ancien> <nouveau> [...]
  node tools/remplacer.mjs <fichier> --depuis <paires.json>   # pour du multiligne
  node tools/remplacer.mjs --depuis <paires.json>   # [{ "fichier", "ancien", "nouveau", "combien" }]
  ```

  Il compte **avant** d'écrire, n'écrit qu'une fois tout vérifié (donc jamais à
  moitié, même sur plusieurs fichiers), refuse zéro occurrence, et repasse
  `node --check` en remettant TOUS les fichiers si la syntaxe ne tient plus.
  **Et il dit pourquoi il refuse** : le passage le plus ressemblant, et le
  premier signe qui diffère, en mots (« une espace INSÉCABLE », « une
  apostrophe COURBE », « tu demandes 20 espaces, le fichier en a 12 ») ; les
  lignes des occurrences en trop ; ce qu'il efface (au-delà de 30 lignes
  perdues, `--gros`) ; et il refuse un « \u2019 » écrit en six signes.

## 7. Le journal des frictions

> Idée soumise par Rémy : « dès que l'agent repère des points de friction entre
> tes demandes et les outils à sa disposition pour les réaliser, il doit les
> noter dans un journal dédié. »

Quand une tâche coûte nettement plus cher qu'elle ne devrait — un piège
retrouvé, un rituel refait à la main, une mesure impossible à obtenir autrement
qu'en réécrivant la même sonde, un aller-retour évitable — **on l'écrit dans
`docs/frictions.md`** avant de passer à la suite. Une ligne suffit ; le format
est décrit en tête du fichier.

On ne note pas ses propres étourderies isolées : on note ce qui se **répétera**.

```sh
node tools/frictions.mjs              # combien d'entrées ouvertes, les plus récidivistes
node tools/frictions.mjs --liste      # toutes, avec leur ligne
node tools/frictions.mjs --fermer <fermetures.json>   # [{ "ligne": 146, "par": "ce qui la remplace" }]
```

Une entrée close par un outil se **ferme** (son titre barré, et sous lui ce qui
la remplace) : le rappel de début de session ne compte que les ouvertes. Il
n'en voyait que 43 sur 435, parce que la moitié des titres étaient écrits
autrement — un titre s'écrit `## Titre — date`, et une épreuve y veille.

Quand Rémy le décide, `/distill` lit ce journal et fabrique les outils qui
manquent. Le journal ne sert à rien s'il n'est pas nourri au moment où la
friction se produit — après, on ne s'en souvient plus.
